(() => {
  'use strict';

  const catalog = window.FRANZ_MODULES || [];
  const week = catalog.find(item => item.week === 50);
  if (!week) return;

  const main = document.getElementById('main');
  const pages = [...main.querySelectorAll('[data-page]')];
  const checks = [...main.querySelectorAll('[data-complete]')];
  const progressNote = document.getElementById('progress-note');
  const continueLink = document.getElementById('continue');
  let key = week.storageKey;
  let state = {};
  let canStore = true;

  function read(key, fallback = {}) {
    try { return JSON.parse(localStorage.getItem(key)) || {}; }
    catch { return fallback; }
  }

  function loadProgress() {
    if (key !== week.storageKey) {
      key = week.storageKey;
      state = {};
      canStore = true;
    }
    if (canStore) state = read(key, state);
  }

  function showProgress() {
    for (const input of checks) {
      input.checked = Boolean(state.missionDone?.[input.dataset.complete]);
    }
    const next = week.missionList.find(step => !state.missionDone?.[step.id]);
    const started = checks.some(input => input.checked);
    continueLink.href = '#' + (next?.anchor || 'ablage');
    continueLink.textContent = started
      ? (next ? 'Weiterarbeiten · ' + next.title : 'Abgabeanleitung öffnen')
      : 'Mit dem Projektplan starten';
    main.querySelector('atelier-lernweg')?.update?.();
    // The common roadmap reads localStorage. Keep its count truthful if storage is blocked.
    if (!canStore) {
      const count = main.querySelector('.af-roadmap-head span');
      if (count) count.textContent = 'Schritte für Ihre Projektarbeit';
    }
  }

  function showPage(moveFocus = false) {
    const hash = location.hash === '#onedrive' ? '#ablage' : location.hash;
    const target = pages.find(page => '#' + page.id === hash) || pages[0];
    for (const page of pages) page.hidden = page !== target;
    loadProgress();
    showProgress();
    progressNote.hidden = target.id === 'start' || target.id === 'sprechhilfe';
    progressNote.textContent = canStore
      ? 'Häkchen merken Ihren Arbeitsstand in diesem Browser. Geben Sie Ihr Produkt in der Teamsaufgabe «Abgabe Franzprojekt» ab.'
      : 'Die Häkchen bleiben nur während dieses Besuchs erhalten. Geben Sie Ihr Produkt in der Teamsaufgabe «Abgabe Franzprojekt» ab.';
    if (target.id === 'einstieg') {
      const previous = catalog.find(item => item.week === 49);
      const excerpt = read(previous.storageKey + ':teamplan').next;
      const note = document.getElementById('previous-task');
      note.hidden = typeof excerpt !== 'string' || !excerpt.trim();
      note.textContent = note.hidden ? '' : 'Im Plan von Woche 49 vereinbart: ' + excerpt;
    }
    if (moveFocus) {
      const heading = target.querySelector('h1');
      heading.tabIndex = -1;
      heading.focus({preventScroll:true});
      window.scrollTo({top:0, behavior:'instant'});
    }
  }

  main.addEventListener('change', event => {
    if (!event.target.matches('[data-complete]')) return;
    loadProgress();
    const id = event.target.dataset.complete;
    state = {...state, missionDone: {...state.missionDone, [id]:event.target.checked}};
    try {
      localStorage.setItem(key, JSON.stringify(state));
      canStore = true;
    } catch { canStore = false; }
    showPage();
  });

  const copy = document.getElementById('copy-plan');
  const pattern = document.getElementById('plan-pattern');
  const status = document.getElementById('copy-status');
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(pattern.textContent.trim());
      status.textContent = 'Vorlage kopiert. Fügen Sie sie in den gemeinsamen Projektplan ein und ersetzen Sie die Platzhalter.';
    } catch {
      pattern.focus();
      const range = document.createRange();
      range.selectNodeContents(pattern);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = 'Die Vorlage ist markiert. Wählen Sie «Kopieren» oder drücken Sie Strg+C und fügen Sie den Text in Ihren Projektplan ein.';
    }
  });

  document.querySelector('.skip').addEventListener('click', event => {
    event.preventDefault();
    main.focus();
  });
  window.addEventListener('hashchange', () => showPage(true));
  window.addEventListener('pageshow', () => showPage());
  window.addEventListener('storage', () => showPage());
  showPage();
})();
