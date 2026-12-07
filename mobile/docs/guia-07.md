# Guía móvil 07 — reglas, contrato, adaptador y hook

Fecha: 2026-11-27. Adaptación de `GUIA_07_PARKFLOW360_REHECHA.pdf` a **Cliente 1:N Reserva**, sobre el mismo proyecto de la guía 06. No se reinstala Expo ni se agregan paquetes, API, login o persistencia.

## Qué se hizo

Esta etapa organiza responsabilidades sin quitar el CRUD local ni sus protecciones. La aplicación conserva las reservas y su historial al cancelar; no copia la eliminación física de vehículos del ejemplo.

| Archivo de la guía | Archivo GastroReserva | Qué hace |
|---|---|---|
| `domain/parkingRules.ts` | `src/domain/gastroReservaRules.ts` | Funciones puras de clientes, correo, relación, estados e intervalos de mesa. |
| `domain/contracts.ts` | `src/domain/contracts.ts` | Interfaz `GastroReservaRepository`: listar clientes, buscar uno y listar reservas, opcionalmente por cliente. |
| `infra/local/ParkingLocalRepository.ts` | `src/infra/local/GastroReservaLocalRepository.ts` | Adaptador de lectura de los ejemplos iniciales; devuelve promesas y copias de registros. |
| `hooks/useParkingStats.ts` | `src/hooks/useGastroReservaStats.ts` | Calcula indicadores desde el estado actual con `useMemo`, dependiendo de clientes y reservas. |
| `state/parkingReducer.ts` | `src/state/gastroReservaReducer.ts` | Reutiliza las reglas puras y conserva las acciones inmutables, IDs y auditoría local existentes. |
| `app/index.tsx` | `src/app/index.tsx` | Muestra los indicadores del hook, avisos locales y enlaces de navegación existentes. |

También se actualizaron los consumidores de reglas en formularios/fichas/listas y las pruebas. El archivo `reservasLocales.ts` conserva la validación conjunta de alta/corrección, pero delega existencia/actividad, solapamiento y estados a las funciones comunes. No se copiaron los seis archivos de ParkFlow sobre nuestras reglas: eso habría perdido capacidad, historial y cancelación protegida.

## Tres responsabilidades, en palabras sencillas

- **Dominio:** decide si algo es válido. Por ejemplo, `mesaOcupada` recibe mesa, intervalo y reservas; devuelve sí/no. No navega ni dibuja botones. `puedeEliminarCliente` protege las referencias actuales e históricas.
- **Infraestructura:** sabe de dónde obtener los datos. El adaptador de esta etapa lee `demoData`, no PostgreSQL. El contrato sólo declara operaciones y tipos; no es un objeto ejecutable ni una conexión.
- **Presentación:** muestra información y responde a pulsaciones. El hook calcula los números y la pantalla los muestra. Context/reducer siguen administrando los cambios de esta sesión.

```text
Formulario → validación pura → dispatch → reducer → estado compartido
                                                      ↓
                                         hook de indicadores → Inicio

Contrato de lectura ← adaptador local ← datos iniciales de ejemplo
                      (ejercicio separado del CRUD editable)
```

**Distinción importante del docente:** el repositorio local sigue devolviendo cuatro clientes/cinco reservas aunque el usuario cree más en la sesión. Es intencional: lee las semillas. Las pantallas CRUD y el hook NO lo consultan, porque deben mostrar los cambios actuales. Una futura integración requerirá conectar explícitamente un adaptador autorizado al flujo; crear una interfaz no hace esa conexión por sí solo.

Un futuro traductor de respuesta REST a modelo se ubicaría en `src/infra/mappers/`. No se inventó uno ni se agregó una carpeta vacía en esta etapa. Las capas de la app no son microservicios.

## Indicadores y demostración

Inicio muestra cuatro tarjetas:

| Momento | Clientes | Reservas totales | Clientes sin reservas | Reservas vigentes |
|---|---:|---:|---:|---:|
| Inicio limpio | 4 | 5 | 1 | 3 |
| Crear 106 para Diego | 4 | 6 | 0 | 4 |
| Corregir 106 a Ana | 4 | 6 | 1 | 4 |
| Cancelar 106 | 4 | 6 | 1 | 3 |
| Recargar | 4 | 5 | 1 | 3 |

