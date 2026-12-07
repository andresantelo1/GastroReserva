# Guía 08 — HTTP y diagnóstico real de GastroReserva

Fecha: 2026-11-27. Adaptación de `GUIA_08_PARKFLOW360_REHECHA.pdf` entregada por el docente. Continúa el mismo proyecto Expo, sin instalar paquetes ni reemplazar el backend existente.

**Evidencia posterior:** el usuario aportó una captura del Pixel 8 con `http://10.0.2.2:8080/api/health` y **HTTP 200 — GastroReserva API funcionando**. Se verifica la conexión Android del caso P03; no demuestra acceso a PostgreSQL ni los casos negativos nativos. Se conserva en [salud-android-usuario.png](evidencias/guia-08/salud-android-usuario.png). El resto de este documento describe la etapa 08; la siguiente [guía 09](guia-09.md) añade clientes remotos y acceso separado.

## Qué cambia y qué no

Inicio → **Diagnóstico del backend** → **Probar GET /health** consulta Spring Boot. La pantalla presenta URL efectiva, espera, respuesta, errores y reintento. La consulta se cancela al salir y evita pulsaciones duplicadas.

Clientes y reservas siguen **en memoria**, con sus reglas, auditoría local e indicadores de guía 07. No se conectan todavía a los endpoints de negocio ni se usan semillas como respuesta de respaldo ante errores de red. No hay login móvil, persistencia, APK propia ni despliegue.

## Diferencia importante con ParkFlow360

El contrato comprobado en [HealthController.java](../../src/main/java/com/example/gastroreservabackend1/HealthController.java) y por HTTP es:

```text
GET /api/health
200
Content-Type: text/plain; charset=UTF-8
GastroReserva API funcionando
```

No devuelve `{status: 'UP', application: 'parkflow-backend-aula'}`. `healthService.ts` lee texto y comprueba el estado y mensaje real; HTML, vacío u otro servicio no se muestran como salud correcta. No se modifica Java sólo para parecerse al ejemplo.

**Este endpoint no consulta PostgreSQL.** Un 200 confirma que la API responde, no la disponibilidad de la base ni el funcionamiento de reservas. El arranque del backend utiliza su configuración habitual, pero eso tampoco es una comprobación continua de la base.

La seguridad sigue activa: `/api/health` ya es público; los recursos de negocio conservan JWT y permisos. GET real `/api/clientes` sin token devolvió **401**. No se agrega `PARKFLOW_AUTH_REQUIRED=false`, no se abre `/api/clientes` ni se cambia CORS. La integración posterior debe respetar esos permisos.

## Archivos y responsabilidades

| Archivo | Responsabilidad |
|---|---|
| [apiClient.ts](../src/infra/http/apiClient.ts) | URL, fetch, headers, espera de 10 s, cancelación y clasificación de fallos. |
| [healthService.ts](../src/infra/http/healthService.ts) | GET público en texto; verifica el contrato real. |
| [diagnostico.tsx](../src/app/diagnostico.tsx) | Pulsación, estados de pantalla, reintento y limpieza al salir. |
| [index.tsx](../src/app/index.tsx), [_layout.tsx](../src/app/_layout.tsx), [ayuda.tsx](../src/app/ayuda.tsx) | Accesos, registro de ruta y límites de la práctica. Se preserva el proveedor. |
| [.env.example](../.env.example) | Plantilla pública para preparar la URL en cada equipo. |
| [apiClient.test.ts](../__tests__/apiClient.test.ts), [diagnostico.test.tsx](../__tests__/diagnostico.test.tsx) | Éxitos, errores, espera, doble envío, recuperación y cancelación. |

`apiRequest<T>` sirve para JSON; `apiTextRequest` para el texto de salud y su estado real. `jsonBody` prepara contenido JSON, pero no se usa para escribir datos en esta guía. El genérico TypeScript no valida datos descargados: cada servicio debe comprobar su contrato.

`ApiError.kind` distingue `http`, `red`, `timeout`, `formato`, `cancelado` y `configuracion`. `status` contiene el código recibido o `null` cuando no hay una respuesta HTTP. Un 404 con HTML conserva 404; no se convierte artificialmente en 502. Una respuesta exitosa con JSON mal formado produce error de formato. 204/205 sin cuerpo se aceptan. `finally` limpia temporizador y listener también al fallar.

## Configuración y demostración

1. Arrancar el backend existente desde IntelliJ con sus variables privadas. No se necesita Docker para este incremento.
2. En PowerShell consultar `Invoke-RestMethod http://localhost:8080/api/health`: debe salir el mensaje anterior.
3. En `mobile/`, copiar `.env.example` a `.env` si no existe. En este equipo ya se creó con una sola variable:

   ```dotenv
   EXPO_PUBLIC_API_URL=http://10.0.2.2:8080/api
   ```

