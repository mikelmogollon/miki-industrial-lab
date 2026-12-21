/* Introducción y explicaciones estáticas. La caja de demostración vive en otro documento. */
Miki.InstallationUI = (() => {
  const byId=id=>document.getElementById(id);
  const lesson=Miki.InstallationLesson;
  const references=[];
  const dialog=()=>byId('installationDialog');
  const isOpen=()=>Boolean(dialog()?.open);

  function mount(){
    const modal=dialog(), overview=byId('installationOverview'), host=byId('installationDemo');
    const title=byId('installationTitle'), close=byId('closeInstallation');
    const list=byId('installationComponents');
    for(const [name,description] of lesson.components){
      const group=document.createElement('div'), dt=document.createElement('dt'), dd=document.createElement('dd');
      dt.textContent=name;dd.textContent=description;group.append(dt,dd);list.append(group);
    }
    let opener;
    function openFrom(button){
      opener=button;
      modal.showModal();
      close.focus();
    }
    byId('openInstallation').onclick=e=>openFrom(e.currentTarget);
    byId('openNormalDirect').onclick=e=>{openFrom(e.currentTarget);showCycle()};
    close.onclick=()=>modal.close();
    function showCycle(){
      const frame=document.createElement('iframe');
      frame.title='Demostración del funcionamiento normal';
      frame.src='ciclo-normal.html';
      host.replaceChildren(frame);
      overview.hidden=true;
      host.hidden=false;
      modal.classList.add('shows-cycle');
      title.textContent='Ciclo de funcionamiento normal';
      close.textContent='Salir de la demostración';
      close.focus();
    }
    byId('showNormalCycle').onclick=showCycle;
    modal.addEventListener('close',()=>{
      host.replaceChildren();
      host.hidden=true;
      overview.hidden=false;
      modal.classList.remove('shows-cycle');
      title.textContent='Conoce la instalación';
      close.textContent='Volver a la incidencia';
      opener?.focus({preventScroll:true});
    });
  }

  function mountCircuits(){
    for(const [id,paragraphs] of Object.entries(lesson.circuits)){
      const pane=byId(id), details=document.createElement('details'), summary=document.createElement('summary');
      details.className='installation-how';
      summary.textContent='¿Cómo funciona?';
      details.append(summary);
      for(const line of paragraphs){
        const p=document.createElement('p');
        p.textContent=line;
        details.append(p);
      }
      if(id==='sortingScheme'||id==='sortingPneumatic'){
        const hint=document.createElement('p');
        hint.hidden=true;
        details.append(hint);
        references.push({pane,hint});
      }
      if(id==='sortingScheme')pane.querySelector('.benchTools').after(details);
      else pane.prepend(details);
    }
  }

  function select(id){
    const item=Miki.FactoryScene.catalog[id];
    for(const {pane,hint} of references){
      const found=item&&Array.from(pane.querySelectorAll('[data-component]')).some(e=>e.dataset.component===id);
      hint.hidden=!found;
      if(found)hint.textContent=id+' · '+item.name+'. '+item.function;
    }
  }
  return {mount,mountCircuits,select,isOpen};
})();
