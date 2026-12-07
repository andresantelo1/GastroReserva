import { Redirect } from 'expo-router';
import { Text, View } from 'react-native';
import { useRemoteSession } from '../state/RemoteSessionContext';
import { destinoSesion } from '../infra/http/authApi';
import { AppPage, AppLink } from '../components/AppUi';
import { SessionStatus } from '../components/SessionStatus';
import { remoteStyles as s } from '../components/RemoteUi';
export default function InicioScreen() {
  const { sesion, cargando, problema } = useRemoteSession();
  if (cargando || problema) return <SessionStatus />;
  if (sesion) return <Redirect href={destinoSesion(sesion.rol)} />;
  return <AppPage title="GastroReserva">
    <View style={[s.card, { paddingVertical: 28, backgroundColor: '#E5F0E8' }]}>
      <Text style={[s.title, { fontSize: 30 }]}>Tu próxima mesa, a un toque.</Text>
      <Text style={s.body}>Reservá tu visita, conocé la carta y disfrutá el encuentro.</Text>
    </View>
    <AppLink title="Entrar a mi cuenta" href="/acceso" detail="Mis reservas, carta y novedades." />
    <AppLink title="Crear una cuenta" href={{ pathname: '/acceso', params: { registro: 'si' } }} detail="Registrate como cliente del restaurante." />
    <Text style={s.body}>¿Sos mesero? Entrá con la cuenta que te dio la administración. Se abrirá tu sección de atención.</Text>
    <AppLink title="Prácticas y herramientas del equipo" href="/laboratorio" detail="Ejemplos separados de tus reservas reales." />
  </AppPage>;
}
