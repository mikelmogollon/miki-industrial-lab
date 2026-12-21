# v0.7.0 · Fase 1 · Revisión final

## Base y conservación

Se revisó la última entrega local, no v0.6.0. El 22/11/2026 el index de develop remoto seguía teniendo el blob 821886b77f93e2a6d19f6362a23c3dec00583709 (HTML de ejercicios); no contenía la portada del prototipo. La revisión se realizó en una carpeta nueva: miki-industrial-lab-v070-fase1-final. La carpeta miki-industrial-lab-v070-fase1 y MIKI_Lab_v0.7.0_Fase1_Revision.zip permanecen intactos como copia de seguridad.

No se ha enviado código al remoto ni desplegado Pages: no se pudo confirmar su rama de publicación con el acceso disponible. El ZIP contiene el código completo preparado para aplicar en develop. Main y la web pública no se han modificado.

## Mejoras realizadas

- Cámara reversible con copia de x, y, anchura y altura previos. Acercar/Alejar componente conserva selección y proceso. Transición de 240 ms, desactivada con movimiento reducido.
- Al cambiar de componente durante el acercamiento, el foco se traslada al nuevo componente y conserva un único encuadre de origen. Alejar recupera ese origen, sin acumular una pila.
- Cambiar estación, volver a Vista general, hacer zoom manual o arrastrar cancela la vuelta anterior: el siguiente acercamiento guarda el nuevo encuadre. Se recupera también el botón de estación que estaba activo. Interrumpir una transición manualmente parte de lo que se está viendo.
- Fichas con referencia, nombre, estado, función, relaciones, acción de cámara y ayuda nativa desplegable. Las 24 referencias disponen de ayuda coherente. Cambiar de componente cierra el desplegable y reemplaza el texto anterior.
- Nombres claros para a0/a1, Y1, EV1 y sensores. Se distingue orden, accionamiento, posición física y señal. Las ayudas no atribuyen estado a B1/F2/F3/F4 cuando el modelo no lo expone.
- Clasificación indicada como planta abatida: abajo en el dibujo significa lateral perpendicular al avance, no caída. Flechas para la salida principal, desvío y retorno. Se conserva el cilindro metálico y se desplaza su montaje gráfico para que el empujador acompañe el borde posterior de la caja alta. Sin cambiar posición, carrera, temporizadores ni boxExit del modelo.
- Referencias B4/B5 y A1/a0/a1 separadas; A1 con línea de referencia. En móvil se sustituyen los títulos de zona por una indicación compacta de proyección; las referencias de componentes permanecen.
- Menos espacio vacío bajo la escena. En portátil los controles de cámara y el estado quedan dentro de los 768 px de altura. El panel de escritorio puede desplazarse internamente.
- Móvil: Ver ficha seleccionada y Volver a la fábrica. Acercar/Alejar desde la ficha devuelve a la escena. Controles táctiles de al menos 44 px.

## Criterio técnico y ambigüedades

A1 es de doble efecto: tanto extensión como retorno necesitan presión. El muelle pertenece a EV1, no al cilindro. Y1 es su bobina eléctrica; a0/a1 confirman posiciones y no provocan movimiento. FR5 representa preparación/regulación simplificada: no se inventan prestaciones de filtrado o lubricación. K1/K2 conservan la denominación relé/contactor didáctico del proyecto, sin categoría comercial. No se inventan calibres o curvas de F2/F3/F4.

La zona de clasificación es una proyección didáctica abatida dentro de la escena lateral; no pretende ser una vista CAD ortográfica única. Las trayectorias y la posición del empujador utilizan el mismo snapshot real. No se modifica la simulación para acomodar el dibujo.

## Pruebas ejecutadas

102 pruebas automáticas superadas, 0 fallos. Incluyen las 98 anteriores y 4 nuevas para retorno exacto de cámara, cambio de foco e invalidación, catálogo de ayudas y proyección única. Se ejecutaron todos los casos de los cinco niveles. Resultado íntegro: pruebas-final.tap. Comparación de archivos: solo cambian index.html, factory.css, factory-camera.js, factory-explorer.js, factory-scene.js y factory.test.cjs antes de añadir esta documentación. Resto idéntico byte a byte a la entrega anterior; detalle en integridad-final.json.

Interacción real en Chromium:

- M1 acercar/alejar desde vista general: viewBox idéntico al origen. Desde estación CV-01: encuadre idéntico al origen.
- M1 → M2 durante foco: botón Alejar y retorno al origen general. Estación y zoom manual cancelan la vuelta. Vista general recupera 0 0 1980 860 conservando M2.
- Arrastre con puntero y desplazamiento por flechas. Arrastrar cancela foco. La caja pausada mantiene exactamente su transformación al acercar y desplazar.
- Ayuda abre/cierra; cambiar a a1 y A1 actualiza nombre, función y ayuda sin texto anterior.
- Ciclo alto: observada E5 con A1 al 26 %, caja desviándose y M1/M2 detenidos. E6 al 94 %, retorno con caja en salida lateral. Ciclo bajo: E3, M2 en marcha y A1 al 0 %. Capturas incluidas.
- Escritorio 1920×1080; portátil 1366×768 (controles hasta y=634, estado hasta y=701); móvil 390×844 sin desbordamiento horizontal. Selección directa y acceso a ficha, zoom que devuelve a escena y vuelta mediante botón comprobados.
- Consola del prototipo sin errores observados. Enlace a ejercicios abierto y cinco niveles presentes.

Movimiento reducido: CSS desactiva animaciones decorativas y la transición de cámara consulta la misma preferencia. La demo empieza detenida. No se cambió la preferencia del sistema ni se hizo emulación de esa preferencia: la validación de esta parte es de código. La demo iniciada voluntariamente conserva movimiento físico.

## Comparación y pendientes

Se compararon visualmente la vista anterior y la nueva. Se conservan las dos cintas, rodillos, bastidores, motores, armario, sensores, materiales y volumen; cambian el montaje del cilindro, las guías de trayectoria y la disposición de referencias necesarias para aclarar el desvío. [Capturas y comparación](comparacion-final.md).

Pendientes: revisión del usuario de la proyección abatida; pruebas en pantallas táctiles físicas, Firefox y Safari. Los componentes muy pequeños en vista general se inspeccionan mediante acercamiento o selector. El prototipo no acciona válvulas ni protecciones desde la ficha, ni navega todavía a planos o PLC. No se implementó fase 2.

## Cómo aplicar posteriormente en develop

Tras aprobar la revisión, verificar primero que Pages publica exclusivamente main. En GitHub Desktop, seleccionar el repositorio y develop, copiar el contenido del ZIP sin borrar archivos ajenos, revisar el cambio, crear un commit y enviar a develop. No fusionar en main ni cambiar Pages hasta una autorización de publicación. Esta entrega no realiza esos pasos.