4. Encender Pixel 8 y abrir el proyecto Expo. Si Metro ya está en 8093, reutilizarlo; no iniciar una segunda instancia. Si está apagado: `npm.cmd run android -- --localhost --port 8093` desde `mobile/`.
5. Hacer una recarga completa después de cambiar `.env`. En Inicio abrir **Diagnóstico del backend** y pulsar **Probar GET /health**. Resultado esperado: **HTTP 200 — GastroReserva API funcionando**.
6. Para la prueba negativa, detener personalmente el backend de IntelliJ, pulsar otra vez y comprobar el mensaje de conexión/timeout. Volver a arrancarlo y reintentar. No se requiere borrar datos ni desactivar firewall.
7. Para probar URL incorrecta, guardar la URL correcta, cambiar temporalmente el puerto en `.env` por uno sin servicio, recargar y comprobar el error. Restaurar la URL y recargar. No confundir este ejercicio con un error JSON.

`10.0.2.2` alcanza la PC desde Android Emulator. `localhost` dentro del teléfono es el teléfono; en Windows es Windows. El reenvío ADB de Metro 8093 sólo sirve el código Expo, no reemplaza la URL de Spring Boot 8080. Un teléfono físico requiere una dirección accesible en su red o HTTPS.

`.env` está ignorado por Git. **EXPO_PUBLIC no es secreto:** Expo incrusta esos valores en el código compilado. Nunca poner allí contraseña PostgreSQL, JWT_SECRET, claves privadas ni contraseña administrativa. El respaldo local sólo incluye la URL pública.

La vista React Native Web no usa el alias del emulador: necesita una URL de host y un origen autorizado por CORS. No se alteró esa configuración para esta guía. HTTP local es para el laboratorio en Expo Go; una app distribuida debe usar HTTPS y revisar su configuración nativa. No se certifica una APK ni iOS.

## Verificación y aceptación honesta

- `npm.cmd run typecheck`: correcto.
- `npm.cmd test -- --silent`: **199 pruebas en 18 suites**, incluyendo las 167 previas; 32 casos nuevos de cliente HTTP/diagnóstico. Fetch simulado: no equivalen a una llamada desde Android.
- `npm.cmd run export:android`: correcto, 1.270 módulos y bundle de 2,7 MB. Genera bundle, no APK.
- Windows real: antes del arranque, conexión rechazada en 8080. El usuario inició IntelliJ y luego se comprobó **200**, tipo texto y mensaje contractual. No se detuvo su backend ni se escribieron datos.
- Android: Pixel 8 completó arranque (`sys.boot_completed=1`) y apertura de Expo Go (`Status: ok`). La captura falló dos veces con `encode capture bitmap failed: window crop is outside captured monitor`. **Prueba visual del botón y resultado real en Android pendiente**; se pidió al usuario acomodar la ventana o enviar captura. Abrir Expo no prueba la llamada HTTP.
- Reintento después de que el usuario acomodó la ventana: se pudo ver Inicio, pero Expo estaba congelado en “Refreshing” y Android mostró “Expo Go isn't responding”. El cierre de Expo no terminó. Se reinició el mismo AVD sin borrar datos; Android completó arranque y Expo abrió, pero la ventana volvió a su posición fuera del monitor. Metro respondió 200. No se llegó a pulsar el diagnóstico ni se atribuye todavía el bloqueo al código de la app. Se necesita acomodar nuevamente la ventana; no se repitieron pruebas automáticas porque no cambió código.

| Caso docente adaptado | Evidencia / estado |
|---|---|
| P01 URL `.env` visible | Archivo creado y prueba de pantalla aprobada; lectura visual Android pendiente. |
| P02 salud Windows | 200 real con texto GastroReserva; no se inventa UP ni estado PostgreSQL. |
| P03 salud desde Android | Verificado posteriormente mediante captura enviada por el usuario: URL 10.0.2.2:8080/api/health y HTTP 200 contractual. |
| P04 backend apagado | Rechazo real desde Windows antes del arranque; red/timeout y pantalla probados con mocks. Falta ejercicio nativo. |
| P05 corregir URL/reintentar | Recuperación de pantalla probada con mocks; ciclo `.env` en Android pendiente. |
| P06 limpieza `finally` | Pruebas de timers/listeners, éxito, error, timeout y cancelación aprobadas. |
| P07 404 frente a red | Tests distinguen HTTP real del mock y ausencia de respuesta; explicación abajo. |
| N08 localhost Android | Alias 10.0.2.2 verificado en captura del usuario; no se usa localhost como dirección del backend dentro del emulador. |
| N09 conexión rechazada | Observada desde Windows; UI y reintento probados automáticamente. |
| N10 HTML/JSON incorrecto | Formato y estado diferenciados, sin mostrar HTML como éxito; tests aprobados. |
| N11 PC funciona/móvil falla | Ventana fuera de pantalla impide observar Android; no se modificó firewall ni seguridad para ocultarlo. |

