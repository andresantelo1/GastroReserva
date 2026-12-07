// Modelos locales de práctica, no entidades JPA ni contratos completos de la API.
export type Seccion = 'clientes' | 'reservas';

export type Cliente = Readonly<{
  id: number;
  nombre: string;
  email: string;
  telefono?: string;
  activo: boolean;
}>;

// Conservamos los seis estados del dominio; no inventamos "activo" para una reserva.
export type EstadoReserva =
  | 'SOLICITADA'
  | 'CONFIRMADA'
  | 'SENTADA'
  | 'FINALIZADA'
  | 'CANCELADA'
  | 'NO_SHOW';

export type Reserva = Readonly<{
  id: number;
  clienteId: number;
  mesaId: number;
  turnoId: number;
  mesaNumero: number;
  fecha: string;
  horaInicio: string;
  horaFin: string;
  cantidadPersonas: number;
  estado: EstadoReserva;
  observaciones: string;
  version: number;
}>;

// Auditoría de la sesión de práctica, no identidad ni auditoría del servidor.
export type EventoReservaLocal = Readonly<{
  id: number;
  reservaId: number;
  tipo: 'CREACION' | 'CORRECCION_CLIENTE' | 'CANCELACION';
  antes: Reserva | null;
  despues: Reserva;
  motivo: string;
  creadoEn: string;
  actor: 'DEMO_LOCAL';
}>;
