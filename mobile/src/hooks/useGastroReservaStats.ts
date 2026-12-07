import { useMemo } from 'react';
import { consumeCapacidad } from '../domain/gastroReservaRules';
import { useGastroReserva } from '../state/GastroReservaContext';

/** Indicadores de la sesión actual, no de las semillas ni del repositorio de ejemplo. */
export function useGastroReservaStats() {
  const { state: { clientes, reservas } } = useGastroReserva();
  return useMemo(() => {
    const clientesConReservas = new Set(reservas.map(r => r.clienteId));
    return {
      clientes: clientes.length,
      reservas: reservas.length,
      sinReservas: clientes.filter(c => !clientesConReservas.has(c.id)).length,
      vigentes: reservas.filter(r => consumeCapacidad(r.estado)).length,
    };
  }, [clientes, reservas]);
}
