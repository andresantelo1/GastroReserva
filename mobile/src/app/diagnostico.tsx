import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ReturnButton } from '../components/ReturnButton';
import { API_URL } from '../infra/http/apiClient';
import { consultarSalud } from '../infra/http/healthService';
import { palette } from '../theme/palette';

export default function DiagnosticoScreen() {
  const [cargando, setCargando] = useState(false);
  const [resultado, setResultado] = useState('Todavía no se hizo la prueba.');
  const [fallo, setFallo] = useState(false);
  const solicitud = useRef<AbortController | null>(null);
  useEffect(() => () => {
    solicitud.current?.abort();
    solicitud.current = null;
  }, []);

  async function probar() {
    if (solicitud.current) return;
    const controller = new AbortController();
    solicitud.current = controller;
    setCargando(true);
    setFallo(false);
    setResultado('Consultando el backend…');
    try {
      const salud = await consultarSalud(controller.signal);
      if (solicitud.current === controller) setResultado(`HTTP ${salud.status} — ${salud.mensaje}`);
    } catch (error) {
      if (solicitud.current === controller) {
        setFallo(true);
        setResultado(error instanceof Error ? error.message : 'No se pudo completar la prueba. Intentá nuevamente.');
      }
    } finally {
      if (solicitud.current === controller) {
        solicitud.current = null;
        setCargando(false);
      }
    }
  }

  return (
    <SafeAreaView style={styles.screen} edges={['bottom', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        <ReturnButton destinoSiNoHayHistorial="/" />
        <Text style={styles.eyebrow}>GUÍA 08 · CONEXIÓN REAL</Text>
        <Text accessibilityRole="header" style={styles.title}>Diagnóstico del backend</Text>
        <Text style={styles.body}>Este botón consulta el servidor de GastroReserva. No crea clientes ni reservas.</Text>
        <Text selectable style={styles.url}>URL efectiva: {API_URL}/health</Text>
        <Text style={styles.body}>En el emulador Android, 10.0.2.2 apunta a tu computadora. localhost apunta al propio teléfono. Un teléfono físico necesita otra dirección accesible.</Text>
        <Pressable accessibilityRole="button" accessibilityState={{ disabled: cargando, busy: cargando }}
          disabled={cargando} onPress={() => { void probar(); }} style={[styles.button, cargando && styles.disabled]}>
          <Text style={styles.buttonText}>{cargando ? 'Consultando…' : 'Probar GET /health'}</Text>
        </Pressable>
        {cargando && <ActivityIndicator accessibilityLabel="Consultando el backend" color={palette.primary} size="large" />}
        <Text selectable accessibilityLiveRegion="polite" style={[styles.result, fallo && styles.error]}>{resultado}</Text>
        <Text style={styles.notice}>Una respuesta correcta comprueba que la API responde, no que la base de datos esté disponible. Las pantallas de práctica conservan ejemplos en memoria. La sección “Datos reales” permite iniciar sesión y gestionar clientes guardados.</Text>
        <Text style={styles.body}>Si falla, revisá que Spring Boot esté encendido en el puerto indicado. Podés reintentar; la espera máxima es de 10 segundos. Verlo funcionar en el navegador de la PC no confirma la conexión desde Android.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 20, paddingBottom: 32, gap: 16, width: '100%', maxWidth: 680, alignSelf: 'center' },
  eyebrow: { color: palette.primary, fontSize: 12, fontWeight: '700', letterSpacing: 1 },
  title: { color: palette.text, fontSize: 26, fontWeight: '800' },
  body: { color: palette.muted, fontSize: 15, lineHeight: 23 },
  url: { padding: 14, borderWidth: 1, borderColor: palette.border, borderRadius: 12, color: palette.text, backgroundColor: palette.surface, lineHeight: 23 },
  button: { padding: 18, minHeight: 48, backgroundColor: palette.primary, borderRadius: 12 },
  buttonText: { color: palette.onPrimary, fontSize: 16, textAlign: 'center', fontWeight: '700' },
  disabled: { opacity: 0.65 },
  result: { padding: 16, borderRadius: 12, backgroundColor: palette.primarySoft, color: palette.primary, lineHeight: 24, fontWeight: '600' },
  error: { backgroundColor: palette.notice, color: palette.noticeText },
  notice: { color: palette.noticeText, backgroundColor: palette.notice, padding: 14, borderRadius: 12, lineHeight: 22 },
});
