const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
require('../js/navigation.js');
const N=globalThis.MikiNavigation;
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('Las 15 rutas son inequívocas en ambas modalidades',()=>{
 for(const mode of ['practice','career'])for(let level=1;level<=5;level++)for(let number=1;number<=3;number++){
  const url=new URL(N.route(level,mode,number),'http://localhost/');
  assert.deepEqual(N.parse(url.search,url.pathname.endsWith('/piloto.html')),{level,mode,caseNumber:number,history:false});
 }
});
test('La plantilla común se monta después de conectar los controles originales y no crea simulaciones',()=>{
 const app=read('js/app.js'),adapter=read('js/level-workspace.js');
 assert.ok(app.indexOf('ui.setup(')<app.indexOf('Miki.LevelWorkspace?.mountAll()'));
 assert.match(adapter,/Miki.WorkspaceLayout.mount/);assert.match(adapter,/Miki.WorkspaceViews.mount/);
 assert.doesNotMatch(adapter,/Miki\.(Simulation|Storage|Progression)\.|cloneNode\(|innerHTML/);
 assert.match(adapter,/Miki\.Learning\.availableLevels\(\)/);
 assert.match(read('js/workspace-views.js'),/options\.ids/);
});
test('La guía específica del piloto sigue separada de las demás incidencias',()=>{
 assert.doesNotMatch(read('ejercicios.html'),/pilot-guide|pilot-lesson|pilot-evidence/);
 assert.match(read('piloto.html'),/pilot-guide\.js/);
 assert.match(read('js/app.js'),/if\(!pilot&&entry.level===5&&entry.caseNumber===3\)/);
});
