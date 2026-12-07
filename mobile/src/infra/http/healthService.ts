import { ApiError, apiTextRequest } from './apiClient';

// Contrato existente en HealthController.java: GET público, 200 y texto plano.
// No consulta PostgreSQL ni certifica su disponibilidad.
export async function consultarSalud(signal?: AbortSignal) {
  const respuesta = await apiTextRequest('/health', { method: 'GET', signal });
  const mensaje = respuesta.data.trim();
  if (respuesta.status !== 200 || mensaje !== 'GastroReserva API funcionando') {
    throw new ApiError('formato', `HTTP ${respuesta.status}: llegó una respuesta, pero no es el mensaje de salud esperado de GastroReserva. Revisá la URL y el backend.`, respuesta.status);
  }
  return { status: respuesta.status, mensaje };
}
