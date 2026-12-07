# Guía móvil 09 — clientes guardados en GastroReserva

Fecha: 2026-11-27. Fuente: guía 09 ParkFlow360 del docente, adaptada al contrato existente. Se continúa el mismo proyecto Expo 57/React Native/TypeScript. No se cambian dependencias, Java, SQL, web ni migraciones.

## Qué incorpora

Inicio → **Datos reales** → acceso administrativo → **Clientes guardados**. Listado, ficha por ID, alta, edición, desactivación y reactivación consultan `/api/clientes`. PostgreSQL es la fuente; las pantallas locales `/clientes` y `/reservas` siguen independientes, con cuatro clientes y cinco reservas iniciales. No se usan ejemplos como respaldo si la red falla.

Es un **laboratorio académico**, no la experiencia final del cliente. El restaurante conserva su administración web. Una cuenta CLIENTE no puede consultar el directorio general; el autoservicio y la atención del mesero siguen pendientes en móvil.

## Adaptaciones obligatorias al contrato real

| Ejemplo ParkFlow360 | GastroReserva |
|---|---|
| Cliente y vehículos | Cliente y reservas; nunca se incorporan vehículos. |
| Acceso sin seguridad en esta etapa | JWT obligatorio; sólo ADMINISTRADOR/HOST. Se añade acceso mínimo sin desactivar seguridad. |
| `correo` | `email`; teléfono opcional, nullable en respuesta. |
| `version` del cliente | **No existe en ClienteResponse/ClienteUpdateRequest.** No se envía ni inventa. |
| DELETE físico con 409 si hay hijos | DELETE devuelve 204 y desactiva; mantiene cliente, cuenta, reservas e historial. PUT permite reactivar. |
| Reiniciar elimina ejemplos | Sólo elimina cambios locales y sesión; los clientes remotos permanecen en PostgreSQL. |

**Límite P08:** no hay bloqueo optimista de ediciones concurrentes de Cliente. `actualizadoEn` es una fecha, no una versión de concurrencia. No se promete un 409 al enviar una edición antigua. Esa parte literal de la guía queda pendiente de una ampliación explícita del backend con migración/contrato/pruebas; no se alteró el backend para simularla. La versión de Reserva es independiente.

## Archivos y recorrido

| Archivo | Función |
|---|---|
| `src/infra/http/authApi.ts` | POST login; valida respuesta y acceso ADMINISTRADOR/HOST. |
| `src/state/RemoteSessionContext.tsx` | Token sólo en memoria, vencimiento/cierre y limpieza ante 401. |
| `src/app/remoto/_layout.tsx` | Protege toda la sección antes de montar pantallas privadas. |
| `src/components/RemoteLogin.tsx` | Formulario de acceso, error, bloqueo de doble envío y cancelación al salir. |
| `src/infra/http/clientesApi.ts` | GET/POST/PUT/DELETE, Bearer, campos explícitos, DTO validado. |
| `src/hooks/useRemoteQuery.ts` | Recarga al enfocar, espera/error/reintento, aborto y descarte de respuestas antiguas. |
| `src/app/remoto/clientes/index.tsx` | Lista real, vacío auténtico, actualización y acceso a ficha/alta. |
| `src/app/remoto/clientes/nuevo.tsx` | Espera POST antes de navegar; ID creado por servidor. |
| `src/app/remoto/clientes/[id].tsx` | Ficha y confirmación de baja; vuelve a consultar al terminar. |
| `src/app/remoto/clientes/editar/[id].tsx` | Precarga, PUT y reactivación. |
| `src/components/ClienteForm.tsx` | Reutilizado: admite guardar asíncrono, conserva campos en error. |
| `__tests__/remoto-*.test.*` | Contratos, permisos, sesión, pantallas y errores simulados. |

Flujo: evento → formulario → clientesApi → apiClient/fetch → HTTP con JWT → seguridad → ClienteController → DTO → ClienteService → repositorio/JPA → PostgreSQL → respuesta → pantalla. Las reglas y permisos finales viven en backend.

El timeout compartido es de 10 segundos. No hay reintento automático de escrituras: si se corta la conexión, el servidor podría haber guardado. Consultar el listado antes de repetir. Un error de red no se muestra como una lista vacía. Las respuestas tardías no reemplazan otra ficha ni actualizan una pantalla desmontada.

