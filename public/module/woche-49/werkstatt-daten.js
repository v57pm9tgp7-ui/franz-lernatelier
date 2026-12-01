/* Fields are also the headings in the team's portable, readable text plan. */
window.ProjectWorkshop = (() => {
  'use strict';
  const fields = {
    team: 'Unser Team', title: 'Unser Titel', idea: 'Unsere Startidee', ownIdea: 'Unsere eigene Idee',
    format: 'Unser Format', start: 'So beginnt die Geschichte', change: 'Das passiert oder verändert sich',
    ending: 'So endet unser Beitrag', roleA: 'Rolle und Aufgabe von A', roleB: 'Rolle und Aufgabe von B',
    props: 'Material am Platz', dialogue: 'Unser französischer Dialog mit A und B',
    words: 'Unsere fünf bekannten Verben und zwei Zeitangaben', questionsChecked: 'Zwei Fragen und Antworten geprüft',
    spoken: 'Beide Rollen geprobt', check1Note: 'Tipp von Herrn Marti', check1Done: 'Erstes Gespräch festgehalten',
    sample: 'Unser erster Ausschnitt', place: 'Ablage der Probe', feedback: 'Rückmeldung vom Nachbarteam',
    check2Note: 'Vereinbarte Verbesserung mit Herrn Marti', check2Done: 'Zweites Gespräch festgehalten',
    improved: 'Das haben wir verbessert', next: 'Unser nächster konkreter Schritt', secured: 'Plan und Probe wiedergefunden'
  };
  const booleanFields = new Set(['spoken', 'questionsChecked', 'check1Done', 'check2Done', 'secured']);
  const formats = window.W48Formats;
  const ideas = window.W48Projects;
  const legacyFormats = {'Mini-Film':'film', 'Mini-Hörspiel':'hoerspiel'};
  const findFormat = value => formats.find(f => f.id === value || f.name === value || f.id === legacyFormats[value]);
  const findIdea = value => ideas.find(i => i.id === value || i.titleDe === value);
  const formatLabel = value => findFormat(value)?.name || value || '';
  const ideaLabel = value => value === 'own' ? 'Eigene Idee' : findIdea(value)?.titleDe || value || '';
  const fileTitle = 'Franz Lernatelier · Projektplan Woche 49';

  function cleanPlan(raw = {}) {
    const plan = {};
    for (const key of Object.keys(fields)) {
      const value = raw?.[key];
      if (booleanFields.has(key)) {
        if (value === true || value === 'Ja') plan[key] = true;
      } else if (typeof value === 'string' && value.trim()) {
        plan[key] = value.slice(0, 16000);
      }
    }
    if (plan.format) plan.format = findFormat(plan.format)?.id || plan.format;
    if (plan.idea) {
      const known = findIdea(plan.idea);
      if (known) plan.idea = known.id;
      else if (['Eigene Idee', 'Unsere eigene Idee', 'own'].includes(plan.idea)) plan.idea = 'own';
      else { plan.ownIdea ||= plan.idea; plan.idea = 'own'; }
    }
    return plan;
  }

  function displayValue(plan, key) {
    if (booleanFields.has(key)) return plan[key] ? 'Ja' : 'Offen';
    if (key === 'format') return formatLabel(plan.format);
    if (key === 'idea') return ideaLabel(plan.idea);
    return plan[key] || '';
  }

  function exportText(plan) {
    return [fileTitle, ...Object.entries(fields).map(([key, label]) => '## ' + label + '\n' + displayValue(plan, key)
      .split('\n').map(line => /^(?:\\|## )/.test(line) ? '\\' + line : line).join('\n'))].join('\n\n') + '\n';
  }

  // Both formats support multiline dialogue. W48 separated its fields with bare German headings.
  function readPlanFile(text) {
    const source = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').trim();
    const [title, ...lines] = source.split('\n');
    const previous = title === 'Französisch Woche 48 – Unser Projektplan';
    if (!previous && title !== fileTitle) throw Error('Bitte wählen Sie eine Textdatei, die mit «Projektplan sichern» in Woche 48 oder 49 gespeichert wurde.');
    const labels = new Map(Object.entries(fields).map(([key, label]) => [label, key]));
    const record = {};
    let active = '', buffer = [];
    function finish() { if (active) record[active] = buffer.join('\n').trim(); buffer = []; }
    for (const line of lines) {
      if (previous && /^(Format|Idee): /.test(line)) {
        finish(); active = '';
        record[line.startsWith('Format:') ? 'format' : 'idea'] = line.slice(line.indexOf(':') + 1).trim();
        continue;
      }
      const label = previous ? line : line.startsWith('## ') ? line.slice(3) : '';
      if (labels.has(label)) { finish(); active = labels.get(label); }
      else if (active) buffer.push(!previous && line.startsWith('\\') ? line.slice(1) : line);
    }
    finish();
    const plan = cleanPlan(record);
    if (!Object.keys(plan).length) throw Error('Diese Datei enthält noch keine Einträge. Öffnen Sie eine ausgefüllte Fassung oder beginnen Sie direkt mit dem Plan.');
    return plan;
  }

  function turns(text = '') {
    return text.split(/\n/).flatMap(line => {
      const match = line.match(/^\s*([AB])\s*[:·–—-]\s*(\S.*)$/i);
      return match && !/^[.\s…]+$/.test(match[2]) ? [{role:match[1].toUpperCase(), text:match[2].trim()}] : [];
    });
  }

  const production = {
    film: ['Stellen Sie das Handy fest hin. Legen Sie einen Ort für die Szene fest und prüfen Sie, ob beide zu hören sind.', 'Spielen Sie die erste Begegnung in einer Einstellung. Hören Sie die 20–30 Sekunden anschliessend gemeinsam an.', 'Eine spielbare Szene mit beiden Stimmen und einem erkennbaren Anlass für das Gespräch.'],
    vlog: ['Wählen Sie einen Ort oder Gegenstand, den A zeigt. B bereitet eine echte Rückfrage dazu vor.', 'Filmen Sie Begrüssung, eine Beobachtung und die Antwort. Tauschen Sie innerhalb der Szene die Gesprächsführung.', 'Ein kurzer Vlog-Ausschnitt, in dem beide aufeinander reagieren.'],
    spot: ['Legen Sie Ihren Gegenstand bereit. A nennt ein Problem, B führt eine Funktion vor.', 'Drehen Sie Frage, Vorführung und Reaktion am Stück. Hört man, warum das Produkt helfen soll?', 'Eine kurze Vorführung mit einer hörbaren Reaktion der zweiten Person.'],
    hoerspiel: ['Vereinbaren Sie einen Ort und ein Geräusch, das in die Szene führt. Sprechen Sie den Anfang zuerst einmal ohne Geräusch.', 'Nehmen Sie den Dialog auf. Spielen Sie ihn mit geschlossenen Augen ab. Woran hört man, wo die Szene spielt?', 'Ein verständlicher Audioausschnitt mit zwei unterscheidbaren Stimmen.'],
    podcast: ['A stellt eine offene Frage. B antwortet mit einem konkreten Beispiel. A fragt zu einem Detail nach.', 'Setzen Sie sich gleich weit vom Mikrofon entfernt. Nehmen Sie Frage, Antwort und Rückfrage auf und hören Sie den Übergang.', 'Ein Gesprächsausschnitt, in dem die Rückfrage aus der Antwort entsteht.'],
    fotostory: ['Skizzieren Sie sechs mögliche Fotomotive mit je einem Stichwort. Fotografieren Sie die ersten zwei.', 'Legen Sie die beiden Fotos in der passenden Reihenfolge nebeneinander. Sprechen Sie die ersten Dialogzeilen zu den Bildern.', 'Zwei eigene Fotos und ein gesprochener Ausschnitt, der beide Bilder verbindet.'],
    comic: ['Teilen Sie das Blatt oder die Folie in sechs Felder. Skizzieren Sie die ersten beiden mit einfachen Figuren und je einer Sprechblase.', 'Sprechen Sie die Szene zu den zwei Feldern. Prüfen Sie, ob man erkennt, welche Figur zur Stimme gehört.', 'Zwei lesbare Panels mit Sprechblasen und zwei hörbaren Rollen.'],
    chatstory: ['Legen Sie zwei Ansichten mit erfundenen Namen an. A schreibt links, B rechts. In der zweiten Ansicht reagiert B auf etwas aus der ersten.', 'Sprechen Sie die Nachrichten passend zu den Ansichten. Halten Sie beim Wechsel kurz inne, damit man folgen kann.', 'Zwei Chatansichten mit einem verständlichen gesprochenen Wechsel.'],
    stopmotion: ['Stellen Sie zwei Gegenstände vor einen ruhigen Hintergrund. Stützen Sie das Handy ab und testen Sie eine Bewegung mit drei Fotos.', 'Zeigen Sie die Bildfolge und sprechen Sie dazu die erste Szene. Testen Sie, wann welche Figur zu Wort kommt.', 'Drei Testfotos einer Bewegung und ein erster Dialog mit beiden Stimmen.']
  };

  const language = [
    {title:'Ins Gespräch kommen', lines:[['Tu viens avec moi samedi ?', 'Kommst du am Samstag mit mir?', 'Oui, je viens. On va où ?', 'Ja, ich komme. Wohin gehen wir?'], ['Je peux te poser une question ?', 'Darf ich dir eine Frage stellen?', 'Oui, bien sûr. Je t’écoute.', 'Ja, klar. Ich höre dir zu.']]},
    {title:'Eine Frage stellen und reagieren', lines:[['Tu veux faire quoi ?', 'Was möchtest du machen?', 'Je veux aller au concert. Et toi ?', 'Ich möchte ans Konzert gehen. Und du?'], ['Qu’est-ce que tu préfères ?', 'Was ist dir lieber?', 'Je préfère le train parce que c’est plus rapide.', 'Mir ist der Zug lieber, weil er schneller ist.']]},
    {title:'Ein Missverständnis klären', lines:[['Tu veux dire samedi ou dimanche ?', 'Meinst du Samstag oder Sonntag?', 'Dimanche. Regarde la date sur le billet.', 'Sonntag. Schau aufs Datum auf dem Ticket.'], ['Je ne comprends pas. Tu peux répéter ?', 'Ich verstehe nicht. Kannst du das wiederholen?', 'Oui. On a un seul billet pour deux personnes.', 'Ja. Wir haben nur ein Ticket für zwei Personen.']]},
    {title:'Zeit und Ort vereinbaren', lines:[['À quelle heure est-ce qu’on se retrouve ?', 'Um wie viel Uhr treffen wir uns?', 'À cinq heures, devant la gare.', 'Um fünf Uhr vor dem Bahnhof.'], ['Tu es libre vendredi soir ?', 'Hast du am Freitagabend Zeit?', 'Non, mais je suis libre samedi matin.', 'Nein, aber am Samstagmorgen habe ich Zeit.']]},
    {title:'Einen Schluss finden', lines:[['Alors, qu’est-ce qu’on fait ?', 'Was machen wir also?', 'On prend le prochain train.', 'Wir nehmen den nächsten Zug.'], ['Ça te va ?', 'Passt dir das?', 'Oui, ça marche. À dimanche !', 'Ja, das klappt. Bis Sonntag!']]}
  ];

  return {fields, booleanFields, formats, ideas, findIdea, findFormat, ideaLabel, formatLabel, cleanPlan, displayValue, exportText, readPlanFile, turns, production, language};
})();
