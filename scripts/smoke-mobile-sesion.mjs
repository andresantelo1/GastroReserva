// Sólo entorno descartable creado por verify-mobile-clientes.ps1 -Scenario sesion.
import assert from 'node:assert/strict';
import { createHmac, randomUUID } from 'node:crypto';
const base = process.env.SMOKE_API_URL;
const url = new URL(base);
assert(url.hostname === '127.0.0.1' && url.protocol === 'http:' && url.pathname === '/api' && Number(url.port) >= 1024 && url.port !== '8080');
assert.equal(process.env.SMOKE_DISPOSABLE, 'YES');
assert.match(process.env.DB_URL ?? '', /\/gastro_mobile_test$/);
let count = 0;
async function request(path, token, method = 'GET', body, status = 200) {
  const r = await fetch(base + path, { method, headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(15000) });
  const data = path === '/health' ? await r.text() : await r.json();
  assert.equal(r.status, status, `${method} ${path}: estado inesperado`);
  count++; return data;
}
assert.equal(await request('/health'), 'GastroReserva API funcionando');
await request('/clientes', null, 'GET', undefined, 401);
await request('/reservas', null, 'GET', undefined, 401);
await request('/auth/me', null, 'GET', undefined, 401);
await request('/auth/login', null, 'POST', { email: process.env.ADMIN_EMAIL, password: 'incorrecta' }, 401);
const acceso = await request('/auth/login', null, 'POST', { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD });
assert.equal(acceso.tokenType, 'Bearer');
assert(Date.parse(acceso.expiresAt) > Date.now());
const admin = acceso.accessToken;
const identidad = await request('/auth/me', admin);
assert.equal(identidad.rol, 'ADMINISTRADOR');
assert(!('password' in identidad) && !('passwordHash' in identidad));
await request('/clientes', admin);
await request('/reservas', admin);
await request('/clientes', 'jwt-invalido', 'GET', undefined, 401);
// JWT firmado exclusivamente con el secreto efímero de este laboratorio; ya vencido.
const [header, payload] = admin.split('.');
const claims = JSON.parse(Buffer.from(payload, 'base64url').toString());
const old = Math.floor(Date.now() / 1000) - 7200;
const expiredPayload = Buffer.from(JSON.stringify({ ...claims, iat: old, exp: old + 30 })).toString('base64url');
const signed = `${header}.${expiredPayload}`;
const expired = `${signed}.${createHmac('sha256', process.env.JWT_SECRET).update(signed).digest('base64url')}`;
await request('/auth/me', expired, 'GET', undefined, 401);
await request('/clientes', expired, 'GET', undefined, 401);
const password = randomUUID() + 'aA1!';
const campos = { nombre: 'Recepción ficticia 11', email: 'host11@ejemplo.test', rol: 'HOST' };
const host = await request('/usuarios', admin, 'POST', { ...campos, password }, 201);
const hostAccess = await request('/auth/login', null, 'POST', { email: campos.email, password });
const token = hostAccess.accessToken;
assert.equal((await request('/auth/me', token)).rol, 'HOST');
await request('/clientes', token);
// El mismo JWT no congela permisos: la identidad se obtiene otra vez de PostgreSQL.
await request(`/usuarios/${host.id}`, admin, 'PUT', { ...campos, rol: 'MESERO', activo: true });
assert.equal((await request('/auth/me', token)).rol, 'MESERO');
await request('/clientes', token, 'GET', undefined, 403);
await request(`/usuarios/${host.id}`, admin, 'PUT', { ...campos, activo: false });
await request('/auth/me', token, 'GET', undefined, 401);
await request('/clientes', token, 'GET', undefined, 401);
console.log(JSON.stringify({ result: 'PASS', requests: count, database: 'temporal', credentialsLogged: false, scope: 'login, me, Bearer, 401/403, JWT expirado, rol y cuenta vigentes' }));
