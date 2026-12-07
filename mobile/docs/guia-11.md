# Guía 11 — Login, JWT y acceso seguro en Android

Fecha: 2026-11-27. Adaptación de `GUIA_11_PARKFLOW360_REHECHA.pdf` (24 páginas) a GastroReserva, continuando el mismo proyecto de las guías 01–10. No se crea otra app ni se sustituyen sus contratos por los de ParkFlow360.

## Qué cambia

Datos reales ya exigía login desde la guía 09. Ahora el acceso se guarda con **expo-secure-store ~57.0.4**, instalado mediante `npx expo install`, compatible con Expo SDK 57. La contraseña sólo se envía al login y se vacía al terminar; no se persiste. SecureStore contiene una única entrada: token, vencimiento y URL de la API. No contiene nombre, correo ni rol. La URL evita enviar una credencial almacenada para otro servidor.

Al abrir la app, el proveedor lee ese acceso y consulta `GET /api/auth/me`. Sólo después de recibir una identidad activa ADMINISTRADOR/HOST habilita las rutas privadas. Durante la comprobación se muestra espera. La práctica local sigue disponible sin sesión. Un token vencido, dañado o de otro servidor se descarta; un 401 borra el acceso. Un problema de red bloquea el área privada y ofrece reintentar o descartar la sesión, sin inventar datos ni validar el token por su mera existencia.

Cerrar sesión borra SecureStore y limpia la identidad en memoria. Si falla el borrado, se bloquean las rutas y se avisa que el acceso del dispositivo aún no pudo eliminarse; hay un botón de reintento. Las operaciones de almacenamiento se ejecutan en orden y las respuestas viejas no restauran una sesión cerrada ni borran una nueva. Se comprueba el vencimiento con temporizador y al volver del segundo plano. No se implementa renovación automática.

## Adaptación y trazabilidad

- **RF-01 / HU-01 / RNF-03:** autenticación, rol vigente, token seguro, guardia y cierre. El flujo final cliente/mesero todavía no está implementado; no se habilita el directorio administrativo para esos roles.
- **RF-03 / RNF-04 / RNF-06 / RNF-07:** campos obligatorios, DTO real, errores y pruebas de éxito/fallo.
- **RNF-10 / BT-06:** base técnica móvil; no equivale al alcance contextual completo.
- **RN-01 a RN-08:** sin cambios. Capacidad, solapamiento, estados, precios, feedback y auditoría siguen bajo autoridad del backend.
- Padre: `Cliente`, PK `id`, nombre/email/teléfono/activo; `/api/clientes`. Hija: `Reserva`, PK `id`, FK `cliente_id`; `/api/reservas`. Corrección limitada y cancelación conservan el contrato de la guía 10, no se agrega DELETE físico.

| Ejemplo de la guía | GastroReserva |
|---|---|
| `username` / usuario profesor | `email` de una cuenta propia ADMINISTRADOR/HOST; no hay credenciales predeterminadas nuevas |
| `expiresIn` | `expiresAt` absoluto devuelto por el backend |
| `PARKFLOW_AUTH_REQUIRED=true` | No existe ni hace falta: Spring Security ya protege siempre los endpoints de negocio |
| Confiar en un token leído | Confirmación con `/api/auth/me`, que consulta rol/actividad actuales |
| Agregar Bearer a toda petición | Sólo a los servicios protegidos; login y salud no llevan token |
| `AuthContext` nuevo | Se amplía `RemoteSessionContext` existente y se mueve al layout raíz; no se duplican proveedores |
| Cliente–Vehículo | Cliente–Reserva, sin modificar sus restricciones |

## Archivos y recorrido

| Archivo relativo a mobile/ | Responsabilidad |
|---|---|
| `src/security/tokenStorage.ts` | Leer, guardar, borrar y serializar operaciones de SecureStore |
| `src/state/RemoteSessionContext.tsx` | Restauración, expiración, cierre, errores y protección ante respuestas tardías |
| `src/infra/http/authApi.ts` | POST login con email/password y GET identidad vigente |
| `src/infra/http/authenticatedRequest.ts` | Bearer y aviso de 401; compartido por clientes/reservas |
| `src/infra/http/apiClient.ts` | URL, timeout, abortos, JSON/texto y errores; se conserva |
| `src/app/login.tsx`, `src/components/RemoteLogin.tsx` | Formulario y redirección después de acceso seguro |
| `src/components/SessionStatus.tsx` | Espera y recuperación de almacenamiento/red |
| `src/app/_layout.tsx` | Un solo proveedor de sesión alrededor de las rutas |
| `src/app/remoto/_layout.tsx` | Guardia: espera, error o redirección a login antes de montar pantallas privadas |
| `src/app/remoto/index.tsx` | Clientes, reservas y cerrar sesión |

