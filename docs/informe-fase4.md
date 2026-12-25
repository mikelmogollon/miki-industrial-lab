# Fase 4 — Puesto común para los quince casos

Base: desarrollo-v0.8.0, commit 0fd13148ed197bf3d1d0644564d636a0bebb21f3 (fase 3.1).

## Alcance y arquitectura

- El puesto de fase 3.1 se comparte mediante workspace-layout.js y workspace-views.js. LevelWorkspace adapta las referencias DOM preexistentes (planta, controles, parte, herramientas, fases e inspector) sin clonarlas ni crear una segunda simulación.
- Los niveles 1 a 4 y los casos 1 y 2 de nivel 5 usan ejercicios.html. Nivel 5 caso 3 mantiene piloto.html, su escena detallada, demostración de ciclo normal, requisitos de evidencia y navegación de pistas. No se aplica esa guía específica a averías distintas ni se añaden requisitos de diagnóstico.
- Las tres variantes de cada nivel se seleccionan por números, sin revelar la avería. Los enlaces antiguos siguen funcionando: nivel 5 sin caso sigue abriendo el piloto; niveles 1–4 sin caso abren el primero.
- El controlador mantiene el acceso de Carrera, la elección de siguiente caso y los estados de simulación. Cambiar explícitamente de caso inicia su incidencia como antes; abrir/cerrar un visor no reinicia ni cambia el estado. Los cambios de modalidad y recargas mantienen las reglas anteriores.
- El estilo común mantiene navegación azul, marcha verde, paro rojo, rearme ámbar y estados escritos. La cabecera reúne título y nivel. Carrera, historial, exportación y datos complementarios están en un desplegable, no eliminados.
- Eléctrico y PLC en los cinco niveles; GRAFCET en N4 y N5; neumática únicamente en N5. Registro, multímetro, selección de componentes, procedimiento e intervención originales están disponibles. Ampliación general, visor individual, zoom, encaje, desplazamiento y altura ajustable son reutilizados. La ampliación usa el DOM original y Escape restaura la vista.
- Los ficheros de modelos, niveles, mediciones, intervenciones, progresión, almacenamiento y contenidos del piloto no se han editado. No se modifican las quince averías, sus puntuaciones, XP ni las reglas de desbloqueo.

## Archivos

| Archivo | Motivo |
|---|---|
| ejercicios.html | Carga de plantilla y adaptador |
| js/level-workspace.js | Adaptación de los cinco niveles originales a la plantilla |
| css/level-workspace.css | Estilo y ergonomía específicos del DOM original |
| js/workspace-layout.js | Acepta el listado de fases original y la lista del piloto |
| js/workspace-views.js | Configura los IDs y herramientas por nivel; conserva el comportamiento del piloto |
| js/ui.js | Conecta las fases, estado visible y selección de herramienta, sin alterar mediciones |
| js/navigation.js, js/app.js | Acceso numérico a los tres casos de cada nivel, conservando el acceso de Carrera |
| build-pilot.cjs | Evita incluir el adaptador dos veces al regenerar el piloto |
| tests/*.test.cjs | Pruebas de rutas, plantilla y conservación de HTML original |
| docs/pruebas-fase4.tap | Ejecución completa de pruebas |
| docs/capturas-fase4 | Capturas reales en navegador |

## Verificación

Pruebas automatizadas: 128/128 correctas. Comando: node --test --test-reporter=tap tests/*.test.cjs.
Las pruebas preexistentes cubren investigación, preparación, reparación, verificación y XP para las quince averías; se añaden pruebas de las 30 combinaciones ruta/modalidad, reutilización de plantilla y separación de la guía piloto.

Pruebas reales de navegador: Práctica libre, las quince incidencias (las tres de cada nivel). En cada caso se seleccionó el caso, abrió el visor de esquema eléctrico, midió la referencia de 24 V, volvió a la vista habitual y comprobó que la lectura permanecía y el caso seleccionado era correcto. En N5 se consultó presión: caso 1, 6,0 bar; caso 2, 1,2 bar. En N4 se abrió GRAFCET, se seleccionó E3 y se consultó TON y detalle. En N1 se completó el diagnóstico del caso 1, preparación, aislamiento, bloqueo, medidas, reparación, restablecimiento y verificación; resultado 1/3 practicados, 0 XP de Carrera. Se comprobó ampliación de fábrica y operación del visor, zoom (26 % a 33 %), encaje, Escape, ajuste de altura por teclado y acceso bloqueado a N5 en Carrera (0/2 N4). Resoluciones: viewport inicial 1265×720 aprox., 1440×900, 390×844; sin desbordamiento horizontal en N4 móvil y GRAFCET encajado. Sin errores de consola registrados durante las pruebas.

Capturas: [nivel 1](capturas-fase4/nivel-1.jpg), [nivel 2](capturas-fase4/nivel-2.jpg), [nivel 3](capturas-fase4/nivel-3.jpg), [nivel 4](capturas-fase4/nivel-4.jpg), [nivel 5 caso 1](capturas-fase4/nivel-5-caso-1.jpg), [nivel 5 caso 3](capturas-fase4/nivel-5-caso-3.jpg), [visor neumático](capturas-fase4/visor-neumatico.jpg).

## Límites deliberados

Los dibujos de la planta, herramientas y guías de los ejercicios originales conservan su propio contenido y representación gráfica. N5C3 sigue siendo el único con la escena detallada y la guía de pistas del piloto; trasladarlas por avería implicaría una fase educativa posterior y no es necesario para la plantilla común. No se añaden pistas ni criterios de evidencia a los otros casos. Las pruebas en navegador son comprobaciones de accesibilidad y estado de los 15 casos, no quince resoluciones manuales completas; sí se completó una intervención de principio a fin y los modelos de las 15 averías quedan cubiertos por pruebas automatizadas. La persistencia de Carrera se probó a nivel automatizado y el bloqueo en navegador, sin acreditar XP manual en Carrera. No se ha hecho una matriz exhaustiva de dispositivos ni de todos los controles de cada caso.

## Cómo probar

GitHub Desktop: seleccionar desarrollo-v0.8.0, Fetch origin, Pull origin. Abrir la carpeta del repositorio y ejecutar index.html en un navegador; seleccionar Práctica libre y N1–N5, luego Caso 1–3. Para comprobar desde un servidor local, en la carpeta ejecutar node preview.cjs y abrir http://127.0.0.1:4191/. No se mezcla ni publica main.