“Sin reservas” incluye clientes activos e inactivos y revisa todas las reservas asociadas, incluso finalizadas/canceladas. No significa “sin reservas futuras”. “Vigentes” cuenta SOLICITADA, CONFIRMADA y SENTADA, independientemente de su fecha; no es el reporte de ocupación real del restaurante.

Recorrido: **Explorar reservas → Crear reserva local**, Diego, Almuerzo, Mesa 2, fecha `2026-12-20`, dos personas. Volver a Inicio y observar 4/6/0/4. Desde la reserva 106, corregir a Ana con motivo; luego cancelar con confirmación. El total conserva el historial y sólo baja el indicador de vigentes. Recargar descarta la sesión. El detalle completo del CRUD y sus límites sigue en [guía 06](guia-06.md).

## Aceptación

| Caso | Resultado / comprobación |
|---|---|
| P01 reglas separadas | `gastroReservaRules.ts` contiene funciones puras; pruebas de clientes, correo, relación y solapamiento aprobadas. |
| P02 dominio sin Router | Prueba de límites de imports: dominio sólo depende de modelos o del propio dominio; sin hooks, navegación, HTTP ni infraestructura. |
| P03 contrato | Interfaz de tres operaciones asíncronas, revisada por TypeScript; la instancia local se asigna al tipo del contrato en pruebas. |
| P04 adaptador local | Listar/buscar/filtrar obtiene semillas, sin `fetch`; resultados independientes, sin exponer registros originales. |
| P05 indicadores después de cambios | Prueba de hook y pantalla: alta/corrección/cancelación y alta/borrado de cliente sin referencias recalculan los valores. Cancelar no baja el total de reservas. |
| P06 reducer usa dominio | `puedeEliminarCliente`, `clienteExiste`, normalización y reglas de reserva reutilizadas. Se conservan los rechazos de capacidad, relación e historial de guía 06. |
| P07 mapper | Ubicación futura `infra/mappers`, no dentro de TextInput; explicado en esta guía, sin afirmar que ya se consume REST. |
| N08 dependencia incorrecta | Chequeo automático impide importar presentación/estado/infraestructura desde dominio; inspección del grafo actual sin ciclos. |
| N09 hook fuera de contexto | Se invoca sólo desde componentes/otros hooks; prueba sin proveedor falla con mensaje explicativo. No se introdujo una llamada ilegal en la aplicación. |
| N10 contador obsoleto | Pruebas cambian ambos arreglos; el hook depende de `[clientes, reservas]`, no de semillas ni de un arreglo vacío. |
| N11 repositorio no refleja edición | Prueba explícita: estado editable tiene cinco clientes y el adaptador devuelve cuatro. No se usa como fuente de las pantallas CRUD. |

Tres positivos: consulta por cliente del repositorio, alta con incremento del indicador y cancelación con reducción de vigentes. Negativos: cliente inexistente (relación inválida), protección del padre con reservas, ID inexistente en repositorio, hook sin proveedor y solapamiento. La regresión conserva también cliente inactivo, capacidad, motivo obligatorio, versiones e historial. Son comprobaciones en memoria: **no son una prueba SQL de FK ni HTTP real**.

### Verificación ejecutada

Desde `mobile/`:

```powershell
npm.cmd run typecheck
npm.cmd test -- --silent
npm.cmd run export:android
```

- Línea base de guía 06: 153 pruebas aprobadas antes del cambio.
- Resultado de guía 07: **167 pruebas aprobadas en 16 suites**, TypeScript sin errores. Nuevas suites de reglas/contrato/adaptador, hook e imports; regresión completa de las trece anteriores.
- Los chequeos de archivos se ejecutan en `capas.test.js` con Jest/Node, fuera del bundle. Así no se agregaron tipos/globales de Node a la aplicación React Native; esa separación corrigió los primeros errores de tipado de la prueba de archivos.
- Exportación Android aprobada: 1.267 módulos y bundle generado. No equivale a APK propia ni publicación.
- No se ejecutó Maven: no se tocaron Java, SQL, permisos ni contratos backend. No se instalaron paquetes ni se actualizaron Expo/React Native. Avisos de dependencias de guía 03 pendientes antes de publicar.

