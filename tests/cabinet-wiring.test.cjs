const {test}=require('node:test'),assert=require('node:assert/strict');
for(const f of ['storage','intervention','simulation','measurements'])require('../js/'+f+'.js');
for(let n=1;n<=5;n++)require('../levels/level-0'+n+'.js');
require('../js/schematics.js');require('../js/industrial-3d.js');
for(const n of [2,3,4,5])test('N'+n+' sheets and cabinet reference the same simulated nodes',()=>{
 const svg=Miki.Schematics.svg(n),keys=[...svg.matchAll(/data-point="([^"]+)"/g)].map(m=>m[1]),plan=Miki.Industrial3D.terminalPlan(n);
 assert.deepEqual([...new Set(keys)].sort(),Object.keys(Miki.levels[n].points).sort());
 assert.deepEqual(plan.map(t=>t.key).sort(),Object.keys(Miki.levels[n].points).sort());
 assert.equal(new Set(plan.map(t=>t.ref)).size,plan.length);
 for(const sheet of ['control','power'])assert.match(svg,new RegExp('data-sheet="'+sheet+'"'));
 const control=svg.split('data-sheet="power"')[0],power=svg.split('data-sheet="power"')[1];assert.match(control,/A1/);assert.match(control,/A2/);assert.match(power,/13/);assert.match(power,/14/);
 for(const id of ['PS1','PLC',...Miki.Industrial3D.configs[n].devices])for(const [,key] of Miki.Industrial3D.equipmentPorts(n,id))if(key)assert.ok(Object.hasOwn(Miki.levels[n].points,key),key);
});
for(const fault of ['power','align','wire'])test('N2 '+fault+' stop and restart preserve independent sensor and original fault',()=>{
 const s=Miki.Simulation.create(2,fault),sim=Miki.Simulation;
 assert.equal(sim.snapshot(s).motor,true);const initial=sim.snapshot(s).nodes.brown;
 sim.action(s,'stop');sim.action(s,'releaseStop');assert.equal(sim.snapshot(s).motor,false);assert.equal(sim.snapshot(s).nodes.motor,0);assert.equal(sim.snapshot(s).nodes.brown,initial);
 sim.action(s,'box',true);assert.equal(sim.snapshot(s).motor,false);assert.equal(sim.snapshot(s).input,false);
 sim.action(s,'start');sim.action(s,'releaseStart');assert.equal(sim.snapshot(s).motor,true);assert.equal(sim.snapshot(s).nodes.motor,24);
 sim.action(s,'isolate');assert.equal(sim.snapshot(s).motor,false);sim.action(s,'isolate');assert.equal(sim.snapshot(s).motor,false);assert.equal(sim.snapshot(s).nodes.brown,initial);assert.equal(s.fault,fault);
});
test('N5 no invented motor branch measurements',()=>{
 for(const id of ['K1','K2'])for(const [ref,key] of Miki.Industrial3D.equipmentPorts(5,id))if(['13','14'].includes(ref))assert.equal(key,null);
 assert.doesNotMatch(Miki.Schematics.svg(5),/data-point="(?:f4out|m2|k2out)"/);
});
