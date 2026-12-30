const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),ctx=vm.createContext({Miki:{}});
for(const p of ['factory-scene','industrial-3d'])vm.runInContext(read('js/'+p+'.js'),ctx);
const V=ctx.Miki.Industrial3D;
test('3D stations match existing equipment identifiers and independent motor bits',()=>{
 assert.equal(V.configs[2].belts,1);assert.equal(V.configs[3].belts,2);assert.ok(!V.configs[3].devices.includes('F2'));assert.ok(V.configs[4].devices.includes('F2'));
 assert.deepEqual(Array.from(V.pose(3,{q1:true,q2:true,motor1:true,motor2:false}).motors),[true,false]);
 assert.equal(V.sensorState(3,'B2',{b2detect:true,b2input:false}),true);
 assert.equal(V.sensorState(2,'B1',{detect:false,input:true}),false);
});
test('N2 box placement is independent of sensing; N3 and N4 positions preserve transfer anchors',()=>{
 assert.notEqual(V.pose(2,{box:true,detect:false}).x,V.pose(2,{box:false,detect:false}).x);
 for(const l of [3,4]){let prev=-Infinity;for(let i=0;i<=100;i++){const x=V.pose(l,{position:i/100}).x;assert.ok(x>=prev);prev=x}}
 assert.equal(V.pose(3,{sequence:'empty'}).visible,false);
});
test('N5 position, displacement, pressure, height and actual cylinder follow snapshot',()=>{
 const v={position:.82,boxType:'high',boxExit:.7,cylinder:.4,pressure:1.2,motor1:false,motor2:false,y1:true};
 const before=JSON.stringify(v),p=V.pose(5,v);
 assert.equal(p.x,3.52);assert.ok(Math.abs(p.z-1.12)<1e-8);assert.equal(p.cylinder,.4);assert.equal(p.pressure,1.2);assert.equal(p.high,true);assert.equal(JSON.stringify(v),before);
 assert.equal(V.pose(5,{...v,stage:'E7'}).visible,false);assert.equal(V.pose(5,{...v,boxType:'low'}).high,false);
});
test('Both N5 entry points share 3D explorer; renderer delegates actions to the original controls',()=>{
 for(const page of ['ejercicios.html','piloto.html'])assert.match(read(page),/js\/industrial-3d\.js/);
 assert.match(read('js/factory-explorer.js'),/Miki\.Industrial3D\.mount\(5/);assert.match(read('js/plant.js'),/level===2&&Miki\.Industrial3D/);assert.match(read('js/transfer-plant.js'),/Miki\.Industrial3D\.mount\(level/);
 assert.match(read('js/industrial-3d.js'),/if\(b&&!b.disabled\)b.click\(\)/);
 assert.doesNotMatch(read('js/industrial-3d.js'),/Miki\.(Simulation|Sorting|Transfer|Progression|Storage)\./);
});
test('3D is the primary view; SVG remains available if WebGL fails or is interrupted',()=>{
 for(const f of ['js/industrial-3d.js','js/motor-3d.js']){
  const source=read(f);
  assert.doesNotMatch(source,/btn\(['"](?:2D|3D experimental)['"]/);
  assert.match(source,/Reintentar vista 3D/);
  assert.match(source,/webglcontextlost/);
  assert.match(source,/webglcontextrestored/);
  assert.match(source,/contextLost=true;show\(false\)/);
  assert.match(source,/if\(contextLost\)/);
 }
 assert.match(read('css/motor-3d.css'),/--cabinet-layout-height/);
});
test('Physical probe positions sharing an electrical node are selected independently',()=>{
 const points=[{id:'X4:01',key:'source'},{id:'PS1:+',key:'source'},{id:'X4:03',key:'zero'}];
 assert.equal(V.resolveProbeTarget(points,'source','PS1:+'),points[1]);
 assert.equal(V.resolveProbeTarget(points,'source','X4:01'),points[0]);
 assert.equal(V.resolveProbeTarget(points,'zero','PS1:+'),null);
 assert.equal(V.resolveProbeTarget(points,'source','unknown'),null);
});
