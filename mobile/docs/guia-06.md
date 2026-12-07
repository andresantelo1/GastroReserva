# Guía móvil 06 — reservas locales y relación Cliente 1:N Reserva

Fecha: 2026-11-27. Adaptación de `GUIA_06_PARKFLOW360_REHECHA.pdf`, no incorporación de vehículos. Se continúa el mismo proyecto React Native/TypeScript, Expo Router y estado de la guía 05. **Todo permanece en memoria: no se llama a Spring Boot ni se modifica PostgreSQL.**

## Qué cambió respecto de la guía 05

Ahora una reserva se puede crear, consultar, corregir y cancelar dentro de la demo. Antes el formulario sólo revisaba sus campos. Las listas, fichas y contadores leen el mismo estado compartido.

| Ejercicio ParkFlow360 | Adaptación GastroReserva |
|---|---|
| Cliente padre y Vehículo hijo | Cliente padre y Reserva hija: `cliente.id → reserva.clienteId`. |
| Alta del hijo para Diego | Crear reserva SOLICITADA para Diego, con mesa, turno, fecha y personas. |
| Placa única | No se inventa una placa: se evita ocupar la misma mesa en intervalos superpuestos (RN-02). También se valida capacidad (RN-01). |
| Editar y reasignar propietario | Sólo una SOLICITADA permite corregir cliente/observaciones con motivo y versión. No cambia fecha, turno, mesa ni personas. |
| Eliminar el hijo | **Cancelar, no borrar físicamente**. Se conserva ID, cliente e historial (RN-03). El total no baja; disminuyen las reservas vigentes. |
| Proteger al padre | No se elimina un cliente local con reservas actuales o referencias en el historial, aunque ya no sea el titular actual. |
| Recargar | Regresan cuatro clientes y cinco reservas; los eventos de la sesión se descartan. |

P06/P07 no se copian literalmente: borrar reservas o permitir reprogramarlas mediante una edición genérica contradiría nuestro contrato. No se implementan pagos, facturación ni cambios en el backend.

## Entidades y contrato del proyecto

- **Padre Cliente**: PK `id`. Editables locales: `nombre`, `email`, `telefono`, `activo`. Rutas administrativas reales: `POST /api/clientes`, `PUT /api/clientes/{id}`, `DELETE /api/clientes/{id}`. El DELETE del servidor es baja lógica, no el borrado del ejercicio local.
- **Hija Reserva**: PK `id`, FK conceptual `clienteId`; referencias `mesaId` y `turnoId`. En PostgreSQL esas relaciones se almacenan como `cliente_id`, `mesa_id`, `turno_id`; aquí son números en memoria, **no una restricción SQL ejecutada**.
- **Alta operativa real**: `POST /api/reservas/operativas` con `clienteId`, `fecha`, `turnoId`, `mesaId`, `cantidadPersonas`, `observaciones`, autorizada a administrador/host. El `POST /api/reservas` propio del cliente no permite elegir otro cliente. El selector de esta práctica no habilita ese permiso en la futura app.
- **Corrección real**: `PUT /api/reservas/{id}/datos-cliente` con `clienteId`, `observaciones`, `motivo`, `version`; sólo SOLICITADA, administrador/host. La práctica conserva esa limitación de campos/estado. No sustituye las comprobaciones concurrentes del servidor.
- **Cancelación real**: el cliente usa `PATCH /api/reservas/{id}/cancelar`; el flujo operativo dispone de `PATCH /api/reservas/{id}/estado`, según permisos. La acción local no ejecuta ninguno.

Los IDs de catálogos son ficticios: mesas 11/12/13, turnos 21/22. Cada turno de ejemplo tiene capacidad 10; no es la configuración real del restaurante. Las reservas iniciales mantienen sus seis estados posibles y su historia; una cancelada no consume cupo. El modelo de presentación no es una entidad JPA ni copia completa del DTO de respuesta.

## Archivos que conviene saber explicar

