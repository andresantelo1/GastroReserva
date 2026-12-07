import { useCallback, useRef, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { ActivityIndicator, Image, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { RemoteButton, RemoteFeedback, RemotePage, remoteStyles as s } from '../../components/RemoteUi';
import { useRemoteQuery } from '../../hooks/useRemoteQuery';
import { useRemoteSession } from '../../state/RemoteSessionContext';
import { validarFoto, type FotoLocal } from '../../domain/fotos';
import type { FotoDto } from '../../infra/http/fotosApi';

export default function FotosReserva() {
  const { reservasApi, fotosApi } = useRemoteSession();
  const router = useRouter();
  const query = useRemoteQuery(useCallback((signal: AbortSignal) => reservasApi.listar(undefined, signal), [reservasApi]));
  const [reservaId, setReservaId] = useState<number | null>(null);
  const [foto, setFoto] = useState<FotoLocal | null>(null);
  const [guardadas, setGuardadas] = useState<FotoDto[] | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const vigente = useRef(false), bloqueo = useRef(false), tarea = useRef<AbortController | null>(null);
  useFocusEffect(useCallback(() => {
    vigente.current = true; bloqueo.current = false;
    setOcupado(false); setFoto(null); setReservaId(null); setGuardadas(null); setMensaje('');
    return () => { vigente.current = false; tarea.current?.abort(); tarea.current = null; };
  }, [fotosApi]));
  function seleccionar(id: number) {
    if (bloqueo.current) return;
    setReservaId(id); setFoto(null); setGuardadas(null); setMensaje('');
  }
  async function ejecutar(accion: (signal: AbortSignal) => Promise<void>) {
    if (bloqueo.current || !vigente.current) return;
    const controller = new AbortController(); tarea.current = controller;
    bloqueo.current = true; setOcupado(true); setMensaje('');
    try { await accion(controller.signal); }
    catch (e) { if (vigente.current && tarea.current === controller) setMensaje(e instanceof Error ? e.message : 'No se pudo completar la acción.'); }
    finally { if (vigente.current && tarea.current === controller) { bloqueo.current = false; setOcupado(false); } }
  }
  function elegir(camara: boolean) {
    if (!reservaId) { setMensaje('Primero seleccioná una reserva.'); return; }
    void ejecutar(async signal => {
      if (camara) {
        const permiso = await ImagePicker.requestCameraPermissionsAsync();
        if (signal.aborted) return;
        if (!permiso.granted) {
          setMensaje(permiso.canAskAgain ? 'No diste permiso para usar la cámara. Podés usar Galería.' : 'Cámara sin permiso. Podés habilitarla manualmente en Ajustes de Android o usar Galería.'); return;
        }
      }
      const opciones: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], allowsMultipleSelection: false, quality: 0.8, exif: false };
      const resultado = camara ? await ImagePicker.launchCameraAsync(opciones) : await ImagePicker.launchImageLibraryAsync(opciones);
      if (signal.aborted || !vigente.current) return;
      if (resultado.canceled) { setMensaje('Selección cancelada. No se envió ninguna foto.'); return; }
      const elegida = resultado.assets[0]; const error = validarFoto(elegida);
      if (error) { setMensaje(error); return; }
      setFoto(elegida); setMensaje('Vista previa local: todavía no se guardó en el servidor.');
    });
  }
  function subir() {
    if (!reservaId || !foto) { setMensaje('Seleccioná una reserva y una imagen antes de subir.'); return; }
    void ejecutar(async signal => {
      const guardada = await fotosApi.subir(reservaId, foto, signal);
      if (signal.aborted || !vigente.current) return;
      setMensaje(`Guardada en el servidor para la reserva #${guardada.reservaId}: ${guardada.filename} (${guardada.size} bytes).`);
      setFoto(null); setGuardadas(null); // Evita subir dos veces por pulsación accidental.
    });
  }
  function consultar() {
    if (!reservaId) { setMensaje('Primero seleccioná una reserva.'); return; }
    void ejecutar(async signal => {
      const lista = await fotosApi.listar(reservaId, signal);
      if (!signal.aborted && vigente.current) setGuardadas(lista);
    });
  }
  return <RemotePage>
    <RemoteButton title="Volver a datos reales" onPress={() => router.replace('/remoto')} />
    <Text style={s.title}>Cámara y fotos · Guía 13</Text>
    <Text style={s.notice}>Práctica con fotos de prueba, sin personas ni documentos. Sólo se envía la imagen al pulsar Subir. No cambia la reserva ni su historial. JPEG/PNG: hasta 4 MiB y 16 megapíxeles.</Text>
    <RemoteFeedback {...query} retry={query.reload} />
    {!query.loading && !query.error && query.data?.length === 0 && <Text style={s.body}>No hay reservas. Creá una reserva de prueba desde Datos reales.</Text>}
    {(query.data ?? []).map(r => <RemoteButton key={r.id} disabled={ocupado}
      title={`${reservaId === r.id ? 'Seleccionada: ' : ''}Reserva #${r.id} · ${r.cliente.nombre} · ${r.fecha}`} onPress={() => seleccionar(r.id)} />)}
    <RemoteButton title="Galería" disabled={ocupado || query.loading || !!query.error} onPress={() => elegir(false)} />
    <RemoteButton title="Tomar fotografía" disabled={ocupado || query.loading || !!query.error} onPress={() => elegir(true)} />
    {foto && <View style={s.card}><Text style={s.body}>Vista previa LOCAL · reserva #{reservaId}</Text><Image accessibilityLabel="Imagen elegida, aún no enviada" source={{ uri: foto.uri }} style={{ width: '100%', height: 220 }} resizeMode="contain" /></View>}
    <RemoteButton title="Subir imagen a la reserva" disabled={ocupado || !foto} onPress={subir} />
    <RemoteButton title="Consultar adjuntos guardados" disabled={ocupado || !reservaId} onPress={consultar} />
    {ocupado && <ActivityIndicator accessibilityLabel="Procesando imagen" />}
    {!!mensaje && <Text accessibilityRole="alert" style={s.notice}>{mensaje}</Text>}
    {guardadas && <Text style={s.body}>{guardadas.length} adjuntos confirmados por el servidor.</Text>}
    {guardadas?.map(f => <Text key={f.id} style={s.body}>{f.filename} · {f.size} bytes</Text>)}
    <Text style={s.body}>Cancelar o denegar un permiso no daña la app. Si la cámara del emulador no está disponible, usá Galería. Una foto visible aquí no es prueba de subida: consultá los adjuntos guardados. Ante un corte durante el envío, consultá antes de reintentar para evitar duplicados.</Text>
  </RemotePage>;
}