Flujo: formulario → POST login → validar DTO → guardar acceso seguro → estado compartido → área remota → Bearer → Spring Security → servicio/repositorio → PostgreSQL. Restauración: SecureStore → GET identidad → guardia → datos privados. La app nunca ejecuta SQL directamente.

## Pruebas ejecutadas después de implementar

- **305 pruebas móviles, 25 suites**, cero fallos. Se agregaron 26 casos y se adaptaron los cinco anteriores de sesión para persistencia/guardia. Módulo SecureStore y Router simulados en Jest: no son pruebas de cifrado nativo.
- TypeScript correcto; exportación Android correcta (**1.293 módulos**, bundle 2,8 MB), no APK. `expo install --check` en línea: dependencias compatibles.
- **22 solicitudes** de autenticación contra Spring/PostgreSQL 17 temporal: salud pública, login válido/inválido, Bearer, identidad, ausencia de token, token inválido y JWT realmente firmado pero vencido, rol cambiado y cuenta inactiva.
- Regresión API completa de los recorridos móviles previos: **35 solicitudes de clientes + 40 de reservas + 4 tras reiniciar Spring**. En conjunto, **101 solicitudes**. Éxitos, errores, relación inválida, versión 409, baja lógica, cancelación/historial y persistencia. Instancias temporales apagadas al terminar; sin usar claves ni datos habituales.
- Backend: Maven verify con JDK 21, **129 pruebas H2**, cero fallos/errores/omitidas y BUILD SUCCESS. Sin modificaciones Java/SQL.
- Web: `npm run check`, lint correcto, **79 pruebas Node + 57 Vitest**, tipos/build correctos. Sin modificaciones del código web ni nuevo recorrido interactivo web.
- Android Pixel 8/Expo Go: login iniciado personalmente por el usuario; menú protegido observado. Recarga completa desde Metro → Inicio → Datos reales recuperó el acceso sin volver a escribir contraseña; GET clientes cargó la lista real. Con autorización se pulsó Cerrar sesión → login. Otra recarga → Datos reales volvió a exigir login. No se guardaron capturas con datos de clientes ni tokens en el repositorio.
- Se corrigió el contraste de la barra de estado del login (texto oscuro sobre fondo claro).

### Aceptación de la guía

| Caso | Evidencia y límite |
|---|---|
| P01 sin sesión → Login | Android tras logout/recarga y guardia en Jest |
| P02 credenciales incorrectas | HTTP real 401 y formulario en Jest; no introducido manualmente en Android |
| P03 credenciales válidas | Usuario ingresó personalmente en Android; también API aislada |
| P04 Clientes con Bearer | Listado Android tras restauración; cabecera probada en Jest y acceso autorizado en API |
| P05 logout borra y vuelve a login | Android: cierre autorizado y nueva recarga no recupera acceso |
| P06 sin Authorization → 401 | API real temporal para clientes, reservas y auth/me |
| P07 inválido/vencido | JWT expirado real rechazado; temporizador/401/reanudación/carreras en Jest; no se esperó el vencimiento en Android |
| P08 variables públicas no admiten secretos | URL pública solamente; explicación en defensa; no certifica examen oral |
| N09 dependencia faltante | Instalada con Expo, compatibilidad/tipos/exportación aprobados; no se desinstaló para forzar el fallo |
| N10 siempre 401 | Casos 401 y Bearer cubiertos; no se alteró el secreto del servidor habitual |
| N11 acceso sin login | Guardia en Jest y Android; backend rechaza solicitudes anónimas |
| N12 falla nativa de almacenamiento | Lectura/escritura/borrado fallidos simulados con recuperación; persistencia/logout nativos positivos comprobados. No se provocó una falla real del almacén Android |

Los casos simulados no sustituyen la evidencia Android. Las escrituras completas de clientes/reservas de guías 09–10 siguen pendientes de recorrido nativo autorizado; sí están probadas por HTTP real y pruebas de pantallas. Cliente sigue sin versión de concurrencia (P08 de guía 09 pendiente). No hay una promesa de “todas las pruebas posibles”.

### Reproducir

