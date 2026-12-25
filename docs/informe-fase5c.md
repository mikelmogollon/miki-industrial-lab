# Fase 5C - Plantas de los niveles 2, 3 y 4

Base: desarrollo-v0.8.0, d4fb8a7 (fase 5B, nivel 1 aprobado).

## Diseño
- N2: estación de una cinta, armario y sensor B1 con indicación de detección, entrada del PLC y movimiento real. Comparte el estilo del N1.
- N3 y N4: instalación común de dos cintas, armario, dos motores, B2/B3 y referencias de campo propias de cada nivel. N4 incluye F2. La posición dibujada sigue la posición del modelo; no se cambia la simulación.
- Cámara por zonas, zoom y selección de componentes, planta en directo y ampliación del puesto sin reiniciar. Se optimiza la distribución vertical de la transferencia mediante estado compacto y cuatro indicadores en línea en escritorio.
- No se añaden señales de fallo ficticias ni se anticipa la solución de las averías. Se separan las órdenes PLC del movimiento y la detección física de la lectura PLC.
- Los niveles 1 y 5 conservan su maquinaria aprobada.

## Archivos
- js/factory-scene.js: generadores reutilizables de estación/sensor/transferencia.
- js/plant.js, js/transfer-plant.js: presentación y actualización de las observaciones, selección y cámara.
- js/level-workspace.js: disposición del puesto común para N1 a N4.
- css/plant.css, css/level-workspace.css: materiales, estados, tamaños y espacio para la planta.
- tests/factory-transfer-stations.test.cjs: referencias, identificadores SVG, coordenadas y separación detección/entrada, orden/movimiento.
- Este informe.

## Verificación
- node --test: 137 pruebas, 137 superadas; 4 nuevas.
- Navegador real (1280 x 720 aprox., práctica libre): N2 casos 1/2 sin detección con caja, caso 3 detección activa pero caja no registrada; cámara B1.
- N3: caso 1 detección B2 sin entrada I0.3; casos 2/3 avance a transferencia con Q0.1 activa. La prueba automatizada adicional comprueba movimiento independiente de la orden.
- N4: caso 1 recepción indicada ocupada; casos 2/3 alarma de transferencia. Ampliar, ocultar incidencia y regresar conserva alarma. Consola consultada sin errores.
- Se revisó visualmente la ampliación y se compactó la cabecera de estados.
- Limitaciones: no se resolvieron manualmente los nueve casos de principio a fin; no se realizó una auditoría exhaustiva de móvil ni de todas las herramientas/carrera. La simulación, la progresión y el contenido de casos no se modifican.

## Probar
GitHub Desktop: seleccionar desarrollo-v0.8.0, Fetch origin, Pull origin. Abrir index.html desde VS Code con Live Server (o node preview.cjs y la URL indicada). Elegir N2, N3 o N4 y recorrer los tres casos. No fusionar a main ni publicar.
