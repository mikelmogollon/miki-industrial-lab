/* Contenido específico del caso. Una nueva avería puede aportar su propio catálogo. */
Miki.PilotLesson = (() => {
  const tools = {
    plant:['Observa el ciclo','Distingue la posición del actuador de lo que informa el sensor.',
      'Pulsa Marcha. Durante el ciclo o tras la interrupción, pulsa Inspección del proceso para registrar el estado.'],
    sortingScheme:['Comprueba alimentación y señal','Una tensión de alimentación correcta permite investigar la señal, pero no confirma que un sensor conmute.',
      'El multímetro virtual está en V CC. Coloca COM en 0 V / M y la punta roja en un borne de campo. Pulsa Medir tensión, después compara con otro borne.'],
    sortingPneumatic:['Comprueba la presión disponible','Una orden eléctrica no garantiza que haya aire suficiente para mover el actuador.',
      'Lee P5. Abre Alimentación, cámaras y válvulas para relacionar el valor con el estado de EV1; registra la lectura con el botón del panel.'],
    sortingPlc:['Contrasta entradas y salidas','Una salida es una orden. La entrada es la confirmación que recibe el programa.',
      'Observa las filas de entradas y salidas y compáralas con el porcentaje de carrera mostrado para A1.'],
    sortingGrafcet:['Identifica la etapa y su condición de avance','Una orden puede estar activa mientras la transición sigue esperando una confirmación.',
      'Selecciona una etapa o transición. Si hay alarma, consulta la captura del disparo y compárala con el TON en directo.'],
    sortingDiagnose:['Justifica tu hipótesis','La posición física, la tensión y la señal son evidencias distintas.',
      'Revisa los requisitos y el Registro. Elige la explicación que encaje con el conjunto de observaciones.'],
    sortingHistory:['Revisa las evidencias','Una lectura posterior a la parada describe ese instante. La captura de alarma conserva el estado en el disparo.',
      'Compara el orden de los eventos, la observación y las lecturas antes de elegir una causa.']
  };
  const hints = [
    'Compara una acción que ordena el PLC con algo que mide o confirma la instalación.',
    'Contrasta la carrera del cilindro con las confirmaciones de posición. La presión y el accionamiento ayudan a saber si el movimiento era posible.',
    'En Eléctrico, usa COM en 0 V y compara alimentación y salida de un sensor de posición. Interpreta la señal junto con el instante de la captura GRAFCET.'
  ];
  const questions = {
    supply:{prompt:'¿Una alimentación correcta demuestra que un sensor funciona?',
      options:['Sí, basta con que reciba tensión.','No, también hay que comprobar su señal.'], correct:1,
      explanation:'La alimentación permite que funcione. Para comprobar la conmutación debes comparar su salida con la condición física.'},
    motion:{prompt:'¿Puede A1 extenderse sin que el PLC confirme la extensión?',
      options:['Sí, posición física y confirmación son datos separados.','No, el movimiento activa siempre la entrada.'], correct:0,
      explanation:'El aire mueve A1. El PLC necesita una entrada independiente para confirmar que el movimiento llegó al final.'}
  };

  function interpretation(sample, points) {
    if(!sample)return '';
    const result=Miki.PilotEvidence.classify(sample);
    const value=sample.volts.toFixed(1)+' V';
    if(!result.point)return value+'. '+result.reason;
    const label=points[result.point]||result.point;
    const voltage=Math.abs(sample.volts);
    const polarity=sample.red==='zero'?' La referencia está en la punta roja: el signo se invierte.':'';
    if(result.point.endsWith('brown')){
      return label+' · '+value+'. '+(voltage===24?'Hay alimentación nominal en ese borne. Ahora contrasta la salida del sensor con la condición física.':'La lectura no acredita la alimentación nominal. Comprueba el estado del circuito y la referencia.')+polarity;
    }
    if(result.point.endsWith('black')){
      return label+' · '+value+'. '+(voltage===0?'La salida está baja en ese instante. Compárala con la posición y la captura; por sí sola no identifica la causa.':'La salida presenta tensión en ese instante. Comprueba si coincide con la detección y con lo que recibe el PLC.')+polarity;
    }
    return label+' · '+value+'. Contrasta esta lectura con la orden del PLC en el mismo instante; la tensión no acredita movimiento.'+polarity;
  }
  function pressure(value) {
    if(value>=5&&value<=6)return 'Presión en la ventana didáctica de trabajo. Todavía hay que contrastar posición y confirmaciones.';
    if(value<2.5)return 'Presión por debajo del umbral de movimiento del modelo. Revisa el estado del suministro y la descarga.';
    return 'Presión fuera de la ventana didáctica de 5–6 bar. Contrástala con el estado del circuito.';
  }
  const availableHints=guided=>guided?hints.slice():hints.slice(0,1);
  return {tools,availableHints,questions,interpretation,pressure};
})();
