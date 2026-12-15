'use strict';
const el=s=>document.querySelector(s), out=el('#work'), pop=el('#popup');
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>'&#'+x.charCodeAt(0)+';');
const key=wk.storageKey, storeKey=key+':atelier2';
function read(k){try{return JSON.parse(localStorage.getItem(k))||{}}catch{return {}}}
const clean=()=>({r:{},pos:{},seen:{},verbs:{},order:{},mode:{},last:'einstieg',cards:{}});
let state={...clean(),...read(storeKey)}, page='',idx=0, q, r, id, list, block=0, feedback='', visibleHelp='', drillId=state.activeDrill||'',level=read(key).globalLevel||state.level||'standard';
function save(){
 try{
  localStorage.setItem(storeKey,JSON.stringify(state));
  const a=read(key);
  a.missionDone={...a.missionDone};
  parts.forEach((p,j)=>{if(bank[p].some((_,n)=>state.r[p+n]?.result||state.r[p+n]?.tries))a.missionDone[j+1]=bank[p].every((_,n)=>!!state.r[p+n]?.result)});
  a.currentMission=Math.max(1,parts.indexOf(state.last)+1);
  a.answers=Object.keys(state.r).some(k=>state.r[k].tries||state.r[k].result)?{atelierStarted:true}:{};
  const raw=JSON.stringify(a);
  if(localStorage.getItem(key)!==raw){localStorage.setItem(key,raw);localStorage.setItem(key+':cloudMeta_v1',JSON.stringify({...read(key+':cloudMeta_v1'),clientUpdatedAt:Date.now()}))}
 }catch{el('#saveNote').textContent='Speichern ist in diesem Browser blockiert. Ihr Stand bleibt nur bis zum Neuladen erhalten.'}
}
function button(doWhat,label,cls='link'){return '<button type="button" class="'+cls+'" data-do="'+doWhat+'">'+label+'</button>'}
function link(p,label,cls=''){return '<a href="#'+p+'" class="'+cls+'">'+label+'</a>'}
const names=Object.fromEntries(wk.missionList.map(m=>[m.anchor,m.title]));
Object.assign(names,{tag2:'Nach zwei Tagen',tag7:'Nach sieben Tagen',extra:'Perspektivwechsel',bilanz:'Mein Lernstand',training:'17 être-Verben','training/alle':'Gesamttraining',einzeln:'Meine Verben',frei:'Einzeltraining'});
const act=()=>parts.indexOf(page);
function rail(){
 const section=b=>'<div class="cap">Etappe '+(b?'B · Passé composé':'A · Présent')+' · 45 Min.</div>'+parts.slice(4*b,4*b+4).map((p,j)=>{
 const done=bank[p].every((_,n)=>state.r[p+n]?.result);
 return '<a href="#'+p+'" '+(p===page?'aria-current="step"':'')+' class="'+(done?'done':'')+'"><span class="num">'+(done?'✓':(j+1+b*4))+'</span>'+names[p]+'</a>'}).join('');
 return '<nav class="rail" aria-label="Lernweg"><h2>Ihr Lernweg</h2>'+section(0)+'<hr>'+section(1)+'<hr><div class="cap">Verbentraining</div>'+link('training','17 être-Verben')+link('training/alle','Gesamttraining · 39 Verben')+'<hr><div class="cap">Später wiederholen</div>'+link('tag2','Nach zwei Tagen')+link('tag7','Nach sieben Tagen')+link('extra','Extra · Perspektivwechsel')+'</nav>'
}
const pdf51='<a class="pdf51" download="Verbenliste_17_etre.pdf" href="Verbenliste_17_etre.pdf" aria-label="Verbenliste mit den 17 être-Verben als PDF herunterladen"><span aria-hidden="true">↓</span> Verbenliste · PDF</a>';
function top51(){
 return '<div class="topline"><span class="cap">Woche 51 · 17 être-Verben · A2</span>'+pdf51+'<div class="flex">'+button('plan','Lernweg','')+button('ref','Verbenliste','')+button('report','Lernstand','')+'</div></div>'
}
function dialog(title,html){
 pop.innerHTML='<div class="heading"><h2 id="dlgTitle">'+title+'</h2>'+button('close','Schliessen','')+'</div>'+html;
 pop.showModal();pop.scrollTop=0
}
function markSeen(i){if(i>=0)state.seen[i]??=Date.now()}
function verbCard(i,b=false,lookup=false){
 let v=V[i],s=b?v.pc:v.fr;
 return '<div class="scene"><b lang="fr">'+v.v+'</b> · '+v.de+'<div class="sent" lang="fr">'+s+'</div>'+ (b?v.pct:v.tr)+
 (lookup?'<details><summary>'+(b?'Partizip und Endungen':'Formen und Hinweis')+'</summary>'+ (b?fr([v.pp,v.pp+'e',v.pp+'s',v.pp+'es'].join(' · ')):fr(v.f.map((f,n)=>n===0&&/^[ae]/.test(f)?'j’'+f:subjects[n]+' '+f).join(' · '))+'<p>'+v.note+'</p>')+'</details>':'<div class="small51">'+v.note+'</div>')+'</div>'
}
function showRef(b){
 if(q&&r&&!r.result){r.help=true;save();controls()}
 dialog('17 Verben · '+(b?'Passé composé':'Présent'),pdf51+'<p>Dies ist unsere Auswahl. Es gibt weitere Verben mit '+fr('être')+'. Öffnen Sie die Formen unter jedem Beispiel.</p>'+button(b?'refA':'refB',b?'Zum Présent':'Zu Etappe B · Partizipien','')+(b?'<div class="note">'+fr(aux)+'<br>Beispiele mit '+fr('être')+' in der Bedeutung des Satzes. '+fr('Il est passé par Berne')+' und '+fr('Il a passé deux jours à Berne')+' zeigen zwei verschiedene Verwendungen.</div>':'')+ranges.map((g,j)=>'<h3>'+groups[j]+'</h3>'+g.map(i=>verbCard(i,b,true)).join('')).join(''))
}
function norm(s){return String(s).normalize('NFC').toLowerCase().trim().replace(/[’`‘ʼ]/g,"'").replace(/\s*'\s*/g,"'").replace(/\s+/g,' ').replace(/[.!?]+$/,'').trim()}
const plain=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function evaluate(t,x){
 let a=norm(x),sol=norm(t.answer);
 if(!String(x).trim())return 'Geben Sie eine Antwort ein oder wählen Sie eine Hilfe. Der Versuch zählt noch nicht.';
 if(t.type==='pr'&&a.startsWith("j'")&&t.line.startsWith('J’'))a=a.slice(2);
 if(a===sol||(['naître','naît'].includes(sol)&&plain(sol)===a))return '';
 if(plain(a)===plain(sol))return 'Die Buchstaben stimmen. Prüfen Sie nur die Akzente. Mit den Tasten unter der Antwort können Sie sie einsetzen.';
 if(t.multi)return 'Vergleichen Sie nochmals alle fünf Paare. Markieren Sie nur die Paare mit einem Unterschied.';
 if(t.opts)return 'Prüfen Sie Ihre Wahl noch einmal. '+t.tip;
 const v=V[t.i];
 if(t.type==='pc'){
  const [h,p,...rest]=a.split(' '),[hh,pp]=sol.split(' ');
  if(!p&&[v.pp,pp,v.v,v.pp+'s',v.pp+'e',v.pp+'es'].includes(h))return 'Sie haben das Verb gefunden. Davor fehlt eine Form von '+fr('être')+'. Wer handelt?';
  if(!p&&h===hh)return 'Das Hilfsverb passt. Ergänzen Sie noch das Partizip und seine Endung.';
  if(!rest.length&&p){
   const base=p.startsWith(v.pp)&&['','s','e','es'].includes(p.slice(v.pp.length));
   const pre=p===pp?fr(p)+' passt zur Person. ':p===v.pp?fr(p)+' ist die richtige Grundform. ':'';
   if(['ai','as','a','avons','avez','ont'].includes(h))return pre+'Welches Hilfsverb braucht '+fr(v.v)+' in diesem Satz? Prüfen Sie danach die Endung.';
   if(auxArr.includes(h)&&h!==hh)return pre+'Welche Form von '+fr('être')+' passt zu '+fr(subjects[t.n])+'?';
   if(h===hh){
    const ok=fr(h)+' stimmt. ';
    if(p===v.v)return ok+'Das zweite Wort ist noch der Infinitiv. Wie lautet das Partizip vor der Anpassung?';
    if(base){
     if(p===v.pp+'s'&&t.end==='es')return ok+'Das s zeigt die Mehrzahl. Was fehlt vor dem s für mehrere Frauen?';
     if(p===v.pp+'e'&&t.end==='es')return ok+'Das e für weiblich passt. Wie zeigen Sie die Mehrzahl?';
     return ok+'Auch der Stamm des Partizips passt. Prüfen Sie die Endung für '+({'':'eine männliche Person','e':'weibliche Einzahl','s':'eine männliche oder gemischte Gruppe','es':'weibliche Mehrzahl'})[t.end]+'.';
    }
    return ok+'Prüfen Sie das Partizip von '+fr(v.v)+'.';
   }
  }
 }
 if(t.type==='pr'&&v.f.includes(a)){
  let which=v.f.map((f,i)=>f===a?subjects[i]:'').filter(Boolean).join(' oder ');
  return 'Sie haben eine Form für '+fr(which)+' gewählt. Hier brauchen Sie die Form für '+fr(subjects[t.n])+'.';
 }
 if(t.type==='aux'&&auxArr.includes(a))return 'Das ist eine Form von '+fr('être')+'. Welche passt zu '+fr(subjects[t.n])+'?';
 if(t.type==='word'){
  const other=V.find(w=>norm(w.v)===a);
  if(other)return fr(other.v)+' bedeutet hier «'+other.de+'». Vergleichen Sie die Richtung oder Bedeutung.';
 }
 if(t.type==='end'&&/^(e|s|es)$/.test(a))return 'Prüfen Sie, ob die Gruppe nur aus Frauen besteht. Zeigt Ihre Endung auch die Mehrzahl?';
 if(t.type==='pp'&&a===v.v)return 'Sie haben den Infinitiv geschrieben. Gesucht ist die Form nach dem Hilfsverb.';
 return 'Diese Eingabe kann ich nicht sicher zuordnen. '+t.tip+' Sehen Sie bei Bedarf das Beispiel an.';
}
function saveEvidence(status){
 if(q.i<0)return;
 for(const i of [q.i,...(q.also||[])]){
 markSeen(i);
 const e=state.verbs[i]??={};
 const type=q.opts?'read':q.type||'other';
 if(status==='solo'&&!q.opts&&['pr','pc','word','pp','agree'].includes(type)){
  if(e[type]&&Date.now()-e[type]>=86400000)e.later=Date.now();
  if(state.seen[i]&&Date.now()-state.seen[i]>=86400000)e.after=Date.now();
  e[type]??=Date.now(); e.solo=true;
  if(e.weak===type)e.weak='';
 }else if(status==='solo')e.read=true;
 else {e[status]=true;e.weak=['pc','pp','end','agree'].includes(type)?'pc':type==='pr'?'pr':'word'}
 }
}
function setupLater(p){
 const t=state.mode[p]||'pc';
 const pool=later[p==='tag2'?0:1];
 if(!state.order[p]){
 const weak=V.map((_,i)=>i).filter(i=>state.verbs[i]?.weak);
 const first=pool.filter(i=>weak.includes(i)),plus=weak.filter(i=>!pool.includes(i)).slice(0,1);
 state.order[p]=[...first,...pool.filter(i=>!weak.includes(i)),...plus];
 }
 bank[p]=state.order[p].map(i=>delayTask(i,t));
}
function navigate(){
 let p=location.hash.slice(1);
 if(p==='main'&&page){el('#main').focus();return}
 if(p==='start')p='einstieg';
 if(!Object.hasOwn(names,p)||p==='frei'&&!drillId)p=state.last&&Object.hasOwn(names,state.last)?state.last:'einstieg';
 page=p;
 if(page==='tag2'||page==='tag7'){
 if(!state.mode[page])state.mode[page]=parts.slice(0,4).some(p=>state.pos[p]>0)&&!parts.slice(4).some(p=>state.pos[p]>0)?'pr':'pc';
 setupLater(page);
 }
 if(page==='frei')bank.frei=[drill(+drillId.split('-')[1],drillId.split('-')[0])];
 list=bank[page]||[];idx=page==='frei'?0:Math.min(state.pos[page]||0,list.length);
 if(page==='frei')block=drillId.startsWith('pc')?1:0;
 else block=act()>=4||page==='extra'||(page.startsWith('tag')&&state.mode[page]!=='pr')?1:0;
 if(list.length&&page!=='frei')state.last=page;
 render();
}
function go(p){if(pop.open)pop.close();if(location.hash==='#'+p)navigate();else location.hash=p}
function move(n){idx=n;if(page!=='frei')state.pos[page]=idx;render()}
function render(){
 visibleHelp='';feedback='';r=q=null;
 if(page==='training'||page==='training/alle'){Trainer51.open(page);return}
 if(page==='einzeln'||page==='bilanz'){out.innerHTML=top51()+overview();focusPage();return}
 const end=idx===list.length, sc=page==='szenen'&&!end&&idx%3===0&&!state.cards[idx];
 const m=wk.missionList[act()], count=list.filter((_,n)=>state.r[page+n]?.result).length;
 const title=page==='einstieg'&&!idx?'On se retrouve à Berne ?':names[page];
 const cap=(m?(block?'B':'A')+' · '+m.time:page.startsWith('tag')?'Kurzrunde · 3–5 Min.':page==='extra'?'Zusatz · 5 Min.':'Freies Training');
 let html='<div class="heading"><span class="cap">'+cap+'</span><span class="small51">'+(end?'Auswertung':(sc?'Szene '+(idx/3+1)+' von 5':'Aufgabe '+(idx+1)+' von '+list.length))+'</span></div><div class="track"><i style="width:'+count/list.length*100+'%"></i></div><h1'+(page==='einstieg'&&!idx?' lang="fr"':'')+'>'+title+'</h1>';
 if(end)html+=finish();
 else if(sc){
  const g=idx/3;ranges[g].forEach(markSeen);
  html+='<h2>'+groups[g]+'</h2><p>Lesen Sie die Beispiele. Merken Sie sich die Richtung oder die Veränderung. Danach verschwindet die Vorlage.</p><div class="scenes">'+ranges[g].map(i=>verbCard(i)).join('')+'</div><div class="actions">'+button('hide','Ohne Vorlage üben →','primary')+'</div>'
 }else{
  id=page==='frei'?drillId:page+idx;
  q=list[idx];r=state.r[id]??={answer:'',tries:0};
  if(q.i>=0&&q.type!=='word'&&(q.type||q.opts))markSeen(q.i);
  if(q.also)q.also.forEach(markSeen);
  if(!idx&&page==='einstieg')html+='<div class="small51">Etappe A · 45 Min. Am Schluss klären Sie die Abholzeit in Bern.</div>';
  if(!idx&&page==='aufbau')html+='<div class="small51">Etappe B · 45 Min. Sie berichten, wer wann angekommen ist. Sie können hier beginnen.</div>';
  if(!idx&&page.startsWith('check'))html+='<p>Versuchen Sie es zuerst ohne Hilfe. Tipps, Beispiele, Korrekturen und Nachschlagen werden ausgewiesen. Keine Note.</p>';
  if(!idx&&page.startsWith('tag'))html+='<div class="small51">Beginnen Sie aus dem Gedächtnis. '+(block?'Nach Etappe B · Passé composé':'Nach Etappe A · Présent')+' '+button('swap',block?'Nur Présent üben':'Zum Passé composé')+'</div>';
  if(!idx&&page==='frei')html+=link('training','← Andere Verben üben');
  if(page==='szenen')html+='<div class="small51">'+groups[Math.floor(idx/3)]+' · '+button('scene','Beispiele ansehen')+'</div>';
  if(!idx&&page==='nachrichten')html+='<p class="small51">Die ersten neun Nachrichten handeln von einer Reise. Der letzte Satz gehört zu Claras Porträt.</p>';
  if(q.intro)html+='<div class="box">'+q.intro+'</div>';
  html+='<div class="phrase">'+(q.by?'<div class="from">'+esc(q.by)+'</div>':'')+'<strong '+(q.de?'':'lang="fr"')+'>'+esc(q.line)+'</strong></div><form id="task" autocomplete="off"><fieldset><legend class="lead51">'+q.ask+'</legend>';
  if(q.opts)html+='<div class="choices '+(q.opts.some(x=>x.length>15)?'long':'')+'">'+q.opts.map(o=>'<label class="opt"><input type="'+(q.multi?'checkbox':'radio')+'" name="pick" value="'+esc(o)+'" '+(r.answer.split('|').includes(o)?'checked':'')+' '+(r.result?'disabled':'')+'><span '+(q.frOpts?'lang="fr"':'')+'>'+esc(o)+'</span></label>').join('')+'</div>';
  else html+='<input aria-label="Ihre Antwort auf Französisch" aria-describedby="response" type="text" id="text51" maxlength="90" autocomplete="off" autocapitalize="none" spellcheck="false" lang="fr" value="'+esc(r.answer)+'" '+(r.result?'readonly':'')+'>'+(r.result?'':'<div class="flex acc">'+[...'éèêîàû’'].map(x=>button('insert'+x,x,'')).join('')+'</div>');
  html+='</fieldset><div id="response" role="status" class="msg"></div><div id="help51"></div><div id="buttons"></div></form>';
 }
 if(!end)html+='<div class="below">'+(idx?button('prev','← Zurück'):button('goals','Ziele ansehen'))+(act()>=0&&!page.startsWith('check')?button('level','Starthilfe'):'')+(page==='einstieg'&&!idx?button('direct','Direkt zu B →'):button('skip',sc?'Szene überspringen':'Überspringen →'))+'</div>';
 out.innerHTML=top51()+'<div class="layout"><section class="panel">'+html+'</section>'+rail()+'</div>';
 if(q){
  if(!r.result&&['present','formen','nachrichten','aufbau','szenen'].includes(page)&&!r.tries&&!r.manual&&['support','hint'].includes(level)){r.help=true;visibleHelp=level==='support'?'model':'tip'}
  if(!r.result&&r.tries)feedback=evaluate(q,r.last);
  controls()
 }
 save();focusPage()
}
function focusPage(){el('#main').focus({preventScroll:true});window.scrollTo(0,0);if((idx>0||page!=='einstieg')&&window.innerWidth<=920)el('#work').scrollIntoView({block:'start'})}

function controls(){
 const box=el('#response'),done=r.result;
 let answer=fr(esc(q.answer.replaceAll('|',' · ')));
 if(q.opts&&!q.frOpts)answer=esc(q.answer);
 if(q.line.includes('___')&&!q.opts)answer=fr(esc(q.line).replace('___','<u>'+esc(q.answer)+'</u>'));
 box.className='msg'+(done==='solo'||done==='guided'?' good':done?' note':'');
 box.innerHTML=done?'<b>'+({solo:'Richtig · ohne Hilfe',guided:'Richtig · mit Hilfe oder Korrektur',seen:'Lösung angesehen · bearbeitet'})[done]+'</b>'+answer+'<br>'+q.why:feedback;
 const b=el('#buttons');
 if(done){
  b.innerHTML='<div class="actions">'+button('next',idx+1===list.length?'Zur Auswertung →':'Weiter →','primary')+button('redo','Nochmals versuchen')+'</div>';
  return
 }
 const h=el('#help51');
 h.innerHTML=visibleHelp?'<div class="note"><b>'+(visibleHelp==='tip'?'Tipp':'Beispiel')+'</b>'+(visibleHelp==='tip'?q.tip:helpModel(q))+'</div>':'';
 b.innerHTML='<div class="actions"><button type="submit" class="primary">'+(r.tries?'Nochmals prüfen':'Antwort prüfen')+'</button>'+(page==='einstieg'?button('show','Das weiss ich noch nicht'):button('show','Lösung ansehen'))+'</div>'+
 '<div class="flex">'+(visibleHelp?button('none','Hilfe ausblenden'):r.help?'<span class="small51">Hilfe genutzt</span>':'')+button('tip','Mit Tipp')+button('model','Mit Beispiel')+'</div>'+
 (r.tries>=2?'<p class="small51">Sie können die Lösung ansehen und später mit einem anderen Satz üben.</p>':'')
}
function resultLabel(x){return {solo:'Ohne Hilfe',guided:'Mit Hilfe',seen:'Lösung angesehen'}[x?.result]||(x?.tries?'Versucht':'Offen')}
function recommend(i,t){
 if(i<0)return link('aufbau','Die Formen von '+fr('être')+' üben');
 return button('drill:'+t+'-'+i,fr(V[i].v)+' · '+(t==='pr'?'Présent':t==='pc'?'Passé composé':'Bedeutung')+' üben →')
}
function finish(){
 const counts=s=>list.filter((_,j)=>state.r[page+j]?.result===s).length;
 const total=counts('solo')+counts('guided')+counts('seen');
 const open=list.findIndex((_,j)=>!state.r[page+j]?.result);
 const strong=(n)=>state.r[page+n]?.result==='solo';
 let s='<div class="box"><b>'+total+' von '+list.length+' bearbeitet</b><br>'+counts('solo')+' ohne Hilfe · '+counts('guided')+' mit Hilfe oder Korrektur · '+counts('seen')+' Lösungen angesehen</div>';
 if(open!==-1)s+=button('jump:'+open,'Erste offene Aufgabe →','');
 if(page==='einstieg'){
 let a=strong(0)&&strong(1), b=strong(2)&&strong(3);
 s+='<h2>Ihr nächster Schritt</h2><p>Diese fünf Fragen sind eine Stichprobe. Sie zeigen noch nicht, ob Sie alle 17 Verben können.</p>'+
 '<p><b>Bedeutung</b> · '+(a?'Beide Richtungen erkannt.':'Beginnen Sie mit den fünf Szenen.')+'</p><p><b>Présent</b> · '+(b?'Beide Formen stimmen.':'Üben Sie '+fr('aller')+' und '+fr('venir')+' in Schritt 3.')+'</p><p><b>'+fr('Être')+'</b> · '+(strong(4)?fr('Elles sont')+' sitzt.':'Lesen Sie in B die Übersicht der sechs Formen.')+'</p>'+
 (a&&b?'<p>Sie können die Erklärung überspringen. Prüfen Sie zuerst Ihre Anwendung im Lerncheck A.</p>':'')+
 link(a&&b?'check-a':a?'present':'szenen',a&&b?'Zum Lerncheck A →':a?'Zu den Präsensformen →':'Mit fünf Szenen weiter →','cta')+' '+link('aufbau','Direkt zu B');
 }else if(page.startsWith('check')){
 s+='<h2>Haltepunkt · Etappe '+(block?'B':'A')+'</h2><p>Je Ziel zählen zwei neue Aufgaben. Zwei selbständige Treffer sind ein gutes Zeichen für diese Beispiele.</p>';
 skills.forEach((k,j)=>{
  let ns=[2*j,2*j+1],n=ns.filter(strong).length,lost=ns.find(a=>!strong(a));
  s+='<div class="unit"><b>'+k+' · '+n+' von 2 ohne Hilfe</b><p>'+goals[block][j]+'</p>';
  if(lost!==undefined){
   let t=list[lost];
   s+='<p>'+['Lesen Sie das Verb im Beispielsatz und rufen Sie die Bedeutung ab.',block?'Suchen Sie zuerst die Person. Prüfen Sie dann das Partizip.':'Schreiben Sie die Form nochmals mit '+fr(subjects[t.n])+'.',block?'Üben Sie die ganze Verbgruppe für mehrere Personen.':'Vergleichen Sie Start und Ziel. Ergänzen Sie das Verb im nächsten Satz.'][j]+'</p>'+recommend(t.i,j===0?'word':block?'pc':'pr')
  }else s+='<p>Beide Aufgaben selbständig geschafft.</p>';
  s+='</div>'
 });
 if(block)s+='<p>Sie haben die Bildung mit '+fr('être')+' geübt. Die Wahl zwischen '+fr('avoir')+' und '+fr('être')+' wurde nicht geprüft.</p>';
 s+='<p>Sie können hier aufhören. Kehren Sie für die Kurzrunden nach etwa zwei und sieben Tagen zurück.</p><div class="actions">'+link('bilanz','Alle 17 Verben ansehen','cta')+link(block?'extra':'aufbau',block?'Zur Vertiefung':'Mit Etappe B weiter')+'</div>';
 }else{
 const missed=list.find((t,j)=>!strong(j));
 if(missed)s+='<p>Als Nächstes können Sie diese Stelle noch einmal selbständig üben.</p>'+recommend(missed.i,missed.type==='word'?'word':block?'pc':'pr');
 if(act()>=0)s+='<div class="actions">'+link(parts[act()+1],'Weiter · '+names[parts[act()+1]]+' →','cta')+'</div>';
 else s+='<div class="actions">'+link('bilanz','Mein Lernstand','cta')+link('training','Frei üben')+'</div>';
 }
 s+='<details><summary>Antworten und Lösungen ansehen</summary>'+list.map((t,n)=>{
 const x=state.r[page+n];return '<div class="unit">'+(t.de?t.line:fr(t.line))+'<br>'+resultLabel(x)+' · '+esc(x?.answer||'–')+'<br>'+(x?.result?'<b>Lösung</b> '+(t.opts&&!t.frOpts?t.answer:fr(t.answer.replaceAll('|',' · ')))+'<br>'+t.why:'')+button('jump:'+n,'Aufgabe '+(n+1)+' öffnen')+'</div>'}).join('')+'</details>'+button('repeat','Runde nochmals lösen');
 return s
}
function overview(){
 const training=page==='einzeln';
 let s='<section class="panel"><h1>'+names[page]+'</h1><p>'+(training?'Wählen Sie eine Aufgabe. Sie können jederzeit wechseln.':'Hier sehen Sie, welche Wörter Sie schon selbst geschrieben haben. Eine Auswahlantwort allein zählt als Erkennen. «Nach Pause» setzt mindestens 24 Stunden Abstand voraus.')+'</p>';
 s+='<div class="actions">'+link(state.last,'Zurück zur letzten Runde','cta')+link('tag2','Tag 2')+link('tag7','Tag 7')+'</div>';
 if(!training){
 s+='<p>'+link('training','Zu den Trainingsrunden und den Fehlern')+'</p>';
 s+='<p>Selbst geschrieben · <b>'+V.filter((_,i)=>state.verbs[i]?.solo).length+' von 17</b>. Ein Treffer gilt nur für die geübte Form.</p>';
 s+='<details><summary>Ergebnisse je Runde</summary>'+parts.concat(['tag2','tag7','extra']).map(p=>{
 let all=Object.keys(state.r).filter(k=>k.startsWith(p)&&state.r[k].result).map(k=>state.r[k].result);
 return '<p>'+link(p,names[p])+' · '+all.length+' bearbeitet, '+all.filter(x=>x==='solo').length+' ohne Hilfe, '+all.filter(x=>x==='guided').length+' mit Hilfe, '+all.filter(x=>x==='seen').length+' angesehen</p>'}).join('')+'</details>'
 }
 s+='<div class="table51">'+V.map((v,i)=>{
 const e=state.verbs[i]||{},label=e.later?'Nach Pause erneut abgerufen':e.after?'Nach Pause geschrieben':e.solo?'Selbst geschrieben':e.guided?'Mit Hilfe gelöst':e.seen?'Lösung angesehen':e.read?'Erkannt':state.seen[i]?'Vorgestellt':'Noch offen';
 return '<article class="unit"><h3 lang="fr">'+v.v+'</h3><b>'+label+'</b><p>'+[e.word?'Infinitiv':'',e.pr?'Présent':'',e.pc?'Passé composé':'',e.pp?'Partizip':'',e.agree?'Endung':''].filter(Boolean).join(' · ')+'</p>'+(e.weak?'<p>Weiterüben · '+({word:'Bedeutung',pr:'Présent',pc:'Passé composé'})[e.weak]+'</p>':'')+'<div class="flex">'+['word','pr','pc'].map((t,j)=>button('drill:'+t+'-'+i,['Bedeutung','Présent','Passé composé'][j],'')).join('')+'</div></article>'
 }).join('')+'</div></section>';
 return s
}
function attempt(status){
 r.result=status;saveEvidence(status);render();const next=el('[data-do=next]');next.focus({preventScroll:true});el('#response').scrollIntoView({block:'nearest'});next.scrollIntoView({block:'nearest'})
}
out.addEventListener('input',e=>{
 if(!q||r.result)return;
 r.answer=q.opts?[...out.querySelectorAll(':checked')].map(o=>o.value).join('|'):el('#text51').value;
 save()
});
out.addEventListener('submit',e=>{
 if(e.target.id!=='task')return;
 e.preventDefault();if(r.result){move(idx+1);return}
 const msg=evaluate(q,r.answer);
 if(!msg){attempt(r.tries||r.help?'guided':'solo');return}
 if(r.answer.trim()){r.tries++;r.last=r.answer;saveEvidence('tried')}
 feedback=msg;controls();save();
 const f=el('#text51')||el('#task input:checked')||el('#task input');f.focus({preventScroll:true});el('#response').scrollIntoView({block:'nearest'});
});
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');
 if(a){if(pop.open)pop.close();if(a.hash===location.hash){e.preventDefault();navigate()}return}
 const b=e.target.closest('button[data-do]');if(!b)return;
 const x=b.dataset.do;
 if(x==='close'){pop.close();return}
 if(x==='plan'){dialog('Woche 51',rail()+link('einzeln','Alle Verben einzeln üben'));return}
 if(x==='level'){dialog('Starthilfe für die Übungen','<p>Bei der Standortbestimmung, beim Lerncheck und in den Kurzrunden beginnen Sie immer ohne Vorlage. Aufgerufene Hilfen bleiben vermerkt.</p>'+wk.levels.map(l=>'<p>'+button('choose:'+l.id,l.label+(level===l.id?' ✓':''),'')+' '+l.note+'</p>').join(''));return}
 if(x.startsWith('choose:')){pop.close();level=x.split(':')[1];state.level=level;try{localStorage.setItem(key,JSON.stringify({...read(key),globalLevel:level}))}catch{}render();return}
 if(x==='report'){go('bilanz');return}
 if(x==='goals'){dialog('Ihre Ziele · Etappe '+(block?'B':'A'),'<ul>'+goals[block].map(g=>'<li>'+g+'</li>').join('')+'</ul><p>Versuchen Sie im Lerncheck je zwei Aufgaben pro Ziel ohne Hilfe. Sie erhalten eine Empfehlung für die nächste Übung.</p>');return}
 if(x.startsWith('ref')){showRef(x==='refB'||(x==='ref'&&block));return}
 if(x==='reset'){dialog('Woche 51 zurücksetzen?','<p>Alle Eingaben und Ergebnisse dieser Woche werden für diesen Zugang in diesem Browser gelöscht. Andere Wochen bleiben bestehen.</p>'+button('clear','Ja, zurücksetzen','primary')+' '+button('close','Abbrechen',''));return}
 if(x==='clear'){pop.close();drillId='';state=clean();try{localStorage.setItem(key,JSON.stringify({...read(key),missionDone:{},answers:{},currentMission:1,resetAt:Date.now()}))}catch{}save();el('.storage').open=false;go('einstieg');return}
 if(x==='direct'){go('aufbau');return}
 if(x.startsWith('drill:')){
 drillId=x.split(':')[1];state.activeDrill=drillId;if(state.r[drillId]?.result)delete state.r[drillId];go('frei');return
 }
 if(x==='swap'&&list.some((_,n)=>state.r[page+n]?.result||state.r[page+n]?.answer)){
  dialog('Zeitform wechseln?','<p>Ihre Eingaben in dieser Kurzrunde werden ersetzt. Die Nachweise pro Verb bleiben erhalten.</p>'+button('confirmSwap','Wechseln','primary')+' '+button('close','Abbrechen',''));return
 }
 if(x==='repeat'&&list.some((_,n)=>state.r[page+n]?.result)){
  dialog('Noch einmal üben?','<p>Die Antworten dieser Runde werden ersetzt. Die Nachweise pro Verb bleiben im Lernstand erhalten.</p>'+button('confirmRepeat','Runde neu beginnen','primary')+' '+button('close','Abbrechen',''));return
 }
 if(x==='swap'||x==='repeat'||x==='confirmRepeat'||x==='confirmSwap'){
  if(pop.open)pop.close();
  if(act()>=0){try{const a=read(key);if(a.missionDone){delete a.missionDone[act()+1];localStorage.setItem(key,JSON.stringify(a))}}catch{}}
  if(x==='swap'||x==='confirmSwap')state.mode[page]=block?'pr':'pc';
  list.forEach((_,n)=>delete state.r[page+n]);if(page==='szenen')state.cards={};
  if(page.startsWith('tag'))delete state.order[page];
  state.pos[page]=0;navigate();return
 }
 if(x.startsWith('jump:')){move(+x.split(':')[1]);return}
 if(x==='prev'){move(idx-1);return}
 if(x==='next'||x==='skip'){if(page==='frei')go('einzeln');else move(idx+1);return}
 if(x==='hide'){state.cards[idx]=true;render();return}
 if(x==='scene'){if(!r.result)r.help=true;save();controls();dialog('Beispiele',ranges[Math.floor(idx/3)].map(i=>verbCard(i)).join(''));return}
 if(x==='show'){attempt('seen');return}
 if(x==='redo'){state.r[id]={answer:r.answer,tries:0,help:true,manual:true};render();return}
 if(['tip','model','none'].includes(x)){
  visibleHelp=x==='none'?'':x;r.manual=true;r.help=true;controls();save();
  el('#help51').scrollIntoView({block:'nearest'});(el('#text51')||el('#task input')).focus({preventScroll:true});return
 }
 if(x.startsWith('insert')){
  const f=el('#text51');f.setRangeText(x.slice(6),f.selectionStart,f.selectionEnd,'end');f.focus();r.answer=f.value;save()
 }
});
window.addEventListener('hashchange',navigate);
window.addEventListener('pageshow',e=>{if(e.persisted){state={...clean(),...read(storeKey)};navigate()}});
navigate();

