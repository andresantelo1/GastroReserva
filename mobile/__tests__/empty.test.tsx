import { fireEvent, render, screen } from '@testing-library/react-native';
import App from '../App';

jest.mock('../src/data/demoData', () => ({ clientesDemo: [], reservasDemo: [] }));

test('un listado general vacío informa cero y no deja una pantalla en blanco', async () => {
  await render(<App />);
  await fireEvent.press(screen.getByRole('button', { name: 'Ver reservas' }));
  expect(screen.getByLabelText('Reservas: 0')).toBeOnTheScreen();
  expect(screen.getByText('Sin reservas')).toBeOnTheScreen();
});
