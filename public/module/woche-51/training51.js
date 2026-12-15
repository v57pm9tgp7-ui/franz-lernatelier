/* Verb practice for week 51. The older trainer keeps its own catalogue and history. */
const Trainer51 = (() => {
'use strict';
const pastForms={être:'été',avoir:'eu',faire:'fait',aimer:'aimé',jouer:'joué',mettre:'mis',prendre:'pris',vouloir:'voulu',pouvoir:'pu',devoir:'dû',savoir:'su',dire:'dit',voir:'vu',donner:'donné',parler:'parlé',finir:'fini',écrire:'écrit',lire:'lu',acheter:'acheté',ouvrir:'ouvert',manger:'mangé',comprendre:'compris'};
const tails=['à la gare.','à la fête.','à Berne.','de Genève.','dans le café.','de la salle.','au premier étage.','du bus.','par Berne.','à la maison.','dans la neige.','à la maison.','ici.','au musée.','à Paris.','', ''];
const shared=V.map((v,i)=>({...v,e:true,i,tail:tails[i]}));
const old=window.VERBS.map(w=>shared.find(v=>v.v===w.id) || {v:w.id,f:w.forms,de:w.de,note:w.tip.replace(/; /g,'. ').replace(/: /g,' · '),pp:pastForms[w.id],e:false,i:-1,tail:w.id==='mettre'?'le livre sur la table.':w.id==='devoir'?'partir tôt.':w.tail});
const full=[...shared,...old.filter(w=>!w.e)];
const map=new Map(full.map(v=>[v.v,v]));
const context=new Map(examples51.map(e=>[e.v,e]));
const av=['ai','as','a','avons','avez','ont'];
const labels={read:'Französisch → Deutsch',word:'Deutsch → Französisch',pr:'Présent',cloze:'Im Satz',pp:'Participe passé',pc:'Passé composé',aux:'Être oder avoir?',smart:'Vier Verben lernen',past:'Vergangenheit aufbauen',mix:'Gemischte Runde',check:'Lerncheck',errors:'Fehlerrunde',due:'Wiederholung',early:'Wiederholung',row:'Alle sechs Personen'};
const options=[
 ['read','Bedeutungen erkennen','Wählen Sie die passende Übersetzung.'],
 ['word','Verben schreiben','Rufen Sie den Infinitiv aus dem Gedächtnis ab.'],
 ['cloze','Im Satz entscheiden','Wählen Sie die passende Form für eine Alltagssituation.'],
 ['pr','Présent bilden','Schreiben Sie die Form für die angegebene Person.'],
 ['pp','Partizipien abrufen','Üben Sie Grundformen wie venu, né und mort.'],
 ['pc','Passé composé bilden','Verbinden Sie Hilfsverb und Partizip im Satz.']
];
const extras=[['aux','Être oder avoir?','Entscheiden Sie anhand der Bedeutung im Satz.']];
const persons=['je','tu','il / elle','nous','vous','ils / elles'];
const namesF=['Je','Tu','Elle','Nous','Vous','Elles'],namesM=['Je','Tu','Il','Nous','Vous','Ils'];
const bio=['naître','mourir'];
const DAY=86400000;
const clock=()=>Date.now();
const shuffle=a=>{let b=a.slice();for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
const take=(a,n)=>a.slice(0,Math.min(n,a.length));

const tagged=(s,lang='fr')=>'<span lang="'+lang+'">'+esc(s)+'</span>';

const speech=(s,n)=>n===0&&/^[aâeiéoêèîûu]/i.test(s)?'J’':null;
const prefix=(s,n,f)=>speech(s,n)||(f?namesF:namesM)[n]+' ';
const group=(v,n,f)=> (v.e?auxArr:av)[n]+' '+v.pp+(v.e&&f?'e':'')+(v.e&&n>2?'s':'');
const btn=(a,s,c='')=>'<button type="button" data-tr="'+a+'" class="'+c+'">'+s+'</button>';
const statKey=x=>[x.v,x.kind,...(['pr','pc'].includes(x.kind)?[x.n]:[]),...(x.kind==='pc'&&map.get(x.v).e?[Number(x.f)]:[])].join('|');
const statusText=x=>x.shown?'Lösung angesehen':x.help?'Mit Hilfe':x.tries?'Korrigiert':'Ohne Hilfe';
const isFree=x=>x.done&&!x.shown&&!x.tries&&!x.help;
const todayLabel=tm=>new Date(tm).toLocaleDateString('de-CH',{day:'numeric',month:'long'});
const skill=x=>({pr:'Présent',word:'Infinitiv',pc:'Passé composé',pp:'Partizip',read:'Verstehen',cloze:'Satz',aux:'Hilfsverb'})[x.kind];
let combined,base,cfg,T,R;
function remember(){
 // The common week store is already separated by learner profile.
 T.round[combined?'both':'new']=R;
 save();
}
function records(pool=base){
 const filter=new Set(pool.map(v=>v.v));
 return Object.values(T.items).filter(i=>filter.has(i.v))
}
function failed(pool){return records(pool).filter(i=>i.weak)}
function due(pool){return records(pool).filter(i=>!i.weak&&i.next<=clock())}
function poolFor(name){
 if(name==='own')return base.filter(v=>cfg.selected.includes(v.v));
 if(name==='known')return old;
 if(name==='new')return shared;
 if(name==='star')return base.filter(v=>T.stars.includes(v.v));
 if(name==='tricky')return base.filter(v=>failed().some(i=>i.v===v.v)||state.verbs[v.i]?.weak);
 if(name==='irreg')return base.filter(v=>!v.v.endsWith('er')||['aller','acheter','manger'].includes(v.v));
 if(name==='regular')return base.filter(v=>v.v.endsWith('er')&&!['aller','acheter','manger'].includes(v.v));
 if(name.startsWith('scene'))return ranges[+name.slice(-1)].map(i=>shared[i]);
 if(name.startsWith('wk'))return old.filter(v=>window.VERBS.find(w=>w.id===v.v)?.week===+name.slice(2));
 return base
}
function filterList(){
 let all=[['all',combined?'Alle 39 Verben':'Alle 17 Verben']];
 if(combined)all.push(['known','Die bisherigen 25'],['new','Die 17 aus Woche 51']);
 all.push(['own','Eigene Auswahl'],['star','Meine Merkliste'],['tricky','Noch unsicher']);
 groups.forEach((g,j)=>all.push(['scene'+j,g]));
 if(combined)[43,44,45,46].forEach(w=>all.push(['wk'+w,'Woche '+w]));
 if(combined)all.push(['irreg','Weitere Verbmuster'],['regular','Regelmässige -er-Verben']);
 return all
}
function open(route){
 combined=route==='training/alle';
 base=combined?full:shared;
 T=state.trainer51??={items:{},round:{},settings:{},stars:[],recent:[]};
 const k=combined?'both':'new';
 cfg=T.settings[k]??={set:'all',count:10,person:-1,selected:[],scope:'basic'};
 R=T.round[k]||null;
 if(R?.paused||!R)home();else if(R.finished)summary();else run();
}
function titleLine(){
 return '<div class="tbar"><div class="switch51"><a href="#training" '+(!combined?'aria-current="page"':'')+'>17 être-Verben</a><a href="#training/alle" '+(combined?'aria-current="page"':'')+'>Gesamttraining</a></div>'+pdf51+'</div>'
}
function show(s,focus){
 out.innerHTML='<div class="tr51">'+s+'</div>';
 if(focus)el(focus)?.focus({preventScroll:true});
 else el('#main').focus({preventScroll:true});
 if(window.innerWidth<950||R&&!R.paused)el('#work').scrollIntoView({block:'start'});
 else window.scrollTo(0,0)
}
function report(pool){
 const stats=records(pool);
 const written=stats.filter(s=>['pr','pc','pp','word'].includes(s.kind)&&s.first);
 return {words:new Set(written.map(i=>i.v)).size,retained:new Set(written.filter(i=>i.again).map(i=>i.v)).size,weak:stats.filter(i=>i.weak).length,due:stats.filter(i=>!i.weak&&i.next<=clock()).length}
}
function opt(k,label,select){return '<option value="'+k+'" '+(String(select)===String(k)?'selected':'')+'>'+esc(label)+'</option>'}
function select(keyName,name,values){
 return '<label>'+name+'<select data-choice="'+keyName+'">'+values.map(([k,s])=>opt(k,s,cfg[keyName])).join('')+'</select></label>'
}
function home(){
 const stats=report(base),selected=poolFor(cfg.set),n=selected.length;
 const waiting=R?.paused&&!R.finished;
 const learning=combined?'Gesamttraining':'17 être-Verben';
 const recently=T.recent.filter(x=>x.combined===combined)[0];
 const tiles=[...options,...(combined?[...extras]:[])];
 let s=titleLine()+'<div class="tGrid"><div class="tHero"><div class="tCaption">'+(combined?'Wochen 43–51 · 39 verschiedene Verben':'Woche 51 · Französisch A2')+'</div><h1>'+learning+'</h1>'+
 (waiting?'<p><b>Ihre Runde wartet.</b> '+labels[R.mode]+' · Aufgabe '+(R.index+1)+' von '+R.queue.length+'</p>':
 '<p>'+(combined?'Die bisherigen 25 und die 17 aus Woche 51. '+fr('Aller, venir')+' und '+fr('sortir')+' gehören zu beiden Listen.':'Lernen Sie bis zu vier Verben pro Runde. Erkennen Sie die Bedeutung und schreiben Sie dann den Infinitiv und eine Präsensform.')+'</p>')+
 '<div class="actions">'+(waiting?btn('resume','Weiterüben →','primary'):btn('start:smart',n>0&&n<4?'Auswahl lernen →':'Vier Verben lernen →','primary'))+
 btn('start:mix','Gemischt üben','light')+'</div>'+
 (waiting?'<div class="sub51">Eine neue Runde ersetzt die pausierte. Ihre bisherigen Ergebnisse bleiben erhalten.</div>':'<div class="sub51">Für den Einstieg · etwa 5 Minuten · ohne Zeitdruck</div>')+'</div>'+
 '<aside class="panel tStatus"><div class="heading"><h2>Mein Training</h2>'+btn('stats','Details','link')+'</div><strong class="tNumber">'+stats.words+' <small>von '+base.length+'</small></strong><p class="small51">Verben selbst geschrieben</p><div class="track"><i style="width:'+stats.words*100/base.length+'%"></i></div>'+
 '<div class="statsrow">'+btn('errors',stats.weak?'<b>'+stats.weak+'</b> Fehler üben':'Fehlerrunde',stats.weak?'active':'')+btn('due',stats.due?'<b>'+stats.due+'</b> fällig':'Wiederholen',stats.due?'active':'')+'</div></aside></div>'+
 '<div class="panel tFilter"><div class="filterrow">'+
 select('set','Verben',filterList().map(([id,t])=>[id,t+(id==='all'?'':' ('+poolFor(id).length+')')]))+select('count','Rundenlänge',[[5,'5 Aufgaben'],[10,'10 Aufgaben'],[15,'15 Aufgaben'],[20,'20 Aufgaben'],[39,'Alle ausgewählten']])+
 select('person','Person für Verbformen',[[-1,'Alle Personen'],...persons.map((v,n)=>[n,v])])+select('scope','Gemischt und Lerncheck',[['basic','Bedeutung und Présent'],['past','Mit Vergangenheit']])+
 '</div><div class="heading"><div class="small51">'+(n?'<b>'+n+' ausgewählt</b> · '+take(selected,6).map(v=>tagged(v.v)).join(', ')+(n>6?' …':''):'Die Auswahl ist leer. Markieren Sie Verben oder wechseln Sie die Gruppe.')+'</div>'+btn('select','Verben auswählen','link')+'</div></div>'+
 '<div class="heading tHead"><h2>Gezielt üben</h2>'+btn('start:check','Lerncheck ohne Hilfe →','')+'</div><div class="tiles51">'+
 tiles.map(([k,t,sub],j)=>'<button type="button" class="tTile" data-tr="start:'+k+'"><span class="tSymbol" aria-hidden="true">'+['FR','DE','…','je','é','+','?'][j]+'</span><span><b>'+t+'</b><small>'+sub+'</small></span><span class="arr51">→</span></button>').join('')+
 '<button type="button" class="tTile" data-tr="start:past"><span class="tSymbol" aria-hidden="true">B</span><span><b>Vergangenheit aufbauen</b><small>Vier Verben vom Partizip bis zum ganzen Satz.</small></span><span class="arr51">→</span></button>'+
 '<button type="button" class="tTile" data-tr="row"><span class="tSymbol" aria-hidden="true">6</span><span><b>Alle sechs Personen</b><small>Ein Verb auswählen und im Présent durchspielen.</small></span><span class="arr51">→</span></button></div>'+
 '<div class="tFoot"><div class="flex">'+btn('list','Formen nachschlagen','')+btn('stars','Merkliste · '+base.filter(v=>T.stars.includes(v.v)).length,'')+link('einzeln','Einzeltraining der 17')+'</div>'+link(state.last,'Zum Lernweg →')+'</div>'+
 (recently?'<p class="small51">Zuletzt · '+labels[recently.mode]+' · '+recently.ok+' von '+recently.n+' beim ersten Versuch ohne Hilfe.</p>':'')+
 '<details><summary>Wie funktioniert das Training?</summary><p>Beginnen Sie mit vier Verben oder wählen Sie eine Übungsart. Das Training bevorzugt fällige Formen und frühere Fehler. Neue Aufgaben wechseln sich mit bereits geübten ab. In der gemischten Auswahl sind beide Listen vertreten.</p><p>Nach einem Fehler können Sie Ihre Eingabe verbessern. Die Aufgabe kehrt einmal mit Abstand zurück. Im Lerncheck sehen Sie die Lösungen am Ende. Ein selbst geschriebener Treffer gilt nur für die geübte Form. Nach einem, drei und sieben Tagen stehen richtige Antworten zur Wiederholung bereit.</p><p>Die Rundenlänge gilt für die einzelnen Übungsarten und den Lerncheck. Bei wenigen Formen ist die Runde kürzer. Zusätzliche Versuche kommen bei Bedarf dazu. Die beiden Lernrunden mit vier Verben und das Training aller sechs Personen haben eine eigene Länge. Ihre Ergebnisse bleiben in diesem Browser.</p></details>';
 show(s);
}
function message(title,s){dialog(title,'<p>'+s+'</p>')}
function listDialog(mode){
 const group=mode==='stars'?base.filter(w=>T.stars.includes(w.v)):base;
 if(!group.length){message('Ihre Merkliste','Öffnen Sie «Formen nachschlagen». Mit dem Stern speichern Sie schwierige Verben für eine eigene Runde.');return}
 const selected=cfg.set==='own'?cfg.selected:poolFor(cfg.set).map(w=>w.v);
 let s='<label class="tSearch">Suchen<input type="search" id="trSearch" placeholder="Französisch oder Deutsch" autocomplete="off"></label>';
 if(mode==='select')s+='<div class="flex">'+btn('all','Alle sichtbaren','')+btn('zero','Auswahl leeren','')+'</div>';
 s+='<div id="tList">'+group.map(v=>{
  const label=tagged(v.v)+' · '+esc(v.de);
  const data=' data-match="'+esc(plain(norm(v.v+' '+v.de)))+'"';
  if(mode==='select')return '<label class="pick51"'+data+'><input type="checkbox" name="trPick" value="'+v.v+'" '+(selected.includes(v.v)?'checked':'')+'>'+label+'</label>';
  if(mode==='row')return '<div class="pick51"'+data+'>'+btn('choose:'+v.v,label,'')+'</div>';
  const c=context.get(v.v);
  return '<details class="trEntry"'+data+'><summary>'+label+'</summary><div class="tForms" lang="fr">'+v.f.map((f,n)=>'<span>'+(speech(f,n)?'j’':persons[n]+' ')+'<b>'+f+'</b></span>').join('')+'</div><p>'+tagged(c.line.replace('___',v.f[c.n]))+'<br>'+esc(c.clue)+'</p><p class="small51">'+esc(v.note)+'</p><details><summary>Partizip und Vergangenheit</summary><p>'+tagged(v.pp)+' · '+tagged(v.e?v.pc:'Elle a '+v.pp+' '+v.tail)+'</p></details><div class="flex">'+btn('star:'+v.v,T.stars.includes(v.v)?'★ Gemerkt':'☆ Merken','')+btn('choose:'+v.v,'Alle sechs Personen üben','')+'</div></details>'
 }).join('')+'</div><p id="nomatch" hidden>Kein passendes Verb gefunden.</p>';
 if(mode==='select')s+='<div class="tStick">'+btn('apply','Auswahl übernehmen','primary')+'</div>';
 if(mode==='stars')s+='<div class="tStick">'+btn('playstars','Merkliste üben','primary')+'</div>';
 dialog(({select:'Eigene Auswahl',row:'Ein Verb für alle Personen',stars:'Meine Merkliste',list:'Formen nachschlagen'})[mode],s);
 if(mode==='select')updateCount()
}
function updateCount(){
 const n=pop.querySelectorAll('input[name=trPick]:checked').length;
 const b=pop.querySelector('[data-tr=apply]');b.textContent=n?n+' Verben übernehmen':'Wählen Sie mindestens ein Verb';b.disabled=!n
}
function statsDialog(){
 const results=report(base);
 const rows=base.map(v=>{
 const a=records([v]),errors=a.filter(x=>x.weak).length,good=a.filter(x=>x.first);
 return '<div class="tResult"><b lang="fr">'+v.v+'</b><div>'+(good.length?[...new Set(good.map(skill))].join(' · '):a.length?'Mit Hilfe oder noch offen':'Noch nicht geübt')+'<br><span class="small51">'+(errors?errors+' unsicher · ':'')+(good.some(x=>x.again)?'Nach Pause erinnert':good.length?'Erster eigener Treffer':'')+'</span></div>'+btn('star:'+v.v,T.stars.includes(v.v)?'★ Gemerkt':'☆ Merken','')+'</div>'
 }).join('');
 dialog('Mein Training','<p>'+results.words+' von '+base.length+' Verben haben Sie mindestens einmal selbst geschrieben. Bei '+results.retained+' ist Ihnen der Abruf derselben Schreibaufgabe nach mindestens 24 Stunden erneut gelungen.</p><p class="small51">Die Liste zeigt, in welchen Bereichen mindestens eine Antwort beim ersten Versuch ohne Hilfe richtig war. Die Lernchecks aus den Etappen A und B werden separat ausgewertet.</p>'+rows)
}


// Retrieval schedules are attached to exact forms, not just infinitives.
function urgency(info){
 return !info?3:info.weak?6:info.next<=clock()?5:1/(1+info.hits)
}
function prefer(xs,score){
 return shuffle(xs).map(x=>[score(x),x]).sort((a,b)=>b[0]-a[0]).map(x=>x[1])
}
function balanced(xs,score){
 const sorted=prefer(xs,score);
 if(!combined)return sorted;
 const a=sorted.filter(w=>w.e),b=sorted.filter(w=>!w.e);
 if(!a.length||!b.length)return sorted;
 const order=[];
 while(a.length||b.length){
  if(a.length)order.push(a.shift());if(b.length)order.push(b.shift())
 }
 return order
}
function spec(v,kind,n,f){
 const w=map.get(v);
 if(kind==='cloze')n=context.get(v).n;
 if(['pr','pc'].includes(kind)&&n==null){
  const candidates=cfg.person>=0?[cfg.person]:[0,1,2,3,4,5];
  const possible=candidates.flatMap(t=>(kind==='pc'&&w.e?[false,true]:[Math.random()<.5]).map(f=>({v,kind,n:t,f})));
  return prefer(possible,y=>urgency(T.items[statKey(y)]))[0]
 }
 return {v,kind,n:n??2,f:f??Math.random()<.5}
}
function make(y,review=false){
 const {v,kind,n,f}=y,w=map.get(v),c=context.get(v);
 let props={v,kind,n,f,review,typed:'',tries:0};
 const set=(prompt,ask,answer,fullSentence,tip,note,other={})=>Object.assign(props,{prompt,ask,answer,fullSentence,tip,note},other);
 const example=c.line.replace('___',w.f[c.n]);
 const deNote=w.de+' · '+c.clue;
 if(kind==='read'){
  const distractors=take(shuffle(base.filter(j=>j.v!==v&&j.de!==w.de)),2).map(j=>j.de);
  return set(v,'Welche Bedeutung passt zum Verb?',w.de,example,c.help,deNote,{options:shuffle([w.de,...distractors]),deAnswers:true})
 }
 if(kind==='word')return set(w.de,'Schreiben Sie den französischen Infinitiv.',v,v+' · '+example,'Das Verb beginnt mit «'+v.slice(0,2)+'…».',c.clue,{dePrompt:true});
 if(kind==='cloze'){
  const choices=shuffle([v,...c.other].map(x=>map.get(x).f[n]));
  return set(c.line,'Welche Form passt zur deutschen Aussage?',w.f[n],example,c.help,v+' · '+w.de,{above:c.clue,options:choices})
 }
 if(kind==='pp')return set(v,'Schreiben Sie die Grundform des Participe passé.',w.pp,v+' → '+w.pp,v.endsWith('er')?'Ersetzen Sie die Endung -er durch -é.':'Der erste Buchstabe ist «'+w.pp[0]+'».',w.e?w.pct:w.de,{above:w.de,example:w.e?w.pc:'Elle a '+w.pp+' '+w.tail});
 const past=kind==='pc',a=past?group(w,n,f):w.f[n],p=prefix(a,n,f),tail=v==='devenir'?(n>=3?'photographes.':'photographe.'):w.tail;
 let above=bio.includes(v)?'Formenübung · '+w.de:w.de;
 const hasTail=tail&&!bio.includes(v);
 let gap=p+'___'+(hasTail?' '+tail:''),sentence=gap.replace('___',a);
 if(kind==='aux'){
  const hv=w.e?'être':'avoir';
  const rest=v==='mourir'?'en 2008.':v==='devenir'?'photographe.':w.tail;
  const participle=w.pp+(w.e?'e':'');
  const line='Elle ___ '+participle+' '+rest;
  return set(line,'Welches Hilfsverb gehört zu dieser Verwendung?',hv,line.replace('___',w.e?'est':'a'),'Lesen Sie die Bedeutung. In welchem Zusammenhang haben Sie dieses Verb gelernt?',v+' · '+w.de+' · Hier steht '+hv+'.',{above:(bio.includes(v)?'Erfundenes Porträt · ':'')+w.de,options:['être','avoir']})
 }
 if(!past)return set(gap,'Ergänzen Sie die Présent-Form von '+v+'.',a,sentence,w.note,'Die Form für '+persons[n]+' lautet «'+a+'».',{above,prefix:p});
 const end=(f?'e':'')+(n>2?'s':'');
 const who=n===0?(f?'Lina schreibt':'Tom schreibt'):n===1?(f?'An Lina':'An Tom'):n===3?(f?'Lina und Zoé erzählen':'Tom und Zoé erzählen'):n===4?(f?'Lina und Zoé sind angesprochen':'Tom und Zoé sind angesprochen'):'';
 if(w.e&&who)above+=' · '+(bio.includes(v)?(n>2?(f?'weibliche Mehrzahl':'männliche Mehrzahl'):(f?'weibliche Einzahl':'männliche Einzahl')):who);
 const note=w.e?'Hier steht être. '+w.pp+(end?' + '+end:' ohne Zusatz')+' für '+(n>2?f?'mehrere Frauen':'die männliche oder gemischte Mehrzahl':f?'eine Frau':'einen Mann')+'.':'Hier steht avoir. Das Partizip bleibt in diesem Satz «'+w.pp+'».';
 return set(gap,'Schreiben Sie das Passé composé von '+v+' in die Lücke.',a,sentence,w.e?'Verwenden Sie être. Achten Sie auf Person, Geschlecht und Zahl.':'Verwenden Sie avoir und das Partizip ohne weiteren Zusatz.',note,{above,prefix:p})
}
function preference(w,kinds){
 const candidates=records([w]).filter(z=>kinds.includes(z.kind));
 const hints=state.verbs[w.i]?.weak;
 return candidates.some(z=>z.weak)?8:candidates.some(z=>z.next<=clock())?7:candidates.length===0?(hints?6:5):4/(candidates.length+1)
}
function matching(w,kinds){
 return prefer(kinds.map(k=>spec(w.v,k)),x=>urgency(T.items[statKey(x)]))
}
function build(mode,pool){
 const N=cfg.count===39?pool.length:cfg.count;
 if(mode==='errors'||mode==='due'||mode==='early'){
  const cards=mode==='errors'?failed(pool):mode==='early'?records(pool):due(pool);
  return take(shuffle(cards),cfg.count===39?cards.length:N).map(x=>make(x))
 }
 if(mode==='row')return [0,1,2,3,4,5].map(n=>make(spec(pool[0].v,'pr',n)));
 const intro=mode==='smart'||mode==='past';
 const kinds=mode==='smart'?['read','word','pr']:mode==='past'?['pp','pc']:['mix','check'].includes(mode)?(cfg.scope==='past'?['word','pr','cloze','pp','pc','read']:['word','pr','cloze','read']):[mode];
 const verbs=balanced(pool,w=>preference(w,kinds));
 const tasks=[];
 if(intro){
  const fresh=pool.filter(w=>!records([w]).some(r=>r.kind===kinds[1]||r.kind===kinds.at(-1)));
  const first=(!combined&&cfg.set==='all'&&fresh.length>=4&&fresh.length===pool.length)?pool.slice(0,4):take(verbs,4);
  for(const k of kinds){
   let order=shuffle(first);
   if(tasks.at(-1)?.v===order[0].v&&order.length>1)order.push(order.shift());
   for(const w of order)tasks.push(make(spec(w.v,k)))
  }
  return tasks
 }
 const mixed=kinds.length>1;
 const seen=new Set();
 const deck=new Map(verbs.map(w=>[w.v,matching(w,kinds)]));
 for(let round=0;round<14&&tasks.length<N;round++){
  let added=0;
  for(let j=0;j<verbs.length&&tasks.length<N;j++){
   const w=verbs[j];
   const desired=kinds[(tasks.length+Math.floor(tasks.length/kinds.length))%kinds.length];
   let possible=deck.get(w.v).filter(y=>!seen.has(statKey(y)));
   if(!possible.length&&kinds.some(k=>['pr','pc'].includes(k))){
    for(const k of kinds.filter(k=>k==='pr'||k==='pc')){
     const choices=(cfg.person>=0?[cfg.person]:[0,1,2,3,4,5]).flatMap(n=>(k==='pc'&&w.e?[false,true]:[false]).map(f=>spec(w.v,k,n,f)));
     possible.push(...prefer(choices.filter(y=>!seen.has(statKey(y))),x=>urgency(T.items[statKey(x)])))
    }
   }
   if(!possible.length)continue;
   let next=possible[0];
   if(mixed&&urgency(T.items[statKey(next)])<5)next=possible.find(z=>z.kind===desired)||next;
   tasks.push(make(next));seen.add(statKey(next));added++
  }
  if(!added)break
 }
 return tasks
}
function start(mode,which,confirmed=false){
 let pool=which?[map.get(which)]:mode==='errors'||mode==='due'?base:poolFor(cfg.set);
 if(!pool.length){message('Noch keine Verben','Wählen Sie zuerst eine Gruppe oder markieren Sie einzelne Verben.');return}
 const queue=build(mode,pool);
 if(!queue.length&&mode==='due'&&records(pool).length){
  const later=records(pool).sort((a,b)=>a.next-b.next);
  const first=later[0];
  dialog('Wiederholen','<p>'+(first.weak?'Es gibt noch offene Fehler.':'Die nächste Wiederholung ist am '+todayLabel(first.next)+'.')+' Sie können auch jetzt schon üben.</p>'+btn('practiceNow','Jetzt wiederholen','primary')+' '+button('close','Später',''));return
 }
 if(!queue.length){
  const next=records(pool).sort((a,b)=>a.next-b.next)[0];
  message(mode==='errors'?'Keine offenen Fehler':'Noch nichts fällig',mode==='errors'?'Aktuell gibt es keine offenen Fehler. In einer gemischten Runde können Sie weitere Formen ausprobieren.':next?'Der nächste Termin ist am '+todayLabel(next.next)+'. Sie können jederzeit eine neue Runde beginnen.':'Nach der ersten Runde plant das Training Ihre Wiederholungen.');return
 }
 if(mode==='aux'&&pool.every(z=>z.e===pool[0].e)){
  dialog('Beide Hilfsverben üben','<p>Ihre Auswahl enthält für die geübten Sätze nur ein Hilfsverb. Für einen sinnvollen Vergleich können Sie die beiden Gruppen mischen.</p>'+btn('allaux','Alle 39 einbeziehen','primary')+' '+button('close','Zurück',''));return
 }
 if(R&&!R.finished&&!confirmed){
  dialog('Neue Runde beginnen?','<p>Ihre pausierte Runde wird ersetzt. Bereits ausgewertete Aufgaben bleiben im Lernstand gespeichert.</p>'+btn('replace:'+mode+':'+(which||''),'Neue Runde beginnen','primary')+' '+button('close','Abbrechen',''));return
 }
 if(pop.open)pop.close();
 const intro=mode==='smart'||mode==='past';
 R={mode,queue,index:0,intro,initial:queue.length};
 remember();run()
}
function introduction(){
 const past=R.mode==='past';
 let cards=[...new Set(R.queue.map(x=>x.v))].map(z=>map.get(z));
 const list=cards.map(w=>{
 const c=context.get(w.v),task=R.queue.find(i=>i.v===w.v&&i.kind===(past?'pc':'pr'));
 const stem=past?w.pp:w.f[task.n];
 const example=past?task.fullSentence:c.line.replace('___',w.f[c.n]);
 return '<article class="tStudy"><div class="heading"><h2 lang="fr">'+w.v+'</h2><span class="tBadge" lang="fr">'+(past?(w.e?'être':'avoir')+' + '+stem:prefix(stem,task.n,task.f).toLowerCase()+stem)+'</span></div><div class="small51">'+esc(w.de)+'</div><p lang="fr">'+esc(example)+'</p><div class="small51">'+esc(past?task.note:c.clue)+'</div></article>'
 }).join('');
 return '<p>'+(past?'Merken Sie sich das Hilfsverb und das Partizip. Schreiben Sie später die ganze Verbgruppe.':'Lesen Sie jedes Beispiel. Decken Sie die blaue Form kurz ab und sagen Sie sie sich im Kopf vor.')+'</p><div class="tStudyGrid">'+list+'</div><div class="actions">'+btn('begin','Vorlage ausblenden und üben →','primary')+'</div>'
}
function feedback(x,raw){
 let a=norm(raw),sol=norm(x.answer);
 if(!raw.trim())return 'Bitte geben Sie eine Antwort ein oder wählen Sie eine Option.';
 if(x.prefix){
  let p=norm(x.prefix);
  if(p==="j'"&&a.startsWith(p))a=a.slice(p.length);
  else if(a.startsWith(p+' '))a=a.slice(p.length+1)
 }
 if(a===sol||(['naître','naît'].includes(sol)&&plain(sol)===a))return '';
 if(plain(a)===plain(sol))return 'Die Buchstaben stimmen. Prüfen Sie die Akzente. Die Tasten unter der Antwort helfen Ihnen dabei.';
 const w=map.get(x.v);
 if(!a)return 'Diese Eingabe kann ich nicht zuordnen. Tragen Sie die fehlende Form in Buchstaben ein.';
 if(x.kind==='pc'&&w.e)return evaluate({i:w.i,type:'pc',answer:x.answer,n:x.n,end:(x.f?'e':'')+(x.n>2?'s':''),tip:x.tip},a).replace('Sehen Sie bei Bedarf das Beispiel an.','Nutzen Sie bei Bedarf die Lösung.');
 if(x.kind==='pc'){
  const [h,pp]=a.split(' ');
  if(a===w.pp)return 'Das Partizip stimmt. Ergänzen Sie davor das Hilfsverb.';
  if(auxArr.includes(h))return 'Prüfen Sie das Hilfsverb in diesem Satz. Denken Sie an die Verbindung mit avoir.';
  if(av.includes(h)&&h!==av[x.n])return 'Avoir stimmt. Wie lautet die Form für '+persons[x.n]+'?';
  if(h===av[x.n])return 'Das Hilfsverb passt. '+(pp===w.v?'Verwenden Sie als zweites Wort das Partizip.':'Prüfen Sie den zweiten Teil. Das Partizip bleibt hier in seiner Grundform.');
 }
 if(x.kind==='pr'&&w.f.includes(a))return 'Das ist die Form für '+w.f.map((f,j)=>f===a?persons[j]:'').filter(Boolean).join(' oder ')+'. Hier steht '+persons[x.n]+'.';
 if(x.kind==='word'&&map.has(a))return '«'+a+'» bedeutet «'+map.get(a).de+'». Prüfen Sie die Bedeutung noch einmal.';
 if(x.options)return x.tip;
 if(x.kind==='pp'&&a===w.v)return 'Sie haben den Infinitiv eingetragen. Gesucht ist das Partizip.';
 return 'Prüfen Sie Ihren Eintrag. '+(x.kind==='pr'?'Welche Endung gehört zu '+persons[x.n]+'?':'Lesen Sie die Frage nochmals oder lassen Sie sich einen Tipp geben.')
}


function run(){
 const x=R.queue[R.index],test=R.mode==='check';
 const count=R.queue.length,done=R.index+(x.done?1:0);
 let s='<div class="panel tPractice"><div class="heading"><span class="cap">'+(combined?'Gesamttraining':'17 être-Verben')+' · '+labels[R.mode]+'</span>'+btn('pause','Pause','link')+'</div>';
 if(R.intro){show(s+'<h1>Erst lesen, dann selbst schreiben</h1>'+introduction()+'</div>');return}
 s+='<div class="heading"><h1>'+labels[x.kind]+'</h1><span class="small51">'+(x.review?'Noch einmal · ':'')+(R.index+1)+' / '+count+'</span></div><div class="track"><i style="width:'+done/count*100+'%"></i></div>';
 if(test)s+='<div class="small51">Ohne Hilfe · Die Lösungen sehen Sie am Schluss.</div>';
 if(x.above)s+='<div class="small51">'+esc(x.above)+'</div>';
 s+='<div class="phrase"><strong lang="'+(x.dePrompt?'de':'fr')+'">'+esc(x.prompt)+'</strong></div><form id="round51" autocomplete="off"><fieldset><legend class="lead51">'+esc(x.ask)+'</legend>';
 if(x.options)s+='<div class="choices '+(x.deAnswers?'long':'')+'">'+x.options.map(o=>'<label class="opt"><input type="radio" name="tradio" value="'+esc(o)+'" '+(x.typed===o?'checked':'')+' '+(x.done?'disabled':'')+'>'+tagged(o,x.deAnswers?'de':'fr')+'</label>').join('')+'</div>';
 else s+='<input id="trText" lang="fr" type="text" spellcheck="false" autocapitalize="none" aria-label="Ihre Antwort" maxlength="90" aria-describedby="trResponse" value="'+esc(x.typed)+'" '+(x.done?'readonly':'')+'>'+(x.done?'':'<div class="flex acc">'+[...'éèêîûà’'].map(c=>btn('ins:'+c,c)).join('')+'</div>');
 s+='</fieldset><div id="trResponse" role="status" class="msg">'+(x.error||'')+'</div>';
 if(x.done){
  s+='<div class="msg '+(isFree(x)?'good':'note')+'"><b>'+statusText(x)+'</b><strong lang="fr">'+esc(x.fullSentence)+'</strong><div>'+esc(x.note)+'</div>'+(x.example?tagged(x.example):'')+(x.scheduled?'<div>Diese Aufgabe kommt in der Runde nochmals vor.</div>':'')+'</div><div class="actions">'+btn('next',R.index+1===count?'Ergebnis anzeigen →':'Weiter →','primary')+btn('star:'+x.v,T.stars.includes(x.v)?'★ Gemerkt':'☆ Merken','link')+'</div>';
 }else{
  if(x.tipOpen)s+='<div class="note"><b>Tipp</b>'+esc(x.tip)+'</div>';
  s+='<div class="actions"><button type="submit" class="primary">'+(test?(R.index+1===count?'Auswerten':'Antwort speichern →'):x.tries?'Nochmals prüfen':'Antwort prüfen')+'</button>'+(test?btn('pass','Weiss ich noch nicht','link'):btn('tip',x.tipOpen?'Tipp ausblenden':'Tipp','link')+btn('show','Lösung ansehen','link'))+'</div>';
 }
 s+='</form><div class="below">'+btn('pause','Zur Trainingsübersicht','link')+'<span class="small51">'+(test?'Keine Note':'Eingabe mit Enter prüfen')+'</span></div></div>';
 show(s,x.done?'[data-tr=next]':x.options?'[name=tradio]':'#trText');
 if(x.done)el('[data-tr=next]').scrollIntoView({block:'nearest'})
}
function log(x){
 const k=statKey(x),w=map.get(x.v),now=clock(),right=isFree(x);
 const a=T.items[k]??={v:x.v,kind:x.kind,n:x.n,f:x.f,hits:0};
 a.attempts=(a.attempts||0)+1;
 a.time=now;a.weak=!right;
 if(right){
  if(a.first&&now-a.first>=DAY)a.again=now;
  a.first??=now;
  if(!a.hits||now>=a.next){a.hits++;a.next=now+[1,3,7][Math.min(a.hits-1,2)]*DAY}
 }else{a.hits=0;a.next=now}
 if(w.e){
  markSeen(w.i);
  let e=state.verbs[w.i]??={};
  if(right&&['word','pr','pc','pp'].includes(x.kind)){
   if(e[x.kind]&&now-e[x.kind]>=DAY)e.later=now;
   if(now-state.seen[w.i]>=DAY)e.after=now;
   e[x.kind]??=now;e.solo=true;
   if(e.weak===x.kind)e.weak='';
  }else if(right)e.read=true;
  else{e.weak=['pp','pc','aux'].includes(x.kind)?'pc':x.kind==='pr'?'pr':'word';if(x.shown)e.seen=true;else if(!x.missed)e.guided=true}
 }
}
function complete(){
 const originals=R.queue.slice(0,R.initial);
 R.finished=true;
 T.recent.unshift({combined,mode:R.mode,n:originals.length,ok:originals.filter(isFree).length});
 T.recent.length=Math.min(T.recent.length,12);remember();summary()
}
function advance(){
 if(R.index+1===R.queue.length){complete();return}
 R.index++;remember();run()
}
function grade(show=false){
 const x=R.queue[R.index];if(x.done)return;
 const msg=feedback(x,x.typed);
 if(!show&&!x.typed.trim()){
  el('#trResponse').textContent=R.mode==='check'?'Geben Sie eine Antwort ein oder wählen Sie «Weiss ich noch nicht».':'Schreiben oder wählen Sie eine Antwort. Falls Sie unsicher sind, können Sie die Aufgabe auflösen.';return
 }
 if(R.mode==='check'){
  x.done=true;
  if(show||msg){x.missed=true;x.tries=1;x.reason=msg}
  log(x);advance();return
 }
 if(msg&&!show){
  x.tries++;x.error=msg;remember();
  const m=el('#trResponse');m.textContent=msg;
  el('#round51 [type=submit]').textContent='Nochmals prüfen';
  (el('#trText')||el('[name=tradio]:checked'))?.focus({preventScroll:true});
  m.scrollIntoView({block:'nearest'});return
 }
 x.done=true;x.error='';x.shown=show;
 if(!isFree(x)&&!x.review){
  const pos=Math.min(R.queue.length,R.index+4);
  R.queue.splice(pos,0,make(x,true));x.scheduled=true
 }
 log(x);remember();run()
}
function summary(){
 const originals=R.queue.slice(0,R.initial),ok=originals.filter(isFree),mistakes=originals.filter(x=>!isFree(x));
 const wrong=mistakes.filter(x=>T.items[statKey(x)].weak);
 const corrected=mistakes.filter(x=>!T.items[statKey(x)].weak).length;
 const types=[...new Set(originals.map(x=>x.kind))];
 const next=R.mode==='smart'?'mix':R.mode==='past'?'pc':R.mode==='read'?'word':R.mode==='word'?'pr':'mix';
 let s='<section class="panel tPractice"><span class="cap">'+labels[R.mode]+' · Auswertung</span><h1>'+ok.length+' von '+originals.length+' beim ersten Versuch</h1>'+
 '<div class="track"><i style="width:'+100*ok.length/originals.length+'%"></i></div>'+
 '<p>'+(mistakes.length?(R.mode==='check'?mistakes.length+' Antworten brauchen noch Übung.':corrected+' weitere Aufgaben haben Sie beim Wiederholen selbst gelöst. ' +wrong.length+' sind noch offen.'):'Alle Aufgaben dieser Runde ohne Hilfe geschafft.')+'</p>'+
 '<div class="tBreak">'+types.map(k=>'<div><b>'+ok.filter(x=>x.kind===k).length+' / '+originals.filter(x=>x.kind===k).length+'</b><span>'+labels[k]+'</span></div>').join('')+'</div>'+
 '<div class="actions">'+(wrong.length?btn('repair','Diese Fehler üben →','primary'):btn('start:'+next,'Weiter · '+labels[next]+' →','primary'))+btn('home','Zur Trainingsübersicht','')+'</div>'+
 '<p class="small51">Das Ergebnis gilt für diese Aufgaben. Schauen Sie morgen wieder vorbei, um die Formen ohne Vorlage abzurufen.</p>';
 const result=x=>'<article class="tAnswer"><div class="heading"><b>'+tagged(x.v)+' · '+skill(x)+'</b><span class="small51">'+(x.missed?'Noch offen':statusText(x))+'</span></div><div>'+esc(x.prompt)+'</div><div class="small51">Ihre Antwort · '+esc(x.typed||'–')+'</div><strong lang="fr">'+esc(x.fullSentence)+'</strong> '+(x.kind==='read'?esc(x.answer):'')+'<p class="small51">'+esc(x.note)+'</p>'+btn('star:'+x.v,T.stars.includes(x.v)?'★ Gemerkt':'☆ Merken','link')+'</article>';
 if(mistakes.length)s+='<h2>Noch einmal ansehen</h2>'+mistakes.map(result).join('');
 if(ok.length)s+='<details><summary>Richtige Antworten ('+ok.length+')</summary>'+ok.map(result).join('')+'</details>';
 show(s+'</section>')
}
function updateStar(v){
 if(!map.has(v))return;
 T.stars=T.stars.includes(v)?T.stars.filter(x=>x!==v):[...T.stars,v];
 for(const b of document.querySelectorAll('[data-tr="star:'+v+'"]'))b.textContent=T.stars.includes(v)?'★ Gemerkt':'☆ Merken';
 remember()
}
function updateInputs(event){
 if(!['training','training/alle'].includes(page))return;
 const obj=event.target;
 if(obj.matches('#trText,[name=tradio]')){
  const x=R.queue[R.index];x.typed=obj.value;remember()
 }
 if(obj.matches('#trSearch')){
  const val=plain(norm(obj.value));let count=0;
  pop.querySelectorAll('[data-match]').forEach(n=>{n.hidden=!n.dataset.match.includes(val);if(!n.hidden)count++});
  el('#nomatch').hidden=count>0
 }
 if(obj.matches('[name=trPick]'))updateCount()
}
document.addEventListener('input',updateInputs);
document.addEventListener('change',e=>{
 const k=e.target.dataset.choice;
 if(!k||!['training','training/alle'].includes(page))return;
 if(k==='set'&&e.target.value==='own'){e.target.value=cfg.set;listDialog('select');return}
 cfg[k]=['person','count'].includes(k)?Number(e.target.value):e.target.value;
 remember();home();el('[data-choice="'+k+'"]').focus({preventScroll:true})
});
document.addEventListener('submit',e=>{
 if(e.target.id==='round51'){e.preventDefault();grade()}
});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-tr]');if(!b)return;
 const [action,v,name]=b.dataset.tr.split(':');
 if(action==='start')start(v);
 if(action==='allaux'){pop.close();cfg.set='all';remember();home();start('aux')}
 if(action==='replace')start(v,name,true);
 if(action==='errors'||action==='due')start(action);
 if(action==='practiceNow'){pop.close();start('early')}
 if(action==='stats')statsDialog();
 if(['select','stars','list','row'].includes(action))listDialog(action);
 if(action==='star')updateStar(v);
 if(action==='choose'){pop.close();start('row',v)}
 if(action==='zero'||action==='all'){
  pop.querySelectorAll('[name=trPick]').forEach(c=>{if(action==='zero'||!c.parentElement.hidden)c.checked=action==='all'});updateCount()
 }
 if(action==='apply'){
  cfg.selected=[...pop.querySelectorAll('[name=trPick]:checked')].map(i=>i.value);cfg.set='own';remember();pop.close();home()
 }
 if(action==='playstars'){pop.close();cfg.set='star';remember();home();start('mix')}
 if(action==='resume'||action==='begin'){if(action==='begin')R.intro=false;R.paused=false;remember();run()}
 if(action==='pause'||action==='home'){R.paused=true;remember();home()}
 if(action==='next')advance();
 if(action==='show'||action==='pass')grade(true);
 if(action==='tip'){
  const x=R.queue[R.index];x.tipOpen=!x.tipOpen;x.help=true;remember();run();el('#trResponse').scrollIntoView({block:'nearest'})
 }
 if(action==='ins'){
  const f=el('#trText');f.setRangeText(v,f.selectionStart,f.selectionEnd,'end');f.focus();R.queue[R.index].typed=f.value;remember()
 }
 if(action==='repair'){
  const queue=R.queue.slice(0,R.initial).filter(x=>!isFree(x)&&T.items[statKey(x)].weak).map(y=>make(y));
  if(queue.length){R={mode:'errors',queue:shuffle(queue),index:0,initial:queue.length};remember();run()}else home()
 }
});
return {open};
})();
