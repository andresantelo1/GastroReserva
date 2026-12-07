export const estadosPedido = ['ABIERTO', 'EN_PREPARACION', 'SERVIDO', 'CERRADO', 'CANCELADO'] as const;
export type EstadoPedido = typeof estadosPedido[number];
