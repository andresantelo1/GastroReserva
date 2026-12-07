import { describe, expect, it } from 'vitest';
import { crearEstadoInicial, gastroReservaReducer as reducir } from '../src/state/gastroReservaReducer';
import { clienteExiste, normalizarCorreo, reservasDe, consumeCapacidad, permiteCancelar, intervaloLocal, mesaOcupada } from '../src/domain/gastroReservaRules';
const cliente={nombre:' Rosa ',email:' ROSA@ejemplo.test ',telefono:'',activo:true};
describe('Guía 14: relaciones y estado en memoria',()=>{
  it('un cliente puede tener dos reservas',()=>{const e=crearEstadoInicial();expect(reservasDe(1,e.reservas)).toHaveLength(2);});
  it('un ID inexistente no es un padre válido',()=>expect(clienteExiste(999,crearEstadoInicial().clientes)).toBe(false));
  it('normaliza correo',()=>expect(normalizarCorreo(' ANA@EXAMPLE.TEST ')).toBe('ana@example.test'));
  it('crear conserva estado previo',()=>{const e=crearEstadoInicial();const r=reducir(e,{type:'CLIENTE_CREAR',payload:cliente});expect(e.clientes).toHaveLength(4);expect(r.clientes).toHaveLength(5);expect(r.reservas).toBe(e.reservas);});
  it('editar no cambia ID ni reservas',()=>{const e=crearEstadoInicial();const r=reducir(e,{type:'CLIENTE_EDITAR',payload:{...e.clientes[0],telefono:'',nombre:'Ana editada'}});expect(r.clientes[0].id).toBe(e.clientes[0].id);expect(r.reservas).toBe(e.reservas);});
  it('demo no borra padre con hijos',()=>{const e=crearEstadoInicial();expect(reducir(e,{type:'CLIENTE_ELIMINAR',payload:{id:1}})).toBe(e);});
  it('no reutiliza ID borrado sin hijos',()=>{let e=crearEstadoInicial();e=reducir(e,{type:'CLIENTE_CREAR',payload:cliente});const id=e.clientes.at(-1)!.id;e=reducir(e,{type:'CLIENTE_ELIMINAR',payload:{id}});e=reducir(e,{type:'CLIENTE_CREAR',payload:cliente});expect(e.clientes.at(-1)!.id).toBeGreaterThan(id);});
  it('cancelada libera capacidad y no admite segunda cancelación',()=>{expect(consumeCapacidad('CANCELADA')).toBe(false);expect(permiteCancelar('CANCELADA')).toBe(false);expect(consumeCapacidad('CONFIRMADA')).toBe(true);});
  it('turno nocturno termina al día siguiente',()=>{const i=intervaloLocal('2030-01-01','23:00','01:00');expect(i.fin-i.inicio).toBe(2*60*60*1000);});
  it('intervalos contiguos no se solapan',()=>{const r={...crearEstadoInicial().reservas[0],fecha:'2030-01-01',horaInicio:'12:00',horaFin:'15:00',estado:'CONFIRMADA' as const};expect(mesaOcupada(r.mesaId,intervaloLocal(r.fecha,'15:00','16:00'),[r])).toBe(false);expect(mesaOcupada(r.mesaId,intervaloLocal(r.fecha,'14:00','16:00'),[r])).toBe(true);});
});
