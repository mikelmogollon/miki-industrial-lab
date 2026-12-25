const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
test('N5 cases 1 and 2 share the exact factory and inspector markup of case 3',()=>{
 const ctx=vm.createContext({Miki:{}});vm.runInContext(read('js/factory-workbench.js'),ctx);
 const {scene,inspector}=ctx.Miki.FactoryWorkbench;
 assert.ok(read('piloto.html').includes(scene));assert.ok(read('piloto.html').includes(inspector));
 const html=read('ejercicios.html');for(const n of ['factory-camera','factory-model','factory-scene','factory-explorer','factory-workbench'])assert.equal(html.split('js/'+n+'.js').length,2);
 assert.match(read('css/factory-workbench.css'),/@scope \(\.factory-main, \.factory-workbench-inspector\)/);
});
test('The legacy workspace uses the exercise snapshot, not an independent demo',()=>{
 const s=read('js/level-workspace.js');assert.match(s,/if\(level===5\)explorer=Miki\.FactoryExplorer\.mount\(\{exercise:true/);
 assert.match(s,/v\.explorer\.render\(snapshot\)/);assert.match(s,/Miki\.SortingUI\.relate\(root,id\)/);
 assert.match(s,/sortingStartBtn/);assert.doesNotMatch(s,/Miki\.FactoryDemo\.create\(/);
});
