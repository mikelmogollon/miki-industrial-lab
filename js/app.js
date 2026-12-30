// Controlador v0.3.2: el modo Carrera altera progreso; Práctica libre es aislada.
(()=>{
 const $=id=>document.getElementById(id),sim=Miki.Simulation,ui=Miki.UI,levels=Miki.Learning.availableLevels();
 const pilot=Miki.Pilot, routes=MikiNavigation;
 const entry=routes.parse(location.search,Boolean(pilot));
 // El tercer caso del nivel 5 tiene una única interfaz: el piloto.
 if(!pilot&&entry.level===5&&entry.caseNumber===3){location.replace(routes.route(5,entry.mode));return}
 const states=Object.fromEntries(levels.map(l=>[l,sim.create(l)]));
 const isolatedPractice=pilot?.mode==='practice';
 let store;try{store=isolatedPractice?{getItem:()=>null,setItem:()=>{}}:localStorage}catch{store={getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}}}
 const loaded=Miki.Storage.load(store),progress=loaded.data,journey=Miki.Learning.session(progress);
 if(entry.mode==='practice')journey.change('practice');
 let nav;
 function caseNumber(l){return Miki.Learning.faults(l).indexOf(states[l].fault)+1}
 function navState(){return {mode:journey.mode,level:activeLevel,number:caseNumber(activeLevel),access:journey.access,progress:journey.progress}}
 function syncNav(){nav?.update(navState())}
 function syncURL(){try{history.replaceState(null,'',routes.route(activeLevel,journey.mode,caseNumber(activeLevel)))}catch{}}
 const pilotAccess=pilot?journey.access(5):null;
 if(pilot&&!pilotAccess.unlocked){pilot.mount({access:pilotAccess});routes.mount({mode:journey.mode,level:5,access:journey.access,progress:journey.progress});return}
 if(!isolatedPractice)Miki.Learning.rememberAccess(progress);
 let recoverySafe=true;
 for(const item of loaded.recovery){try{store.setItem(item.key+'-recovery-'+Date.now(),item.raw)}catch{recoverySafe=false}}
 let stored=journey.mode==='career'?recoverySafe&&Miki.Storage.save(store,progress):loaded.available,activeLevel=levels[0];
 function refreshProgress(){ui.careerRender(progress,stored,loaded.warnings);ui.updateJourney(progress,journey);syncNav()}
 function save(){Miki.Learning.rememberAccess(progress);stored=recoverySafe&&Miki.Storage.save(store,progress);refreshProgress()}
 function render(l){
  sim.settle(states[l]);const s=states[l];
  if(journey.mode==='career'){
   const nextLevel=Miki.Curriculum.next(l),wasNext=Miki.Learning.access(progress,nextLevel,'career').unlocked;
   const record=Miki.Progression.complete(s,progress);
   ui.render(s);
   if(l===5)pilot?.render(s,sim.snapshot(s));
   if(record){record.intervention=Miki.Intervention.summary(s);record.newUnlocked=!wasNext&&Miki.Learning.access(progress,nextLevel,'career').unlocked;save();ui.report(record)}
  }else{
   const completed=sim.verify(s)&&!s.done;
   if(completed){s.done=true;sim.log(s,'Verificación superada en Práctica libre. No se modifican los XP de Carrera.');journey.markPractice(l,s.fault)}
   ui.render(s);
   if(l===5)pilot?.render(s,sim.snapshot(s));
   if(completed){const def=Miki.levels[l].faults[s.fault];ui.report({mode:'practice',id:s.id,level:l,fault:s.fault,name:def.name,explanation:def.explanation,evidence:def.evidence,repair:def.repair,verification:l>=4?Miki.levels[l].verification:l===3?'Nueva transferencia confirmada por B3 e I0.4; contador incrementado.':l===1?'M1 arranca tras restablecer alimentación y dar Marcha.':'Una nueva caja activa I0.2 y aumenta el contador.',score:null,xp:0,checkCount:s.checks.size,mistakes:s.mistakes,events:s.events.slice(),intervention:Miki.Intervention.summary(s)})}
  }
  ui.updateJourney(progress,journey);syncNav();
 }
 function next(l){const nextFault=journey.next(l,states[l].fault);if(!nextFault)return;if(l===5){openSortingCase(routes.caseNumber(nextFault));return}reset(l,nextFault);syncURL();syncNav()}
 function openCase(number){
  if(activeLevel===5){openSortingCase(number);return}
  if(!journey.access(activeLevel).unlocked||caseNumber(activeLevel)===number)return;
  const fault=Miki.Learning.faults(activeLevel)[number-1];if(fault){reset(activeLevel,fault);syncURL();syncNav()}
 }
 function openSortingCase(number){
  if(!journey.access(5).unlocked){ui.accessMessage(journey.access(5).reason);return}
  if(activeLevel===5&&number===routes.caseNumber(states[5].fault))return;
  if(pilot||number===3||activeLevel!==5){location.href=routes.route(5,journey.mode,number);return}
  reset(5,routes.sortingCases[number-1]);syncURL();syncNav();
 }
 function reset(l,fault=states[l].fault){
  states[l]=sim.create(l,fault);
  document.querySelectorAll('input[name="'+ui.ids[l].cause+'"]').forEach(e=>e.checked=false);
  sim.log(states[l],'Incidencia preparada. Investiga antes de intervenir.');
  ui.tab(l,ui.ids[l].scheme);render(l);
 }
 function action(l,type,value){sim.action(states[l],type,value);render(l)}
 function exportProgress(){
  const blob=new Blob([JSON.stringify({application:'MIKI Industrial Lab',exportedAt:new Date().toISOString(),...progress},null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='MIKI-progreso-carrera-v032.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 function openLevel(l){
  const result=journey.access(l);
  if(!result.unlocked){ui.accessMessage(result.reason);return false}
  if(pilot){if(l!==5)location.href=routes.route(l,journey.mode);return true}
  if(l===5&&activeLevel!==5){location.href=routes.route(5,journey.mode);return true}
  if(l===activeLevel)return true;
  if(activeLevel>=4&&l!==activeLevel&&sim.snapshot(states[activeLevel]).ticking){sim.action(states[activeLevel],'stop');ui.render(states[activeLevel])}
  activeLevel=l;ui.showLevel(l);ui.accessMessage('');ui.updateJourney(progress,journey);syncURL();syncNav();window.scrollTo({top:0,behavior:'smooth'});return true;
 }
 function changeMode(mode){
  if(pilot||!journey.change(mode))return;
  // No se permite terminar en Carrera un caso iniciado en Práctica, o viceversa.
  const sortingFault=states[5].fault;
  for(const l of levels)reset(l,l===5?sortingFault:Miki.Learning.faults(l)[0]);
  if(!journey.access(activeLevel).unlocked)activeLevel=levels[0];
  ui.showLevel(activeLevel);
  ui.accessMessage(mode==='practice'?'Práctica libre: puedes investigar cualquier nivel disponible sin modificar XP, insignias, historial ni desbloqueos.':'Modo Carrera: completa dos casos distintos de cada nivel para avanzar.');
  refreshProgress();syncURL();window.scrollTo({top:0,behavior:'smooth'});
 }
 ui.setup({
  sequenceView:l=>{const s=states[l];s.checks.add('grafcet');sim.action(s,'observe');if(sim.snapshot(s).timer?.IN||sim.snapshot(s).lastTrip)s.checks.add('timer');if(pilot&&l===5)render(l);else ui.render(s)},
  sortingProcedure:(l,kind,value)=>{Miki.SortingIntervention.perform(states[l],kind,value);render(l)},
  sequenceProcedure:(l,kind,value)=>{Miki.SequenceIntervention.perform(states[l],kind,value);render(l)},
  getProgress:()=>progress, getJourney:()=>journey, exportProgress,next,openLevel,changeMode,
  procedureAction:(l,type)=>{const s=states[l],I=Miki.Intervention;const fn={begin:I.begin,lock:I.lock,motion:I.confirmStopped,release:I.release,restart:I.restart}[type];if(fn)fn(s);if(type==='begin')ui.tab(l,ui.ids[l].scheme);render(l)},
  selection:l=>ui.render(states[l]),
  isolate:l=>{action(l,'isolate');if(states[l].isolated)ui.tab(l,ui.ids[l].scheme)},
  plc:l=>{const s=states[l],v=sim.snapshot(s);s.checks.add('plc');sim.log(s,l===5?`PLC: etapa=${v.stage}, I0.7=${+v.a0}, I1.0=${+v.a1}, Q0.2=${+v.y1}, A1=${Math.round(v.cylinder*100)} %.`:l===4?`PLC: etapa=${v.stage}, I0.3=${+v.b2input}, I0.4=${+v.b3input}, Q0.0=${+v.q1}, Q0.1=${+v.q2}, TON IN=${+v.timer.IN}, PT=${v.timer.PT}, ET=${v.timer.ET.toFixed(2)}, Q=${+v.timer.Q}.`:l===3?`PLC: I0.3=${+v.b2input}, I0.4=${+v.b3input}, Q0.0=${+v.q1}, Q0.1=${+v.q2}, etapa=${v.sequence}, contador=${s.count}.`:l===1?`PLC: I0.0=${+v.stopOk}, Q0.0=${+v.q}.`:`PLC: I0.2=${+v.input}, contador=${s.count}.`);if(pilot&&l===5)render(l);else ui.render(s)}
 });
 for(const l of levels){const i=ui.ids[l];
  $(i.reset).onclick=()=>reset(l);
  $(i.next).onclick=()=>next(l);
  $(i.measure).onclick=()=>{
   const s=states[l],p=ui.selection(l);
   const before=pilot&&l===5?pilot.review(s):null;
   const sample=Miki.Measurements.take(s,p.red,p.black);
   if(before){
    const point=Miki.PilotEvidence.classify(sample).point;
    pilot.measured(sample,before.points.has(point));
   }
   render(l);
  };
  $(i.repair).onclick=()=>{sim.repair(states[l]);render(l)};
  $(i.answer).onclick=()=>{
   const s=states[l],sel=document.querySelector('input[name="'+ui.ids[l].cause+'"]:checked');
   if(s.repaired){s.feedback='La reparación ya está aplicada. Comprueba el funcionamiento.';s.feedbackError=false}
   else if(pilot&&l===5&&!pilot.review(s).ready){s.feedback='Aún faltan evidencias. Consulta los requisitos del diagnóstico y los accesos a las herramientas.';s.feedbackError=true}
   else if(!sel){s.feedback='Selecciona una causa.';s.feedbackError=true}
   else if(sel.value!==s.fault){s.mistakes++;s.feedback='Esta hipótesis no encaja. Contrasta alimentación, señal y continuidad.';s.feedbackError=true;sim.log(s,'Hipótesis de diagnóstico descartada.')}
   else{s.diagnosed=true;s.feedback='Diagnóstico correcto. La incidencia sigue abierta. Pulsa Preparar intervención en la guía para continuar.';s.feedbackError=false;sim.log(s,'Causa identificada: '+Miki.levels[l].faults[s.fault].name)}render(l);
  };
  $(i.inspect).onclick=()=>{
   const s=states[l];s.checks.add('inspect');if(l>=4){sim.action(s,'inspect');if(!pilot)ui.tab(l,i.logTab);render(l);return}
   const note=l===3?'Caja, sensores y motores observables en planta. Contrasta LED de B2 con I0.3, orden Q0.1 y movimiento real de M2.':l===1?'No hay bloqueos mecánicos ni cables sueltos visibles.':s.fault==='align'&&!s.repaired?'El soporte de B1 parece desplazado. Comprueba alimentación y salida.':sim.snapshot(s).detect?'El LED de B1 cambia ante la caja. Contrasta I0.2.':'El sensor no cambia su LED ante la caja. Comprueba alimentación y detección.';
   sim.log(s,'Inspección: '+note);ui.tab(l,i.logTab);render(l);
  };
 }
 for(const [id,type,release] of [['startBtn','start','releaseStart'],['stopBtn','stop','releaseStop']])$(id).onclick=()=>{
  const idBefore=states[1].id;action(1,type);setTimeout(()=>{if(states[1].id===idBefore)action(1,release)},700)
 };
 for(const [id,type]of [['sortingStartBtn','start'],['sortingStopBtn','stop'],['sortingLoadBtn','load'],['sortingRearmBtn','rearm'],['sortingAirCutBtn','airCut']])$(id).onclick=()=>action(5,type,type==='load'?$('sortingBoxType').value:undefined);
 for(const [id,type] of [['sequenceStartBtn','start'],['sequenceStopBtn','stop'],['sequenceLoadBtn','load'],['sequenceRearmBtn','rearm']])$(id).onclick=()=>action(4,type);
 for(const [id,type] of [['transferStartBtn','start'],['transferStopBtn','stop'],['transferLoadBtn','load']])$(id).onclick=()=>action(3,type);
 for(const [id,type,release] of [['sensorStartBtn','start','releaseStart'],['sensorStopBtn','stop','releaseStop']])$(id).onclick=()=>{const before=states[2].id;action(2,type);setTimeout(()=>{if(states[2].id===before)action(2,release)},700)};
 $('boxPresentBtn').onclick=()=>action(2,'box',true);
 $('boxRemoveBtn').onclick=()=>action(2,'box',false);
 if(pilot){
  activeLevel=5;
  pilot.mount({
   access:pilotAccess,
   status:()=>({xp:Miki.Progression.career(progress).total,...journey.progress(5)}),
   observe:()=>action(5,'inspect'),
   recordPressure:()=>{
    const s=states[5],v=sim.snapshot(s);
    pilot.recordPressure(v);
    sim.log(s,'P5 · '+v.pressure.toFixed(1)+' bar · '+v.stage+'.','observe');
    render(5);
   }
  });
  reset(5,'feedback');ui.showLevel(5);pilot.showPlant();
  nav=routes.mount(navState());
 }
 else{
  Miki.LevelWorkspace?.mountAll();
  const requested=journey.access(entry.level);
  if(requested.unlocked)activeLevel=entry.level;
  for(const l of levels)reset(l,Miki.Learning.faults(l)[l===activeLevel&&requested.unlocked?entry.caseNumber-1:0]);
  ui.showLevel(activeLevel);
  if(!requested.unlocked)ui.accessMessage(requested.reason);
  nav=routes.mount({...navState(),onLevel:openLevel,onMode:changeMode,onCase:openCase});
  if(journey.mode==='career')save();else refreshProgress();
  if(!requested.unlocked)syncURL();
  if(entry.history)$('archiveOpen').click();
 }
 let lastTick=performance.now();setInterval(()=>{const now=performance.now(),dt=Math.min(.3,(now-lastTick)/1000);lastTick=now;if(pilot?.suspended())return;for(const l of [3,4,5]){const s=states[l],v=sim.snapshot(s);if(l>=4?v.ticking:['approach','transfer'].includes(v.sequence)){sim.action(s,'tick',dt);render(l)}}},200);
 document.addEventListener('visibilitychange',()=>{lastTick=performance.now()});
 document.getElementById('installationDialog')?.addEventListener('close',()=>{lastTick=performance.now()});
 let motion=0;setInterval(()=>{motion=(motion+3)%180;const s1=sim.snapshot(states[1]),s2=sim.snapshot(states[2]);if(s1.motor)$('movingCrate').setAttribute('x',String(435+motion));if(s2.motor)$('beltpat2').setAttribute('patternTransform','translate('+motion+' 0)')},70);
})();
