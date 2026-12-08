(() => {
  "use strict";
  const z = window.ZTRAIN;
  const escape = value => String(value ?? "").replace(/[&<>"']/g, char => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  }[char]));
  const num = value => Number(value).toLocaleString("de-CH",{maximumFractionDigits:1});
  const count = rows => rows.reduce((s,r) => ({score:s.score+r.score,max:s.max+r.max}), {score:0,max:0});
  const points = s => num(s.score) + "/" + num(s.max) + " Punkte";
  const ratio = s => s.max ? s.score / s.max : null;
  const typeName = {audio:"Hörtraining",lesen:"Lesetraining",schreiben:"Schreibtraining",alle:"Übungsrunde"};
  const skillOrder = ["basis","gross","milliers","hoeren","horloge","horaire","conversation","tageszeiten"];
  function type(q) {
    if (q.audio) return "audio";
    return q.choices || /^[\d\s’':.]+$/.test(q.answer) ? "lesen" : "schreiben";
  }
  function button(href, label, primary = false) {
    return '<a class="btn'+(primary ? ' primary' : '')+'" href="#'+escape(href)+'">'+escape(label)+'</a>';
  }
  function exercise(id, taskType) { return "ueben/" + id + "/" + taskType; }
  function sectionRows(test, answers) {
    return test.sections.map((section, si) => section.items.map((q, qi) => {
      const raw = answers[q.id] ?? "";
      const result = z.grade(q,raw);
      let detail = result.parts;
      if (!detail && String(raw).trim()) {
        if (q.skill === "conversation" && !q.audio && q.h !== undefined && [0,15,30,45].includes(q.m))
          detail = z.grade({...q,kind:"talkParts",points:2},raw).parts;
        else if (result.score < result.max && q.value !== undefined && type(q) === "schreiben")
          detail = z.grade({...q,kind:"numberWrite",points:2},raw).parts;
      }
      return {q, raw, si, qi, ...result, detailParts:detail || {}};
    }));
  }
  function dayMistake(row) {
    return row.practiceSkill === "tageszeiten" || (row.q.skill === "conversation" &&
      Object.hasOwn(row.detailParts, "day") && !row.detailParts.day);
  }
  function dayLinks() {
    return button("thema/tageszeiten","Tageszeiten verstehen") + button("ueben/tageszeiten","Tageszeiten üben");
  }
  function tip(row) {
    const q = row.q, part = row.detailParts;
    if (row.regional) return row.detail;
    if (dayMistake(row) || q.skill === "tageszeiten") {
      const exact = q.answer.match(/(?:du matin|de l[’']après-midi|du soir|de la nuit|la nuit|de midi)\b/iu)?.[0];
      if (dayMistake(row) && exact) {
        const when = Number.isInteger(q.h) ? String(q.h).padStart(2,"0") + ":" + String(q.m).padStart(2,"0") + " Uhr" : "dieser Angabe";
        return "Achten Sie auf die Tageszeit. Zu " + when + " passt in dieser Aufgabe «" + exact + "». Sagen Sie die ganze Uhrzeit noch einmal mit dieser Ergänzung.";
      }
      if (q.kind === "daySentence" && part.start === 0) return "Beginnen Sie Ihren vollständigen Satz mit «Il est». Nennen Sie dann die Stunde und fügen Sie den passenden Ausdruck für die Tageszeit hinzu.";
      return q.why || "Ordnen Sie Morgen, Nachmittag, Abend und Nacht den passenden französischen Zusätzen zu. Sprechen Sie anschliessend die ganze Uhrzeit laut.";
    }
    if (q.skill === "conversation") {
      if (part.value && !part.expression)
        return "Üben Sie die drei Ausdrücke et quart, et demie und moins le quart. Sprechen Sie den passenden Ausdruck zur Minutenzahl.";
      if (q.m === 45) return "Gehen Sie bei :45 zuerst zur nächsten vollen Stunde. Ziehen Sie dann mit moins le quart die Viertelstunde ab.";
      if (q.m === 30) return "Bleiben Sie bei der bereits erreichten Stunde. Fügen Sie et demie und anschliessend die Tageszeit hinzu.";
      return q.m === 0 ? "Nennen Sie die bereits erreichte volle Stunde und ergänzen Sie die Tageszeit." : "Sprechen Sie die Angabe in drei Teilen: Stunde, et quart, Tageszeit.";
    }
    if (q.skill === "horaire") return q.audio
      ? "Hören Sie zuerst auf die Stunde. Achten Sie beim zweiten Hören auf Minuten und Tageszeit. Tragen Sie beides als HH:MM ein."
      : "Lesen Sie die digitale Stunde laut, ergänzen Sie heure oder heures und nennen Sie danach die Minuten. Üben Sie midi und minuit bei 12:00 und 00:00.";
    if (q.skill === "horloge") return "Lesen Sie mit dem kurzen Zeiger die letzte volle Stunde. Zählen Sie für den langen Zeiger in Fünferschritten. Rechnen Sie dann die Tageszeit um.";
    if (q.skill === "hoeren" && q.value < 100) return "Sprechen Sie die gehörten Zahlteile nach. Prüfen Sie bei Wörtern ab soixante, ob Sie Einheiten oder eine Zahl von zehn bis neunzehn hinzufügen müssen.";
    if (q.skill === "hoeren" && q.value < 1000) return "Hören Sie zunächst auf die Zahl vor cent. Ergänzen Sie danach den Rest der Hundertergruppe und achten Sie auf leere Zehnerstellen.";
    if (q.skill === "hoeren") return "Hören Sie einmal auf die Zahlen vor mille und einmal auf den Rest. Setzen Sie die letzten drei Ziffern mit den nötigen Nullen zusammen.";
    if (part.build && !part.spelling) return "Der Zahlaufbau stimmt. Kontrollieren Sie Bindestriche, Buchstaben und das Schluss-s bei cent und vingt. Schreiben Sie die Zahl nochmals aus dem Kopf.";
    if (q.skill === "milliers" && q.value < 1000) return "Sagen Sie zuerst die Anzahl Hunderter. Sprechen Sie den Rest separat und verbinden Sie beide Teile mit cent.";
    if (q.skill === "milliers") return "Teilen Sie die Zahl an mille in zwei Gruppen. Lesen Sie die letzten drei Stellen auch dann als Gruppe, wenn sie mit einer oder zwei Nullen beginnen.";
    if (q.skill === "gross") return "Zerlegen Sie die Formen laut. Rechnen Sie bei soixante-douze mit 60 + 12, bei quatre-vingt-douze mit 80 + 12.";
    return "Üben Sie zuerst die Wörter bis 16. Verbinden Sie danach Zehner und Einer und wechseln Sie zwischen Ziffern und Zahlwörtern.";
  }
  function focusRow(rows) {
    const missed = rows.filter(r => r.score < r.max);
    if (!missed.length) return null;
    const modes = [...new Set(missed.map(r=>type(r.q)))];
    modes.sort((a,b) => ratio(count(rows.filter(r=>type(r.q)===a))) - ratio(count(rows.filter(r=>type(r.q)===b))));
    return missed.filter(r=>type(r.q)===modes[0]).sort((a,b)=>ratio(a)-ratio(b))[0];
  }
  function skillResult(mod, all) {
    const direct = all.filter(r => r.q.skill === mod.id);
    if (mod.id === "tageszeiten" && !direct.length) {
      const rows = all.filter(r=>r.q.skill==="conversation" && Number.isInteger(r.q.h) && [0,15,30,45].includes(r.q.m))
        .map(r=>({...r, score:r.detailParts.day || 0, max:0.5}));
      return {mod, rows, fromDayParts:true, ...count(rows), focus:focusRow(rows)};
    }
    const indirect = !direct.length && ["basis","gross"].includes(mod.id);
    const rows = indirect ? all.filter(r=>r.q.skill==="hoeren" && (mod.id==="basis" ? r.q.value<70 : r.q.value>=70 && r.q.value<=100)) : direct;
    return {mod, rows, indirect, ...count(rows), focus:focusRow(rows)};
  }
  function scoreState(s) {
    if (!s.max) return "In diesem Test offen";
    if (s.score === s.max) return "Alle Aufgaben richtig";
    if (!s.score) return "Noch einmal aufbauen";
    return ratio(s)>=.75 ? "Weitgehend richtig" : "Weiter üben";
  }
  function skillCard(s) {
    const id = s.mod.id, main = s.focus;
    const label = s.fromDayParts && s.max ? "Tageszeit in Gesprächsangaben · " + points(s) : s.indirect ? "Hörbeispiel: " + points(s) : s.max ? points(s) : "";
    const groups = s.rows.length && !s.indirect && !s.fromDayParts ? [...new Set(s.rows.map(r => type(r.q)))].map(t=>{
      const g=count(s.rows.filter(r=>type(r.q)===t));
      const modeLabel = id === "horaire" ? ({audio:"Hörzeiten",schreiben:"Fahrplansprache",lesen:"Zeiten lesen"}[t]) : ({audio:"Hören",schreiben:"Schreiben",lesen:"Lesen"}[t]);
      return '<a href="#'+exercise(id,t)+'">'+escape(modeLabel)+'</a> '+escape(points(g));
    }).join(" · ") : "";
    let msg;
    if (s.indirect) msg = "Hier wurde eine Zahl nach Gehör geprüft. Lesen und Schreiben prüfen Sie separat im Diagnosetest.";
    else if (!s.max) msg = "Im Diagnosetest können Sie diesen Bereich separat überprüfen.";
    else if (s.fromDayParts) msg = main ? tip(main) : "Alle Tageszeitangaben in den geprüften Gesprächszeiten stimmen.";
    else if (main) msg = tip(main);
    else msg = "Sie haben alle geprüften Beispiele zu diesem Lernziel gelöst. Mit neuen Aufgaben können Sie Ihre Sicherheit überprüfen.";
    const t = main && !s.indirect ? type(main.q) : "alle";
    return '<article class="status-card"><div><h3>'+escape(s.mod.title)+'</h3><p><span class="pill '+(s.score===s.max && s.max ? 'right' : 'work')+'">'+escape(scoreState(s))+'</span> '+escape(label)+'</p><p>'+escape(msg)+'</p>'+(groups ? '<p class="small">'+groups+'</p>' : '')+'</div><div class="actions">'+(id==="tageszeiten" ? dayLinks() : button("thema/"+id,"Erklärung")+button(exercise(id,t),typeName[t])+(main && dayMistake(main) ? dayLinks() : ""))+'</div></article>';
  }
  function goals(sections) {
    const sumSecs = indices => count(indices.flatMap(i=>sections[i]));
    const spelled = sections[3].filter(r=>r.parts?.spelling === 1).length;
    const timetable = count(sections[5]).score;
    const clock = sections[6].filter(r=>r.parts?.value===1).length;
    const rows = [
      ["Zahlwerte verstehen",sumSecs([0,2]),true,"Zahlen nach Gehör und aus Zahlwörtern erkennen (Aufgaben 1 und 3)."],
      ["Zahlen bilden und schreiben",sumSecs([3]),spelled>=3,"Aufgabe 4: "+spelled+" von 4 Zahlwörtern vollständig richtig geschrieben. Für das Ziel braucht es mindestens 3."],
      ["Uhrzeiten verstehen",sumSecs([1,4]),true,"Hörzeiten und analoge Uhren als digitale Zeiten angeben (Aufgaben 2 und 5)."],
      ["Uhrzeiten ausdrücken",sumSecs([5,6]),timetable>=1 && clock>=2,"Aufgabe 6: "+num(timetable)+"/2 Fahrplanpunkte (mindestens 1). Aufgabe 7: "+clock+"/3 Zeitangaben richtig (mindestens 2)."]
    ];
    const transfer = count(sections[7]);
    return '<section class="sheet"><h2>Die vier Lernziele der Lernkontrolle</h2><p>Jedes Lernziel braucht mindestens 6 von 8 Punkten. Für das Schreiben und die Gesprächszeiten gelten zusätzlich die unten angegebenen Kriterien.</p><div class="board">'+rows.map(([title,s,extra,explain])=>{
      const ok=s.score>=6 && extra;
      return '<article class="status-card"><div><h3>'+escape(title)+'</h3><p>'+escape(explain)+'</p></div><div><strong>'+points(s)+'</strong><br><span class="pill '+(ok?'right':'work')+'">'+(ok?'Lernziel erreicht':'Weiter üben')+'</span></div></article>';
    }).join("")+'</div><p class="callout"><strong>Transfer · '+points(transfer)+'</strong><br>Die acht gemischten Schreibaufgaben zählen zusätzlich zur Gesamtpunktzahl von 40.</p></section>';
  }
  function review(test, sections) {
    return '<section class="sheet"><h2>Ihre Antworten im Detail</h2><p>Öffnen Sie einen Aufgabenblock und vergleichen Sie Ihre Eingabe mit der Musterlösung.</p>'+test.sections.map((section,i)=>{
      const rows=sections[i];
      return '<details class="review-group"><summary>'+escape(section.title)+' · '+points(count(rows))+'</summary>'+rows.map(r=>{
        const q=r.q, correct=r.score===r.max;
        return '<article class="review-item"><h3>Frage '+(r.qi+1)+' · '+points(r)+'</h3><p>'+escape(q.prompt)+'</p>'+
          (q.visual ? '<div class="question-visual">'+q.visual+'</div>' : '')+
          (q.audio ? '<div class="audio-line"><button class="btn" type="button" data-audio-review="'+escape(q.id)+'">Erneut anhören</button><span lang="fr">'+escape(q.audio)+'</span></div>' : '')+
          '<p><strong>Ihre Antwort</strong> · '+(String(r.raw).trim() ? escape(r.raw) : 'Keine Eingabe')+'</p><p><strong>Musterlösung</strong> · <span lang="fr">'+escape(q.answer)+'</span></p>'+
          '<p>'+escape(r.detail)+'</p><p>'+escape(q.why)+'</p>'+
          (correct ? '' : dayMistake(r) || q.skill==="tageszeiten" ? '<div class="actions">'+dayLinks()+'</div>' : '<a class="text-link" href="#'+exercise(q.skill,type(q))+'">Diesen Aufgabentyp üben</a>')+'</article>';
      }).join("")+'</details>';
    }).join("")+'</section>';
  }
  z.renderReport = function renderReport(test, report) {
    const sections = sectionRows(test,report.answers || {}), all=sections.flat(), total=count(all);
    const isDiagnosis = test.id === "diagnose";
    const date = new Date(report.date);
    const skills = skillOrder.map(id=>z.modules.find(m=>m.id===id)).filter(Boolean).map(mod=>skillResult(mod,all));
    const ranked = skills.filter(s=>s.focus && !s.indirect).sort((a,b)=>ratio(a)-ratio(b));
    const preferred = ranked[0];
    const missedCount=all.filter(r=>!String(r.raw).trim()).length;
    let next;
    if (preferred) {
      const r=preferred.focus, id=preferred.mod.id, t=type(r.q);
      next='<h2>Ihr nächster Schritt</h2><h3>'+escape(preferred.mod.title)+'</h3><p>'+escape(tip(r))+'</p><p class="small">Ein Beispiel aus Ihrem Test: '+escape(test.sections[r.si].title)+' · Frage '+(r.qi+1)+'. '+escape(r.q.prompt)+'</p><div class="actions">'+(dayMistake(r) || id==="tageszeiten" ? button("ueben/tageszeiten","Tageszeiten üben",true)+button("thema/tageszeiten","Erklärung dazu") : button(exercise(id,t),typeName[t]+" starten",true)+button("thema/"+id,"Erklärung dazu"))+'</div>';
    } else {
      next='<h2>Ihr nächster Schritt</h2><p>Sie haben alle Aufgaben vollständig gelöst. Prüfen Sie mit einem neuen Probetest, ob Sie das Gelernte auf andere Zahlen und Zeiten übertragen können.</p><div class="actions">'+button("proben","Probetest auswählen",true)+'</div>';
    }
    return '<div class="test-width"><header class="intro"><span class="kicker">'+escape(test.title)+'</span><h1>'+(isDiagnosis?'Ihr Diagnoseergebnis':'Ihre Testauswertung')+'</h1>'+(Number.isNaN(date.getTime())?'':'<p class="date-tag">'+escape(date.toLocaleString("de-CH",{day:"numeric",month:"long",year:"numeric",hour:"2-digit",minute:"2-digit",timeZone:"Europe/Zurich"}))+'</p>')+'</header>'+
      '<section class="sheet"><strong class="result-big">'+points(total)+'</strong>'+
      (isDiagnosis?'<p>Die Auswertung zeigt, welche Aufgaben Sie bereits beherrschen und womit Sie weiterüben können.</p>':'<p><strong>Übungsnote '+(1+5*ratio(total)).toFixed(1)+'</strong> · 1 + 5 × erreichte Punkte ÷ 40, auf eine Zehntelnote gerundet.</p>')+
      (missedCount?'<p class="empty-note">'+missedCount+(missedCount===1?' Frage blieb':' Fragen blieben')+' leer. Dafür gab es 0 Punkte.</p>':'')+'</section>'+
      '<section class="callout">'+next+'</section><section class="section"><h2>Ihr Lernstand nach Thema</h2><div class="board">'+skills.map(skillCard).join("")+'</div></section>'+
      (isDiagnosis?'':goals(sections))+review(test,sections)+'<div class="actions">'+button("proben","Zu den Probetests")+button("diagnose","Zum Diagnosetest")+button("lernstand","Mein Lernstand")+'</div></div>';
  };
})();
