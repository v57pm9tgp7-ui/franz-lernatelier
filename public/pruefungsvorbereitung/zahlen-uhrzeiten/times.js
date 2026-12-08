(() => {
  "use strict";
  const Z = window.ZTRAIN;
  const units = ["zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix", "onze", "douze", "treize", "quatorze", "quinze", "seize", "dix-sept", "dix-huit", "dix-neuf"];
  const tens = ["", "", "vingt", "trente", "quarante", "cinquante"];
  function words(value, feminine = false) {
    if (value < 20) return value === 1 && feminine ? "une" : units[value];
    const rest = value % 10;
    const ten = tens[Math.floor(value / 10)];
    if (rest === 0) return ten;
    if (rest === 1) return ten + (feminine ? " et une" : " et un");
    return ten + "-" + units[rest];
  }
  const unique = a => [...new Set(a)];
  const hourWord = h => words(h, true) + (h <= 1 ? " heure" : " heures");
  const minuteUnit = m => m === 1 ? " minute" : " minutes";
  function time24(h, m) {
    const start = [hourWord(h)];
    if (h === 0 || h === 12) start.push(h === 0 ? "minuit" : "midi");
    if (m === 0) return unique(start);
    const endings = [words(m, true), words(m, true) + minuteUnit(m)];
    if (m < 10) endings.push("zéro " + words(m, true));
    return unique(start.flatMap(s => endings.map(e => s + " " + e)));
  }
  const periodForms = {
    matin: ["du matin"],
    "apres-midi": ["de l’après-midi"],
    soir: ["du soir"],
    nuit: ["la nuit", "de la nuit"]
  };
  function period(h, context) {
    if (periodForms[context]) return periodForms[context];
    if (h < 6) return [...periodForms.matin, ...periodForms.nuit];
    if (h < 12) return periodForms.matin;
    if (h < 18) return periodForms["apres-midi"];
    if (h === 18) return [...periodForms.soir, ...periodForms["apres-midi"]];
    if (h >= 22) return [...periodForms.soir, ...periodForms.nuit];
    return periodForms.soir;
  }
  function timeTalk(h, m, context) {
    const next = m > 30;
    const base = (h + (next ? 1 : 0)) % 24;
    const special = base === 0 || base === 12;
    const starts = [special ? (base === 0 ? "minuit" : "midi") : hourWord(base % 12)];
    if (special) starts.push("douze heures");
    const forms = [];
    for (const start of starts) {
      const named = start === "midi" || start === "minuit";
      let end;
      if (!m) end = [""];
      else if (m === 15) end = [" et quart", " et un quart"];
      else if (m === 30) end = [named ? " et demi" : " et demie"];
      else if (m === 45) end = [" moins le quart", " moins un quart"];
      else if (next) end = [" moins " + words(60 - m, true), " moins " + words(60 - m, true) + minuteUnit(60 - m)];
      else end = [" " + words(m, true), " " + words(m, true) + minuteUnit(m)];
      let day = period(h, context);
      if (named) day = [""];
      else if (special) day = base === 12 ? ["de midi"] : ["du soir"];
      else if (!context && h === 17 && base === 18) day = ["de l’après-midi", "du soir"];
      for (const e of end) for (const d of day) forms.push(start + e + (d ? " " + d : ""));
    }
    return unique(forms);
  }
  const face = n => n % 12 || 12;
  function clock(h, m) {
    const top = face(h);
    const after = face(h + 1);
    const short = m === 0 ? "genau auf der " + top : "zwischen " + top + " und " + after + (m === 30 ? ", genau in der Mitte" : ", näher bei der " + (m < 30 ? top : after));
    const minuteMark = face(Math.floor(m / 5));
    const between = m % 5;
    const long = between ? between + (between === 1 ? " kleinen Strich" : " kleine Striche") + " nach der " + minuteMark : "auf der " + minuteMark;
    let art = '<circle cx="64" cy="64" r="60" fill="#fff" stroke="#1d3949" stroke-width="2"/>';
    for (let t = 0; t < 60; t++) {
      const big = t % 5 === 0;
      art += '<path transform="rotate(' + t * 6 + ' 64 64)" d="M64 7v' + (big ? 6 : 3) + '" stroke="#526476" stroke-width="' + (big ? 1.8 : 1) + '"/>';
    }
    for (let d = 1; d <= 12; d++) {
      const angle = d * Math.PI / 6;
      art += '<text x="' + (64 + 43 * Math.sin(angle)).toFixed(1) + '" y="' + (64 - 43 * Math.cos(angle)).toFixed(1) + '" fill="#172f40" text-anchor="middle" dominant-baseline="central" font-family="system-ui,sans-serif" font-size="11" font-weight="600">' + d + '</text>';
    }
    art += '<path d="M64 64V38" transform="rotate(' + (h % 12 * 30 + m / 2) + ' 64 64)" stroke="#172f40" stroke-width="5" stroke-linecap="round"/><path d="M64 64V16" transform="rotate(' + (m * 6) + ' 64 64)" stroke="#136876" stroke-width="3" stroke-linecap="round"/><circle cx="64" cy="64" r="3.7" fill="#172f40"/>';
    return '<svg viewBox="0 0 128 128" width="144" height="144" style="max-width:100%;height:auto;vertical-align:middle" role="img" aria-label="Zifferblatt. Kurzer Stundenzeiger ' + short + '. Langer Minutenzeiger ' + long + '.">' + art + '</svg>';
  }
  const digi = (h, m) => String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
  function digitalForms(h, m) {
    const mm = String(m).padStart(2, "0");
    return unique([digi(h, m), h + ":" + mm, h + "." + mm, String(h).padStart(2, "0") + "." + mm, h + "h" + mm, h + " h " + mm, String(h).padStart(2, "0") + "h" + mm]);
  }
  const row = (a, b) => '<tr><td>' + a + '</td><td lang="fr">' + b + '</td></tr>';
  const table = (headA, headB, rows) => '<table><thead><tr><th scope="col">' + headA + '</th><th scope="col">' + headB + '</th></tr></thead><tbody>' + rows.map(r => row(...r)).join('') + '</tbody></table>';
  function analogue(id, h, m, when, hint) {
    const accepted = digitalForms(h, m);
    const rem = m % 5;
    const target = face(Math.floor(m / 5));
    const minutes = rem ? "Bis zur " + target + " sind es " + (m - rem) + " Minuten. Zählen Sie noch " + rem + (rem === 1 ? " Strich" : " Striche") + " weiter." : (m ? "Der lange Zeiger zeigt auf die " + target + ". Das ergibt " + target + " × 5 = " + m + " Minuten." : "Der lange Zeiger steht auf der 12. Die Stunde beginnt.");
    return {id, prompt:"Lesen Sie die Uhr. Es ist " + when + ". Schreiben Sie die Zeit im 24-Stunden-Format (HH:MM).", visual:clock(h, m), answer:accepted[0], accept:accepted.slice(1), tip:"Welches Stundenfeld hat der kurze Zeiger zuletzt erreicht? Zählen Sie mit dem langen Zeiger die Minuten ab der 12.", why:minutes + " " + hint + " Das ergibt " + digi(h,m) + "."};
  }
  function choose(id, prompt, choices, right, why, tip) {
    return {id, prompt, choices, answer:choices[right], why, tip};
  }
  function listen(id,h,m,spoken,why) {
    const a = digitalForms(h,m);
    return {id, prompt:"Hören Sie die französische Ansage. Tragen Sie die Zeit im 24-Stunden-Format ein (HH:MM).", audio:spoken, answer:a[0], accept:a.slice(1), tip:"Hören Sie zuerst auf die Stunde und danach auf die Minuten oder die Tageszeit.", why:"Sie hören «" + spoken + "». " + why};
  }
  function write(id,h,m,context,why) {
    const a = time24(h,m);
    return {id, prompt:context + " zeigt " + digi(h,m) + ". Schreiben Sie die Fahrplanzeit auf Französisch in Wörtern.", answer:a[0], accept:a.slice(1), tip:"Übernehmen Sie die Stunde aus der digitalen Anzeige, dann folgen heure oder heures und die Minuten.", why};
  }
  function chat(id,h,m,why) {
    const a = timeTalk(h,m);
    return {id,h,m,skill:"conversation",prompt:"Sie verabreden sich für " + digi(h,m) + ". Schreiben Sie die Gesprächszeit auf Französisch mit dem passenden Viertel- oder Halbstundenausdruck und der Tageszeit. Bei midi und minuit genügt das Zeitwort mit dem Ausdruck.",answer:a[0],accept:a.slice(1),tip:m === 45 ? "Bis zur nächsten vollen Stunde fehlt eine Viertelstunde. Nennen Sie zuerst diese nächste Stunde." : (m === 30 ? "Eine halbe Stunde nach der vollen Stunde wird mit et demie ausgedrückt. Bei midi und minuit steht demi." : "Eine Viertelstunde nach der vollen Stunde heisst et quart."),why};
  }

  const horlogeLesson = '<h3>Was zeigen die zwei Zeiger?</h3><p>Der <strong>kurze Zeiger</strong> zeigt die Stunde. Steht er zwischen zwei Zahlen, nehmen Sie die Zahl, an der er zuletzt vorbeigekommen ist. Der <strong>lange Zeiger</strong> zeigt die Minuten. Oben bei der 12 beginnt jede Stunde mit 00 Minuten.</p><p>Zählen Sie die grossen Striche in Fünferschritten. Die 1 bedeutet 05, die 2 bedeutet 10, die 3 bedeutet 15. Zwischen zwei Zahlen liegen fünf Minuten. Jeder kleine Strich zählt eine Minute.</p><h3>Lesen Sie diese Uhr Schritt für Schritt</h3>' + clock(16,37) + '<ol><li>Der kurze Zeiger steht zwischen 4 und 5. Die letzte volle Stunde war 4.</li><li>Der lange Zeiger steht zwei kleine Striche nach der 7. Rechnen Sie 7 × 5 + 2 = 37 Minuten.</li><li>Es ist <strong>Nachmittag</strong>. 4 + 12 = 16. Schreiben Sie <strong>16:37</strong>. Am frühen Morgen wäre es 04:37.</li></ol><h3>Mitternacht und Mittag</h3><p>Kurz nach Mitternacht zeigt der kurze Zeiger auf die 12 oder steht kurz danach. Digital beginnt diese Stunde mit <strong>00</strong>. Mittags steht bei gleicher Zeigerstellung <strong>12</strong>. Die Minuten bleiben beim Umrechnen gleich.</p>' + table("Angabe", "24-Stunden-Format", [["halb eins nachts", "00:30"],["halb eins mittags", "12:30"],["sieben Uhr abends", "19:00"]]);
  const horaireLesson = '<h3>Eine Zeit wie im Fahrplan sagen</h3><p>Lesen Sie von links nach rechts. Bei <strong>18:24</strong> kommt zuerst die Stunde <span lang="fr">dix-huit</span>, dann <span lang="fr">heures</span>, dann die Minuten <span lang="fr">vingt-quatre</span>. Zusammen ergibt das <strong lang="fr">dix-huit heures vingt-quatre</strong>. Die Stunden 13 bis 23 bleiben im Fahrplan erhalten.</p>' + table("Anzeige", "So sagen Sie es", [["01:08","une heure huit"],["13:05","treize heures cinq"],["18:24","dix-huit heures vingt-quatre"],["21:00","vingt et une heures"]]) + '<p><span lang="fr">Heure</span> ist weiblich. Es heisst <strong lang="fr">une heure</strong> und <strong lang="fr">vingt et une heures</strong>. Bei einer vollen Stunde lassen Sie die Minuten weg. Die Null in 05 müssen Sie beim Sprechen nicht mitlesen.</p><h3>Zwei kurze Zeitwörter</h3>' + table("Zeitpunkt", "Französisch", [["12:00 · Mittag","midi"],["00:00 · Mitternacht","minuit"],["00:06 · sechs Minuten nach Mitternacht","minuit six / zéro heure six"]]) + '<h3>Vom Hören zur digitalen Zeit</h3><p>Hören Sie zuerst die Stunde bis <span lang="fr">heure(s)</span> und dann die Minuten. <span lang="fr">Quatorze heures neuf</span> ergibt 14 und 9. Schreiben Sie die Minuten zweistellig, also <strong>14:09</strong>. Bei <span lang="fr">du soir</span> wandeln Sie die gehörte Alltagsstunde in die Abendstunde um. Aus <span lang="fr">sept heures et demie du soir</span> wird <strong>19:30</strong>.</p>';
  const conversationLesson = '<h3>Im Gespräch eine Zeit vereinbaren</h3><p>Für <strong>20:15</strong> sagt eine Freundin <strong lang="fr">huit heures et quart du soir</strong>. Sie nennt die Stunde auf der Zwölfstundenuhr, den Ausdruck für die Minuten und die Tageszeit.</p>' + table("Ausgangspunkt", "Gesprächszeit", [["09:15 · Viertel nach neun","neuf heures et quart du matin"],["14:30 · halb drei","deux heures et demie de l’après-midi"],["20:45 · Viertel vor neun","neuf heures moins le quart du soir"]]) + '<h3>Wohin gehört die halbe Stunde?</h3><p>«Halb drei» bedeutet auf Deutsch eine halbe Stunde <em>vor</em> drei. Auf Französisch zählen Sie von der letzten vollen Stunde aus. 14:30 ist zwei Uhr <em>und eine halbe Stunde</em>, also <strong lang="fr">deux heures et demie</strong>. <span lang="fr">Heure</span> ist weiblich, deshalb endet <span lang="fr">demie</span> auf <strong>e</strong>.</p><h3>Bei :45 rücken Sie eine Stunde vor</h3><p>Um 16:45 fehlen 15 Minuten bis 17:00. Beginnen Sie mit fünf Uhr, ziehen Sie das Viertel ab und ergänzen Sie den Nachmittag. So entsteht <strong lang="fr">cinq heures moins le quart de l’après-midi</strong>. Bei :15 und :30 bleiben Sie bei der angezeigten Stunde.</p>' + table("Tageszeit", "Französisch", [["am Morgen","du matin"],["am Nachmittag","de l’après-midi"],["am Abend","du soir"],["in der Nacht","la nuit"]]) + '<p>Bei einer Uhrzeit nach Mitternacht hilft der Zusammenhang. Beim Erzählen von einer Nachtschicht passt etwa <span lang="fr">trois heures la nuit</span>. Als neutrale Zeitangabe ist <span lang="fr">trois heures du matin</span> ebenfalls gebräuchlich. Verlangt die Aufgabe ausdrücklich den Ausdruck für «in der Nacht», wählen Sie <span lang="fr">la nuit</span>.</p><p>Um zwölf gibt es die Wörter <span lang="fr">midi</span> und <span lang="fr">minuit</span>. Sie geben die Tageszeit bereits an. 12:30 heisst <strong lang="fr">midi et demi</strong>, 00:30 heisst <strong lang="fr">minuit et demi</strong>. Beide Wörter sind männlich, deshalb schreiben Sie hier <span lang="fr">demi</span> ohne Schluss-e.</p>';

  const horloge = [
    analogue("clk-1",7,5,"Morgen","Am Morgen bleibt die letzte volle Stunde 7."),
    analogue("clk-2",15,20,"Nachmittag","Am Nachmittag wird aus 3 Uhr die Stunde 15."),
    analogue("clk-3",22,50,"später Abend","Der kurze Zeiger nähert sich der 11. Er ist noch im Stundenfeld 10, also bei 22 Uhr."),
    analogue("clk-4",0,35,"kurz nach Mitternacht","Die Stunde direkt nach Mitternacht beginnt mit 00."),
    analogue("clk-5",12,25,"Mittagszeit","Die Stunde direkt nach Mittag beginnt mit 12."),
    analogue("clk-6",9,40,"Vormittag","Der kurze Zeiger ist an der 9 vorbei, hat die 10 aber noch nicht erreicht."),
    analogue("clk-7",17,10,"später Nachmittag","Zum Stundenwert 5 kommen am Nachmittag 12 Stunden hinzu."),
    analogue("clk-8",21,0,"Abend","Neun Uhr am Abend entspricht 21 Uhr."),
    analogue("clk-9",3,55,"Nacht","Der kurze Zeiger ist fast bei 4. Die letzte volle Stunde war 3."),
    analogue("clk-10",13,15,"früher Nachmittag","Eine Stunde nach Mittag zeigt die digitale Uhr 13."),
    analogue("clk-11",6,32,"früher Morgen","Der kurze Zeiger ist im Feld nach 6."),
    analogue("clk-12",16,48,"Nachmittag","Die letzte volle Stunde war vier am Nachmittag, also 16."),
    analogue("clk-13",19,2,"Abend","Sieben Uhr abends wird als 19 Uhr geschrieben."),
    analogue("clk-14",23,58,"kurz vor Mitternacht","Es ist noch vor Mitternacht. Elf Uhr nachts entspricht 23 Uhr."),
    analogue("clk-15",11,29,"Vormittag","Kurz vor halb zwölf ist die letzte volle Stunde noch 11."),
    choose("clk-16","Der lange Zeiger steht auf der 8. Wie viele Minuten sind seit der vollen Stunde vergangen?",["08","20","40","48"],2,"Von der 12 aus zählen Sie acht grosse Schritte à fünf Minuten. 8 × 5 = 40.","Zählen Sie in Fünferschritten."),
    choose("clk-17","Die Zeiger zeigen 12:10. Welche Digitalzeit passt zu «zehn Minuten nach Mitternacht»?",["00:10","12:10","22:10","00:50"],0,"Nach Mitternacht beginnt die digitale Stunde mit 00. Zehn Minuten bleiben 10.","Mittag ist 12 Uhr, Mitternacht ist 00 Uhr."),
    choose("clk-18","Der kurze Zeiger steht kurz vor der 6, der lange Zeiger auf der 11. Es ist Nachmittag. Wie spät ist es?",["18:11","17:11","18:55","17:55"],3,"Die 6 ist noch nicht erreicht. Es ist fünf Uhr nachmittags, also 17 Uhr. Die 11 auf dem Minutenring bedeutet 55.","Welche volle Stunde liegt bereits hinter dem kurzen Zeiger?")
  ];
  const horaire = [
    write("hora-1",16,18,"Die Abfahrtstafel","16 bleibt seize. 18 Minuten heisst dix-huit. Setzen Sie heures zwischen die beiden Zahlen."),
    write("hora-2",1,5,"Der Nachtfahrplan","Bei 1 Uhr schreiben Sie une heure im Singular. 05 Minuten werden als cinq gesprochen."),
    write("hora-3",21,12,"Das Kinoprogramm","Heure ist weiblich. Deshalb beginnt 21 Uhr mit vingt et une heures. Darauf folgt douze."),
    write("hora-4",14,39,"Die Anzeigetafel","14 Uhr heisst quatorze heures, 39 Minuten heisst trente-neuf."),
    write("hora-5",19,7,"Die Abfahrtsanzeige","Beim Ausschreiben der Minuten genügt sept. Der Stundenwert 19 bleibt dix-neuf."),
    write("hora-6",22,56,"Der Busfahrplan","22 wird zu vingt-deux. Auf heures folgen die 56 Minuten als cinquante-six."),
    write("hora-7",13,0,"Der Zeitplan","Bei einer vollen Stunde genügt die Zahl mit heures. 13 heisst treize."),
    write("hora-8",15,42,"Der Reiseplan","Für die Fahrplanzeit behalten Sie quinze. 42 Minuten werden quarante-deux geschrieben."),
    write("hora-9",20,14,"Der Zugfahrplan","20 Uhr heisst vingt heures. Schreiben Sie danach quatorze für die Minuten."),
    write("hora-10",10,2,"Die Bahnhofsuhr","10 Uhr heisst dix heures, dann folgen die zwei Minuten als deux."),
    {id:"hora-11",prompt:"Es ist genau Mittag. Schreiben Sie das französische Zeitwort für 12:00.",answer:"midi",tip:"Das Wort beginnt mit mi- und hat vier Buchstaben.",why:"Midi bedeutet Mittag. Um Mitternacht verwendet man das längere Wort minuit."},
    {id:"hora-12",prompt:"Es ist genau Mitternacht. Welches einzelne französische Wort bedeutet 00:00?",answer:"minuit",tip:"Im Wort für Mitternacht steckt das französische Wort für Nacht.",why:"Minuit bezeichnet den Übergang zum nächsten Tag. Nuit bedeutet Nacht."},
    listen("hora-13",13,19,"Treize heures dix-neuf.","Treize gibt die Stunde 13 an, dix-neuf sind 19 Minuten."),
    listen("hora-14",18,4,"Dix-huit heures quatre.","Dix-huit steht für 18 Uhr. Schreiben Sie quatre bei den Minuten zweistellig als 04."),
    listen("hora-15",20,30,"Huit heures et demie du soir.","Huit heures du soir bedeutet 20 Uhr. Et demie fügt 30 Minuten hinzu."),
    listen("hora-16",0,7,"Minuit sept.","Minuit ist 00 Uhr. Sept liefert die Minuten 07."),
    listen("hora-17",14,45,"Trois heures moins le quart de l’après-midi.","Trois heures de l’après-midi ist 15:00. Gehen Sie eine Viertelstunde zurück auf 14:45."),
    listen("hora-18",9,15,"Neuf heures et quart du matin.","Die Stunde ist neun am Morgen, et quart bedeutet 15 Minuten nach neun."),
    listen("hora-19",23,38,"Vingt-trois heures trente-huit.","Vingt-trois nennt die späte Stunde 23. Trente-huit sind 38 Minuten."),
    listen("hora-20",12,30,"Midi et demi.","Midi bedeutet Mittag. Eine halbe Stunde danach ist 12:30."),
    choose("hora-21","Welche französische Uhrzeit gehört zu einer Fahrplananzeige mit 21:06?",["neuf heures six du matin","vingt et une heures six","vingt et un heures six","vingt heures seize"],1,"Heure ist weiblich, deshalb vingt et une heures. Nach der Stunde folgen die sechs Minuten.","Achten Sie auf das Geschlecht von heure und auf die vollständige 24-Stunden-Angabe.")
  ];
  const conversation = [
    chat("conv-1",7,15,"Sie bleiben bei sieben Uhr. Das Viertel danach heisst et quart, der Morgen du matin."),
    chat("conv-2",14,30,"14 Uhr ist zwei Uhr am Nachmittag. Auf deux heures folgt et demie."),
    chat("conv-3",20,45,"Die nächste volle Stunde ist 21 Uhr, also neun Uhr abends. Ziehen Sie eine Viertelstunde mit moins le quart ab."),
    chat("conv-4",13,15,"13 Uhr ist une heure. Für 15 Minuten nach der vollen Stunde steht et quart. Die Tageszeit ist de l’après-midi."),
    chat("conv-5",19,30,"19 Uhr ist sieben Uhr am Abend. Schreiben Sie et demie mit Schluss-e zu heures."),
    chat("conv-6",8,45,"Bis neun Uhr fehlen 15 Minuten. Schreiben Sie neuf heures moins le quart und ergänzen Sie den Morgen."),
    chat("conv-7",16,15,"16 Uhr entspricht vier Uhr nachmittags. Bei :15 bleibt die Stunde vier."),
    chat("conv-8",5,30,"Halb sechs ist auf Französisch fünf Uhr und eine halbe Stunde. Am frühen Morgen gilt du matin."),
    chat("conv-9",13,45,"Sie zählen zur nächsten Stunde 14 Uhr. Diese heisst im Gespräch deux heures de l’après-midi."),
    chat("conv-10",21,15,"21 Uhr entspricht neun Uhr am Abend. Das Viertel folgt als et quart."),
    chat("conv-11",12,30,"Midi bezeichnet bereits die Tageszeit. Midi ist männlich, deshalb schreiben Sie demi ohne Schluss-e."),
    chat("conv-12",23,45,"Die nächste volle Stunde ist Mitternacht. Eine Viertelstunde davor heisst minuit moins le quart."),
    chat("conv-13",0,15,"Eine Viertelstunde nach Mitternacht heisst minuit et quart."),
    chat("conv-14",11,45,"Die nächste Stunde ist Mittag. Sie sagen midi moins le quart."),
    chat("conv-15",1,30,"Bei einer Stunde steht une heure. Eine halbe Stunde danach heisst et demie."),
    choose("conv-16","Sie hören «six heures moins le quart du soir». Welche Uhrzeit passt?",["17:45","18:15","18:45","05:45"],0,"Die volle Stunde in diesem Ausdruck ist 18 Uhr. Eine Viertelstunde davor ist 17:45.","Moins bedeutet minus. Ziehen Sie 15 Minuten von sechs Uhr abends ab."),
    choose("conv-17","Eine Kollegin kommt «à trois heures et demie de l’après-midi». Wann treffen Sie sie?",["14:30","03:30","15:30","15:15"],2,"Trois heures ist am Nachmittag 15 Uhr, et demie bedeutet 30 Minuten danach.","Die genannte Stunde bei et demie steht bereits auf der richtigen Seite der halben Stunde."),
    choose("conv-18","Welche Form passt in die Lücke? «Il est une heure et … du matin.»",["demi","demie","demies","demis"],1,"Heure ist weiblich. Bei einer halben Stunde steht et demie mit Schluss-e, auch nach mehreren heures.","Vergleichen Sie une heure et demie und midi et demi.")
  ];
  Object.assign(Z,{clock,time24,timeTalk});
  Z.modules.push(
    {id:"horloge",title:"Analoge Uhren lesen",short:"Zeiger & Tageszeit",goal:"Sie lesen Stunden und Minuten an den Zeigern ab und tragen die passende 24-Stunden-Zeit ein.",lesson:horlogeLesson,items:horloge},
    {id:"horaire",title:"Fahrplan- und Hörzeiten",short:"Fahrplan & Hörzeiten",goal:"Sie schreiben digitale Zeiten auf Französisch aus und verwandeln gehörte Zeiten in HH:MM.",lesson:horaireLesson,items:horaire},
    {id:"conversation",title:"Uhrzeiten im Gespräch",short:"Viertel & halb",goal:"Sie sagen Viertel- und Halbstunden mit der richtigen Stunde und Tageszeit.",lesson:conversationLesson,items:conversation}
  );
})();