## Cómo probarlo en el teléfono

1. Mantener Spring Boot encendido en IntelliJ. Conservar las variables privadas allí; nunca copiarlas a Expo.
2. URL Android en `.env`: `EXPO_PUBLIC_API_URL=http://10.0.2.2:8080/api`. Es una dirección pública de desarrollo, no una clave.
3. Reutilizar Metro si está encendido. Para iniciarlo desde `mobile/`: `npm.cmd start -- --localhost --port 8093`. Recargar Expo si cambian rutas o configuración. Si aparece “Cannot connect to Expo CLI”, recuperar primero la conexión con Metro; no es una respuesta de PostgreSQL.
4. Inicio → Datos reales. Ingresar personalmente correo y contraseña de una cuenta ADMINISTRADOR o HOST de GastroReserva, **no el usuario postgres de DataGrip**. No se crea una cuenta ni se guarda la contraseña.
5. Abrir Clientes guardados; comparar con GET `/api/clientes` usando la misma cuenta. Los inactivos también aparecen, identificados.
6. Crear un cliente ficticio con correo nuevo. Volver a entrar en la sección, abrirlo y editar el nombre. Recargar la app, ingresar nuevamente y verificar que sigue guardado.
7. Repetir el correo: esperar 409 y conservar formulario. Probar `/remoto/clientes/999999`: esperar 404 con regreso/reintento. Una ruta desconocida de pantalla no es lo mismo que un registro inexistente.
8. Sólo con un registro ficticio propio, probar Desactivar y su confirmación. El registro permanece inactivo; editar permite reactivarlo. No eliminar registros reales para la demostración.
9. Para red caída, detener personalmente el backend, actualizar y observar error. Encenderlo y reintentar. No se modifica firewall ni seguridad.
10. Cerrar sesión o recargar vuelve al acceso. No existe sesión persistente, refresh token, registro móvil ni recuperación de contraseña.

## Verificación efectuada

- `npm.cmd run typecheck`: correcto.
- `npm.cmd test -- --silent`: **241 pruebas, 21 suites**: 199 anteriores y 42 nuevas. Router/Alert/red simulados en las pruebas de UI; proveedor de sesión y cliente HTTP reales en sus suites.
- `npm.cmd run export:android`: correcto, **1.282 módulos, bundle 2,8 MB**. No equivale a generar una APK ni publicar.
- `scripts/verify-mobile-clientes.ps1`: **35 solicitudes HTTP correctas** contra Spring y PostgreSQL 17 temporal, Flyway V1–V9. Alta/edición/lista/ficha/baja/reactivación, nueva sesión, 400/401/403/404/409/422, permisos HOST/CLIENTE, FK inexistente y cliente inactivo. Desactivar un cliente con reserva conserva reserva, historial y cuenta.
- Esta prueba usa el JAR existente, más reciente que `src/main`; el script rechaza un JAR viejo. No se ejecutó Maven otra vez ni se presenta la suite backend histórica como recién ejecutada. Los dos procesos temporales se apagaron; la base habitual no se tocó.
- Evidencia del servidor: `C:/Users/antel/AppData/Local/Temp/gastro-mobile09-72792d2006eb48b5aab17226a234c8ca`. Contiene sólo datos ficticios y logs; no hace falta compartirla en GitHub.
- Pixel 8: Inicio muestra guía 09 y Datos reales. Tras un aviso inicial de desconexión de Expo, el usuario recargó e ingresó personalmente. Se comprobó **acceso ADMINISTRADOR, lista recibida de la API y apertura de una ficha real por ID**. No se modificó ningún registro habitual. **Alta/edición/baja y recarga persistente completas desde Android pendientes**; esas operaciones sí pasaron las pruebas automatizadas y de API temporal. No se confunden ambos tipos de evidencia.

## Aceptación adaptada

