# Guía 05 — estado compartido y CRUD local de clientes

Adaptación de GUIA_05_PARKFLOW360_REHECHA.pdf a GastroReserva, 2026-11-27. Continuación del mismo proyecto Expo SDK 57; sin nuevas dependencias.

## Alcance y adaptación

La relación es **Cliente (1) → Reserva (N)**. `cliente.id` identifica al padre y `reserva.clienteId` relaciona cada reserva con él. Los cuatro clientes y cinco reservas iniciales son ficticios. Todas las pantallas activas usan un único `GastroReservaProvider`; los arreglos de `demoData.ts` sólo inicializan ese estado.

| Elemento | GastroReserva |
|---|---|
| Padre | Cliente, PK `id`. Formulario: `nombre`, `email`, `telefono` opcional y `activo`. |
| Hijo | Reserva, PK `id`, referencia `clienteId`. Formulario de guía 04: cliente, fecha, turno, mesa, personas y observaciones. |
| Contratos existentes | `GET/POST /api/clientes`, `GET/PUT/DELETE /api/clientes/{id}`; `POST /api/reservas/operativas` para personal autorizado. **No se invocan en esta guía.** |
| Diferencia de alta real | `ClienteCreateRequest` no recibe `activo`: el servidor crea activo. `ClienteUpdateRequest` sí lo recibe. El interruptor en el alta de esta demo sólo cambia memoria. |
| Reserva real | No hay edición o borrado libre: corrección de cliente/observaciones sólo SOLICITADA, cancelación/transiciones y auditoría según backend. El formulario móvil aún sólo valida y muestra Alert. |

**Eliminar aquí no es el DELETE de producción.** Para cumplir el ejercicio de arreglos en memoria se retira únicamente un cliente ficticio **sin reservas**. Cualquier reserva asociada, incluso FINALIZADA o CANCELADA, impide retirarlo. Puede desactivarse conservando historial. El backend real realiza siempre baja lógica; al conectar HTTP se debe conservar ese contrato, no trasladar este borrado local a PostgreSQL.

RF-02/RF-03/RF-05 y RF-08 avanzan como práctica de listas, validación y relación; RNF-10/BT-06 siguen parciales. RN-03/historial y RN-08 no se alteran. No se agregaron acciones irrestrictas para modificar/eliminar reservas sólo por aparecer vehículos en el ejemplo. No se completa el autoservicio HU-13 ni la experiencia móvil final. No hay login, cuenta nueva, HTTP, almacenamiento persistente, pagos ni facturas.

## Dónde está cada parte

| Archivo dentro de `mobile/` | Responsabilidad |
|---|---|
| `src/state/gastroReservaReducer.ts` | Acciones tipadas crear/editar/eliminar, copias inmutables, normalización y guardas. ID creciente sin reutilizar eliminados. |
| `src/state/GastroReservaContext.tsx` | Estado único mediante Context + useReducer. Error claro si falta el proveedor. |
| `src/components/ClienteForm.tsx` | Campos controlados, errores, interruptor, teclado, bloqueo de doble envío. |
| `src/app/_layout.tsx` | Proveedor alrededor del Stack; registra las rutas nuevas. |
| `src/app/clientes/nuevo.tsx` | Despacha alta y vuelve al listado. |
| `src/app/clientes/editar/[id].tsx` | Busca por ID, precarga, actualiza el mismo cliente; error si falta/no es válido. |
| `src/app/clientes/index.tsx`, `[id].tsx` | Lista compartida, ficha, editar, eliminación confirmada y protección de relaciones. |
| `src/app/index.tsx` | Contadores derivados del mismo estado. |
| `src/app/reservas/index.tsx`, `[id].tsx`, `nuevo.tsx` | Datos/nombres/opciones actualizados desde Context, no copias divergentes. |

También se reutilizó `domain/validaciones.ts` añadiendo unicidad de correo (normalizado, excluyendo el propio ID al editar), se añadió teléfono opcional al modelo local y se aclaró Ayuda. Límites del DTO: nombre 120, email 255 y teléfono 30. TypeScript no sustituye validación ni permisos del servidor.

Flujo actual: escribir → `useState` del formulario → validar → `alGuardar` → `dispatch` → reducer devuelve un estado nuevo → Context actualiza listas, fichas y contadores. **No hay servicio/API/SQL en ese recorrido todavía.** La futura integración tendrá servicio HTTP, validación/permisos backend, persistencia PostgreSQL y refresco con la respuesta real.

## Recorrido para mostrar

1. Inicio: cuatro clientes y cinco reservas. Explorar clientes → Crear cliente.
2. Enviar vacío: errores de nombre/correo. Completar `Rosa López`, `rosa@ejemplo.test` y guardar.
3. Rosa aparece en Clientes; Inicio cuenta cinco. Su ficha tiene ID 5 en una sesión recién recargada.
4. Editar el nombre a `Rosa López actualizada`. El ID no cambia. Al desactivar, no será elegible en el formulario de reserva.
5. Eliminar Rosa: primero cancelar para comprobar que se conserva; después confirmar para volver a cuatro.
6. Intentar eliminar Ana: se rechaza por sus dos reservas. Las reservas de Marta también protegen su historial aunque esté inactiva.
7. Crear otra vez un cliente y recargar con `r` en Metro: vuelve la lista inicial. Navegar entre pantallas no reinicia; recargar el código completo sí. Fast Refresh no es una garantía de reinicio.

