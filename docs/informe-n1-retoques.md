# Nivel 1 — Retoques finales de los modelos 3D

Rama: experimental-3d-v0.9.0. Alcance: exclusivamente la representación 3D del nivel 1.

## Cambios
- QS1: seccionador local con mando rotativo y etiqueta propia, distinto de un magnetotérmico.
- F2: portafusible con cartucho cerámico y terminales identificados, sin revelar visualmente la avería.
- K1: relé con carcasa translúcida y bobina metálica visible, sin revelar el estado interno de la avería.
- Botonera sobre pedestal, con S1 marcha (NO), S0 paro (NC), pulsadores independientes animados y piloto de motor en marcha. El piloto usa el estado simulado del motor y no solo la orden del PLC.
- Nueva vista de cámara «Botonera» y fichas explicativas. Modelos reutilizables con terminales originales; se comprueba que todos los bornes se construyen una sola vez.

## Verificación
- Pruebas automatizadas: 158/158 superadas (node --test tests/*.test.cjs).
- Navegador real: inspección visual de los dispositivos y botonera ampliada; pulsación directa 3D de marcha y paro antes y después de reparar.
- Caso 2 en práctica libre: F2:1 24 V, F2:2 0 V con orden; diagnóstico correcto; secuencia de intervención didáctica, comprobaciones de aislamiento; sustitución de F2; restablecimiento; marcha desde el pulsador 3D; incidencia completada, 0 XP; piloto encendido y paro posterior correcto.
- No se detectaron errores de consola en esa sesión.
- Casos 1 y 3 tienen cobertura automatizada; no se repitieron sus recorridos completos manuales en esta revisión. No se repitieron pruebas manuales en Carrera ni en dispositivos móviles.

## Límites
Los modelos son representaciones didácticas genéricas, no reproducciones exactas de equipos certificados. El paro S0 es operativo, no una parada de emergencia. Se conserva el modelo eléctrico y la lógica de averías, medidas y progreso. No se ha modificado la representación ni la lógica de los demás niveles.

## Prueba
Abrir el nivel 1 en la rama experimental con el servidor local del proyecto, seleccionar 3D experimental, Armario o Botonera. La vista 2D permanece disponible.
