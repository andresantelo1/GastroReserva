import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Alert, Text } from 'react-native';
import { GastroReservaProvider, useGastroReserva } from '../src/state/GastroReservaContext';
import { ClienteForm } from '../src/components/ClienteForm';
import { clientesDemo } from '../src/data/demoData';
import Inicio from '../src/app/laboratorio';
import Clientes from '../src/app/clientes/index';
import NuevoCliente from '../src/app/clientes/nuevo';
import EditarCliente from '../src/app/clientes/editar/[id]';
import ClienteDetalle from '../src/app/clientes/[id]';
import Reservas from '../src/app/reservas/index';
import ReservaDetalle from '../src/app/reservas/[id]';
import NuevaReserva from '../src/app/reservas/nuevo';

// Varios eventos reales de React por recorrido; margen para ejecutar junto al emulador.
jest.setTimeout(15000);

let mockParams = { id: '5' };
const mockRouter = { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => false };
jest.mock('expo-router', () => ({
  useRouter: () => mockRouter,
  useLocalSearchParams: () => mockParams,
  Link: ({ children, href }: { children: React.ReactElement; href: unknown }) => require('react').cloneElement(children, { onPress: () => mockRouter.push(href) }),
}));
beforeEach(() => { jest.clearAllMocks(); mockParams = { id: '5' }; });
afterEach(() => jest.restoreAllMocks());

test('nombre/correo obligatorios; mantiene texto y revalida duplicados sin distinguir mayúsculas', async () => {
  const guardar = jest.fn();
  await render(<ClienteForm clientes={clientesDemo} alGuardar={guardar} />);
  await fireEvent.press(screen.getByText('Crear cliente'));
  expect(screen.getByText(/Nombre obligatorio/)).toBeOnTheScreen();
  expect(screen.getByText(/Escribí un correo válido/)).toBeOnTheScreen();
  await fireEvent.changeText(screen.getByLabelText('Nombre'), 'Rosa López');
  await fireEvent.changeText(screen.getByLabelText('Correo'), ' ANA@ejemplo.test ');
  await fireEvent.press(screen.getByText('Crear cliente'));
  expect(screen.getByText('Ya existe un cliente con ese correo.')).toBeOnTheScreen();
  expect(screen.getByDisplayValue('Rosa López')).toBeOnTheScreen();
  expect(guardar).not.toHaveBeenCalled();
  await fireEvent.changeText(screen.getByLabelText('Correo'), ' ROSA@ejemplo.test ');
  await fireEvent.press(screen.getByText('Crear cliente'));
  await fireEvent.press(screen.getByText('Crear cliente'));
  expect(guardar).toHaveBeenCalledTimes(1);
  expect(guardar).toHaveBeenCalledWith({ nombre: 'Rosa López', email: 'rosa@ejemplo.test', telefono: '', activo: true });
});

