# GastroReserva Wi-Fi — APK para un teléfono Android real

Fecha: 2026-12-06. Versión **1.1.1 / código 3**, perfil `preview-lan`.

## Uso

1. Conectar el celular al Wi-Fi del mismo router que la computadora. La PC puede estar conectada por cable; mantenerla encendida y sin suspensión.
2. Iniciar PostgreSQL y GastroReserva desde IntelliJ como siempre. No abrir PostgreSQL al celular ni modificar las credenciales del backend.
3. En el navegador del celular, abrir `http://192.168.0.143:8080/api/health`. Debe mostrar **GastroReserva API funcionando**. Si no responde, revisar red, backend, dirección y reglas de Windows antes de intentar el login. No desactivar el firewall.
4. Instalar el APK Wi-Fi cuya descarga y huella se registran abajo. Abrir **GastroReserva Wi-Fi**, crear una cuenta ficticia de CLIENTE e iniciar sesión; ADMINISTRADOR abre el área operativa, no la experiencia de cliente. No se necesita Expo Go ni Metro.
5. Configurar desde la web las zonas, mesas, turnos y productos si aún no existen. Desde el celular: reservar, consultar/cancelar reservas propias, carta, perfil, opiniones tras visita finalizada y avisos. El backend sigue aplicando todas las reglas y permisos.

Es una prueba **HTTP sin cifrado** en una red de confianza: sólo cuentas/datos ficticios y contraseñas que no se usen en otros servicios. No compartir esta versión como app de producción. Para Internet se mantienen los perfiles HTTPS `preview` y `production`.

La dirección está incluida en el APK. Si la PC cambia de IP o de red, esta versión dejará de conectar: comprobar la nueva dirección, actualizar únicamente `build.preview-lan.env.EXPO_PUBLIC_API_URL` en `mobile/eas.json` y generar otra versión. Opcionalmente el dueño del router puede mantener una asignación estable; no se modificó el router ni la IP del sistema en esta tarea.

## Evidencia de red

- Interfaz activa: Ethernet, dirección **192.168.0.143**, router 192.168.0.1. Wi-Fi de la PC desconectado; se descartó su dirección antigua 192.168.0.137.
- Spring escucha en 8080; GET salud por la dirección Ethernet responde HTTP 200 desde Windows.
- **El usuario confirmó desde su celular: “me sale gastro reserva api funcionando”.** Esto verifica alcance celular → backend; no prueba por sí solo PostgreSQL ni login/reservas.
- **Confirmación posterior del usuario:** “ya pude solicitar la reserva y todo eso”. Verifica, según su reporte, uso autenticado y solicitud de reserva desde la app física. No se presenta como comprobación de todos los flujos, permisos o errores nativos.
- Se consultaron reglas existentes para Java: TCP/UDP `Allow`, perfil Public. No se crearon, eliminaron ni modificaron reglas, perfiles de red o permisos. El aviso inicial de que bloqueaban Java fue corregido al interpretar los valores como texto.
- No se habilitó 5432, no hubo reenvío de puertos en router y no se publicó el backend en Internet.

## Configuración, alcance y pruebas

- RNF-10 / RF-01 y funciones móviles existentes: se agrega un destino de compilación LAN para consumir los mismos contratos. RN-01–RN-08, backend, PostgreSQL, frontend y permisos de negocio sin cambios. No hay nueva migración ni ejecución Maven en este incremento de empaquetado.
- `lan` requiere URL explícita con IPv4 privada RFC1918; rechaza localhost, IP pública y alias de emulador. Prohíbe credenciales/query/hash y secretos en `EXPO_PUBLIC_*`. `preview` y `production` siguen exigiendo dominio HTTPS; no se relajó su validación.
- Nombre de prueba **GastroReserva Wi-Fi**, package compartido con la demo `com.andresantelo1.gastroreserva.mobile.demo`. Si se instala donde ya existe la demo anterior, la actualiza y reemplaza su destino de backend. Se reutiliza la firma remota; no se crea otra cuenta/proyecto ni se copia la clave.
- TypeScript correcto; **437 Jest / 32 suites + 61 Vitest / 3 archivos**. Los 25 casos nuevos cubren LAN válida/inválida, ausencia de URL, perfiles y protección de producción.
- Introspección Android: nombre, package, versión, URL y `usesCleartextTraffic=true` para LAN. Export Android correcto, 1359 módulos. El bundle y la introspección no sustituyen verificar el APK final.
- Paquete EAS final: **109 archivos / 1 219 292 bytes**, fuentes comparadas por SHA-256. Sólo móvil; excluidos backend, web, `.env`, claves, tests/docs, `dist`/`dist-lan` y datos. Subida 663 KB. Copia inspeccionada: `C:/Users/antel/AppData/Local/Temp/gastro-eas-lan-final-20261206`.

## APK verificado y descarga

- [Descargar APK Wi-Fi desde GitHub](https://github.com/andresantelo1/GastroReserva/releases/download/v1.1.1-wifi/GastroReserva-WiFi-1.1.1.apk). [Release `v1.1.1-wifi`](https://github.com/andresantelo1/GastroReserva/releases/tag/v1.1.1-wifi); adjunta también `SHA256SUMS.txt`. Es el mismo binario Expo verificado abajo, sin recompilar ni cambiar su firma. El ZIP del código no incluye el APK.
- [Compilación Expo](https://expo.dev/accounts/aantelos-team/projects/andres-antelo/builds/ea14b1bb-c4ec-43ef-94cb-a0a264b28de7).
- **FINISHED**, sin error: inicio 20:21:01 y fin 20:33:47 del 2026-12-06 (America/La_Paz), aproximadamente 13 minutos.
- [Descargar APK Wi-Fi desde Expo](https://expo.dev/artifacts/eas/Ca84C9fN0lGOnBHl9kKWtDi85IfZ3lS7N13cibhOVbg.apk). Copia local en `output/apk/GastroReserva-WiFi-1.1.1-ea14b1bb.apk` desde la raíz, **104 336 518 bytes**, excluida de Git.
- SHA-256: `9f9b3b9c029b5af4d1f8090cd4c88a02b4160df142fba6e326102dbed8692abe`.
- Firma APK v2 correcta; certificado SHA-256 `be5809aebcc17356578b448b74f8e0b594478fb43d8aa1e1321eb9382925b711`, igual al APK anterior.
- Manifiesto real: **GastroReserva Wi-Fi**, package `.demo`, versión **1.1.1 / código 3**, minSdk 24 / target 36; incluye ARM64/ARMv7 para teléfono y x86/x86_64. HTTP local habilitado. Sin permisos de micrófono ni lectura amplia de fotos/video.
- Bundle `assets/index.android.bundle` incluido y dirección `http://192.168.0.143:8080/api` verificada dentro del APK descargado. No necesita Metro ni Expo Go.
- El usuario confirmó solicitud de reserva desde el celular físico. El recorrido integral y los casos negativos de cliente/mesero siguen pendientes; no se confunden con la salud ni con las pruebas automáticas.

Para repetir, dentro de `mobile/`, con la URL correcta tanto en `eas.json` como en la terminal que inicia el build:

```powershell
$env:APP_BUILD_TARGET = 'lan'
$env:EXPO_PUBLIC_API_URL = 'http://192.168.0.143:8080/api'
npx eas-cli@latest build -p android --profile preview-lan
```

No introducir contraseñas del backend ni `JWT_SECRET` en Expo o en variables `EXPO_PUBLIC_*`. Las credenciales de Expo son distintas de la cuenta CLIENTE.
