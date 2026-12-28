const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const f of ['storage','intervention','simulation','measurements'])require('../js/'+f+'.js');
require('../levels/level-01.js');require('../js/schematics.js');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
test('N1: two sheets retain the existing probe keys, with shared L+ and 0 V',()=>{
 const svg=Miki.Schematics.svg(1);
 const control=svg.split('<g data-sheet="control">')[1].split('<g data-sheet="power">')[0];
 const power=svg.split('<g data-sheet="power">')[1];
 const keys=s=>[...s.matchAll(/data-point="([^"]+)"/g)].map(m=>m[1]).sort();
 assert.deepEqual(keys(control),['local','q','s0in','s0out','start','supply','zero']);
 assert.deepEqual(keys(power),['f2in','f2out','k1out','local','motor','zero']);
 assert.deepEqual([...new Set([...keys(control),...keys(power)])].sort(),Object.keys(Miki.levels[1].points).sort());
 assert.match(control,/data-isolator/);assert.match(control,/data-component="K1"/);assert.match(power,/data-component="K1"/);
});
test('N1: the immersive dock and selection bridge are scoped and keep the original controls',()=>{
 assert.match(read('js/level-workspace.js'),/if\(level===1\)\{\s*const shell=layout.shell; shell.classList.add\('n1-immersive'\)/);
 assert.match(read('js/level-workspace.js'),/setTools\(false\)/);
 assert.match(read('js/plant.js'),/view\.renderer3d\?\.select\(component\.dataset\.component\)/);
 assert.match(read('js/motor-3d.js'),/function select\(id\)/);
 assert.match(read('js/diagnostic-desk.js'),/setSheet\(point\.closest\('\[data-sheet\]'\)/);
});
