/* Shared 3D presentation for levels 2–5. Simulation and diagnosis remain authoritative. */
Miki.Industrial3D=(()=>{
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const configs={
  2:{title:'Detección y señales',belts:1,devices:['QS2','F3','K1','W1'],sensors:['B1'],inputs:[['I0.2','input']],outputs:[['Q0.0','q']],actions:[['Marcha','sensorStartBtn'],['Paro','sensorStopBtn']]},
  3:{title:'Transferencia',belts:2,devices:['QS3','F4','K1','K2','W2'],sensors:['B2','B3'],inputs:[['I0.3','b2input'],['I0.4','b3input']],outputs:[['Q0.0','q1'],['Q0.1','q2']],actions:[['Marcha','transferStartBtn'],['Paro','transferStopBtn']]},
  4:{title:'Secuencias y alarmas',belts:2,devices:['QS4','F2','F4','K1','K2','W2'],sensors:['B2','B3'],inputs:[['I0.3','b2input'],['I0.4','b3input']],outputs:[['Q0.0','q1'],['Q0.1','q2']],actions:[['Marcha','sequenceStartBtn'],['Paro','sequenceStopBtn'],['Rearme','sequenceRearmBtn']]},
  5:{title:'Clasificación electroneumática',belts:2,devices:['QS5','F2','F4','K1','K2'],sensors:['B2','B3','B4','B5'],inputs:[['I0.3','b2'],['I0.4','b3'],['I0.5','b4'],['I0.6','b5'],['I0.7','a0'],['I1.0','a1']],outputs:[['Q0.0','q1'],['Q0.1','q2'],['Q0.2','y1']],actions:[['Marcha','sortingStartBtn'],['Paro','sortingStopBtn'],['Rearme','sortingRearmBtn']]}
 };
 function terminalPlan(level,points=Miki.levels[level].points){
  const short={source:'+24V',local:'L+',zero:'0V',fuseIn:'F3:1',fuseOut:'F3:2',brown:'B1 BN',black:'B1 BK',terminal:'I0.2',q:'Q0.0',motor:'K1:14',b2brown:'B2 BN',b2black:'B2 BK',b2input:'I0.3',b3brown:'B3 BN',b3black:'B3 BK',b3input:'I0.4',b4brown:'B4 BN',b4black:'I0.5',b5brown:'B5 BN',b5black:'I0.6',a0brown:'a0 BN',a0black:'I0.7',a1brown:'a1 BN',a1black:'I1.0',q1:'Q0.0',q2:'Q0.1',y1:'Q0.2',f4in:'F4:1',f4out:'F4:2',k2out:'K2:14',m2:'M2 +' };
  const keys=['source','local','zero',...Object.keys(points).filter(k=>!['source','local','zero'].includes(k))];
  return keys.filter(k=>Object.hasOwn(points,k)).map((key,i)=>({key,ref:'X'+level+':'+String(i+1).padStart(2,'0'),label:short[key]||key,description:points[key]}));
 }
 function equipmentPorts(level,id){
  const ports={PS1:[['+','source'],['−','zero']],['QS'+level]:[['1','source'],['2','local']],F3:[['1','fuseIn'],['2','fuseOut']],F2:[['1','local'],['2',null]],F4:[['1',level<5?'f4in':'local'],['2',level<5?'f4out':null]],K1:[['13',level===2||level===3?'local':null],['14',level===2?'motor':null],['A1',level===2?'q':'q1'],['A2','zero']],K2:[['13',level<5?'f4out':null],['14',level<5?'k2out':null],['A1','q2'],['A2','zero']],W1:[['BK','black'],['I0.2','terminal']],W2:[['BK','b2black'],['I0.3','b2input']]};
  if(id==='PLC')return [['L+','source'],['M','zero'],...(level===2?[['I0.2','terminal'],['Q0.0','q']]:level===5?[['I0.3',null],['I0.4',null],['I0.5','b4black'],['I0.6','b5black'],['I0.7','a0black'],['I1.0','a1black'],['Q0.0','q1'],['Q0.1','q2'],['Q0.2','y1']]:[['I0.3','b2input'],['I0.4','b3input'],['Q0.0','q1'],['Q0.1','q2']])];
  return ports[id]||[];
 }
 function pose(level,v={}){
  const n=Number.isFinite(v.position)?v.position:0;
  let x=0,z=0;
  if(level===2)x=v.box?1.06:-.55;
  else if(level===5){const anchors=[[0,-3.65],[.08,-3.4],[.33,-.18],[.58,1.25],[.82,3.52],[.95,3.67],[1.15,4.62]];const q=clamp(n,0,1.15);for(let i=1;i<anchors.length;i++){const [a,b]=anchors[i-1],[c,d]=anchors[i];if(q<=c){x=b+(d-b)*(q-a)/(c-a);break}}z=clamp(Number(v.boxExit)||0,0,1)*1.6}
  else {x=-3.65+(Miki.FactoryScene.transferPosition(n,level)-365)/(1380-365)*7.4}
  return {x,z,high:level===5?v.boxType==='high':true,visible:level===5?v.stage!=='E7':level===2||v.sequence!=='empty',motors:level===2?[!!v.motor]:[!!v.motor1,!!v.motor2],cylinder:clamp(Number(v.cylinder)||0,0,1),pressure:Number.isFinite(v.pressure)?v.pressure:null};
 }
 function resolveProbeTarget(targets,key,physicalId){return targets.find(t=>t.key===key&&t.id===physicalId)||null}
 function sensorState(level,id,v){if(level===2)return !!v.detect;if(level===5)return !!v[id.toLowerCase()];return !!v[id.toLowerCase()+'detect']}
 const el=(tag,cls,label)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(label)e.textContent=label;return e};
 function mount(level,host,svg,onSelect,{auto=true}={}){
  const cfg=configs[level];if(!cfg||!svg)return null;
  const area=svg.parentElement,bar=el('div','industrial3d-bar motor3d-bar'),tools=el('div','motor3d-tools'),stage=el('div','motor3d-stage'),msg=el('span','motor3d-message','Preparando instalación 3D…');
  stage.hidden=true;area.append(stage);host.prepend(bar);const pending=Miki.Motor3D.loadingViewport(host,svg);let wanted=false,active=false,loading=false,renderer=null,state={},selected='',cabinetView=false,contextLost=false;
  const btn=(name,action,container=bar)=>{const b=el('button','n1-camera-button',name);b.type='button';b.onclick=action;container.append(b);return b};
  const retry=btn('Reintentar vista 3D',()=>activate(true));retry.hidden=true;bar.append(tools,msg);tools.hidden=true;
  const controls=[['General','general'],['Armario','cabinet'],['Bornas X'+level,'terminals'],['CV-01','belt1'],...(cfg.belts===2?[['CV-02','belt2']]:[]),['Sensores','sensors'],...(level===5?[['Neumática','pneumatic']]:[]),['Botonera','panel']];
  const viewButtons=new Map();function chooseView(key){cabinetView=['cabinet','terminals'].includes(key);probeBar.hidden=!cabinetView;viewButtons.forEach((b,k)=>b.setAttribute('aria-pressed',String(key===k)));renderer?.preset(key)}
  controls.forEach(([label,key])=>{const b=btn(label,()=>chooseView(key),tools);b.setAttribute('aria-pressed',String(key==='general'));viewButtons.set(key,b)});
  btn('Abrir / cerrar armario',()=>renderer?.door(),tools);btn('−',()=>renderer?.zoom(1.2),tools).setAttribute('aria-label','Alejar cámara 3D');btn('+',()=>renderer?.zoom(.83),tools).setAttribute('aria-label','Acercar cámara 3D');
  const menu=el('select','motor3d-component-menu');menu.setAttribute('aria-label','Componente 3D');menu.append(new Option('Inspeccionar componente',''));const ids=['PLC','PS1','X'+level,...cfg.devices,'CV-01','M1',...(cfg.belts===2?['CV-02','M2']:[]),...cfg.sensors,...(level===5?['A1','a0','a1','EV1','Y1','FR5','P5','V5','D5']:[])];ids.forEach(id=>{const description=id==='PS1'?'Fuente 24 V':id==='PLC'?'Controlador':id.startsWith('QS')?'Seccionador':/^F[234]$/.test(id)?'Portafusible':/^K[12]$/.test(id)?(level===5?'Contactor':'Relé'):id==='X'+level?'Bornas de prueba':'';menu.append(new Option(description?id+' · '+description:id,id))});tools.append(menu);
  function select(id,notify=false){selected=ids.includes(id)?id:'';menu.value=selected;renderer?.select(selected);if(notify&&selected&&!['PS1','X'+level].includes(selected))onSelect?.(selected)}
  menu.onchange=()=>{const id=menu.value;select(id,true);if(id==='X'+level){chooseView('terminals');return}if(id==='PS1'||id==='PLC'||cfg.devices.includes(id)){cabinetView=true;probeBar.hidden=false;viewButtons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k==='cabinet')));renderer?.focus(id)}else if(id){cabinetView=false;probeBar.hidden=true;viewButtons.forEach(b=>b.setAttribute('aria-pressed','false'));renderer?.focus(id)}};
  const probeBar=el('div','industrial-probe-bar'), plan=terminalPlan(level), probeMenu=el('select','motor3d-component-menu'), reading=el('span','industrial-probe-reading');let activeProbe='red',probeLocations={red:null,black:null};probeMenu.setAttribute('aria-label','Borna de prueba');plan.forEach(t=>probeMenu.append(new Option(t.ref+' · '+t.label,t.key)));const red=btn('Roja V',()=>setSide('red'),probeBar),black=btn('Negra COM',()=>setSide('black'),probeBar);function setSide(side){activeProbe=side;red.setAttribute('aria-pressed',String(side==='red'));black.setAttribute('aria-pressed',String(side==='black'))}setSide('red');probeBar.append(probeMenu);function connect(key,id){const t=plan.find(p=>p.key===key);if(!t)return;cabinetView=true;probeBar.hidden=false;probeMenu.value=key;probeLocations[activeProbe]={key,id:id||t.ref};document.getElementById('level'+level+'Content')?.dispatchEvent(new CustomEvent('miki-cabinet-probe',{detail:{key,side:activeProbe}}));paintReading()}btn('Conectar punta',()=>connect(probeMenu.value),probeBar);btn('Registrar medida',()=>{document.getElementById(Miki.UI.ids[level].measure)?.click();paintReading()},probeBar);probeBar.append(reading);bar.after(probeBar);probeBar.hidden=true;function paintReading(){const red=document.getElementById(Miki.UI.ids[level].positive)?.value,black=document.getElementById('negative'+level)?.value,vr=state.nodes?.[red],vb=state.nodes?.[black];for(const [side,key] of [['red',red],['black',black]])if(probeLocations[side]?.key!==key)probeLocations[side]={key,id:plan.find(t=>t.key===key)?.ref};renderer?.probes(red,black,probeLocations.red?.id,probeLocations.black?.id);reading.textContent=(plan.find(t=>t.key===red)?.ref||'—')+' (+) / '+(plan.find(t=>t.key===black)?.ref||'—')+' (COM) · '+(Number.isFinite(vr)&&Number.isFinite(vb)?(vr-vb).toFixed(1)+' V':'— V');}
  function show(on){active=on;stage.hidden=!on;svg.style.visibility=on?'hidden':'';svg.style.pointerEvents=on?'none':'';host.classList.toggle('industrial3d-active',on);retry.hidden=on;tools.hidden=!on;probeBar.hidden=!on||!cabinetView;paintReading();msg.textContent=on?'Arrastra para girar · rueda para zoom · botón derecho para desplazar':'Vista de respaldo disponible';if(on)renderer?.firstFrame();pending(false)}
  async function activate(on){wanted=on;if(!on){show(false);return}if(renderer){if(contextLost){msg.textContent='Esperando recuperación gráfica. Puedes continuar en 2D.';return}show(true);return}if(loading)return;loading=true;pending(true);retry.hidden=true;msg.textContent='Cargando instalación 3D…';try{const T=await import('./three.module.min.js');renderer=build(T,stage,level,id=>select(id,true),id=>{const b=document.getElementById(id);if(b&&!b.disabled)b.click()},()=>active,connect);renderer.update(state);renderer.select(selected);const canvas=stage.querySelector('canvas');canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();contextLost=true;show(false);msg.textContent='La vista 3D se ha interrumpido. Puedes continuar en 2D.'});canvas.addEventListener('webglcontextrestored',()=>{contextLost=false;if(wanted)show(true)});show(wanted)}catch(e){console.warn('Vista 3D no disponible',e);renderer=null;stage.replaceChildren();show(false);msg.textContent='No se pudo iniciar la vista 3D. Puedes continuar en 2D.'}finally{loading=false}}
  const api={update(v){state=v;renderer?.update(v);paintReading()},select,activate};if(auto){const watch=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){watch.disconnect();activate(true)}});watch.observe(area)}return api;
 }
 function build(T,stage,level,onSelect,onAction,visible,onProbe){
  const cfg=configs[level],scene=new T.Scene();scene.background=new T.Color(0xbfcbd0);scene.fog=new T.Fog(0xbfcbd0,22,48);
  const camera=new T.PerspectiveCamera(39,1,.05,70),r=new T.WebGLRenderer({antialias:true});r.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.08;r.domElement.tabIndex=0;r.domElement.setAttribute('aria-label','Fábrica 3D · '+cfg.title);stage.append(r.domElement);
  scene.add(new T.HemisphereLight(0xffffff,0x677c8b,1.65));const key=new T.DirectionalLight(0xfff6e8,2.65);key.position.set(-5,9,6);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-12,right:12,top:10,bottom:-10,near:.1,far:28});scene.add(key);
  const fill=new T.DirectionalLight(0xd4e8ff,1.05);fill.position.set(6,5,-4);scene.add(fill);
  const mat=(color,metalness=0,roughness=.65)=>new T.MeshStandardMaterial({color,metalness,roughness});
  const steel=mat(0xaebbc0,.42,.49),dark=mat(0x263946,.34,.58),rubber=mat(0x252b30,0,.93),blue=mat(0x245d78,.22,.46),white=mat(0xd9e1e2,.10,.55),black=mat(0x202c34,.12),yellow=mat(0xf4bf40),orange=mat(0xc38342),cardboard=mat(0xc29963),tape=mat(0xe6c591),rail=mat(0x82949c,.42,.5),wireRed=mat(0xb53636),wireBlue=mat(0x37699a),wireBlack=mat(0x233440),wireGreen=mat(0x6da147);
  const selectable=new Map(),group=(parent,x=0,y=0,z=0,id)=>{const g=new T.Group();g.position.set(x,y,z);parent.add(g);if(id){g.userData.component=id;selectable.set(id,g)}return g};
  function shape(parent,geo,m,x,y,z){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
  const box=(parent,w,h,d,m,x=0,y=0,z=0)=>shape(parent,new T.BoxGeometry(w,h,d),m,x,y,z);
  function cyl(parent,rad,len,m,x,y,z,axis='z',segments=32){const o=shape(parent,new T.CylinderGeometry(rad,rad,len,segments),m,x,y,z);if(axis==='z')o.rotation.x=Math.PI/2;if(axis==='x')o.rotation.z=Math.PI/2;return o}
  function line(parent,points,m,radius=.022){return shape(parent,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),Math.max(12,points.length*7),radius,6,false),m,0,0,0)}
  function plate(parent,text,x,y,z,w=.8,h=.22,bg='#203a4d',fg='#ffffff'){const c=document.createElement('canvas');c.height=128;c.width=Math.max(128,Math.min(1536,Math.round(c.height*w/h)));const ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle=fg;ctx.font='bold 80px Segoe UI';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,c.width/2,c.height/2,c.width*.94);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(4,r.capabilities.getMaxAnisotropy());const p=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}));p.position.set(x,y,z);parent.add(p);return p}
  const lamp=(parent,x,y,z)=>{const m=mat(0x576a75);cyl(parent,.047,.03,m,x,y,z);return m};
  function light(m,on){m.color.setHex(on?0x62df9a:0x566875);m.emissive.setHex(on?0x19a45d:0x000000);m.emissiveIntensity=on?.8:0}
  const concrete=mat(0x819197,.04,.89),wall=mat(0xc0cbd0,0,.84),wallLow=mat(0x90a1a8,0,.83),struct=mat(0x748995,.25),glass=mat(0xb0ccda,.1,.4),safety=mat(0xd4a72e);
  const floor=shape(scene,new T.PlaneGeometry(80,80),concrete,0,-.045,0);floor.rotation.x=-Math.PI/2;floor.castShadow=false;
  for(let i=-6;i<=6;i++){box(scene,.014,.007,38,wallLow,i*3,-.034,0);box(scene,38,.007,.014,wallLow,0,-.034,i*3)}
  for(const z of [-2.7,2.7])box(scene,15.2,.008,.055,safety,-1.45,-.028,z);
  for(const x of [-9.05,6.15])box(scene,.055,.008,5.4,safety,x,-.028,0);
  for(const z of [-12,12]){const w=shape(scene,new T.PlaneGeometry(36,7.5),wall,0,3.75,z);w.rotation.y=z<0?0:Math.PI;w.castShadow=false;const low=shape(scene,new T.PlaneGeometry(36,1.05),wallLow,0,.525,z+(z<0?.03:-.03));low.rotation.y=w.rotation.y;low.castShadow=false}
  for(const x of [-18,18]){const w=shape(scene,new T.PlaneGeometry(24,7.5),wall,x,3.75,0);w.rotation.y=x<0?Math.PI/2:-Math.PI/2;w.castShadow=false}
  for(const x of [-14,-7,0,7,14]){box(scene,.24,7.6,.35,struct,x,3.75,-11.8);box(scene,.24,.31,23.5,struct,x,7.4,0);if(x<14){box(scene,5.8,1.45,.055,glass,x+3.5,5.85,-11.94);for(const dx of [-2.88,0,2.88])box(scene,.06,1.5,.09,struct,x+3.5+dx,5.85,-11.87)}}
  const padWidth=level===2?11.2:14.7,padCenter=level===2?-.7:-1.42;box(scene,padWidth,.15,4.7,mat(0xa5b3ba,.08,.72),padCenter,.04,0);box(scene,padWidth-.10,.025,.060,dark,padCenter,.115,2.38);
  for(const z of [-3,4])for(const x of [-14,-7,0,7,14])box(scene,2.4,.09,.26,white,x,7.16,z);
  const beltParts=[];
  function conveyor(n,x,len){const belt=group(scene,x,0,0,'CV-0'+n),h=len/2;
   for(const z of [-.68,.68]){box(belt,len,.23,.12,steel,0,1.36,z);box(belt,len,.034,.045,dark,0,1.38,z+(z>0?.079:-.079));for(const a of [-h+.32,h-.32]){box(belt,.15,1.28,.15,steel,a,.74,z);box(belt,.4,.06,.36,dark,a,.19,z);box(belt,.057,1.12,.025,rail,a,.76,z+(z>0?.085:-.085));for(const xx of [-.13,.13])cyl(belt,.022,.03,rail,a+xx,.235,z,'y',12)}box(belt,len-.65,.13,.11,steel,0,.45,z);for(const a of [-h+.15,h-.15]){box(belt,.20,.31,.16,blue,a,1.39,z+(z>0?.088:-.088));cyl(belt,.08,.048,steel,a,1.39,z+(z>0?.19:-.19))}}
   box(belt,len-.2,.105,1.14,rubber,0,1.6,0);const treads=[];const count=Math.floor((len-.25)/.16);for(let i=0;i<count;i++)treads.push(box(belt,.025,.009,1.1,rail,-(len-.25)/2+i*.16,1.657,0));for(const a of [-h+.15,h-.15])cyl(belt,.16,1.2,steel,a,1.53,0);
   plate(belt,'CV-0'+n,0,1.34,.807,.92,.16);
   const motor=group(belt,h-.65,1,1.04,'M'+n);box(motor,.82,.09,.55,dark,0,-.32,-.1);cyl(motor,.32,.61,blue,0,0,.17);cyl(motor,.35,.08,steel,0,0,-.16);for(let i=0;i<18;i++){const a=i*Math.PI/9;const fin=box(motor,.042,.10,.53,blue,Math.sin(a)*.33,Math.cos(a)*.33,.16);fin.rotation.z=-a}box(motor,.33,.16,.28,blue,0,.37,.11);box(motor,.38,.045,.30,steel,0,.477,.11);const fan=group(motor,0,0,.55);cyl(fan,.24,.03,black,0,0,0);for(let i=0;i<7;i++){const a=i*2*Math.PI/7;const blade=box(fan,.055,.18,.019,steel,Math.sin(a)*.13,Math.cos(a)*.13,.027);blade.rotation.z=-a}cyl(fan,.073,.028,steel,0,0,.04);for(let i=0;i<7;i++)cyl(motor,.008,.52,dark,0,(i-3)*.07,.62,'x',8);plate(motor,'M'+n,0,-.39,.65,.48,.16);line(belt,[[h-.65,1.35,1.02],[h-.65,1.0,1.13],[h-.73,.48,.87],[h-.90,.38,.65]],wireBlack,.023);beltParts.push({treads,fan,length:len-.25,travel:0});
  }
  if(cfg.belts===1)conveyor(1,.7,5.6);else{conveyor(1,-2,4.0);conveyor(2,2.15,4.2)}
  const crate=group(scene,0,1.92,0);box(crate,.52,.52,.52,cardboard);box(crate,.12,.012,.52,tape,0,.266,0);box(crate,.12,.52,.012,tape,0,0,.266);
  // Painted steel enclosure, removable backplate, DIN rails and labelled cable ducts.
  const cw=level===5?4.12:level===4?3.96:level===2?3.1:3.64,ch=3.55,cx=level===2?-4.5:-6.25,cz=-1.24,cy=2.04;
  const cabinet=group(scene,cx,0,cz),half=cw/2,enclosure=mat(0xc5cdd1,.17,.58),backplate=mat(0xe0e2db,.22,.59),gasket=mat(0x39464d,.02,.8);
  box(cabinet,cw-.06,.16,.91,dark,0,.24,0);box(cabinet,cw,ch,.09,enclosure,0,cy,-.49);
  for(const x of [-half,half]){box(cabinet,.09,ch,.95,enclosure,x,cy,0);box(cabinet,.054,ch-.15,.035,rail,x,cy,.48)}
  for(const y of [cy-ch/2,cy+ch/2]){box(cabinet,cw,.09,.95,enclosure,0,y,0);box(cabinet,cw-.12,.04,.034,gasket,0,y,.48)}
  box(cabinet,cw-.19,ch-.18,.05,backplate,0,cy,-.425);
  for(const x of [-half+.13,half-.13])for(const y of [.48,3.57]){cyl(cabinet,.03,.016,rail,x,y,-.389,'z',16);box(cabinet,.035,.008,.004,dark,x,y,-.378)}
  const duct=mat(0xadb8ba,.03,.72),ductSlot=mat(0x566870,.05,.8),terminalColor=mat(0xdcc27b,.14,.53),brownWire=mat(0x75492f),ports=[],terminalPositions=new Map(),probeTargets=[],leds=[];
  function channel(x,y,w,h){box(cabinet,w,h,.14,duct,x,y,-.23);const vertical=h>w,n=Math.floor((vertical?h:w)/.105);for(let i=0;i<n;i++){const a=(i-(n-1)/2)*.105;box(cabinet,vertical?w*.73:.024,vertical?.024:h*.73,.016,ductSlot,x+(vertical?0:a),y+(vertical?a:0),-.151)}for(const side of [-1,1])box(cabinet,vertical?.025:w,vertical?h:.025,.022,white,x+(vertical?side*(w/2-.012):0),y+(vertical?0:side*(h/2-.012)),-.142)}
  for(const y of [3.39,2.38,1.30])channel(0,y,cw-.55,.20);
  for(const x of [-half+.19,half-.19])channel(x,cy,.20,ch-.30);
  function din(y){box(cabinet,cw-.6,.11,.08,rail,0,y,-.31);for(const dy of [-.045,.045])box(cabinet,cw-.6,.02,.035,steel,0,y+dy,-.255)}
  for(const y of [2.91,1.84,.93,.49])din(y);
  plate(cabinet,'CE-0'+level+'  /  ALIMENTACIÓN Y CONTROL',0,3.64,-.33,cw-.58,.12,'#e7ebea','#233b4b');
  plate(cabinet,'SECCIONAMIENTO  /  MANDO  /  POTENCIA',0,2.38,-.085,cw-.78,.10,'#e8edeb','#29444f');
  // Physical references are distinct; a yellow test socket exists only for a real simulated node.
  function port(g,ref,key,x,y,z,{record=true,id=null,dir=-1}={}){
   const t=group(g,x,y,z),point=key&&Object.hasOwn(Miki.levels[level].points,key),identity=id||(g.userData.component+':'+ref);
   if(point){t.userData.probe=key;t.userData.probeId=identity;const red=shape(t,new T.TorusGeometry(.049,.009,8,24),wireRed,0,0,.09),black=shape(t,new T.TorusGeometry(.058,.009,8,24),wireBlack,0,0,.095);red.visible=black.visible=false;probeTargets.push({key,id:identity,red,black,t})}
   box(t,.112,.116,.085,point?terminalColor:rail);cyl(t,.032,.025,black,0,0,.052);cyl(t,.022,.028,steel,0,0,.065);box(t,.035,.007,.013,black,0,0,.082);
   if(ref)plate(t,ref,0,dir*.088,.059,.145,.061,'#e8edeb','#233b4b');
   if(record&&point)ports.push({key,p:[g.position.x+x,g.position.y+y,g.position.z+z],dir});return t;
  }
  const ps=group(cabinet,-half+.68,2.91,-.205,'PS1'),pscase=mat(0xe0e4df,.10,.55),psface=mat(0x465d68,.08,.56);
  box(ps,.56,.72,.36,pscase);box(ps,.50,.40,.04,psface,0,.075,.195);plate(ps,'PS1',0,.245,.224,.44,.10);plate(ps,'24 V DC',0,.126,.225,.38,.085,'#e5e9e5','#263e48');
  for(let i=0;i<5;i++)box(ps,.32,.018,.02,dark,0,.045-i*.040,.226);
  box(ps,.45,.12,.07,rail,0,-.28,.181);equipmentPorts(level,'PS1').forEach(([ref,k],i)=>port(ps,ref,k,-.13+i*.26,-.285,.205,{dir:1}));
  const plcWidth=cw-1.42,plc=group(cabinet,.39,2.91,-.205,'PLC'),cpuTrim=mat(0x52748a,.10,.5);
  box(plc,plcWidth,.72,.36,dark);box(plc,plcWidth-.07,.42,.045,black,0,.025,.201);box(plc,plcWidth-.07,.075,.05,cpuTrim,0,.25,.20);plate(plc,'PLC / CPU  ·  24 V CC',0,.25,.231,plcWidth-.15,.079);
  const bp=equipmentPorts(level,'PLC');
  for(const [col,row] of [[cfg.inputs,'ENTRADAS'],[cfg.outputs,'SALIDAS']]){
   const y=row==='ENTRADAS'?.09:-.099,span=plcWidth-.50,offset=-.11;plate(plc,row,-plcWidth/2+.18,y,.246,.30,.064,'#273c48');
   col.forEach(([label,prop],i)=>{const xx=offset+.20+(i-(col.length-1)/2)*Math.min(.36,span/Math.max(1,col.length));leds.push([prop,lamp(plc,xx,y,.247)]);plate(plc,label,xx,y-.068,.253,Math.min(.32,span/Math.max(1,col.length)*.94),.055,'#263b47')});
  }
  box(plc,plcWidth-.13,.12,.077,pscase,0,-.28,.18);
  bp.forEach(([ref,k],i)=>port(plc,ref,k,(i-(bp.length-1)/2)*(plcWidth-.11)/bp.length,-.285,.21,{dir:1}));
  const devices=cfg.devices;
  devices.forEach((id,i)=>{
   const usable=cw-.73,dx=usable/devices.length,g=group(cabinet,(i-(devices.length-1)/2)*dx,1.84,-.19,id),w=Math.min(.59,dx-.055),shell=mat(0xe0e4de,.10,.55);
   box(g,w,.74,.36,id.startsWith('K')?dark:shell);
   if(id.startsWith('QS')){
    box(g,w-.075,.32,.045,yellow,0,.02,.199);cyl(g,.112,.046,dark,0,.02,.238);cyl(g,.10,.078,wireRed,0,.02,.265);box(g,.058,.20,.062,wireRed,0,.02,.31);
    plate(g,'SECCIONADOR',0,-.17,.235,w-.065,.059,'#e7eae4','#29404b');plate(g,id,0,.16,.236,w-.12,.071);
   }else if(id.startsWith('F')){
    box(g,w-.11,.43,.075,dark,0,.02,.207);box(g,w-.17,.29,.028,black,0,.005,.258);
    cyl(g,.065,.185,mat(0xf4eee1,.03,.4),0,.015,.29,'y',24);for(const yy of [-.097,.127])cyl(g,.068,.047,steel,0,yy,.29,'y',24);
    box(g,w-.16,.045,.066,orange,0,.185,.294);const guard=box(g,w-.18,.29,.014,new T.MeshStandardMaterial({color:0xc2d1d6,transparent:true,opacity:.18,depthWrite:false,roughness:.2}),0,.01,.355);guard.castShadow=false;guard.receiveShadow=false;
    plate(g,id,0,-.166,.259,w-.14,.076,'#e7eae4','#29404b');plate(g,'PORTAFUSIBLE',0,.224,.236,w-.06,.050,'#e7eae4','#29404b');
   }else if(id.startsWith('K')){
    const copper=mat(0xa96532,.46,.48),holder=mat(0x354854,.1,.6);
    box(g,w-.07,.39,.042,holder,0,.005,.207);
    cyl(g,.082,.23,copper,-.062,.015,.259,'y',24);for(let j=0;j<10;j++)cyl(g,.087,.009,copper,-.062,-.083+j*.020,.259,'y',24);
    box(g,.064,.17,.027,steel,.088,.015,.263);box(g,.08,.027,.063,steel,.089,.065,.306);box(g,.092,.03,.037,mat(0xc4ad70,.35,.45),.09,-.063,.31);
    const guard=box(g,w-.064,.39,.013,new T.MeshStandardMaterial({color:0xb8d3dd,transparent:true,opacity:.25,depthWrite:false,roughness:.20}),0,0,.363);guard.castShadow=false;guard.receiveShadow=false;
    plate(g,id+(level===5?' · CONTACTOR':' · RELÉ'),0,.16,.378,w-.088,.070);box(g,w-.06,.10,.06,pscase,0,.29,.18);box(g,w-.06,.10,.06,pscase,0,-.29,.18);
   }else{
    box(g,w-.08,.40,.05,dark,0,0,.205);for(const [j,m] of [wireBlack,wireBlue,brownWire].entries())line(g,[[-.105+j*.105,.16,.24],[-.105+j*.105,-.16,.24]],m,.016);
    plate(g,id,0,.0,.35,w-.1,.095);plate(g,'SEÑAL',0,-.18,.24,w-.10,.065,'#e7eae4','#29404b');
   }
   const p=equipmentPorts(level,id);p.forEach(([ref,k],j)=>{const relay=id.startsWith('K'),top=relay?j<2:j===0,x=relay?(j%2-.5)*Math.min(.23,w-.17):0;port(g,ref,k,x,top?.29:-.29,.21,{dir:top?1:-1})});
  });
  const plan=terminalPlan(level),strip=group(cabinet,0,0,0,'X'+level),cols=Math.ceil(plan.length/2),step=Math.min(.31,(cw-.64)/cols);
  for(const y of [.98,.52])for(const x of [-cols*step/2-.032,cols*step/2+.032])box(strip,.065,.32,.30,rail,x,y,-.14);
  plan.forEach((t,i)=>{
   const row=Math.floor(i/cols),col=i%cols,x=(col-(cols-1)/2)*step,y=.98-row*.46;
   const g=group(strip,x,y,-.14);box(g,step-.028,.30,.30,t.key==='zero'?wireBlue:['source','local'].includes(t.key)?mat(0xae6254,.12,.58):pscase);
   box(g,step-.034,.055,.03,black,0,-.088,.158);plate(g,t.ref,0,.115,.165,step-.025,.078,'#f3f4ed','#213544');plate(g,t.label,0,-.13,.171,step-.025,.075,'#e9efee','#203a4d');
   port(g,'',t.key,0,-.006,.17,{record:false,id:t.ref});terminalPositions.set(t.key,[x,y-.006,.03]);
  });
  plate(cabinet,'X'+level+' · BORNAS DE PRUEBA',0,1.18,.06,cw-.65,.10,'#203a4d');
  function wireMat(k){return k==='zero'?wireBlue:/brown|^brown$/.test(k)?brownWire:/source|local|fuseIn|fuseOut|f4in|f4out/.test(k)?wireRed:wireBlack}
  // Keep cable tails above upper screws, below lower screws and under duct covers.
  ports.forEach(({key,p,dir})=>{const routeY=p[1]>2.5?2.38:dir>0?2.38:1.30,sign=routeY>p[1]?1:-1;
   line(cabinet,[[p[0],p[1]+sign*.069,p[2]-.01],[p[0],p[1]+sign*.13,-.035],[p[0]+.025,routeY-sign*.07,-.12],[p[0]+.025,routeY,-.25]],wireMat(key),.015);
   box(cabinet,.041,.045,.034,pscase,p[0],p[1]+sign*.09,-.022);
  });
  plan.forEach(t=>{const [x,y,z]=terminalPositions.get(t.key);for(const sign of [-1,1])line(cabinet,[[x,y+sign*.068,z],[x,y+sign*.14,-.065],[x,y+sign*.19,-.22]],wireMat(t.key),.014)});
  // Two real probe shapes identify the selected physical position, not every electrical alias.
  const leads={};for(const [side,m] of [['red',wireRed],['black',wireBlack]]){const g=group(cabinet);g.visible=false;g.userData.ignorePick=true;cyl(g,.012,.09,steel,0,0,.10,'z',12);cyl(g,.029,.14,m,0,0,.205,'z',16);cyl(g,.042,.03,m,0,0,.144,'z',16);cyl(g,.018,.055,rubber,0,0,.282,'z',12);leads[side]=g}
  const door=group(cabinet,-half,cy,.49);box(door,cw,ch-.06,.075,enclosure,half,0,0);
  box(door,cw-.56,.29,.025,dark,half,1.10,.049);plate(door,'CE-0'+level,half,1.10,.071,cw-.77,.20);plate(door,'CUADRO ELÉCTRICO',half,.80,.056,cw-.75,.14,'#e5e9e7','#263d4c');
  const caution=plate(door,'24 V CC',half,.43,.057,.85,.23,'#f3c34b','#27313a');const inner=plate(door,'CE-0'+level,half,1.10,-.046,cw-.70,.19);inner.rotation.y=Math.PI;
  box(door,.07,.35,.095,dark,cw-.20,0,.075);for(const yy of [-1.25,1.25]){box(cabinet,.13,.23,.09,rail,-half,cy+yy,.5);cyl(cabinet,.045,.28,steel,-half,cy+yy,.56,'y',16)}door.userData.door=true;door.rotation.y=-Math.PI*.65;
  const sensors=[];const coords=level===2?{B1:[1.06,2.03]}:level===5?{B2:[-.20,2.02],B3:[1.25,2.02],B4:[3.86,1.82],B5:[3.86,2.14]}:{B2:[-.16,2.03],B3:[2.32,2.03]};
  cfg.sensors.forEach(id=>{const [x,y]=coords[id];const g=group(scene,x,y,-.78,id);box(g,.09,y-1.42,.09,steel,0,-(y-1.42)/2,0);box(g,.22,.20,.25,blue);cyl(g,.072,.05,black,0,0,.15);const led=lamp(g,.07,.07,.15);box(g,.15,.045,.27,rail,0,-.13,0);for(const xx of [-.065,.065])cyl(g,.018,.025,steel,xx,-.10,.15,'z',12);line(scene,[[x,y-.08,-.91],[x,y-.26,-.98],[x,1.45,-1.02],[x,.44,-.89]],wireBlack,.018);plate(g,id,0,.18,.15,.30,.11);sensors.push([id,led])});
  let rod,pusher,gauge,pressureText,pneumaticLeds=[];
  if(level===5){
   box(scene,1.08,.12,1.65,steel,3.52,1.57,1.25);for(let z=.55;z<2.1;z+=.16)cyl(scene,.055,1.05,rail,3.52,1.66,z,'x');
   const a=group(scene,3.52,1.95,-1.40,'A1');box(a,.48,.48,1.06,steel,0,0,-.54);cyl(a,.18,1.12,blue,0,0,-.54);for(const x of [-.22,.22])box(a,.08,.56,.08,steel,x,-.03,-.35);box(a,.58,.12,.48,steel,0,-.24,-.34);for(const x of [-.23,.23])box(a,.12,.46,.12,steel,x,-.46,-.34);rod=cyl(a,.065,2.93,steel,0,0,.32);pusher=box(a,.50,.35,.10,steel,0,0,.64);plate(a,'A1',0,.34,-.03,.45,.12);
   for(const [id,x] of [['a0',-.27],['a1',.27]]){const g=group(a,x,.26,-.32,id);box(g,.16,.13,.16,blue);pneumaticLeds.push([id,lamp(g,0,0,.10)]);plate(g,id,0,.13,.11,.22,.075)}
   const rack=group(scene,5.04,0,0);box(rack,.92,.07,2.8,steel,0,.84,0);for(const z of [-1.25,1.25])for(const x of [-.37,.37])box(rack,.12,.76,.12,steel,x,.42,z);const valve=group(scene,5.04,1.04,-.78,'EV1');box(valve,.82,.30,.38,steel);for(let i=0;i<5;i++)cyl(valve,.045,.13,rail,-.3+i*.15,.20,0,'y');plate(valve,'EV1 · 5/2',0,.00,.21,.76,.12);const y1=group(valve,.55,0,0,'Y1');box(y1,.28,.30,.32,blue);pneumaticLeds.push(['energized',lamp(y1,0,0,.18)]);plate(y1,'Y1',0,.15,.19,.26,.08);
   const fr=group(scene,5.04,1.27,.28,'FR5');box(fr,.40,.45,.36,steel);cyl(fr,.16,.34,blue,0,-.28,0,'y');cyl(fr,.11,.18,black,0,.32,0,'y');plate(fr,'FR5',0,.08,.20,.38,.10);
   const pg=group(scene,5.04,1.55,.59,'P5');cyl(pg,.224,.12,dark,0,0,0);cyl(pg,.202,.036,white,0,0,.064);for(let i=0;i<=8;i++){const a=1.95-i/8*3.9;const m=box(pg,.010,i%2===0?.033:.022,.009,dark,-Math.sin(a)*.171,Math.cos(a)*.171,.087);m.rotation.z=a;if(i%2===0)plate(pg,String(i),-Math.sin(a)*.119,Math.cos(a)*.119,.09,.050,.042,'#d9e1e2','#263946')}plate(pg,'bar',0,-.07,.091,.07,.043,'#d9e1e2','#263946');gauge=group(pg,0,0,.102);box(gauge,.013,.157,.008,wireRed,0,.07,0);cyl(pg,.026,.016,dark,0,0,.116);plate(pg,'P5 · bar',0,-.31,.10,.55,.105);
   const v5=group(scene,5.04,1.06,1.03,'V5');box(v5,.40,.28,.34,steel);cyl(v5,.15,.10,wireRed,0,.25,0,'y');plate(v5,'V5',0,-.04,.19,.36,.11);
   const d5=group(scene,5.04,1.05,-.10,'D5');box(d5,.31,.25,.30,steel);cyl(d5,.085,.15,orange,0,.19,0,'y');plate(d5,'D5',0,-.02,.17,.30,.10);line(scene,[[5.04,1.07,1.03],[5.3,.96,.78],[5.04,1.27,.28],[5.3,1.04,-.25],[5.04,1.20,-.78]],wireBlue,.032);line(scene,[[4.9,1.18,-.78],[4.78,1.55,-1.62],[3.52,1.95,-1.85]],wireBlue,.028);line(scene,[[5.12,1.18,-.78],[4.95,1.53,-2.14],[3.52,1.95,-2.34]],wireBlack,.028);
  }
  const station=group(scene,-2.72,1.11,1.77);box(station,.17,1.0,.17,steel,0,-.53,0);box(station,.8,.08,.57,dark,0,-1.0,0);box(station,1.15,.70,.25,dark);box(station,1.09,.64,.035,white,0,0,.145);plate(station,'PUESTO DE MANDO',0,.24,.17,1,.10);
  const runLamp=lamp(station,-.32,.09,.18);plate(station,'MOTOR',.02,.09,.18,.48,.078,'#e4e9e9','#203a4d');
  cfg.actions.forEach(([label,id],i)=>{const x=(i-(cfg.actions.length-1)/2)*.34,g=group(station,x,-.12,.19);g.userData.action=id;cyl(g,.115,.065,black,0,0,0);cyl(g,.084,.085,mat(i===0?0x198c48:i===1?0xc92d35:0xe6ae36),0,0,.04);plate(g,label,0,-.17,.02,.32,.07,'#e4e9e9','#203a4d')});
  let state={},target=new T.Vector3(-.4,1.25,0),radius=13,yaw=.20,pitch=.38,selected=null,opened=true,fitMode='general',autoFit=true;
  const highlight=new T.BoxHelper(new T.Group(),0xe2a52c);highlight.visible=false;scene.add(highlight);
  function cameraUpdate(){target.x=clamp(target.x,-7.5,6.2);target.y=clamp(target.y,.25,4.2);target.z=clamp(target.z,-2.5,3);radius=clamp(radius,1.5,17);yaw=clamp(yaw,-1.45,1.45);pitch=clamp(pitch,.035,1.2);camera.position.set(target.x+radius*Math.sin(yaw)*Math.cos(pitch),target.y+radius*Math.sin(pitch),target.z+radius*Math.cos(yaw)*Math.cos(pitch));camera.lookAt(target)}
  function fitRadius(id){const v=Math.tan(camera.fov*Math.PI/360),a=Math.max(.45,camera.aspect);if(id==='general')return Math.max(level===2?9.8:12.4,(level===2?11.2:14.7)/(2*v*a)*1.13);if(id==='cabinet')return Math.max(3.83/(2*v),cw/(2*v*a)*1.12);if(id==='terminals')return Math.max(1.05/(2*v),cw/(2*v*a)*1.06,1.65);return 0}
  function preset(id){const p={general:level===2?[-.65,1.48,0,11.9,.25,.40]:[-1.3,1.55,0,15.2,.22,.39],cabinet:[cx,2.04,cz+.18,6.1,0,.045],terminals:[cx,.80,cz+.22,2.7,0,.045],belt1:[level===2?.7:-1.9,1.35,0,6,.25,.36],belt2:[2.15,1.35,0,6,.25,.36],sensors:[cfg.belts===1?1.0:1.75,1.85,-.2,5.5,.15,.29],pneumatic:[4.1,1.42,-.19,6.3,.55,.42],panel:[-2.72,1.11,1.8,2.4,0,.11]}[id];if(!p)return;fitMode=id;autoFit=true;if(['cabinet','terminals'].includes(id)&&!opened)toggleDoor();target.set(...p.slice(0,3));[radius,yaw,pitch]=p.slice(3);radius=fitRadius(id)||radius;cameraUpdate()}
  function select(id){selected=selectable.get(id);highlight.visible=!!selected;if(selected)highlight.setFromObject(selected)}
  function focus(id){const obj=selectable.get(id);if(!obj)return;const cab=id==='PS1'||id==='PLC'||cfg.devices.includes(id);if(cab&&!opened)toggleDoor();obj.getWorldPosition(target);target.z+=cab?.19:.05;radius=id==='PLC'?3.5:cab?2.25:3.3;yaw=cab?.02:.28;pitch=cab?.045:.28;fitMode='detail';autoFit=false;cameraUpdate()}
  const ray=new T.Raycaster(),mouse=new T.Vector2();let drag=null;function pickable(o){for(let node=o;node;node=node.parent)if(!node.visible||node.userData.ignorePick)return false;return true}highlight.userData.ignorePick=true;
  r.domElement.addEventListener('contextmenu',e=>e.preventDefault());r.domElement.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,button:e.button};r.domElement.setPointerCapture(e.pointerId)});
  r.domElement.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>2)autoFit=false;drag.x=e.clientX;drag.y=e.clientY;if(drag.button===2){target.x-=dx*radius*.0018;target.y+=dy*radius*.0018}else{yaw-=dx*.008;pitch=clamp(pitch+dy*.007,.035,1.25)}cameraUpdate()});
  r.domElement.addEventListener('pointerup',e=>{const d=drag;drag=null;if(!d||d.button!==0||Math.hypot(e.clientX-d.sx,e.clientY-d.sy)>5)return;const rect=r.domElement.getBoundingClientRect();mouse.set((e.clientX-rect.x)/rect.width*2-1,-(e.clientY-rect.y)/rect.height*2+1);ray.setFromCamera(mouse,camera);for(const hit of ray.intersectObjects(scene.children,true)){let o=hit.object;if(!pickable(o))continue;while(o){if(o.userData.probe){onProbe(o.userData.probe,o.userData.probeId);return}if(o.userData.action){onAction(o.userData.action);return}if(o.userData.door){toggleDoor();return}if(o.userData.component){onSelect(o.userData.component);return}o=o.parent}if(hit.object.isMesh&&!hit.object.material.transparent)return}});
  r.domElement.addEventListener('pointercancel',()=>drag=null);
  r.domElement.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY,-150,150)*.002))},{passive:false});
  function zoom(factor){autoFit=false;radius=clamp(radius*factor,1.5,17);cameraUpdate()}
  function toggleDoor(){opened=!opened;door.rotation.y=opened?-Math.PI*.65:0}
  const resize=()=>{const {clientWidth:w,clientHeight:h}=stage;if(!w||!h)return;r.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();if(autoFit&&fitRadius(fitMode))radius=fitRadius(fitMode);cameraUpdate()};new ResizeObserver(resize).observe(stage);
  function probes(red,black,redId,blackId){const a=resolveProbeTarget(probeTargets,red,redId),b=resolveProbeTarget(probeTargets,black,blackId);probeTargets.forEach(t=>{t.red.visible=t===a;t.black.visible=t===b});for(const [side,t] of [['red',a],['black',b]]){const grip=leads[side];if(t){if(grip.parent!==t.t)t.t.add(grip);grip.position.set(a===b?(side==='red'?-.025:.025):0,0,0);grip.rotation.x=.20;grip.visible=true}else grip.visible=false}}
  function update(v){state=v;const p=pose(level,v);crate.visible=p.visible;crate.scale.y=p.high?1:.56;crate.position.set(p.x,1.66+.26*crate.scale.y,p.z);leds.forEach(([prop,m])=>light(m,!!v[prop]));sensors.forEach(([id,m])=>light(m,sensorState(level,id,v)));pneumaticLeds.forEach(([prop,m])=>light(m,!!v[prop]));light(runLamp,p.motors.some(Boolean));if(rod){const extension=.64+p.cylinder*2.28;rod.position.z=extension/2;rod.scale.y=extension/2.93;pusher.position.z=extension}stage.dataset.motors=p.motors.map(Number).join(',');stage.dataset.cylinder=String(p.cylinder);stage.dataset.pressure=String(p.pressure??'');stage.dataset.box=String(p.x);stage.dataset.alarm=String(!!v.alarm);if(gauge&&p.pressure!==null)gauge.rotation.z=1.95-clamp(p.pressure/8,0,1)*3.9;if(pressureText&&p.pressure!==null)pressureText.textContent=p.pressure.toFixed(1)+' bar'}
  let last=performance.now();function tick(now){requestAnimationFrame(tick);const dt=Math.min(.05,(now-last)/1000);last=now;if(!visible()||!stage.getClientRects().length)return;const p=pose(level,state);beltParts.forEach((b,i)=>{if(!p.motors[i])return;b.travel=(b.travel+dt*.75)%b.length;b.fan.rotation.z-=dt*12;b.treads.forEach((o,j)=>o.position.x=-b.length/2+(j*.16+b.travel)%b.length)});if(selected)highlight.update();r.render(scene,camera)}preset('general');requestAnimationFrame(tick);return {update,select,focus,preset,zoom,door:toggleDoor,probes,firstFrame(){resize();if(stage.clientWidth&&stage.clientHeight)r.render(scene,camera)}};
 }
 return {mount,pose,sensorState,configs,terminalPlan,equipmentPorts,resolveProbeTarget};
})();
