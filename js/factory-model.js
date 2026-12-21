/* Demostración independiente: reutiliza el proceso normal, sin cargar Storage ni Carrera. */
Miki.FactoryDemo=(()=>{
 function create(){return {process:Miki.Sorting.create(),playing:false,started:false,dwell:0,nextType:'low'}}
 function toggle(d){d.playing=!d.playing;if(d.playing&&!d.started){Miki.Sorting.start(d.process);d.started=true}return d.playing}
 function advance(d,dt){if(!d.playing||!Number.isFinite(dt)||dt<=0)return;Miki.Sorting.advance(d.process,Math.min(dt,.1));if(d.process.stage==='E7'){d.dwell+=Math.min(dt,.1);if(d.dwell>=1.8){Miki.Sorting.load(d.process,d.nextType);d.nextType=d.nextType==='high'?'low':'high';Miki.Sorting.start(d.process);d.dwell=0}}}
 function snapshot(d){return {...Miki.Sorting.snapshot(d.process),playing:d.playing,started:d.started}}
 function pose(v){return {boxX:380+v.position*1390,boxY:390+v.boxExit*220,boxHeight:v.boxType==='high'?78:42,rodLength:40+v.cylinder*220,pusherY:330+v.cylinder*220,boxVisible:v.stage!=='E7'}}
 return {create,toggle,advance,snapshot,pose};
})();
