# GastroReserva — documentación del proyecto

**Preparación Render, 2026-12-08:** [Dockerfile Java 21, variables y límites](12-render-backend.md).
Sólo preparación local; imagen Docker, publicación y conexión remota pendientes.

**Entrega para el grupo, 2026-12-06:** [código, APK, verificaciones y límites](11-entrega-github.md). Backend en raíz, web en `frontend/`, móvil en `mobile/`; APK distribuido como archivo de Release, no dentro del historial Git. Las notas anteriores de guías se conservan como evidencia histórica.

**Teléfono físico por Wi-Fi local:** [APK 1.1.1, descarga, red y pruebas](../mobile/docs/wifi-local.md). El usuario confirmó salud y solicitud de reserva desde su teléfono. APK terminado y firma/manifiesto/bundle/URL verificados; el recorrido físico integral sigue sin certificarse. No se modificó el firewall ni se publicó el servidor.

**Vigente, 2026-12-06: [cliente y mesero móviles](../mobile/docs/cliente-mesero-2026-12-06.md).** Implementación, 437+36 pruebas móviles, regresión backend/web y 67 peticiones con adaptadores reales sobre PostgreSQL temporal correctas. APK 1.1.0 solicitado; compilación, recorrido nativo e infraestructura se distinguen. Los apartados de guías siguientes conservan su estado histórico.

**Actualización vigente: guías móviles 13–15, 2026-12-06.** [Cámara y fotos](../mobile/docs/guia-13.md), [calidad y diagnóstico](../mobile/docs/guia-14.md), [APK/AAB](../mobile/docs/guia-15.md), [entrega](../mobile/ENTREGA_FINAL.md) y [evidencia QA](../mobile/CONTROL_QA.md). V11 agrega adjuntos de reserva. [APK generado, firma verificada e instalación en Pixel 8](../mobile/docs/build-apk-2026-12-06.md); arranque sin Metro y diagnóstico HTTP 200 comprobados, recorrido autenticado pendiente. No se marca la experiencia final cliente/mesero como completa.

**Actualización vigente: guía móvil 12, 2026-12-06.** [SQLite, pendientes y sincronización versionada](../mobile/docs/guia-12.md). 357 tests móviles, 136 backend H2/PostgreSQL, 136 web y 71 peticiones temporales; tipos/builds correctos. V10 agrega versión a Cliente. El registro siguiente es histórico; la matriz de la guía 12 distingue pruebas automáticas de recorridos Android pendientes.

**Actualización posterior: guía móvil 11, 2026-11-27.** [Sesión segura y pruebas](../mobile/docs/guia-11.md): SecureStore, guardia, identidad vigente, expiración y logout. 305 pruebas móviles, 129 backend, 136 web, 101 peticiones aisladas y tipos/builds correctos. Login, restauración, listado y logout comprobados en Android. No completa el CRUD nativo pendiente ni la experiencia final cliente/mesero.

Esta carpeta reúne los entregables académicos y técnicos del PA-03. Guías móviles 01–12 en `mobile/`: clientes/reservas persistidos, sesión segura y copia SQLite, separados de la práctica en memoria. Las evidencias anteriores conservan sus conteos y límites por etapa. Versión de Cliente disponible y exigida en sincronización; PUT online clásico sin ese requisito. Experiencia móvil final cliente/mesero, despliegue, Docker, CI e IA pendientes.

## Entregables del Parcial 1

| Requisito de entrega | Documento | Estado documental |
|---|---|---|
| Visión y contexto del cliente | [01-vision-context.md](01-vision-context.md) | Completo |
| Matriz de actores, objetivos y responsabilidades | [02-actors-responsibilities.md](02-actors-responsibilities.md) | Completo |
| Catálogo RF/RNF trazable | [03-requirements-catalog.md](03-requirements-catalog.md) | Completo; estado funcional indicado por requisito |
| Reglas de negocio numeradas | [04-business-rules.md](04-business-rules.md) | Completo; RN-01 a RN-08 implementadas y probadas en backend |
| Casos de uso o mapa de historias | [05-use-cases-story-map.md](05-use-cases-story-map.md) | Completo |
| Modelo conceptual, DER y diccionario inicial | [06-data-model.md](06-data-model.md) | Completo para Flyway V1–V10 |
| Arquitectura, modularidad, hexagonal y Git | [07-architecture-decisions.md](07-architecture-decisions.md) | Completo como decisión; Git inicializado, flujo de ramas documentado |
| Backlog y criterios de aceptación | [08-backlog-acceptance.md](08-backlog-acceptance.md) | Completo y priorizado |

