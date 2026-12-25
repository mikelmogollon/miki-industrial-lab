const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const context=vm.createContext({Miki:{}});
vm.runInContext(read('js/workspace-views.js'),context);
const {diagramWidth,panelHeight,scrollAnchor,restoreAnchor}=context.Miki.WorkspaceViews;

test('La altura de fábrica y herramientas es independiente y respeta límites utilizables',()=>{
  assert.equal(panelHeight('plant',350),350);
  assert.equal(panelHeight('plant',20),240);
  assert.equal(panelHeight('plant',1100),900);
  assert.equal(panelHeight('tools',80),420);
  assert.equal(panelHeight('tools',710.7),711);
  assert.equal(panelHeight('tools',1500),1200);
});
test('El encaje contiene diagramas altos y anchos sin cambiar su relación de aspecto',()=>{
  assert.equal(diagramWidth({width:800,height:400,ratio:.5,mode:'fit',percent:100}),200);
  assert.equal(diagramWidth({width:800,height:400,ratio:4,mode:'fit',percent:100}),800);
  assert.equal(diagramWidth({width:800,height:400,ratio:.5,mode:'manual',percent:125}),1000);
  assert.equal(diagramWidth({width:0,height:400,ratio:.5,mode:'fit',percent:100}),0);
});
test('El zoom conserva la posición relativa de lectura y limita el desplazamiento visible',()=>{
  const view={scrollLeft:150,scrollTop:300,scrollWidth:1000,scrollHeight:2000,clientWidth:400,clientHeight:500};
  const anchor=scrollAnchor(view);
  view.scrollWidth=2000;view.scrollHeight=4000;restoreAnchor(view,anchor);
  assert.equal(view.scrollLeft,500);assert.equal(view.scrollTop,850);
  view.scrollWidth=200;view.scrollHeight=400;restoreAnchor(view,anchor);
  assert.equal(view.scrollLeft,0);assert.equal(view.scrollTop,0);
});
test('La revisión visual se carga en los ejercicios y el piloto y no contiene llamadas de mutación del simulador',()=>{
  const pilot=read('piloto.html');assert.match(pilot,/css\/workspace-views\.css/);assert.match(pilot,/js\/workspace-views\.js/);
  for(const file of ['index.html','ciclo-normal.html'])assert.doesNotMatch(read(file),/workspace-views\.(css|js)/);
  assert.match(read('ejercicios.html'),/workspace-views\.js/);
  const module=read('js/workspace-views.js');
  assert.doesNotMatch(module,/Miki\.(Simulation|SortingIntervention|Progression|Storage)|localStorage|sessionStorage/);
  assert.match(module,/dialog\.showModal\(\)/);assert.match(module,/anchor\.replaceWith\(node\)/);
  assert.match(module,/pointercancel/);assert.match(module,/ArrowDown/);
});
test('El visor individual está disponible solo en los tres esquemas y reutiliza el mismo diálogo',()=>{
  const module=read('js/workspace-views.js');
  assert.deepEqual(Object.keys(context.Miki.WorkspaceViews.diagramNames),['sortingScheme','sortingPneumatic','sortingGrafcet']);
  assert.match(module,/open\('diagram'\)/);
  assert.match(module,/view\.mode='fit'/);
  assert.match(module,/v\.mode=saved\.mode;v\.percent=saved\.percent/);
  assert.match(module,/restoreAnchor\(v\.viewport,saved\.anchor\)/);
  assert.doesNotMatch(module,/cloneNode\(/);
  assert.match(read('css/workspace-views.css'),/\[data-view=diagram\]\[data-details=open\]/);
});
