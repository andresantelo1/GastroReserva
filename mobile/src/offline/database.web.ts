import type { CacheDatabase } from './cache';
export async function abrirCache(): Promise<CacheDatabase> {
  throw new Error('Este laboratorio SQLite requiere Android. No se usa almacenamiento del navegador como sustituto.');
}
