# Control de calidad móvil — cliente, mesero y guías

Fecha: 2026-12-06. No confundir **automático**, **observado en Android** y **pendiente**.

## APK Wi-Fi local 1.1.1

- [x] 437 Jest + 61 Vitest, TypeScript, introspección y export Android correctos; 25 nuevos casos para configuración LAN y protección de producción.
- [x] Usuario confirma salud del backend desde el navegador del teléfono físico, misma red de la PC. Firewall sin cambios.
- [x] Paquete revisado, compilación Expo FINISHED; APK descargado, firma/manifiesto/bundle/URL verificados y enlace de descarga disponible. [Registro Wi-Fi y huellas](docs/wifi-local.md).
- [x] Usuario confirma uso de la APK en su teléfono y solicitud de una reserva. Evidencia reportada por el usuario, no observación completa del agente.
- [ ] Recorrido integral de cliente y mesero y errores en el teléfono físico; no se deduce de una reserva exitosa.

## Incremento actual: cliente y mesero, versión 1.1.0

- [x] TypeScript, **437 Jest / 32 suites**, **36 Vitest / 3 archivos** y export Android (1359 módulos) correctos.
- [x] **67 solicitudes HTTP** mediante los adaptadores TypeScript reales contra PostgreSQL temporal: registro, aislamiento de cuentas, reservas/capacidad/cancelación, atención y pedidos, precio histórico, roles, cierre, opiniones y avisos. Sin escrituras sobre la base habitual.
- [x] Regresión backend: **145 pruebas**, Java 21/Maven verify. Web: **136 pruebas**, análisis, tipos y build correctos.
- [x] Paquete EAS revisado: 109 archivos móviles, sin claves, datos, entornos ni carpetas backend/web. Versión Android 1.1.0 / código 2.
- [x] APK nuevo terminado, firma/configuración/bundle verificados e instalado con actualización conservando datos. Build `e1d82dcc-15fe-46ef-a684-58d40e5572ed` FINISHED; Pixel 8 confirma 1.1.0 / código 2. Metro detenido. [Estado, SHA-256 y evidencia](docs/cliente-mesero-2026-12-06.md).
- [ ] Recorrido táctil autenticado completo con cuenta CLIENTE y MESERO en el APK nuevo. Las pruebas HTTP no lo sustituyen.

Los resultados siguientes son históricos del laboratorio/versión 1.0.0; no prueban por sí solos las nuevas pantallas.

## Resultados automáticos

- [x] TypeScript sin errores.
- [x] Jest: 384 pruebas, 30 suites (incluye sesión, SQLite, CRUD y fotos).
- [x] Vitest: 36 pruebas, 3 archivos (20 de dominio + 16 de configuración). Fallo intencional detectado y luego restaurado.
- [x] Vinculación Expo posterior: sesión comprobada, `eas init` y `project:info` correctos. Slug local ajustado al proyecto existente; nombre visible/package conservados. TypeScript y 36 pruebas Vitest repetidos; configuración dinámica conserva el ID público. No se inició build ni se subió código.
- [x] Compilación posterior autorizada: paquete limitado a 86 archivos móviles mediante `.easignore` en raíz Git; fuentes verificadas por SHA-256, datos/secretos y carpetas ajenas excluidos. TypeScript, 384 Jest y 36 Vitest repetidos correctamente. Se envió ese paquete a EAS; el punto anterior registra la etapa previa de vinculación.
- [x] EAS FINISHED, APK descargado; firma v2, package `.demo`, nombre, bundle incluido, URL de emulador y HTTP local verificados en el archivo real. [Build y huellas](docs/build-apk-2026-12-06.md).
- [x] Expo Doctor: 21/21.
- [x] Backend: 145 pruebas en H2 y 145 en PostgreSQL temporal. V11 desde cero y upgrades previos sin borrar datos.
- [x] Verificación H2 final: 145 pruebas, cero fallos/errores; incluye limpieza del archivo cuando se revierte la transacción de fotos.
- [x] Regresión web: `npm run check`, 79 pruebas Node + 57 Vitest, análisis y compilación correctos.
- [x] Fotos HTTP real: 22 peticiones + 4 tras reiniciar Spring; PNG persistido, tamaño 413, formato 400, sin sesión 401, rol ajeno 403, entidad ausente 404, reserva intacta.
- [x] Estado/reservas/FK/solapamiento y conflictos de versión cubiertos por las suites previas conservadas.
- [x] Preflight `scripts/verificar_entrega.ps1 -ExportAndroid`: correcto, bundle Android de 1336 módulos. Metro detectó una caché de otro formato y la reconstruyó automáticamente; exportación terminó con éxito. No es APK.
- [x] Introspección de configuración Android: HTTP permitido en desarrollo y deshabilitado en producción; permisos de micrófono/lectura amplia de biblioteca marcados `tools:node="remove"`. La URL HTTPS de esta comprobación fue sintética: no acredita un backend desplegado ni un manifiesto compilado.
- [ ] Auditoría de dependencias sin alertas: **no**; persisten 30 avisos (27 moderados, 3 altos). No aplicar `audit fix --force` ni subir SDK automáticamente.

