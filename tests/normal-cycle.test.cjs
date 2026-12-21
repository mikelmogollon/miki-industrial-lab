const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.join(__dirname,'..');
const context=vm.createContext({Miki:{}});
vm.runInContext('for(const name of ["localStorage","sessionStorage"])Object.defineProperty(globalThis,name,{get(){throw Error("La demostración no debe leer progreso")}})',context);
for(const file of ['sequence-runtime','sequence-engine','pneumatic-model','sorting-sequence','installation-lesson','normal-cycle']){
  vm.runInContext(fs.readFileSync(path.join(root,'js',file+'.js'),'utf8'),context);
}
const {NormalCycle:N,Sorting:S,InstallationLesson:L}=context.Miki;

function walk(type){
  const session=N.create(type),stages=['E0'];
  while(N.step(session)){
    const view=N.view(session);
    stages.push(view.stage);
    assert.equal(view.arrived.to,view.stage);
    assert.ok(L.process(view));
    if(stages.length>12)throw Error('Etapa inesperada');
  }
  return {stages,view:N.view(session)};
}
test('Cada avance de caja alta usa una transición real y el ciclo termina con desvío y retorno',()=>{
  const {stages,view}=walk('high');
  assert.deepEqual(stages,['E0','E1','E2','E3','E4','E5','E6','E7']);
  assert.equal(view.diverted,1);
  assert.equal(view.straight,0);
  assert.equal(view.a0,true);
  assert.equal(view.alarm,'');
});
test('La caja baja conserva salida principal y no ordena Y1 ni extiende A1',()=>{
  const session=N.create('low');
  assert.equal(N.play(session),true);
  for(let i=0;i<800&&session.playing;i++){
    N.advance(session,.02);
    const v=N.view(session);
    assert.equal(v.y1,false);
    assert.equal(v.cylinder,0);
  }
  assert.equal(N.view(session).straight,1);
  assert.equal(N.view(session).stage,'E7');
  assert.deepEqual(walk('low').stages,['E0','E1','E2','E3','E7']);
});
test('Pausa y repetición conservan el estado del ejercicio y su captura',()=>{
  const exercise=S.create('feedback');
  S.start(exercise);S.advance(exercise,20);S.inspect(exercise);
  const before=JSON.stringify(exercise);
  let demo=N.create();
  N.play(demo);N.advance(demo,.05);N.pause(demo);
  const paused=JSON.stringify(N.view(demo));
  N.advance(demo,.1);
  assert.equal(JSON.stringify(N.view(demo)),paused);
  N.step(demo);
  assert.notEqual(JSON.stringify(N.view(demo)),paused);
  demo=N.create('low');
  assert.equal(N.view(demo).stage,'E0');
  assert.equal(N.view(demo).count,0);
  assert.equal(JSON.stringify(exercise),before);
});
