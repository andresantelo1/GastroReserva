import { fireEvent, render as renderNative, screen } from '@testing-library/react-native';
import { GastroReservaProvider } from '../src/state/GastroReservaContext';
const render = (ui: React.ReactElement) => renderNative(ui, { wrapper: GastroReservaProvider });
import Inicio from '../src/app/laboratorio';
import Clientes from '../src/app/clientes/index';
import ClienteDetalle from '../src/app/clientes/[id]';
import Reservas from '../src/app/reservas/index';
import ReservaDetalle from '../src/app/reservas/[id]';
import Ayuda from '../src/app/ayuda';
import NotFound from '../src/app/+not-found';
import { ReturnButton } from '../src/components/ReturnButton';
import { clientesDemo, reservasDemo } from '../src/data/demoData';

const mockRouter = { push: jest.fn(), back: jest.fn(), replace: jest.fn(), canGoBack: jest.fn() };
let mockParams: { id?: string | string[] } = {};

// Pruebas unitarias de pantallas/contratos: no simulan el historial nativo.
// SDK 57 testing-library de Expo Router requiere RNTL 13; conservamos RNTL 14
// y verificamos la navegación integrada por separado en el emulador Android.
jest.mock('expo-router', () => ({
  useRouter: () => mockRouter,
  useLocalSearchParams: () => mockParams,
  Link: ({ children, href, replace }: { children: React.ReactElement; href: unknown; replace?: boolean }) =>
    require('react').cloneElement(children, { onPress: () => (replace ? mockRouter.replace : mockRouter.push)(href) }),
}));

beforeEach(() => {
  jest.clearAllMocks();
  mockParams = {};
  mockRouter.canGoBack.mockReturnValue(true);
});

test('inicio: métricas derivadas, aviso local y cinco destinos', async () => {
  await render(<Inicio />);
  expect(screen.getByLabelText('Clientes: 4')).toBeOnTheScreen();
  expect(screen.getByLabelText('Reservas: 5')).toBeOnTheScreen();
  expect(screen.getByLabelText('Clientes sin reservas: 1')).toBeOnTheScreen();
  expect(screen.getByLabelText('Reservas vigentes: 3')).toBeOnTheScreen();
  expect(screen.getByText(/Estos indicadores son locales/)).toBeOnTheScreen();
  for (const [label, path] of [['Datos reales →', '/remoto'], ['Diagnóstico del backend', '/diagnostico'], ['Explorar clientes', '/clientes'], ['Explorar reservas', '/reservas'], ['Acerca de la práctica', '/ayuda']]) {
    await fireEvent.press(screen.getByText(new RegExp(label)));
    expect(mockRouter.push).toHaveBeenLastCalledWith(path);
  }
});

test('lista cuatro clientes y pasa sólo su ID al seleccionar', async () => {
  await render(<Clientes />);
  expect(screen.getAllByRole('button')).toHaveLength(4);
  for (const cliente of clientesDemo) {
    await fireEvent.press(screen.getByRole('button', { name: new RegExp(cliente.nombre) }));
    expect(mockRouter.push).toHaveBeenLastCalledWith({ pathname: '/clientes/[id]', params: { id: String(cliente.id) } });
  }
});

test.each([[1, [101, 102]], [2, [103]], [3, [104, 105]], [4, []]] as const)(
  'detalle de cliente %s: relación 1:N sin datos cruzados', async (id, ids) => {
    mockParams = { id: String(id) };
    await render(<ClienteDetalle />);
    const cliente = clientesDemo.find((item) => item.id === id)!;
    expect(screen.getByText(`Cliente #${id}`)).toBeOnTheScreen();
    expect(screen.getByText(cliente.activo ? 'Activo' : 'Inactivo')).toBeOnTheScreen();
    for (const reserva of reservasDemo) {
      const link = screen.queryByRole('link', { name: new RegExp(`Ver detalle de reserva #${reserva.id},`) });
      if ((ids as readonly number[]).includes(reserva.id)) {
        expect(link).toBeOnTheScreen();
        await fireEvent.press(link!);
        expect(mockRouter.push).toHaveBeenLastCalledWith({ pathname: '/reservas/[id]', params: { id: String(reserva.id) } });
      } else expect(link).toBeNull();
    }
    if (ids.length === 0) expect(screen.getByText('Sin reservas')).toBeOnTheScreen();
  },
);

