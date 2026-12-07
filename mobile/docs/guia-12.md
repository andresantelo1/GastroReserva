# Guía 12 — SQLite, copia local y sincronización manual

Fecha: 2026-12-06. Adaptación de `GUIA_12_PARKFLOW360_REHECHA.pdf` (23 páginas) al mismo proyecto GastroReserva. No se crea otra app ni se copian entidades o contratos de ParkFlow360.

## Qué permite

En **Datos reales → Clientes sin conexión · SQLite**, una cuenta ADMINISTRADOR/HOST puede descargar clientes, leer esa copia y guardar modificaciones pendientes. Guardar pendiente no llama a la API. Sólo **Sincronizar pendientes** intenta enviarlas; una respuesta aceptada actualiza la copia y retira ese pendiente en una misma transacción local. Los errores conservan la intención. La vista separa claramente el último dato confirmado de lo todavía pendiente.

Se instaló `expo-sqlite ~57.0.7` con `npx expo install`. `expo install --check` confirma compatibilidad con SDK 57. El teléfono utiliza `gastroreserva_clientes_v1.db`, con esquema local `PRAGMA user_version=1`. Es diferente de PostgreSQL y de Flyway V10.

## Adaptación y trazabilidad

- Padre: **Cliente**, PK `id`; campos editables `nombre`, `email`, `telefono`, `activo`; catálogo `/api/clientes`.
- Hija: **Reserva**, PK `id`, FK `cliente_id`; `/api/reservas`. Conserva planificación, reglas de estados, corrección limitada a cliente/observaciones con motivo/versión y cancelación auditada. No se agrega reserva offline ni borrado físico.
- **RF-01/HU-01/RNF-03:** identidad confirmada, separación por cuenta/API, permisos finales del servidor y acceso privado protegido.
- **RF-02/RF-03/RF-05/HU-06:** lectura, vacíos, validación, edición de clientes y mensajes de error. **RNF-07/RNF-10/BT-06:** pruebas y continuidad de la base técnica móvil.
- **RN-01 a RN-08 no cambian.** Capacidad, solapamientos, estados, precios, feedback e historial siguen bajo autoridad del backend. La copia local no confirma disponibilidad ni reserva mesas.
- La gestión final del restaurante continúa en la web. Este directorio administrativo móvil es un laboratorio académico, no la experiencia final del cliente ni del mesero.

## Contrato de versión agregado al backend

El contrato anterior de Cliente no tenía versión. Para demostrar el conflicto requerido por la guía se agregó:

- Flyway **V10**, sin reescribir V1–V9: `clientes.version BIGINT NOT NULL DEFAULT 0`, CHECK no negativo. Conserva los clientes existentes.
- `Cliente.version` con `@Version` y `ClienteResponse.version`. Cambiar datos desde los servicios existentes también incrementa la versión cuando Hibernate detecta una modificación.
- `PUT /api/clientes/{id}/sincronizar`, sólo ADMINISTRADOR/HOST, con `ClienteSyncRequest`: `nombre`, `email`, `telefono`, `activo` y **version obligatoria**.
- 200 con DTO confirmado; 400 para versión ausente/negativa o campos inválidos; 401 sin acceso; 403 sin permiso; 404 inexistente; 409 por versión antigua o correo ocupado.
- La comprobación previa y `@Version` protegen también dos escrituras simultáneas. La transacción revierte los cambios si hay conflicto. Se hace flush antes de construir la respuesta para devolver la versión actual.

El PUT clásico `/api/clientes/{id}` sigue compatible con la web y las guías anteriores: **no exige la versión leída por esa pantalla**. No se debe afirmar que todas las ediciones online detectan formularios antiguos. El nuevo flujo SQLite sí envía y exige versión. La API móvil rechaza servidores antiguos que no la devuelven; no inventa `version: 0`.

## Dónde está cada responsabilidad

