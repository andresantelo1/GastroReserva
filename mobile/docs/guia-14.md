# Guía 14 — pruebas y diagnóstico

Se conserva Jest/Expo para componentes, navegación, sesión, API y SQLite. Se agrega **Vitest 5.0.3** para 20 pruebas puras en `tests/validaciones.test.ts` y `tests/dominio.test.ts`, fuera de Expo Router. `vitest.config.mts` limita su colección a `tests/`; Jest sólo recoge `__tests__/`. No se importan componentes Android en las pruebas puras ni se elimina ninguna prueba anterior.

Comandos desde `mobile/`: `npm run typecheck`, `npm test -- --watch=false --testTimeout=15000`, `npm run test:domain`, `npm run doctor`. `npm run check` combina tipos y ambos ejecutores. Node usado: 26.10.0; no confundir una prueba unitaria con abrir el emulador.

## Aceptación adaptada

| Caso | Evidencia del 2026-12-06 |
|---|---|
| P01 Vitest | 20/20 correctas |
| P02 provocar fallo | Se cambió temporalmente la expectativa de normalizar correo: esperaba `ERROR-INTENCIONAL-GUIA14`, recibió `ana@example.test`. 1 fallo y 19 éxitos; salida 1 |
| P03 restaurar | Se repuso la expectativa correcta. 20/20; salida 0. El experimento no quedó en el código |
| P04 TypeScript | Detectó teléfono opcional donde el formulario exige string y dos imports desde la carpeta equivocada; corregidos. `tsc --noEmit` sin errores |
| P05 Expo Doctor | 21/21 comprobaciones correctas |
| P06 backend caído | Tests de API/pantalla muestran error y reintento; no se apagó la API habitual. Corte nativo completo pendiente |
| P07 padre con hijos | Demo: bloquea borrado físico. API GastroReserva: baja **lógica**, conserva reservas y rechaza nuevas reservas para cliente inactivo. No se cambia ese contrato para copiar el ejemplo de vehículos |
| P08 diagnóstico documentado | Casos siguientes, reproducibles |

N09: instalar desde `package-lock.json` con `npm ci`. N10: importar dominio puro, no React Native, en Vitest. N11: tipos correctos no prueban permisos ni red. N12: `expo install --check`/Doctor y versiones compatibles, nunca forzar una actualización completa sin revisar.

### Fallo real 1: FormData del entorno de pruebas

La prueba nueva llamó `getParts()` sobre FormData de Node y falló: `TypeError: opciones.body.getParts is not a function`. Esa función es propia de React Native. Se corrigió la prueba para observar `FormData.append('foto', {uri,name,type})`, conservar la comprobación del Bearer y exigir ausencia de Content-Type manual. Resultado: **384/384 Jest**, sin saltar casos. La integración multipart real también se prueba en Spring, no sólo con mocks.

### Fallo real 2: precisión temporal

La primera comparación HTTP de la reserva previa/posterior a subir foto falló: Java devolvió nanosegundos en POST y PostgreSQL conserva microsegundos en GET. No era una modificación de la reserva. Se tomó un GET antes de subir y otro después, comparando todos sus campos sin omitir fechas ni versión. Resultado: **22 solicitudes + 4 tras reiniciar**, correctas, archivo y FK persistidos.

## Defensa sencilla

1. Vitest prueba reglas sin abrir Android: correo, fechas, relaciones, estados y límites.
2. Una expectativa equivocada tiene que fallar; así comprobamos que la prueba detecta diferencias.
3. Se restaura el código y se repite: no se entrega el error intencional.
4. TypeScript detecta incompatibilidades antes de ejecutar, no una mala conexión en un teléfono.
5. Doctor revisa compatibilidad de Expo y dependencias; no prueba toda nuestra lógica.
6. Si no hay servidor, se muestra un error, no éxito ni datos ficticios disfrazados de reales.
7. En nuestra API se desactiva el cliente para conservar su historia; en la demo local se impide borrarlo con reservas.
8. Diagnosticar es repetir el fallo, identificar su causa, corregirla y demostrar el resultado.

Trazabilidad: RF-03/05/08, RN-01/RN-02/RN-03 y RNF-03/05/06/07. Autoridad final siempre backend; las pruebas Java y PostgreSQL cubren lo que una validación visual no garantiza. Matriz completa: [CONTROL_QA](../CONTROL_QA.md). [Referencia Vitest](https://vitest.dev/guide/).
