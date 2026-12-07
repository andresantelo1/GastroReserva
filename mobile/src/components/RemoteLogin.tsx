import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Text, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { iniciarSesion } from '../infra/http/authApi';
import { API_URL } from '../infra/http/apiClient';
import { useRemoteSession } from '../state/RemoteSessionContext';
import { RemoteButton, RemotePage, remoteStyles as s } from './RemoteUi';

export function RemoteLogin() {
  const { entrar } = useRemoteSession();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => { request.current?.abort(); request.current = null; }, []);
  async function login() {
    if (request.current) return;
    if (!email.trim() || !password) { setError('Completá correo y contraseña.'); return; }
    const controller = new AbortController(); request.current = controller;
    setBusy(true); setError('');
    try {
      const sesion = await iniciarSesion(email, password, controller.signal);
      if (request.current === controller) {
        setPassword('');
        await entrar(sesion, controller.signal);
      }
    } catch (e) {
      if (request.current === controller) { setError(e instanceof Error ? e.message : 'No se pudo iniciar sesión.'); setPassword(''); }
    } finally {
      if (request.current === controller) { request.current = null; setBusy(false); }
    }
  }
  return <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
    <StatusBar style="dark" />
    <RemotePage includeTop>
      <RemoteButton title="Volver al inicio" onPress={() => router.replace('/')} />
      <Text style={s.title}>Acceso a datos reales</Text>
      <Text style={s.notice}>Laboratorio para ADMINISTRADOR o HOST (recepción). No es el directorio de la app final del cliente. La seguridad del backend sigue activa.</Text>
      <Text style={s.body}>Servidor: {API_URL}</Text>
      <Text style={s.body}>Correo de tu cuenta</Text>
      <TextInput accessibilityLabel="Correo de acceso" autoCapitalize="none" autoCorrect={false} keyboardType="email-address" value={email} onChangeText={setEmail} editable={!busy} style={s.input} />
      <Text style={s.body}>Contraseña</Text>
      <TextInput accessibilityLabel="Contraseña de acceso" secureTextEntry autoCapitalize="none" autoCorrect={false} value={password} onChangeText={setPassword} editable={!busy} style={s.input} />
      {!!error && <Text accessibilityRole="alert" style={s.error}>{error}</Text>}
      <RemoteButton title={busy ? 'Ingresando…' : 'Iniciar sesión'} disabled={busy} onPress={() => { void login(); }} />
      <Text style={s.body}>El acceso se guarda con SecureStore en Android hasta que venza o cierres sesión. Nunca guardamos tu contraseña. Al reabrir, el backend comprueba la sesión. Usá HTTP sólo en el laboratorio local; fuera de él, HTTPS.</Text>
    </RemotePage>
  </KeyboardAvoidingView>;
}
