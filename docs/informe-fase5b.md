# Fase 5B — Fábrica del nivel 1

La cinta CV-01 y el motor M1 usan los mismos dibujos vectoriales del nivel 5. El nuevo armario de mando tiene los elementos del caso real (PLC didáctico, QS1, S0/S1, F2 y K1). Se mantiene una representación 2D con profundidad, no una simulación física 3D. Las tres averías siguen compartiendo la máquina y se distinguen únicamente por el modelo de simulación existente.

## Cambios
- js/factory-scene.js: escena N1 con reutilización de materiales, cinta y motor; se conserva el SVG N5.
- js/factory-camera.js: dimensiones y margen configurables, manteniendo las dimensiones originales por defecto.
- js/plant.js: montaje N1, cámara (vistas del armario, transporte y general, zoom, arrastre en espacio vacío y navegación con teclado); fichas de QS1 y CV-01 y señales I0.0, I0.1, Q0.0. El movimiento depende del motor real, no de la orden PLC. La miniplanta usa el mismo SVG sincronizado.
- css/plant.css: acabado claro, selección de componentes, dimensiones y controles N1.
- js/level-workspace.js y css/level-workspace.css: más espacio para el dibujo; se mueve la etiqueta de estado al encabezado común.
- tests/motor-station.test.cjs: contratos de la escena, cámara y aislamiento de presentación.

## Comprobaciones
- Pruebas automatizadas: node --test tests/*.test.cjs.
- Navegador real: caso 1, I0.0 y Q0.0 a 0 y motor parado tras Marcha; inspección F2, zoom, vista de armario y ampliación con estado conservado. Caso 2, I0.0 y Q0.0 a 1 y motor parado, F2:2 a 0 V; Paro desactiva Q0.0. Caso 3, Q0.0 activo con motor parado y F2:2 a 24 V; mediciones y diagnóstico, ocho pasos de intervención simulada, restablecimiento, arranque de M1, movimiento de caja y pantalla de ejercicio completado.
- N2 y N5: navegación comprobada; N2 mantiene su vista original y N5 conserva los 24 componentes del piloto. Sin errores de consola registrados.
- Revisiones visuales a 1143 x 900 y 1265 x 714 aproximadamente, incluyendo fábrica ampliada y vista del armario. No se realizó una auditoría exhaustiva de móvil ni se completaron manualmente los casos 1 y 2.
- La simulación, averías, ayudas, XP, progreso y esquemas quedan intactos; no se modifica main. Quedan pendientes las escenas de N2, N3 y N4, previa aprobación del usuario.

## Cómo probar
En GitHub Desktop seleccionar desarrollo-v0.8.0, Fetch origin y Pull origin. Abrir index.html y seleccionar N1 y sus tres casos. También se puede ejecutar node preview.cjs y abrir http://127.0.0.1:4191/.