| Caso | Resultado y alcance |
|---|---|
| P01 listado PostgreSQL | API real + tests aprobados. Android carga clientes reales y abre una ficha por ID tras acceso administrativo. |
| P02 backend caído | Cliente HTTP y pantalla/error/reintento aprobados con simulación; no se apagó el backend habitual. |
| P03 crear Rosa | 201 e ID de servidor en API temporal; formulario/doble envío/navegación probados. |
| P04 editar y conservar | PUT y GET en nueva sesión aprobados en API real. Recarga móvil completa pendiente. Sin versión de Cliente. |
| P05 proteger hijos | Adaptado a baja lógica: 204, conserva reserva/historial/cuenta; 422 si se intenta nueva reserva para cliente inactivo. |
| P06 mismo correo | 409 real; UI conserva campos y permite corregir. |
| P07 ID inexistente | 404 real; pantalla con error/regreso. ID mal formado no hace HTTP. |
| P08 versión obsoleta | **Pendiente/no disponible** en contrato Cliente. No se marca aprobado. |
| N09 confundir cuatro ejemplos con API | Rutas/proveedores separados, aviso visible y pruebas sin fallback de semillas. |
| N10 ruta API incorrecta | 404 real; no se altera el endpoint correcto del código. |
| N11 duplicado | 409 real y manejo de error probado. |
| N12 timeout/bloqueo | AbortController/limpieza y bloqueo durante escritura en tests; comprobación nativa negativa pendiente. |

## Ocho respuestas para defender la guía

1. **¿De dónde sale la lista real?** La pantalla llama a `clientesApi.listar`. El backend lee PostgreSQL y devuelve la lista. Los cuatro ejemplos siguen en otra pantalla. Lo compruebo comparando la lista con GET `/api/clientes`.
2. **¿Qué pasa si apago el backend?** La petición falla y aparece un mensaje con Reintentar. No se inventan clientes ni se dice que la base está vacía. Al encenderlo, vuelvo a consultar.
3. **¿Cómo se crea Rosa?** El formulario comprueba lo básico y manda POST con nombre, correo y teléfono. El backend guarda, asigna el ID y devuelve 201. Sólo después se regresa al listado. Repetir el correo produce 409.
4. **¿Cómo se guarda una edición?** La ficha se carga por ID y el formulario manda PUT. El cambio se vuelve a consultar en el servidor. En nuestro Cliente no existe `version`; no debo decir que impide todas las ediciones simultáneas.
5. **¿Qué pasa si tiene reservas?** Nuestro sistema desactiva, no borra físicamente. Conserva cliente, cuenta, reservas e historial. El servidor impide crear nuevas reservas para ese cliente mientras esté inactivo. No esperamos el mismo 409 de borrado físico que ParkFlow.
6. **¿Cómo se evita repetir correos?** La API y la restricción única de la base lo controlan. Ante un duplicado recibimos 409 y el formulario conserva lo escrito para corregirlo. La validación del teléfono no reemplaza la del servidor.
7. **¿Qué pasa con el ID 999999?** La pantalla existe, pero el cliente no. El backend devuelve 404 y mostramos el error con regreso/reintento. Si escribo `abc`, se rechaza antes de llamar porque no es un ID válido.
8. **¿Y dos ediciones sobre una versión antigua?** Ese control todavía no existe para Cliente. Para cumplirlo harían falta una versión en la entidad/contrato, migración y pruebas de conflicto. No se arregla añadiendo un número inventado al formulario. En esta etapa debemos evitar editar el mismo cliente simultáneamente.

## Trazabilidad, respaldo y límites

RF-01/RF-02/RF-03/RF-05, HU-06, RNF-04/RNF-07 y BT-06: acceso, estados de pantalla, validación y gestión real de clientes en laboratorio. RN-01 a RN-08 siguen bajo autoridad del backend; la relación cliente/reserva se preserva. RNF-10/HU-13 siguen parciales: no equivale a una experiencia final contextual de cliente o mesero.

Respaldo completo previo: `C:/Users/antel/Documents/Respaldos/GastroReserva_AntesGuia09_2026-11-27/mobile` (39.865 archivos, sin errores). Copia de cierre: `C:/Users/antel/Documents/Respaldos/GastroReserva_Guia09_Completa_2026-11-27/mobile`. “Completa” describe la copia, no la aprobación de P08 ni de las escrituras nativas pendientes. Las copias son locales, no commits ni publicaciones.

JWT sólo en memoria; contraseñas no se guardan ni muestran en logs. HTTP únicamente para laboratorio local; distribución requiere HTTPS. No se integra IA, Docker, CI, pagos ni despliegue. No hay nuevas dependencias. Referencia de navegación: [Expo Router](https://docs.expo.dev/versions/latest/sdk/router/); se conservó la versión instalada 57, sin actualizarla a la última documentación.
