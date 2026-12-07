import { useCallback, useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { useRemoteSession } from '../../state/RemoteSessionContext';
import { useRemoteQuery } from '../../hooks/useRemoteQuery';
import { etiquetasEstado } from '../../domain/appRules';
import type { Avisos } from '../../infra/http/clienteAppApi';
import { AppPage, AppLink } from '../../components/AppUi';
import { RemoteButton, RemoteFeedback, remoteStyles as s } from '../../components/RemoteUi';
export default function AvisosScreen() {
  const { clienteAppApi: api } = useRemoteSession();
  const [cursor, setCursor] = useState(0), [eventos, setEventos] = useState<Avisos['eventos']>([]);
  const q = useRemoteQuery(useCallback((signal: AbortSignal) => api.avisos(cursor, signal), [api, cursor]));
  useEffect(() => { const pagina = q.data; if (pagina) setEventos(prev => [...new Map((cursor === 0 ? pagina.eventos : [...prev, ...pagina.eventos]).map(e => [e.id, e])).values()].sort((a, b) => b.id - a.id)); }, [q.data, cursor]);
  return <AppPage title="Avisos de mis reservas">
    <Text style={s.body}>Se actualizan al abrir esta pantalla o pulsar Actualizar. No son notificaciones automáticas con la app cerrada.</Text>
    <RemoteButton title="Actualizar avisos" disabled={q.loading} onPress={() => { setEventos([]); if (cursor === 0) q.reload(); else setCursor(0); }} />
    <RemoteFeedback loading={q.loading} error={q.error} retry={q.reload} />
    {!q.loading && !q.error && eventos.length === 0 && <Text style={s.body}>Todavía no hay novedades.</Text>}
    {eventos.map(e => <View key={e.id} style={s.card}><Text style={s.title}>Reserva #{e.reservaId}</Text><Text style={s.notice}>{etiquetasEstado[e.estado]}</Text><Text style={s.body}>{e.tipo === 'CREACION' ? 'Solicitud registrada' : e.tipo === 'REASIGNACION' ? 'Se actualizó tu mesa' : 'El restaurante registró un cambio'} · {new Date(e.creadoEn).toLocaleString()}</Text></View>)}
    {q.data?.hayMas && <RemoteButton title="Cargar más avisos" disabled={q.loading || q.data.ultimoId <= cursor} onPress={() => setCursor(q.data!.ultimoId)} />}
    <AppLink title="Consultar estado actual de mis reservas" href="/mi/reservas" />
  </AppPage>;
}
