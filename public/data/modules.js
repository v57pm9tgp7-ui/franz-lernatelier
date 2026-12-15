// Franz Lernatelier · Wochenkonfiguration
// Version 0.22.1 · Woche 38: kompletter editierbarer Text, Partnerprobe und Vorlesefunktion.
const FRANZ_LEVELS_37 = [{"id":"support","label":"Soutien","range":"A1 → A2","symbol":"+","color":"#2f6bff","soft":"#edf3ff","note":"Viele Hilfen, Wortbanken und klare Satzanfänge.","supportTitle":"Viel Unterstützung","supportText":"Sie erhalten Satzanfänge, Beispiele und kleine Schritte. Beim Üben können Sie die Hilfe schrittweise ausblenden.","layers":["Wortbank","Satzanfänge","Beispiel","kleine Schritte"],"placeholder":"Wählen Sie einen Satzanfang …"},{"id":"standard","label":"Standard","range":"A2","symbol":"●","color":"#147c73","soft":"#e8f6f3","note":"Gezielte Hilfe und zunehmend eigene Formulierungen.","supportTitle":"Gezielte Unterstützung","supportText":"Sie formulieren selbst und nutzen Hilfen nur, wenn Sie sie brauchen.","layers":["Satzanfang","Wortideen","Kurzcheck","laut sprechen"],"placeholder":"écrivez votre réponse …"},{"id":"challenge","label":"Défi","range":"A2+ → B1","symbol":"↗","color":"#b87900","soft":"#fff6df","note":"Mehr Details, Gründe und eigene Rückfragen.","supportTitle":"Mehr eigene Sprache","supportText":"Sie ergänzen Gründe, Details und Rückfragen und sprechen mit weniger Gerüst.","layers":["Grund","Detail","Rückfrage","weniger ablesen"],"placeholder":"développez et ajoutez une raison …"},{"id":"expert","label":"Expert","range":"B1 → B2+","symbol":"◆","color":"#10233f","soft":"#eef2f7","note":"Spontaner, differenzierter und mit weniger Gerüst.","supportTitle":"Anspruchsvollere Produktion","supportText":"Sie variieren Formulierungen, reagieren spontan und umschreiben Wortlücken auf Französisch.","layers":["Register","Nuancen","umschreiben","spontan reagieren"],"placeholder":"formulez librement et avec nuance …"}];
const FRANZ_MISSIONS_37 = [{"id":1,"title":"Je reprends mon profil","description":"Ihre Angaben aus Marseille prüfen und frei erzählen.","time":"15–20 Min.","form":"Einzelarbeit","symbol":"1"},{"id":2,"title":"Mon école et mon projet","description":"Schule, Sprachen und Berufswunsch ergänzen.","time":"20–25 Min.","form":"Einzelarbeit","symbol":"2"},{"id":3,"title":"Je donne des détails","description":"Drei eigene Sätze mit passenden Details ergänzen.","time":"15–20 Min.","form":"Einzelarbeit","symbol":"3"},{"id":4,"title":"Écouter quatre profils","description":"Vier Personen hören und auch Einzelheiten verstehen.","time":"20–25 Min.","form":"Einzelarbeit","symbol":"4"},{"id":5,"title":"Mon expérience et mon projet","description":"Beruf, Stärke und Schnupperlehre persönlich beschreiben.","time":"20–25 Min.","form":"Einzelarbeit","symbol":"5"},{"id":6,"title":"Ma carte de parole","description":"Eigene Stichwörter ordnen und damit 60 Sekunden üben.","time":"15–20 Min.","form":"Einzelarbeit","symbol":"6"},{"id":7,"title":"Répéter en groupe","description":"Drei Proben mit Rückmeldung und immer weniger Hilfe.","time":"20–30 Min.","form":"Dreiergruppe","symbol":"7"},{"id":8,"title":"Ma vidéo · Défi final","description":"Lernkontrolle: 60 Sekunden frei vorstellen und Video in Teams abgeben.","time":"20–30 Min.","form":"Einzelarbeit","symbol":"8"}];
const FRANZ_MISSIONS_38 = FRANZ_MISSIONS_37
  .filter(mission => mission.id !== 4)
  .map(mission => {
    if (mission.id === 6) return {...mission,
      title:'Mon texte final',
      description:'Den vollständigen Text prüfen, direkt bearbeiten, anhören und für die Aufnahme üben.',
      time:'15–20 Min.',
      form:'Einzelarbeit'
    };
    if (mission.id === 7) return {...mission,
      title:'Répéter à deux',
      description:'Generalprobe zu zweit: sprechen, zuhören, Feedback geben und direkt danach aufnehmen.',
      time:'12–18 Min.',
      form:'Partnerarbeit'
    };
    return mission;
  });
const FRANZ_TRAINING_37 = [{"id":"cards","title":"Cartes","subtitle":"Wortschatz & Verbindungen","description":"Fragen, Antworten und Verbindungswörter aktiv erinnern und laut sprechen.","icon":"cards","color":"coral","time":"5 Min."},{"id":"dictation","title":"Écoute","subtitle":"Diktat","description":"Kurze Selbstvorstellungs-Sätze hören und möglichst genau aufschreiben.","icon":"headphones","color":"sky","time":"5–8 Min."},{"id":"reaction","title":"Réagis","subtitle":"10 Sekunden","description":"Auf eine persönliche Frage schnell, passend und in einem ganzen Satz reagieren.","icon":"bolt","color":"mint","time":"5 Min."},{"id":"expert","title":"Expert","subtitle":"60 Sekunden","description":"Zu einem Sprechimpuls möglichst frei sprechen, verbinden und spontan reagieren.","icon":"mic","color":"violet","time":"8–10 Min."}];

window.FRANZ_TOPICS = [{"id":"se-presenter-2026","title":"Se présenter","subtitle":"Qui suis-je ?","weeks":[36,37,38],"active":true,"progressStorageKey":"franzoesischLernatelierW37_v1","description":"Begrüssen, persönliche Angaben machen, Schule und Beruf beschreiben und zunehmend frei sprechen.","assessmentSections":[{"id":"vocabulaire","label":"Vocabulaire","type":"vocabulary","enabled":true,"description":"Wörter, Fragen und Redemittel des ganzen Themas sicher verstehen und auf Französisch abrufen.","vocabulary":[{"id":"cards.0","fr":"Comment tu t’appelles ?","de":"Wie heisst du?","category":"Fragen"},{"id":"cards.1","fr":"Tu habites où ?","de":"Wo wohnst du?","category":"Fragen"},{"id":"cards.2","fr":"Quels sont tes loisirs ?","de":"Was sind deine Hobbys?","category":"Fragen"},{"id":"cards.3","fr":"Quel métier veux-tu apprendre ?","de":"Welchen Beruf möchtest du lernen?","category":"Fragen"},{"id":"cards.4","fr":"Pourquoi ?","de":"Warum?","category":"Fragen"},{"id":"cards.5","fr":"Quelles langues parles-tu ?","de":"Welche Sprachen sprichst du?","category":"Fragen"},{"id":"cards.6","fr":"Et toi ?","de":"Rückfrage: Und du?","category":"Gespräch"},{"id":"cards.7","fr":"Je préfère ne pas répondre.","de":"Ich möchte lieber nicht antworten.","category":"Gespräch"},{"id":"cards.8","fr":"Je m’appelle …","de":"Ich heisse …","category":"Persönliche Angaben"},{"id":"cards.9","fr":"J’ai seize ans.","de":"Ich bin sechzehn Jahre alt.","category":"Persönliche Angaben"},{"id":"cards.10","fr":"J’habite à Berne.","de":"Ich wohne in Bern.","category":"Persönliche Angaben"},{"id":"cards.11","fr":"Dans mon temps libre, …","de":"In meiner Freizeit …","category":"Persönliche Angaben"},{"id":"cards.12","fr":"Je parle allemand.","de":"Ich spreche Deutsch.","category":"Persönliche Angaben"},{"id":"cards.13","fr":"Je suis à la BFF.","de":"Ich bin an der BFF.","category":"Schule"},{"id":"cards.14","fr":"Je voudrais devenir …","de":"Ich möchte … werden.","category":"Beruf"},{"id":"cards.15","fr":"Je m’intéresse au métier de …","de":"Ich interessiere mich für den Beruf …","category":"Beruf"},{"id":"cards.16","fr":"un apprentissage","de":"eine Berufslehre","category":"Beruf"},{"id":"cards.17","fr":"une place d’apprentissage","de":"eine Lehrstelle","category":"Beruf"},{"id":"cards.18","fr":"un stage","de":"eine Schnupperlehre","category":"Schnupperlehre"},{"id":"cards.19","fr":"J’ai fait un stage.","de":"Ich habe eine Schnupperlehre gemacht.","category":"Schnupperlehre"},{"id":"cards.20","fr":"Je n’ai pas encore fait de stage.","de":"Ich habe noch keine Schnupperlehre gemacht.","category":"Schnupperlehre"},{"id":"cards.21","fr":"J’ai aidé à …","de":"Ich habe mitgeholfen, …","category":"Schnupperlehre"},{"id":"cards.22","fr":"J’ai observé …","de":"Ich habe … beobachtet.","category":"Schnupperlehre"},{"id":"cards.23","fr":"Ce qui m’a plu, c’est …","de":"Was mir gefallen hat, ist …","category":"Schnupperlehre"},{"id":"cards.24","fr":"parce que","de":"weil","category":"Verbindungswörter"},{"id":"cards.25","fr":"aussi","de":"auch","category":"Verbindungswörter"},{"id":"cards.26","fr":"mais","de":"aber","category":"Verbindungswörter"},{"id":"cards.27","fr":"surtout","de":"vor allem","category":"Verbindungswörter"},{"id":"cards.28","fr":"souvent","de":"oft","category":"Verbindungswörter"},{"id":"cards.29","fr":"par exemple","de":"zum Beispiel","category":"Verbindungswörter"},{"id":"cards.30","fr":"fiable","de":"zuverlässig","category":"Stärken"},{"id":"cards.31","fr":"patient / patiente","de":"geduldig","category":"Stärken"},{"id":"cards.32","fr":"soigneux / soigneuse","de":"sorgfältig","category":"Stärken"},{"id":"cards.33","fr":"Je travaille bien en équipe.","de":"Ich arbeite gut im Team.","category":"Stärken"},{"id":"cards.34","fr":"aider les gens","de":"Menschen helfen","category":"Beruf"},{"id":"cards.35","fr":"travailler avec mes mains","de":"mit den Händen arbeiten","category":"Beruf"},{"id":"cards.36","fr":"résoudre un problème","de":"ein Problem lösen","category":"Beruf"},{"id":"cards.37","fr":"préparer le matériel","de":"das Material vorbereiten","category":"Schnupperlehre"},{"id":"cards.38","fr":"accueillir les clients","de":"Kundinnen und Kunden begrüssen","category":"Schnupperlehre"},{"id":"cards.39","fr":"vérifier mon travail","de":"meine Arbeit kontrollieren","category":"Stärken"},{"id":"cards.40","fr":"Je veux améliorer mon français.","de":"Ich möchte mein Französisch verbessern.","category":"Lernziel"},{"id":"cards.41","fr":"Merci de m’avoir écouté.","de":"Danke fürs Zuhören.","category":"Schluss"},{"id":"cards.42","fr":"et","de":"und","category":"Verbindungswörter"},{"id":"cards.43","fr":"avec","de":"mit","category":"Verbindungswörter"}]},{"id":"grammaire","label":"Grammaire","type":"grammar","enabled":false},{"id":"communication","label":"Communication","type":"speaking","enabled":false}]}];

