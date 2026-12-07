import { Link } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ReturnButton } from '../components/ReturnButton';
import { palette } from '../theme/palette';

export default function AyudaScreen() {
  return (
    <SafeAreaView style={styles.screen} edges={['bottom', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        <ReturnButton destinoSiNoHayHistorial="/" />
        <Text accessibilityRole="header" style={styles.title}>Navegar sin perderse</Text>
        <Text style={styles.body}>Un cliente puede tener varias reservas. Cada ficha tiene su dirección y recibe sólo el ID; los datos se buscan en los ejemplos locales.</Text>
        <Text style={styles.body}>Atrás regresa a la pantalla anterior. Si entrás directamente sin historial, Volver te lleva al listado correspondiente.</Text>
        <Text style={styles.notice}>Datos reales es un laboratorio separado: administrador o recepción pueden gestionar clientes y reservas en PostgreSQL. Las demás pantallas siguen siendo de práctica local. La app final mostrará a cada cliente únicamente sus datos, con permisos controlados por el backend.</Text>
        <Link href="/remoto" asChild>
          <Pressable accessibilityRole="link" style={styles.button}><Text style={styles.link}>Datos reales · guía 12</Text></Pressable>
        </Link>
        <Text style={styles.body}>Guía 11: Android guarda el acceso con SecureStore, nunca la contraseña. Al reabrir se valida la sesión con el backend. Cerrar sesión borra ese acceso; si vence, hay que ingresar otra vez. Un error de conexión no habilita datos privados.</Text>
        <Text style={styles.body}>Guía 12: dentro de Datos reales, descargá clientes a SQLite. Podés leerlos y guardar cambios pendientes mientras la sesión siga activa aunque se corte la red. Sincronizar es manual: sólo un PUT aceptado confirma el cambio. Un 409 conserva el pendiente. No se guardan tokens en SQLite ni se ofrecen reservas sin conexión.</Text>
        <Link href="/diagnostico" asChild>
          <Pressable accessibilityRole="link" style={styles.button}><Text style={styles.link}>Probar la conexión con el backend</Text></Pressable>
        </Link>
        <Text style={styles.body}>Guía 06: clientes y reservas comparten estado en memoria. Crear una reserva exige cliente activo y capacidad; se impiden horarios solapados. Sólo SOLICITADA permite corregir cliente/observaciones con motivo. Cancelar conserva registro e historial. No se elimina a clientes con reservas o referencias históricas. Recargar recupera cuatro clientes y cinco reservas iniciales; no hay persistencia.</Text>
        <Text accessibilityRole="header" style={styles.heading}>Probá los errores controlados</Text>
        <Text style={styles.body}>Guía 07: las reglas están separadas de las pantallas. Los indicadores de Inicio se calculan con los clientes y reservas actuales, incluidos sus cambios. El repositorio local de ejemplo sólo lee los datos iniciales y todavía no sustituye al estado compartido ni conecta una API.</Text>
        <Link href={{ pathname: '/clientes/[id]', params: { id: '999' } }} asChild>
          <Pressable accessibilityRole="link" style={styles.button}><Text style={styles.link}>Probar cliente 999</Text></Pressable>
        </Link>
        <Link href={{ pathname: '/reservas/[id]', params: { id: 'abc' } }} asChild>
          <Pressable accessibilityRole="link" style={styles.button}><Text style={styles.link}>Probar reserva con ID inválido: abc</Text></Pressable>
        </Link>
        <Text style={styles.body}>999 tiene formato válido, pero no existe. abc no es un ID válido. Una ruta que no coincide con ninguna pantalla es otro caso: “Ruta desconocida”. Ninguno de estos mensajes es una respuesta HTTP del servidor.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 20, paddingBottom: 32, gap: 16, width: '100%', maxWidth: 680, alignSelf: 'center' },
  title: { color: palette.text, fontSize: 26, fontWeight: '700' },
  heading: { color: palette.text, fontSize: 20, fontWeight: '700' },
  body: { color: palette.muted, fontSize: 15, lineHeight: 23 },
  notice: { color: palette.noticeText, backgroundColor: palette.notice, padding: 14, borderRadius: 12, lineHeight: 22 },
  button: { padding: 16, minHeight: 48, backgroundColor: palette.primarySoft, borderRadius: 10 },
  link: { color: palette.primary, fontSize: 16, fontWeight: '600' },
});
