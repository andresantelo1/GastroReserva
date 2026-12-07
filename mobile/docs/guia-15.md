# Guía 15 — preparación de APK/AAB y defensa

**Actualización (2026-12-06):** el usuario creó su cuenta/proyecto en Expo, proporcionó el ID e inició sesión personalmente. La app está vinculada a `@aantelos-team/andres-antelo`, ID `4b257628-e304-4937-af76-bd3969cb5f26`. Después autorizó compilar: se envió únicamente el paquete móvil revisado, EAS generó la clave Android en su servicio y terminó correctamente el APK `preview-emulator`. Descarga, firma y configuración verificadas. **APK instalado en Pixel 8: arranque desde su ícono con Metro apagado y diagnóstico HTTP 200 comprobados. Recorrido autenticado pendiente**; no se publicó en tiendas. [Registro de compilación, instalación y SHA-256](build-apk-2026-12-06.md).

## Archivos

- `eas.json`: `preview` produce APK para pruebas con backend HTTPS; `production` produce AAB para tienda. Perfil adicional `preview-emulator`: APK exclusivamente para Android Emulator en esta PC, con `http://10.0.2.2:8080/api`.
- `app.json`: identificador propuesto `com.andresantelo1.gastroreserva.mobile`, versión 1.0.0 / versionCode 1. Es una elección para este proyecto, no prueba de disponibilidad en una tienda. El perfil emulador usa el sufijo `.demo` para distinguirlo.
- `app.config.js` conserva Router, fuentes, SQLite, SecureStore y selector de imágenes. Desactiva audio y permisos amplios de biblioteca. `expo-build-properties` permite HTTP sólo en desarrollo/emulador; preview/producción exigen HTTPS.
- `config/build-target.cjs`: impide compilar para compartir con URL de emulador, localhost, IP o dominio de ejemplo. Rechaza credenciales y parámetros en URL, y nombres de variables públicas que parecen secretos. No verifica DNS/TLS ni disponibilidad del servidor: hay que probarlos.
- `../.easignore` (raíz Git): permite enviar sólo `mobile/` y excluye dependencias, entornos locales, claves, documentación, pruebas y evidencias. También excluye `.git`, backend, web y archivos generados. EAS toma esta raíz, no el `.easignore` anidado. `mobile/.easignore` sirve si se extrae la app a un repositorio independiente. `EXPO_PUBLIC_API_URL` sí es pública y queda en el bundle.
- `scripts/verificar_entrega.ps1`: comprueba dependencias, tipos, Jest, Vitest, Doctor, versiones y configuración; detiene ejecución ante cada salida no cero. `-ExportAndroid` agrega el bundle. No hace login/build remoto.
- `ENTREGA_FINAL.md`: índice, datos pendientes y guion de defensa. `CONTROL_QA.md`: evidencia y límites.

## APK generado y cómo repetir la compilación

