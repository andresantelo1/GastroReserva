# PA-03 GastroReserva — estado de cobertura

## Preparación del backend para Render — 2026-12-08

- Dockerfile multietapa Java 21, JRE con usuario sin privilegios, `.dockerignore`
  de lista permitida y compatibilidad con `PORT`, sin perder configuración local.
- RNF-01/03/07/08 y avance parcial BT-03/RNF-11. Sin cambios de RF, RN-01–RN-08,
  permisos ni migraciones; no se toca PostgreSQL habitual ni se modifica la APK.
- Cinco pruebas nuevas de configuración para puerto local, Render, precedencia
  y error. Maven verify con JDK 21: **150 pruebas H2, cero fallos/errores/omitidas,
  BUILD SUCCESS** y JAR generado. El primer intento se detuvo por un canal de
  Mockito bloqueado en el entorno restringido; repetición completa correcta con
  permisos normales. No se repitieron PostgreSQL, web ni móvil.
- No se encontró Docker instalado para construir/probar la imagen. Sin push,
  despliegue, credenciales nuevas, Compose ni CI. No se marca BT-03 completo.
- [Configuración manual, aceptación y límites](12-render-backend.md): quedan
  pendientes variables privadas, imagen/arranque remoto, fotos persistentes,
  conexión web y nueva APK HTTPS. El contexto anterior conserva su evidencia.

## Entrega para GitHub y grupo — 2026-12-06

- Se reúnen backend V1–V11, frontend administrativo vigente, app React Native cliente/mesero, prácticas, pruebas, documentación y los tres PDF de estudio existentes. APK Wi-Fi 1.1.1/código 3 como adjunto de Release `v1.1.1-wifi`; no se agrega el binario al historial Git.
- Verificaciones repetidas para esta entrega: **145 backend H2 con Java 21 / Maven verify; 79 Node + 57 Vitest web, lint y build; 437 Jest + 61 Vitest móvil y TypeScript**, todas aprobadas. 779 pruebas en total. No se repite aquí la suite PostgreSQL ni el recorrido de 67 solicitudes; su evidencia previa se conserva debajo.
- Evidencia nueva aportada por el usuario: pudo solicitar una reserva desde la APK en su celular. No se extrapola a todas las operaciones, errores físicos ni al recorrido integral del mesero. La confirmación de reservas está en Recepción de la web actualizada, no en la copia antigua de WebStorm.
- Alcance funcional RF/RN sin cambios en esta preparación: se publican los incrementos existentes, no se reescriben migraciones ni se modifica PostgreSQL habitual. Secretos locales, claves de firma, dependencias, logs y compilados intermedios quedan fuera de los archivos nuevos. Se conserva la advertencia de credencial histórica; no se reescribe Git ni se cambian contraseñas.
- [Entrega y descarga](11-entrega-github.md). Compartir en GitHub no publica Spring/PostgreSQL, no habilita Internet para esta APK y no completa Docker, CI, IA ni certificación productiva.

Las secciones siguientes mantienen los resultados y pendientes históricos de cada incremento.

## Vigente 2026-12-06 — APK para celular por Wi-Fi local

- RNF-10/RF-01: perfil `preview-lan`, versión 1.1.1/código 3, nombre GastroReserva Wi-Fi. Usa IPv4 privada explícita, conserva restricciones HTTPS de preview/production y misma firma/package de demo. RN-01–RN-08, Java/SQL/web y contratos intactos.
- **437 Jest + 61 Vitest**, TypeScript, introspección y export Android correctos. 109 archivos móviles revisados y enviados a Expo; build `ea14b1bb-c4ec-43ef-94cb-a0a264b28de7` **FINISHED a las 20:33:47**. APK descargado: 104 336 518 bytes, firma v2/mismo certificado, nombre Wi-Fi/package `.demo`, versión 1.1.1/código 3, arquitecturas ARM, bundle y URL LAN verificados. SHA-256 y descarga en el registro enlazado.
- Usuario confirmó salud desde celular físico a la PC `192.168.0.143:8080` y posteriormente que pudo solicitar una reserva desde la APK. No se modificó firewall/red/router ni se abrió PostgreSQL. El recorrido integral de cliente/mesero y los casos negativos físicos siguen pendientes.
- [Configuración, límites HTTP, compilación y evidencia](../mobile/docs/wifi-local.md). No equivale a servidor publicado, tienda ni conexión desde otra red.

## Vigente 2026-12-06 — experiencias cliente y mesero

- RF-01/02/03/05/08/10/13/15/16, HU-01/02/03/13/14/16/17/19: registro CLIENTE, login/rutas por rol, perfil propio, disponibilidad, reserva propia, consulta/cancelación, carta, opinión posterior a visita y avisos paginados. Propietario derivado por backend, no de un clienteId enviado.
- RF-11/12/18/19, HU-09/10/11/12: móvil MESERO con visitas en atención, pedido único por origen, ítems/cantidades/precio histórico/total, preparación/servido/cierre, cancelación con motivo, apertura y finalización. Controles de modificación sólo para responsable; backend conserva 403/422. Check-in/reasignación en web.
- RN-01–RN-08, contratos y base preservados; sin cambios Java/SQL ni migraciones nuevas. UI cliente/mesero implementada; recorrido táctil integral se certifica aparte.
- TypeScript, **437 Jest/32 suites + 36 Vitest/3 archivos**, bundle 1359 módulos; backend Java 21 **145 H2**; web **79 Node + 57 Vitest**, análisis/build correctos. **67 peticiones con adaptadores TS reales contra PostgreSQL temporal**: éxito/error, acceso ajeno, duplicados, capacidad/solapamiento, transiciones, precio histórico, cierre, opinión y avisos privados. Sin datos habituales ni credenciales reales.
- EAS 1.1.0/código 2: 109 archivos móviles revisados, sin backend/web/entornos/secretos; **FINISHED 19:22:33**, APK descargado, firma/configuración/bundle verificados, actualización en Pixel 8 **Success 19:23:46** sin borrar almacenamiento. Metro detenido. Usuario debe abrir el APK e ingresar como CLIENTE para la observación nativa; las pruebas automáticas/API no sustituyen ese recorrido. [Registro, huellas, aceptación y pendientes](../mobile/docs/cliente-mesero-2026-12-06.md).
- Docker, CI, servidor HTTPS e IA conservan el aplazamiento del usuario. Sin publicación GitHub/tiendas ni declaración de 100 % del contrato académico.

Las secciones siguientes conservan evidencia histórica del laboratorio y builds anteriores.

## Actualización 2026-12-06 — guías móviles 13, 14 y preparación 15

- RF-01/03/08, RNF-02/03/04/06/07: cámara/galería, permiso contextual, preview local y subida explícita de foto de prueba a reserva existente. V11, FK reserva/autor, UUID, DTO y archivos privados fuera de Git; 400/401/403/404/413, validación real JPEG/PNG, máximo 4 MiB/16 megapíxeles, imagen recodificada sin EXIF. RN-01–RN-08 y contratos anteriores conservados.
- Backend: 145 pruebas correctas en H2 y PostgreSQL temporal; 26 peticiones de fotos reales incluyendo recuperación tras reiniciar Spring. Las pruebas automáticas no usan la base habitual. El usuario reinició su backend para el recorrido Android.
- Guía 14/15: Jest 384 pruebas / 30 suites; Vitest 36 (20 de dominio y 16 de configuración). Fallo intencional detectado y restaurado; TypeScript, Doctor 21/21 y preflight con exportación Android (1336 módulos) correctos. Evidencias y casos nativos pendientes en [CONTROL_QA](../mobile/CONTROL_QA.md).
- Regresión final web: 79 pruebas Node + 57 Vitest, análisis y build correctos. Introspección de configuración Android valida HTTP sólo local y exclusión de permisos innecesarios; no sustituye el APK compilado.
- Guía 15: perfiles preview APK, production AAB y APK sólo-emulador; package, variables públicas, separación HTTP local/HTTPS externo, exclusión de secretos y verificador local preparados. **Asociación EAS verificada: `@aantelos-team/andres-antelo`, ID `4b257628-e304-4937-af76-bd3969cb5f26`. Compilación autorizada FINISHED; APK descargado y firma/configuración verificadas. Instalación en Pixel 8, arranque sin Metro y diagnóstico HTTP 200 comprobados; recorrido autenticado pendiente.** Se envió sólo el paquete móvil revisado a Expo; no se publicó en tiendas ni subió a GitHub. [Registro](../mobile/docs/build-apk-2026-12-06.md).
- Vinculación: ajuste del slug local al proyecto elegido, manteniendo nombre visible GastroReserva Mobile, package Android y reglas RF/RN. ID público preservado por la configuración dinámica. TypeScript y las 36 pruebas Vitest repetidos correctamente; no se repitieron Maven/Jest/web porque no cambiaron sus funciones. Sin claves de firma ni compilaciones remotas.
- Etapa posterior de compilación: `.easignore` en raíz Git limita envío a 86 archivos móviles sin `.git`, backend, web, entornos ni datos privados; inspección previa local y hashes correctos. EAS creó la clave de firma remota, sin copiarla al repositorio. TypeScript, 384 Jest y 36 Vitest repetidos correctamente. APK v1.0.0/código 1, package `.demo`, target API 36, firma v2 y URL `10.0.2.2` verificados. Binarios excluidos de Git. No cambia RF/RN, Java, SQL ni datos del usuario; la etapa de vinculación anterior conserva su evidencia histórica.
- Instalación posterior autorizada: package `.demo` nuevo, sin reemplazar Expo Go. Metro apagado y puerto 8093 sin servidor; apertura desde lanzador Android, actividad propia, inicio local y GET `/health` 200 observados. Datos reales quedó en login para ingreso personal del usuario. No acredita todavía acceso autenticado, CRUD, SQLite ni fotos en este APK. Sin escrituras de negocio ni cambios RF/RN/Java/SQL; no se repiten suites por instalar y documentar.
- Respaldos por etapa locales, no equivalentes a backup de PostgreSQL ni de adjuntos. Siguen pendientes el autoservicio CLIENTE y la operación MESERO final, Docker, CI, infraestructura, despliegue e IA. No se declara todo el proyecto al 100 %.

