/* Shared 3D presentation for levels 2–5. Simulation and diagnosis remain authoritative. */
Miki.Industrial3D=(()=>{
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const configs={
  2:{title:'Detección y señales',belts:1,devices:['QS2','F3','K1','W1'],sensors:['B1'],inputs:[['I0.2','input']],outputs:[['Q0.0','q']],actions:[['Colocar caja','boxPresentBtn'],['Retirar caja','boxRemoveBtn']]},
  3:{title:'Transferencia',belts:2,devices:['QS3','F4','K1','K2','W2'],sensors:['B2','B3'],inputs:[['I0.3','b2input'],['I0.4','b3input']],outputs:[['Q0.0','q1'],['Q0.1','q2']],actions:[['Marcha','transferStartBtn'],['Paro','transferStopBtn']]},
  4:{title:'Secuencias y alarmas',belts:2,devices:['QS4','F2','F4','K1','K2','W2'],sensors:['B2','B3'],inputs:[['I0.3','b2input'],['I0.4','b3input']],outputs:[['Q0.0','q1'],['Q0.1','q2']],actions:[['Marcha','sequenceStartBtn'],['Paro','sequenceStopBtn'],['Rearme','sequenceRearmBtn']]},
  5:{title:'Clasificación electroneumática',belts:2,devices:['F2','F4','K1','K2'],sensors:['B2','B3','B4','B5'],inputs:[['I0.5','b4'],['I0.6','b5'],['I0.7','a0'],['I1.0','a1']],outputs:[['Q0.0','q1'],['Q0.1','q2'],['Q0.2','y1']],actions:[['Marcha','sortingStartBtn'],['Paro','sortingStopBtn'],['Rearme','sortingRearmBtn']]}
 };
 function pose(level,v={}){
  const n=Number.isFinite(v.position)?v.position:0;
  let x=0,z=0;
  if(level===2)x=v.box?1.06:-.55;
  else if(level===5){const anchors=[[0,-3.65],[.08,-3.4],[.33,-.18],[.58,1.25],[.82,3.52],[.95,3.67],[1.15,4.62]];const q=clamp(n,0,1.15);for(let i=1;i<anchors.length;i++){const [a,b]=anchors[i-1],[c,d]=anchors[i];if(q<=c){x=b+(d-b)*(q-a)/(c-a);break}}z=clamp(Number(v.boxExit)||0,0,1)*1.6}
  else {x=-3.65+(Miki.FactoryScene.transferPosition(n,level)-365)/(1380-365)*7.4}
  return {x,z,high:level===5?v.boxType==='high':true,visible:level===5?v.stage!=='E7':level===2||v.sequence!=='empty',motors:level===2?[!!v.motor]:[!!v.motor1,!!v.motor2],cylinder:clamp(Number(v.cylinder)||0,0,1),pressure:Number.isFinite(v.pressure)?v.pressure:null};
 }
 function sensorState(level,id,v){if(level===2)return !!v.detect;if(level===5)return !!v[id.toLowerCase()];return !!v[id.toLowerCase()+'detect']}
 const el=(tag,cls,label)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(label)e.textContent=label;return e};
 function mount(level,host,svg,onSelect,{auto=true}={}){
  const cfg=configs[level];if(!cfg||!svg)return null;
  const area=svg.parentElement,bar=el('div','industrial3d-bar motor3d-bar'),tools=el('div','motor3d-tools'),stage=el('div','motor3d-stage'),msg=el('span','motor3d-message','Vista 2D activa');
  stage.hidden=true;area.append(stage);host.prepend(bar);let wanted=false,active=false,loading=false,renderer=null,state={},selected='';
  const btn=(name,action,container=bar)=>{const b=el('button','n1-camera-button',name);b.type='button';b.onclick=action;container.append(b);return b};
  const b2=btn('2D',()=>activate(false)),b3=btn('3D experimental',()=>activate(true));b2.setAttribute('aria-pressed','true');b3.setAttribute('aria-pressed','false');bar.append(tools,msg);tools.hidden=true;
  const controls=[['General','general'],['Armario','cabinet'],['CV-01','belt1'],...(cfg.belts===2?[['CV-02','belt2']]:[]),['Sensores','sensors'],...(level===5?[['Neumática','pneumatic']]:[]),['Botonera','panel']];
  controls.forEach(([label,key])=>btn(label,()=>renderer?.preset(key),tools));
  btn('Abrir / cerrar armario',()=>renderer?.door(),tools);btn('−',()=>renderer?.zoom(1.2),tools).setAttribute('aria-label','Alejar cámara 3D');btn('+',()=>renderer?.zoom(.83),tools).setAttribute('aria-label','Acercar cámara 3D');
  const menu=el('select','motor3d-component-menu');menu.setAttribute('aria-label','Componente 3D');menu.append(new Option('Inspeccionar en 3D',''));const ids=['PLC',...cfg.devices,'CV-01','M1',...(cfg.belts===2?['CV-02','M2']:[]),...cfg.sensors,...(level===5?['A1','a0','a1','EV1','Y1','FR5','P5','V5','D5']:[])];ids.forEach(id=>menu.append(new Option(id,id)));tools.append(menu);
  function select(id,notify=false){selected=ids.includes(id)?id:'';menu.value=selected;renderer?.select(selected);if(notify&&selected)onSelect?.(selected)}
  menu.onchange=()=>select(menu.value,true);
  function show(on){active=on;stage.hidden=!on;svg.style.visibility=on?'hidden':'';svg.style.pointerEvents=on?'none':'';host.classList.toggle('industrial3d-active',on);b2.setAttribute('aria-pressed',String(!on));b3.setAttribute('aria-pressed',String(on));tools.hidden=!on;msg.textContent=on?'Arrastra para girar · rueda para zoom · botón derecho para desplazar':'Vista 2D activa'}
  async function activate(on){wanted=on;if(!on){show(false);return}if(renderer){show(true);return}if(loading)return;loading=true;msg.textContent='Cargando fábrica 3D…';try{const T=await import('./three.module.min.js');renderer=build(T,stage,level,id=>select(id,true),id=>{const b=document.getElementById(id);if(b&&!b.disabled)b.click()},()=>active);renderer.update(state);renderer.select(selected);show(wanted)}catch(e){console.warn('Vista 3D no disponible',e);stage.replaceChildren();show(false);msg.textContent='3D no disponible: continúa en 2D.'}finally{loading=false}}
  const api={update(v){state=v;renderer?.update(v)},select,activate};if(auto){const watch=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){watch.disconnect();activate(true)}});watch.observe(area)}return api;
 }
 function build(T,stage,level,onSelect,onAction,visible){
  const cfg=configs[level],scene=new T.Scene();scene.background=new T.Color(0xdce5e9);scene.fog=new T.Fog(0xdce5e9,22,48);
  const camera=new T.PerspectiveCamera(39,1,.05,70),r=new T.WebGLRenderer({antialias:true});r.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.2;r.domElement.tabIndex=0;r.domElement.setAttribute('aria-label','Fábrica 3D · '+cfg.title);stage.append(r.domElement);
  scene.add(new T.HemisphereLight(0xffffff,0x8292a3,2.4));const key=new T.DirectionalLight(0xfff5e1,3);key.position.set(-5,9,6);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-12,right:12,top:10,bottom:-10,near:.1,far:28});scene.add(key);
  const fill=new T.DirectionalLight(0xd5e9ff,1.2);fill.position.set(6,5,-4);scene.add(fill);
  const mat=(color,metalness=0,roughness=.65)=>new T.MeshStandardMaterial({color,metalness,roughness});
  const steel=mat(0xb7c4c9,.55,.44),dark=mat(0x243b4b,.45,.5),rubber=mat(0x28323b,0,.9),blue=mat(0x315e77,.48,.42),white=mat(0xe4e9e9,.15),black=mat(0x202c34,.12),yellow=mat(0xf4bf40),orange=mat(0xc38342),cardboard=mat(0xbf915a),tape=mat(0xe6c591),rail=mat(0x8999a3,.65),wireRed=mat(0xb53636),wireBlue=mat(0x37699a),wireBlack=mat(0x233440),wireGreen=mat(0x6da147);
  const selectable=new Map(),group=(parent,x=0,y=0,z=0,id)=>{const g=new T.Group();g.position.set(x,y,z);parent.add(g);if(id){g.userData.component=id;selectable.set(id,g)}return g};
  function shape(parent,geo,m,x,y,z){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
  const box=(parent,w,h,d,m,x=0,y=0,z=0)=>shape(parent,new T.BoxGeometry(w,h,d),m,x,y,z);
  function cyl(parent,rad,len,m,x,y,z,axis='z',segments=32){const o=shape(parent,new T.CylinderGeometry(rad,rad,len,segments),m,x,y,z);if(axis==='z')o.rotation.x=Math.PI/2;if(axis==='x')o.rotation.z=Math.PI/2;return o}
  function line(parent,points,m,radius=.022){return shape(parent,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),Math.max(12,points.length*7),radius,6,false),m,0,0,0)}
  function plate(parent,text,x,y,z,w=.8,h=.22,bg='#203a4d',fg='#ffffff'){const c=document.createElement('canvas');c.height=128;c.width=Math.max(128,Math.min(1536,Math.round(c.height*w/h)));const ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle=fg;ctx.font='bold 80px Segoe UI';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,c.width/2,c.height/2,c.width*.94);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const p=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}));p.position.set(x,y,z);parent.add(p);return p}
  const lamp=(parent,x,y,z)=>{const m=mat(0x576a75);cyl(parent,.047,.03,m,x,y,z);return m};
  function light(m,on){m.color.setHex(on?0x62df9a:0x566875);m.emissive.setHex(on?0x19a45d:0x000000);m.emissiveIntensity=on?.8:0}
  const concrete=mat(0xa6b1b5,.08,.91),wall=mat(0xc9d2d3),struct=mat(0x718992,.42),glass=mat(0xb0ccda),safety=mat(0xd9b34d);
  const floor=shape(scene,new T.PlaneGeometry(80,80),concrete,0,-.045,0);floor.rotation.x=-Math.PI/2;floor.castShadow=false;
  for(let i=-6;i<=6;i++){box(scene,.012,.007,38,struct,i*3,-.034,0);box(scene,38,.007,.012,struct,0,-.034,i*3)}
  for(const z of [-2.7,2.7])box(scene,13,.008,.055,safety,-.35,-.028,z);
  for(const x of [-6.85,6.15])box(scene,.055,.008,5.4,safety,x,-.028,0);
  for(const z of [-12,12]){const w=shape(scene,new T.PlaneGeometry(36,7.5),wall,0,3.75,z);w.rotation.y=z<0?0:Math.PI;w.castShadow=false}
  for(const x of [-18,18]){const w=shape(scene,new T.PlaneGeometry(24,7.5),wall,x,3.75,0);w.rotation.y=x<0?Math.PI/2:-Math.PI/2;w.castShadow=false}
  for(const x of [-14,-7,0,7,14]){box(scene,.24,7.6,.35,struct,x,3.75,-11.8);box(scene,.24,.31,23.5,struct,x,7.4,0);if(x<14){box(scene,5.8,1.45,.055,glass,x+3.5,5.85,-11.94);for(const dx of [-2.88,0,2.88])box(scene,.06,1.5,.09,struct,x+3.5+dx,5.85,-11.87)}}
  box(scene,12.4,.15,4.7,mat(0xc4cdd0,.1),-.25,.04,0);
  const beltParts=[];
  function conveyor(n,x,len){const belt=group(scene,x,0,0,'CV-0'+n),h=len/2;
   for(const z of [-.68,.68]){box(belt,len,.23,.12,steel,0,1.36,z);for(const a of [-h+.32,h-.32]){box(belt,.15,1.28,.15,steel,a,.74,z);box(belt,.4,.06,.36,dark,a,.19,z)}box(belt,len-.65,.13,.11,steel,0,.45,z)}
   box(belt,len-.2,.105,1.14,rubber,0,1.6,0);const treads=[];const count=Math.floor((len-.25)/.16);for(let i=0;i<count;i++)treads.push(box(belt,.025,.009,1.1,rail,-(len-.25)/2+i*.16,1.657,0));for(const a of [-h+.15,h-.15])cyl(belt,.16,1.2,steel,a,1.53,0);
   plate(belt,'CV-0'+n,0,1.34,.752,.92,.16);
   const motor=group(belt,h-.65,1,1.04,'M'+n);box(motor,.82,.09,.55,dark,0,-.32,-.1);cyl(motor,.32,.61,blue,0,0,.17);cyl(motor,.35,.08,steel,0,0,-.16);for(let i=0;i<18;i++){const a=i*Math.PI/9;const fin=box(motor,.042,.10,.53,blue,Math.sin(a)*.33,Math.cos(a)*.33,.16);fin.rotation.z=-a}box(motor,.33,.16,.28,blue,0,.37,.11);const fan=group(motor,0,0,.55);cyl(fan,.24,.03,black,0,0,0);for(let i=0;i<7;i++){const a=i*2*Math.PI/7;const blade=box(fan,.055,.18,.019,steel,Math.sin(a)*.13,Math.cos(a)*.13,.027);blade.rotation.z=-a}plate(motor,'M'+n,0,-.39,.60,.48,.16);beltParts.push({treads,fan,length:len-.25,travel:0});
  }
  if(cfg.belts===1)conveyor(1,.7,5.6);else{conveyor(1,-2,4.0);conveyor(2,2.15,4.2)}
  const crate=group(scene,0,1.92,0);box(crate,.52,.52,.52,cardboard);box(crate,.12,.012,.52,tape,0,.266,0);box(crate,.12,.52,.012,tape,0,0,.266);
  const cabinet=group(scene,-5,0,-.18);box(cabinet,2.25,2.76,.075,steel,0,1.68,-.46);for(const x of [-1.10,1.10])box(cabinet,.075,2.76,.91,steel,x,1.68,0);for(const y of [.34,3.02])box(cabinet,2.25,.075,.91,steel,0,y,0);
  for(const y of [.8,1.55,2.35]){box(cabinet,1.98,.12,.05,rail,0,y,-.35);box(cabinet,1.98,.11,.15,white,0,y-.38,-.24)}for(const x of [-.99,.99]){box(cabinet,.13,2.48,.15,white,x,1.68,-.23);for(let i=0;i<23;i++)box(cabinet,.1,.025,.025,rail,x,.54+i*.1,-.14)}
  const plc=group(cabinet,.19,2.42,-.19,'PLC');box(plc,1.38,.60,.36,dark);plate(plc,'PLC / CPU',0,.19,.201,1.15,.12);const leds=[];const bits=[...cfg.inputs,...cfg.outputs];bits.forEach(([label,prop],i)=>{const x=-.57+(i%4)*.36,y=i<4?.015:-.15;leds.push([prop,lamp(plc,x,y,.21)]);plate(plc,label,x,y-.066,.216,.32,.055)});box(cabinet,.4,.55,.35,white,-.69,2.42,-.19);plate(cabinet,'24 V',-.69,2.52,.01,.34,.11);
  cfg.devices.forEach((id,i)=>{const g=group(cabinet,-.69+(i%3)*.69,1.57-Math.floor(i/3)*.76,-.19,id);
   box(g,.45,.55,.35,white);if(id.startsWith('QS')){box(g,.36,.33,.04,yellow,0,.05,.19);cyl(g,.13,.09,wireRed,0,.05,.25);box(g,.07,.22,.07,wireRed,0,.05,.30)}
   else if(id.startsWith('F')){box(g,.26,.4,.07,dark,0,0,.19);cyl(g,.079,.26,white,0,.015,.25,'y');for(const y of [-.115,.145])cyl(g,.081,.055,steel,0,y,.25,'y')}
   else if(id.startsWith('K')){cyl(g,.12,.26,orange,0,.03,.20,'y');box(g,.33,.33,.05,new T.MeshStandardMaterial({color:0xb9cbd1,transparent:true,opacity:.32}),0,.03,.32)}
   else{for(const [j,m] of [wireBlack,wireBlue,wireRed].entries())line(g,[[-.12+j*.12,.16,.19],[-.12+j*.12,-.16,.19],[-.12+j*.12,-.39,.05]],m)}
   plate(g,id,0,-.21,.22,.38,.095);for(const x of [-.13,.13])cyl(g,.035,.035,steel,x,.23,.21);
  });
  const door=group(cabinet,-1.12,1.68,.48);box(door,2.24,2.70,.075,steel,1.12,0,0);plate(door,'ARMARIO ELÉCTRICO',1.12,.90,.05,1.7,.18);box(door,.07,.35,.095,dark,2.03,0,.075);door.userData.door=true;door.rotation.y=-Math.PI*.78;
  const sensors=[];const coords=level===2?{B1:[1.06,2.03]}:level===5?{B2:[-.20,2.02],B3:[1.25,2.02],B4:[3.86,1.82],B5:[3.86,2.14]}:{B2:[-.16,2.03],B3:[2.32,2.03]};
  cfg.sensors.forEach(id=>{const [x,y]=coords[id];const g=group(scene,x,y,-.78,id);box(g,.09,y-1.42,.09,steel,0,-(y-1.42)/2,0);box(g,.22,.20,.25,blue);cyl(g,.072,.05,black,0,0,.15);const led=lamp(g,.07,.07,.15);plate(g,id,0,.18,.15,.30,.11);sensors.push([id,led])});
  let rod,pusher,gauge,pressureText,pneumaticLeds=[];
  if(level===5){
   box(scene,1.08,.12,1.65,steel,3.52,1.57,1.25);for(let z=.55;z<2.1;z+=.16)cyl(scene,.055,1.05,rail,3.52,1.66,z,'x');
   const a=group(scene,3.52,1.95,-1.40,'A1');box(a,.48,.48,1.06,steel,0,0,-.54);cyl(a,.18,1.12,blue,0,0,-.54);for(const x of [-.22,.22])box(a,.08,.56,.08,steel,x,-.03,-.35);box(a,.58,.12,.48,steel,0,-.24,-.34);for(const x of [-.23,.23])box(a,.12,.46,.12,steel,x,-.46,-.34);rod=cyl(a,.065,2.93,steel,0,0,.32);pusher=box(a,.50,.35,.10,steel,0,0,.64);plate(a,'A1',0,.34,-.03,.45,.12);
   for(const [id,x] of [['a0',-.27],['a1',.27]]){const g=group(a,x,.26,-.32,id);box(g,.16,.13,.16,blue);pneumaticLeds.push([id,lamp(g,0,0,.10)]);plate(g,id,0,.13,.11,.22,.075)}
   const rack=group(scene,5.04,0,0);box(rack,.92,.07,2.8,steel,0,.84,0);for(const z of [-1.25,1.25])for(const x of [-.37,.37])box(rack,.12,.76,.12,steel,x,.42,z);const valve=group(scene,5.04,1.04,-.78,'EV1');box(valve,.82,.30,.38,steel);for(let i=0;i<5;i++)cyl(valve,.045,.13,rail,-.3+i*.15,.20,0,'y');plate(valve,'EV1 · 5/2',0,.00,.21,.76,.12);const y1=group(valve,.55,0,0,'Y1');box(y1,.28,.30,.32,blue);pneumaticLeds.push(['energized',lamp(y1,0,0,.18)]);plate(y1,'Y1',0,.15,.19,.26,.08);
   const fr=group(scene,5.04,1.27,.28,'FR5');box(fr,.40,.45,.36,steel);cyl(fr,.16,.34,blue,0,-.28,0,'y');cyl(fr,.11,.18,black,0,.32,0,'y');plate(fr,'FR5',0,.08,.20,.38,.10);
   const pg=group(scene,5.04,1.55,.59,'P5');cyl(pg,.21,.11,white,0,0,0);cyl(pg,.19,.025,white,0,0,.062);for(let i=0;i<=8;i++){const a=1.95-i/8*3.9;const m=box(pg,.012,.035,.009,dark,Math.sin(a)*.15,Math.cos(a)*.15,.08);m.rotation.z=-a}gauge=group(pg,0,0,.09);box(gauge,.018,.155,.009,wireRed,0,.07,0);plate(pg,'P5 · bar',0,-.30,.09,.60,.11);
   const v5=group(scene,5.04,1.06,1.03,'V5');box(v5,.40,.28,.34,steel);cyl(v5,.15,.10,wireRed,0,.25,0,'y');plate(v5,'V5',0,-.04,.19,.36,.11);
   const d5=group(scene,5.04,1.05,-.10,'D5');box(d5,.31,.25,.30,steel);cyl(d5,.085,.15,orange,0,.19,0,'y');plate(d5,'D5',0,-.02,.17,.30,.10);line(scene,[[5.04,1.07,1.03],[5.3,.96,.78],[5.04,1.27,.28],[5.3,1.04,-.25],[5.04,1.20,-.78]],wireBlue,.032);line(scene,[[4.9,1.18,-.78],[4.78,1.55,-1.62],[3.52,1.95,-1.85]],wireBlue,.028);line(scene,[[5.12,1.18,-.78],[4.95,1.53,-2.14],[3.52,1.95,-2.34]],wireBlack,.028);
  }
  const station=group(scene,-2.72,1.11,1.77);box(station,.17,1.0,.17,steel,0,-.53,0);box(station,.8,.08,.57,dark,0,-1.0,0);box(station,1.15,.70,.25,dark);box(station,1.09,.64,.035,white,0,0,.145);plate(station,'PUESTO DE MANDO',0,.24,.17,1,.10);
  const runLamp=lamp(station,-.32,.09,.18);plate(station,'MOTOR',.02,.09,.18,.48,.078,'#e4e9e9','#203a4d');
  cfg.actions.forEach(([label,id],i)=>{const x=(i-(cfg.actions.length-1)/2)*.34,g=group(station,x,-.12,.19);g.userData.action=id;cyl(g,.115,.065,black,0,0,0);cyl(g,.084,.085,mat(i===0?0x198c48:i===1?0xc92d35:0xe6ae36),0,0,.04);plate(g,label,0,-.17,.02,.32,.07,'#e4e9e9','#203a4d')});
  let state={},target=new T.Vector3(-.4,1.25,0),radius=13,yaw=.20,pitch=.38,selected=null,opened=true;
  const highlight=new T.BoxHelper(new T.Group(),0xe2a52c);highlight.visible=false;scene.add(highlight);
  function cameraUpdate(){const f=Miki.Motor3D.cameraFrame({target:target.toArray(),radius,yaw,pitch});target.set(...f.target);camera.position.set(...f.position);camera.lookAt(target)}
  function preset(id){const p={general:[-.5,1.25,0,13,.20,.39],cabinet:[-4.8,1.66,0,3.8,0,.12],belt1:[-1.9,1.35,0,6,.25,.36],belt2:[2.15,1.35,0,6,.25,.36],sensors:[cfg.belts===1?1.0:1.75,1.85,-.2,5.5,.15,.29],pneumatic:[4.1,1.42,-.19,6.3,.55,.42],panel:[-2.72,1.11,1.8,2.4,0,.11]}[id];if(!p)return;target.set(...p.slice(0,3));[radius,yaw,pitch]=p.slice(3);cameraUpdate()}
  function select(id){selected=selectable.get(id);highlight.visible=!!selected;if(selected)highlight.setFromObject(selected)}
  const ray=new T.Raycaster(),mouse=new T.Vector2();let drag=null;
  r.domElement.addEventListener('contextmenu',e=>e.preventDefault());r.domElement.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,button:e.button};r.domElement.setPointerCapture(e.pointerId)});
  r.domElement.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;if(drag.button===2){target.x-=dx*radius*.0018;target.y+=dy*radius*.0018}else{yaw-=dx*.008;pitch=clamp(pitch+dy*.007,.035,1.25)}cameraUpdate()});
  r.domElement.addEventListener('pointerup',e=>{const d=drag;drag=null;if(!d||d.button!==0||Math.hypot(e.clientX-d.sx,e.clientY-d.sy)>5)return;const rect=r.domElement.getBoundingClientRect();mouse.set((e.clientX-rect.x)/rect.width*2-1,-(e.clientY-rect.y)/rect.height*2+1);ray.setFromCamera(mouse,camera);for(const hit of ray.intersectObjects(scene.children,true)){let o=hit.object;while(o){if(o.userData.action){onAction(o.userData.action);return}if(o.userData.door){toggleDoor();return}if(o.userData.component){onSelect(o.userData.component);return}o=o.parent}if(hit.object.isMesh&&!hit.object.material.transparent)return}});
  r.domElement.addEventListener('pointercancel',()=>drag=null);
  r.domElement.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY,-150,150)*.002))},{passive:false});
  function zoom(factor){radius=clamp(radius*factor,1.75,14);cameraUpdate()}
  function toggleDoor(){opened=!opened;door.rotation.y=opened?-Math.PI*.78:0}
  const resize=()=>{const {clientWidth:w,clientHeight:h}=stage;if(!w||!h)return;r.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()};new ResizeObserver(resize).observe(stage);
  function update(v){state=v;const p=pose(level,v);crate.visible=p.visible;crate.scale.y=p.high?1:.56;crate.position.set(p.x,1.66+.26*crate.scale.y,p.z);leds.forEach(([prop,m])=>light(m,!!v[prop]));sensors.forEach(([id,m])=>light(m,sensorState(level,id,v)));pneumaticLeds.forEach(([prop,m])=>light(m,!!v[prop]));light(runLamp,p.motors.some(Boolean));if(rod){const extension=.64+p.cylinder*2.28;rod.position.z=extension/2;rod.scale.y=extension/2.93;pusher.position.z=extension}stage.dataset.motors=p.motors.map(Number).join(',');stage.dataset.cylinder=String(p.cylinder);stage.dataset.pressure=String(p.pressure??'');stage.dataset.box=String(p.x);stage.dataset.alarm=String(!!v.alarm);if(gauge&&p.pressure!==null)gauge.rotation.z=1.95-clamp(p.pressure/8,0,1)*3.9;if(pressureText&&p.pressure!==null)pressureText.textContent=p.pressure.toFixed(1)+' bar'}
  let last=performance.now();function tick(now){requestAnimationFrame(tick);const dt=Math.min(.05,(now-last)/1000);last=now;if(!visible()||!stage.getClientRects().length)return;const p=pose(level,state);beltParts.forEach((b,i)=>{if(!p.motors[i])return;b.travel=(b.travel+dt*.75)%b.length;b.fan.rotation.z-=dt*12;b.treads.forEach((o,j)=>o.position.x=-b.length/2+(j*.16+b.travel)%b.length)});if(selected)highlight.update();r.render(scene,camera)}preset('general');requestAnimationFrame(tick);return {update,select,preset,zoom,door:toggleDoor};
 }
 return {mount,pose,sensorState,configs};
})();
