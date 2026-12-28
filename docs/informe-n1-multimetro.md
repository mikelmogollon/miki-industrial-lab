# Nivel 1 — multímetro interactivo 3D (fase experimental 4)

Base: experimental-3d-v0.9.0, commit b684eabaffda63059a66d53d9e308dc1898ba878.
Alcance: los tres casos de N1; no se modifican los modelos, averías, XP, requisitos de intervención, carrera ni los demás niveles.

## Cambios

- Instrumento digital de carcasa amarilla, pantalla LCD, selector de modo, escalas AUTO/20 V/200 V y polaridad visible.
- Puntas roja (V) y negra (COM) independientes: selección explícita, conexión sobre uno de los 11 bornes X1 en la escena o por lista accesible; retirada por separado. El renderizador representa ambas puntas, sus empuñaduras y parte de los cables; los elementos de cable no bloquean la selección de los bornes.
- Lectura instantánea de tensión continua a partir de los potenciales de los nodos ya calculados por el simulador. Indica OL si la lectura excede la escala y mantiene deshabilitado Registrar medida cuando falta una punta o no hay lectura válida.
- Ver una lectura no registra una comprobación: Registrar medida reutiliza exactamente el botón de medición original y sus reglas de deduplicación, registro y validación de la intervención.
- V CC auto es el modo inicial. OFF, V CA, resistencia, continuidad y corriente se pueden identificar en el selector, pero no producen lecturas ni evidencias ficticias: esta instalación ideal solo modela tensión continua. Para añadirlos será necesario ampliar y validar el modelo eléctrico. No se sugiere que 0 V equivalga a continuidad.
- Persistencia de conexiones, modo y escala al ampliar/cerrar, cambiar vista 2D/3D y consultar herramientas del mismo ejercicio; al repetir o cambiar de caso, el instrumento se reinicia. La ampliación de la fábrica conserva la estación activa.
- El panel crece al medir, mantiene los controles de planta y se adapta a anchuras reducidas.

## Archivos

- js/motor-3d.js: interfaz, lectura derivada, estados y representación visual de puntas.
- css/motor-3d.css: apariencia, contraste y distribución adaptable.
- js/level-workspace.js: emite un evento de reinicio de instrumento al sustituir el objeto del caso N1; no modifica el estado del caso.
- tests/n1-multimeter.test.cjs: casos de ausencia de puntas, polaridad, sobreescala, modos no simulados, coherencia con el modelo y no mutación.
- docs/informe-n1-multimetro.md: este informe.

## Verificación

- node --test tests/*.test.cjs: 152/152 correctas (148 anteriores más cuatro nuevas).
- Comparación de todos los pares de los 11 bornes en los tres fallos y diferentes estados de marcha, paro y aislamiento con Miki.Measurements.value; lectura en directo sin registrar evidencia automáticamente.
- Navegador real, 1158 × 901: conexión por clic en borne y lista; puntas dibujadas; 24 V, -24 V, 0 V, OL; escala 200 V; continuidad sin lectura; registro válido; salida de ampliación y vuelta 2D/3D manteniendo lectura; retirada deshabilita el registro; repetir caso reinicia ambas conexiones. Consola consultada sin avisos ni errores.
- N1 caso 1 (S0), caso 2 (F2), caso 3 (K1): flujo completo investigación, diagnóstico, preparación, referencia inicial, aislamiento y bloqueo simulados, comprobaciones de zona, referencia final, reparación simulada, restablecimiento, marcha y verificación. Resultado 3/3 casos distintos de práctica libre; sin XP.
- Caso 3: salida Q0.0 cambia de 0 V a 24 V al dar marcha, sin cambiar las puntas. Caso 2: zona aislada medida en 0 V y fuente conocida en 24 V.
- No se ejecutó una campaña específica de navegador en móviles ni carrera real, ni se cambió la lógica de otros niveles. Se mantiene la medición 2D original. El instrumento es didáctico; no reproduce el circuito interno, categorías de seguridad, exactitud ni todos los modos de un polímetro real.

## Probar

En GitHub Desktop seleccionar experimental-3d-v0.9.0, Fetch origin y Pull origin si aparece. Abrir la carpeta del repositorio en VS Code; terminal: node preview.cjs. Abrir http://127.0.0.1:4191/ejercicios.html?modo=practica&nivel=1 en el navegador. Pulsar Medir en 3D, elegir las puntas y seleccionar los bornes. El servidor local debe permanecer abierto.
