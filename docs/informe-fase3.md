# Fase 3 — Perfeccionamiento de la interfaz del piloto N5

Revisión de `desarrollo-v0.8.0`, sobre `8ab4038` (puesto aprobado como base). Alcance exclusivo: `piloto.html`, caso 3 del nivel 5. No se publica ni se migra a los otros niveles todavía.

## Qué cambia

1. Alturas independientes de fábrica (240–900 px) y mesa técnica (420–1200 px) mediante tiradores, arrastre táctil/ratón y teclado. La altura inicial de las herramientas es de 520–790 px según la ventana. En el monitor pequeño se permite desplazamiento vertical de la página en vez de recortar la mesa; el flujo inferior y el panel lateral permanecen accesibles.
2. Visor común de esquemas eléctrico, neumático, PLC y GRAFCET: zoom manual, ajuste al ancho al 100 %, encaje completo sin deformar los gráficos, desplazamiento y arrastre explícito en los diagramas. El modo Mover no cambia selecciones ni coloca puntas. El multímetro y el manómetro siguen utilizables.
3. Vistas ampliadas de herramientas y fábrica mediante un diálogo que ocupa el área del navegador, con Escape/Volver al puesto, controles del proceso, selector de herramientas, fases y panel de incidencia que se puede mostrar u ocultar. Se reubican los nodos originales dentro del documento; no se clonan, recargan ni reconstruyen los casos al entrar/salir de la vista. Se conserva el estado del ejercicio y la cámara; durante una ampliación el proceso sigue evolucionando normalmente.
4. Jerarquía visual: fábrica, estado, alarmas y herramienta seleccionada destacan; mandos, objetivos y requisitos quedan en segundo plano, sin ocultarlos. Se compactan los controles de bornes/zonas eléctricas y se agrupan notas y explicaciones. Fondo claro, azul industrial, marcha/activo verde, paro/alarma rojo, rearme/pendiente ámbar e inactivo gris, acompañados de texto.
5. Adaptación móvil: paneles apilados, herramientas y controles desplazables, modo de fábrica ampliada sin panel lateral por defecto. Se corrigió durante las pruebas el desplazamiento indeseado de la cabecera y el solapamiento de los mandos en el diálogo estrecho.

## Archivos

| Archivo | Cambio |
| --- | --- |
| `js/workspace-views.js` | Módulo reutilizable de ampliación, tamaños, encaje, arrastre, zoom y estado visual; no invoca modelos ni almacenes. |
| `css/workspace-views.css` | Estilos y jerarquía, espacio vertical, vista ampliada y diseño adaptable. |
| `js/workspace-layout.js` | Expone los paneles existentes y conecta la navegación con el visor cuando está ampliado. |
| `js/pilot.js` | Conecta las vistas al piloto, actualiza título y estado, agrupa la descripción de la instalación. |
| `build-pilot.cjs`, `piloto.html` | Incorporan los recursos nuevos únicamente en el piloto; el HTML generado se guarda. |
| `tests/workspace-views.test.cjs` | Cuatro pruebas de límites, encaje, ancla de zoom y aislamiento de alcance. |
| `README.md`, este informe, TAP y capturas | Instrucciones y evidencias. |

## Verificación

**121 pruebas automatizadas superadas de 121**, incluidas 15 averías conservadas y las 4 nuevas comprobaciones de presentación. No hubo errores/avisos de consola en la prueba final del piloto.

Prueba real con el sitio de desarrollo local `http://127.0.0.1:4191/piloto.html`, en Práctica libre, en navegador Chromium (sin tocar el sitio web publicado):

