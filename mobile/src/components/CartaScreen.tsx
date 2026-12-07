import { useState } from 'react';
import { Text, View } from 'react-native';
import { useRemoteSession } from '../state/RemoteSessionContext';
import { useRemoteQuery } from '../hooks/useRemoteQuery';
import { AppPage, Field, precio } from './AppUi';
import { RemoteButton, RemoteFeedback, remoteStyles as s } from './RemoteUi';
export function CartaScreen() {
  const { clienteAppApi: api } = useRemoteSession();
  const q = useRemoteQuery(api.carta), [buscar, setBuscar] = useState('');
  const filas = q.data?.filter(p => p.nombre.toLocaleLowerCase().includes(buscar.trim().toLocaleLowerCase()));
  return <AppPage title="La carta">
    <Text style={s.body}>Productos disponibles del restaurante. Para pedir, consultá a tu mesero; no hay pagos en la app.</Text>
    <Field label="Buscar un plato" value={buscar} onChangeText={setBuscar} maxLength={120} />
    <RemoteButton title="Actualizar carta" onPress={q.reload} disabled={q.loading} /><RemoteFeedback loading={q.loading} error={q.error} retry={q.reload} />
    {filas?.length === 0 && <Text style={s.body}>No hay productos disponibles que coincidan.</Text>}
    {filas?.map(p => <View key={p.id} style={s.card}><Text style={s.title}>{p.nombre}</Text>{!!p.descripcion && <Text style={s.body}>{p.descripcion}</Text>}<Text style={s.title}>{precio(p.precio)}</Text></View>)}
  </AppPage>;
}