| Archivo relativo a `mobile/` | Responsabilidad |
|---|---|
| `src/offline/database.ts` | Abre SQLite nativo; `database.web.ts` informa que este laboratorio requiere Android. |
| `src/offline/cache.ts` | Esquema, SQL parametrizado, lectura, cola, transacciones y sincronización. |
| `src/offline/useOfflineCache.ts` | Une SQLite con la sesión actual; separa usuario/servidor y cancela al salir. |
| `src/app/remoto/offline.tsx` | Descarga, lectura, listado, pendientes, envío manual y descarte confirmado. |
| `src/app/remoto/offline/[id].tsx` | Abre un cliente descargado y guarda la intención local. |
| `src/components/ClienteForm.tsx` | Campos, estado, validación y aviso explícito de pendiente. |
| `src/infra/http/clientesApi.ts` | DTO y PUT versionado; no SQL ni decisiones visuales. |
| `src/infra/http/authApi.ts` | Obtiene el ID real del usuario desde la identidad confirmada por Spring. |

Tablas locales: `cached_clients` guarda el DTO confirmado y fecha de descarga; `pending_updates` guarda datos editados y versión base. Ambas usan clave compuesta `(ambito, cliente_id)`, siendo ámbito la pareja URL de API/ID de usuario, nunca el token. La FK local impide encolar un cliente no descargado. SQL estático + parámetros `?`; no se concatena texto del usuario.

Reeditar un pendiente cambia sus datos, no su versión base. Descargar de nuevo puede actualizar la copia confirmada pero conserva el pendiente original. Todas las operaciones del almacén se serializan para que descarga, edición y sincronización no se pisen. El envío es secuencial, con timeout/cancelación HTTP; no hay tarea automática de fondo.

## Recorrido de práctica

1. Encender el backend actualizado y la app. Ingresar personalmente con ADMINISTRADOR/HOST.
2. Abrir **Clientes sin conexión · SQLite → Descargar clientes**. Ver nombre, versión y fecha. Una copia vacía ofrece descargar, no inventa ejemplos.
3. Abrir **Editar copia**, cambiar un dato de un cliente ficticio autorizado y **Guardar cambio PENDIENTE**. Ver el contador y el cambio separado; en PostgreSQL todavía debe estar el dato anterior.
4. Con la sesión aún vigente, dejar la API inaccesible y **Leer copia local**. Debe seguir visible. **Sincronizar** informa el fallo y conserva el pendiente. No confundir cortar Internet público con cortar el acceso local a `10.0.2.2`.
5. Recuperar conexión y **Sincronizar pendientes**. El servidor debe aceptar, la copia mostrar el dato confirmado y el contador bajar.
6. Para conflicto: descargar, encolar un cambio, modificar el mismo cliente desde otra sesión online y luego sincronizar la copia antigua. Debe responder 409 y conservar el pendiente. Descargar de nuevo permite comparar; **Descartar pendiente** sólo con confirmación. Revisar la versión actual y decidir una nueva edición, nunca forzar la vieja.

Cerrar sesión o dejarla vencer bloquea la vista, pero no elimina pendientes. Volver con la misma cuenta/API recupera su copia. **Un arranque desde cero requiere conexión para validar `/auth/me`**: se conserva la seguridad de la guía 11. No se promete login offline. SQLite puede leerse sin red dentro de una sesión ya validada y vigente.

## Verificaciones reproducibles

Ejecutadas el 2026-12-06:

