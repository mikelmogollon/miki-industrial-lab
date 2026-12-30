# MIKI Industrial Lab v0.8.0 · Puesto piloto — Fase 3 (desarrollo)

Abre **index.html**, o ejecuta `node preview.cjs` y entra en **http://127.0.0.1:4191/**. Desde la barra común puedes acceder directamente a cualquiera de los cinco niveles en Práctica libre, entrar en Carrera o volver a la fábrica.

- **Niveles 1–4:** conservan su entorno y sus doce casos.
- **Nivel 5:** acceso directo al piloto (caso 3). La barra permite seleccionar los casos 1 y 2, que aún usan la interfaz anterior. El caso 3 tiene una única interfaz, el piloto. Las quince averías siguen disponibles.
- **Práctica libre:** no concede XP. En el piloto puedes desmarcar **Ayudas guiadas** para practicar de forma autónoma.
- **Carrera:** conserva los requisitos de desbloqueo, XP, insignias e historial. Los casos en curso y las prácticas son temporales; al cambiar de página comienza una sesión nueva.

La aplicación funciona sin dependencias externas. Usa la misma dirección y navegador para conservar el progreso de Carrera. La vista local y la web pública almacenan sus datos por separado.

## Desarrollo

### Vista de prueba: nuevo puesto del nivel 5 (caso 3)

Desde `index.html`, selecciona N5 en Práctica libre (caso 3), o abre directamente `piloto.html`. Esta revisión prueba la plantilla común **solo en el piloto existente**: planta arriba, instrumentos y esquemas debajo, incidencia y objetivos a la derecha, fases abajo. Marcha, Paro, Rearme, tipo de caja, Conoce la instalación y Ciclo normal permanecen accesibles desde los controles superiores. En pantallas estrechas los paneles se apilan.

Las fases inferiores son accesos al procedimiento existente, no acciones que modifiquen el caso. Intervenir y Verificar se habilitan cuando corresponda. Los niveles 1–4 y los casos 1–2 del nivel 5 no cambian todavía. No se altera ningún modelo de simulación, avería, validación ni almacenamiento del progreso. En Carrera se siguen aplicando los desbloqueos originales.

- `css/workspace-layout.css`: distribución y estilos adaptables del puesto.
- `js/workspace-layout.js`: composición reutilizable que reubica nodos y botones existentes.
- `js/pilot.js`: conecta la plantilla con las herramientas del piloto; mantiene la planta visible y las ayudas en un panel estable.
- `js/app.js`: aporta a la vista un resumen de progreso y XP de solo lectura (no cambia su cálculo).
- `tests/workspace-layout.test.cjs`: comprueba reubicación, acciones de navegación y alcance limitado al piloto.

### Fase 3: visualización y ergonomía

- Arrastra los tiradores **Ajustar altura de fábrica** y **Ajustar altura de herramientas** (o usa ↑/↓ con el tirador enfocado). Los tamaños se ajustan por separado.
- En Eléctrico, Neumático, PLC y GRAFCET, usa − / +, **100 %** (ancho disponible) y **Encajar** (vista completa). En los diagramas, activa **Mover** para arrastrar; desactívalo para seleccionar componentes y bornes normalmente.
- **Ampliar fábrica** y **Ampliar vista** usan toda el área del navegador, con controles originales, instrumentos y fases de trabajo. **Volver al puesto** o Esc regresan sin reiniciar la incidencia. La incidencia se puede mostrar u ocultar en la vista ampliada.
- Los estados técnicos se presentan mediante color y texto. Datos y explicaciones secundarias se despliegan cuando se necesitan.

La fase 3 añade `css/workspace-views.css` y `js/workspace-views.js`; la plantilla se conecta desde `workspace-layout.js` y `pilot.js`. No se cambia `app.js`, la lógica de simulación, la evaluación ni el almacenamiento.

Pruebas: **121/121** (`node --test tests/*.test.cjs`). Validación real en navegador a 1366×768, 1440×900, 1920×1080 y 390×844; el caso 3 se completó de principio a fin en Práctica libre sin XP. [Informe de la fase 3 con capturas y límites](docs/informe-fase3.md) · [Pruebas de la fase 3](docs/pruebas-fase3.tap).

El alcance sigue limitado al piloto N5, caso 3. No fusionar a `main` ni trasladar la plantilla hasta que se apruebe el diseño.

### Fase 3.1: solo esquema y pistas revisables

- **Solo esquema** abre el dibujo eléctrico, neumático o GRAFCET en un visor específico y encajado; los instrumentos o detalles se despliegan con el botón de la cabecera. La ampliación general sigue disponible.
- **Volver al puesto** o Escape recuperan la vista normal, incluidos los ajustes de zoom previos, sin reiniciar la incidencia.
- Las pistas descubiertas se pueden repasar con **Anterior** y **Siguiente**; descubrir una nueva se indica expresamente. No se contabiliza de nuevo una pista ya leída, ni se cambian las reglas de XP y desbloqueo.
- La guía general se llama **Guía del ejercicio**. La fábrica dispone de una altura predeterminada aproximadamente un 12 % mayor, con sus tiradores originales.

**125/125 pruebas** superadas y caso 3 completado manualmente en Práctica libre. [Informe y capturas de la fase 3.1](docs/informe-fase31.md).

### Navegación y generación

- `js/navigation.js`: rutas comunes, modalidad y selector de nivel/caso.
- `css/navigation.css`: apariencia de la barra común.
- `js/app.js`: conexión de la navegación con el itinerario existente.
- `build-pilot.cjs`: genera `piloto.html` y `ciclo-normal.html`.

Ejecuta `node --test tests/*.test.cjs` para comprobar los modelos y las rutas. Si modificas las plantillas HTML, ejecuta `node build-pilot.cjs` antes de guardar sus resultados generados.

Esta rama es de desarrollo: no sustituye la versión publicada ni migra todavía el puesto de diagnóstico a los demás niveles.

[Informe, capturas y límites](docs/informe-fase2b.md) · [Pruebas automatizadas](docs/pruebas-2b.tap).

## Revisión de funcionamiento normal

En el piloto, abre **Conoce la instalación** desde la cabecera. Puedes consultar el recorrido y los componentes, o pulsar **Ver ciclo de funcionamiento normal** para elegir caja alta o baja. **Salir de la demostración** devuelve a la herramienta que estabas usando. Los esquemas, PLC y GRAFCET también tienen un desplegable **¿Cómo funciona?**.

[Informe y capturas de esta revisión](docs/funcionamiento-normal.md) · [Pruebas](docs/pruebas-funcionamiento.tap)


[Revisión final del piloto](docs/revision-final-2b.md)

### v0.8.0 — Fase 4: puesto de diagnóstico común
La plantilla de fase 3.1 se reutiliza en los quince casos. Acceso por número de caso, planos ampliables y herramientas propias de cada estación. Consulta [informe y pruebas de fase 4](docs/informe-fase4.md). La rama de desarrollo es independiente de la web pública.

### v0.9.0 experimental — Armarios y documentación eléctrica
Armarios 3D con bornas medibles X2–X5, hojas de mando/potencia y Marcha/Paro en nivel 2. [Cambios, pruebas y límites](docs/armarios-bornas-v090.md).

### v0.9.0 - Acabado de la instalación 3D
La fábrica utiliza 3D como vista principal; conserva un respaldo automático en caso de fallo gráfico, sin selector de modos. Cuadros CE-01 a CE-05, bornas, encuadres de inspección y materiales industriales revisados. [Informe de acabado y pruebas](docs/acabado-3d-v090.md).
