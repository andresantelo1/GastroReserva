import { leerIdPositivo } from '../src/utils/routeParams';

describe('IDs recibidos desde la navegación', () => {
  test.each(['1', '101', '999', String(Number.MAX_SAFE_INTEGER)])('acepta el entero positivo %s', (id) => {
    expect(leerIdPositivo(id)).toBe(Number(id));
  });
  test.each([undefined, '', 'abc', '0', '-1', '1.5', '01', '+1', ' 1', '1 ', '1e2', 'Infinity', 'NaN', '9007199254740992', [], ['1'], ['1', '2']])(
    'rechaza un parámetro ambiguo o inválido: %p', (id) => expect(leerIdPositivo(id)).toBeNull(),
  );
});
