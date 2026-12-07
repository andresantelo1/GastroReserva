# Guía 13 — cámara, galería y adjuntos de reserva

Adaptación académica: Cliente 1:N Reserva, no Vehículo. No cambia RN-01–RN-08 ni agrega pagos. Trazabilidad: RF-01 (permisos), RF-03 (validación), RF-08 (reservas), RNF-02/03/04/06/07 (migraciones, seguridad, DTO, errores y pruebas). Las fotos son práctica complementaria, no una nueva obligación comercial del MVP. Autor/fecha del adjunto no sustituyen el historial de estados de RF-04.

## Implementación

- `src/app/remoto/fotos.tsx`: elegir una reserva real, Galería o Cámara, vista LOCAL y botón de envío explícito. Cancelación, denegación, carga y errores controlados. Cambiar reserva descarta la selección anterior; salir cancela/ignora respuestas tardías.
- `src/domain/fotos.ts`: validación pura (JPEG/PNG, hasta 4 MiB, 16 megapíxeles y 8192 píxeles por lado).
- `src/infra/http/fotosApi.ts`: FormData con campo `foto` y Bearer; **sin Content-Type manual**, timeout de 10 segundos, cancelación y cierre de sesión ante 401. Valida el DTO de respuesta.
- `expo-image-picker` 57.0.22 compatible con SDK 57. El permiso de cámara se solicita sólo al tocar el botón. No se pide acceso general a fotos; se usa el selector del sistema. Micrófono bloqueado en la configuración del binario propio.
- Backend nuevo: `POST /api/reservas/{id}/foto` → 201; `GET /api/reservas/{id}/fotos` → lista; `GET /api/reservas/{id}/fotos/{uuid}` → bytes privados. Sólo ADMINISTRADOR/HOST, comprobados también en servicio.
- Flyway **V11** crea `fotos_reservas`: UUID PK, FK reserva y autor, nombre único, tipo, tamaño y fecha. No se modifica ninguna migración anterior. DTO explícito, sin exponer JPA.
- Archivo con UUID en `archivos-dev/` o `FOTOS_DIRECTORIO`, fuera de recursos públicos y de Git. Se verifica contenido real, se decodifica y recodifica sin EXIF; un rollback intenta retirar únicamente el archivo recién creado. La reserva, su versión y su historial no cambian.

## Pruebas y límites

Pruebas automáticas en `__tests__/fotos-*.test.*`, `FotoReservaIntegrationTest` y `scripts/smoke-mobile-fotos.mjs` (desde la raíz del backend: `scripts/verify-mobile-clientes.ps1 -Scenario fotos`). El script usa PostgreSQL/API/archivos temporales; rechaza el puerto habitual 8080, y reinicia únicamente su servidor para comprobar persistencia. Matriz final en `../CONTROL_QA.md`.

| Caso de la guía | Cobertura |
|---|---|
| P01 lista de reservas, P02 exige selección | Pantalla automatizada; recorrido Android se registra por separado |
| P03–P04 selector y vista local | Pantalla con picker simulado; no prueba hardware |
| P05 envío explícito con UUID | HTTP real temporal y prueba pantalla; subida nativa sólo si se observa |
| P06 formato/tamaño inválido | Backend y cliente; HTTP 400/413 |
| P07 permiso contextual, P08 denegación | Pruebas simuladas; diálogo Android requiere decisión del usuario |
| N09 cámara ausente / N10 permiso denegado | Mensaje, galería alternativa; no se cambia la privacidad del teléfono |
| N11 límite / N12 sesión | HTTP y pruebas automáticas, sin falso éxito |

Un preview no demuestra persistencia: usar **Consultar adjuntos guardados**. La URL devuelta requiere Bearer y no es pública. Se conserva el original sólo en el teléfono temporalmente; en servidor queda la imagen procesada. No usar documentos, rostros ni fotos privadas para esta práctica. El almacenamiento local no es CDN, antivirus, copia de seguridad, política de retención ni solución multi-servidor. Un fallo del proceso entre disco y commit puede dejar un huérfano: no se promete transacción atómica entre filesystem/PostgreSQL. Reintentar un POST puede crear otro adjunto; ante timeout consultar antes de repetir. No hay subida offline.

## Ocho respuestas para defender

1. **Abrir fotos:** la pantalla pide reservas al backend y permite elegir su ID real.
2. **Sin reserva:** aparece un aviso; no abre galería ni permite una foto sin dueño.
3. **Galería:** Android deja elegir una imagen, sin dar acceso a toda la biblioteca.
4. **Vista previa:** sólo está en el teléfono; todavía no se envió.
5. **Subir:** manda bytes con FormData y el token. El servidor devuelve 201 y UUID; una consulta posterior confirma que quedó guardada.
6. **Archivo inválido:** se rechaza en la app y también en el servidor, aunque alguien falsee la extensión o MIME.
7. **Cámara:** pide permiso justo cuando la necesitás, no al abrir la app.
8. **Denegar:** es válido; muestra un aviso y podés seguir usando Galería.

Referencias: [Expo ImagePicker](https://docs.expo.dev/versions/latest/sdk/imagepicker/), documentación de la versión instalada en `node_modules/expo-image-picker`. No se actualizó el SDK completo.