Ya existe un primer APK verificado en `output/apk/GastroReserva-emulador-5e617830.apk`, desde la raíz del repositorio. No hace falta compilar de nuevo para instalarlo. También está disponible en el [build terminado de Expo](https://expo.dev/accounts/aantelos-team/projects/andres-antelo/builds/5e617830-446a-47e6-b64a-4348bc9bcb81). Usa el backend de esta PC desde el emulador; no es la versión para compartir con teléfonos físicos. Los pasos siguientes sirven para futuras compilaciones, que pueden consumir cuota.

1. Cuenta [Expo](https://expo.dev/signup): ya creada por el usuario. No compartir contraseña ni códigos.
2. Abrir una terminal **dentro de mobile/** y ejecutar `npx eas-cli@latest whoami`. El acceso en esta PC ya se comprobó; si expiró, ejecutar `npx eas-cli@latest login` y completarlo personalmente.
3. Ejecutar `npx eas-cli@latest project:info`: debe mostrar `@aantelos-team/andres-antelo` y el ID registrado arriba. La vinculación y `eas.json` ya están preparados: no crear otro proyecto ni sobrescribir los tres perfiles, plugins o identificador. Cada compañero necesita permisos en ese proyecto o configurar el suyo explícitamente; clonar el código no concede acceso a Expo.
4. Ejecutar `powershell -ExecutionPolicy Bypass -File scripts/verificar_entrega.ps1 -ExportAndroid`. Revisar también `npm audit`; las alertas conocidas no equivalen a una auditoría de producción aprobada.
5. **Primera prueba en este emulador:** `npx eas-cli@latest build -p android --profile preview-emulator`. Requiere la cuenta y puede consumir cuota/tiempo del servicio; revisar sus condiciones antes de confirmar. Durante el build la PC no necesita exponer PostgreSQL. Al probar el APK, el backend local debe estar encendido.
6. Esperar éxito real de EAS, descargar el APK y autorizar personalmente su instalación en el emulador. Abrirlo **sin Metro/Expo Go** y probar login, CRUD, SQLite, errores y foto. La instalación nueva tiene su propio almacenamiento: no hereda la sesión de Expo Go.
7. **Para compañeros con teléfono físico:** desplegar primero Spring Boot con PostgreSQL y almacenamiento persistente privado; usar un dominio HTTPS real. Configurar `EXPO_PUBLIC_API_URL=https://TU_DOMINIO_REAL/api` en el entorno `preview` de Expo (el texto de ejemplo se sustituye). En la misma terminal PowerShell, definir también `$env:EXPO_PUBLIC_API_URL='https://TU_DOMINIO_REAL/api'` con esa URL real, para que la lectura local de la configuración no use el `.env` del emulador. Luego `npx eas-cli@latest build -p android --profile preview`.
8. **Tienda:** sólo cuando el proyecto esté listo y se haya revisado privacidad, datos y permisos, configurar entorno `production` y generar `npx eas-cli@latest build -p android --profile production`. El AAB se entrega a la tienda; **no** se instala como un APK. Se requiere cuenta de distribución y políticas, y aumentar versionCode para nuevas entregas. No se ejecutó este paso.

No introducir usuario/password PostgreSQL, JWT_SECRET ni contraseña administrativa en Expo. La app habla HTTP con Spring; nunca se conecta directamente a PostgreSQL. No abrir 5432 a Internet para que funcione el móvil.

Antes de confirmar una subida, ejecutar desde `mobile/` `npx eas-cli@latest build:inspect -p android -e preview-emulator -s archive -o RUTA_NUEVA_DE_REVISION`, usando una carpeta nueva fuera del repositorio. Debe contener sólo `mobile/`, sin `.git`, `.env`, claves, datos privados, backend ni web. No usar `--force` sobre carpetas existentes. Conservar las exclusiones del `.easignore` de la raíz Git. Cerrar la terminal elimina las variables temporales del paso 7; no hace falta modificar ni compartir el `.env` personal. Para producción se configura la URL real tanto en el entorno `production` de Expo como en la terminal que inicia esa compilación.

## Aceptación

| Caso | Estado |
|---|---|
| P01 perfiles APK/AAB | Configurados y probados |
| P02 URL según destino | Desarrollo/emulador disponible; HTTPS externo pendiente, compilación de distribución bloqueada si falta |
| P03 verificador | Preparado; ejecución final registrada en CONTROL_QA |
| P04 package | Declarado y validado; disponibilidad en tienda no comprobada |
| P05 asociación EAS | Confirmada por CLI contra el proyecto proporcionado; configuración dinámica conserva ID/owner/slug |
| P06 build remoto | FINISHED; APK descargado, firma v2, package, bundle y URL local verificados |
| P07 instalar sin Metro | Instalado y abierto desde su ícono con Metro apagado; diagnóstico HTTP 200. Recorrido autenticado pendiente |
| P08 Cliente con dos Reservas y rechazo | Pruebas existentes de relación y solapamiento; demostración presencial según guion |
| P09 JWT/409 | SecureStore y versión probados; respuestas abajo |
| N10 URL local en teléfono | Guard de build y perfil separado; manualmente elegir destino correcto |
| N11 login / N12 package | Acceso y disponibilidad deben confirmarse personalmente antes de publicar |
| N13 dependencias | Doctor, instalación compatible, exportación y compilación nativa EAS correctos; no sustituyen probar todos los flujos del APK |

## Nueve respuestas sencillas

1. **APK y AAB:** el APK se instala para probar; el AAB es el paquete para la tienda.
2. **URL:** 10.0.2.2 permite al emulador llegar a mi PC, no sirve para el teléfono de un compañero. Ahí necesito backend accesible por HTTPS.
3. **Verificador:** revisa las piezas antes de gastar tiempo en una compilación; si falla, se corrige antes de seguir.
4. **Package:** es el identificador de Android, distinto del nombre visible.
5. **EAS configure:** vincula la app con mi cuenta/proyecto de Expo. No crea un backend.
6. **Build:** Expo compila el instalable; sólo está listo cuando el servicio termina bien.
7. **Sin Metro:** un APK lleva su código incluido. Los datos reales todavía necesitan el backend.
8. **Relación:** un cliente tiene varias reservas. Dos reservas activas de la misma mesa con horarios cruzados se rechazan; no tenemos placas de vehículos.
9. **Seguridad y conflicto:** SecureStore guarda el token, Spring revisa rol/actividad y un 409 exige consultar la versión actual, no pisar el cambio ajeno.

Referencias: [configuración EAS](https://docs.expo.dev/build/eas-json/), [primer build](https://docs.expo.dev/build/setup/). Esta preparación no completa por sí sola la experiencia final cliente/mesero ni las partes aplazadas del PA-03.
