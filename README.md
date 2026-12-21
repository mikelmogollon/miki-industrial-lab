# MIKI Industrial Lab v0.8.0 · Navegación unificada (desarrollo)

Abre **index.html**, o ejecuta `node preview.cjs` y entra en **http://127.0.0.1:4191/**. Desde la barra común puedes acceder directamente a cualquiera de los cinco niveles en Práctica libre, entrar en Carrera o volver a la fábrica.

- **Niveles 1–4:** conservan su entorno y sus doce casos.
- **Nivel 5:** acceso directo al piloto (caso 3). La barra permite seleccionar los casos 1 y 2, que aún usan la interfaz anterior. El caso 3 tiene una única interfaz, el piloto. Las quince averías siguen disponibles.
- **Práctica libre:** no concede XP. En el piloto puedes desmarcar **Ayudas guiadas** para practicar de forma autónoma.
- **Carrera:** conserva los requisitos de desbloqueo, XP, insignias e historial. Los casos en curso y las prácticas son temporales; al cambiar de página comienza una sesión nueva.

La aplicación funciona sin dependencias externas. Usa la misma dirección y navegador para conservar el progreso de Carrera. La vista local y la web pública almacenan sus datos por separado.

## Desarrollo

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