Los apartados siguientes mantienen el registro histórico de las etapas anteriores.

**Actualización vigente, guía 12 — 2026-12-06:** copia SQLite de clientes por cuenta/API, cola de cambios existentes, envío manual y conservación ante errores/409. V10 y `Cliente.version` agregados; PUT `/api/clientes/{id}/sincronizar` exige versión y permisos ADMINISTRADOR/HOST. Se conserva el PUT online anterior sin requisito de versión. **357 tests móviles/28 suites, 136 backend con H2 y con PostgreSQL temporal, 136 web y 71 solicitudes HTTP temporales aprobados**; tipos y bundle Android correctos. Descarga real de 8 clientes comprobada en Pixel 8. Evidencia nativa detallada y pendientes en [guía 12](../mobile/docs/guia-12.md). Las actualizaciones siguientes son históricas.

**Actualización vigente, guía 11 — 2026-11-27:** sesión móvil persistida con SecureStore, validación de identidad al restaurar, guardia global y login, expiración, logout y manejo de fallos del almacén/red. **305 pruebas móviles/25 suites, 129 backend H2, 79 Node + 57 Vitest web, 101 peticiones aisladas, tipos y builds correctos.** Android: login personal, recuperación tras recarga, consulta de clientes y cierre autorizado que persiste tras otra recarga. No se escribieron datos de negocio habituales. Escrituras nativas completas del CRUD 09–10 y experiencia móvil final siguen pendientes. [Detalle, matriz de aceptación y defensa](../mobile/docs/guia-11.md). El párrafo de guías 01–10 siguiente conserva el cierre anterior.

Última revisión: **2026-11-27**, guías móviles 01–10 en `mobile/`: práctica Cliente 1:N Reserva en memoria, diagnóstico y laboratorio **Datos reales** con acceso ADMINISTRADOR/HOST, clientes y reservas persistidos. Reserva: lista/filtro por cliente, alta, ficha/historial, corrección con versión y cancelación sin borrado. **279 pruebas, tipos/bundle Android y 44 solicitudes reales en PostgreSQL temporal correctos**, incluida persistencia tras reinicio Spring. Android: consultas, historial, filtro por cliente y carga del formulario comprobados; escrituras nativas completas y P08/versionado de Cliente pendientes. Esta matriz distingue backend, web, laboratorio y experiencia móvil final cliente/mesero, todavía pendiente. Detalle: [guía móvil 10](../mobile/docs/guia-10.md).

Por decisión del usuario, **Docker, GitHub Actions, despliegue e IA se dejan para el final**. El 2026-10-09 se autorizó compartir el código actualizado de backend y frontend en el repositorio GitHub existente. Compartir código no equivale a desplegar la aplicación ni a implementar CI.

## Backend principal

| Área | Estado | Evidencia |
|---|---|---|
| Java 21 / Spring Boot | Verificado | Compilación y empaquetado con Temurin 21; el PATH global puede requerir activar este JDK. |
| PostgreSQL / Flyway | Verificado en instancia temporal | V1–V9 desde cero, Hibernate validate y actualización V8→V9 conservando reservas/historial. Sin reescribir migraciones previas. |
| Usuarios / roles / clientes | Implementado | Registro, JWT, BCrypt, rol y actividad vigentes, DTO, perfil propio y administración. DELETE cliente con baja lógica/reactivación, preservando cuenta y reservas. GET /auth/me para frontend. |
| Zonas / mesas / turnos | Implementado | Catálogos, filtros, permisos y capacidades. Catálogos activos de disponibilidad accesibles al cliente. |
| Reservas / disponibilidad | Implementado | Reserva propia/operativa, capacidad, solapamiento, cancelación, estados, check-in, reasignación de mesa y corrección auditada de cliente/observaciones sólo SOLICITADA. |
| Carta | Implementado | Catálogo administrativo y sólo productos disponibles para consulta de clientes. |
| Mesa abierta | Implementado | Atención sin reserva, intervalo previsto, capacidad, protección ante conflicto y cierre explícito. |
| Pedidos / ítems / atención | Implementado | Origen único habilitado, responsable, precio/nombre histórico, total decimal, transiciones y auditoría. |
| Finalización | Implementado | No cierra visita con pedido pendiente; libera mesa después de cierre/cancelación de pedido. |
| Feedback | Implementado | Una opinión por reserva propia finalizada, puntuación 1–5, privacidad y consulta administrativa. |
| Reportes | Implementado | Ocupación actual y reservas/no-show por rango y turno; fórmulas documentadas y probadas. |
| Notificaciones | API de consulta implementada | Eventos de reservas propias por cursor, sin notas internas. No hay push ni experiencia móvil todavía. |
| Integración frontend | Web administrativa/recepción cerrada; móvil pendiente | `frontend/`: login, CRUD clientes, zonas/mesas/turnos/usuarios/carta, reservas con disponibilidad, recepción/check-in/reasignación/cierre, aperturas, supervisión de pedidos, asignación de mesero, reportes y opiniones. Crear pedidos/ítems y avanzar estados, autoservicio y notificaciones corresponden a móvil pendiente. No publicada. |
| Guía y demostración | Disponible | README, docs/09-backend-handoff.md, recorrido-backend.http y mesas-abiertas.http. |

## Reglas y trazabilidad

| Regla | Cobertura backend | Pruebas |
|---|---|---|
| RN-01 capacidad mesa/turno | Completa | Límites y dos altas concurrentes en mesas distintas, sin exceder capacidad. |
| RN-02 no solapar mesas | Completa | Intervalos de reservas y aperturas; carrera de reservas sobre una misma mesa. |
| RN-03 estados de reserva | Completa | Transiciones válidas, estados terminales y check-in específico. |
| RN-04 habilitación de pedido | Completa | Sólo SENTADA o apertura vigente, origen exclusivo y un pedido por visita; duplicados concurrentes. |
| RN-05 precio histórico | Completa | Copia al agregar, cambios posteriores no alteran ítems; agregados simultáneos sin pérdida. |
| RN-06 total operativo | Completa | BigDecimal, cantidades y totales exactos; sin pagos ni facturación. |
| RN-07 feedback posterior | Completa | Propiedad, FINALIZADA, validación y unicidad incluso con solicitudes simultáneas. |
| RN-08 reasignación trazable | Completa | Mesa anterior/nueva, motivo, actor y fecha; pedido sigue asociado a la visita. |

| Requisito / historia | Backend | Pendiente fuera del backend |
|---|---|---|
| RF-01 / HU-01 | Autenticación, permisos y sesión actual verificados. | Login web y acceso móvil de laboratorio ADMINISTRADOR/HOST con SecureStore, restauración validada, expiración y logout. Sin refresh token; acceso final cliente/mesero móvil pendiente. |
| RF-02 a RF-04 | Filtros, validación y auditoría de reservas/pedidos. | Carga/vacío/error y filtros web; páginas locales en Clientes/Reservas/catálogos; historiales y errores visibles. Móvil pendiente. |
| RF-05 a RF-09 / HU-02 a HU-07, HU-13 a HU-15 | Clientes, salón, turnos, reserva y check-in. | Gestión administrativa/recepción web conectada. Autoservicio cliente pendiente en móvil. |
| RF-10 / HU-08, HU-16 | Carta/productos disponibles. | Administración de productos web lista; consulta cliente/mesero pendiente en móvil. |
| RF-11, RF-18 / HU-09, HU-10 | Pedido, ítems y total histórico. | Supervisión web e historial disponibles; toma de pedidos/ítems móvil pendiente. |
| RF-12 / HU-11, HU-12 | Atención/finalización protegida y auditada. | Web abre/cierra visitas; estados del pedido se implementarán en móvil. |
| RF-13 / HU-17 | Opiniones autorizadas, persistidas sin IA. | Consulta administrativa web lista; formulario cliente móvil pendiente. |
| RF-14, RF-20 / HU-18 | Indicadores de ocupación/no-show. | Reportes web conectados con rango, fórmulas, ceros/vacío y desglose por turno. No tiempo real. |
| RF-15, RF-16 | Capacidad y solapamiento, con evidencia concurrente. | Disponibilidad web real e invalidación de selección al cambiar parámetros. Flujo cliente móvil pendiente. |
| RF-17 | Check-in/reasignación. | Interfaz host web disponible con motivo/historial. |
| RF-19 | API de cambios y pedidos del responsable. | React Native del mesero; requisito completo aún parcial. |
| HU-19 | Consulta privada de eventos disponible. | Notificaciones visibles en móvil; no se implementó push. |
| HU-20 / RNF-13 | Aplazado, sin llamadas a proveedor. | Puerto/adaptador IA, timeout, fallback y clasificación. |

## Evidencia y alcance de las pruebas

