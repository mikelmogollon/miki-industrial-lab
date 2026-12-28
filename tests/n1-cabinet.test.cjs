const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const f of ['storage','intervention','simulation','measurements','motor-3d'])require('../js/'+f+'.js');
require('../levels/level-01.js');
const {cabinetCatalog,physicalPorts,componentPorts,resolvePort,testTerminals,meterReading}=Miki.Motor3D,S=Miki.Simulation,M=Miki.Measurements;
test('Cabinet: direct terminal identities match the existing 24 V model and never expose PE as COM',()=>{
 const expected={'PS1:+':'supply','PS1:M':'zero','PLC:L+':'supply','PLC:M':'zero','PLC:I0.0':'s0out','PLC:I0.1':'start','PLC:Q0.0':'q','QS1:1':'supply','QS1:2':'local','F2:1':'f2in','F2:2':'f2out','K1:A1':'q','K1:A2':'zero','K1:13':'f2out','K1:14':'k1out'};
 assert.deepEqual(Object.fromEntries(physicalPorts.map(p=>[p.id,p.key])),expected);
 assert.equal(new Set(physicalPorts.map(p=>p.id)).size,physicalPorts.length);
 for(const p of physicalPorts){assert.ok(cabinetCatalog[p.component]);assert.ok(Object.hasOwn(Miki.levels[1].points,p.key));assert.equal(resolvePort(p.key,p.id).id,p.id)}
 assert.equal(resolvePort('PE','PE'),null);
 assert.equal(resolvePort('supply','F2:2').id,'supply');
 assert.equal(componentPorts('X1').length,11);
 assert.equal(componentPorts('M1').length,2);
});
test('Every direct port is rendered exactly once and has an original-schematic relation or point',()=>{
 const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8'),js=read('js/motor-3d.js');
 const builders={QS1:['makeIsolator','qs'],F2:['makeFuseHolder','f2'],K1:['makeRelay','k1']};
 for(const p of physicalPorts){
  const b=builders[p.component];
  if(!b){assert.equal(js.split(",'"+p.id+"',").length-1,1,p.id);continue}
  assert.equal(js.split("terminal("+b[1]+",id+'"+p.id.slice(p.component.length)+"',").length-1,1,p.id);
  assert.match(js,new RegExp(b[0]+"\\(cabinet,[^;]*'"+p.component+"'\\)"));
 }
 assert.ok(js.includes('markers.has(p.id)'));assert.match(js,/Incomplete terminal geometry/);
 for(const v of Object.values(cabinetCatalog))assert.ok(Object.hasOwn(Miki.levels[1].points,v.point));
 assert.match(read('js/level-workspace.js'),/miki-3d-scheme-request/);
 assert.match(read('js/level-workspace.js'),/Miki\.DiagnosticDesk\.locate\(1,key,\{persistent:true\}\)/);
 assert.match(js,/onProbe\(o\.userData\.probe,o\.userData\.portId\)/);
});
for(const fault of ['stop','fuse','coil'])test('Cabinet '+fault+': direct terminals and X1 are electrically equivalent without registering evidence',()=>{
 const s=S.create(1,fault),all=[...physicalPorts,...testTerminals.map(t=>resolvePort(t.key,t.key))];
 for(const action of [null,'start','stop','isolate','isolate']){
  if(action)S.action(s,action);const nodes=S.snapshot(s).nodes;
  for(const a of all)for(const b of all)assert.equal(meterReading('dc','auto',a.key,b.key,nodes).value,M.value(s,a.key,b.key));
  assert.equal(s.measurements.length,0);
 }
});
test('Botonera: both original actions, animation only and lamp tied to motor feedback',()=>{
 const js=fs.readFileSync(path.join(__dirname,'../js/motor-3d.js'),'utf8');
 assert.ok(js.includes("push(0x16864b,-.25,'start','MARCHA','S1')"));
 assert.ok(js.includes("push(0xb73430,.25,'stop','PARO','S0')"));
 assert.ok(js.includes('pulseButton(o.userData.action);onAction(o.userData.action)'));
 assert.ok(js.includes('light(runLamp,v.motor)'));
 assert.ok(js.includes('S0:stopButton,F2:f2,K1:k1'));
});
