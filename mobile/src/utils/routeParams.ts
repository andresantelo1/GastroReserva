/** Los parámetros de una dirección no son datos confiables ni números todavía. */
export function leerIdPositivo(valor: string | string[] | undefined): number | null {
  if (typeof valor !== 'string' || !/^[1-9]\d*$/.test(valor)) return null;
  const numero = Number(valor);
  return Number.isSafeInteger(numero) ? numero : null;
}