- **Guía móvil 11:** 26 casos nuevos; 305 pruebas móviles, TypeScript, exportación Android (1.293 módulos) y compatibilidad Expo correctos. Las pruebas simulan la frontera SecureStore/Router, no cifrado Android. 22 solicitudes de seguridad + 35 clientes + 44 reservas/persistencia = 101 peticiones reales en tres PostgreSQL temporales, apagados al terminar. Maven verify JDK21: 129 H2 correctas; web lint, 79 Node + 57 Vitest y build correctos. Pixel 8: acceso personal → recarga → área y clientes sin nuevo login → logout autorizado → recarga → login requerido. Sin contraseñas/tokens en evidencia ni cambios de negocio habituales. Errores nativos de almacenamiento simulados; vencimiento real por HTTP, no espera en el teléfono. Se conservan pendientes de CRUD nativo y versión de Cliente. Detalle en guía 11.
- **Comprobación Android posterior, guía 10:** usuario inició sesión personalmente; se verificaron agenda, ficha/historial de creación y confirmación, enlace al cliente, filtrado de sus reservas, opciones reales del formulario y regreso sin guardar. Una CONFIRMADA no ofrece corregir datos. No se hicieron escrituras de negocio; alta/corrección/cancelación nativas y errores completos siguen pendientes. TypeScript y 279 pruebas/23 suites repetidos correctamente. Respaldo interrumpido completado (39.895 archivos, cero fallos). Esto actualiza el pendiente de acceso/consultas del registro siguiente, no certifica todo el CRUD Android.
- **Móvil guía 10, 2026-11-27:** 279 pruebas/23 suites (38 nuevas), tipos correctos y bundle Android de 1.288 módulos. Reservas reales y relación con cliente: alta, ficha/historial, filtro remoto, corrección versionada y cancelación confirmada. 40 solicitudes HTTP en PostgreSQL temporal y 4 después de reiniciar Spring: 201, 400/401/403/404/409/422, FK válida/inválida, historial, versión antigua, baja lógica del padre, cancelación y persistencia. Ambos procesos temporales apagados, datos habituales intactos. Android mostró acceso sin sesión tras renovar Expo; recorrido de reservas y escrituras nativas pendientes de ingreso personal. No se confunden pruebas simuladas con recorrido nativo. Sin cambios Java/SQL/web, dependencias ni Maven nuevo. [Aceptación y defensa](../mobile/docs/guia-10.md).
- **Móvil guía 09, 2026-11-27:** 241 pruebas/21 suites, tipos y bundle Android de 1.282 módulos. Acceso, sesión, contratos, CRUD, errores y cancelación en tests; 35 peticiones HTTP contra Spring/PostgreSQL temporal (V1–V9), incluidos 400/401/403/404/409/422 y conservación de reserva/historial/cuenta tras baja. Instancias temporales apagadas, base habitual intacta. Tras aviso inicial de Expo, el usuario recargó e ingresó: se verificaron acceso administrativo, lista y ficha reales en Pixel 8. Escrituras nativas completas pendientes; P08/versión de Cliente no implementado. [Aceptación y defensa](../mobile/docs/guia-09.md).
- **Actualización de evidencia guía 08:** captura enviada por el usuario confirma HTTP 200 desde Pixel 8 a 10.0.2.2:8080/api/health. Resuelve el pendiente positivo Android anotado en el registro histórico siguiente; no verifica casos negativos ni PostgreSQL.
- **Móvil guía 08, 2026-11-27:** 199 pruebas en 18 suites, tipos y exportación Android (1.270 módulos) correctos. HTTP texto/JSON, códigos de error, formato inválido, red, timeout, limpieza, doble envío, recuperación y salida. Tests con fetch simulado. GET real desde Windows: 200/texto contractual tras arranque por el usuario. Pixel 8/Expo Go abiertos, pero captura imposible por ventana fuera del monitor; no se certifica la llamada Android. Sin cambios Java/SQL/web ni escrituras PostgreSQL. [Aceptación y defensa](../mobile/docs/guia-08.md).
- **Móvil guía 07, 2026-11-27:** 167 pruebas en dieciséis suites, tipos y exportación Android correctos. Reglas/relaciones, contrato/adaptador asíncrono sin HTTP, aislamiento de semillas, límites de imports, indicadores reactivos, error sin proveedor y regresión completa del CRUD. Hook y pantallas con proveedor/reducer reales; Router/Alert simulados. Pixel 8 reiniciado sin borrado, pero se cerró antes de verificar el recorrido visual. [Alcance y siete respuestas](../mobile/docs/guia-07.md).
- **Móvil guía 06, 2026-11-27:** 153 pruebas en trece suites, TypeScript y exportación Android correctos. Alta local, FK existente/activa, capacidad, solapamientos, doble envío, corrección permitida/denegada, historial, cancelación sin borrado y reinicio. Pixel 8: solapamiento rechazado, sexta reserva creada y corrección Diego→Ana verificados. Alcance exacto de cancelación/reinicio nativos y capturas en [guía 06](../mobile/docs/guia-06.md); las pruebas automatizadas de esos casos sí están aprobadas. Sin API ni cambios Java/SQL/web.
- **Móvil guía 05, 2026-11-27:** 112 pruebas en once suites, tipos y exportación Android correctos; Context/reducer real en tests, normalización/unicidad, CRUD, FK protegida, consistencia entre pantallas y reinicio de memoria. Android: vacío, alta/edición/eliminación de Rosa autorizada y rechazo de Ana con reservas. [Alcance, límites y capturas](../mobile/docs/guia-05.md).
- **Móvil guía 04, 2026-11-27:** 93 pruebas en nueve suites, tipos y exportación Android correctos; formulario vacío/fecha inválida, corrección, teclado, confirmación normalizada y regreso con cinco reservas comprobados en Pixel 8. Sin cambios de dependencias, Java/SQL, datos ni HTTP. [Alcance y capturas](../mobile/docs/guia-04.md).
- **Móvil guía 03, 2026-11-27:** 61 pruebas en siete suites, tipos y exportación Android correctos; Expo doctor 21/21. Recorrido nativo de navegación y Fast Refresh verificado en Pixel 8, con 16 capturas y aceptación A01–A16 en [guia-03.md](../mobile/docs/guia-03.md). Las pruebas de páginas simulan Router; la integración de navegación se comprobó en el emulador. No hay API/login, APK propio ni pruebas iOS. Persisten avisos de dependencias documentados, no resueltos por el chequeo de compatibilidad.

- **Cierre web 2026-10-28:** 79 Node + 57 Vitest aprobadas, lint/build correctos. Maven verify con JDK 21: 129 H2, cero fallos y BUILD SUCCESS. PostgreSQL 17 temporal con V1–V9 y 47 peticiones verificadas (`scripts/smoke-web-admin.mjs`), más recorrido real de navegador: reserva mediante disponibilidad, recepción hasta finalización, catálogo/409, pedido/precio histórico, reportes y diseño adaptable 1366×900 / 390×844. [Alcance y límites](10-web-admin-cierre.md). No se modificaron Java/SQL ni datos habituales; no se hizo push ni se inició móvil. Las evidencias de guías anteriores que siguen son históricas.

- Guía 10: **79 Node + 19 Vitest/Testing Library** aprobadas, lint/build correctos y recorrido real de frontend compilado en preview contra Spring/PostgreSQL temporal. Dashboard, CRUD/FK, corrección/cancelación/historial, 409, recargas SPA y error de conexión verificados; boundary probado aisladamente. Maven verify con Java 21: **129 H2**, cero fallos y BUILD SUCCESS; sin cambios Java/SQL. Se preparó publicación, no se publicó. Guía y 50 respuestas: `C:/Users/antel/WebstormProjects/gastroreserva1/docs/guia-10.md`; matriz y límites (Network, defensa oral, viewport móvil no aplicado): `docs/evidencias/guia-10/matriz-fullstack.md` de ese frontend.

- Guía 09, sólo frontend: **79 pruebas Node, 8 UI React y 12 hooks React/StrictMode** aprobadas; lint/build correctos. Navegador contra API/PostgreSQL temporal: filtros/páginas/vacío, baja y ajuste de última página, reactivación/alta cliente, corrección/cancelación/historial reserva, modal/teclado/foco y responsive. Sin cambios Java/SQL ni Maven nuevo. Guía y 40 respuestas en `C:/Users/antel/WebstormProjects/gastroreserva1/docs/guia-09.md`.

- Guía 08, sólo frontend: **67 pruebas Node y 12 pruebas de hooks React/StrictMode** aprobadas, lint/build correctos. Navegador contra API/PostgreSQL temporal: cancelación de GET, error HTTP controlado/reintento y CRUD conservado. Sin cambios Java/SQL, por lo que no se reejecutó Maven; las 129 pruebas siguientes son evidencia de guía 07. Detalle y 40 respuestas en `C:/Users/antel/WebstormProjects/gastroreserva1/docs/guia-08.md`.

- Último incremento guía 07: **129 pruebas aprobadas en PostgreSQL 17 temporal**, cero fallos/errores/omitidas y `BUILD SUCCESS`, incluida toda la suite anterior. H2 pasó 128 pruebas antes de añadir el caso adicional de actualización V8→V9. Frontend: 58 pruebas, lint y build correctos, más recorrido de navegador con otra base aislada.
- La suite incorpora pruebas HTTP con JWT real de pedidos, aperturas, feedback, reportes, notificaciones, sesión y CORS.
- Comprueba 400/401/403/404/409/422, datos ajenos, responsables y roles vigentes.
- Las carreras usan dos hilos y transacciones confirmadas, no una única transacción simulada; esquema exclusivo de pruebas.
- Se comprueba migración limpia V1–V9, actualización V5→V9 y actualización V8→V9 con reserva/historial anteriores conservados.
- La verificación PostgreSQL usa binarios locales en una instancia efímera separada, sin Docker ni claves del usuario. El script siempre solicita apagar esa instancia al terminar.
- No se ejecutaron los nuevos ejemplos manuales contra la base habitual ni se reinició la aplicación del usuario. Las migraciones pendientes, incluida V9, se aplicarán al siguiente arranque; hacer respaldo si los datos son importantes.
- No se garantiza rendimiento bajo cualquier carga; los casos concurrentes son pruebas de invariantes, no un benchmark productivo.

