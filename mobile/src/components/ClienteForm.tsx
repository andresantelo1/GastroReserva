import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { validarCliente, type ClienteFormErrores, type ClienteFormValue } from '../domain/validaciones';
import type { Cliente } from '../models/gastroreserva';
import type { DatosCliente } from '../state/gastroReservaReducer';
import { palette } from '../theme/palette';

type Props = {
  clientes: readonly Cliente[];
  cliente?: Cliente;
  textoBoton?: string;
  contexto?: 'local' | 'remoto' | 'offline';
  alGuardar: (valor: DatosCliente) => void | Promise<void>;
};

export function ClienteForm({ clientes, cliente, textoBoton = 'Crear cliente', contexto = 'local', alGuardar }: Props) {
  const [valor, setValor] = useState<DatosCliente>(() => ({ nombre: cliente?.nombre ?? '', email: cliente?.email ?? '', telefono: cliente?.telefono ?? '', activo: cliente?.activo ?? true }));
  const [errores, setErrores] = useState<ClienteFormErrores>({});
  const [intentado, setIntentado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const enviado = useRef(false);
  const mounted = useRef(true);
  const [errorServidor, setErrorServidor] = useState('');
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const contenedor = useRef<View>(null);
  const [desplazamiento, setDesplazamiento] = useState(0);

  function cambiar(campo: keyof ClienteFormValue, texto: string) {
    const siguiente = { ...valor, [campo]: texto };
    setValor(siguiente);
    if (intentado) setErrores(validarCliente(siguiente, clientes, cliente?.id));
  }
  async function guardar() {
    if (enviado.current) return;
    setIntentado(true);
    const fallos = validarCliente(valor, clientes, cliente?.id);
    setErrores(fallos);
    if (Object.keys(fallos).length) return;
    enviado.current = true;
    setEnviando(true);
    setErrorServidor('');
    try {
      await alGuardar({ ...valor, nombre: valor.nombre.trim(), email: valor.email.trim().toLowerCase(), telefono: valor.telefono.trim() });
    } catch (e) {
      if (mounted.current) {
        setErrorServidor((e instanceof Error ? e.message : 'No se pudo guardar.') + (contexto === 'offline' ? ' Revisá la cola local antes de repetir.' : ' Si hubo un corte o tiempo de espera, revisá el listado antes de repetir: el servidor podría haber guardado.'));
        enviado.current = false; setEnviando(false);
      }
    }
  }

  return <View ref={contenedor} collapsable={false} style={styles.screen}
    onLayout={() => contenedor.current?.measureInWindow((_x, y) => setDesplazamiento(y))}>
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={desplazamiento}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text accessibilityRole="header" style={styles.title}>{cliente ? 'Editar cliente' : 'Nuevo cliente'}</Text>
        <Text style={styles.notice}>{contexto === 'offline' ? 'Cambio PENDIENTE en este teléfono. No modifica PostgreSQL hasta que pulses Sincronizar y el servidor lo acepte. La copia puede estar desactualizada.' : contexto === 'local' ? 'Práctica local. Los cambios se comparten entre pantallas, pero se pierden al recargar. No crea una cuenta ni modifica PostgreSQL.' : 'Datos reales: se guardan mediante la API en PostgreSQL. No crea una cuenta de acceso. Usá datos de prueba para el laboratorio.'}</Text>
        {(['nombre', 'email', 'telefono'] as const).map(campo => {
          const etiqueta = { nombre: 'Nombre', email: 'Correo', telefono: 'Teléfono (opcional)' }[campo];
          return <View key={campo} style={styles.field}>
            <Text style={styles.label}>{etiqueta}</Text>
            <TextInput accessibilityLabel={etiqueta} style={[styles.input, errores[campo] && styles.invalid]}
              value={valor[campo]} onChangeText={texto => cambiar(campo, texto)} editable={!enviando}
              keyboardType={campo === 'email' ? 'email-address' : campo === 'telefono' ? 'phone-pad' : 'default'}
              autoCapitalize={campo === 'nombre' ? 'words' : 'none'} autoCorrect={campo === 'nombre'} />
            {errores[campo] && <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.error}>{errores[campo]}</Text>}
          </View>;
        })}
        {(contexto === 'local' || cliente) && <View style={styles.row}>
          <Text style={styles.label}>Cliente activo</Text>
          <Switch accessibilityLabel="Cliente activo" value={valor.activo} disabled={enviando}
            onValueChange={activo => setValor(actual => ({ ...actual, activo }))} />
        </View>}
        <Text style={styles.body}>Un cliente inactivo conserva sus reservas, pero no se puede elegir para una nueva.</Text>
        {!!errorServidor && <Text accessibilityRole="alert" style={styles.error}>{errorServidor}</Text>}
        <Pressable accessibilityRole="button" disabled={enviando} accessibilityState={{ disabled: enviando }}
          style={[styles.button, enviando && styles.disabled]} onPress={() => { void guardar(); }}>
          <Text style={styles.buttonText}>{enviando && contexto === 'remoto' ? 'Guardando…' : textoBoton}</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  </View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 20, paddingBottom: 96, gap: 16, width: '100%', maxWidth: 680, alignSelf: 'center' },
  title: { color: palette.text, fontSize: 26, fontWeight: '700' },
  notice: { color: palette.noticeText, backgroundColor: palette.notice, padding: 14, borderRadius: 12, lineHeight: 21 },
  field: { gap: 8 },
  label: { color: palette.text, fontSize: 16, fontWeight: '600' },
  input: { minHeight: 50, borderWidth: 1, borderColor: palette.border, borderRadius: 10, padding: 12, color: palette.text, backgroundColor: palette.surface, fontSize: 17 },
  invalid: { borderColor: '#A12D24' },
  error: { color: '#A12D24', fontSize: 14 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 48 },
  body: { color: palette.muted, lineHeight: 22 },
  button: { minHeight: 50, padding: 16, backgroundColor: palette.primary, borderRadius: 12 },
  buttonText: { color: palette.onPrimary, fontWeight: '700', fontSize: 17, textAlign: 'center' },
  disabled: { opacity: 0.6 },
});
