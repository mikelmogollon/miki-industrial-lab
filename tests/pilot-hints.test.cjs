const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const context=vm.createContext({Miki:{PilotEvidence:{},PilotLesson:{}}});
vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/pilot-guide.js'),'utf8'),context);
const nav=context.Miki.PilotGuide.hintNavigation;
const fresh=()=>({discovered:0,index:-1});

test('Se descubren pistas secuencialmente y la lectura anterior/siguiente no vuelve a contarlas',()=>{
  let state=fresh();
  for(let n=1;n<=3;n++){
    state=nav(state,3,true,1);
    assert.equal(state.discovered,n);assert.equal(state.index,n-1);
  }
  assert.equal(state.discoverNext,false);
  state=nav(state,3,true,1);assert.equal(state.discovered,3);assert.equal(state.index,2);
  state=nav(state,3,true,-1);assert.equal(state.index,1);assert.equal(state.reviewNext,true);
  state=nav(state,3,true,-1);assert.equal(state.index,0);assert.equal(state.previous,false);
  state=nav(state,3,true,1);assert.equal(state.discovered,3);assert.equal(state.index,1);
});
test('Carrera y práctica autónoma solo pueden consultar la pista permitida',()=>{
  let state=nav(fresh(),1,true,1);
  assert.equal(state.discovered,1);assert.equal(state.discoverNext,false);
  state=nav(state,1,true,1);assert.equal(state.discovered,1);assert.equal(state.index,0);
  state=nav(state,3,true,1);state=nav(state,3,true,1);
  state=nav(state,1,true,0);
  assert.equal(state.shown,1);assert.equal(state.discovered,3);assert.equal(state.index,0);
  assert.equal(state.reviewNext,false);assert.equal(state.discoverNext,false);
  state=nav(state,3,true,1);assert.equal(state.discovered,3);assert.equal(state.index,1);
});
test('Después de confirmar el diagnóstico permite repasar, pero nunca descubrir nuevas pistas',()=>{
  let state=nav(fresh(),3,true,1);state=nav(state,3,true,1);
  state=nav(state,3,false,1);assert.equal(state.index,1);assert.equal(state.discovered,2);assert.equal(state.discoverNext,false);
  state=nav(state,3,false,-1);assert.equal(state.index,0);assert.equal(state.reviewNext,true);
  state=nav(state,3,false,1);assert.equal(state.discovered,2);assert.equal(state.index,1);
  assert.equal(nav(fresh(),3,false,1).index,-1);
});
