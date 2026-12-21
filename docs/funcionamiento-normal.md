# Fase 2B · Conoce la instalación

Extrae el ZIP, abre **index.html** y selecciona **Clasificación neumática → Entrar al ejercicio de clasificación · Fase 2B**. En la cabecera del piloto, abre **Conoce la instalación**. Se puede consultar al principio y durante el diagnóstico. También está disponible en Carrera autónoma.

## Qué incorpora

- Introducción con los componentes principales y dos rutas visuales. La caja baja continúa por la salida principal. La alta se desvía con A1 y la secuencia espera la confirmación de retorno.
- Demostración saneada con selección de altura, reproducción, pausa, avance por la siguiente transición real, repetición y salida. Usa la fábrica SVG aprobada. A la derecha se observan entradas y salidas, posición, válvula, presión, temporizador y receptividad del GRAFCET.
- Desplegables de funcionamiento en Eléctrico, Neumático, PLC online y GRAFCET. Al elegir un componente reconocido en el plano eléctrico o neumático, el texto añade su referencia y función.
- Recomendación opcional en Práctica guiada. La introducción y sus ejemplos describen el funcionamiento normal y no indican la causa de la incidencia.

## Arquitectura

El contenido funcional está en installation-lesson.js. InstallationUI monta la introducción y las ayudas. La demostración está en un documento local dentro del diálogo y crea una instancia sana de Sorting, el mismo motor del nivel 5. Comparte FactoryExplorer, el renderizador y la fábrica SVG con el piloto. No carga almacenamiento, Carrera ni el controlador de incidencias.

Mientras el diálogo está abierto, el reloj de la incidencia se congela. El cierre retira el documento de la demostración y reanuda el reloj de la incidencia. Las evidencias, puntas, selección, herramienta y avería siguen en su estado original. Avanzar una etapa ejecuta el motor en incrementos de 10 ms hasta la siguiente transición. Para extenderlo a otro nivel se puede proporcionar su motor, su planta y su catálogo funcional sin modificar el controlador de incidencias.

## Verificación

**110 pruebas automatizadas superadas, 0 fallos.** Tres pruebas nuevas verifican la secuencia alta, el recorrido de la baja sin orden de Y1 ni extensión, y la separación del caso con avería de la instancia sana. Ejecutar con `node --test tests/*.test.cjs`. [Salida TAP](pruebas-funcionamiento.tap).

En Chromium se abrió la introducción antes del arranque y se probó reproducción, pausa, repetición y avance por etapas. La caja alta llegó a E5 con Q0.2 a 1 y la condición T56 pendiente. Al avanzar pasó a E6 con A1 al 100 % y EV1 en retorno. Finalmente se contabilizó el desvío lateral. La caja baja mostró A1 al 0 %, tomó T37 y se contabilizó en la salida principal.

Se abrieron los cuatro desplegables y se comprobó la referencia a1 en el eléctrico y la selección de EV1 para neumática. Con la incidencia activa en E5 se abrió la demostración y se dejó terminar el ciclo sano. El temporizador de la incidencia conservó 0,31 s y su medida y evidencias permanecieron. Al salir se recuperó la herramienta activa, se reanudó el TON y se produjo la alarma de la incidencia. Se recuperó también la punta roja en a1 BN.

Se completó todo el piloto, incluida intervención y nueva caja alta, en Práctica guiada (0 XP) y Carrera autónoma (100 XP en un perfil ficticio aislado por origen). Se reabrió la aplicación original en ese perfil y aparecieron los 100 XP y los cinco niveles. Con las ayudas apagadas también se abrió la introducción y se avanzó en la demo. Se comprobó la introducción en escritorio y móvil de 390 px, sin desbordamiento horizontal de página. No se observaron errores de consola en los recorridos.

## Capturas

- [Introducción y recorridos](capturas-funcionamiento/01-conoce-instalacion.jpg)
- [Demostración pausada](capturas-funcionamiento/02-pausa.jpg)
- [Caja alta en E5](capturas-funcionamiento/03-alta-etapa.jpg)
- [Caja baja hacia la salida principal](capturas-funcionamiento/04-baja-recorrido.jpg)
- [Neumático](capturas-funcionamiento/05-neumatico.jpg), [Eléctrico](capturas-funcionamiento/06-electrico.jpg), [PLC](capturas-funcionamiento/07-plc.jpg) y [GRAFCET](capturas-funcionamiento/08-grafcet.jpg)
- [Práctica completada](capturas-funcionamiento/09-practica-completada.jpg) e [introducción móvil](capturas-funcionamiento/10-introduccion-movil.jpg)

## Alcance y límites

La guía funcional corresponde al piloto del nivel 5. En móvil las lecturas de la demostración quedan debajo de la planta. Queda pendiente verificar dispositivos táctiles físicos y navegadores distintos de Chromium. El caso sigue activo solo durante la sesión del navegador. Reabrir una demostración empieza un ciclo nuevo.

`node build-pilot.cjs` regenera piloto.html y ciclo-normal.html. Los motores, niveles, almacenamiento, Carrera, ejercicios.html y el dibujo de la fábrica conservan el código de partida. Entrega local para revisión, sin cambios remotos ni publicación.
