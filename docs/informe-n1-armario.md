# Nivel 1 — cuadro eléctrico 3D identificable (fase experimental 5)

Base: experimental-3d-v0.9.0, commit 52d52442169b3a7be7b7ada233fe5b2c39990945.

## Objetivo y diseño

Mejorar el reconocimiento visual del cuadro CE-01 y relacionar componentes, terminales y esquema sin sustituir el modelo de diagnóstico. Se preservan las tres averías de N1, los procedimientos de seguridad simulados, la evidencia y el progreso. Los demás niveles y la versión pública quedan intactos.

- Armario más ancho, tres carriles DIN, placa de montaje, canaletas, separaciones y etiquetas permanentes de las zonas.
- PS1: fuente de 24 V CC diferenciada; indicador de fuente disponible. PLC: CPU, indicadores RUN/I0.0/I0.1/Q0.0 y conectores de alimentación y señales. QS1: seccionador giratorio, cuya posición visual sigue el estado de aislamiento del modelo. F2: portafusible estrecho con portacartucho. K1: relé de mando diferenciado, bornes A1/A2 y 13/14. X1: once bloques numerados, etiquetas de función y PE separado no medible.
- El catálogo de componentes y los 15 terminales directos tienen identificadores físicos estables y se vinculan a los 11 nodos ya existentes. X1 conserva todos sus puntos, y los puntos externos de S0/S1 y M1 siguen accesibles desde X1.
- Al entrar en medición aparecen puntos ámbar sobre el cuadro y X1. La posición de las puntas distingue terminales físicos incluso si comparten el mismo nodo eléctrico. El mismo multímetro registra evidencia mediante el mecanismo original; no se registra al conectar.
- Inspección mediante clic en 3D o selector accesible: acercamiento, nombre, función, estado observable sin revelar la avería, terminales, medición y enlace al esquema. La ficha pasa al principio de la columna lateral cuando está abierta.
- K1 tiene accesos separados a mando y potencia. PS1 y X1 localizan el punto eléctrico correspondiente (no tienen símbolo independiente en el plano original). El enlace anterior desde el esquema al componente físico sigue operativo.
- Etiquetas de textura adaptadas a sus proporciones, número y función legibles en el acercamiento X1. El encuadre de X1 se reajusta al abrir el multímetro; conserva el ajuste manual si se usa zoom o desplazamiento.

## Archivos

- js/motor-3d.js: modelos 3D, catálogo y terminales, cámara, colocación física de puntas.
- js/plant.js: ficha contextual y acciones de inspección, solo ampliadas para N1.
- js/level-workspace.js: enlace al documento eléctrico y localización mediante la herramienta existente.
- css/motor-3d.css: jerarquía visual de ficha, selector y botones.
- tests/n1-cabinet.test.cjs: cinco pruebas adicionales de correspondencia, alcance y equivalencia eléctrica.
- docs/informe-n1-armario.md: este informe.

## Verificación

- node --test tests/*.test.cjs: 157/157 correctas (152 anteriores más cinco nuevas).
- Los 15 terminales directos se contrastaron con el modelo original para cada par, junto con X1, en los tres fallos y distintos estados; PE queda excluido; no se registra evidencia en una lectura.
- Navegador real (1158 x 901): armario completo en vista ampliada, acercamiento por clic y selector a F2/K1/PS1/X1, bornes identificados, ficha visible, conexión directa por clic a F2:1, conexión por ficha a F2:2, diferencia de 24 V, registro, salto a su símbolo y localización del punto; conexión a X1 y selección accesible del resto. K1 enlaza a ambas hojas. La relación F2 del esquema vuelve a seleccionar y acercar el cuadro físico.
- En la referencia PS1:+ / PS1:M se conservaron los 24 V y los identificadores físicos al ampliar, volver y alternar 2D/3D.
- Casos S0, F2 y K1 completos en práctica libre: diagnóstico, preparación, referencia inicial/final de 24 V, zona aislada de 0 V, reparación, restablecimiento, marcha y verificación; 3/3 casos distintos. Sustitución 3D autorizada de F2 y K1. K1:A1/A2 cambia de 0 a 24 V al dar marcha, con las puntas fijas. Consola consultada sin avisos ni errores.
- No se ejecutó una campaña específica en móvil ni carrera. No se altera el modelo de tensión continua ni se incorporan medidas de resistencia, continuidad o intensidad. La geometría y los tramos visibles de cableado son didácticos, no reproducen un esquema de montaje real, marcas comerciales ni dispositivos certificados; el cableado interno tras las canaletas no está modelado físicamente.

## Probar

En GitHub Desktop seleccionar experimental-3d-v0.9.0, Fetch origin y Pull origin si aparece. En VS Code, abrir la carpeta del repositorio y ejecutar node preview.cjs. Abrir http://127.0.0.1:4191/ejercicios.html?modo=practica&nivel=1. Elegir Armario, hacer clic en un componente o seleccionarlo en Componentes del cuadro, y pulsar Medir en 3D aquí. Elegir la punta, el borne ámbar y registrar solo cuando corresponda.
