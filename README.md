# MIKI Industrial Lab v0.8.0 · Puesto piloto (desarrollo)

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

Pruebas: `node --test tests/*.test.cjs` (117 pruebas, incluidas 3 nuevas). La revisión visual y las interacciones completas en un navegador real quedan pendientes: el navegador aislado de pruebas no arrancó. Antes de extender esta plantilla, revisar el piloto en una ventana de escritorio, elegir cada herramienta, inspeccionar un componente, abrir la demostración normal y seguir el procedimiento hasta verificar una caja. No fusionar a `main` sin aprobación del diseño.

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
