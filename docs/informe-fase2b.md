# Fase 2B · Aprendizaje guiado y Carrera

## Cambios

La revisión parte de la entrega del puesto de diagnóstico de fase 2A. La guía acompaña al piloto de a1. Propone objetivos, explica cómo medir, interpreta lecturas del multímetro y P5, y ayuda a contrastar PLC, GRAFCET y movimiento. El alumno puede elegir el orden de investigación. Las lecturas de presión y la consulta de secuencia aparecen como recomendaciones, mientras que la observación y los dos bornes de campo siguen siendo requisitos.

La validación y la lista visible usan la misma regla. Una observación en E0, una lectura entre dos puntos sin común, una referencia general o una medida durante el aislamiento tienen respuestas específicas. El mismo borne se cuenta una sola vez, aunque cambie la polaridad. La medida válida se registra al pulsar Medir tensión. La guía permite pedir tres pistas y responder preguntas opcionales. Práctica sin ayudas y Carrera ofrecen una pista general y mantienen el acceso a los requisitos y a las herramientas.

El resumen «¿Qué has aprendido?» destaca conceptos y presenta evidencia de la sesión, incluida la captura del disparo cuando existe. El informe técnico conserva el registro y la intervención. Carrera usa el informe, los desbloqueos, la puntuación, los rangos y las insignias existentes. La práctica usa almacenamiento aislado en memoria. El piloto aprovecha cerca del 95 % del ancho de trabajo disponible en escritorio, con un acceso directo a la guía en móvil.

## Validación

- **107 pruebas automatizadas aprobadas**, incluidas cinco nuevas sobre los requisitos, la lectura e interpretación, Carrera, Práctica y el límite de pistas. Ejecutar con `node --test tests/*.test.cjs`. [Salida TAP](pruebas-2b.tap).
- Práctica guiada en Chromium, desde el arranque hasta la caja alta verificada y el informe de 0 XP. Se abrió la explicación, se pidieron las tres pistas, se respondió una pregunta y se registraron P5, una observación de ciclo y medidas. Se comprobó la interpretación de 24 V, 0 V, polaridad inversa y P5 a 6 bar.
- Casos límite en navegador. Se intentó validar sin evidencias, se observó en E0, se midió sin común, se repitió un borne invirtiendo polaridad, se cambió de herramienta, se probó una hipótesis incorrecta, se apagaron y encendieron ayudas sin perder el recuento y se repitió la incidencia. El nuevo intento volvió a 0/2.
- Práctica con ayudas apagadas. Se reprodujo la avería y se completaron diagnóstico, intervención y verificación con 0 XP.
- Carrera autónoma. En un origen local separado con datos ficticios se comprobó primero el bloqueo al 0/2. Con dos casos ficticios del nivel anterior, se accedió al piloto, se comprobó la pista única y se completó el ciclo con 100 XP. Al abrir los ejercicios originales en ese mismo origen, el progreso ficticio mostró los 100 XP y los cinco niveles. El perfil habitual quedó fuera de esta prueba.
- Resoluciones 1920 × 1080, 1366 × 768 y 390 × 844. La página no desbordó horizontalmente y el acceso móvil desplazó la vista al objetivo. Sin errores de consola observados en los recorridos.
- La suite anterior cubre las quince averías. La fábrica, los modelos, las definiciones de niveles, las herramientas y los procedimientos de intervención conservan el código de partida. La nueva presentación se carga en el piloto.

## Capturas

- [Planta ampliada y objetivo guiado](capturas-2b/01-planta-guiada.jpg)
- [Requisitos pendientes y pistas](capturas-2b/02-requisitos-y-pistas.jpg)
- [Comprobación de presión](capturas-2b/03-presion.jpg)
- [Medida eléctrica e interpretación](capturas-2b/04-medida-interpretada.jpg)
- [Resumen educativo](capturas-2b/05-resumen.jpg)
- [Carrera autónoma](capturas-2b/06-carrera-autonoma.jpg) e [informe](capturas-2b/07-carrera-informe.jpg)
- [Móvil](capturas-2b/08-movil.jpg) y [portátil](capturas-2b/09-portatil-electrico.jpg)

## Reutilización y límites

`pilot-evidence.js` clasifica las lecturas de la simulación y determina si el diagnóstico está listo. `pilot-lesson.js` contiene los textos y las interpretaciones del caso. `pilot-guide.js` presenta la información y conserva las respuestas, pistas y ayudas en la sesión. Al extenderlo a otros casos, cada caso aportará sus reglas y contenido, y podrá reutilizar los componentes de guía y la misma interfaz de lectura del estado del simulador.

Cambios de código en `index.html`, `build-pilot.cjs`, `piloto.html`, `css/pilot.css`, `js/app.js`, `js/pilot.js` y `js/completion.js`, además de los tres módulos nuevos y `tests/pilot-learning.test.cjs`. `node build-pilot.cjs` reconstruye el HTML del piloto.

La sesión guiada termina al salir o recargar. Quedan pendientes la validación con alumnado de FP, dispositivos táctiles físicos y navegadores distintos de Chromium. Los contenidos guiados de los otros catorce casos quedan fuera de esta revisión. Entrega local para evaluación, sin publicación ni cambios remotos.