## Pendientes del proyecto completo

| Área | Estado |
|---|---|
| React + TypeScript web | Alcance administrativo/recepción cerrado según `10-web-admin-cierre.md`, incluidos reportes. Autoservicio y toma de pedidos se trasladan a la experiencia móvil pendiente. No se promete web completa de cliente/mesero, publicación ni gestión avanzada de sesión. Swagger UI no instalado; evidencia Network/defensa oral corresponde al estudiante. |
| React Native + TypeScript | Guías 01–12: práctica local, clientes/reservas reales, SecureStore y SQLite con sincronización manual versionada. 357 pruebas, tipos/bundle y 71 peticiones aisladas en el último incremento. Descarga de 8 clientes comprobada en Android. Matriz nativa en guía 12; aún faltan recorridos negativos físicos, escrituras CRUD previas, experiencia final cliente/mesero y revisión de dependencias antes de publicar. |
| Docker / Compose | Aplazado a pedido del usuario. |
| Repositorio compartido / GitHub Actions | Entrega conjunta del backend en raíz y React en frontend/, con INICIO-EQUIPO.md y secretos excluidos. GitHub Actions y despliegue siguen pendientes. |
| Spring AI | Aplazado; feedback y reportes funcionan sin proveedor. |
| Colección Postman/Bruno/Insomnia de entrega | Pendiente si el docente exige ese formato; existen ejemplos IntelliJ y pruebas automatizadas. |

## Próximo incremento

Guía 12 implementada con ampliación explícita del contrato Cliente y pruebas de SQL/API/pantallas. Completar los recorridos Android pendientes de su matriz y de las guías 09–10 con registros ficticios autorizados; continuar con la guía 13 cuando se proporcione. Mantener la dirección de [10-web-admin-cierre.md](10-web-admin-cierre.md): cliente con disponibilidad/reserva, carta, perfil y feedback; mesero con atención/pedidos. Web administrativa como canal del restaurante. Docker/CI/despliegue/IA aplazados.

## Registro de verificación

### 2026-12-06 — guía móvil 12, SQLite y sincronización

- 357 tests/28 suites móviles; 136 backend con H2 y con PostgreSQL temporal; 136 web; tipos, compatibilidad Expo y exportación Android correctos. 36 peticiones reales de sincronización y 35 de regresión Cliente–Reserva en bases aisladas, apagadas al terminar.
- Pixel 8: acceso personal, vacío SQLite, descarga de 8 clientes, edición autorizada del nombre ficticio «Cliente actualizado» a «Cliente actualizado — prueba guía 12», pendiente v0, nueva descarga con el dato antiguo todavía en servidor, sincronización aceptada v1/0 pendientes. Reservas intactas. El nombre de la cuenta vinculada se sincroniza por la regla existente del servicio.
- V10 agrega versión sin recrear clientes. El endpoint nuevo exige versión; el PUT online clásico sigue compatible. RN-01–08 sin cambios. Quedan corte/restauración física de red y conflicto de dos sesiones como demostraciones nativas; SQL/API y pantallas automatizados sí cubren esos fallos.
- Respaldo y ocho respuestas en [guía 12](../mobile/docs/guia-12.md). Sin push, publicación, Docker, CI ni IA. Auditoría móvil: 30 avisos (27 moderados, 3 altos), ninguno crítico tras actualizar cross-spawn; no certifica producción.

### 2026-11-27 — móvil, guía 09: laboratorio de clientes persistidos

- Respaldo completo previo AntesGuia09, mismo proyecto/SDK/dependencias. Área remoto separada, JWT en memoria y guardia ADMINISTRADOR/HOST; no se abre la seguridad del backend. Login no guarda contraseña; 401/vencimiento cierran sesión y descartan datos privados.
- GET/lista/ficha, POST/PUT con campos del DTO real, confirmación DELETE/baja lógica y reactivación. Recarga al enfocar, espera/error/vacío/reintento, abortos y respuestas tardías; bloqueo de doble envío y campos preservados en error. Contadores/locales independientes.
- 42 pruebas nuevas y 199 previas aprobadas. Ajustado el test de Switch para no borrar mocks internos de RN; limpieza del timer de sesión verificada específicamente. Regeneradas rutas tipadas reiniciando el Metro existente, sin desactivar TypeScript.
- `scripts/verify-mobile-clientes.ps1` y `smoke-mobile-clientes.mjs`: base/API temporales, 35 peticiones correctas, finalización limpia y evidencia local. Java/SQL sin cambios; JAR vigente existente, sin nueva ejecución Maven. Sin escrituras en la base habitual.
- Android muestra Inicio actualizado; usuario recargó e ingresó personalmente. Se observaron acceso ADMINISTRADOR, lista y ficha real por ID, sin editar datos habituales. Escrituras completas Android pendientes. P08 no cubierto porque Cliente carece de versión. Se documentan diferencias de email, teléfono, permisos y baja lógica; no se promete el comportamiento de borrado físico de ParkFlow.
- RF-01/RF-02/RF-03/RF-05/HU-06 y BT-06 avanzan en laboratorio. RNF-10/HU-13 y experiencia móvil final siguen parciales. Sin commit/push, dependencias nuevas, Docker/CI/IA ni despliegue. Respaldo final y ocho respuestas en [guía 09](../mobile/docs/guia-09.md).

### 2026-11-27 — móvil, guía 08: HTTP y diagnóstico de salud

- Reintento visual posterior: ventana inicialmente accesible, pero Expo congelado en “Refreshing” y aviso nativo “Expo Go isn't responding”. Reinicio del AVD sin borrar datos: Android/Expo vuelven a abrir, aunque la ventana regresa fuera del monitor. Metro responde 200. Salud Android sigue sin verificarse; no cambia código ni se atribuye causa definitiva al bloqueo.
- Copia final de guía 07 reutilizada como respaldo previo: 97 archivos de fuentes/pruebas/docs/configuración iguales antes de editar. Mismo SDK/proyecto/paquetes. Copia final de guía 08 registrada en su documento.
- `.env` ignorado, plantilla `.env.example` sin secretos; URL pública 10.0.2.2:8080/api. Cliente HTTP compartido con JSON/texto, cabeceras, AbortController, 10 segundos, clasificación de errores y limpieza. Servicio de salud valida el contrato existente 200/texto, sin inventar JSON ni estado de PostgreSQL.
- Pantalla Diagnóstico y enlaces Inicio/Ayuda, ruta Stack, carga/resultado/error/reintento, doble envío bloqueado y cancelación al salir. Context, CRUD, reglas, relaciones e historial local intactos. No se usa el adaptador de semillas como fallback HTTP.
- 199 pruebas en 18 suites, TypeScript y exportación Android correctos (1.270 módulos). Fetch simulado; no son 199 llamadas reales. Corregidos global Node no tipado y espera del Promise del evento en tests; suite completa repetida.
- Windows: 8080 rechazaba conexión; el usuario inició su backend y GET salud respondió 200/text/plain con el mensaje esperado. Android terminó de arrancar y Expo Go abrió; dos intentos de captura fallaron por ventana fuera del monitor. Se solicitó al usuario acomodarla/capturar. Llamada y errores nativos pendientes, sin afirmar aprobación por el éxito de Windows.
- No cambia JWT/CORS ni se desprotege CRUD. Sin Java/SQL/web, escrituras de negocio, Maven, instalaciones, commits/push, Docker/CI/IA. RNF-01/RNF-04/RNF-07/BT-06 base técnica; RNF-10/HU-13 permanecen parciales. [Guía, aceptación y siete respuestas](../mobile/docs/guia-08.md).

### 2026-11-27 — móvil, guía 07: dominio, contrato, adaptador y hook

- Respaldo de cierre de guía 06 reutilizado como copia previa: 85 archivos de fuentes/pruebas/docs iguales antes de editar. Mismo proyecto, SDK, paquetes y configuración. Respaldo final guía 07 identificado en su documento.
- `gastroReservaRules.ts`: reglas puras de relación, actividad, correo, estados e intervalos. Reducer y UI reutilizan las reglas; validaciones de capacidad/solapamiento y protección de referencias históricas conservadas. No cambia RN-01 a RN-08 ni se añade borrado físico de reservas.
- `GastroReservaRepository` y adaptador local de lectura de semillas con copias defensivas. No sustituyen el proveedor editable ni agregan HTTP. `useGastroReservaStats` usa clientes/reservas actuales para cuatro indicadores; Inicio deja de calcularlos en JSX.
- 167 pruebas en 16 suites, TypeScript correcto y bundle Android de 1.267 módulos. Línea base 153 aprobada. Chequeos de archivos alojados en Jest/Node (`capas.test.js`) para no introducir globales Node en el tipado móvil. Reglas, contrato, independencia de copias, inexistencia, sin proveedor, cambios de contadores y regresión previa aprobados.
- Intento nativo: Expo Go seguía congelado; reinicio de su proceso no completó apertura. Se cerró el emulador y arrancó el mismo Pixel 8 sin wipe ni reinstalación. Completó boot, pero registró error de ventana y se cerró antes de completar el recorrido. Pendiente visual explícito; no se añaden capturas no verificadas ni se da por cerrado el pendiente de guía 06.
- Práctica y calidad RNF-07/RNF-10/BT-06; HU-13/experiencia móvil final permanecen parciales. Sin cambios Java/SQL/web/PostgreSQL, nuevas dependencias, Maven, commits, push, Docker, CI ni IA. [Guía, matriz y defensa](../mobile/docs/guia-07.md).

### 2026-11-27 — móvil, guía 06: reservas y relación 1:N

