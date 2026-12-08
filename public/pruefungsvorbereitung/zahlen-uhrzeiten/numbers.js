(() => {
  'use strict';

  const trainer = window.ZTRAIN;
  const small = [
    'zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf',
    'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize',
    'dix-sept', 'dix-huit', 'dix-neuf'
  ];
  const tens = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante'];
  const unique = values => [...new Set(values)];
  const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '’');

  function regularTens(ten, unit) {
    if (!unit) return ten;
    return unit === 1 ? ten + ' et un' : ten + '-' + small[unit];
  }

  function twoDigits(n, beforeMille) {
    if (n < 20) return [small[n]];
    const unit = n % 10;
    if (n < 70) return [regularTens(tens[Math.floor(n / 10)], unit)];
    if (n < 80) {
      const first = n === 71 ? 'soixante et onze' : 'soixante-' + small[n - 60];
      return [first, regularTens('septante', unit)];
    }
    const first = n === 80
      ? 'quatre-vingt' + (beforeMille ? '' : 's')
      : 'quatre-vingt-' + small[n - 80];
    return [first, regularTens(n < 90 ? 'huitante' : 'nonante', unit)];
  }

  function threeDigits(n, beforeMille) {
    if (n < 100) return twoDigits(n, beforeMille);
    const h = Math.floor(n / 100);
    const tail = n % 100;
    const prefix = h === 1 ? 'cent' : small[h] + ' cent';
    if (!tail) return [prefix + (h > 1 && !beforeMille ? 's' : '')];
    return twoDigits(tail, beforeMille).map(words => prefix + ' ' + words);
  }

  function allNumberWords(n) {
    if (!Number.isSafeInteger(n) || n < 0 || n > 1000000) return [];
    if (n === 1000000) return ['un million'];
    if (n < 1000) return threeDigits(n, false);
    const thousands = Math.floor(n / 1000);
    const rest = n % 1000;
    const heads = thousands === 1 ? ['mille'] : threeDigits(thousands, true).map(w => w + ' mille');
    if (!rest) return heads;
    const tails = threeDigits(rest, false);
    return unique(heads.flatMap(head => tails.map(tail => head + ' ' + tail)));
  }

  // The exam uses French as spoken in France. Other forms are kept for feedback only.
  function numberWords(n) {
    return allNumberWords(n).slice(0, 1);
  }

  trainer.numberWords = numberWords;
  trainer.regionalNumberWords = n => allNumberWords(n).slice(1);

  const words = n => numberWords(n)[0];
  function context(id, prompt, answer, why, extra = {}) {
    return { id, prompt, answer: String(answer), why, ...extra };
  }
  function read(id, n, why, extra = {}) {
    return context(id, 'Schreiben Sie als Ziffern: «' + words(n) + '».', n, why, extra);
  }
  function write(id, n, why, extra = {}) {
    return context(id, 'Schreiben Sie ' + fmt(n) + ' vollständig aus. Verwenden Sie die Form aus Frankreich.', words(n), why,
      { value: n, ...extra });
  }
  function table(caption, headers, rows) {
    return '<table><caption>' + caption + '</caption><thead><tr>' + headers.map(h => '<th scope="col">' + h + '</th>').join('') +
      '</tr></thead><tbody>' + rows.map(row => '<tr><th scope="row">' + row[0] + '</th>' + row.slice(1).map(c => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table>';
  }
  function selfCheck(question, solution) {
    return '<details><summary>' + question + '</summary><p>' + solution + '</p></details>';
  }

  const basis = {
    id: 'basis', title: 'Zahlen von 0 bis 69', short: '0 bis 69',
    goal: 'Sie erkennen Einer, Zehner und Zahlwörter bis 69. Sie können die Zahl hören, lesen und selbst schreiben.',
    lesson: [
      '<h3>Beginnen Sie bei den kleinen Zahlen</h3><p>Sprechen Sie die Zahlen einer Zeile laut. Decken Sie danach die rechte Spalte ab und versuchen Sie es nochmals.</p>',
      table('Die ersten zwanzig Zahlwörter', ['Ziffern', 'Auf Französisch'], [
        ['0 · 1 · 2 · 3 · 4', 'zéro · un · deux · trois · quatre'],
        ['5 · 6 · 7 · 8 · 9', 'cinq · six · sept · huit · neuf'],
        ['10 · 11 · 12 · 13', 'dix · onze · douze · treize'],
        ['14 · 15 · 16', 'quatorze · quinze · seize'],
        ['17 · 18 · 19', 'dix-sept · dix-huit · dix-neuf']
      ]),
      '<h3>Ab 20 hören Sie den Zehner zuerst</h3><p>Im Deutschen sagen Sie «vier<strong>und</strong>dreissig». Auf Französisch kommt zuerst die 30, dann die 4: <span lang="fr">trente-quatre</span>. Schreiben Sie also zuerst die 3 und dann die 4.</p>',
      table('Die Zehner von 20 bis 60', ['Zahl', 'Zehner', 'Mit Einer'], [
        ['20', 'vingt', '22 = vingt-deux'], ['30', 'trente', '34 = trente-quatre'],
        ['40', 'quarante', '45 = quarante-cinq'], ['50', 'cinquante', '57 = cinquante-sept'],
        ['60', 'soixante', '68 = soixante-huit']
      ]),
      '<h3>Wann kommt «et»?</h3><p>Bei 21, 31, 41, 51 und 61 steht vor <span lang="fr">un</span> ein <strong>et</strong>: <span lang="fr">trente et un</span>. Bei 32 verbinden Sie die Wörter direkt: <span lang="fr">trente-deux</span>. Die Schreibweise <span lang="fr">trente-et-un</span> ist ebenfalls korrekt.</p>',
      selfCheck('Selbstcheck: Wie lesen Sie 16, 60 und 61?', '<span lang="fr">seize · soixante · soixante et un.</span> 16 ist ein einzelnes Zahlwort. 61 besteht aus dem Zehner 60 und dem Einer 1.')
    ].join(''),
    items: [
      read('b01', 13, 'Treize ist das eigene Zahlwort für 13. Trente bedeutet 30.'),
      write('b02', 16, 'Die Zahlen 11 bis 16 haben eigene Namen. Das Wort für 16 lautet seize.'),
      context('b03', 'Welche Zahl passt zu «quarante»?', '40', 'Quarante bezeichnet vier Zehner. Quatorze bezeichnet 14.', { choices: ['14','40','4'] }),
      read('b04', 59, 'Cinquante = 50. Neuf = 9. Zusammen ergibt das 59.'),
      write('b05', 41, 'Der Zehner ist quarante. Vor dem Einer un steht bei 41 ein et.'),
      context('b06', 'Ergänzen Sie das fehlende Wort für 31: «trente ___ un».', 'et', 'Bei 31 verbindet et die Zahlwörter trente und un.'),
      read('b07', 19, 'Dix-neuf setzt sich aus dix (10) und neuf (9) zusammen.'),
      write('b08', 26, 'Auf Französisch steht der Zehner zuerst: vingt (20), dann six (6).'),
      context('b09', 'Am Schalter hören Sie «numéro cinquante-deux». Welche Nummer ist dran? Schreiben Sie Ziffern.', '52', 'Cinquante steht für 50. Deux ergänzt 2. Die Nummer ist 52.'),
      write('b10', 0, 'Zéro trägt einen Akzent auf dem é.'),
      context('b11', 'Welche Schreibweise bedeutet 38?', 'trente-huit', 'Der Zehner 30 heisst trente. Der Einer huit folgt direkt.', { choices: ['treize-huit', 'trente-huit', 'quarante-huit'] }),
      read('b12', 62, 'Soixante = 60, deux = 2. Setzen Sie die 6 vor die 2.'),
      write('b13', 15, 'Für 15 lernen Sie das ganze Wort quinze. Cinquante bedeutet 50.'),
      write('b14', 51, 'Cinquante et un ist 50 + 1. Vor un steht bei 51 et.'),
      context('b15', 'Welche Zahl fehlt? «dix-sept, ___, dix-neuf». Schreiben Sie das französische Zahlwort.', 'dix-huit', 'Zwischen 17 und 19 liegt 18. Ab 17 wird dix mit dem Einer verbunden.'),
      write('b16', 64, 'Soixante = 60. Quatre = 4. Setzen Sie den Einer hinter den Zehner.'),
      read('b17', 27, 'Vingt-sept bedeutet 20 + 7.'),
      context('b18', 'Ein Billet kostet «quarante-trois francs». Wie viele Franken sind das? Schreiben Sie Ziffern.', '43', 'Quarante = 40 und trois = 3. Sie hören den Zehner zuerst.'),
      write('b19', 12, 'Für 12 gibt es das eigene Wort douze. Deux bedeutet nur 2.'),
      write('b20', 33, 'Trente (30) und trois (3) ergeben trente-trois.')
    ]
  };

  const gross = {
    id: 'gross', title: 'Die Zahlen von 70 bis 100', short: '70 bis 100',
    goal: 'Sie lesen und schreiben die Zahlen 70 bis 100 mit den Zahlwörtern aus Frankreich, wie sie in dieser Lernkontrolle verlangt werden.',
    lesson: [
      '<h3>Ab 70 hilft eine kleine Rechnung</h3><p>In den Übungen, den Probetests und der Lernkontrolle arbeiten Sie mit den Zahlwörtern aus Frankreich. Beispiele sind <span lang="fr">soixante-douze</span> und <span lang="fr">quatre-vingt-dix</span>. Hören oder lesen Sie das <strong>ganze</strong> Zahlwort, bevor Sie die Ziffern eintragen.</p>',
      table('So bilden Sie die drei Zahlenfamilien', ['Zahlen', 'Bausteine', 'Beispiele'], [
        ['70–79', '60 + 10 bis 19', '70 = soixante-dix · 71 = soixante et onze · 78 = soixante-dix-huit'],
        ['80–89', '4 × 20, danach 1 bis 9', '80 = quatre-vingts · 81 = quatre-vingt-un · 85 = quatre-vingt-cinq'],
        ['90–99', '80 + 10 bis 19', '90 = quatre-vingt-dix · 91 = quatre-vingt-onze · 97 = quatre-vingt-dix-sept'],
        ['100', 'ein Hunderter', '100 = cent']
      ]),
      '<h3>Hören Sie auf das Ende</h3><p><span lang="fr">Soixante-six</span> endet auf <em>six</em> (6): 60 + 6 = <strong>66</strong>. <span lang="fr">Soixante-seize</span> endet auf <em>seize</em> (16): 60 + 16 = <strong>76</strong>. Genauso unterscheiden Sie <span lang="fr">quatre-vingt-six</span> (86) von <span lang="fr">quatre-vingt-seize</span> (96).</p>',
      '<h3>Schreiben Sie das s und das et an der richtigen Stelle</h3><p>Die glatte 80 endet auf <strong>s</strong>: <span lang="fr">quatre-vingts</span>. Sobald eine weitere Zahl folgt, fällt dieses s weg: <span lang="fr">quatre-vingt-deux</span>. 71 hat ein <strong>et</strong> (<span lang="fr">soixante et onze</span>). In <span lang="fr">quatre-vingt-un</span> (81) und <span lang="fr">quatre-vingt-onze</span> (91) folgt das letzte Wort direkt.</p>',
      '<h3>Wenn Sie Zahlwörter aus der Romandie kennen</h3><p>In der Westschweiz hören Sie auch andere Zahlwörter. Sie bezeichnen denselben Wert. <strong>Schreiben Sie im Test die Form aus der mittleren Spalte.</strong></p>',
      table('Frankreich und Romandie im Vergleich', ['Zahl', 'Im Test: Frankreich', 'In der Romandie gebräuchlich'], [
        ['70', 'soixante-dix', 'septante'],
        ['80', 'quatre-vingts', 'je nach Region: huitante oder quatre-vingts'],
        ['90', 'quatre-vingt-dix', 'nonante']
      ]),
      '<p>Beim Schreiben gelten die traditionelle und die reformierte Bindestrichschreibung: <span lang="fr">soixante et onze</span> und <span lang="fr">soixante-et-onze</span> bezeichnen beide 71.</p>',
      selfCheck('Selbstcheck: Wie viel ist «quatre-vingt-treize»?', 'Quatre-vingt steht für 80. Treize bedeutet 13. Zusammen sind das 93.')
    ].join(''),
    items: [
      read('g01', 73, 'Soixante (60) + treize (13) = 73. Trois allein wäre 3.'),
      write('g02', 80, 'Vier Zwanziger ergeben 80. An die glatte 80 kommt ein s: quatre-vingts.'),
      context('g03', 'Welche Rechnung passt zu «quatre-vingt-seize»?', '80 + 16', 'Quatre-vingt ergibt 80, seize bedeutet 16. Zusammen ergibt das 96.', {choices:['80 + 6','60 + 16','80 + 16']}),
      write('g04', 71, '60 + 11 = 71. Vor onze steht bei dieser Zahl et: soixante et onze.'),
      read('g05', 89, 'Quatre-vingt = 80 und neuf = 9. Sie erhalten 89.'),
      write('g06', 94, '80 + 14 = 94. Das Wort nach quatre-vingt ist quatorze.'),
      context('g07', 'An der Kasse hören Sie «soixante-dix-huit francs». Wie viel kostet es? Geben Sie den Betrag in Ziffern ein.', '78', 'Soixante = 60. Dix-huit ergänzt 18. Das macht 78 Franken.'),
      write('g08', 81, 'Nach quatre-vingt folgt unmittelbar un. Deshalb bleibt vingt ohne s.'),
      context('g09', 'Welche Zahl hören Sie am Ende von «soixante-dix-neuf» zusätzlich zu 60?', '19', 'Dix-neuf ist 19. 60 + 19 ergibt die ganze Zahl 79.', {choices:['9','19','90']}),
      read('g10', 92, 'Quatre-vingt ist 80. Douze ist 12. Die Summe ergibt 92.'),
      write('g11', 100, 'Einen Hunderter schreiben Sie als cent.'),
      context('g12', 'Auf Ihrem Ticket steht «place quatre-vingt-onze». Welche Platznummer ist das? Schreiben Sie Ziffern.', '91', 'Quatre-vingt ist 80. Mit onze kommen elf dazu. Ihr Platz hat die Nummer 91.'),
      write('g13', 77, '60 + 17 ergibt 77: soixante-dix-sept.'),
      read('g14', 95, 'Quatre-vingt = 80 und quinze = 15. Zusammen sind das 95.'),
      context('g15', 'Welche Form für 83 ist richtig geschrieben?', 'quatre-vingt-trois', 'Wenn nach vingt ein weiterer Zahlenteil folgt, entfällt das s.', {choices:['quatre-vingts-trois','quatre-vingt et trois','quatre-vingt-trois']}),
      write('g16', 90, 'Vier Zwanziger plus zehn ergeben 90: quatre-vingt-dix.'),
      read('g17', 76, 'Seize ist 16. Addieren Sie 60 + 16 = 76.'),
      context('g18', '«Quatre-vingt-deux personnes» stehen auf der Liste. Wie viele Personen sind das? Schreiben Sie Ziffern.', '82', 'Quatre-vingt ergibt 80. Deux ergänzt zwei Personen, also sind es insgesamt 82.'),
      write('g19', 99, '80 + 19 = 99. Dix-neuf ist der letzte Teil von quatre-vingt-dix-neuf.'),
      read('g20', 84, 'Quatre-vingt bezeichnet 80. Das letzte quatre fügt 4 hinzu.')
    ]
  };

  function blocks(n) {
    if (n < 1000) return fmt(n);
    return Math.floor(n / 1000) + ' | ' + String(n % 1000).padStart(3, '0');
  }
  function explainBlocks(n) {
    const k = Math.floor(n / 1000);
    const r = n % 1000;
    return 'Vor mille stehen ' + k + ' Tausender. ' + (r ? 'Danach hören oder lesen Sie ' + r + '.' : 'Nach mille folgt kein Zahlwort.') +
      ' Der rechte Block hat drei Stellen: ' + blocks(n) + ' = ' + fmt(n) + '.';
  }

  const milliers = {
    id: 'milliers', title: 'Grosse Zahlen bis 1’000’000', short: 'Grosse Zahlen',
    goal: 'Sie lesen und schreiben grosse Zahlen in Dreiergruppen. Sie setzen auch Nullen, die man nicht hört.',
    lesson: [
      '<h3>Zuerst die Hunderter verstehen</h3><p><span lang="fr">Cent</span> bedeutet 100, <span lang="fr">deux cents</span> bedeutet zweimal 100. Wenn Einer oder Zehner folgen, hängen Sie sie an: 304 = <span lang="fr">trois cent quatre</span>. Die Null bei den Zehnern hören Sie nicht.</p>',
      table('Hunderter vergleichen', ['Zahl', 'So setzt sie sich zusammen', 'Auf Französisch'], [
        ['100', '1 × 100', 'cent'], ['200', '2 × 100', 'deux cents'],
        ['207', '200 + 7', 'deux cent sept'], ['270', '200 + 70', 'deux cent soixante-dix']
      ]),
      '<h3>Das Wort «mille» trennt zwei Dreiergruppen</h3><p>Beispiel: <span lang="fr">quarante-deux mille sept</span>. Vor <span lang="fr">mille</span> steht <strong>42</strong>. Danach bleibt <strong>7</strong>. Schreiben Sie den rechten Block mit drei Stellen, also <strong>007</strong>. Zusammen ergibt das <strong>42’007</strong>.</p>',
      table('Dieselben Tausender, verschiedene Endungen', ['Sie hören oder lesen', 'Zwei Blöcke', 'So schreiben Sie es'], [
        ['douze mille', '12 | 000', '12’000'],
        ['douze mille cinq', '12 | 005', '12’005'],
        ['douze mille cinquante', '12 | 050', '12’050'],
        ['douze mille cinq cents', '12 | 500', '12’500'],
        ['douze mille cinq cent deux', '12 | 502', '12’502']
      ]),
      '<h3>Von Ziffern zu Wörtern</h3><ol><li>Teilen Sie von rechts nach drei Stellen: <strong>305 | 018</strong>.</li><li>Lesen Sie den linken Block: <span lang="fr">trois cent cinq</span>. Setzen Sie <span lang="fr">mille</span> dahinter.</li><li>Lesen Sie rechts nur die 18: <span lang="fr">dix-huit</span>. Das Ergebnis ist <span lang="fr">trois cent cinq mille dix-huit</span>.</li></ol>',
      '<h3>Wann bekommt «cent» ein s?</h3><p>Mehrere volle Hunderter am Ende erhalten ein <strong>s</strong>: 300 = <span lang="fr">trois cents</span>, 2’300 = <span lang="fr">deux mille trois cents</span>. Folgt noch eine Zahl oder <span lang="fr">mille</span>, entfällt es: <span lang="fr">trois cent deux</span>, <span lang="fr">trois cent mille</span>. Das Zahlwort <strong>mille</strong> hat immer dieselbe Form. 1’000 heisst einfach <span lang="fr">mille</span>.</p>',
      selfCheck('Selbstcheck: 106’080 oder 160’800 für «cent six mille quatre-vingts»?', 'Cent six = 106. Quatre-vingts = 80. Der rechte Block ist 080, also 106 | 080 = 106’080.'),
      '<h3>Der Schritt zur Million</h3><p>Zählen Sie von 999’999 um eins weiter. Jetzt brauchen Sie eine dritte Gruppe: <strong>1 | 000 | 000</strong>. Diese Zahl heisst <span lang="fr">un million</span>. Vergleichen Sie: 1’000 = <span lang="fr">mille</span> hat drei Nullen, 1’000’000 = <span lang="fr">un million</span> hat sechs. Vor <span lang="fr">million</span> sprechen und schreiben Sie das <strong>un</strong>.</p>'
    ].join(''),
    items: [
      read('m01', 402, 'Quatre cent = 400, deux = 2. Für die fehlenden Zehner setzen Sie eine 0.'),
      write('m02', 600, 'Sechs ganze Hunderter und kein weiteres Zahlwort: six cents endet auf s.'),
      read('m03', 6004, explainBlocks(6004)),
      write('m04', 203, 'Deux cent trois = 200 + 3. Vor trois bleibt cent ohne s.'),
      context('m05', 'Welche Blöcke passen zu «dix-sept mille quarante»?', '17 | 040', '17 steht vor mille. Rechts muss 40 als 040 stehen. Das ergibt 17’040.', {choices:['17 | 400','17 | 040','17 | 004']}),
      write('m06', 12008, '12 | 008: douze mille + huit. Die beiden Nullen im rechten Block werden übersprungen.'),
      read('m07', 310070, explainBlocks(310070)),
      write('m08', 20400, '20 | 400: vingt mille + quatre cents. Die vier Hunderter schliessen die Zahl ab.'),
      read('m09', 18000, explainBlocks(18000)),
      context('m10', 'Welche Zahl steht im rechten Dreierblock von «quatre-vingt-dix mille six»? Geben Sie genau drei Ziffern ein.', '006', 'Die sechs Einer kommen an die letzte Stelle: 90 | 006.', {choices:['600','060','006']}),
      write('m11', 1000, '1’000 heisst einfach mille. Für den linken Einer schreiben Sie kein eigenes Wort.'),
      read('m12', 80080, 'Vor mille steht quatre-vingt, also 80. Danach steht nochmals 80. Der rechte Block ist 080.'),
      write('m13', 70214, '70 | 214: soixante-dix mille + deux cent quatorze. Vor quatorze steht cent ohne s.'),
      context('m14', 'Welche Form passt zu 200’000?', 'deux cent mille', 'Vor mille bleibt cent ohne s. Mille bleibt als Zahlwort unverändert.', {choices:['deux cents mille','deux cent milles','deux cent mille']}),
      read('m15', 903006, explainBlocks(903006)),
      write('m16', 509031, '509 | 031: cinq cent neuf mille + trente et un.'),
      read('m17', 120304, explainBlocks(120304)),
      write('m18', 1080, 'Mille für 1’000, quatre-vingts für die glatte 80 am Schluss. Das s steht am Ende von vingt.'),
      read('m19', 407090, explainBlocks(407090)),
      write('m20', 156202, '156 | 202: cent cinquante-six mille + deux cent deux.'),
      context('m21', 'Welche Zahl lesen Sie hier? «trois mille huit cents».', '3800', '3 | 800 ergibt 3’800. Der rechte Block enthält acht Hunderter.', {choices:['3080','3008','3800']}),
      write('m22', 700000, '700 | 000: sept cent mille. Vor mille fällt das s von cents weg.'),
      read('m23', 999999, 'Beidseits von mille steht 999: 999 | 999.'),
      read('m24', 10804, explainBlocks(10804)),
      write('m25', 45000, 'Der rechte Block ist 000. Die Zahl endet beim Wort mille: quarante-cinq mille.'),
      context('m26', 'Zwischen 40’060 und 40’600: Welche Zahl entspricht «quarante mille six cents»? Schreiben Sie Ziffern.', '40600', 'Six cents bedeutet 600. «Soixante» wäre 60. Der rechte Block lautet 600.'),
      write('m27', 1000000, '1 | 000 | 000 ist eine Million. Auf Französisch schreiben Sie beide Wörter: un million.')
    ]
  };

  function dictate(id, n, why) {
    return context(id, 'Hören Sie die Zahl und schreiben Sie sie in Ziffern.', n, why, {audio: words(n)});
  }
  const hoeren = {
    id: 'hoeren', title: 'Zahlendiktat nach Gehör', short: 'Zahlen hören',
    goal: 'Sie notieren gesprochene Zahlen als Ziffern. Sie unterscheiden ähnlich klingende Zahlen und prüfen die Dreiergruppen.',
    lesson: [
      '<h3>So gehen Sie bei einem Zahlendiktat vor</h3><ol><li><strong>Beim ersten Hören:</strong> Achten Sie auf die Grösse. Hören Sie <span lang="fr">cent</span> oder <span lang="fr">mille</span>?</li><li><strong>Beim zweiten Hören:</strong> Sobald <span lang="fr">mille</span> kommt, ziehen Sie auf Ihrem Notizblatt einen Strich. Links steht die Anzahl Tausender, rechts stehen Hunderter, Zehner und Einer.</li><li><strong>Vor der Eingabe:</strong> Lesen Sie Ihre Ziffern leise zurück. Stehen rechts von der Tausendergrenze genau drei Stellen?</li></ol>',
      '<p>Beispiel: Sie hören <span lang="fr">«trente mille … dix-sept»</span>. Notieren Sie <strong>30 | 017</strong>. Die Lösung lautet <strong>30’017</strong>. Im Diktat dürfen Sie die Zahl auch ohne Tausendertrennzeichen eingeben.</p>',
      table('Diese Paare hören sich ähnlich an', ['Hören Sie auf …', 'Erstes Wort', 'Zweites Wort'], [
        ['13 oder 30', 'treize = 13', 'trente = 30'],
        ['15 oder 50', 'quinze = 15', 'cinquante = 50'],
        ['6 oder 16 nach soixante', 'soixante-six = 66', 'soixante-seize = 76'],
        ['9 oder 19 nach quatre-vingt', 'quatre-vingt-neuf = 89', 'quatre-vingt-dix-neuf = 99']
      ]),
      '<p>Für die Übungen brauchen Sie Ton. Spielen Sie die Zahl erneut ab, wenn Ihnen ein Teil entgangen ist. Nach der Kontrolle sehen Sie, wie die Zahl aufgebaut ist.</p>',
      selfCheck('Selbstcheck: Was unterscheidet «six mille seize» von «seize mille six»?', 'Im ersten Beispiel stehen 6 vor mille und 16 danach: 6 | 016 = 6’016. Im zweiten hören Sie 16 vor mille und 6 danach: 16 | 006 = 16’006.')
    ].join(''),
    items: [
      dictate('h01', 14, 'Sie hören quatorze, also 14. Quarante wäre 40.'),
      dictate('h02', 40, 'Das Wort quarante bezeichnet vier Zehner, also 40.'),
      dictate('h03', 67, 'Soixante-sept enthält 60 und 7.'),
      dictate('h04', 77, 'Nach soixante (60) hören Sie dix-sept (17). Die Summe ist 77.'),
      dictate('h05', 86, 'Quatre-vingt ergibt 80, six ergänzt 6.'),
      dictate('h06', 96, 'Am Ende hören Sie seize, also 16. 80 + 16 ergibt 96.'),
      dictate('h07', 91, 'Sie hören quatre-vingt und anschliessend onze. 80 + 11 ergibt 91.'),
      dictate('h08', 218, 'Deux cent = 200, dix-huit = 18. Das ergibt 218.'),
      dictate('h09', 708, 'Sept cent sind 700. Huit fügt 8 hinzu. Für die Zehner bleibt 0.'),
      dictate('h10', 1540, 'Nach mille hören Sie cinq cent quarante, also 540. Die Blöcke sind 1 | 540.'),
      dictate('h11', 8013, explainBlocks(8013)),
      dictate('h12', 14300, explainBlocks(14300)),
      dictate('h13', 24006, explainBlocks(24006)),
      dictate('h14', 55090, explainBlocks(55090)),
      dictate('h15', 114005, explainBlocks(114005)),
      dictate('h16', 321070, explainBlocks(321070)),
      dictate('h17', 78, 'Nach soixante hören Sie dix-huit. Die Zahl setzt sich aus 60 und 18 zusammen.'),
      dictate('h18', 840, 'Huit cent = 800, quarante = 40. Die Zahl hat null Einer.'),
      dictate('h19', 18096, explainBlocks(18096)),
      dictate('h20', 700001, explainBlocks(700001)),
      dictate('h21', 85, 'Quatre-vingt ist 80. Das letzte Wort ist cinq. 80 + 5 ergibt 85.'),
      dictate('h22', 902004, explainBlocks(902004))
    ]
  };

  const tips = {
    b01: 'Zählen Sie ab dix leise weiter, bis Sie das gesuchte Wort hören.',
    b02: 'Zählen Sie ab treize auf Französisch weiter. Das Wort kommt direkt nach quinze.',
    b03: 'Hören Sie auf die Endung: Gehört sie zu einem Zehner wie trente oder zu den Zahlen von onze bis seize?',
    b04: 'Schreiben Sie zuerst den Zehner auf und setzen Sie den Einer rechts daneben.',
    b05: 'Schreiben Sie zuerst den Zehner. Prüfen Sie dann, wie der Einer bei 21 und 31 angehängt wird.',
    b06: 'Sprechen Sie 21 und 31 langsam. Welches kurze Verbindungswort hören Sie vor un?',
    b07: 'Zerlegen Sie das Wort am Bindestrich und zählen Sie beide Teile zusammen.',
    b08: 'Zerlegen Sie 26 in Zehner und Einer. Schreiben Sie das französische Wort für den Zehner zuerst.',
    b09: 'Überspringen Sie numéro. Das nächste Wort gibt den Zehner an, das letzte den Einer.',
    b10: 'Denken Sie beim Schreiben auch an den Akzent auf dem ersten Vokal.',
    b11: 'Suchen Sie zuerst das Wort für drei Zehner. Prüfen Sie dann den Einer.',
    b12: 'Sprechen Sie die beiden Wortteile einzeln. Welcher steht für den Zehner?',
    b13: 'Zählen Sie von douze drei Schritte weiter. Für diese Zahl gibt es ein einzelnes Wort.',
    b14: 'Sprechen Sie zuerst den französischen Zehner. Vor un brauchen Sie hier ein zusätzliches Wort.',
    b15: 'Die drei Wörter beginnen gleich. Zählen Sie die Einer von sieben bis neun auf Französisch.',
    b16: 'Nennen Sie auf Französisch zuerst die sechs Zehner, dann die vier Einer.',
    b17: 'Beginnen Sie beim Zehner vingt und zählen Sie so viele Einer weiter, wie hinter dem Bindestrich stehen.',
    b18: 'Ignorieren Sie die Währung. Zerlegen Sie das Zahlwort am Bindestrich und beginnen Sie beim Zehner.',
    b19: 'Zählen Sie von dix zwei Schritte weiter. Zwischen onze und treize steht das gesuchte Zahlwort.',
    b20: 'Die beiden Ziffern sind gleich. Auf Französisch brauchen Sie ein Zehnerwort und ein Einerwort.',

    g01: 'Zerlegen Sie in soixante und treize. Wie viel müssen Sie zum ersten Teil dazuzählen?',
    g02: 'Für die Form mit quatre denken Sie an vier Zwanziger. Prüfen Sie die Endung, wenn nichts mehr folgt.',
    g03: 'Fassen Sie quatre-vingt zu einem Zehner zusammen und bestimmen Sie seize separat.',
    g04: 'Beginnen Sie bei 60 und bestimmen Sie, wie viel bis 71 fehlt. Achten Sie auf das Verbindungswort.',
    g05: 'Lesen Sie quatre-vingt als einen Block. Neuf steht für die zusätzlichen Einer.',
    g06: 'Bestimmen Sie den Abstand zwischen 80 und 94. Das französische Wort für diesen Abstand folgt auf quatre-vingt.',
    g07: 'Halten Sie nach soixante kurz an. Lesen Sie dix-huit als eine Zahl und zählen Sie diese dazu.',
    g08: 'Setzen Sie den Einer an den Ausdruck für 80. Bei der Form mit quatre-vingt ändern sich die Endung und die Verbindung.',
    g09: 'Decken Sie soixante ab. Lesen Sie den gesamten Rest als zusammengehöriges Zahlwort.',
    g10: 'Berechnen Sie zuerst viermal zwanzig. Zählen Sie dann den Wert von douze hinzu.',
    g11: 'Die Zahl beginnt eine neue Stellenwertgruppe. Überlegen Sie, welches französische Wort einen einzelnen vollen Hunderter bezeichnet.',
    g12: 'Rechnen Sie zuerst viermal zwanzig. Welche Zahl kommt mit onze hinzu?',
    g13: 'Zählen Sie von 60 bis 77. Sprechen Sie den Abstand als französisches Zahlwort.',
    g14: 'Das letzte Wort beginnt mit quin-. Vergleichen Sie es mit cinq und achten Sie auf die Endung.',
    g15: 'Prüfen Sie die Stelle unmittelbar vor trois: Steht vingt hier am Schluss einer ganzen Zahl?',
    g16: 'Sie können von vier Zwanzigern aus zählen. Welche Zahl müssen Sie für 90 noch anhängen?',
    g17: 'Achten Sie auf den Unterschied zwischen six und seize. Erst dann zählen Sie zum Zehner hinzu.',
    g18: 'Lesen Sie quatre-vingt zusammen. Welcher Einer folgt als letztes Wort?',
    g19: 'Berechnen Sie den Abstand zu 80. Achten Sie darauf, alle Teile dieses Abstands auszuschreiben.',
    g20: 'Das erste quatre gehört zu vingt. Erst das zweite quatre nennt den zusätzlichen Einer.',

    m01: 'Zeichnen Sie drei Felder für Hunderter, Zehner und Einer. Welche Stelle bleibt ohne gesprochenen Wert?',
    m02: 'Schreiben Sie die Anzahl Hunderter vor cent. Prüfen Sie, welche Endung mehrere volle Hunderter am Zahlende bekommen.',
    m03: 'Ziehen Sie bei mille einen Strich. Füllen Sie die drei Plätze rechts vom Strich vom Einer her.',
    m04: 'Nach den Hundertern kommt nur der Einer. Prüfen Sie die Endung von cent, wenn noch ein Zahlwort folgt.',
    m05: 'Im rechten Block ist die genannte Zahl ein Zehner. Welche der drei Positionen gehört zum Zehner?',
    m06: 'Trennen Sie nach den Tausendern. Lesen Sie zuerst den linken Block und rechts nur die Einerstelle.',
    m07: 'Beenden Sie den linken Block erst bei mille. Der folgende Zehner gehört in die Mitte des rechten Blocks.',
    m08: 'Lesen Sie den linken und den rechten Block getrennt. Prüfen Sie die Endung der vollen Hunderter ganz am Schluss.',
    m09: 'Welche drei Stellen müssen hinter der Tausendergruppe stehen, wenn kein Zahlwort mehr folgt?',
    m10: 'Beschriften Sie die drei Plätze mit H, Z und E. An welche Position gehört die Zahl nach mille?',
    m11: 'Denken Sie an 1’005. Wenn Sie den Einerteil cinq weglassen, bleibt das gesuchte Zahlwort.',
    m12: 'Prüfen Sie, ob rechts von mille Zehner oder Hunderter genannt werden. Lassen Sie rechts genau drei Stellen.',
    m13: 'Teilen Sie 70 | 214. Lesen Sie jeden Block für sich und verbinden Sie beide mit dem Tausenderwort.',
    m14: 'Kontrollieren Sie bei jeder angebotenen Form die Endung von cent vor mille und die Endung von mille selbst.',
    m15: 'Notieren Sie, was vor mille steht. Im rechten Block hören Sie nur Einer: Füllen Sie die leeren Plätze davor auf.',
    m16: 'Teilen Sie von rechts in Dreiergruppen. Überspringen Sie die Nullen beim Sprechen beider Blöcke.',
    m17: 'Setzen Sie den Strich direkt bei mille. Prüfen Sie rechts, ob zwischen Hunderter und Einer ein Zehner vorkommt.',
    m18: 'Lesen Sie zuerst den Tausender und danach die glatte Achtzigerzahl. Prüfen Sie die Endung des letzten Wortes.',
    m19: 'Arbeiten Sie die Zahl links bis mille vollständig ab. Bestimmen Sie rechts die Stelle des Zehners.',
    m20: 'Schreiben Sie die beiden Dreiergruppen nebeneinander. Sprechen Sie beide Hunderter mit ihren jeweiligen Zusätzen.',
    m21: 'Das letzte Wort cents gehört zur Gruppe nach mille. Welche Ziffer steht damit im Hunderterfeld?',
    m22: 'Der rechte Block ist leer. Prüfen Sie, wie cent geschrieben wird, wenn direkt das Tausenderwort folgt.',
    m23: 'Vergleichen Sie die Bausteine links und rechts von mille. Welche Gruppen wiederholen sich?',
    m24: 'Unterstreichen Sie die Hunderter und Einer nach mille. Welche Position fehlt dazwischen?',
    m25: 'Lesen Sie den linken Block als Zahl und ergänzen Sie das Tausenderwort. Prüfen Sie, ob rechts etwas hinzukommt.',
    m26: 'Vergleichen Sie six cents mit soixante. In welchem der beiden angebotenen Werte steht die 6 an der Hunderterstelle?',
    m27: 'Teilen Sie von rechts in Dreiergruppen. Die dritte Gruppe beginnt hier mit einer Eins, die im Französischen ein eigenes Wort erhält.',

    h01: 'Hören Sie auf die letzte Silbe. Gehört die Zahl zu den kleinen Zahlen zwischen zehn und zwanzig?',
    h02: 'Vergleichen Sie beim zweiten Hören den Ausklang mit trente und mit quatorze.',
    h03: 'Hören Sie nach dem Zehner genau hin: Wird ein einfacher Einer oder noch dix und ein Einer gesprochen?',
    h04: 'Warten Sie auf das Ende. Prüfen Sie, ob zum ersten Zehner mehr als zehn hinzukommen.',
    h05: 'Fassen Sie die ersten beiden Wortteile zu einem Zehner zusammen. Achten Sie auf den letzten Laut.',
    h06: 'Hören Sie nochmals nur auf den Schluss: Lautet das letzte Zahlwort six oder seize?',
    h07: 'Hören Sie auf das Ende. Un und onze ergeben nach quatre-vingt zwei verschiedene Zahlen.',
    h08: 'Notieren Sie die Anzahl Hunderter. Füllen Sie die zwei letzten Stellen mit dem Zahlwort nach cent.',
    h09: 'Zeichnen Sie Felder für Hunderter, Zehner und Einer. Welche Stelle wird beim Sprechen übersprungen?',
    h10: 'Achten Sie darauf, ob mille gleich am Anfang kommt. Danach brauchen Sie noch genau einen Dreierblock.',
    h11: 'Markieren Sie die Grenze bei mille. Prüfen Sie, ob das Zahlwort danach eine oder zwei Ziffern braucht.',
    h12: 'Hören Sie nach mille auf das Wort cent. Bleiben hinten Plätze für Zehner oder Einer frei?',
    h13: 'Achten Sie auf den einzelnen Einer nach mille und lassen Sie davor Platz für die fehlenden Stellen.',
    h14: 'Hören Sie die Tausender zuerst. In den rechten Block kommt ein Zehner, den Sie mit drei Ziffern darstellen.',
    h15: 'Die Gruppe vor mille enthält bereits einen Hunderter. Beginnen Sie den zweiten Dreierblock erst nach mille.',
    h16: 'Notieren Sie in zwei Durchgängen erst alles vor mille, dann alles danach. Füllen Sie den rechten Block auf drei Stellen auf.',
    h17: 'Hören Sie nach soixante weiter. Folgt nur huit oder hören Sie vor huit noch dix?',
    h18: 'Nach cent hören Sie ein Zehnerwort. Prüfen Sie am Ende, ob auch ein Einer genannt wurde.',
    h19: 'Nach mille hören Sie eine Form mit quatre-vingt. Hören Sie bis zum letzten Wort, bevor Sie den Zehner eintragen.',
    h20: 'Lassen Sie zwischen den grossen Tausendern und dem letzten Einer Platz für die ungesprochenen Nullen.',
    h21: 'Hören Sie nach quatre-vingt bis zum Ende. Fünf und fünfzehn klingen auf Französisch unterschiedlich.',
    h22: 'Zeichnen Sie zwei Dreiergruppen. Ordnen Sie jedes Wort der passenden Stelle vor oder nach mille zu.'
  };
  for (const module of [basis, gross, milliers, hoeren]) {
    for (const item of module.items) item.tip = tips[item.id];
    trainer.modules.push(module);
  }
})();
