import * as SecureStore from 'expo-secure-store';
import { tokenStorage } from '../src/security/tokenStorage';
import { API_URL } from '../src/infra/http/apiClient';

const acceso = () => ({ token: 'token-ficticio', expiresAt: Date.now() + 60000 });
beforeEach(() => {
  jest.mocked(SecureStore.getItemAsync).mockReset().mockResolvedValue(null);
  jest.mocked(SecureStore.setItemAsync).mockReset().mockResolvedValue(undefined);
  jest.mocked(SecureStore.deleteItemAsync).mockReset().mockResolvedValue(undefined);
});
test('guarda sólo acceso, vencimiento y servidor, nunca contraseña ni identidad', async () => {
  const valor = { ...acceso(), password: 'NO-GUARDAR', nombre: 'Privado', rol: 'HOST' };
  await tokenStorage.guardar(valor);
  const [key, json, opciones] = jest.mocked(SecureStore.setItemAsync).mock.calls[0];
  expect(key).toBe('gastroreserva.access.v1');
  expect(JSON.parse(json)).toEqual({ token: valor.token, expiresAt: valor.expiresAt, apiUrl: API_URL });
  expect(opciones?.keychainAccessible).toBe(SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY);
});
test('lee acceso vigente y devuelve null si no existe', async () => {
  expect(await tokenStorage.leer()).toBeNull();
  const valor = acceso();
  jest.mocked(SecureStore.getItemAsync).mockResolvedValue(JSON.stringify({ ...valor, apiUrl: API_URL }));
  expect(await tokenStorage.leer()).toEqual(valor);
});
test.each(['{roto', 'null', '{}', JSON.stringify({ token: 'x', expiresAt: 1, apiUrl: API_URL }),
  JSON.stringify({ token: 'x', expiresAt: 9999999999999, apiUrl: 'https://otro.test/api' }),
  JSON.stringify({ token: '', expiresAt: 9999999999999, apiUrl: API_URL })])('descarta acceso dañado, vencido o de otro servidor: %s', async texto => {
  jest.mocked(SecureStore.getItemAsync).mockResolvedValue(texto);
  expect(await tokenStorage.leer()).toBeNull();
  expect(SecureStore.deleteItemAsync).toHaveBeenCalledTimes(1);
});
test('errores nativos no se ocultan ni activan almacenamiento inseguro', async () => {
  jest.mocked(SecureStore.setItemAsync).mockRejectedValueOnce(new Error('nativo'));
  await expect(tokenStorage.guardar(acceso())).rejects.toThrow('nativo');
  jest.mocked(SecureStore.getItemAsync).mockRejectedValueOnce(new Error('lectura'));
  await expect(tokenStorage.leer()).rejects.toThrow('lectura');
  jest.mocked(SecureStore.deleteItemAsync).mockRejectedValueOnce(new Error('borrado'));
  await expect(tokenStorage.borrar()).rejects.toThrow('borrado');
  await expect(tokenStorage.guardar(acceso())).resolves.toBeUndefined();
});
test('logout espera un guardado lento y borra después', async () => {
  let terminar!: () => void;
  jest.mocked(SecureStore.setItemAsync).mockImplementationOnce(() => new Promise<void>(resolve => { terminar = resolve; }));
  const guardar = tokenStorage.guardar(acceso());
  await Promise.resolve();
  const borrar = tokenStorage.borrar();
  expect(SecureStore.deleteItemAsync).not.toHaveBeenCalled();
  terminar(); await Promise.all([guardar, borrar]);
  expect(SecureStore.deleteItemAsync).toHaveBeenCalledTimes(1);
});
test('no guarda un acceso expirado', async () => {
  await expect(tokenStorage.guardar({ token: 'x', expiresAt: Date.now() - 1 })).rejects.toThrow('venció');
  expect(SecureStore.setItemAsync).not.toHaveBeenCalled();
});
