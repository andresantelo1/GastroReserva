import { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useRemoteSession } from '../../../state/RemoteSessionContext';
import { useRemoteQuery } from '../../../hooks/useRemoteQuery';
import { useAppMutation } from '../../../hooks/useAppMutation';
import { etiquetasEstado, siguientesPedido, enteroTexto } from '../../../domain/appRules';
import { AppPage, AppLink, Choice, Confirm, ErrorText, Field, precio } from '../../../components/AppUi';
import { RemoteButton, RemoteFeedback, remoteStyles as s } from '../../../components/RemoteUi';
import type { Pedido } from '../../../infra/http/meseroApi';
import { ApiError } from '../../../infra/http/apiClient';

export default function PedidoScreen() {
  const { id: parametro } = useLocalSearchParams<{ id: string }>();
  const id = typeof parametro === 'string' && /^\d+$/.test(parametro) ? Number(parametro) : 0;
  const { meseroApi: api, sesion } = useRemoteSession();
  const q = useRemoteQuery(useCallback(async (signal: AbortSignal) => {
    if (!Number.isSafeInteger(id) || id < 1) throw new ApiError('configuracion', 'El número de pedido es inválido.');
    const [pedido, historial] = await Promise.all([api.pedido(id, signal), api.historial(id, signal)]); return { pedido, historial };
  }, [api, id]));
  const carta = useRemoteQuery(api.carta), m = useAppMutation();
  const [producto, setProducto] = useState<number | null>(null), [cantidad, setCantidad] = useState('1'), [motivo, setMotivo] = useState('');
  const p = q.data?.pedido, propio = p?.responsableId === sesion?.usuarioId;
  function actualizar(accion: (signal: AbortSignal) => Promise<Pedido>) { void m.run(accion, () => { q.reload(); }); }
  function agregar() {
    if (!producto || !carta.data?.some(t => t.id === producto) || !enteroTexto(cantidad, 999)) { m.setError('Elegí un producto y una cantidad entera entre 1 y 999.'); return; }
    void m.run(signal => api.agregar(id, producto, Number(cantidad), signal), () => { setProducto(null); setCantidad('1'); q.reload(); });
  }
  return <AppPage title={p ? `Pedido #${p.id} · Mesa ${p.numeroMesa}` : 'Pedido'}>
    <RemoteButton title="Actualizar pedido" disabled={m.busy || q.loading} onPress={q.reload} /><RemoteFeedback loading={q.loading} error={q.error} retry={q.reload} /><ErrorText error={m.error} />
    {!!m.error && <Text style={s.notice}>Ante un envío interrumpido, actualizá el pedido antes de repetirlo para evitar agregar dos veces.</Text>}
    {p && <>
      <Text style={s.notice}>{etiquetasEstado[p.estado]} · Responsable: {p.responsableNombre}</Text>
      {!propio && <Text style={s.notice}>Consulta únicamente. El administrador puede reasignar el responsable desde la web.</Text>}
      <Text style={s.title}>Total operativo: {precio(p.totalOperativo)}</Text><Text style={s.body}>Sin pagos ni facturación. Los precios se conservan al agregar cada ítem.</Text>
      {!p.items.length && <Text style={s.body}>El pedido todavía está vacío.</Text>}
      {p.items.map(i => <View key={i.id} style={s.card}><Text style={s.title}>{i.nombreProducto}</Text><Text style={s.body}>{i.cantidad} × {precio(i.precioUnitarioHistorico)} = {precio(i.subtotal)}</Text>
        {propio && p.estado === 'ABIERTO' && <>
          <RemoteButton title={`Sumar uno a ${i.nombreProducto}`} disabled={m.busy || i.cantidad >= 999} onPress={() => actualizar(signal => api.cantidad(id, i.id, i.cantidad + 1, signal))} />
          <RemoteButton title={`Restar uno a ${i.nombreProducto}`} disabled={m.busy || i.cantidad <= 1} onPress={() => actualizar(signal => api.cantidad(id, i.id, i.cantidad - 1, signal))} />
          <Confirm title={`Quitar ${i.nombreProducto}`} message="El ítem se retirará del pedido abierto; quedará registrado en el historial." disabled={m.busy} onConfirm={() => actualizar(signal => api.quitar(id, i.id, signal))} />
        </>}
      </View>)}
      {propio && p.estado === 'ABIERTO' && <>
        <Text style={s.title}>Agregar al pedido</Text><RemoteFeedback loading={carta.loading} error={carta.error} retry={carta.reload} />
        {carta.data?.length === 0 && <Text style={s.body}>No hay productos disponibles.</Text>}
        {carta.data?.map(t => <Choice key={t.id} title={`${t.nombre} · ${precio(t.precio)}`} selected={producto === t.id} disabled={m.busy} onPress={() => setProducto(t.id)} />)}
        <Field label="Cantidad del producto" value={cantidad} onChangeText={setCantidad} maxLength={3} keyboardType="number-pad" editable={!m.busy} />
        <RemoteButton title="Agregar producto" disabled={m.busy || !producto} onPress={agregar} />
      </>}
      {propio && siguientesPedido[p.estado].length > 0 && <>
        {siguientesPedido[p.estado].includes('CANCELADO') && <Field label="Motivo si cancelás el pedido" value={motivo} onChangeText={setMotivo} maxLength={500} editable={!m.busy} />}
        {siguientesPedido[p.estado].map(estado => <Confirm key={estado} title={`Pasar a ${etiquetasEstado[estado]}`} message={`¿Cambiar el pedido a ${etiquetasEstado[estado]}? ${estado === 'CERRADO' ? 'Luego podés finalizar la visita desde Atención.' : 'Se registrará el cambio.'}`} disabled={m.busy || (estado === 'EN_PREPARACION' && !p.items.length)} onConfirm={() => {
          if (estado === 'CANCELADO' && !motivo.trim()) { m.setError('Escribí un motivo para cancelar.'); return; }
          actualizar(signal => api.estado(id, estado, motivo, signal));
        }} />)}
      </>}
      <Text style={s.title}>Historial</Text>{q.data?.historial.map(h => <View key={h.id} style={s.card}><Text style={s.body}>{h.detalle}</Text><Text style={s.body}>{h.cambiadoPorNombre} · {new Date(h.creadoEn).toLocaleString()}</Text></View>)}
    </>}
    <AppLink title="Volver a atención y finalizar visita" href="/atencion" />
  </AppPage>;
}
