# Nivel 1 3D — ergonomía y actuación en planta
28/12/2026 · experimental-3d-v0.9.0. Base a2be36a.

## Cambios
- CE-01 / Cuadro eléctrico, señal de riesgo eléctrico en puerta, referencia visible también en el interior.
- Una sola nave y estación. Cámara orbital con límites del objetivo y posición, acercamiento/alejamiento y vista general restablecible. Nuevo encuadre de bornes X1.
- Vistas de instalación y diagnóstico; cambio de distribución sin reinicializar caso, señales, instrumentos ni selección. Incidencia ocultable e independiente por modo. Alturas ajustables recordadas por cada modo durante la sesión.
- Desplazamiento normal de la página en incidencia, multímetro, registro y PLC; el esquema conserva su desplazamiento interno cuando hay zoom y cede la rueda al llegar al límite. La rueda dentro del 3D controla la cámara.
- Vista de diagnóstico con fábrica compacta, herramientas más anchas y altas, esquema inicialmente encajado; se conservan las ampliaciones individuales, instrumentos y 2D.
- Bornero X1 con once puntos de prueba virtuales numerados y etiquetas de nodos del modelo de 24 V CC. PE no es COM. Selección de puntas por clic directo en el borne o lista accesible; instrumento, lecturas y registro son los originales. No se genera tensión ni una segunda simulación.
- Sustitución visual de S0, F2 y K1: selección del componente, comprobación del procedimiento existente, acción autorizada y animación de sustitución. No permite reparar otro componente, reparar mientras se está en modo medida ni omitir aislamiento, bloqueo o comprobaciones de ausencia de tensión. Se conservaron las acciones originales.
- No se modificaron los modelos, casos, dificultad, XP, progreso ni requisitos de desbloqueo. No se extiende a N2–N5.

## Verificación
- node --test: 148/148 pruebas; 6 nuevas (límites de cámara, correspondencia X1, autorización de sustitución de los tres fallos y alcance).
- Navegador real: los tres casos N1 completados en Práctica libre, desde diagnóstico y preparación hasta sustitución en 3D y verificación del motor en marcha. Caso F2: clic directo en borne y medida 0 V, coherencia con esquema, intento de seleccionar K1 deshabilitado. S0: inversión de puntas produce -24 V; K1: Q0.0 24 V y contacto de salida 0 V. Comprobados bloqueo, reposición y verificación; sin XP de Carrera.
- Vista inicial y de diagnóstico, ocultación de incidencia, desplazamiento de página con rueda sobre incidencia (0 a 729 px), ampliación de fábrica y puerta cerrada, ampliación individual, cambio de hoja, multímetro y retorno, 2D–3D con caso completado y motor en marcha. Sin errores de consola observados.
- En la ventana habitual (~1155 × 901) el visor del circuito aumentó a 666 px y la incidencia deja desplazar la página. Comprobación de tamaños 1920 × 1080 y 768 × 900: sin desbordamiento horizontal; el esquema se encaja en el visor. Se comprobó que N2 no muestra controles 3D.
- Limitaciones: X1 es un bornero de pruebas didáctico, no plano constructivo homologado. Sustitución visual corta, no desmontaje de cada tornillo/cable ni simulación física de las puntas. No se hizo una nueva prueba completa de Carrera ni de todos los niveles en navegador; las pruebas automatizadas existentes sí se ejecutaron íntegramente.

## Archivos
- js/motor-3d.js: cámara, identificación, bornes, selección, medición y animación de sustitución.
- js/level-workspace.js: distribución, estado de vistas y autorización de reparación por interfaz.
- js/workspace-views.js: encaje inicial del esquema N1.
- css/motor-3d.css: presentación y desplazamiento, distribución adaptable.
- tests/n1-3d-ergonomics.test.cjs: nuevas pruebas automatizadas.

## Probar
GitHub Desktop: experimental-3d-v0.9.0, Fetch origin, Pull origin. Desde la terminal en el repositorio ejecutar node preview.cjs y abrir http://127.0.0.1:4191/ en Brave. Entrar en N1.
