import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { normalizarReserva, validarReserva, type CatalogosReserva, type ReservaFormErrores, type ReservaFormValue, type ReservaRevisada } from '../domain/validaciones';
import { palette } from '../theme/palette';
import { clienteEstaActivo } from '../domain/gastroReservaRules';

type Props = CatalogosReserva & {
  valorInicial?: ReservaFormValue;
  textoBoton?: string;
  modo?: 'revisar' | 'crear' | 'corregir';
  errorGuardado?: string | null;
  contexto?: 'local' | 'remoto';
  programacion?: string;
  alRecargar?: () => void;
  alVolver?: () => void;
  alGuardar: (valor: ReservaRevisada, motivo: string) => boolean | void | Promise<boolean | void>;
};
const VACIO: ReservaFormValue = { clienteId: null, turnoId: null, mesaId: null, fecha: '', cantidadPersonas: '', observaciones: '' };

export function ReservaForm({ clientes, mesas, turnos, valorInicial = VACIO, textoBoton = 'Revisar datos', modo = 'revisar', contexto = 'local', programacion, alRecargar, alVolver, errorGuardado, alGuardar }: Props) {
  const [form, setForm] = useState<ReservaFormValue>(() => ({ ...valorInicial }));
  const [errores, setErrores] = useState<ReservaFormErrores & { motivo?: string }>({});
  const [motivo, setMotivo] = useState('');
  const [enviando, setEnviando] = useState(false);
  const enviado = useRef(false);
  const mounted = useRef(true);
  const [errorRemoto, setErrorRemoto] = useState('');
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const mensaje = (v: string) => contexto === 'remoto' ? v.replaceAll(' de ejemplo', '') : v;
  const [intentado, setIntentado] = useState(false);
  const contenedor = useRef<View>(null);
  const [desplazamiento, setDesplazamiento] = useState(0);
  const catalogos = { clientes, mesas, turnos };

  function validar(valor: ReservaFormValue, razon: string) {
    if (modo !== 'corregir') return validarReserva(valor, catalogos);
    const fallos: ReservaFormErrores & { motivo?: string } = {};
    if (!clienteEstaActivo(valor.clienteId, clientes)) fallos.clienteId = 'Seleccioná un cliente activo de la lista.';
    if (valor.observaciones.trim().length > 500) fallos.observaciones = 'Máximo 500 caracteres.';
    if (!razon.trim() || razon.trim().length > 500) fallos.motivo = 'Explicá el motivo de la corrección (máximo 500 caracteres).';
    return fallos;
  }

  function cambiar<K extends keyof ReservaFormValue>(clave: K, valor: ReservaFormValue[K]) {
    const siguiente = { ...form, [clave]: valor };
    setForm(siguiente);
    if (intentado) setErrores(validar(siguiente, motivo));
  }
  async function guardar() {
    if (enviado.current) return;
    setIntentado(true);
    const encontrados = validar(form, motivo);
    setErrores(encontrados);
    if (Object.keys(encontrados).length) return;
    enviado.current = true;
    setEnviando(true);
    setErrorRemoto('');
    try {
      const resultado = await alGuardar(normalizarReserva(form), motivo.trim());
      if (mounted.current && (resultado === false || modo === 'revisar')) {
        enviado.current = false; setEnviando(false);
      }
    } catch (e) {
      if (mounted.current) {
        setErrorRemoto(e instanceof Error ? e.message : 'No se pudo guardar.');
        enviado.current = false; setEnviando(false);
      }
    }
  }
  function error(campo: keyof ReservaFormValue) {
    return errores[campo] ? <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.error}>{mensaje(errores[campo]!)}</Text> : null;
  }
  function opciones(campo: 'clienteId' | 'turnoId' | 'mesaId', items: { id: number; nombre: string; activo: boolean }[]) {
    return items.map(item => <Pressable key={item.id} accessibilityRole="radio"
      accessibilityLabel={item.nombre} accessibilityState={{ checked: form[campo] === item.id, disabled: !item.activo || enviando }}
      disabled={!item.activo || enviando} onPress={() => cambiar(campo, item.id)}
      style={[styles.opcion, form[campo] === item.id && styles.seleccionado, !item.activo && styles.inactivo]}>
      <Text style={styles.texto}>{form[campo] === item.id ? '● ' : '○ '}{item.nombre}{!item.activo ? ' · Inactivo' : ''}</Text>
    </Pressable>);
  }

  // Medimos la cabecera real, sin asumir una altura fija del teléfono o del Stack.
  return <View ref={contenedor} collapsable={false} style={styles.screen}
    onLayout={() => contenedor.current?.measureInWindow((_x, y) => setDesplazamiento(y))}>
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={desplazamiento}>
    <ScrollView contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled">
      {alVolver && <Pressable accessibilityRole="button" accessibilityState={{ disabled: enviando }} disabled={enviando} onPress={alVolver} style={styles.opcion}><Text style={styles.texto}>Volver a reservas reales</Text></Pressable>}
      <Text style={styles.aviso}>{contexto === 'remoto' ? (modo === 'corregir' ? 'Corrección real: sólo cliente y observaciones en SOLICITADA. Requiere motivo y versión vigente; conserva fecha, mesa, turno y personas.' : 'Reserva real para un cliente. Los catálogos vienen del servidor; una mesa activa no garantiza disponibilidad. La API comprueba cupo y solapamientos al guardar.') : modo === 'revisar' ? 'Práctica local: sólo revisa datos. No guarda ni comprueba disponibilidad.'
        : modo === 'crear' ? 'Guía 06: guarda sólo en memoria. Comprueba los ejemplos locales, no la disponibilidad real. Recargar descarta los cambios.'
          : 'Corregir una reserva SOLICITADA: sólo cliente y observaciones, con motivo. No cambia fecha, turno, mesa ni personas. Sólo memoria.'}</Text>
      <Text style={styles.etiqueta}>CLIENTE (OBLIGATORIO)</Text>
      {opciones('clienteId', clientes.map(c => ({ id: c.id, nombre: c.nombre, activo: c.activo })))}
      {!clientes.some(c => c.activo) && <Text style={styles.texto}>No hay clientes activos para seleccionar.</Text>}
      {error('clienteId')}
      {modo === 'corregir' ? <Text style={styles.ayuda}>Programación conservada: {programacion ?? `${form.fecha} · ${turnos.find(t => t.id === form.turnoId)?.nombre} · Mesa ${mesas.find(m => m.id === form.mesaId)?.numero} · ${form.cantidadPersonas} personas`}</Text> : <>
      <Text style={styles.etiqueta}>{contexto === 'remoto' ? 'TURNO ACTIVO' : 'TURNO DE EJEMPLO'}</Text>
      {opciones('turnoId', turnos.map(t => ({ id: t.id, nombre: t.nombre, activo: t.activo })))}
      {error('turnoId')}
      <Text style={styles.etiqueta}>{contexto === 'remoto' ? 'MESA ACTIVA' : 'MESA DE EJEMPLO'}</Text>
      {opciones('mesaId', mesas.map(m => ({ id: m.id, nombre: `Mesa ${m.numero} · hasta ${m.capacidad} personas`, activo: m.activa })))}
      {error('mesaId')}
      <Text style={styles.etiqueta}>FECHA</Text>
      <TextInput accessibilityLabel="Fecha" placeholder="AAAA-MM-DD" autoCapitalize="none" autoCorrect={false}
        value={form.fecha} editable={!enviando} onChangeText={v => cambiar('fecha', v)} style={styles.entrada} />
      {error('fecha')}
      <Text style={styles.etiqueta}>CANTIDAD DE PERSONAS</Text>
      <TextInput accessibilityLabel="Cantidad de personas" placeholder="Ejemplo: 4" keyboardType="number-pad"
        value={form.cantidadPersonas} editable={!enviando} onChangeText={v => cambiar('cantidadPersonas', v)} style={styles.entrada} />
      {error('cantidadPersonas')}
      </>}
      <Text style={styles.etiqueta}>OBSERVACIONES (OPCIONAL)</Text>
      <TextInput accessibilityLabel="Observaciones" placeholder="Ejemplo: Cerca de la ventana" multiline
        value={form.observaciones} editable={!enviando} onChangeText={v => cambiar('observaciones', v)} style={[styles.entrada, styles.notas]} />
      <Text style={styles.ayuda}>{form.observaciones.trim().length}/500 caracteres</Text>
      {error('observaciones')}
      {modo === 'corregir' && <>
        <Text style={styles.etiqueta}>MOTIVO DE LA CORRECCIÓN</Text>
        <TextInput accessibilityLabel="Motivo" value={motivo} editable={!enviando} multiline style={[styles.entrada, styles.notas]}
          onChangeText={texto => { setMotivo(texto); if (intentado) setErrores(validar(form, texto)); }} />
        {errores.motivo && <Text accessibilityRole="alert" style={styles.error}>{errores.motivo}</Text>}
      </>}
      {errorGuardado && <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.error}>{errorGuardado}</Text>}
      {!!errorRemoto && <>
        <Text accessibilityRole="alert" style={styles.error}>{errorRemoto}</Text>
        <Text style={styles.ayuda}>Tus datos siguen escritos. Si hubo un corte o timeout, consultá el listado antes de repetir: el servidor podría haber guardado.</Text>
        {alRecargar && <Pressable accessibilityRole="button" disabled={enviando} onPress={alRecargar} style={styles.opcion}><Text style={styles.texto}>Descartar cambios y recargar del servidor</Text></Pressable>}
      </>}
      {intentado && Object.keys(errores).length > 0 && <Text accessibilityRole="alert" style={styles.error}>Revisá los campos indicados. Tus datos siguen escritos.</Text>}
      <Pressable accessibilityRole="button" onPress={() => { void guardar(); }} style={styles.boton} disabled={enviando} accessibilityState={{ disabled: enviando }}>
        <Text style={styles.botonTexto}>{contexto === 'remoto' && enviando ? 'Guardando…' : textoBoton}</Text>
      </Pressable>
      <View><Text style={styles.ayuda}>{contexto === 'remoto' ? 'Spring Boot vuelve a comprobar permisos, datos y reglas antes de guardar en PostgreSQL.' : 'Validar aquí no reemplaza Spring Boot: permisos, capacidad del turno y solapamientos se comprobarán al conectar la API.'}</Text></View>
    </ScrollView>
    </KeyboardAvoidingView>
  </View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  contenido: { padding: 20, paddingBottom: 40, width: '100%', maxWidth: 680, alignSelf: 'center' },
  aviso: { backgroundColor: palette.notice, color: palette.noticeText, padding: 14, borderRadius: 12, lineHeight: 22 },
  etiqueta: { color: palette.primary, fontWeight: '800', marginTop: 20, marginBottom: 8 },
  opcion: { minHeight: 48, padding: 14, borderRadius: 10, borderWidth: 1, borderColor: palette.border, marginBottom: 7 },
  seleccionado: { backgroundColor: palette.primarySoft, borderColor: palette.primary, borderWidth: 2 },
  inactivo: { opacity: 0.6 },
  texto: { color: palette.text, fontSize: 16 },
  entrada: { minHeight: 48, backgroundColor: palette.surface, color: palette.text, fontSize: 16, padding: 13, borderWidth: 1, borderColor: palette.border, borderRadius: 10 },
  notas: { minHeight: 88, textAlignVertical: 'top' },
  error: { color: '#B42318', marginTop: 6, lineHeight: 20 },
  boton: { marginTop: 24, padding: 17, minHeight: 48, backgroundColor: palette.primary, borderRadius: 12 },
  botonTexto: { color: palette.onPrimary, fontWeight: '800', textAlign: 'center', fontSize: 16 },
  ayuda: { color: palette.muted, lineHeight: 21, marginTop: 10 },
});