- TypeScript correcto. **357 tests móviles / 28 suites**. Incluyen 27 casos con SQLite real de Node (no un mock SQL), 13 de pantallas offline, 4 del vínculo sesión/caché y ampliaciones del contrato HTTP. En pantallas se simulan Router/almacén; no se presentan como pruebas nativas.
- SQL real: creación/versión de esquema, persistencia al cerrar/reabrir archivo, ámbito por cuenta/API, pendientes agrupados, no POST, parámetros con comillas, transacciones/rollback, fallos de red y HTTP 400/401/403/404/409/422/500, conservación tras descarga y cancelación.
- **136 pruebas backend con H2 y 136 con PostgreSQL 17 temporal**, cero fallos. Migración limpia V1–V10 y actualización V9→V10 con datos conservados.
- **36 peticiones HTTP reales** de `scripts/smoke-mobile-offline.mjs`: PUT aceptado, dato confirmado por GET, versión antigua 409, PUT simultáneos 200/409, correo duplicado, validación, roles, edición del perfil propio y baja que invalidan una copia antigua. **35 adicionales** de regresión de clientes y su relación con reservas: FK inválida rechazada y conservación de reservas/historial después de baja lógica.
- Web sin cambios: **79 pruebas Node + 57 Vitest**, lint y build correctos.
- Exportación Android: **1.329 módulos**, correcta; es un bundle, no una APK propia publicada.
- Android/Pixel 8: usuario ingresó personalmente; apertura SQLite vacía, sincronización deshabilitada sin pendientes y descarga real de 8 clientes con versión comprobadas. Con autorización explícita se cambió sólo el nombre de «Cliente actualizado» a «Cliente actualizado — prueba guía 12»: guardado pendiente con base v0, nueva descarga mostrando aún el nombre original/v0 del servidor y pendiente conservado; después sincronización con 1 confirmado/0 errores, 0 pendientes y nombre nuevo/v1. No se modificaron reservas. Como el cliente tiene cuenta vinculada, el servicio mantiene también su nombre de usuario coherente; no cambia correo, contraseña ni rol.

Comandos desde `mobile/`: `npm run typecheck`, `npm test -- --watch=false --testTimeout=15000`, `npm run export:android`, `npx expo install --check`. El límite de 15 segundos evita el timeout de carga inicial observado al probar con emulador/Maven activos; no se desactivó ningún test.

Comprobación nativa final: recarga completa mediante Metro, recuperación de sesión y reapertura de SQLite **sin pulsar Descargar**. Se conserva el nombre nuevo, versión 1, fecha original de confirmación y 0 pendientes. Esto comprueba persistencia del archivo local entre recargas, no un inicio de sesión offline.

Desde la raíz, JDK 21: `./mvnw.cmd verify`; `./scripts/verify-postgres.ps1 -Offline`; `./scripts/verify-mobile-clientes.ps1 -Scenario offline`; `./scripts/verify-mobile-clientes.ps1 -Scenario clientes`. Los scripts crean y apagan sus propios servidores/bases temporales; no requieren contraseñas habituales.

### Matriz de la guía

| Caso | Resultado y nivel de evidencia |
|---|---|
| P01 descargar con sesión | SQL + API + pantalla automatizados; descarga real Android comprobada. |
| P02 leer sin red | Lectura SQL sin API probada; corte físico de red Android pendiente. |
| P03 guardar sólo pendiente | SQL/pantalla probados; guardado nativo y nueva descarga del nombre antiguo/v0 confirman separación local/servidor. |
| P04 sincronizar sin red | Error simulado mantiene cola y vista; corte real Android pendiente. |
| P05 recuperar red y sincronizar | SQL/pantalla + HTTP real aislado aprobados; envío nativo aceptado v0→v1 y cola vacía. Corte/restauración física de red pendiente. |
| P06 edición en otra sesión → 409 | Backend PostgreSQL y cola SQL aprobados; demostración completa de dos sesiones Android pendiente. |
| P07 parámetros SQL | Código y prueba real de texto con comillas/apariencia SQL, sin alterar tablas. |
| P08 explicar POST repetido | Cola no tiene POST; explicación 8 debajo. |
| N09 dependencia ausente | Dependencia instalada, compatibilidad/export correctos; no se desinstaló para provocar el fallo. |
| N10 vacío sin descarga | Prueba automatizada y pantalla vacía nativa. |
| N11 guardar no cambia servidor | Prueba SQL/pantalla sin HTTP y nueva descarga nativa con dato original mientras había un pendiente. |
| N12 409 no borra intención | SQL + pantalla + conflicto HTTP real verificados, no borrado automático. |

## Ocho respuestas para defenderlo

