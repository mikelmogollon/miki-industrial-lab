/* Presentación de aprendizaje. No da permisos ni cambia el estado industrial. */
Miki.PilotGuide = (() => {
  const E=Miki.PilotEvidence, lesson=Miki.PilotLesson;
  const $=id=>document.getElementById(id);
  const write=(node,value)=>{if(node.textContent!==value)node.textContent=value};
  let guided, career, callbacks, caseId, hintState, sample, repeated, pressureRecord, last,
    tool='plant', activeQuestion, answers, action, capturedTrip;

  // Session-only presentation. The unlocked prefix never shrinks and revisiting
  // a discovered hint does not count again. The mode still limits visibility.
  function hintNavigation(state,limit,canDiscover=true,direction=0){
    const discovered=state.discovered, visible=Math.min(discovered,limit);
    let index=visible?Math.max(0,Math.min(state.index,visible-1)):-1, count=discovered;
    if(direction<0&&index>0)index--;
    if(direction>0){
      if(index+1<visible)index++;
      else if(canDiscover&&visible<limit){count++;index=visible;}
    }
    const shown=Math.min(count,limit), reviewNext=index+1<shown;
    const discoverNext=canDiscover&&!reviewNext&&shown<limit;
    return {discovered:count,index,shown,previous:index>0,reviewNext,discoverNext};
  }

  function mount(options) {
    callbacks=options;
    career=options.career;
    guided=!career;
    $('pilotTraining').hidden=career;
    $('pilotTraining').checked=guided;
    $('pilotTrainingToggle').hidden=career;
    $('pilotTraining').onchange=e=>{
      guided=e.target.checked;
      refresh();
    };
    $('learningObserve').onclick=options.observe;
    $('learningElectrical').onclick=()=>options.open('sortingScheme');
    $('learningHints').onclick=()=>{
      hintState=hintNavigation(hintState,lesson.availableHints(guided).length,!last.state.diagnosed,1);
      refresh();
    };
    $('learningHintPrevious').onclick=()=>{
      hintState=hintNavigation(hintState,lesson.availableHints(guided).length,false,-1);
      refresh();
    };
    $('learningAction').onclick=()=>action?.run();
    $('learningQuestion').addEventListener('click',e=>{
      const option=e.target.closest('button[data-option]');
      if(!option||!activeQuestion)return;
      answers[activeQuestion]=Number(option.dataset.option);
      refresh();
    });
  }
  function begin(id) {
    caseId=id;
    hintState={discovered:0,index:-1};
    sample=null;
    repeated=false;
    pressureRecord=null;
    capturedTrip=null;
    answers={};
    activeQuestion=null;
    $('learningHow').open=false;
    $('learningRoute').open=false;
  }
  function measured(reading, wasKnown) {
    sample=reading;
    repeated=wasKnown;
  }
  function recordPressure(v) {
    pressureRecord={value:v.pressure, stage:v.stage};
  }
  function display(view) {
    tool=view;
    if(last)refresh();
  }
  function render(state,v) {
    if(state.id!==caseId)begin(state.id);
    if(v.lastTrip&&!state.repaired)capturedTrip=v.lastTrip;
    last={state,v};
    refresh();
  }
  function guideAction(state,v,review) {
    if(state.done)return {label:'Reabrir informe',run:callbacks.report};
    if(state.diagnosed)return {label:'Ver paso de intervención o verificación',run:()=>callbacks.open('sortingDiagnose')};
    if(review.ready)return {label:'Formular diagnóstico',run:()=>callbacks.open('sortingDiagnose')};
    if(!guided)return null;
    if(!review.observation && v.stage==='E0')return {label:'Arrancar el ciclo',run:callbacks.start};
    if(!review.observation)return {label:'Registrar observación',run:callbacks.observe};
    return {label:'Abrir Eléctrico y medir',run:()=>callbacks.open('sortingScheme')};
  }
  function question(key) {
    const section=$('learningQuestion');
    section.hidden=!guided||!key;
    if(section.hidden)return;
    const info=lesson.questions[key];
    if(key!==activeQuestion){
      activeQuestion=key;
      write(section.querySelector('summary'),info.prompt);
      const buttons=info.options.map((label,n)=>{
        const button=document.createElement('button');
        button.type='button';
        button.className='btn';
        button.dataset.option=n;
        button.textContent=label;
        return button;
      });
      section.querySelector('div').replaceChildren(...buttons);
      section.open=false;
    }
    const answer=answers[key];
    for(const button of section.querySelectorAll('button')){
      button.setAttribute('aria-pressed',String(Number(button.dataset.option)===answer));
    }
    write(section.querySelector('p'),answer===undefined?'':(answer===info.correct?'Correcto. ':'Revisa la distinción. ')+info.explanation);
  }
  function objectives(state,v,review){
    const panel=$('learningRoute');
    panel.hidden=!guided||state.done;
    if(panel.hidden)return;
    const checklist=[
      ['Reproducir el ciclo',v.stage!=='E0'||review.observation||state.diagnosed],
      ['Observar y registrar el comportamiento',review.observation],
      ['Contrastar dos bornes de campo',review.points.size>=2],
      ['Leer y registrar P5 (recomendado)',!!pressureRecord],
      ['Consultar las señales PLC (recomendado)',state.checks.has('plc')],
      ['Consultar etapa y transición GRAFCET (recomendado)',state.checks.has('grafcet')],
      ['Validar una hipótesis',state.diagnosed],
      ['Intervenir y verificar una caja alta',state.done]
    ];
    const list=panel.querySelector('ol');
    const status=checklist.map(([,done])=>Number(done)).join('');
    if(list.dataset.status===status)return;
    list.dataset.status=status;
    list.replaceChildren(...checklist.map(([title,done])=>{
      const item=document.createElement('li');
      item.textContent=title+' · '+(done?'completado':'pendiente');
      item.dataset.done=String(done);
      return item;
    }));
  }
  function refresh() {
    if(!last)return;
    const {state,v}=last;
    const review=E.review(state);
    objectives(state,v,review);
    write($('learningObsStatus'),review.observationText);
    write($('learningMeasureStatus'),Math.min(review.points.size,2)+'/2 bornes de campo distintos'+(review.points.size>=2?' · completado':' · pendiente'));
    write($('learningHypothesis'),state.diagnosed?'Hipótesis confirmada':'Hipótesis por validar');
    $('learningObserve').hidden=state.diagnosed||review.observation;
    $('learningElectrical').hidden=state.diagnosed||review.points.size>=2||tool==='sortingScheme';
    const hints=lesson.availableHints(guided);
    const count=hints.length;
    hintState=hintNavigation(hintState,count,!state.diagnosed);
    const {discovered,index,shown,previous,reviewNext,discoverNext}=hintState;
    $('learningHintPanel').hidden=state.diagnosed&&!shown;
    $('learningHintPrevious').hidden=shown===0;
    $('learningHintPrevious').disabled=!previous;
    $('learningHints').disabled=!reviewNext&&!discoverNext;
    $('learningHints').dataset.discover=String(discoverNext);
    write($('learningHints'),reviewNext?'Siguiente':discoverNext?(shown?'Descubrir siguiente pista':'Solicitar pista'):'Pistas consultadas');
    write($('learningHintCount'),`${discovered} ${discovered===1?'pista consultada':'pistas consultadas'}`);
    $('learningHintPosition').hidden=index<0;
    write($('learningHintPosition'),index<0?'':`Pista ${index+1} de ${shown}${discovered>shown?' · modo autónomo':''}`);
    write($('learningHintText'),index>=0?hints[index]:'');
    const next=Miki.SortingIntervention.next(state);
    const goal=state.done?'Incidencia verificada':state.repaired?'Verifica una caja alta nueva':state.diagnosed?'Sigue la preparación e intervención':
      review.ready?'Formula y justifica tu diagnóstico':guided ? (!review.observation?'Reproduce y observa el ciclo':'Investiga y contrasta las evidencias'):'Reúne evidencias para validar una hipótesis';
    write($('learningObjective'),goal);
    action=guideAction(state,v,review);
    $('learningAction').hidden=!action||(tool==='sortingDiagnose'&&!state.done)||(tool==='sortingScheme'&&action.label==='Abrir Eléctrico y medir');
    if(action)write($('learningAction'),action.label);
    const context=lesson.tools[tool]||lesson.tools.plant;
    $('learningHow').hidden=!guided||state.done;
    $('installationRecommendation').hidden=!guided||state.diagnosed||v.stage!=='E0'||review.observation;
    write($('learningWhat'),state.diagnosed?next.text:context[0]);
    write($('learningWhy'),state.diagnosed?'Estas comprobaciones preparan la intervención y acreditan la verificación del ciclo.':context[1]);
    write($('learningMethod'),state.diagnosed?'Abre Diagnóstico y procedimiento y realiza la comprobación indicada.':context[2]);
    let message='';
    if(tool==='sortingScheme'&&sample){
      const evidence=E.classify(sample);
      message=guided&&!state.diagnosed?lesson.interpretation(sample,Miki.levels[5].points):
        sample.volts.toFixed(1)+' V. '+(evidence.reason||'Lectura registrada.');
      if(repeated&&evidence.point)message+=' El borne ya estaba contabilizado.';
    }else if(tool==='sortingPneumatic'&&pressureRecord){
      message='P5 registrado en '+pressureRecord.stage+' · '+pressureRecord.value.toFixed(1)+' bar.';
      if(guided)message+=' '+lesson.pressure(pressureRecord.value);
    }else if(tool==='sortingPlc'&&guided&&!state.diagnosed){
      message='Q0.2 = '+Number(v.y1)+' · I1.0 = '+Number(v.a1)+' · A1 físico '+Math.round(v.cylinder*100)+' %. Contrasta la orden, el movimiento y la confirmación en la misma etapa.';
    }else if(tool==='sortingGrafcet'&&guided&&!state.diagnosed){
      message=v.lastTrip?'La captura indica que ET alcanzó PT. Consulta la receptividad y comprueba qué condición faltaba cuando se disparó.':
        'Etapa '+v.stage+' · TON '+v.timer.ET.toFixed(2)+' / '+v.timer.PT.toFixed(2)+' s. Selecciona la transición para ver su receptividad.';
    }else if(tool==='plant'&&state.sorting.observations.length){
      const obs=state.sorting.observations.at(-1);
      message='Observación registrada en '+obs.stage+' · A1 '+Math.round(obs.cylinder*100)+' % · P5 '+obs.pressure.toFixed(1)+' bar.';
      if(guided&&obs.stage!=='E0')message+=' Contrasta lo observado con las confirmaciones del PLC.';
    }
    write($('learningFeedback'),message);
    const key=state.diagnosed?null:tool==='sortingScheme'&&sample&&E.classify(sample).point&&review.points.size>=1?'supply':
      (tool==='sortingPlc'||tool==='sortingGrafcet')&&review.observation?'motion':null;
    question(key);
  }

  function summary(dialog,record,state) {
    const section=document.createElement('section');
    section.className='pilot-report-learning';
    section.innerHTML='<h3>¿Qué has aprendido?</h3><p>La carrera física de A1 y la confirmación de su sensor son datos distintos. Una salida PLC ordena el movimiento; la entrada permite que el programa confirme una posición. El GRAFCET espera esa condición y el TON supervisa el plazo.</p><p>Tras la intervención, una caja alta nueva confirmó la extensión, el retorno y el desvío contabilizado.</p>';
    const review=E.review(state);
    const line=document.createElement('p');
    line.textContent='Comprobaciones de esta sesión: '+review.points.size+' bornes de campo distintos y '+state.sorting.observations.length+' observaciones. Consulta el registro para ver cada lectura.';
    section.append(line);
    const trip=capturedTrip || state.sorting.observations.find(o=>o.cylinder>=.999&&!o.a1);
    if(trip){
      const detail=document.createElement('p');
      detail.textContent='Evidencia registrada: A1 al '+Math.round(trip.cylinder*100)+' %, I1.0 = '+Number(trip.a1)+' y P5 a '+trip.pressure.toFixed(1)+' bar.';
      section.append(detail);
    }
    dialog.append(section);
  }
  return {mount,render,display,measured,recordPressure,summary,hintNavigation};
})();
