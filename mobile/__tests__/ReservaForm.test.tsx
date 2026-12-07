import { fireEvent, render as renderNative, screen } from '@testing-library/react-native';
import { GastroReservaProvider } from '../src/state/GastroReservaContext';
const render = (ui: React.ReactElement) => renderNative(ui, { wrapper: GastroReservaProvider });
import { ReservaForm } from '../src/components/ReservaForm';
import { clientesDemo, reservasDemo } from '../src/data/demoData';
import { mesasFormDemo, turnosFormDemo } from '../src/data/reservaFormOptions';

const catalogos = { clientes: clientesDemo, mesas: mesasFormDemo, turnos: turnosFormDemo };
afterEach(() => jest.restoreAllMocks());

test('vacío muestra errores; corregir un campo no borra otros errores ni lo escrito', async () => {
  const guardar = jest.fn();
  await render(<ReservaForm {...catalogos} alGuardar={guardar} />);
  await fireEvent.press(screen.getByText('Revisar datos'));
  expect(guardar).not.toHaveBeenCalled();
  expect(screen.getByText('Seleccioná un cliente activo de la lista.')).toBeOnTheScreen();
  expect(screen.getByText(/Escribí una fecha real/)).toBeOnTheScreen();
  await fireEvent.changeText(screen.getByLabelText('Fecha'), '20261220');
  await fireEvent.changeText(screen.getByLabelText('Observaciones'), 'No borrar');
  await fireEvent.press(screen.getByText('Revisar datos'));
  expect(screen.getByDisplayValue('20261220')).toBeOnTheScreen();
  expect(screen.getByDisplayValue('No borrar')).toBeOnTheScreen();
  await fireEvent.changeText(screen.getByLabelText('Fecha'), '2026-12-20');
  expect(screen.queryByText(/Escribí una fecha real/)).toBeNull();
  expect(screen.getByText('Seleccioná un cliente activo de la lista.')).toBeOnTheScreen();
  expect(screen.getByRole('radio', { name: 'Marta López' })).toBeDisabled();
});

test.each([['Ana Rojas', 1], ['Luis Pérez', 2], ['Diego Castro', 4]])('formulario puro: normaliza %s sin crear por sí solo ni HTTP', async (nombre, id) => {
  const guardar = jest.fn();
  const fetchSpy = jest.spyOn(globalThis, 'fetch');
  const antes = JSON.stringify({ clientesDemo, reservasDemo });
  await render(<ReservaForm {...catalogos} alGuardar={guardar} />);
  await fireEvent.press(screen.getByRole('radio', { name: nombre as string }));
  await fireEvent.press(screen.getByRole('radio', { name: /Almuerzo/ }));
  await fireEvent.press(screen.getByRole('radio', { name: /Mesa 1 / }));
  await fireEvent.changeText(screen.getByLabelText('Fecha'), ' 2026-12-20 ');
  await fireEvent.changeText(screen.getByLabelText('Cantidad de personas'), ' 04 ');
  await fireEvent.changeText(screen.getByLabelText('Observaciones'), '  Cerca de ventana  ');
  await fireEvent.press(screen.getByText('Revisar datos'));
  expect(guardar).toHaveBeenCalledWith({ clienteId: id, fecha: '2026-12-20', turnoId: 21, mesaId: 11, cantidadPersonas: 4, observaciones: 'Cerca de ventana' }, '');
  expect(JSON.stringify({ clientesDemo, reservasDemo })).toBe(antes);
  expect(reservasDemo).toHaveLength(5);
  expect(fetchSpy).not.toHaveBeenCalled();
});

test('rechaza FK inicial adulterada, cantidad cero y conserva los campos', async () => {
  const guardar = jest.fn();
  await render(<ReservaForm {...catalogos} alGuardar={guardar} valorInicial={{ clienteId: 999, turnoId: 21, mesaId: 11, fecha: '2026-12-20', cantidadPersonas: '0', observaciones: 'Ventana' }} />);
  await fireEvent.press(screen.getByText('Revisar datos'));
  expect(guardar).not.toHaveBeenCalled();
  expect(screen.getByText('Seleccioná un cliente activo de la lista.')).toBeOnTheScreen();
  expect(screen.getByDisplayValue('Ventana')).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('radio', { name: 'Ana Rojas' }));
  await fireEvent.changeText(screen.getByLabelText('Cantidad de personas'), '4');
  await fireEvent.press(screen.getByRole('radio', { name: /Mesa 2 / }));
  expect(screen.getByText(/admite hasta 2 personas/)).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('radio', { name: /Mesa 1 / }));
  await fireEvent.press(screen.getByText('Revisar datos'));
  expect(guardar).toHaveBeenCalledTimes(1);
});
