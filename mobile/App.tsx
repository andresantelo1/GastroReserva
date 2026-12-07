import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ClienteCard } from './src/components/ClienteCard';
import { EmptyState } from './src/components/EmptyState';
import { MetricCard } from './src/components/MetricCard';
import { ReservaCard } from './src/components/ReservaCard';
import { TabSelector } from './src/components/TabSelector';
import { clientesDemo, reservasDemo } from './src/data/demoData';
import type { Seccion } from './src/models/gastroreserva';
import { palette } from './src/theme/palette';

export default function App() {
  const [seccion, setSeccion] = useState<Seccion>('clientes');
  const [clienteSeleccionadoId, setClienteSeleccionadoId] = useState<number | null>(null);

  // Son valores derivados: no necesitan otro estado ni un useEffect.
  const clienteSeleccionado = clientesDemo.find((cliente) => cliente.id === clienteSeleccionadoId);
  const reservasDelCliente = reservasDemo.filter((reserva) => reserva.clienteId === clienteSeleccionadoId);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.screen}>
        <StatusBar style="dark" />
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.header}>
            <Text style={styles.eyebrow}>PRIMEROS PASOS · MÓVIL</Text>
            <Text accessibilityRole="header" style={styles.title}>GastroReserva</Text>
            <Text style={styles.subtitle}>Cada encuentro empieza con una mesa.</Text>
          </View>

          <View style={styles.notice}>
            <Text style={styles.noticeTitle}>Datos de ejemplo · Guías 01 y 02</Text>
            <Text style={styles.noticeText}>Práctica local: no consulta ni modifica la base de datos.</Text>
          </View>

          <View style={styles.metrics}>
            <MetricCard etiqueta="Clientes" valor={clientesDemo.length} />
            <MetricCard etiqueta="Reservas" valor={reservasDemo.length} />
          </View>
          <TabSelector seccion={seccion} alCambiar={setSeccion} />

          {seccion === 'clientes' ? (
            <View style={styles.section}>
              <Text accessibilityRole="header" style={styles.sectionTitle}>Clientes de ejemplo</Text>
              <Text style={styles.hint}>Tocá un cliente y mirá sus reservas más abajo.</Text>
              {clientesDemo.map((cliente) => (
                <ClienteCard
                  key={cliente.id}
                  cliente={cliente}
                  cantidadReservas={reservasDemo.filter((reserva) => reserva.clienteId === cliente.id).length}
                  seleccionado={cliente.id === clienteSeleccionadoId}
                  alSeleccionar={() => setClienteSeleccionadoId(cliente.id)}
                />
              ))}

              <View style={styles.detail}>
                <Text accessibilityRole="header" style={styles.sectionTitle}>
                  {clienteSeleccionado ? `Reservas de ${clienteSeleccionado.nombre}` : 'Reservas del cliente'}
                </Text>
                {!clienteSeleccionado ? (
                  <EmptyState titulo="Elegí un cliente" mensaje="Seleccioná una tarjeta para ver la relación entre un cliente y sus reservas." />
                ) : reservasDelCliente.length === 0 ? (
                  <EmptyState titulo="Sin reservas" mensaje={`${clienteSeleccionado.nombre} todavía no tiene reservas de ejemplo.`} />
                ) : (
                  reservasDelCliente.map((reserva) => (
                    <ReservaCard key={reserva.id} reserva={reserva} nombreCliente={clienteSeleccionado.nombre} />
                  ))
                )}
              </View>
            </View>
          ) : (
            <View style={styles.section}>
              <Text accessibilityRole="header" style={styles.sectionTitle}>Todas las reservas</Text>
              <Text style={styles.hint}>Cada reserva pertenece a un cliente.</Text>
              {reservasDemo.length === 0 ? (
                <EmptyState titulo="Sin reservas" mensaje="No hay reservas de ejemplo para mostrar." />
              ) : (
                reservasDemo.map((reserva) => (
                  <ReservaCard
                    key={reserva.id}
                    reserva={reserva}
                    nombreCliente={clientesDemo.find((cliente) => cliente.id === reserva.clienteId)?.nombre ?? 'Cliente no encontrado'}
                  />
                ))
              )}
            </View>
          )}
          <Text style={styles.footer}>Demo académica · Sin inicio de sesión ni reservas reales</Text>
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.background },
  content: { padding: 20, gap: 20, width: '100%', maxWidth: 640, alignSelf: 'center' },
  header: { gap: 8, paddingTop: 10 },
  eyebrow: { color: palette.primary, fontSize: 12, fontWeight: '700', letterSpacing: 1.2 },
  title: { fontSize: 32, fontWeight: '800', color: palette.text },
  subtitle: { fontSize: 16, lineHeight: 23, color: palette.muted },
  notice: { backgroundColor: palette.notice, borderRadius: 14, padding: 16, gap: 5 },
  noticeTitle: { color: palette.noticeText, fontWeight: '700', fontSize: 14 },
  noticeText: { color: palette.noticeText, fontSize: 14, lineHeight: 21 },
  metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  section: { gap: 12 },
  sectionTitle: { color: palette.text, fontSize: 21, fontWeight: '700' },
  hint: { color: palette.muted, fontSize: 14, lineHeight: 21 },
  detail: { marginTop: 12, gap: 12 },
  footer: { color: palette.muted, fontSize: 12, lineHeight: 18, textAlign: 'center', paddingVertical: 8 },
});
