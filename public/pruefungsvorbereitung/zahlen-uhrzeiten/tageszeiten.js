(() => {
  "use strict";
  const z = window.ZTRAIN;
  const periods = {
    matin: {de:"am Morgen", fr:"du matin"},
    "apres-midi": {de:"am Nachmittag", fr:"de l’après-midi"},
    soir: {de:"am Abend", fr:"du soir"},
    nuit: {de:"in der Nacht", fr:"la nuit"}
  };
  const digital = (h, m) => String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");

  const lesson = `
    <div class="callout"><strong>Wichtig für die Lernkontrolle</strong><p>Uhrzeiten kommen im Hörteil, bei den Gesprächszeiten und in den gemischten Aufgaben vor. Wenn Sie eine Gesprächszeit angeben sollen, zählt auch die Tageszeit. Üben Sie, dieselbe Uhrzeit als ganzen Satz zu sagen und zu schreiben.</p></div>
    <h3>Vier Tageszeiten im Überblick</h3>
    <table class="day-overview" aria-label="Tageszeiten mit französischen Beispielsätzen"><thead><tr><th scope="col">Situation</th><th scope="col">Auf Französisch</th><th scope="col">Beispiel</th></tr></thead><tbody>
    <tr><td>am Morgen</td><td lang="fr">du matin</td><td>09:30 = <span lang="fr">Il est neuf heures et demie du matin.</span> <span data-day-audio="0930"></span></td></tr>
    <tr><td>am Nachmittag</td><td lang="fr">de l'après-midi</td><td>14:15 = <span lang="fr">Il est deux heures et quart de l'après-midi.</span> <span data-day-audio="1415"></span></td></tr>
    <tr><td>am Abend</td><td lang="fr">du soir</td><td>19:00 = <span lang="fr">Il est sept heures du soir.</span> <span data-day-audio="1900"></span></td></tr>
    <tr><td>in der Nacht</td><td lang="fr">la nuit</td><td>02:45 = <span lang="fr">Il est trois heures moins le quart la nuit.</span> <span data-day-audio="0245"></span></td></tr>
    </tbody></table>
    <h3>Wie baue ich meinen Satz auf?</h3>
    <ol>
      <li><strong>Starten Sie mit <span lang="fr">Il est</span>.</strong> Das heisst «Es ist». Die Uhrzeit in einem Gespräch verwendet meist die Zahlen 1 bis 12. Für 14 Uhr nehmen Sie also <span lang="fr">deux heures</span>. Bei 1 Uhr steht <span lang="fr">une heure</span>.</li>
      <li><strong>Schauen Sie auf die Minuten.</strong> Zur vollen Stunde folgt direkt die Tageszeit. Bei :15 bleiben Sie bei der Stunde und ergänzen <span lang="fr">et quart</span>. Bei :30 bleibt die Stunde ebenfalls stehen und Sie ergänzen <span lang="fr">et demie</span>.</li>
      <li><strong>Bei :45 denken Sie eine Stunde weiter.</strong> Um 02:45 fehlen 15 Minuten bis drei Uhr. Beginnen Sie mit <span lang="fr">trois heures</span> und ziehen Sie das Viertel mit <span lang="fr">moins le quart</span> ab.</li>
      <li><strong>Ergänzen Sie die Tageszeit.</strong> Lesen Sie den deutschen Hinweis. «Am Abend» ergibt <span lang="fr">du soir</span>. «In der Nacht» üben Sie mit <span lang="fr">la nuit</span>. Lesen Sie den ganzen Satz laut.</li>
    </ol>
    <h3>Welche Tageszeit passt?</h3>
    <p><strong>07:00 und 19:00</strong> sehen auf der Zeigeruhr gleich aus. Erst das Ende des Satzes macht den Unterschied hörbar: <span lang="fr">Il est sept heures <strong>du matin</strong>.</span> Beim Abendessen sagen Sie: <span lang="fr">Il est sept heures <strong>du soir</strong>.</span></p>
    <p><strong>Mitten in der Nacht oder schon am Morgen?</strong> Um zwei Uhr nach Mitternacht hört man im Alltag häufig <span lang="fr">deux heures du matin</span>. Wer betont, dass etwas mitten in der Nacht passiert, kann auch <span lang="fr">deux heures la nuit</span> sagen. Lesen Sie deshalb den Auftrag: Verlangt er ausdrücklich den Ausdruck für «in der Nacht», setzen Sie <span lang="fr">la nuit</span> ein. Auch beim Wechsel zwischen Nachmittag und Abend hilft die beschriebene Situation.</p>
    <details><summary>Drei Stolperstellen mit Beispiel</summary><ul>
      <li><strong>Halb acht am Morgen</strong> ist 07:30. Im Französischen starten Sie bei sieben: <span lang="fr">Il est sept heures et demie du matin.</span></li>
      <li><strong>Viertel vor acht am Abend</strong> ist 19:45. Nennen Sie die kommende Stunde: <span lang="fr">Il est huit heures moins le quart du soir.</span></li>
      <li><strong>Mittag und Mitternacht</strong> enthalten die Tageszeit bereits. 12:30 heisst <span lang="fr">Il est midi et demi.</span> 00:30 heisst <span lang="fr">Il est minuit et demi.</span> Nach <span lang="fr">midi</span> und <span lang="fr">minuit</span> steht <span lang="fr">demi</span>, nach <span lang="fr">heure(s)</span> steht <span lang="fr">demie</span>.</li>
    </ul></details>`;

  const contexts = {
    matin: [
      [9,30,"Sie schauen am Morgen in der ersten Pause auf Ihr Handy."],
      [7,0,"Sie schauen am Morgen beim Frühstück auf die Küchenuhr."],
      [6,15,"Sie nehmen am Morgen den ersten Bus zur Arbeit."],
      [8,45,"Sie warten am Morgen vor dem Klassenzimmer."],
      [10,0,"Sie stellen am Vormittag im Praktikum eine Uhr."],
      [5,45,"Sie beginnen Ihren Morgen früh und machen sich bereit für den Zug."]
    ],
    "apres-midi": [
      [14,15,"Sie treffen sich am Nachmittag nach dem Unterricht."],
      [15,0,"Sie kaufen am Nachmittag ein Geschenk."],
      [16,30,"Sie spielen am Nachmittag Basketball."],
      [14,45,"Sie verabreden sich am Nachmittag in der Bibliothek."],
      [13,0,"Sie kehren am frühen Nachmittag aus der Mittagspause zurück."],
      [16,15,"Sie schicken am Nachmittag die Uhrzeit des Trainings."]
    ],
    soir: [
      [19,0,"Sie sitzen am Abend mit Freunden beim Essen."],
      [20,30,"Sie schauen am Abend einen Film."],
      [21,15,"Sie sprechen am Abend mit einer Freundin."],
      [19,45,"Sie warten am Abend vor dem Konzertsaal."],
      [18,15,"Sie eröffnen am frühen Abend das Schulfest."],
      [22,0,"Sie räumen am späten Abend nach der Feier auf."]
    ],
    nuit: [
      [2,45,"Sie wachen mitten in der Nacht auf."],
      [1,0,"Sie notieren während der Nachtschicht die Uhrzeit."],
      [3,15,"Ein Unwetter weckt Sie in der Nacht."],
      [2,30,"Sie warten mitten in der Nacht auf den Nachtbus."],
      [4,0,"Sie sehen während einer Nachtwanderung auf die Uhr."],
      [1,45,"Sie hören in der Nacht ein Geräusch auf dem Gang."]
    ]
  };
  const minutes = {
    0: {fr:"", de:"Zur vollen Stunde folgt die Tageszeit direkt auf heure oder heures."},
    15: {fr:"et quart", de:"Bei :15 bleiben Sie bei der angezeigten Stunde."},
    30: {fr:"et demie", de:"Bei :30 bleiben Sie bei der angezeigten Stunde. Nach heure(s) steht demie mit Schluss-e."},
    45: {fr:"moins le quart", de:"Bei :45 nennen Sie die nächste volle Stunde und ziehen eine Viertelstunde ab."}
  };
  function sentence(period, [h, m, scene]) {
    const day = periods[period];
    const forms = z.timeTalk(h, m, period).map(form => "Il est " + form + ".");
    const spokenHour = (h + (m === 45 ? 1 : 0)) % 12 || 12;
    const hourWords = z.time24(spokenHour, 0)[0];
    const minute = minutes[m];
    return {
      id:"tz-satz-" + period + "-" + h + "-" + m, kind:"daySentence", points:2, h, m, period,
      prompt:scene + " Es ist " + digital(h,m) + ". Schreiben Sie die Gesprächszeit als ganzen französischen Satz. Geben Sie «" + day.de + "» ausdrücklich an.",
      answer:forms[0], accept:forms.slice(1),
      tip:"Beginnen Sie mit Il est. " + minute.de + " Denken Sie an den Ausdruck für «" + day.de + "».",
      why:"«Il est» eröffnet den Satz. " + minute.de + " Die Stunde lautet «" + hourWords + "»." +
        (minute.fr ? " Der Ausdruck für die Minuten ist «" + minute.fr + "»." : "") +
        " «" + day.de + "» ergibt «" + day.fr + "»."
    };
  }
  function select(id, period, prompt, choices, index, tip, why) {
    return {id:"tz-wahl-" + id,period,prompt,choices,answer:choices[index],tip,why};
  }
  const choices = [
    select("morgen-zuordnen","matin","Le réveil sonne. «Il est six heures et quart du matin.» Welche Digitalzeit zeigt der Wecker?",["06:45","18:15","06:15","18:45"],2,"Et quart bedeutet eine Viertelstunde nach der genannten Stunde.","Il est leitet die Uhrzeit ein. Six heures et quart ergibt 6:15. Du matin macht daraus 06:15."),
    select("morgen-korrigieren","matin","Es ist 08:30 am Morgen. Welcher Satz passt?",["Il est huit heures et demi du matin.","Il est huit heures et demie du matin.","Il est neuf heures et demie du matin.","Il est huit heures et demie du soir."],1,"Nach heures steht die weibliche Form der halben Stunde.","Il est + huit heures + et demie + du matin. Die Stunde bleibt bei acht, und demie hat nach heures ein Schluss-e."),
    select("morgen-ende","matin","Sie sprechen über den Unterricht um 10:00 am Morgen. Ergänzen Sie «Il est dix heures …».",["de l’après-midi","la nuit","du soir","du matin"],3,"Der Kontext nennt den Morgen.","Il est eröffnet den Satz. Dix heures ist genau zehn Uhr, ohne Minutenzusatz. Für den Morgen ergänzen Sie du matin."),
    select("nachmittag-zuordnen","apres-midi","«Il est quatre heures moins le quart de l’après-midi.» Wann beginnt das Treffen?",["15:45","16:15","03:45","16:45"],0,"Rechnen Sie von vier Uhr am Nachmittag eine Viertelstunde zurück.","Il est + quatre heures nimmt 16 Uhr als Bezug. Moins le quart bedeutet 15 Minuten davor. De l’après-midi ergibt 15:45."),
    select("nachmittag-korrigieren","apres-midi","Es ist 13:30 am Nachmittag. Wie sagen Sie die Zeit im Gespräch?",["Il est un heure et demi de l’après-midi.","Il est deux heures et demie de l’après-midi.","Il est une heure et demie de l’après-midi.","Il est une heure et demie du matin."],2,"Heure ist weiblich. Nach Mittag genügt die Uhrzeit auf der Zwölfstundenuhr.","Il est + une heure gibt 1 Uhr an. Et demie macht daraus halb zwei, und de l’après-midi ordnet die Zeit 13:30 zu."),
    select("nachmittag-ende","apres-midi","Die Nachmittagsvorstellung beginnt um 15:15. Ergänzen Sie «Il est trois heures et quart …».",["du après-midi","de l’après-midi","du soir","de matin"],1,"Vor après-midi steht l’ statt le.","Il est + trois heures + et quart ergibt 3:15. Der Nachmittag ergänzt de l’après-midi und macht 15:15 eindeutig."),
    select("abend-zuordnen","soir","«Il est huit heures et demie du soir.» Welche Zeit würden Sie für den Film reservieren?",["08:30","19:30","19:45","20:30"],3,"Im Französischen zählt man die halbe Stunde zur bereits begonnenen Stunde.","Il est + huit heures + et demie ergibt 8:30. Du soir bedeutet abends, also 20:30."),
    select("abend-korrigieren","soir","Es ist 20:45 am Abend. Welche Nachricht nennt die richtige Stunde und Tageszeit?",["Il est neuf heures moins le quart du soir.","Il est huit heures moins le quart du soir.","Il est neuf heures et quart du soir.","Il est neuf heures moins le quart du matin."],0,"Nennen Sie die Stunde, die in 15 Minuten beginnt.","Il est + neuf heures bezieht sich auf 21 Uhr. Moins le quart rechnet 15 Minuten zurück, du soir gibt den Abend an."),
    select("abend-ende","soir","Sie schauen beim Abendessen um 18:00 auf die Uhr. Ergänzen Sie «Il est six heures …» ausdrücklich mit «am Abend».",["du matin","la nuit","du soir","de l’après-midi"],2,"Gesucht ist der französische Ausdruck für den im Auftrag genannten Abend.","Il est + six heures entspricht 6 Uhr. Zur vollen Stunde kommt gleich die Tageszeit du soir. Damit ist 18:00 gemeint."),
    select("nacht-zuordnen","nuit","«Il est quatre heures moins le quart la nuit.» Wann war der Lärm zu hören?",["04:15","15:45","03:45","04:45"],2,"La nuit gibt die Nacht an. Rechnen Sie von vier Uhr aus rückwärts.","Il est + quatre heures nimmt vier Uhr als Bezug. Moins le quart ergibt 03:45. La nuit betont die Nacht."),
    select("nacht-korrigieren","nuit","Es ist 01:15 in der Nacht. Welcher Satz enthält den Ausdruck für «in der Nacht» aus der Übersicht?",["Il est une heure et quart la nuit.","Il est une heure moins le quart la nuit.","Il est deux heures et quart la nuit.","Il est une heure et quart du soir."],0,"Bleiben Sie bei ein Uhr und setzen Sie den Ausdruck für die Viertelstunde danach ein.","Il est + une heure steht im Singular. Et quart fügt 15 Minuten hinzu, und la nuit bezeichnet die Nacht."),
    select("nacht-ende","nuit","Es ist 03:30. Sie möchten ausdrücklich «in der Nacht» aus der Übersicht einsetzen: «Il est trois heures et demie …».",["du matin","de l’après-midi","du soir","la nuit"],3,"Welche Wendung sagt wörtlich, dass es Nacht ist?","Il est + trois heures + et demie ergibt 03:30. Hier ist ausdrücklich la nuit gesucht. Du matin wäre im Alltag für dieselbe Uhrzeit ebenfalls gebräuchlich.")
  ];
  const sentences = Object.entries(contexts).flatMap(([period, scenes]) => scenes.map(scene => sentence(period, scene)));
  z.modules.push({
    id:"tageszeiten",title:"Umgangssprachliche Uhrzeiten mit Tageszeit",short:"Morgen, Nachmittag, Abend & Nacht",
    goal:"Sie sagen und schreiben eine Uhrzeit als ganzen französischen Satz und wählen die Tageszeit, die zur Situation passt.",
    lesson,items:[...sentences,...choices]
  });
})();
