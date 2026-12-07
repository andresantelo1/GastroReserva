import { Stack } from 'expo-router';
import { RoleGate } from '../../components/AppUi';
import { palette } from '../../theme/palette';
export default function ClienteLayout() {
  return <RoleGate rol="CLIENTE"><Stack screenOptions={{ headerStyle: { backgroundColor: palette.primary }, headerTintColor: palette.onPrimary, contentStyle: { backgroundColor: palette.background } }}>
    <Stack.Screen name="index" options={{ title: 'GastroReserva · Mi cuenta' }} />
    <Stack.Screen name="reservar" options={{ title: 'Reservar una mesa' }} />
    <Stack.Screen name="reservas" options={{ title: 'Mis reservas' }} />
    <Stack.Screen name="carta" options={{ title: 'La carta' }} />
    <Stack.Screen name="perfil" options={{ title: 'Mi perfil' }} />
    <Stack.Screen name="opiniones" options={{ title: 'Mis opiniones' }} />
    <Stack.Screen name="avisos" options={{ title: 'Avisos de mis reservas' }} />
  </Stack></RoleGate>;
}
