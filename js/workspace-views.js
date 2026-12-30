/* Presentation only: live DOM, zoom and panel sizes; no simulator state is mutated. */
Miki.WorkspaceViews = (() => {
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  const bounds={plant:[240,900],tools:[420,1200]};
  const panelHeight=(name,n)=>Math.round(clamp(n,...bounds[name]));
  const names={sortingScheme:'Eléctrico',sortingPneumatic:'Neumático',sortingPlc:'PLC',sortingGrafcet:'GRAFCET',sortingHistory:'Registro',sortingDiagnose:'Diagnóstico y procedimiento'};
  const diagramNames={sortingScheme:'Esquema eléctrico',sortingPneumatic:'Esquema neumático',sortingGrafcet:'GRAFCET'};
  const diagramTools={sortingScheme:'Multímetro y procedimiento',sortingPneumatic:'Manómetro y componentes',sortingGrafcet:'Estado, TON y detalle'};
  // Width is relative to the visible viewport. Fit all respects the aspect ratio.
  function diagramWidth({width,height,ratio,mode,percent}) {
    if(width<=0||height<=0)return 0;
    return Math.max(1,Math.floor(mode==='fit'&&ratio>0?Math.min(width,height*ratio):width*percent/100));
  }
  function scrollAnchor({scrollLeft,scrollTop,scrollWidth,scrollHeight,clientWidth,clientHeight}) {
    return {x:(scrollLeft+clientWidth/2)/Math.max(1,scrollWidth),y:(scrollTop+clientHeight/2)/Math.max(1,scrollHeight)};
  }
  function restoreAnchor(view,anchor) {
    view.scrollLeft=clamp(anchor.x*view.scrollWidth-view.clientWidth/2,0,Math.max(0,view.scrollWidth-view.clientWidth));
    view.scrollTop=clamp(anchor.y*view.scrollHeight-view.clientHeight/2,0,Math.max(0,view.scrollHeight-view.clientHeight));
  }
  function mount(layout, options={}) {
    const ids=options.ids||{scheme:'sortingScheme',pneumatic:'sortingPneumatic',grafcet:'sortingGrafcet',plc:'sortingPlc',logTab:'sortingHistory',diagnose:'sortingDiagnose'};
    const names=Object.fromEntries([[ids.scheme,'Eléctrico'],[ids.pneumatic,'Neumático'],[ids.grafcet,'GRAFCET'],[ids.plc,'PLC'],[ids.logTab,'Registro'],[ids.diagnose,'Diagnóstico y procedimiento']].filter(([id])=>id));
    const diagramNames=Object.fromEntries([[ids.scheme,'Esquema eléctrico'],[ids.pneumatic,'Esquema neumático'],[ids.grafcet,'GRAFCET']].filter(([id])=>id));
    const diagramTools={[ids.scheme]:'Multímetro y procedimiento',[ids.pneumatic]:'Manómetro y componentes',[ids.grafcet]:'Estado, TON y detalle'};
    const legacyMode=Boolean(options.ids);
    const {shell,main,navigation,plant,rail,toolArea,diagnostic,side,footer}=layout;
    shell.classList.add('lab-views-ready');
    const byId=id=>document.getElementById(id);
    const el=(tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text)node.textContent=text;return node};
    const button=(label,action,cls='lab-view-btn')=>{const b=el('button',cls,label);b.type='button';b.onclick=action;return b};
    const title=el('div','lab-plant-heading');
    const state=el('span','lab-machine-state','Estación preparada');state.setAttribute('role','status');
    const plantOpen=button('⛶ Ampliar fábrica',()=>open('plant'));
    plantOpen.setAttribute('aria-haspopup','dialog');
    title.append(el('h2','', 'Fábrica interactiva'),state,plantOpen);
    (plant.querySelector('.factory-main')||plant).prepend(title);

    const toolbar=el('div','lab-tool-toolbar');toolbar.setAttribute('role','group');toolbar.setAttribute('aria-label','Visualización de la herramienta');
    const toolName=el('strong','lab-tool-name','Eléctrico');
    const scale=el('output','lab-zoom-value','100 %');scale.setAttribute('aria-label','Zoom actual');
    const minus=button('−',()=>changeZoom(-1));minus.setAttribute('aria-label','Reducir zoom');
    const plus=button('+',()=>changeZoom(1));plus.setAttribute('aria-label','Aumentar zoom');
    const reset=button('100 %',()=>setZoom('manual',100));reset.title='Ajustar al ancho disponible';
    const fit=button('Encajar',()=>setZoom('fit',100));fit.title='Mostrar el gráfico o monitor completo en la vista';fit.setAttribute('aria-pressed','false');
    const pan=button('Mover',()=>togglePan());pan.setAttribute('aria-pressed','false');pan.title='Activa el arrastre del gráfico; desactívalo para seleccionar componentes';
    const zoomGroup=el('div','lab-zoom-controls');zoomGroup.append(minus,scale,plus,reset,fit,pan);
    const toolOpen=button('⛶ Ampliar vista',()=>open('tools'));toolOpen.setAttribute('aria-haspopup','dialog');
    const diagramOpen=button('⛶ Solo esquema',()=>open('diagram'),'lab-view-btn lab-diagram-open');
    diagramOpen.setAttribute('aria-haspopup','dialog');diagramOpen.title='Visor exclusivo del dibujo técnico';
    toolbar.append(toolName,zoomGroup,toolOpen,diagramOpen);rail.after(toolbar);
    // Keep the existing electrical controls for the other levels. In this pilot
    // the shared toolbar replaces the old zoom/expand controls, not the probes.
    const legacy=byId(ids.scheme).querySelector('.desk-zoom');if(legacy)legacy.hidden=true;
    const oldExpand=byId(ids.scheme).querySelector('.benchTools > button[aria-expanded]');if(oldExpand)oldExpand.hidden=true;
    const scheme=byId(ids.scheme);
    const schemeControls=el('div','lab-scheme-controls');
    const how=scheme.querySelector('.installation-how'),relations=scheme.querySelector('.schematic-relations');
    const probes=scheme.querySelector('.probeToggle'),zones=scheme.querySelector('.desk-zones');
    scheme.querySelector('.circuit-scroll').before(schemeControls);
    for(const node of [probes,zones,how,relations])if(node)schemeControls.append(node);
    // The existing explanatory note is still available, in the contextual help.
    const note=scheme.querySelector(':scope > .note');if(how&&note)how.append(note);
    if(legacyMode&&note&&!how){const detail=el('details','lab-legacy-scheme-note');detail.append(el('summary','','Notas del esquema'),note);schemeControls.append(detail);}
    const locationNote=scheme.querySelector('.desk-location-note');if(locationNote)schemeControls.after(locationNote);

    function handle(name,after,target) {
      const bar=el('div','lab-panel-resizer');bar.dataset.panel=name;bar.tabIndex=0;bar.setAttribute('role','separator');
      bar.setAttribute('aria-orientation','horizontal');bar.setAttribute('aria-label',name==='plant'?'Altura de la fábrica':'Altura de las herramientas');
      bar.setAttribute('aria-valuemin',bounds[name][0]);bar.setAttribute('aria-valuemax',bounds[name][1]);
      bar.append(el('span','lab-grip','━━━━'),el('span','lab-resize-label',name==='plant'?'Ajustar altura de fábrica':'Ajustar altura de herramientas'));
      const value=()=>panelHeight(name,target.getBoundingClientRect().height);
      const update=()=>bar.setAttribute('aria-valuenow',value());
      function resize(n){const h=panelHeight(name,n);shell.style.setProperty('--lab-'+name+'-height',h+'px');bar.setAttribute('aria-valuenow',h);scheduleZoom()}
      let drag;
      bar.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();drag={id:e.pointerId,y:e.clientY,h:value()};bar.setPointerCapture(e.pointerId);bar.classList.add('is-dragging')});
      bar.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId)resize(drag.h+e.clientY-drag.y)});
      const stop=e=>{if(drag?.id===e.pointerId){drag=null;bar.classList.remove('is-dragging')}};
      bar.addEventListener('pointerup',stop);bar.addEventListener('pointercancel',stop);bar.addEventListener('lostpointercapture',stop);
      bar.addEventListener('keydown',e=>{let h=value();if(e.key==='ArrowDown')h+=32;else if(e.key==='ArrowUp')h-=32;else if(e.key==='Home')h=bounds[name][0];else if(e.key==='End')h=bounds[name][1];else return;e.preventDefault();resize(h)});
      after.after(bar);requestAnimationFrame(update);return update;
    }
    const measures=[];
    // Each panel has its own handle; increasing one never squeezes the other.
    measures.push(handle('plant',plant,plant),handle('tools',toolArea,toolArea));

    const views=new Map();let activeName=ids.scheme,frame=0;
    function surface(name,selector,contentSelector,kind='diagram') {
      if(!name)return;
      const panel=byId(name);if(!panel)return;
      const viewport=selector?panel.querySelector(selector):panel;
      if(!viewport)return;
      let content;
      if(kind==='monitor'){
        content=el('div','lab-zoom-content');content.append(...viewport.childNodes);viewport.append(content);
      }else content=viewport.querySelector(contentSelector);
      if(!content)return;
      viewport.classList.add('lab-zoom-viewport');content.classList.add('lab-zoom-target');
      if(kind==='diagram'){viewport.tabIndex=0;viewport.setAttribute('aria-label',names[name]+' · área desplazable')}
      const ratio=kind==='diagram'?(()=>{const v=content.getAttribute('viewBox')?.trim().split(/\s+|,/).map(Number);return v?.[2]>0&&v?.[3]>0?v[2]/v[3]:1})():1;
      const view={viewport,content,kind,ratio,mode:options.level===1&&kind==='diagram'?'fit':'manual',percent:100,effective:100,moving:false};views.set(name,view);
      if(kind==='diagram')mountPan(view);
    }
    surface(ids.scheme,'.circuit-scroll','svg');document.getElementById(ids.scheme)?.addEventListener('miki-sheet-change',scheduleZoom);
    surface(ids.pneumatic,'.pneumatic-scroll','svg');
    surface(ids.grafcet,'.grafcet-drawing','svg');
    surface(ids.plc,null,null,'monitor');
    function mountPan(view){
      const target=view.viewport;let drag=null;
      target.addEventListener('pointerdown',e=>{if(!view.moving||e.button!==0)return;e.preventDefault();e.stopPropagation();drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:target.scrollLeft,top:target.scrollTop};target.setPointerCapture(e.pointerId);target.classList.add('is-dragging')},true);
      target.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;e.preventDefault();target.scrollLeft=drag.left+drag.x-e.clientX;target.scrollTop=drag.top+drag.y-e.clientY},true);
      const stop=e=>{if(drag?.id===e.pointerId){drag=null;target.classList.remove('is-dragging')}};
      target.addEventListener('pointerup',stop,true);target.addEventListener('pointercancel',stop,true);target.addEventListener('lostpointercapture',stop,true);
      target.addEventListener('click',e=>{if(view.moving){e.preventDefault();e.stopImmediatePropagation()}},true);
    }
    function current(){return views.get(activeName)}
    function applyZoom(preserve=true){
      const view=current();if(!view)return;
      const {viewport,content,kind}=view;const vb=content.getAttribute('viewBox')?.trim().split(/\s+|,/).map(Number),ratio=vb?.[2]>0&&vb?.[3]>0?vb[2]/vb[3]:view.ratio;
      const css=getComputedStyle(viewport),w=viewport.clientWidth-parseFloat(css.paddingLeft||0)-parseFloat(css.paddingRight||0),h=viewport.clientHeight-parseFloat(css.paddingTop||0)-parseFloat(css.paddingBottom||0);
      if(w<=0||h<=0)return;
      const anchor=preserve?scrollAnchor(viewport):null;
      if(kind==='diagram'){
        const px=diagramWidth({width:w,height:h,ratio,mode:view.mode,percent:view.percent});
        content.style.width=px+'px';view.effective=px/w*100;
      }else{
        content.style.width=Math.floor(w)+'px';
        const p=view.mode==='fit'?Math.min(100,h/Math.max(1,content.scrollHeight)*100):view.percent;
        content.style.zoom=String(p/100);view.effective=p;
      }
      if(anchor)restoreAnchor(viewport,anchor);
      scale.textContent=Math.round(view.effective)+' %';fit.setAttribute('aria-pressed',String(view.mode==='fit'));
      pan.setAttribute('aria-pressed',String(view.moving));minus.disabled=view.effective<=10;plus.disabled=view.effective>=300;
    }
    function scheduleZoom(){cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>applyZoom())}
    function setZoom(mode,percent){const view=current();if(!view)return;view.mode=mode;view.percent=clamp(percent,10,300);applyZoom()}
    function changeZoom(direction){const view=current();if(view)setZoom('manual',Math.round(view.effective*(direction>0?1.25:.8)))}
    function togglePan(){const view=current();if(!view||view.kind!=='diagram')return;view.moving=!view.moving;view.viewport.classList.toggle('lab-pan',view.moving);pan.setAttribute('aria-pressed',String(view.moving))}
    function setTool(name){
      activeName=name;toolName.textContent=names[name]||'Herramienta';zoomGroup.hidden=!current();pan.hidden=current()?.kind!=='diagram';
      diagramOpen.hidden=!diagramNames[name];
      diagramOpen.setAttribute('aria-label','Ampliar solo '+(diagramNames[name]||'esquema'));
      if(dialog.open&&dialog.dataset.view==='diagram'&&diagramSession?.name!==name)configure('tools');
      if(dialog.open&&dialog.dataset.view==='tools')focusTitle.textContent=names[name]||'Herramienta';
      scheduleZoom();
    }

    // A native modal occupies the viewport and hosts the ORIGINAL nodes. The
    // browser handles focus containment and Escape. Restore their exact positions.
    const dialog=el('dialog','lab-focus-dialog');dialog.setAttribute('aria-labelledby',options.level?'labFocusTitle'+options.level:'labFocusTitle');
    const focusHeader=el('header','lab-focus-header'),focusTitle=el('h2','','Vista ampliada');focusTitle.id=options.level?'labFocusTitle'+options.level:'labFocusTitle';
    const focusState=el('span','lab-machine-state','Estación preparada');focusState.hidden=true;
    const showSideButton=button('Mostrar incidencia',()=>showSide(dialog.dataset.side!=='open'));
    const showDiagramTools=button('Mostrar instrumentos',()=>diagramDetails(dialog.dataset.details!=='open'));
    showDiagramTools.hidden=true;
    const closeButton=button('× Volver al puesto',()=>close(),'lab-view-btn lab-return');closeButton.autofocus=true;
    focusHeader.append(focusTitle,focusState,showSideButton,showDiagramTools,closeButton);
    const focusControls=el('div','lab-focus-controls'),focusBody=el('div','lab-focus-body'),focusContent=el('div','lab-focus-content'),focusSide=el('div','lab-focus-side'),focusFooter=el('div','lab-focus-footer');
    focusBody.append(focusContent,focusSide);dialog.append(focusHeader,focusControls,focusBody,focusFooter);shell.append(dialog);
    let moved=[],opener,page,diagramSession,diagramAside;
    function move(node,parent){const anchor=document.createComment('lab-view-position');node.before(anchor);moved.push({node,anchor});parent.append(node)}
    function restoreNodes(){for(const {node,anchor} of moved)anchor.replaceWith(node);moved=[]}
    function showSide(on){dialog.dataset.side=on?'open':'closed';showSideButton.textContent=on?'Ocultar incidencia':'Mostrar incidencia';showSideButton.setAttribute('aria-expanded',String(on));scheduleZoom()}
    function diagramDetails(on){
      dialog.dataset.details=on?'open':'closed';
      showDiagramTools.textContent=(on?'Ocultar · ':'Mostrar · ')+(diagramTools[activeName]||'Detalle');
      showDiagramTools.setAttribute('aria-expanded',String(on));scheduleZoom();
    }
    function startDiagram(){
      const view=current(),panel=byId(activeName);
      diagramSession={name:activeName,mode:view.mode,percent:view.percent,moving:view.moving,anchor:scrollAnchor(view.viewport)};
      view.mode='fit';view.percent=100;view.moving=false;view.viewport.classList.remove('lab-pan');
      // Reuse the live diagram in its own panel: no clone, no new simulation.
      if(activeName===ids.scheme){
        diagramAside=el('div','lab-diagram-extra');toolArea.querySelector('.desk-tools').append(diagramAside);
        for(const node of [how,relations,locationNote])if(node)move(node,diagramAside);
      }else if(activeName===ids.pneumatic){
        diagramAside=el('div','lab-diagram-extra');toolArea.querySelector('.desk-tools').append(diagramAside);
        for(const node of [...panel.children])if(node!==view.viewport)move(node,diagramAside);
      }else{
        const monitor=panel.querySelector('.grafcet-monitor'),layout=panel.querySelector('.grafcet-layout');
        diagramAside=el('aside','lab-diagram-grafcet-detail');diagramAside.setAttribute('aria-label','Detalle, temporizador y señales');monitor.append(diagramAside);
        for(const node of [...monitor.children])if(node!==layout&&node!==diagramAside)move(node,diagramAside);
        for(const node of [...layout.children])if(node!==view.viewport)move(node,diagramAside);
        for(const node of [...panel.children])if(node!==monitor)move(node,diagramAside);
      }
      diagramDetails(false);
    }
    function finishDiagram(){
      if(!diagramSession)return;
      const saved=diagramSession,v=views.get(saved.name);diagramSession=null;
      diagramAside?.remove();diagramAside=null;
      v.mode=saved.mode;v.percent=saved.percent;v.moving=saved.moving;
      v.viewport.classList.toggle('lab-pan',v.moving);
      requestAnimationFrame(()=>{if(activeName===saved.name){applyZoom(false);restoreAnchor(v.viewport,saved.anchor)}});
    }
    function configure(target){
      restoreNodes();finishDiagram();
      if(target==='diagram'&&!diagramNames[activeName])target='tools';
      dialog.dataset.view=target;dialog.dataset.diagram=activeName;dialog.dataset.kind=activeName===ids.grafcet?'grafcet':activeName===ids.pneumatic?'pneumatic':'electrical';
      focusTitle.textContent=target==='plant'?'Fábrica interactiva':target==='diagram'?diagramNames[activeName]:names[activeName]||'Herramienta';
      focusState.hidden=showDiagramTools.hidden=target!=='diagram';showSideButton.hidden=target==='diagram';
      if(target==='diagram'){
        move(toolArea,focusContent);showSide(false);startDiagram();
      }else{
        move(navigation,focusControls);move(target==='plant'?plant:toolArea,focusContent);move(side,focusSide);move(footer,focusFooter);
        showSide(target==='plant'&&!matchMedia('(max-width:799px)').matches);
      }
      scheduleZoom();
    }
    function open(target){
      if(dialog.open){if(dialog.dataset.view!==target){configure(target);closeButton.focus({preventScroll:true})}return}
      opener=document.activeElement;page={x:window.scrollX,y:window.scrollY};configure(target);dialog.showModal();document.body.classList.add('lab-focus-open');closeButton.focus({preventScroll:true});scheduleZoom();
    }
    function finishClose(){if(!moved.length)return;restoreNodes();finishDiagram();document.body.classList.remove('lab-focus-open');window.scrollTo({left:page.x,top:page.y,behavior:'instant'});opener?.focus({preventScroll:true});measures.forEach(fn=>fn());scheduleZoom()}
    function close(){if(dialog.open)dialog.close();finishClose()}
    dialog.addEventListener('cancel',e=>{e.preventDefault();close()});dialog.addEventListener('close',()=>{if(!dialog.open)finishClose()});
    const sync=()=>{if(!dialog.open){measures.forEach(fn=>fn());shell.style.setProperty('--lab-controls-height',navigation.getBoundingClientRect().height+'px')}scheduleZoom()};
    if(typeof ResizeObserver==='function'){const observer=new ResizeObserver(sync);for(const view of views.values())observer.observe(view.viewport);observer.observe(navigation)}
    window.addEventListener('resize',sync);
    function setState(v){const next=v.alarm?'alarm':(v.ticking||(legacyMode&&(v.motor||v.motor1||v.motor2)))?'running':'idle';if(state.dataset.state!==next){for(const node of [state,focusState]){node.dataset.state=next;node.textContent=next==='alarm'?'Alarma activa':next==='running'?'Ciclo en marcha':'Estación detenida'}}focusState.title=v.alarm||''}
    setTool(activeName);
    return {setTool,setState,open,close,reveal(target){if(!dialog.open)return false;open(target);return true},showComponent(){if(dialog.open&&dialog.dataset.view==='plant')showSide(true)}};
  }
  return {mount,panelHeight,diagramWidth,scrollAnchor,restoreAnchor,diagramNames};
})();
