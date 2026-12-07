# Guía móvil 03 — Navegación de GastroReserva

Fecha de verificación: 2026-11-27. Se continúa el mismo proyecto Expo de las guías 01/02; no se creó otro proyecto ni se cambió el SDK. La práctica del docente Cliente–Vehículo se adapta a **Cliente (1) → Reserva (N)**.

## Alcance y ficha del proyecto

GastroReserva organiza las reservas de mesas de un restaurante. En esta práctica sólo navegamos por ejemplos locales, sin login, HTTP, SQL, CRUD ni cambios de estados. No es todavía la experiencia privada del cliente final.

- Padre: `Cliente`, con `id`, `nombre`, `email` y `activo`.
- Hija: `Reserva`, con `id`, `clienteId`, mesa, fecha, horario, personas y estado.
- Relación: `reserva.clienteId === cliente.id`; no se compara por nombre.
- Casos: Ana 1 tiene 101/102; Luis 2 tiene 103; Marta 3, inactiva, conserva 104/105; Diego 4 no tiene reservas.
- En el backend corresponden a Cliente y Reserva y sus DTO. La futura API seguirá autorizando qué registros puede consultar cada usuario. El directorio ficticio de esta práctica no autoriza a exponer clientes reales.
- Trazabilidad: avance técnico RNF-01/RNF-10 y BT-06; representación local de RF-02/RF-05/RF-08. HU-13 y RNF-10 funcional siguen pendientes. RN-01 a RN-08 no cambian; tampoco cambian Java, Flyway, PostgreSQL o la web.

## Respaldo y configuración

Antes de instalar navegación se copió **la carpeta mobile completa**, incluido su lockfile y dependencias, fuera del repositorio:

`C:/Users/antel/Documents/Respaldos/GastroReserva_Guia02_2026-11-27_antes_router/mobile`

Es una ruta personal de recuperación, no una dependencia para los compañeros. Para comparar o recuperar, abrir esa copia por separado; no sobrescribir cambios nuevos a ciegas. El contenido original de `demoData.ts` se restauró y su hash coincide con el respaldo.

Se usó `npx.cmd expo install` para Router y sus dependencias. Se conservan Expo 57, React 19.2.3 y React Native 0.86.3. `package.json.main` apunta a `expo-router/entry`; `app.json` añade `scheme: gastroreserva`, `typedRoutes: true` y los plugins configurados por Expo. No hay Babel personalizado ni dos carpetas de rutas. Los tipos de `.expo/types` se generan al iniciar Expo y no se versionan.

`App.tsx`, `index.ts` y `TabSelector` se mantienen como ejemplo de la guía 02, pero **ya no son la entrada activa**. Modelos, datos, paleta, MetricCard, ReservaCard y EmptyState se conservan. ClienteCard añade solamente una prop opcional `ayudaAccesible`: la guía 02 mantiene su mensaje anterior y la nueva lista anuncia que abre una ficha, no un detalle debajo de la lista. La tarjeta sigue sin conocer el enrutador.

## Mapa de rutas y archivos

| Dirección | Archivo dentro de `mobile/src/` | Responsabilidad |
|---|---|---|
| Todas | `app/_layout.tsx` | Un Stack y cabecera común |
| `/` | `app/index.tsx` | Inicio, contadores 4/5 y enlaces |
| `/clientes` | `app/clientes/index.tsx` | Lista con FlatList, callback y push |
| `/clientes/1` | `app/clientes/[id].tsx` | Valida ID, busca cliente y filtra reservas |
| `/reservas` | `app/reservas/index.tsx` | Lista de las cinco reservas |
| `/reservas/101` | `app/reservas/[id].tsx` | Ficha y enlace a su cliente |
| `/ayuda` | `app/ayuda.tsx` | Alcance y enlaces de prueba 999/abc |
| No definida | `app/+not-found.tsx` | Recuperación al inicio |

Los otros tres archivos nuevos son `components/ReturnButton.tsx`, `components/ReservaNavegable.tsx` y `utils/routeParams.ts`: **11 archivos fuente nuevos**, además de las pruebas y documentación.

Mapa en cinco líneas para explicar:

1. Inicio `/` permite entrar a Clientes, Reservas o Ayuda.
2. `/clientes` abre `/clientes/[id]` pasando sólo el ID.
3. La ficha filtra las reservas por `clienteId`; cada tarjeta abre `/reservas/[id]`.
4. `/reservas` reutiliza esa misma tarjeta; el detalle enlaza al cliente dueño.
5. Atrás usa el historial; sin historial, Volver reemplaza por el listado. Una dirección desconocida permite volver a Inicio.

## Abrir y repetir el recorrido

Desde la carpeta `mobile`, con el teléfono encendido:

```powershell
npm.cmd ci
npm.cmd run android -- --localhost --port 8093 --clear
```

Si el servidor ya está abierto, usar esa sesión, no iniciar otra en el mismo puerto. Metro debe permanecer abierto. En otra terminal, después de generar las rutas:

