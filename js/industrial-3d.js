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
 function sensorState(level,id,v){if(level===2)return !!v.detect;if(level===5)return !!v[id.toLowerCase()];return !!v[id.toLowerCase()+'detect']}
 const el=(tag,cls,label)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(label)e.textContent=label;return e};
 function mount(level,host,svg,onSelect,{auto=true}={}){
  const cfg=configs[level];if(!cfg||!svg)return null;
  const area=svg.parentElement,bar=el('div','industrial3d-bar motor3d-bar'),tools=el('div','motor3d-tools'),stage=el('div','motor3d-stage'),msg=el('span','motor3d-message','Vista 2D activa');
  stage.hidden=true;area.append(stage);host.prepend(bar);let wanted=false,active=false,loading=false,renderer=null,state={},selected='',cabinetView=false;
  const btn=(name,action,container=bar)=>{const b=el('button','n1-camera-button',name);b.type='button';b.onclick=action;container.append(b);return b};
  const b2=btn('2D',()=>activate(false)),b3=btn('3D experimental',()=>activate(true));b2.setAttribute('aria-pressed','true');b3.setAttribute('aria-pressed','false');bar.append(tools,msg);tools.hidden=true;
  const controls=[['General','general'],['Armario','cabinet'],['Bornas X'+level,'terminals'],['CV-01','belt1'],...(cfg.belts===2?[['CV-02','belt2']]:[]),['Sensores','sensors'],...(level===5?[['Neumática','pneumatic']]:[]),['Botonera','panel']];
  controls.forEach(([label,key])=>btn(label,()=>{cabinetView=['cabinet','terminals'].includes(key);probeBar.hidden=!cabinetView;renderer?.preset(key)},tools));
  btn('Abrir / cerrar armario',()=>renderer?.door(),tools);btn('−',()=>renderer?.zoom(1.2),tools).setAttribute('aria-label','Alejar cámara 3D');btn('+',()=>renderer?.zoom(.83),tools).setAttribute('aria-label','Acercar cámara 3D');
  const menu=el('select','motor3d-component-menu');menu.setAttribute('aria-label','Componente 3D');menu.append(new Option('Inspeccionar en 3D',''));const ids=['PLC','PS1','X'+level,...cfg.devices,'CV-01','M1',...(cfg.belts===2?['CV-02','M2']:[]),...cfg.sensors,...(level===5?['A1','a0','a1','EV1','Y1','FR5','P5','V5','D5']:[])];ids.forEach(id=>menu.append(new Option(id,id)));tools.append(menu);
  function select(id,notify=false){selected=ids.includes(id)?id:'';menu.value=selected;renderer?.select(selected);if(notify&&selected&&!['PS1','X'+level].includes(selected))onSelect?.(selected)}
  menu.onchange=()=>{select(menu.value,true);if(menu.value==='X'+level||menu.value==='PS1'||menu.value==='PLC'||cfg.devices.includes(menu.value)){cabinetView=true;probeBar.hidden=false;renderer?.preset(menu.value==='X'+level?'terminals':'cabinet')}};
  const probeBar=el('div','industrial-probe-bar'), plan=terminalPlan(level), probeMenu=el('select','motor3d-component-menu'), reading=el('span','industrial-probe-reading');let activeProbe='red';probeMenu.setAttribute('aria-label','Borna de prueba');plan.forEach(t=>probeMenu.append(new Option(t.ref+' · '+t.label,t.key)));const red=btn('Roja V',()=>setSide('red'),probeBar),black=btn('Negra COM',()=>setSide('black'),probeBar);function setSide(side){activeProbe=side;red.setAttribute('aria-pressed',String(side==='red'));black.setAttribute('aria-pressed',String(side==='black'))}setSide('red');probeBar.append(probeMenu);function connect(key){const t=plan.find(p=>p.key===key);if(!t)return;cabinetView=true;probeBar.hidden=false;probeMenu.value=key;document.getElementById('level'+level+'Content')?.dispatchEvent(new CustomEvent('miki-cabinet-probe',{detail:{key,side:activeProbe}}));paintReading()}btn('Conectar punta',()=>connect(probeMenu.value),probeBar);btn('Registrar medida',()=>{document.getElementById(Miki.UI.ids[level].measure)?.click();paintReading()},probeBar);probeBar.append(reading);bar.after(probeBar);probeBar.hidden=true;function paintReading(){const red=document.getElementById(Miki.UI.ids[level].positive)?.value,black=document.getElementById('negative'+level)?.value,vr=state.nodes?.[red],vb=state.nodes?.[black];renderer?.probes(red,black);reading.textContent=(plan.find(t=>t.key===red)?.ref||'—')+' (+) / '+(plan.find(t=>t.key===black)?.ref||'—')+' (COM) · '+(Number.isFinite(vr)&&Number.isFinite(vb)?(vr-vb).toFixed(1)+' V':'— V');}
  function show(on){active=on;stage.hidden=!on;svg.style.visibility=on?'hidden':'';svg.style.pointerEvents=on?'none':'';host.classList.toggle('industrial3d-active',on);b2.setAttribute('aria-pressed',String(!on));b3.setAttribute('aria-pressed',String(on));tools.hidden=!on;probeBar.hidden=!on||!cabinetView;paintReading();msg.textContent=on?'Arrastra para girar · rueda para zoom · botón derecho para desplazar':'Vista 2D activa'}
  async function activate(on){wanted=on;if(!on){show(false);return}if(renderer){show(true);return}if(loading)return;loading=true;msg.textContent='Cargando fábrica 3D…';try{const T=await import('./three.module.min.js');renderer=build(T,stage,level,id=>select(id,true),id=>{const b=document.getElementById(id);if(b&&!b.disabled)b.click()},()=>active,connect);renderer.update(state);renderer.select(selected);show(wanted)}catch(e){console.warn('Vista 3D no disponible',e);stage.replaceChildren();show(false);msg.textContent='3D no disponible: continúa en 2D.'}finally{loading=false}}
  const api={update(v){state=v;renderer?.update(v);paintReading()},select,activate};if(auto){const watch=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){watch.disconnect();activate(true)}});watch.observe(area)}return api;
 }
 function build(T,stage,level,onSelect,onAction,visible,onProbe){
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
  for(const z of [-2.7,2.7])box(scene,15.2,.008,.055,safety,-1.45,-.028,z);
  for(const x of [-9.05,6.15])box(scene,.055,.008,5.4,safety,x,-.028,0);
  for(const z of [-12,12]){const w=shape(scene,new T.PlaneGeometry(36,7.5),wall,0,3.75,z);w.rotation.y=z<0?0:Math.PI;w.castShadow=false}
  for(const x of [-18,18]){const w=shape(scene,new T.PlaneGeometry(24,7.5),wall,x,3.75,0);w.rotation.y=x<0?Math.PI/2:-Math.PI/2;w.castShadow=false}
  for(const x of [-14,-7,0,7,14]){box(scene,.24,7.6,.35,struct,x,3.75,-11.8);box(scene,.24,.31,23.5,struct,x,7.4,0);if(x<14){box(scene,5.8,1.45,.055,glass,x+3.5,5.85,-11.94);for(const dx of [-2.88,0,2.88])box(scene,.06,1.5,.09,struct,x+3.5+dx,5.85,-11.87)}}
  box(scene,14.7,.15,4.7,mat(0xc4cdd0,.1),-1.42,.04,0);
  const beltParts=[];
  function conveyor(n,x,len){const belt=group(scene,x,0,0,'CV-0'+n),h=len/2;
   for(const z of [-.68,.68]){box(belt,len,.23,.12,steel,0,1.36,z);for(const a of [-h+.32,h-.32]){box(belt,.15,1.28,.15,steel,a,.74,z);box(belt,.4,.06,.36,dark,a,.19,z)}box(belt,len-.65,.13,.11,steel,0,.45,z)}
   box(belt,len-.2,.105,1.14,rubber,0,1.6,0);const treads=[];const count=Math.floor((len-.25)/.16);for(let i=0;i<count;i++)treads.push(box(belt,.025,.009,1.1,rail,-(len-.25)/2+i*.16,1.657,0));for(const a of [-h+.15,h-.15])cyl(belt,.16,1.2,steel,a,1.53,0);
   plate(belt,'CV-0'+n,0,1.34,.752,.92,.16);
   const motor=group(belt,h-.65,1,1.04,'M'+n);box(motor,.82,.09,.55,dark,0,-.32,-.1);cyl(motor,.32,.61,blue,0,0,.17);cyl(motor,.35,.08,steel,0,0,-.16);for(let i=0;i<18;i++){const a=i*Math.PI/9;const fin=box(motor,.042,.10,.53,blue,Math.sin(a)*.33,Math.cos(a)*.33,.16);fin.rotation.z=-a}box(motor,.33,.16,.28,blue,0,.37,.11);const fan=group(motor,0,0,.55);cyl(fan,.24,.03,black,0,0,0);for(let i=0;i<7;i++){const a=i*2*Math.PI/7;const blade=box(fan,.055,.18,.019,steel,Math.sin(a)*.13,Math.cos(a)*.13,.027);blade.rotation.z=-a}plate(motor,'M'+n,0,-.39,.60,.48,.16);beltParts.push({treads,fan,length:len-.25,travel:0});
  }
  if(cfg.belts===1)conveyor(1,.7,5.6);else{conveyor(1,-2,4.0);conveyor(2,2.15,4.2)}
  const crate=group(scene,0,1.92,0);box(crate,.52,.52,.52,cardboard);box(crate,.12,.012,.52,tape,0,.266,0);box(crate,.12,.52,.012,tape,0,0,.266);
  const cw=level===5?3.9:level===2?3.1:3.55,ch=3.55,cx=level===2?-4.5:-6.05,cz=-1.24,cy=2.04;
  const cabinet=group(scene,cx,0,cz),half=cw/2;box(cabinet,cw,ch,.09,steel,0,cy,-.49);
  for(const x of [-half,half])box(cabinet,.09,ch,.95,steel,x,cy,0);
  for(const y of [cy-ch/2,cy+ch/2])box(cabinet,cw,.09,.95,steel,0,y,0);
  box(cabinet,cw-.19,ch-.18,.05,mat(0xd1d7d9),0,cy,-.425);
  const duct=mat(0x697984),terminalColor=mat(0xe4c579),brownWire=mat(0x885735),ports=[],terminalPositions=new Map(),probeTargets=[],leds=[];
  function channel(x,y,w,h){box(cabinet,w,h,.14,duct,x,y,-.23);const vertical=h>w,n=Math.floor((vertical?h:w)/.105);for(let i=0;i<n;i++){const a=(i-(n-1)/2)*.105;box(cabinet,vertical?w-.025:.065,vertical?.065:h-.025,.045,white,x+(vertical?0:a),y+(vertical?a:0),-.135)}}
  for(const y of [3.39,2.38,1.30])channel(0,y,cw-.55,.20);
  for(const x of [-half+.19,half-.19])channel(x,cy,.20,ch-.30);
  for(const y of [2.91,1.84,.93,.49])box(cabinet,cw-.6,.11,.08,rail,0,y,-.31);
  function port(g,ref,key,x,y,z,record=true){const t=group(g,x,y,z);if(key&&Object.hasOwn(Miki.levels[level].points,key)){t.userData.probe=key;const red=shape(t,new T.TorusGeometry(.049,.009,8,24),wireRed,0,0,.09),black=shape(t,new T.TorusGeometry(.057,.009,8,24),wireBlack,0,0,.095);red.visible=black.visible=false;probeTargets.push({key,red,black})}
   box(t,.112,.116,.085,key?terminalColor:rail);cyl(t,.032,.025,black,0,0,.052);cyl(t,.022,.028,steel,0,0,.065);box(t,.035,.007,.013,black,0,0,.082);
   plate(t,ref,0,.086,.055,.15,.058,'#263f4e','#ffffff');
   if(record&&key&&Object.hasOwn(Miki.levels[level].points,key))ports.push({key,p:[g.position.x+x,g.position.y+y,g.position.z+z]});return t;
  }
  const ps=group(cabinet,-half+.68,2.91,-.205,'PS1');box(ps,.55,.72,.35,white);box(ps,.47,.40,.04,blue,0,.055,.19);plate(ps,'PS1 · 24 V',0,.21,.219,.46,.10);for(let i=0;i<5;i++)box(ps,.33,.018,.02,dark,0,-.015-i*.043,.218);
  equipmentPorts(level,'PS1').forEach(([ref,k],i)=>port(ps,ref,k,-.13+i*.26,-.285,.205));
  const plcWidth=cw-1.42,plc=group(cabinet,.39,2.91,-.205,'PLC');box(plc,plcWidth,.72,.36,dark);box(plc,plcWidth-.08,.45,.04,blue,0,.04,.20);plate(plc,'PLC / CPU · 24 V CC',0,.245,.232,plcWidth-.12,.105);
  const bits=[...cfg.inputs,...cfg.outputs],bp=equipmentPorts(level,'PLC');bits.forEach(([label,prop],i)=>{const x=(i-(bits.length-1)/2)*(plcWidth-.14)/Math.max(1,bits.length),y=.04;leds.push([prop,lamp(plc,x,y,.245)]);plate(plc,label,x,y-.083,.253,(plcWidth-.14)/bits.length*.91,.06)});
  bp.forEach(([ref,k],i)=>port(plc,ref,k,(i-(bp.length-1)/2)*(plcWidth-.1)/bp.length,-.285,.21));
  const devices=cfg.devices;devices.forEach((id,i)=>{const usable=cw-.73,dx=usable/devices.length,g=group(cabinet,(i-(devices.length-1)/2)*dx,1.84,-.19,id),w=Math.min(.57,dx-.055);
   box(g,w,.74,.36,white);
   if(id.startsWith('QS')){box(g,w-.08,.31,.04,yellow,0,.05,.195);cyl(g,.112,.09,wireRed,0,.05,.25);box(g,.058,.20,.07,wireRed,0,.05,.30)}
   else if(id.startsWith('F')){box(g,w-.13,.40,.07,dark,0,.02,.19);cyl(g,.068,.25,white,0,.035,.25,'y');for(const y of [-.09,.16])cyl(g,.07,.045,steel,0,y,.25,'y')}
   else if(id.startsWith('K')){box(g,w-.07,.42,.045,blue,0,0,.19);cyl(g,.095,.25,orange,0,.02,.24,'y');for(let j=0;j<5;j++)cyl(g,.101,.012,orange,0,-.075+j*.042,.24,'y');box(g,w-.06,.43,.045,new T.MeshStandardMaterial({color:0xc9dce4,transparent:true,opacity:.27}),0,.01,.32)}
   else{box(g,w-.08,.40,.05,dark,0,0,.205);for(const [j,m] of [wireBlack,wireBlue,brownWire].entries())line(g,[[-.105+j*.105,.16,.24],[-.105+j*.105,-.16,.24]],m,.016)}
   plate(g,id,0,.0,.35,w-.07,.095);
   const p=equipmentPorts(level,id);p.forEach(([ref,k],j)=>{const relay=id.startsWith('K'),top=relay?j<2:j===0,x=relay?(j%2-.5)*Math.min(.23,w-.17):0;port(g,ref,k,x,top?.29:-.29,.21)});
  });
  const plan=terminalPlan(level),strip=group(cabinet,0,0,0,'X'+level),cols=Math.ceil(plan.length/2),step=Math.min(.31,(cw-.64)/cols);
  plan.forEach((t,i)=>{const row=Math.floor(i/cols),col=i%cols,x=(col-(cols-1)/2)*step,y=.98-row*.46;
   const g=group(strip,x,y,-.14);box(g,step-.028,.30,.30,t.key==='zero'?wireBlue:['source','local'].includes(t.key)?wireRed:white);plate(g,t.ref,0,.115,.165,step-.025,.07);plate(g,t.label,0,-.13,.165,step-.025,.07,'#eaf0f2','#203a4d');
   port(g,'',t.key,0,-.006,.17,false);terminalPositions.set(t.key,[x,y-.006,.03]);
  });
  plate(cabinet,'X'+level+' · BORNAS DE PRUEBA',0,1.18,.06,cw-.65,.10,'#203a4d');
  function wireMat(k){return k==='zero'?wireBlue:/brown|^brown$/.test(k)?brownWire:/source|local|fuseIn|fuseOut|f4in|f4out/.test(k)?wireRed:wireBlack}
  // Conductors disappear into the slotted ducts, keeping the labels and terminals unobstructed.
  ports.forEach(({key,p})=>{const routeY=p[1]>2.5?2.38:1.30;line(cabinet,[[p[0],p[1]-.06,p[2]-.01],[p[0],p[1]-.14,-.035],[p[0]+.025,routeY+.07,-.12],[p[0]+.025,routeY,-.25]],wireMat(key),.015)});
  plan.forEach(t=>{const [x,y,z]=terminalPositions.get(t.key);line(cabinet,[[x,y+.07,z],[x,y+.14,-.065],[x,y+.19,-.22]],wireMat(t.key),.014)});
  // Field wires terminate at the test strip; unused reference terminals stay neutral.
  plan.forEach((t,i)=>{const [x,y,z]=terminalPositions.get(t.key);line(cabinet,[[x,y-.06,z],[x,y-.15,z-.06],[x,y-.18,-.22]],wireMat(t.key),.014)});
  const door=group(cabinet,-half,cy,.49);box(door,cw,ch-.06,.075,steel,half,0,0);plate(door,'ARMARIO ELÉCTRICO',half,1.12,.05,cw-.55,.21);box(door,.07,.35,.095,dark,cw-.20,0,.075);door.userData.door=true;door.rotation.y=-Math.PI*.78;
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
  function cameraUpdate(){target.x=clamp(target.x,-7.5,6.2);target.y=clamp(target.y,.25,4.2);target.z=clamp(target.z,-2.5,3);radius=clamp(radius,1.5,17);yaw=clamp(yaw,-1.45,1.45);pitch=clamp(pitch,.035,1.2);camera.position.set(target.x+radius*Math.sin(yaw)*Math.cos(pitch),target.y+radius*Math.sin(pitch),target.z+radius*Math.cos(yaw)*Math.cos(pitch));camera.lookAt(target)}
  function preset(id){const p={general:[-1.1,1.55,0,15.6,.20,.39],cabinet:[cx,2.04,cz,6.1,0,.05],terminals:[cx,.83,cz+.15,2.7,0,.045],belt1:[-1.9,1.35,0,6,.25,.36],belt2:[2.15,1.35,0,6,.25,.36],sensors:[cfg.belts===1?1.0:1.75,1.85,-.2,5.5,.15,.29],pneumatic:[4.1,1.42,-.19,6.3,.55,.42],panel:[-2.72,1.11,1.8,2.4,0,.11]}[id];if(!p)return;if(['cabinet','terminals'].includes(id)&&!opened)toggleDoor();target.set(...p.slice(0,3));[radius,yaw,pitch]=p.slice(3);cameraUpdate()}
  function select(id){selected=selectable.get(id);highlight.visible=!!selected;if(selected)highlight.setFromObject(selected)}
  const ray=new T.Raycaster(),mouse=new T.Vector2();let drag=null;
  r.domElement.addEventListener('contextmenu',e=>e.preventDefault());r.domElement.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,button:e.button};r.domElement.setPointerCapture(e.pointerId)});
  r.domElement.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;if(drag.button===2){target.x-=dx*radius*.0018;target.y+=dy*radius*.0018}else{yaw-=dx*.008;pitch=clamp(pitch+dy*.007,.035,1.25)}cameraUpdate()});
  r.domElement.addEventListener('pointerup',e=>{const d=drag;drag=null;if(!d||d.button!==0||Math.hypot(e.clientX-d.sx,e.clientY-d.sy)>5)return;const rect=r.domElement.getBoundingClientRect();mouse.set((e.clientX-rect.x)/rect.width*2-1,-(e.clientY-rect.y)/rect.height*2+1);ray.setFromCamera(mouse,camera);for(const hit of ray.intersectObjects(scene.children,true)){let o=hit.object;while(o){if(o.userData.probe){onProbe(o.userData.probe);return}if(o.userData.action){onAction(o.userData.action);return}if(o.userData.door){toggleDoor();return}if(o.userData.component){onSelect(o.userData.component);return}o=o.parent}if(hit.object.isMesh&&!hit.object.material.transparent)return}});
  r.domElement.addEventListener('pointercancel',()=>drag=null);
  r.domElement.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY,-150,150)*.002))},{passive:false});
  function zoom(factor){radius=clamp(radius*factor,1.5,17);cameraUpdate()}
  function toggleDoor(){opened=!opened;door.rotation.y=opened?-Math.PI*.78:0}
  const resize=()=>{const {clientWidth:w,clientHeight:h}=stage;if(!w||!h)return;r.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()};new ResizeObserver(resize).observe(stage);
  function probes(red,black){probeTargets.forEach(t=>{t.red.visible=t.key===red;t.black.visible=t.key===black})}
  function update(v){state=v;const p=pose(level,v);crate.visible=p.visible;crate.scale.y=p.high?1:.56;crate.position.set(p.x,1.66+.26*crate.scale.y,p.z);leds.forEach(([prop,m])=>light(m,!!v[prop]));sensors.forEach(([id,m])=>light(m,sensorState(level,id,v)));pneumaticLeds.forEach(([prop,m])=>light(m,!!v[prop]));light(runLamp,p.motors.some(Boolean));if(rod){const extension=.64+p.cylinder*2.28;rod.position.z=extension/2;rod.scale.y=extension/2.93;pusher.position.z=extension}stage.dataset.motors=p.motors.map(Number).join(',');stage.dataset.cylinder=String(p.cylinder);stage.dataset.pressure=String(p.pressure??'');stage.dataset.box=String(p.x);stage.dataset.alarm=String(!!v.alarm);if(gauge&&p.pressure!==null)gauge.rotation.z=1.95-clamp(p.pressure/8,0,1)*3.9;if(pressureText&&p.pressure!==null)pressureText.textContent=p.pressure.toFixed(1)+' bar'}
  let last=performance.now();function tick(now){requestAnimationFrame(tick);const dt=Math.min(.05,(now-last)/1000);last=now;if(!visible()||!stage.getClientRects().length)return;const p=pose(level,state);beltParts.forEach((b,i)=>{if(!p.motors[i])return;b.travel=(b.travel+dt*.75)%b.length;b.fan.rotation.z-=dt*12;b.treads.forEach((o,j)=>o.position.x=-b.length/2+(j*.16+b.travel)%b.length)});if(selected)highlight.update();r.render(scene,camera)}preset('general');requestAnimationFrame(tick);return {update,select,preset,zoom,door:toggleDoor,probes};
 }
 return {mount,pose,sensorState,configs,terminalPlan,equipmentPorts};
})();
