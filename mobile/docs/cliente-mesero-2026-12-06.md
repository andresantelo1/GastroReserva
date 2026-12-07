# GastroReserva móvil — cliente y mesero

Fecha: 2026-12-06. Versión **1.1.0 / Android 2**. Este incremento sustituye el inicio académico por la experiencia de uso; las prácticas se conservan en `/laboratorio`.

## Funciones implementadas

| Cuenta | Pantallas y acciones |
|---|---|
| Sin sesión | Inicio, registro de CLIENTE y login. Son pasos separados; no se persiste la contraseña. |
| CLIENTE | Disponibilidad por fecha/turno/personas/zona, reserva propia, lista/cancelación confirmada, carta y búsqueda, perfil, opiniones por visita finalizada, avisos por cursor. |
| MESERO | Visitas sentadas/mesas abiertas, pedidos propios, consulta/historial, agregar/cambiar/quitar ítems, preparación/servido/cierre, cancelación con motivo, apertura sin reserva y finalización de visita. |
| ADMINISTRADOR/HOST | Web administrativa existente y laboratorio móvil protegido de las guías. El registro público nunca crea personal. |

Las cuentas pertenecen a GastroReserva. La cuenta Expo sólo sirve para compilar; el usuario PostgreSQL sólo conecta el backend a la base. Ninguno es el usuario del cliente.

## Trazabilidad y contratos

- RF-01/03/05, HU-01: `/auth/register`, `/auth/login`, `/auth/me`, `/clientes/me`; sesión segura, rutas por rol y perfil propio. Restauración valida identidad vigente, conservando expiración/logout anteriores.
- RF-02/08/15/16, HU-02/03/13/14, RN-01/02/03: `/disponibilidad` y catálogos activos, `POST /reservas`, `GET /reservas/mias`, `PATCH /reservas/{id}/cancelar`. Payload sin clienteId/estado: backend obtiene propietario. Cambiar búsqueda invalida mesa elegida; consultar no bloquea capacidad.
- RF-10, HU-16: `/carta` sólo disponible; sin carrito del cliente ni pagos.
- RF-13, HU-17, RN-07: `/feedback` y `/feedback/mios`; una puntuación 1–5 y comentario por reserva propia FINALIZADA.
- HU-19: `/notificaciones?despuesDeId=…&limite=50`, consulta al abrir/actualizar, páginas y deduplicación por ID. **No es push ni promete avisos con la app cerrada.** Estado actual en Mis reservas.
- RF-11/12/18/19, HU-09/10/11/12, RN-04/05/06: `/pedidos`, ítems/estados/historial, `/mesas-abiertas` y finalización. Edición de ítems sólo para responsable/ABIERTO. Total y precio histórico vienen del backend; no se envían precios desde móvil.
- RN-08/check-in permanecen en recepción web. Mesero toma pedidos de reserva SENTADA o atención abierta; no salta check-in.
- RNF-03/04/06/07/10: JSON validado, Bearer, errores, timeout, cancelación al desmontar, bloqueo de envío simultáneo y separación por roles. No hay reservas offline ni reintentos automáticos de escritura.

Sin cambios Java, SQL, migraciones ni permisos backend en este incremento. Se preservó el trabajo previo del repositorio.

## Verificación realizada

- Línea base: 384 Jest + 36 Vitest. Nueva suite: **437 Jest/32 suites + 36 Vitest/3 archivos**, TypeScript correcto. Incluye roles, payloads sin campos privilegiados, confirmación, disponibilidad invalidada, doble envío, respuesta tardía, errores/vacíos, perfil/carta/opiniones/avisos y pedidos propios/ajenos.
- Export Android: **1359 módulos**. Un bundle no sustituye un APK.
- Backend: Java 21, Maven `verify`, **145 H2**, cero fallos/errores/omitidas, BUILD SUCCESS. Log local ignorado: `output/verify-app-backend.log`.
- Web: **79 Node + 57 Vitest**, análisis, TypeScript y build correctos; sin cambios de código web.
- **67 peticiones** ejecutando los adaptadores TypeScript móviles reales contra Spring y PostgreSQL **temporal**: registro/login, perfil, carta, disponibilidad/capacidad/solapamiento, aislamiento entre clientes, cancelación; recepción/check-in, pedido vacío rechazado, precio histórico tras cambiar carta, mesero ajeno 403, edición sólo ABIERTO, bloqueo del cierre con pedido pendiente, cierre válido; opiniones prematuras/duplicadas rechazadas, opiniones/eventos privados; apertura sin reserva y cancelación con motivo. Resultado PASS.
- Repetir desde raíz: `./scripts/verify-mobile-clientes.ps1 -Scenario app`, después de generar JAR. Requiere PostgreSQL 17/Java 21 y Node con `stripTypeScriptTypes`; otra instancia se apaga en `finally`. No ejecutar smoke contra datos habituales.
- Runner de PostgreSQL corregido para esperar sólo a `pg_ctl` con límite, no a todos sus descendientes. La prueba PASS corresponde a `gastro-mobileapp-00deea29cd504ddb8113c7af4e1dcfa1`; los dos arranques anteriores fueron interrumpidos antes del recorrido.

