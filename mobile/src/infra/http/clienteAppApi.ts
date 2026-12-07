import { jsonBody } from './apiClient';
import { crearPeticionAutenticada } from './authenticatedRequest';
import { clienteDto } from './clientesApi';
import { reservaDto } from './reservasApi';
import { objeto, texto, entero, numero, booleano, lista, nullable, opcion } from './lectores';

export const estadosReserva = ['SOLICITADA', 'CONFIRMADA', 'SENTADA', 'FINALIZADA', 'CANCELADA', 'NO_SHOW'] as const;
export type ConsultaDisponibilidad = { fecha: string; turnoId: number; cantidadPersonas: number; zonaId?: number };
export type NuevaReservaPropia = Omit<ConsultaDisponibilidad, 'zonaId'> & { mesaId: number; observaciones: string };
export function turnoDto(v: unknown) { const t = objeto(v); return { id: entero(t.id), nombre: texto(t.nombre), horaInicio: texto(t.horaInicio), horaFin: texto(t.horaFin), capacidadMaxima: entero(t.capacidadMaxima) }; }
export function zonaDto(v: unknown) { const z = objeto(v); return { id: entero(z.id), nombre: texto(z.nombre), activa: booleano(z.activa) }; }
export function mesaDisponibleDto(v: unknown) { const m = objeto(v); return { id: entero(m.id), numero: entero(m.numero), capacidad: entero(m.capacidad), zona: zonaDto(m.zona) }; }
export function disponibilidadDto(v: unknown) {
  const d = objeto(v); return { fecha: texto(d.fecha), inicio: texto(d.inicio), fin: texto(d.fin), cantidadPersonas: entero(d.cantidadPersonas), turno: turnoDto(d.turno),
    capacidadDisponibleTurno: entero(d.capacidadDisponibleTurno, 0), mesas: lista(d.mesas, mesaDisponibleDto) };
}
export type Disponibilidad = ReturnType<typeof disponibilidadDto>;
export function productoDto(v: unknown) { const p = objeto(v); return { id: entero(p.id), nombre: texto(p.nombre), descripcion: nullable(p.descripcion, texto), precio: numero(p.precio), disponible: booleano(p.disponible) }; }
export function opinionDto(v: unknown) { const o = objeto(v); return { id: entero(o.id), reservaId: entero(o.reservaId), puntuacion: opcion(o.puntuacion, [1, 2, 3, 4, 5] as const), comentario: texto(o.comentario), creadoEn: texto(o.creadoEn) }; }
export function avisosDto(v: unknown) {
  const n = objeto(v); return { ultimoId: entero(n.ultimoId, 0), hayMas: booleano(n.hayMas), eventos: lista(n.eventos, valor => {
    const e = objeto(valor); return { id: entero(e.id), reservaId: entero(e.reservaId), tipo: texto(e.tipo), estado: opcion(e.estado, estadosReserva), creadoEn: texto(e.creadoEn) };
  }) };
}
export type Avisos = ReturnType<typeof avisosDto>;
export function crearClienteAppApi(token: string, alVencer?: () => void) {
  const enviar = crearPeticionAutenticada(token, alVencer);
  return {
    async perfil(signal?: AbortSignal) { return clienteDto(await enviar('/clientes/me', { signal })); },
    async guardarPerfil(nombre: string, telefono: string, signal?: AbortSignal) { return clienteDto(await enviar('/clientes/me', { method: 'PUT', signal, ...jsonBody({ nombre: nombre.trim(), telefono: telefono.trim() }) })); },
    async reservas(signal?: AbortSignal) { return lista(await enviar('/reservas/mias', { signal }), reservaDto); },
    async reservar(v: NuevaReservaPropia, signal?: AbortSignal) { return reservaDto(await enviar('/reservas', { method: 'POST', signal, ...jsonBody({ fecha: v.fecha.trim(), turnoId: entero(v.turnoId), mesaId: entero(v.mesaId), cantidadPersonas: entero(v.cantidadPersonas), observaciones: v.observaciones.trim() }) })); },
    async cancelar(id: number, signal?: AbortSignal) { return reservaDto(await enviar(`/reservas/${entero(id)}/cancelar`, { method: 'PATCH', signal })); },
    async opciones(signal?: AbortSignal) {
      const [turnos, zonas] = await Promise.all([enviar('/disponibilidad/turnos', { signal }), enviar('/disponibilidad/zonas', { signal })]);
      return { turnos: lista(turnos, turnoDto), zonas: lista(zonas, zonaDto) };
    },
    async disponibilidad(v: ConsultaDisponibilidad, signal?: AbortSignal) {
      const q = new URLSearchParams({ fecha: v.fecha.trim(), turnoId: String(entero(v.turnoId)), cantidadPersonas: String(entero(v.cantidadPersonas)) });
      if (v.zonaId !== undefined) q.set('zonaId', String(entero(v.zonaId)));
      return disponibilidadDto(await enviar(`/disponibilidad?${q}`, { signal }));
    },
    async carta(signal?: AbortSignal) { return lista(await enviar('/carta', { signal }), productoDto).filter(p => p.disponible); },
    async opiniones(signal?: AbortSignal) { return lista(await enviar('/feedback/mios', { signal }), opinionDto); },
    async opinar(reservaId: number, puntuacion: number, comentario: string, signal?: AbortSignal) { return opinionDto(await enviar('/feedback', { method: 'POST', signal, ...jsonBody({ reservaId: entero(reservaId), puntuacion, comentario: comentario.trim() }) })); },
    async avisos(cursor = 0, signal?: AbortSignal) { return avisosDto(await enviar(`/notificaciones?despuesDeId=${entero(cursor, 0)}&limite=50`, { signal })); },
  };
}
