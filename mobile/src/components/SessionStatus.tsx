import { ActivityIndicator, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useRemoteSession } from '../state/RemoteSessionContext';
import { RemoteButton, RemotePage, remoteStyles as s } from './RemoteUi';

export function SessionStatus() {
  const { cargando, problema, reintentar, salir } = useRemoteSession();
  const router = useRouter();
  return <RemotePage includeTop>
    <StatusBar style="dark" />
    <Text style={s.title}>{cargando ? 'Comprobando acceso…' : 'Sesión no disponible'}</Text>
    {cargando ? <ActivityIndicator accessibilityLabel="Comprobando sesión" /> : <>
      <Text accessibilityRole="alert" style={s.error}>{problema?.mensaje}</Text>
      <RemoteButton title={problema?.accion === 'borrar' ? 'Reintentar borrar sesión' : 'Reintentar comprobación'} onPress={() => { void reintentar(); }} />
      {problema?.accion === 'restaurar' && <RemoteButton title="Descartar sesión guardada" onPress={() => { void salir(); }} />}
    </>}
    <RemoteButton title="Volver a la práctica local" onPress={() => router.replace('/laboratorio')} />
  </RemotePage>;
}
