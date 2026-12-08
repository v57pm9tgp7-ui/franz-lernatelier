(() => {
  "use strict";
  const z = window.ZTRAIN;

  const unique = values => [...new Set(values)];
  const groupNumber = value => String(value).replace(/\B(?=(\d{3})+(?!\d))/g, "’");
  const two = value => String(value).padStart(2, "0");
  const digital = (h, m) => two(h) + ":" + two(m);
  const level = value => value < 70 ? "basis" : value <= 100 ? "gross" : "milliers";

  function dayPart(h) {
    if (h < 5) return "in der Nacht";
    if (h < 12) return "am Morgen";
    if (h < 18) return "am Nachmittag";
    return "am Abend";
  }

  function digitForms(value) {
    const grouped = groupNumber(value);
    return unique([String(value), grouped, grouped.replaceAll("’", "'"), grouped.replaceAll("’", " ")]);
  }

  function digitalForms(h, m) {
    return unique([digital(h, m), h + ":" + two(m), two(h) + "." + two(m), h + "." + two(m),
      h + " h " + two(m), two(h) + " h " + two(m), h + "h" + two(m)]);
  }

  function numberReason(value) {
    const pieces = [];
    const thousands = Math.floor(value / 1000) * 1000;
    const hundreds = Math.floor((value % 1000) / 100) * 100;
    const remainder = value % 100;
    if (thousands) pieces.push(groupNumber(thousands));
    if (hundreds) pieces.push(String(hundreds));
    if (remainder || value === 0) pieces.push(String(remainder));
    if (pieces.length > 1) return "Lesen Sie die Gruppen getrennt. " + pieces.join(" + ") + " ergibt " + groupNumber(value) + ".";
    if (value >= 90 && value < 100) return "Quatre-vingt steht für 80. Hinzu kommen " + (value - 80) + ".";
    if (value >= 80 && value < 90) return "Quatre-vingts steht für vier Zwanziger, also 80. Sobald noch eine Einheit folgt, fällt das s von vingt weg.";
    if (value >= 70 && value < 80) return "Von soixante (60) aus zählen Sie mit zehn bis neunzehn weiter. " + value + " entspricht 60 + " + (value - 60) + ".";
    if (value >= 1000) return "Mille trennt die Tausendergruppe vom Rest und bleibt immer gleich geschrieben.";
    if (value >= 200 && value % 100 === 0) return "Hier steht cent am Ende und bezeichnet mehrere Hunderter. Deshalb bekommt cents ein s.";
    if (value < 17) return "Die Zahlwörter von zéro bis seize haben eine eigene Form. " + z.numberWords(value)[0] + " bedeutet " + value + ".";
    return "Sprechen Sie den Zehner zuerst und dann die Einer. " + z.numberWords(value)[0] + " bedeutet " + value + ".";
  }

  function readNumber(value, words, reason) {
    const forms = digitForms(value);
    const french = words || z.numberWords(value)[0];
    return {skill:level(value), value, prompt:"Schreiben Sie «" + french + "» in Ziffern.",
      answer:forms[0], accept:forms.slice(1), why:reason || numberReason(value)};
  }

  function hearNumber(value, index, reason) {
    const forms = digitForms(value);
    return {skill:"hoeren", value, prompt:"Hörzahl " + index + " – Welche Zahl hören Sie? Antworten Sie in Ziffern.",
      audio:z.numberWords(value)[0], answer:forms[0], accept:forms.slice(1), why:reason || numberReason(value)};
  }

  function spellingReason(value) {
    const thousands = Math.floor(value / 1000);
    const lastGroup = value % 1000;
    const hints = [];
    if (thousands && lastGroup) hints.push("Trennen Sie bei mille. Links stehen " + thousands + " Tausender, rechts schreiben Sie " + lastGroup + " aus.");
    if (thousands && thousands % 100 === 80) hints.push("Vor mille hat quatre-vingt kein s.");
    if (thousands >= 200 && thousands % 100 === 0) hints.push("Vor mille bleibt cent ohne s.");
    if (lastGroup % 100 === 80) hints.push("Am Ende der Zahl bekommt quatre-vingts sein s.");
    if (lastGroup >= 200 && lastGroup % 100 === 0) hints.push("Mehrere Hunderter am Schluss werden mit cents geschrieben.");
    if (lastGroup > 100 && lastGroup % 100 > 0) hints.push("Direkt nach cent folgt noch ein Zahlwort, deshalb bleibt cent ohne s.");
    if (value >= 1000 && lastGroup === 0 && hints.length === 0) hints.push("Die Tausendergruppe steht vor mille. Mille bleibt unverändert.");
    return hints.length ? hints.join(" ") : numberReason(value);
  }

  function writeNumber(version, value, spellingPoints = false, reason) {
    const france = z.numberWords(value)[0];
    const forms = version === 1 ? unique([france, ...z.regionalNumberWords(value)]) : [france];
    const item = {skill:level(value), value, prompt:"Schreiben Sie " + groupNumber(value) + (version === 1 ? " auf Französisch aus." : " in Worten. Verwenden Sie die Zahlformen aus Frankreich."),
      answer:forms[0], accept:forms.slice(1), why:reason || spellingReason(value)};
    if (spellingPoints) Object.assign(item, {kind:"numberWrite", points:2});
    return item;
  }

  function hearTime(h, m, wording, reason, index) {
    const forms = digitalForms(h, m);
    return {skill:"horaire", h, m, prompt:"Hörzeit " + index + " – Wie spät ist es? Antworten Sie im 24-Stunden-Format.",
      audio:wording, answer:forms[0], accept:forms.slice(1), why:reason};
  }

  function readClock(h, m) {
    const forms = digitalForms(h, m);
    const minutes = m % 5 === 0
      ? "Der lange Zeiger zeigt auf die " + (m / 5 || 12) + ". Das sind " + m + " Minuten."
      : "Der lange Zeiger steht bei Minute " + m + ".";
    let hour;
    const dialHour = h % 12 || 12;
    if (h === 0) hour = "Kurz nach zwölf in der Nacht beginnt die digitale Uhrzeit mit 00.";
    else if (h > 12) hour = "Der kurze Zeiger ist schon an der " + dialHour + " vorbei. " + dialHour + " + 12 ergibt " + h + " Uhr.";
    else hour = "Der kurze Zeiger ist schon an der " + dialHour + " vorbei. Hier lesen Sie " + h + " Uhr.";
    return {skill:"horloge", h, m, prompt:"Es ist " + dayPart(h) + ". Welche digitale Uhrzeit zeigt die Uhr? Verwenden Sie das 24-Stunden-Format.",
      visual:z.clock(h,m), answer:forms[0], accept:forms.slice(1), why:minutes + " " + hour};
  }

  function frenchAnswers(forms) {
    return unique(forms.flatMap(form => {
      const bare = form.replace(/^il est\s+/i, "").replace(/[.!]$/, "");
      return [bare, "Il est " + bare];
    }));
  }

  function writeSchedule(h, m) {
    const forms = frenchAnswers(z.time24(h,m));
    return {skill:"horaire", h, m, prompt:digital(h,m) + " steht im Fahrplan. Schreiben Sie die 24-Stunden-Zeit auf Französisch aus.",
      answer:forms[0], accept:forms.slice(1),
      why:"Übernehmen Sie die Stunden aus dem Fahrplan. Auf «" + z.time24(h,0)[0] + "» folgen die Minuten. " + (m < 10 ? "Die Null vor der Minutenzahl sprechen Sie hier nicht mit." : "Die Minuten werden als Zahlwort gelesen.")};
  }

  function writeTalk(version, h, m, parts = false) {
    const context = h < 5 ? "nuit" : h < 12 ? "matin" : h < 18 ? "apres-midi" : "soir";
    const periodPhrase = {nuit:"la nuit", matin:"du matin", "apres-midi":"de l’après-midi", soir:"du soir"}[context];
    const variants = version === 1
      ? z.timeTalk(h,m).filter(form => !form.endsWith(" la nuit"))
      : z.timeTalk(h,m,context);
    const forms = frenchAnswers(variants);
    const reasoning = {
      0:"Sagen Sie die Stunde auf der Zwölfstundenuhr und fügen Sie gleich den Tagesteil an. Bei einer vollen Stunde brauchen Sie keinen Minutenausdruck.",
      15:"Bleiben Sie bei der angezeigten Stunde. Eine Viertelstunde danach heisst et quart.",
      30:"Bleiben Sie bei der angezeigten Stunde. Nach heure oder heures heisst die halbe Stunde et demie.",
      45:"Für «Viertel vor» nennen Sie die nächste Stunde und ziehen mit moins le quart eine Viertelstunde ab."
    }[m];
    const instruction = version === 1 ? "Schreiben Sie die Gesprächszeit mit Viertel- oder Halbstundenausdruck und passender Tageszeit auf Französisch."
      : "Geben Sie die Gesprächszeit auf Französisch an. " + (m ? "Verwenden Sie den passenden Viertel- oder Halbstundenausdruck. " : "") +
        "Ergänzen Sie ausdrücklich den französischen Ausdruck für «" + dayPart(h) + "».";
    const answer = version === 1 ? forms[0] : "Il est " + forms[0] + ".";
    const item = {skill:"conversation", h, m,
      prompt:digital(h,m) + " (" + dayPart(h) + "). " + instruction,
      answer, accept:forms.filter(text => text !== answer),
      why:reasoning + " Für «" + dayPart(h) + "» verwenden Sie hier «" + periodPhrase + "»."};
    if (version !== 1) item.periodContext = context;
    if (parts) Object.assign(item,{kind:"talkParts",points:2});
    return item;
  }

  // Only new tasks get a new local-storage key when a position changes content.
  const revised = item => ({...item, idRevision:2});

  function exactWord(h) {
    const expected = h === 0 ? "minuit" : "midi";
    return {skill:"horaire", h, m:0, prompt:"Wie heisst " + digital(h,0) + " auf Französisch? Schreiben Sie ein einziges Wort.",
      answer:expected, why:h === 0 ? "Um 00:00 beginnt der neue Tag. Dafür gibt es das Wort minuit." : "Für zwölf Uhr mittags gibt es das Wort midi."};
  }

  // Each form has fresh numbers, its own clock faces and unambiguous times of day.
  const forms = [
    {id:"probe-a", title:"Probetest A", hear:[64,92,704,310017], read:[174,6020,75006,804050],
      write:[600,691,80380,400080],
      listening:[
        [18,15,"Il est six heures et quart du soir.","Six heures du soir ist 18 Uhr. Et quart ergänzt 15 Minuten."],
        [7,30,"Il est sept heures et demie du matin.","Sept heures du matin ist 07 Uhr. Et demie steht für 30 Minuten."],
        [20,45,"Il est neuf heures moins le quart du soir.","Neuf heures du soir ist 21 Uhr. Eine Viertelstunde früher ist 20:45."],
        [0,8,"Il est minuit huit.","Minuit ist Mitternacht. Acht Minuten danach schreiben Sie 00:08."]],
      clocks:[[5,10],[13,40],[21,50],[3,25]], schedule:[[16,24],[22,3]], talk:[[7,15],[20,30],[14,45]],
      mix:[580,[6,45],3078,[13,30],70000,[18,45],258400,0]},
    {id:"probe-b", title:"Probetest B", hear:[62,96,809,540013], read:[187,7030,64007,607020],
      write:[200,281,80880,600080],
      listening:[
        [21,15,"Il est neuf heures et quart du soir.","Neuf heures du soir wird zu 21 Uhr. Et quart steht für 15 Minuten."],
        [9,30,"Il est neuf heures et demie du matin.","Du matin verweist hier auf 09 Uhr. Et demie ergänzt eine halbe Stunde."],
        [19,45,"Il est huit heures moins le quart du soir.","Huit heures du soir ist 20 Uhr. Ziehen Sie eine Viertelstunde ab."],
        [0,14,"Il est minuit quatorze.","Quatorze sind vierzehn Minuten. Seit Mitternacht ist noch keine volle Stunde vergangen."]],
      clocks:[[7,20],[16,40],[22,50],[0,25]], schedule:[[19,28],[21,7]], talk:[[9,15],[18,30],[13,45]],
      mix:[680,[9,45],4096,[14,30],60000,[22,45],467200,12]},
    {id:"probe-c", title:"Probetest C", hear:[69,98,903,720016], read:[169,8050,86003,905010],
      write:[800,875,80680,200080],
      listening:[
        [22,15,"Il est dix heures et quart du soir.","Dix heures du soir entspricht 22 Uhr. Et quart bedeutet 15 Minuten."],
        [5,30,"Il est cinq heures et demie du matin.","Am Morgen bleibt die Stunde 05. Die halbe Stunde hat 30 Minuten."],
        [18,45,"Il est sept heures moins le quart du soir.","Sept heures du soir entspricht 19 Uhr. Eine Viertelstunde davor ist 18:45."],
        [0,9,"Il est minuit neuf.","Minuit neuf liegt neun Minuten nach Mitternacht. Die Stunde ist noch 00."]],
      clocks:[[8,25],[14,40],[19,50],[4,10]], schedule:[[15,23],[20,9]], talk:[[6,15],[23,30],[10,45]],
      mix:[880,[7,45],6093,[16,30],40000,[19,45],729500,0]},
  ];

  function section(title,brief,items) { return {title,brief,items}; }

  function practiceTest(form, version) {
    const mix = form.mix;
    const clockHours = {"probe-a":1, "probe-b":3, "probe-c":4};
    const transferTime = version === 1 ? writeTalk(version,...mix[1]) : revised(writeTalk(version,clockHours[form.id],0));
    const conversations = form.talk.map(([h,m], i) => version === 2 && form.id === "probe-c" && i === 2
      ? revised(writeTalk(version,2,45,true)) : writeTalk(version,h,m,true));
    return {id:form.id,title:form.title,desc:"30 Minuten Richtzeit · 8 Aufgaben · 40 Punkte",
      sections:[
        section("1 · Zahlen hören","Hören Sie jede Zahl höchstens zweimal. Schreiben Sie sie in Ziffern.",form.hear.map((n,i) => hearNumber(n,i+1))),
        section("2 · Uhrzeiten hören","Hören Sie jede Zeit höchstens zweimal. Geben Sie Stunden und Minuten digital an.",form.listening.map((args,i) => hearTime(...args,i+1))),
        section("3 · Zahlwörter lesen","Lesen Sie jedes französische Zahlwort und geben Sie seinen Wert in Ziffern an.",form.read.map(n => readNumber(n))),
        section("4 · Zahlen schreiben","Pro Zahl gibt es einen Punkt für den Aufbau und einen für die Schreibweise.",form.write.map(n => writeNumber(version,n,true))),
        section("5 · Analoge Uhren lesen","Achten Sie auf beide Zeiger und die Tageszeit. Geben Sie die Uhrzeit im 24-Stunden-Format an.",form.clocks.map(args => readClock(...args))),
        section("6 · Fahrplanzeiten schreiben","Schreiben Sie Stunden und Minuten mit französischen Zahlwörtern wie bei einer Fahrplandurchsage.",form.schedule.map(args => writeSchedule(...args))),
        section("7 · Gesprächszeiten schreiben","Nennen Sie die Uhrzeit im Gespräch. Für die Stunde und den Minutenwert gibt es einen Punkt, für den Viertel- oder Halbstundenausdruck einen halben. Einen weiteren halben Punkt gibt es für den ausdrücklich verlangten Tagesteil.",conversations),
        section("8 · Zahlen und Zeiten gemischt","Lesen Sie bei jeder Vorgabe, welche französische Form gefragt ist. Jede Antwort zählt einen Punkt.",
          [writeNumber(version,mix[0]),transferTime,writeNumber(version,mix[2]),writeTalk(version,...mix[3]),
            writeNumber(version,mix[4]),writeSchedule(...mix[5]),writeNumber(version,mix[6]),exactWord(mix[7])])
      ]};
  }

  function diagnosis(version) {
    return {id:"diagnose",title:"Diagnosetest",desc:"18 kurze Aufgaben · etwa 12–15 Minuten · persönlicher Übungsplan",
      sections:[
        section("Zahlen bis 69","Prüfen Sie, wie sicher Sie kleine Zahlen wiedererkennen und schreiben.",[
          readNumber(16,"seize","Seize ist die eigenständige Form für 16. Soixante steht für 60."),
          writeNumber(version,43,false,"Der Zehner heisst quarante. Für die drei Einer fügen Sie trois an.")]),
        section("Zahlen von 70 bis 100","Lesen und schreiben Sie Zahlen aus den letzten drei Zehnergruppen.",[
          readNumber(79,"soixante-dix-neuf","In soixante-dix-neuf stecken 60 und 19. Zusammen ergeben sie 79."),
          writeNumber(version,81,false,"Vier Zwanziger und eins ergeben 81. Vor un fällt das s von vingt weg. Bei 81 folgt un direkt auf quatre-vingt.")]),
        section("Hunderter und Tausender","Achten Sie auf die Zahlengruppen und auf die Endungen.",[
          readNumber(19007,"dix-neuf mille sept","Vor mille hören Sie neunzehn Tausender. Danach steht nur sieben. Die letzte Gruppe muss drei Stellen haben, also 007."),
          writeNumber(version,403012,false,"403’012 besteht aus 403 Tausendern und 12. Nach cent folgt trois, also bleibt cent ohne s. Mille bleibt immer gleich."),
          writeNumber(version,1200,false,"Es sind 1’000 + 200. Mille steht allein. Die zwei Hunderter schliessen das Zahlwort ab und bekommen deshalb die Endung -s.")]),
        section("Zahlen nach Gehör","Spielen Sie jede Zahl bis zu zweimal ab und tippen Sie die Ziffern ein.",[
          hearNumber(73,1,"In soixante-treize stecken 60 und 13. Das ergibt 73."),
          hearNumber(610045,2,"Vor mille stehen 610 Tausender. Nach mille folgen nur 45. Die Dreiergruppe am Ende lautet 045.")]),
        section("Zeigeruhren","Lesen Sie die angezeigte Uhrzeit und berücksichtigen Sie die Tageszeit.",[
          readClock(2,40),readClock(17,5)]),
        section("Uhrzeiten hören und Fahrpläne lesen",version === 1 ? "Die ersten zwei Uhrzeiten hören Sie. Bei den nächsten zwei schreiben Sie die französische Durchsage selbst." : "Die ersten zwei Uhrzeiten hören Sie. Danach schreiben Sie die französische Ansage zu einer Fahrplanzeit.",[
          hearTime(2,55,"Il est trois heures moins cinq du matin.","Drei Uhr morgens minus fünf Minuten ergibt 02:55.",1),
          hearTime(0,18,"Il est minuit dix-huit.","Minuit ist 00:00. Dix-huit ergänzt achtzehn Minuten.",2),
          writeSchedule(21,9),...(version === 1 ? [writeSchedule(13,32)] : [])]),
        section("Gesprächszeiten","Geben Sie die Zeit so an, wie Sie sie in einem Gespräch sagen würden. Ergänzen Sie die Tageszeit.",[
          writeTalk(version,10,15),writeTalk(version,16,30),writeTalk(version,19,45),
          ...(version === 1 ? [] : [revised(writeTalk(version,2,0))])])
      ]};
  }

  z.getTests = (version = 2) => [diagnosis(version),...forms.map(form => practiceTest(form,version))].map(test => {
    test.version = version;
    test.sections.forEach((part,s) => part.items.forEach((item,i) => {
      item.testVersion = version;
      item.id = test.id + "-" + (s+1) + "-" + (i+1) + (item.idRevision ? "-v" + item.idRevision : "");
    }));
    return test;
  });
})();
