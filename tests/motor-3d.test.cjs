const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const ctx=vm.createContext({Miki:{}});vm.runInContext(read('js/motor-3d.js'),ctx);
test('The N1 3D renderer reads only public observations and does not infer a running motor from PLC order',()=>{
 const source=ctx.Miki.Motor3D.observable({motor:false,q:true,stopOk:true,start:false,live:true,fault:'secret'});
 assert.deepEqual(JSON.parse(JSON.stringify(source)),{motor:false,q:true,stopOk:true,start:false,live:true});
 assert.equal(ctx.Miki.Motor3D.observable({motor:true,q:true}).motor,true);
 assert.match(read('js/motor-3d.js'),/if\(state\.motor\)\{travel=/);
 assert.doesNotMatch(read('js/motor-3d.js'),/Miki\.(Simulation|Storage|Progression)\./);
});
test('3D is optional and mounted only in level 1; actions use the existing controls',()=>{
 const js=read('js/plant.js');assert.match(js,/if\(level===1&&Miki\.Motor3D\)/);
 assert.match(js,/view\.renderer3d\?\.update\(v\)/);
 assert.match(js,/action==='start'\?'startBtn':'stopBtn'/);
 assert.match(read('css/motor-3d.css'),/motor3d-active \.plant>svg\{visibility:hidden/);
 assert.match(read('js/motor-3d.js'),/continuar en 2D/);
});
test('Local Three.js module and MIT license are available offline',()=>{
 assert.ok(fs.statSync(path.join(__dirname,'../js/three.module.min.js')).size>500000);
 assert.match(read('docs/three-LICENSE.txt'),/MIT License/);
 assert.match(read('js/motor-3d.js'),/import\('\.\/three\.module\.min\.js'\)/);
});
