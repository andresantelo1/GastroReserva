import { Redirect } from 'expo-router';
import { RemoteLogin } from '../components/RemoteLogin';
import { SessionStatus } from '../components/SessionStatus';
import { useRemoteSession } from '../state/RemoteSessionContext';
import { destinoSesion } from '../infra/http/authApi';

export default function LoginScreen() {
  const { sesion, cargando, problema } = useRemoteSession();
  if (cargando || problema) return <SessionStatus />;
  return sesion ? <Redirect href={destinoSesion(sesion.rol)} /> : <RemoteLogin />;
}
