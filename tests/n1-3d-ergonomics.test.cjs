const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const f of ['storage','intervention','simulation','measurements','motor-3d','level-workspace'])require('../js/'+f+'.js');
require('../levels/level-01.js');
const {cameraFrame,testTerminals}=Miki.Motor3D, {repairTarget}=Miki.LevelWorkspace;
const S=Miki.Simulation,I=Miki.Intervention,M=Miki.Measurements;
test('3D camera cannot leave the industrial hall or move its target beyond the workstation',()=>{
 for(const yaw of Array.from({length:36},(_,i)=>i*Math.PI/18))
 for(const pitch of [-5,.05,.3,.85,1.25,8])
 for(const target of [[-100,-100,-100],[100,100,100],[.2,1.35,0]])
 for(const radius of [0,2.1,10.4,100]){
  const frame=cameraFrame({target,radius,yaw,pitch}),[x,y,z]=frame.position,[tx,ty,tz]=frame.target;
  assert.ok(x>=-16.50001&&x<=16.50001&&y>=.19999&&y<=6.85001&&z>=-10.65001&&z<=10.65001);
  assert.ok(tx>=-4.8&&tx<=4.7&&ty>=.55&&ty<=3.05&&tz>=-1.6&&tz<=1.8);
  assert.ok(frame.radius>=1.75&&frame.radius<=14);
 }
});
test('X1: all 11 electrical model nodes have distinct numbered test terminals; PE is not COM',()=>{
 assert.deepEqual(testTerminals.map(p=>p.key).sort(),Object.keys(Miki.levels[1].points).sort());
 assert.deepEqual(testTerminals.map(p=>p.number),Array.from({length:11},(_,i)=>i+1));
 assert.equal(testTerminals.find(t=>t.key==='zero').label,'0 V');
 assert.ok(!testTerminals.some(t=>t.key==='PE'));
});
for(const [fault,component] of Object.entries({stop:'S0',fuse:'F2',coil:'K1'}))test(fault+': 3D replacement target is authorized only following original procedure',()=>{
 const s=S.create(1,fault);assert.equal(repairTarget(s),null);
 s.diagnosed=true;I.begin(s);assert.equal(repairTarget(s),null);
 M.take(s,'supply','zero');S.action(s,'isolate');assert.equal(repairTarget(s),null);
 assert.ok(I.lock(s));for(const key of I.plan(s).points)M.take(s,key,'zero');
 assert.equal(repairTarget(s),null);M.take(s,'supply','zero');assert.equal(repairTarget(s),component);
 assert.ok(S.repair(s));assert.equal(repairTarget(s),null);assert.equal(S.verify(s),false);
 assert.ok(I.release(s));S.action(s,'isolate');S.action(s,'start');assert.ok(S.verify(s));
});
test('N1 view modes reuse existing controls, preserve zoom/resizing and scope normal scroll',()=>{
 const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),js=read('js/level-workspace.js'),css=read('css/motor-3d.css'),motor=read('js/motor-3d.js');
 assert.match(js,/heights\[mode\]\[prop\]/);assert.match(js,/repairTarget\(state\)/);assert.match(js,/\$\(i\.repair\)\.click\(\)/);
 assert.match(motor,/document\.getElementById\('measureBtn'\)\.click\(\)/);
 assert.match(motor,/select\.dispatchEvent\(new Event\('change'/);
 assert.match(css,/\.n1-immersive>\.lab-station-side\{position:static;[^}]*overscroll-behavior:auto/);
 assert.match(css,/\.n1-immersive \.lab-station-main \.lab-zoom-viewport\{overscroll-behavior:auto/);
});