test('catálogo: cinco reservas con sus dueños y enlace al detalle', async () => {
  await render(<Reservas />);
  expect(screen.getAllByRole('link', { name: /Ver detalle de reserva/ })).toHaveLength(5);
  await fireEvent.press(screen.getByText('+ Crear reserva local'));
  expect(mockRouter.push).toHaveBeenLastCalledWith('/reservas/nuevo');
  await fireEvent.press(screen.getByRole('link', { name: /reserva #103, Luis Pérez/ }));
  expect(mockRouter.push).toHaveBeenCalledWith({ pathname: '/reservas/[id]', params: { id: '103' } });
});

test.each(reservasDemo)('reserva $id: datos y enlace a su cliente', async (reserva) => {
  mockParams = { id: String(reserva.id) };
  await render(<ReservaDetalle />);
  expect(screen.getByText(`Reserva #${reserva.id} · Mesa ${reserva.mesaNumero}`)).toBeOnTheScreen();
  await fireEvent.press(screen.getByText(/^Ver cliente:/));
  expect(mockRouter.push).toHaveBeenCalledWith({ pathname: '/clientes/[id]', params: { id: String(reserva.clienteId) } });
});

test.each([
  [ClienteDetalle, '999', 'Cliente no encontrado', 'Ir a clientes', '/clientes'],
  [ClienteDetalle, 'abc', 'ID de cliente inválido', 'Ir a clientes', '/clientes'],
  [ClienteDetalle, undefined, 'ID de cliente inválido', 'Ir a clientes', '/clientes'],
  [ClienteDetalle, ['1'], 'ID de cliente inválido', 'Ir a clientes', '/clientes'],
  [ReservaDetalle, '999', 'Reserva no encontrada', 'Ir a reservas', '/reservas'],
  [ReservaDetalle, 'abc', 'ID de reserva inválido', 'Ir a reservas', '/reservas'],
  [ReservaDetalle, '0', 'ID de reserva inválido', 'Ir a reservas', '/reservas'],
] as const)('error de registro controlado %#', async (Detalle, id, titulo, enlace, destino) => {
  mockParams = { id: Array.isArray(id) ? [...id] : id as string | undefined };
  await render(<Detalle />);
  expect(screen.getByText(titulo)).toBeOnTheScreen();
  await fireEvent.press(screen.getByText(enlace));
  expect(mockRouter.replace).toHaveBeenCalledWith(destino);
});

test('el regreso usa back cuando hay historial', async () => {
  await render(<ReturnButton destinoSiNoHayHistorial="/clientes" />);
  await fireEvent.press(screen.getByRole('button', { name: 'Volver' }));
  expect(mockRouter.back).toHaveBeenCalledTimes(1);
  expect(mockRouter.replace).not.toHaveBeenCalled();
});

test.each(['/', '/clientes', '/reservas'] as const)('sin historial reemplaza por %s', async (destino) => {
  mockRouter.canGoBack.mockReturnValue(false);
  await render(<ReturnButton destinoSiNoHayHistorial={destino} />);
  await fireEvent.press(screen.getByRole('button', { name: 'Volver' }));
  expect(mockRouter.replace).toHaveBeenCalledWith(destino);
  expect(mockRouter.back).not.toHaveBeenCalled();
});

test('ayuda conserva ambos enlaces de prueba', async () => {
  await render(<Ayuda />);
  await fireEvent.press(screen.getByText('Probar cliente 999'));
  expect(mockRouter.push).toHaveBeenLastCalledWith({ pathname: '/clientes/[id]', params: { id: '999' } });
  await fireEvent.press(screen.getByText('Probar reserva con ID inválido: abc'));
  expect(mockRouter.push).toHaveBeenLastCalledWith({ pathname: '/reservas/[id]', params: { id: 'abc' } });
});

test('ruta desconocida ofrece recuperación al inicio', async () => {
  await render(<NotFound />);
  expect(screen.getByText('Ruta desconocida')).toBeOnTheScreen();
  await fireEvent.press(screen.getByText('Volver al inicio'));
  expect(mockRouter.replace).toHaveBeenCalledWith('/');
});
