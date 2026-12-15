'use strict';
const wk=window.FRANZ_MODULES.find(m=>m.week===51);
const parts=wk.missionList.map(m=>m.anchor);
const groups=['Am Bahnhof','Im Gebäude','Unterwegs und beim Warten','Drei Wege zurück','Clara · Ein erfundenes Leben'];
const ranges=[[0,1,2,3],[4,5,6,7],[8,9,10],[11,12,13],[14,15,16]];
const goals=[
 ['Ich kann verstehen, wohin jemand unterwegs ist.','Ich kann Formen im Présent aus dem Gedächtnis schreiben.','Ich kann anhand einer Fahrkarte die Abholzeit klären.'],
 ['Ich kann in einem Bericht erkennen, wer was gemacht hat.','Ich kann die passende Form von être und das Partizip schreiben.','Ich kann in einer Nachricht die Verbgruppe an die Person anpassen.']
];
const skills=['Verstehen','Abruf','Anwendung'];
const fr=s=>'<span lang="fr">'+s+'</span>';
const route=(a,b)=>'<div class="route"><span>'+a+'</span><i aria-label="nach">⟶</i><span>'+b+'</span></div>';
const aux='je suis · tu es · il/elle est · nous sommes · vous êtes · ils/elles sont';
const auxArr=['suis','es','est','sommes','êtes','sont'];
const subjects=['je','tu','il / elle','nous','vous','ils / elles'];
function choice(i,line,ask,opts,answer,why,tip,extra={}){return {i,line,ask,opts,answer,why,tip,k:0,...extra}}
function write(i,line,ask,answer,why,tip,extra={}){return {i,line,ask,answer,why,tip,k:1,...extra}}
function present(i,line,n,extra={}){
 const v=V[i], a=v.f[n];
 return write(i,line,'Ergänzen Sie nur die Form im Présent (Gegenwart) von '+fr(v.v)+'.',a,fr(subjects[n]+' → '+a)+'. '+v.note,'Suchen Sie zuerst die Person. Welche Form passt zu '+fr(subjects[n])+'?',{n,type:'pr',...extra})
}
function past(i,line,n,end,extra={}){
 const p=V[i].pp, a=auxArr[n];
 return write(i,line,'Schreiben Sie beide Teile im Passé composé (Vergangenheit) von '+fr(V[i].v)+'.',a+' '+p+end,fr(subjects[n]+' → '+a)+' und '+fr(p+(end?' + '+end:'')+' → '+p+end)+'. '+({'':'Einzahl männlich.','e':'Einzahl weiblich.','s':'Mehrzahl männlich oder gemischt.','es':'Mehrzahl weiblich.'})[end],'Wer handelt? Wählen Sie die passende Form von '+fr('être')+'. Prüfen Sie dann Einzahl oder Mehrzahl und die Endung.',{n,end,type:'pc',k:2,...extra})
}
function recall(i,extra={}){
 return write(i,V[i].de,'Schreiben Sie die französische Grundform (Infinitiv) aus der Lernliste.',V[i].v,fr(V[i].fr)+' '+V[i].tr,'Das Verb beginnt mit '+fr(V[i].v.slice(0,2))+'…',{type:'word',de:true,...extra})
}
const scenes=[
 choice(2,'Inès · J’arrive à Berne à huit heures.','Was ist Bern für Inès?',['Start','Ziel'],'Ziel',fr('J’arrive')+' bedeutet «ich komme an». Ein möglicher Weg'+route('Thun','Bern · 08.00'),'Achten Sie auf das Verb vor dem Ort.'),
 recall(3),choice(1,'Je suis à la gare. Tu ___ ici ?','Sie stehen am Bahnhof. Jemand soll zu Ihnen kommen.',['vas','viens','pars'],'viens',fr('Tu viens ici ?')+' Die Bewegung führt zu Ihnen.'+route('Andere Person','Sie am Bahnhof'),'Von der anderen Person zu Ihnen.',{k:2,frOpts:true}),
 choice(7,'Nous descendons au rez-de-chaussée.','Wohin geht die Gruppe?',['Nach oben','Nach draussen','Nach unten'],'Nach unten',fr('Descendre')+' führt hier ins Erdgeschoss.','Die Gruppe startet im ersten Stock.'),
 recall(4),choice(5,'Le café ferme. Léa ___ du café.','Das Café schliesst. Léa geht hinaus.',['entre','sort','monte'],'sort',fr('Elle sort du café.')+' Sie verlässt das Café.','Die Bewegung führt von innen nach aussen.',{k:2,frOpts:true}),
 choice(8,'Le train passe par Fribourg.','Was erfahren Sie über Freiburg?',['Es liegt auf der Strecke.','Es ist der Abfahrtsort.','Es ist das Endziel.'],'Es liegt auf der Strecke.',fr('Par Fribourg')+' bedeutet «über Freiburg».','Welcher Ort liegt unterwegs?'),
 recall(10),choice(9,'Je ne prends pas le train. Je ___ ici.','Sie bleiben am gleichen Ort.',['pars','reste','tombe'],'reste',fr('Je reste ici.')+' Ich bleibe hier.','Es gibt keinen Ortswechsel.',{k:2,frOpts:true}),
 choice(12,'Je suis au studio. Tu reviens ici ce soir ?','Wohin soll die andere Person kommen?',['Zurück zu mir ins Studio','Von mir weg zur Schule','Zu sich nach Hause'],'Zurück zu mir ins Studio',fr('Ici')+' ist hier bei mir.'+route('Andere Person','Ich im Studio'),'Wo ist die Person, die «hier» sagt?'),
 recall(11),choice(13,'Je suis au café. Mon sac est au lycée. Je retourne au lycée.','Welche Skizze passt zum letzten Satz?',['Schule → Café','Café → Schule','Café → Zuhause'],'Café → Schule','Die Tasche ist noch dort. Ich gehe zurück.'+route('Café','Schule'),'Die Person ist jetzt im Café. Wo liegt die Tasche?',{k:2}),
 choice(15,'En 1945, Clara devient photographe.','Was geschieht 1945?',['Clara wird geboren.','Clara stirbt.','Clara wird Fotografin.'],'Clara wird Fotografin.',fr('Devenir')+' beschreibt hier den Beginn eines Berufs.','Achten Sie auf die Berufsbezeichnung.'),
 recall(16),choice(14,'En 1920, Clara ___ à Neuchâtel.','Der erste Satz nennt Claras Geburtsort. Welche Form passt?',['naît','meurt','devient'],'naît',fr('Clara naît')+' bedeutet «Clara wird geboren».','Denken Sie an den Anfang des Lebens.',{k:2,frOpts:true})
];
const shortTicket=route('Thun · 09.10','Bern · 09.35');
const ticket=route('Biel · 14.20','Bern · 14.47');
const yesterday=fr('Lina : « Nous sommes parties de Bienne à 17 h 10. »<br>Zoé : « Lina et moi, nous sommes arrivées à Berne à 17 h 38. »');
const bank={
 einstieg:[
 choice(3,'Je pars de Berne à huit heures.','Ist Bern für Noé der Start oder das Ziel?',['Start','Ziel'],'Start',fr('Je pars de Berne')+' heisst «Ich fahre in Bern ab». Die Fahrt könnte so aussehen.'+route('Bern · 08.00','Thun'),'Schauen Sie auf das Verb vor «de Berne».',{by:'Noé'}),
 choice(5,'Inès sort du train.','Wo ist Inès gleich?',['Im Zug','Auf dem Perron'],'Auf dem Perron',fr('Sortir du train')+' heisst «aus dem Zug steigen».','Geht der Weg nach drinnen oder draussen?'),
 present(0,'Je ___ à la gare.',0),present(1,'Nous ___ à vélo.',3),
 write(-1,'Elles ___ à la gare.','Ergänzen Sie das Verb «sein» im Présent.', 'sont',fr('Elles sont')+' bedeutet «sie sind».','Es geht um mehrere Personen.',{type:'aux',n:5})
 ],
 szenen:scenes,
 present:[
 choice(1,'Je viens. Nous venons.\nJe reviens. Nous revenons.','Welchen Teil behalten beide Formen mit «nous»?',['-viens','-venons','-vient'],'-venons','Das Stück vor '+fr('venir')+' bleibt stehen. '+fr('Nous venons, nous revenons, nous devenons.')+' Bei '+fr('je')+' steht dagegen '+fr('viens, reviens, deviens')+'.','Vergleichen Sie jeweils das Ende des zweiten Satzes.',{frOpts:true,intro:'Im Présent verändert sich das Verb selbst. Beispiel für «zurückkommen»'+route('re + viens','je reviens')}),
 write(15,'Nous de___ amis.','Ergänzen Sie nur das fehlende Stück von '+fr('devenir')+'.','venons',fr('de + venons → nous devenons')+' (wir werden).','Denken Sie an «wir kommen».'),
 present(12,'Nous ___ ici demain.',3),present(15,'Nous ___ pilotes.',3),
 present(0,'Les deux garçons ___ au stade.',5,{intro:fr('<b>Aller</b> · je vais, tu vas, il va<br>nous allons, vous allez, ils vont')+'<br>Lernen Sie diese Formen einzeln. Zwei Jungen entsprechen '+fr('ils')+'.'}),
 present(0,'Tu ___ à la gare ?',1),
 present(6,'Je ___ au deuxième étage.',0,{intro:'Bei vielen Verben auf '+fr('-er')+' fällt '+fr('-er')+' weg. Beispiel mit '+fr('rester')+'<br>'+fr('je rest<u>e</u> · tu rest<u>es</u> · elle rest<u>e</u> · nous rest<u>ons</u> · vous rest<u>ez</u> · elles rest<u>ent</u>')+'<br>Die Endungen '+fr('-e, -es, -ent')+' hört man hier nicht.'}),
 present(4,'J’___ dans la classe.',0,{tip:'Vor einem Vokal wird «je» zu «j’». Das «j’» steht schon da.'}),
 present(3,'Tous les matins, elles ___ à huit heures.',5,{intro:fr('Je pars · il part · nous partons')+'<br>Bei '+fr('elles')+' nehmen Sie den Stamm von '+fr('nous')+' und hängen '+fr('-ent')+' an.'}),
 present(1,'Nous ___ en train.',3),
 write(3,'Je ___ de Thoune à 9 h 10.','Sie schreiben vom Start Ihrer Fahrt. Ergänzen Sie das Verb für «abfahren».','pars',fr('Je pars de Thoune.')+' Thun ist der Start.','Achten Sie auf «de».',{intro:shortTicket,type:'pr',n:0,k:2}),
 write(2,'J’___ à Berne à 9 h 35.','Jetzt nennen Sie Ihre Ankunft. Ergänzen Sie das Verb.','arrive',fr('J’arrive à Berne.')+' Bern ist das Ziel.','Der erste Buchstabe des Verbs ist ein Vokal.',{intro:shortTicket,type:'pr',n:0,k:2})
 ],
 'check-a':[
 choice(8,'Je vais à Genève. Je passe par Lausanne.','Welche Stadt liegt auf dem Weg zum Ziel?',['Genf','Lausanne'],'Lausanne',fr('Par Lausanne')+' nennt die Zwischenstation.','Suchen Sie «par».'),
 choice(12,'Je suis à la salle de sport. Tu reviens ici à six heures ?','Wo wartet die Person?',['Zu Hause','In der Sporthalle','Am Bahnhof'],'In der Sporthalle',fr('Ici')+' verweist auf die Sporthalle.','Suchen Sie den Ort der schreibenden Person.'),
 present(3,'Les deux bus ___ à neuf heures.',5),present(15,'Nous ___ collègues en août.',3),
 write(2,'J’___ à Berne à 14 h 47.','Sie reisen mit diesem Zug. Melden Sie Ihre Ankunft mit dem passenden Verb.','arrive','Bern ist Ihr Ziel. '+fr('J’arrive à Berne à 14 h 47.'),'Die Form beginnt mit einem Vokal.',{intro:ticket,k:2,type:'pr',n:0}),
 choice(3,'Sam · Je viens te chercher à Berne à 14 h 20.','Sam will Sie abholen. Welche Antwort korrigiert den Irrtum?',['Oui, à 14 h 20 à Berne.','Non, à 14 h 47 à Bienne.','Non, à 14 h 20, je pars de Bienne. À 14 h 47 à Berne !'],'Non, à 14 h 20, je pars de Bienne. À 14 h 47 à Berne !','Die frühere Zeit gehört zum Start in Biel, die spätere zur Ankunft in Bern.','Vergleichen Sie Ort und Zeit auf dem Billett.',{intro:ticket,k:2,frOpts:true})
 ],
 aufbau:[
 choice(2,'Elle est arrivée à Berne.\nElles sont arrivées à Berne.','Markieren Sie alle Wortpaare, die sich ändern.',['Elle / Elles','est / sont','arrivée / arrivées','à / à','Berne / Berne'],'Elle / Elles|est / sont|arrivée / arrivées','Bei mehreren Freundinnen wechseln Person, Hilfsverb und Endung. '+fr('<u>Elle</u> <u>est</u> arrivé<u>e</u> → <u>Elles</u> <u>sont</u> arrivé<u>es</u>')+'.','Vergleichen Sie die beiden Sätze Wort für Wort.',{multi:true,frOpts:true,intro:'Gestern ist Inès angekommen. '+fr('<u>Elle</u> <u>est</u> arriv<u>ée</u>.')+'<br><b>Elle</b> ist das Subjekt. Es zeigt, wer handelt. Das Hilfsverb '+fr('est')+' hilft, die Vergangenheit zu bilden. '+fr('Arrivée')+' ist hier die angepasste Verbform (Partizip).'}),
 write(3,'Elles sont parti___.','Zwei Freundinnen sind abgefahren. Schreiben Sie nur die Endung.','es',fr('parti + es → parties')+'. Weiblich und mehrere.','Ein Buchstabe zeigt weiblich, einer die Mehrzahl.',{type:'end'}),
 write(-1,'Nous ___ à la maison.','Ergänzen Sie «wir sind».','sommes',fr('Nous sommes')+' heisst «wir sind».','Schauen Sie bei «nous» nach.',{n:3,type:'aux',intro:'Der Bauplan für unsere Beispiele<br><b>Wer + Form von '+fr('être')+' + angepasstes Partizip</b><br>'+fr(aux)+'<br>'+fr('Rester')+' bedeutet bleiben. Auch ohne Bewegung steht hier '+fr('être')+'. Bei '+fr('Elle a marché')+' (sie ist zu Fuss gegangen) steht dagegen '+fr('avoir')+'. Lernen Sie das Verb mit dem Satz.'}),
 write(0,'Vous ___ allés au cinéma.','Zwei Brüder sind ins Kino gegangen. Ergänzen Sie nur das Hilfsverb.','êtes',fr('Vous êtes')+' mit einem Dach auf dem ersten e.','Gesucht ist «ihr seid».',{n:4,type:'aux'}),
 write(11,'Tu ___ rentrée tôt.','Lina, du bist früh heimgekommen. Ergänzen Sie nur das Hilfsverb.','es',fr('Tu es')+' ohne t.','Suchen Sie «du bist».',{n:1,type:'aux'}),
 write(6,'monter → ___','Bilden Sie die Grundform des Partizips.','monté',fr('monter → monté')+'.','Was ersetzt «-er»?',{type:'pp',intro:fr('arriver → arrivé · rester → resté')+'<br>Bei unseren Verben auf '+fr('-er')+' wird daraus '+fr('-é')+'. Auch '+fr('aller → allé')+' folgt diesem Muster.'}),
 write(12,'revenir → ___','Bilden Sie das Partizip ohne Endung für Geschlecht oder Zahl.','revenu',fr('re + venu → revenu')+'.','Lassen Sie «re» stehen.',{type:'pp',intro:fr('venir → venu · devenir → devenu')+'<br>Ein Vorsatz ändert die Form von '+fr('venu')+' nicht.'}),
 write(5,'sortir → ___','Schreiben Sie die Grundform des Partizips.','sorti',fr('sortir → sorti')+'. Hier fällt das r weg.','Vergleichen Sie «partir → parti».',{type:'pp',intro:'Drei weitere Formen für unterwegs<br>'+fr('partir → parti · sortir → sorti · descendre → descendu')}),
 past(2,'Hier, elles ___ à la gare.',5,'es',{intro:'Zwei Freundinnen sind angekommen. Schreiben Sie die ganze Verbgruppe.'})
 ],
 formen:[
 choice(2,'Il est arrivé. Elle est arrivée.\nIls sont arrivés. Elles sont arrivées.','Welche Endung kommt für eine Frau zur Grundform hinzu?',['-s','-e','-es'],'-e',fr('arrivé + e → arrivée')+'. Für mehrere kommt ein s hinzu.','Vergleichen Sie die ersten beiden Sätze.',{intro:'Vergleichen Sie die letzten Buchstaben. Bei diesen vier Formen hören Sie den Unterschied nicht.'}),
 write(9,'Deux amis sont resté___.','Zwei Freunde sind geblieben. Schreiben Sie nur die Endung.','s',fr('resté + s → restés')+'.','Beide Freunde sind männlich.',{type:'end',intro:'Ohne Zusatz für einen Mann, '+fr('-e')+' für eine Frau, '+fr('-s')+' für mehrere Männer oder eine gemischte Gruppe, '+fr('-es')+' für mehrere Frauen.'}),
 write(16,'Clara est ___ en 2008.','Schreiben Sie das angepasste Partizip von '+fr('mourir')+'.','morte',fr('mort + e → morte')+'. Jetzt hört man das t.','Die Grundform endet mit t. Clara ist eine Frau.',{type:'agree',intro:'Claras Porträt in der Vergangenheit<br>'+fr('naître → né · devenir → devenu · mourir → mort')+'<br>Bei '+fr('mort')+' bleibt das t stumm. Bei '+fr('morte')+' hört man es.'}),
 past(14,'Clara ___ en 1920.',2,'e'),past(15,'Clara ___ photographe en 1945.',2,'e'),
 past(7,'Zoé ___ du bus.',2,'e'),past(3,'Hier, les deux amies ___ à midi.',5,'es'),
 past(4,'Tom et Léa ___ dans le musée.',5,'s'),past(11,'Les deux amies ___ à la maison.',5,'es')
 ],
 nachrichten:[
 past(0,'Je ___ à la gare.',0,'e',{by:'Inès · eine Frau'}),
 past(1,'Tu ___ en train ?',1,'',{by:'Frage an Noé · einen Mann'}),
 past(6,'Nous ___ dans le train.',3,'s',{by:'Noé und Inès'}),
 past(8,'Vous ___ par Berne ?',4,'es',{by:'Frage an Lina und Zoé · zwei Frauen'}),
 past(5,'Max ___ du train à Thoune.',2,''),
 past(10,'Mes clés ___ par terre.',5,'es',{intro:fr('Une clé')+' ist ein Schlüssel. Das Wort ist weiblich.'}),
 past(12,'Les deux garçons ___ ici à midi.',5,'s'),
 past(13,'Inès ___ au café pour prendre son sac.',2,'e'),
 past(9,'Nous ___ à Berne.',3,'es',{by:'Zwei Freundinnen'}),
 past(16,'La photographe ___ à Lausanne en 2008.',2,'e',{by:'Rückblick · Claras Porträt'})
 ],
 'check-b':[
 choice(5,'Malik est sorti de la gare. Nora est restée dans la gare.','Wer ist noch im Bahnhof?',['Malik','Nora','Beide'],'Nora',fr('Nora est restée')+' bedeutet «Nora ist geblieben».','Vergleichen Sie «sorti» und «restée».',{also:[9]}),
 choice(1,'Mes cousines sont venues à Berne.','Wer ist nach Bern gekommen?',['Ein Cousin','Eine Cousine','Mehrere Cousinen'],'Mehrere Cousinen',fr('Mes cousines')+' und '+fr('venues')+' zeigen weibliche Mehrzahl.','Prüfen Sie Zahl und Geschlecht.'),
 past(7,'Les deux frères ___ du tram.',5,'s',{k:1}),past(12,'Je ___ ici vers dix heures.',0,'e',{by:'Sara · eine Frau',k:1}),
 past(3,'Lina et Zoé ___ de Bienne à 17 h 10.',5,'es',{intro:'Sie berichten über zwei Freundinnen.'+route('Biel · 17.10','Bern · 17.38'),ask:'Schreiben Sie die Verbgruppe für «sind abgefahren».',k:2}),
 choice(2,'Paul · À 17 h 10, vous étiez déjà à Berne ?','Paul fragt, ob die Freundinnen schon um 17.10 Uhr in Bern waren. Welche Korrektur passt?',['Non, elles sont parties de Berne à 17 h 38.','Non, elles sont arrivées à Berne à 17 h 38.','Oui, elles sont arrivées à 17 h 10.'],'Non, elles sont arrivées à Berne à 17 h 38.','17.38 Uhr ist die Ankunft in Bern. 17.10 Uhr gehört zu Biel.','Welche der beiden Zeiten gehört zum Ziel?',{intro:yesterday,frOpts:true,k:2})
 ],
 extra:[
 choice(12,'Je suis à Berne. Tu es à Thoune. Tu ___ ici ce soir ?','Sie warten in Bern. Die andere Person soll wieder zu Ihnen kommen.',['reviens','retournes','rentres à la maison'],'reviens',fr('Tu reviens ici ?')+' Bewegung zu mir zurück.'+route('Thun','Ich in Bern'),'Achten Sie auf «ici».',{frOpts:true}),
 choice(13,'Maintenant, je suis à Thoune. Je ___ à Berne demain.','Sie fahren von hier zurück nach Bern. Wählen Sie das Verb für «an einen früheren Ort zurückgehen».',['reste','retourne','pars de'],'retourne','Jetzt geht es von hier weg.'+route('Ich in Thun','Bern'),'Sie sind jetzt in Thun.',{frOpts:true}),
 choice(5,'Elle est sortie du train.\nElle a sorti son billet.','In welchem Satz holt sie etwas hervor?',['Im ersten','Im zweiten'],'Im zweiten',fr('Elle a sorti son billet.')+' Sie hat ihr Billett hervorgeholt. Hier steht '+fr('avoir')+'.','Was ist im zweiten Satz das Billett?',{intro:'Zusatzwissen ausserhalb des Lernchecks. Ein Verb kann je nach Verwendung das Hilfsverb wechseln.'}),
 choice(8,'Il est passé par Berne.\nIl a passé deux jours à Berne.','Welcher Satz nennt die Dauer des Aufenthalts?',['Der erste','Der zweite'],'Der zweite',fr('Il a passé deux jours à Berne.')+' Er hat zwei Tage in Bern verbracht.','Suchen Sie eine Zeitspanne.'),
 choice(5,'Léa ___ sorti sa carte.','Léa hat ihre Karte hervorgeholt. Ergänzen Sie das Hilfsverb.',['est','a'],'a',fr('Léa a sorti sa carte.')+' Sie holt etwas hervor.','Vergleichen Sie mit dem Beispiel mit dem Billett.',{frOpts:true})
 ]
};

