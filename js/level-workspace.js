/* Adapter for the original cases. It moves the already wired live DOM into
 * the shared workspace. The pilot retains its case-specific learning guide. */
Miki.LevelWorkspace=(()=>{
  const mounted=new Map(), $=id=>document.getElementById(id);
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n};
  function repairTarget(s){return s.level===1&&Miki.Intervention.canRepair(s)?({
    stop:'S0',fuse:'F2',coil:'K1'
  })[s.fault]||null:null}
  function mount(level){
    const root=$('level'+level+'Content'),i=Miki.UI.ids[level];
    const diagnostic=root.querySelector('.diagnostic-card'),rail=diagnostic.querySelector('.tabs');
    const host=root.querySelector('.plantHost'),plant=host.closest('.card'),brief=root.querySelector('aside.stack');
    const controls=level===5?$('sortingStartBtn').closest('.ctrl'):plant.querySelector('.ctrl'),workflow=$('workflow'+level),phases=root.querySelector('.incident-phases');
    const session=root.querySelector('.caseGuide'),navigation=el('section','lab-level-controls');
    const inspector=el('div','lab-level-inspector');
    const plantInspector=host.querySelector('.plant-inspect-controls'),plantInfo=host.querySelector('.plant-component-info');
    for(const node of [plantInspector,plantInfo,root.querySelector('.sorting-component-details')])if(node)inspector.append(node);
    // Only the sorting cases receive the full, shared factory model.
    const machineFlags=plant.querySelector('.transfer-sequence');
    const note=controls.nextElementSibling?.matches('p.note')?controls.nextElementSibling:plant.querySelector('.pad > p.note');
    let explorer=null;
    if(level===5){
      const factory=el('section','factory-main');
      factory.setAttribute('aria-label','Fábrica de clasificación');
      factory.innerHTML=Miki.FactoryWorkbench.scene;
      host.querySelector('.plant').hidden=true;
      const oldInfo=el('details','lab-sorting-relations');
      oldInfo.append(el('summary','','Conexiones y señales'),...inspector.children);
      const context=el('div','factory-workbench-inspector');
      context.innerHTML=Miki.FactoryWorkbench.inspector;
      inspector.append(context,oldInfo);
      plant.prepend(factory);
      plant.classList.add('lab-sorting-factory');navigation.classList.add('lab-sorting-controls');
      const technical=el('details','lab-sorting-status');
      technical.append(el('summary','','Indicadores adicionales'));
      const pad=plant.querySelector('.pad');
      // Keep every original live indicator accessible; only the old drawing is hidden.
      technical.append(host,$('operatingState5'),pad);
      inspector.append(technical);
    }
    const status= $('operatingState'+level);
    if(machineFlags)navigation.append(machineFlags);
    navigation.prepend(controls);navigation.append(session);
    plant.classList.add('lab-level-plant');rail.classList.add('lab-level-rail');
    host.querySelector('.plantZoom').hidden=true;
    host.querySelector('.plantHint').hidden=true;
    diagnostic.querySelector('.desk-open').hidden=true;
    // Keep case status and instrument/procedure elements; only the redundant title disappears.
    diagnostic.querySelector('.cardhead').classList.add('lab-level-diagnostic-status');
    const config={...i,pneumatic:level===5?'sortingPneumatic':undefined};
    const layout=Miki.WorkspaceLayout.mount({root,navigation,plant,rail,diagnostic,brief,inspector,progress:phases,
      onPhase(index){
        if(index===0){layout.revealPlant();return}
        Miki.UI.tab(level,i.diagnose);layout.revealTools();
        if(index>=2)workflow.scrollIntoView({block:'nearest'});
      }
    });
    layout.phaseButtons[3].lastChild.textContent='Verificar / completar';
    layout.shell.classList.add('lab-level-station');if(level<=4)layout.shell.classList.add('lab-motor-station');
    if(level>=2&&level<=4)host.addEventListener('miki-3d-select',()=>layout.revealComponent(true));
    host.querySelector('.plant').addEventListener('click',e=>{if(e.target.closest('[data-component]'))layout.revealComponent(true)});
    host.querySelector('.plant').addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)&&e.target.closest('[data-component]'))layout.revealComponent(true)});
    const views=Miki.WorkspaceViews.mount(layout,{ids:config,level});layout.connectViews(views);
    if(level<=4){const heading=plant.querySelector('.cardhead');const flag=heading.querySelector('.flag');if(flag)plant.querySelector('.lab-plant-heading').append(flag);heading.hidden=true;}
    if(level===1){
      const shell=layout.shell; shell.classList.add('n1-immersive');
      const toggle=(label,fn)=>{const b=el('button','btn n1-dock-toggle',label);b.type='button';b.onclick=fn;return b};
      const plantToggle=toggle('Vista de instalación',()=>setTools(false,true));
      const toolToggle=toggle('Vista de diagnóstico',()=>setTools(true,true));
      const sideToggle=toggle('Ocultar incidencia',()=>setSide(!shell.classList.contains('n1-side-open')));
      const sides={plant:matchMedia('(min-width:1050px)').matches,tools:false},heights={plant:{},tools:{}};
      let mode='plant';
      function setSide(on){sides[mode]=on;shell.classList.toggle('n1-side-open',on);sideToggle.textContent=on?'Ocultar incidencia':'Mostrar incidencia';sideToggle.setAttribute('aria-expanded',String(on))}
      function setTools(on,scroll=false){
        const next=on?'tools':'plant';
        if(next!==mode){
          for(const key of ['plant','tools']){const prop='--lab-'+key+'-height';heights[mode][prop]=shell.style.getPropertyValue(prop);if(heights[next][prop])shell.style.setProperty(prop,heights[next][prop]);else shell.style.removeProperty(prop)}
          mode=next;
        }
        shell.classList.toggle('n1-tools-open',on);toolToggle.setAttribute('aria-pressed',String(on));plantToggle.setAttribute('aria-pressed',String(!on));setSide(sides[mode]);
        if(scroll&&!shell.querySelector('.lab-focus-dialog[open]'))requestAnimationFrame(()=>plant.scrollIntoView({block:'start',behavior:'smooth'}));
      }
      setTools(false);
      const dock=el('div','n1-dock-controls'),modeGroup=el('div','n1-view-switch');
      modeGroup.setAttribute('role','group');modeGroup.setAttribute('aria-label','Distribución del puesto');
      modeGroup.append(plantToggle,toolToggle);dock.append(modeGroup,sideToggle);navigation.append(dock);
      rail.addEventListener('click',e=>{if(e.target.closest('button')){const wasClosed=mode==='plant';setTools(true);if(wasClosed&&!shell.querySelector('.lab-focus-dialog[open]'))requestAnimationFrame(()=>layout.toolArea.scrollIntoView({block:'start',behavior:'smooth'}))}});
      const revealTools=layout.revealTools;layout.revealTools=()=>{setTools(true);revealTools()};
      const revealPlant=layout.revealPlant;layout.revealPlant=()=>{setTools(false);revealPlant()};
      const revealComponent=layout.revealComponent;layout.revealComponent=(scroll=false)=>{setSide(true);revealComponent(scroll)};
      host.addEventListener('miki-3d-select',()=>layout.revealComponent(false));
      // Reuse the same live scheme, sheet selector, relations and point locator.
      host.addEventListener('miki-3d-scheme-request',e=>{
        const {relation,sheet,key}=e.detail;views.close();Miki.UI.tab(1,i.scheme);layout.revealTools();
        const scheme=$(i.scheme),select=scheme.querySelector('.schematic-relations select');
        if(sheet)scheme.dispatchEvent(new CustomEvent('n1-sheet-change',{detail:sheet}));
        if(select){select.value=relation;select.dispatchEvent(new Event('change',{bubbles:true}))}
        if(key)requestAnimationFrame(()=>Miki.DiagnosticDesk.locate(1,key,{persistent:true}));
      });
      // A replacement is merely another interface for the authorized original repair.
      host.addEventListener('miki-3d-repair-request',e=>{
        const state=mounted.get(1)?.last?.[0],target=state&&repairTarget(state);
        if(!state||!target||e.detail.component!==target)return;
        $(i.repair).click();e.detail.accepted=state.repaired;
      });
      // Log/diagnosis chosen by controls such as visual inspection should be visible.
      layout.showN1Tool=name=>{if(name!==i.scheme&&root.getClientRects().length&&!shell.querySelector('.lab-focus-dialog[open]'))setTools(true)};
      // Meter/diagnosis controls continue to be the original nodes; the dock is presentation only.
    }
    if(level===5)explorer=Miki.FactoryExplorer.mount({exercise:true,initialView:'general',onSelect(id){
      Miki.SortingUI.relate(root,id);layout.revealComponent(true);
    }});
    const tabLabels={[i.scheme]:'Eléctrico',[i.plc]:'PLC',[i.logTab]:'Registro',[i.diagnose]:'Diagnóstico',[i.grafcet]:'GRAFCET',[config.pneumatic]:'Neumático'};
    for(const b of rail.querySelectorAll('['+i.attr+']'))b.textContent=tabLabels[b.getAttribute(i.attr)]||b.textContent;
    const guide=el('details','lab-level-guide');guide.append(el('summary','','Guía del ejercicio'));
    if(note)guide.append(note);
    const objective=el('p','',Miki.levels[level].objective);guide.append(objective);
    brief.append(guide);
    // Empty structural containers left by the old layout have no visual role.
    for(const node of root.children)if(node!==layout.shell)node.classList.add('lab-level-unused');
    mounted.set(level,{layout,views,workflow,i,status,explorer,root});
  }
  function mountAll(){if(mounted.size)return;for(const level of Miki.Learning.availableLevels())mount(level);document.body.classList.add('lab-common-workspace');const detail=el('details','lab-level-career');detail.append(el('summary','','Carrera, progreso e historial'));const nav=document.querySelector('.courseNav');nav.before(detail);detail.append(nav,document.querySelector('.career'),document.querySelector('.learningMode'));const heading=document.querySelector('.title'),header=document.querySelector('.masthead');header.append(heading);detail.append(header.querySelector('.topmeta'),$('stageLead'),$('stageHelp'));}
  function activate(level){for(const [n,v] of mounted)if(n!==level)v.views.close();const v=mounted.get(level);if(v)requestAnimationFrame(()=>{v.views.setTool(v.activeTool||v.i.scheme);if(level===1)v.root.querySelector('.plantHost').dispatchEvent(new Event('n1-visible'))})}
  function showTool(level,name){const v=mounted.get(level);if(!v)return;v.activeTool=name;v.views.setTool(name);v.layout.showN1Tool?.(name);if(v.last)render(...v.last)}
  function render(s,snapshot){
    const v=mounted.get(s.level);if(!v)return;v.last=[s,snapshot];v.views.setState(snapshot);if(s.level<=4)v.layout.shell.classList.toggle('lab-motor-completed',s.done);if(v.explorer){v.explorer.render(snapshot);const id=v.root.dataset.selectedComponent;if(id)v.explorer.select(id,false);}
    if(s.level===1){const host=v.root.querySelector('.plantHost');
      if(v.meterCase!==s){v.meterCase=s;host.dispatchEvent(new Event('miki-3d-new-case'))}
      host.dispatchEvent(new CustomEvent('miki-3d-intervention',{detail:{allowed:repairTarget(s),diagnosed:s.diagnosed,repaired:s.repaired}}));
    }
    const position=$('casePosition'+s.level);if(position.firstChild)position.firstChild.textContent='Caso '+(Miki.Learning.faults(s.level).indexOf(s.fault)+1)+' de 3';
    const prepared=Miki.Intervention.state(s).entered;
    const phase=s.done||s.repaired?3:prepared?2:s.diagnosed||v.activeTool===v.i.diagnose?1:0;
    v.layout.phaseButtons.forEach((b,n)=>{b.disabled=(n===2&&!s.diagnosed)||(n===3&&!s.repaired&&!s.done);
      b.title=b.disabled?(n===2?'Primero confirma el diagnóstico':'Primero completa la intervención'):'';
      b.parentElement.classList.toggle('is-done',s.done||n<phase);
      if(n===phase&&!s.done)b.parentElement.setAttribute('aria-current','step');else b.parentElement.removeAttribute('aria-current');
    });
  }
  return {mountAll,activate,showTool,render,repairTarget};
})();
