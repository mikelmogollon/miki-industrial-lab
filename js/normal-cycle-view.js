/* Vista del ciclo sano. Comparte el renderizador de la instalación. */
(()=>{
  const $=id=>document.getElementById(id);
  const cycle=Miki.NormalCycle;
  const factory=Miki.FactoryExplorer.mount({exercise:true,initialView:'general'});
  const svg=$('factorySvg');
  let session=cycle.create();
  let frameTime=performance.now();
  const write=(id,value)=>{const node=$(id);if(node.textContent!==value)node.textContent=value};
  const fields=[['b2','B2 / I0.3'],['b3','B3 / I0.4'],['b4','B4 / I0.5'],['b5','B5 / I0.6'],['a0','a0 / I0.7'],['a1','a1 / I1.0'],
    ['q1','M1 / Q0.0'],['q2','M2 / Q0.1'],['y1','Y1 / Q0.2']];
  const cells=fields.map(([key,label])=>{
    const row=document.createElement('div'),name=document.createElement('dt'),bit=document.createElement('dd');
    name.textContent=label;row.append(name,bit);$('normalSignals').append(row);
    return {key,bit};
  });
  function render(){
    const v=cycle.view(session);
    factory.render(v);
    svg.classList.toggle('demo-paused',!v.playing);
    write('normalStage',v.phase);
    write('normalProcess',Miki.InstallationLesson.process(v));
    write('normalCondition',v.nextTransition?v.nextTransition.id+' → '+v.nextTransition.to+' · '+v.nextTransition.label:'Ciclo finalizado');
    write('normalArrival',v.arrived?'Transición anterior: '+v.arrived.id+' · '+v.arrived.label:'');
    write('normalActuator','A1 '+Math.round(v.cylinder*100)+' % · EV1 '+v.valve+' · P5 '+v.pressure.toFixed(1)+' bar');
    write('normalTimer','TON · IN '+Number(v.timer.IN)+' · ET '+v.timer.ET.toFixed(2)+' / '+v.timer.PT.toFixed(2)+' s');
    write('normalResult',v.stage==='E7'?(v.diverted?'Caja desviada a la salida lateral.':'Caja contabilizada en la salida principal.'):'');
    for(const {key,bit} of cells){
      const value=String(Number(v[key]));
      if(bit.textContent!==value)bit.textContent=value;
      bit.dataset.on=value;
    }
    const end=v.stage==='E7'||v.stage==='EA';
    $('normalPlay').disabled=v.playing||end;
    $('normalPause').disabled=!v.playing;
    $('normalStep').disabled=end;
  }
  function reset(){
    session=cycle.create($('normalBox').value);
    frameTime=performance.now();
    render();
  }
  $('normalBox').onchange=reset;
  $('normalRepeat').onclick=reset;
  $('normalPlay').onclick=()=>{cycle.play(session);frameTime=performance.now();render()};
  $('normalPause').onclick=()=>{cycle.pause(session);render()};
  $('normalStep').onclick=()=>{cycle.step(session);frameTime=performance.now();render()};
  document.addEventListener('visibilitychange',()=>{frameTime=performance.now()});
  function frame(now){
    const previous=frameTime;
    frameTime=now;
    if(session.playing){cycle.advance(session,(now-previous)/1000);render()}
    requestAnimationFrame(frame);
  }
  render();
  requestAnimationFrame(frame);
})();
