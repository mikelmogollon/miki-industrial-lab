const fs=require('node:fs');
const read=name=>fs.readFileSync(name,'utf8');
const factory=read('index.html');
const original=read('ejercicios.html');
const scene=factory.match(/<nav class="station-nav"[\s\S]+?<button id="mobileInspectorLink"[\s\S]+?<\/button>/)[0].replace('Estado de la demostración','Estado del ejercicio');
const inspector=factory.match(/<aside class="inspector"[\s\S]+?<\/aside>/)[0]
  .replace(/<div class="inspector-foot"[\s\S]+?<\/aside>/,'</aside>');
const pilot=`
<header class="pilot-header">
  <div><p>Nivel 5 · Práctica libre</p><h1>Clasificación electroneumática</h1>
  </div>
  <nav class="pilot-modes" aria-label="Modalidad"><a id="pilotPracticeLink" href="piloto.html">Práctica libre</a><a id="pilotCareerLink" href="piloto.html?modo=carrera">Carrera</a></nav>
  <strong id="pilotPhase" role="status">Investigar</strong>
  <span id="pilotModeProgress" hidden></span>
  <a href="index.html">Volver a la fábrica</a>
  <div id="installationHeaderActions"></div>
  <details><summary>Guía del ejercicio</summary><p>Arranca la estación y contrasta la orden, la presión, el movimiento y las señales. Usa la guía para preparar la intervención y verificar una caja alta nueva.</p></details>
</header>
<dialog id="installationDialog" class="installation-dialog" aria-labelledby="installationTitle">
 <header><h2 id="installationTitle">Conoce la instalación</h2><button type="button" id="closeInstallation" class="btn">Volver a la incidencia</button></header>
 <section id="installationOverview">
  <p>Dos cintas llevan las cajas hasta una estación que las clasifica por altura. El programa usa las señales de presencia y altura para decidir cómo sale cada caja.</p>
  <section aria-label="Recorrido de las cajas" class="installation-route">
    <div class="route-common">CV-01 → CV-02 → B4 confirma presencia → B5 evalúa altura</div>
    <div><strong>Caja baja</strong><p>CV-02 sigue en marcha → salida principal.</p></div>
    <div><strong>Caja alta</strong><p>CV-02 se detiene → A1 empuja → salida lateral → A1 retorna.</p></div>
  </section>
  <dl id="installationComponents" class="installation-components"></dl>
  <button id="showNormalCycle" class="btn primary" type="button">Ver ciclo de funcionamiento normal</button>
 </section>
 <div id="installationDemo" hidden></div>
</dialog>
<section id="pilotAccess" class="pilot-access" hidden aria-labelledby="pilotAccessTitle">
  <h2 id="pilotAccessTitle">Acceso al piloto en Carrera</h2><p id="pilotAccessReason"></p>
  <a href="ejercicios.html">Continuar formación</a> · <a href="piloto.html">Entrar en Práctica libre</a>
</section>
<section id="pilotNavigation" aria-label="Control de la incidencia">
  <div id="pilotControls"></div>
  <p id="pilotAlarm" role="status"></p>
  <nav id="pilotTabRail" aria-label="Estación y herramientas"><button id="pilotPlantButton" class="btn" type="button" aria-pressed="true">Planta</button></nav>
  <div class="pilot-session"><button id="pilotJumpGuide" class="btn" type="button">Ver objetivo y requisitos</button><button id="pilotReport" class="btn primary" type="button" hidden>Reabrir informe</button><button id="pilotReset" class="btn" type="button">Repetir incidencia</button></div>
</section>
<section id="pilotPlant" class="workspace" aria-label="Fábrica del ejercicio">
  <section class="factory-main" aria-label="Explorar instalación">
    ${scene}
  </section>
  ${inspector}
  <section id="pilotBrief" aria-labelledby="pilotBriefTitle">
    <section id="installationStart" aria-labelledby="installationStartTitle">
      <h2 id="installationStartTitle">Funcionamiento de la instalación</h2>
      <p>Esta estación transporta y clasifica automáticamente cajas según su altura. Las cajas bajas continúan por la cinta principal y las altas se desvían mediante el cilindro neumático A1.</p>
      <div id="installationActions">
        <button id="openInstallation" class="btn" type="button">Conoce la instalación</button>
        <button id="openNormalDirect" class="btn primary" type="button">Ver ciclo de funcionamiento normal</button>
      </div>
    </section>
    <h2 id="pilotBriefTitle">Parte de incidencia</h2>
    <p class="pilot-symptom">El operario informa: la caja alta no termina correctamente la clasificación.</p>
    <details><summary>Datos de la instalación</summary>
      <dl><div><dt>Instalación</dt><dd>CV-01 / CV-02 · estación de clasificación</dd></div>
      <div><dt>Sistema</dt><dd>Transporte y desvío electroneumático</dd></div>
      <div><dt>Alimentación</dt><dd>24 V CC de campo (QS5) · 6 bar nominales (V5 / FR5)</dd></div>
      <div><dt>Control</dt><dd>PLC didáctico con secuencia y supervisión TON</dd></div>
      <div><dt>Equipos principales</dt><dd>B4 / B5, Y1 / EV1, A1, a0 / a1 y P5</dd></div></dl>
    </details>
    <section id="pilotLearning" aria-labelledby="learningObjective">
      <label id="pilotTrainingToggle"><input id="pilotTraining" type="checkbox" checked> Ayudas guiadas</label>
      <h3>Objetivos de investigación</h3>
      <p id="installationRecommendation">Si es tu primera vez, conoce la instalación y observa el ciclo normal antes de investigar.</p>
      <p id="learningObjective"></p>
      <button id="learningAction" class="btn primary" type="button" hidden></button>
      <details id="learningRoute"><summary>Objetivos de investigación</summary><ol></ol></details>
      <details id="learningHow"><summary id="learningWhat"></summary>
        <p id="learningWhy"></p><p id="learningMethod"></p>
      </details>
      <section id="learningRequirements" aria-label="Requisitos para validar el diagnóstico">
        <h4>Requisitos del diagnóstico</h4>
        <ul><li id="learningObsStatus"></li><li id="learningMeasureStatus"></li><li id="learningHypothesis"></li></ul>
        <button id="learningObserve" class="btn" type="button">Inspección del proceso</button>
        <button id="learningElectrical" class="btn" type="button">Ir a Eléctrico</button>
      </section>
      <p id="learningFeedback" role="status"></p>
      <section id="learningHintPanel" aria-labelledby="learningHintTitle">
        <div class="lab-hint-heading"><h4 id="learningHintTitle">Pistas del ejercicio</h4><span id="learningHintCount">0 pistas consultadas</span></div>
        <p id="learningHintPosition" hidden></p>
        <p id="learningHintText" role="status" aria-atomic="true"></p>
        <div class="lab-hint-actions"><button id="learningHintPrevious" class="btn" type="button" disabled hidden>Anterior</button><button id="learningHints" class="btn" type="button">Solicitar pista</button></div>
      </section>
      <details id="learningQuestion" hidden><summary></summary><div></div><p role="status"></p></details>
    </section>
    <div class="pilot-progress">
      <ol aria-label="Fases del ejercicio"><li>Investigar</li><li>Diagnosticar</li><li>Intervenir</li><li>Verificar / completar</li></ol>
      <p id="pilotEvidence"></p><p id="pilotLatest"></p>
      <details id="pilotActions" hidden><summary>Pasos realizados</summary><ol></ol></details><p id="pilotNext"></p>
      <button id="pilotProcedure" class="btn" type="button">Diagnóstico y procedimiento</button>
    </div>
  </section>
  <div id="pilotRelations" class="pilot-relations">
    <button type="button" id="pilotSequence" class="btn" hidden>Ver en secuencia</button>
    <button type="button" id="pilotPLC" class="btn" hidden>Ver en PLC</button>
    <button type="button" id="pilotElectrical" class="btn" hidden>Localizar en esquema eléctrico</button>
    <button type="button" id="pilotPneumatic" class="btn" hidden>Localizar en esquema neumático</button>
  </div>
</section>`;
let html=original.replace(/^<(?:link|script)[^\n]*?(?:css|js)\/(?:workspace-layout|workspace-views|level-workspace)\.(?:css|js)"[^\n]*\r?\n/gm,'').replace(/<title>[^<]+<\/title>/,'<title>MIKI Industrial Lab · v0.8.0 · Desarrollo</title>')
  .replace('</head>','<link rel="stylesheet" href="css/factory.css"><link rel="stylesheet" href="css/pilot.css"><link rel="stylesheet" href="css/installation.css"><link rel="stylesheet" href="css/workspace-layout.css"><link rel="stylesheet" href="css/workspace-views.css"></head>')
  .replace(/<body[^>]*>/,m=>m.replace('>',' data-pilot>')+pilot)
  .replace('<script src="js/app.js"></script>',`
<script src="js/factory-camera.js"></script>
<script src="js/factory-model.js"></script>
<script src="js/factory-scene.js"></script>
<script src="js/factory-explorer.js"></script>
<script src="js/pilot-education.js"></script>
<script src="js/pilot-evidence.js"></script>
<script src="js/pilot-lesson.js"></script>
<script src="js/pilot-guide.js"></script>
<script src="js/installation-lesson.js"></script>
<script src="js/installation-ui.js"></script>
<script src="js/workspace-layout.js"></script>
<script src="js/workspace-views.js"></script>
<script src="js/pilot.js"></script>
<script src="js/app.js"></script>`);
fs.writeFileSync('piloto.html',html);

const standardScripts=factory.match(/<script>globalThis\.Miki=[\s\S]+?<\/body>/)[0]
  .replace('</body>','<script src="js/installation-lesson.js" defer></script><script src="js/normal-cycle.js" defer></script><script src="js/normal-cycle-view.js" defer></script></body>');
const normal=`<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Ciclo de funcionamiento normal</title><link rel="stylesheet" href="css/factory.css"><link rel="stylesheet" href="css/installation.css"></head>
<body class="normal-page">
 <div class="normal-controls" aria-label="Control de la demostración">
  <label for="normalBox">Altura de caja</label><select id="normalBox"><option value="high">Caja alta</option><option value="low">Caja baja</option></select>
  <button type="button" id="normalPlay">Reproducir</button><button type="button" id="normalPause" disabled>Pausar</button>
  <button type="button" id="normalStep">Avanzar por etapas</button><button type="button" id="normalRepeat">Repetir</button>
 </div>
 <main class="normal-layout">
  <section class="factory-main" aria-label="Fábrica en demostración">${scene}</section>
  <section class="normal-explanation" aria-label="Lecturas y secuencia del ciclo">
    <h2 id="normalStage" aria-live="polite"></h2><p id="normalProcess"></p>
    <p><b>Condición de avance</b><br><span id="normalCondition"></span></p><p id="normalArrival"></p>
    <dl id="normalSignals" aria-label="Entradas y salidas PLC"></dl>
    <p id="normalActuator"></p><p id="normalTimer"></p><p id="normalResult" role="status"></p>
    ${inspector}
  </section>
 </main>
 ${standardScripts}</html>`;
fs.writeFileSync('ciclo-normal.html',normal);