window.FRANZ_MODULES = [
  {
    id: 'woche-51-2026', week:51, schoolYear:'2026/27', topicId:'etre-2026',
    title:'On se retrouve à Berne ?', subtitle:'17 être-Verben · Présent und Passé composé',
    description:'Lesen Sie kurze Nachrichten. Ergänzen Sie die passende Verbform und klären Sie, wann Sie jemanden am Bahnhof abholen.',
    homeLead:'Wer fährt ab, wer kommt an? Üben Sie die 17 être-Verben in Ihrem Tempo. Beide Etappen können Sie einzeln bearbeiten.',
    status:'current', href:'module/woche-51/', duration:'2 × 45 Minuten', missions:8, ownTraining:true,
    get storageKey(){return window.FRANZ_MODULES.find(m=>m.week===48).storageKey.replace('W48_','W51_');},
    levels:[
      {id:'support',label:'Mit Beispiel',symbol:'+',range:'A2',color:'#15569b',soft:'#eaf2fb',note:'Ein Beispiel begleitet die Übungen.',supportTitle:'Ein Beispiel vergleichen',supportText:'Lesen Sie zuerst eine ähnliche Nachricht. In den Checks entscheiden Sie selbst, ob Sie Hilfe öffnen.',layers:['Beispiel','Tipp'],placeholder:'Je viens à midi'},
      {id:'standard',label:'Ohne Hilfe',symbol:'●',range:'A2',color:'#153958',soft:'#eaf2fb',note:'Sie entscheiden bei jeder Aufgabe selbst.',supportTitle:'Aus dem Gedächtnis',supportText:'Versuchen Sie die Aufgabe zuerst allein. Tipp und Beispiel bleiben verfügbar.',layers:['Selbst schreiben','Dann prüfen'],placeholder:'Votre réponse …'},
      {id:'hint',label:'Mit Tipp',symbol:'↗',range:'A2',color:'#10664f',soft:'#e6f6ef',note:'Ein kurzer Hinweis zeigt den ersten Schritt.',supportTitle:'Auf die Person achten',supportText:'Ein Tipp erscheint bei den Übungen. In den Checks beginnen Sie ohne Hilfe.',layers:['Erster Schritt','Selbst ergänzen'],placeholder:'Je …'}
    ],
    facts:['Einzelarbeit','Ohne Ton','Zwei Lernchecks'], tags:['être','Verben','Vergangenheit','Gegenwart','Bahnhof'],
    visual:{number:'51',phraseA:'Tu arrives quand ?',phraseB:'À huit heures.'},heroLogo:'module/woche-44/assets/BFF.png',
    missionList:[
      {id:1,anchor:'einstieg',title:'Start oder Ziel?',description:'Lesen Sie die Nachricht von Noé. Entscheiden Sie, wo seine Fahrt beginnt.',time:'5 Min.',form:'Einzelarbeit'},
      {id:2,anchor:'szenen',title:'17 Verben in fünf Szenen',description:'Entdecken Sie die Bedeutungen und rufen Sie Verben aus dem Gedächtnis ab.',time:'17 Min.',form:'Einzelarbeit'},
      {id:3,anchor:'present',title:'Das Présent bilden',description:'Ergänzen Sie Verbformen und schreiben Sie mit einer Fahrkarte eine Nachricht.',time:'13 Min.',form:'Einzelarbeit'},
      {id:4,anchor:'check-a',title:'Lerncheck A · Die Abholung',description:'Klären Sie eine neue Verabredung im Présent.',time:'10 Min.',form:'Einzelarbeit'},
      {id:5,anchor:'aufbau',title:'Gestern am Bahnhof',description:'Bauen Sie das Passé composé mit être Schritt für Schritt auf.',time:'11 Min.',form:'Einzelarbeit'},
      {id:6,anchor:'formen',title:'Das Partizip anpassen',description:'Finden Sie die passende Endung für eine oder mehrere Personen.',time:'13 Min.',form:'Einzelarbeit'},
      {id:7,anchor:'nachrichten',title:'Von gestern berichten',description:'Schreiben Sie ganze Verbgruppen in kurzen Nachrichten.',time:'11 Min.',form:'Einzelarbeit'},
      {id:8,anchor:'check-b',title:'Lerncheck B · Die Rückfahrt',description:'Vergleichen Sie zwei Nachrichten und korrigieren Sie einen Bericht.',time:'10 Min.',form:'Einzelarbeit'}
    ],
    navigation:{training:'#training',more:[['Videothek · Destination France','videothek/'],['17 être-Verben trainieren','#training'],['Gesamttraining · 39 Verben','#training/alle'],['Einzeltraining','#einzeln'],['Mein Lernstand','#bilanz'],['Nach zwei Tagen','#tag2'],['Nach sieben Tagen','#tag7'],['Perspektivwechsel','#extra']]},
    training:[
      {id:'cards',anchor:'training',title:'17 être-Verben',subtitle:'Woche 51',description:'Lernen Sie vier Verben pro Runde und wiederholen Sie schwierige Formen. Hier finden Sie auch die Verbenliste als PDF.',icon:'cards',color:'sky',time:'3–5 Min.'},
      {id:'reaction',anchor:'training/alle',title:'Gesamttraining',subtitle:'39 Verben',description:'Üben Sie die 25 bekannten und die 17 Verben aus Woche 51 gemeinsam. Drei Verben gehören zu beiden Gruppen.',icon:'bolt',color:'mint',time:'5–10 Min.'},
      {id:'later',anchor:'tag2',title:'Nach zwei Tagen',subtitle:'Erinnern',description:'Rufen Sie die Formen ohne Vorlage ab.',icon:'bolt',color:'mint',time:'3–5 Min.'},
      {id:'expert',anchor:'tag7',title:'Nach sieben Tagen',subtitle:'Gemischte Runde',description:'Wenden Sie die Verben in neuen Sätzen an.',icon:'cards',color:'coral',time:'3–5 Min.'},
      {id:'extra',anchor:'extra',title:'Perspektivwechsel',subtitle:'Vertiefung',description:'Wechseln Sie den Standort und unterscheiden Sie zwei Bedeutungen.',icon:'bolt',color:'violet',time:'5 Min.'}
    ]
  },
  {
    id: 'woche-50-2026', week: 50, schoolYear: '2026/27', topicId: 'calendrier-projet-2026',
    title: 'Ça, c’est nous !', subtitle: 'Den französischen Beitrag fertigstellen',
    description: 'Stellen Sie Ihren Beitrag fertig, proben Sie beide Rollen und überarbeiten Sie eine Stelle. Geben Sie die Endfassung im Franzteam in der Aufgabe «Abgabe Franzprojekt» ab.',
    homeLead: 'Heute wird aus Ihrem Entwurf ein ganzer Beitrag. Abgabe ist am Montagabend, 14. Dezember 2026.',
    status: 'previous', href: 'module/woche-50/', duration: '90 Minuten', missions: 7, ownTraining: true,
    get storageKey() {
      return window.FRANZ_MODULES.find(item => item.week === 48).storageKey.replace('W48_', 'W50_');
    },
    get levels() { return window.FRANZ_MODULES.find(item => item.week === 49).levels; },
    facts: ['Zwei eigene Stimmen', 'Rückmeldung von Herrn Marti', 'Abgabe in Teams'],
    tags: ['Französisch sprechen', 'Projektarbeit', 'Teams'],
    visual: {number: '50', phraseA: 'On se retrouve où ?', phraseB: 'Devant la gare !'},
    heroLogo: 'module/woche-44/assets/BFF.png',
    missionList: [
      {id:1, anchor:'einstieg', title:'Arbeit zu zweit aufteilen', description:'Öffnen Sie den bisherigen Plan und vereinbaren Sie für beide eine erste Aufgabe.', time:'Min. 0–5', form:'Im Team'},
      {id:2, anchor:'teams', title:'Die Aufgabe im Franzteam finden', description:'Öffnen Sie in Teams unter «Aufgaben» die Aufgabe «Abgabe Franzprojekt». Klären Sie, welche Dateien zu Ihrem Produkt gehören.', time:'Min. 5–12', form:'Im Team'},
      {id:3, anchor:'umsetzen', title:'Den ganzen Beitrag umsetzen', description:'Ergänzen Sie die fehlenden Teile. Spielen Sie Herrn Marti einen kurzen Ausschnitt vor.', time:'Min. 12–45', form:'Im Team'},
      {id:4, anchor:'probe', title:'Beide Rollen laut proben', description:'Sprechen Sie den ganzen Dialog mit Bildern, Ton oder Requisiten durch.', time:'Min. 45–58', form:'Im Team'},
      {id:5, anchor:'verbessern', title:'Eine Stelle verbessern', description:'Setzen Sie einen Tipp von Herrn Marti um und proben Sie die Stelle im Zusammenhang.', time:'Min. 58–73', form:'Im Team'},
      {id:6, anchor:'ablage', title:'Endfassung prüfen und in Teams abgeben', description:'Prüfen Sie Bild und Ton. Hängen Sie das fertige Produkt an die Teamsaufgabe an, klicken Sie auf «Abgeben» und prüfen Sie die Bestätigung.', time:'Min. 73–82', form:'Im Team'},
      {id:7, anchor:'absprachen', title:'Die Abgabe bis Montag vereinbaren', description:'Halten Sie im Projektplan fest, wer was bis wann erledigt, hochlädt und kontrolliert.', time:'Min. 82–90', form:'Im Team'}
    ],
    navigation: {training:'#sprechhilfe', more:[['Sprachhilfe für die Probe','#sprechhilfe']]},
    training: [
      {id:'cards', anchor:'sprechhilfe', title:'Verständlich nachfragen', subtitle:'Sprachhilfe', description:'Fragen Sie nach Ort und Zeit und bestätigen Sie, was Sie verstanden haben.', icon:'cards', color:'sky', time:'2 Min.'},
      {id:'reaction', anchor:'probe', title:'Den ganzen Dialog sprechen', subtitle:'Sprechprobe', description:'Spielen Sie beide Rollen und hören Sie auf Übergänge und Verständlichkeit.', icon:'mic', color:'mint', time:'Im Team'}
    ]
  },
  {
    id: 'woche-49-2026', week: 49, schoolYear: '2026/27', topicId: 'calendrier-projet-2026',
    title: 'Ça, c’est nous !', subtitle: 'Projektwerkstatt · Vom Plan zur ersten Szene',
    description: 'Planen Sie mit Ihrem Team den Beitrag, sprechen Sie den französischen Dialog und erproben Sie einen ersten Ausschnitt.',
    homeLead: 'Ihr Team und Ihre Idee stehen. Öffnen Sie Ihren Projektplan und bringen Sie die erste Szene zum Sprechen.',
    status: 'previous', href: 'module/woche-49/', duration: '90 Minuten', missions: 6, ownTraining: true,
    get storageKey() {
      const previous = window.FRANZ_MODULES.find(item => item.week === 48);
      return previous.storageKey.replace('W48_', 'W49_');
    },
    facts: ['Ein Plan pro Team', 'Zwei Gespräche mit Herrn Marti', 'Eine erste Szene mit beiden Stimmen'],
    tags: ['Dialog', 'Medienprojekt', 'Sprechen'],
    visual: {number: '49', phraseA: 'Tu viens samedi ?', phraseB: 'Oui, à six heures !'},
    heroLogo: 'module/woche-44/assets/BFF.png',
    levels: [
      {id:'support',label:'Mit Satzanfängen',range:'A2',symbol:'+',color:'#15569b',soft:'#eaf2fb',note:'Zu jeder Gesprächsphase finden Sie ein Satzpaar.',supportTitle:'Einen Dialog beginnen',supportText:'Antworten Sie mit einem ganzen Satz und ändern Sie ein Detail.',layers:['Frage','Antwort','Eigene Variante'],placeholder:'Oui, je peux venir …'},
      {id:'standard',label:'Selbständig',range:'A2',symbol:'●',color:'#153958',soft:'#eaf2fb',note:'Schreiben Sie Ihren eigenen Gesprächsentwurf.',supportTitle:'Aufeinander reagieren',supportText:'Stellen Sie eine Frage und lassen Sie die Antwort die Geschichte verändern.',layers:['Frage','Reaktion','Lösung'],placeholder:'Oui, je viens samedi …'},
      {id:'challenge',label:'Mit Vertiefung',range:'A2+',symbol:'↗',color:'#a7303b',soft:'#faedef',note:'Ergänzen Sie Gründe und reagieren Sie auf eine unerwartete Antwort.',supportTitle:'Eine Rückfrage stellen',supportText:'Fragen Sie nach einem Grund oder schlagen Sie einen anderen Treffpunkt vor.',layers:['Begründung','Rückfrage','Vorschlag'],placeholder:'Oui, mais à quelle heure ?'}
    ],
    missionList: [
      {id:1,anchor:'plan',title:'Unseren Plan erstellen',description:'Ihre Wahl übernehmen und drei Schritte der Geschichte festhalten.',time:'Min. 5–20',form:'Im Team'},
      {id:2,anchor:'check-1',title:'Plan mit Herrn Marti besprechen',description:'Zeigen Sie den Ablauf und sprechen Sie je einen Satz.',time:'Fenster 15–35',form:'1 Min. pro Team'},
      {id:3,anchor:'dialog',title:'Dialog schreiben und proben',description:'Fragen und Antworten verbinden. Beide sprechen ihren Teil.',time:'Min. 20–45',form:'Im Team'},
      {id:4,anchor:'produktion',title:'Eine erste Szene umsetzen',description:'Erproben Sie einen kurzen Ausschnitt in Ihrem Format.',time:'Min. 45–75',form:'Im Team'},
      {id:5,anchor:'check-2',title:'Probe mit Herrn Marti besprechen',description:'Beide Stimmen zeigen und eine Verbesserung vereinbaren.',time:'Fenster 60–80',form:'1–2 Min. pro Team'},
      {id:6,anchor:'sichern',title:'Verbessern und sichern',description:'Feedback anwenden, Entwurf sichern und die nächste Arbeit aufteilen.',time:'Min. 75–90',form:'Im Team'}
    ],
    navigation: {training:'#sprachhilfe',more:[['Sprachhilfe','#sprachhilfe'],['Sprechprobe','#probe'],['Ziele und Material','#material']]},
    training: [
      {id:'cards',anchor:'sprachhilfe',title:'Sätze für unseren Dialog',subtitle:'Sprachhilfe',description:'Fragen stellen, aufeinander reagieren und eine Lösung finden.',icon:'cards',color:'sky',time:'3 Min.'},
      {id:'reaction',anchor:'probe',title:'Den eigenen Dialog sprechen',subtitle:'Sprechprobe',description:'Sprechen Sie mit Stichwörtern und decken Sie bei Bedarf Ihre Zeile auf.',icon:'mic',color:'mint',time:'3–5 Min.'}
    ]
  },
  {
    id:'woche-48-2026',week:48,schoolYear:'2026/27',topicId:'calendrier-projet-2026',
    title:'Ça, c’est nous !',subtitle:'Lernkontrolle, Zeitbegriffe und unser eigenes Projekt',
    description:'Zahlen und Uhrzeiten zeigen, bekannte Verben verwandeln, Zeitbegriffe verwenden und zu zweit aus neun Projektformaten wählen.',
    homeLead:'Starten Sie mit zehn Minuten persönlicher Vorbereitung. Nach der Lernkontrolle entdecken Sie Zeitbegriffe und wählen aus zwölf Projektideen.',
    status:'previous',href:'module/woche-48/',duration:'90 Minuten',missions:6,
    get storageKey(){let email='';try{if(localStorage.getItem('franzLernatelierLocalOnly_v1')!=='1'){const a=JSON.parse(localStorage.getItem('franzLernatelierLearner_v1')||'{}');if(!a.localOnly)email=String(a.email||'').trim().toLowerCase();}}catch(_){}return 'franzoesischLernatelierW48_v1:'+(email||'gast');},
    ownTraining:true,
    facts:['10 Min. freie Vorbereitung','30 Min. Lernkontrolle','9 Formate · 12 Themen'],
    tags:['Zahlen und Uhrzeiten','Zeitbegriffe','Présent','Kreatives Projekt'],
    visual:{number:'48',phraseA:'Quand est-ce qu’on se voit ?',phraseB:'Ça, c’est nous !'},
    heroLogo:'module/woche-44/assets/BFF.png',
    levels:[{id:'support',label:'Mit Hilfe',range:'A2',symbol:'+',color:'#15569b',soft:'#eaf2fb',note:'Nutzen Sie Sprachhilfen nach einem eigenen Versuch.',supportTitle:'Kleine Schritte',supportText:'Versuchen Sie es selbst. Lesen Sie bei Bedarf einen Tipp und wiederholen Sie die Aufgabe später.',layers:['Beispiel','Tipp','Eigener Versuch'],placeholder:'Notre idée …'},{id:'standard',label:'Standard',range:'A2',symbol:'●',color:'#153958',soft:'#eaf2fb',note:'Versuchen Sie jede Aufgabe zuerst selbständig.',supportTitle:'Selbständig anwenden',supportText:'Antworten Sie aus dem Kopf und prüfen Sie die Rückmeldung.',layers:['Abrufen','Prüfen','Wiederholen'],placeholder:'Notre idée …'},{id:'challenge',label:'Aufbau',range:'A2+',symbol:'+',color:'#a7303b',soft:'#faedef',note:'Ergänzen Sie im Projekt Gründe und Rückfragen.',supportTitle:'Mehr eigene Sprache',supportText:'Begründen Sie mit parce que und reagieren Sie auf die andere Person.',layers:['Grund','Rückfrage','Überraschung'],placeholder:'Parce que …'}],
    missionList:[
      {id:1,anchor:'vorbereitung',title:'Persönlich vorbereiten',description:'Vier Aufgaben zur Orientierung und drei Wege zum Wiederholen.',time:'10 Min.',form:'Alleine oder zu zweit'},
      {id:2,anchor:'test',title:'Lernkontrolle schreiben',description:'Zahlen und Uhrzeiten selbständig auf Papier lösen.',time:'30 Min.',form:'Einzelarbeit'},
      {id:3,anchor:'verben',title:'Verben verwandeln',description:'Bekannte Verbformen in neuen Sätzen anwenden.',time:'4–5 Min.',form:'Alleine und leise'},
      {id:4,anchor:'pause',title:'Eine ruhige Pause wählen',description:'Kuratierte Angebote zum Gestalten, Spielen und Entdecken.',time:'Bis zum gemeinsamen Start',form:'Einzelarbeit'},
      {id:5,anchor:'kalender',title:'Zeitbegriffe verwenden',description:'Tageszeiten, Wochentage, Monate und Jahreszeiten kennenlernen.',time:'15 Min.',form:'Gemeinsam und zu zweit'},
      {id:6,anchor:'projekt',title:'Unser Projekt beginnen',description:'Modelle ansehen, Format und Thema wählen, eine erste Probe sprechen.',time:'22 + 3 Min.',form:'Zweierteam'}
    ],
    training:[{id:'verbs',anchor:'verben',title:'Verben verwandeln',subtitle:'Neue Sätze',description:'Ergänzen, Person wechseln, Fehler korrigieren und Unsicheres nochmals abrufen.',icon:'cards',color:'mint',time:'4–5 Min.'},{id:'calendar',anchor:'kalender',title:'Zeitbegriffe',subtitle:'Tage, Monate und Jahreszeiten',description:'Zeitbegriffe erkennen und bei einer Verabredung verwenden.',icon:'headphones',color:'sky',time:'Kurze Runde'},{id:'revision',anchor:'vorbereitung',title:'Zahlen und Uhrzeiten',subtitle:'Wiederholung',description:'Die geübten Kenntnisse aus Woche 47 gezielt abrufen.',icon:'bolt',color:'coral',time:'10 Min.'}]
  },
  {
    id: 'woche-47-2026', week: 47, schoolYear: '2026/27', topicId: 'heures-nombres-2026',
    title: 'Les nombres et l’heure', subtitle: 'Verbenrepetition und Vorbereitung auf die Lernkontrolle in Woche 48',
    description: 'Sie wiederholen 25 Verben und schreiben den Verbentest im Unterricht. Danach hören, lesen und schreiben Sie französische Zahlen und Uhrzeiten.',
    homeLead: 'Im Unterricht führt Sie der Lernweg durch die Doppellektion. Zu Hause wählen Sie ein Training oder prüfen sich mit zwölf gemischten Aufgaben.',
    status: 'previous', href: 'module/woche-47/', duration: '90 Minuten', missions: 6,
    get storageKey() {
      let email = '';
      try {
        if (localStorage.getItem('franzLernatelierLocalOnly_v1') !== '1') {
          const account = JSON.parse(localStorage.getItem('franzLernatelierLearner_v1') || '{}');
          email = String(account?.email || '').trim().toLowerCase();
        }
      } catch (_) {}
      return 'franzoesischLernatelierW47_v1:' + (email || 'gast');
    },
    ownTraining: true,
    facts: ['15 Min. Verbenrepetition', '35 Min. Verbentest', 'Zahlen und Uhrzeiten für Woche 48'],
    tags: ['Hörverstehen', 'Zahlen bis 1’000’000', 'Uhrzeiten', 'Présent'],
    visual: {number: '47', phraseA: 'À quelle heure ?', phraseB: 'Combien de billets ?'},
    heroLogo: 'module/woche-47/festival.webp',
    levels: [
      {id:'support',label:'Soutien',range:'Basis',symbol:'+',color:'#157665',soft:'#e8f4ef',note:'Starten Sie mit vertrauten Zahlen und Zeiten.',supportTitle:'In Schritten lesen',supportText:'Lesen Sie zuerst die Stunde. Eine Viertelstunde heisst «et quart».',layers:['Stunden','Minuten','Tageszeit'],placeholder:'quatre heures …'},
      {id:'standard',label:'Standard',range:'Aufbau',symbol:'●',color:'#195d86',soft:'#e9f4f9',note:'Wechseln Sie zwischen Ziffern und Wörtern.',supportTitle:'Die Tageszeit präzisieren',supportText:'16 Uhr ist vier Uhr nachmittags. Ergänzen Sie Minuten und Tageszeit.',layers:['Uhrzeit lesen','Alltagssprache','Kontrollieren'],placeholder:'quatre heures … de l’après-midi'},
      {id:'challenge',label:'Défi',range:'Vertiefung',symbol:'↗',color:'#394b70',soft:'#eff1f6',note:'Lösen Sie komplexe Aufgaben mit grossen Zahlen und Zeitwechseln.',supportTitle:'Zwei Varianten formulieren',supportText:'Formulieren Sie 16 h 15 zuerst im Gespräch, dann wie in einer Fahrplanansage.',layers:['Gespräch','Durchsage','Vergleichen'],placeholder:'Il est …'}
    ],
    missionList: [
      {id:1,anchor:'lernweg/1',title:'Verben wiederholen',description:'Bedeutung, Form und Personenwechsel bei den 25 geübten Verben abrufen.',time:'15 Min.',form:'Einzel- und Partnerarbeit'},
      {id:2,anchor:'lernweg/2',title:'Verbentest im Unterricht',description:'Die Lernkontrolle auf Papier bearbeiten. Nach der Abgabe zwei Minuten wechseln.',time:'35 + 2 Min.',form:'Einzelarbeit'},
      {id:3,anchor:'lernweg/3',title:'Uhrzeiten verstehen',description:'Alltagsform, Fahrplansprache und Tageszeit verbinden.',time:'11 Min.',form:'Einzel- und Partnerarbeit'},
      {id:4,anchor:'lernweg/4',title:'Zahlen bis eine Million',description:'Zahlen hören, in Tausenderblöcke gliedern und ausschreiben.',time:'12 Min.',form:'Einzel- und Partnerarbeit'},
      {id:5,anchor:'lernweg/5',title:'Am Festivalschalter',description:'Fragen stellen, Zeiten und Zahlen notieren und im Paar bestätigen.',time:'10 Min.',form:'Partnerarbeit'},
      {id:6,anchor:'lernweg/6',title:'Persönlicher Lerncheck',description:'Den Lernstand einschätzen und das nächste Übungsziel festlegen.',time:'5 Min.',form:'Einzelarbeit'}
    ],
    training: [
      {id:'numbers',anchor:'training/zahlen',title:'Zahlen',subtitle:'0 bis 1’000’000',description:'Grosse Zahlen hören, Stellenwerte erkennen und die französische Schreibweise üben.',icon:'cards',color:'mint',time:'Kurze Runde'},
      {id:'times',anchor:'training/zeiten',title:'Uhrzeiten',subtitle:'Uhr, Fahrplan und Gespräch',description:'Analoge Uhren lesen, Durchsagen verstehen und Tageszeiten ausdrücken.',icon:'headphones',color:'sky',time:'Kurze Runde'},
      {id:'check',anchor:'lerncheck',title:'Probe-Lernkontrolle',subtitle:'Für Woche 48',description:'Zwölf gemischte Aufgaben lösen und die Ergebnisse pro Lernziel auswerten.',icon:'bolt',color:'coral',time:'12 Aufgaben'}
    ]
  },
  {
  "id": "woche-46-2026",
  "week": 46,
  "schoolYear": "2026/27",
  "topicId": "verbes-opinion-2026",
  "title": "Du nombre au dialogue",
  "subtitle": "Zahlen, Uhrzeiten und ein Verkaufsgespräch",
  "description": "Zahlen bis eine Million und gesprochene Uhrzeiten üben, 25 Verben wiederholen und zu zweit ein Verkaufsgespräch aufnehmen.",
  "homeLead": "Öffnen Sie Woche 46 und starten Sie den Unterrichtscoach. Er führt Sie von den Zahlen bis zur Videoabgabe.",
  "status": "previous",
  "href": "module/woche-46/index.html",
  "duration": "90 Minuten",
  "missions": 6,
  "storageKey": "franzoesischLernatelierW46_v1",
  "facts": [
    "38 Minuten Zahlen und Uhrzeiten",
    "25 Verben für Woche 47",
    "Rollenspiel mit Videoaufnahme"
  ],
  "tags": [
    "Sprechen",
    "Zahlen",
    "Uhrzeiten",
    "Verben"
  ],
  "visual": {
    "number": "46",
    "phraseA": "Trois cent mille ?",
    "phraseB": "À huit heures du soir !"
  },
  "heroLogo": "assets/week46-mark.svg",
  "levels": [
    {
      "id": "support",
      "label": "Soutien",
      "range": "A2 mit Hilfe",
      "symbol": "+",
      "color": "#237e73",
      "soft": "#e8f4ef",
      "note": "Satzanfänge und Beispiele nutzen.",
      "supportTitle": "Mit Hilfe beginnen",
      "supportText": "Nutzen Sie die Sprachhilfe und probieren Sie denselben Satz danach ohne Vorlage.",
      "layers": [
        "Satzstarter",
        "Beispiel",
        "Eigener Versuch"
      ],
      "placeholder": "Ça coûte combien ?"
    },
    {
      "id": "standard",
      "label": "Standard",
      "range": "A2",
      "symbol": "●",
      "color": "#1c698a",
      "soft": "#f1f6fa",
      "note": "Selbständig versuchen und gezielt prüfen.",
      "supportTitle": "Selbständig versuchen",
      "supportText": "Formulieren Sie zuerst selbst und öffnen Sie Hilfe gezielt.",
      "layers": [
        "Eigener Versuch",
        "Gezielte Hilfe",
        "Selbstkontrolle"
      ],
      "placeholder": "Je vous propose … francs."
    },
    {
      "id": "challenge",
      "label": "Défi",
      "range": "A2 vertiefen",
      "symbol": "↗",
      "color": "#163955",
      "soft": "#e8f0f5",
      "note": "Begründen, nachfragen und frei sprechen.",
      "supportTitle": "Gespräche vertiefen",
      "supportText": "Begründen Sie Ihr Angebot und reagieren Sie auf Ihr Gegenüber.",
      "layers": [
        "Rückfragen",
        "Alternativen",
        "Begründungen"
      ],
      "placeholder": "C’est un peu cher parce que …"
    }
  ],
  "missionList": [
    {
      "id": 1,
      "title": "Grosse Zahlen",
      "anchor": "zahlen",
      "description": "Hunderter und Tausender lesen und in Ziffern schreiben",
      "time": "16 Min.",
      "form": "Einzelarbeit",
      "symbol": "1"
    },
    {
      "id": 2,
      "title": "Uhrzeiten",
      "anchor": "zeiten",
      "description": "Gesprochene Uhrzeiten mit Tageszeit bilden",
      "time": "11 Min.",
      "form": "Einzelarbeit",
      "symbol": "2"
    },
    {
      "id": 3,
      "title": "Partnerdiktat",
      "anchor": "partner",
      "description": "Drei Zahlen und eine Uhrzeit hören, vergleichen und wechseln",
      "time": "11 Min.",
      "form": "Partnerarbeit",
      "symbol": "3"
    },
    {
      "id": 4,
      "title": "Alle 25 Verben",
      "anchor": "verben",
      "description": "Für Woche 47 übersetzen und im présent konjugieren",
      "time": "19 Min.",
      "form": "Einzelarbeit",
      "symbol": "4"
    },
    {
      "id": 5,
      "title": "Digitale Partnerprobe",
      "anchor": "rollen",
      "description": "Zwei Fälle verhandeln und die schwierigste Stelle wiederholen",
      "time": "15 Min.",
      "form": "Partnerarbeit",
      "symbol": "5"
    },
    {
      "id": 6,
      "title": "Rollenspiel aufnehmen",
      "anchor": "aufnahme",
      "description": "5 Minuten Papierkarten, dann frei spielen und Video abgeben",
      "time": "18 Min.",
      "form": "Partnerarbeit",
      "symbol": "6"
    }
  ],
  "training": [
    {
      "id": "verbs",
      "title": "Verben",
      "subtitle": "25 Verben für Woche 47",
      "description": "In beide Richtungen übersetzen und das présent bilden.",
      "icon": "cards",
      "color": "mint",
      "time": "10 Min.",
      "anchor": "verben"
    },
    {
      "id": "numbers",
      "title": "Zahlen",
      "subtitle": "Bis eine Million",
      "description": "Hunderter und Tausender lesen, sprechen und schreiben.",
      "icon": "bolt",
      "color": "coral",
      "time": "5–8 Min.",
      "anchor": "zahlen"
    },
    {
      "id": "times",
      "title": "Uhrzeiten",
      "subtitle": "Mit Tageszeit",
      "description": "Et quart, et demie und moins anwenden und Tageszeiten unterscheiden.",
      "icon": "cards",
      "color": "sky",
      "time": "5–8 Min.",
      "anchor": "zeiten"
    }
  ]
},
  {
  "id": "woche-45-2026",
  "week": 45,
  "schoolYear": "2026/27",
  "topicId": "verbes-opinion-2026",
  "title": "On fait une bonne affaire !",
  "subtitle": "Marché d’occasion · parler, négocier, progresser",
  "description": "Preise aushandeln, Uhrzeiten vergleichen und neue Verben lernen. Vier klare Arbeitsbereiche begleiten die gemeinsame Lektion.",
  "homeLead": "Nach der Lernkontrolle: Zahlen und Uhrzeiten in Ruhe wiederholen. Den Markt beginnen wir gemeinsam, sobald alle abgegeben haben.",
  "status": "previous",
  "href": "module/woche-45/index.html",
  "duration": "90 Minuten",
  "missions": 4,
  "storageKey": "franzoesischLernatelierW45_v1",
  "facts": [
    "Nach dem Test still weiterarbeiten",
    "Sprechen in wechselnden Rollen",
    "5 neue + 15 bekannte Verben"
  ],
  "tags": [
    "Sprechen",
    "Zahlen",
    "Uhrzeiten",
    "Verben"
  ],
  "visual": {
    "number": "45",
    "phraseA": "Ça coûte combien ?",
    "phraseB": "On se retrouve à quelle heure ?"
  },
  "heroLogo": "assets/week45-mark.svg",
  "levels": [
    {
      "id": "support",
      "label": "Soutien",
      "range": "A2 mit Hilfe",
      "symbol": "+",
      "color": "#237e73",
      "soft": "#e8f4ef",
      "note": "Satzanfänge und Beispiele nutzen.",
      "supportTitle": "Mit Hilfe beginnen",
      "supportText": "Nutzen Sie die Sprachhilfe und probieren Sie denselben Satz danach ohne Vorlage.",
      "layers": [
        "Satzstarter",
        "Beispiel",
        "Eigener Versuch"
      ],
      "placeholder": "Ça coûte combien ?"
    },
    {
      "id": "standard",
      "label": "Standard",
      "range": "A2",
      "symbol": "●",
      "color": "#1c698a",
      "soft": "#f1f6fa",
      "note": "Selbständig versuchen und gezielt prüfen.",
      "supportTitle": "Selbständig versuchen",
      "supportText": "Formulieren Sie zuerst selbst und öffnen Sie Hilfe gezielt.",
      "layers": [
        "Eigener Versuch",
        "Gezielte Hilfe",
        "Selbstkontrolle"
      ],
      "placeholder": "Je vous propose … francs."
    },
    {
      "id": "challenge",
      "label": "Défi",
      "range": "A2 vertiefen",
      "symbol": "↗",
      "color": "#163955",
      "soft": "#e8f0f5",
      "note": "Begründen, nachfragen und frei sprechen.",
      "supportTitle": "Gespräche vertiefen",
      "supportText": "Begründen Sie Ihr Angebot und reagieren Sie auf Ihr Gegenüber.",
      "layers": [
        "Rückfragen",
        "Alternativen",
        "Begründungen"
      ],
      "placeholder": "C’est un peu cher parce que …"
    }
  ],
  "missionList": [
    {
      "id": 1,
      "title": "Nach der Lernkontrolle",
      "description": "In Ruhe bekannte Zahlen und Uhrzeiten wiederholen",
      "time": "Bis alle fertig sind",
      "form": "Einzelarbeit",
      "symbol": "1"
    },
    {
      "id": 2,
      "title": "Marché d’occasion",
      "description": "In wechselnden Rollen Preis, Zeit und Ort vereinbaren",
      "time": "20 Min.",
      "form": "Dreiergruppen",
      "symbol": "2"
    },
    {
      "id": 3,
      "title": "Nos agendas sont différents",
      "description": "Drei verschiedene Uhrzeiten durch Fragen finden",
      "time": "12 Min.",
      "form": "Partnerarbeit",
      "symbol": "3"
    },
    {
      "id": 4,
      "title": "Mein Lernatelier",
      "description": "Verben lernen, Schwerpunkt üben und Lernstand prüfen",
      "time": "23 Min.",
      "form": "Einzelarbeit",
      "symbol": "4"
    }
  ],
  "training": [
    {
      "id": "verbs",
      "title": "Verben",
      "subtitle": "5 neue + 15 bekannte",
      "description": "Neue Verben kennenlernen und bisherige Formen wiederholen.",
      "icon": "cards",
      "color": "mint",
      "time": "10 Min."
    },
    {
      "id": "numbers",
      "title": "Zahlen",
      "subtitle": "Preise sicher sagen",
      "description": "Bekannte Zahlen festigen oder bis 1000 weiterlernen.",
      "icon": "bolt",
      "color": "coral",
      "time": "5–8 Min."
    },
    {
      "id": "times",
      "title": "Uhrzeiten",
      "subtitle": "Rendez-vous",
      "description": "Uhrzeiten lesen, schreiben und für Verabredungen nutzen.",
      "icon": "cards",
      "color": "sky",
      "time": "5–8 Min."
    }
  ]
},
  {id:'woche-44-2026',week:44,schoolYear:'2026/27',topicId:'verbes-opinion-2026',
   title:'Un après-midi avec 30 francs',subtitle:'Choisir, parler, décider',
   description:'Zu zweit einen Nachmittagsplan als Plakat gestalten, Entscheidungen begründen und einem anderen Team vorstellen.',
   homeLead:'Zwei Aktivitäten, ein Snack und 30 Franken pro Person. Sie handeln einen gemeinsamen Plan aus und bereiten den Verbentest in Woche 45 vor.',
   status:'previous',href:'module/woche-44/index.html',duration:'90 Minuten',missions:5,
   storageKey:'franzW44Poster_v2',facts:['Viel sprechen zu zweit','15 Verben im présent','Verbentest in Woche 45'],
   tags:['Sprechen','Zahlen','Uhrzeiten','Verben'],visual:{number:'44',phraseA:'On peut…',phraseB:'Et toi ?'},
   heroLogo:'module/woche-44/assets/Un après midi.jpg',levels:[{id:'support',label:'Soutien',range:'A2 mit Hilfe',symbol:'+',color:'#237e73',soft:'#e8f4ef',note:'Tabellen und Satzstarter verwenden.',supportTitle:'Mit Hilfe beginnen',supportText:'Nutzen Sie die Zahlentafel, Verbformen und Satzanfänge.',layers:['Wortbank','Satzstarter','Beispiel'],placeholder:'Je préfère … parce que …'},{id:'standard',label:'Standard',range:'A2',symbol:'●',color:'#1c698a',soft:'#f1f6fa',note:'Selbständig versuchen und gezielt prüfen.',supportTitle:'Selbständig versuchen',supportText:'Formulieren Sie zuerst selbst und holen Sie gezielt Hilfe.',layers:['Eigener Versuch','Gezielte Hilfe','Selbstkontrolle'],placeholder:'Je préfère … parce que …'},{id:'challenge',label:'Avancé',range:'A2 vertiefen',symbol:'↗',color:'#163955',soft:'#e8f0f5',note:'Alternativen begründen und nachfragen.',supportTitle:'Gespräche vertiefen',supportText:'Begründen Sie Alternativen und greifen Sie Wünsche Ihres Gegenübers auf.',layers:['Rückfragen','Alternativen','Begründungen'],placeholder:'Tu préfères … mais moi, je préfère …'}],
   missionList:[{"id": 1, "title": "Eigene Wahl", "description": "Nach dem gemeinsamen Beispiel eigene Favoriten wählen", "time": "3 Min.", "form": "Einzelarbeit", "symbol": "1"}, {"id": 2, "title": "Entscheiden", "description": "Wünsche begründen und gemeinsam wählen", "time": "6 Min.", "form": "Partnerarbeit", "symbol": "2"}, {"id": 3, "title": "Gestalten", "description": "Ein gemeinsames A3-Plakat gestalten", "time": "7 Min.", "form": "Partnerarbeit", "symbol": "3"}, {"id": 4, "title": "Üben", "description": "Beide erklären den ganzen Plan und fragen nach", "time": "5 Min.", "form": "Partnerarbeit", "symbol": "4"}, {"id": 5, "title": "Prüfen", "description": "Vollständigkeit prüfen und einen Satz nochmals sagen", "time": "2 Min.", "form": "Partnerarbeit", "symbol": "5"}],
   training:[{id:'verbs',title:'Verbentrainer',subtitle:'Übersetzung und présent',description:'Übersetzung und présent',time:'6–8 Min.',icon:'cards',color:'mint'}]
  },

  {
    id:'woche-36-2026',week:36,schoolYear:'2026/27',topicId:'se-presenter-2026',
    title:'Bienvenue',subtitle:'Passeport de français',
    description:'Abschluss von Woche 36: 20 Questions vorbereiten, die persönliche Vorstellung aufbauen und im Défi final möglichst frei sprechen.',
    status:'previous',continuationOf:null,href:'module/woche-36/index.html',
    duration:'Restweg · 3 Escales + Gruppenphase',missions:3,
    storageKey:'franzoesischLernatelierEinstieg_v1',
    remainingFlow:[7,5,8],
    facts:['3 verbleibende Escales','Bordeaux → Marseille → Nice','A1 bis B2+'],
    tags:['Sprechen','Lesen','Interagieren','Strategien'],
    levels:[{"id":"support","label":"Soutien","range":"A1 → A2","symbol":"+","color":"#2f6bff","soft":"#edf3ff","note":"Viele Hilfen, Beispiele und Satzanfänge.","supportTitle":"Viel Unterstützung","supportText":"Wortbank und Satzanfänge sind direkt verfügbar. Ein Beispiel können Sie bei Bedarf öffnen.","layers":["Wortbank","Satzanfänge","Beispiel","kleine Schritte"],"placeholder":"Wählen Sie einen Satzanfang …"},{"id":"standard","label":"Standard","range":"A2","symbol":"●","color":"#147c73","soft":"#e8f6f3","note":"Gezielte Hilfe, die Sie bei Bedarf öffnen.","supportTitle":"Gezielte Unterstützung","supportText":"Sie schreiben selbst. Ein Satzanfang, Wortideen und ein kurzer Check bleiben verfügbar.","layers":["1 Satzanfang","Wortideen","Kurzcheck","Beispiel bei Bedarf"],"placeholder":"écrivez votre réponse …"},{"id":"challenge","label":"Défi","range":"A2+ → B1","symbol":"↗","color":"#b87900","soft":"#fff6df","note":"Weniger Gerüst, mehr eigene Sprache.","supportTitle":"Weniger Hilfe, mehr eigene Sprache","supportText":"Sie formulieren frei und ergänzen einen Grund, ein Beispiel oder eine passende Rückfrage.","layers":["frei formulieren","Grund","Beispiel","Rückfrage"],"placeholder":"formulez librement et ajoutez une raison …"},{"id":"expert","label":"Expert","range":"B1 → B2+","symbol":"◆","color":"#10233f","soft":"#eef2f7","note":"Längere und sprachlich anspruchsvollere Aufgaben.","supportTitle":"Anspruchsvollere Aufgabe","supportText":"Sie arbeiten mit Nuancen, Register und Strategien zum Umschreiben. Satzbausteine treten in den Hintergrund.","layers":["Register","Nuancen","umschreiben","spontan reagieren"],"placeholder":"développez une réponse nuancée …"}],
    missionList:[{"id":7,"title":"Bordeaux · 20 questions","description":"Vier Fragen auswählen und eigene Antworten vorbereiten","time":"20–25 Min.","form":"Einzelarbeit","symbol":"B"},{"id":5,"title":"Marseille · Mon profil express","description":"Aus persönlichen Antworten eine kurze Vorstellung aufbauen","time":"20–25 Min.","form":"EA + PA","symbol":"M"},{"id":8,"title":"Nice · Défi final","description":"Zweimal 60 Sekunden sprechen, Partner wechseln und Feedback nutzen","time":"20–25 Min.","form":"Partnerarbeit","symbol":"N"}],
    training:[{"id":"cards","title":"Cartes","subtitle":"Wortschatz","description":"Wörter, Sätze und Verbindungswörter erinnern, aufdecken und laut nachsprechen.","icon":"cards","color":"coral","time":"5 Min."},{"id":"dictation","title":"Écoute","subtitle":"Diktat","description":"Einen Satz hören, in Wortgruppen erfassen und aufschreiben.","icon":"headphones","color":"sky","time":"5–8 Min."},{"id":"reaction","title":"Réagis","subtitle":"Blitzreaktion","description":"Eine Situation lesen und innerhalb von zehn Sekunden passend antworten.","icon":"bolt","color":"mint","time":"5 Min."},{"id":"expert","title":"Expert","subtitle":"60 Sekunden","description":"Zu einem Sprechimpuls eine Minute lang möglichst frei sprechen.","icon":"mic","color":"violet","time":"8–10 Min."}]
  },
  {
    id:'woche-37-2026',week:37,schoolYear:'2026/27',topicId:'se-presenter-2026',
    title:'Qui suis-je ?',subtitle:'Je me présente',
    description:'Das Profil aus Marseille erweitern, Schule und Beruf vorstellen und eine Minute frei im Video sprechen.',
    homeLead:'Die Übungen bleiben verfügbar. Ihr Arbeitsstand wird in Woche 38 direkt weitergeführt.',
    status:'previous',continuationOf:'woche-36-2026',href:'module/woche-37/index.html',
    duration:'2–3 Lektionen',missions:8,storageKey:'franzoesischLernatelierW37_v1',
    facts:['8 Missionen','2–3 Lektionen','A1 bis B2+'],
    tags:['Sprechen','Hören','Interagieren','Beruf'],
    visual:{number:'37',phraseA:'Je me présente.',phraseB:'Et toi ?'},
    heroLogo:'assets/logo-se-presenter-christoph.png',
    levels:FRANZ_LEVELS_37,missionList:FRANZ_MISSIONS_37,training:FRANZ_TRAINING_37
  },
  {
    id:'woche-38-2026',week:38,schoolYear:'2026/27',topicId:'se-presenter-2026',
    title:'Je continue',subtitle:'Qui suis-je ? · weiterarbeiten',
    description:'Sie führen sieben Übungen aus Woche 37 weiter. Übung 4 wird diese Woche ausgelassen.',
    homeLead:'Woche 38 führt Ihren Lernstand aus Woche 37 weiter. Sie sehen sieben bekannte Übungen; Übung 4 ist bewusst nicht mehr dabei.',
    status:'previous',continuationOf:'woche-37-2026',href:'module/woche-38/index.html',
    duration:'Weiterarbeit · individuell',missions:7,storageKey:'franzoesischLernatelierW37_v1',
    sharedProgressWith:'woche-37-2026',
    facts:['7 Übungen aus Woche 37','Übung 4 ausgelassen','Stand aus Woche 37 übernommen'],
    tags:['Weiterarbeiten','Sprechen','Interagieren','Beruf'],
    visual:{number:'38',phraseA:'Je continue.',phraseB:'À mon rythme.'},
    heroLogo:'assets/logo-se-presenter-christoph.png',
    levels:FRANZ_LEVELS_37,missionList:FRANZ_MISSIONS_38,training:FRANZ_TRAINING_37
  }
  ,{
    id:'woche-42-2026',week:42,schoolYear:'2026/27',topicId:'retour-2026',
    title:'De retour',subtitle:'Une petite histoire qui compte',
    description:'Pflicht und Wahl: sechs Lernziele und viele Trainings zur schriftlichen Lernkontrolle in Woche 43.',
    homeLead:'Lernkontrolle in Woche 43: Trainieren Sie gezielt und gestalten Sie Ihre Lektion mit Pflicht- und Wahlangeboten.',
    status:'previous',href:'module/woche-42/index.html',duration:'90 Minuten',missions:8,
    storageKey:'franzoesischLernatelierW42_v1',
    facts:['90 Minuten','Pflicht + Wahl','Lernkontrolle Woche 43'],
    tags:['Testvorbereitung','Wortschatz','Selbstgesteuert','Wahl'],
    visual:{number:'42',phraseA:'De retour.',phraseB:'Et toi ?'},heroLogo:'assets/retour.jpg',
    levels:FRANZ_LEVELS_37,
    missionList:[{"id": 1, "title": "Prüfungs-Kompass", "description": "Lernkontrolle Woche 43 verstehen und gezielt vorbereiten", "time": "5 Min.", "form": "Einzelarbeit", "label": "Bekannter Wortschatz", "symbol": "1"}, {"id": 2, "title": "Retour à deux", "description": "Wieder ins Gespräch kommen und die Rollen tauschen", "time": "4 Min.", "form": "Partnerarbeit", "label": "A fragt, B antwortet", "symbol": "2"}, {"id": 3, "title": "Trois messages", "description": "Drei kleine Erlebnisse verstehen und Belege finden", "time": "9 Min.", "form": "Einzelarbeit", "label": "Hören und verstehen", "symbol": "3"}, {"id": 4, "title": "Le labo des phrases", "description": "Über Vergangenes sprechen und typische Fehler verbessern", "time": "9 Min.", "form": "Einzelarbeit", "label": "Sprache entdecken", "symbol": "4"}, {"id": 5, "title": "Mon moment", "description": "Eine kurze Geschichte mit passenden Satzbausteinen schreiben", "time": "7 Min.", "form": "Einzelarbeit", "label": "Eigener Sprechtext", "symbol": "5"}, {"id": 6, "title": "L’interview", "description": "Fragen stellen, reagieren und wirklich nachfragen", "time": "11 Min.", "form": "Partnerarbeit", "label": "Zwei Rollen, zwei Runden", "symbol": "6"}, {"id": 7, "title": "La capsule", "description": "Feedback nutzen, 60 bis 75 Sekunden sprechen und die Aufnahme prüfen", "time": "22 Min.", "form": "EA und PA", "label": "Überarbeiten und sprechen", "symbol": "7"}, {"id": 8, "title": "Bilan", "description": "Neues selbst anwenden und den nächsten Lernschritt festlegen", "time": "8 Min.", "form": "Einzelarbeit", "label": "Transfer und Lernpass", "symbol": "8"}],
    training:FRANZ_TRAINING_37
  },{
    id:'woche-43-2026',week:43,schoolYear:'2026/27',topicId:'verbes-opinion-2026',
    title:'Les 10 verbes',subtitle:'Donner son opinion',
    description:'Nach der Lernkontrolle selbständig weiterarbeiten: zehn wichtige Verben im Présent und Meinungen mit Begründung.',
    homeLead:'Test fertig? Beginnen Sie in Ruhe und allein mit Woche 43. Verben kennenlernen, üben und die eigene Meinung begründen.',
    status:'previous',href:'module/woche-43/index.html',duration:'2 Lektionen mit Test und Sprechphasen',missions:4,
    storageKey:'franzoesischLernatelierW43_v1',
    facts:['Nach dem Test selbständig','Zehn Verben im Présent','Meinungen mit parce que'],
    tags:['Neues Thema','Selbständig','Sprechen','Alltag & Beruf'],
    visual:{number:'43',phraseA:'Je pense que…',phraseB:'Parce que…'},
    heroLogo:'assets/week43-mark.svg',
    levels:FRANZ_LEVELS_37,
    missionList:[
      {id:1,title:'Die 10 Verben kennenlernen',description:'Konjugation und Bedeutung mit Beispielen ansehen',time:'5–10 Min.',form:'Einzelarbeit',symbol:'1'},
      {id:2,title:'Verben üben',description:'Zehn kurze Sätze mit unmittelbarem Feedback',time:'10 Min.',form:'Einzelarbeit',symbol:'2'},
      {id:3,title:'Meinung sagen und begründen',description:'Satzanfänge entdecken und eine eigene Meinung zusammensetzen',time:'10–15 Min.',form:'Einzelarbeit',symbol:'3'},
      {id:4,title:'Anwenden und prüfen',description:'Entscheidungen aus Schule und Schnupperlehre',time:'10 Min.',form:'Einzelarbeit',symbol:'4'}
    ],
    training:[
      {id:'cards',title:'Zehn Verben',subtitle:'Présent',description:'Die Formen der zehn wichtigen Verben ansehen und anwenden.',icon:'cards',color:'sky',time:'5–10 Min.'},
      {id:'reaction',title:'Meine Meinung',subtitle:'Je pense que…',description:'Meinung und Grund zu Alltag und Beruf zusammenstellen.',icon:'bolt',color:'mint',time:'5–10 Min.'},
      {id:'expert',title:'Transfer',subtitle:'Anwenden',description:'Entscheidungen verstehen, Formen prüfen und eigene Gründe geben.',icon:'mic',color:'violet',time:'10 Min.'}
    ]
  }
];
 