| Prueba | Resultado observado |
| --- | --- |
| Escritorio 1366×768, 1440×900, 1920×1080; móvil 390×844 | Sin desbordamiento horizontal de la página. Los diagramas y los paneles estrechos utilizan desplazamiento intencional. |
| Ajuste real de paneles | Herramientas 558→622 px por teclado; fábrica 315→395 px por arrastre, conservó cámara y tamaño de mesa. |
| Eléctrico ampliado y regreso | Lectura real de 24,0 V registrada y conservada al volver al puesto; área de circuito ampliada a 492 px en 1440×900. |
| Zoom/arrastre/encaje | Arrastre a 125 % desplazó el circuito a izquierda 235 y arriba 439; la punta roja siguió en `source`. Encaje sin desbordamiento interno (942×492). |
| Neumático, PLC, GRAFCET en ampliado | Encaje comprobado en las tres vistas; se conservó el panel técnico y las señales. |
| Fábrica ampliada | Cámara y controles originales, posibilidad de ocultar el parte de incidencia, regreso sin reinicio. |
| Marcha/Paro, Conoce instalación, Ciclo normal | Marcha y Paro ejecutados, diálogo abierto y cerrado; la demostración avanzó E0→E1 mientras la incidencia quedó independiente. |
| Inspección | Ficha y enlace al circuito para B4; selección B5 por el selector confirma nombre y referencia correctos. |
| Diagnóstico e intervención completos | EA/A_SORT al expirar la confirmación, observaciones y mediciones de campo, a1 confirmado; procedimiento didáctico completo, reparación, restablecimiento, rearme y caja alta nueva verificada. |
| Informe y progreso | Fase «Completado»; 6 medidas, 2 observaciones; 1/3 practicados sin XP y sin escribir progreso de Carrera. |
| Casos anteriores | Acceso al caso 1 desde la navegación mostró el entorno anterior sin cargar el visor nuevo; regreso al caso 3 correcto. |

No se cambia la lógica de las quince averías, los modelos, el sistema de validación, los desbloqueos ni la escritura del progreso. El ejercicio de Carrera continúa sujeto a sus requisitos originales. Las pruebas manuales de la resolución completa se hicieron en Práctica libre para no alterar la carrera del usuario; Carrera y las otras averías se verifican por pruebas automatizadas, no mediante una partida manual en cada caso.

## Capturas reales

- [Puesto y distribución general](capturas-fase3/00-puesto-completo.jpg) (captura de página completa; la barra fija de fases aparece a la altura del borde inferior de la ventana original).
- [Fábrica ampliada a toda la ventana](capturas-fase3/01-fabrica-ampliada.jpg).
- [Esquema eléctrico ampliado y lectura del multímetro](capturas-fase3/02-electrico-ampliado.jpg).
- [Esquema completo encajado](capturas-fase3/03-electrico-encajado.jpg).
- [Informe de verificación del ejercicio](capturas-fase3/04-ejercicio-verificado.jpg).

## Límites deliberados y siguientes pasos

- «Ampliar» ocupa toda el área de la pestaña, no cambia el modo de pantalla del sistema operativo. Si se desea, F11 del navegador añade el modo de pantalla completa del navegador.
- El esquema original es vertical. Encajar permite ver todo su trazado, pero en una pantalla baja puede reducir las etiquetas; para leerlas se usan 100 %, +, zonas y desplazamiento. No se ha dibujado un circuito distinto ni se ha cambiado su topología. En pantallas pequeñas es necesario desplazar algunos paneles para trabajar con los instrumentos.
- La geometría original de la fábrica se conserva. Para escoger sensores muy próximos, usar el zoom/acercamiento o el selector de la ficha de componentes.
- La prueba de navegador fue en Chromium; no se ha verificado exhaustivamente en todos los motores, navegadores ni dispositivos físicos.
- Los ajustes de altura y zoom son de presentación durante la sesión, no se escriben en el progreso de Carrera. Los demás niveles y los casos 1–2 del N5 siguen sin migrar hasta aprobación.

## Cómo probar

En GitHub Desktop, seleccionar `desarrollo-v0.8.0`, Fetch origin → Pull origin. Abrir `index.html` y seleccionar N5 · Práctica libre · Caso 3, o abrir `piloto.html` directamente. Para una vista HTTP local y consistente con el almacenamiento del navegador, ejecutar `node preview.cjs` y abrir `http://127.0.0.1:4191/`. Usar la misma dirección para mantener el progreso de cada entorno.
