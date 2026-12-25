const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.join(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');

// Small DOM double: checks reparenting, identity and callbacks independently of CSS.
class Node {
  constructor(tag='div',text=''){
    this.tag=tag;this.text=text;this.children=[];this.parent=null;this.attributes={};
    this.classList={add:name=>this.className=name};this.style={setProperty:()=>{}};
  }
  get textContent(){return this.text+this.children.map(n=>n.textContent).join('')}
  set textContent(value){this.text=String(value);this.children=[]}
  setAttribute(name,value){this.attributes[name]=value}
  remove(){if(this.parent){this.parent.children.splice(this.parent.children.indexOf(this),1);this.parent=null}}
  append(...nodes){for(const node of nodes){node.remove();node.parent=this;this.children.push(node)}}
  prepend(node){node.remove();node.parent=this;this.children.unshift(node)}
  replaceChildren(...nodes){this.text='';for(const node of [...this.children])node.remove();this.append(...nodes)}
  querySelector(selector){assert.equal(selector,':scope > ol');return this.children.find(n=>n.tag==='ol')}
  matches(selector){return selector===this.tag}
  getClientRects(){return [this.getBoundingClientRect()]}
  getBoundingClientRect(){return {top:50}}
  scrollIntoView(){this.scrolled=true}
}
function fixture(){
  const document={createElement:tag=>new Node(tag),createTextNode:text=>new Node('#text',text),body:new Node()};
  const ctx=vm.createContext({Miki:{},document,window:{addEventListener(){},scrollY:0},requestAnimationFrame:fn=>fn()});
  vm.runInContext(read('js/workspace-layout.js'),ctx);
  const names=['root','navigation','plant','rail','diagnostic','brief','inspector','progress'];
  const input=Object.fromEntries(names.map(name=>[name,new Node()]));
  const phases=new Node('ol');phases.append(...['Investigar','Diagnosticar','Intervenir','Verificar'].map(t=>new Node('li',t)));
  input.progress.append(phases);input.brief.append(input.progress);input.plant.append(input.brief,input.inspector);
  input.navigation.append(input.rail);input.root.append(input.navigation,input.plant,input.diagnostic);
  const called=[];const layout=ctx.Miki.WorkspaceLayout.mount({...input,onPhase:i=>called.push(i)});
  return {input,layout,called,phases};
}
test('El puesto reubica la planta, herramientas y parte sin duplicar ni reconstruir sus nodos',()=>{
  const {input,layout,phases}=fixture();const shell=input.root.children[0];
  assert.equal(shell.className,'lab-station');assert.equal(shell.children[0],input.navigation);
  assert.equal(shell.children[1].children[0],input.plant);
  assert.equal(shell.children[1].children[1],layout.toolArea);
  assert.equal(layout.toolArea.children[0],input.rail);assert.equal(layout.toolArea.children[1],input.diagnostic);
  assert.equal(shell.children[2].children[0],input.brief);assert.equal(layout.componentDetails.children[1],input.inspector);
  assert.equal(shell.children[3].children[0],phases);assert.equal(input.progress.parent,input.brief);
  assert.equal(input.root.className,'lab-station-ready');
});
test('Las cuatro fases ofrecen accesos reales y el inspector comparte los componentes originales',()=>{
  const {input,layout,called}=fixture();
  for(const button of layout.phaseButtons)button.onclick();assert.deepEqual(called,[0,1,2,3]);
  layout.revealComponent(true);assert.equal(layout.componentDetails.open,true);assert.equal(layout.componentDetails.scrolled,true);
  layout.revealPlant();layout.revealTools();assert.equal(input.plant.scrolled,true);assert.equal(layout.toolArea.scrolled,true);
});
test('Los ejercicios y el piloto cargan la plantilla; cambiar de herramienta nunca oculta la planta ni desplaza el parte',()=>{
  for(const file of ['index.html','ciclo-normal.html'])assert.doesNotMatch(read(file),/workspace-layout\.(?:css|js)/);
  assert.match(read('piloto.html'),/css\/workspace-layout\.css/);assert.match(read('piloto.html'),/js\/workspace-layout\.js/);
  assert.match(read('ejercicios.html'),/js\/workspace-layout\.js/);
  const pilot=read('js/pilot.js');
  assert.match(pilot,/function showTool\(name\)\s*\{\s*plant\.hidden=false/);
  assert.doesNotMatch(pilot,/toolRail\.append\(brief\)|inspector\.prepend\(brief\)/);
  assert.match(pilot,/button\.disabled=\(n===2&&!currentCase\.diagnosed\)\|\|\(n===3&&!currentCase\.repaired&&!currentCase\.done\)/);
});
