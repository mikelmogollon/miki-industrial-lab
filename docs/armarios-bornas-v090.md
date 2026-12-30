# v0.9.0 experimental — Armarios, bornas y hojas eléctricas

## Cambios
- N2–N5 comparten dos hojas, **Mando** (fuente, QS, CPU, PNP, entradas, salidas y bobinas) y **Potencia** (protecciones, contactos 13/14 y motores). Se conserva N1 como referencia. El visor individual, zoom, encaje y localización siguen funcionando.
- Armarios 3D con carriles DIN, canaletas ranuradas, fuente PS1, PLC con entradas/salidas identificadas, seccionador, portafusibles, relés y regletas X2–X5. Armario de N5 más ancho; separación física de la cinta. Referencias A1/A2, 13/14, 1/2 y bornas de señales.
- Bornas de prueba generadas a partir de los nodos reales del nivel. Seleccionar punta roja/negra y pulsar la borna 3D o el selector conecta la punta original; Registrar medida ejecuta la misma acción del multímetro. Los marcadores de puntas no alteran la simulación.
- N2 añade Marcha y Paro en la barra y en la botonera 3D. Mantiene el motor en marcha al iniciar un caso, igual que antes. Paro operativo memoriza la parada; la presentación manual de cajas y alimentación del sensor se conservan. Tras aislamiento/restablecimiento, hay que arrancar la cinta manualmente. Los tres fallos y su validación por contador siguen iguales.
- Los componentes/terminales grises sin nodo eléctrico son referencias visuales; no ofrecen valores inventados. N5 no modela las ramas internas de potencia de M1/M2 como puntos de medida. F3 en N2 protege exclusivamente B1; N3 conserva su rama ideal de M1 sin F2 modelado. El cableado 3D es funcional didáctico, no plano de montaje o diseño certificado.

## Pruebas
- node --test tests/*.test.cjs: 170/170 (162 anteriores y 8 nuevas).
- Navegador real: apertura 3D de los quince casos, cambio Mando/Potencia en cada uno y ocultación de la hoja opuesta. N2: paro, marcha, selección y registro de F3:2 (0 V en caso 1). N5 caso 3: selección/registro de Y1, clic sobre borna física, ampliación de fábrica y visor exclusivo eléctrico con ajuste. 
- Las pruebas automatizadas cubren procedimientos completos y progresión de los quince fallos. No se repitieron manualmente los quince protocolos completos en el navegador; no se conecta hardware real.

## Archivos
- js/schematics.js, js/diagnostic-desk.js, js/workspace-views.js: hojas y zoom.
- js/industrial-3d.js, css/motor-3d.css: armarios, bornas, canaletas, cámara, controles y lectura.
- js/ui.js, js/app.js, js/simulation.js, levels/level-02.js: integración del multímetro compartido y control N2.
- tests/cabinet-wiring.test.cjs: pruebas nuevas.

## Cómo probar
En GitHub Desktop seleccionar experimental-3d-v0.9.0, Fetch origin y Pull origin. Abrir la carpeta en VS Code, ejecutar node preview.cjs en terminal y abrir http://127.0.0.1:4191/ en Brave. Entrar en Práctica libre, elegir nivel y caso. Pulsar Armario o Bornas Xn para usar sus puntos de prueba; Eléctrico → Mando/Potencia. Si el puerto 4191 ya está ocupado, detener el servidor anterior antes de arrancar otro. No se toca main ni la web pública.
