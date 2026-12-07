import { render as renderNative, screen } from '@testing-library/react-native';
import { GastroReservaProvider } from '../src/state/GastroReservaContext';
const render = (ui: React.ReactElement) => renderNative(ui, { wrapper: GastroReservaProvider });
import ReservaDetalle from '../src/app/reservas/[id]';

jest.mock('expo-router', () => ({
  useLocalSearchParams: () => ({ id: '101' }),
  useRouter: () => ({ canGoBack: () => false, replace: jest.fn() }),
  Link: ({ children }: { children: React.ReactNode }) => children,
}));
jest.mock('../src/data/demoData', () => ({
  ...jest.requireActual('../src/data/demoData'), clientesDemo: [],
}));

test('reserva sin dueño coincidente no se cae ni genera un enlace incorrecto', async () => {
  await render(<ReservaDetalle />);
  expect(screen.getByText('Reserva #101')).toBeOnTheScreen();
  expect(screen.getByText(/La reserva no tiene un cliente coincidente/)).toBeOnTheScreen();
  expect(screen.queryByText(/^Ver cliente:/)).toBeNull();
});
