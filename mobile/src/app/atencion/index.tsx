import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useRemoteSession } from '../../state/RemoteSessionContext';
import { useRemoteQuery } from '../../hooks/useRemoteQuery';
import { useAppMutation } from '../../hooks/useAppMutation';
import { etiquetasEstado } from '../../domain/appRules';
import { AppPage, AppLink, Confirm, ErrorText, Logout, precio } from '../../components/AppUi';
import { RemoteButton, RemoteFeedback, remoteStyles as s } from '../../components/RemoteUi';
export default function AtencionScreen() {
  const { meseroApi: api, sesion } = useRemoteSession();
  const q = useRemoteQuery(api.agenda), m = useAppMutation(), router = useRouter();
  const visitas = [
    ...(q.data?.reservas.map(r => ({ key: `r${r.id}`, id: r.id, tipo: 'reserva' as const, numero: r.mesa.numero, detalle: `${r.cliente.nombre} · ${r.cantidadPersonas} personas · ${r.fecha}` })) ?? []),
    ...(q.data?.aperturas.map(a => ({ key: `a${a.id}`, id: a.id, tipo: 'apertura' as const, numero: a.numeroMesa, detalle: `Sin reserva · ${a.cantidadPersonas} personas` })) ?? []),
  ];
  return <AppPage title={`Atención · ${sesion?.nombre ?? ''}`}>
    <Text style={s.body}>Las reservas aparecen después del check-in de recepción. Sólo el mesero responsable puede modificar su pedido.</Text>
    <AppLink title="Abrir mesa sin reserva" href="/atencion/abrir" /><AppLink title="Consultar carta" href="/atencion/carta" />
    <RemoteButton title="Actualizar atención" disabled={q.loading || m.busy} onPress={q.reload} />
    <RemoteFeedback loading={q.loading} error={q.error} retry={q.reload} /><ErrorText error={m.error} />
    <Text style={s.title}>Visitas en atención</Text>
    {q.data && visitas.length === 0 && <Text style={s.body}>No hay visitas en atención.</Text>}
    {visitas.map(v => {
      const pedido = q.data!.pedidos.find(p => v.tipo === 'reserva' ? p.reservaId === v.id : p.mesaAbiertaId === v.id);
      const finalizable = !pedido || ['CERRADO', 'CANCELADO'].includes(pedido.estado);
      return <View key={v.key} style={s.card}><Text style={s.title}>Mesa {v.numero}</Text><Text style={s.body}>{v.detalle}</Text>
        {pedido ? <><Text style={s.body}>Pedido #{pedido.id} · {etiquetasEstado[pedido.estado]} · {pedido.responsableNombre}</Text><AppLink title={`Ver pedido #${pedido.id}`} href={{ pathname: '/atencion/pedido/[id]', params: { id: String(pedido.id) } }} /></>
          : <Confirm title={`Tomar pedido · mesa ${v.numero}`} message="Se abrirá un pedido a tu nombre para esta visita." disabled={m.busy} onConfirm={() => { void m.run(signal => api.crear(v.tipo === 'reserva' ? { reservaId: v.id } : { mesaAbiertaId: v.id }, signal), p => router.push({ pathname: '/atencion/pedido/[id]', params: { id: String(p.id) } })); }} />}
        {finalizable && <Confirm title={`Finalizar visita · mesa ${v.numero}`} message="Se cerrará la visita y se liberará la mesa. No es un cobro ni una factura." disabled={m.busy} onConfirm={() => { void m.run(async signal => { if (v.tipo === 'reserva') await api.finalizarReserva(v.id, signal); else await api.finalizarApertura(v.id, signal); }, q.reload); }} />}
      </View>;
    })}
    <Text style={s.title}>Mis pedidos</Text>
    {q.data && !q.data.pedidos.some(p => p.responsableId === sesion?.usuarioId) && <Text style={s.body}>Todavía no tenés pedidos asignados.</Text>}
    {q.data?.pedidos.filter(p => p.responsableId === sesion?.usuarioId).map(p => <View key={p.id} style={s.card}><AppLink title={`Pedido #${p.id} · Mesa ${p.numeroMesa}`} href={{ pathname: '/atencion/pedido/[id]', params: { id: String(p.id) } }} /><Text style={s.body}>{etiquetasEstado[p.estado]} · {precio(p.totalOperativo)}</Text></View>)}
    <Logout />
  </AppPage>;
}