```powershell
npm.cmd run typecheck
npm.cmd test
npx.cmd expo install --check
npx.cmd expo-doctor
npm.cmd run export:android
```

La exportación genera un bundle, **no un APK**. Expo Go usa una dirección `exp://...`; el esquema propio `gastroreserva://` necesitará una compilación nativa compatible. No confundir esas direcciones con una API Spring Boot.

## Aceptación A01–A16

Prueba nativa: Pixel_8, Android 17/API 37.0, Expo Go 57.0.9. Las capturas son del emulador real y están en [evidencias/guia-03](evidencias/guia-03). También se repitieron las rutas en React Native Web; no se usó esa vista previa como sustituto de Android.

| Caso | Resultado observado | Evidencia |
|---|---|---|
| A01 | Inicio con GastroReserva Mobile y contadores 4/5 | `01-inicio.png` |
| A02 | Inicio → Clientes: cuatro tarjetas y cabecera | `02-clientes.png` |
| A03 | Ana: únicamente 101/102 | `03-ana.png` |
| A04 | Luis: únicamente 103 | `06-luis.png` |
| A05 | Marta: inactiva, con 104/105 históricas | `07-marta.png` |
| A06 | Diego: Sin reservas, sin error | `08-diego.png` |
| A07 | Ana → 101: mesa 1, 4 personas, horario y Ana | `04-reserva101.png` |
| A08 | Atrás Android desde 101 regresó a Ana con sus dos reservas | Recorrido nativo observado; `03-ana.png` muestra el estado de destino |
| A09 | Inicio → Reservas: cinco registros; scroll permite ver el final | `09-reservas.png`, `10-lista-scroll.png` |
| A10 | 103 desde lista general → Luis; cabecera Atrás regresó a 103 | `11-reserva103.png`; recorrido nativo observado |
| A11 | Ayuda → 999: Cliente no encontrado; Ir a clientes recupera | `12-cliente-inexistente.png` |
| A12 | Ayuda → abc: ID de reserva inválido; Ir a reservas recupera | `13-id-invalido.png` |
| A13 | Enlace Expo Go a `/inventario`: Ruta desconocida; recuperación a Inicio | `16-ruta-desconocida.png` |
| A14 | TypeScript correcto tras iniciar Expo y generar tipos | `npm run typecheck`, salida 0 |
| A15 | Nombre temporal “Ana Rojas (prueba)” actualizó ficha y ambas tarjetas por Fast Refresh; luego se restauró | `05-fast-refresh.png`; datos finales iguales al respaldo |
| A16 | Atrás Android, cabecera y botón propio preservan el recorrido. Entrada fría a `/clientes/1` sin historial → Volver lleva a Clientes | `14-acceso-directo.png`, `15-fallback-lista.png` |

**Comprobaciones automatizadas:** 61 pruebas aprobadas en siete suites, incluidas las 14 anteriores. Cubren IDs (ausentes, arreglos, negativos, decimales, ceros, letras y números inseguros), datos de los cuatro clientes, enlaces de las cinco reservas, errores, dueño inexistente y ambas ramas de regreso. TypeScript y exportación Android correctos; `expo install --check` correcto en línea; `expo-doctor` **21/21**.

Las pruebas de pantallas sustituyen las funciones de Router para comprobar destinos y contratos; no prueban por sí solas el historial nativo. El recorrido en Android anterior proporciona esa evidencia. No se cambió RNTL 14: la biblioteca de integración de Router para SDK 57 sólo admite RNTL 13. No se ocultó esa diferencia con falsas pruebas de integración.

No se ha certificado iOS, TalkBack, una compilación APK propia, publicación ni seguridad productiva. La defensa oral y la repetición independiente del estudiante todavía corresponden al estudiante.

## Bitácora de incidencias

| Paso / problema observado | Causa o diagnóstico | Corrección y resultado |
|---|---|---|
| Instalación: aviso de worklets incompatible | npm eligió versiones auxiliares fuera del mapa del SDK 57 | `expo install` fijó worklets 0.10.1, reanimated 4.5.1 y gesture-handler 2.32.x; se conservó el SDK |
| Doctor encontró expo-font 57 y 58 duplicados | Dependencia nativa indirecta resuelta con otro SDK | `expo install expo-font` fijó 57.0.4; doctor pasó 21/21 |
| Metro temporalmente no resolvía expo-font durante el ajuste | El servidor estaba abierto mientras cambiaban dependencias | Reinicio con `--clear`, compilación y apertura Android correctas |
| Ventana del emulador fuera de pantalla | Error de captura “window crop is outside captured monitor”; no se atribuye a la app | El usuario la acomodó; se salió del zoom y continuaron las pruebas nativas |
| Aviso “Cannot connect to Expo CLI” tras reiniciar Metro | Expo Go conservaba la sesión anterior | Recarga desde el servidor activo; desapareció el aviso y se verificó Fast Refresh |

