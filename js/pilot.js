/* Pilot presentation. The app owns the case, clock, evidence and intervention. */
Miki.Pilot = (() => {
  const byId = id => document.getElementById(id);
  const electrical = {B4:'b4black', B5:'b5black', a0:'a0black', a1:'a1black', Y1:'y1'};
  const pneumatic = new Set(['A1','a0','a1','EV1','Y1','FR5','P5','V5']);
  const signalKeys = {
    B2:['b2'], B3:['b3'], B4:['b4'], B5:['b5'], a0:['a0'], a1:['a1'],
    M1:['q1'], M2:['q2'], 'CV-01':['q1'], 'CV-02':['q2'], K1:['q1'], K2:['q2'],
    Y1:['y1'], EV1:['y1'], A1:['a0','a1','y1']
  };
  const Education=Miki.PilotEducation;
  let explorer, selected, snapshot, currentCase, root, plant, tools, tabs;
  let toolRail, inspector, brief, meter, workflow, pressure, plc;
  const write=(node,value)=>{if(node.textContent!==value)node.textContent=value;};

  function signals(id, v) {
    const addresses = new Map([...v.signalMap, ['b2','I0.3'], ['b3','I0.4']]);
    return (signalKeys[id] || []).map(key => addresses.get(key)+' = '+Number(v[key])).join(' · ');
  }

  const mode=Miki.PilotEvidence.mode(new URLSearchParams(location.search).get('modo'));
  const Guide=Miki.PilotGuide;
  function mount({access,observe,recordPressure}) {
    buildModeLabel();
    Miki.InstallationUI.mount();
    if(!access.unlocked){byId('installationHeaderActions').append(byId('installationActions'));showLocked(access.reason);return false}
    Guide.mount({
      career:mode==='career', observe,
      open:name=>Miki.UI.tab(5,name), start:()=>byId('sortingStartBtn').click(),
      report:()=>byId('resultDialog').showModal()
    });
    root=byId('level5Content');
    plant=byId('pilotPlant');
    tools=root.querySelector('.diagnostic-desk');
    tabs=root.querySelector('.tabs');
    const originalPlant=root.querySelector('.plantHost').closest('.card');
    const diagnostic=tools.closest('.card');
    const controls=byId('sortingStartBtn').parentElement;
    byId('pilotControls').append(controls);
    const secondary=document.createElement('details');
    secondary.className='pilot-secondary';
    secondary.innerHTML='<summary>Preparar caja y rearme</summary><div></div>';
    secondary.lastElementChild.append(byId('sortingRearmBtn'),byId('sortingBoxType'),byId('sortingLoadBtn'));
    controls.append(secondary);
    for(const [id,label] of [['sortingScheme','Eléctrico'],['sortingPneumatic','Neumático'],['sortingGrafcet','Secuencia / GRAFCET']]){
      tabs.querySelector('[data-sorting-tab="'+id+'"]').textContent=label;
    }
    tabs.setAttribute('aria-label','Herramientas de clasificación');
    byId('sortingAirCutBtn').hidden=true;
    root.prepend(byId('pilotNavigation'), plant);
    byId('pilotTabRail').append(tabs);
    tabs.before(byId('pilotPlantButton'));
    originalPlant.hidden=true;
    root.querySelector('aside.stack').hidden=true;
    diagnostic.querySelector('.cardhead').hidden=true;
    diagnostic.querySelector('.caseGuide').hidden=true;
    const mini=tools.querySelector('.desk-mini');
    if(mini)mini.hidden=true;
    toolRail=tools.querySelector('.desk-tools');
    meter=byId('sortingMeter');
    workflow=byId('workflow5');
    inspector=plant.querySelector('.inspector');
    brief=byId('pilotBrief');
    inspector.prepend(brief);
    narrowInstallation.addEventListener('change',()=>positionInstallation(!plant.hidden));
    pressure=byId('sortingPneumatic').querySelector('.sorting-gauge');
    pressure.id='pilotPressureDetails';
    const pressureTitle=document.createElement('h3');
    pressureTitle.textContent='Manómetro P5';
    const pressureValue=document.createElement('strong');
    pressureValue.id='pilotPressure';
    pressure.after(pressureValue);
    const pressurePanel=document.createElement('section');
    pressurePanel.id='pilotPressurePanel';
    const pressureDetails=document.createElement('details');
    pressureDetails.innerHTML='<summary>Alimentación, cámaras y válvulas</summary>';
    pressureDetails.append(pressure);
    const readPressure=document.createElement('button');
    readPressure.id='learningPressure';readPressure.type='button';readPressure.className='btn';
    readPressure.textContent='Registrar lectura P5';
    pressurePanel.append(pressureTitle,pressureValue,readPressure,pressureDetails);
    readPressure.onclick=recordPressure;
    toolRail.prepend(pressurePanel,meter);
    pressureTitle.id='pilotPressureTitle';
    pressure.removeAttribute('aria-live');
    plc=Education.mount(byId('sortingPlc'));
    const grafcet=byId('sortingGrafcet');
    const explanation=document.createElement('p');
    explanation.id='pilotAlarmExplanation';
    explanation.hidden=true;
    grafcet.querySelector('.grafcet-trip').before(explanation);
    const linked=document.createElement('p');
    linked.id='pilotLinkedSignal';
    linked.hidden=true;
    byId('sortingPlc').querySelector('h3').after(linked);
    Miki.InstallationUI.mountCircuits();
    const links=byId('pilotRelations');
    byId('pilotPlantButton').onclick=showPlant;
    byId('pilotProcedure').onclick=()=>Miki.UI.tab(5,'sortingDiagnose');
    byId('pilotReport').onclick=()=>byId('resultDialog').showModal();
    byId('pilotJumpGuide').onclick=()=>{
      const guide=byId('pilotLearning');
      guide.scrollIntoView({block:'start',behavior:'instant'});
      byId('learningObjective').focus({preventScroll:true});
    };
    byId('learningObjective').tabIndex=-1;
    byId('pilotReset').onclick=()=>byId('sortingResetBtn').click();
    byId('pilotSequence').onclick=()=>{
      Miki.UI.tab(5,'sortingGrafcet');
      const item=byId('sortingGrafcet').querySelector('[data-grafcet-id="'+Education.sequence[selected]+'"]');
      item?.dispatchEvent(new MouseEvent('click',{bubbles:true}));
      item?.focus({preventScroll:true});
      item?.scrollIntoView({block:'nearest',inline:'nearest'});
    };
    byId('pilotPLC').onclick=()=>Miki.UI.tab(5,'sortingPlc');
    byId('pilotElectrical').onclick=()=>{
      Miki.UI.tab(5,'sortingScheme');
      requestAnimationFrame(()=>Miki.DiagnosticDesk.locate(5,electrical[selected],{persistent:true}));
    };
    byId('pilotPneumatic').onclick=()=>{
      Miki.UI.tab(5,'sortingPneumatic');
      const pane=byId('sortingPneumatic');
      const symbol=[...pane.querySelectorAll('[data-component]')].find(el=>el.dataset.component===selected);
      symbol?.scrollIntoView({block:'nearest',inline:'nearest'});
    };
    explorer=Miki.FactoryExplorer.mount({
      exercise:true,
      onSelect:id=>Miki.SortingUI.relate(root,id)
    });
    byId('componentState').after(links);
    return true;
  }

  function buildModeLabel() {
    const isCareer=mode==='career';
    document.querySelector('.pilot-header p').textContent='Nivel 5 · '+(isCareer?'Carrera profesional · Autónomo':'Práctica libre');
    byId(isCareer?'pilotCareerLink':'pilotPracticeLink').setAttribute('aria-current','page');
  }

  function showLocked(reason) {
    byId('pilotNavigation').hidden=true;
    byId('pilotPlant').hidden=true;
    document.querySelector('[data-pilot] .wrap').hidden=true;
    byId('pilotPhase').hidden=true;
    byId('pilotAccessReason').textContent=reason;
    byId('pilotAccess').hidden=false;
  }

  function placeLearning(name) {
    const home=byId('pilotLearning');
    const requirements=byId('learningRequirements');
    const feedback=byId('learningFeedback');
    const instrument=name==='sortingScheme'?byId('sortingMeasureBtn'):
      name==='sortingPneumatic'?byId('learningPressure'):null;
    if(name==='sortingDiagnose')byId('sortingDiagnose').querySelector('.diagnoses').before(requirements);
    else home.querySelector('#learningHow').after(requirements);
    if(instrument)instrument.after(feedback);
    else home.querySelector('#learningHints').before(feedback);
    Guide.display(name);
  }

  function select(id) {
    selected=id;
    Miki.InstallationUI.select(id);
    explorer?.select(id,false);
    byId('pilotElectrical').hidden=!electrical[id];
    byId('pilotPneumatic').hidden=!pneumatic.has(id);
    byId('pilotPLC').hidden=!signalKeys[id];
    byId('pilotSequence').hidden=!Education.sequence[id];
    if(snapshot)renderPLC(snapshot);
  }

  function renderPLC(v) {
    const box=byId('pilotLinkedSignal');
    if(!box)return;
    const signal=signals(selected,v);
    box.hidden=!signal;
    write(box,signal ? selected+' · '+signal : '');
    if(plc)Education.update(plc,v,signalKeys[selected]||[]);
  }

  const narrowInstallation=matchMedia('(max-width:760px)');
  function positionInstallation(inPlant){
    const start=byId('installationStart'), actions=byId('installationActions');
    if(inPlant){
      if(narrowInstallation.matches)plant.prepend(start);
      else brief.prepend(start);
      start.append(actions);
      start.hidden=false;
    }else{
      byId('installationHeaderActions').append(actions);
      start.hidden=true;
    }
  }
  function showPlant() {
    positionInstallation(true);
    inspector.prepend(brief);
    brief.querySelector('#pilotProcedure').hidden=false;
    plant.hidden=false;
    tools.hidden=true;
    byId('pilotPlantButton').setAttribute('aria-pressed','true');
    placeLearning('plant');
    updatePhase();
    for(const tab of tabs.children){
      tab.setAttribute('aria-selected','false');
      tab.tabIndex=0;
    }
  }

  function showTool(name) {
    positionInstallation(false);
    plant.hidden=true;
    tools.hidden=false;
    byId('pilotPlantButton').setAttribute('aria-pressed','false');
    root.dataset.tool=name;
    const electric=name==='sortingScheme', air=name==='sortingPneumatic';
    meter.hidden=!electric;
    workflow.hidden=!(electric||name==='sortingDiagnose');
    byId('pilotPressurePanel').hidden=!air;
    toolRail.append(brief);
    brief.querySelector('#pilotProcedure').hidden=name==='sortingDiagnose';
    toolRail.scrollTop=0;
    placeLearning(name);
    updatePhase();
  }

  function updatePhase() {
    if(!currentCase)return;
    let phase='Investigar';
    if(plant.hidden && root.dataset.tool==='sortingDiagnose')phase='Diagnosticar';
    if(currentCase.diagnosed)phase='Diagnóstico confirmado';
    if(Miki.SortingIntervention.state(currentCase).entered)phase='Intervenir';
    if(currentCase.repaired)phase='Verificar';
    if(currentCase.done)phase='Completado';
    write(byId('pilotPhase'),phase);
    const index=['Investigar','Diagnosticar','Intervenir','Verificar'].indexOf(phase);
    const active=index===-1?(currentCase.done?3:1):index;
    brief.querySelectorAll('.pilot-progress > ol li').forEach((item,n)=>{
      item.classList.toggle('is-done',currentCase.done||n<active);
      if(n===active&&!currentCase.done)item.setAttribute('aria-current','step');
      else item.removeAttribute('aria-current');
    });
    const step=Miki.SortingIntervention.next(currentCase);
    write(byId('pilotNext'),currentCase.done?'Clasificación verificada. El informe está disponible.':step.text);
  }

  function render(state,v) {
    snapshot=v;
    explorer.render(v);
    currentCase=state;
    Guide.render(state,v);
    const audit=Miki.SortingIntervention.state(state).audit;
    const actions=byId('pilotActions');
    actions.hidden=!audit.length;
    const history=actions.querySelector('ol');
    if(history.childElementCount!==audit.length||history.dataset.caseId!==state.id){
      history.dataset.caseId=state.id;
      history.replaceChildren(...audit.map(({action})=>{
        const item=document.createElement('li');
        item.textContent=Miki.SortingIntervention.labels[action]||action;
        return item;
      }));
    }
    write(byId('pilotPressure'),v.pressure.toFixed(1)+' bar');
    const explanation=byId('pilotAlarmExplanation');
    explanation.hidden=!v.lastTrip;
    if(v.lastTrip)write(explanation,'Confirmación de posición fuera de plazo. La secuencia esperó '+v.lastTrip.PT.toFixed(2)+' s y la condición necesaria no llegó. Contrasta la orden, la posición física y la entrada PLC en la captura.');
    updatePhase();
    byId('pilotReport').hidden=!state.done;
    const observations=state.sorting.observations.length;
    byId('pilotEvidence').textContent=state.measurements.length+' medidas registradas · '+observations+(observations===1?' observación':' observaciones');
    if(byId('pilotAlarm').textContent!==v.alarm)byId('pilotAlarm').textContent=v.alarm;
    const latest=state.lastMeasurement;
    byId('pilotLatest').textContent=latest ? 'Última medida registrada: '+Miki.levels[5].points[latest.red]+' / '+Miki.levels[5].points[latest.black]+' · '+latest.volts.toFixed(1)+' V' : '';
  }

  return {
    mode,mount,render,showTool,showPlant,select,renderPLC,
    suspended:Miki.InstallationUI.isOpen,
    review:Miki.PilotEvidence.review, measured:Guide.measured, recordPressure:Guide.recordPressure,
    educationalReport:(dialog,record)=>Guide.summary(dialog,record,currentCase)
  };
})();