## Verificación y evidencia

Las pruebas de componentes utilizan el proveedor/reducer real y simulan Expo Router/Alert; no equivalen al historial nativo. Los casos Android siguientes se ejecutaron en Pixel 8 / Expo Go, sin API ni PostgreSQL. Las capturas están en [evidencias/guia-05](evidencias/guia-05/).

| Caso de la guía | Resultado comprobado |
|---|---|
| P01 lista inicial | Android: Ana, Luis, Marta y Diego; 4 clientes. Tests de navegación conservados. |
| P02 formulario vacío | Android: aparecen ambos errores; no navega. Captura 02. |
| P03 alta Rosa | Android: nombre/correo exactos anteriores, nueva tarjeta y ficha ID 5; captura 04. Contador de Inicio 5 verificado con componentes reales. |
| P04 edición | Android: `Rosa López actualizada`, mismo ID 5 y correo; captura 05. Lista actualizada verificada automáticamente. |
| P05 eliminación sin hijos | Android: confirmación, usuario autorizó retirar sólo Rosa; después cuatro clientes y ausencia de Rosa, capturas 06–07. Cancelar sin mutación también probado automáticamente. |
| P06 protección de Ana | Android: advertencia y dos reservas conservadas, captura 08. Reducer también protege Luis y Marta. |
| P07 consistencia | Prueba integrada: renombrar Ana actualiza sus dos enlaces y la ficha 101; creación/desactivación actualiza las opciones de reserva. |
| P08 reinicio | Prueba integrada: crea Temporal, comprueba cinco, desmonta/monta proveedor y vuelve a cuatro. Android: recarga Metro termina en Inicio 4/5 (captura 09); Rosa ya se había eliminado antes, por lo que esa captura sola no prueba descarte de un alta pendiente. |
| P09 inmutabilidad | Prueba congela entrada; crear/map/filter producen arreglos nuevos sin alterar semillas ni reservas. ID siguiente no se reutiliza. |
| N10 falta de proveedor | Test comprueba mensaje explícito. Layout real envuelve Stack. |
| N11 lista desactualizada | Integración comprueba nueva tarjeta, conteo y cambios en otras pantallas. Ninguna ruta activa importa demoData directamente. |
| N12 duplicación | Dos pulsaciones sólo envían una vez; correo repetido también se rechaza en formulario y reducer. |
| N13 no borra Ana | Es protección intencional de relaciones, no un fallo. Sin eliminación en cascada. |

Positivos propios: alta normalizada, edición con mismo ID/FK, eliminación sin hijos. Negativos propios: vacío/formato, duplicidad de correo, eliminación de padre relacionado y cliente inexistente/inactivo en formulario de reserva (guía 04 conservada).

Comandos desde `mobile/`: `npm.cmd run typecheck`, `npm.cmd test -- --silent`, `npm.cmd run export:android`. Resultado final: **112 pruebas, 11 suites; tipos y exportación Android correctos**. El bundle no es una APK. Una repetición bajo carga excedió el límite de 5 s de un test de formulario; se dejó margen de 15 s para los recorridos con múltiples eventos y se repitió, sin quitar aserciones. El teclado dejaba el botón parcialmente cubierto: se aumentó espacio inferior y se verificó acceso completo antes de crear (captura 03).

Respaldo completo previo: `C:/Users/antel/Documents/Respaldos/GastroReserva_AntesGuia05_2026-11-27/mobile`, comprobado igual al origen antes de editar. No hubo cambios Java/SQL/web, permisos, credenciales ni migraciones; no se repitió Maven. No hay commit/push, Docker, CI o IA. No se certifican iOS, TalkBack completo, producción ni la defensa oral. Siguen pendientes los avisos de dependencias registrados en guía 03; no se actualizaron paquetes por esta guía.

## Nueve respuestas sencillas para la defensa

1. **¿De dónde sale la lista?** Del proveedor compartido. Al comenzar copia los cuatro clientes de ejemplo.
2. **¿Por qué no guarda vacío?** ClienteForm revisa nombre y correo y muestra lo que falta antes de enviar la acción.
3. **¿Cómo aparece Rosa en todas partes?** El formulario manda una acción; el reducer agrega una copia nueva y las pantallas leen ese mismo estado.
4. **¿Cómo se edita sin duplicar?** Se busca por ID y se reemplazan sus datos conservando el ID.
5. **¿Por qué se puede eliminar Rosa?** No tiene reservas. Primero pide confirmación y después la retira de la memoria de prueba.
6. **¿Por qué no se elimina Ana?** Sus reservas la necesitan como cliente. Se conserva el historial; se puede desactivar.
7. **¿Por qué las pantallas coinciden?** Comparten una fuente de datos, no una lista distinta por pantalla.
8. **¿Qué pasa al recargar?** Se pierden los cambios de esta sesión porque todavía no se guardan en una base de datos.
9. **¿Qué significa no mutar?** Crear una lista nueva con el cambio, sin alterar directamente la anterior. Usamos spread, map y filter.

Respaldo de cierre: `C:/Users/antel/Documents/Respaldos/GastroReserva_Guia05_Completa_2026-11-27/mobile`.

Siguiente etapa: esperar la guía 06 del docente. No adelantar el CRUD de reservas ni la conexión al backend sin adaptar sus reglas reales.
