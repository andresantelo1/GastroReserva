import { useRouter } from 'expo-router';
import { Text } from 'react-native';
import { RemoteButton, RemotePage, remoteStyles as s } from '../../components/RemoteUi';
import { useRemoteSession } from '../../state/RemoteSessionContext';
export default function AreaRemota() {
  const { sesion, salir } = useRemoteSession();
  const router = useRouter();
  return <RemotePage>
    <Text style={s.title}>Datos reales de GastroReserva</Text>
    <Text style={s.body}>{sesion?.nombre} · {sesion?.rol}</Text>
    <Text style={s.notice}>Estos cambios se guardan en PostgreSQL mediante el backend. Son independientes de los ejemplos locales. Usá clientes de prueba para el laboratorio.</Text>
    <RemoteButton title="Gestionar clientes reales" onPress={() => router.push('/remoto/clientes')} />
    <RemoteButton title="Gestionar reservas reales" onPress={() => router.push('/remoto/reservas')} />
    <RemoteButton title="Clientes sin conexión · SQLite" onPress={() => router.push('/remoto/offline')} />
    <RemoteButton title="Cámara y fotos de reservas" onPress={() => router.push('/remoto/fotos')} />
    <RemoteButton title="Cerrar sesión" onPress={() => { void salir(); }} />
    <RemoteButton title="Volver al inicio" onPress={() => router.replace('/')} />
    <Text style={s.body}>Esta área académica permite estudiar el CRUD autorizado. La administración del restaurante sigue en la web; el autoservicio del cliente se implementará por separado.</Text>
  </RemotePage>;
}
