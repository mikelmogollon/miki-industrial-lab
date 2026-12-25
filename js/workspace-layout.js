/* Shared presentation shell: moves existing controls, never creates a simulation. */
Miki.WorkspaceLayout = (() => {
  function mount({root, navigation, plant, rail, diagnostic, brief, inspector, progress, onPhase}) {
    function section(tag, className, label) {
      const el = document.createElement(tag);
      el.className = className;
      if (label) el.setAttribute('aria-label', label);
      return el;
    }
    const shell = section('section', 'lab-station', 'Puesto de diagnóstico industrial');
    const main = section('div', 'lab-station-main');
    const toolArea = section('section', 'lab-station-tools', 'Herramientas de diagnóstico');
    const side = section('aside', 'lab-station-side', 'Incidencia e inspección');
    const footer = section('nav', 'lab-station-workflow', 'Fases de trabajo');
    const componentDetails = section('details', 'lab-station-component');
    const summary = document.createElement('summary');
    summary.textContent = 'Inspeccionar componentes';
    componentDetails.append(summary, inspector);
    const phases = progress.matches('ol') ? progress : progress.querySelector(':scope > ol');
    const phaseButtons = [...phases.children].map((item, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      const number = document.createElement('span');
      number.className = 'lab-phase-number';
      number.textContent = index + 1;
      number.setAttribute('aria-hidden', 'true');
      button.append(number, document.createTextNode(item.textContent));
      item.replaceChildren(button);
      button.onclick = () => onPhase(index);
      return button;
    });
    footer.append(phases);
    toolArea.append(rail, diagnostic);
    main.append(plant, toolArea);
    side.append(brief, componentDetails);
    shell.append(navigation, main, side, footer);
    root.prepend(shell);
    root.classList.add('lab-station-ready');
    // Measure the real header height (navigation can wrap on smaller screens).
    function size() {
      if (!shell.getClientRects().length) return;
      shell.style.setProperty('--station-top', Math.round(shell.getBoundingClientRect().top + window.scrollY) + 'px');
    }
    window.addEventListener('resize', size);
    requestAnimationFrame(size);
    if (typeof ResizeObserver === 'function') {
      const observer = new ResizeObserver(size);
      observer.observe(document.body);
    }
    let views;
    return {shell, main, navigation, plant, rail, diagnostic, footer, phases, phaseButtons, toolArea, side, componentDetails,
      connectViews(controller) { views=controller; },
      revealComponent(scroll = false) {
        componentDetails.open = true;
        views?.showComponent();
        if (scroll) componentDetails.scrollIntoView({block:'nearest'});
      },
      revealTools() { if(!views?.reveal('tools'))toolArea.scrollIntoView({block:'nearest'}); },
      revealPlant() { if(!views?.reveal('plant'))plant.scrollIntoView({block:'nearest'}); }
    };
  }
  return {mount};
})();
