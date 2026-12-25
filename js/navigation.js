/* Rutas del laboratorio. No modifica la simulación ni el almacenamiento. */
globalThis.MikiNavigation=(()=>{
  const titles=['Motor y mando','Sensores y señales','Transferencia','Secuencias y alarmas','Clasificación'];
  const sortingCases=['coil','pressure','feedback'];
  const caseNumber=fault=>sortingCases.indexOf(fault)+1;
  const modeParam=mode=>mode==='career'?'carrera':'practica';
  function parse(search,pilot=false){
    const params=new URLSearchParams(search);
    const mode=params.get('modo')==='carrera'?'career':params.get('modo')==='practica'?'practice':pilot?'practice':'career';
    const requested=Number(params.get('nivel'));
    const level=pilot?5:Number.isInteger(requested)&&requested>=1&&requested<=5?requested:1;
    const c=Number(params.get('caso'));
    const number=pilot?3:[1,2,3].includes(c)?c:level===5?3:1;
    return {mode,level,caseNumber:number,history:params.get('historial')==='1'};
  }
  function route(level,mode,number=level===5?3:1){
    const query=new URLSearchParams({modo:modeParam(mode)});
    if(level===5&&number===3)return 'piloto.html?'+query;
    query.set('nivel',String(level));
    if(level===5||number!==1)query.set('caso',String(number));
    return 'ejercicios.html?'+query;
  }
  function historyRoute(mode){return route(1,mode)+'&historial=1'}
  function mount({mode,level=0,number=3,onLevel,onMode,onCase,access,progress}){
    const nav=document.createElement('nav');
    nav.className='lab-navigation';nav.setAttribute('aria-label','Navegación del laboratorio');
    const link=(text,href,action)=>{
      const a=document.createElement('a');a.textContent=text;a.href=href;
      if(action)a.addEventListener('click',event=>{
        if(event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
        event.preventDefault();action();
      });
      return a;
    };
    const current=(a,on)=>{if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')};
    const main=document.createElement('div');main.className='lab-nav-main';
    const factory=link('Fábrica','index.html');factory.className='lab-nav-home';current(factory,!level);main.append(factory);
    const levels=document.createElement('div');levels.className='lab-nav-levels';
    const levelLinks=titles.map((title,i)=>{
      const l=i+1,a=link('N'+l+' · '+title,route(l,mode),onLevel?()=>onLevel(l):null);
      a.dataset.navLevel=l;levels.append(a);return a;
    });
    main.append(levels);
    const modes=document.createElement('div');modes.className='lab-nav-modes';modes.setAttribute('aria-label','Modalidad');
    const modeLinks=['practice','career'].map(m=>{
      const a=link(m==='practice'?'Práctica libre':'Carrera',route(level||1,m,number),onMode?()=>onMode(m):null);modes.append(a);return a;
    });
    main.append(modes);nav.append(main);
    const cases=document.createElement('div');cases.className='lab-nav-cases';
    const label=document.createElement('strong');label.textContent='Casos';cases.append(label);
    const caseLinks=sortingCases.map((_,i)=>{
      const n=i+1,a=link('Caso '+n,route(level||1,mode,n),onCase?()=>onCase(n):null);
      cases.append(a);return a;
    });
    nav.append(cases);
    const heading=document.querySelector('.pilot-header,.app-header,.masthead');
    heading.after(nav);document.body.classList.add('lab-nav-ready');
    const history=level===0||document.body.hasAttribute('data-pilot')?link('Historial',historyRoute(mode)):null;
    if(history){history.className='lab-nav-history';main.append(history)}
    function update(state={}){
      ({mode=mode,level=level,number=number,access=access,progress=progress}=state);
      current(factory,!level);
      levelLinks.forEach((a,i)=>{
        const l=i+1,result=access?.(l),p=progress?.(l);
        a.href=route(l,mode,l===level?number:undefined);
        current(a,l===level);
        a.classList.toggle('lab-locked',result?.unlocked===false);
        a.title=result?.reason||titles[i];
        a.textContent='N'+l+' · '+titles[i]+(result?.unlocked===false?' (bloqueado)':p&&mode==='career'?' ('+p.done+'/'+p.total+')':'');
      });
      modeLinks.forEach((a,i)=>{
        const m=i===0?'practice':'career';
        a.href=route(level||1,m,number);current(a,m===mode&&level!==0);
      });
      cases.hidden=!level||access?.(level)?.unlocked===false;label.textContent='Nivel '+level+' · Casos';
      caseLinks.forEach((a,i)=>{a.href=route(level||1,mode,i+1);current(a,i+1===number)});
      if(history)history.href=historyRoute(mode);
    }
    update();
    return {update};
  }
  // La fábrica es exploración: todos los accesos por nivel son de práctica.
  if(typeof document!=='undefined'&&document.querySelector('.app-header'))mount({mode:'practice'});
  return {parse,route,historyRoute,caseNumber,sortingCases,mount};
})();
