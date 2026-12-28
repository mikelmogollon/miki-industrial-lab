const {test}=require('node:test'),assert=require('node:assert/strict');
for(const f of ['storage','intervention','simulation','measurements','motor-3d'])require('../js/'+f+'.js');
require('../levels/level-01.js');
const {meterReading:R,testTerminals}=Miki.Motor3D,S=Miki.Simulation,M=Miki.Measurements;
test('Multimeter: missing probes, OFF, unmodelled modes, invalid nodes and overload cannot register',()=>{
 const nodes={supply:24,zero:0};
 for(const [mode,range,red,black] of [['dc','auto',null,'zero'],['dc','auto','supply',null],['dc','auto','PE','zero'],['dc','auto','local','zero'],['off','auto','supply','zero'],['ohm','auto','supply','zero'],['continuity','auto','supply','zero'],['ac','auto','supply','zero'],['amp','auto','supply','zero'],['dc','20','supply','zero'],['dc','20','zero','supply']]){
  assert.equal(R(mode,range,red,black,nodes).recordable,false);
 }
 assert.equal(R('dc','20','supply','zero',nodes).display,'OL');
 assert.equal(R('dc','200','supply','zero',nodes).display,'24.0');
 assert.equal(R('dc','auto','zero','supply',nodes).display,'-24.0');
 assert.equal(R('dc','20','zero','zero',nodes).display,'0.0');
});
for(const fault of ['stop','fuse','coil'])test('Multimeter '+fault+': live reading equals original model for every pair, without evidence',()=>{
 const s=S.create(1,fault);
 for(const action of [null,'start','stop','isolate','isolate']){
  if(action)S.action(s,action);
  const nodes=S.snapshot(s).nodes;
  for(const a of testTerminals)for(const b of testTerminals){
   const r=R('dc','auto',a.key,b.key,nodes);assert.equal(r.recordable,true);
   assert.equal(r.value,M.value(s,a.key,b.key));
  }
  assert.equal(s.measurements.length,0);
 }
 const n=M.take(s,'supply','zero');assert.equal(n.volts,24);assert.equal(s.measurements.length,1);
});
