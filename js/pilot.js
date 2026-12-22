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
  let toolRail, inspector, brief, meter, workflow, pressure, plc, layout, views, readStatus;
  const write=(node,value)=>{if(node.textContent!==value)node.textContent=value;};

  function signals(id, v) {
    const addresses = new Map([...v.signalMap, ['b2','I0.3'], ['b3','I0.4']]);
    return (signalKeys[id] || []).map(key => addresses.get(key)+' = '+Number(v[key])).join(' · ');
  }

  const mode=Miki.PilotEvidence.mode(new URLSearchParams(location.search).get('modo'));
  const Guide=Miki.PilotGuide;
  function mount({access,observe,recordPressure,status}) {
    buildModeLabel();
    readStatus=status;
    Miki.InstallationUI.mount();
    if(!access.unlocked){byId('installationHeaderActions').append(byId('installationActions'));showLocked(access.reason);return false}
    Guide.mount({
      career:mode==='career', observe,
      open:name=>{Miki.UI.tab(5,name);layout?.revealTools()}, start:()=>byId('sortingStartBtn').click(),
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
    byId('sortingStopBtn').after(byId('sortingRearmBtn'));
    byId('pilotControls').append(byId('installationActions'));
    byId('openNormalDirect').textContent='Ciclo normal';
    byId('sortingLoadBtn').textContent='Preparar caja';
    for(const [id,label] of [['sortingScheme','Eléctrico'],['sortingPneumatic','Neumático'],['sortingGrafcet','GRAFCET'],['sortingHistory','Registro']]){
      if(!tabs.querySelector('[data-sorting-tab="'+id+'"]'))continue;
      tabs.querySelector('[data-sorting-tab="'+id+'"]').textContent=label;
    }
    tabs.setAttribute('aria-label','Herramientas de clasificación');
    byId('sortingAirCutBtn').hidden=true;
    root.prepend(byId('pilotNavigation'), plant);
    byId('pilotTabRail').append(tabs);
    tabs.before(byId('pilotPlantButton'));
    byId('pilotPlantButton').textContent='Ver planta';
    byId('pilotPlantButton').removeAttribute('aria-pressed');
    originalPlant.hidden=true;
    root.querySelector('aside.stack').hidden=true;
    diagnostic.querySelector('.cardhead').hidden=true;
    diagnostic.querySelector('.caseGuide').hidden=true;
    const oldPhases=diagnostic.querySelector('.incident-phases');
    if(oldPhases)oldPhases.hidden=true;
    const mini=tools.querySelector('.desk-mini');
    if(mini)mini.hidden=true;
    toolRail=tools.querySelector('.desk-tools');
    meter=byId('sortingMeter');
    workflow=byId('workflow5');
    inspector=plant.querySelector('.inspector');
    brief=byId('pilotBrief');
    // Diagnosis is now reached via the bottom workflow, not a second toolbar tab.
    const diagnoseTab=tabs.querySelector('[data-sorting-tab="sortingDiagnose"]');
    diagnoseTab.remove();
    byId('sortingDiagnose').setAttribute('aria-labelledby','pilotPhaseDiagnose');
    layout=Miki.WorkspaceLayout.mount({root,navigation:byId('pilotNavigation'),plant,
      rail:byId('pilotTabRail'),diagnostic,brief,inspector,
      progress:brief.querySelector('.pilot-progress'),onPhase:openPhase});
    layout.phaseButtons[1].id='pilotPhaseDiagnose';
    byId('pilotProcedure').hidden=true;
    brief.prepend(byId('pilotBriefTitle'));
    brief.querySelector('.pilot-symptom').after(brief.querySelector('details'));
    brief.querySelector(':scope > details').after(byId('installationStart'));
    // Keep contextual explanations accessible without competing with live evidence.
    const intro=byId('installationStart');
    const introDetails=document.createElement('details');introDetails.className='lab-installation-details';
    const introSummary=document.createElement('summary');introSummary.textContent=byId('installationStartTitle').textContent;
    intro.before(introDetails);introDetails.append(introSummary,intro);
    byId('installationStartTitle').hidden=true;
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
    byId('pilotPlantButton').onclick=()=>showPlant(true);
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
      layout.revealTools();
      const item=byId('sortingGrafcet').querySelector('[data-grafcet-id="'+Education.sequence[selected]+'"]');
      item?.dispatchEvent(new MouseEvent('click',{bubbles:true}));
      item?.focus({preventScroll:true});
      item?.scrollIntoView({block:'nearest',inline:'nearest'});
    };
    byId('pilotPLC').onclick=()=>{Miki.UI.tab(5,'sortingPlc');layout.revealTools()};
    byId('pilotElectrical').onclick=()=>{
      Miki.UI.tab(5,'sortingScheme');
      layout.revealTools();
      requestAnimationFrame(()=>Miki.DiagnosticDesk.locate(5,electrical[selected],{persistent:true}));
    };
    byId('pilotPneumatic').onclick=()=>{
      Miki.UI.tab(5,'sortingPneumatic');
      layout.revealTools();
      const pane=byId('sortingPneumatic');
      const symbol=[...pane.querySelectorAll('[data-component]')].find(el=>el.dataset.component===selected);
      symbol?.scrollIntoView({block:'nearest',inline:'nearest'});
    };
    explorer=Miki.FactoryExplorer.mount({
      exercise:true,
      onSelect:id=>{Miki.SortingUI.relate(root,id);layout.revealComponent(true)}
    });
    byId('componentState').after(links);
    views=Miki.WorkspaceViews.mount(layout);
    layout.connectViews(views);
    return true;
  }

  function buildModeLabel() {
    const isCareer=mode==='career';
    document.querySelector('.pilot-header p').textContent='MIKI INDUSTRIAL LAB · NIVEL 05 · '+(isCareer?'Carrera profesional · Autónomo':'Práctica libre');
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
    home.querySelector('#learningHow').after(requirements);
    if(instrument)instrument.after(feedback);
    else home.querySelector('#learningHintPanel').before(feedback);
    Guide.display(name);
  }

  function select(id) {
    selected=id;
    Miki.InstallationUI.select(id);
    explorer?.select(id,false);
    layout?.revealComponent();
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

  function showPlant(focus=false) {
    plant.hidden=false;
    tools.hidden=false;
    if(focus){layout.revealPlant();placeLearning('plant')}
    updatePhase();
  }

  function showTool(name) {
    plant.hidden=false;
    tools.hidden=false;
    root.dataset.tool=name;
    const electric=name==='sortingScheme', air=name==='sortingPneumatic';
    meter.hidden=!electric;
    workflow.hidden=!(electric||name==='sortingDiagnose');
    byId('pilotPressurePanel').hidden=!air;
    tools.classList.toggle('lab-tool-full',!electric&&!air&&name!=='sortingDiagnose');
    if(name==='sortingDiagnose')tabs.firstElementChild.tabIndex=0;
    toolRail.scrollTop=0;
    placeLearning(name);
    views?.setTool(name);
    updatePhase();
  }

  function openPhase(index) {
    if(index===0){
      if(root.dataset.tool==='sortingDiagnose')Miki.UI.tab(5,'sortingScheme');
      showPlant(true);
    }else if(index===3&&currentCase?.done){
      byId('resultDialog').showModal();
    }else{
      // These are navigation shortcuts, not permission to repair or complete a case.
      Miki.UI.tab(5,'sortingDiagnose');
      layout.revealTools();
      if(index>1&&currentCase?.diagnosed)workflow.scrollIntoView({block:'nearest'});
    }
  }

  function updatePhase() {
    if(!currentCase)return;
    let phase='Investigar';
    if(root.dataset.tool==='sortingDiagnose')phase='Diagnosticar';
    if(currentCase.diagnosed)phase='Diagnóstico confirmado';
    if(Miki.SortingIntervention.state(currentCase).entered)phase='Intervenir';
    if(currentCase.repaired)phase='Verificar';
    if(currentCase.done)phase='Completado';
    write(byId('pilotPhase'),phase);
    const index=['Investigar','Diagnosticar','Intervenir','Verificar'].indexOf(phase);
    const active=index===-1?(currentCase.done?3:1):index;
    [...layout.phases.children].forEach((item,n)=>{
      item.classList.toggle('is-done',currentCase.done||n<active);
      if(n===active&&!currentCase.done)item.setAttribute('aria-current','step');
      else item.removeAttribute('aria-current');
      const button=layout.phaseButtons[n];
      button.disabled=(n===2&&!currentCase.diagnosed)||(n===3&&!currentCase.repaired&&!currentCase.done);
      button.title=button.disabled?(n===2?'Primero confirma el diagnóstico':'Primero completa la intervención'):'';
    });
    const step=Miki.SortingIntervention.next(currentCase);
    write(byId('pilotNext'),currentCase.done?'Clasificación verificada. El informe está disponible.':step.text);
  }

  function render(state,v) {
    snapshot=v;
    explorer.render(v);
    views?.setState(v);
    currentCase=state;
    if(readStatus){
      const {xp,done,total}=readStatus();
      const label=byId('pilotModeProgress');label.hidden=false;
      write(label,mode==='career'?`${xp} XP · ${done}/${total} casos`:`${done}/${total} practicados · sin XP`);
    }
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
