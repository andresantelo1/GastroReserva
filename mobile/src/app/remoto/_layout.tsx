import { Redirect, Stack } from 'expo-router';
import { SessionStatus } from '../../components/SessionStatus';
import { useRemoteSession } from '../../state/RemoteSessionContext';
import { palette } from '../../theme/palette';
import { destinoSesion } from '../../infra/http/authApi';
export function RemoteGate({ children }: React.PropsWithChildren) {
  const { sesion, cargando, problema } = useRemoteSession();
  if (cargando || problema) return <SessionStatus />;
  if (!sesion) return <Redirect href="/login" />;
  return sesion.rol === 'ADMINISTRADOR' || sesion.rol === 'HOST'
    ? <>{children}</> : <Redirect href={destinoSesion(sesion.rol)} />;
}
export default function RemoteLayout() {
  return <RemoteGate><Stack screenOptions={{ headerStyle: { backgroundColor: palette.primary }, headerTintColor: palette.onPrimary, contentStyle: { backgroundColor: palette.background } }}>
    <Stack.Screen name="index" options={{ title: 'Datos reales · Laboratorio' }} />
    <Stack.Screen name="fotos" options={{ title: 'Cámara y fotos' }} />
    <Stack.Screen name="offline" options={{ title: 'Copia local · SQLite' }} />
    <Stack.Screen name="offline/[id]" options={{ title: 'Cambio pendiente' }} />
    <Stack.Screen name="clientes/index" options={{ title: 'Clientes · API' }} />
    <Stack.Screen name="clientes/nuevo" options={{ title: 'Nuevo cliente · API' }} />
    <Stack.Screen name="clientes/[id]" options={{ title: 'Cliente · API' }} />
    <Stack.Screen name="clientes/editar/[id]" options={{ title: 'Editar cliente · API' }} />
    <Stack.Screen name="reservas/index" options={{ title: 'Reservas · API' }} />
    <Stack.Screen name="reservas/nuevo" options={{ title: 'Nueva reserva · API' }} />
    <Stack.Screen name="reservas/[id]" options={{ title: 'Reserva · API' }} />
    <Stack.Screen name="reservas/editar/[id]" options={{ title: 'Corregir reserva · API' }} />
  </Stack></RemoteGate>;
}
