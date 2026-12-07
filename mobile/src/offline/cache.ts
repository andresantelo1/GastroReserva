import { ApiError } from '../infra/http/apiClient';
import { clienteDto, type ClienteDto, type ClienteUpdate } from '../infra/http/clientesApi';
import { validarCliente } from '../domain/validaciones';

// Puerto pequeño: Expo en Android; SQLite real de Node en pruebas de SQL.
type Param = string | number | null;
export interface CacheConnection {
  execAsync(sql: string): Promise<void>;
  runAsync(sql: string, ...params: Param[]): Promise<unknown>;
  getAllAsync<T>(sql: string, ...params: Param[]): Promise<T[]>;
  getFirstAsync<T>(sql: string, ...params: Param[]): Promise<T | null>;
}
export interface CacheDatabase extends CacheConnection {
  withExclusiveTransactionAsync(task: (tx: CacheConnection) => Promise<void>): Promise<void>;
}
export type CopiaCliente = { cliente: ClienteDto; descargadoEn: string;
  pendiente: { datos: ClienteUpdate; version: number } | null };
type Fila = { datos: string; descargado_en: string; pendiente: string | null; version_base: number | null };
type Pendiente = { cliente_id: number; datos: string; version_base: number };
type ApiClientes = {
  listar(signal?: AbortSignal): Promise<ClienteDto[]>;
  sincronizar(id: number, valor: ClienteUpdate, version: number, signal?: AbortSignal): Promise<ClienteDto>;
};
export function ambitoCache(apiUrl: string, usuarioId: number): string {
  if (!apiUrl || !Number.isSafeInteger(usuarioId) || usuarioId <= 0) throw new Error('Falta la identidad verificada para abrir la copia local.');
  return JSON.stringify([apiUrl, usuarioId]);
}
function comprobar(signal?: AbortSignal) {
  if (signal?.aborted) throw new ApiError('cancelado', 'Operación local cancelada.');
}
function datosValidos(valor: ClienteUpdate): ClienteUpdate {
  if (!valor || typeof valor.nombre !== 'string' || typeof valor.email !== 'string'
    || typeof valor.telefono !== 'string' || typeof valor.activo !== 'boolean'
    || Object.keys(validarCliente(valor, [])).length) throw new Error('Los datos pendientes del cliente no son válidos.');
  return { nombre: valor.nombre.trim(), email: valor.email.trim().toLowerCase(), telefono: valor.telefono.trim(), activo: valor.activo };
}
function mapear(f: Fila): CopiaCliente {
  return { cliente: clienteDto(JSON.parse(f.datos)), descargadoEn: f.descargado_en,
    pendiente: f.pendiente === null ? null : { datos: datosValidos(JSON.parse(f.pendiente)), version: f.version_base! } };
}
const SELECT = `SELECT c.datos, c.descargado_en, p.datos AS pendiente, p.version_base
  FROM cached_clients c LEFT JOIN pending_updates p ON p.ambito=c.ambito AND p.cliente_id=c.cliente_id
  WHERE c.ambito=?`;
async function upsert(tx: CacheConnection, ambito: string, cliente: ClienteDto) {
  await tx.runAsync(`INSERT INTO cached_clients(ambito,cliente_id,datos,descargado_en) VALUES(?,?,?,?)
    ON CONFLICT(ambito,cliente_id) DO UPDATE SET datos=excluded.datos,descargado_en=excluded.descargado_en`,
  ambito, cliente.id, JSON.stringify(cliente), new Date().toISOString());
}

