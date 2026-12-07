import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Alert, Text, Text as MockText } from 'react-native';
import Inicio from '../src/app/index';
import Acceso from '../src/app/acceso';
import Reservar from '../src/app/mi/reservar';
import MisReservas from '../src/app/mi/reservas';
import Perfil from '../src/app/mi/perfil';
import Opiniones from '../src/app/mi/opiniones';
import Avisos from '../src/app/mi/avisos';
import Atencion from '../src/app/atencion/index';
import Abrir from '../src/app/atencion/abrir';
import Pedido from '../src/app/atencion/pedido/[id]';
import { CartaScreen } from '../src/components/CartaScreen';
import { RoleGate } from '../src/components/AppUi';
import { iniciarSesionApp, registrarCliente } from '../src/infra/http/authApi';
import { reserva, cliente, turno, zona, disponibilidad, producto, pedido, mesa } from './app-fixtures';
const mockRouter = { push: jest.fn(), replace: jest.fn() };
let mockParams: Record<string, string> = {};
let mockSesion: { usuarioId: number; nombre: string; rol: string; token: string } | null = { usuarioId: 2, nombre: 'Prueba', rol: 'CLIENTE', token: 'test' };
const mockApi = { opciones: jest.fn(), disponibilidad: jest.fn(), reservar: jest.fn(), reservas: jest.fn(), cancelar: jest.fn(), perfil: jest.fn(), guardarPerfil: jest.fn(), opiniones: jest.fn(), opinar: jest.fn(), avisos: jest.fn(), carta: jest.fn() };
const mockMesero = { agenda: jest.fn(), pedido: jest.fn(), historial: jest.fn(), carta: jest.fn(), agregar: jest.fn(), cantidad: jest.fn(), quitar: jest.fn(), estado: jest.fn(), crear: jest.fn(), finalizarReserva: jest.fn(), finalizarApertura: jest.fn(), mesas: jest.fn(), abrir: jest.fn() };
const mockEntrar = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => mockRouter, useLocalSearchParams: () => mockParams, useFocusEffect: (cb: () => void) => require('react').useEffect(cb, [cb]), Redirect: ({ href }: { href: string }) => <MockText>Destino {href}</MockText> }));
jest.mock('../src/state/RemoteSessionContext', () => ({ useRemoteSession: () => ({ sesion: mockSesion, clienteAppApi: mockApi, meseroApi: mockMesero, entrar: mockEntrar, salir: jest.fn() }) }));
jest.mock('../src/infra/http/authApi', () => ({ ...jest.requireActual('../src/infra/http/authApi'), iniciarSesionApp: jest.fn(), registrarCliente: jest.fn() }));
beforeEach(() => {
  jest.clearAllMocks(); [...Object.values(mockApi), ...Object.values(mockMesero)].forEach(f => f.mockReset());
  mockParams = { id: '4' }; mockSesion = { usuarioId: 2, nombre: 'Prueba', rol: 'CLIENTE', token: 'test' };
  mockApi.opciones.mockResolvedValue({ turnos: [turno], zonas: [zona] }); mockApi.disponibilidad.mockResolvedValue(disponibilidad); mockApi.reservar.mockResolvedValue(reserva); mockApi.reservas.mockResolvedValue([reserva]); mockApi.cancelar.mockResolvedValue({ ...reserva, estado: 'CANCELADA' });
  mockApi.perfil.mockResolvedValue(cliente); mockApi.guardarPerfil.mockResolvedValue({ ...cliente, nombre: 'Ana', telefono: '123' }); mockApi.carta.mockResolvedValue([producto]); mockApi.opiniones.mockResolvedValue([]); mockApi.opinar.mockResolvedValue({ id: 1 }); mockApi.avisos.mockResolvedValue({ eventos: [], ultimoId: 0, hayMas: false });
  mockMesero.agenda.mockResolvedValue({ reservas: [{ ...reserva, estado: 'SENTADA' }], aperturas: [], pedidos: [] });
  mockMesero.pedido.mockResolvedValue(pedido); mockMesero.historial.mockResolvedValue([]); mockMesero.carta.mockResolvedValue([producto]); mockMesero.agregar.mockResolvedValue(pedido); mockMesero.cantidad.mockResolvedValue(pedido); mockMesero.quitar.mockResolvedValue(pedido); mockMesero.estado.mockResolvedValue(pedido); mockMesero.crear.mockResolvedValue(pedido); mockMesero.mesas.mockResolvedValue([mesa]); mockMesero.abrir.mockResolvedValue({ id: 3 });
  jest.spyOn(Alert, 'alert').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());
async function confirmar() { const botones = jest.mocked(Alert.alert).mock.calls.at(-1)![2]!; await act(async () => botones.find(b => b.text === 'Confirmar')!.onPress!()); }
async function buscarMesa() {
  await screen.findByText('Horario'); await fireEvent.changeText(screen.getByLabelText('Fecha (AAAA-MM-DD)'), reserva.fecha);
  await fireEvent.press(screen.getByRole('radio', { name: /Almuerzo/ })); await fireEvent.press(screen.getByText('Buscar mesas disponibles'));
  await fireEvent.press(await screen.findByRole('radio', { name: /Mesa 1/ }));
}
test('inicio ofrece registro sin datos administrativos y redirige según rol', async () => {
  mockSesion = null; await render(<Inicio />); expect(screen.getByText('Tu próxima mesa, a un toque.')).toBeOnTheScreen(); expect(screen.queryByText('Clientes: 4')).toBeNull();
  await fireEvent.press(screen.getByText('Crear una cuenta →')); expect(mockRouter.push).toHaveBeenCalledWith({ pathname: '/acceso', params: { registro: 'si' } });
});
test.each(['CLIENTE', 'MESERO', 'HOST', 'ADMINISTRADOR'])('barrera cliente no monta datos de rol %s equivocado', async rol => {
  mockSesion!.rol = rol; await render(<RoleGate rol="CLIENTE"><Text>Privado cliente</Text></RoleGate>);
  expect(!!screen.queryByText('Privado cliente')).toBe(rol === 'CLIENTE');
});
test('acceso sin sesión redirige, no monta los hijos', async () => {
  mockSesion = null; await render(<RoleGate rol="CLIENTE"><Text>Privado cliente</Text></RoleGate>); expect(screen.getByText('Destino /acceso')).toBeOnTheScreen(); expect(screen.queryByText('Privado cliente')).toBeNull();
});
test('registro valida y luego pide login sin reenviar contraseña automáticamente', async () => {
  mockSesion = null; mockParams = { registro: 'si' }; jest.mocked(registrarCliente).mockResolvedValue();
  await render(<Acceso />); await fireEvent.press(screen.getByText('Crear mi cuenta')); expect(registrarCliente).not.toHaveBeenCalled();
  await fireEvent.changeText(screen.getByLabelText('Nombre'), 'Ana'); await fireEvent.changeText(screen.getByLabelText('Correo electrónico'), 'ana@ejemplo.test');
  await fireEvent.changeText(screen.getByLabelText('Contraseña'), 'Ejemplo123'); await fireEvent.changeText(screen.getByLabelText('Repetí la contraseña'), 'Ejemplo123');
  await fireEvent.press(screen.getByText('Crear mi cuenta')); expect(await screen.findByText('Tu cuenta está creada. Iniciá sesión para reservar.')).toBeOnTheScreen();
  expect(iniciarSesionApp).not.toHaveBeenCalled(); expect(screen.getByLabelText('Contraseña').props.value).toBe('');
});
test('reserva sólo se guarda tras confirmación y con la disponibilidad consultada', async () => {
  await render(<Reservar />); await buscarMesa(); await fireEvent.press(screen.getByText('Solicitar mi reserva')); expect(mockApi.reservar).not.toHaveBeenCalled();
  await confirmar(); expect(await screen.findByText('¡Reserva solicitada!')).toBeOnTheScreen();
  expect(mockApi.reservar).toHaveBeenCalledWith({ fecha: reserva.fecha, turnoId: 1, mesaId: 1, cantidadPersonas: 2, observaciones: '' }, expect.anything());
});
test('cambiar fecha invalida mesa elegida y obliga a consultar otra vez', async () => {
  await render(<Reservar />); await buscarMesa(); await fireEvent.changeText(screen.getByLabelText('Fecha (AAAA-MM-DD)'), '2030-12-21');
  expect(screen.queryByText('Solicitar mi reserva')).toBeNull(); expect(mockApi.reservar).not.toHaveBeenCalled();
});
test('doble confirmación no duplica la reserva; un 422 conserva los campos', async () => {
  let rechazar!: (e: Error) => void; mockApi.reservar.mockImplementationOnce(() => new Promise((_r, reject) => { rechazar = reject; }));
  await render(<Reservar />); await buscarMesa(); await fireEvent.changeText(screen.getByLabelText('Observaciones (opcional)'), 'Ventana');
  await fireEvent.press(screen.getByText('Solicitar mi reserva')); await confirmar(); await confirmar(); expect(mockApi.reservar).toHaveBeenCalledTimes(1);
  await act(async () => rechazar(new Error('HTTP 422: mesa ocupada'))); expect(await screen.findByText('HTTP 422: mesa ocupada')).toBeOnTheScreen();
  expect(screen.getByLabelText('Observaciones (opcional)').props.value).toBe('Ventana'); expect(screen.queryByText('¡Reserva solicitada!')).toBeNull(); expect(screen.getByText('Solicitar mi reserva')).toBeDisabled();
});
test('respuesta tardía de disponibilidad no actualiza pantalla desmontada', async () => {
  let resolver!: (v: typeof disponibilidad) => void; mockApi.disponibilidad.mockImplementationOnce(() => new Promise(r => { resolver = r; }));
  const view = await render(<Reservar />); await screen.findByText('Horario');
  await fireEvent.changeText(screen.getByLabelText('Fecha (AAAA-MM-DD)'), reserva.fecha); await fireEvent.press(screen.getByRole('radio', { name: /Almuerzo/ })); await fireEvent.press(screen.getByText('Buscar mesas disponibles'));
  const signal = mockApi.disponibilidad.mock.calls[0][1]; await view.unmount(); expect(signal.aborted).toBe(true); await act(async () => resolver(disponibilidad)); expect(mockApi.reservar).not.toHaveBeenCalled();
});
test('vacío de disponibilidad no permite reservar', async () => {
  mockApi.disponibilidad.mockResolvedValue({ ...disponibilidad, mesas: [] }); await render(<Reservar />); await screen.findByText('Horario');
  await fireEvent.changeText(screen.getByLabelText('Fecha (AAAA-MM-DD)'), reserva.fecha); await fireEvent.press(screen.getByRole('radio', { name: /Almuerzo/ })); await fireEvent.press(screen.getByText('Buscar mesas disponibles'));
  expect(await screen.findByText(/No quedan mesas/)).toBeOnTheScreen(); expect(screen.queryByText('Solicitar mi reserva')).toBeNull();
});
test('mis reservas oculta cancelación para estado terminal y confirma la propia', async () => {
  mockApi.reservas.mockResolvedValue([reserva, { ...reserva, id: 8, estado: 'FINALIZADA' }]); await render(<MisReservas />);
  await fireEvent.press(await screen.findByText('Cancelar reserva #7')); expect(mockApi.cancelar).not.toHaveBeenCalled(); expect(screen.queryByText('Cancelar reserva #8')).toBeNull();
  await confirmar(); expect(mockApi.cancelar).toHaveBeenCalledWith(7, expect.anything());
});
test('lista caída muestra error y permite recuperar, sin fingir vacío', async () => {
  mockApi.reservas.mockRejectedValueOnce(new Error('Sin conexión')).mockResolvedValueOnce([]); await render(<MisReservas />); expect(await screen.findByText('Sin conexión')).toBeOnTheScreen();
  expect(screen.queryByText('No tenés reservas en esta vista.')).toBeNull(); await fireEvent.press(screen.getByText('Reintentar')); expect(await screen.findByText('No tenés reservas en esta vista.')).toBeOnTheScreen();
});
test('perfil sólo edita nombre y teléfono, conserva cambios si falla', async () => {
  mockApi.guardarPerfil.mockRejectedValueOnce(new Error('Sin conexión')); await render(<Perfil />);
  await fireEvent.changeText(await screen.findByLabelText('Tu nombre'), 'Ana'); await fireEvent.press(screen.getByText('Guardar mi perfil'));
  expect(await screen.findByText('Sin conexión')).toBeOnTheScreen(); expect(screen.getByLabelText('Tu nombre').props.value).toBe('Ana'); expect(mockApi.guardarPerfil).toHaveBeenCalledWith('Ana', '', expect.anything());
});
test('carta busca en productos disponibles y muestra precio', async () => {
  await render(<CartaScreen />); expect(await screen.findByText('Bs 20.50')).toBeOnTheScreen(); await fireEvent.changeText(screen.getByLabelText('Buscar un plato'), 'No existe'); expect(screen.getByText('No hay productos disponibles que coincidan.')).toBeOnTheScreen();
});
test('opinión sólo habilita finalizadas sin opinión y exige comentario', async () => {
  mockApi.reservas.mockResolvedValue([reserva, { ...reserva, id: 8, estado: 'FINALIZADA' }]); await render(<Opiniones />);
  await fireEvent.press(await screen.findByRole('radio', { name: /Reserva #8/ })); expect(screen.queryByRole('radio', { name: /Reserva #7/ })).toBeNull();
  await fireEvent.press(screen.getByText('Enviar opinión')); await confirmar(); expect(mockApi.opinar).not.toHaveBeenCalled();
  await fireEvent.changeText(screen.getByLabelText('Tu comentario'), 'Muy bien'); await fireEvent.press(screen.getByText('Enviar opinión')); await confirmar(); expect(mockApi.opinar).toHaveBeenCalledWith(8, 5, 'Muy bien', expect.anything());
});
test('avisos pagina por cursor y actualiza sin duplicados', async () => {
  const evento = { id: 1, reservaId: 7, tipo: 'CREACION', estado: 'SOLICITADA', creadoEn: '2026-12-06T12:00:00Z' };
  mockApi.avisos.mockResolvedValueOnce({ eventos: [evento], ultimoId: 1, hayMas: true }).mockResolvedValueOnce({ eventos: [{ ...evento, id: 2, estado: 'CONFIRMADA' }], ultimoId: 2, hayMas: false });
  await render(<Avisos />); await fireEvent.press(await screen.findByText('Cargar más avisos')); expect(await screen.findByText('Confirmada')).toBeOnTheScreen(); expect(mockApi.avisos).toHaveBeenLastCalledWith(1, expect.anything()); expect(screen.getAllByText('Reserva #7')).toHaveLength(2);
});
test('mesero crea pedido sólo con confirmación para visita sentada', async () => {
  mockSesion!.rol = 'MESERO'; mockSesion!.usuarioId = 5; await render(<Atencion />); await fireEvent.press(await screen.findByText('Tomar pedido · mesa 1')); expect(mockMesero.crear).not.toHaveBeenCalled();
  await confirmar(); expect(mockMesero.crear).toHaveBeenCalledWith({ reservaId: 7 }, expect.anything()); expect(mockRouter.push).toHaveBeenCalledWith({ pathname: '/atencion/pedido/[id]', params: { id: '4' } });
});
test('visita con pedido abierto no permite finalizar ni crear otro pedido', async () => {
  mockMesero.agenda.mockResolvedValue({ reservas: [{ ...reserva, estado: 'SENTADA' }], aperturas: [], pedidos: [pedido] }); await render(<Atencion />); await screen.findByText('Visitas en atención');
  expect(screen.queryByText('Finalizar visita · mesa 1')).toBeNull(); expect(screen.queryByText('Tomar pedido · mesa 1')).toBeNull();
});
test('pedido de otro mesero es sólo lectura en móvil', async () => {
  mockSesion!.rol = 'MESERO'; await render(<Pedido />); expect(await screen.findByText(/Consulta únicamente/)).toBeOnTheScreen(); expect(screen.queryByText('Agregar producto')).toBeNull(); expect(screen.queryByText('Pasar a En preparación')).toBeNull();
});
test('pedido propio agrega ítems, respeta total servidor y valida motivo de cancelación', async () => {
  mockSesion!.rol = 'MESERO'; mockSesion!.usuarioId = 5; await render(<Pedido />); await fireEvent.press(await screen.findByRole('radio', { name: /Sopa/ })); await fireEvent.press(screen.getByText('Agregar producto'));
  expect(mockMesero.agregar).toHaveBeenCalledWith(4, 1, 1, expect.anything()); expect(await screen.findByText('Total operativo: Bs 41.00')).toBeOnTheScreen();
  await fireEvent.press(screen.getByText('Pasar a Cancelado')); await confirmar(); expect(mockMesero.estado).not.toHaveBeenCalled(); expect(screen.getByText('Escribí un motivo para cancelar.')).toBeOnTheScreen();
});
test('abrir mesa valida capacidad y fecha antes de HTTP', async () => {
  await render(<Abrir />); await fireEvent.press(await screen.findByRole('radio', { name: /Mesa 1/ })); await fireEvent.changeText(screen.getByLabelText('Personas'), '7'); await fireEvent.press(screen.getByText('Abrir atención')); await confirmar(); expect(mockMesero.abrir).not.toHaveBeenCalled();
  await fireEvent.changeText(screen.getByLabelText('Personas'), '2'); await fireEvent.changeText(screen.getByLabelText('Fecha de finalización (AAAA-MM-DD)'), '2030-12-20'); await fireEvent.changeText(screen.getByLabelText('Hora de finalización (HH:MM)'), '14:00'); await fireEvent.press(screen.getByText('Abrir atención')); await confirmar(); expect(mockMesero.abrir).toHaveBeenCalledWith(1, 2, '2030-12-20T14:00:00', expect.anything());
});
