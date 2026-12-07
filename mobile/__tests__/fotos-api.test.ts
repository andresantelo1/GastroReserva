import { crearFotosApi } from '../src/infra/http/fotosApi';
import { validarFoto, MAX_FOTO_BYTES } from '../src/domain/fotos';
const fetchOriginal = globalThis.fetch;
const mockFetch = jest.fn();
const local = { uri: 'file:///foto.png', width: 20, height: 20, mimeType: 'image/png', fileSize: 100 };
const id = '12345678-1234-1234-1234-123456789abc';
const dto = { id, reservaId: 81, filename: `${id}.png`, size: 100, contentType: 'image/png', creadoEn: '2026-12-06T13:00:00Z', url: `/api/reservas/81/fotos/${id}` };
const respuesta = (status: number, body: unknown) => ({ status, ok: status < 300, text: async () => JSON.stringify(body) });
beforeEach(() => { globalThis.fetch = mockFetch; mockFetch.mockReset(); });
afterEach(() => { globalThis.fetch = fetchOriginal; });
test('multipart lleva Bearer y campo foto sin fijar Content-Type', async () => {
  const append = jest.spyOn(FormData.prototype, 'append');
  mockFetch.mockResolvedValue(respuesta(201, dto));
  expect(await crearFotosApi('temporal').subir(81, local)).toEqual(dto);
  const [, opciones] = mockFetch.mock.calls[0];
  expect(opciones.body).toBeInstanceOf(FormData);
  expect(append).toHaveBeenCalledWith('foto', { uri: local.uri, name: 'foto.png', type: 'image/png' });
  append.mockRestore();
  expect(new Headers(opciones.headers).get('Authorization')).toBe('Bearer temporal');
  expect(new Headers(opciones.headers).has('Content-Type')).toBe(false);
});
test.each([400,401,403,404,413,500])('HTTP %i no se confunde con subida correcta', async status => {
  mockFetch.mockResolvedValue(respuesta(status,{message:'Error esperado'})); const vencer=jest.fn();
  await expect(crearFotosApi('t',vencer).subir(81,local)).rejects.toHaveProperty('status',status);
  expect(vencer).toHaveBeenCalledTimes(status===401 ? 1 : 0);
});
test.each([0,-1,1.5,NaN])('reserva %s inválida no hace petición', async reservaId => {
  await expect(crearFotosApi('t').subir(reservaId,local)).rejects.toHaveProperty('kind','configuracion');
  expect(mockFetch).not.toHaveBeenCalled();
});
test.each([{...local,fileSize:MAX_FOTO_BYTES+1},{...local,mimeType:'image/gif'}, {...local,width:10000}, {...local,uri:'https://ajeno.test/a.png'}, {...local,fileSize:0}])('imagen inválida %j se rechaza antes de enviar', async foto => {
  expect(validarFoto(foto)).not.toBeNull();
  await expect(crearFotosApi('t').subir(81,foto)).rejects.toHaveProperty('kind','configuracion');
  expect(mockFetch).not.toHaveBeenCalled();
});
test('lista valida pertenencia y nombre generado', async () => {
  mockFetch.mockResolvedValue(respuesta(200,[dto]));
  expect(await crearFotosApi('t').listar(81)).toEqual([dto]);
  for (const cambio of [{reservaId:90},{url:'https://ajeno.test'},{filename:'../../foto.png'},{size:-1}]) {
    mockFetch.mockResolvedValue(respuesta(200,[{...dto,...cambio}]));
    await expect(crearFotosApi('t').listar(81)).rejects.toHaveProperty('kind','formato');
  }
});
test('red caída y sin sesión no fabrican éxito', async () => {
  await expect(crearFotosApi('').subir(81,local)).rejects.toHaveProperty('status',401);
  expect(mockFetch).not.toHaveBeenCalled();
  mockFetch.mockRejectedValue(new Error('Network request failed'));
  await expect(crearFotosApi('t').subir(81,local)).rejects.toHaveProperty('kind','red');
});