| Archivo dentro de mobile/ | Responsabilidad |
|---|---|
| `src/app/index.tsx`, `src/app/_layout.tsx` | Inicio, contadores y registro de la nueva ruta. |
| `src/app/reservas/index.tsx` | Lista común, alta y conteo total/vigente. |
| `src/app/reservas/nuevo.tsx` | Valida y despacha `RESERVA_CREAR`; vuelve a la lista. |
| `src/app/reservas/editar/[id].tsx` | Precarga, restringe campos/estado y despacha `RESERVA_CORREGIR`. |
| `src/app/reservas/[id].tsx` | Ficha, cliente relacionado, confirmación de cancelación e historial de sesión. |
| `src/components/ReservaForm.tsx` | Campos controlados, opciones con ID numérico, errores, modo crear/corregir y protección de doble envío. |
| `src/domain/reservasLocales.ts` | Validaciones locales de relación, cupo, intervalos y corrección. |
| `src/state/gastroReservaReducer.ts` | Estado inmutable, IDs siguientes y eventos antes/después. |
| `src/state/GastroReservaContext.tsx` | Proveedor y hook que comparten ese estado entre pantallas. |
| `src/app/clientes/[id].tsx` | Filtra las reservas del cliente y protege referencias actuales/históricas. |

Los IDs parten del máximo existente + 1 y usan un contador siguiente: no se generan con `length + 1`. La primera alta es 106. Los eventos guardan copias antes/después, motivo, fecha y `DEMO_LOCAL`; **no inventan un usuario autenticado**. La hora se obtiene fuera del reducer para mantenerlo puro. Las cinco reservas originales no reciben eventos históricos inventados.

## Recorrido para practicar

1. Abrir Inicio: 4 clientes y 5 reservas. Entrar a **Explorar reservas → Crear reserva local**.
2. Seleccionar Diego, Almuerzo, Mesa 1, fecha `2026-12-20`, dos personas. Guardar: debe rechazar el horario ya ocupado; los campos permanecen escritos.
3. Elegir Mesa 2 y guardar. Aparece la reserva 106, SOLICITADA; hay seis en total y cuatro vigentes. Diego tiene una.
4. Abrir 106 → **Corregir cliente y observaciones**. Elegir Ana y escribir un motivo. No hay controles para cambiar la programación. Al guardar conserva ID 106, sube versión a 1 y registra el cambio de cliente 4 a 1. Ana tiene tres reservas y Diego ninguna actual.
5. Intentar eliminar Ana o Diego: se protegen tanto las reservas como las referencias históricas. Esto no equivale a la baja lógica real del servidor.
6. Abrir 106 → **Cancelar reserva local**. “Volver” no cambia nada. Confirmar cambia a CANCELADA, conserva los eventos y deja seis reservas totales/tres vigentes. La mesa deja de estar ocupada por esa reserva.
7. Recargar desde Metro con `r`: se descartan los cambios locales y vuelven los cinco ejemplos. No es persistencia ni un fallo del guardado.

## Aceptación y evidencia

La columna automática usa Jest/Testing Library con proveedor/reducer reales y Router/Alert simulados. No se presenta como prueba end-to-end de Expo. El recorrido Android se documenta por separado.

