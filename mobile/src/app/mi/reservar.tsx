import { useState } from 'react';
import { Text, View } from 'react-native';
import { useRemoteSession } from '../../state/RemoteSessionContext';
import { useRemoteQuery } from '../../hooks/useRemoteQuery';
import { useAppMutation } from '../../hooks/useAppMutation';
import { validarConsulta } from '../../domain/appRules';
import type { Disponibilidad } from '../../infra/http/clienteAppApi';
import type { ReservaDto } from '../../infra/http/reservasApi';
import { AppLink, AppPage, Choice, Confirm, ErrorText, Field } from '../../components/AppUi';
import { RemoteButton, RemoteFeedback, remoteStyles as s } from '../../components/RemoteUi';

export default function ReservarScreen() {
  const { clienteAppApi: api } = useRemoteSession();
  const opciones = useRemoteQuery(api.opciones), m = useAppMutation();
  const [fecha, setFecha] = useState(''), [personas, setPersonas] = useState('2');
  const [turno, setTurno] = useState<number | null>(null), [zona, setZona] = useState<number | undefined>();
  const [disponibilidad, setDisponibilidad] = useState<Disponibilidad | null>(null), [mesa, setMesa] = useState<number | null>(null);
  const [observaciones, setObservaciones] = useState(''), [creada, setCreada] = useState<ReservaDto | null>(null);
  function invalidar() { setDisponibilidad(null); setMesa(null); m.setError(''); }
  function buscar() {
    const error = validarConsulta(fecha, personas, turno); if (error) { m.setError(error); return; }
    invalidar();
    void m.run(signal => api.disponibilidad({ fecha: fecha.trim(), cantidadPersonas: Number(personas), turnoId: turno!, zonaId: zona }, signal), setDisponibilidad);
  }
  function reservar() {
    if (!disponibilidad || !mesa || !disponibilidad.mesas.some(t => t.id === mesa)) return;
    if (observaciones.trim().length > 500) { m.setError('Las observaciones admiten hasta 500 caracteres.'); return; }
    void m.run(signal => api.reservar({ fecha: disponibilidad.fecha, turnoId: disponibilidad.turno.id, cantidadPersonas: disponibilidad.cantidadPersonas, mesaId: mesa, observaciones }, signal), setCreada);
  }
  if (creada) return <AppPage title="¡Reserva solicitada!">
    <Text style={s.notice}>Tu reserva #{creada.id} se guardó. El restaurante debe confirmarla.</Text>
    <Text style={s.body}>{creada.fecha} · {creada.turno.nombre} · {creada.cantidadPersonas} personas · Mesa {creada.mesa.numero}</Text>
    <AppLink title="Ver mis reservas" href="/mi/reservas" /><AppLink title="Volver a mi cuenta" href="/mi" />
  </AppPage>;
  return <AppPage title="Tu próxima mesa">
    <Text style={s.body}>Los horarios corresponden al restaurante. La disponibilidad se confirma al guardar; consultar no bloquea una mesa.</Text>
    <RemoteFeedback loading={opciones.loading} error={opciones.error} retry={opciones.reload} />
    {opciones.data && <>
      <Field label="Fecha (AAAA-MM-DD)" placeholder="Ejemplo: 2026-12-20" value={fecha} onChangeText={v => { setFecha(v); invalidar(); }} editable={!m.busy} maxLength={10} autoCapitalize="none" />
      <Field label="Cantidad de personas" value={personas} onChangeText={v => { setPersonas(v); invalidar(); }} editable={!m.busy} keyboardType="number-pad" maxLength={10} />
      <Text style={s.title}>Horario</Text>
      {!opciones.data.turnos.length && <Text style={s.notice}>Todavía no hay turnos disponibles. Consultá con el restaurante.</Text>}
      {opciones.data.turnos.map(t => <Choice key={t.id} title={`${t.nombre} · ${t.horaInicio.slice(0, 5)}–${t.horaFin.slice(0, 5)}`} selected={turno === t.id} disabled={m.busy} onPress={() => { setTurno(t.id); invalidar(); }} />)}
      <Text style={s.title}>Zona preferida</Text>
      <Choice title="Cualquier zona" selected={zona === undefined} disabled={m.busy} onPress={() => { setZona(undefined); invalidar(); }} />
      {opciones.data.zonas.map(z => <Choice key={z.id} title={z.nombre} selected={zona === z.id} disabled={m.busy} onPress={() => { setZona(z.id); invalidar(); }} />)}
      <RemoteButton title={m.busy ? 'Consultando o guardando…' : 'Buscar mesas disponibles'} disabled={m.busy || !opciones.data.turnos.length} onPress={buscar} />
      {disponibilidad && <View style={{ gap: 12 }}>
        <Text style={s.title}>Mesas disponibles</Text>
        {!disponibilidad.mesas.length && <Text style={s.notice}>No quedan mesas para esta búsqueda. Probá otra fecha, turno o zona.</Text>}
        {disponibilidad.mesas.map(t => <Choice key={t.id} title={`Mesa ${t.numero} · ${t.zona.nombre} · hasta ${t.capacidad} personas`} selected={mesa === t.id} disabled={m.busy} onPress={() => setMesa(t.id)} />)}
        {!!disponibilidad.mesas.length && <>
          <Field label="Observaciones (opcional)" value={observaciones} onChangeText={setObservaciones} maxLength={500} editable={!m.busy} multiline />
          <Confirm title="Solicitar mi reserva" message={`¿Reservar el ${disponibilidad.fecha}, ${disponibilidad.turno.nombre}, para ${disponibilidad.cantidadPersonas} personas? Quedará pendiente de confirmación del restaurante.`} disabled={m.busy || !mesa || !!m.error} onConfirm={reservar} />
        </>}
      </View>}
    </>}
    <ErrorText error={m.error} />
    {!!m.error && <Text style={s.notice}>Si el envío se interrumpió, revisá «Mis reservas» antes de intentarlo otra vez. No reservamos sin conexión.</Text>}
    <AppLink title="Mis reservas" href="/mi/reservas" />
  </AppPage>;
}
