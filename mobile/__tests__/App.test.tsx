import { fireEvent, render, screen } from '@testing-library/react-native';
import App from '../App';
import { ClienteCard } from '../src/components/ClienteCard';
import { MetricCard } from '../src/components/MetricCard';
import { clientesDemo, reservasDemo } from '../src/data/demoData';

describe('Guías 01 y 02: GastroReserva local', () => {
  test('avisa que es una demo, muestra métricas reales e inicia sin cliente', async () => {
    await render(<App />);
    expect(screen.getByText('Datos de ejemplo · Guías 01 y 02')).toBeOnTheScreen();
    expect(screen.getByLabelText('Clientes: 4')).toBeOnTheScreen();
    expect(screen.getByLabelText('Reservas: 5')).toBeOnTheScreen();
    expect(screen.getByText('Elegí un cliente')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Ver clientes', selected: true })).toBeOnTheScreen();
  });

  test.each([
    ['Ana Rojas', [101, 102]],
    ['Luis Pérez', [103]],
    ['Marta López', [104, 105]],
    ['Diego Castro', []],
  ] as const)('%s muestra únicamente sus reservas', async (nombre, ids) => {
    await render(<App />);
    await fireEvent.press(screen.getByRole('button', { name: new RegExp(nombre) }));
    expect(screen.getByText(`Reservas de ${nombre}`)).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: new RegExp(nombre), selected: true })).toBeOnTheScreen();
    for (const reserva of reservasDemo) {
      const tarjeta = screen.queryByText(`Reserva #${reserva.id} · Mesa ${reserva.mesaNumero}`);
      if ((ids as readonly number[]).includes(reserva.id)) expect(tarjeta).toBeOnTheScreen();
      else expect(tarjeta).toBeNull();
    }
    if (ids.length === 0) expect(screen.getByText('Sin reservas')).toBeOnTheScreen();
  });

  test('cambiar cliente reemplaza el detalle y conserva la baja lógica de Marta', async () => {
    await render(<App />);
    await fireEvent.press(screen.getByRole('button', { name: /Ana Rojas/ }));
    await fireEvent.press(screen.getByRole('button', { name: /Marta López, inactivo/ }));
    expect(screen.queryByText(/Reserva #101/)).toBeNull();
    expect(screen.getByText(/Reserva #104/)).toBeOnTheScreen();
    expect(screen.getByText('Inactivo')).toBeOnTheScreen();
  });

  test('alterna secciones, muestra cinco reservas con su dueño y conserva la selección', async () => {
    await render(<App />);
    await fireEvent.press(screen.getByRole('button', { name: /Luis Pérez/ }));
    await fireEvent.press(screen.getByRole('button', { name: 'Ver reservas' }));
    expect(screen.getByText('Todas las reservas')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Ver reservas', selected: true })).toBeOnTheScreen();
    expect(screen.getAllByText(/^Reserva #/)).toHaveLength(5);
    expect(screen.getAllByText('Ana Rojas')).toHaveLength(2);
    expect(screen.getAllByText('Luis Pérez')).toHaveLength(1);
    expect(screen.getAllByText('Marta López')).toHaveLength(2);
    await fireEvent.press(screen.getByRole('button', { name: 'Ver clientes' }));
    expect(screen.getByText('Reservas de Luis Pérez')).toBeOnTheScreen();
    expect(screen.getAllByText(/^Reserva #/)).toHaveLength(1);
  });

  test('ClienteCard comunica el evento al padre sin ejecutarlo durante el render', async () => {
    const alSeleccionar = jest.fn();
    await render(<ClienteCard cliente={clientesDemo[0]} cantidadReservas={2} seleccionado={false} alSeleccionar={alSeleccionar} />);
    expect(alSeleccionar).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByRole('button'));
    expect(alSeleccionar).toHaveBeenCalledTimes(1);
  });

  test('MetricCard recibe su valor, no tiene un cuatro escrito dentro', async () => {
    await render(<MetricCard etiqueta="Prueba" valor={9} />);
    expect(screen.getByLabelText('Prueba: 9')).toBeOnTheScreen();
  });
});
