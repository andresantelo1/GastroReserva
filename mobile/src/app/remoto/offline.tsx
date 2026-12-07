import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'expo-router';
import { Alert, Text, View } from 'react-native';
import { RemoteButton, RemoteFeedback, RemotePage, remoteStyles as s } from '../../components/RemoteUi';
import { useRemoteQuery } from '../../hooks/useRemoteQuery';
import { useOfflineCache } from '../../offline/useOfflineCache';

export default function Offline() {
  const cache = useOfflineCache(); const router = useRouter();
  const query = useRemoteQuery(useCallback(() => cache.listar(), [cache]));
  const [trabajando, setTrabajando] = useState(false); const [mensaje, setMensaje] = useState('');
  const ocupado = useRef(false); const montado = useRef(true);
  useEffect(() => { montado.current = true; return () => { montado.current = false; }; }, []);
  async function ejecutar(accion: 'descargar' | 'sincronizar' | number) {
    if (ocupado.current) return;
    ocupado.current = true; setTrabajando(true); setMensaje('');
    try {
      let resultado: string;
      if (accion === 'descargar') resultado = `${await cache.descargar()} clientes descargados. Los pendientes conservan su versión original.`;
      else if (accion === 'sincronizar') {
        const r = await cache.sincronizar();
        resultado = `${r.correctos} cambios confirmados por el servidor. ${r.fallidos.length} errores.\n${r.fallidos.join('\n')}`;
      } else { await cache.descartar(accion); resultado = 'Pendiente descartado sólo en este teléfono. Descargá de nuevo antes de editar la versión actual.'; }
      if (montado.current) { setMensaje(resultado); query.reload(); }
    } catch (e) { if (montado.current) setMensaje(e instanceof Error ? e.message : 'No se pudo completar la operación.'); }
    finally { ocupado.current = false; if (montado.current) setTrabajando(false); }
  }
  const pendientes = query.data?.filter(c => c.pendiente).length ?? 0;
  return <RemotePage>
    <RemoteButton title="Volver a datos reales" onPress={() => router.replace('/remoto')} />
    <Text style={s.title}>Clientes sin conexión</Text>
    <Text style={s.notice}>Copia SQLite de esta cuenta y servidor. Puede estar desactualizada. Sólo se encolan cambios de clientes existentes; no reservas ni altas. No hay envío automático.</Text>
    <Text style={s.body}>Pendientes: {pendientes}</Text>
    <RemoteButton title={trabajando ? 'Procesando…' : 'Descargar clientes'} disabled={trabajando || query.loading} onPress={() => { void ejecutar('descargar'); }} />
    <RemoteButton title="Sincronizar pendientes" disabled={trabajando || query.loading || pendientes === 0} onPress={() => { void ejecutar('sincronizar'); }} />
    <RemoteButton title="Leer copia local" disabled={trabajando || query.loading} onPress={query.reload} />
    {!!mensaje && <Text accessibilityLiveRegion="polite" style={s.notice}>{mensaje}</Text>}
    <RemoteFeedback {...query} retry={query.reload} />
    {query.data?.length === 0 && <Text style={s.body}>No hay clientes descargados para esta cuenta. Con conexión, pulsá Descargar clientes.</Text>}
    {query.data?.map(c => <View key={c.cliente.id} style={s.card}>
      <Text style={s.title}>{c.cliente.nombre}</Text>
      <Text style={s.body}>{c.cliente.email} · {c.cliente.activo ? 'Activo' : 'Inactivo'}</Text>
      <Text style={s.body}>Última copia confirmada: v{c.cliente.version}. Descargada: {c.descargadoEn}</Text>
      {c.pendiente && <Text style={s.notice}>PENDIENTE: {c.pendiente.datos.nombre} · {c.pendiente.datos.email} · versión base {c.pendiente.version}. Todavía no confirmado.</Text>}
      <RemoteButton title={`Editar copia de ${c.cliente.nombre}`} disabled={trabajando} onPress={() => router.push({ pathname: '/remoto/offline/[id]', params: { id: String(c.cliente.id) } })} />
      {c.pendiente && <RemoteButton title={`Descartar pendiente de ${c.cliente.nombre}`} disabled={trabajando} onPress={() => Alert.alert('¿Descartar este pendiente?', 'Se perderá únicamente esta modificación local. No se cambia PostgreSQL. Para resolver un conflicto, después descargá la versión actual y revisá antes de editar.', [
        { text: 'Conservar', style: 'cancel' }, { text: 'Descartar pendiente', style: 'destructive', onPress: () => { void ejecutar(c.cliente.id); } },
      ])} />}
    </View>)}
    <Text style={s.body}>Si recibís 409, no se fuerza la escritura: el pendiente se conserva. Compará con una descarga actual y decidí si descartarlo. Al vencer o cerrar sesión se bloquea la vista, pero los pendientes quedan para esa misma cuenta. Abrir la app desde cero requiere comprobar el acceso con conexión.</Text>
  </RemotePage>;
}
