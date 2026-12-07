# GastroReserva Mobile — cliente, mesero y laboratorio

**Teléfono físico por Wi-Fi, 2026-12-06:** [descargar APK 1.1.1 desde GitHub](https://github.com/andresantelo1/GastroReserva/releases/download/v1.1.1-wifi/GastroReserva-WiFi-1.1.1.apk); [instalación, huella y límites](docs/wifi-local.md). El usuario confirmó que pudo solicitar una reserva desde su celular conectado al backend `192.168.0.143:8080`. APK `preview-lan` generado y verificado, separado de los perfiles HTTPS. El recorrido físico integral aún no está certificado. Mantener backend/PC encendidos y ambos equipos en el mismo router. Sólo demostración HTTP con cuentas ficticias.

**Etapa actual, 2026-12-06:** implementadas las experiencias **CLIENTE** (registro, reservas propias, carta, perfil, opiniones y avisos) y **MESERO** (atención, pedidos y cierre de visita). El inicio permite entrar o crear una cuenta de cliente; el rol determina las pantallas. La administración continúa en la web. Las guías se conservan en **Prácticas del equipo**, sin mezclar sus datos de ejemplo con las reservas reales.

Ver [funciones, recorrido y evidencia actual](docs/cliente-mesero-2026-12-06.md): **437 Jest + 36 Vitest**, TypeScript y export Android correctos; **67 solicitudes reales** con los adaptadores móviles contra PostgreSQL temporal. Backend: 145 pruebas; web: 136. APK **1.1.0 / código 2 compilado, verificado e instalado como actualización en Pixel 8**; el anterior 1.0.0 sólo contiene el laboratorio. Abrir GastroReserva Mobile desde su ícono, crear cuenta de cliente e iniciar sesión; no usar el administrador para probar la experiencia CLIENTE. El recorrido autenticado completo del nuevo APK aún debe comprobarse. Un APK para emulador no equivale a una app publicada ni a un servidor disponible fuera de esta PC.

## Historial de las guías

Las notas y conteos siguientes corresponden a las etapas académicas anteriores. [Entrega del laboratorio](ENTREGA_FINAL.md) y [matriz QA](CONTROL_QA.md).

Para ver lo nuevo: iniciar backend actualizado (V11), abrir la app en Expo Go, entrar en **Datos reales → Cámara y fotos de reservas**. Sólo ADMINISTRADOR/HOST. Elegir una reserva ficticia, Galería, revisar preview y pulsar Subir; confirmar con Consultar adjuntos. No se cambian los datos de la reserva. Para ejecutar todas las verificaciones locales desde esta carpeta: `powershell -ExecutionPolicy Bypass -File scripts/verificar_entrega.ps1 -ExportAndroid`.

Aplicación de práctica con **React Native + TypeScript + Expo**, adaptada a GastroReserva. Android Studio proporciona el teléfono virtual; el código se puede abrir en WebStorm o VS Code. No hay que crear un proyecto nuevo de Java/Kotlin.

## Qué está hecho

- Guía 12: **SQLite y cola de cambios manual** en Datos reales → Clientes sin conexión. Descarga, lectura local, edición pendiente, sincronización versionada y conservación de errores/409. **357 pruebas**, tipos y bundle Android correctos; 136 pruebas backend H2/PostgreSQL y 71 peticiones temporales. Requiere backend actualizado con V10. [Uso, pruebas, límites y ocho respuestas](docs/guia-12.md). Los conteos siguientes son históricos; la edición online previa sigue compatible, sin versión obligatoria.

- Guía 11: **sesión segura con SecureStore**, recuperación validada por el backend, expiración, login propio y cierre con borrado. **305 pruebas móviles**, tipos y exportación Android correctos; **101 peticiones API aisladas** (22 de seguridad y 79 de regresión de clientes/reservas). Android: login, recarga con sesión recuperada, consulta de clientes, logout y recarga sin acceso comprobados. También se repitieron 129 pruebas backend y 136 web, sin cambios en esos códigos. [Adaptación, aceptación y ocho respuestas](docs/guia-11.md).
- Guía 10: **reservas reales** vinculadas a clientes de PostgreSQL. Lista general/por cliente, ficha/historial, alta operativa, corrección sólo SOLICITADA con versión y cancelación confirmada sin borrado. **279 pruebas**, tipos/bundle Android correctos; **44 solicitudes reales** en base temporal, incluida persistencia tras reiniciar Spring. Android: agenda, ficha/historial, relación/filtro por cliente y carga del formulario comprobados; escrituras nativas completas pendientes. Respaldo de cierre completado. [Adaptación, aceptación y ocho respuestas](docs/guia-10.md).
- Guía 09: **Datos reales**, acceso ADMINISTRADOR/HOST y listado/alta/ficha/edición/baja lógica/reactivación de clientes en PostgreSQL. Separado de la práctica local. **241 pruebas**, tipos y bundle Android correctos; **35 peticiones reales** en base temporal aislada. Android: acceso ingresado por usuario, lista y ficha reales comprobados; escrituras nativas completas pendientes. El contrato Cliente no incluye control por versión: P08 no está cubierto. [Adaptación, aceptación y ocho respuestas](docs/guia-09.md).
- Guía 08: **Diagnóstico del backend** consulta GET `/api/health`, muestra la URL real, espera, errores y reintento. Respeta la respuesta de texto existente y mantiene JWT en los recursos de negocio. **199 pruebas en esa etapa**, tipos y bundle Android correctos. El usuario aportó posteriormente una captura de HTTP 200 real en Pixel 8; los casos nativos negativos siguen pendientes. [Configuración, aceptación y siete respuestas](docs/guia-08.md).
- Guía 07: reglas de dominio reutilizadas, contrato de repositorio y adaptador local de lectura de semillas, separado del CRUD editable. Hook de indicadores actuales: clientes, reservas, clientes sin reservas y reservas vigentes. [Adaptación, aceptación y siete respuestas](docs/guia-07.md). **167 pruebas**, tipos y exportación Android correctos; recorrido visual de esta etapa pendiente por cierre del emulador. Sin dependencias nuevas ni API.
- Guía 06: crear reservas **en memoria**, corregir cliente/observaciones sólo mientras estén SOLICITADAS y cancelar sin borrar el historial. Relación Cliente 1:N Reserva, capacidad/solapamiento locales, IDs estables y protección de clientes referenciados. [Adaptación, aceptación y defensa](docs/guia-06.md). 153 pruebas aprobadas, tipos y bundle Android correctos; alta/rechazo/corrección comprobados en Pixel 8.
- Guía 05: crear, editar y eliminar clientes **en memoria** con Context/useReducer. Cambios compartidos en listas, fichas, formulario de reserva y contadores. Correo único, confirmación y protección de cualquier cliente con reservas. [Adaptación, pruebas y defensa](docs/guia-05.md). 112 pruebas aprobadas; tipos y bundle Android correctos. Alta/edición/eliminación y rechazo por reservas comprobados en Pixel 8.
- Guía 04: formulario de reserva controlado, validación de campos/relaciones, teclado y confirmación **sin guardar**. [Pruebas, capturas y explicación](docs/guia-04.md). Verificado en Pixel 8; 93 pruebas aprobadas, tipos y exportación Android correctos. Sin nuevas dependencias.
- Inicio, listados y fichas independientes de Clientes/Reservas, Ayuda y ruta desconocida mediante Expo Router.
- Inicialmente cuatro clientes ficticios y cinco reservas, con relación `cliente.id → reserva.clienteId`; recargar restaura esos ejemplos.
- Navegación por ID, historial Atrás, regreso sin historial, mensajes vacíos/errores y nombre de respaldo si falta el cliente asociado.
- Componentes con props tipadas, colores compartidos, márgenes seguros y desplazamiento.
- Contadores calculados a partir de los datos, no números escritos dentro de las tarjetas.
- Pruebas automatizadas y exportación del código para Android.

**Esto no es todavía la aplicación final del cliente.** Datos reales gestiona clientes y reservas persistidos con permisos administrativos y sesión segura en Android. Fuera de esa sección, crear/corregir/cancelar sigue modificando ejemplos locales. En la app final cada cliente verá únicamente lo suyo y el backend aplicará los permisos. La gestión del restaurante seguirá en la web; este directorio remoto es un laboratorio académico.

La guía 03 quedó implementada y probada en el Pixel 8: **61 pruebas en esa etapa**, tipos/exportación Android correctos y doctor **21/21**. [Adaptación, aceptación A01–A16, capturas, bitácora y 28 respuestas](docs/guia-03.md). El respaldo completo previo a la guía 04 está en `C:/Users/antel/Documents/Respaldos/GastroReserva_AntesGuia04_2026-11-27/mobile`.

No se agregan vehículos de ParkFlow360, pagos ni facturas. Los estados de reserva conservan los seis valores de GastroReserva. Marta está inactiva pero conserva reservas históricas, igual que la baja lógica del proyecto.

## Preparar Android Studio

1. Abrir **Android Studio**. Completar el asistente inicial con instalación **Standard**. Revisar y aceptar personalmente las licencias si se está de acuerdo; esperar las descargas.
2. En la pantalla de bienvenida, abrir **More Actions → SDK Manager**. Si ya hay un proyecto abierto: **Settings → Languages & Frameworks → Android SDK**. Anotar la ruta exacta de **Android SDK Location**.
3. Comprobar que estén instalados Android SDK Platform-Tools, Android Emulator y una plataforma Android estable. Para estas guías se ejecutará Expo Go, no se compilará un proyecto nativo propio.
4. Abrir **More Actions → Virtual Device Manager / Device Manager**. Crear un teléfono, por ejemplo Pixel, descargar una imagen estable compatible/recomendada para el equipo y arrancarlo con ▶. Puede necesitar varios GB y virtualización habilitada.
5. En las **variables de entorno del usuario** de Windows, agregar `ANDROID_HOME` con la ruta exacta del SDK. Agregar a `Path` las carpetas `platform-tools` y `emulator` de ese SDK **sin borrar las entradas existentes**. Cerrar y volver a abrir la terminal y el editor.
6. Ejecutar `adb version` y `adb devices -l`. Con el teléfono virtual abierto debe aparecer una fila `emulator-… device`. Si está vacío o `offline`, todavía no está listo.

En este equipo quedó configurado el 2026-11-27 el SDK en `C:\Users\antel\AppData\Local\Android\Sdk`, con Platform-Tools 37.0.3 y Emulator 37.3.10. `ANDROID_HOME` y las dos entradas de `Path` se agregaron para el usuario, preservando las anteriores. Cada compañero debe usar la ruta que muestre su SDK Manager. No cambiamos el Java del backend ni las variables globales.

Se creó **Pixel 8**, nombre interno `Pixel_8`, con Android 17 / API 37.0 / Google Play x86_64. El primer arranque automático permaneció offline; un arranque con gráficos de compatibilidad terminó correctamente. Para repetir ese arranque cuando el teléfono esté **apagado**, abrir una terminal nueva y ejecutar:

```powershell
emulator -avd Pixel_8 -gpu software -no-snapshot-load -no-snapshot-save -no-boot-anim -camera-back none -camera-front none
```

Esto no borra datos del teléfono; evita cargar/guardar una instantánea de arranque y no usa cámaras. Se mantienen la aceleración de CPU y las protecciones de Windows. La configuración gráfica permanente del AVD sigue en Auto; todavía no se verificó un segundo arranque desde ▶. [Referencia oficial de gráficos del emulador](https://developer.android.com/studio/run/emulator-acceleration).

Referencia oficial: [configurar un emulador Android con Expo Go](https://docs.expo.dev/get-started/set-up-your-environment/?device=simulated&mode=expo-go&platform=android).

## Abrir la app

En PowerShell, entrar a esta carpeta (cada compañero debe usar su propia ruta):

```powershell
cd C:\Users\antel\IdeaProjects\gastroreserva-backend1\mobile
npm.cmd ci
npm.cmd start
```

Con el emulador encendido, presionar **a** en esa terminal. Expo puede ofrecer instalar Expo Go; mantener Metro abierto mientras se usa la app. `Ctrl+C` lo detiene. También se puede usar `npm.cmd run android -- --localhost`.

En la verificación del 2026-11-27 se instaló Expo Go 57.0.9 y Metro quedó en el puerto 8093. Se puede reproducir con `npm.cmd run android -- --localhost --port 8093`, si ese puerto no está ocupado por otra sesión. No iniciar otro servidor si ya está funcionando.

El proyecto conserva **Expo SDK 57**, React 19.2.3 y React Native 0.86.3. Si Expo Go dice que el proyecto es incompatible, usar la [versión oficial para SDK 57 y emulador Android](https://expo.dev/go?sdkVersion=57&platform=android&device=false); no actualizar React o React Native por separado ni usar una CLI Expo global antigua.

### Vista previa sin emulador

```powershell
npm.cmd run web -- --localhost
```

Abrir la dirección que muestra la terminal. Es una vista previa del mismo código móvil mediante React Native Web; **no reemplaza la prueba Android ni modifica el frontend administrativo en `frontend/`**. El módulo local no requiere Spring Boot; Diagnóstico sí. Para probar HTTP desde web se necesita una URL de Windows y un origen autorizado por CORS; `10.0.2.2` es sólo el alias del emulador.

### URL del backend — guía 08

Copiar `.env.example` a `.env` dentro de `mobile/` si no existe. En Android Emulator usar `EXPO_PUBLIC_API_URL=http://10.0.2.2:8080/api`. En este equipo ya está creado. `.env` queda fuera de Git y sólo contiene la URL pública: nunca contraseñas ni claves. Recargar completamente Expo después de cambiarla.

Iniciar el backend habitual desde IntelliJ y abrir **Inicio → Diagnóstico del backend → Probar GET /health**. Resultado esperado: **HTTP 200 — GastroReserva API funcionando**. Esto verifica la API, no consulta PostgreSQL ni guarda las reservas de ejemplo. [Pasos, errores y límites](docs/guia-08.md).

## Recorrido actual para mostrar al profesor

Para la guía 11: **Inicio → Datos reales → Login** con tu cuenta propia. Al recargar, Datos reales recupera el acceso si todavía es válido y el backend lo confirma. **Cerrar sesión** lo borra; volver a Inicio no. Nunca envíes tu contraseña o token por chat. SecureStore es nativo: el laboratorio de acceso seguro no tiene almacenamiento alternativo en web. [Pruebas y defensa](docs/guia-11.md).

Para la guía 10: **Inicio → Datos reales → Gestionar reservas reales**. Elegir un cliente real al crear. Abrir una SOLICITADA para corregir cliente/observaciones con motivo y versión; cancelar conserva el registro. Desde la ficha del cliente, **Ver reservas de este cliente** filtra en la API. Sólo probar escrituras con registros ficticios propios. [Pasos, contratos, aceptación y defensa](docs/guia-10.md).

Para la guía 07: abrir Inicio y observar **4 clientes, 5 reservas, 1 cliente sin reservas y 3 reservas vigentes**. Ejecutar el alta/corrección/cancelación de guía 06 y volver a Inicio: los indicadores cambian mediante `useGastroReservaStats`. El repositorio local es un ejercicio separado que lee semillas; no se conecta a esas pantallas. [Mapa de archivos y explicación](docs/guia-07.md).

Para la guía 06: **Explorar reservas → Crear reserva local**. Elegir Diego, Almuerzo, Mesa 2, fecha `2026-12-20` y `2` personas: aparece la reserva 106 y el total sube a seis. Repetir la mesa y horario se rechaza. En su ficha, **Corregir cliente y observaciones** permite elegir Ana con un motivo, conservando la programación. **Cancelar reserva local** exige confirmar; conserva la tarjeta y el historial. Recargar restaura cuatro clientes y cinco reservas. [Pasos y resultados](docs/guia-06.md).

Para la guía 05: **Explorar clientes → Crear cliente**. Probar vacío; luego `Rosa López` y `rosa@ejemplo.test`. Editar su ficha conservando ID, comprobar los cambios en listas/Inicio y eliminarla con confirmación. Ana no se puede eliminar porque tiene reservas. Crear otro ejemplo y recargar con `r` en Metro demuestra que la memoria no es persistencia. Eliminar aquí sólo retira datos ficticios sin reservas; la futura API conservará su baja lógica real.

Histórico de guía 04: el formulario sólo revisaba datos y mostraba una alerta sin guardar. **Desde la guía 06 ese recorrido fue reemplazado por el alta local anterior**; no se espera ya esa alerta. El componente mantiene el modo de revisión aislado en sus pruebas. No se certificaron diálogos nativos en la vista previa web.

La navegación previa se conserva:

1. Inicio: 4 clientes / 5 reservas y aviso de práctica local.
2. Explorar clientes → Ana → Reserva 101 → Atrás: vuelve a Ana.
3. Abrir Luis (una), Marta (dos históricas, inactiva) y Diego (Sin reservas).
4. Volver a Inicio → Explorar reservas → 103 → Ver cliente: Luis.
5. Inicio → Acerca de la práctica → Probar cliente 999 y Probar reserva abc. Usar los enlaces de recuperación.

La entrada activa ahora es `expo-router/entry` y las pantallas están en `src/app/`. `App.tsx` queda conservado para comparar con la guía anterior; editarlo ya no cambia la app actual. Iniciar Expo con `--clear` después de esta migración.

## Recorrido anterior — guía 02 conservada en App.tsx

1. Ver el aviso de datos de ejemplo y los contadores: 4 clientes / 5 reservas.
2. En Clientes, seleccionar Ana: aparecen 101 y 102.
3. Seleccionar Luis: sólo 103; las de Ana desaparecen del detalle.
4. Seleccionar Marta: 104 y 105, conservando el texto Inactivo.
5. Seleccionar Diego: aparece Sin reservas; no es un error.
6. Ir a Reservas: aparecen las cinco con su dueño. Volver a Clientes: conserva la selección mientras la app sigue montada.
7. El ejercicio anterior proponía cambiar temporalmente el subtítulo de `App.tsx` para probar Fast Refresh. En la guía 03 ese archivo ya no es la entrada: se comprobó cambiando temporalmente el nombre de Ana en `src/data/demoData.ts` y luego restaurándolo.

## Organización de la guía 02

```text
App.tsx                       Estado y coordinación de la pantalla
src/
  models/gastroreserva.ts      Tipos Cliente, Reserva y Seccion
  data/demoData.ts             Datos ficticios
  theme/palette.ts             Colores comunes
  components/
    MetricCard.tsx             Un contador recibido por props
    TabSelector.tsx            Botones que avisan al padre
    ClienteCard.tsx            Cliente seleccionable
    ReservaCard.tsx            Reserva y nombre del cliente
    EmptyState.tsx             Mensaje cuando no hay datos
```

Son los nueve archivos de aplicación originales (App + ocho en src). Se conservan como base de la guía 03; `index.ts` ya no es la entrada activa. Las pruebas están separadas en `__tests__/`. La estructura nueva se explica en [guía 03](docs/guia-03.md).

Para explicarlo de forma sencilla:

- **Estado (`useState`):** recuerda qué sección y qué cliente elegiste.
- **Props:** información que App entrega a una tarjeta; por ejemplo, el cliente y su cantidad de reservas.
- **Evento:** al tocar una tarjeta, `onPress` ejecuta `alSeleccionar`; App cambia la selección.
- **`filter`:** separa las reservas de ese cliente. **`find`:** busca un cliente por id. **`map`:** dibuja una tarjeta por registro. **`length`:** cuenta registros.
- **`clienteId`:** enlaza los datos del ejemplo; TypeScript no crea una clave foránea ni valida una base de datos.
- **`Readonly`:** ayuda a no modificar los datos desde TypeScript; no es congelación profunda ni una regla de seguridad.

## Comprobar el código

```powershell
npm.cmd run typecheck
npm.cmd test
npx.cmd expo install --check
npm.cmd run export:android
```

El último comando genera el bundle en `dist/`, **no un APK instalable**. `node_modules`, `.expo`, `dist` y credenciales locales se excluyen de Git. Se conserva `package-lock.json` para que `npm ci` reproduzca versiones.

Ejercicio de tipos: en App, cambiar temporalmente una tarjeta a `<MetricCard etiqueta="Clientes" valor="4" />`. `npm.cmd run typecheck` debe rechazar el texto. Restaurar `valor={clientesDemo.length}` y comprobar que vuelve a pasar. No dejar el error en la entrega.

## Evidencia histórica de guías 01/02 — 2026-11-27

El registro siguiente describe la primera etapa. La guía 03 posterior ya verificó navegación y Fast Refresh en Android; sus resultados vigentes y los avisos de dependencias están en [docs/guia-03.md](docs/guia-03.md).

- TypeScript sin errores, **14 pruebas aprobadas** y dependencias compatibles según `expo install --check`.
- Exportación Android correcta (596 módulos); no se construyó un APK propio.
- Prueba negativa de tipos: `valor="4"` produjo TS2322; se retiró el ejemplo incorrecto y la comprobación quedó correcta.
- Vista previa web revisada a 390 × 844: selección Ana, vacío de Diego, cinco reservas con sus dueños y cambio de secciones. Sin errores de consola capturados. Esto no verifica gestos, lector de pantalla, márgenes seguros ni Fast Refresh en Android real.
- Configuración Android completada después de la revisión inicial: Pixel_8 con Android 17, `adb devices` en estado `device`, `sys.boot_completed=1`. Expo Go 57.0.9 instalado y apertura del proyecto solicitada correctamente desde Metro. El usuario confirmó la ventana parcialmente fuera de pantalla; no se pudo capturar. **Revisión visual de la demo, interacciones, márgenes seguros y Fast Refresh nativo todavía pendientes**. No confundir arranque con aceptación visual completa.
- TypeScript y las 14 pruebas se repitieron correctamente después de preparar el emulador. No se modificó código de la app ni datos del backend.
- Node 26.10.0 y npm 11.19.1 utilizados. `test-renderer` fijado en 1.2.0 por compatibilidad con React 19.2; las pruebas usan el preset oficial `jest-expo`.
- `npm audit`: tres avisos moderados de la misma cadena Expo → fingerprint → minimatch (GHSA-g3hv-75wg-m249), sin altos/críticos. La corrección automática propuesta retrocede a otro SDK; **no se aplicó `audit fix --force`**. Revisión pendiente al actualizar Expo; no se certifica seguridad de producción.

## Trazabilidad y siguientes pasos

Las guías 01–12 preparan RNF-01/RNF-10 y BT-06: mantienen la práctica local y agregan clientes/reservas reales con sesión administrativa segura, copia SQLite y sincronización versionada de clientes. **No completan HU-13 ni RNF-10**: falta el flujo contextual de autoservicio cliente y atención mesero. RN-01 a RN-08 siguen en backend y no se modificaron.

La guía 08 añadió salud, la 09 clientes remotos, la 10 reservas remotas, la 11 sesión segura y la 12 SQLite/pendientes. Continuar con la guía 13 cuando el docente la proporcione. Se respetan DTO y permisos; la ampliación de Cliente en V10 está documentada. El emulador accede al host con `10.0.2.2`, no con su propio `localhost`. Expo puede usar loopback para Metro mediante ADB; ese reenvío no configura Spring Boot.

La experiencia final mantiene cliente (reservas propias, carta, perfil y opiniones) y mesero (atención/pedidos) en móvil. Docker, publicación GitHub, CI e IA siguen fuera de este incremento.
