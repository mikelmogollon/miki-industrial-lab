# v0.9.0 — Acabado 3D y ergonomía

## Decisiones de diseño
- 3D es la vista normal de los cinco niveles y sus quince casos. Se eliminan los botones 2D y «3D experimental» de la herramienta, no la representación SVG ni los esquemas técnicos. Si WebGL no está disponible, se ofrece el respaldo automáticamente y un botón para reintentar la vista 3D. Si se pierde el contexto durante el uso, se restaura la vista cuando se recupera.
- Paleta industrial común: suelo y paredes grises, perfiles metálicos, motores azul industrial, señalización de seguridad amarilla, cajas de cartón y botoneras con colores diferenciados. Se ajustan luz, materiales, proporciones y encuadre general.
- Cuadros CE-01 a CE-05: carcasa, puerta y bisagras, carriles DIN, canaletas, placas identificativas, protección, fuente, PLC, mando y bornas de prueba. En N4/N5 se amplía el cuadro para alojar los elementos. N2-N5 incorporan rutas y terminales diferenciados, con puntos medibles únicamente cuando el modelo existente los proporciona.
- Se preservan las referencias de cada nivel, las entradas/salidas del PLC, los contactos y las bobinas. En N5 se usa la denominación de contactores K1/K2 de su documentación.
- La vista Bornas Xn encuadra la regleta; los marcadores de punta identifican una posición física concreta, aunque varias posiciones compartan un nodo. No cambia la medida eléctrica.
- La altura de la cuadrícula se adapta al panel de medición para evitar solapamientos, conservando el ajuste manual y la ampliación. Se mantienen los esquemas eléctricos de mando/potencia, neumática, PLC y GRAFCET donde corresponden.

## Verificación
- node --test tests/*.test.cjs: 172/172, incluida la comprobación de respaldo y la identidad de puntos físicos.
- Navegador real (ventana de aproximadamente 1144 × 889): 15/15 casos cargan su canvas 3D y seleccionan el caso correcto; no aparece el conmutador 2D/experimental. Inspección visual de los cinco cuadros, bornas y encuadres ampliados. Verificado el espacio entre planta y herramientas cuando se despliega medición. N1: selección de X1:1/X1:11, lectura de 24 V, registro y retorno; N5: cambio de punta a 0 V, registro de 0 V, ampliación y vuelta preservando la lectura. No se observaron errores de consola en las comprobaciones N1/N5.
- No se provocó artificialmente una pérdida de GPU en navegador ni se repitieron manualmente los quince protocolos completos. La simulación, el progreso, las averías y las validaciones no se editaron en esta revisión.
- Los cuadros son representaciones didácticas: el cableado, dimensiones y referencias no constituyen documentación certificada para montaje eléctrico real. Los terminales sin nodo no producen medidas inventadas.

## Archivos
- js/motor-3d.js: visualizador N1, cámara, apariencia y recuperación del contexto.
- js/industrial-3d.js: visualizador N2-N5, cuadros, cámara, geometría, puntas y recuperación del contexto.
- css/motor-3d.css: presentación, altura y disposición.
- tests/industrial-3d.test.cjs: regresiones añadidas.
- README.md y este informe: documentación.

## Probar
En GitHub Desktop seleccionar experimental-3d-v0.9.0, Fetch origin y Pull origin. En VS Code abrir la carpeta completa, ejecutar node preview.cjs y abrir http://127.0.0.1:4191/ en Brave (usar la dirección que indique la terminal). Entrar en Práctica libre y seleccionar nivel/caso. No abrir el HTML aislado mediante file://.

## Ajuste de transición inicial
El SVG principal se oculta sin esperar a WebGL, mediante una máscara de carga compartida por los dos visores. Al presentar el primer fotograma se retira la máscara; si falla la inicialización, se restaura el SVG y la opción de reintentar. No afecta a las miniplantas ni a los esquemas. Verificación: 173/173 pruebas automatizadas; 15/15 casos cargan en navegador real con el SVG principal oculto, indicador retirado y canvas visible. Carga lenta simulada (5 s de retraso en el módulo 3D) y fallo de descarga simulado: respaldo visible en N1, N2 y N5. No se modifica la simulación ni la paleta.
