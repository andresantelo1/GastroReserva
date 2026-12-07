// SQL REAL de SQLite en Node, no un mock que acepte cualquier consulta.
// La API HTTP está simulada; la integración PostgreSQL tiene su propio recorrido.
import { crearCache, ambitoCache } from '../src/offline/cache';
import { ApiError } from '../src/infra/http/apiClient';
const { DatabaseSync } = require('node:sqlite');
const { mkdtempSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const c = { id: 41, nombre: 'Ana', email: 'ana@example.test', telefono: null, activo: true,
  usuarioId: null, version: 0, creadoEn: '2026-12-06T10:00:00Z', actualizadoEn: '2026-12-06T10:00:00Z' };
const editado = { nombre: 'Ana pendiente', email: c.email, telefono: '70000000', activo: true };
const a = ambitoCache('http://servidor.test/api', 7);
let sql, db, cache, api;
function adapter(conexion) {
  const tx = { execAsync: async s => { conexion.exec(s); },
    runAsync: async (s, ...p) => conexion.prepare(s).run(...p),
    getAllAsync: async (s, ...p) => conexion.prepare(s).all(...p),
    getFirstAsync: async (s, ...p) => conexion.prepare(s).get(...p) ?? null };
  return { ...tx, withExclusiveTransactionAsync: async accion => {
    conexion.exec('BEGIN IMMEDIATE');
    try { await accion(tx); conexion.exec('COMMIT'); }
    catch(e) { conexion.exec('ROLLBACK'); throw e; }
  }};
}
beforeEach(() => {
  sql = new DatabaseSync(':memory:'); db=adapter(sql); cache=crearCache(async () => db);
  api={ listar: jest.fn(async () => [c]), sincronizar: jest.fn(async (id, datos, version) => ({...c,...datos,id,version:version+1})) };
});
afterEach(() => sql.close());
async function pendiente() { await cache.descargar(a,api); await cache.guardar(a,c.id,0,editado); }

test('inicia esquema una vez, lista vacía y persiste copias al reabrir el repositorio', async () => {
  expect(await cache.listar(a)).toEqual([]); expect(sql.prepare('PRAGMA user_version').get().user_version).toBe(1);
  await cache.descargar(a,api); const nuevo=crearCache(async()=>db);
  expect((await nuevo.listar(a))[0].cliente).toEqual(c);
});
test('archivo SQLite conserva copia y pendiente al cerrar y volver a abrir conexión', async () => {
  const ruta=join(mkdtempSync(join(tmpdir(),'gastro-cache12-')),'prueba.db');
  let disco=new DatabaseSync(ruta);
  let persistente=crearCache(async()=>adapter(disco));
  await persistente.descargar(a,api); await persistente.guardar(a,c.id,0,editado); disco.close();
  disco=new DatabaseSync(ruta); persistente=crearCache(async()=>adapter(disco));
  try { expect((await persistente.listar(a))[0].pendiente.datos).toEqual(editado); }
  finally { disco.close(); }
});
test('editar sólo encola; conserva la última copia confirmada sin hacer PUT', async () => {
  await pendiente(); const fila=(await cache.listar(a))[0];
  expect(fila.cliente.nombre).toBe('Ana'); expect(fila.pendiente).toEqual({datos:editado,version:0});
  expect(api.sincronizar).not.toHaveBeenCalled();
});
test('segunda edición del mismo cliente sustituye intención, no duplica ni cambia versión base', async () => {
  await pendiente(); await cache.guardar(a,c.id,0,{...editado,nombre:'Tercero'});
  expect(sql.prepare('SELECT count(*) AS n FROM pending_updates').get().n).toBe(1);
  expect((await cache.listar(a))[0].pendiente).toMatchObject({version:0,datos:{nombre:'Tercero'}});
});
test('éxito actualiza caché y borra cola en una sola transacción', async () => {
  await pendiente(); expect(await cache.sincronizar(a,api)).toEqual({correctos:1,fallidos:[]});
  expect((await cache.listar(a))[0]).toMatchObject({cliente:{nombre:editado.nombre,version:1},pendiente:null});
  expect(api.sincronizar).toHaveBeenCalledWith(c.id,editado,0,undefined);
  await cache.sincronizar(a,api); expect(api.sincronizar).toHaveBeenCalledTimes(1);
});
test.each([400,401,403,404,409,422,500])('HTTP %s conserva el pendiente', async status => {
  await pendiente(); api.sincronizar.mockRejectedValue(new ApiError('http',`HTTP ${status}`,status));
  expect((await cache.sincronizar(a,api)).correctos).toBe(0);
  expect((await cache.listar(a))[0].pendiente.version).toBe(0);
});
test.each(['red','timeout'])('%s conserva copia y cola sin fingir confirmación', async kind => {
  await pendiente(); api.sincronizar.mockRejectedValue(new ApiError(kind,'Sin conexión'));
  expect((await cache.sincronizar(a,api)).fallidos).toHaveLength(1);
  expect((await cache.listar(a))[0].cliente.nombre).toBe('Ana');
  expect((await cache.listar(a))[0].pendiente).not.toBeNull();
});
test('descargar después de conflicto no cambia la versión base ni pierde el borrador', async () => {
  await pendiente(); api.listar.mockResolvedValue([{...c,nombre:'Cambio remoto',version:5}]);
  await cache.descargar(a,api);
  expect((await cache.listar(a))[0]).toMatchObject({cliente:{nombre:'Cambio remoto',version:5},pendiente:{version:0,datos:editado}});
});
test('cuentas y servidores tienen copias y pendientes independientes', async () => {
  await pendiente();
  for (const otro of [ambitoCache('http://servidor.test/api',8),ambitoCache('http://otro.test/api',7)]) {
    expect(await cache.listar(otro)).toEqual([]); expect((await cache.sincronizar(otro,api)).correctos).toBe(0);
  }
  expect(api.sincronizar).not.toHaveBeenCalled(); expect((await cache.listar(a))[0].pendiente).not.toBeNull();
});
test('campos con comillas y SQL son valores, no instrucciones', async () => {
  await pendiente(); const nombre="O'Connor'); DROP TABLE cached_clients; --";
  await cache.guardar(a,c.id,0,{...editado,nombre});
  expect((await cache.listar(a))[0].pendiente.datos.nombre).toBe(nombre);
  expect(sql.prepare('SELECT count(*) AS n FROM cached_clients').get().n).toBe(1);
});
test('id no descargado y versión local obsoleta no generan cola', async () => {
  await cache.descargar(a,api);
  await expect(cache.guardar(a,999,0,editado)).rejects.toThrow('no está descargado');
  await expect(cache.guardar(a,c.id,8,editado)).rejects.toThrow('copia local cambió');
  expect((await cache.listar(a))[0].pendiente).toBeNull();
});
test('valida antes de almacenar datos inválidos', async () => {
  await cache.descargar(a,api); await expect(cache.guardar(a,c.id,0,{...editado,email:'invalido'})).rejects.toThrow('no son válidos');
  expect((await cache.listar(a))[0].pendiente).toBeNull();
});
test('descarga vacía retira copias sin pendientes pero conserva las pendientes', async () => {
  api.listar.mockResolvedValue([c,{...c,id:42,email:'b@example.test'}]); await cache.descargar(a,api);
  await cache.guardar(a,c.id,0,editado); api.listar.mockResolvedValue([]); await cache.descargar(a,api);
  expect((await cache.listar(a)).map(x=>x.cliente.id)).toEqual([41]);
});
test('error de descarga no borra la copia anterior', async () => {
  await pendiente(); api.listar.mockRejectedValue(new Error('sin red'));
  await expect(cache.descargar(a,api)).rejects.toThrow('sin red');
  expect((await cache.listar(a))[0].pendiente).not.toBeNull();
});
test('409 no fuerza versión nueva; descarte explícito permite editar tras revisión', async () => {
  await pendiente(); api.listar.mockResolvedValue([{...c,version:2}]); await cache.descargar(a,api);
  await cache.descartar(a,c.id); await cache.guardar(a,c.id,2,editado);
  expect((await cache.listar(a))[0].pendiente.version).toBe(2);
});
test('respuesta errónea o fallo al confirmar en SQLite no elimina la intención', async () => {
  await pendiente(); api.sincronizar.mockResolvedValueOnce({...c,id:999,version:1});
  expect((await cache.sincronizar(a,api)).correctos).toBe(0);
  const tx=db.withExclusiveTransactionAsync; db.withExclusiveTransactionAsync=async callback=>tx(async conexion=>{
    await callback(conexion); throw new Error('Disco lleno simulado');
  });
  expect((await cache.sincronizar(a,api)).correctos).toBe(0);
  expect((await cache.listar(a))[0]).toMatchObject({cliente:{version:0},pendiente:{version:0}});
});
test('401 interrumpe lote, no reintenta con otro usuario', async () => {
  api.listar.mockResolvedValue([c,{...c,id:42}]); await cache.descargar(a,api);
  await cache.guardar(a,c.id,0,editado); await cache.guardar(a,42,0,editado);
  api.sincronizar.mockRejectedValue(new ApiError('http','Sesión vencida',401));
  await cache.sincronizar(a,api); expect(api.sincronizar).toHaveBeenCalledTimes(1);
  expect((await cache.listar(a)).filter(x=>x.pendiente)).toHaveLength(2);
});
test('cancelación previa no envía nada ni descarta cola', async () => {
  await pendiente(); const abort=new AbortController(); abort.abort();
  await expect(cache.sincronizar(a,api,abort.signal)).rejects.toHaveProperty('kind','cancelado');
  expect(api.sincronizar).not.toHaveBeenCalled(); expect((await cache.listar(a))[0].pendiente).not.toBeNull();
});
test('edición que llega durante sincronización se conserva después, con la nueva versión', async () => {
  await pendiente(); let resolver; api.sincronizar.mockImplementationOnce(()=>new Promise(r=>{resolver=r}));
  const envio=cache.sincronizar(a,api);
  while (!resolver) await Promise.resolve();
  const guardado=cache.guardar(a,c.id,1,{...editado,nombre:'Siguiente'});
  resolver({...c,...editado,version:1}); await envio; await guardado;
  expect((await cache.listar(a))[0].pendiente).toMatchObject({version:1,datos:{nombre:'Siguiente'}});
});
test('rechaza esquema futuro y se puede reintentar tras error de apertura', async () => {
  sql.exec('PRAGMA user_version=9'); await expect(cache.listar(a)).rejects.toThrow('versión más reciente');
  sql.exec('PRAGMA user_version=0'); expect(await cache.listar(a)).toEqual([]);
});
