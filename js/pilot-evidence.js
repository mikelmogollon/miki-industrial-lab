/* Reglas de evidencias del piloto. Las vistas y el diagnóstico consultan este mismo resultado. */
Miki.PilotEvidence = (() => {
  function classify(sample) {
    if (!sample) return {reason:'No se obtuvo una lectura válida.'};
    if (sample.isolated || sample.repaired) {
      return {reason:'Lectura de intervención o verificación. No cuenta como evidencia del fallo con el campo alimentado.'};
    }
    if (sample.red === sample.black) return {reason:'Las dos puntas están en el mismo punto.'};
    const point = sample.red === 'zero' ? sample.black : sample.black === 'zero' ? sample.red : null;
    if (!point) return {reason:'Para esta evidencia, una punta debe estar en el común de 0 V (M).'};
    if (['source','local'].includes(point)) {
      return {reason:'Es una referencia de alimentación general. Para este requisito mide un borne de campo.'};
    }
    return {point};
  }

  function review(state) {
    const points = new Set(state.measurements.map(classify).flatMap(result => result.point ? [result.point] : []));
    const observations = state.sorting.observations;
    const observation = state.checks.has('inspect') && observations.some(item => item.stage !== 'E0');
    const observationText = observation ? 'Observación válida del ciclo registrada.' :
      observations.length ? 'La observación se tomó con la estación en E0. Arranca y observa durante el ciclo o tras su interrupción.' :
        'Registra una observación con Inspección del proceso o desde GRAFCET una vez iniciado el ciclo.';
    return {points, observation, observationText, ready:observation && points.size >= 2};
  }

  function mode(value) {
    return value === 'carrera' ? 'career' : 'practice';
  }

  return {classify,review,mode};
})();