## APK

- Mismo proyecto/firma Expo, nombre GastroReserva Mobile, paquete de emulador `com.andresantelo1.gastroreserva.mobile.demo`.
- Paquete revisado: **109 archivos, 1 218 408 bytes**, sólo `mobile/`, hashes coincidentes, sin claves/entornos/datos/backend/web/tests/docs. Envío: 663 KB.
- [Build 1.1.0](https://expo.dev/accounts/aantelos-team/projects/andres-antelo/builds/e1d82dcc-15fe-46ef-a684-58d40e5572ed): **FINISHED**, 19:22:33 del 2026-12-06 (America/La_Paz); sin error, aproximadamente 12 minutos. El APK 1.0.0 anterior no contiene estas pantallas.
- Descarga: `output/apk/GastroReserva-1.1.0-e1d82dcc.apk` desde la raíz, **104 336 510 bytes**, ignorado por Git. SHA-256: `4731761ac9ab38a064ebfb41059e76b64bee7b3fd274672d47867e82a79057d3`.
- Firma APK v2 verificada. Mismo certificado SHA-256 de la versión anterior: `be5809aebcc17356578b448b74f8e0b594478fb43d8aa1e1321eb9382925b711`. Package `.demo`, versión **1.1.0 / código 2**, minSdk 24/target 36, incluye x86_64. Bundle incluido, cadenas de las nuevas pantallas y URL de emulador comprobadas en el APK real. HTTP local habilitado; sin micrófono ni permiso de lectura amplia de fotos/video.
- Actualización con `adb install -r` en **Pixel_8 / emulator-5554**: **Success**, Android confirma versión y `lastUpdateTime=2026-12-06 19:23:46`. No se borró el almacenamiento ni se desinstaló Expo Go.
- Se detuvo el Metro de esta tarea; no hay proceso escuchando en 8093. Backend local responde HTTP 200 en `/api/health`. Eso no acredita todavía el recorrido autenticado del nuevo APK: se pidió al usuario abrir el ícono e ingresar personalmente como CLIENTE.
- Destino: Android Emulator → backend PC en `http://10.0.2.2:8080/api`. Un teléfono físico fuera de la PC necesita backend HTTPS accesible y otro perfil de compilación.

## Prueba conjunta

1. Dejar Spring encendido. Si faltan datos, administrador configura zona, mesas, turno y carta desde la web.
2. Cliente abre app actualizada, crea su cuenta e inicia sesión personalmente.
3. Fecha futura/turno/personas → Buscar mesas → elegir → Solicitar/Confirmar. Debe verse SOLICITADA en Mis reservas y recepción web.
4. Recepción confirma y hace check-in. Cliente ve cambio al actualizar reservas/avisos.
5. Mesero entra con cuenta MESERO creada desde web. Toma pedido, agrega producto/cantidad, pasa por preparación/servido/cerrado y después finaliza visita.
6. Cliente actualiza: FINALIZADA habilita opinión. Administrador consulta esa opinión desde web.
7. Probar cancelación propia, logout y acceso de otra cuenta. Usar sólo datos ficticios propios autorizados.

## Límites de cierre

Código cliente/mesero implementado, verificado automáticamente y por HTTP real. Recorrido táctil autenticado completo del **APK nuevo** aún por observar; usuario realiza login y autoriza escrituras reales. No equivale a producto publicado.

Docker, GitHub Actions, publicación del código, servidor HTTPS, tiendas e IA continúan aplazados. Persisten alertas de dependencias de CONTROL_QA; no se forzó actualización de SDK. Sin pagos/facturación/contabilidad.