- Respaldo de cierre de guía 05 reutilizado como copia previa; comparado antes de editar, sin diferencias. Mismo proyecto/SDK, sin instalaciones ni cambios de dependencias.
- ReservaForm reutilizado para alta y corrección; estado central con IDs estables, reglas locales de capacidad/solapamiento y validación de cliente activo. Sólo SOLICITADA permite corregir cliente/observaciones con motivo/versión; fecha, mesa, turno y cantidad permanecen iguales.
- Cancelar sustituye eliminar físicamente, preservando registro/historial. Se protegen clientes referenciados actualmente o en eventos. La práctica ilustra RF-02/RF-03/RF-04/RF-05/RF-08/RF-15/RF-16; RN-01/RN-02/RN-03 se respetan localmente, sin cambiar RN-08 ni ofrecer reasignación de mesa. RNF-10/BT-06/HU-13 siguen parciales.
- 153 pruebas en trece suites: éxitos/errores, FK inexistente/inactiva, cupo, intervalos nocturnos, doble envío, versión antigua, corrección restringida, cancelación, historial y reinicio. Provider/reducer reales; Router/Alert simulados en Jest. TypeScript y exportación Android correctos. El chequeo detectó un matcher de pruebas no disponible; se reemplazó por consulta accesible del estado seleccionado y se repitió toda la suite correctamente.
- Pixel 8 comprobó rechazo de mesa ocupada conservando campos, creación de reserva 106/total seis y corrección de Diego a Ana sin reprogramación. Ver matriz nativa actualizada, evidencias, respaldo final y ocho respuestas en [guía 06](../mobile/docs/guia-06.md).
- Sin llamadas HTTP de negocio, persistencia, permisos móviles reales ni cambios Java/SQL/web/PostgreSQL. No Maven, commits, push, Docker, CI ni IA. Avisos de dependencias de guía 03 siguen pendientes; el bundle no equivale a APK propia ni publicación.

### 2026-11-27 — móvil, guía 05: clientes y estado compartido

- Respaldo completo previo AntesGuia05, comparado sin diferencias antes de editar. Mismo SDK/proyecto/dependencias; sólo mobile/ y documentación.
- Context + reducer tipado alrededor de Stack, ClienteForm y rutas alta/edición. Listas, fichas, contadores y opciones de reserva usan la misma fuente. Acciones inmutables, IDs estables/no reutilizados, normalización, correo único y bloqueo de doble envío.
- RF-02/RF-03/RF-05/RF-08 y RNF-10/BT-06 avanzan localmente, sin completar HU-13. No se retiran padres con reservas, ni históricas. Eliminación local de ficticios sin hijos es únicamente ejercicio; DELETE real seguirá siendo baja lógica. RN-01 a RN-08, permisos y auditoría backend intactos.
- 112 pruebas en once suites, TypeScript y exportación Android correctos. Bajo carga un test excedió 5 s; margen de 15 s para recorridos y repetición correcta sin quitar aserciones. La suite usa proveedor/reducer real con Router/Alert simulados; no equivale a navegación nativa.
- Pixel 8: vacío, alta Rosa, edición conservando ID 5, eliminación autorizada de Rosa y retorno a cuatro, protección de Ana/dos reservas. Se amplió espacio inferior por botón parcialmente tapado por teclado y se repitió el alta. Nueve capturas; reinicio con descarte de alta se prueba automáticamente, captura nativa final sólo confirma arranque 4/5.
- Sin API/persistencia/login ni cambios Java/SQL/web/PostgreSQL. No Maven, nuevas dependencias, commits, push, Docker, CI ni IA. Detalle, aceptación y respuestas en [guía 05](../mobile/docs/guia-05.md). Advertencias de dependencias de guía 03 siguen pendientes.

### 2026-11-27 — móvil, guía 04: formulario sin persistencia

- Respaldo completo previo en `C:/Users/antel/Documents/Respaldos/GastroReserva_AntesGuia04_2026-11-27/mobile`. Sin recrear el proyecto ni instalar dependencias.
- `ReservaForm`, `domain/validaciones`, ruta `/reservas/nuevo` y catálogos ficticios; acceso desde lista y registro Stack. Campos de ReservaOperativaCreateRequest, sin inventar atributos de vehículos ni modificar DTO. Selección de terceros sólo académica; autoservicio futuro no enviará clienteId.
- RF-03/RF-05/RF-08, RNF-10/BT-06 avanzan localmente; capacidad individual RN-01 ilustrada, reglas backend intactas. Validación de cliente activo, fecha real, enteros/capacidad y longitud; normalización antes del callback, datos conservados ante errores. Alert no inserta ni hace HTTP.
- 93 pruebas aprobadas, nueve suites; TypeScript y exportación Android correctos. Tres positivos Ana/Luis/Diego y negativos de asociación, fechas, números y capacidad; pruebas de pantalla comprueban ausencia de fetch/mutaciones. Sin nueva auditoría de dependencias: permanecen las advertencias de guía 03.
- Android: vacío y fecha inválida, corrección, entrada con teclado, alerta normalizada y regreso a cinco registros. Se corrigió teclado que tapaba campos con KeyboardAvoidingView/medición de cabecera y se repitió el recorrido. Ocho capturas en mobile/docs/evidencias/guia-04. iOS, rotación, TalkBack completo, defensa oral y API/SQL no certificados.
- No se reejecutó Maven ni se modificaron backend/web/base habitual. Sin commits/push, Docker, CI ni IA. Detalle de adaptación, P01–P09/N10–N13 y nueve respuestas en [guía 04](../mobile/docs/guia-04.md).

### 2026-11-27 — móvil, guía 03 y comprobación nativa

- Respaldo completo anterior a Router en `C:/Users/antel/Documents/Respaldos/GastroReserva_Guia02_2026-11-27_antes_router/mobile`. Se preserva la práctica anterior; `App.tsx` e `index.ts` ya no son la entrada activa. No se regeneró el proyecto ni se actualizó el SDK mayor.
- Once archivos fuente nuevos: Stack, Inicio, listas/fichas de Cliente y Reserva, Ayuda, ruta desconocida, retorno seguro, tarjeta navegable y validador de ID. Se pasan IDs, no objetos completos; `find`/`filter` conservan la relación 1:N. ClienteCard incorpora sólo un texto accesible opcional y sigue recibiendo un callback.
- RNF-01/RNF-10 y BT-06 avanzan como base técnica; representación local de RF-02/RF-05/RF-08. HU-13 y el flujo transaccional móvil siguen pendientes. RN-01 a RN-08 y permisos del backend no cambian. Los clientes ficticios de esta práctica no habilitan un directorio de personas reales en la app final.
- Dependencias instaladas con Expo; se alinearon worklets, reanimated, gesture-handler y font con SDK 57. `expo install --check` correcto y `expo-doctor` **21/21** después de eliminar la duplicación de font mediante versiones compatibles, sin cambios forzados de SDK.
- `npm run typecheck`, `npm test -- --silent` y `npm run export:android`: correctos. **61 pruebas en siete suites**, incluidos ID inválido, cliente inexistente, cero reservas, huérfano y retorno sin historial. Las pruebas unitarias simulan Router; no se presentan como integración nativa.
- El usuario acomodó la ventana. En Pixel 8 se verificaron Ana 2 / Luis 1 / Marta 2 / Diego 0, reserva 101 y Atrás Android a Ana, lista general/desplazamiento, 103→Luis y regreso, 999/abc con recuperación, enlace directo sin historial y ruta desconocida. Fast Refresh actualizó el nombre de Ana y luego se restauró; el archivo de datos coincide con su respaldo. Se guardaron 16 capturas nativas en `mobile/docs/evidencias/guia-03/`.
- Navegación repetida también en React Native Web, sin errores de consola capturados; no sustituye Android. No se verificaron iOS, TalkBack completo, APK propio, producción ni defensa oral del estudiante.
- `npm audit`: seis entradas, tres moderadas y tres altas, cero críticas, en cadenas transitivas de Expo/Router. Pendiente actualización compatible antes de publicar; no se aplicó `audit fix --force` ni un reemplazo ESM incompatible. Compatibilidad 21/21 no significa ausencia de vulnerabilidades. Detalle en la bitácora de la guía.
- Sin cambios Java/SQL/API/web ni datos PostgreSQL; no se reejecutó Maven. Docker/CI/IA continúan aplazados. No hay commits ni push; se preserva output/ y demás trabajo previo.

### 2026-11-27 — configuración Android y primer arranque

- SDK en `C:/Users/antel/AppData/Local/Android/Sdk`, Platform-Tools 37.0.3 y Emulator 37.3.10. Se configuraron ANDROID_HOME y entradas de Path del usuario sin sustituir las anteriores ni cambiar el Java del backend. WHPX instalado y usable; no se alteraron funciones de seguridad/virtualización de Windows.
- El usuario autorizó e inició la descarga de la imagen Google Play x86_64 API 37.0, revisión 8 (Android 17). AVD creado: `Pixel_8`.
- El primer arranque con gráficos automáticos permaneció offline. Se reinició únicamente ese AVD sin borrar datos, con `-gpu software -no-snapshot-load -no-snapshot-save -no-boot-anim -camera-back none -camera-front none`. Android informó `Boot completed in 60449 ms`; ADB respondió `device` y `sys.boot_completed=1`. No se atribuye todavía una causa definitiva al primer intento ni se cambió permanentemente `hw.gpu.mode`.
- Expo Go 57.0.9 instalado (x86_64). Metro local en 8093; la apertura Android respondió correctamente con `exp://127.0.0.1:8093`. No aparecieron errores en la consulta acotada de ReactNativeJS/AndroidRuntime. Esto no sustituye la inspección visual.
- La ventana quedó parcialmente fuera de pantalla, confirmado por el usuario; la captura de la herramienta falló por ese motivo. Se solicitó acomodarla. Selección, secciones, márgenes seguros y Fast Refresh nativo siguen **sin verificar visualmente**.
- `npm run typecheck` y `npm test -- --silent` repetidos: correctos, **14 pruebas en cuatro suites**. No hay cambios de código móvil, Java, SQL ni frontend; sólo documentación del estado. Sin commits/push ni cambios en PostgreSQL.

