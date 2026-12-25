const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),ctx=vm.createContext({Miki:{}});
vm.runInContext(read('js/factory-scene.js'),ctx);
const S=ctx.Miki.FactoryScene;
const parts=s=>[...s.matchAll(/data-component="([^"]+)"/g)].map(m=>m[1]).sort();
test('N2 shows only its actual components, retains sensor and animation hooks',()=>{
 const s=S.sensorStation();
 assert.deepEqual(parts(s),['PLC','QS2','F3','K1','W1','CV-01','M1','B1'].sort());
 for(const id of ['beltpat2','sensorCrate','sensorLed','sensorBeam','sensorMotorIndicator','sensorStatusOnPlant'])assert.ok(s.includes('id="'+id+'"'));
});
test('N3/N4 share machinery and only N4 has F2, with unique SVG definitions across all five levels',()=>{
 const common=['PLC','F4','K1','K2','W2','CV-01','CV-02','M1','M2','B2','B3'];
 assert.deepEqual(parts(S.transferStation(3)),[...common,'QS3'].sort());
 assert.deepEqual(parts(S.transferStation(4)),[...common,'QS4','F2'].sort());
 const all=[S.motorStation(),S.sensorStation(),S.transferStation(3),S.transferStation(4),S.svg()],seen=new Set();
 for(const svg of all){
  const ids=new Set([...svg.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]));
  for(const id of ids){assert.ok(!seen.has(id),id);seen.add(id)}
  for(const m of svg.matchAll(/url\(#([^)]+)\)/g))assert.ok(ids.has(m[1]),m[1]);
 }
});
test('Transfer visual coordinates follow the physical B2 and B3 detection positions',()=>{
 for(const level of [3,4]){
  assert.equal(S.transferPosition(level===3?.45:.43,level),844);
  assert.equal(S.transferPosition(.9,level),1184);
  let prev=-Infinity;
  for(let i=0;i<=100;i++){const x=S.transferPosition(i/100,level);assert.ok(x>=prev);prev=x}
 }
});
test('Transfer presentation separates actual motor motion and sensor detection from PLC bits',()=>{
 const nodes=new Map();
 function mock(){return {attrs:{},classList:{toggle(k,v){this[k]=v}},setAttribute(k,v){this.attrs[k]=v},querySelector(k){if(!nodes.has(k))nodes.set(k,mock());return nodes.get(k)}}}
 vm.runInContext(read('js/transfer-plant.js'),ctx);
 const svg=mock(),view={main:svg,clone:svg,level:3,miniMotor:{dataset:{}},miniSecond:{dataset:{}},miniThird:{},mainCard:{panel:{}},miniCard:{panel:{}}};
 ctx.Miki.TransferPlant.update(view,{position:.45,motor1:true,motor2:false,q1:true,q2:true,b2detect:true,b2input:false,b3detect:false,b3input:true,alarm:true});
 assert.equal(nodes.get('[data-belt="1"]').classList['transfer-running'],true);
 assert.equal(nodes.get('[data-belt="2"]').classList['transfer-running'],false);
 assert.equal(nodes.get('[data-led="q2"]').classList['led-on'],true);
 assert.equal(nodes.get('[data-led="B2"]').attrs.fill,'#43d3a5');
 assert.equal(nodes.get('[data-led="b2input"]').classList['led-on'],false);
 assert.equal(nodes.get('[data-led="b3input"]').classList['led-on'],true);
 assert.equal(nodes.get('[data-led="B3"]').attrs.fill,'#657a89');
 assert.equal(svg.classList['has-alarm'],true);
});
