import { useEffect, useRef } from 'react';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ClienteForm } from '../../../components/ClienteForm';
import { useRemoteSession } from '../../../state/RemoteSessionContext';
export default function NuevoClienteRemoto() {
  const { clientesApi } = useRemoteSession();
  const router = useRouter();
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  return <SafeAreaView style={{ flex: 1 }} edges={['bottom', 'left', 'right']}>
    <ClienteForm clientes={[]} contexto="remoto" textoBoton="Guardar en PostgreSQL" alGuardar={async valor => {
      await clientesApi.crear(valor);
      if (mounted.current) router.replace('/remoto/clientes');
    }} />
  </SafeAreaView>;
}
