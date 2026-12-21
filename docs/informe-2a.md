# Fase 2A · Validación del piloto

## Integración

La copia de partida es la revisión final aprobada de la fase 1. El zoom reversible, el SVG de la estación con proyección abatida y las fichas de ayuda se reutilizan en el piloto. La carpeta y ZIP anteriores se conservan.

El controlador original crea el mismo caso de clasificación con el fallo de confirmación. En el piloto, FactoryExplorer recibe snapshots de Simulation y funciona como vista. Solo la portada crea FactoryDemo. Las pestañas cambian el panel visible y conservan el mismo objeto de incidencia, las puntas, las medidas, las evidencias, la selección y el encuadre. Consultar el PLC o el GRAFCET registra evidencias con el flujo existente. El navegador no escribe en el almacenamiento de Carrera desde el piloto.

La ficha enlaza con entradas y salidas disponibles y localiza símbolos o bornes donde los planos existentes contienen la referencia. a1 enlaza con I1.0, su borne BK y su símbolo neumático. La decisión de diagnóstico requiere una observación del ciclo y mediciones en dos bornes de campo distintos. La preparación, reparación, restablecimiento y verificación siguen los permisos del modelo original. El cierre detalla la causa y muestra los eventos y medidas reales de la sesión.

Para incorporar una futura vista superior se puede montar un segundo renderizador visual suscrito al mismo snapshot. Las coordenadas del dibujo se derivarían de position para el avance, boxExit para el desvío, cylinder para la carrera y boxType para el tamaño. El reloj y las transiciones quedarían en Simulation. Las dos proyecciones compartirían la selección de componente a través del controlador de la vista.

## Pruebas ejecutadas

**102 de 102 pruebas automatizadas superadas** con node --test tests/*.test.cjs. La suite cubre las quince averías, verificación de las reparaciones, reordenación, XP y migración de progreso. Los motores, niveles, almacenamiento, progresión y el HTML de los ejercicios son idénticos a los de la entrega de partida.

En Chromium se abrió el piloto desde la fábrica. Se observó el ciclo fallido, se seleccionó a1 y se consultaron el PLC, el GRAFCET y ambos esquemas. La captura registró A1 al 100 %, Y1 accionada, 6 bar, a1 a 0 y un tiempo de 4 segundos. Se midieron a1 BN a 24 V y BK a 0 V respecto al común. Tras cambiar de pestaña se verificó el registro de las medidas y la selección de a1 en la planta. Se confirmó que la hipótesis correcta sin evidencias se rechaza.

Se ejecutó la intervención completa en navegador. La guía permitió verificar referencia antes y después, aislar y bloquear, cerrar el aire y descargar, verificar el manómetro, asegurar A1 y comprobar ambos conductores a 0 V. Tras la reparación se retiró el bloqueo, se repusieron las energías, se rearmó y se inició una caja alta nueva. Se observó E7, el informe con 0 XP, su reapertura y el regreso a la fábrica. El recorrido del piloto no produjo errores de consola observados.

Se probó la relación planta/mesa en 1920 × 1080, 1366 × 768, 820 × 1180 y 390 × 844. En portátil, tablet y móvil se comprobó el cambio de vista y la ausencia de desbordamiento horizontal de página. La mesa usa desplazamiento interno y acceso al instrumento en pantallas pequeñas. Los tamaños de tablet y móvil se simularon en navegador de escritorio.

## Capturas

1. [Fábrica durante el ejercicio](capturas-2a/01-fabrica.jpg)
2. [Relación planta y PLC](capturas-2a/02-planta-plc.jpg)
3. [GRAFCET y captura de alarma](capturas-2a/03-grafcet.jpg)
4. [Mesa de diagnóstico](capturas-2a/04-mesa.jpg)
5. [Intervención](capturas-2a/05-intervencion.jpg)
6. [Informe de cierre](capturas-2a/06-completado.jpg)
7. [Mesa en móvil](capturas-2a/07-movil-mesa.jpg)

## Alcance de la entrega

Los otros catorce casos siguen en la interfaz original. La vista superior, la integración en Carrera y su historial quedan fuera del piloto. Pendientes las pruebas en dispositivos táctiles físicos y otros motores de navegador.

El trabajo se entrega como ZIP reproducible. La rama de publicación de Pages no se pudo confirmar con el acceso disponible, por lo que el repositorio remoto no se actualizó.
