(() => {
  'use strict';
  const W = window.ProjectWorkshop;
  const week = window.FRANZ_MODULES.find(item => item.week === 49);
  const previous = window.FRANZ_MODULES.find(item => item.week === 48);
  const main = document.querySelector('main');
  // Keep the group draft separate from the individual site's general progress record.
  const draftKey = () => week.storageKey + ':teamplan';
  function read(key) {
    try { return JSON.parse(localStorage.getItem(key) || '{}') || {}; }
    catch { return {}; }
  }

  let activeKey = draftKey();
  let plan = W.cleanPlan(read(activeKey));
  let storageAvailable = true;
  let pendingImport = null;
  let speechIndex = 0;
  let lineVisible = false;
  let statusMessage = '';

  const escape = value => String(value ?? '').replace(/[&<>"']/g, x => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
  const route = () => {
    const hash = location.hash.slice(1);
    return document.getElementById('page-' + hash) ? hash : 'start';
  };
  const element = id => document.getElementById(id);
  const node = selector => main.querySelector(selector);
  const used = value => value === true || (typeof value === 'string' && value.trim().length > 0);

  function progress() {
    return {
      1: !!(plan.format && (plan.idea || plan.title) && plan.start && plan.change && plan.ending),
      2: !!(plan.check1Done && plan.check1Note),
      3: !!(plan.dialogue && plan.spoken),
      4: !!plan.sample,
      5: !!(plan.check2Done && plan.check2Note),
      6: !!(plan.improved && plan.next && plan.place && plan.secured)
    };
  }
  function showStatus(message) {
    statusMessage = message;
    const target = element('save-status');
    if (target && target.textContent !== message) target.textContent = message;
  }
  function persist() {
    try {
      localStorage.setItem(activeKey, JSON.stringify(plan));
      const current = read(week.storageKey);
      localStorage.setItem(week.storageKey, JSON.stringify({...current, missionDone:progress()}));
      storageAvailable = true;
      showStatus('Ihr Plan ist in diesem Browser gespeichert.');
    } catch {
      storageAvailable = false;
      showStatus('Der Browser kann gerade nicht speichern. Sichern Sie Ihren Plan jetzt als Textdatei.');
    }
  }
  function update(values) {
    // Independent edits in two tabs merge at field level; a full file import is a separate action.
    const last = storageAvailable ? W.cleanPlan(read(activeKey)) : plan;
    plan = W.cleanPlan({...last, ...values});
    persist();
  }
  function saveStrip() {
    const strip = document.createElement('div');
    strip.className = 'wk-save';
    strip.innerHTML = '<p id="save-status" role="status"></p><button type="button" class="wk-text-button" data-export>Textdatei sichern</button>';
    main.append(strip);
    showStatus(statusMessage || (Object.keys(plan).length ? 'Ihr Entwurf liegt in diesem Browser.' : 'Ihre Einträge werden auf diesem Gerät gespeichert.'));
  }
  function setOptions(select, entries, current) {
    select.replaceChildren(new Option('Bitte wählen', ''));
    for (const [value, label] of entries) select.add(new Option(label, value));
    if (current && !entries.some(([value]) => value === current)) select.add(new Option(current + ' · bitte präzisieren', current));
    select.value = current || '';
  }
  function bindFields() {
    main.querySelectorAll('[data-field]').forEach(input => {
      const key = input.dataset.field;
      if (key === 'format') setOptions(input, W.formats.map(f => [f.id, f.name]), plan.format);
      else if (key === 'idea') setOptions(input, [['own','Unsere eigene Idee'], ...W.ideas.map(i => [i.id,i.titleDe])], plan.idea);
      else if (input.type === 'checkbox') input.checked = Boolean(plan[key]);
      else {
        input.value = plan[key] || '';
        if (input.maxLength < 0) input.maxLength = 16000;
      }
    });
    if (element('own-idea-row')) element('own-idea-row').hidden = plan.idea !== 'own';
  }

  function records(keys, placeholders = false) {
    return '<dl class="wk-record">' + keys.filter(key => placeholders || used(plan[key])).map(key =>
      '<dt>' + escape(W.fields[key]) + '</dt><dd>' + escape(W.displayValue(plan, key) || 'Noch offen') + '</dd>').join('') + '</dl>';
  }
  function drawHome() {
    const stages = week.missionList;
    const first = stages.find(step => !progress()[step.id]);
    const button = element('start-action'), note = element('start-state');
    if (Object.keys(plan).length) {
      button.href = '#' + (first?.anchor || 'uebersicht');
      button.textContent = first ? 'Weiterarbeiten · ' + first.title : 'Unseren Plan ansehen';
      note.textContent = [plan.team, plan.title, W.formatLabel(plan.format)].filter(Boolean).join(' · ') || 'Ihr Entwurf ist auf diesem Gerät vorhanden.';
    } else if (Object.keys(previousPlan()).length) {
      note.textContent = 'Im Projektplan können Sie Ihren vorhandenen Entwurf aus Woche 48 übernehmen.';
    } else {
      note.textContent = 'Ein digitaler Plan pro Team. Für die Arbeit in der Klasse brauchen Sie keinen Ausdruck.';
    }
  }
  function previousPlan() { return W.cleanPlan(read(previous.storageKey).plan); }

  function drawTransfer() {
    const old = previousPlan(), holder = element('previous');
    if (!Object.keys(old).length) {
      holder.innerHTML = '<p>Ein Entwurf aus Woche 48 lässt sich als Textdatei öffnen. Sie können auch gleich unten mit Ihrer gewählten Idee einsteigen.</p>';
      return;
    }
    const missing = Object.keys(old).some(key => typeof old[key] === 'string' && !used(plan[key]));
    holder.innerHTML = '<p><strong>Entwurf aus Woche 48 auf diesem Gerät</strong><br>' +
      escape([old.team, old.title || W.ideaLabel(old.idea), W.formatLabel(old.format)].filter(Boolean).join(' · ') || 'Ein Projektentwurf ist vorhanden.') + '</p>' +
      (missing ? '<button type="button" class="btn ghost" data-action="take-old">Freie Felder aus Woche 48 übernehmen</button>' : '<p>Die entsprechenden Felder sind im aktuellen Plan bereits ausgefüllt.</p>');
  }
  function drawIdea() {
    const idea = W.findIdea(plan.idea);
    const help = node('[data-idea-help]'), phrases = node('[data-idea-phrases]');
    if (help) help.innerHTML = idea
      ? '<h3>' + escape(idea.titleDe) + '</h3><p>' + escape(idea.pitch) + '</p><details><summary>Drei mögliche Schritte ansehen</summary><ol>' + idea.beats.map(b => '<li>'+escape(b)+'</li>').join('') + '</ol><p>Ändern Sie die Schritte für Ihren Beitrag.</p></details>'
      : '<p>Überlegen Sie sich einen Ort, zwei Rollen und einen Grund, weshalb die beiden miteinander sprechen. Bei einem Interview genügt eine Frage, zu der beide etwas Unterschiedliches sagen können.</p>';
    if (phrases) phrases.innerHTML = idea
      ? '<p>Zu «' + escape(idea.titleDe) + '» passen diese Anfänge.</p>' + idea.phrases.slice(0, 2).map(x => '<div class="wk-example"><p lang="fr">' + escape(x.fr) + '</p><small>' + escape(x.de) + '</small></div>').join('')
      : '<div class="wk-example"><p lang="fr">Tu peux m’expliquer ?</p><small>Kannst du mir das erklären?</small></div><div class="wk-example"><p lang="fr">Oui, regarde…</p><small>Ja, schau …</small></div>';
  }
  function drawCounts() {
    const list = W.turns(plan.dialogue);
    const a = list.filter(x => x.role === 'A').length;
    node('[data-count]').textContent = 'Markierte Beiträge · A: ' + a + ' · B: ' + (list.length - a) + ' · zusammen: ' + list.length + '. Prüfen Sie selbst, welche Sätze Inhalt tragen.';
  }
  function drawProduction() {
    const format = W.findFormat(plan.format);
    const holder = element('format-steps');
    if (!format) {
      holder.innerHTML = '<p>Wählen Sie Ihr Format. Dann sehen Sie die ersten Handgriffe und ein Beispiel dafür, was Sie Herrn Marti zeigen können.</p>';
      return;
    }
    const [prepare, make, evidence] = W.production[format.id];
    holder.innerHTML = '<h2>So beginnen Sie</h2><ol><li>' + escape(prepare) + '</li><li>' + escape(make) + '</li></ol>' +
      '<div class="wk-example"><h3>Für den zweiten Check</h3><p>' + escape(evidence) + '</p></div>' +
      '<details><summary>Material und Beispiel für ' + escape(format.name) + '</summary><p>' + escape(format.tools.replace(/[.]$/, '')) + '.</p><p>' + escape(format.limit) +
      '</p><a href="../woche-48/#projekt/beispiel/' + encodeURIComponent(format.id) + '">Vollständiges Modell aus Woche 48 ansehen</a></details>';
  }

  function drawCheck(n) {
    const isPlan = n === 1, key = 'check'+n+'Note', done = 'check'+n+'Done';
    const summary = node('[data-summary]');
    if (isPlan) {
      summary.innerHTML = records(['format','start','change','ending'], true);
      node('[data-excerpt]').textContent = plan.dialogue?.split('\n').filter(s => s.trim()).slice(0, 2).join('\n') || 'Ihre ersten beiden Zeilen erscheinen hier, sobald Sie sie im Projektplan eingetragen haben.';
    } else summary.innerHTML = records(['sample','place','feedback'], true);
    node('[data-check-box]').innerHTML = '<h2>Nach dem Gespräch</h2><p>Halten Sie fest, was Sie mit Herrn Marti vereinbart haben. Ein konkreter Satz genügt.</p><label>' +
      (isPlan ? 'Sein Tipp für unseren Dialog' : 'Diese Stelle verbessern wir als Nächstes') +
      '<textarea rows="2" data-field="'+key+'" placeholder="'+(isPlan ? 'z. B. B fragt zuerst nach dem falschen Wochentag.' : 'z. B. A macht vor dem Treffpunkt eine Pause, damit der Ort verständlich wird.')+'"></textarea></label>' +
      '<button type="button" class="btn ghost" data-record="'+n+'">Gespräch als geführt vermerken</button><p id="check-status" role="status">' +
      (plan[done] && plan[key] ? 'Gespräch mit Herrn Marti und Rückmeldung festgehalten.' : 'Gespräch noch offen.')+'</p>';
  }

  function drawLanguage() {
    const openFirst = read(week.storageKey).globalLevel === 'support';
    const rows = lines => lines.map(([fr,de,answer,translation]) =>
      '<div class="wk-exchange"><div><span>A</span><p lang="fr">'+escape(fr)+'</p><small>'+escape(de)+'</small></div><div><span>B</span><p lang="fr">'+escape(answer)+'</p><small>'+escape(translation)+'</small></div></div>').join('');
    element('language-groups').innerHTML = W.language.map((group, n) =>
      '<details class="wk-panel"'+(n === 0 && openFirst ? ' open' : '')+'><summary>'+escape(group.title)+'</summary>'+rows(group.lines)+'</details>').join('') +
      '<details class="wk-panel"><summary>Unsere 25 Verben im Présent</summary><label>Ein Verb nachschlagen<select id="language-verb"></select></label><div id="verb-forms"></div></details>' +
      '<details class="wk-panel"><summary>Zwei verschiedene Zeitangaben einbauen</summary><dl class="wk-record"><dt>Wochentag</dt><dd lang="fr">samedi, vendredi soir</dd><dt>Uhrzeit</dt><dd lang="fr">à cinq heures, à huit heures et demie</dd><dt>Monat oder Jahreszeit</dt><dd lang="fr">en décembre, en hiver, au printemps</dd></dl><p lang="fr">Samedi, on se retrouve à cinq heures devant la gare.</p></details>';
    const select = element('language-verb');
    const verbs = window.VERB_CATALOG.verbs.filter(v => v.week >= 43 && v.week <= 46);
    setOptions(select, verbs.map(v => [v.id,v.fr+' · '+v.de]), '');
  }

  function drawVerb(id) {
    const v = window.VERB_CATALOG.verbs.find(x => x.id === id);
    const persons = ['je / j’','tu','il / elle / on','nous','vous','ils / elles'];
    element('verb-forms').innerHTML = v ? '<dl class="wk-record">'+v.forms.map((f,i) => '<dt lang="fr">'+persons[i]+'</dt><dd lang="fr">'+escape(f)+'</dd>').join('')+'</dl><p>'+escape(v.tip)+'</p>' : '';
  }
  function drawRehearsal() {
    const lines = W.turns(plan.dialogue), holder = element('rehearsal');
    if (!lines.length) {
      holder.innerHTML = '<h2>Beginnen Sie mit Ihren zwei Zeilen</h2><p>Schreiben Sie im Dialogfeld je eine eigene Zeile mit A: oder B: am Anfang. Danach können Sie hier beide Rollen mit Stichwörtern üben.</p><a class="btn primary" href="#dialog">Unsere ersten Zeilen schreiben</a>';
      return;
    }
    speechIndex = Math.min(speechIndex, lines.length-1);
    const line = lines[speechIndex];
    const words = line.text.split(/\s+/);
    const prompt = words.slice(0, Math.min(2,Math.max(1,words.length-1))).join(' ') + (words.length > 1 ? ' …' : '');
    holder.innerHTML = '<p class="kicker">Beitrag '+(speechIndex+1)+' von '+lines.length+'</p><h2>Person '+line.role+' spricht</h2><p lang="fr" class="wk-prompt">'+escape(lineVisible ? line.text : prompt)+'</p><div class="wk-actions">'+
      '<button type="button" class="btn primary" data-rehearse="show">'+(lineVisible?'Wieder verdecken':'Ganze Zeile zeigen')+'</button>'+
      (speechIndex ? '<button type="button" class="btn ghost" data-rehearse="back">Vorherige Zeile</button>' : '')+
      '<button type="button" class="btn ghost" data-rehearse="next">'+(speechIndex+1===lines.length ? 'Von vorne proben' : 'Nächste Zeile')+'</button></div>';
  }

  function drawPage(focus = false) {
    if (activeKey !== draftKey()) { activeKey = draftKey(); plan = W.cleanPlan(read(activeKey)); statusMessage = ''; }
    pendingImport = null;
    const current = route();
    main.replaceChildren(element('page-'+current).content.cloneNode(true));
    if (current === 'start') drawHome();
    if (current === 'plan') { drawTransfer(); drawIdea(); }
    if (current === 'dialog') {
      drawIdea(); drawCounts();
      const level = read(week.storageKey).globalLevel;
      if (level === 'support' || level === 'challenge') node('[data-level="'+level+'"]').open = true;
    }
    if (current === 'produktion') drawProduction();
    if (current === 'check-1' || current === 'check-2') drawCheck(current === 'check-1' ? 1 : 2);
    if (current === 'sichern') element('tip-recap').textContent = plan.check2Note ? 'Vereinbart mit Herrn Marti: '+plan.check2Note : 'Nutzen Sie die Rückmeldung von Herrn Marti oder vom Nachbarteam.';
    if (current === 'uebersicht') {
      const keys = Object.keys(W.fields);
      element('full-plan').innerHTML = Object.keys(plan).length ? records(keys,true) : '<p>Ihr Plan ist noch leer. <a href="#plan">Einen Plan anlegen</a></p>';
    }
    if (current === 'sprachhilfe') drawLanguage();
    if (current === 'probe') drawRehearsal();
    bindFields();
    if (!['start','material','sprachhilfe','probe'].includes(current)) saveStrip();
    document.title = (main.querySelector('h1')?.textContent || 'Projektwerkstatt')+' · Woche 49 · Franz Lernatelier';
    document.dispatchEvent(new Event('atelier:route'));
    if (focus) { main.focus({preventScroll:true}); window.scrollTo(0,0); }
  }

  function handleField(target) {
    const key = target.dataset.field;
    if (!key || !Object.hasOwn(W.fields,key)) return;
    const value = target.type === 'checkbox' ? target.checked : target.value;
    const patch = {[key]: value};
    if (['check1Note','check2Note'].includes(key) && !value.trim()) patch[key.replace('Note','Done')] = false;
    update(patch);
    // Preserve the current characters, spacing and caret while the user is typing.
    if (key === 'dialogue' && node('[data-count]')) drawCounts();
    if (key === 'idea') { element('own-idea-row').hidden = plan.idea !== 'own'; drawIdea(); }
    if (key === 'format' && element('format-steps')) drawProduction();
    if (key.startsWith('check') && !value.trim() && element('check-status')) element('check-status').textContent = 'Gespräch noch offen.';
  }

  function exportPlan() {
    if (!Object.keys(plan).length) { showStatus('Der Plan ist noch leer. Tragen Sie im Projektplan zuerst Ihre Idee ein.'); return; }
    const blob = new Blob([W.exportText(plan)], {type:'text/plain;charset=utf-8'});
    const download = document.createElement('a');
    const slug = (plan.team || plan.title || '').replace(/[^\p{L}\p{N}_-]+/gu,'-').replace(/^-+|-+$/g,'').slice(0,45);
    download.href = URL.createObjectURL(blob);
    download.download = 'Projektplan-W49'+(slug ? '-'+slug : '')+'.txt';
    document.body.append(download); download.click(); download.remove();
    setTimeout(() => URL.revokeObjectURL(download.href), 1500);
    showStatus('Download gestartet. Legen Sie die Plandatei dort ab, wo beide Teammitglieder sie wiederfinden.');
  }

  function restoreFile() {
    if (!pendingImport) return;
    // Keep existing work; fill only missing fields. This also makes repeated imports harmless.
    const copy = Object.fromEntries(Object.entries(pendingImport).filter(([key]) => !used(plan[key])));
    const changed = Object.keys(copy).length;
    update(copy); drawPage(); element('transfer-message').textContent = changed ? 'Die freien Felder wurden ergänzt. Prüfen Sie Ihren Plan unten.' : 'Alle passenden Felder sind bereits ausgefüllt.';
  }
  async function previewFile(input) {
    const target = element('import-preview'), file = input.files?.[0];
    pendingImport = null; target.replaceChildren();
    if (!file) return;
    if (file.size > 650000) { target.textContent = 'Diese Datei ist zu gross. Wählen Sie die exportierte Plandatei (.txt).'; return; }
    try {
      const candidate = W.readPlanFile(await file.text());
      if (!target.isConnected || input.files?.[0] !== file) return;
      pendingImport = candidate;
      const title = [candidate.team,candidate.title || W.ideaLabel(candidate.idea),W.formatLabel(candidate.format)].filter(Boolean).join(' · ');
      const hasContent = Object.keys(plan).length > 0;
      target.innerHTML = '<p><strong>'+escape(title || 'Projektentwurf')+'</strong></p><button type="button" class="btn primary" data-action="merge-file">'+
        (hasContent ? 'Nur freie Felder ergänzen' : 'Diesen Entwurf übernehmen')+'</button>' +
        (hasContent ? '<details><summary>Mit der ganzen Dateiversion weiterarbeiten</summary><p>Speichern Sie zuerst Ihren aktuellen Plan als Textdatei. Die vollständige Übernahme ersetzt die Felder dieses Entwurfs.</p><button class="btn ghost" type="button" data-action="replace-file">Aktuellen Plan sichern und Dateiversion übernehmen</button></details>' : '');
    } catch (error) {
      if (target.isConnected) target.textContent = error.message || 'Die Datei konnte nicht geöffnet werden.';
    }
  }
  main.addEventListener('input', e => {
    if (e.target.matches('textarea[data-field],input[data-field]:not([type=checkbox])')) handleField(e.target);
  });
  main.addEventListener('change', e => {
    if (e.target.matches('select[data-field],input[type=checkbox][data-field]')) handleField(e.target);
    else if (e.target.id === 'language-verb') drawVerb(e.target.value);
    else if (e.target.id === 'import-file') previewFile(e.target);
  });
  main.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-export')) { exportPlan(); return; }
    if (b.dataset.action === 'take-old') { pendingImport = previousPlan(); restoreFile(); return; }
    if (b.dataset.action === 'merge-file') { restoreFile(); return; }
    if (b.dataset.action === 'replace-file' && pendingImport) {
      exportPlan(); plan = W.cleanPlan(pendingImport); persist(); drawPage();
      element('transfer-message').textContent = 'Bisheriger Plan als Download gesichert. Die geöffnete Dateiversion ist jetzt Ihr Arbeitsstand.'; return;
    }
    if (b.dataset.line) {
      const input = node('[data-field="dialogue"]');
      const prefix = (input.value && !input.value.endsWith('\n') ? '\n' : '') + b.dataset.line + ': ';
      input.setRangeText(prefix,input.value.length,input.value.length,'end');
      input.focus(); handleField(input); return;
    }
    if (b.dataset.record) {
      const key = 'check'+b.dataset.record+'Note', note = node('[data-field="'+key+'"]');
      const target = element('check-status');
      if (!note.value.trim()) { target.textContent = 'Notieren Sie zuerst den vereinbarten Tipp aus dem Gespräch.'; note.focus(); return; }
      update({[key]:note.value,['check'+b.dataset.record+'Done']:true});
      target.textContent = 'Gespräch mit Herrn Marti und Rückmeldung festgehalten.'; return;
    }
    if (b.dataset.rehearse) {
      const n = W.turns(plan.dialogue).length;
      if (!n) return;
      const action = b.dataset.rehearse;
      if (action === 'show') lineVisible = !lineVisible;
      else { speechIndex = (speechIndex+(action === 'back' ? n-1 : 1)) % n; lineVisible = false; }
      drawRehearsal();
      (node('[data-rehearse="'+action+'"]') || node('[data-rehearse="show"]')).focus();
    }
  });
  window.addEventListener('hashchange', () => { speechIndex=0; lineVisible=false; drawPage(true); });
  window.addEventListener('storage', event => {
    if (activeKey !== draftKey() || event.key === activeKey) {
      activeKey=draftKey(); plan=W.cleanPlan(read(activeKey)); statusMessage='Der aktuelle Arbeitsstand wurde geladen.'; drawPage();
    }
  });
  document.querySelector('.skip').addEventListener('click', e => { e.preventDefault(); main.focus(); });
  drawPage();
})();
