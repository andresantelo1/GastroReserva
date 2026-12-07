// Ejecución exclusiva en PostgreSQL temporal mediante verify-mobile-clientes.ps1.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
const base=process.env.SMOKE_API_URL, url=new URL(base);
assert(url.hostname==='127.0.0.1' && url.protocol==='http:' && url.pathname==='/api' && Number(url.port)>=1024 && url.port!=='8080');
assert.equal(process.env.SMOKE_DISPOSABLE,'YES'); assert.match(process.env.DB_URL??'',/\/gastro_mobile_test$/);
let count=0;
async function req(path,token,method='GET',body,status=200,binary=false) {
  const multipart=body instanceof FormData;
  const r=await fetch(base+path,{method,headers:{...(token?{Authorization:`Bearer ${token}`} : {}),...(!multipart&&body?{'Content-Type':'application/json'}:{})},
    body:body?(multipart?body:JSON.stringify(body)):undefined,signal:AbortSignal.timeout(15000)});
  assert.equal(r.status,status,`${method} ${path}`); count++;
  return binary?new Uint8Array(await r.arrayBuffer()):r.json();
}
const admin=(await req('/auth/login',null,'POST',{email:process.env.ADMIN_EMAIL,password:process.env.ADMIN_PASSWORD})).accessToken;
if(process.argv.includes('--persist')) {
  const reservas=await req('/reservas',admin); const r=reservas.find(r=>r.observaciones==='guia13-fotos'); assert(r);
  const fotos=await req(`/reservas/${r.id}/fotos`,admin); assert.equal(fotos.length,1);
  const bytes=await req(fotos[0].url.substring(4),admin,'GET',undefined,200,true); assert.equal(bytes.length,fotos[0].size);
  console.log(JSON.stringify({result:'PASS',phase:'foto y FK persisten tras reiniciar Spring',requests:count})); process.exit(0);
}
const png=await readFile(new URL('../mobile/assets/icon.png',import.meta.url));
const form=(bytes=png,type='image/png')=>{const f=new FormData(); f.append('foto',new Blob([bytes],{type}),'../../foto.png'); return f;};
const cliente=await req('/clientes',admin,'POST',{nombre:'Cliente fotos QA',email:'fotos@ejemplo.test'},201);
const zona=await req('/zonas',admin,'POST',{nombre:'Zona fotos QA'},201);
const mesa=await req('/mesas',admin,'POST',{numero:1,capacidad:4,zonaId:zona.id},201);
const turno=await req('/turnos',admin,'POST',{nombre:'Almuerzo QA',horaInicio:'12:00:00',horaFin:'15:00:00',capacidadMaxima:40},201);
const r=await req('/reservas/operativas',admin,'POST',{clienteId:cliente.id,mesaId:mesa.id,turnoId:turno.id,fecha:'2035-01-15',cantidadPersonas:2,observaciones:'guia13-fotos'},201);
// Snapshot leído de PostgreSQL: Instant de Java tiene ns, PostgreSQL conserva µs.
const antes=await req(`/reservas/${r.id}`,admin);
await req(`/reservas/${r.id}/foto`,null,'POST',form(),401);
await req(`/reservas/${r.id}/foto`,admin,'POST',form(Buffer.from('no imagen')),400);
await req(`/reservas/${r.id}/foto`,admin,'POST',form(Buffer.alloc(4*1024*1024+1)),413);
await req(`/reservas/${r.id}/foto`,admin,'POST',new FormData(),400);
await req('/reservas/999999/foto',admin,'POST',form(),404);
const password=randomUUID()+'aA1!';
await req('/auth/register',null,'POST',{nombre:'Cliente sin permiso',email:'sinpermiso@ejemplo.test',password},201);
const token=(await req('/auth/login',null,'POST',{email:'sinpermiso@ejemplo.test',password})).accessToken;
await req(`/reservas/${r.id}/foto`,token,'POST',form(),403);
const foto=await req(`/reservas/${r.id}/foto`,admin,'POST',form(),201);
assert.equal(foto.reservaId,r.id); assert.match(foto.filename,/^[a-f0-9-]{36}\.png$/);
const bytes=await req(foto.url.substring(4),admin,'GET',undefined,200,true);
assert.equal(bytes.length,foto.size); assert.deepEqual(bytes.slice(0,8),new Uint8Array([137,80,78,71,13,10,26,10]));
assert.deepEqual(await req(`/reservas/${r.id}`,admin),antes);
assert.equal((await req(`/reservas/${r.id}/historial`,admin)).length,1);
await req(foto.url.substring(4),null,'GET',undefined,401);
await req(foto.url.substring(4),token,'GET',undefined,403);
await req(`/reservas/999999/fotos/${foto.id}`,admin,'GET',undefined,404);
console.log(JSON.stringify({result:'PASS',phase:'multipart real, permisos, contenido, tamaño y reserva intacta',requests:count}));
