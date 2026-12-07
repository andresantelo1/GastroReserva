import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { palette } from '../theme/palette';
import { GastroReservaProvider } from '../state/GastroReservaContext';
import { RemoteSessionProvider } from '../state/RemoteSessionContext';

export default function RootLayout() {
  return (
    <RemoteSessionProvider><GastroReservaProvider>
      <StatusBar style="light" />
      <Stack screenOptions={{
        headerStyle: { backgroundColor: palette.primary },
        headerTintColor: palette.onPrimary,
        headerTitleStyle: { fontWeight: '700' },
        contentStyle: { backgroundColor: palette.background },
      }}>
        <Stack.Screen name="index" options={{ title: 'GastroReserva' }} />
        <Stack.Screen name="acceso" options={{ title: 'Acceso a GastroReserva' }} />
        <Stack.Screen name="mi" options={{ headerShown: false }} />
        <Stack.Screen name="atencion" options={{ headerShown: false }} />
        <Stack.Screen name="laboratorio" options={{ title: 'Prácticas · No son reservas reales' }} />
        <Stack.Screen name="clientes/index" options={{ title: 'Clientes' }} />
        <Stack.Screen name="clientes/[id]" options={{ title: 'Detalle del cliente' }} />
        <Stack.Screen name="clientes/nuevo" options={{ title: 'Nuevo cliente · Práctica' }} />
        <Stack.Screen name="clientes/editar/[id]" options={{ title: 'Editar cliente · Práctica' }} />
        <Stack.Screen name="reservas/index" options={{ title: 'Reservas' }} />
        <Stack.Screen name="reservas/[id]" options={{ title: 'Detalle de la reserva' }} />
        <Stack.Screen name="reservas/nuevo" options={{ title: 'Nueva reserva · Práctica' }} />
        <Stack.Screen name="reservas/editar/[id]" options={{ title: 'Corregir reserva · Práctica' }} />
        <Stack.Screen name="diagnostico" options={{ title: 'Diagnóstico API' }} />
        <Stack.Screen name="remoto" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="ayuda" options={{ title: 'Acerca de la práctica' }} />
        <Stack.Screen name="+not-found" options={{ title: 'Ruta desconocida' }} />
      </Stack>
    </GastroReservaProvider></RemoteSessionProvider>
  );
}
