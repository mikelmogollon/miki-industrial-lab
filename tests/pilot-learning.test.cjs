const {test}=require('node:test');
const assert=require('node:assert/strict');
for(const file of ['storage','intervention','simulation','sequence-runtime','sequence-engine','pneumatic-model','sorting-sequence'])require('../js/'+file+'.js');
for(let level=1;level<=5;level++)require('../levels/level-0'+level+'.js');
for(const file of ['sorting-intervention','sorting-simulation','measurements','curriculum','learning','progression','pilot-evidence','pilot-lesson'])require('../js/'+file+'.js');
const {Simulation:S,Measurements:M,SortingIntervention:I,PilotEvidence:E,PilotLesson:L}=Miki;
const tick=s=>S.action(s,'tick',20);

test('El requisito visible coincide con el bloqueo: E0, referencia incorrecta y repetición no cuentan',()=>{
  const s=S.create(5,'feedback');
  S.action(s,'inspect');
  assert.match(E.review(s).observationText,/E0/);
  assert.equal(E.review(s).ready,false);
  assert.match(E.classify(M.take(s,'a1brown','a1black')).reason,/común/);
  assert.match(E.classify(M.take(s,'source','zero')).reason,/general/);
  assert.match(E.classify(M.take(s,'zero','zero')).reason,/mismo punto/);
  M.take(s,'a1brown','zero');
  M.take(s,'zero','a1brown');
  assert.equal(E.review(s).points.size,1);
  S.action(s,'start');tick(s);S.action(s,'inspect');
  assert.equal(E.review(s).ready,false);
  M.take(s,'a1black','zero');
  assert.equal(E.review(s).ready,true);
  const reset=S.create(5,'feedback');
  assert.equal(E.review(reset).points.size,0);
  assert.equal(E.review(reset).observation,false);
});

test('La interpretación cambia con la lectura real, el tipo de borne y la polaridad',()=>{
  const s=S.create(5,'feedback'),points=Miki.levels[5].points;
  assert.match(L.interpretation(M.take(s,'zero','a1brown'),points),/-24.0 V.*alimentación nominal.*signo/);
  assert.match(L.interpretation(M.take(s,'a1black','zero'),points),/0.0 V.*salida está baja/);
  s.isolated=true;
  assert.match(L.interpretation(M.take(s,'a1brown','zero'),points),/0.0 V.*intervención/);
  assert.match(L.pressure(6),/ventana didáctica de trabajo/);
  assert.match(L.pressure(0),/umbral de movimiento/);
});

function resolveCase(){
  const s=S.create(5,'feedback');
  S.action(s,'start');tick(s);S.action(s,'inspect');
  M.take(s,'a1brown','zero');M.take(s,'a1black','zero');
  assert.equal(E.review(s).ready,true);
  assert.equal(S.repair(s),false);
  s.diagnosed=true;
  for(let n=0;n<30&&I.next(s).kind!=='repair';n++){
    const {kind,point}=I.next(s);
    if(point)M.take(s,point,'zero');
    else assert.equal(I.perform(s,kind),true,kind);
    tick(s);
  }
  assert.equal(S.repair(s),true);
  assert.equal(S.verify(s),false);
  for(let n=0;n<20&&I.next(s).kind!=='verify';n++){
    const {kind}=I.next(s);
    assert.equal(I.perform(s,kind),true,kind);
    tick(s);
  }
  S.action(s,'start');tick(s);
  assert.equal(S.verify(s),true);
  return s;
}

test('Carrera usa el desbloqueo original y concede la recompensa original solo al verificar',()=>{
  const progress=Miki.Storage.fresh();
  const journey=Miki.Learning.session(progress);
  assert.equal(E.mode('carrera'),journey.mode);
  assert.equal(journey.access(5).unlocked,false);
  progress.completed=[...Miki.Learning.faults(4).slice(0,2).map(f=>'4:'+f)];
  assert.equal(journey.access(5).unlocked,true);
  const record=Miki.Progression.complete(resolveCase(),progress);
  assert.equal(record.xp,100);
  assert.equal(record.fault,'feedback');
  assert.equal(progress.records.length,1);
  assert.equal(Miki.Progression.complete(resolveCase(),progress).xp,0);
});

test('Práctica comparte el mismo caso y mantiene el progreso de Carrera fuera de la sesión',()=>{
  const progress=Miki.Storage.fresh(),before=JSON.stringify(progress);
  const journey=Miki.Learning.session(progress);
  assert.equal(journey.change(E.mode(null)),true);
  assert.equal(journey.access(5).unlocked,true);
  const s=resolveCase();
  journey.markPractice(5,s.fault);
  assert.equal(journey.count(5),1);
  assert.equal(Miki.Progression.xp(progress),0);
  assert.equal(JSON.stringify(progress),before);
});

test('Las pistas aumentan de detalle en práctica guiada y se limitan en autónomo',()=>{
  const guided=L.availableHints(true),autonomous=L.availableHints(false);
  assert.equal(guided.length,3);
  assert.deepEqual(autonomous,guided.slice(0,1));
  assert.doesNotMatch(autonomous[0],/a1|I1\.0|borne/i);
  assert.match(guided[2],/COM en 0 V/);
  guided.pop();
  assert.equal(L.availableHints(true).length,3);
});
