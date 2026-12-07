import { createContext, useContext, useMemo, useReducer, type Dispatch, type PropsWithChildren } from 'react';
import { crearEstadoInicial, gastroReservaReducer, type GastroReservaAction, type GastroReservaState } from './gastroReservaReducer';

const GastroReservaContext = createContext<{ state: GastroReservaState; dispatch: Dispatch<GastroReservaAction> } | null>(null);

export function GastroReservaProvider({ children }: PropsWithChildren) {
  const [state, dispatch] = useReducer(gastroReservaReducer, undefined, crearEstadoInicial);
  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <GastroReservaContext.Provider value={value}>{children}</GastroReservaContext.Provider>;
}

export function useGastroReserva() {
  const context = useContext(GastroReservaContext);
  if (!context) throw new Error('useGastroReserva requiere GastroReservaProvider. Revisá el layout raíz.');
  return context;
}