export function crearCache(abrir: () => Promise<CacheDatabase>) {
  let apertura: Promise<CacheDatabase> | null = null;
  // Todas las operaciones pasan por esta cola. Descarga, edición y sincronización no se pisan.
  let cola: Promise<unknown> = Promise.resolve();
  function serial<T>(accion: () => Promise<T>): Promise<T> {
    const resultado = cola.then(accion); cola = resultado.catch(() => undefined); return resultado;
  }
  async function db() {
    if (!apertura) apertura = (async () => {
      const conexion = await abrir();
      await conexion.execAsync('PRAGMA foreign_keys = ON;');
      await conexion.withExclusiveTransactionAsync(async tx => {
        const v = await tx.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
        if ((v?.user_version ?? 0) > 1) throw new Error('La base local pertenece a una versión más reciente. No se modificó.');
        if (!v?.user_version) await tx.execAsync(`
          CREATE TABLE cached_clients (
            ambito TEXT NOT NULL, cliente_id INTEGER NOT NULL, datos TEXT NOT NULL,
            descargado_en TEXT NOT NULL, PRIMARY KEY(ambito,cliente_id));
          CREATE TABLE pending_updates (
            ambito TEXT NOT NULL, cliente_id INTEGER NOT NULL, datos TEXT NOT NULL,
            version_base INTEGER NOT NULL CHECK(version_base >= 0), PRIMARY KEY(ambito,cliente_id),
            FOREIGN KEY(ambito,cliente_id) REFERENCES cached_clients(ambito,cliente_id));
          PRAGMA user_version=1;`);
      });
      return conexion;
    })().catch(e => { apertura = null; throw e; });
    return apertura;
  }
  return {
    listar(ambito: string, signal?: AbortSignal) { return serial(async () => {
      comprobar(signal); const conexion = await db();
      const filas = await conexion.getAllAsync<Fila>(SELECT + ' ORDER BY c.cliente_id', ambito);
      comprobar(signal); return filas.map(mapear);
    }); },
    guardar(ambito: string, id: number, version: number, valor: ClienteUpdate, signal?: AbortSignal) { return serial(async () => {
      comprobar(signal); const datos = datosValidos(valor); const conexion = await db();
      await conexion.withExclusiveTransactionAsync(async tx => {
        const fila = await tx.getFirstAsync<Fila>(SELECT + ' AND c.cliente_id=?', ambito, id);
        if (!fila) throw new Error('El cliente no está descargado. No se crean clientes sin conexión.');
        const copia = mapear(fila);
        const base = copia.pendiente?.version ?? copia.cliente.version;
        if (!Number.isSafeInteger(version) || version !== base) throw new Error('La copia local cambió. Volvé al listado y abrí el cliente de nuevo.');
        comprobar(signal);
        await tx.runAsync(`INSERT INTO pending_updates(ambito,cliente_id,datos,version_base) VALUES(?,?,?,?)
          ON CONFLICT(ambito,cliente_id) DO UPDATE SET datos=excluded.datos`, ambito, id, JSON.stringify(datos), base);
      });
    }); },
    descartar(ambito: string, id: number, signal?: AbortSignal) { return serial(async () => {
      comprobar(signal); const conexion = await db();
      await conexion.runAsync('DELETE FROM pending_updates WHERE ambito=? AND cliente_id=?', ambito, id);
    }); },
    descargar(ambito: string, api: ApiClientes, signal?: AbortSignal) { return serial(async () => {
      comprobar(signal); const clientes = (await api.listar(signal)).map(clienteDto); comprobar(signal);
      const conexion = await db();
      await conexion.withExclusiveTransactionAsync(async tx => {
        // Quita copias que ya no entrega el servidor, pero nunca elimina una intención pendiente.
        await tx.runAsync(`DELETE FROM cached_clients WHERE ambito=? AND NOT EXISTS
          (SELECT 1 FROM pending_updates p WHERE p.ambito=cached_clients.ambito AND p.cliente_id=cached_clients.cliente_id)`, ambito);
        for (const cliente of clientes) { comprobar(signal); await upsert(tx, ambito, cliente); }
      });
      return clientes.length;
    }); },
    sincronizar(ambito: string, api: ApiClientes, signal?: AbortSignal) { return serial(async () => {
      comprobar(signal); const conexion = await db();
      const pendientes = await conexion.getAllAsync<Pendiente>('SELECT cliente_id,datos,version_base FROM pending_updates WHERE ambito=? ORDER BY cliente_id', ambito);
      let correctos = 0; const fallidos: string[] = [];
      for (const p of pendientes) {
        comprobar(signal);
        try {
          const actualizado = clienteDto(await api.sincronizar(p.cliente_id, datosValidos(JSON.parse(p.datos)), p.version_base, signal));
          if (actualizado.id !== p.cliente_id || actualizado.version < p.version_base) throw new Error('Respuesta de sincronización incompatible.');
          // Commit local atómico: si falla SQLite, se conserva la intención para revisión manual.
          await conexion.withExclusiveTransactionAsync(async tx => {
            await upsert(tx, ambito, actualizado);
            await tx.runAsync('DELETE FROM pending_updates WHERE ambito=? AND cliente_id=? AND version_base=? AND datos=?', ambito, p.cliente_id, p.version_base, p.datos);
          });
          correctos++;
        } catch (e) {
          fallidos.push(`Cliente ${p.cliente_id}: ${e instanceof Error ? e.message : 'No se pudo sincronizar.'}`);
          if (e instanceof ApiError && (e.status === 401 || e.status === 403 || ['red', 'timeout', 'cancelado'].includes(e.kind))) break;
        }
      }
      return { correctos, fallidos };
    }); },
  };
}
