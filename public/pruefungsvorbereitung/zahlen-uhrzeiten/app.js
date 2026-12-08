(() => {
  'use strict';
  const Z = window.ZTRAIN;
  const main = document.getElementById('main');
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const link = (route, text, primary = false) => '<a class="btn' + (primary ? ' primary' : '') + '" href="#' + escape(route) + '">' + escape(text) + '</a>';
  const button = (action, text, primary = false, extra = '') => '<button type="button" class="btn' + (primary ? ' primary' : '') + '" data-do="' + action + '" ' + extra + '>' + escape(text) + '</button>';
  const intro = (label, title, desc) => '<header class="intro"><span class="kicker">' + escape(label) + '</span><h1>' + escape(title) + '</h1><p>' + escape(desc) + '</p></header>';
  const modules = new Map(Z.modules.map(m => [m.id, m]));
  const testVersion = 2;
  const testSets = [1, testVersion].map(v => new Map(Z.getTests(v).map(t => [t.id,t])));
  const tests = testSets[1];
  function testForAttempt(id, attempt) {
    return (attempt && (attempt.version || 1) === 1 ? testSets[0] : tests).get(id);
  }
  const pool = new Map();
  for (const mod of modules.values()) {
    for (const item of mod.items) {
      item.skill = mod.id;
      pool.set(item.id, item);
    }
  }
  for (const set of testSets) {
    for (const test of set.values()) for (const section of test.sections) for (const item of section.items) pool.set(item.id,item);
  }
  const modelSentences = {
    '0930':'Il est neuf heures et demie du matin.',
    '1415':'Il est deux heures et quart de l’après-midi.',
    '1900':'Il est sept heures du soir.',
    '0245':'Il est trois heures moins le quart la nuit.'
  };
  for (const [key,audio] of Object.entries(modelSentences)) {
    pool.set('modell-'+key,{id:'modell-'+key,audio});
  }
  const itemsOf = test => test.sections.flatMap(s => s.items);
  const sum = (items, f) => items.reduce((total, item) => total + f(item), 0);
  const fmt = n => String(n).replace('.', ',');
  const total = items => sum(items, q => q.points || 1);
  const groups = {basis:'Zahlen',gross:'Zahlen',milliers:'Zahlen',hoeren:'Hören',horloge:'Uhrzeiten',horaire:'Uhrzeiten',conversation:'Uhrzeiten',tageszeiten:'Uhrzeiten'};
  const filters = {alle:'Alle Aufgaben',audio:'Hören',lesen:'Lesen und erkennen',schreiben:'Selbst schreiben'};
  function taskType(q) {
    if (q.audio) return 'audio';
    if (q.choices || /^[\d\s’':.]+$/.test(q.answer)) return 'lesen';
    return 'schreiben';
  }
  function shuffled(items) {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i+1));
      [result[i],result[j]] = [result[j],result[i]];
    }
    return result;
  }
  function load(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  }
  const person = load('franzLernatelierLearner_v1',null)?.email || 'lokal';
  const storage = 'franz-zahlen-uhrzeiten-v1:' + person;
  const state = Object.assign({items:{}, round:null, drafts:{}, reports:{}, history:[]},load(storage,{}));
  function save() {
    try { localStorage.setItem(storage,JSON.stringify(state)); }
    catch { document.querySelector('.stage footer span').textContent = 'Speichern ist in diesem Browser gesperrt.'; }
  }
  const go = route => { if (location.hash === '#' + route) render(true); else location.hash = route; };
  const parts = () => location.hash.slice(1).split('/');
  const latest = () => Object.values(state.reports).sort((a,b) => b.date-a.date)[0];
  const dateText = date => new Intl.DateTimeFormat('de-CH',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',timeZone:'Europe/Zurich'}).format(date);
  const icons = {
    diagnose:'<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5m-13-10 2 2 4-4"/>',
    buch:'<path d="M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 0-4-2-9 0zM12 6v13"/>',
    test:'<path d="M8 5H5v16h14V5h-3M9 3h6v4H9zM8 11h8m-8 4h5"/>'
  };
  const icon = id => '<span class="glyph" aria-hidden="true"><svg viewBox="0 0 24 24">' + icons[id] + '</svg></span>';
  function cards(rows) {
    return '<div class="grid-cards">' + rows.map(([id,h,p,url,cta]) => '<article class="card"><div class="card-head">' + icon(id) + '<h3>' +
      escape(h) + '</h3></div><p>' + escape(p) + '</p><a class="text-link" href="#' + url + '">' + escape(cta) + '</a></article>').join('') + '</div>';
  }
  function numberRule() {
    return '<p>Verwenden Sie im Test die Zahlwörter aus Frankreich. Schreiben Sie für 70 <strong lang="fr">soixante-dix</strong>, für 80 <strong lang="fr">quatre-vingts</strong> und für 90 <strong lang="fr">quatre-vingt-dix</strong>. Die regionalen Formen <i lang="fr">septante</i>, <i lang="fr">huitante</i> und <i lang="fr">nonante</i> hören Sie in der Schweiz.</p>';
  }
  function testFocus() {
    return '<section class="section"><div class="section-head"><h2>Darauf kommt es im Test an</h2></div><div class="focus-grid"><article class="card"><h3>Umgangssprachliche Uhrzeiten</h3><p>Im Test wird häufig gefragt, zu welcher Tageszeit eine Uhrzeit gehört. Üben Sie, wie Sie «morgens», «nachmittags», «abends» und «nachts» in Ihren französischen Satz einbauen.</p><div class="actions">'+
      link('thema/tageszeiten','Übersicht mit vier Beispielen',true)+link('ueben/tageszeiten','Tageszeiten üben')+'</div></article><article class="card"><h3>Welche Zahlwörter zählen?</h3>'+numberRule()+'<div class="actions">'+link('thema/gross','Zahlen von 70 bis 100 ansehen')+'</div></article></div></section>';
  }
  function home() {
    const hasDiagnosis = state.reports.diagnose;
    return '<section class="hero"><div class="hero-copy"><span class="kicker">Französisch A2 · Zweite Lernkontrolle</span><h1>Zahlen und Uhrzeiten</h1><p>Was hören Sie in <i lang="fr">quatre-vingt-treize</i>? Welche Stunde nennen Sie bei «Viertel vor sieben»? Finden Sie heraus, was schon sitzt, und üben Sie an Ihren eigenen Stolperstellen.</p><div class="actions">' +
      link(hasDiagnosis ? 'ergebnis/diagnose' : 'diagnose',hasDiagnosis ? 'Meinen Übungsplan öffnen' : 'Mit dem Diagnosetest starten',true) + link('themen','Grundlagen lernen') +
      '</div></div><div class="clock-demo"><div class="clock-picture">' + Z.clock(18,45) + '</div><strong class="digital">18:45</strong><p lang="fr">Sept heures moins le quart du soir.</p></div></section>' +
      resumePanel() + testFocus() + '<section class="section"><div class="section-head"><h2>Ihr Weg zur Lernkontrolle</h2></div>' + cards([
        ['diagnose','Lernstand prüfen','18 Aufgaben zeigen Ihnen, welche Zahlen und Uhrzeiten Sie bereits sicher verstehen.','diagnose','Diagnosetest öffnen'],
        ['buch','Gezielt üben','Lesen Sie die Erklärung, probieren Sie ein Beispiel aus und üben Sie in kurzen Runden mit Rückmeldung.','themen','Zur Lernwerkstatt'],
        ['test','Den Test proben','Drei vollständige Probetests mit Hörteil, analogen Uhren und persönlicher Auswertung stehen bereit.','proben','Probetest wählen']
      ]) + '</section>';
  }
  function resumePanel() {
    const drafts = Object.entries(state.drafts).filter(([id]) => tests.has(id));
    const r = state.round && state.round.index < state.round.ids.length ? state.round : null;
    if (!drafts.length && !r) return '';
    return '<aside class="callout"><strong>Hier haben Sie aufgehört</strong><div class="actions">' +
      drafts.map(([id]) => link('test/' + id,tests.get(id).title+' fortsetzen')).join('') +
      (r ? link('runde','Übungsrunde fortsetzen') : '') + '</div></aside>';
  }
  function topicList() {
    return intro('Lernwerkstatt','Was möchten Sie üben?','Wählen Sie ein Thema. Zu jedem finden Sie eine Erklärung mit Beispielen und Übungen, die Sie mehrmals lösen können.') +
      ['Zahlen','Uhrzeiten'].map((name,index) => '<section class="section"><div class="section-head"><h2>' + name + '</h2></div><div class="grid-cards">' +
        [...modules.values()].filter(m => index === 0 ? ['Zahlen','Hören'].includes(groups[m.id]) : groups[m.id] === name).map(m =>
          '<article class="card"><span class="tag">' + m.items.length + ' Übungen</span><h3>' + escape(m.title) + '</h3><p>' + escape(m.goal) +
          '</p><div class="actions">' + link('thema/'+m.id,'Erklärung öffnen') + link('ueben/'+m.id,'Üben') + '</div></article>').join('') + '</div></section>').join('');
  }
  function explorer(mod) {
    if (groups[mod.id] === 'Uhrzeiten') {
      const options = (values, selected) => values.map(n => '<option value="' + n + '"' + (n === selected ? ' selected':'') + '>' + String(n).padStart(2,'0') + '</option>').join('');
      return '<details class="workspace"><summary>Uhrzeitwerkstatt · Verstellen Sie die Uhr</summary><p>Wählen Sie eine Uhrzeit. Vergleichen Sie Zeiger, Fahrplan und Gespräch.</p><div class="controls"><label>Stunde<select id="lab-hour">' +
        options(Array.from({length:24},(_,i)=>i),18) + '</select></label><label>Minute<select id="lab-minute">' + options([0,15,30,45],45) +
        '</select></label></div><div class="lab-result" id="time-result" aria-live="polite"></div></details>';
    }
    return '<details class="workspace"><summary>Zahlenwerkstatt · Probieren Sie eine eigene Zahl</summary><p>Geben Sie eine Zahl zwischen 0 und 1’000’000 ein. Lesen Sie sie erst selbst. Vergleichen Sie danach die Gruppen und die französische Schreibweise.</p><form id="number-lab" class="controls"><label for="lab-number">Ihre Zahl<input id="lab-number" type="text" inputmode="numeric" value="' +
      (mod.id === 'basis' ? '46' : mod.id === 'gross' ? '93' : '32’008') +
      '" required maxlength="12"></label><button class="btn" type="submit">Zahl zerlegen</button></form><div class="lab-result" id="number-result" aria-live="polite"></div></details>';
  }
  function numberLab() {
    const raw = document.getElementById('lab-number').value.trim();
    const n = Number(raw.replace(/[’'\s]/g,''));
    const output = document.getElementById('number-result');
    if (!/^(?:\d+|\d{1,3}(?:[’'\s]\d{3})+)$/.test(raw) || n < 0 || n > 1000000) {
      output.textContent = 'Geben Sie eine ganze Zahl zwischen 0 und 1’000’000 ein.'; return;
    }
    const forms = Z.numberWords(n);
    const k = Math.floor(n/1000);
    const pad = v => String(v).padStart(3,'0');
    const number = new Intl.NumberFormat('de-CH').format(n);
    const detail = n === 1000000 ? 'Eine Million besteht aus tausend Tausendern.' : k > 0
      ? 'Dreiergruppen '+ k +' | '+pad(n%1000)+' · '+k+' Tausender + '+(n%1000)+'.'
      : n >= 70 && n < 80 ? '60 + '+(n-60)+' ergibt '+n+'.' : n >= 80 && n < 100 ? '4 × 20'+(n%20?' + '+n%20:'')+' ergibt '+n+'.'
      : n < 10 ? n+' Einer.' : Math.floor(n/100)+' Hunderter, '+Math.floor(n%100/10)+' Zehner und '+n%10+' Einer.';
    output.innerHTML = '<p>'+escape(number)+' · '+escape(detail)+'</p><strong lang="fr">'+escape(forms[0])+'</strong>' +
      '<p class="small">Diese Schreibweise wird im Test verlangt.</p>';
  }
  function timeLab() {
    const h = +document.getElementById('lab-hour').value, m = +document.getElementById('lab-minute').value;
    const period = h < 5 ? 'nuit' : h < 12 ? 'matin' : h < 18 ? 'apres-midi' : 'soir';
    document.getElementById('time-result').innerHTML = '<div class="clock-area">'+Z.clock(h,m)+'</div><p>Im Fahrplan · <strong lang="fr">'+escape(Z.time24(h,m)[0])+
      '</strong></p><p>Im Gespräch · <strong lang="fr">'+'Il est '+escape(Z.timeTalk(h,m,period)[0])+'.'+'</strong></p>' + (m === 45 ? '<p>Bei «Viertel vor» nennen Sie die nächste volle Stunde.</p>' : '');
  }
  function listenExamples(m) {
    const pairs = {
      basis: ['h01','h02'], gross: ['h05','h06'], milliers: ['h11','h13'], hoeren: ['h03','h04'],
      horloge: ['hora-15','hora-17'], horaire: ['hora-14','hora-16'], conversation: ['hora-15','hora-17']
    };
    if (!pairs[m.id]) return '';
    const samples = pairs[m.id].map(id => pool.get(id));
    return '<section class="sheet"><h2>Hören und vergleichen</h2><p>Spielen Sie beide Beispiele ab. Nennen Sie den Wert, bevor Sie die Auflösung öffnen.</p><div class="listen-pair">'+
      samples.map((q,i) => '<div><strong>Beispiel '+(i+1)+'</strong>'+audioBox(q,null)+
        '<details><summary>Auflösung anzeigen</summary><p><span lang="fr">'+escape(q.audio)+'</span> · <strong>'+escape(q.answer)+'</strong></p></details></div>').join('')+'</div></section>';
  }
  function lesson(m) {
    const related = m.id === 'conversation' ? '<aside class="callout"><strong>Häufig im Test gefragt</strong><p>Zur Gesprächszeit gehört auch die Tageszeit. Üben Sie die vier Ausdrücke und schreiben Sie ganze Sätze.</p>'+link('thema/tageszeiten','Übersicht und Tageszeiten-Training')+'</aside>' : '';
    return intro('Lernwerkstatt · '+groups[m.id],m.title,m.goal) + '<div class="actions">' + link('ueben/'+m.id,'Jetzt dazu üben',true) + link('themen','Alle Themen') +
      '</div>'+related+'<article class="sheet lesson">'+m.lesson+'</article>'+listenExamples(m)+explorer(m)+'<div class="actions">'+link('ueben/'+m.id,'Übungsrunde beginnen',true)+'</div>';
  }
  function typesAvailable(m) { return [...new Set(m.items.map(taskType))]; }
  function practiceSetup(m, filter) {
    const types = typesAvailable(m);
    const selected = types.includes(filter) ? filter : 'alle';
    const rows = selected === 'alle' ? m.items : m.items.filter(q => taskType(q) === selected);
    return intro('Lernwerkstatt · Üben',m.title,'Lösen Sie bis zu sechs Aufgaben. Nach jeder Antwort sehen Sie die Lösung und erfahren, wie Sie darauf kommen.') +
      (m.id==='tageszeiten' ? '<aside class="callout"><strong>Häufig im Test gefragt</strong><p>Nennen Sie im französischen Satz die Stunde, die Minuten und die Tageszeit aus der Aufgabe. Bei einer vollen Stunde lassen Sie die Minuten weg.</p></aside>' : '')+
      '<section class="sheet"><h2>Ihre Übungsrunde</h2>'+ (types.length > 1 ? '<label for="practice-type">Was möchten Sie trainieren?</label><div><select id="practice-type">'+
        ['alle',...types].map(t => '<option value="'+t+'"'+(selected === t ? ' selected':'')+'>'+filters[t]+'</option>').join('')+'</select></div>' : '')+
      '<div class="actions">'+button('begin-practice',Math.min(6,rows.length)+' Aufgaben starten',true,'data-skill="'+m.id+'" data-type="'+selected+'"')+link('thema/'+m.id,'Erklärung lesen')+'</div></section>';
  }
  function startRound(id,type,ids) {
    const m = modules.get(id);
    const count = q => state.items[q.id]?.attempts || 0;
    const matching = m.items.filter(q => type === 'alle' || type === taskType(q));
    const ordered = shuffled(matching).sort((a,b) => count(a)-count(b));
    let selected = ids;
    if (!ids && id === 'tageszeiten') {
      const balanced = new Set();
      for (const period of shuffled(['matin','apres-midi','soir','nuit'])) {
        const candidates = ordered.filter(q => q.period === period);
        if (!candidates.length) continue;
        const preferred = balanced.size % 2 === 0 ? 'schreiben' : 'lesen';
        const first = candidates[0];
        balanced.add(candidates.find(q => count(q) === count(first) && taskType(q) === preferred) || first);
      }
      selected = [...new Set([...balanced,...ordered])].slice(0,6).map(q=>q.id);
    }
    selected ||= ordered.slice(0,6).map(q=>q.id);
    state.round = {skill:id, type, ids:selected, index:0, results:{}, raw:'', helped:false};
    save(); go('runde');
  }
  function audioBox(q,testId) {
    const played = testId ? state.drafts[testId]?.heard?.[q.id] || 0 : 0;
    return '<div class="audio-line"><button class="btn" type="button" data-audio="'+escape(q.id)+'" '+(played >= 2 ? 'disabled' : '')+
      '>Hörbeispiel abspielen</button><small data-audio-status="'+escape(q.id)+'" aria-live="polite">'+(testId ? played+' von 2 Durchgängen' : 'Beliebig oft anhören')+'</small></div>';
  }
  function answerField(q,raw,disabled=false) {
    const id = 'ans-'+q.id;
    if (q.choices) return '<fieldset class="choices" aria-describedby="prompt-'+q.id+'"><legend class="sr">Antwort auswählen</legend>'+q.choices.map((opt,i) =>
      '<label><input type="radio" data-answer="'+escape(q.id)+'" name="'+id+'" value="'+escape(opt)+'" '+(raw===String(opt)?'checked ':'')+(disabled?'disabled':'')+'>'+escape(opt)+'</label>').join('')+'</fieldset>';
    return '<label class="answer-label" for="'+id+'">Ihre Antwort</label><input class="answer-input" aria-describedby="prompt-'+q.id+'" id="'+id+'" name="'+id+'" data-answer="'+escape(q.id)+'" type="text" maxlength="200" autocomplete="off" autocapitalize="none" spellcheck="false" value="'+escape(raw)+'" '+(disabled?'readonly':'')+'>';
  }
  function question(q,raw,num,testId,locked=false) {
    return '<div class="question"><div class="prompt" id="prompt-'+q.id+'">'+(num ? num+'. ' : '')+escape(q.prompt)+'</div>'+(q.visual ? '<div class="question-visual">'+q.visual+'</div>' : '')+
      (q.audio ? audioBox(q,testId) : '')+answerField(q,raw,locked)+'</div>';
  }
  function practice() {
    const r = state.round;
    if (!r || !modules.has(r.skill) || !r.ids.every(id=>pool.has(id))) return topicList();
    const m = modules.get(r.skill);
    if (r.index >= r.ids.length) {
      const ok = r.ids.filter(id=>r.results[id]?.full && !r.results[id]?.helped).length;
      const misses = r.ids.length - ok;
      return intro('Übungsrunde abgeschlossen',m.title,'Sie haben alle Aufgaben dieser Runde bearbeitet.')+'<section class="sheet"><div class="result-big">'+ok+' von '+r.ids.length+'</div><p>Auf Anhieb und ohne Tipp richtig gelöst.</p>'+
        (misses ? '<p>'+misses+' '+(misses === 1?'Aufgabe können':'Aufgaben können')+' Sie gleich noch einmal aus dem Kopf lösen.</p>' : '<p>Prüfen Sie in einem Probetest, ob Sie das Gelernte auch in gemischten Aufgaben anwenden können.</p>')+
        '<div class="actions">'+(misses ? button('redo','Unsichere Aufgaben wiederholen',true) : '')+button('new-round','Neue Runde',!misses)+link('proben','Zu den Probetests')+link('lernstand','Mein Lernstand')+'</div></section>';
    }
    const q = pool.get(r.ids[r.index]), result = r.results[q.id];
    return '<div class="practice-width">'+intro('Übungsrunde',m.title,'')+'<div class="meta-line"><strong>Aufgabe '+(r.index+1)+' von '+r.ids.length+'</strong>'+link('thema/'+m.id,'Zur Erklärung')+'</div><progress class="meter" value="'+r.index+'" max="'+r.ids.length+'"></progress>'+
      '<section class="sheet"><form id="practice-form">'+question(q,r.raw,'',null,!!result)+(result ? '' :
      '<div class="actions"><button type="submit" class="btn primary">Antwort prüfen</button>'+ (q.tip ? button('tip','Tipp anzeigen'):'')+button('unsure','Ich weiss es noch nicht')+'</div>')+
      '</form>'+(!result && r.helped && q.tip ? '<aside class="callout">'+escape(q.tip)+'</aside>' : '')+
      (result ? '<div class="feedback '+(!result.full?'retry':'')+'" role="status"><strong>'+(result.full ? 'Richtig gelöst.' : 'Schauen Sie sich den Lösungsweg an.')+'</strong>'+(result.detail ? '<p>'+escape(result.detail)+'</p>' : '')+'<span class="answer-sample">'+escape(q.answer)+'</span><p>'+escape(q.why)+'</p>'+
        (result.practiceSkill==='tageszeiten' ? '<div class="actions">'+link('thema/tageszeiten','Tageszeiten nachschlagen')+(r.skill!=='tageszeiten'?link('ueben/tageszeiten','Tageszeiten gezielt üben'):'')+'</div>' : '')+
        (q.audio ? '<p>Sie hörten: <span lang="fr">'+escape(q.audio)+'</span></p>':'')+'</div><div class="actions">'+button('next-practice',r.index+1===r.ids.length?'Runde auswerten':'Nächste Aufgabe',true)+'</div>' : '<p id="practice-error" class="error" role="status"></p>')+'</section></div>';
  }
  function testReminder() {
    return '<aside class="callout"><strong>Merken Sie sich für den Test</strong><p>Bei Gesprächszeiten wird oft auch die Tageszeit abgefragt. Ergänzen Sie den Ausdruck, der zur Situation passt.</p>'+numberRule()+'</aside>';
  }
  function diagnosis() {
    const t = tests.get('diagnose'), draft = state.drafts.diagnose;
    return intro('Standortbestimmung','Diagnosetest','Finden Sie heraus, welche Themen Sie bereits beherrschen. Am Ende erhalten Sie einen persönlichen Übungsplan mit direkten Links zu den passenden Aufgaben.') +
      testReminder()+'<section class="sheet"><h2>So gehen Sie vor</h2><p>Planen Sie etwa 12–15 Minuten ein. Lösen Sie 18 kurze Aufgaben ohne Hilfsmittel. Für die Zahlen und Uhrzeiten nach Gehör brauchen Sie Ton. Jede Aufnahme lässt sich zweimal abspielen.</p><p>Sie können vor der Auswertung zurückblättern. Wenn Sie etwas noch nicht wissen, lassen Sie das Feld frei und gehen Sie weiter.</p>'+
      '<div class="actions">'+(draft ? link('test/diagnose','Diagnose fortsetzen',true) : button('begin-test',state.reports.diagnose?'Diagnosetest erneut starten':'Diagnosetest beginnen',true,'data-id="diagnose"'))+
      (state.reports.diagnose?link('ergebnis/diagnose','Letzten Übungsplan ansehen'):'')+'</div></section>';
  }
  function testList() {
    return intro('Prüfungsvorbereitung','Drei Probetests','Jeder Probetest hat acht Teile und dauert ungefähr 30 Minuten. Wählen Sie für Ihren nächsten Versuch einen neuen Bogen.')+
      '<section class="grid-cards">'+[...tests.values()].filter(t=>t.id!=='diagnose').map((t,i)=>'<article class="card"><span class="tag">30 Minuten · 40 Punkte</span><h2>'+t.title+'</h2><p>'+
        ['Für den ersten Durchlauf unter Prüfungsbedingungen.','Für einen zweiten Durchlauf nach dem gezielten Üben.','Für den letzten Selbstcheck vor der Lernkontrolle.'][i]+'</p><div class="actions">'+
        (state.drafts[t.id]?link('test/'+t.id,'Test fortsetzen',true):button('begin-test',state.reports[t.id]?'Bogen erneut lösen':'Probetest beginnen',true,'data-id="'+t.id+'"'))+
        (state.reports[t.id]?link('ergebnis/'+t.id,'Auswertung ansehen'):'')+'</div></article>').join('')+'</section>'+
      testReminder()+'<section class="sheet"><h2>Wie in der Lernkontrolle</h2><p>Legen Sie Ihre Unterlagen zur Seite. Spielen Sie jede Aufnahme höchstens zweimal ab. Geben Sie Zahlen in Ziffern oder Wörtern ein, lesen Sie Zeigeruhren und schreiben Sie Fahrplan- und Gesprächszeiten. Ihre Lösungen und die Übungsnote sehen Sie nach der Abgabe.</p>'+
      '<details><summary>Hörteil mit einer anderen Lehrperson durchführen</summary><p>Öffnen Sie gemeinsam einen Probetest. Die ersten beiden Teile enthalten alle französischen Ansagen. Spielen Sie jede Nummer ab, lassen Sie Schreibzeit und spielen Sie sie ein zweites Mal ab. Die begleitende Person kann am Gerät die Wiedergabe übernehmen. Für die eigentliche Lernkontrolle legt Herr Marti den Ablauf fest.</p></details></section>';
  }
  function startTest(id) {
    if (!tests.has(id)) return;
    if (!state.drafts[id]) state.drafts[id] = {version:testVersion,section:0,answers:{},heard:{},started:Date.now()};
    save(); go('test/'+id);
  }
  function testScreen(t) {
    const d = state.drafts[t.id];
    if (!d) return state.reports[t.id] ? Z.renderReport(t,state.reports[t.id]) : t.id === 'diagnose' ? diagnosis() : testList();
    const part = t.sections[d.section];
    const last = d.section === t.sections.length-1;
    const items = itemsOf(t), filled = items.filter(q=>d.answers[q.id]?.trim()).length;
    return '<div class="test-width">'+intro(t.id === 'diagnose'?'Standortbestimmung':'Prüfungssimulation',t.title,'')+
      '<div class="meta-line"><strong>Teil '+(d.section+1)+' von '+t.sections.length+'</strong><span data-counter>'+filled+' von '+items.length+' Antworten eingetragen</span></div>'+
      '<progress class="meter" value="'+(d.section+1)+'" max="'+t.sections.length+'"></progress>'+
      '<section class="sheet"><h2>'+escape(part.title)+'</h2><p>'+escape(part.brief)+'</p><div class="test-questions">'+part.items.map((q,i)=>question(q,d.answers[q.id]||'',i+1,t.id)).join('')+'</div>'+
      '<div class="actions">'+(d.section ? button('prev-section','Vorheriger Teil') : '')+button(last?'finish-test':'next-section',last?'Auswerten':'Nächster Teil',true)+
      link(t.id==='diagnose'?'diagnose':'proben','Pausieren')+'</div><div id="finish-warning" aria-live="polite"></div></section></div>';
  }
  function finish(id,confirmed) {
    const d=state.drafts[id], t=testForAttempt(id,d);
    if (!t || !d) return;
    const items=itemsOf(t), missing=items.filter(q=>!d.answers[q.id]?.trim());
    if (missing.length && !confirmed) {
      const first = t.sections.findIndex(s=>s.items.some(q=>!d.answers[q.id]?.trim()));
      const warn=document.getElementById('finish-warning');
      warn.innerHTML='<div class="callout"><strong>'+missing.length+(missing.length===1?' Antwort ist':' Antworten sind')+' noch offen.</strong><p>Leere Felder zählen als ungelöst. Sie können zurückgehen oder jetzt auswerten.</p><div class="actions">'+
        button('jump-section','Zur ersten offenen Antwort',false,'data-index="'+first+'"')+ button('confirm-finish','Mit offenen Antworten auswerten',true)+'</div></div>';
      warn.scrollIntoView({block:'nearest'}); return;
    }
    const report={version:d.version || 1,date:Date.now(),answers:{...d.answers}};
    state.reports[id]=report;
    state.history.push({id,date:report.date,score:sum(items,q=>Z.grade(q,d.answers[q.id]).score),max:total(items)});
    state.history=state.history.slice(-32);
    delete state.drafts[id];save();go('ergebnis/'+id);
  }
  function progress() {
    const completed=Object.values(state.reports);
    const recent=latest();
    const recentId=Object.keys(state.reports).find(id=>state.reports[id]===recent);
    const seen=Object.keys(state.items).filter(id=>pool.has(id));
    const misses=seen.filter(id=>state.items[id]?.needsWork);
    return intro('Persönliche Übersicht','Mein Lernstand','Hier finden Sie Ihre letzten Auswertungen und die Aufgaben, bei denen Sie noch Unterstützung brauchten.')+
      resumePanel()+(recent?'<section class="sheet"><span class="tag">Letzte Auswertung</span><h2>'+escape(tests.get(recentId).title)+'</h2><p>'+dateText(recent.date)+'</p>'+
      link('ergebnis/'+recentId,'Auswertung und Übungsplan öffnen',true)+'</section>':'<section class="callout"><strong>Ihr erster Lernstand</strong><p>Der Diagnosetest zeigt, welche Zahlen, Uhrzeiten und Tageszeiten Sie bereits sicher angeben können.</p>'+link('diagnose','Zum Diagnosetest',true)+'</section>')+
      '<section class="sheet"><h2>Meine Übungsaufgaben</h2><p>'+seen.length+' verschiedene Aufgaben bearbeitet · '+misses.length+' zum Wiederholen vorgemerkt.</p>'+
      (misses.length?'<div class="board">'+[...modules.values()].map(m=>{const count=m.items.filter(q=>state.items[q.id]?.needsWork).length;return count?'<div class="status-card"><div><strong>'+escape(m.title)+'</strong><span class="stat">'+count+' zum Wiederholen</span></div>'+
        button('review-weak','Unsichere Aufgaben üben',false,'data-skill="'+m.id+'"')+'</div>':'';}).join('')+'</div>':link('themen','Übungen auswählen'))+'</section>'+
      (completed.length?'<section class="sheet"><h2>Meine Testversuche</h2><div class="board">'+state.history.slice().reverse().map(record=>'<div class="status-card"><div><strong>'+tests.get(record.id).title+'</strong><span class="stat">'+dateText(record.date)+' · '+fmt(record.score)+' / '+record.max+' Punkte</span></div>'+
        (record.date===state.reports[record.id]?.date?link('ergebnis/'+record.id,'Auswertung öffnen'):'')+'</div>').join('')+'</div></section>':'');
  }
  function recordPractice(unsure) {
    const r=state.round, q=pool.get(r.ids[r.index]);
    if (r.results[q.id]) return;
    if (!r.raw.trim() && !unsure) {document.getElementById('practice-error').textContent='Geben Sie Ihre Antwort ein oder wählen Sie «Ich weiss es noch nicht».';return;}
    const grade=Z.grade(q,unsure?'':r.raw);
    const full=grade.score===grade.max;
    r.results[q.id]={full,helped:r.helped,practiceSkill:grade.practiceSkill,detail:grade.detail==='Richtig.' || grade.detail==='Vergleichen Sie Ihre Antwort mit der Lösung.' ? '' : grade.detail};
    const previous=state.items[q.id];
    state.items[q.id]={attempts:(previous?.attempts||0)+1,needsWork:!full||r.helped};
    save();render();
    main.querySelector('.feedback')?.scrollIntoView({block:'nearest'});
    main.querySelector('[data-do="next-practice"]')?.focus({preventScroll:true});
  }
  let activeAudio;
  function stopAudio() {
    if (activeAudio) {activeAudio.pause();activeAudio=null;}
  }
  function play(btn,review) {
    const id=review?btn.dataset.audioReview:btn.dataset.audio;
    const item=pool.get(id);
    const src=Z.audioMap?.[item?.audio];
    const testId=parts()[0]==='test' && !review ? parts()[1] : null;
    const d=state.drafts[testId];
    if (!item || d && (d.heard[id] || 0)>=2) return;
    const label=btn.parentElement.querySelector('small');
    const note=s=>{if(label) label.textContent=s;else document.getElementById('notice').textContent=s;};
    if(activeAudio) {note('Eine Aufnahme läuft. Warten Sie kurz.');return;}
    if(!src){note('Die Aufnahme fehlt. Wenden Sie sich an die Lehrperson.');return;}
    const audio=new Audio(src);activeAudio=audio;btn.disabled=true;
    const onFail=()=>{if(activeAudio!==audio)return;activeAudio=null;btn.disabled=false;note('Die Aufnahme konnte nicht starten. Prüfen Sie die Verbindung und versuchen Sie es erneut.');};
    audio.onerror=onFail;
    audio.onended=()=>{
      if(activeAudio!==audio)return;
      activeAudio=null;
      if(d){d.heard[id]=(d.heard[id]||0)+1;save();}
      btn.disabled=!!d && d.heard[id]>=2;
      note(d ? d.heard[id]+' von 2 Durchgängen' : 'Erneut abspielbar');
    };
    note('Wird abgespielt …');audio.play().catch(onFail);
  }
  function render(moveFocus=false) {
    stopAudio();
    const [page,id,filter]=parts();
    const savedAttempt = (page==='test' && state.drafts[id]) || state.reports[id];
    const mod=modules.get(id), test=testForAttempt(id,savedAttempt);
    let html,active='start';
    if (page==='themen') { html=topicList();active='themen'; }
    else if(page==='thema' && mod){ html=lesson(mod);active='themen'; }
    else if(page==='ueben' && mod){ html=practiceSetup(mod,filter);active='themen'; }
    else if(page==='runde'){html=practice();active='themen';}
    else if(page==='diagnose'){html=diagnosis();active='diagnose';}
    else if(page==='proben'){html=testList();active='proben';}
    else if(page==='test'&&test){html=testScreen(test);active=id==='diagnose'?'diagnose':'proben';}
    else if(page==='ergebnis'&&test&&state.reports[id]){html=Z.renderReport(test,state.reports[id]);active=id==='diagnose'?'diagnose':'proben';}
    else if(page==='lernstand'){html=progress();active='lernstand';}
    else html=home();
    main.innerHTML=html;
    for (const slot of main.querySelectorAll('[data-day-audio]')) {
      const key=slot.dataset.dayAudio, audio=modelSentences[key];
      if (audio && Z.audioMap[audio]) slot.innerHTML='<button type="button" class="btn model-audio" data-audio="modell-'+key+'" aria-label="Beispielsatz für '+key.slice(0,2)+':'+key.slice(2)+' Uhr anhören">Anhören</button><small aria-live="polite"></small>';
    }
    if(document.getElementById('time-result'))timeLab();
    document.querySelectorAll('.local-menu a').forEach(a=>{if(a.hash==='#'+active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
    const heading=main.querySelector('h1');
    document.title=(heading?.textContent||'Zahlen und Uhrzeiten')+' · Franz Lernatelier';
    if(moveFocus){main.focus({preventScroll:true});main.scrollIntoView({block:'start',behavior:'instant'});}
  }
  main.addEventListener('input',e=>{
    const q=e.target.dataset.answer;
    if(!q)return;
    const [page,id]=parts();
    if(page==='test'&&state.drafts[id]){
      const d=state.drafts[id];d.answers[q]=e.target.value;
      const items=itemsOf(testForAttempt(id,d));
      main.querySelector('[data-counter]').textContent=items.filter(item=>d.answers[item.id]?.trim()).length+' von '+items.length+' Antworten eingetragen';
    }else if(page==='runde'&&state.round)state.round.raw=e.target.value;
    save();
  });
  main.addEventListener('change',e=>{
    if(e.target.id==='practice-type')go('ueben/'+parts()[1]+'/'+e.target.value);
    if(e.target.id==='lab-hour'||e.target.id==='lab-minute')timeLab();
  });
  main.addEventListener('submit',e=>{
    if(e.target.id==='practice-form'){e.preventDefault();recordPractice(false);}
    if(e.target.id==='number-lab'){e.preventDefault();numberLab();}
  });
  main.addEventListener('click',e=>{
    const btn=e.target.closest('button'); if(!btn)return;
    if(btn.dataset.audio||btn.dataset.audioReview){play(btn,!!btn.dataset.audioReview);return;}
    const action=btn.dataset.do;
    if(!action)return;
    const r=state.round, [page,id]=parts(), d=state.drafts[id];
    switch(action){
      case 'begin-practice': startRound(btn.dataset.skill,btn.dataset.type);break;
      case 'new-round': if(r)startRound(r.skill,r.type);break;
      case 'redo': if(r)startRound(r.skill,r.type,r.ids.filter(key=>!r.results[key]?.full||r.results[key]?.helped));break;
      case 'review-weak': {const m=modules.get(btn.dataset.skill);startRound(m.id,'alle',m.items.filter(q=>state.items[q.id]?.needsWork).slice(0,6).map(q=>q.id));break;}
      case 'tip': if(r){r.helped=true;save();render();main.querySelector('.callout')?.scrollIntoView({block:'nearest'});}break;
      case 'unsure': recordPractice(true);break;
      case 'next-practice': if(r){r.index++;r.helped=false;r.raw='';save();render(true);}break;
      case 'begin-test':startTest(btn.dataset.id);break;
      case 'prev-section':case 'next-section':case 'jump-section':
        if(page==='test' && d){d.section=action==='jump-section'?Number(btn.dataset.index):d.section+(action==='next-section'?1:-1);save();render(true);}break;
      case 'finish-test':case 'confirm-finish':finish(id,action==='confirm-finish');break;
    }
  });
  window.addEventListener('hashchange',()=>render(true));
  render();
})();
