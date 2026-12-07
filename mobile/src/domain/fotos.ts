export const MAX_FOTO_BYTES = 4 * 1024 * 1024;
export type FotoLocal = Readonly<{ uri: string; mimeType?: string | null; fileSize?: number; width: number; height: number }>;
export function validarFoto(foto: FotoLocal): string | null {
  if (!/^(file|content):\/\//.test(foto.uri)) return 'La imagen debe provenir del selector del teléfono.';
  if (foto.mimeType && !['image/jpeg', 'image/png'].includes(foto.mimeType)) return 'Elegí una imagen JPEG o PNG.';
  if (foto.fileSize !== undefined && (!Number.isFinite(foto.fileSize) || foto.fileSize <= 0 || foto.fileSize > MAX_FOTO_BYTES)) return 'La imagen debe pesar hasta 4 MiB.';
  if (!Number.isInteger(foto.width) || !Number.isInteger(foto.height) || foto.width < 1 || foto.height < 1
    || foto.width > 8192 || foto.height > 8192 || foto.width * foto.height > 16_000_000) return 'Elegí una imagen de hasta 16 megapíxeles y 8192 píxeles por lado.';
  return null;
}