1. **¿Qué hace Descargar clientes?** El botón llama a `descargar` del almacén. La API trae clientes de PostgreSQL, SQLite guarda una copia y `listar` la muestra. Sé que terminó por el mensaje de cantidad y las tarjetas con versión; si falla la API no muestro éxito ni borro la copia anterior.
2. **¿Por qué los sigo viendo sin conexión?** Porque `listar` lee `cached_clients` del teléfono, no Internet. Primero hay que descargarlos. La sesión debe seguir vigente; al abrir la app desde cero se exige comprobar el acceso con el servidor.
3. **¿Guardar pendiente cambia PostgreSQL?** No. El formulario valida y `guardar` escribe `pending_updates` en el teléfono. Aparece PENDIENTE y aumenta el contador si ese cliente no tenía uno. El dato confirmado sigue separado y no se llama al servicio HTTP.
4. **¿Qué pasa al sincronizar sin conexión?** El intento falla y se muestra el error. La cola conserva el cambio para decidir un reintento; un fallo no significa que el servidor lo haya aceptado.
5. **¿Qué pasa al recuperar conexión?** El botón envía un PUT con datos y versión. Si el servidor acepta, una transacción local actualiza la copia y quita el pendiente. Comparo el nuevo nombre/versión y contador, y puedo hacer GET para comprobarlo en el backend.
6. **¿Y si otra persona cambió antes ese cliente?** La versión del teléfono queda vieja. Spring rechaza con 409 para no pisar lo de la otra persona. El pendiente sigue visible. Descargo la versión nueva, comparo y decido; no lo envío a la fuerza.
7. **¿Para qué sirven los signos `?` de cache.ts?** Son espacios para enviar valores aparte del SQL. Así un nombre con comillas se guarda como texto y no se interpreta como una orden para cambiar o borrar tablas.
8. **¿Por qué no guardamos altas POST offline?** Si el servidor crea un cliente pero se pierde la respuesta, repetir podría crear otro. Harían falta identificadores de operación y reglas para reconocer duplicados. Por eso esta guía sólo modifica IDs existentes con PUT y versión. Tampoco prometemos resolver automáticamente una respuesta perdida: puede quedar un pendiente que requiera revisar el servidor.

## Respaldo, seguridad y límites

- Antes: `C:/Users/antel/Documents/Respaldos/GastroReserva_Guia11_Completa_2026-11-27/mobile`, 151 archivos de proyecto comparados con el inicio de este incremento, sin diferencias; respaldo completo previo conservado.
- Respaldo de cierre: `C:/Users/antel/Documents/Respaldos/GastroReserva_Guia12_Completa_2026-12-06/mobile`: 40.223 archivos copiados, incluidas dependencias, cero fallos de copia. También se conservaron `src`, `docs`, `scripts`, `pom.xml`, README e instrucciones de equipo del backend en la subcarpeta `backend`; esta última es un respaldo de fuentes/cambios, no de PostgreSQL ni un checkout Git completo. Comparación SHA-256: 161 archivos móviles de proyecto y 171 fuentes/documentos/scripts del backend idénticos. Los respaldos anteriores no se modificaron.
- SQLite privado de la app no está cifrado con SQLCipher. No almacena contraseñas ni JWT; éstos siguen en SecureStore. Separación por cuenta en la lógica no equivale a cifrado. No usar esta práctica para datos sensibles de producción sin política de retención, protección del dispositivo y revisión de seguridad.
- Sin sincronización automática, fusión automática de conflictos, alta/eliminación offline, reservas offline, refresh token ni garantía de idempotencia distribuida. Borrar datos de la app o desinstalar puede perder copias y pendientes no enviados.
- Una respuesta HTTP perdida o un fallo SQLite después de aceptar el PUT conserva la intención; revisar la versión del servidor antes de reintentar. No se muestra éxito falso.
- Compatibilidad Expo correcta no significa auditoría limpia. Se actualizó `cross-spawn` de forma compatible a 7.1.2; desapareció el aviso crítico observado. `npm audit` mantiene **30 avisos: 27 moderados y 3 altos**, mayormente transitivos. No se forzó cambio mayor de Expo/Router/React Native; revisión de dependencias pendiente antes de publicar.
- Sin cambios de reglas RN, migraciones anteriores, frontend, Docker/CI/IA, commits ni push. iOS y APK propia no verificados.

Referencia técnica: [Expo SQLite](https://docs.expo.dev/versions/latest/sdk/sqlite/); la versión se instala según el SDK del proyecto, no copiando la última versión de esa página.
