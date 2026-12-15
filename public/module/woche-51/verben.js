const V = [
  {
    "v":"aller","de":"gehen, fahren","f":["vais","vas","va","allons","allez","vont"],"pp":"allé",
    "fr":"Je vais à la gare.","tr":"Ich gehe zum Bahnhof.",
    "note":"Das Ziel steht hier nach «à». Merken Sie sich «je vais», «nous allons» und «ils vont» einzeln.",
    "pc":"Léa est allée à la gare.","pct":"Léa ist zum Bahnhof gegangen."
  },
  {
    "v":"venir","de":"kommen","f":["viens","viens","vient","venons","venez","viennent"],"pp":"venu",
    "fr":"Tu viens chez moi ce soir ?","tr":"Kommst du heute Abend zu mir?",
    "note":"Die Person kommt zu mir. Achten Sie auf den Wechsel von «je viens» zu «nous venons».",
    "pc":"Mes amis sont venus chez moi.","pct":"Meine Freunde sind zu mir gekommen."
  },
  {
    "v":"arriver","de":"ankommen","f":["arrive","arrives","arrive","arrivons","arrivez","arrivent"],"pp":"arrivé",
    "fr":"J’arrive à Berne à huit heures.","tr":"Ich komme um acht Uhr in Bern an.",
    "note":"Bern ist das Ziel. Vor einem Vokal wird «je» zu «j’».",
    "pc":"Inès est arrivée à Berne à huit heures.","pct":"Inès ist um acht Uhr in Bern angekommen."
  },
  {
    "v":"partir","de":"abfahren, weggehen","f":["pars","pars","part","partons","partez","partent"],"pp":"parti",
    "fr":"Je pars de Berne à huit heures.","tr":"Ich fahre um acht Uhr in Bern ab.",
    "note":"«De Berne» zeigt den Startort. Vergleichen Sie «je pars» und «il part».",
    "pc":"Noé est parti de Berne à huit heures.","pct":"Noé ist um acht Uhr in Bern abgefahren."
  },
  {
    "v":"entrer","de":"hineingehen, eintreten","f":["entre","entres","entre","entrons","entrez","entrent"],"pp":"entré",
    "fr":"Nous entrons dans le café.","tr":"Wir gehen ins Café hinein.",
    "note":"Der Weg führt von draussen nach drinnen. «Dans le café» zeigt, wohin es geht.",
    "pc":"Les deux amies sont entrées dans le café.","pct":"Die beiden Freundinnen sind ins Café gegangen."
  },
  {
    "v":"sortir","de":"hinausgehen, herauskommen","f":["sors","sors","sort","sortons","sortez","sortent"],"pp":"sorti",
    "fr":"Lina sort de la gare.","tr":"Lina kommt aus dem Bahnhof heraus.",
    "note":"Der Weg führt nach draussen. Vergleichen Sie «elle sort» und «elles sortent».",
    "pc":"Lina est sortie de la gare.","pct":"Lina ist aus dem Bahnhof herausgekommen."
  },
  {
    "v":"monter","de":"hinaufgehen, einsteigen","f":["monte","montes","monte","montons","montez","montent"],"pp":"monté",
    "fr":"Je monte au premier étage.","tr":"Ich gehe in den ersten Stock hinauf.",
    "note":"Bei einem Stockwerk geht es nach oben. «Monter dans le train» bedeutet «in den Zug einsteigen».",
    "pc":"Les deux garçons sont montés au premier étage.","pct":"Die beiden Jungen sind in den ersten Stock hinaufgegangen."
  },
  {
    "v":"descendre","de":"hinuntergehen, aussteigen","f":["descends","descends","descend","descendons","descendez","descendent"],"pp":"descendu",
    "fr":"Du premier étage, je descends au rez-de-chaussée.","tr":"Vom ersten Stock gehe ich ins Erdgeschoss hinunter.",
    "note":"Hier geht es nach unten. «Descendre du bus» bedeutet «aus dem Bus aussteigen».",
    "pc":"Zoé est descendue du bus à la gare.","pct":"Zoé ist am Bahnhof aus dem Bus ausgestiegen."
  },
  {
    "v":"passer","de":"vorbeikommen, über einen Ort fahren","f":["passe","passes","passe","passons","passez","passent"],"pp":"passé",
    "fr":"Pour aller à Lausanne, je passe par Berne.","tr":"Auf dem Weg nach Lausanne fahre ich über Bern.",
    "note":"«Par Berne» zeigt einen Ort unterwegs. Das Ziel ist Lausanne.",
    "pc":"Le train est passé par Berne.","pct":"Der Zug ist über Bern gefahren."
  },
  {
    "v":"rester","de":"bleiben","f":["reste","restes","reste","restons","restez","restent"],"pp":"resté",
    "fr":"Je reste ici jusqu’à midi.","tr":"Ich bleibe bis Mittag hier.",
    "note":"Der Ort bleibt gleich. «Jusqu’à midi» sagt, wie lange die Person hier bleibt.",
    "pc":"Mia est restée à la gare.","pct":"Mia ist am Bahnhof geblieben."
  },
  {
    "v":"tomber","de":"fallen, stürzen","f":["tombe","tombes","tombe","tombons","tombez","tombent"],"pp":"tombé",
    "fr":"Mon billet tombe par terre.","tr":"Mein Billett fällt auf den Boden.",
    "note":"«Mon billet» ist ein einzelner Gegenstand. Dazu passt die gleiche Form wie bei «il».",
    "pc":"Mes clés sont tombées par terre.","pct":"Meine Schlüssel sind auf den Boden gefallen."
  },
  {
    "v":"rentrer","de":"nach Hause gehen, heimkehren","f":["rentre","rentres","rentre","rentrons","rentrez","rentrent"],"pp":"rentré",
    "fr":"Après les cours, je rentre à la maison.","tr":"Nach dem Unterricht gehe ich nach Hause.",
    "note":"«À la maison» zeigt das Ziel. Die Person ist auf dem Heimweg.",
    "pc":"Les deux sœurs sont rentrées à la maison.","pct":"Die beiden Schwestern sind nach Hause gegangen."
  },
  {
    "v":"revenir","de":"zurückkommen","f":["reviens","reviens","revient","revenons","revenez","reviennent"],"pp":"revenu",
    "fr":"Je suis au café. Tu reviens ici demain ?","tr":"Ich bin im Café. Kommst du morgen hierher zurück?",
    "note":"Die Person kommt wieder zu mir an diesen Ort. Vergleichen Sie «nous venons» und «nous revenons».",
    "pc":"Noé est revenu ici à midi.","pct":"Noé ist um Mittag hierher zurückgekommen."
  },
  {
    "v":"retourner","de":"zurückgehen, zurückfahren","f":["retourne","retournes","retourne","retournons","retournez","retournent"],"pp":"retourné",
    "fr":"Mon sac est encore à l’école. Je retourne à l’école.","tr":"Meine Tasche ist noch in der Schule. Ich gehe zur Schule zurück.",
    "note":"Ich bin jetzt woanders und gehe von hier zurück an einen früheren Ort.",
    "pc":"Inès est retournée à l’école pour prendre son sac.","pct":"Inès ist zur Schule zurückgegangen, um ihre Tasche zu holen."
  },
  {
    "v":"naître","de":"geboren werden","f":["nais","nais","naît","naissons","naissez","naissent"],"pp":"né",
    "fr":"En 1920, Clara naît à Neuchâtel.","tr":"1920 wird Clara in Neuenburg geboren.",
    "note":"In einem kurzen Porträt kann man frühere Ereignisse in der Gegenwart erzählen. Achten Sie auf das «î» in «elle naît».",
    "pc":"Clara est née à Neuchâtel en 1920.","pct":"Clara wurde 1920 in Neuenburg geboren."
  },
  {
    "v":"devenir","de":"werden","f":["deviens","deviens","devient","devenons","devenez","deviennent"],"pp":"devenu",
    "fr":"En 1945, Clara devient photographe.","tr":"1945 wird Clara Fotografin.",
    "note":"Clara beginnt einen neuen Beruf. Vergleichen Sie «elle vient» und «elle devient».",
    "pc":"Clara est devenue photographe en 1945.","pct":"Clara wurde 1945 Fotografin."
  },
  {
    "v":"mourir","de":"sterben","f":["meurs","meurs","meurt","mourons","mourez","meurent"],"pp":"mort",
    "fr":"Clara meurt en 2008 à Lausanne.","tr":"Clara stirbt 2008 in Lausanne.",
    "note":"Das Porträt endet mit Claras Todesjahr. Bei «elle meurt» wechselt «ou» zu «eu».",
    "pc":"Clara est morte en 2008 à Lausanne.","pct":"Clara ist 2008 in Lausanne gestorben."
  }
]
;
