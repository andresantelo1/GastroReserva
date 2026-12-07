import { fireEvent, render, screen } from '@testing-library/react-native';
import App from '../App';

// Caso de datos inconsistentes: la pantalla debe avisar, no cerrarse.
jest.mock('../src/data/demoData', () => ({
  clientesDemo: [],
  reservasDemo: [{ id: 999, clienteId: 999, mesaNumero: 1, fecha: '2026-12-20', horaInicio: '12:00', horaFin: '15:30', cantidadPersonas: 2, estado: 'SOLICITADA' }],
}));

test('una reserva sin cliente asociado muestra un texto de respaldo', async () => {
  await render(<App />);
  await fireEvent.press(screen.getByRole('button', { name: 'Ver reservas' }));
  expect(screen.getByText('Cliente no encontrado')).toBeOnTheScreen();
  expect(screen.getByText('Reserva #999 · Mesa 1')).toBeOnTheScreen();
});
