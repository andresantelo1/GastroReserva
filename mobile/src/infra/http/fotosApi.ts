import { ApiError } from './apiClient';
import { crearPeticionAutenticada } from './authenticatedRequest';
import { validarFoto, type FotoLocal, MAX_FOTO_BYTES } from '../../domain/fotos';
export type FotoDto = Readonly<{ id: string; reservaId: number; filename: string; size: number; contentType: string; creadoEn: string; url: string }>;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function leerFoto(v: unknown, reservaId: number): FotoDto {
  const f = v as Partial<FotoDto> | null;
  if (!f || typeof f !== 'object' || typeof f.id !== 'string' || !uuid.test(f.id) || f.reservaId !== reservaId
    || !['image/jpeg', 'image/png'].includes(f.contentType ?? '') || !Number.isSafeInteger(f.size) || f.size! <= 0 || f.size! > MAX_FOTO_BYTES
    || f.filename !== `${f.id}.${f.contentType === 'image/png' ? 'png' : 'jpg'}`
    || typeof f.creadoEn !== 'string' || !Number.isFinite(Date.parse(f.creadoEn))
    || f.url !== `/api/reservas/${reservaId}/fotos/${f.id}`) throw new ApiError('formato', 'El servidor devolvió un adjunto inválido. Volvé a consultar.');
  return f as FotoDto;
}
function ruta(id: number) {
  if (!Number.isSafeInteger(id) || id < 1) throw new ApiError('configuracion', 'Seleccioná una reserva válida.');
  return `/reservas/${id}`;
}
export function crearFotosApi(token: string, alVencer?: () => void) {
  const enviar = crearPeticionAutenticada(token, alVencer);
  return {
    async listar(reservaId: number, signal?: AbortSignal): Promise<FotoDto[]> {
      const resultado = await enviar(`${ruta(reservaId)}/fotos`, { signal });
      if (!Array.isArray(resultado)) throw new ApiError('formato', 'La lista de adjuntos no es válida.');
      return resultado.map(f => leerFoto(f, reservaId));
    },
    async subir(reservaId: number, foto: FotoLocal, signal?: AbortSignal): Promise<FotoDto> {
      const destino = `${ruta(reservaId)}/foto`;
      const error = validarFoto(foto); if (error) throw new ApiError('configuracion', error);
      const body = new FormData();
      // React Native convierte el URI en bytes. Nunca se envía la ruta como JSON.
      body.append('foto', { uri: foto.uri, name: foto.mimeType === 'image/png' ? 'foto.png' : 'foto.jpg',
        type: foto.mimeType ?? 'application/octet-stream' } as unknown as Blob);
      // Sin Content-Type: fetch añade multipart/form-data y su boundary.
      return leerFoto(await enviar(destino, { method: 'POST', body, signal }), reservaId);
    },
  };
}