Las pruebas usan reducer/proveedor reales; Router y Alert están simulados. Esto no equivale por sí solo a navegación nativa. **Recorrido visual de guía 07 pendiente**: el Pixel 8 conservaba la pantalla congelada de guía 06. Reiniciar sólo Expo Go no completó la apertura; se cerró el emulador mediante su comando de cierre y se arrancó el mismo AVD con gráficos de compatibilidad, sin wipe ni reinstalación. El log llegó a `Boot completed`, registró un error de ventana `UpdateLayeredWindowIndirect` y después un cierre; ADB quedó offline y ya no había ventana Pixel 8. No se presume la causa definitiva ni se presenta ese intento como prueba nativa aprobada. Hay que abrir el Pixel 8 y repetir el recorrido cuando el entorno esté estable. El pendiente de cancelación/reinicio visual de guía 06 se conserva.

## Siete respuestas para la defensa

1. **¿Dónde están las reglas?** En `gastroReservaRules.ts` y las validaciones del dominio. Reciben datos y devuelven un resultado. Por ejemplo, no se puede borrar a un cliente si sus reservas o su historial todavía lo necesitan.
2. **¿Por qué el dominio no importa Expo Router?** Porque las reglas no necesitan saber qué pantalla está abierta. Cambiar un botón o una ruta no debería cambiar qué reserva es válida.
3. **¿Qué es GastroReservaRepository?** Una lista de operaciones que debe ofrecer quien nos entregue datos: listar clientes, buscar uno y listar reservas. Dice qué necesitamos, pero no decide cómo conseguirlo.
4. **¿Qué hace GastroReservaLocalRepository?** Cumple esa lista usando los datos de ejemplo. No usa Internet ni la base de datos. Devuelve copias para que nadie cambie los ejemplos por accidente.
5. **¿Por qué cambian los contadores?** El hook `useGastroReservaStats` lee los clientes y reservas actuales. Cuando cambia el estado, calcula nuevamente los indicadores. `useMemo` evita repetir ese cálculo si sus entradas siguen iguales; no guarda los datos permanentemente.
6. **¿Por qué el reducer llama a las reglas?** Para que la protección esté en un lugar común y se aplique aunque la acción no venga del formulario. La pantalla puede avisar antes, pero no debe tener otra versión diferente de la misma regla.
7. **¿Dónde transformaríamos los datos de la API?** En infraestructura, dentro de `infra/mappers`. El formulario muestra campos; no debería conocer todos los detalles de la respuesta del servidor. Esa conexión todavía no está hecha.

## Adaptación, respaldo y límites

Padre: Cliente, PK `id`, editables nombre/correo/teléfono/actividad; rutas administrativas `/api/clientes`. Hija: Reserva, PK `id`, relación `clienteId → cliente.id`; alta operativa `/api/reservas/operativas`, corrección limitada `/api/reservas/{id}/datos-cliente`. Ver [contratos contrastados](guia-06.md#entidades-y-contrato-del-proyecto). La app final del cliente no podrá consultar ni elegir clientes ajenos.

Flujo actual: pulsación → estado del formulario → validación → acción → estado compartido → hook → pantalla. En la integración futura se agregarán servicio HTTP, autorización/reglas de Spring Boot, persistencia PostgreSQL y refresco mediante respuesta. Hoy ni la promesa del repositorio ni `useMemo` ejecutan esos pasos.

Se reutilizó como respaldo previo `C:/Users/antel/Documents/Respaldos/GastroReserva_Guia06_Completa_2026-11-27/mobile`: 85 archivos de código/pruebas/documentación comparados antes de editar, sin diferencias. Respaldo final: `C:/Users/antel/Documents/Respaldos/GastroReserva_Guia07_Completa_2026-11-27/mobile`. “Completa” significa copia de la carpeta, no certificación de la experiencia móvil final ni del recorrido nativo pendiente.

Trazabilidad: separación de responsabilidades según la arquitectura del proyecto, pruebas RNF-07 y base móvil RNF-10/BT-06; preserva RF-02/RF-03/RF-04/RF-05/RF-08/RF-15/RF-16 y RN-01/RN-02/RN-03 de la práctica. RN-08 y el resto del backend no cambian. No se marca completa HU-13 ni la experiencia móvil final. Guía 08 pendiente de recibir; Docker/CI/IA y publicación GitHub no forman parte de este incremento.

Referencias: [useMemo](https://react.dev/reference/react/useMemo) para dependencias y cálculo derivado; [interfaces y tipos de objetos de TypeScript](https://www.typescriptlang.org/docs/handbook/2/objects.html) para el contrato tipado. La separación sigue el material docente, conservando nuestro SDK.
