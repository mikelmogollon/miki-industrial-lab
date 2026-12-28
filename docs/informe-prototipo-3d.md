# Prototipo experimental 3D — Nivel 1

Base: desarrollo-v0.8.0, commit 87babfc. Rama experimental-3d-v0.9.0. No se actualiza main ni se publica en Pages.

## Uso
Desde GitHub Desktop, seleccionar la rama experimental, Fetch/Pull origin. Abrir la carpeta en VS Code y usar Live Server en index.html, o ejecutar node preview.cjs y abrir http://127.0.0.1:4191/. Entrar a N1 en Práctica libre y pulsar 3D experimental. Para una vista mayor: Ampliar fábrica, Ocultar incidencia. General, Armario, Motor y Cinta son cámaras dedicadas. Arrastrar para orbitar, rueda para acercar, arrastrar con botón derecho para desplazar. Pulsar 2D regresa a la planta existente.

## Implementación
- js/motor-3d.js: WebGL/Three.js, geometrías propias reutilizables, iluminación, cámara, selección de componentes, puerta del armario, animación de cinta, caja y ventilador a partir de motor real. Pulsadores gráficos enlazados con los botones originales.
- js/plant.js: adaptador exclusivo N1; lee el mismo snapshot que el SVG y utiliza las fichas originales.
- css/motor-3d.css y ejercicios.html: selector 2D/3D y carga local.
- js/three.module.min.js: Three.js 0.160.1, obtenido del paquete npm original. Licencia MIT incluida en docs/three-LICENSE.txt. No se necesita conexión al CDN.
- tests/motor-3d.test.cjs y tests/factory.test.cjs: nuevas pruebas de integración y excepción acotada para las dos etiquetas de recursos añadidas al HTML.
- La maquinaria de N2-N5 y la lógica, averías, ayudas y XP permanecen intactas.

## Comprobaciones
Navegador real: se renderizó WebGL, cámaras general/armario/motor, ampliación de fábrica y regreso a 2D. N1 casos 1, 2 y 3 probados: motor parado en los tres; Q0.0 activa en casos 2 y 3, inactiva en 1. Caso 3 completado manualmente desde diagnóstico, pasos de preparación, reparación y verificación; motor y Q0.0 activos después. No errores de consola en la comprobación de los tres casos.

## Limitaciones
Primer prototipo visual, no gemelo digital: la geometría es didáctica, cableado ilustrativo, no implementa física de colisiones ni permite medir directamente sobre el modelo 3D; el multímetro y procedimiento originales continúan disponibles. No se ha comprobado exhaustivamente el rendimiento en distintos equipos, móviles ni la interacción por clic en cada pieza. WebGL es necesario para 3D; si no está disponible se mantiene 2D.
