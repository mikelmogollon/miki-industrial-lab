/* Plano didáctico continuo. Nodos y cálculos pertenecen al modelo existente. */
Miki.Schematics=(()=>{
 const text=(x,y,label,cls='',anchor='start')=>`<text x="${x}" y="${y}" class="${cls}" text-anchor="${anchor}">${label}</text>`;
 const wire=(d,rel='')=>`<path class="wire" d="${d}"${rel?` data-relation="${rel}"`:''}/>`;
 const dot=(x,y)=>`<circle class="junction" cx="${x}" cy="${y}" r="3.5"/>`;
 function point(level,key,x,y,label,dx=12,dy=-16){const terminal=level>1?Miki.Industrial3D?.terminalPlan(level).find(t=>t.key===key)?.ref:'';const ref=terminal?' · '+terminal:'';return `<g role="button" tabindex="0" data-point="${key}" data-circuit-label="${label} · ${Miki.levels[level].points[key]}${ref}" aria-label="Medir ${label}"><title>${label} · ${Miki.levels[level].points[key]}${ref}</title><circle class="hitArea" cx="${x}" cy="${y}" r="26"/><circle class="terminal" cx="${x}" cy="${y}" r="7"/>${text(x+dx,y+dy,label,'point-label')}</g>`}
 function part(id,name,x,y,w,h,body,rel=id){return `<g role="button" tabindex="0" data-component="${id}" data-relation="${rel}" aria-label="Relacionar ${name}"><title>Seleccionar relaciones: ${name}</title><rect class="relation-outline" x="${x}" y="${y}" width="${w}" height="${h}" rx="5"/>${body}</g>`}
 const zone=(n,title,y)=>`<path class="zone-rule" d="M100 ${y-23}H660"/>${text(100,y,`${n} · ${title}`,'zone-title')}`;
 function contact(x,y,nc,name,terminals,push=false){return `${wire(`M${x} ${y}L${nc?x+80:x+73} ${nc?y:y-30} M${x+80} ${y-12}V${y+12}`)}<circle class="symbol pivot" cx="${x}" cy="${y}" r="3"/>${push?`<path class="actuator" d="M${x+40} ${y-25}V${y-50} M${x+25} ${y-50}H${x+55}"/><path class="mechanical" d="M${x+40} ${y-25}V${y-7}"/>`:''}${text(x-10,y-12,terminals[0],'terminal-reference')}${text(x+84,y-12,terminals[1],'terminal-reference')}${text(x+5,y+36,name,'component-reference')}`}
 function supply(level,end){const q='QS'+level;return zone('01','ALIMENTACIÓN GENERAL',28)+text(100,55,'Fuente ideal de 24 V CC','secondary')+
 wire(`M70 60V95H200 M240 95H340V195H70V${end} M690 60V${end} M70 75H550V100 M600 190V215H690`)+dot(70,75)+dot(690,215)+
 `<circle class="symbol" cx="70" cy="60" r="4"/><circle class="symbol" cx="690" cy="60" r="4"/>`+
 part(q,q+' · seccionamiento local',185,78,80,88,`<circle class="symbol" cx="200" cy="95" r="3"/><circle class="symbol" cx="240" cy="95" r="3"/><path class="wire" data-isolator d="M200 95H240"/><path class="mechanical" d="M220 104V126"/><path class="actuator" d="M209 126H231"/>${text(205,153,q,'component-reference')}`)+
 part('PLC','CPU PLC · alimentación independiente',500,95,160,103,`<rect class="symbol module" x="510" y="100" width="140" height="90"/>${text(523,128,'PLC · CPU','component-reference')}${text(523,152,'Alimentación','secondary')}${text(523,173,'antes de '+q,'secondary')}`)+
 point(level,level===1?'supply':'source',130,95,'Fuente +24 V',-37,30)+point(level,'local',340,155,'L+ local',15,5)+point(level,'zero',690,95,'0 V / M',-80,-23)+
 text(100,239,'L+ local alimenta las ramas inferiores; CPU y fuente siguen aguas arriba.','secondary');}
 // N1 only: two document sheets, common electrical model and live probe keys.
 function motorLevel(){
  const stamp=(n,title,subtitle)=>'<rect x="12" y="12" width="736" height="676" rx="4" fill="#fff" stroke="#bccbd5"/>'+zone(n,title,44)+text(100,67,subtitle,'secondary');
  const vcontact=(x,y,nc,id,refs)=>wire('M'+x+' '+y+'V'+(y+12)+' M'+x+' '+(y+12)+'L'+(nc?x:x+23)+' '+(y+58)+' M'+x+' '+(y+58)+'V'+(y+72),id)+dot(x,y+12)+dot(x,y+58)+text(x+35,y+18,refs[0],'terminal-reference')+text(x+35,y+61,refs[1],'terminal-reference')+text(x-57,y+42,id+' '+(nc?'NC':'NO'),'component-reference');
  let m=stamp('01','CIRCUITO DE MANDO','CV-01  /  24 V CC  /  Entradas PLC y bobina K1');
  m+=wire('M70 95H200 M240 95H690V190H210')+wire('M70 95V154H88 M126 207V630H690')+dot(70,95)+dot(126,630);
  m+=part('QS1','Seccionamiento local QS1',187,81,75,64,'<circle class="symbol" cx="200" cy="95" r="3"/><circle class="symbol" cx="240" cy="95" r="3"/><path class="wire" data-isolator d="M200 95H240"/>'+text(220,133,'QS1','component-reference','middle'));
  m+=part('PLC','CPU alimentada antes de QS1',84,135,90,80,'<rect class="symbol module" x="88" y="140" width="76" height="67"/>'+text(126,165,'CPU','component-reference','middle')+text(126,187,'24 V','secondary','middle'));
  m+=point(1,'supply',130,95,'+24 V fuente',-42,-15)+point(1,'local',625,190,'L+ local',-35,-15)+text(505,211,'A hoja 02 · L+','secondary')+text(64,614,'M / 0 V','component-reference');
  m+=wire('M245 190V250 M245 322V390 M405 190V250 M405 322V390','S0 S1')+dot(245,190)+dot(405,190);
  m+=part('S0','S0 - paro NC',180,238,125,94,vcontact(245,250,true,'S0',['11','12']))+part('S1','S1 - marcha NO',340,238,123,94,vcontact(405,250,false,'S1',['13','14']));
  m+=point(1,'s0in',245,225,'S0:11',12,-6)+point(1,'s0out',245,350,'I0.0',12,0)+point(1,'start',405,350,'I0.1',12,0);
  m+=part('PLC','Entradas I0.0 / I0.1',190,386,269,133,'<rect class="symbol module" x="195" y="390" width="260" height="120"/>'+text(325,443,'PLC · ENTRADAS','component-reference','middle')+text(245,415,'I0.0','terminal-reference','middle')+text(405,415,'I0.1','terminal-reference','middle')+text(325,487,'M','terminal-reference','middle'));
  m+=wire('M325 510V630 M590 190V245 M590 335V413 M590 473V630','PLC K1')+dot(325,630)+dot(590,190)+dot(590,630);
  m+=part('PLC','Salida Q0.0',515,240,150,100,'<rect class="symbol module" x="520" y="245" width="140" height="90"/>'+text(590,275,'PLC · SALIDA','secondary','middle')+text(590,306,'Q0.0','component-reference','middle'));
  m+=part('K1','Bobina K1 A1/A2',528,400,128,100,'<rect class="symbol coil" x="550" y="413" width="80" height="60"/>'+text(590,450,'K1','component-reference','middle')+text(636,415,'A1','terminal-reference')+text(636,478,'A2','terminal-reference'));
  m+=point(1,'q',590,365,'Q0.0 / A1',12,-10)+point(1,'zero',590,550,'A2 / 0 V',12,0)+text(610,505,'Contacto: hoja 02','secondary','middle')+text(180,659,'CPU aguas arriba de QS1 · contactos representados en reposo.','secondary');
  let p=stamp('02','CIRCUITO DE POTENCIA','CV-01  /  Motor M1 de 24 V CC  /  Contacto K1');
  p+=wire('M70 115H690 M70 600H690 M360 115V185 M360 245V316 M360 388V466 M360 536V600','F2 K1 M1')+dot(360,115)+dot(360,600);
  p+=text(70,99,'L+ local · desde QS1 (hoja 01)','component-reference')+text(70,585,'M / 0 V común','component-reference')+point(1,'local',175,115,'L+ local',12,25)+point(1,'zero',615,600,'0 V / M',-70,30);
  p+=part('F2','Fusible F2 de potencia',302,175,124,80,'<rect class="symbol fuse" x="345" y="185" width="30" height="60"/>'+wire('M360 185V245')+text(300,218,'F2','component-reference')+text(382,196,'1','terminal-reference')+text(382,245,'2','terminal-reference'));
  p+=part('K1','Contacto NO K1',302,305,120,104,vcontact(360,316,false,'K1',['13','14']));
  p+=part('M1','Motor M1 de corriente continua',305,452,113,102,'<circle class="symbol" cx="360" cy="501" r="35"/>'+text(360,508,'M','motor-symbol','middle')+wire('M345 516H375 M345 522H353 M358 522H366 M371 522H375')+text(410,505,'M1 · 24 V CC','component-reference'),'F2 M1');
  p+=point(1,'f2in',360,155,'F2:1',22,0)+point(1,'f2out',360,278,'F2:2',22,0)+point(1,'k1out',360,420,'K1:14',22,-8)+point(1,'motor',360,453,'M1 +',22,-1);
  p+=text(478,344,'Bobina K1: hoja 01','secondary')+text(100,656,'La orden del PLC no implica que llegue tensión a M1.','secondary');
  return '<g data-sheet="control">'+m+'</g><g data-sheet="power">'+p+'</g>';
 }
 function sensorLevel(){let s=supply(2,742);
  s+='<path class="zone-rule" d="M100 250H660 M390 252V520 M390 615V742"/>'+text(100,270,'02 · SENSOR B1','zone-title')+text(100,294,'Alimentación y detección','secondary')+text(410,270,'03 · SEÑAL AL PLC','zone-title')+text(410,294,'PNP · W1 · I0.2','secondary');
  s+=wire('M70 310H200V320 M200 365V450','F3 B1')+dot(70,310);
  s+=part('F3','F3 · alimentación protegida de B1',171,314,119,78,`<rect class="symbol fuse" x="185" y="320" width="30" height="45"/>${wire('M200 320V365')}${text(236,350,'F3','component-reference')}`,'F3 B1');
  s+=part('B1','B1 · sensor fotoeléctrico con salida PNP',130,444,199,220,`<rect class="symbol sensor" x="140" y="450" width="180" height="205"/>${text(155,485,'B1','component-reference')}${text(155,510,'PNP · NO','secondary')}${wire('M200 450V465H280V520 M240 530V575 M240 565L280 590H320 M200 635V655 M180 635H220')}<path class="pnp-emitter" d="M280 520L240 545" marker-end="url(#sch-arrow-2)"/><path class="optical" d="M155 548H205 M155 568H205" marker-end="url(#sch-arrow-2)"/>${text(280,580,'BK','terminal-reference')}`);
  s+=wire('M320 590H565','B1 W1')+part('W1','W1 · conductor BK hasta I0.2',397,549,92,66,text(425,570,'W1','component-reference'),'B1 W1');
  s+=part('PLC','I0.2 · entrada receptora del PLC',555,514,116,177,`<rect class="symbol module" x="565" y="520" width="100" height="160"/>${text(582,549,'PLC','component-reference')}${text(582,580,'I0.2','component-reference')}${wire('M565 590H615V615 M615 641V680')}<rect class="symbol load" x="607" y="615" width="16" height="26"/>${text(627,669,'M','terminal-reference')}`,'B1 W1 PLC');
  s+=wire('M200 655V735H690 M615 680V735','B1')+dot(615,735)+dot(690,735);
  s+=point(2,'fuseIn',200,310,'F3:1',50,5)+point(2,'fuseOut',200,380,'F3:2',22,5)+point(2,'brown',200,440,'BN +',22,-3)+point(2,'black',365,590,'BK',-19,-18)+point(2,'terminal',520,590,'I0.2',-25,-18)+point(2,'zero',200,695,'BU / 0 V',22,5)+point(2,'zero',690,735,'M / 0 V',-80,25);
  s+='<path class="zone-rule" d="M100 780H660"/>'+text(100,805,'BN marrón: +24 V · BU azul: 0 V · BK negro: salida PNP.','secondary')+text(100,830,'PNP: BK entrega positivo al detectar; I0.2 es una entrada receptora.','secondary')+text(100,855,'Motor operativo: Q0.0 gobierna K1/M1; abrir QS2 detiene la rama local.','secondary')+text(100,880,'B1 es un bloque funcional simplificado, no su circuito electrónico completo.','secondary');return s;
 }
 function transferLevel(level=3){let s=supply(level,1670);
  s+=zone('02','MANDO Y ENTRADAS PLC',280)+text(100,306,'B2: llegada · B3: recepción · PNP NO, BN +24 / BU 0 V','secondary');
  for(const [id,base,key,input,wireId] of [['B2',340,'b2','I0.3','W2'],['B3',590,'b3','I0.4','W3']]){
   const y=base+90;
   s+=wire(`M70 ${base-20}H200V${base}` ,id)+dot(70,base-20);
   s+=part(id,id+' · sensor PNP NO',130,base-8,210,190,`<rect class="symbol sensor" x="140" y="${base}" width="190" height="170"/>${text(153,base+30,id,'component-reference')+text(153,base+58,'PNP NO','secondary')}${wire(`M200 ${base}V${base+38}H280V${base+60} M240 ${base+62}V${base+105} M240 ${base+96}L280 ${y}H330 M200 ${base+150}V${base+170} M180 ${base+150}H220`)}<path class="pnp-emitter" d="M280 ${base+60}L240 ${base+80}" marker-end="url(#sch-arrow-${level})"/><path class="optical" d="M155 ${base+82}H205 M155 ${base+105}H205" marker-end="url(#sch-arrow-${level})"/>${text(283,y-12,'BK','terminal-reference')}`);
   s+=wire(`M330 ${y}H565`,id+' '+wireId)+wire(`M200 ${base+170}V${base+210}H690`,id)+dot(690,base+210);
   s+=part(id==='B2'?'W2':'B3',wireId+' · enlace '+id+' al PLC',400,y-45,90,64,text(426,y-22,wireId,'component-reference'),id+' '+wireId);
   s+=part('PLC',input+' · entrada receptora',555,base+32,116,145,`<rect class="symbol module" x="565" y="${base+40}" width="100" height="130"/>${text(580,base+64,'PLC','secondary')}${text(580,base+85,input,'component-reference')}${wire(`M565 ${y}H615V${base+112} M615 ${base+138}V${base+170}`)}<rect class="symbol load" x="607" y="${base+112}" width="16" height="26"/>${text(633,base+159,'M','terminal-reference')}`,id+' '+wireId+' PLC');
   s+=wire(`M615 ${base+170}V${base+210}`)+dot(615,base+210);
   s+=point(level,key+'brown',200,base-20,id+' BN',20,5)+point(level,key+'black',365,y,id+' BK',-28,-18)+point(level,key+'input',520,y,input,-25,-18);
  }
  s+=zone('03','SALIDAS PLC Y BOBINAS',875)+wire('M70 910H200V935 M200 1145V1180H690')+dot(70,910)+dot(690,1180);
  s+=part('PLC','PLC · salidas Q0.0 y Q0.1',120,928,170,230,`<rect class="symbol module" x="130" y="935" width="150" height="210"/>${text(148,965,'PLC · L+ local','secondary')}${text(155,994,'Q0.0','component-reference')}${text(155,1099,'Q0.1','component-reference')}${text(207,1163,'M','terminal-reference')}`);
  for(const [id,key,y]of [['K1','q1',990],['K2','q2',1095]]){s+=wire(`M280 ${y}H450 M545 ${y}H690`,id)+dot(690,y)+part(id,'bobina '+id+' · contacto en zona 04',430,y-55,140,110,`<rect class="symbol coil" x="450" y="${y-25}" width="95" height="50"/>${text(497,y+7,id,'component-reference','middle')}${text(432,y-35,'A1','terminal-reference')}${text(548,y-35,'A2','terminal-reference')}${text(450,y+52,'Contacto en zona 04','secondary')}`)+point(level,key,355,y,'Q0.'+(id==='K1'?'0':'1')+' / A1',-40,-18)}
  s+=zone('04','POTENCIA · DOS MOTORES 24 V CC',1270);
  for(const [f,k,m,y]of [['F2','K1','M1',1360],['F4','K2','M2',1560]]){
   s+=wire(`M70 ${y}H200 M255 ${y}H365`,f)+wire(`M445 ${y}H545`,f+' '+k+' '+m)+wire(`M615 ${y}H690`,m+' '+f)+dot(70,y)+dot(690,y);
   s+=part(f,f+' · protección de '+m,185,y-56,88,93,`<rect class="symbol fuse" x="200" y="${y-15}" width="55" height="30"/>${wire(`M200 ${y}H255`)}${text(207,y-28,f,'component-reference')}`);
   s+=part(k,'contacto NO '+k+' · bobina en zona 03',350,y-56,117,137,contact(365,y,false,k+' · NO',['13','14'])+text(365,y+65,'Bobina en zona 03','secondary'));
   s+=part(m,m+' · motor de corriente continua',535,y-50,103,147,`<circle class="symbol" cx="580" cy="${y}" r="35"/>${text(580,y+7,'M','motor-symbol','middle')}${wire(`M565 ${y+15}H595 M565 ${y+21}H573 M578 ${y+21}H586 M591 ${y+21}H595`)}${text(565,y+65,m,'component-reference')}${text(550,y+90,'24 V CC','secondary')}`,f+' '+m);
  }
  s+=point(level,'f4in',145,1560,'F4:1',-30,-18)+point(level,'f4out',300,1560,'F4:2',-25,-18)+point(level,'k2out',490,1560,'K2:14',-25,-38)+point(level,'m2',545,1560,'M2 +',6,-38);
  s+='<path class="zone-rule" d="M100 1700H660"/>'+text(100,1728,'QS'+level+' aísla ambas cintas, sensores y circuitos de mando.','secondary')+text(100,1753,'Relés representados en reposo: contactos NO abiertos.','secondary')+text(100,1778,'B2 / I0.3 permite transferir; B3 / I0.4 confirma una única recepción.','secondary')+text(100,1803,'CPU y referencia 24 V aguas arriba; 0 V común, modelo sin retornos.','secondary')+text(100,1828,'Esquema funcional didáctico, no un plano completo de instalación.','secondary');return s;
 }
 function fieldLevel(level){
  const defs=Miki.levels[level].points, pt=(key,x,y,label,dx=10,dy=-12)=>Object.hasOwn(defs,key)?point(level,key,x,y,label,dx,dy):text(x+dx,y+dy,label,'terminal-reference');
  const rows=level===2?[['B1','brown','black','terminal','I0.2','W1']]:level===5?[['B2','','','','I0.3',''],['B3','','','','I0.4',''],['B4','b4brown','b4black','b4black','I0.5',''],['B5','b5brown','b5black','b5black','I0.6',''],['a0','a0brown','a0black','a0black','I0.7',''],['a1','a1brown','a1black','a1black','I1.0','']]:[['B2','b2brown','b2black','b2input','I0.3','W2'],['B3','b3brown','b3black','b3input','I0.4','W3']];
  const bottom=310+rows.length*155, h=bottom+330, ph=700;
  const frame=(height,n,title,subtitle)=>'<rect x="12" y="12" width="736" height="'+(height-24)+'" rx="4" fill="white" stroke="#bccbd5"/>'+zone(n,title,44)+text(100,67,subtitle,'secondary');
  let c=frame(h,'01','CIRCUITO DE MANDO','24 V CC / entradas y bobinas / contactos en hoja 02');
  c+=wire('M70 95H200 M240 95H340V195H70V'+(bottom+35)+' M690 95V'+(h-66)+' M70 95V140H510 M600 190V215H690')+dot(70,95)+dot(690,215)+part('QS'+level,'Seccionamiento local',185,81,75,68,'<circle class="symbol" cx="200" cy="95" r="3"/><circle class="symbol" cx="240" cy="95" r="3"/><path class="wire" data-isolator d="M200 95H240"/>'+text(220,133,'QS'+level,'component-reference','middle'))+part('PLC','CPU aguas arriba',510,100,140,90,'<rect class="symbol module" x="510" y="100" width="140" height="90"/>'+text(580,135,'PLC / CPU','component-reference','middle')+text(580,162,'24 V fuente','secondary','middle'));
  c+=pt('source',130,95,'+24 V fuente',-40,-13)+pt('local',340,155,'L+ local',15,0)+pt('zero',690,95,'0 V / M',-80,-14)+text(100,242,'L+ local → hoja 02. La CPU permanece aguas arriba de QS'+level+'.','secondary')+zone('02','ENTRADAS · SENSORES PNP',285);
  rows.forEach(([id,bn,bk,inp,input,w],i)=>{
    const y=320+i*155, by=y+65;
    c+=wire('M70 '+y+(level===2?'H124 M164 '+y:'')+'H220V'+(y+18),id)+dot(70,y);
    if(level===2)c+=part('F3','F3 · protección sensor',116,y-20,55,43,'<rect class="symbol fuse" x="124" y="'+(y-10)+'" width="40" height="20"/>'+wire('M124 '+y+'H164')+text(144,y-18,'F3','component-reference','middle'))+pt('fuseIn',100,y,'F3:1',-5,28)+pt('fuseOut',188,y,'F3:2',-13,28);
    c+=part(id,id+' · sensor PNP',205,y+18,158,95,'<rect class="symbol sensor" x="220" y="'+(y+18)+'" width="130" height="82"/>'+text(235,y+47,id+' · PNP NO','component-reference')+text(235,y+79,'BN / BK / BU','secondary'))+wire('M270 '+(y+100)+'V'+(y+122)+'H690',id)+dot(690,y+122)+wire('M350 '+by+'H555',id+' '+w)+part('PLC','Entrada '+input,550,y+38,110,68,'<rect class="symbol module" x="555" y="'+(y+42)+'" width="100" height="62"/>'+text(605,y+65,'PLC','secondary','middle')+text(605,y+89,input,'component-reference','middle'))+wire('M605 '+(y+104)+'V'+(y+122))+dot(605,y+122);
    c+=pt(bn,220,y,'BN',12,0)+pt(bk,390,by,'BK',-10,-13)+(inp!==bk?pt(inp,520,by,input,-32,-14):text(520,by-14,input,'terminal-reference'))+text(270,y+119,'BU / 0 V','terminal-reference','middle')+(w?part(w==='W3'?'B3':w,w,422,by-22,53,26,text(448,by-7,w,'component-reference','middle'),id+' '+w):'');
    if(!bn)c+=text(365,y+101,'Señal lógica · sin borne medible','secondary');
  });
  c+=zone('03','SALIDAS Y BOBINAS',bottom+5);
  const coilList=level===2?[['K1','q','Q0.0']]:[['K1','q1','Q0.0'],['K2','q2','Q0.1'],...(level===5?[['Y1','y1','Q0.2']]:[])];
  c+=wire('M70 '+(bottom+35)+'H660 M100 '+(h-66)+'H690');
  coilList.forEach(([id,key,q],i)=>{const x=coilList.length===1?365:180+i*(coilList.length===2?390:200), y=bottom+60;
    c+=dot(x,bottom+35)+wire('M'+x+' '+(bottom+35)+'V'+y+' M'+x+' '+(y+55)+'V'+(y+116)+' M'+x+' '+(y+166)+'V'+(h-66),id)+dot(x,h-66)+part('PLC','Salida '+q,x-66,y,132,55,'<rect class="symbol module" x="'+(x-60)+'" y="'+y+'" width="120" height="55"/>'+text(x,y+21,'PLC','secondary','middle')+text(x,y+43,q,'component-reference','middle'))+part(id,id+' bobina',x-56,y+112,112,58,'<rect class="symbol coil" x="'+(x-42)+'" y="'+(y+116)+'" width="84" height="50"/>'+text(x,y+147,id,'component-reference','middle')+text(x+48,y+118,'A1','terminal-reference')+text(x+48,y+169,'A2','terminal-reference'))+pt(key,x,y+85,q+' / A1',12,-3)+text(x,y+196,id==='Y1'?'EV1 · neumática':'Contacto → hoja 02','secondary','middle');
  });
  c+=text(100,h-30,'Bornes ámbar: medida real del modelo. Referencias sin círculo: no medibles.','secondary');
  let p=frame(ph,'02','CIRCUITO DE POTENCIA','Motores 24 V CC / contactos NO / bobinas en hoja 01');
  p+=wire('M70 115H690 M70 600H690')+text(70,99,'L+ local · QS'+level+' (hoja 01)','component-reference')+text(70,585,'M / 0 V común','component-reference')+pt('local',100,115,'L+',12,25)+pt('zero',675,600,'0 V',-32,26);
  for(let n=1;n<=(level===2?1:2);n++){const x=level===2?380:n===1?245:520,f=n===2?'F4':level>=4?'F2':'',k='K'+n,m='M'+n,meas=n===2&&level<5;
   p+=dot(x,115)+dot(x,600)+wire('M'+x+' 115V185 M'+x+' 245V316 M'+x+' 388V466 M'+x+' 536V600',k+' '+m);
   if(f)p+=part(f,f+' · rama de potencia',x-60,177,120,75,'<rect class="symbol fuse" x="'+(x-15)+'" y="185" width="30" height="60"/>'+wire('M'+x+' 185V245')+text(x-42,218,f,'component-reference')+text(x+24,196,'1','terminal-reference')+text(x+24,245,'2','terminal-reference'));else p+=wire('M'+x+' 185V245');
   p+=part(k,k+' · contacto NO',x-65,305,130,90,wire('M'+x+' 316V328 M'+x+' 328L'+(x+23)+' 374 M'+x+' 374V388',k)+dot(x,328)+dot(x,374)+text(x+35,334,'13','terminal-reference')+text(x+35,379,'14','terminal-reference')+text(x-56,356,k+' NO','component-reference'));
   p+=part(m,m+' · motor CC',x-52,456,104,95,'<circle class="symbol" cx="'+x+'" cy="501" r="35"/>'+text(x,508,'M','motor-symbol','middle')+text(x+42,505,m,'component-reference')+wire('M'+(x-15)+' 516H'+(x+15)));
   if(meas)p+=pt('f4in',x,155,'F4:1',18,0)+pt('f4out',x,278,'F4:2 / K2:13',18,0)+pt('k2out',x,420,'K2:14',18,0)+pt('m2',x,451,'M2 +',18,0);
   if(level===2)p+=pt('local',x,278,'K1:13',18,0)+pt('motor',x,420,'K1:14 / M1 +',18,0);
   p+=text(x,567,'Bobina '+k+' → hoja 01','secondary','middle');
  }
  p+=text(100,655,level===5?'Ramas de motor funcionales: no hay medidas directas simuladas.':level===2?'F3 protege exclusivamente B1; el motor tiene alimentación independiente.':'Los puntos de potencia disponibles corresponden a CV-02.','secondary');
  p+=text(100,675,'Plano funcional didáctico; no es un plano de instalación industrial certificado.','secondary');
  return '<g data-sheet="control" data-height="'+h+'">'+c+'</g><g data-sheet="power" data-height="'+ph+'">'+p+'</g>';
 }

 function svg(level){const h=level===1?700:640+(level===2?1:level===5?6:2)*155;return `<svg class="circuit technical-diagram" data-schematic-level="${level}" viewBox="0 0 760 ${h}" data-active-sheet="control" role="group" aria-label="Esquema eléctrico del nivel ${level}">${level===1?motorLevel():fieldLevel(level)}</svg>`}
 function updateIsolation(container,isolated){container.querySelector('[data-isolator]').setAttribute('d',isolated?'M200 95L233 75':'M200 95H240')}
 const relations={
  K1:['K1 · bobina y contacto NO','A1/A2 en mando y 13/14 en potencia son el mismo relé. Resaltar no significa que la bobina esté energizada.'],
  S0:['S0 · paro NC e I0.0','El contacto NC alimenta I0.0 en reposo. Su selección identifica el recorrido de mando, sin comprobar si el contacto está sano.'],
  S1:['S1 · marcha NO e I0.1','El contacto de marcha está abierto en reposo. Su señal llega a I0.1 al pulsar Marcha.'],
  F2:['F2 · rama de potencia de M1','F2 protege la alimentación que pasa por el contacto K1 y llega a M1. El azul indica relación, no continuidad real.'],
  M1:['M1 · motor de 24 V CC','M1 recibe alimentación a través de F2 y del contacto K1. Su retorno es el 0 V común.'],
  B1:['B1 · alimentación, salida e I0.2','BN recibe positivo por F3; BU vuelve a 0 V; BK llega a I0.2 por W1. El símbolo PNP representa la función de salida.'],
  F3:['F3 · alimentación del sensor B1','F3 está en la rama de B1. La protección no alimenta el motor ni revela aquí su estado interno.'],
  W1:['W1 · enlace BK–I0.2','Es el conductor de señal entre B1 y el PLC. Los dos extremos pueden medirse por separado.'],
  PLC:['PLC · control y referencia común','La CPU sigue alimentada aguas arriba. Los circuitos de campo toman alimentación local y sus entradas se refieren a 0 V.'],
  QS1:['QS1 · aislamiento local','Aísla mando y potencia locales. La fuente y CPU anteriores al seccionamiento permanecen alimentadas.'],
  QS2:['QS2 · aislamiento local','Aísla las ramas locales de cinta y sensor. La fuente y CPU anteriores al seccionamiento permanecen alimentadas.'],
  QS4:['QS4 · aislamiento de campo','Aísla ambas cintas y sensores; CPU y fuente permanecen alimentadas.'],
  QS3:['QS3 · aislamiento de transferencia','Aísla ambas cintas, sensores y accionamientos. La fuente y CPU siguen alimentadas aguas arriba.'],
  B2:['B2 · llegada e I0.3','BN recibe alimentación local; BU vuelve a 0 V. BK llega por W2 a I0.3. Detección y señal recibida se comprueban por separado.'],
  B3:['B3 · recepción e I0.4','Su salida PNP llega a I0.4 y confirma la recepción. La secuencia registra cada caja una sola vez.'],
  W2:['W2 · señal B2–I0.3','Conecta BK de B2 con la entrada receptora I0.3. Sus dos extremos son puntos de medida independientes.'],
  K2:['K2 · bobina y contacto NO','A1/A2 en mando y 13/14 en potencia pertenecen al mismo relé. Q0.1 manda la bobina; el contacto alimenta M2 desde F4.'],
  F4:['F4 · potencia de CV-02','Protege la rama que pasa por el contacto K2 y alimenta M2. No alimenta la bobina ni los sensores.'],
  M2:['M2 · motor de CV-02','Recibe potencia a través de F4 y K2; el retorno es 0 V. Una orden PLC activa no garantiza su movimiento.']
 };
 function attach(scheme,root,level){if(level===5)return Miki.SortingUI.attach(scheme,root);const box=document.createElement('section');box.className='schematic-relations';box.setAttribute('aria-label','Relaciones entre componentes');const select=document.createElement('select');select.setAttribute('aria-label','Componente relacionado del esquema');select.append(new Option('Relacionar un componente',''));for(const id of level===1?['K1','S0','S1','F2','M1','PLC','QS1']:level===2?['B1','F3','W1','K1','M1','PLC','QS2']:['B2','B3','W2','K1','K2',...(level===4?['F2']:[]),'F4','M1','M2','PLC',level===4?'QS4':'QS3'])select.append(new Option(relations[id][0],id));
  const title=document.createElement('strong'),desc=document.createElement('p'),buttons=document.createElement('div'),locate=document.createElement('button'),clear=document.createElement('button');locate.textContent='Localizar en la planta';clear.textContent='Quitar resaltado';for(const b of [locate,clear]){b.type='button';b.className='btn'}buttons.append(locate,clear);box.append(select,title,desc,buttons);scheme.querySelector('.circuit-scroll').before(box);box.setAttribute('aria-live','polite');let selected='';
  function choose(id){selected=id;select.value=id;scheme.querySelectorAll('[data-relation]').forEach(e=>e.classList.toggle('is-related',e.dataset.relation.split(' ').includes(id)&&!!id));root.querySelectorAll('.schematic-physical-link').forEach(e=>e.classList.remove('schematic-physical-link'));title.textContent=id?relations[id][0]:'Relaciones en azul · puntas roja y negra';desc.textContent=id?((level===2||level===3)&&id==='M1'?'M1 recibe alimentación mediante K1. El retorno del motor es 0 V.':level===1&&id==='K1'?'A1/A2 en mando y 13/14 en potencia pertenecen al mismo relé. Resaltar no significa que la bobina esté energizada.':relations[id][1]):'Pulsa un símbolo o elige un componente. Los bornes ámbar siguen colocando las puntas del multímetro.';const physical=id&&root.querySelector('.plant [data-component="'+(id==='S1'?'S0':id)+'"]');locate.classList.toggle('hidden',!physical);clear.classList.toggle('hidden',!id)}
  select.onchange=()=>{choose(select.value);if(select.value){const svg=scheme.querySelector('svg'),current=svg.dataset.activeSheet,all=[...svg.querySelectorAll('[data-sheet]')];if(!all.find(g=>g.dataset.sheet===current)?.querySelector('[data-component="'+select.value+'"]')){const sheet=all.find(g=>g.querySelector('[data-component="'+select.value+'"]'));if(sheet)scheme.dispatchEvent(new CustomEvent('n1-sheet-change',{detail:sheet.dataset.sheet}))}}};clear.onclick=()=>choose('');locate.onclick=()=>{const target=root.querySelector('.plant [data-component="'+(selected==='S1'?'S0':selected)+'"]');if(!target)return;Miki.UI.closeZoom();target.classList.add('schematic-physical-link');target.dispatchEvent(new MouseEvent('click',{bubbles:true}));const canvas=level===1&&root.querySelector('.motor3d-active canvas');if(canvas){canvas.focus({preventScroll:true});canvas.scrollIntoView({block:'nearest',behavior:'smooth'})}else{target.focus({preventScroll:true});target.scrollIntoView({block:'center',behavior:'smooth'})}};
  function clicked(e){if(e.target.closest('[data-point]'))return;const part=e.target.closest('[data-component]');if(part&&scheme.contains(part))choose(part.dataset.component)}scheme.addEventListener('click',clicked);scheme.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-component]')){e.preventDefault();clicked(e)}});choose('');
 }
 return {svg,updateIsolation,attach};
})();