Las pruebas no requieren credenciales. El primer chequeo detectó el uso de un global Node no tipado y dos tests que esperaban el Promise del botón antes de resolverlo: se usó `globalThis` y el evento inicia la operación manejada sin devolver ese Promise. Se repitieron tipos y toda la suite. No se eliminaron aserciones para aprobar.

No se ejecutó Maven porque no se modificaron Java, SQL, permisos ni contratos. No se repite como nueva evidencia la suite backend histórica.

## Adaptación al proyecto y trazabilidad

- Padre: Cliente, PK `id`, nombre/email/teléfono; administración en `/api/clientes` (ADMINISTRADOR/HOST), perfil propio en `/api/clientes/me` (CLIENTE).
- Hija: Reserva, PK `id`, FK `clienteId`; creación operativa `/api/reservas/operativas`, propia `/api/reservas` sin elegir cliente ajeno. Corrección limitada y cancelación siguen los contratos de [guía 06](guia-06.md).
- Los tres positivos y negativos de relación, capacidad y estado de guía 06 siguen probados, incluyendo cliente inexistente/inactivo. El diagnóstico no sustituye esas reglas ni prueba persistencia de la relación.
- Flujo actual del botón: pantalla → healthService → apiClient → HTTP → HealthController → texto → pantalla. **No pasa por Repository/SQL**, porque salud no lee la base.
- Flujo de formularios actual: evento → validación → Context/reducer → memoria → pantallas. El futuro flujo conectado añadirá servicio HTTP, autorización, DTO, servicio backend y persistencia; todavía no existe en móvil.
- RNF-01/RNF-04/RNF-07 y BT-06 avanzan como infraestructura de integración. RF-02 aporta carga/error/reintento, sin dar RF-05/RF-08 móviles por conectados. RNF-10 y HU-13 siguen parciales. RN-01 a RN-08 no cambian: backend autoridad final.

## Siete respuestas cortas para defender la guía

1. **¿Para qué es `.env`?** Para guardar la dirección del backend en un solo lugar. La pantalla muestra la dirección usada. No guarda contraseñas.
2. **¿Qué pruebo desde Windows?** Que Spring Boot responde en mi computadora. Espero el mensaje “GastroReserva API funcionando”.
3. **¿Qué pruebo desde Android?** Que el teléfono llega a la computadora. Toco el botón y espero HTTP 200 y el mismo mensaje.
4. **¿Qué pasa si apago el servidor?** Aparece un error de conexión o espera. La app permite probar otra vez.
5. **¿Cómo arreglo una URL incorrecta?** Corrijo `.env`, recargo y vuelvo a probar. Comparo la dirección visible con el servidor encendido.
6. **¿Para qué es `finally`?** Para limpiar la espera aunque la consulta haya fallado. Al salir también se cancela la consulta.
7. **¿Es igual 404 a falta de conexión?** No. Con 404 el servidor contestó que no encontró la ruta. Sin conexión no hubo respuesta HTTP.

## Respaldo y siguiente etapa

Antes de editar se verificó la copia final de guía 07 en `C:/Users/antel/Documents/Respaldos/GastroReserva_Guia07_Completa_2026-11-27/mobile`: **97 archivos** de fuentes, pruebas, documentación y configuraciones comparados sin diferencias. Se reutilizó como respaldo previo, sin sobrescribirla.

Respaldo final: `C:/Users/antel/Documents/Respaldos/GastroReserva_Guia08_Completa_2026-11-27/mobile`. “Completa” describe la copia de la carpeta, no una certificación del recorrido Android pendiente. No sobrescribe las etapas anteriores.

La próxima guía es la 09, cuando la entregue el usuario. Mantener pendientes explícitos de emulador, autenticación y CRUD remoto. No adelantar cambios de seguridad, Docker, CI, IA, publicación ni push.

Referencias: [red en React Native](https://reactnative.dev/docs/network), [variables públicas Expo](https://docs.expo.dev/guides/environment-variables/). No se actualizaron paquetes ni se resolvieron los avisos de dependencias registrados en guía 03.
