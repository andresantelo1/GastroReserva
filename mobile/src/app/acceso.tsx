import { useState } from 'react';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { Text } from 'react-native';
import { iniciarSesionApp, registrarCliente, destinoSesion } from '../infra/http/authApi';
import { useRemoteSession } from '../state/RemoteSessionContext';
import { useAppMutation } from '../hooks/useAppMutation';
import { validarRegistro } from '../domain/appRules';
import { AppPage, Field, ErrorText } from '../components/AppUi';
import { SessionStatus } from '../components/SessionStatus';
import { RemoteButton, remoteStyles as s } from '../components/RemoteUi';

export default function AccesoScreen() {
  const params = useLocalSearchParams<{ registro?: string }>();
  const { sesion, cargando, problema, entrar } = useRemoteSession();
  const [registro, setRegistro] = useState(params.registro === 'si');
  const [nombre, setNombre] = useState(''), [email, setEmail] = useState(''), [password, setPassword] = useState(''), [repetida, setRepetida] = useState('');
  const [aviso, setAviso] = useState('');
  const m = useAppMutation();
  if (cargando || problema) return <SessionStatus />;
  if (sesion) return <Redirect href={destinoSesion(sesion.rol)} />;
  function enviar() {
    const error = registro ? validarRegistro(nombre, email, password, repetida) : (!email.trim() || !password ? 'Completá correo y contraseña.' : '');
    if (error) { m.setError(error); return; }
    if (registro) {
      void m.run(signal => registrarCliente(nombre, email, password, signal), () => {
        setRegistro(false); setPassword(''); setRepetida(''); setAviso('Tu cuenta está creada. Iniciá sesión para reservar.');
      });
    } else void m.run(async signal => { const acceso = await iniciarSesionApp(email, password, signal); await entrar(acceso, signal); }, () => { setPassword(''); setRepetida(''); });
  }
  return <AppPage title={registro ? 'Creá tu cuenta' : 'Bienvenido a GastroReserva'}>
    <Text style={s.body}>{registro ? 'Registrate como cliente para reservar tu próxima visita.' : 'Usá tu cuenta del restaurante. No es tu cuenta de Expo ni la de PostgreSQL.'}</Text>
    {!!aviso && <Text accessibilityRole="alert" style={s.notice}>{aviso}</Text>}
    {registro && <Field label="Nombre" value={nombre} onChangeText={setNombre} maxLength={120} editable={!m.busy} autoComplete="name" />}
    <Field label="Correo electrónico" value={email} onChangeText={setEmail} maxLength={255} editable={!m.busy} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" autoComplete="email" />
    <Field label="Contraseña" value={password} onChangeText={setPassword} maxLength={72} editable={!m.busy} secureTextEntry autoCapitalize="none" autoCorrect={false} autoComplete={registro ? 'new-password' : 'current-password'} />
    {registro && <Field label="Repetí la contraseña" value={repetida} onChangeText={setRepetida} maxLength={72} editable={!m.busy} secureTextEntry autoCapitalize="none" autoCorrect={false} />}
    <ErrorText error={m.error} />
    <RemoteButton title={m.busy ? 'Un momento…' : registro ? 'Crear mi cuenta' : 'Entrar'} disabled={m.busy} onPress={enviar} />
    <RemoteButton title={registro ? 'Ya tengo cuenta' : 'Soy nuevo: registrarme'} disabled={m.busy} onPress={() => { setRegistro(!registro); m.setError(''); setAviso(''); setPassword(''); setRepetida(''); }} />
    <Text style={s.body}>Tu contraseña no se guarda en el teléfono. Podés cerrar sesión cuando lo necesites.</Text>
  </AppPage>;
}
