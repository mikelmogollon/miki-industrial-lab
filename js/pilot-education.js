/* Textos didácticos y lecturas del monitor del piloto. Los valores proceden del snapshot. */
Miki.PilotEducation = (() => {
  const inputs = {
    b2:['B2','Llegada a transferencia','La caja alcanzó el final de CV-01.','La entrada no registra llegada.'],
    b3:['B3','Recepción en CV-02','La caja ocupa la zona de recepción.','La entrada no registra recepción.'],
    b4:['B4','Presencia en clasificación','Hay presencia confirmada para evaluar B5.','No hay presencia confirmada.'],
    b5:['B5','Altura de caja','El sensor registra altura.','Con B4 activo, la caja se clasifica como baja.'],
    a0:['a0','Retorno de A1','El PLC recibe confirmación de retracción.','El PLC no recibe confirmación de retracción.'],
    a1:['a1','Extensión de A1','El PLC recibe confirmación de extensión.','El PLC no recibe confirmación de extensión.']
  };
  const outputs = {
    q1:['K1 / M1','Marcha de CV-01','El PLC solicita marcha de la primera cinta.','El PLC retira la orden a K1.'],
    q2:['K2 / M2','Marcha de CV-02','El PLC solicita marcha de la segunda cinta.','El PLC retira la orden a K2.'],
    y1:['Y1 / EV1','Orden de extensión de A1','El PLC solicita accionar el distribuidor.','El PLC retira la orden a Y1.']
  };
  const sequence = {
    B2:'E1', B3:'E1', 'CV-01':'E1', 'CV-02':'E1', M1:'E1', M2:'E1',
    B4:'T12', B5:'E2', A1:'E5', a1:'T56', a0:'T67', Y1:'E4', EV1:'E4'
  };
  const descriptions = {
    T45:'El programa mantiene la orden Y1 durante el tiempo previsto antes de pasar a la espera de posición.',
    T56:'La entrada I1.0 debe confirmar la extensión. La carrera física de A1 y la activación eléctrica de Y1 se observan por separado.',
    T67:'La entrada I0.7 confirma que A1 volvió a la posición retraída y permite contabilizar el ciclo.',
    T5A:'La supervisión agotó el tiempo previsto si Q del TON vale 1 y no se recibió a1. La captura separa orden, presión, posición y señal.'
  };
  const section = (title, help) => `<section class="pilot-signal-group"><h4>${title}</h4><details><summary>¿Cómo funciona?</summary><p>${help}</p></details><div class="pilot-signal-list"></div></section>`;
  function mount(panel) {
    panel.querySelector('.sorting-plc').hidden=true;
    const monitor=document.createElement('div');
    monitor.className='pilot-plc';
    monitor.innerHTML=section('Entradas digitales (I)','El PLC recibe información de sensores. Un 0 indica que no recibe la confirmación correspondiente.')+
      section('Salidas digitales (Q)','El PLC envía órdenes. Contrasta la salida, el accionamiento y el movimiento antes de sacar conclusiones.')+
      '<section class="pilot-control-live"><h4>Control, supervisión y alarmas</h4><p data-plc-control></p><p data-plc-timer></p><p data-plc-alarm></p></section>';
    panel.append(monitor);
    const lists=monitor.querySelectorAll('.pilot-signal-list');
    const rows=new Map();
    for(const [def,list] of [[inputs,lists[0]],[outputs,lists[1]]]){
      for(const [key,[component,name]] of Object.entries(def)){
        const row=document.createElement('div');
        row.className='pilot-signal';
        row.innerHTML='<code></code><div><strong></strong><span></span><small></small></div><b></b>';
        row.querySelector('strong').textContent=component;
        row.querySelector('span').textContent=name;
        list.append(row);
        rows.set(key,{row,address:row.querySelector('code'),state:row.querySelector('b'),meaning:row.querySelector('small'),def:def[key]});
      }
    }
    return {monitor,rows};
  }
  function update(view,v,related){
    const addresses=new Map([...v.signalMap,['b2','I0.3'],['b3','I0.4']]);
    for(const [key,{row,address,state,meaning,def}] of view.rows){
      const bit=Number(v[key]);
      address.textContent=addresses.get(key);
      state.textContent=bit;
      row.dataset.on=bit;
      row.classList.toggle('is-related',related.includes(key));
      meaning.textContent=def[bit?2:3];
    }
    const set=(key,value)=>{const node=view.monitor.querySelector('[data-plc-'+key+']');if(node.textContent!==value)node.textContent=value};
    set('control',v.phase+' · Y1 '+(v.energized?'accionada':'sin accionamiento')+' · A1 '+Math.round(v.cylinder*100)+' % de carrera · EV1 '+v.valve);
    set('timer',v.timerLabel+' · IN '+Number(v.timer.IN)+' · PT '+v.timer.PT.toFixed(2)+' s · ET '+v.timer.ET.toFixed(2)+' s · Q '+Number(v.timer.Q));
    set('alarm',v.alarm||'Sin alarma');
  }
  function procedureWhy(kind){
    if(['referenceBefore','referenceAfter'].includes(kind))return 'Comprueba el instrumento con una referencia conocida para dar validez a las lecturas de ausencia de tensión.';
    if(['vent','gauge','secure','airIsolate'].includes(kind))return 'Cerrar el suministro puede dejar aire atrapado. Comprueba la presión y asegura A1 antes de intervenir.';
    if(['stop','isolate','lock','point'].includes(kind))return 'Parar la secuencia no aísla su alimentación. El bloqueo impide reponerla accidentalmente y la medida comprueba el conductor.';
    if(['rearm','verify'].includes(kind))return 'Una caja alta nueva debe completar la extensión, recibir las confirmaciones y contabilizar el desvío.';
    return '';
  }
  return {mount,update,sequence,descriptions,procedureWhy};
})();