### 2026-11-27 — móvil, guías 01 y 02

- Se extendió la plantilla Expo existente, sin regenerarla ni modificar backend/frontend. Nueve archivos de aplicación (App + ocho en src), además de la entrada Expo y pruebas. Relación Cliente 1:N Reserva en lugar de Cliente 1:N Vehículo; seis estados reales y baja lógica preservada en ejemplos.
- RNF-01/RNF-10 y BT-06 avanzan parcialmente; práctica de RF-02/RF-05/RF-08. Ninguna regla RN-01 a RN-08 cambia y ninguna historia móvil conectada se marca completa. El directorio de clientes es sólo académico, no autorización para mostrar clientes ajenos en la app final.
- `npm run typecheck`: correcto. `npm test`: **14 aprobadas**, cuatro suites; selección de los cuatro clientes, relación, ambas secciones, callbacks, métricas, vacío y asociación inexistente. `expo install --check`: dependencias compatibles. `npm run export:android`: correcto, 596 módulos; genera bundle, no APK.
- Ejercicio negativo: pasar texto a MetricCard.valor produjo TS2322; el archivo temporal se retiró y TypeScript volvió a pasar.
- Vista previa React Native Web revisada a 390×844: Ana/detalle, Diego/vacío y listado general con dueños; sin errores de consola capturados. No equivale a prueba Android.
- Revisión inicial de esta etapa: el usuario aún no había configurado Android Studio y no se encontró SDK/ADB/AVD configurado. Esa situación fue actualizada posteriormente en el registro «configuración Android y primer arranque» de arriba. Instrucciones en [mobile/README.md](../mobile/README.md).
- `npm audit` reporta tres avisos moderados en la cadena Expo/fingerprint/minimatch, sin altos/críticos. No se aplicó downgrade forzado de SDK; revisión pendiente en una actualización compatible. Versiones fijadas en lockfile, sin secretos ni dependencias/compilados versionados.
- No se reejecutó Maven: no hay cambios Java/SQL/API/permisos. No se tocó PostgreSQL, frontend, Docker, IA ni GitHub; sin commits ni push. Se conservan los archivos de estudio previos de output/.

### 2026-11-04 — actualización del frontend para el grupo

- Se prepara la entrega de los módulos administrativos y operativos del cierre web, sus pruebas, capturas y documentación. Se conserva backend en raíz y frontend vigente en `frontend/`. `INICIO-EQUIPO.md` ahora explica actualización, configuración inicial del salón desde la web y recorrido de estudio.
- Verificación repetida: lint correcto, **79 pruebas Node + 57 Vitest aprobadas**, TypeScript y build Vite correctos. La primera ejecución de Vitest falló por la carpeta temporal del entorno de ejecución; se repitió con TEMP/TMP locales sólo para esa sesión y un trabajador, sin modificar la configuración del proyecto ni del sistema.
- No se cambian Java, SQL, contratos REST ni datos de PostgreSQL; no se repiten Maven ni el recorrido PostgreSQL en esta entrega. Las evidencias del 2026-10-28 se conservan con su fecha y alcance.
- Archivos candidatos revisados para excluir credenciales privadas, dependencias y compilados. Los tokens/contraseñas literales en las pruebas son ficticios. Se preservan el historial Git y sus advertencias previas de seguridad; no es una auditoría exhaustiva del historial.
- El esqueleto móvil local sin terminar y los documentos generados de estudio en `output/` quedan fuera de esta actualización. Compartir código en GitHub no despliega la aplicación ni completa móvil, Docker, CI o IA.

### 2026-10-09 — preparación de entrega conjunta al grupo

- Backend existente en raíz y copia del frontend verificado en frontend/, sin mover ni borrar el original de WebStorm. README e INICIO-EQUIPO.md explican dependencias, JDK 21, base propia, variables privadas, administrador local y datos iniciales.
- Los archivos HTTP compartidos usan variables del entorno privado de IntelliJ. Se conservaron los originales como auth.local.http y clientes.local.http, excluidos por Git, y se añadió una plantilla privada vacía. No se cambiaron contraseñas del sistema ni datos de PostgreSQL.
- No se incluyen node_modules/dist/target/IDE ni la base del autor. Los archivos tmp ya presentes en el historial anterior se preservan, pero se ignoran nuevas incorporaciones de esa carpeta. Sin reescribir historial ni migraciones aplicadas.
- Se detectó una credencial administrativa en un commit previo; quitarla del ejemplo actual no la borra de versiones anteriores. Se advirtió al usuario que cambie esa contraseña si sigue vigente. La entrega no habilita GitHub Actions, Docker ni hosting.
- Verificación de la copia entregable: instalación limpia con npm ci, 79 Node + 19 Vitest, lint/build correctos; backend Maven verify con Java 21, 129 pruebas H2 y BUILD SUCCESS. Escaneo de archivos candidatos sin coincidencias de las credenciales privadas conocidas ni patrones de tokens/claves; no sustituye auditoría exhaustiva del historial.

### 2026-10-09 — frontend web, guía 10: integración final

- Dashboard básico derivado de GET autorizados, MetricCard genérico, carga/vacío/error/reintento y seis estados reales. RF-02/RNF-09; RF-14/RF-20/HU-18 web siguen parciales.
- ErrorBoundary raíz y demostración aislada; 19 Vitest con jsdom/Testing Library sumadas a las 79 Node. Lint/build correctos; npm audit sin vulnerabilidades reportadas. Verificación Maven Java 21: 129 H2, BUILD SUCCESS.
- Preview con API/PostgreSQL temporal: F01–F12 adaptados, relación y auditoría preservadas, 409 real y error de red visible. Sin modificar Java, SQL, permisos ni datos habituales. Servicios temporales apagados y pruebas conservadas.
- `.env.production` sólo para build local, plantilla SPA y procedimiento HTTPS/CORS sin publicación. Documentación y 50 respuestas en el frontend de WebStorm; Network/defensa oral y comprobación móvil no certificadas. Docker/GitHub/IA aplazados.

### 2026-10-09 — frontend web, guía 09: búsqueda, filtros y modales

- RF-02/RNF-09, preservando RF-05/HU-06 y RF-08/HU-15: ocho componentes UI independientes del dominio, búsquedas adaptadas, filtros AND y campos OR, paginación 5/10/20 posterior al filtrado, límites/reset y EmptyState. Reserva conserva sus seis estados; no se agregaron vehículos, documento ni activo a su modelo.
- ConfirmDialog/Modal nativos, selección pendiente, foco inicial seguro y restauración con fallback, Escape/cancelar sin HTTP, bloqueo de doble envío/cierre durante escritura y errores visibles. Baja lógica del cliente y cancelación de reserva mantienen los contratos existentes. RN-01/RN-02/RN-03/RN-08 intactas.
- 79 pruebas Node, 8 UI React y 12 hooks React aprobadas; lint/build correctos. Recorrido real de navegador en base temporal: filtro combinado y páginas, baja de última fila con ajuste 3→2, reactivación y alta cliente, corrección de titular, cancelación con motivo e historial de reserva y modal a 390 px. Consola sin errores capturados.
- Documentación y 40 respuestas en `C:/Users/antel/WebstormProjects/gastroreserva1/docs/guia-09.md`, evidencias en `docs/evidencias/guia-09` del frontend. Defensa oral no certificada. El desarrollo queda en el proyecto de WebStorm; este repositorio sólo actualiza documentación en este incremento.
- Sin cambios Java/SQL/REST/permisos/dependencias/.env. No se reejecutó Maven ni se tocaron datos habituales. Servicios de prueba apagados al finalizar, archivos temporales conservados. Docker/GitHub/IA siguen aplazados; guía 10 pendiente de recibir.

### 2026-10-08 — frontend web, guía 07: Cliente 1:N Reserva

- Adaptación de RF-02/RF-03/RF-04/RF-08, HU-06/HU-15 y RNF-05/RNF-09, preservando RN-01/RN-02/RN-03/RN-08. No se copiaron vehículos, placas ni eliminación física al dominio de reservas.
- Web en `C:/Users/antel/WebstormProjects/gastroreserva1`: carga paralela autorizada, Map por cliente, filtro local, alta, GET de detalle/historial, formulario de corrección y cancelación confirmada; sin GET por fila ni cambios locales ficticios ante error. MESERO usa cliente proyectado en agenda sin consultar el catálogo protegido.
- Nuevo PUT `/api/reservas/{id}/datos-cliente` para ADMINISTRADOR/HOST, sólo SOLICITADA, cliente activo y motivo. `version` en DTO protege contra edición obsoleta (409); repetición idéntica no agrega eventos. Programación, capacidad y creador se conservan. No habilita edición irrestricta, reprogramación, DELETE físico ni reactivación de CANCELADA.
- V9 añade historial de cliente/observaciones anteriores y nuevos, FKs/checks/índices. V1–V8 intactas. Pruebas de actualización V8→V9 verifican conservación de reserva y evento existentes; permiso/propiedad/estado/errores comprobados por HTTP.
- Frontend: **58 pruebas**, lint y build correctos. Backend: verify H2 de 128 pruebas antes del último caso de migración; suite final completa de **129 pruebas en PostgreSQL 17**, cero fallos/errores/omitidas, BUILD SUCCESS. Comando: `scripts/verify-postgres.ps1 -MavenRepository C:/Users/antel/.m2/repository -Offline`, JDK 21. Reportes conservados en `C:/Users/antel/AppData/Local/Temp/gastro-pg-test-3fc09e51a6f147098a54b33cadac42f5`.
- Navegador + API 18082/PostgreSQL aislados: relación 2:1 de tres reservas iniciales, filtros/vacío sin HTTP adicional, alta 201, edición descartada sin PUT, corrección 200 sin duplicar reserva, auditoría antes/después, cancelación 200 manteniendo fila, conflicto 409 conservando texto y GET de persistencia. Evidencias y 40 respuestas adaptadas en `docs/guia-07.md` del frontend. No son capturas de DevTools Network; éstas y defensa oral quedan para el estudiante.
- Sin modificar base habitual, credenciales, dependencias, Docker, IA ni GitHub. Se requiere reiniciar el backend del usuario para aplicar V9 y cargar el contrato. Guías 08–10 pendientes, no se marca toda la web terminada.

