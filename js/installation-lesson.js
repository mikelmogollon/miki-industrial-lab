/* Contenido funcional de clasificación. Sin lecturas ni causas de la incidencia. */
Miki.InstallationLesson = (() => {
  const components = [
    ['CV-01 / M1 y CV-02 / M2','Transportan la caja hasta la estación. B2 señala la llegada a transferencia y B3, la recepción en CV-02.'],
    ['B4 y B5','B4 confirma presencia en clasificación (I0.5). Solo con presencia, B5 distingue caja alta (I0.6 = 1) de baja (I0.6 = 0).'],
    ['PLC, K1 y K2','El PLC lee entradas, ejecuta la secuencia y envía Q0.0 y Q0.1 al mando de las cintas.'],
    ['Y1 y EV1','Q0.2 ordena accionar Y1. La bobina conmuta el distribuidor neumático 5/2 EV1, que dirige el aire.'],
    ['V5, FR5, D5 y P5','Aislamiento, regulación, descarga y medida de la presión de zona. La referencia nominal del modelo es 6 bar.'],
    ['A1, a0 y a1','El cilindro de doble efecto empuja la caja alta. a0 confirma retracción (I0.7); a1 confirma extensión (I1.0).']
  ];
  const circuits = {
    sortingScheme: [
      'La fuente de 24 V CC alimenta el campo a través de QS5. M es el común de 0 V. Los bornes del plano permiten comprobar potenciales con las dos puntas.',
      'BN alimenta el sensor y BU retorna al común. BK entrega la señal a la entrada del PLC. En los sensores de clasificación, el plano muestra B4/I0.5, B5/I0.6, a0/I0.7 y a1/I1.0.',
      'Q0.2 gobierna Y1. La tensión en la bobina, su accionamiento magnético y la carrera de A1 son comprobaciones distintas.'
    ],
    sortingPneumatic: [
      'El aire entra por V5 y FR5 regula la presión disponible. P5 mide la zona y D5 descarga el volumen posterior a V5.',
      'Con Y1 accionada, EV1 conecta 1 → 4 y 2 → 3. Una cámara recibe aire y la otra descarga, por lo que A1 se extiende.',
      'Al retirar la orden, el muelle retorna EV1 a 1 → 2 y 4 → 5. A1 vuelve con aire comprimido; el muelle pertenece a EV1.'
    ],
    sortingPlc: [
      'Las entradas I representan información recibida. B4 habilita la evaluación de B5; a0 y a1 confirman los extremos de A1.',
      'Las salidas Q representan órdenes. Q0.0 y Q0.1 mandan las cintas; Q0.2 manda Y1. Compara orden, accionamiento y posición antes de interpretar una señal.',
      'El estado del controlador enlaza las señales con la etapa y la supervisión del TON.'
    ],
    sortingGrafcet: [
      'Una etapa es una situación activa del proceso y puede ejecutar acciones. Una transición solo se franquea desde su etapa activa cuando su receptividad se cumple.',
      'E1 transporta hasta B4. E2 memoriza la clasificación y E3 toma la ruta. La baja va a E7 por la salida principal; la alta requiere E4 y E5 para extender y E6 para retornar.',
      'El TON supervisa las confirmaciones de extensión y retorno. Selecciona un símbolo del gráfico para consultar sus acciones o condiciones.'
    ]
  };
  const stages = {
    E0:'A1 está retraído. La estación espera Marcha con la caja cargada.',
    E1:'La caja avanza desde CV-01 y pasa a CV-02. La llegada a clasificación se confirma con B4.',
    E2:'Con presencia B4, el PLC registra si B5 detecta altura.',
    E4:'Q0.2 acciona Y1. EV1 dirige aire a la cámara de extensión.',
    E5:'A1 desplaza la caja hacia la salida lateral. El PLC espera la confirmación de extensión.',
    E6:'Al confirmar extensión, cae Q0.2. EV1 vuelve por muelle y el aire retrae A1.',
    E7:'Se ha contabilizado una caja. Puedes repetir o seleccionar una altura distinta.',
    EA:'El modelo ha detenido el ciclo por supervisión.'
  };
  function process(v){
    if(v.stage==='E3')return v.boxType==='high'
      ?'Caja alta. La cinta se detiene y la secuencia espera que A1 esté retraído para desviar.'
      :'Caja baja. CV-02 sigue en marcha hasta la salida principal; A1 permanece retraído.';
    return stages[v.stage]||'';
  }
  return {components,circuits,process};
})();
