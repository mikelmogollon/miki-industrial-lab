/* N1 experimental renderer. The simulator remains the authoritative source of every state. */
Miki.Motor3D=(()=>{
 const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};
 function observable(v={}){return {motor:!!v.motor,q:!!v.q,stopOk:!!v.stopOk,start:!!v.start,live:!!v.live}}
 function mount(host,svg,onSelect,onAction){
  const area=svg.parentElement,bar=el('div','motor3d-bar'),stage=el('div','motor3d-stage'),message=el('span','motor3d-message','Vista 2D activa'),tools=el('div','motor3d-tools');
  stage.hidden=true;area.append(stage);host.prepend(bar);let state=observable(),renderer=null,enabled=false,loading=false;
  const btn=(name,action,container=bar)=>{const b=el('button','n1-camera-button',name);b.type='button';b.onclick=action;container.append(b);return b};
  const b2=btn('2D',()=>activate(false)),b3=btn('3D experimental',()=>activate(true));b2.setAttribute('aria-pressed','true');b3.setAttribute('aria-pressed','false');
  bar.append(tools,message);tools.hidden=true;
  const presets=Object.entries({'General':'general','Armario':'cabinet','Motor':'motor','Cinta':'belt'});
  presets.forEach(([label,key])=>btn(label,()=>renderer?.preset(key),tools));
  btn('Abrir / cerrar armario',()=>renderer?.door(),tools);
  btn('−',()=>renderer?.zoom(1.2),tools).setAttribute('aria-label','Alejar cámara 3D');
  btn('+',()=>renderer?.zoom(.83),tools).setAttribute('aria-label','Acercar cámara 3D');
  function show(on){enabled=on;stage.hidden=!on;host.classList.toggle('motor3d-active',on);b2.setAttribute('aria-pressed',String(!on));b3.setAttribute('aria-pressed',String(on));tools.hidden=!on;message.textContent=on?'Arrastra para girar · rueda para zoom · botón derecho para desplazar':'Vista 2D activa';if(on)renderer?.resize()}
  async function activate(on){
   if(!on){show(false);return}if(renderer){show(true);return}if(loading)return;
   loading=true;b3.disabled=true;message.textContent='Cargando escena 3D…';
   try{const T=await import('./three.module.min.js');renderer=build(T,stage,onSelect,onAction,()=>enabled);renderer.update(state);show(true)}
   catch(error){show(false);message.textContent='No se ha podido iniciar WebGL. Puedes continuar en 2D.';console.warn('MIKI 3D:',error)}
   finally{loading=false;b3.disabled=false}
  }
  return {update(v){state=observable(v);renderer?.update(state)},activate};
 }
 function build(T,stage,onSelect,onAction,visible){
  const scene=new T.Scene();scene.background=new T.Color(0xe4ebef);scene.fog=new T.Fog(0xe4ebef,22,47);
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
  const floor=shape(scene,new T.PlaneGeometry(90,90),mat(0xbfcbd0,0,.9),0,-.045,0);floor.rotation.x=-Math.PI/2;floor.castShadow=false;const grid=new T.GridHelper(40,40,0x8ea0ab,0xaab9c1);grid.position.y=-.033;grid.material.transparent=true;grid.material.opacity=.35;scene.add(grid);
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
  const cabinet=group(scene,-2.8,0,-.05);
  box(cabinet,1.83,.15,.87,dark,0,.24,0);box(cabinet,1.78,2.74,.06,steel,0,1.68,-.43);
  for(const x of [-.86,.86])box(cabinet,.07,2.74,.88,steel,x,1.68,0);
  for(const y of [.34,3.02])box(cabinet,1.78,.07,.88,steel,0,y,0);
  box(cabinet,1.62,2.59,.055,mat(0xd2d8d6,.22),0,1.68,-.37);
  function duct(x,y,w,h){box(cabinet,w,h,.16,white,x,y,-.235);const vertical=h>w,n=Math.floor((vertical?h:w)/.105);for(let i=0;i<n;i++){const pos=(i-(n-1)/2)*.105;box(cabinet,vertical?w*.78:.032,vertical?.032:h*.78,.025,rail,x+(vertical?0:pos),y+(vertical?pos:0),-.142)}}
  duct(-.72,1.68,.18,2.48);duct(.72,1.68,.18,2.48);duct(0,2.08,1.43,.17);duct(0,1.13,1.43,.17);duct(0,.57,1.43,.17);
  for(const y of [2.52,1.65,.88])box(cabinet,1.42,.09,.065,rail,0,y,-.27);
  const plc=group(cabinet,-.08,2.54,-.22,'PLC');box(plc,1.03,.56,.34,dark);box(plc,.71,.37,.03,black,-.05,.03,.184);plate(plc,'PLC / CPU',-.04,.15,.205,.65,.13);
  function lamp(parent,x,y,z){const m=new T.MeshStandardMaterial({color:0x5d6e72,emissive:0x000000,roughness:.36});cyl(parent,.038,.025,m,x,y,z);return m}
  const leds={run:lamp(plc,-.30,-.04,.21),stop:lamp(plc,-.07,-.04,.21),start:lamp(plc,.13,-.04,.21),q:lamp(plc,.33,-.04,.21)};
  plate(plc,'RUN    I0.0    I0.1    Q0.0',.01,-.17,.205,.98,.12,'#233c4d');
  for(let i=0;i<8;i++){box(plc,.06,.08,.055,steel,-.39+i*.108,-.27,.13);box(plc,.06,.08,.055,steel,-.39+i*.108,.27,.13)}
  function module(id,x,width){const g=group(cabinet,x,1.63,-.19,id);box(g,width,.58,.35,white);box(g,width*.7,.21,.03,black,0,.03,.19);plate(g,id,0,-.19,.196,width*.94,.13);for(const y of [-.25,.25])for(const a of [-.09,.09]){cyl(g,.032,.015,rail,a,y,.196);box(g,.035,.008,.01,dark,a,y,.207)}return g}
  const qs=module('QS1',-.44,.36);box(qs,.10,.17,.055,black,0,.035,.22);
  const f2=module('F2',-.01,.31);box(f2,.1,.14,.045,dark,0,.03,.22);
  const k1=module('K1',.43,.41);box(k1,.27,.10,.055,blue,0,.04,.22);
  for(let i=0;i<12;i++){const x=-.55+i*.1;box(cabinet,.085,.23,.23,i===11?wireGreen:white,x,.87,-.2);cyl(cabinet,.025,.015,rail,x,.9,-.07)}
  for(let i=0;i<4;i++){const x=-.45+i*.25;line(cabinet,[[x,2.27,-.07],[x,2.19,-.035],[x+.09,2.09,-.09]], [wireRed,wireBlue,wireBlack,wireBlack][i],.014);line(cabinet,[[x,1.32,-.03],[x,1.21,-.03],[x+.05,1.13,-.10]],[wireRed,wireBlue,wireBlack,wireBlue][i],.016)}
  line(cabinet,[[-.44,1.92,-.015],[-.44,2.02,-.04],[-.23,2.08,-.13]],wireRed,.016);line(scene,[[-2.2,.36,.15],[-1.95,.2,.17],[-1.8,.18,.06],[3.3,.18,.06],[3.3,.82,.86]],wireBlack,.038);
  const hinge=group(cabinet,-.91,1.68,.48),door=group(hinge,.88,0,0);box(door,1.78,2.72,.075,white);box(door,1.45,.31,.025,dark,0,.85,.047);plate(door,'MIKI / CONTROL',0,.85,.064,1.34,.26);box(door,.08,.30,.095,dark,.72,-.06,.08);
  const panel=group(scene,-.85,.78,1.09,'S0');box(panel,.72,.24,.49,dark);box(panel,.63,.035,.40,white,0,.14,0);
  function push(color,x,action){const g=group(panel,x,.16,0,'S0');g.userData.action=action;cyl(g,.126,.035,black,0,0,0,'y');cyl(g,.092,.07,mat(color),0,.05,0,'y');return g}
  push(0x20965c,-.18,'start');push(0xb43b34,.18,'stop');plate(panel,'S1  /  S0',0,.015,.25,.59,.14);
  let target=new T.Vector3(.2,1.3,0),radius=11.8,yaw=.59,pitch=.39,doorOpen=true,doorAngle=-1.85,state=observable(),selected=null,outline=null;
  function cameraUpdate(){camera.position.set(target.x+radius*Math.cos(pitch)*Math.sin(yaw),target.y+radius*Math.sin(pitch),target.z+radius*Math.cos(pitch)*Math.cos(yaw));camera.lookAt(target)}
  function zoom(factor){radius=Math.max(2.1,Math.min(22,radius*factor));cameraUpdate()}
  function preset(key){const p={general:[.2,1.3,0,11.8,.59,.39],cabinet:[-2.8,1.72,.02,4.8,.12,.16],motor:[3.25,1.0,.93,3.2,.65,.28],belt:[1.7,1.15,0,8.0,.46,.52]}[key];if(!p)return;target.set(...p.slice(0,3));[radius,yaw,pitch]=p.slice(3);if(key==='cabinet')doorOpen=true;cameraUpdate()}
  function resize(){const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;r.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();cameraUpdate()}
  const observer=new ResizeObserver(resize);observer.observe(stage);cameraUpdate();hinge.rotation.y=doorAngle;
  const ray=new T.Raycaster(),pointer=new T.Vector2();let drag=null;
  const canvas=r.domElement;canvas.addEventListener('contextmenu',e=>e.preventDefault());
  canvas.addEventListener('pointerdown',e=>{drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,pan:e.button===2||e.shiftKey};canvas.setPointerCapture(e.pointerId)});
  canvas.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;if(Math.abs(dx)+Math.abs(dy)>2)drag.moved=true;if(drag.pan){const right=new T.Vector3(Math.cos(yaw),0,-Math.sin(yaw));target.addScaledVector(right,-dx*radius*.0017);target.y+=dy*radius*.0017;}else{yaw-=dx*.007;pitch=Math.max(.06,Math.min(1.43,pitch+dy*.007))}cameraUpdate()});
  canvas.addEventListener('pointerup',e=>{if(!drag)return;const click=!drag.moved&&!drag.pan;drag=null;if(!click)return;const rect=canvas.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);ray.setFromCamera(pointer,camera);
   const hit=ray.intersectObjects(scene.children,true)[0];if(!hit)return;let o=hit.object;while(o&&!o.userData.component)o=o.parent;if(!o)return;selected=o;if(outline){scene.remove(outline);outline.geometry.dispose();outline.material.dispose()}outline=new T.BoxHelper(selected,0xe7a526);scene.add(outline);onSelect(o.userData.component);if(o.userData.action)onAction(o.userData.action);
  });
  canvas.addEventListener('pointercancel',()=>{drag=null});canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.0012))},{passive:false});
  canvas.addEventListener('keydown',e=>{if(['+','=','-','0','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();if(e.key==='0')preset('general');else if(e.key==='+'||e.key==='=')zoom(.85);else if(e.key==='-')zoom(1.18);else{yaw+=(e.key==='ArrowLeft'?-.13:e.key==='ArrowRight'?.13:0);pitch=Math.max(.06,Math.min(1.43,pitch+(e.key==='ArrowUp'?.09:e.key==='ArrowDown'?-.09:0)));cameraUpdate()}}});
  function light(m,on){m.color.set(on?0x26c882:0x586b72);m.emissive.set(on?0x1dbf72:0x000000);m.emissiveIntensity=on?.8:0}
  function update(v){state=v;light(leds.run,true);light(leds.stop,v.stopOk);light(leds.start,v.start);light(leds.q,v.q);stage.dataset.motor=v.motor?'running':'stopped';stage.dataset.order=v.q?'on':'off'}
  let last=performance.now(),travel=0;
  function tick(now){requestAnimationFrame(tick);const dt=Math.min(.05,(now-last)/1000);last=now;if(!visible()||!stage.getClientRects().length)return;if(state.motor){travel=(travel+dt*.83)%4.25;fan.rotation.z-=dt*12;treads.forEach((o,i)=>o.position.x=-2.15+(i*.16+travel)%4.3);crate.position.x=-1.93+(travel%3.86)}doorAngle+=((doorOpen?-1.85:0)-doorAngle)*Math.min(1,dt*8);hinge.rotation.y=doorAngle;outline?.update();r.render(scene,camera)}
  requestAnimationFrame(tick);update(state);return {update,resize,preset,zoom,door(){doorOpen=!doorOpen}};
 }
 return {mount,observable};
})();
