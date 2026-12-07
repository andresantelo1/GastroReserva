import { Text } from 'react-native';
import { useRemoteSession } from '../../state/RemoteSessionContext';
import { AppPage, AppLink, Logout } from '../../components/AppUi';
import { remoteStyles as s } from '../../components/RemoteUi';
export default function MiInicio() {
  const { sesion } = useRemoteSession();
  return <AppPage title={`Hola, ${sesion?.nombre ?? ''}`}>
    <Text style={s.body}>Cada encuentro empieza con una mesa. Organizá tu próxima visita desde acá.</Text>
    <AppLink title="Reservar una mesa" href="/mi/reservar" detail="Elegí fecha, horario y cuántos vienen." />
    <AppLink title="Mis reservas" href="/mi/reservas" detail="Consultá su estado o cancelá una reserva." />
    <AppLink title="Ver la carta" href="/mi/carta" detail="Conocé los platos disponibles y sus precios." />
    <AppLink title="Avisos" href="/mi/avisos" detail="Enterate de cambios y confirmaciones al consultar." />
    <AppLink title="Mis opiniones" href="/mi/opiniones" detail="Contanos cómo estuvo tu visita." />
    <AppLink title="Mi perfil" href="/mi/perfil" detail="Tu nombre y teléfono de contacto." />
    <Logout />
  </AppPage>;
}
