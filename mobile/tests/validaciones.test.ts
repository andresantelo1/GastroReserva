import { describe, expect, it } from 'vitest';
import { esFechaValida, normalizarReserva, validarCliente, validarReserva } from '../src/domain/validaciones';
import { validarFoto, MAX_FOTO_BYTES } from '../src/domain/fotos';
import { clientesDemo } from '../src/data/demoData';
import { mesasFormDemo, turnosFormDemo } from '../src/data/reservaFormOptions';
const catalogos={clientes:clientesDemo,mesas:mesasFormDemo,turnos:turnosFormDemo};
const entrada={clienteId:1,turnoId:21,mesaId:11,fecha:'2030-12-20',cantidadPersonas:'4',observaciones:''};
describe('Guía 14: validaciones puras, sin Android',()=>{
  it('acepta cliente con nombre y correo válidos',()=>expect(validarCliente({nombre:'Ana',email:'ana@ejemplo.test',telefono:''})).toEqual({}));
  it('rechaza nombre vacío',()=>expect(validarCliente({nombre:' ',email:'ana@ejemplo.test',telefono:''})).toHaveProperty('nombre'));
  it('rechaza correo inválido',()=>expect(validarCliente({nombre:'Ana',email:'sin-arroba',telefono:''})).toHaveProperty('email'));
  it('acepta reserva con padre activo',()=>expect(validarReserva(entrada,catalogos)).toEqual({}));
  it('rechaza relación inexistente',()=>expect(validarReserva({...entrada,clienteId:9999},catalogos)).toHaveProperty('clienteId'));
  it('rechaza padre inactivo',()=>expect(validarReserva({...entrada,clienteId:3},catalogos)).toHaveProperty('clienteId'));
  it('rechaza fecha imposible y acepta bisiesto',()=>{expect(esFechaValida('2026-02-30')).toBe(false);expect(esFechaValida('2028-02-29')).toBe(true);});
  it('normaliza sin modificar el formulario',()=>{
    const dato={...entrada,observaciones:' Ventana ',cantidadPersonas:' 04 '};
    expect(normalizarReserva(dato)).toMatchObject({observaciones:'Ventana',cantidadPersonas:4}); expect(dato.observaciones).toBe(' Ventana ');
  });
  it('rechaza cantidad superior a mesa',()=>expect(validarReserva({...entrada,cantidadPersonas:'999'},catalogos)).toHaveProperty('cantidadPersonas'));
  it('admite foto justo en límite y rechaza un byte más',()=>{
    const f={uri:'file:///qa.png',mimeType:'image/png',width:20,height:20,fileSize:MAX_FOTO_BYTES};
    expect(validarFoto(f)).toBeNull();expect(validarFoto({...f,fileSize:MAX_FOTO_BYTES+1})).not.toBeNull();
  });
});