test('flujo compartido: crear, editar, cancelar, eliminar y reiniciar; sin HTTP', async () => {
  const fetchSpy = jest.spyOn(globalThis, 'fetch');
  const alerta = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  const vista = await render(<NuevoCliente />, { wrapper: GastroReservaProvider });
  await fireEvent.changeText(screen.getByLabelText('Nombre'), 'Rosa López');
  await fireEvent.changeText(screen.getByLabelText('Correo'), 'rosa@ejemplo.test');
  await fireEvent.press(screen.getByText('Crear cliente'));
  expect(mockRouter.replace).toHaveBeenLastCalledWith('/clientes');
  await vista.rerender(<Inicio />);
  expect(screen.getByLabelText('Clientes: 5')).toBeOnTheScreen();
  await vista.rerender(<Clientes />);
  expect(screen.getByRole('button', { name: /Rosa López/ })).toBeOnTheScreen();
  await vista.rerender(<NuevaReserva />);
  expect(screen.getByRole('radio', { name: 'Rosa López' })).toBeEnabled();
  await vista.rerender(<EditarCliente />);
  expect(screen.getByDisplayValue('rosa@ejemplo.test')).toBeOnTheScreen();
  await fireEvent.changeText(screen.getByLabelText('Nombre'), 'Rosa actualizada');
  await fireEvent(screen.getByLabelText('Cliente activo'), 'valueChange', false);
  await fireEvent.press(screen.getByText('Guardar cambios'));
  expect(mockRouter.replace).toHaveBeenLastCalledWith({ pathname: '/clientes/[id]', params: { id: '5' } });
  await vista.rerender(<Clientes />);
  expect(screen.getByRole('button', { name: /Rosa actualizada/ })).toBeOnTheScreen();
  await vista.rerender(<NuevaReserva />);
  expect(screen.getByRole('radio', { name: 'Rosa actualizada' })).toBeDisabled();
  await vista.rerender(<ClienteDetalle />);
  expect(screen.getByText('Cliente #5')).toBeOnTheScreen();
  expect(screen.getByText('Inactivo')).toBeOnTheScreen();
  await fireEvent.press(screen.getByText('Eliminar cliente de práctica'));
  const opciones = alerta.mock.calls.at(-1)![2]!;
  expect(opciones[0]).toMatchObject({ text: 'Cancelar', style: 'cancel' });
  await act(() => opciones[0].onPress?.());
  expect(screen.getByText('Rosa actualizada')).toBeOnTheScreen();
  await act(() => opciones[1].onPress?.());
  expect(mockRouter.replace).toHaveBeenLastCalledWith('/clientes');
  await vista.rerender(<Inicio />);
  expect(screen.getByLabelText('Clientes: 4')).toBeOnTheScreen();
  expect(screen.getByLabelText('Reservas: 5')).toBeOnTheScreen();
  await vista.rerender(<NuevoCliente />);
  await fireEvent.changeText(screen.getByLabelText('Nombre'), 'Temporal');
  await fireEvent.changeText(screen.getByLabelText('Correo'), 'temporal@ejemplo.test');
  await fireEvent.press(screen.getByText('Crear cliente'));
  await vista.rerender(<Inicio />);
  expect(screen.getByLabelText('Clientes: 5')).toBeOnTheScreen();
  await vista.unmount();
  await render(<Inicio />, { wrapper: GastroReservaProvider });
  expect(screen.getByLabelText('Clientes: 4')).toBeOnTheScreen();
  expect(fetchSpy).not.toHaveBeenCalled();
});

test.each(['1', '3'])('no permite eliminar al cliente %s con reservas (incluidas históricas)', async id => {
  mockParams = { id };
  const alerta = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  await render(<ClienteDetalle />, { wrapper: GastroReservaProvider });
  await fireEvent.press(screen.getByText('Eliminar cliente de práctica'));
  expect(alerta).toHaveBeenCalledWith('No se puede eliminar', expect.stringContaining('Conservamos su historial'));
  expect(screen.getByText(`Cliente #${id}`)).toBeOnTheScreen();
});

test('editar al padre actualiza el nombre en lista y detalle de reservas sin romper FK', async () => {
  mockParams = { id: '1' };
  const vista = await render(<EditarCliente />, { wrapper: GastroReservaProvider });
  await fireEvent.changeText(screen.getByLabelText('Nombre'), 'Ana actualizada');
  await fireEvent.press(screen.getByText('Guardar cambios'));
  await vista.rerender(<Reservas />);
  expect(screen.getAllByRole('link', { name: /Ana actualizada/ })).toHaveLength(2);
  mockParams = { id: '101' };
  await vista.rerender(<ReservaDetalle />);
  expect(screen.getByText('Ver cliente: Ana actualizada →')).toBeOnTheScreen();
});

test.each([['999', 'Cliente no encontrado'], ['abc', 'ID de cliente inválido']])('edición %s controlada', async (id, mensaje) => {
  mockParams = { id };
  await render(<EditarCliente />, { wrapper: GastroReservaProvider });
  expect(screen.getByText(mensaje)).toBeOnTheScreen();
  expect(screen.queryByText('Guardar cambios')).toBeNull();
});

test('hook sin proveedor informa la causa', async () => {
  function Fuera() { useGastroReserva(); return <Text>Fuera</Text>; }
  const ruido = jest.spyOn(console, 'error').mockImplementation(() => {});
  await expect(render(<Fuera />)).rejects.toThrow('useGastroReserva requiere GastroReservaProvider');
  ruido.mockRestore();
});