| Caso docente | Comprobación adaptada | Evidencia / resultado |
|---|---|---|
| P01 crear | Reserva 106 para Diego, seis tarjetas y contador seis. | Automática aprobada; Pixel 8 verificado. |
| P02 ficha del padre | Diego muestra una reserva, filtrada por `clienteId`. | Automática aprobada. |
| P03 duplicado | Una mesa ocupada rechaza otra reserva superpuesta; conserva formulario. | Automática aprobada; Pixel 8 verificado. |
| P04 reasignar padre | Corrección SOLICITADA Diego→Ana, mismo ID, historial 4→1. | Automática aprobada; Pixel 8 verificado. |
| P05 proteger padre | No eliminar Ana con reservas ni Diego referenciado en el historial. | Reducer/UI automáticos aprobados. |
| P06 eliminar | Se adapta a cancelar: seis registros conservados, cupo liberado y evento nuevo. | Automática aprobada; comprobación nativa final pendiente. |
| P07 conflicto al editar | No hay placa ni reprogramación libre. Se rechazan cliente inexistente/inactivo, motivo vacío, versión antigua y estado no SOLICITADA. | Automática aprobada; campos de programación ausentes en Android. |
| P08 recargar | Remontar proveedor restaura 4/5 y elimina eventos locales. | Automática aprobada; comprobación nativa final pendiente. |
| N09 contador | Alta actualiza lista e Inicio; todos usan el proveedor. | Automática aprobada. |
| N10 selección | `clienteId` sigue siendo número y se precarga Diego en edición. | Automática aprobada; precarga visible en Android. |
| N11 unicidad | RN-02 impide solapamiento; fecha/observaciones se normalizan. | Automática y Android aprobados. |
| N12 ID | 106, luego 107; cancelar no elimina ni reutiliza el 106. | Automática aprobada. |

Tres positivos propios: alta válida, corrección permitida y cancelación conservando historial. Negativos: cliente 999 no existe (relación inválida), cliente 3 inactivo, mesa ocupada, falta de cupo de turno, capacidad de mesa excedida, fecha inválida y corrección de reserva confirmada/finalizada/cancelada. También se prueban intervalos que cruzan medianoche, límites contiguos sin conflicto, doble envío y versión obsoleta. Rechazar estos casos en memoria no demuestra por sí solo una FK física; la evidencia backend anterior sigue separada en `docs/PA-03-status.md`.

### Verificaciones ejecutadas

Desde `mobile/`:

```powershell
npm.cmd run typecheck
npm.cmd test -- --silent
npm.cmd run export:android
```

Resultados: **153 pruebas en 13 suites, todas aprobadas**; TypeScript sin errores; exportación Android correcta (1.265 módulos). Nuevas suites `reservas-locales.test.ts` y `reservas-crud.test.tsx`; regresión de las once anteriores incluida. Se corrigió una aserción que usaba un matcher no disponible reemplazándola por una consulta accesible `checked: true`. No se quitaron comprobaciones para hacer pasar la suite.

La exportación es un bundle para Android, **no una APK propia ni despliegue**. Se probó con Expo Go en el Pixel 8. No se certificaron iOS, web móvil, rendimiento productivo ni API desde el teléfono. No hubo cambios de paquetes; los avisos de dependencias registrados en guía 03 siguen pendientes.

### Capturas Android

- [Inicio 4/5](evidencias/guia-06/01-inicio.png).
- [Rechazo por solapamiento](evidencias/guia-06/02-solapamiento-rechazado.png).
- [Sexta reserva: Diego, ID 106](evidencias/guia-06/03-reserva-creada.png).
- [Corrección con programación conservada y motivo](evidencias/guia-06/04-correccion-limitada.png).
- [Mismo ID, Ana y versión 1](evidencias/guia-06/05-cliente-corregido.png).

El diálogo nativo de cancelación de la reserva ficticia 106 se abrió. Durante la pausa dejó de verse la demo; al retomarla, Expo Go quedó en su actividad de arranque sin mostrar la aplicación. El intento de abrirla devolvió `Status: timeout`; Metro sí respondió `packager-status:running` en 8093 y ADB tenía el reenvío de ese puerto. Un intento de iniciar otro Metro devolvió `EADDRINUSE` y terminó: no se reemplazó el servidor existente. No se borraron datos ni se reinstaló nada. **Cancelación y reinicio están aprobados automáticamente, pero su comprobación visual final sigue pendiente.** No se confunde este límite del emulador con un resultado satisfactorio de la prueba nativa.

## Ocho respuestas sencillas para defender esta guía

