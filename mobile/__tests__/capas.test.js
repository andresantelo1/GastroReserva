// Comprobación de archivos en Jest/Node; no forma parte del bundle de la app.
const { readFileSync, readdirSync } = require('node:fs');
const { resolve } = require('node:path');

test('el dominio sólo importa modelos o dominio: sin React, navegación, estado ni infraestructura', () => {
  const carpeta = resolve(__dirname, '../src/domain');
  for (const archivo of readdirSync(carpeta).filter(nombre => nombre.endsWith('.ts'))) {
    const codigo = readFileSync(resolve(carpeta, archivo), 'utf8');
    const imports = [...codigo.matchAll(/(?:from\s+|import\s*\(|require\s*\()\s*['"]([^'"]+)['"]/g)].map(m => m[1]);
    for (const ruta of imports) expect(ruta).toMatch(/^(\.\/[^/]+|\.\.\/models\/[^/]+)$/);
    expect(codigo).not.toMatch(/\b(fetch|useState|useEffect|useContext)\s*\(/);
  }
});

test('el reducer reutiliza las reglas y las pantallas no usan el adaptador de semillas', () => {
  const reducer = readFileSync(resolve(__dirname, '../src/state/gastroReservaReducer.ts'), 'utf8');
  expect(reducer).toContain("from '../domain/gastroReservaRules'");
  expect(reducer).toContain('puedeEliminarCliente(id, estado.reservas, estado.historialReservas)');
  function comprobar(carpeta) {
    for (const item of readdirSync(carpeta, { withFileTypes: true })) {
      const archivo = resolve(carpeta, item.name);
      if (item.isDirectory()) comprobar(archivo);
      else if (/\.tsx?$/.test(item.name)) expect(readFileSync(archivo, 'utf8')).not.toContain('GastroReservaLocalRepository');
    }
  }
  comprobar(resolve(__dirname, '../src/app'));
  comprobar(resolve(__dirname, '../src/hooks'));
});