// Kleine Anpassungen der bestehenden Startseite an die jeweils aktuelle Woche.
// Die Wochenmodule laden nur den Katalog.
if (!document.currentScript?.hasAttribute('data-catalog-only')) {
window.addEventListener('DOMContentLoaded', () => setTimeout(() => {
  const current = window.FRANZ_MODULES.find(module => module.status === 'current');
  if (!current) return;
  const cinema = document.querySelector('.cinema51');
  if (cinema) cinema.hidden = current.id !== 'woche-51-2026';
  const lead = document.getElementById('homeLead');
  if (lead && current.homeLead) lead.textContent = current.homeLead;

  const heroVisual = document.querySelector('.week-hero-visual');
  if (heroVisual && current.week >= 37) {
    heroVisual.classList.add('has-custom-week-logo');
    if (!heroVisual.querySelector('.week-hero-logo')) {
      const logo = document.createElement('img');
      logo.className = 'week-hero-logo';
      logo.src = current.heroLogo || 'assets/logo-se-presenter-christoph.png';
      logo.alt = 'Se présenter';
      heroVisual.appendChild(logo);
    }
  }
  const existingLogo = document.querySelector('.week-hero-logo');
  if (existingLogo) { existingLogo.src=current.heroLogo || 'assets/logo-se-presenter-christoph.png'; existingLogo.alt=current.week>=46?current.title:current.week===45?'On fait une bonne affaire !':current.week===44?'Un après-midi avec 30 francs':current.week===42?'De retour':'Se présenter'; }
  const visualNumber = document.querySelector('.visual-number');
  if (visualNumber) visualNumber.textContent = current.visual?.number || current.week;
  const cardA = document.querySelector('.speech-card.card-a');
  const cardB = document.querySelector('.speech-card.card-b');
  if (cardA) cardA.textContent = current.visual?.phraseA || 'Bonjour !';
  if (cardB) cardB.textContent = current.visual?.phraseB || 'Ça va ?';
  const demo = document.querySelector('.exercise-example small');
  if (demo) demo.textContent = current.week === 51 ? 'Beispiel aus Woche 51' : current.week === 47 ? 'Beispiel aus dem Uhrzeitentraining' : 'Beispiel aus «Qui suis-je ?»';

  const coming = document.querySelector('.coming-card');
  if (coming) {
    const week = Number(current.week) + 1;
    const label = coming.querySelector('span');
    const title = coming.querySelector('h2');
    const text = coming.querySelector('p');
    if (label) label.textContent = `Woche ${week}`;
    if (title) title.textContent = `Woche ${week} erscheint hier.`;
    if (text) text.textContent = 'Sobald neue Inhalte veröffentlicht sind, können Sie an dieser Stelle weiterarbeiten.';
  }

  // Woche 36 zeigt bewusst nur noch den Restweg Bordeaux → Marseille → Nice.
  const w36 = window.FRANZ_MODULES.find(module => module.id === 'woche-36-2026');
  if (w36) {
    let previous = {};
    try { previous = JSON.parse(localStorage.getItem(w36.storageKey) || '{}'); } catch (_) {}
    const rest = [7,5,8];
    const done = rest.filter(id => previous?.missionDone?.[id]).length;
    const pct = Math.round(done / rest.length * 100);
    [...document.querySelectorAll('.week-list-card')].forEach(card => {
      if (card.querySelector('h2')?.textContent?.trim() !== 'Bienvenue') return;
      const copy = card.querySelector('.week-list-copy p');
      if (copy) copy.textContent = 'Abschlussweg: Bordeaux vorbereiten → 20 Questions in Dreiergruppen → Marseille → Nice.';
      const progressLabel = card.querySelector('.week-list-progress span');
      const progressValue = card.querySelector('.week-list-progress strong');
      const progressBar = card.querySelector('.progress-track span');
      if (progressLabel) progressLabel.textContent = `${done} von 3 Abschluss-Escales`;
      if (progressValue) progressValue.textContent = `${pct}%`;
      if (progressBar) progressBar.style.width = `${pct}%`;
      const button = card.querySelector('.week-list-actions a');
      if (button) button.textContent = done === 3 ? 'Nochmals öffnen' : 'Restweg öffnen';
    });
  }
}, 0));

// Der Wochen-38-Adapter muss vor cloud-account.js laufen:
// Er verwendet online weiterhin denselben Lernstand wie Woche 37.
if (document.readyState === 'loading' && window.FRANZ_MODULES.some(m => m.week === 38 && m.status === 'current')) {
  document.write('<script src="assets/week38-home.js?v=20260917-w38-2"><\/script>');
}

if (document.readyState === 'loading' && !window.FRANZ_MODULES.find(m => m.status === 'current')?.ownTraining) {
  document.write('<script src="assets/topic-training.js?v=20260913-topic2"><\/script>');
}

// Gemeinsamer Lesbarkeits-/Vollbildstandard fuer die Hauptseite.
(() => {
  if (document.querySelector('script[data-franz-workspace-ui]')) return;
  const script = document.createElement('script');
  script.src = 'assets/ui-workspace.js?v=20260909-ux14';
  script.dataset.franzWorkspaceUi = '1';
  document.head.appendChild(script);
})();


// Direkteinstieg für die Lehrperson auf franzatelier.com.
// Der Link ist nur sichtbar, wenn genau die Lehrpersonen-E-Mail im Lernatelier angemeldet ist.
// Die eigentliche Zugriffskontrolle bleibt Cloudflare Access auf /lehrperson/.
(() => {
  const ACCOUNT_KEY = 'franzLernatelierLearner_v1';
  const TEACHER_EMAIL = 'christoph.marti@bffbern.ch';

  function getEmail() {
    try {
      return String(JSON.parse(localStorage.getItem(ACCOUNT_KEY) || '{}')?.email || '').trim().toLowerCase();
    } catch (_) {
      return '';
    }
  }

  function installStyle() {
    if (document.getElementById('teacher-entry-style')) return;
    const style = document.createElement('style');
    style.id = 'teacher-entry-style';
    style.textContent = `
      .teacher-entry-link{
        min-height:42px;display:inline-flex;align-items:center;gap:8px;padding:7px 12px;
        border:1px solid #a8c9c3;border-radius:12px;background:#f3fbf9;color:#0b315f;
        text-decoration:none;font-weight:900;white-space:nowrap
      }
      .teacher-entry-link[hidden]{display:none!important}
      .teacher-entry-link:hover{border-color:#177c73;background:#e7f4f1}
      .teacher-entry-link>span{
        width:28px;height:28px;display:grid;place-items:center;border-radius:9px;
        background:#0b315f;color:#fff;font-size:11px;letter-spacing:.03em
      }
      .teacher-entry-link>strong{font-size:13px}
      @media(max-width:920px){.teacher-entry-link>strong{display:none}.teacher-entry-link{padding:6px}}
    `;
    document.head.appendChild(style);
  }

  function updateTeacherLink() {
    const actions = document.querySelector('.header-actions');
    if (!actions) return;
    installStyle();

    let link = actions.querySelector('[data-teacher-entry]');
    if (!link) {
      link = document.createElement('a');
      link.href = 'lehrperson/';
      link.dataset.teacherEntry = '1';
      link.className = 'teacher-entry-link';
      link.setAttribute('aria-label', 'Lehrpersonenbereich öffnen');
      link.innerHTML = '<span aria-hidden="true">LP</span><strong>Lehrpersonenbereich</strong>';
      actions.insertBefore(link, actions.firstChild);
    }
    link.hidden = getEmail() !== TEACHER_EMAIL;
  }

  function startTeacherLink() {
    updateTeacherLink();
    const emailNode = document.querySelector('[data-learner-email]');
    if (emailNode) new MutationObserver(updateTeacherLink).observe(emailNode, {childList:true,subtree:true,characterData:true});
    window.addEventListener('pageshow', updateTeacherLink);
    window.addEventListener('focus', updateTeacherLink);
    window.addEventListener('storage', event => { if (event.key === ACCOUNT_KEY) updateTeacherLink(); });
    let n = 0;
    const timer = setInterval(() => { updateTeacherLink(); if (++n >= 12) clearInterval(timer); }, 500);
  }

  document.readyState === 'loading'
    ? document.addEventListener('DOMContentLoaded', startTeacherLink, {once:true})
    : startTeacherLink();
})();
}