### 2026-10-08 — frontend web, guía 06

- RF-02/RF-03/RF-05, HU-06 y RNF-09: CRUD administrativo de clientes en el proyecto web separado. GET por id antes de editar, único formulario POST/PUT, cancelación sin mutación, errores conservando campos, sustitución por id, DELETE confirmado y filtros Activos/Inactivos/Todos con reactivación.
- Se agregó DELETE /api/clientes/{id} → 204 sin body: baja lógica transaccional, idempotente, sin borrar reservas/historial ni desactivar la cuenta vinculada. PUT permite reactivar. No se alteraron RN-01 a RN-08; nuevas reservas siguen requiriendo cliente activo, capacidad y ausencia de solapamientos.
- Pruebas HTTP nuevas: ADMINISTRADOR/HOST, rechazo 401/403, 400/404/409, idempotencia PUT/DELETE, conservación de reserva/historial/usuario y rechazo de nueva reserva para un cliente inactivo.
- Verificación final JDK 21 / Maven offline verify: **118 pruebas H2, 0 fallos, 0 errores, 0 omitidas, BUILD SUCCESS**. Frontend: **44 pruebas**, lint y build correctos.
- Navegador → Spring Boot 18081 → PostgreSQL 17 temporal: alta 201, detalle 200, PUT 200/409, cancelación, DELETE 204, reserva conservada, exclusión de inactivos y reactivación. GET/DELETE 404 reales se demostraron retirando únicamente un perfil ficticio sin reservas de esa base aislada. No se usó ni alteró la base habitual.
- Documentación frontend en docs/guia-06.md: adaptación explícita a baja lógica, contratos, recorrido, capturas UI y 35 respuestas. No se afirma evidencia DevTools Network ni Swagger UI; defensa oral/capturas Network pendientes del estudiante. La suite completa de 118 no se repitió contra PostgreSQL; allí se ejecutó el recorrido HTTP.
- Sin migraciones nuevas (activo ya existía), cambios de permisos/CORS, dependencias, commits, push, Docker ni IA. Servicios de prueba apagados al finalizar; logs/datos temporales conservados.

### 2026-10-08 — frontend web, guía 05

- Proyecto separado en `C:/Users/antel/WebstormProjects/gastroreserva1`: URL pública VITE_API_URL, apiClient con fetch/JSON/response.ok, services, GET reales y POST cliente/reserva operativa. Adaptación Cliente 1:N Reserva con catálogos reales e IDs numéricos.
- RF-01/RF-02/RF-03/RF-05/RF-08 y RNF-09: login JWT en memoria, guardas por rol, loading/error/vacío/submitting, errores por campo, bloqueo de duplicados, respuesta del servidor incorporada a tabla y campos conservados al fallar. RN-01/RN-02/RN-03 siguen en backend; no se agregó autoservicio ni transiciones web.
- Se retiraron del formulario conectado los ejercicios locales no contractuales de guía 04. Mocks conservados sólo como referencia/pruebas; no son fallback de API.
- Se detectó que una ruta desconocida autenticada devolvía 500. ApiExceptionHandler ahora responde 404 ROUTE_NOT_FOUND para NoResourceFoundException/NoHandlerFoundException, sin alterar el 401 anónimo. Prueba de regresión agregada.
- Verificación final backend con JDK 21 y Maven offline: **112 pruebas H2, 0 fallos, 0 errores, 0 omitidas, BUILD SUCCESS**. Frontend: **32 pruebas aprobadas**, lint y build correctos.
- Recorrido navegador → Spring Boot → PostgreSQL 17 temporal: altas 201 de ambas entidades, GET persistidos incluso tras reiniciar API, 409/422, permisos mesero, CORS permitido/rechazado, body 400, ruta 404 y conexión caída. No se alteró el PostgreSQL habitual ni se usaron credenciales reales; no se repitió la suite completa de 112 casos contra PostgreSQL.
- Evidencias/contratos/30 respuestas en `docs/guia-05.md` del frontend. Swagger UI no está instalado: contraste realizado con Controller/DTO y HTTP real. Capturas DevTools Network y defensa oral quedan explícitamente pendientes; no se presentan capturas de UI como evidencia de esa pestaña.
- No hubo nuevas migraciones, dependencias, cambios de permisos/CORS, commits, push, Docker ni IA.

### 2026-10-08 — frontend web, guía 04

- Proyecto separado en `C:/Users/antel/WebstormProjects/gastroreserva1`: formularios controlados de clientes y reservas, tipos de estado/objeto de envío separados, validadores puros, errores por campo, Limpiar, contador y espera simulada de 500 ms con bloqueo/cancelación.
- Adaptación de RF-03/RF-05/RF-08 y RNF-09 sólo a nivel visual. Select de clientes activos y capacidad individual local; disponibilidad, solapamiento, permisos y estados siguen bajo autoridad backend. No se crea ningún registro ni se alteran las tablas mock.
- Documento/dirección/checkbox y referencia normalizada cumplen la práctica docente como datos locales explícitamente excluidos de los contratos REST; no se ampliaron entidades ni migraciones. La integración futura deberá separar estos ejercicios del formulario real.
- Frontend: build/lint correctos, 15 pruebas unitarias aprobadas; recorrido manual de errores/éxito, normalización, IDs, limpieza, bloqueo, cancelación y pantallas de 1366/390/320 px. Detalle y evidencias en `docs/guia-04.md` del frontend.
- No se cambió código Java, contratos, permisos ni PostgreSQL; no se reejecutó Maven. Guías 05–10 pendientes de recibir; Docker, GitHub e IA siguen aplazados.

### 2026-10-08 — frontend web, guías 01–03

- Proyecto separado en `C:/Users/antel/WebstormProjects/gastroreserva1`; su documentación y evidencia están en `docs/guia-03.md` y `docs/PA-03-status.md` de esa carpeta.
- Guía 03 adaptada a Cliente 1:N Reserva: interfaces, arreglos tipados, tablas con props/map/key/find, estados, estadísticas y vacíos. 6 clientes y 8 reservas simuladas; sin consumir API ni alterar PostgreSQL.
- Trazabilidad parcial de RF-02/RF-05/RF-08 y RNF-09: representación visual. Estados coherentes con RN-01/RN-03, sin sustituir validaciones backend ni marcar gestión real completa.
- Build y lint del frontend correctos; navegación, listas, vacío, relación ausente, cambio de una fila y responsive verificados. Prueba intencional de TS2322 ejecutada y revertida.
- No se modificó código Java ni migraciones en este incremento; no se reejecutó Maven. Formularios, autenticación web, integración HTTP, móvil e infraestructura siguen pendientes.

### 2026-08-15 — incremento de base técnica

- Línea base previa: `mvn test` compiló con Java 21, pero falló la única prueba porque dependía de PostgreSQL y no había credencial disponible.
- Corrección de reproducibilidad: el wrapper de Windows quedó compatible con una carpeta `.m2` normal y se documentó cómo activar el JDK 21 ya instalado.
- Migración: Flyway ejecuta `V1__create_zonas_and_mesas.sql` sobre una base efímera y Hibernate valida el esquema resultante.
- Comando de verificación: `.\mvnw.cmd test`.
- Resultado: compilación exitosa y pruebas sin fallos después de integrar el starter Flyway requerido por Spring Boot 4.

### 2026-08-15 — contratos de zonas y mesas

- Se sustituyó la exposición directa de JPA por DTO de entrada/salida y una capa de servicios transaccional.
- Se agregaron filtros, consulta por id, creación y actualización para zonas y mesas.
- Se normalizan textos, se impiden nombres de zona y números de mesa duplicados y se exige una zona existente.
- Los errores de validación, inexistencia y conflicto usan respuestas REST uniformes con estados `400`, `404` y `409`.
- Verificación: `.\mvnw.cmd verify` finalizó con **13 pruebas, 0 fallos y 0 errores**.

### 2026-08-15 — autenticación, usuarios y roles

- Flyway V2 incorpora usuarios sin mezclar el concepto de seguridad con la futura entidad de negocio `Cliente`.
- Se implementaron los roles `ADMINISTRADOR`, `HOST`, `MESERO` y `CLIENTE`, contraseñas BCrypt, registro público limitado a cliente y login JWT HS256.
- Un administrador puede listar, filtrar, crear, actualizar y cambiar contraseñas de usuarios; ningún contrato expone hashes.
- Zonas y mesas permiten consulta a administrador/host/mesero y escritura sólo a administrador; cliente y anónimo reciben `403`/`401` JSON.
- Cada petición protegida vuelve a resolver en base de datos el estado y rol vigentes, por lo que los cambios de permisos tienen efecto inmediato.
- Verificación intermedia: `.\mvnw.cmd test` finalizó con **19 pruebas, 0 fallos y 0 errores**.

