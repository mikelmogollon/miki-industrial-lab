/* Contexto sano. Este controlador avanza exclusivamente la instancia Sorting que crea. */
Miki.NormalCycle = (() => {
  const engine=Miki.Sorting;
  const terminal = stage => stage==='E7'||stage==='EA';

  function create(type='high') {
    const process=engine.create();
    if(type==='low')engine.load(process,'low');
    return {process,playing:false};
  }

  function play(session) {
    const p=session.process;
    if(terminal(p.stage))return false;
    if(!p.run&&!engine.start(p))return false;
    session.playing=true;
    return true;
  }

  function pause(session) {
    session.playing=false;
  }

  function advance(session,dt) {
    if(!session.playing||!Number.isFinite(dt)||dt<=0)return;
    engine.advance(session.process,Math.min(dt,.1));
    if(terminal(session.process.stage))pause(session);
  }

  function step(session) {
    pause(session);
    const p=session.process;
    if(terminal(p.stage)||(!p.run&&!engine.start(p)))return false;
    const origin=p.stage;
    // El modelo distingue cada transición con resolución de 10 ms.
    for(let ticks=0;ticks<1000&&p.stage===origin;ticks++)engine.advance(p,.01);
    return p.stage!==origin;
  }

  function view(session) {
    const v=engine.snapshot(session.process);
    const candidates=v.grafcet.transitions.filter(t=>t.from===v.stage&&!['EA','E0'].includes(t.to));
    const next=candidates.find(t=>v.stage!=='E3'||t.to===(v.boxType==='high'?'E4':'E7'));
    const last=session.process.history.at(-1);
    return {...v,playing:session.playing,nextTransition:next,
      arrived:last&&last.from!==last.stage&&v.grafcet.transitions.find(t=>t.id===last.transition)};
  }

  return {create,play,pause,advance,step,view};
})();
