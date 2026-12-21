# Revisión del prototipo v0.7.0 · Fase 1

Fecha: 22 de noviembre de 2026. Base develop: 78a935dc34691bdde6248546de7aa30da61e58de.

## Cambios

Una fábrica SVG única con CV-01/M1, CV-02/M2, sensores, armario y clasificación neumática. Bandas, rodillos, transmisiones, bastidores, sensores con lente, cilindro, empujador, válvula, preparación de aire y cajas con volumen comparten materiales y escala. Cámara uniforme con estaciones, zoom, desplazamiento, selección y ficha contextual. Los componentes se dibujan una vez; los estados visuales proceden del snapshot del modelo existente.

Presentación: factory-scene.js y factory.css. Cámara: factory-camera.js. Instancia aislada de demostración: factory-model.js. Interacción: factory-explorer.js. Sin dependencias nuevas ni peticiones externas.

B1 y las protecciones no exponen estado dinámico en el modelo de demostración y se indican como dato no disponible. Q0.0/K1/M1, Q0.1/K2/M2, Q0.2/Y1 y sensores conservan las referencias confirmadas. No se inventa un PLC adicional.

## Conservación

El HTML original se conserva exactamente como ejercicios.html (blob Git 821886b77f93e2a6d19f6362a23c3dec00583709). Los motores, niveles, herramientas, almacenamiento, curriculum, historial y recompensas originales no se modifican. No se cambia ninguna clave guardada. La nueva página no carga almacenamiento, Carrera ni progresión.

## Verificación

98 pruebas automáticas superadas, 0 fallos: las 92 existentes y 6 del prototipo. Incluyen los 15 casos, procedimientos y verificación de reparación, XP sin duplicación, migración/reordenación, señales/voltajes/presión, demostración alta y baja, pausa, representación, referencias únicas, zoom y conservación exacta del HTML. Ejecutar: node --test tests/*.test.cjs.

Revisión visual e interacción en navegador Chromium: escritorio 1920×1080, portátil 1366×768 y móvil 390×844. Sin desbordamiento horizontal de página; navegación de estaciones desplazable en móvil. Selección directa de M2, selector A1, cambios de estación, vista general, zoom, desplazamiento por teclado y conservación de selección comprobados. Inicio y pausa de demostración comprobados: la transformación de la caja permanece igual durante la pausa. Se observó el retorno del cilindro y se verificó el acceso a los cinco niveles y herramientas del HTML original. Sin errores de consola observados.

Movimiento reducido: regla prefers-reduced-motion desactiva animaciones decorativas de bandas/rotores y transiciones; la demostración arranca detenida. El movimiento físico del proceso continúa si el usuario inicia la demo. Regla revisada en código; no se cambió la preferencia del sistema.

## Límites y siguiente fase

Prototipo didáctico lateral, no plano de fabricación ni CAD. Las relaciones de la ficha son informativas: todavía no navegan a esquemas/PLC. No se integra la nueva fábrica en la pantalla de ejercicios ni en Carrera. El diseño de ejercicios conserva v0.6.0. Quedan pendientes validación con usuarios y pruebas en dispositivos táctiles físicos, Safari y Firefox; la revisión móvil fue por tamaño de navegador. No se afirma validación de gestos en hardware táctil.

No se ha desarrollado fase 2, ni tutoriales, niveles o averías. Main y web pública intactos; entrega para aprobación.