### 2026-08-15 — clientes y turnos

- Flyway V3 incorpora `clientes` y `turnos` con unicidad, relaciones, capacidad positiva, estado y marcas temporales.
- El registro público crea o vincula el perfil de negocio por correo sin mezclarlo con las credenciales; el cliente puede consultar y actualizar únicamente su perfil.
- Administrador y host pueden consultar, filtrar, crear y actualizar clientes; las respuestas nunca exponen la entidad JPA ni datos de contraseña.
- Los turnos admiten consulta y filtros para administrador/host/mesero, mientras la escritura queda limitada al administrador; se validan capacidad positiva y ventana horaria no vacía.
- Verificación: `.\mvnw.cmd test` finalizó con **27 pruebas, 0 fallos y 0 errores**.

### 2026-08-15 — disponibilidad y reservas

- Flyway V4 incorpora `reservas` e `historial_reservas`, estados contractuales, intervalos, versión optimista, relaciones, restricciones e índices operativos.
- La consulta de disponibilidad combina mesas activas, zona, capacidad individual, capacidad restante del turno y reservas que ocupan el intervalo.
- La creación bloquea turno y mesa antes de validar y persistir, impide superar capacidades y rechaza solapamientos de estados activos.
- Cliente crea/lista/cancela únicamente reservas propias; administrador/host registra reservas operativas y administrador/host/mesero consulta agenda y transiciona estados.
- Cada creación y transición registra estado anterior/nuevo, motivo, usuario y fecha; se probaron secuencia válida, estado final inmutable y autoría.
- Verificación final: `.\mvnw.cmd verify` finalizó con **35 pruebas, 0 fallos y 0 errores** y generó el JAR ejecutable.

### 2026-08-15 — documentación del Parcial 1

- Se consolidó el material inicial de visión, glosario y backlog sin modificar la carpeta original del Escritorio.
- `docs/README.md` indexa visión/contexto, actores, catálogo RF/RNF, RN-01 a RN-08, casos de uso/mapa, flujo crítico, modelo conceptual, DER, diccionario, arquitectura y backlog con aceptación.
- Los documentos distinguen alcance contractual, diseño futuro y evidencia realmente implementada.
- `AGENTS.md` conserva las reglas de trabajo y stack para futuras continuaciones.
- Verificación documental: **10 archivos Markdown**, más de **10 000 palabras**, **0 enlaces relativos rotos** y credencial administrativa restaurada a marcador seguro en `auth.http`.

### 2026-08-20 — check-in y reasignación trazable

- Flyway V5 amplía `historial_reservas` con tipo de evento, mesa anterior y mesa nueva, agrega sus claves foráneas/índices y restringe el estado operativo de mesa a `DISPONIBLE` u `OCUPADA`.
- `PATCH /api/reservas/{id}/check-in` permite a administrador/host pasar únicamente una reserva `CONFIRMADA` a `SENTADA`, conservando o cambiando mesa después de validar actividad, capacidad, disponibilidad operativa y solapamiento.
- `PATCH /api/reservas/{id}/mesa` reasigna reservas `CONFIRMADA` o `SENTADA`, exige motivo y conserva ambos extremos, actor y fecha en un evento append-only.
- Reserva y mesas se bloquean pesimistamente; las mesas se adquieren en orden de identificador para reducir interbloqueos durante operaciones concurrentes.
- El endpoint genérico ya no puede producir `SENTADA`; finalizar una visita sentada libera la mesa ocupada.
- Verificación final: `.\mvnw.cmd verify` finalizó con **38 pruebas, 0 fallos y 0 errores** y generó el JAR ejecutable.

### 2026-08-24 — auditoría y correcciones del backend actual

- Se corrigió la declaración dañada de `UsuarioController`, que impedía compilar el proyecto.
- RN-08 ahora exige el motivo de reasignación también dentro de `ReservaService`, además de la validación del contrato HTTP, para conservar la regla en la autoridad de negocio.
- Se agregó una prueba que rechaza motivos vacíos y comprueba que no cambien ni la mesa ni el historial.
- Se corrigieron contradicciones documentales sobre RN-08 y los estados operativos de mesa.
- Verificación final: `.\mvnw.cmd verify` finalizó con **39 pruebas, 0 fallos y 0 errores** y generó el JAR ejecutable.

### 2026-09-30 — carta básica y productos del menú

- Alcance: RF-10, HU-08 y HU-16, con filtros RF-02, validaciones RF-03 y DTO/permisos. La carta es la base del futuro pedido; no se marca RN-04, RN-05 ni RN-06 como implementada.
- Flyway V6 agrega `productos_menu`, precio `NUMERIC(12,2)`, disponibilidad, marcas temporales y nombre normalizado único. No se reescribieron V1–V5.
- `/api/productos-menu` permite al administrador crear, consultar, filtrar y actualizar productos. `/api/carta` permite a todos los roles autenticados consultar exclusivamente productos disponibles, incluyendo la consulta por id.
- Se rechazan nombres vacíos/duplicados, precios no positivos, exceso de precisión y campos inválidos. La baja es lógica mediante `disponible=false`, sin eliminar identidades.
- Se agregaron 27 pruebas: servicio/persistencia, validación directa, unicidad en base, filtros literales, disponibilidad, JWT administrativo, roles y respuestas 400/401/403/404/409. La prueba de migraciones se actualizó a V6 y verifica que no haya pendientes ni fallos de validación.
- Verificación final con JDK 21: `.\mvnw.cmd '-Dmaven.repo.local=C:/Users/antel/.m2/repository' -o clean verify` finalizó con **66 pruebas, 0 fallos, 0 errores y 0 omitidas**, `BUILD SUCCESS` y JAR ejecutable.
- Se usó la caché local de Maven explícita porque el entorno restringido intentaba usar `C:/.m2/repository`; la compilación necesitó acceso normal a esa caché. No se cambió la configuración del proyecto para resolverlo.
- Las pruebas usan H2 temporal en modo PostgreSQL. No se ejecutó V6 sobre el PostgreSQL del usuario ni se reinició su aplicación; se aplicará al próximo arranque. La validación en PostgreSQL real queda pendiente.
- `carta.http` contiene el recorrido manual, guarda el id automáticamente e incluye errores esperados. Los cambios previos del usuario en `auth.http` y `clientes.http` se preservaron; no se agregaron credenciales, commits ni publicaciones.
- Se actualizaron API, permisos, diccionario/DER, requisitos y backlog; se corrigieron notas obsoletas sobre la existencia de Git y Node. No se modificó el frontend.
- Siguiente incremento: mesa abierta y pedidos con ítems, precio histórico y total operativo (RN-04 a RN-06); después estados de atención, feedback y reportes.

### 2026-10-08 — cierre del backend principal

- Se verificó y consolidó el incremento iniciado previamente: V7 para aperturas/pedidos/ítems/auditoría, V8 para feedback; reglas RN-04 a RN-07 y soporte de RF-11 a RF-14, RF-18 a RF-20 y HU-19.
- Se integraron permisos por rol y responsable, bloqueo transaccional del origen, estados terminales, precios históricos y protección de finalización con pedidos pendientes. Reserva/mesa abierta/pedido quedan coordinados sin agregar pagos ni facturas.
- Sesión actual, opciones de reserva para el cliente, CORS y zona horaria configurables preparan el consumo desde React y React Native.
- Se corrigió la consulta del reporte de ocupación: totales y ocupadas se obtienen en un mismo snapshot SQL en vez de dos lecturas independientes.
- `BackendPrincipalHttpIntegrationTest`: 11 escenarios con JWT real y HTTP, incluidos flujo completo, errores, acceso ajeno, cambio de rol/actividad, responsable y CORS.
- `ConcurrencyIntegrationTest`: 13 escenarios con dos hilos/transacciones y esquema aislado; capacidad/solapamiento, pedido único, ítems sin pérdida, apertura única, feedback único y pedido contra finalización.
- `MigrationUpgradeIntegrationTest`: esquema temporal en V5 con dato existente, actualización a V8 y comprobación de conservación/checksums. La prueba habitual comprueba también migraciones desde cero.
- Comando H2: `.\mvnw.cmd '-Dmaven.repo.local=C:/Users/antel/.m2/repository' -o verify`, Temurin 21. Resultado a las 13:00 (America/La_Paz): **111 pruebas, 0 fallos, 0 errores, 0 omitidas, BUILD SUCCESS**.
- Comando PostgreSQL: `.\scripts\verify-postgres.ps1 -MavenRepository C:/Users/antel/.m2/repository -Offline`. PostgreSQL 17 temporal, misma suite: **111 pruebas, 0 fallos, 0 errores, 0 omitidas, BUILD SUCCESS** a las 13:03. Instancia apagada correctamente; logs y reportes conservados en la ruta temporal informada por el script.
- Se actualizaron documentos 01–08, índice, README y matriz; se agregó `docs/09-backend-handoff.md` con contratos, fórmulas y límites explícitos. `recorrido-backend.http` y `mesas-abiertas.http` preparan demostración con ids automáticos. Los `.http` se entregan para ejecución manual; no se ejecutaron sobre los datos del usuario.
- Se preservaron los cambios anteriores de `auth.http` y `clientes.http`; revisar sus credenciales antes de una publicación futura. Se ignoró `http-client.private.env.json`. No se hicieron commits, push, Docker ni integración IA, y no se modificó el frontend ni el PostgreSQL habitual.
- **Cierre:** backend principal funcional y verificado para comenzar integración frontend. El proyecto académico completo sigue pendiente de interfaces, móvil, infraestructura e IA aplazadas.