## Recorrido nativo en Expo Go observado y pendiente

- [x] Abre Datos reales con sesión administrativa recuperada; no se extrajeron credenciales.
- [x] Cámara y fotos consulta y muestra las dos reservas reales.
- [x] Galería sin reserva pide seleccionar primero.
- [x] Selector de Android abre y encuentra el ícono de prueba importado; sin permiso general de biblioteca.
- [ ] Vista previa, envío y consulta posterior en teléfono: pendientes hasta observar el recorrido completo.
- [ ] Diálogo de cámara aceptado/denegado físicamente: requiere decisión manual del usuario, pruebas simuladas correctas.
- [ ] Corte nativo de red y conflicto entre dos sesiones: no se certifican sólo por mocks.
- [ ] Repetición nativa de todos los CRUD de guías anteriores: no se certifica de nuevo; ver cada guía y sus límites.

## APK instalado: recorrido básico observado

- [x] Instalación autorizada y nueva en Pixel 8, sin sustituir Expo Go ni borrar sus datos.
- [x] Metro detenido, puerto 8093 sin servidor; app abierta desde su propio ícono. Actividad `.demo/.MainActivity` comprobada.
- [x] Inicio y ejemplos locales visibles; diagnóstico del backend HTTP 200 desde `10.0.2.2:8080`.
- [x] Datos reales muestra el acceso con campos vacíos; se deja para ingreso personal del usuario.
- [ ] Login, restauración/logout, CRUD, SQLite y fotos verificados en este APK: pendientes. No se hereda la evidencia de ejecución de Expo Go.

## Integridad y adaptación

- [x] Datos locales y reales separados, token en SecureStore; contraseña no se guarda.
- [x] SQLite por usuario/API, pendientes sólo de clientes existentes y sincronización manual con versión.
- [x] Demo bloquea borrar padre con hijos; API usa baja lógica conservando historial. Reserva se cancela, no se borra.
- [x] Foto usa UUID y FK, contenido real validado, sin directorio público ni datos personales de prueba.
- [x] APK instalado y arranque/diagnóstico verificados sin Metro; [evidencia y alcance](docs/build-apk-2026-12-06.md).
- [ ] Recorrido autenticado completo del APK, AAB y publicación: pendientes.

## Repetir antes de entregar

Desde backend: JDK 21, `mvnw.cmd verify`; para PostgreSQL aislado `scripts/verify-postgres.ps1 -Offline`; para multipart real `scripts/verify-mobile-clientes.ps1 -Scenario fotos`. Desde `mobile/`: `npm ci`, `npm run check`, `npm run doctor`, `npm run export:android`. Cualquier fallo detiene la entrega; un bundle de JavaScript **no es un APK**.