## Seguimiento y evidencia

- [Guía móvil 11](../mobile/docs/guia-11.md): implementación, diferencias de contrato, aceptación P01–P08/N09–N12, evidencia nativa, regresión y ocho respuestas para la defensa.
- [INICIO-EQUIPO.md](../INICIO-EQUIPO.md): descargar el repositorio conjunto y arrancar backend y frontend con base/credenciales propias. React se incluye en [frontend/](../frontend/README.md); ya no hace falta acceder a la carpeta personal de WebStorm del autor.

- [PA-03-status.md](PA-03-status.md): matriz viva de cobertura real, brechas y verificaciones.
- [README principal](../README.md): requisitos locales, configuración, arranque, pruebas y API actual.
- [09-backend-handoff.md](09-backend-handoff.md): contratos, permisos, límites y guía para integrar el frontend.
- [10-web-admin-cierre.md](10-web-admin-cierre.md): módulos web, aceptación, resultados de pruebas, recorrido y siguiente etapa Android/React Native.
- [Guías móviles 01 a 11](../mobile/README.md): adaptación Cliente 1:N Reserva, Android Studio/Expo, práctica local, diagnóstico, datos remotos y sesión segura.
- [Guía móvil 10](../mobile/docs/guia-10.md): reservas reales, FK, corrección con versión, cancelación/historial, 279 pruebas/44 solicitudes reales, aceptación adaptada y ocho respuestas para la defensa. Límites nativos explícitos.
- [Guía móvil 09](../mobile/docs/guia-09.md): clientes persistidos, acceso administrativo, contratos, 241 pruebas/35 peticiones reales, adaptación de baja lógica, aceptación y ocho respuestas para la defensa. Límites nativos y de concurrencia explícitos.
- [Guía móvil 08](../mobile/docs/guia-08.md): configuración de URL pública, contrato real de salud en texto, HTTP/timeout/formato, aceptación y siete respuestas para la defensa.
- [Guía móvil 07](../mobile/docs/guia-07.md): dominio puro, contrato de repositorio, adaptador local separado del estado editable, hook de indicadores, aceptación y siete respuestas para la defensa.
- [Guía móvil 06](../mobile/docs/guia-06.md): reservas locales, relación 1:N, corrección limitada/cancelación con historial, aceptación, evidencias y ocho respuestas para la defensa.
- [Guía móvil 05](../mobile/docs/guia-05.md): Context/reducer, CRUD de clientes en memoria, integridad de relaciones, pruebas, capturas y nueve respuestas para la defensa.
- [Guía móvil 04](../mobile/docs/guia-04.md): formulario, validaciones del contrato de reserva, aceptación, capturas, problema de teclado corregido y nueve respuestas para la defensa.
- [Guía móvil 03](../mobile/docs/guia-03.md): Expo Router, mapa de rutas, aceptación A01–A16, capturas nativas, bitácora, avisos de dependencias y respuestas para la defensa.
- Frontend vigente en [frontend/](../frontend/README.md): [guía 10](../frontend/docs/guia-10.md) contiene adaptación, aceptación y 50 respuestas; [matriz de pruebas](../frontend/docs/evidencias/guia-10/matriz-fullstack.md) registra capturas y límites; [despliegue](../frontend/docs/despliegue.md) prepara publicación sin afirmar que esté desplegada. Las guías anteriores se conservan como evidencia histórica; no es necesario acceder a la copia personal antigua de WebStorm.
- `auth.http`, `usuarios.http`, `clientes.http`, `zonas.http`, `mesas.http`, `turnos.http`, `reservas.http`, `carta.http`, [recorrido-backend.http](../recorrido-backend.http) y [mesas-abiertas.http](../mesas-abiertas.http): ejemplos IntelliJ HTTP Client.
- [scripts/verify-postgres.ps1](../scripts/verify-postgres.ps1): verificación aislada con PostgreSQL real.
- `src/main/resources/db/migration`: esquema versionado mediante Flyway.
- `src/test`: pruebas automáticas de contratos, reglas y permisos.

## Regla de mantenimiento

Los documentos de alcance describen todo lo obligatorio, mientras `PA-03-status.md` distingue lo completo, parcial, ausente y bloqueado. No se debe presentar una función futura como implementada hasta que tenga código y evidencia de verificación.
