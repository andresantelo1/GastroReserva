# GastroReserva 1.1.1 - entrega del proyecto y APK Wi-Fi

Fecha: 2026-12-06. Entrega académica para compartir con el grupo, no despliegue productivo.

## Descargar

- [Repositorio completo](https://github.com/andresantelo1/GastroReserva): **Code > Download ZIP**, o clonar la rama `main`.
- [APK Android GastroReserva Wi-Fi 1.1.1](https://github.com/andresantelo1/GastroReserva/releases/download/v1.1.1-wifi/GastroReserva-WiFi-1.1.1.apk).
- [Release y archivos adjuntos](https://github.com/andresantelo1/GastroReserva/releases/tag/v1.1.1-wifi), incluido `SHA256SUMS.txt`.
- El APK se distribuye en Releases y no dentro del ZIP ni del historial Git. No requiere Expo Go ni Metro.

## Contenido

| Carpeta | Contenido |
|---|---|
| Raíz, `src/`, `pom.xml` | Backend Java 21/Spring Boot, PostgreSQL y Flyway V1 a V11. |
| `frontend/` | Web de administración y recepción; abrir esta carpeta en WebStorm. |
| `mobile/` | React Native/TypeScript/Expo: cliente, mesero y prácticas de las guías. |
| `docs/`, documentación web/móvil | Requisitos, reglas, arquitectura, pruebas y guías adaptadas. |
| `scripts/` | Verificaciones con PostgreSQL temporal y recorridos HTTP de prueba. |
| `output/pdf/` | Tres documentos de estudio de frontend: 50 respuestas, 1 a 25 explicadas y resumen para memorizar. No reemplazan los contratos actuales. |

No se incluyen la base habitual, fotos privadas, contraseñas locales, claves de firma, `node_modules`, `target`, `dist` ni configuración personal del IDE. Las dependencias se instalan con Maven Wrapper y `npm ci`. Los ejemplos de prueba usan datos ficticios.

## Usar la APK

Esta versión está configurada para **`http://192.168.0.143:8080/api`**. El teléfono debe estar conectado al Wi-Fi del mismo router que esa PC; la PC puede usar cable. Deben estar encendidos PC, PostgreSQL y backend. **No funciona desde otra casa solamente por instalarla.**

Es HTTP de demostración: usar únicamente cuentas y contraseñas ficticias/no reutilizadas en una red de confianza. No abrir PostgreSQL ni desactivar el firewall. Para otra PC/red, adaptar la URL y recompilar según [Wi-Fi local](../mobile/docs/wifi-local.md). Para Internet hace falta publicar el backend con HTTPS y generar una app configurada para ese servidor.

El CLIENTE se registra e inicia sesión en la app, consulta disponibilidad y solicita su reserva. En la web, ADMINISTRADOR/HOST abre **Recepción > Actualizar recepción > Atender / historial > Confirmar reserva**, escribe un motivo y confirma. El cliente actualiza **Mis reservas**. Check-in se usa cuando llega al restaurante, no al aceptar la solicitud.

El MESERO usa una cuenta creada por el administrador y accede a atención/pedidos. Preparar zonas, mesas, turnos y productos desde la web antes de probar. Instrucciones completas de instalación propia: [INICIO-EQUIPO.md](../INICIO-EQUIPO.md).

## Verificación de entrega

- Backend: Java 21, Maven `verify`, **145 pruebas H2** sin fallos/errores/omitidas y JAR generado.
- Web: lint, **79 Node + 57 Vitest**, TypeScript y build Vite correctos.
- Móvil: TypeScript, **437 Jest + 61 Vitest**, todo correcto.
- Total repetido: **779 pruebas**. No se repite en esta publicación el recorrido PostgreSQL de la etapa anterior.
- APK: mismo archivo firmado y verificado de Expo, **104 336 518 bytes**, versión Android **1.1.1 / código 3**, nombre **GastroReserva Wi-Fi**, package `com.andresantelo1.gastroreserva.mobile.demo`.
- SHA-256: `9f9b3b9c029b5af4d1f8090cd4c88a02b4160df142fba6e326102dbed8692abe`.
- El usuario confirmó solicitud de una reserva desde su celular. Esto no certifica todos los recorridos y errores físicos ni producción.

Docker, GitHub Actions, hosting/HTTPS externo, tienda, integración IA y revisión productiva siguen separados de esta entrega. Publicar el código no publica el servidor ni sincroniza las bases de cada compañero.

## Aviso de seguridad conservado

Una contraseña administrativa apareció en un commit antiguo, según el registro del proyecto. Los ejemplos actuales no la incluyen, pero eso no la elimina del historial. Si sigue vigente, su titular debe cambiarla. Esta entrega no reescribe el historial ni cambia contraseñas automáticamente.
