const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
require('../js/navigation.js');
const N=globalThis.MikiNavigation;
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');

test('Los cinco niveles tienen una ruta directa y conservan la modalidad',()=>{
  for(const mode of ['career','practice'])for(let l=1;l<=5;l++){
    const url=new URL(N.route(l,mode),'http://localhost/');
    const actual=N.parse(url.search,url.pathname.endsWith('/piloto.html'));
    assert.equal(actual.level,l);assert.equal(actual.mode,mode);
    assert.equal(url.pathname,l===5?'/piloto.html':'/ejercicios.html');
  }
});
test('Los tres casos del nivel 5 conservan su identidad y tienen una sola ruta pública',()=>{
  assert.deepEqual(N.sortingCases,['coil','pressure','feedback']);
  for(const mode of ['career','practice'])for(let n=1;n<=3;n++){
    const url=new URL(N.route(5,mode,n),'http://localhost/');
    assert.equal(url.pathname.endsWith('/piloto.html'),n===3);
    assert.equal(N.parse(url.search,n===3).caseNumber,n);
    assert.equal(N.caseNumber(N.sortingCases[n-1]),n);
    assert.equal(N.parse(url.search,n===3).mode,mode);
  }
});
test('Los enlaces antiguos y entradas no válidas tienen valores seguros',()=>{
  assert.deepEqual(N.parse('',false),{mode:'career',level:1,caseNumber:3,history:false});
  assert.equal(N.parse('',true).mode,'practice');
  assert.equal(N.parse('?modo=carrera',true).mode,'career');
  assert.equal(N.parse('?nivel=99&caso=9',false).level,1);
  assert.equal(N.parse('?nivel=5&caso=9',false).caseNumber,3);
  assert.equal(N.parse('?nivel=5',false).caseNumber,3);
  assert.equal(N.parse('?historial=1',false).history,true);
});
test('Las tres pantallas principales contienen la navegación y la fábrica no duplica el acceso al piloto',()=>{
  for(const page of ['index.html','ejercicios.html','piloto.html']){
    const html=read(page);
    assert.match(html,/href="css\/navigation.css"/);
    assert.match(html,/src="js\/navigation.js"/);
  }
  assert.doesNotMatch(read('index.html'),/id="pilotEntry"|Entrar al ejercicio de clasificación/);
  assert.doesNotMatch(read('ciclo-normal.html'),/src="js\/navigation.js"/);
  assert.match(read('piloto.html'),/id="installationDialog"/);
  assert.match(read('piloto.html'),/id="openNormalDirect"/);
});