// A new context for each freely chosen verb. The index follows verben.js.
const contexts=[
 ['Les filles ___ en ville.',5,'es'],['Tu ___ au concert ?',1,''],['Nous ___ à Genève.',3,'es'],['Les trains ___ à midi.',5,'s'],
 ['Vous ___ dans la salle.',4,'s'],['Paul ___ de la classe.',2,''],['Emma ___ au troisième étage.',2,'e'],['Elles ___ du train.',5,'es'],
 ['Le bus ___ par le centre.',2,''],['Je ___ chez moi.',0,'e'],['Les photos ___ par terre.',5,'es'],['Marc ___ tard.',2,''],
 ['Nous ___ ici en juin.',3,'s'],['Tu ___ au bureau ?',1,'e'],['En 1912, Jeanne ___ à Paris.',2,'e'],['Elles ___ amies.',5,'es'],['En 1990, Louis ___ à Lyon.',2,'']
];
const who={1:'Frage an Paul',2:'Zwei Frauen erzählen',4:'Zwei Männer sind angesprochen',9:'Emma schreibt',12:'Lina und Marc erzählen',13:'Frage an Léa'};
function drill(i,t){
 const [line,n,end]=contexts[i],by=(i>=14&&i!==15?'Erfundenes Porträt'+(t==='pr'?' · im historischen Präsens':''):who[i]||'');
 return t==='word'?recall(i):t==='pr'?present(i,line,n,{by}):past(i,line,n,end,{by});
}
const later=[[1,4,7,9,12,14,3,10,15],[0,2,5,6,8,11,13,16]];
const laterLines=['Nous ___ au marché.','Vous ___ au cinéma ?','Lina ___ à Sion.','Tu ___ à quelle heure ?','Les élèves ___ dans le bâtiment.','Les filles ___ du café.','Paul ___ dans le tram.','Je ___ à la cave.','Nous ___ par Bâle.','Ils ___ à la bibliothèque.','La neige ___ sur la ville.','Tu ___ après le match ?','Paul ___ ici.','Les filles ___ à la piscine.','En 1901, Louis ___ à Nice.','Nous ___ amis.','En 1987, Jeanne ___ à Paris.'];
const laterN=[3,4,2,1,5,5,2,0,3,5,2,1,2,5,2,3,2];
const laterE=['s','es','e','','s','es','','e','es','s','e','e','','es','','s','e'];
const laterWho={0:'Zoé und Marc',1:'Frage an zwei Frauen',3:'Frage an Tom',4:'Jungen und Mädchen',7:'Eva schreibt',8:'Zwei Frauen',11:'Frage an Lia',14:'Erfundenes Porträt',15:'Zwei Jungen',16:'Erfundenes Porträt'};
function delayTask(i,t){
 const by=(laterWho[i]||'')+(t==='pr'&&[14,16].includes(i)?' · im historischen Präsens':'');
 return t==='pr'?present(i,laterLines[i],laterN[i],{by}):past(i,laterLines[i],laterN[i],laterE[i],{by})
}
const helpModel=q=>{
 if(q.multi)return fr('<u>Il</u> <u>est</u> <u>parti</u> à midi. → <u>Ils</u> <u>sont</u> <u>partis</u> à midi.');
 if(q.type==='pc'||q.type==='agree'||q.type==='end')
   return fr(q.i===2?'Léa est partie. Léa et Zoé sont parties.':'Tom est arrivé. Eva est arrivée. Les garçons sont arrivés. Les filles sont arrivées.')+'<br>'+fr(aux);
 if(q.type==='pp')return fr(q.i===6?'passer → passé':'aller → allé · partir → parti · venir → venu');
 if(q.type==='aux')return fr(aux);
 if(q.type==='pr'){
  const person=['Je','Tu','Elle','Nous','Vous','Elles'][q.n], c=V[q.i].f[q.n];
  const sample=['à la gare','chez moi','à midi','demain','dans la salle','du café','au premier étage','du bus','par Berne','ici','par terre','à la maison','ici','au parc','à Paris','médecin','en 1965'][q.i];
  const who=q.i===15&&q.n>2?'médecins':sample;
  if(q.i===10)return fr('La pluie tombe sur le toit.')+' Der Regen fällt auf das Dach.';
  return fr((q.n===0&&/^[ae]/.test(c)?'J’':person+' ')+c+' '+who+'.')+'<br>'+V[q.i].note
 }
 if(q.type==='word')return fr(V[q.i].fr)+' '+V[q.i].tr;
 return q.i<0?fr(aux):fr(V[q.i].fr)+' '+V[q.i].tr;
};
