/* N1 experimental renderer. The simulator remains the authoritative source of every state. */
Miki.Motor3D=(()=>{
 const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};
 function observable(v={}){return {motor:!!v.motor,q:!!v.q,stopOk:!!v.stopOk,start:!!v.start,live:!!v.live}}
 // Accessible X1 test terminals expose the existing model nodes, not a second electrical model.
 const testTerminals=Object.freeze([
  ['supply','24 V'],['local','L+'],['s0in','S0:11'],['s0out','I0.0'],['start','I0.1'],['q','Q0.0'],
  ['f2in','F2:1'],['f2out','F2:2'],['k1out','K1:14'],['motor','M1+'],['zero','0 V']
 ].map(([key,label],i)=>Object.freeze({key,label,number:i+1})));
 // Display-only instrument: the original measurement button remains the only evidence path.
 const meterModes=Object.freeze([{key:'off',label:'OFF',name:'Apagado'},{key:'dc',label:'V⎓',name:'Tensión continua'},{key:'ac',label:'V~',name:'Tensión alterna'},{key:'ohm',label:'Ω',name:'Resistencia'},{key:'continuity',label:'♪',name:'Continuidad'},{key:'amp',label:'A',name:'Corriente'}]);
 const meterRanges=Object.freeze(['auto','20','200']);
 function meterReading(mode,range,red,black,nodes={}){
  if(mode==='off')return {display:'—',unit:'',status:'Multímetro apagado',recordable:false};
  if(mode!=='dc')return {display:'—',unit:'',status:'Modo no simulado: '+(meterModes.find(m=>m.key===mode)?.name||mode)+'. Solo tensión continua de 24 V CC.',recordable:false};
  if(!red||!black||!testTerminals.some(t=>t.key===red)||!testTerminals.some(t=>t.key===black))return {display:'—',unit:'V',status:'Conecta las dos puntas en X1',recordable:false};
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
 function mount(host,svg,onSelect,onAction){
  const area=svg.parentElement,bar=el('div','motor3d-bar'),stage=el('div','motor3d-stage'),message=el('span','motor3d-message','Vista 2D activa'),tools=el('div','motor3d-tools');
  stage.hidden=true;area.append(stage);host.prepend(bar);let state=observable(),renderer=null,enabled=false,loading=false,wanted=false;
  let measuring=false,probe='red',selected='',intervention={allowed:null,diagnosed:false,repaired:false};
  let mode='dc',range='auto',placed={red:null,black:null},lastOriginal=null,liveNodes={},lastRecord='';
  const meterBar=el('div','motor3d-meter'),repairBar=el('div','motor3d-repair');
  meterBar.hidden=repairBar.hidden=true;bar.after(repairBar,meterBar);
  meterBar.setAttribute('role','group');meterBar.setAttribute('aria-label','Multímetro en planta 3D');meterBar.title='Bornes de prueba didácticos X1 del modelo de 24 V CC; no son un plano de montaje real.';
  repairBar.setAttribute('role','group');repairBar.setAttribute('aria-label','Intervención en planta 3D');
  const btn=(name,action,container=bar)=>{const b=el('button','n1-camera-button',name);b.type='button';b.onclick=action;container.append(b);return b};
  const b2=btn('2D',()=>activate(false)),b3=btn('3D experimental',()=>activate(true));b2.setAttribute('aria-pressed','true');b3.setAttribute('aria-pressed','false');
  bar.append(tools,message);tools.hidden=true;
  const presets=Object.entries({'General':'general','Armario':'cabinet','Bornes X1':'terminals','Motor':'motor','Cinta':'belt'});
  presets.forEach(([label,key])=>{const b=btn(label,()=>renderer?.preset(key),tools);if(key==='general')b.title='Restablecer cámara a la vista general'});
  btn('Abrir / cerrar armario',()=>renderer?.door(),tools);
  btn('−',()=>renderer?.zoom(1.2),tools).setAttribute('aria-label','Alejar cámara 3D');
  btn('+',()=>renderer?.zoom(.83),tools).setAttribute('aria-label','Acercar cámara 3D');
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
  const controlsHeader=el('div','motor3d-meter-title','Puntas de prueba · X1');
  const instructions=el('p','motor3d-meter-instructions','Elige una punta y toca un borne amarillo en el armario. También puedes seleccionarlo aquí.');
  const probeRow=el('div','motor3d-probe-row');
  const red=btn('Roja · V',()=>setProbe('red'),probeRow),black=btn('Negra · COM',()=>setProbe('black'),probeRow);
  red.classList.add('probe-red');black.classList.add('probe-black');
  const pointSelect=el('select','motor3d-point');pointSelect.setAttribute('aria-label','Punto de prueba X1');
  pointSelect.append(new Option('Selecciona un borne X1',''));
  for(const p of testTerminals)pointSelect.append(new Option('X1:'+p.number+' · '+p.label,p.key));
  pointSelect.onchange=()=>{if(pointSelect.value)choosePoint(pointSelect.value);else disconnect(probe)};
  const disconnectButton=btn('Retirar punta',()=>disconnect(probe),probeRow);
  const pointRow=el('div','motor3d-point-row');pointRow.append(pointSelect,disconnectButton);
  const pair=el('div','motor3d-pair');pair.setAttribute('aria-live','polite');
  const pairRed=el('span','motor3d-pair-red'),pairBlack=el('span','motor3d-pair-black');pair.append(pairRed,pairBlack);
  const rangeLabel=el('label','motor3d-range-label','Escala CC');
  const rangeSelect=el('select','motor3d-range');rangeSelect.setAttribute('aria-label','Escala de tensión continua');
  for(const [value,name] of [['auto','AUTO'],['20','20 V'],['200','200 V']])rangeSelect.append(new Option(name,value));
  rangeSelect.onchange=()=>{range=rangeSelect.value;syncMeter()};rangeLabel.append(rangeSelect);
  const actionRow=el('div','motor3d-point-row');
  const record=btn('Registrar medida',()=>{syncMeter();if(record.disabled)return;document.getElementById('measureBtn').click();lastRecord='Registrada: '+readout.textContent+' V · '+labelPoint(placed.red)+' / '+labelPoint(placed.black);syncMeter()},actionRow);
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
  const labelPoint=k=>{const t=testTerminals.find(t=>t.key===k);return t?'X1:'+t.number+' '+t.label:'Sin conectar'};
  const showText=(node,value)=>{if(node.textContent!==value)node.textContent=value};
  function syncMeter(){
   const p=document.getElementById('point'),n=document.getElementById('negative1');
   if(!p||!n)return;
   const originals={red:p.value,black:n.value};
   if(lastOriginal)for(const side of ['red','black'])if(originals[side]!==lastOriginal[side])placed[side]=originals[side];
   lastOriginal=originals;
   const result=meterReading(mode,range,placed.red,placed.black,liveNodes);
   showText(pairRed,'Roja: '+labelPoint(placed.red));showText(pairBlack,'Negra: '+labelPoint(placed.black));
   pairRed.dataset.connected=String(!!placed.red);pairBlack.dataset.connected=String(!!placed.black);
   showText(readout,result.display);showText(unit,result.unit);
   showText(screenTop,mode==='dc'?'DC · '+(range==='auto'?'AUTO':range+' V'):meterModes.find(m=>m.key===mode)?.label||'');
   showText(status,result.status);showText(saved,lastRecord);saved.hidden=!lastRecord;
   screen.dataset.power=String(mode!=='off');screen.dataset.overload=String(result.display==='OL');
   pointSelect.value=placed[probe]||'';rangeSelect.value=range;rangeSelect.disabled=mode!=='dc';
   record.disabled=!result.recordable;disconnectButton.disabled=!placed[probe];
   for(const [key,button] of modeButtons)button.setAttribute('aria-pressed',String(key===mode));
   dial.style.setProperty('--dial-angle',(-125+meterModes.findIndex(m=>m.key===mode)*50)+'deg');
   renderer?.setProbes(placed.red,placed.black);
  }
  function setProbe(side,sync=true){probe=side;if(sync){const buttons=document.querySelectorAll('#scheme .probeToggle button');buttons[side==='red'?0:1]?.click()}red.setAttribute('aria-pressed',String(side==='red'));black.setAttribute('aria-pressed',String(side==='black'));syncMeter()}
  document.querySelectorAll('#scheme .probeToggle button').forEach((b,n)=>b.addEventListener('click',()=>setProbe(n?'black':'red',false)));
  function choosePoint(key){
   if(!testTerminals.some(t=>t.key===key))return;
   const select=document.getElementById(probe==='red'?'point':'negative1');
   if(!select)return;placed[probe]=key;if(lastOriginal)lastOriginal[probe]=key;select.value=key;select.dispatchEvent(new Event('change',{bubbles:true}));syncMeter();
  }
  function disconnect(side){placed[side]=null;syncMeter()}
  host.addEventListener('miki-3d-new-case',()=>{placed={red:null,black:null};lastOriginal=null;lastRecord='';mode='dc';range='auto';setProbe('red',false)});
  function setMeasuring(on,focus=true){
   measuring=on;meterBar.hidden=!enabled||!on;host.classList.toggle('motor3d-measuring',enabled&&on);measureMode.setAttribute('aria-pressed',String(on));renderer?.setMeasuring(on);
   if(on&&focus)renderer?.preset('terminals');
   setProbe(probe);refreshRepair();
  }
  function selectedComponent(id){selected=id;refreshRepair();onSelect(id)}
  function show(on){enabled=on;stage.hidden=!on;host.classList.toggle('motor3d-active',on);b2.setAttribute('aria-pressed',String(!on));b3.setAttribute('aria-pressed',String(on));tools.hidden=!on;message.textContent=on?'Arrastra para girar · rueda para zoom · botón derecho para desplazar':'Vista 2D activa';setMeasuring(on&&measuring,false);refreshRepair();if(on)renderer?.resize()}
  async function activate(on){
   wanted=on;if(!on){show(false);return}if(renderer){show(true);return}if(loading)return;
   loading=true;b3.disabled=true;message.textContent='Cargando escena 3D…';
   try{const T=await import('./three.module.min.js');renderer=build(T,stage,selectedComponent,onAction,choosePoint,()=>enabled);renderer.update(state);show(wanted)}
   catch(error){show(false);message.textContent=error instanceof TypeError?'No se pudo cargar el módulo 3D. Abre con node preview.cjs y http://127.0.0.1:4191/.':'No se pudo iniciar el render 3D. Puedes continuar en 2D.';console.warn('MIKI 3D:',error)}
   finally{loading=false;b3.disabled=false}
  }
  return {update(v){state=observable(v);liveNodes=Object.fromEntries(testTerminals.filter(t=>Object.hasOwn(v.nodes||{},t.key)).map(t=>[t.key,v.nodes[t.key]]));renderer?.update(state);syncMeter()},activate,select(id){selected=id;refreshRepair();if(enabled)renderer?.select(id)}};
 }
 function build(T,stage,onSelect,onAction,onProbe,visible){
  const scene=new T.Scene();scene.background=new T.Color(0xdce5e9);scene.fog=new T.Fog(0xdce5e9,22,48);
  const camera=new T.PerspectiveCamera(39,1,.05,70),r=new T.WebGLRenderer({antialias:true,alpha:false});
  r.setPixelRatio(Math.min(window.devicePixelRatio||1,1.7));r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.22;
  r.domElement.setAttribute('aria-label','Vista 3D interactiva de la estación CV-01');r.domElement.tabIndex=0;stage.append(r.domElement);
  const hemi=new T.HemisphereLight(0xffffff,0x8292a3,2.4);scene.add(hemi);
  const key=new T.DirectionalLight(0xfff5e1,3.0);key.position.set(-5,9,6);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-10,right:10,top:8,bottom:-8,near:.1,far:28});key.shadow.bias=-.0002;scene.add(key);
  const fill=new T.DirectionalLight(0xd5e9ff,1.3);fill.position.set(6,5,-4);scene.add(fill);
  const mat=(color,metalness=0,roughness=.65)=>new T.MeshStandardMaterial({color,metalness,roughness});
  const steel=mat(0xb7c4c9,.55,.44),dark=mat(0x243b4b,.45,.5),rubber=mat(0x28323b,0,.9),blue=mat(0x315e77,.48,.42),white=mat(0xe4e9e9,.15),black=mat(0x202c34,.12),yellow=mat(0xf4bf40),orange=mat(0xc38342),cardboard=mat(0xbf915a),tape=mat(0xe6c591),rail=mat(0x8999a3,.65),wireRed=mat(0xb53636),wireBlue=mat(0x37699a),wireBlack=mat(0x233440),wireGreen=mat(0x6da147);
  const group=(parent,x=0,y=0,z=0,id)=>{let g=new T.Group();g.position.set(x,y,z);if(id)g.userData.component=id;parent.add(g);return g};
  function shape(parent,geo,m,x,y,z){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
  const box=(parent,w,h,d,m,x=0,y=0,z=0)=>shape(parent,new T.BoxGeometry(w,h,d),m,x,y,z);
  function cyl(parent,rad,len,m,x,y,z,axis='z',segments=32){const o=shape(parent,new T.CylinderGeometry(rad,rad,len,segments),m,x,y,z);if(axis==='z')o.rotation.x=Math.PI/2;if(axis==='x')o.rotation.z=Math.PI/2;return o}
  function line(parent,points,m,radius=.022){return shape(parent,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),Math.max(12,points.length*7),radius,6,false),m,0,0,0)}
  function plate(parent,text,x,y,z,w=.8,h=.22,bg='#203a4d',fg='#ffffff'){
   const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;const ctx=canvas.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,512,128);ctx.font='bold 51px Segoe UI, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=fg;ctx.fillText(text,256,64,480);
   const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;const p=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}));p.position.set(x,y,z);parent.add(p);return p
  }
  function warningSign(parent,x,y,z){
   const c=document.createElement('canvas');c.width=128;c.height=128;const ctx=c.getContext('2d');
   ctx.fillStyle='#f8c840';ctx.strokeStyle='#20262a';ctx.lineWidth=7;ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(64,8);ctx.lineTo(119,111);ctx.lineTo(9,111);ctx.closePath();ctx.fill();ctx.stroke();
   ctx.fillStyle='#20262a';ctx.beginPath();ctx.moveTo(69,28);ctx.lineTo(45,68);ctx.lineTo(65,68);ctx.lineTo(53,99);ctx.lineTo(84,58);ctx.lineTo(64,58);ctx.closePath();ctx.fill();
   const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const p=new T.Mesh(new T.PlaneGeometry(.31,.31),new T.MeshBasicMaterial({map:tex,transparent:true}));p.position.set(x,y,z);parent.add(p);
  }
  // A single uncluttered industrial hall; architecture is outside the diagnostic station.
  const concrete=mat(0xa6b1b5,.08,.91),wall=mat(0xc9d2d3,0,.85),wallLow=mat(0x9caeb2,0,.83),struct=mat(0x718992,.42,.59),glass=mat(0xb0ccda,.15,.3),safety=mat(0xd9b34d,0,.68);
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

  const base=box(scene,9.3,.16,3.5,mat(0xc4cdd0,.1),.2,.06,0);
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
  const cabinet=group(scene,-2.8,0,-.05);cabinet.scale.set(1.13,1.04,1);
  box(cabinet,1.83,.15,.87,dark,0,.24,0);box(cabinet,1.78,2.74,.06,steel,0,1.68,-.43);
  for(const x of [-.86,.86])box(cabinet,.07,2.74,.88,steel,x,1.68,0);
  for(const y of [.34,3.02])box(cabinet,1.78,.07,.88,steel,0,y,0);
  box(cabinet,1.62,2.59,.055,mat(0xd2d8d6,.22),0,1.68,-.37);
  function duct(x,y,w,h){box(cabinet,w,h,.16,white,x,y,-.235);const vertical=h>w,n=Math.floor((vertical?h:w)/.105);for(let i=0;i<n;i++){const pos=(i-(n-1)/2)*.105;box(cabinet,vertical?w*.78:.032,vertical?.032:h*.78,.025,rail,x+(vertical?0:pos),y+(vertical?pos:0),-.142)}}
  duct(-.72,1.68,.18,2.48);duct(.72,1.68,.18,2.48);duct(0,2.08,1.43,.17);duct(0,1.13,1.43,.17);duct(0,.57,1.43,.17);
  for(const y of [2.52,1.65,.88])box(cabinet,1.42,.09,.065,rail,0,y,-.27);
  const plc=group(cabinet,-.19,2.54,-.22,'PLC');plc.scale.x=.84;box(plc,1.03,.56,.34,dark);box(plc,.71,.37,.03,black,-.05,.03,.184);plate(plc,'PLC / CPU',-.04,.15,.205,.65,.13);
  function lamp(parent,x,y,z){const m=new T.MeshStandardMaterial({color:0x5d6e72,emissive:0x000000,roughness:.36});cyl(parent,.038,.025,m,x,y,z);return m}
  const leds={run:lamp(plc,-.30,-.04,.21),stop:lamp(plc,-.07,-.04,.21),start:lamp(plc,.13,-.04,.21),q:lamp(plc,.33,-.04,.21)};
  plate(plc,'RUN    I0.0    I0.1    Q0.0',.01,-.17,.205,.98,.12,'#233c4d');
  for(let i=0;i<8;i++){box(plc,.06,.08,.055,steel,-.39+i*.108,-.27,.13);box(plc,.06,.08,.055,steel,-.39+i*.108,.27,.13)}
  // 24 V source: visually distinct from CPU, fixed supply upstream of QS1.
  const ps=group(cabinet,.47,2.54,-.22);
  box(ps,.30,.55,.31,mat(0xd3ddd9,.12,.61));box(ps,.27,.10,.045,dark,0,.18,.17);
  plate(ps,'24 V',0,.18,.196,.24,.09);for(let n=0;n<6;n++)box(ps,.20,.018,.02,black,0,.075-n*.04,.17);
  box(ps,.24,.12,.08,rail,0,-.22,.13);
  for(const x of [-.07,.07]){cyl(ps,.028,.02,black,x,-.22,.181);cyl(ps,.015,.022,steel,x,-.22,.194)}
  plate(ps,'FUENTE',0,-.12,.195,.25,.07,'#e1e9e9','#2b4959');
  for(const x of [-.43,-.11,.22])box(plc,.19,.085,.025,mat(0xcedade),x,-.285,.185);
  for(let n=0;n<5;n++)box(plc,.014,.29,.026,rail,.47,-.015,.181+n*.004);
  for(const x of [-.45,-.26,-.07,.12,.31])box(plc,.11,.015,.025,black,x,.255,.183);

  function module(id,x,width){const g=group(cabinet,x,1.63,-.19,id);box(g,width,.58,.35,white);box(g,width*.7,.21,.03,black,0,.03,.19);plate(g,id,0,-.19,.196,width*.94,.13);for(const y of [-.25,.25])for(const a of [-.09,.09]){cyl(g,.032,.015,rail,a,y,.196);box(g,.035,.008,.01,dark,a,y,.207)}return g}
  const qs=module('QS1',-.44,.36);box(qs,.29,.22,.035,mat(0xd9e1e4),0,.035,.214);cyl(qs,.096,.048,dark,0,.035,.237);box(qs,.045,.147,.05,black,0,.035,.267);plate(qs,'0 / I',0,.16,.241,.20,.07,'#e0e6e8','#263e4d');
  const f2=module('F2',-.01,.31);box(f2,.21,.23,.045,mat(0xe4e9e8),0,.03,.219);box(f2,.13,.16,.055,dark,0,.045,.251);box(f2,.11,.035,.04,steel,0,.097,.285);plate(f2,'FUSIBLE',0,.17,.225,.25,.07,'#e0e6e8','#263e4d');
  const k1=module('K1',.43,.41);box(k1,.34,.29,.045,dark,0,.055,.212);box(k1,.24,.11,.065,blue,0,.06,.24);for(const x of [-.11,0,.11]){box(k1,.067,.05,.045,rail,x,.185,.223);box(k1,.067,.05,.045,rail,x,-.077,.223)}plate(k1,'A1  A2',0,.27,.22,.31,.07,'#d7e2e4','#263e4d');
  for(let i=0;i<12;i++){const x=-.55+i*.1;box(cabinet,.085,.23,.23,i===11?wireGreen:white,x,.87,-.2);cyl(cabinet,.025,.015,rail,x,.9,-.07);cyl(cabinet,.024,.015,black,x,.8,-.07);plate(cabinet,i===11?'PE':String(i+1),x,.99,-.064,.075,.05,'#e5e9e7','#324854')}
  // X1 offers explicit didactic test access to the existing circuit nodes. PE is not 0 V.
  const testStrip=group(cabinet);testStrip.visible=false;
  const markers=new Map();
  for(const t of testTerminals){
   const x=-.55+(t.number-1)*.1,g=group(testStrip,x,.9,-.015);g.userData.probe=t.key;
   const m=mat(0xe4b34c,.12,.43);
   cyl(g,.041,.013,m,0,0,.01,'z',24);
   const label=plate(g,t.label,0,t.number%2?.15:-.15,.027,.183,.068,'#263f52','#ffffff');
   markers.set(t.key,{g,m,label});
  }
  // Probe grips and metal tips are visual overlays, never electrical components or pick targets.
  const leads={};
  for(const [side,color] of [['red',0xc93038],['black',0x202c34]]){
   const g=group(testStrip);g.userData.ignorePick=true;g.visible=false;
   const grip=mat(color,.04,.64);
   cyl(g,.013,.105,steel,0,0,.065,'z',12);
   cyl(g,.027,.12,grip,0,0,.178,'z',16);
   cyl(g,.04,.025,grip,0,0,.115,'z',16);
   cyl(g,.018,.055,rubber,0,0,.26,'z',14);
   leads[side]={g,grip,key:null,cable:null};
  }
  for(let i=0;i<4;i++){const x=-.45+i*.25;line(cabinet,[[x,2.27,-.07],[x,2.19,-.035],[x+.09,2.09,-.09]], [wireRed,wireBlue,wireBlack,wireBlack][i],.014);line(cabinet,[[x,1.32,-.03],[x,1.21,-.03],[x+.05,1.13,-.10]],[wireRed,wireBlue,wireBlack,wireBlue][i],.016)}
  line(cabinet,[[.40,2.31,-.001],[.40,2.24,-.02],[.55,2.16,-.095]],wireRed,.014);line(cabinet,[[.54,2.31,-.001],[.54,2.23,-.025],[.65,2.16,-.095]],wireBlue,.014);
  for(let i=0;i<8;i++){const x=-.55+i*.13;line(cabinet,[[x,.78,-.056],[x,.70,-.035],[x+.035,.57,-.085]],i%2?wireBlue:wireBlack,.012)}
  plate(cabinet,'X1 · BORNES',0,.65,-.13,.60,.075,'#e3e9e8','#2b4959');
  line(cabinet,[[-.44,1.92,-.015],[-.44,2.02,-.04],[-.23,2.08,-.13]],wireRed,.016);line(scene,[[-2.2,.36,.15],[-1.95,.2,.17],[-1.8,.18,.06],[3.3,.18,.06],[3.3,.82,.86]],wireBlack,.038);
  const hinge=group(cabinet,-.91,1.68,.48),door=group(hinge,.88,0,0);box(door,1.78,2.72,.075,white);box(door,1.45,.31,.025,dark,0,.85,.047);plate(door,'CE-01',0,.89,.064,1.34,.19);plate(door,'CUADRO ELÉCTRICO',0,.65,.064,1.34,.16,'#e5e9e7','#263d4c');warningSign(door,0,.25,.065);
  const insidePlate=plate(door,'CE-01',0,.89,-.043,1.28,.19);insidePlate.rotation.y=Math.PI;box(door,.08,.30,.095,dark,.72,-.06,.08);
  const panel=group(scene,-.85,.78,1.09,'S0');box(panel,.72,.24,.49,dark);box(panel,.63,.035,.40,white,0,.14,0);
  function push(color,x,action){const g=group(panel,x,.16,0,'S0');g.userData.action=action;cyl(g,.126,.035,black,0,0,0,'y');cyl(g,.092,.07,mat(color),0,.05,0,'y');return g}
  push(0x20965c,-.18,'start');const stopButton=push(0xb43b34,.18,'stop');plate(panel,'S1  /  S0',0,.015,.25,.59,.14);
  let target=new T.Vector3(.2,1.3,0),radius=10.4,yaw=.50,pitch=.36,doorOpen=true,doorAngle=-1.85,state=observable(),selected=null,outline=null;
  function cameraUpdate(){const frame=cameraFrame({target:target.toArray(),radius,yaw,pitch});target.set(...frame.target);pitch=frame.pitch;camera.position.set(...frame.position);camera.lookAt(target)}
  function zoom(factor){radius=clamp(camera.position.distanceTo(target)*factor,1.75,14);cameraUpdate()}
  function preset(key){const p={general:[.2,1.35,0,10.4,.50,.36],cabinet:[-2.8,1.77,.02,4.85,.04,.10],terminals:[-2.83,.93,.01,2.1,.02,.055],motor:[3.25,1.0,.93,3.2,.65,.28],belt:[1.7,1.15,0,8.0,.46,.52]}[key];if(!p)return;target.set(...p.slice(0,3));[radius,yaw,pitch]=p.slice(3);if(key==='cabinet'||key==='terminals')doorOpen=true;cameraUpdate()}
  function resize(){const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;r.setSize(w,h,false);camera.aspect=w/h;camera.fov=clamp(39-(camera.aspect-2.6)*4.4,27,39);camera.updateProjectionMatrix();cameraUpdate()}
  const observer=new ResizeObserver(resize);observer.observe(stage);cameraUpdate();hinge.rotation.y=doorAngle;
  function highlight(object){if(outline){scene.remove(outline);outline.geometry.dispose();outline.material.dispose();outline=null}selected=object;if(object){outline=new T.BoxHelper(object,0xe7a526);scene.add(outline)}}
  function select(id){let object=null;scene.traverse(o=>{if(!object&&o.userData.component===id)object=o});highlight(object);if(object)preset(['PLC','QS1','F2','K1'].includes(id)?'cabinet':id==='M1'?'motor':id==='CV-01'?'belt':'general')}
  let measuring=false,replaceAnim=null;
  function setMeasuring(on){measuring=on;testStrip.visible=on;if(on)doorOpen=true;stage.classList.toggle('is-measuring',on)}
  function setProbes(red,black){
   for(const [key,{m}] of markers)m.color.set(key===red&&key===black?0x9a6fca:key===red?0xd94343:key===black?0x283641:0xe4b34c);
   for(const [side,key] of [['red',red],['black',black]]){
    const l=leads[side],marker=markers.get(key),offset=red===black?(side==='red'?-.017:.017):0;
    const token=marker?key+':'+offset:null;if(l.key===token)continue;l.key=token;
    if(l.cable){testStrip.remove(l.cable);l.cable.geometry.dispose();l.cable=null}
    l.g.visible=!!marker;if(!marker)continue;
    const x=marker.g.position.x+offset,y=marker.g.position.y,z=marker.g.position.z;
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
   preset(id==='S0'?'general':'cabinet');highlight(object);
  }
  const visibleObject=o=>{for(let node=o;node;node=node.parent)if(!node.visible||node.userData.ignorePick)return false;return true};
  const ray=new T.Raycaster(),pointer=new T.Vector2();let drag=null;
  const canvas=r.domElement;canvas.addEventListener('contextmenu',e=>e.preventDefault());
  canvas.addEventListener('pointerdown',e=>{drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,pan:e.button===2||e.shiftKey};canvas.setPointerCapture(e.pointerId)});
  canvas.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;if(Math.abs(dx)+Math.abs(dy)>2)drag.moved=true;if(drag.pan){const right=new T.Vector3(Math.cos(yaw),0,-Math.sin(yaw));target.addScaledVector(right,-dx*radius*.0017);target.y+=dy*radius*.0017;}else{yaw-=dx*.007;pitch=Math.max(.06,Math.min(1.43,pitch+dy*.007))}cameraUpdate()});
  canvas.addEventListener('pointerup',e=>{if(!drag)return;const click=!drag.moved&&!drag.pan;drag=null;if(!click)return;const rect=canvas.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);ray.setFromCamera(pointer,camera);
   const hit=ray.intersectObjects(scene.children.filter(o=>o!==outline),true).find(h=>visibleObject(h.object));if(!hit)return;
   let o=hit.object;while(o&&!o.userData.component&&!o.userData.probe)o=o.parent;if(!o)return;
   if(measuring){if(o.userData.probe)onProbe(o.userData.probe);return}
   if(!o.userData.component)return;highlight(o);onSelect(o.userData.component);if(o.userData.action)onAction(o.userData.action);
  });
  canvas.addEventListener('pointercancel',()=>{drag=null});canvas.addEventListener('lostpointercapture',()=>{drag=null});canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.0012))},{passive:false});
  canvas.addEventListener('keydown',e=>{if(['+','=','-','0','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();if(e.key==='0')preset('general');else if(e.key==='+'||e.key==='=')zoom(.85);else if(e.key==='-')zoom(1.18);else{yaw+=(e.key==='ArrowLeft'?-.13:e.key==='ArrowRight'?.13:0);pitch=Math.max(.06,Math.min(1.43,pitch+(e.key==='ArrowUp'?.09:e.key==='ArrowDown'?-.09:0)));cameraUpdate()}}});
  function light(m,on){m.color.set(on?0x26c882:0x586b72);m.emissive.set(on?0x1dbf72:0x000000);m.emissiveIntensity=on?.8:0}
  function update(v){state=v;light(leds.run,true);light(leds.stop,v.stopOk);light(leds.start,v.start);light(leds.q,v.q);stage.dataset.motor=v.motor?'running':'stopped';stage.dataset.order=v.q?'on':'off'}
  let last=performance.now(),travel=0;
  function tick(now){requestAnimationFrame(tick);const dt=Math.min(.05,(now-last)/1000);last=now;if(!visible()||!stage.getClientRects().length)return;if(state.motor){travel=(travel+dt*.83)%4.25;fan.rotation.z-=dt*12;treads.forEach((o,i)=>o.position.x=-2.15+(i*.16+travel)%4.3);crate.position.x=-1.93+(travel%3.86)}if(replaceAnim){const a=replaceAnim,p=clamp((now-a.start)/1150,0,1);a.object.position.copy(a.base);a.object.position.z+=Math.sin(Math.PI*p)*.42;if(p>=1)replaceAnim=null}doorAngle+=((doorOpen?-1.85:0)-doorAngle)*Math.min(1,dt*8);hinge.rotation.y=doorAngle;outline?.update();r.render(scene,camera)}
  requestAnimationFrame(tick);update(state);return {update,resize,preset,zoom,select,setMeasuring,setProbes,replaceComponent,door(){doorOpen=!doorOpen}};
 }
 return {mount,observable,cameraFrame,testTerminals,meterReading,meterModes,meterRanges};
})();
