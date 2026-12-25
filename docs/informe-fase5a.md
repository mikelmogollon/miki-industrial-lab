# Fase 5A — Máquina común del nivel 5

Se reutiliza la fábrica vectorial 2,5D del caso 3 en los casos 1 y 2. La vista recibe el snapshot del ejercicio ya existente: no ejecuta una demostración paralela. Las herramientas de cámara, selección y fichas de componentes proceden del mismo código. Los controles originales, indicadores adicionales y enlaces a esquemas se conservan; se retira de la vista principal el dibujo anterior (la miniplanta esquemática de diagnóstico permanece).

## Archivos
- build-pilot.cjs: genera los recursos compartidos a partir de index.html, manteniendo el piloto idéntico.
- js/factory-workbench.js y css/factory-workbench.css: recursos generados; el CSS está acotado con @scope.
- ejercicios.html: carga los recursos de la máquina.
- js/level-workspace.js y css/level-workspace.css: montaje, sincronización, controles y distribución exclusivos del nivel 5.
- tests/factory.test.cjs, tests/level-workspace.test.cjs, tests/factory-workbench.test.cjs: conservación del HTML original y nuevos contratos de presentación.

## Validación
- Pruebas existentes y las dos nuevas: ejecutar node --test tests/*.test.cjs.
- Navegador real: caso 1, marcha, vista ampliada y vuelta con avance del estado; 6,0 bar y cilindro sin extensión durante E5. Caso 2, marcha, selección P5 con lectura 1,2 bar y paro operativo. Caso 3, apertura del piloto original y 24 componentes. Nivel 1, navegación y control de marcha original visible.
- Se corrigieron los controles fuera de su posición y el recorte de la barra de estado en la primera revisión. Vista habitual y ampliada revisadas a aproximadamente 1140 × 900.
- No se ejecutó una resolución manual completa de los 15 casos, ni una revisión exhaustiva de todas las resoluciones. Se mantiene la miniplanta esquemática. CSS @scope requiere navegador moderno.
- Pendiente: transformar gráficamente N1, validar con el usuario y seguir con N2–N4. No se toca la simulación, el progreso, las averías ni main.

## Probar
En GitHub Desktop seleccionar desarrollo-v0.8.0, Fetch origin y Pull origin. Abrir index.html o ejecutar node preview.cjs y abrir http://127.0.0.1:4191/. Seleccionar N5 y los casos 1, 2 y 3.
