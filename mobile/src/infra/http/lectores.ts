import { ApiError } from './apiClient';
const fallo = () => new ApiError('formato', 'El servidor devolvió datos inesperados. Actualizá la pantalla o consultá al restaurante.');
export function objeto(v: unknown): Record<string, unknown> { if (!v || typeof v !== 'object' || Array.isArray(v)) throw fallo(); return v as Record<string, unknown>; }
export function texto(v: unknown): string { if (typeof v !== 'string') throw fallo(); return v; }
export function numero(v: unknown): number { if (typeof v !== 'number' || !Number.isFinite(v) || v < 0) throw fallo(); return v; }
export function entero(v: unknown, min = 1): number { if (!Number.isSafeInteger(v) || Number(v) < min) throw fallo(); return v as number; }
export function booleano(v: unknown): boolean { if (typeof v !== 'boolean') throw fallo(); return v; }
export function lista<T>(v: unknown, leer: (v: unknown) => T): T[] { if (!Array.isArray(v)) throw fallo(); return v.map(leer); }
export function nullable<T>(v: unknown, leer: (v: unknown) => T): T | null { return v === null ? null : leer(v); }
export function opcion<T extends string | number>(v: unknown, opciones: readonly T[]): T { if (!opciones.includes(v as T)) throw fallo(); return v as T; }
