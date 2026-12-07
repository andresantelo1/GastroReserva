import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import { GastroReservaProvider } from '../src/state/GastroReservaContext';
import Nuevo from '../src/app/reservas/nuevo';
import Editar from '../src/app/reservas/editar/[id]';
import Detalle from '../src/app/reservas/[id]';
import ClienteDetalle from '../src/app/clientes/[id]';
import Inicio from '../src/app/laboratorio';
import Reservas from '../src/app/reservas/index';

jest.setTimeout(20000);
let mockParams = { id: '106' };
const mockRouter = { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => false };
jest.mock('expo-router', () => ({
  useRouter: () => mockRouter, useLocalSearchParams: () => mockParams,
  Link: ({ children, href }: { children: React.ReactElement; href: unknown }) => require('react').cloneElement(children, { onPress: () => mockRouter.push(href) }),
}));
beforeEach(() => { jest.clearAllMocks(); mockParams = { id: '106' }; });
afterEach(() => jest.restoreAllMocks());

async function completar(mesa = /Mesa 2 /) {
  await fireEvent.press(screen.getByRole('radio', { name: 'Diego Castro' }));
  await fireEvent.press(screen.getByRole('radio', { name: /Almuerzo/ }));
  await fireEvent.press(screen.getByRole('radio', { name: mesa }));
  await fireEvent.changeText(screen.getByLabelText('Fecha'), '2026-12-20');
  await fireEvent.changeText(screen.getByLabelText('Cantidad de personas'), '2');
}

test('crear -> Diego 1 -> corregir a Ana -> cancelar sin borrar -> reiniciar, sin HTTP', async () => {
  const fetchSpy = jest.spyOn(globalThis, 'fetch');
  const alerta = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  const vista = await render(<Nuevo />, { wrapper: GastroReservaProvider });
  await completar();
  await fireEvent.press(screen.getByText('Guardar reserva local'));
  await fireEvent.press(screen.getByText('Guardar reserva local'));
  expect(mockRouter.replace).toHaveBeenCalledTimes(1);
  await vista.rerender(<Inicio />);
  expect(screen.getByLabelText('Reservas: 6')).toBeOnTheScreen();
  expect(screen.getByLabelText('Clientes sin reservas: 0')).toBeOnTheScreen();
  expect(screen.getByLabelText('Reservas vigentes: 4')).toBeOnTheScreen();
  mockParams = { id: '4' };
  await vista.rerender(<ClienteDetalle />);
  expect(screen.getByText('1 reserva asociada')).toBeOnTheScreen();
  mockParams = { id: '106' };
  await vista.rerender(<Detalle />);
  await fireEvent.press(screen.getByText('Corregir cliente y observaciones'));
  expect(mockRouter.push).toHaveBeenLastCalledWith({ pathname: '/reservas/editar/[id]', params: { id: '106' } });
  await vista.rerender(<Editar />);
  expect(screen.getByRole('radio', { name: 'Diego Castro', checked: true })).toBeOnTheScreen();
  expect(screen.queryByLabelText('Fecha')).toBeNull(); // No reprograma
  await fireEvent.press(screen.getByRole('radio', { name: 'Ana Rojas' }));
  await fireEvent.press(screen.getByText('Guardar corrección local'));
  expect(screen.getByText(/Explicá el motivo/)).toBeOnTheScreen();
  await fireEvent.changeText(screen.getByLabelText('Motivo'), 'Titular corregido');
  await fireEvent.changeText(screen.getByLabelText('Observaciones'), 'Ventana');
  await fireEvent.press(screen.getByText('Guardar corrección local'));
  await vista.rerender(<Detalle />);
  expect(screen.getByText('Ver cliente: Ana Rojas →')).toBeOnTheScreen();
  expect(screen.getByText('Titular corregido')).toBeOnTheScreen();
  expect(screen.getByText(/Cliente #4 → #1/)).toBeOnTheScreen();
  await fireEvent.press(screen.getByText('Cancelar reserva local'));
  await act(() => alerta.mock.calls.at(-1)![2]![0].onPress?.()); // volver
  expect(screen.getByText('Solicitada')).toBeOnTheScreen();
  await fireEvent.press(screen.getByText('Cancelar reserva local'));
  await act(() => alerta.mock.calls.at(-1)![2]![1].onPress?.());
  expect(screen.getByText('Cancelada')).toBeOnTheScreen();
  expect(screen.queryByText('Corregir cliente y observaciones')).toBeNull();
  expect(screen.queryByText('Cancelar reserva local')).toBeNull();
  expect(screen.getByText('Cancelada en práctica local')).toBeOnTheScreen();
  await vista.rerender(<Inicio />);
  expect(screen.getByLabelText('Reservas: 6')).toBeOnTheScreen();
  expect(screen.getByLabelText('Clientes sin reservas: 1')).toBeOnTheScreen();
  expect(screen.getByLabelText('Reservas vigentes: 3')).toBeOnTheScreen();
  await vista.rerender(<Reservas />);
  expect(screen.getAllByRole('link', { name: /Ver detalle de reserva/ })).toHaveLength(6);
  mockParams = { id: '4' };
  await vista.rerender(<ClienteDetalle />);
  expect(screen.getByText('Sin reservas')).toBeOnTheScreen();
  await fireEvent.press(screen.getByText('Eliminar cliente de práctica'));
  expect(alerta).toHaveBeenLastCalledWith('No se puede eliminar', expect.stringContaining('históricos'));
  await vista.unmount();
  await render(<Inicio />, { wrapper: GastroReservaProvider });
  expect(screen.getByLabelText('Reservas: 5')).toBeOnTheScreen();
  expect(fetchSpy).not.toHaveBeenCalled();
});

test('duplicado conserva el formulario; cambiar mesa permite reintentar', async () => {
  const vista = await render(<Nuevo />, { wrapper: GastroReservaProvider });
  await completar(/Mesa 1 /);
  await fireEvent.changeText(screen.getByLabelText('Observaciones'), 'No perder este texto');
  await fireEvent.press(screen.getByText('Guardar reserva local'));
  expect(screen.getByText(/ya tiene una reserva que se solapa/)).toBeOnTheScreen();
  expect(screen.getByDisplayValue('No perder este texto')).toBeOnTheScreen();
  expect(mockRouter.replace).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole('radio', { name: /Mesa 2 / }));
  await fireEvent.press(screen.getByText('Guardar reserva local'));
  await vista.rerender(<Inicio />);
  expect(screen.getByLabelText('Reservas: 6')).toBeOnTheScreen();
});

test.each([['abc', 'ID de reserva inválido'], ['999', 'Reserva no encontrada'], ['101', 'No se puede corregir'], ['104', 'No se puede corregir'], ['105', 'No se puede corregir']])('ruta de edición %s protegida', async (id, mensaje) => {
  mockParams = { id };
  await render(<Editar />, { wrapper: GastroReservaProvider });
  expect(screen.getByText(mensaje)).toBeOnTheScreen();
  expect(screen.queryByText('Guardar corrección local')).toBeNull();
});
