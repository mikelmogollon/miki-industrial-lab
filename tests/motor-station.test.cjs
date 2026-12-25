const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),read=name=>fs.readFileSync(path.join(root,name),'utf8'),ctx=vm.createContext({Miki:{}});
for(const f of ['factory-scene','factory-camera'])vm.runInContext(read('js/'+f+'.js'),ctx);
const {FactoryScene:S,FactoryCamera:C}=ctx.Miki;
test('The N1 scene only contains equipment from the single-motor station and uses unique references',()=>{
 const svg=S.motorStation(),parts=[...svg.matchAll(/data-component="([^"]+)"/g)].map(m=>m[1]),ids=[...svg.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 assert.deepEqual(parts.sort(),['CV-01','F2','K1','M1','PLC','QS1','S0'].sort());
 assert.equal(ids.length,new Set(ids).size);
 for(const id of ['movingCrate','machineStatus','motorLed'])assert.ok(ids.includes(id));
 for(const m of svg.matchAll(/url\(#([^)]+)\)/g))assert.ok(ids.includes(m[1]),m[1]);
 const fullIds=new Set([...S.svg().matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]));
 assert.ok(ids.every(id=>!fullIds.has(id)),'N1 and N5 coexist in the same page');
 for(const bit of ['input','start','output']){assert.match(svg,new RegExp('data-label="'+bit+'"'));assert.match(svg,new RegExp('data-led="'+bit+'"'))}
});
test('N1 camera uses the same bounded mechanics with specific dimensions',()=>{
 const c=C.create({width:720,height:420,margin:25});
 assert.deepEqual([c.rect.x,c.rect.y,c.rect.w,c.rect.h],[0,0,720,420]);
 assert.equal(c.fit([10,40,300,365]),true);c.zoom(1.25);
 assert.equal(c.rect.w,240);assert.equal(c.rect.h,292);
 c.pan(1e6,-1e6);assert.equal(c.rect.x,505);assert.equal(c.rect.y,-25);
 c.fit([0,0,720,420]);assert.deepEqual([c.rect.x,c.rect.y,c.rect.w,c.rect.h],[0,0,720,420]);
 const full=C.create();assert.equal(full.rect.w,1980);assert.equal(full.rect.h,860);
});
test('The N1 presentation is selected only at level 1 and follows real motor state, not the PLC command',()=>{
 const source=read('js/plant.js');assert.match(source,/if\(l===1\)return Miki\.FactoryScene\.motorStation\(\)/);
 assert.match(source,/if\(level===1\)\{host\.classList\.add\('motor-station-host'\);mountMotorCamera/);
 assert.match(source,/data-component="CV-01"\]\x27\)\.classList\.toggle\('is-running',v\.motor\)/);
 assert.doesNotMatch(source,/Miki\.Simulation\.|Miki\.Progression\.|Miki\.Storage\./);
});
