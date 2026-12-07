export const turno = { id: 1, nombre: 'Almuerzo', horaInicio: '12:00:00', horaFin: '15:00:00', capacidadMaxima: 40 };
export const zona = { id: 1, nombre: 'Terraza', activa: true };
export const mesa = { id: 1, numero: 1, capacidad: 4, zona };
export const reserva = { id: 7, cliente: { id: 3, nombre: 'Prueba', email: 'prueba@ejemplo.test', telefono: null }, mesa, turno, fecha: '2030-12-20', inicio: '2030-12-20T12:00:00', fin: '2030-12-20T15:00:00', cantidadPersonas: 2, estado: 'SOLICITADA' as const, observaciones: '', version: 0, creadoPorUsuarioId: 2, creadoEn: '2026-12-06T12:00:00Z', actualizadoEn: '2026-12-06T12:00:00Z' };
export const cliente = { id: 3, nombre: 'Prueba', email: 'prueba@ejemplo.test', telefono: null, activo: true, usuarioId: 2, creadoEn: '2026-12-06T12:00:00Z', actualizadoEn: '2026-12-06T12:00:00Z', version: 0 };
export const producto = { id: 1, nombre: 'Sopa', descripcion: 'Caliente', precio: 20.5, disponible: true };
export const pedido = { id: 4, reservaId: 7, mesaAbiertaId: null, numeroMesa: 1, responsableId: 5, responsableNombre: 'Mesero', estado: 'ABIERTO' as const, totalOperativo: 41, items: [{ id: 2, productoId: 1, nombreProducto: 'Sopa', cantidad: 2, precioUnitarioHistorico: 20.5, subtotal: 41 }] };
export const disponibilidad = { fecha: reserva.fecha, inicio: reserva.inicio, fin: reserva.fin, cantidadPersonas: 2, turno, capacidadDisponibleTurno: 40, mesas: [mesa] };
