# Nivel 1 — revisión 3D del puesto de diagnóstico
28/12/2026. Rama experimental-3d-v0.9.0. Solo se modifica la presentación de los tres casos del nivel 1.

- Un único entorno industrial: suelo, nave, estructura, ventanas, iluminación y delimitación de la estación. Sin máquinas de otros niveles.
- Vista inicial 3D; botón 2D conserva el render anterior. Cámara general, armario, motor y cinta; órbita, zoom y desplazamiento.
- Armario con CPU, alimentación, QS1, F2, K1, canaletas, bornes y cableado ilustrativo. Relacionar un componente y localizarlo en planta mueve la cámara y lo resalta. Las entradas, salida y movimiento se leen del simulador.
- Herramientas plegadas inicialmente, incidencia ocultable, acceso a cada herramienta mediante su pestaña. Se mantienen los visores ampliados.
- Esquema de 24 V CC separado en mando y potencia, con referencias cruzadas y puntos de medida originales; COM y L+ compartidos. No es un plano homologado de montaje: representa el modelo didáctico existente, no un motor trifásico.
- No se cambia el modelo de averías, intervención, XP, progreso ni requisitos de desbloqueo. No se toca main, ni la publicación web.

## Verificación
- node --test: 142 pruebas, incluidas las nuevas comprobaciones de hojas y alcance de la interfaz.
- Navegador real (ventana ~1143 × 889): 3D inicial, armario, ocultación de incidencia, apertura de herramientas, hoja mando/potencia, esquema individual ampliado con multímetro y lectura conservada, localización 3D de F2, cambio 2D–3D, marcha y paro.
- Caso 1: I0.0 = 0 V; F2:2 = 24 V. Caso 2: F2:2 = 0 V. Caso 3: Q0.0 = 24 V; K1:14 = 0 V. Sin errores de consola observados durante esas pruebas.
- Limitaciones: no se completó el procedimiento de reparación de los tres casos en navegador ni se comprobó una variedad de resoluciones. Las medidas siguen realizándose con los instrumentos existentes, no tocando bornes 3D. No se ha extendido la escena a otros niveles.

## Probar
GitHub Desktop: elegir experimental-3d-v0.9.0, Fetch origin y Pull origin. En la terminal de la carpeta del repositorio ejecutar node preview.cjs, mantenerla abierta y acceder con Brave a http://127.0.0.1:4191/. Abrir N1. 
