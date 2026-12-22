# Fase 3.1 · Ajustes finales del piloto N5, caso 3

## Mejoras y criterio visual

- Se incorpora **Solo esquema**, independiente de **Ampliar vista**, en Eléctrico, Neumático y GRAFCET. El visor reutiliza los nodos originales: no crea una simulación paralela. Entra en modo Encajar; el zoom, desplazamiento y selección siguen disponibles. Los instrumentos, las señales, el TON y la información complementaria se abren mediante un panel lateral (en móvil, superpuesto y desplazable). La vuelta al puesto restaura el zoom y posición anteriores.
- El esquema eléctrico aprovecha 713 px de altura de dibujo a 1440 × 900 (frente a 492 px en la ampliación anterior), con el multímetro accesible y una lectura real de 24 V. Los otros dos diagramas alcanzan unos 729 px y caben completos al encajar. La proporción se mantiene; el circuito vertical sigue teniendo etiquetas pequeñas al encajarlo en pantallas bajas, por lo que se utiliza el zoom para estudiar una zona.
- Fábrica: altura de 35 a 39 dvh, límites de 285–410 a 320–455 px (aprox. 12 %). Las herramientas conservan su propia altura ajustable. Se conserva la paleta semántica y la identidad clara: azul para selección, verde marcha, rojo alarma, ámbar pendiente, gris secundario. El botón exclusivo tiene menor peso que la ampliación general; el indicador textual de estado permanece en el visor. Se priorizan los instrumentos sobre explicaciones desplegables y no se cambia la geometría industrial.
- Guía del ejercicio distingue las orientaciones generales de las pistas. El contador representa pistas distintas descubiertas; las revisiones anterior/siguiente no lo incrementan. La siguiente pista nueva se solicita explícitamente. En el modo autónomo sigue disponible solo la primera pista. Si se desactivan y reactivan ayudas guiadas, no se pierden las pistas ya consultadas ni se revelan nuevas fuera del límite. Tras diagnosticar solo se repasan las consultadas. No se añade puntuación, penalización ni escritura de progreso.

## Archivos

| Archivo | Cambio |
| --- | --- |
| `js/workspace-views.js` | Visor individual, panel de instrumentos y restauración de la vista. |
| `css/workspace-views.css` | Distribución del visor, tamaño de fábrica, pistas y adaptación móvil. |
| `js/pilot-guide.js` | Navegación de pistas y contador de descubrimientos únicos. |
| `js/pilot.js` | Mantiene los mensajes de aprendizaje antes del panel de pistas. |
| `build-pilot.cjs`, `piloto.html` | Guía y controles de pistas, únicamente en el piloto generado. |
| `tests/pilot-hints.test.cjs`, `tests/workspace-views.test.cjs` | Pruebas de límites, revisión y aislamiento del visor. |
| `README.md`, este informe, TAP y capturas | Instrucciones y evidencias. |

No se han modificado los modelos, casos, validaciones, almacenamiento ni lógica de XP. Los otros niveles y casos permanecen intactos.

## Verificación

**125/125 pruebas automatizadas superadas**: `node --test --test-reporter=tap tests/*.test.cjs`. [Resultados](pruebas-fase31.tap).

Prueba real en Chromium, entorno local separado de la web pública:

- 1366 × 768, 1440 × 900, 1920 × 1080 y 390 × 844: encaje sin desbordamiento de los esquemas. El esquema eléctrico móvil ocupa 602 px útiles y cabe entero (341 × 602 px, desbordamiento 0). Se corrigieron los recortes del GRAFCET y los accesos duplicados del visor móvil.
- Eléctrico: medición 24 V dentro del visor; regreso por Escape con selección y medida conservadas, arrastre de 561 a 831 px en zoom 100 %. Neumático: selección EV1, lectura P5 de 6 bar y detalle. GRAFCET: selección T45 y consulta de receptividad, TON y señales. Fábrica ampliada, Marcha, Paro, Rearme, Conoce la instalación y demostración normal comprobados (avanzó a E1).
- Pistas: tres descubiertas, retroceso a la primera y avance a la segunda sin incrementar contador; cambio a ayudas autónomas limita a una, volver a guiadas conserva las tres. Carrera desde progreso vacío muestra 0/2 del nivel 4 y no habilita N5; las pruebas automatizadas verifican el límite autónomo, desbloqueo y recompensa de Carrera. No se ha jugado manualmente la Carrera desbloqueada para no alterar el progreso personal.
- Caso 3 completado manualmente en Práctica libre: alarma A_SORT, observación válida, dos bornes de campo, diagnóstico a1, intervención virtual completa, verificación E7 y resultado «Incidencia completada», 1/3 practicados sin XP. Cero avisos/errores de consola al final de la prueba. No se completaron manualmente los otros 14 casos; sus pruebas de regresión se conservan.

## Capturas reales

- [Comparación: anterior ampliación general](capturas-fase3/02-electrico-ampliado.jpg) frente a [solo esquema eléctrico](capturas-fase31/01-electrico-completo.jpg).
- [Neumático completo](capturas-fase31/02-neumatico-completo.jpg), [GRAFCET completo](capturas-fase31/03-grafcet-completo.jpg) y [detalle GRAFCET](capturas-fase31/04-grafcet-detalle.jpg).
- [Medición dentro del nuevo visor](capturas-fase31/05-electrico-medicion.jpg), [móvil](capturas-fase31/06-electrico-movil.jpg), [pistas](capturas-fase31/07-pistas.jpg), [caso verificado](capturas-fase31/08-caso-verificado.jpg).

## Cómo probar

En GitHub Desktop seleccionar `desarrollo-v0.8.0`, Fetch origin → Pull origin. Abrir `index.html` > N5 > Práctica libre > Caso 3, o abrir `piloto.html` directamente. Para una vista HTTP local ejecutar `node preview.cjs` y entrar en `http://127.0.0.1:4191/`. Se conserva la versión pública. Pendiente de la aprobación del diseño antes de trasladarlo a los demás niveles.

Límites: probado en Chromium; no en dispositivos físicos ni otros motores. El modo ampliado ocupa la pestaña, no el escritorio del sistema operativo (F11 es opcional). Las pistas mantienen su alcance de sesión, no se sincronizan entre dispositivos. No se implementa login ni se migra la plantilla.
