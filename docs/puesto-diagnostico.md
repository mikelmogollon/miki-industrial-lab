# Puesto de diagnóstico · Fase 2A

Extrae el ZIP, abre **index.html**, elige **Clasificación neumática** y pulsa **Entrar al ejercicio de clasificación · Práctica libre**. Puedes alternar **Planta**, **Eléctrico**, **Neumático**, **Secuencia / GRAFCET** y **PLC online**. **Registro** y **Diagnóstico** siguen accesibles desde la misma navegación.

## Cambios

- La planta ocupa aproximadamente tres cuartas partes del ancho útil en escritorio. Conserva la fábrica interactiva y la referencia técnica. La ficha permite localizar el componente en eléctrico, neumático, PLC o secuencia cuando el sistema contiene una correspondencia.
- El parte describe el síntoma comunicado por el operario y acompaña a la herramienta activa. Reúne los datos de la instalación, fases, evidencias, pasos realizados y siguiente acción.
- Eléctrico reúne esquema con desplazamiento independiente, zoom, selección de bornes y multímetro. Neumático presenta su esquema y P5, con detalles desplegables de alimentación, cámaras y válvulas.
- El monitor PLC separa entradas, salidas, temporizador y alarma. Cada señal muestra su dirección, equipo, función y el significado del valor en directo. La relación de la ficha señala la fila correspondiente.
- GRAFCET permite consultar etapa y transición, explica la confirmación fuera de plazo y separa el TON en directo de la captura de alarma. El diagrama se desplaza en su propio recuadro.
- La guía reutiliza los pasos y las condiciones de la intervención existente. Las ayudas explican por qué se verifica la referencia, se comprueba el aislamiento o se espera la descarga.

## Validación

**102 pruebas automatizadas superadas, 0 fallos.** Resultado íntegro en [pruebas-puesto.tap](pruebas-puesto.tap). Ejecución reproducible con `node --test tests/*.test.cjs`. `node build-pilot.cjs` reproduce el HTML entregado.

En Chromium se entró desde la fábrica, se leyó el parte y se reprodujo la incidencia. Se seleccionó a1, se abrió su señal I1.0 y se consultó la transición T56. En el disparo, la captura mostró A1 al 100 %, Q0.2 y Y1 activos, 6 bar, a1 a 0 y TON a 4,00 s. Se abrió el esquema neumático y P5 indicó 6,0 bar. El multímetro no ocupaba ese panel.

En Eléctrico, el enlace localizó a1 BK / I1.0. Se midieron 24,0 V en BN y 0,0 V en BK respecto al común. Se pasó por Registro, Neumático y Eléctrico y se comprobó que se conservaban medidas, punta roja y alarma. La selección de a1 siguió visible al volver a Planta. A continuación se completó el diagnóstico, la preparación de las dos energías, la reparación, la reposición, el rearme y la clasificación de una caja alta nueva. El informe marcó **0 XP**. El navegador no mostró errores de JavaScript en el recorrido.

Con la distribución final se comprobó Planta y Eléctrico en escritorio (1920 × 1080), portátil (1366 × 768), tablet (820 × 1180) y móvil (390 × 844). Los cuatro tamaños carecían de desbordamiento horizontal de página. A 1366 px el área desplazable del plano medía 849 px de ancho y el botón de medida quedaba visible. A 820 px cabían el plano de 490 px y el multímetro a su lado. A 390 px las herramientas se apilan y **Ir a herramientas** lleva al multímetro.

Se abrieron los cinco niveles desde **Ejercicios actuales** y la suite cubrió los quince casos. Los archivos de niveles, motores, fábrica SVG, controlador del piloto, procedimiento, almacenamiento y progresión conservan los mismos bytes de la fase 2A. El piloto sigue usando su sesión de Práctica libre aislada.

## Capturas

- [Parte y datos de la instalación](capturas-puesto/01-parte.jpg)
- [Referencia de la instalación](capturas-puesto/02-referencia.jpg)
- [Fábrica ampliada durante el ciclo](capturas-puesto/03-planta-ampliada.jpg)
- [PLC con señales explicadas](capturas-puesto/04-plc.jpg)
- [GRAFCET](capturas-puesto/05-grafcet.jpg)
- [Neumático con P5](capturas-puesto/06-neumatico.jpg)
- [Eléctrico y multímetro](capturas-puesto/07-electrico.jpg)
- [Intervención](capturas-puesto/08-intervencion.jpg)
- [Informe final](capturas-puesto/09-informe.jpg)
- [Planta en portátil](capturas-puesto/11-portatil-planta.jpg)
- [Eléctrico en portátil](capturas-puesto/10-1366-electrico.jpg), [tablet](capturas-puesto/10-820-electrico.jpg) y [móvil](capturas-puesto/10-390-electrico.jpg)

## Código y límites

Archivos modificados de la aplicación: `build-pilot.cjs`, `piloto.html`, `css/pilot.css`, `js/pilot.js`, `js/sorting-ui.js` y `js/grafcet-ui.js`. Archivo nuevo: `js/pilot-education.js`. Los cambios de visualización compartida son específicos del piloto salvo la mejora de desplazamiento dentro del dibujo GRAFCET. La fábrica, las herramientas y el procedimiento reciben las lecturas del mismo simulador.

El alcance sigue limitado a a1. En móvil los esquemas técnicos requieren desplazamiento interno. Tablet y móvil se comprobaron por tamaño de ventana en Chromium. Falta validación táctil en dispositivos físicos y en otros navegadores.

La entrega parte del ZIP local de fase 2A. Las portadas de `main` y `develop` consultadas el 23 de noviembre de 2026 correspondían a v0.6.0. Esta revisión se entrega localmente, sin actualizar ramas ni publicar en Pages.