**Avisos pendientes de seguridad:** `npm audit` informa seis entradas (tres moderadas y tres altas), no seis fallos de nuestro código. Las altas pertenecen a Router → query-string → decode-uri-component; las moderadas a Expo → fingerprint → minimatch. No se aplicó `audit fix --force`, que propone cambiar de SDK. Esto debe resolverse con una actualización compatible antes de publicar; los chequeos de compatibilidad no equivalen a una auditoría de seguridad. Esta entrega es una práctica local sin servicio de negocio expuesto.

Referencias: [instalación oficial](https://docs.expo.dev/router/installation/), [limitación de pruebas SDK 57](https://docs.expo.dev/router/reference/testing/), [aviso de decode-uri-component](https://github.com/advisories/GHSA-qr28-fpjm-wq7f).

## Las 28 respuestas para defender nuestra adaptación

1. **¿Por qué Router si había useState?** useState recordaba una selección dentro de App. Router abre otra pantalla y permite regresar. Compará `App.tsx` con `src/app/clientes/[id].tsx`.
2. **¿Qué es app/index.tsx?** La pantalla Inicio `/`, con los contadores y enlaces a Clientes, Reservas y Ayuda.
3. **¿Qué hace _layout?** Organiza las pantallas en un Stack y comparte sus cabeceras y colores.
4. **¿Por qué [id]?** Es un espacio variable de la dirección: el mismo archivo muestra Ana con 1 o Marta con 3.
5. **¿Ruta y entidad son iguales?** No. Cliente es el dato; `/clientes/1` es la pantalla para verlo. Modelo en `src/models/gastroreserva.ts`.
6. **¿Qué hace Link?** Abre el destino escrito en href; está en Inicio y en `ReservaNavegable`.
7. **¿Para qué asChild?** Hace que toda la tarjeta Pressable sea el enlace, no sólo un texto.
8. **¿Qué hace push?** Añade una pantalla al historial. La lista de clientes lo llama con el ID; no crea datos en PostgreSQL.
9. **¿Push o replace?** Push agrega una pantalla. Replace sustituye la actual; lo usamos para salir de una dirección incorrecta.
10. **¿Qué comprueba canGoBack?** Si existe una pantalla anterior. `ReturnButton` retrocede o, si no existe, abre el listado con replace.
11. **¿Por qué funciona Atrás de Android?** El Stack se integra con Android. Nuestro botón Volver añade una recuperación cuando no hay historial.
12. **¿Qué da useLocalSearchParams?** El ID de la dirección actual. Se usa en las dos fichas de detalle.
13. **¿Por qué “1” no es 1?** La dirección trae texto; el modelo usa números. `leerIdPositivo` valida el texto y lo convierte antes de buscar.
14. **¿Qué pasa con /clientes/999?** La pantalla existe, pero ese cliente no. Se muestra Cliente no encontrado y un enlace seguro.
15. **¿Qué pasa con /reservas/abc?** abc ni siquiera tiene formato de ID. Se muestra ID de reserva inválido, sin romper la app.
16. **¿Cuándo actúa +not-found?** Cuando no existe la pantalla, por ejemplo `/inventario`. Es distinto de que falte un cliente.
17. **¿Por qué pasar sólo el ID?** Evita copiar un cliente entero entre pantallas. Cada ficha busca los datos actuales usando ese ID.
18. **¿Dónde está la relación 1:N?** En `clienteId` y en el `filter` de `clientes/[id].tsx`: una reserva pertenece a un cliente, que puede tener varias.
19. **¿Diego tiene un error?** No. Tener cero reservas es válido. Se muestra Sin reservas y se puede volver.
20. **¿FlatList y keyExtractor?** FlatList dibuja la lista; keyExtractor usa el ID para que React distinga cada tarjeta de forma estable.
21. **¿Por qué ClienteCard no conoce Router?** La tarjeta sólo avisa mediante `alSeleccionar`. La pantalla decide que ese aviso debe abrir una ficha.
22. **¿ReservaCard y ReservaNavegable?** La primera muestra datos; la segunda la envuelve con un enlace. Se reutiliza sin copiar la tarjeta.
23. **¿ID válido significa dato existente?** No. 999 es un número correcto, pero `find` puede no encontrarlo. Comprobamos las dos cosas.
24. **¿Qué cambiará con Spring Boot?** Los datos locales se reemplazarán por consultas HTTP y estados de carga/error. El backend seguirá controlando los permisos.
25. **¿/clientes/1 hace un GET?** No en esta práctica. Es una ruta de pantalla y busca en un arreglo. No hay fetch ni axios de negocio.
26. **¿Qué prueba tsc?** Revisa tipos e importaciones sin generar una aplicación. No prueba los toques ni el botón Atrás: eso se probó aparte en Android.
27. **¿Qué evidencia demuestra que funciona?** El recorrido lista–detalle–Atrás, Diego vacío, errores 999/abc, capturas, tabla de aceptación y pruebas.
28. **¿Cómo lo adaptamos a GastroReserva?** Cambiamos Vehículo por Reserva, usamos `clienteId`, construimos listas y fichas y conservamos los estados reales. No agregamos placas ni funciones de estacionamiento.