Desde mobile/: `npm.cmd ci`, `npm.cmd run typecheck`, `npm.cmd test -- --silent`, `npm.cmd run export:android`. Iniciar Metro con `npm.cmd start -- --localhost --port 8093` sólo si no existe otra instancia. Abrir la app → Datos reales. Backend en 8080; Android usa `http://10.0.2.2:8080/api`. Cada compañero usa su cuenta propia; nunca compartir tokens ni capturas de contraseñas.

Desde raíz: `powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/verify-mobile-clientes.ps1 -Scenario sesion`. Repetir con `clientes` y `reservas` para los otros recorridos. El script crea su propia base en puerto temporal y la apaga. No ejecutar los scripts Node sueltos contra datos habituales.

Evidencia local de API: carpetas temporales `gastro-mobile11-35e5685d677845e6b1e19c476ed0d4e3`, `gastro-mobile09-df434ff223444527ba61ab132f7e3670` y `gastro-mobile10-1f831fc6f2bc48d48e75b46e85368620` bajo `%TEMP%`.

## Ocho respuestas sencillas para la defensa

1. **¿Qué pasa si entro sin sesión?** La guardia de Datos reales me manda al login. No monta las pantallas privadas. Aunque quitara esa guardia, el backend seguiría pidiendo un token válido.
2. **¿Qué pasa si escribo mal la contraseña?** El formulario envía correo y contraseña al backend. El backend responde 401; se muestra el error y no se guarda una sesión. La app no decide si la contraseña es correcta.
3. **¿Qué pasa cuando ingreso bien?** El backend entrega un token temporal. Android lo guarda con SecureStore; recién entonces se abre el área permitida. No guardamos la contraseña.
4. **¿Cómo carga Clientes?** El servicio manda el token en Authorization: Bearer. Spring comprueba identidad y permiso y consulta PostgreSQL. La pantalla muestra los clientes que devuelve, no los ejemplos locales.
5. **¿Cerrar sesión es volver a Inicio?** No. Cerrar sesión borra el acceso seguro y limpia la sesión en memoria. Volver a Inicio sólo cambia de pantalla. Al recargar después de cerrar sesión, vuelve a pedir login.
6. **¿Para qué probar sin token fuera de la app?** Para demostrar que protege el backend, no sólo un botón. GET /api/clientes sin token responde 401. Con una cuenta válida pero sin permiso responde 403.
7. **¿Qué sucede cuando vence?** La app deja de permitir acceso y pide otro login; el servidor también rechaza el JWT vencido. No renovamos ni alargamos el token por nuestra cuenta.
8. **¿Puedo guardar una clave en EXPO_PUBLIC_API_URL?** No. Las variables EXPO_PUBLIC_ quedan dentro de la app distribuida. Sólo ponemos la dirección del servidor. La clave que firma los tokens permanece en el backend.

## Respaldo y límites

- Respaldo previo: `C:/Users/antel/Documents/Respaldos/GastroReserva_Guia10_Completa_2026-11-27/mobile`, verificado antes de editar: 145 archivos de proyecto sin diferencias; incluye dependencias del cierre previo.
- Respaldo final: `C:/Users/antel/Documents/Respaldos/GastroReserva_Guia11_Completa_2026-11-27/mobile`. Copia completa de 39.949 archivos, incluidas dependencias, sin errores; los 151 archivos de proyecto se compararon por contenido y no presentan diferencias.
- HTTP permitido sólo en este laboratorio local. Publicación requiere HTTPS y revisión de seguridad. No se agrega refresh token, IAM externo, biometría, revocación remota de JWT ni sesión sin conexión.
- Logout borra la copia local: un JWT copiado antes continúa sujeto a su vencimiento/estado de cuenta en el backend, no a una lista de revocación inexistente.
- SecureStore se usa para Android; no hay fallback a localStorage/AsyncStorage. En web, la práctica local/diagnóstico siguen siendo utilizables, pero este login seguro requiere plataforma nativa compatible. iOS no verificado.
- Se mantienen los seis avisos de dependencias ya presentes (tres moderados y tres altos). No se aplicaron cambios mayores forzados. Compatibilidad y compilación no equivalen a auditoría de seguridad aprobada.
- Sin cambios Java, SQL, API, datos habituales, frontend, Docker, CI, despliegue, IA, commits ni push. La app final cliente/mesero continúa pendiente.

Referencia técnica: [Expo SecureStore](https://docs.expo.dev/versions/latest/sdk/securestore/). La versión instalada se elige según el SDK del proyecto, no copiando la versión más reciente de la web.
