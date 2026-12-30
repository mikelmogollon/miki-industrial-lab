# Migración 3D de los cinco niveles (v0.9.0 experimental)

## Alcance
El nivel 1 aprobado permanece intacto. Los niveles 2–5 comparten un nuevo renderizador de presentación, basado en Three.js local, con geometría industrial original, una nave, cámara orbitable, zoom y vistas por conjuntos. Las escenas se construyen bajo demanda al entrar en la planta. El selector 2D/3D no reinicia ni modifica el modelo. No se altera la lógica de los 15 fallos, las medidas, la intervención, validación, puntuación, XP, progreso ni desbloqueos.

- N2: CV-01, sensor B1, QS2, F3, K1, W1, PLC. Botonera didáctica para presentar y retirar la caja mediante los controles originales; posición física independiente de detección y señal.
- N3: dos cintas y motores separados, QS3, W2, relés y F4, B2/B3; desplazamiento ligado a la posición del modelo.
- N4: misma línea con QS4 y F2; estado de señales y motores según secuencia y botonera de rearme original.
- N5: misma instalación para los tres casos. Dos cintas, cajas altas/bajas, B2–B5, A1 y confirmaciones a0/a1, EV1/Y1, preparación/aislamiento/descarga de aire, manómetro con presión del modelo, salida lateral. Movimiento del cilindro y caja según snapshot. La fábrica de demostración normal independiente se conserva tal cual.

Selección de componentes conecta con las fichas existentes. Marcha, paro y rearme físico llaman a los botones ya existentes (incluidos sus bloqueos), no crean una lógica de control paralela. Puerta del armario accionable; zoom, desplazamiento y ampliación mantienen el estado. Los mandos de intervención siguen en el procedimiento original.

## Pruebas
- 162/162 pruebas Node, incluyendo cuatro nuevas de correspondencia entre posición, estado observable, catálogo y conexiones de presentación.
- Navegador real: se abrió cada uno de los 15 casos en Práctica libre y se observó su canvas 3D visible; sin errores de consola en la comprobación.
- N2: presentación de caja, inspección B1, cambio reversible 2D/3D manteniendo la posición.
- N3: arranque mediante click directo del botón 3D, movimiento M1 independiente de M2.
- N4: solicitud física de marcha sin anular el permiso pendiente con B3 activo.
- N5: caso 3 llega a alarma de confirmación fuera de plazo; inspección P5; casos 1 y 2 utilizan el mismo modelo; caso 2 mantiene la presión de 1.2 bar y el ciclo al cambiar de vista.
- Se inspeccionaron visualmente las cuatro escenas y se revisó el conjunto neumático en pantalla ampliada.

## Límites y próximos pasos
No se resolvieron los 15 casos completos manualmente en esta fase; la cobertura de la lógica preexistente es automatizada. No se repetirán afirmaciones de validación técnica real: las geometrías y diagramas son representaciones didácticas simplificadas. La interacción avanzada de sondas físicas, medidas directas 3D y sustitución animada sigue siendo exclusiva de N1 por ahora; N2–5 conservan sus instrumentos, fichas e intervenciones originales. La demostración normal de entrada se mantiene 2D. No se han probado nuevos tamaños de pantalla ni Carrera manualmente. Próxima iteración: adaptar conexiones físicas de medición a los circuitos de N2–5, después de la aprobación visual.

## Cómo probar
En GitHub Desktop seleccionar experimental-3d-v0.9.0, Fetch origin y Pull origin. Abrir index.html mediante Live Server, entrar a Práctica libre y elegir nivel. 3D experimental se activa al entrar y se puede regresar a 2D.
