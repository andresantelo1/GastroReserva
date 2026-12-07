// Expo reemplaza esta referencia estática al preparar el bundle. No contiene secretos.
declare const process: { env: { EXPO_PUBLIC_API_URL?: string } };
export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? 'http://10.0.2.2:8080/api').trim().replace(/\/+$/, '');
export const REQUEST_TIMEOUT_MS = 10_000;

type ErrorKind = 'http' | 'red' | 'timeout' | 'formato' | 'cancelado' | 'configuracion';
export class ApiError extends Error {
  readonly kind: ErrorKind;
  readonly status: number | null;
  constructor(kind: ErrorKind, message: string, status: number | null = null) {
    super(message);
    this.name = 'ApiError';
    this.kind = kind;
    this.status = status;
  }
}

export type ApiResponse<T> = Readonly<{ status: number; data: T }>;

async function request(ruta: string, opciones: RequestInit, formato: 'json' | 'text'): Promise<ApiResponse<unknown>> {
  try {
    const base = new URL(API_URL);
    if (!['http:', 'https:'].includes(base.protocol) || base.username || base.password || base.search || base.hash
      || !ruta.startsWith('/') || ruta.startsWith('//')) throw new Error();
  } catch {
    throw new ApiError('configuracion', 'Revisá EXPO_PUBLIC_API_URL: usá una URL HTTP/HTTPS sin claves ni parámetros y una ruta relativa.');
  }
  const controller = new AbortController();
  let vencido = false;
  const cancelar = () => controller.abort();
  opciones.signal?.addEventListener('abort', cancelar);
  if (opciones.signal?.aborted) cancelar();
  const timeout = setTimeout(() => { vencido = true; controller.abort(); }, REQUEST_TIMEOUT_MS);
  try {
    if (controller.signal.aborted) throw new Error('Cancelado');
    const headers = new Headers(opciones.headers);
    if (!headers.has('Accept')) headers.set('Accept', formato === 'text' ? 'text/plain' : 'application/json');
    const respuesta = await fetch(`${API_URL}${ruta}`, { ...opciones, headers, signal: controller.signal });
    const texto = await respuesta.text();
    if (controller.signal.aborted) throw new Error('Cancelado');
    // Un 404/401 con HTML sigue siendo un error HTTP; no se inventa un 502 por el formato.
    if (!respuesta.ok) {
      let detalle = `El servidor respondió HTTP ${respuesta.status}. Revisá la ruta y los permisos.`;
      try {
        const error: unknown = JSON.parse(texto);
        if (error && typeof error === 'object' && 'message' in error && typeof error.message === 'string') {
          detalle = error.message.slice(0, 500);
        }
      } catch { /* No mostrar HTML ni detalles internos como un resultado exitoso. */ }
      throw new ApiError('http', `HTTP ${respuesta.status}: ${detalle}`, respuesta.status);
    }
    if (formato === 'text') return { status: respuesta.status, data: texto };
    if (respuesta.status === 204 || respuesta.status === 205) return { status: respuesta.status, data: undefined };
    try { return { status: respuesta.status, data: JSON.parse(texto) as unknown }; }
    catch { throw new ApiError('formato', `HTTP ${respuesta.status}: el servidor no envió JSON válido. Revisá la URL.`, respuesta.status); }
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (vencido) throw new ApiError('timeout', 'El servidor no respondió en 10 segundos. Podés volver a probar.');
    if (controller.signal.aborted) throw new ApiError('cancelado', 'Consulta cancelada.');
    throw new ApiError('red', 'No se pudo conectar. Revisá que el backend esté encendido, la URL y la conexión del dispositivo.');
  } finally {
    clearTimeout(timeout);
    opciones.signal?.removeEventListener('abort', cancelar);
  }
}

// El genérico ayuda al compilador, pero cada servicio debe validar su contrato recibido.
export async function apiRequest<T>(ruta: string, opciones: RequestInit = {}): Promise<T> {
  return (await request(ruta, opciones, 'json')).data as T;
}

export async function apiTextRequest(ruta: string, opciones: RequestInit = {}): Promise<ApiResponse<string>> {
  return await request(ruta, opciones, 'text') as ApiResponse<string>;
}

export function jsonBody(datos: unknown): RequestInit {
  return { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos) };
}