1. **¿Cómo se crea la reserva?** El formulario recoge los datos. Si son válidos, la pantalla manda `RESERVA_CREAR` al estado compartido. Aparece una tarjeta nueva para Diego y el contador pasa a seis. No se guarda en la base de datos.
2. **¿Cómo sabe Diego cuáles son sus reservas?** Su ficha muestra sólo las reservas cuyo `clienteId` es igual al `id` de Diego: 4. Es la relación de un cliente con varias reservas.
3. **¿Qué pasa si repito la misma mesa y horario?** Se muestra un error y no se agrega otra reserva. Así no ofrecemos la misma mesa a dos grupos al mismo tiempo. Es una comprobación local; el servidor también deberá validarlo al conectar.
4. **¿Cómo cambio la reserva de Diego a Ana?** Si está SOLICITADA, abro la corrección, elijo Ana y escribo el motivo. Cambia `clienteId` de 4 a 1, pero el número de reserva sigue siendo 106. El historial conserva quién figuraba antes.
5. **¿Por qué no puedo eliminar un cliente relacionado?** Sus reservas o su historial lo siguen necesitando. Borrarlo dejaría referencias sin dueño. En la aplicación real se usa baja lógica, para conservar la historia.
6. **¿Cómo elimino una reserva?** En nuestro proyecto no se borra: se cancela con confirmación. Sigue en la lista y conserva su historial, pero deja de ocupar la mesa. Por eso el total sigue en seis.
7. **¿Puedo editar cualquier dato o cualquier reserva?** No. Sólo puedo corregir cliente y observaciones de una SOLICITADA, con motivo. No puedo cambiar la mesa o fecha por ese formulario, elegir un cliente inexistente o sobrescribir una versión vieja.
8. **¿Por qué vuelve todo al principio al recargar?** Porque los cambios sólo están en la memoria de la app. Al reiniciar se vuelven a cargar los cuatro clientes y cinco ejemplos originales. La conexión para guardar permanentemente vendrá en otra etapa.

**Camino de una pulsación hoy:** campo → estado del formulario → validación → pantalla → dispatch → reducer → nuevo estado → lista/ficha actualizada. **Cuando corresponda conectar:** servicio HTTP → API Spring Boot → permisos/reglas/transacción → PostgreSQL → respuesta → refresco de pantalla. Hoy no existen esos saltos HTTP en móvil ni se ejecuta SQL desde una pantalla.

## Respaldo y siguiente etapa

- Previo: `C:/Users/antel/Documents/Respaldos/GastroReserva_Guia05_Completa_2026-11-27/mobile`. Se reutiliza el cierre anterior como respaldo antes de guía 06: comparación completa previa sin cambios (39.839 archivos). No se sobrescribió.
- Respaldo final: `C:/Users/antel/Documents/Respaldos/GastroReserva_Guia06_Completa_2026-11-27/mobile`, con código, documentación y evidencias de esta etapa. Se conserva el límite de comprobación nativa anterior; “Completa” identifica la copia de carpeta, no certifica la aplicación móvil final.
- Próximo incremento: guía 07 cuando se reciba. Persistencia, sesión, privacidad de datos reales y experiencia final cliente/mesero siguen pendientes. No se adelantaron Docker, CI, publicación GitHub ni IA.

Trazabilidad: práctica de RF-02/RF-03/RF-04/RF-05/RF-08/RF-15/RF-16 y base RNF-10/BT-06. RN-01/RN-02/RN-03 respetadas localmente; RN-08 conserva su significado de reasignación trazable de mesa, que no se implementa aquí. No se completa HU-13 ni RNF-10 con esta demo.

Referencias técnicas del material: [useReducer de React](https://react.dev/reference/react/useReducer), utilizado para transiciones puras de estado, y [Alert de React Native](https://reactnative.dev/docs/alert), utilizado para la confirmación nativa. Los contratos reales se contrastaron con los Controller/DTO/Service existentes; no se modificaron.
