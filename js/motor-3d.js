/* N1 installation renderer. The simulator remains the authoritative source of every state. */
Miki.Motor3D=(()=>{
 const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};
 function observable(v={}){return {motor:!!v.motor,q:!!v.q,stopOk:!!v.stopOk,start:!!v.start,live:!!v.live}}
 // Accessible X1 test terminals expose the existing model nodes, not a second electrical model.
 const testTerminals=Object.freeze([
  ['supply','24 V'],['local','L+'],['s0in','S0:11'],['s0out','I0.0'],['start','I0.1'],['q','Q0.0'],
  ['f2in','F2:1'],['f2out','F2:2'],['k1out','K1:14'],['motor','M1+'],['zero','0 V']
 ].map(([key,label],i)=>Object.freeze({key,label,number:i+1})));
 // Physical ports refer exclusively to the original model nodes. Each position has its own identity.
 const cabinetCatalog=Object.freeze({
  PS1:{name:'PS1 · Fuente de alimentación',description:'Proporciona los 24 V CC ideales de la instalación. La fuente y la CPU están aguas arriba del seccionamiento local.',sheet:'control',point:'supply'},
  PLC:{name:'PLC · Unidad de control',description:'Lee I0.0 (paro) e I0.1 (marcha) y emite Q0.0. Los indicadores describen las señales, no el estado interno de los componentes.',sheet:'control',point:'q',relation:'PLC'},
  QS1:{name:'QS1 · Seccionador local',description:'El seccionador abre o cierra la alimentación local de mando y potencia. No actúa como un magnetotérmico automático. PS1 y la CPU quedan aguas arriba.',sheet:'control',point:'local',relation:'QS1'},
  F2:{name:'F2 · Portafusible de potencia',description:'El portafusibles es el soporte que aloja el fusible de la rama del motor. El cartucho protege frente a sobrecorrientes; su aspecto no confirma que esté sano.',sheet:'power',point:'f2in',relation:'F2'},
  K1:{name:'K1 · Relé de mando',description:'La bobina A1/A2 recibe la orden del PLC; el contacto 13/14 gobierna el paso de corriente al motor. Es el mismo componente en mando y potencia.',sheet:'control',point:'q',relation:'K1'},
  X1:{name:'X1 · Regleta de prueba',description:'Once puntos didácticos identificados con sus nodos y un borne PE separado, sin medida disponible. No es un plano de cableado para una instalación real.',sheet:'control',point:'supply'},
  M1:{name:'M1 · Motor de la cinta',description:'Transforma la alimentación de potencia en movimiento. Mide su alimentación desde X1.',sheet:'power',point:'motor',relation:'M1'},
  S0:{name:'S0 / S1 · Mando de la cinta',description:'S0 (paro, NC) y S1 (marcha, NO) actúan sobre el PLC. El piloto verde indica que M1 funciona, no solo que hay orden. Los puntos de ensayo están en X1.',sheet:'control',point:'s0out',relation:'S0'}
 });
 const physicalPorts=Object.freeze([
  ['PS1:+','PS1','supply','+24 V'],['PS1:M','PS1','zero','M / 0 V'],
  ['PLC:L+','PLC','supply','L+ CPU'],['PLC:M','PLC','zero','M'],['PLC:I0.0','PLC','s0out','I0.0'],['PLC:I0.1','PLC','start','I0.1'],['PLC:Q0.0','PLC','q','Q0.0'],
  ['QS1:1','QS1','supply','1 / entrada'],['QS1:2','QS1','local','2 / salida'],
  ['F2:1','F2','f2in','1 / entrada'],['F2:2','F2','f2out','2 / salida'],
  ['K1:A1','K1','q','A1'],['K1:A2','K1','zero','A2'],['K1:13','K1','f2out','13'],['K1:14','K1','k1out','14']
 ].map(([id,component,key,label])=>Object.freeze({id,component,key,label})));
 const portById=new Map(physicalPorts.map(p=>[p.id,p]));
 function resolvePort(key,id){const p=portById.get(id);if(p&&p.key===key)return p;const t=testTerminals.find(t=>t.key===key);return t?{id:key,component:'X1',key,label:'X1:'+t.number+' · '+t.label}:null}
 function componentPorts(id){if(id==='X1')return testTerminals.map(t=>resolvePort(t.key,t.key));if(id==='S0')return ['s0in','s0out','start','zero'].map(k=>resolvePort(k,k));if(id==='M1')return ['motor','zero'].map(k=>resolvePort(k,k));return physicalPorts.filter(p=>p.component===id)}
 // Display-only instrument: the original measurement button remains the only evidence path.
 const meterModes=Object.freeze([{key:'off',label:'OFF',name:'Apagado'},{key:'dc',label:'V⎓',name:'Tensión continua'},{key:'ac',label:'V~',name:'Tensión alterna'},{key:'ohm',label:'Ω',name:'Resistencia'},{key:'continuity',label:'♪',name:'Continuidad'},{key:'amp',label:'A',name:'Corriente'}]);
 const meterRanges=Object.freeze(['auto','20','200']);
 function meterReading(mode,range,red,black,nodes={}){
  if(mode==='off')return {display:'—',unit:'',status:'Multímetro apagado',recordable:false};
  if(mode!=='dc')return {display:'—',unit:'',status:'Modo no simulado: '+(meterModes.find(m=>m.key===mode)?.name||mode)+'. Solo tensión continua de 24 V CC.',recordable:false};
  if(!red||!black||!testTerminals.some(t=>t.key===red)||!testTerminals.some(t=>t.key===black))return {display:'—',unit:'V',status:'Conecta las dos puntas en los puntos de medida',recordable:false};
  if(!Object.hasOwn(nodes,red)||!Object.hasOwn(nodes,black)||!Number.isFinite(nodes[red])||!Number.isFinite(nodes[black]))return {display:'—',unit:'V',status:'Lectura no disponible',recordable:false};
  const value=nodes[red]-nodes[black];
  if(range!=='auto'&&Math.abs(value)>Number(range))return {display:'OL',unit:'V',status:'Fuera de rango: selecciona una escala mayor',recordable:false};
  return {display:value.toFixed(1),unit:'V',status:'Lectura en directo · registra para guardar evidencia',recordable:true,value};
 }
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 // Limit the target to the workstation and the camera to the hall interior.
 function cameraFrame({target,radius,yaw,pitch}){
  const t=[clamp(target[0],-4.8,4.7),clamp(target[1],.55,3.05),clamp(target[2],-1.6,1.8)];
  pitch=clamp(pitch,.035,1.25);
  const dir=[Math.cos(pitch)*Math.sin(yaw),Math.sin(pitch),Math.cos(pitch)*Math.cos(yaw)];
  const min=[-16.5,.20,-10.65],max=[16.5,6.85,10.65];
  let d=clamp(radius,1.75,14);
  for(let i=0;i<3;i++){if(dir[i]>.0001)d=Math.min(d,(max[i]-t[i])/dir[i]);else if(dir[i]<-.0001)d=Math.min(d,(min[i]-t[i])/dir[i])}
  return {target:t,position:t.map((n,i)=>n+d*dir[i]),radius:d,pitch};
 }
 // Both 3D renderers use a loading mask before the first paint, never a 2D preview.
 function loadingViewport(host,svg){
  const area=svg.parentElement,loader=el('div','scene3d-loader'),label=el('span','','Cargando fábrica 3D…');
  loader.setAttribute('role','status');loader.setAttribute('aria-live','polite');loader.append(label);area.append(loader);
  const pending=on=>{host.classList.toggle('scene3d-pending',on);area.classList.toggle('scene3d-pending-viewport',on);area.setAttribute('aria-busy',String(on));loader.hidden=!on};
  pending(true);return pending;
 }
 function mount(host,svg,onSelect,onAction){
  const area=svg.parentElement,bar=el('div','motor3d-bar'),stage=el('div','motor3d-stage'),message=el('span','motor3d-message','Preparando instalación 3D…'),tools=el('div','motor3d-tools');
  stage.hidden=true;area.append(stage);host.prepend(bar);const pending=loadingViewport(host,svg);let state=observable(),renderer=null,enabled=false,loading=false,wanted=false,contextLost=false;
  let measuring=false,probe='red',selected='',intervention={allowed:null,diagnosed:false,repaired:false};
  let mode='dc',range='auto',placed={red:null,black:null},locations={red:null,black:null},lastOriginal=null,liveNodes={},lastRecord='';
  const meterBar=el('div','motor3d-meter'),repairBar=el('div','motor3d-repair');
  meterBar.hidden=repairBar.hidden=true;bar.after(repairBar,meterBar);
  meterBar.setAttribute('role','group');meterBar.setAttribute('aria-label','Multímetro en planta 3D');meterBar.title='Bornes de prueba didácticos X1 del modelo de 24 V CC; no son un plano de montaje real.';
  repairBar.setAttribute('role','group');repairBar.setAttribute('aria-label','Intervención en planta 3D');
  const btn=(name,action,container=bar)=>{const b=el('button','n1-camera-button',name);b.type='button';b.onclick=action;container.append(b);return b};
  const retry=btn('Reintentar vista 3D',()=>activate(true));retry.hidden=true;
  bar.append(tools,message);tools.hidden=true;
  const presets=Object.entries({'General':'general','Armario':'cabinet','Bornes X1':'terminals','Motor':'motor','Cinta':'belt','Botonera':'panel'}),viewButtons=new Map();
  function chooseView(key){viewButtons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===key)));renderer?.preset(key)}
  presets.forEach(([label,key])=>{const b=btn(label,()=>chooseView(key),tools);b.setAttribute('aria-pressed',String(key==='general'));viewButtons.set(key,b);if(key==='general')b.title='Restablecer cámara a la vista general'});
  btn('Abrir / cerrar armario',()=>renderer?.door(),tools);
  btn('−',()=>renderer?.zoom(1.2),tools).setAttribute('aria-label','Alejar cámara 3D');
  btn('+',()=>renderer?.zoom(.83),tools).setAttribute('aria-label','Acercar cámara 3D');
  const cabinetMenu=el('select','motor3d-component-menu');cabinetMenu.setAttribute('aria-label','Componente 3D del cuadro');
  cabinetMenu.append(new Option('Componentes del cuadro',''));
  for(const id of ['PS1','PLC','QS1','F2','K1','X1'])cabinetMenu.append(new Option(cabinetCatalog[id].name,id));
  cabinetMenu.onchange=()=>{if(cabinetMenu.value)selectedComponent(cabinetMenu.value)};
  tools.append(cabinetMenu);
  const measureMode=btn('Medir en 3D',()=>setMeasuring(!measuring),tools);measureMode.setAttribute('aria-pressed','false');
  const instrument=el('div','motor3d-instrument'),panel=el('div','motor3d-instrument-controls'),screen=el('div','motor3d-lcd');
  instrument.append(el('div','motor3d-brand','MULTÍMETRO DIGITAL'),screen);
  const screenTop=el('div','motor3d-lcd-top'),readout=el('output','motor3d-reading','—'),unit=el('span','motor3d-unit','V');
  readout.setAttribute('aria-label','Lectura del multímetro 3D');readout.setAttribute('aria-live','polite');
  const digits=el('div','motor3d-digits');digits.append(readout,unit);
  screen.append(screenTop,digits);
  const rotary=el('div','motor3d-rotary'),dial=el('div','motor3d-dial'),modeGroup=el('div','motor3d-modes');
  modeGroup.setAttribute('role','group');modeGroup.setAttribute('aria-label','Modo de medición');
  const modeButtons=new Map();
  for(const [index,m] of meterModes.entries()){
   const button=btn(m.label,()=>{mode=m.key;syncMeter()},modeGroup);
   button.setAttribute('aria-label',m.name);button.title=m.name;modeButtons.set(m.key,button);
   button.dataset.index=index;
  }
  rotary.append(dial,modeGroup);instrument.append(rotary);
  const jacks=el('div','motor3d-jacks');jacks.append(el('span','motor3d-jack black','COM'),el('span','motor3d-jack red','V Ω'));instrument.append(jacks);
  const controlsHeader=el('div','motor3d-meter-title','Puntas de prueba · componentes y X1');
  const instructions=el('p','motor3d-meter-instructions','Elige una punta y toca un terminal de prueba ámbar del componente o de X1. También puedes usar la lista.');
  const probeRow=el('div','motor3d-probe-row');
  const red=btn('Roja · V',()=>setProbe('red'),probeRow),black=btn('Negra · COM',()=>setProbe('black'),probeRow);
  red.classList.add('probe-red');black.classList.add('probe-black');
  const pointSelect=el('select','motor3d-point');pointSelect.setAttribute('aria-label','Punto de prueba X1 o componente');
  pointSelect.append(new Option('Selecciona un punto de medida',''));
  const x1Group=el('optgroup');x1Group.label='Regleta X1';
  for(const p of testTerminals)x1Group.append(new Option('X1:'+p.number+' · '+p.label,p.key));pointSelect.append(x1Group);
  for(const id of ['PS1','PLC','QS1','F2','K1']){
   const g=el('optgroup');g.label=cabinetCatalog[id].name;
   for(const p of componentPorts(id))g.append(new Option(p.id+' · '+p.label,p.id));pointSelect.append(g);
  }
  pointSelect.onchange=()=>{const id=pointSelect.value;if(id){const p=portById.get(id);if(p)renderer?.select(p.component);else chooseView('terminals');choosePoint(p?.key||id,id)}else disconnect(probe)};
  const disconnectButton=btn('Retirar punta',()=>disconnect(probe),probeRow);
  const pointRow=el('div','motor3d-point-row');pointRow.append(pointSelect,disconnectButton);
  const pair=el('div','motor3d-pair');pair.setAttribute('aria-live','polite');
  const pairRed=el('span','motor3d-pair-red'),pairBlack=el('span','motor3d-pair-black');pair.append(pairRed,pairBlack);
  const rangeLabel=el('label','motor3d-range-label','Escala CC');
  const rangeSelect=el('select','motor3d-range');rangeSelect.setAttribute('aria-label','Escala de tensión continua');
  for(const [value,name] of [['auto','AUTO'],['20','20 V'],['200','200 V']])rangeSelect.append(new Option(name,value));
  rangeSelect.onchange=()=>{range=rangeSelect.value;syncMeter()};rangeLabel.append(rangeSelect);
  const actionRow=el('div','motor3d-point-row');
  const record=btn('Registrar medida',()=>{syncMeter();if(record.disabled)return;document.getElementById('measureBtn').click();lastRecord='Registrada: '+readout.textContent+' V · '+labelPoint(placed.red,locations.red)+' / '+labelPoint(placed.black,locations.black);syncMeter()},actionRow);
  record.classList.add('motor3d-register');actionRow.prepend(rangeLabel);
  const status=el('div','motor3d-meter-status');status.setAttribute('aria-live','polite');
  const saved=el('div','motor3d-meter-saved');saved.setAttribute('aria-live','polite');
  panel.append(controlsHeader,instructions,probeRow,pointRow,pair,actionRow,status,saved);
  meterBar.append(instrument,panel);
  const repairStatus=el('span','motor3d-repair-status'),repairButton=btn('Sustituir componente seleccionado',()=>{
   if(measuring||!intervention.allowed||selected!==intervention.allowed)return;
   const detail={component:selected,accepted:false};host.dispatchEvent(new CustomEvent('miki-3d-repair-request',{detail}));
   if(detail.accepted)renderer?.replaceComponent(detail.component);
  },repairBar);
  repairBar.prepend(repairStatus);
  function refreshRepair(){
   repairBar.hidden=!enabled||!intervention.diagnosed||intervention.repaired;
   repairButton.disabled=measuring||!intervention.allowed||selected!==intervention.allowed;
   repairButton.textContent=intervention.allowed&&selected===intervention.allowed?'Sustituir '+selected:'Sustituir componente seleccionado';
   repairStatus.textContent=intervention.allowed?(measuring?'Preparación completada · sal de medición y selecciona el componente':selected===intervention.allowed?'Preparación completada · sustitución autorizada':'Preparación completada · selecciona el componente diagnosticado en la fábrica'):'Sigue la preparación de la intervención en Diagnóstico.';
  }
  host.addEventListener('miki-3d-intervention',e=>{intervention=e.detail;refreshRepair()});
  const labelPoint=(key,id)=>{const p=resolvePort(key,id);return p?(p.component==='X1'?p.label:p.id+' · '+p.label):'Sin conectar'};
  const showText=(node,value)=>{if(node.textContent!==value)node.textContent=value};
  function syncMeter(){
   const p=document.getElementById('point'),n=document.getElementById('negative1');
   if(!p||!n)return;
   const originals={red:p.value,black:n.value};
   if(lastOriginal)for(const side of ['red','black'])if(originals[side]!==lastOriginal[side]){placed[side]=originals[side];locations[side]=originals[side]}
   lastOriginal=originals;
   const result=meterReading(mode,range,placed.red,placed.black,liveNodes);
   showText(pairRed,'Roja: '+labelPoint(placed.red,locations.red));showText(pairBlack,'Negra: '+labelPoint(placed.black,locations.black));
   pairRed.dataset.connected=String(!!placed.red);pairBlack.dataset.connected=String(!!placed.black);
   showText(readout,result.display);showText(unit,result.unit);
   showText(screenTop,mode==='dc'?'DC · '+(range==='auto'?'AUTO':range+' V'):meterModes.find(m=>m.key===mode)?.label||'');
   showText(status,result.status);showText(saved,lastRecord);saved.hidden=!lastRecord;
   screen.dataset.power=String(mode!=='off');screen.dataset.overload=String(result.display==='OL');
   pointSelect.value=locations[probe]||'';rangeSelect.value=range;rangeSelect.disabled=mode!=='dc';
   record.disabled=!result.recordable;disconnectButton.disabled=!placed[probe];
   for(const [key,button] of modeButtons)button.setAttribute('aria-pressed',String(key===mode));
   dial.style.setProperty('--dial-angle',(-125+meterModes.findIndex(m=>m.key===mode)*50)+'deg');
   renderer?.setProbes(locations.red,locations.black);
  }
  function setProbe(side,sync=true){probe=side;if(sync){const buttons=document.querySelectorAll('#scheme .probeToggle button');buttons[side==='red'?0:1]?.click()}red.setAttribute('aria-pressed',String(side==='red'));black.setAttribute('aria-pressed',String(side==='black'));syncMeter()}
  document.querySelectorAll('#scheme .probeToggle button').forEach((b,n)=>b.addEventListener('click',()=>setProbe(n?'black':'red',false)));
  function choosePoint(key,id=key){
   const p=resolvePort(key,id);if(!p)return;
   const select=document.getElementById(probe==='red'?'point':'negative1');
   if(!select)return;placed[probe]=key;locations[probe]=p.id;if(lastOriginal)lastOriginal[probe]=key;select.value=key;select.dispatchEvent(new Event('change',{bubbles:true}));syncMeter();
  }
  function disconnect(side){placed[side]=null;locations[side]=null;syncMeter()}
  host.addEventListener('miki-3d-new-case',()=>{placed={red:null,black:null};locations={red:null,black:null};lastOriginal=null;lastRecord='';mode='dc';range='auto';setProbe('red',false)});
  function setMeasuring(on,focus=true){
   measuring=on;meterBar.hidden=!enabled||!on;host.classList.toggle('motor3d-measuring',enabled&&on);measureMode.setAttribute('aria-pressed',String(on));renderer?.setMeasuring(on);
   if(on&&focus)chooseView('terminals');
   setProbe(probe);refreshRepair();
  }
  function selectedComponent(id){viewButtons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===(id==='X1'?'terminals':id==='M1'?'motor':id==='CV-01'?'belt':id==='S0'?'panel':'cabinet'))));selected=id;cabinetMenu.value=cabinetCatalog[id]&&['PS1','PLC','QS1','F2','K1','X1'].includes(id)?id:'';renderer?.select(id);refreshRepair();onSelect(id)}
  function show(on){enabled=on;stage.hidden=!on;host.classList.toggle('motor3d-active',on);retry.hidden=on;tools.hidden=!on;message.textContent=on?'Arrastra para girar · rueda para zoom · botón derecho para desplazar':'Vista de respaldo disponible';setMeasuring(measuring,false);refreshRepair();host.dispatchEvent(new CustomEvent('miki-3d-view',{detail:{active:on}}));if(on)renderer?.firstFrame();pending(false)}
  async function activate(on){
   wanted=on;if(!on){show(false);return}if(renderer){if(contextLost){message.textContent='Esperando recuperación gráfica. Puedes continuar en 2D.';return}show(true);return}if(loading)return;
   loading=true;pending(true);retry.hidden=true;message.textContent='Cargando instalación 3D…';
   try{const T=await import('./three.module.min.js');renderer=build(T,stage,selectedComponent,onAction,choosePoint,()=>enabled);renderer.update(state);const canvas=stage.querySelector('canvas');canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();contextLost=true;show(false);message.textContent='La vista 3D se ha interrumpido. Puedes continuar en 2D.'});canvas.addEventListener('webglcontextrestored',()=>{contextLost=false;if(wanted)show(true)});show(wanted)}
   catch(error){renderer=null;stage.replaceChildren();show(false);message.textContent='No se pudo iniciar la vista 3D. Puedes continuar en 2D.';console.warn('MIKI 3D:',error)}
   finally{loading=false}
  }
  return {update(v){state=observable(v);liveNodes=Object.fromEntries(testTerminals.filter(t=>Object.hasOwn(v.nodes||{},t.key)).map(t=>[t.key,v.nodes[t.key]]));renderer?.update(state);syncMeter()},activate,select(id){selected=id;cabinetMenu.value=cabinetCatalog[id]&&['PS1','PLC','QS1','F2','K1','X1'].includes(id)?id:'';refreshRepair();if(enabled)renderer?.select(id)},measureComponent(id){if(!enabled)return;setMeasuring(true,false);renderer?.select(id);if(id==='M1'||id==='S0')renderer?.preset('terminals')},connectPort(key,id){if(!enabled)return;setMeasuring(true,false);const p=resolvePort(key,id);if(p){renderer?.select(p.component);choosePoint(key,p.id)}}};
 }
 function build(T,stage,onSelect,onAction,onProbe,visible){
  const scene=new T.Scene();scene.background=new T.Color(0xbfcbd0);scene.fog=new T.Fog(0xbfcbd0,22,48);
  const camera=new T.PerspectiveCamera(39,1,.05,70),r=new T.WebGLRenderer({antialias:true,alpha:false});
  r.setPixelRatio(Math.min(window.devicePixelRatio||1,1.7));r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.08;
  r.domElement.setAttribute('aria-label','Vista 3D interactiva de la estación CV-01');r.domElement.tabIndex=0;stage.append(r.domElement);
  const hemi=new T.HemisphereLight(0xffffff,0x677c8b,1.65);scene.add(hemi);
  const key=new T.DirectionalLight(0xfff6e8,2.65);key.position.set(-5,9,6);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-10,right:10,top:8,bottom:-8,near:.1,far:28});key.shadow.bias=-.0002;scene.add(key);
  const fill=new T.DirectionalLight(0xd4e8ff,1.05);fill.position.set(6,5,-4);scene.add(fill);
  const mat=(color,metalness=0,roughness=.65)=>new T.MeshStandardMaterial({color,metalness,roughness});
  const steel=mat(0xaebbc0,.42,.49),dark=mat(0x263946,.34,.58),rubber=mat(0x252b30,0,.93),blue=mat(0x245d78,.22,.46),white=mat(0xd9e1e2,.10,.55),black=mat(0x202c34,.12),yellow=mat(0xf4bf40),orange=mat(0xc38342),cardboard=mat(0xc29963),tape=mat(0xe6c591),rail=mat(0x82949c,.42,.5),wireRed=mat(0xb53636),wireBlue=mat(0x37699a),wireBlack=mat(0x233440),wireGreen=mat(0x6da147);
  const group=(parent,x=0,y=0,z=0,id)=>{let g=new T.Group();g.position.set(x,y,z);if(id)g.userData.component=id;parent.add(g);return g};
  function shape(parent,geo,m,x,y,z){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
  const box=(parent,w,h,d,m,x=0,y=0,z=0)=>shape(parent,new T.BoxGeometry(w,h,d),m,x,y,z);
  function cyl(parent,rad,len,m,x,y,z,axis='z',segments=32){const o=shape(parent,new T.CylinderGeometry(rad,rad,len,segments),m,x,y,z);if(axis==='z')o.rotation.x=Math.PI/2;if(axis==='x')o.rotation.z=Math.PI/2;return o}
  function line(parent,points,m,radius=.022){return shape(parent,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),Math.max(12,points.length*7),radius,6,false),m,0,0,0)}
  function plate(parent,text,x,y,z,w=.8,h=.22,bg='#203a4d',fg='#ffffff'){
   const canvas=document.createElement('canvas');canvas.height=192;canvas.width=Math.max(128,Math.min(1536,Math.round(canvas.height*w/h)));const ctx=canvas.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,canvas.width,canvas.height);ctx.font='bold 124px Segoe UI, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=fg;ctx.fillText(text,canvas.width/2,canvas.height/2,canvas.width*.91);
   const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(4,r.capabilities.getMaxAnisotropy());const p=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}));p.position.set(x,y,z);parent.add(p);return p
  }
  function warningSign(parent,x,y,z){
   const c=document.createElement('canvas');c.width=128;c.height=128;const ctx=c.getContext('2d');
   ctx.fillStyle='#f8c840';ctx.strokeStyle='#20262a';ctx.lineWidth=7;ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(64,8);ctx.lineTo(119,111);ctx.lineTo(9,111);ctx.closePath();ctx.fill();ctx.stroke();
   ctx.fillStyle='#20262a';ctx.beginPath();ctx.moveTo(69,28);ctx.lineTo(45,68);ctx.lineTo(65,68);ctx.lineTo(53,99);ctx.lineTo(84,58);ctx.lineTo(64,58);ctx.closePath();ctx.fill();
   const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(4,r.capabilities.getMaxAnisotropy());const p=new T.Mesh(new T.PlaneGeometry(.31,.31),new T.MeshBasicMaterial({map:tex,transparent:true}));p.position.set(x,y,z);parent.add(p);
  }
  // A single uncluttered industrial hall; architecture is outside the diagnostic station.
  const concrete=mat(0x819197,.04,.89),wall=mat(0xc0cbd0,0,.85),wallLow=mat(0x9caeb2,0,.83),struct=mat(0x748995,.25,.59),glass=mat(0xb0ccda,.15,.3),safety=mat(0xd4a72e,0,.68);
  const floor=shape(scene,new T.PlaneGeometry(80,80),concrete,0,-.045,0);floor.rotation.x=-Math.PI/2;floor.castShadow=false;
  // Floor joints and an understated safety perimeter, not a simulator grid.
  for(let i=-6;i<=6;i++){box(scene,.012,.007,38,wallLow,i*3,-.034,0);box(scene,38,.007,.012,wallLow,0,-.034,i*3)}
  for(const z of [-2.15,2.15])box(scene,10.5,.008,.055,safety,.2,-.028,z);
  for(const x of [-5.05,5.45])box(scene,.055,.008,4.35,safety,x,-.028,0);
  // Wall shells use front faces looking inward, to avoid hiding the machinery during orbit.
  function wallPlane(w,h,x,y,z,rotation,material){const o=shape(scene,new T.PlaneGeometry(w,h),material,x,y,z);o.rotation.y=rotation;o.castShadow=false;return o}
  for(const z of [-12,12]){const angle=z<0?0:Math.PI;wallPlane(36,7.5,0,3.75,z,angle,wall);wallPlane(36,1.05,0,.525,z+(z<0?.03:-.03),angle,wallLow)}
  for(const x of [-18,18]){const angle=x<0?Math.PI/2:-Math.PI/2;wallPlane(24,7.5,x,3.75,0,angle,wall);wallPlane(24,1.05,x+(x<0?.03:-.03),.525,0,angle,wallLow)}
  for(const x of [-14,-7,0,7,14]){
    box(scene,.24,7.6,.35,struct,x,3.75,-11.8);
    box(scene,.24,.31,23.5,struct,x,7.4,0);
    if(x<14){box(scene,5.8,1.45,.055,glass,x+3.5,5.85,-11.94);
      for(const dx of [-2.88,0,2.88])box(scene,.06,1.5,.09,struct,x+3.5+dx,5.85,-11.87);
      for(const y of [5.12,6.58])box(scene,5.9,.065,.09,struct,x+3.5,y,-11.87)}
    box(scene,2.4,.09,.26,white,x,7.16,-3);box(scene,2.4,.09,.26,white,x,7.16,4);
  }
  for(const x of [-17.8,17.8])for(const z of [-8,0,8])box(scene,.32,7.5,.28,struct,x,3.75,z);
  // Rear service door and wall strip.
  box(scene,3.8,3.25,.08,steel,11,1.66,-11.91);
  for(let y=.22;y<3.2;y+=.25)box(scene,3.75,.026,.025,struct,11,y,-11.856);
  box(scene,4.08,.12,.17,struct,11,3.31,-11.85);

  const base=box(scene,9.3,.16,3.5,mat(0xa5b3ba,.08,.72),.2,.06,0);
  box(scene,9.2,.032,.06,dark,.2,.125,1.76);
  // Conveyor frame, longitudinal rollers and belt surface. Travel is visual only.
  const belt=group(scene,1.7,0,0,'CV-01');const len=4.8,half=len/2;
  for(const z of [-.68,.68]){
   box(belt,len,.23,.12,steel,0,1.36,z);box(belt,len,.04,.06,dark,0,1.38,z+.066);
   for(const x of [-1.95,1.95]){box(belt,.15,1.28,.15,steel,x,.74,z);box(belt,.4,.06,.36,dark,x,.19,z);box(belt,.07,1.15,.025,rail,x,.77,z+.08)}
   box(belt,4.0,.13,.11,steel,0,.45,z);
   for(const x of [-2,2]){box(belt,.18,.38,.16,blue,x,1.4,z+.08);cyl(belt,.09,.04,steel,x,1.4,z+.18)}
  }
  for(const x of [-2.15,2.15]){box(belt,.12,.13,1.22,steel,x,.43,0);cyl(belt,.16,1.16,steel,x,1.53,0)}
  box(belt,4.3,.105,1.14,rubber,0,1.6,0);
  const treads=[];for(let i=0;i<27;i++)treads.push(box(belt,.025,.009,1.1,mat(0x43525b),-2.15+i*.16,1.657,0));
  plate(belt,'CV-01',-.7,1.34,.752,1.02,.18);plate(belt,'TRANSPORTE',1.25,1.34,.752,1.35,.17,'#d7e1e4','#38576a');
  const crate=group(belt,-1.7,1.92,0);box(crate,.51,.51,.51,cardboard);box(crate,.12,.012,.51,tape,0,.261,0);box(crate,.12,.51,.012,tape,0,0,.261);plate(crate,'MIKI',0,-.11,.267,.29,.13,'#c19862','#604c34');
  // Finned motor and an output-side gearbox; axis and fan are real 3D meshes.
  const motor=group(belt,1.55,1.0,1.04,'M1');box(motor,.82,.09,.55,dark,0,-.32,-.1);box(motor,.65,.52,.33,blue,0,0,-.19);
  cyl(motor,.32,.61,blue,0,0,.17);cyl(motor,.35,.08,steel,0,0,-.16);cyl(motor,.34,.12,dark,0,0,.52);
  for(let i=0;i<18;i++){const a=i*Math.PI/9;const fin=box(motor,.042,.10,.53,blue,Math.sin(a)*.33,Math.cos(a)*.33,.16);fin.rotation.z=-a}
  box(motor,.33,.16,.28,blue,0,.37,.11);box(motor,.39,.04,.31,steel,0,.48,.11);
  const fan=group(motor,0,0,.595);cyl(fan,.24,.03,black,0,0,0);for(let i=0;i<7;i++){const a=i*2*Math.PI/7;const blade=box(fan,.055,.18,.019,steel,Math.sin(a)*.13,Math.cos(a)*.13,.027);blade.rotation.z=-a}
  cyl(fan,.08,.04,steel,0,0,.04);for(let i=0;i<7;i++)cyl(motor,.008,.53,dark,0, (i-3)*.07,.65,'x',8);
  plate(motor,'M1',0,-.39,.66,.48,.16);
  // Cabinet with mounting backplate, DIN rails, slotted ducts and fixed routing.
  // Electrical enclosure: one dedicated backplate, distinct silhouettes and permanent references.
  const cabinet=group(scene,-2.8,0,-.05);cabinet.scale.set(1.13,1.04,1);
  const enclosure=mat(0xbfcbd0,.24,.46),backplate=mat(0xdce1df,.36,.57),ductMat=mat(0xc9d1d1,.04,.65),labelGray='#e9efef',labelInk='#203645';
  box(cabinet,2.29,.16,.91,dark,0,.24,0);box(cabinet,2.25,2.76,.075,enclosure,0,1.68,-.46);
  for(const x of [-1.10,1.10]){box(cabinet,.075,2.76,.91,enclosure,x,1.68,0);box(cabinet,.055,2.69,.035,steel,x,1.68,.47)}
  for(const y of [.34,3.02])box(cabinet,2.25,.075,.91,enclosure,0,y,0);
  box(cabinet,2.09,2.57,.055,backplate,0,1.68,-.38);
  for(const x of [-.97,.97])for(const y of [.48,2.88])cyl(cabinet,.026,.014,rail,x,y,-.342,'z',12);
  function duct(x,y,w,h){
   box(cabinet,w,h,.14,ductMat,x,y,-.25);
   const vertical=h>w,n=Math.floor((vertical?h:w)/.117);
   for(let i=0;i<n;i++){const pos=(i-(n-1)/2)*.117;box(cabinet,vertical?w*.72:.028,vertical?.028:h*.72,.025,rail,x+(vertical?0:pos),y+(vertical?pos:0),-.168)}
   box(cabinet,vertical?.035:w,.035,vertical?h*.001:.025,steel,x,y,-.165);
  }
  duct(-.99,1.68,.14,2.49);duct(.99,1.68,.14,2.49);duct(0,2.10,1.94,.13);duct(0,1.19,1.94,.14);duct(0,.52,1.94,.13);
  function din(y){box(cabinet,1.92,.13,.06,rail,0,y,-.28);for(const dy of [-.054,.054])box(cabinet,1.92,.022,.035,steel,0,y+dy,-.23);for(let n=0;n<10;n++)box(cabinet,.075,.032,.01,black,-.82+n*.18,y,-.24)}
  for(const y of [2.50,1.60,.84])din(y);
  plate(cabinet,'ALIMENTACIÓN Y CONTROL',0,2.89,-.30,1.45,.095,labelGray,labelInk);
  plate(cabinet,'SECCIONAMIENTO Y POTENCIA',0,1.99,-.30,1.64,.095,labelGray,labelInk);
  const testStrip=group(cabinet);testStrip.visible=false;
  const markers=new Map();
  function terminal(parent,id,x,y,z,caption,dy,tagWidth=.18){
   const p=portById.get(id)||resolvePort(id,id);if(!p||markers.has(p.id))throw Error('Unknown or duplicate terminal '+id);
   // Normal socket/screw remains visible; the amber test target is visible only in measurement mode.
   cyl(parent,.044,.035,black,x,y,z,'z',20);
   cyl(parent,.031,.044,steel,x,y,z+.004,'z',20);
   box(parent,.04,.008,.005,dark,x,y,z+.029);
   const g=group(parent,x,y,z+.037);g.userData.probe=p.key;g.userData.portId=p.id;
   const m=mat(0xe4b34c,.22,.46);cyl(g,.044,.026,m,0,0,0,'z',24);cyl(g,.016,.028,black,0,0,.004,'z',16);g.visible=false;
   if(caption){box(parent,tagWidth,.076,.018,white,x,y+dy,z+.027);plate(parent,caption,x,y+dy,z+.038,tagWidth,.075,'#e7ebea','#1c3240')}
   markers.set(p.id,{g,m,p});
  }
  const lamp=(parent,x,y,z)=>{const m=new T.MeshStandardMaterial({color:0x5d6e72,emissive:0x000000,roughness:.36});cyl(parent,.034,.025,m,x,y,z);return m};
  // PS1: narrow ventilated power supply, DIN mounting and clearly labelled DC output.
  const ps=group(cabinet,-.60,2.51,-.20,'PS1'),pscase=mat(0xd9e1df,.15,.49),psface=mat(0x405866,.13,.52);
  box(ps,.55,.57,.36,pscase);box(ps,.52,.36,.035,psface,0,.035,.192);
  plate(ps,'PS1',0,.17,.221,.40,.105,'#203c4d');plate(ps,'24 V DC',0,.015,.218,.36,.088,'#e9efef','#203645');
  for(let i=0;i<5;i++){box(ps,.32,.014,.025,dark,-.025,-.062-i*.025,.213);box(ps,.018,.30,.022,rail,-.246,-.01,-.02)}
  const psLed=lamp(ps,.195,.015,.225);plate(ps,'DC OK',.15,-.035,.225,.15,.05,'#405866');
  terminal(ps,'PS1:+',-.125,-.235,.218,'+24 V',.09,.21);terminal(ps,'PS1:M',.125,-.235,.218,'M',.09,.15);
  // PLC: dark CPU body, removable terminal blocks, front status legends and independent I/O.
  const plc=group(cabinet,.29,2.50,-.20,'PLC'),cpu=mat(0x253d4a,.19,.52),cpuTrim=mat(0x648292,.12,.43);
  box(plc,1.09,.58,.36,cpu);box(plc,1.07,.08,.04,cpuTrim,0,.18,.194);box(plc,.91,.24,.038,black,0,-.035,.199);
  plate(plc,'PLC / CPU',-.04,.155,.224,.71,.095,'#395e73');
  const leds={run:lamp(plc,-.37,.02,.23),stop:lamp(plc,-.13,.02,.23),start:lamp(plc,.12,.02,.23),q:lamp(plc,.37,.02,.23)};
  for(const [x,name] of [[-.37,'RUN'],[-.13,'I0.0'],[.12,'I0.1'],[.37,'Q0.0']])plate(plc,name,x,-.057,.225,.225,.067,'#263b47');
  box(plc,.48,.12,.07,pscase,-.27,.232,.182);box(plc,1.02,.12,.07,pscase,0,-.235,.182);
  terminal(plc,'PLC:L+',-.37,.235,.232,'L+',-.075,.13);terminal(plc,'PLC:M',-.11,.235,.232,'M',-.075,.13);
  terminal(plc,'PLC:I0.0',-.35,-.23,.232,'I0.0',.075,.20);terminal(plc,'PLC:I0.1',0,-.23,.232,'I0.1',.075,.20);terminal(plc,'PLC:Q0.0',.35,-.23,.232,'Q0.0',.075,.20);
  // Three equipment silhouettes: reusable construction helpers with explicit terminal contracts.
  function makeIsolator(parent,x,y,z,id){
   const qs=group(parent,x,y,z,id),shell=mat(0xe0e4df,.12,.55),bezel=mat(0xe2bb39,.02,.57);
   box(qs,.54,.59,.37,shell);box(qs,.46,.34,.042,bezel,0,0,.203);cyl(qs,.139,.043,dark,0,0,.244);
   const handle=group(qs,0,0,.286);box(handle,.222,.070,.084,mat(0x9d302c,.04,.48));box(handle,.172,.028,.012,mat(0xd25a46),0,.017,.05);
   cyl(handle,.048,.036,mat(0xa32a26),0,0,.046);
   plate(qs,id,0,.183,.269,.31,.066,'#203a4d');plate(qs,'I',0,.116,.25,.060,.064,'#e8c353','#252b28');
   plate(qs,'0',.177,0,.25,.060,.064,'#e8c353','#252b28');plate(qs,'SECCIONADOR',0,-.165,.235,.42,.058,'#e7eae4','#293b42');
   terminal(qs,id+':1',0,.255,.210,'1',.077,.103);terminal(qs,id+':2',0,-.255,.210,'2',-.077,.103);
   return {object:qs,handle};
  }
  function makeFuseHolder(parent,x,y,z,id){
   const f2=group(parent,x,y,z,id),shell=mat(0xe1e4dc,.08,.51),carrier=mat(0x41494b,.1,.56),ceramic=mat(0xf4eee1,.03,.35),caps=mat(0xc0c7ca,.83,.3);
   // Slim holder, front inspection slot, generic ceramic cartridge and latch (no visual fault indicator).
   box(f2,.345,.65,.41,shell);
   box(f2,.29,.43,.075,carrier,0,.025,.243);
   box(f2,.20,.27,.030,black,0,.012,.292);
   cyl(f2,.068,.174,ceramic,0,.015,.315,'y',24);
   for(const yy of [-.095,.125]){cyl(f2,.071,.050,caps,0,yy,.315,'y',24);cyl(f2,.069,.009,steel,0,yy+.018,.315,'y',24)}
   // The carrier lip and upper orange release tab are not a breaker lever.
   for(const xx of [-.118,.118])box(f2,.033,.31,.065,carrier,xx,.015,.326);
   box(f2,.205,.048,.074,mat(0xdb9d38,.09,.43),0,.185,.326);
   box(f2,.17,.014,.025,dark,0,.187,.369);
   const windowMat=new T.MeshStandardMaterial({color:0xb8c9ca,transparent:true,opacity:.19,depthWrite:false,roughness:.18,metalness:0});
   const guard=box(f2,.189,.27,.013,windowMat,0,.015,.395);guard.castShadow=false;guard.receiveShadow=false;
   plate(f2,id,0,-.17,.296,.26,.085,'#e5e9e5','#263b47');
   plate(f2,'PORTAFUSIBLE',0,.225,.269,.32,.053,'#e5e9e5','#263b47');
   terminal(f2,id+':1',0,.29,.245,'1',.077,.10);terminal(f2,id+':2',0,-.29,.245,'2',-.077,.10);return f2;
  }
  function makeRelay(parent,x,y,z,id){
   const k1=group(parent,x,y,z,id),base=mat(0x243b45,.20,.48),cover=mat(0x849da4,.08,.35),copper=mat(0xb46a32,.62,.44),insulator=mat(0x323d40,.04,.63);
   // Plug-in relay socket and smoked transparent cover over a generic coil/contact assembly.
   box(k1,.65,.62,.40,base);
   box(k1,.42,.365,.035,cover,0,.007,.217);
   box(k1,.29,.20,.03,insulator,0,-.01,.248);
   cyl(k1,.087,.19,copper,-.081,-.022,.296,'y',24);
   for(let j=0;j<12;j++)cyl(k1,.09,.008,copper,-.081,-.105+j*.015,.296,'y',24);
   for(const yy of [-.132,.086])box(k1,.20,.035,.16,insulator,-.08,yy,.296);
   box(k1,.091,.18,.025,steel,.117,.013,.285);box(k1,.105,.025,.055,steel,.127,.080,.312);
   box(k1,.092,.028,.035,mat(0xcbb17a,.6,.35),.115,-.078,.32);
   box(k1,.028,.145,.028,steel,.16,-.02,.332);
   const clear=new T.MeshStandardMaterial({color:0xb8d3dd,transparent:true,opacity:.25,depthWrite:false,roughness:.19,metalness:0});
   for(const [w,h,d,x,y,z] of [[.42,.35,.015,0,.008,.411],[.015,.35,.17,-.21,.008,.327],[.015,.35,.17,.21,.008,.327],[.42,.015,.17,0,.183,.327]]){const pane=box(k1,w,h,d,clear,x,y,z);pane.castShadow=false;pane.receiveShadow=false}
   box(k1,.39,.073,.035,base,0,.143,.421);plate(k1,id+' · RELÉ',0,.143,.443,.37,.067,'#263f4c');
   for(const xx of [-.17,.17]){box(k1,.20,.10,.045,pscase,xx,.26,.206);box(k1,.20,.10,.045,pscase,xx,-.26,.206)}
   terminal(k1,id+':A1',-.17,.255,.24,'A1',.077,.14);terminal(k1,id+':A2',-.17,-.255,.24,'A2',-.077,.14);
   terminal(k1,id+':13',.17,.255,.24,'13',.077,.14);terminal(k1,id+':14',.17,-.255,.24,'14',-.077,.14);return k1;
  }
  const {object:qs,handle:qsHandle}=makeIsolator(cabinet,-.64,1.61,-.19,'QS1');
  const f2=makeFuseHolder(cabinet,-.06,1.60,-.18,'F2');
  const k1=makeRelay(cabinet,.56,1.61,-.18,'K1');
  // X1: readable numbered blocks with permanent function labels. PE is not a measurement node.
  const x1=group(cabinet,0,.85,-.13,'X1');
  for(const x of [-.999,.999])box(x1,.075,.36,.33,rail,x,0,0);
  const terminalPitch=.158;
  for(let i=0;i<12;i++){
   const x=(i-5.5)*terminalPitch,t=testTerminals[i],material=i===11?wireGreen:t.key==='zero'?mat(0x5086aa):t.key==='supply'||t.key==='local'?mat(0xb45b50):mat(0xd9dedb,.1);
   box(x1,.145,.32,.28,material,x,0,0);box(x1,.139,.055,.034,black,x,-.116,.153);
   plate(x1,i===11?'PE':String(t.number),x,.128,.156,.13,.070,'#f1f3ed','#233640');
   if(t)terminal(x1,t.key,x,-.007,.161,'',0);else{cyl(x1,.039,.025,steel,x,-.007,.161);box(x1,.035,.008,.004,dark,x,-.007,.179);box(x1,.14,.045,.02,yellow,x,-.08,.156)}
   plate(x1,i===11?'PE':t.label,x,-.212,.16,.154,.086,'#243f51');
  }
  plate(cabinet,'X1 · REGLETA DE PRUEBA',0,1.085,-.075,1.52,.092,labelGray,labelInk);
  if(physicalPorts.some(p=>!markers.has(p.id))||testTerminals.some(p=>!markers.has(p.key)))throw Error('Incomplete terminal geometry');
  // Probe grips and cable overlays, positioned by physical port identity, not merely by electrical node.
  const leads={};
  for(const [side,color] of [['red',0xc93038],['black',0x202c34]]){
   const g=group(testStrip);g.userData.ignorePick=true;g.visible=false;
   const grip=mat(color,.04,.64);cyl(g,.013,.105,steel,0,0,.065,'z',12);cyl(g,.027,.12,grip,0,0,.178,'z',16);cyl(g,.04,.025,grip,0,0,.115,'z',16);cyl(g,.018,.055,rubber,0,0,.26,'z',14);
   leads[side]={g,grip,key:null,cable:null};
  }
  // Individually routed labelled tails disappear into ducts; enclosed routes are not a physical wiring plan.
  const tails=[
   [-.725,2.28,wireRed],[-.475,2.28,wireBlue],[-.08,2.28,wireBlack],[.29,2.28,wireBlack],[.64,2.28,wireBlack],
   [-.64,1.355,wireRed],[-.06,1.31,wireRed],[.39,1.355,wireBlue],[.73,1.355,wireBlack]
  ];
  for(const [x,y,m] of tails){line(cabinet,[[x,y,-.015],[x,y-.065,.005],[x+.035,y-.11,-.13]],m,.015);box(cabinet,.045,.035,.032,white,x,y-.038,.02)}
  for(let i=0;i<12;i++){
   const x=(i-5.5)*terminalPitch,m=i===11?wireGreen:i===10?wireBlue:i<2?wireRed:wireBlack;
   line(cabinet,[[x,.69,-.03],[x,.63,.01],[x+.025,.55,-.13]],m,.013);box(cabinet,.043,.035,.028,white,x,.662,-.003);
   if(i===11)for(const y of [.62,.65])box(cabinet,.032,.012,.027,yellow,x,y,-.001);
  }
  for(const [x,y] of [[-.64,1.865],[-.06,1.89],[.39,1.865],[.73,1.865]])line(cabinet,[[x,y,-.02],[x,y+.065,.005],[x+.03,2.035,-.13]],x<0?wireRed:wireBlack,.015);
  line(scene,[[-2.2,.36,.15],[-1.95,.2,.17],[-1.8,.18,.06],[3.3,.18,.06],[3.3,.82,.86]],wireBlack,.038);
  const hinge=group(cabinet,-1.15,1.68,.49),door=group(hinge,1.11,0,0);box(door,2.25,2.73,.075,white);box(door,1.72,.31,.025,dark,0,.85,.047);plate(door,'CE-01',0,.89,.064,1.53,.19);plate(door,'CUADRO ELÉCTRICO',0,.65,.064,1.63,.16,'#e5e9e7','#263d4c');warningSign(door,0,.25,.065);
  const insidePlate=plate(door,'CE-01',0,.89,-.043,1.45,.19);insidePlate.rotation.y=Math.PI;box(door,.08,.30,.095,dark,.94,-.06,.08);
  for(const yy of [-.94,.94]){box(hinge,.13,.23,.09,rail,0,yy,.02);cyl(hinge,.048,.29,steel,0,yy,.085,'y',16)}
  for(const xx of [-1.03,1.03])box(door,.025,2.48,.016,dark,xx,0,-.045);for(const yy of [-1.28,1.28])box(door,2.08,.025,.016,dark,0,yy,-.045);
  // Industrial pedestal with two independent flush pushbuttons and a truthful motor-running indicator.
  function makePushStation(parent,x,y,z){
   const panel=group(parent,x,y,z,'S0'),body=mat(0x52636c,.18,.44),face=mat(0xdfe4e1,.12,.56);
   box(panel,.46,.085,.45,dark,0,-1.02,0);box(panel,.14,.81,.14,steel,0,-.58,-.045);
   box(panel,.33,.09,.27,dark,0,-.22,-.045);
   box(panel,1.035,.68,.32,body);box(panel,.985,.627,.035,face,0,0,.174);
   for(const xx of [-.45,.45])for(const yy of [-.268,.268]){cyl(panel,.025,.017,steel,xx,yy,.208,'z',16);box(panel,.029,.006,.003,dark,xx,yy,.220)}
   plate(panel,'PUESTO DE MANDO',0,.248,.199,.64,.078,'#253e50');
   const runLamp=lamp(panel,-.222,.135,.211);cyl(panel,.052,.025,black,-.222,.135,.195);plate(panel,'MOTOR EN MARCHA',.064,.135,.199,.45,.060,'#e4e9e3','#263e40');
   function push(color,xx,action,label,ref){
    const g=group(panel,xx,-.055,.210,'S0');g.userData.action=action;
    cyl(g,.118,.043,dark,0,0,.008,'z',32);cyl(g,.100,.037,steel,0,0,.033,'z',32);
    const cap=group(g,0,0,.054);cyl(cap,.084,.048,mat(color,.02,.45),0,0,0,'z',32);cyl(cap,.075,.009,mat(color,.03,.36),0,0,.028,'z',32);
    // Labels on the plate and button assembly; the click target includes the label.
    plate(g,ref+' · '+label,0,-.159,.006,.397,.077,'#e5e9e5','#1d3240');
    g.userData.cap=cap;return g;
   }
   const startButton=push(0x16864b,-.25,'start','MARCHA','S1'),stopButton=push(0xb73430,.25,'stop','PARO','S0');
   line(panel,[[0,-.32,-.06],[.01,-.65,-.10],[.04,-.99,-.13]],wireBlack,.022);
   return {panel,runLamp,startButton,stopButton};
  }
  const {panel,runLamp,startButton,stopButton}=makePushStation(scene,-.85,1.16,1.12);
  const pulses=new Map();
  function pulseButton(action){const button=action==='start'?startButton:stopButton;pulses.set(button,performance.now())}
  let target=new T.Vector3(.2,1.3,0),radius=10.4,yaw=.50,pitch=.36,doorOpen=true,doorAngle=-1.85,state=observable(),selected=null,outline=null,focusMode='general',autoFitTerminals=false;
  function cameraUpdate(){const frame=cameraFrame({target:target.toArray(),radius,yaw,pitch});target.set(...frame.target);pitch=frame.pitch;camera.position.set(...frame.position);camera.lookAt(target)}
  function zoom(factor){autoFitTerminals=false;radius=clamp(camera.position.distanceTo(target)*factor,1.75,14);cameraUpdate()}
  function setFov(){camera.fov=focusMode==='detail'||focusMode==='terminals'||focusMode==='panel'?27:clamp(39-(camera.aspect-2.6)*4.4,27,39);camera.updateProjectionMatrix()}
  function preset(key){
   const p={general:[.2,1.35,0,10.4,.50,.36],cabinet:[-2.8,1.77,.02,5.25,.02,.06],terminals:[-2.80,.91,.14,1.85,.01,.055],motor:[3.25,1.0,.93,3.2,.65,.28],belt:[1.7,1.15,0,8.0,.46,.52],panel:[-.85,1.16,1.32,2.1,.015,.06]}[key];if(!p)return;
   focusMode=key;autoFitTerminals=key==='terminals';target.set(...p.slice(0,3));[radius,yaw,pitch]=p.slice(3);if(key==='cabinet'||key==='terminals')doorOpen=true;setFov();
   if(key==='terminals')radius=Math.max(1.75,2.48/(2*Math.tan(camera.fov*Math.PI/360)*Math.max(.5,camera.aspect)));cameraUpdate();
  }
  function resize(){const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;r.setSize(w,h,false);camera.aspect=w/h;setFov();if(focusMode==='terminals'&&autoFitTerminals)radius=Math.max(1.75,2.48/(2*Math.tan(camera.fov*Math.PI/360)*Math.max(.5,camera.aspect)));cameraUpdate()}
  const observer=new ResizeObserver(resize);observer.observe(stage);cameraUpdate();hinge.rotation.y=doorAngle;
  function highlight(object){if(outline){scene.remove(outline);outline.geometry.dispose();outline.material.dispose();outline=null}selected=object;if(object){outline=new T.BoxHelper(object,0xe7a526);scene.add(outline)}}
  function select(id){let object=null;scene.traverse(o=>{if(!object&&o.userData.component===id)object=o});highlight(object);if(!object)return;if(id==='X1'){preset('terminals');return}if(['PS1','PLC','QS1','F2','K1'].includes(id)){doorOpen=true;focusMode='detail';object.getWorldPosition(target);target.z+=.12;radius=id==='PLC'?2.45:2.08;yaw=.015;pitch=.045;setFov();cameraUpdate()}else preset(id==='M1'?'motor':id==='CV-01'?'belt':id==='S0'?'panel':'general')}
  let measuring=false,replaceAnim=null;
  function setMeasuring(on){measuring=on;testStrip.visible=on;for(const {g} of markers.values())g.visible=on;if(on)doorOpen=true;stage.classList.toggle('is-measuring',on)}
  function setProbes(red,black){
   for(const [key,{m}] of markers)m.color.set(key===red&&key===black?0x9a6fca:key===red?0xd94343:key===black?0x283641:0xe4b34c);
   for(const [side,key] of [['red',red],['black',black]]){
    const l=leads[side],marker=markers.get(key),offset=red===black?(side==='red'?-.017:.017):0;
    const token=marker?key+':'+offset:null;if(l.key===token)continue;l.key=token;
    if(l.cable){testStrip.remove(l.cable);l.cable.geometry.dispose();l.cable=null}
    l.g.visible=!!marker;if(!marker)continue;
    const anchor=marker.g.getWorldPosition(new T.Vector3());testStrip.worldToLocal(anchor);const x=anchor.x+offset,y=anchor.y,z=anchor.z;
    l.g.position.set(x,y,z);l.g.rotation.x=.22;
    const direction=side==='red'?-1:1;
    const curve=new T.CatmullRomCurve3([new T.Vector3(x,y-.06,z+.29),new T.Vector3(x+direction*.10,y-.18,z+.39),new T.Vector3(x+direction*.25,y-.40,z+.24),new T.Vector3(x+direction*.32,y-.54,z+.16)]);
    l.cable=new T.Mesh(new T.TubeGeometry(curve,18,.012,8,false),l.grip);l.cable.userData.ignorePick=true;testStrip.add(l.cable);
   }
  }
  function replaceComponent(id){
   const object={S0:stopButton,F2:f2,K1:k1}[id];if(!object)return;
   if(replaceAnim)replaceAnim.object.position.copy(replaceAnim.base);
   replaceAnim={object,base:object.position.clone(),start:performance.now()};
   preset(id==='S0'?'panel':'cabinet');highlight(object);
  }
  const visibleObject=o=>{for(let node=o;node;node=node.parent)if(!node.visible||node.userData.ignorePick)return false;return true};
  const ray=new T.Raycaster(),pointer=new T.Vector2();let drag=null;
  const canvas=r.domElement;canvas.addEventListener('contextmenu',e=>e.preventDefault());
  canvas.addEventListener('pointerdown',e=>{drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,pan:e.button===2||e.shiftKey};canvas.setPointerCapture(e.pointerId)});
  canvas.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;if(Math.abs(dx)+Math.abs(dy)>2){drag.moved=true;autoFitTerminals=false}if(drag.pan){const right=new T.Vector3(Math.cos(yaw),0,-Math.sin(yaw));target.addScaledVector(right,-dx*radius*.0017);target.y+=dy*radius*.0017;}else{yaw-=dx*.007;pitch=Math.max(.06,Math.min(1.43,pitch+dy*.007))}cameraUpdate()});
  canvas.addEventListener('pointerup',e=>{if(!drag)return;const click=!drag.moved&&!drag.pan;drag=null;if(!click)return;const rect=canvas.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);ray.setFromCamera(pointer,camera);
   const hit=ray.intersectObjects(scene.children.filter(o=>o!==outline),true).find(h=>visibleObject(h.object));if(!hit)return;
   let o=hit.object;while(o&&!o.userData.component&&!o.userData.probe)o=o.parent;if(!o)return;
   if(measuring){if(o.userData.probe)onProbe(o.userData.probe,o.userData.portId);else if(o.userData.component)onSelect(o.userData.component);return}
   if(!o.userData.component)return;highlight(o);onSelect(o.userData.component);if(o.userData.action){pulseButton(o.userData.action);onAction(o.userData.action)}
  });
  canvas.addEventListener('pointercancel',()=>{drag=null});canvas.addEventListener('lostpointercapture',()=>{drag=null});canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.0012))},{passive:false});
  canvas.addEventListener('keydown',e=>{if(['+','=','-','0','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();if(e.key==='0')preset('general');else if(e.key==='+'||e.key==='=')zoom(.85);else if(e.key==='-')zoom(1.18);else{yaw+=(e.key==='ArrowLeft'?-.13:e.key==='ArrowRight'?.13:0);pitch=Math.max(.06,Math.min(1.43,pitch+(e.key==='ArrowUp'?.09:e.key==='ArrowDown'?-.09:0)));cameraUpdate()}}});
  function light(m,on){m.color.set(on?0x26c882:0x586b72);m.emissive.set(on?0x1dbf72:0x000000);m.emissiveIntensity=on?.8:0}
  function update(v){state=v;light(psLed,true);light(runLamp,v.motor);qsHandle.rotation.z=v.live?Math.PI/2:0;light(leds.run,true);light(leds.stop,v.stopOk);light(leds.start,v.start);light(leds.q,v.q);stage.dataset.motor=v.motor?'running':'stopped';stage.dataset.order=v.q?'on':'off'}
  let last=performance.now(),travel=0;
  function tick(now){requestAnimationFrame(tick);const dt=Math.min(.05,(now-last)/1000);last=now;if(!visible()||!stage.getClientRects().length)return;for(const [button,started] of pulses){const t=clamp((now-started)/240,0,1);button.userData.cap.position.z=.054-.030*Math.sin(Math.PI*t);if(t>=1)pulses.delete(button)}if(state.motor){travel=(travel+dt*.83)%4.25;fan.rotation.z-=dt*12;treads.forEach((o,i)=>o.position.x=-2.15+(i*.16+travel)%4.3);crate.position.x=-1.93+(travel%3.86)}if(replaceAnim){const a=replaceAnim,p=clamp((now-a.start)/1150,0,1);a.object.position.copy(a.base);a.object.position.z+=Math.sin(Math.PI*p)*.42;if(p>=1)replaceAnim=null}doorAngle+=((doorOpen?-1.85:0)-doorAngle)*Math.min(1,dt*8);hinge.rotation.y=doorAngle;outline?.update();r.render(scene,camera)}
  requestAnimationFrame(tick);update(state);return {update,resize,firstFrame(){resize();if(stage.clientWidth&&stage.clientHeight)r.render(scene,camera)},preset,zoom,select,setMeasuring,setProbes,replaceComponent,door(){doorOpen=!doorOpen}};
 }
 return {mount,loadingViewport,observable,cameraFrame,testTerminals,meterReading,meterModes,meterRanges,cabinetCatalog,physicalPorts,resolvePort,componentPorts};
})();
