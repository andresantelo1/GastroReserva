import { act, fireEvent, render, screen } from '@testing-library/react-native';
import Fotos from '../src/app/remoto/fotos';
import { reserva } from '../test-fixtures/reservaRemota';
const mockApi = { listar: jest.fn(), subir: jest.fn() };
const mockReservas = { listar: jest.fn() };
const mockGallery = jest.fn(), mockCamera = jest.fn(), mockPermission = jest.fn();
jest.mock('expo-image-picker', () => ({ launchImageLibraryAsync: (...a: unknown[]) => mockGallery(...a), launchCameraAsync: (...a: unknown[]) => mockCamera(...a), requestCameraPermissionsAsync: () => mockPermission() }));
jest.mock('expo-router', () => ({ useRouter: () => ({ replace: jest.fn() }), useFocusEffect: (cb: () => void) => require('react').useEffect(cb,[cb]) }));
jest.mock('../src/state/RemoteSessionContext', () => ({ useRemoteSession: () => ({ reservasApi:mockReservas, fotosApi:mockApi }) }));
const local = { uri:'file:///foto.png',width:20,height:20,mimeType:'image/png',fileSize:100 };
beforeEach(() => {
  [mockGallery,mockCamera,mockPermission,...Object.values(mockApi),mockReservas.listar].forEach(m=>m.mockReset());
  mockReservas.listar.mockResolvedValue([reserva]); mockGallery.mockResolvedValue({canceled:false,assets:[local]});
  mockPermission.mockResolvedValue({granted:true}); mockCamera.mockResolvedValue({canceled:true});
  mockApi.subir.mockResolvedValue({reservaId:81,filename:'uuid.png',size:100}); mockApi.listar.mockResolvedValue([]);
});
async function abrir() { await render(<Fotos />); await screen.findByText(/Reserva #81/); }
async function elegirReserva() { await fireEvent.press(screen.getByRole('button',{name:/Reserva #81/})); }
test('sin reserva no abre selector ni pide permisos al entrar',async()=>{
  await abrir(); await fireEvent.press(screen.getByText('Galería'));
  expect(screen.getByText('Primero seleccioná una reserva.')).toBeTruthy();
  expect(mockGallery).not.toHaveBeenCalled(); expect(mockPermission).not.toHaveBeenCalled();
});
test('galería muestra vista local; sólo botón Subir envía y permite confirmar en lista',async()=>{
  await abrir(); await elegirReserva(); await fireEvent.press(screen.getByText('Galería'));
  expect(await screen.findByLabelText('Imagen elegida, aún no enviada')).toBeTruthy();
  expect(mockPermission).not.toHaveBeenCalled(); expect(mockApi.subir).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByText('Subir imagen a la reserva'));
  expect(await screen.findByText(/Guardada en el servidor/)).toBeTruthy();
  expect(mockApi.subir).toHaveBeenCalledWith(81,local,expect.anything());
  expect(screen.queryByLabelText('Imagen elegida, aún no enviada')).toBeNull();
  await fireEvent.press(screen.getByText('Consultar adjuntos guardados'));
  expect(await screen.findByText('0 adjuntos confirmados por el servidor.')).toBeTruthy();
});
test('cancelar selector no sube ni da error de red',async()=>{
  mockGallery.mockResolvedValue({canceled:true}); await abrir(); await elegirReserva();
  await fireEvent.press(screen.getByText('Galería'));
  expect(await screen.findByText(/Selección cancelada/)).toBeTruthy(); expect(mockApi.subir).not.toHaveBeenCalled();
});
test.each([true,false])('denegación de cámara canAskAgain=%s se respeta',async canAskAgain=>{
  mockPermission.mockResolvedValue({granted:false,canAskAgain}); await abrir(); await elegirReserva();
  await fireEvent.press(screen.getByText('Tomar fotografía'));
  expect(await screen.findByText(canAskAgain ? /No diste permiso/ : /Cámara sin permiso/)).toBeTruthy();
  expect(mockCamera).not.toHaveBeenCalled();
});
test('cámara disponible se invoca después de permiso',async()=>{
  await abrir(); await elegirReserva(); await fireEvent.press(screen.getByText('Tomar fotografía'));
  expect(mockPermission).toHaveBeenCalledTimes(1); expect(mockCamera).toHaveBeenCalledTimes(1);
});
test('archivo grande y cámara no disponible producen mensajes controlados',async()=>{
  mockGallery.mockResolvedValue({canceled:false,assets:[{...local,fileSize:5*1024*1024}]});
  await abrir(); await elegirReserva(); await fireEvent.press(screen.getByText('Galería'));
  expect(await screen.findByText('La imagen debe pesar hasta 4 MiB.')).toBeTruthy();
  mockCamera.mockRejectedValue(new Error('Cámara no disponible')); await fireEvent.press(screen.getByText('Tomar fotografía'));
  expect(await screen.findByText('Cámara no disponible')).toBeTruthy(); expect(mockApi.subir).not.toHaveBeenCalled();
});
test('fallo de subida mantiene imagen para revisión, sin falso éxito',async()=>{
  mockApi.subir.mockRejectedValue(new Error('HTTP 413: archivo grande')); await abrir(); await elegirReserva();
  await fireEvent.press(screen.getByText('Galería')); await fireEvent.press(screen.getByText('Subir imagen a la reserva'));
  expect(await screen.findByText(/HTTP 413/)).toBeTruthy(); expect(screen.queryByText(/Guardada en el servidor/)).toBeNull();
  expect(screen.getByLabelText('Imagen elegida, aún no enviada')).toBeTruthy();
});
test('salir mientras selector está abierto ignora su resultado tardío',async()=>{
  let resolver!: (v:unknown)=>void;
  mockGallery.mockImplementation(()=>new Promise(r=>{resolver=r;})); await abrir(); await elegirReserva();
  await fireEvent.press(screen.getByText('Galería')); await screen.unmount();
  await act(async()=>resolver({canceled:false,assets:[local]})); expect(mockApi.subir).not.toHaveBeenCalled();
});
