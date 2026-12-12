(() => {
  'use strict';

  const qs = (selector, root=document) => root.querySelector(selector);
  const qsa = (selector, root=document) => [...root.querySelectorAll(selector)];
  const modules = Array.isArray(window.FRANZ_MODULES) ? window.FRANZ_MODULES : [];
  const current = modules.find(module => module.status === 'current') || modules[0];
  const shellKey = 'franzLernatelierShell_v3';
  const settingsKey = 'franzLernatelierView_v3';
  const routeMap = {
    short:[1,2,4,8],
    medium:[1,3,5,6,8],
    full:[1,2,3,4,5,6,7,8],
    expert:[1,2,3,4,5,6,7,8]
  };
  const iconMap = {cards:'i-cards', headphones:'i-headphones', bolt:'i-bolt', mic:'i-mic'};
  const trainingColors = {
    coral:{color:'#ef4135',soft:'#fff0ee'},
    sky:{color:'#0c6ec4',soft:'#eaf3fb'},
    mint:{color:'#147c73',soft:'#e8f5f1'},
    violet:{color:'#10243e',soft:'#eef2f7'}
  };

  let toastTimer = null;
  let shellState = readJson(shellKey,{view:'home',level:null});
  let settings = readJson(settingsKey,{large:false,contrast:false,motion:false});
  let moduleState = readModuleState(current);
  let selectedLevel = resolveLevel();

  function esc(value=''){
    return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  }

  function readJson(key,fallback){
    try{
      const raw=localStorage.getItem(key);
      return raw?{...fallback,...JSON.parse(raw)}:{...fallback};
    }catch(error){return {...fallback};}
  }

  function saveJson(key,value){
    try{localStorage.setItem(key,JSON.stringify(value));}catch(error){}
  }

  function readModuleState(module){
    if(!module?.storageKey)return{};
    try{return JSON.parse(localStorage.getItem(module.storageKey)||'{}');}catch(error){return{};}
  }

  function writeModuleState(patch={}){
    if(!current?.storageKey)return;
    moduleState={...readModuleState(current),...patch};
    try{localStorage.setItem(current.storageKey,JSON.stringify(moduleState));}catch(error){}
  }

  function resolveLevel(){
    const valid=new Set((current?.levels||[]).map(level=>level.id));
    const candidate=moduleState.globalLevel||shellState.level||'standard';
    return valid.has(candidate)?candidate:'standard';
  }

  function currentLevel(){
    return current?.levels?.find(level=>level.id===selectedLevel)||current?.levels?.[1]||current?.levels?.[0]||{};
  }

  function progressData(module=current,state=moduleState){
    const ids=module?.remainingFlow || module?.missionList?.map(item=>item.id) || routeMap[state?.route]||routeMap.full;
    const done=ids.filter(id=>state?.missionDone?.[id]).length;
    const total=ids.length;
    const started=done>0||Object.keys(state?.answers||{}).length>0||Object.keys(state?.choices||{}).length>0;
    const finished=done===total&&total>0;
    const pct=total?Math.round(done/total*100):0;
    const activeMission=Number(state?.currentMission||0);
    const nextId=activeMission&&ids.includes(activeMission)&&!state?.missionDone?.[activeMission]
      ?activeMission
      :(ids.find(id=>!state?.missionDone?.[id])||ids[ids.length-1]||1);
    return{ids,done,total,started,finished,pct,nextId};
  }

  function renderHeader(){
    const level=currentLevel();
    qsa('[data-current-level-label]').forEach(node=>node.textContent=level.label||'Standard');
    qsa('[data-current-level-range]').forEach(node=>node.textContent=level.range||'A2');
  }

  function renderHome(){
    if(!current)return;
    const progress=progressData();
    const next=current.missionList.find(mission=>mission.id===progress.nextId)||current.missionList[0];
    qs('#headingWeek').textContent=current.week;
    qs('#trainingWeek').textContent=current.week;
    qs('#currentWeekNumber').textContent=current.week;
    qs('#moduleSchoolYear').textContent=`Schuljahr ${current.schoolYear}`;
    qs('#moduleTitle').textContent=current.title;
    qs('[data-open-current]').href=entryHref(current,progress);
    const nextLink=qs('.next-card [data-open-next]');if(nextLink)nextLink.href=current.href+'#'+(next.anchor||'mission-'+next.id);
    qs('#moduleSubtitle').textContent=current.subtitle;
    qs('#currentDescription').textContent=current.description;
    qs('#homeLead').textContent=current.homeLead || current.description;
    qs('#currentFacts').innerHTML=(current.facts||[]).map(fact=>`<span class="fact-chip">${esc(fact)}</span>`).join('');
    qs('#progressValue').textContent=`${progress.pct}%`;
    qs('#progressBar').style.width=`${progress.pct}%`;

    let label='0 von '+progress.total+' Aufgaben abgeschlossen.';
    let action='Woche öffnen';
    let state='Noch nicht begonnen';
    let stateClass='';
    if(progress.finished){
      label=`${progress.done} von ${progress.total} Aufgaben abgeschlossen.`;
      action='Woche nochmals öffnen';
      state='Abgeschlossen';
      stateClass='is-done';
    }else if(progress.started){
      label=`${progress.done} von ${progress.total} Aufgaben abgeschlossen.`;
      action='Weiterarbeiten';
      state='In Arbeit';
      stateClass='is-working';
    }
    qs('#progressLabel').textContent=label;
    qs('#primaryActionLabel').textContent=action;
    const badge=qs('#moduleState');
    badge.className=`state-badge ${stateClass}`.trim();
    badge.innerHTML=`<i></i> ${state}`;
    qs('#routeProgressText').textContent=`${progress.done} erledigt`;

    qs('#nextStepCount').textContent=String(next.id).padStart(2,'0');
    qs('#nextStepTitle').textContent=next.title;
    qs('#nextStepDescription').textContent=progress.finished?'Sie können eine Aufgabe wiederholen oder kurz trainieren.':next.description;
    qs('#nextStepTime').textContent=next.time;
    qs('#nextStepForm').textContent=next.form;
    if(nextLink)nextLink.dataset.mission=String(next.id);
    renderRoute(progress);
  }

  function renderRoute(progress){
    const holder=qs('#heroRouteStations');
    if(!holder||!current)return;
    holder.innerHTML=current.missionList.map(mission=>{
      const done=!!moduleState.missionDone?.[mission.id];
      const isNext=mission.id===progress.nextId;
      return `<button type="button" class="home-exercise${done?' is-done':''}${isNext?' is-next':''}" data-open-next data-mission="${mission.id}" aria-label="Übung ${mission.id}: ${esc(mission.title)}${done?', abgeschlossen':''}"><span class="exercise-index" aria-hidden="true">${done?'✓':String(mission.id).padStart(2,'0')}</span><span class="exercise-name">${esc(mission.title)}</span><span class="exercise-time">${esc(mission.time||"")}</span><span class="route-end" aria-hidden="true"></span></button>`;
    }).join('');
  }

  function levelCard(level,drawer=false){
    const selected=selectedLevel===level.id;
    const style=`--level-color:${level.color};--level-soft:${level.soft}`;
    if(drawer){
      return `<button class="drawer-level${selected?' is-selected':''}" type="button" aria-pressed="${selected}" data-select-level="${esc(level.id)}" style="${style}"><span class="level-icon">${esc(level.symbol)}</span><span><h3>${esc(level.label)} · ${esc(level.range)}</h3><p>${esc(level.note)}</p></span><span class="level-radio">✓</span></button>`;
    }
    return `<button class="level-card${selected?' is-selected':''}" type="button" aria-pressed="${selected}" data-select-level="${esc(level.id)}" style="${style}"><span class="level-card-top"><span class="level-icon">${esc(level.symbol)}</span><span class="level-radio">✓</span></span><h3>${esc(level.label)}</h3><strong>${esc(level.range)}</strong><p>${esc(level.note)}</p></button>`;
  }

  function renderLevels(){
    if(!current)return;
    qs('#levelGrid').innerHTML=current.levels.map(level=>levelCard(level)).join('');
    qs('#drawerLevels').innerHTML=current.levels.map(level=>levelCard(level,true)).join('');
    const level=currentLevel();
    qs('#demoLevelLabel').textContent=`${level.label} · ${level.range}`;
    qs('#supportLabel').textContent=`${level.label} · Unterstützung`;
    qs('#supportTitle').textContent=level.supportTitle;
    qs('#supportText').textContent=level.supportText;
    qs('#supportLayers').innerHTML=(level.layers||[]).map(item=>`<span>${esc(item)}</span>`).join('');
    qs('#supportBox').style.setProperty('--level-color',level.color);
    qs('#supportBox').style.setProperty('--level-soft',level.soft);
    qs('#demoInput').placeholder=level.placeholder;
  }

  function renderQuickTraining(){
    if(!current)return;
    const items=current.training.slice(0,3);
    qs('#quickTrainingGrid').innerHTML=items.map(item=>{
      const colors=trainingColors[item.color]||trainingColors.sky;
      return `<button class="quick-card" type="button" data-start-training="${esc(item.id)}" style="--card-color:${colors.color};--card-soft:${colors.soft}"><span class="quick-icon"><svg><use href="#${iconMap[item.icon]||'i-training'}"></use></svg></span><span><strong>${esc(item.title)}</strong><small>${esc(item.time)} · ${esc(item.subtitle)}</small></span><span class="route-end" aria-hidden="true"></span></button>`;
    }).join('');
  }

  // Accented and unaccented spellings should find the same French lesson.
  const searchable = text => String(text).normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .toLowerCase().replace(/œ/g,'oe').replace(/[’'`]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
  const weekIndex = new Map(modules.map(m => [m.id, searchable([
    m.title,m.subtitle,m.description,m.homeLead,...(m.tags||[]),...(m.facts||[]),
    ...(m.missionList||[]).map(s=>s.title),...(m.training||[]).map(t=>t.title)
  ].join(' '))]));
  const icon = id => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;

  function filterWeeks(){
    const query=qs('#weekQuery').value.trim();
    const status=qs('#weekFilter').value;
    const words=searchable(query).replace(/^(?:kw|woche|kalenderwoche|w) *(\d{1,2})\b/,'$1').split(' ');
    const number=/^\d{1,2}$/.test(words[0])?Number(words.shift()):null;
    const filtering=Boolean(query)||status!=='all';
    let matched=0, earlier=0;
    qsa('#weeksList .week-list-card').forEach(card=>{
      const searchText=weekIndex.get(card.dataset.weekId)||'';
      card.hidden=(status!=='all'&&status!==card.dataset.progress)
        ||(number!==null&&Number(card.dataset.week)!==number)
        ||!words.every(word=>searchText.includes(word));
      if(card.hidden)return;
      matched++;
      if(!card.classList.contains('is-current'))earlier++;
    });
    qs('.week-result').hidden=!filtering;
    qs('#clearSearch').hidden=!qs('#weekQuery').value;
    qs('#weekCount').textContent=matched===1?'1 Woche gefunden':matched+' Wochen gefunden';
    qs('.no-weeks').hidden=matched>0;
    qs('#pastWeeksTitle').hidden=filtering||!earlier;
  }

  function weekProgress(progress, featured){
    const label=progress.finished?'Abgeschlossen':
      (featured||progress.started?`${progress.done} von ${progress.total} Aufgaben`:'Noch nicht begonnen');
    return `<div class="week-list-progress">
      <div><span>${label}</span><strong>${progress.pct}%</strong></div>
      <div class="progress-track"><span style="width:${progress.pct}%"></span></div>
    </div>`;
  }

  function weekActions(m,progress,featured){
    const text=progress.finished?'Nochmals öffnen':progress.started?'Weiterarbeiten':featured?'Woche öffnen':'Öffnen';
    return `<div class="week-list-actions">
      <a href="${esc(entryHref(m,progress))}" data-open-module="${esc(m.id)}" aria-describedby="num-${m.week}">${text}${icon('arrow')}</a>
      <button type="button" data-start-training="overview" data-training-module="${esc(m.id)}" aria-describedby="num-${m.week}">${icon('play')}Trainieren</button>
    </div>`;
  }

  function weekCard(m){
    const p=progressData(m,readModuleState(m));
    const state=p.finished?'done':p.started?'started':'new';
    const attrs=`data-week-id="${esc(m.id)}" data-week="${m.week}" data-progress="${state}" aria-labelledby="num-${m.week} archive-${m.week}"`;
    if(m.id===current.id){
      // The dated project reminder belongs only to the December 2026 hand-in.
      const deadline=m.id==='woche-50-2026'?`<span>${icon('weeks')}Abgabe in Teams am Montagabend, 14. Dezember 2026</span>`:'';
      return `<article class="week-list-card is-current" ${attrs}>
        <div class="week-list-copy">
          <div class="feature-caption"><span id="num-${m.week}" class="week-list-number">Woche ${m.week}</span><span>Aktuell</span></div>
          <h2 id="archive-${m.week}" lang="fr">${esc(m.title)}</h2>
          <p class="feature-subtitle">${esc(m.subtitle)}</p>
          <div class="week-info"><span>${icon('clock')}${esc(m.duration)}</span>${deadline}</div>
          ${weekActions(m,p,true)}
        </div>
        <div class="seine-view">${weekProgress(p,true)}</div>
      </article>`;
    }
    return `<article class="week-list-card past-week" ${attrs}>
      <div id="num-${m.week}" class="week-list-number"><span>Woche</span> ${m.week}</div>
      <div class="week-list-copy">
        <h2 id="archive-${m.week}" lang="fr">${esc(m.title)}</h2>
        <h3>${esc(m.subtitle)}</h3>
      </div>
      <details class="week-description">
        <summary aria-label="Details zu Woche ${m.week}">Details${icon('down')}</summary>
        <div class="week-list-copy"><p>${esc(m.description)}</p></div>
      </details>
      <div class="week-bottom">${weekProgress(p,false)}${weekActions(m,p,false)}</div>
    </article>`;
  }

  function renderWeeks(){
    const holder=qs('#weeksList');
    if(!holder||!current)return;
    const expanded=qsa('.week-description[open]',holder).map(el=>el.closest('article').dataset.weekId);
    const overview=qs('.week-overview-link',holder);
    const past=modules.filter(m=>m.id!==current.id).sort((a,b)=>b.week-a.week);
    holder.innerHTML=weekCard(current)+
      `<h2 class="archive-title" id="pastWeeksTitle">Frühere Wochen <span>${past.length}</span></h2>`+
      past.map(weekCard).join('');
    if(overview){
      overview.href=current.href;
      // Retain the direct overview when the primary action resumes a specific task.
      overview.hidden=overview.href===qs('.is-current [data-open-module]',holder).href;
      qs('.is-current .week-list-actions',holder).appendChild(overview);
    }
    qsa('.week-description',holder).forEach(el=>{
      el.open=expanded.includes(el.closest('article').dataset.weekId);
    });
    filterWeeks();
  }

  function renderTraining(){
    const holder=qs('#trainingGrid');
    if(!holder||!current)return;
    holder.innerHTML=current.training.map(item=>{
      const colors=trainingColors[item.color]||trainingColors.sky;
      return `<article class="training-card" style="--card-color:${colors.color};--card-soft:${colors.soft}"><span class="training-card-time">${esc(item.time)}</span><span class="training-card-icon"><svg><use href="#${iconMap[item.icon]||'i-training'}"></use></svg></span><small>${esc(item.subtitle)}</small><h2>${esc(item.title)}</h2><p>${esc(item.description)}</p><button type="button" data-start-training="${esc(item.id)}">Öffnen</button></article>`;
    }).join('');
    const progress=progressData();
    let id=progress.done>=2?'reaction':'cards';
    if(selectedLevel==='expert')id='expert';
    const item=current.training.find(entry=>entry.id===id)||current.training[0];
    qs('#trainingRecommendation').textContent=item.title;
    qs('#trainingRecommendationText').textContent=item.description;
    qs('[data-start-recommended]').dataset.startTraining=item.id;
  }

  function renderAll(){
    renderHeader();
    renderHome();
    renderLevels();
    renderQuickTraining();
    renderWeeks();
    renderTraining();
    applySettings();
  }

  function setLevel(id){
    if(!current?.levels?.some(level=>level.id===id))return;
    selectedLevel=id;
    shellState.level=id;
    saveJson(shellKey,shellState);
    writeModuleState({globalLevel:id,missionLevels:{}});
    renderAll();
    showToast(`${currentLevel().label} (${currentLevel().range}) ausgewählt.`);
  }

  function setView(view,updateHash=true){
    if(!['home','weeks','training'].includes(view))view='home';
    shellState.view=view;
    saveJson(shellKey,shellState);
    qsa('[data-view]').forEach(panel=>{
      const active=panel.dataset.view===view;
      panel.classList.toggle('is-active',active);
      panel.hidden=!active;
    });
    qsa('[data-view-target]').forEach(button=>{const on=button.dataset.viewTarget===view;button.classList.toggle('is-active',on);if(on)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current');});
    if(updateHash&&location.hash!==`#${view}`)history.pushState(null,'',`#${view}`);
    window.scrollTo({top:0,behavior:(settings.motion||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)?'auto':'smooth'});
    qs('#mainContent')?.focus({preventScroll:true});
  }

  function prepareModule({mission=null,training=null}={}){
    const patch={globalLevel:selectedLevel};
    if(mission){patch.currentScreen=`mission-${mission}`;patch.currentMission=Number(mission);}
    if(current.training.some(item=>item.id===training)){patch.trainingMode=training;patch.training={...(moduleState.training||{}),mode:training};}
    writeModuleState(patch);
  }

  function entryHref(module, progress) {
    const next = module.missionList.find(item => item.id === progress.nextId);
    if (progress.started && !progress.finished && next) {
      return next.href ? new URL(next.href,new URL(module.href,location.href)).href : module.href+'#'+(next.anchor || 'mission-'+next.id);
    }
    return module.href;
  }

  function openModule(event, options={}) {
    if (event?.target.closest('a') && (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)) return;
    const module = modules.find(m => m.id === options.moduleId) || current;
    if (!module) return;
    const routes = window.FranzWeekRoutes;
    if (!routes) return;
    event?.preventDefault();
    const state = readModuleState(module);
    const progress = progressData(module, state);
    const mission = module.missionList.find(item => item.id === Number(options.mission));
    let target = mission ? routes.mission(module, mission) : new URL(entryHref(module, progress), location.href);
    if (options.training) {
      target = routes.training(module, options.training);
      const label = {home:'Startseite', weeks:'Alle Wochen', training:'Trainingsübersicht'}[shellState.view] || 'Startseite';
      if (module.week <= 38) window.FranzNavigation.rememberTraining(target.pathname, label);
      else {
        const position = window.FranzNavigation.snapshot(null);
        try {sessionStorage.setItem('franzAtelierTrainingReturn_v1', JSON.stringify({week:module.week, label, url:position.url, target:target.pathname+target.search+target.hash, position}));} catch {}
      }
    }
    if (module.id === current.id) prepareModule(options);
    location.assign(target.href);
  }

  function openDrawer(id){
    closeDrawers();
    const drawer=qs(`#${id}`);
    if(!drawer)return;
    qs('#overlay').hidden=false;
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden','false');
    document.body.style.overflow='hidden';
    setTimeout(()=>drawer.querySelector('button')?.focus(),0);
  }

  function closeDrawers(){
    qs('#overlay').hidden=true;
    qsa('.drawer').forEach(drawer=>{
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden','true');
    });
    document.body.style.overflow='';
  }

  function applySettings(){
    document.body.classList.toggle('view-large',!!settings.large);
    document.body.classList.toggle('view-contrast',!!settings.contrast);
    document.body.classList.toggle('view-motion',!!settings.motion);
    qsa('[data-setting]').forEach(button=>{
      const active=!!settings[button.dataset.setting];
      button.classList.toggle('is-active',active);
      button.setAttribute('aria-pressed',String(active));
    });
  }

  function showToast(message){
    const toast=qs('#toast');
    if(!toast)return;
    toast.textContent=message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer=setTimeout(()=>toast.classList.remove('is-visible'),2400);
  }

  function bindEvents(){
    const query=qs('#weekQuery'), filter=qs('#weekFilter');
    query.addEventListener('input',filterWeeks);
    filter.addEventListener('change',filterWeeks);
    function clearQuery(){query.value='';filterWeeks();query.focus();}
    qs('#clearSearch').addEventListener('click',clearQuery);
    qs('#resetWeeks').addEventListener('click',()=>{filter.value='all';clearQuery();});

    document.addEventListener('click',event=>{
      const view=event.target.closest('[data-view-target]');
      if(view){event.preventDefault();setView(view.dataset.viewTarget);return;}

      const level=event.target.closest('[data-select-level]');
      if(level){setLevel(level.dataset.selectLevel);return;}

      if(event.target.closest('[data-open-level]')){openDrawer('levelDrawer');return;}
      if(event.target.closest('[data-open-help]')){openDrawer('helpDrawer');return;}
      if(event.target.closest('[data-open-settings]')){openDrawer('settingsDrawer');return;}
      if(event.target.closest('[data-close-drawers]')){closeDrawers();return;}

      const setting=event.target.closest('[data-setting]');
      if(setting){
        settings[setting.dataset.setting]=!settings[setting.dataset.setting];
        saveJson(settingsKey,settings);
        applySettings();
        return;
      }

      const training=event.target.closest('[data-start-training]');
      if(training){openModule(event,{training:training.dataset.startTraining,moduleId:training.dataset.trainingModule});return;}

      const recommended=event.target.closest('[data-start-recommended]');
      if(recommended){openModule(event,{training:recommended.dataset.startTraining});return;}

      const currentLink=event.target.closest('[data-open-current]');
      if(currentLink){openModule(event);return;}

      const next=event.target.closest('[data-open-next]');
      if(next){openModule(event,{mission:next.dataset.mission});return;}

      const moduleLink=event.target.closest('[data-open-module]');
      if(moduleLink){openModule(event,{moduleId:moduleLink.dataset.openModule});}
    });

    qs('#overlay').addEventListener('click',closeDrawers);
    document.addEventListener('keydown',event=>{if(event.key==='Escape')closeDrawers();});
    window.addEventListener('hashchange',()=>setView(location.hash.slice(1),false));
    window.addEventListener('pageshow',()=>{settings=readJson(settingsKey,settings);moduleState=readModuleState(current);selectedLevel=resolveLevel();renderAll();window.FranzNavigation.restoreIncoming();});
    window.addEventListener('storage',event=>{
      if(event.key===current?.storageKey){
        moduleState=readModuleState(current);
        selectedLevel=resolveLevel();
        renderAll();
      }else if(modules.some(m=>m.storageKey===event.key)){
        renderWeeks();
      }
    });
    window.addEventListener('franz-cloud-state-applied',event=>{
      if(!event.detail?.moduleId||event.detail.moduleId===current?.id){
        moduleState=readModuleState(current);
        selectedLevel=resolveLevel();
        renderAll();
      }else if(modules.some(m=>m.id===event.detail.moduleId)){
        renderWeeks();
      }
    });
  }

  function init(){
    renderAll();
    bindEvents();
    setView(location.hash.slice(1)||shellState.view||'home',false);
    window.FranzNavigation.restoreIncoming();
  }

  document.readyState==='loading'?document.addEventListener('DOMContentLoaded',init):init();
})();

