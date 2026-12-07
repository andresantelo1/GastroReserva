import { openDatabaseAsync } from 'expo-sqlite';
import type { CacheDatabase } from './cache';
export async function abrirCache(): Promise<CacheDatabase> {
  return openDatabaseAsync('gastroreserva_clientes_v1.db');
}
