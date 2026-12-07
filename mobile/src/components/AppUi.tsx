import type { PropsWithChildren } from 'react';
import { Fragment } from 'react';
import { Redirect, useRouter, type Href } from 'expo-router';
import { Alert, KeyboardAvoidingView, Platform, Pressable, Text, TextInput, View, type TextInputProps } from 'react-native';
import { useRemoteSession } from '../state/RemoteSessionContext';
import { destinoSesion, type RolApp } from '../infra/http/authApi';
import { SessionStatus } from './SessionStatus';
import { RemoteButton, RemotePage, remoteStyles as s } from './RemoteUi';
import { palette } from '../theme/palette';

export function RoleGate({ rol, children }: PropsWithChildren<{ rol: RolApp }>) {
  const { sesion, cargando, problema } = useRemoteSession();
  if (cargando || problema) return <SessionStatus />;
  if (!sesion) return <Redirect href="/acceso" />;
  if (sesion.rol !== rol) return <Redirect href={destinoSesion(sesion.rol)} />;
  return <Fragment key={`${sesion.usuarioId}:${sesion.token}`}>{children}</Fragment>;
}
export function AppPage({ title, children }: PropsWithChildren<{ title: string }>) {
  return <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}><RemotePage>
    <Text accessibilityRole="header" style={s.title}>{title}</Text>{children}
  </RemotePage></KeyboardAvoidingView>;
}
export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return <View style={{ gap: 6 }}><Text style={s.body}>{label}</Text><TextInput accessibilityLabel={label} style={s.input} {...props} /></View>;
}
export function Choice({ title, selected, onPress, disabled }: { title: string; selected: boolean; onPress: () => void; disabled?: boolean }) {
  return <Pressable accessibilityRole="radio" accessibilityState={{ selected, checked: selected, disabled: !!disabled }} disabled={disabled} onPress={onPress}
    style={[s.card, { minHeight: 50, borderWidth: selected ? 2 : 1, borderColor: selected ? palette.primary : palette.border, backgroundColor: selected ? '#E5F0E8' : palette.surface, opacity: disabled ? 0.6 : 1 }]}>
    <Text style={{ color: palette.text, fontSize: 16 }}>{selected ? '● ' : '○ '}{title}</Text></Pressable>;
}
export function AppLink({ title, href, detail }: { title: string; href: Href; detail?: string }) {
  const router = useRouter();
  return <Pressable accessibilityRole="link" onPress={() => router.push(href)} style={s.card}>
    <Text style={{ color: palette.primary, fontSize: 19, fontWeight: '700' }}>{title} →</Text>{detail && <Text style={s.body}>{detail}</Text>}
  </Pressable>;
}
export function ErrorText({ error }: { error: string }) { return error ? <Text accessibilityRole="alert" style={s.error}>{error}</Text> : null; }
export function Confirm({ title, message, onConfirm, disabled = false }: { title: string; message: string; onConfirm: () => void; disabled?: boolean }) {
  return <RemoteButton title={title} disabled={disabled} onPress={() => Alert.alert(title, message, [{ text: 'Volver', style: 'cancel' }, { text: 'Confirmar', onPress: onConfirm }])} />;
}
export function Logout() {
  const { salir } = useRemoteSession();
  return <Confirm title="Cerrar sesión" message="Se borrará el acceso guardado en este teléfono. Tus reservas seguirán en el restaurante." onConfirm={() => { void salir(); }} />;
}
export const precio = (n: number) => `Bs ${n.toFixed(2)}`;
