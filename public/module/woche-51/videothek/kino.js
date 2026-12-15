'use strict';
(() => {
const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, x => '&#'+x.charCodeAt(0)+';');
const icons = {
  play:'<path d="M6 4.2a1 1 0 0 1 1.53-.85l12.25 7.8a1 1 0 0 1 0 1.7l-12.25 7.8A1 1 0 0 1 6 19.8Z" fill="currentColor"/>',
  info:'<circle cx="12" cy="12" r="9.5"/><path d="M12 11v5m0-9v.4" stroke-width="2.4"/>',
  search:'<circle cx="10.5" cy="10.5" r="7.6"/><path d="m16.4 16.4 5 5"/>',
  filter:'<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2.3"/><circle cx="15" cy="17" r="2.3"/>',
  book:'<path d="M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1Zm0 0v14"/>',
  bookmark:'<path d="M6 3h12a1 1 0 0 1 1 1v17l-7-5-7 5V4a1 1 0 0 1 1-1Z"/>',
  done:'<circle cx="12" cy="12" r="9.7"/><path d="m7.8 12 3 3 5.5-6"/>',
  tick:'<path d="m4 12 5 5L20 6" stroke-width="2.5"/>',
  close:'<path d="m5 5 14 14M5 19 19 5"/>',
  right:'<path d="m9 5 7 7-7 7"/>',left:'<path d="m15 5-7 7 7 7"/>',up:'<path d="M12 21V3m-7 7 7-7 7 7"/>',
  sparkle:'<path d="M9.5 4.5Q10 13 18 13q-8 .3-8.5 9Q9 13.3 1 13q8 0 8.5-8.5ZM19 1.8v6.4M15.8 5h6.4" stroke-width="2"/>',
  open:'<path d="M14 3h7v7m0-7L10 14m0-9H4a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-6"/>',
  star:'<path d="m12 2 3 6.4 7 .9-5 4.9 1.2 7-6.2-3.3-6.2 3.3 1.2-7-5-4.9 7-.9Z"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
  print:'<path d="M6 9V3h12v6M6 17H2V9h20v8h-4M6 14h12v7H6z"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>'
};
const ico = key => '<svg class="'+key+'" aria-hidden="true" viewBox="0 0 24 24">'+icons[key]+'</svg>';
all('[data-ico]').forEach(node=>node.outerHTML=ico(node.dataset.ico));

const cats=['Alle Themen','Regionen','Reisen','Paris','Alltag','Essen','Kultur & Musik'];
const sections=['','Frankreichs Regionen','Unterwegs in Frankreich','Ein Tag in Paris','Alltag & Jugendsprache','Bon appétit !','Kultur & Musik'];
const levels=['','Leicht','Mittel','Challenge'];
const ranges=['','A1–A2','A2','A2+ / B1'];
const highlights=[1,18,23,3,28,17,24,14,19,21];
const features=[
  [14,'Paris entdecken','paris','50% 4%'],[3,'Zum Verdon','hero-3','50% 68%'],
  [23,'Croissants testen','hero-23','50% 60%'],[1,'Zur Düne','hero-1','50% 55%'],[9,'Nach Saint-Malo','hero-9','50% 48%']
];
const film = id => films[Number(id)-1];
const pic = v => 'img/'+String(v.id).padStart(2,'0')+'.webp';
const position = v => '50% '+({2:65,3:68,14:53,15:30,22:34,23:60,27:42,28:25}[v.id]||50)+'%';
const yt = v => 'https://www.youtube.com/watch?v='+v.yt;
const seconds = v => {const [m,s]=v.duration.split(':');return Number(m)*60+Number(s)};
const win=$('#win'), query=$('#query'), results=$('#results');
let tab='all',cat=0,slide=0,openId=null,returnToBook=false,toastTimer,restoreFocus=null;
const mobile=matchMedia('(max-width: 820px)');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const smooth = () => reduced.matches?'instant':'smooth';
const currentKey = ()=>'franzVideothek-v1:'+ (window.FRANZ_MODULES?.find(w=>w.week===51)?.storageKey||'W51:gast');
const key=currentKey();
const loadState=()=>{try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}};
let state=loadState();
const record=v=>state[v.id]||{};
const notes=v=>state[v.id]??={};
const saved=v=>!!record(v).fav;
const seen=v=>!!record(v).seen;
const draft=v=>{const r=record(v);return r.note?.trim()||r.words?.some(w=>w.trim())||r.stars};
function complete(v){return seen(v)&&filled(v)}
function filled(v){
  const r=record(v);
  return !!(r.note?.trim() && r.words?.length===3 && r.words.every(w=>w.trim()) &&
    new Set(r.words.map(w=>w.trim().toLowerCase())).size===3 && r.stars);
}
function progress(){
  const finished=films.filter(complete);
  const themes=[...new Set(finished.map(v=>v.cat))];
  const total=finished.length, n=themes.length;
  return {total,n,themes,ok:total>=4&&n>=3};
}
function status(){
  const p=progress();
  $('#count').textContent=p.ok?'✓':p.total+'/4';
  $('#count').classList.toggle('ok',p.ok);
  $('.bookBtn').setAttribute('aria-label','Filmheft, '+p.total+' von mindestens 4 Videos, '+p.n+' von mindestens 3 Themen');
  const n=films.filter(saved).length;
  $('#listCount').textContent=n||'';
}
function save(){
  try{
    if(currentKey()!==key)throw Error('account switched');
    localStorage.setItem(key,JSON.stringify(state));
  }catch{$('#saveWarning').hidden=false}
  status();
}
function toast(text){
  const box=$('.toast');box.textContent=text;box.hidden=false;
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>box.hidden=true,2200);
}
function selectFeature(i){
  slide=(i+features.length)%features.length;
  const [id,label,img,pos]=features[slide], v=film(id);
  $('#panorama').src='img/'+img+'.webp';
  $('#panorama').style.objectPosition=pos;
  $('#featured span').textContent=label;
  $('#featured').dataset.film=id;
  $('#place').textContent=v.title;
  $('#runtime').textContent=v.duration;
  all('[data-slide]').forEach((b,i)=>b.setAttribute('aria-pressed',i===slide));
}
$('#dots').innerHTML=features.map(([id],i)=>'<button data-slide="'+i+'" aria-label="Empfehlung '+(i+1)+' · '+film(id).title+'"></button>').join('');
$('.topics').innerHTML=cats.map((c,i)=>'<button data-cat="'+i+'">'+c+'</button>').join('');
const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const matches=(v,term)=>{
  const fields=fold([v.title,v.desc,v.source,cats[v.cat],sections[v.cat],v.hint,v.question,...v.words.flat()].join(' '));
  return fold(term).split(' ').every(t=>fields.includes(t));
};
function favLabel(v){return (saved(v)?'Aus meiner Liste entfernen':'Auf meine Liste setzen')+' · '+v.title}
function card(v){
  const {id,title,level,duration}=v;
  return '<article class="card" style="--pos:'+position(v)+'">'+
    '<button class="openCard" data-film="'+id+'" aria-label="'+esc(title+', '+levels[level]+', '+duration+' Minuten'+(seen(v)?', gesehen':''))+'">'+
    '<span class="poster"><img src="'+pic(v)+'" draggable="false" loading="lazy" alt="">'+
    '<span class="badge l'+level+'">'+levels[level]+'</span><span class="filmPlay">'+ico('play')+'</span>'+
    (seen(v)?'<span class="seenMark">'+ico('tick')+(complete(v)?'Im Filmheft':'Gesehen')+'</span>':'')+
    '<span class="length">'+duration+'</span></span><span class="cTitle" lang="fr">'+esc(title)+'</span>'+
    '<span class="cDetail">'+cats[v.cat]+' · '+esc(v.source)+'</span></button>'+
    '<button class="saveBtn" aria-label="'+esc(favLabel(v))+'" title="'+esc(favLabel(v))+'" data-fav="'+id+'" aria-pressed="'+saved(v)+'">'+ico('bookmark')+'</button></article>';
}
function row(n,title,list){
  return '<section class="group" aria-labelledby="row'+n+'"><div class="rowHead"><h2 id="row'+n+'">'+
    (n===0?ico('sparkle'):'')+esc(title)+'</h2><div class="inline">'+
    (n>0?'<button class="allLink" data-cat="'+n+'">Alle '+list.length+'</button>':'')+
    '<button class="circle" data-move="-1" aria-label="Zurück · '+esc(title)+'">'+ico('left')+'</button>'+
    '<button class="circle" data-move="1" aria-label="Weiter · '+esc(title)+'">'+ico('right')+'</button></div></div>'+
    '<div class="rail" data-row="'+n+'">'+list.map(card).join('')+'</div></section>';
}
function updateArrows(rail){
  const [left,right]=rail.parentElement.querySelectorAll('[data-move]');
  const max=rail.scrollWidth-rail.clientWidth;
  left.hidden=right.hidden=max<3;
  left.disabled=rail.scrollLeft<3;right.disabled=rail.scrollLeft>max-3;
}
function resetFilters(){
  cat=0;query.value='';$('#level').value=$('#length').value='0';$('#unseen').checked=false;
}
function showSearch(show){
  $('#searchRow').hidden=!show;$('#searchBtn').setAttribute('aria-expanded',show);
  if(!show)query.value='';
}
function showFilters(show){
  $('#filters').hidden=!show;$('#filterBtn').setAttribute('aria-expanded',show);
}
function draw(){
  const offsets=Object.fromEntries(all('.rail').map(r=>[r.dataset.row,r.scrollLeft]));
  const term=query.value.trim(),l=+$('#level').value,d=+$('#length').value,u=$('#unseen').checked;
  const applied=Number(!!l)+Number(!!d)+Number(u);
  const badge=$('#filterBtn b');badge.hidden=!applied;badge.textContent=applied;
  const grid=!!(term||cat||tab!=='all'||applied);
  $('#hero').hidden=tab!=='all'||!$('#searchRow').hidden;
  $('#unseen').closest('label').hidden=tab==='seen';
  all('[data-tab]').forEach(b=>b.dataset.tab===tab?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
  all('.topics button').forEach((b,i)=>b.setAttribute('aria-pressed',i===cat));
  const pool=films.filter(v=>tab==='all'||(tab==='seen'?seen(v):saved(v)));
  const list=pool.filter(v=>(!cat||v.cat===cat)&&(!l||v.level===l)&&(!u||!seen(v))&&
    (!d||d===(seconds(v)<=300?1:seconds(v)<=600?2:3))&&(!term||matches(v,term)));
  const count=list.length+(list.length===1?' Video':' Videos');
  $('#summary').textContent=count;
  if(!grid){
    results.innerHTML=row(0,'Unsere Highlights',highlights.map(film))+sections.slice(1).map((name,i)=>
      row(i+1,name,films.filter(v=>v.cat===i+1))).join('');
    all('.rail').forEach(rail=>{
      rail.scrollLeft=offsets[rail.dataset.row]||0;
      rail.addEventListener('scroll',()=>updateArrows(rail),{passive:true});
      updateArrows(rail);
    });
  }else{
    const label=tab==='fav'?'Meine Liste':tab==='seen'?'Gesehen':term?'Suchergebnisse':cat?sections[cat]:'Alle Videos';
    const noList=!pool.length;
    results.innerHTML='<div class="rowHead"><h2>'+label+'</h2><span class="counter">'+count+'</span></div>'+
      (list.length?'<div class="grid">'+list.map(card).join('')+'</div>':
      '<div class="empty">'+ico(noList?(tab==='fav'?'bookmark':'done'):'search')+'<h3>'+
      (noList?(tab==='fav'?'Ihre Liste ist noch leer':'Noch kein Video als gesehen markiert'):'Keine passenden Videos')+
      '</h3><p>'+(noList?(tab==='fav'?'Mit dem Lesezeichen auf einem Titelbild merken Sie sich einen Film.':'Öffnen Sie einen Film und markieren Sie ihn nach dem Schauen als gesehen.'):'Versuchen Sie einen anderen Suchbegriff oder ändern Sie die Filter.')+
      '</p><button class="secondary" '+(noList?'data-tab="all">Videos entdecken':'data-action="reset">Auswahl zurücksetzen')+'</button></div>');
  }
  status();setHeader();
}
function setHeader(){$('.bar').classList.toggle('solid',scrollY>15||$('#hero').hidden)}
function toLibrary(){$('#videos').scrollIntoView({behavior:smooth(),block:'start'})}
function chooseCat(n){
  cat=n;draw();
  const btn=$('.topics [data-cat="'+n+'"]');
  btn.focus({preventScroll:true});btn.scrollIntoView({block:'nearest',inline:'nearest'});
  toLibrary();
}
function switchTab(name){
  tab=name;resetFilters();showSearch(false);showFilters(false);draw();
  scrollTo({top:0,behavior:'instant'});
  $('.topics').scrollLeft=0;
}
function saveToggle(id){
  const v=film(id);notes(v).fav=!saved(v);save();
  if(tab==='fav'&&!win.open&&!saved(v)){draw();$('[data-tab="fav"]').focus({preventScroll:true})}
  else all('[data-fav="'+id+'"]').forEach(b=>{
    b.setAttribute('aria-pressed',saved(v));b.title=favLabel(v);b.setAttribute('aria-label',favLabel(v));
    const span=b.querySelector('span');if(span)span.textContent=saved(v)?'Gemerkt':'Merken';
  });
  if(!win.open)toast(saved(v)?'Zur Liste hinzugefügt':'Aus der Liste entfernt');
}

/* Keep all study data on this device. The video iframe is built only on explicit playback. */
const closeBtn='<button class="x" data-action="close" aria-label="Schliessen">'+ico('close')+'</button>';
const external=(href,text)=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(href)+'">'+esc(text)+ico('open')+'</a>';
function dialog(mode,html){
  if(!win.open){
    const a=document.activeElement;
    restoreFocus=a.closest('.group')?'[data-row="'+a.closest('.group').querySelector('.rail').dataset.row+'"] [data-film="'+a.dataset.film+'"]':
      a.dataset.film&&a.id!=='featured'?'[data-film="'+a.dataset.film+'"]':null;
  }
  win.className=mode;win.innerHTML=html;
  if(!win.open)win.showModal();
  win.scrollTop=0;
  $('#dialogTitle').focus({preventScroll:true});
}
function sheet(title,body,mode='sheet'){
  dialog(mode,'<div class="sheetHead"><h2 id="dialogTitle" tabindex="-1">'+title+'</h2>'+closeBtn+'</div>'+body);
}
function help(){
  sheet('Ihr Auftrag für Woche 51',
    '<p class="muted">30–40 Minuten · Einzelarbeit mit Kopfhörern</p>'+
    '<ol class="steps">'+
    '<li><h3>Vier Videos auswählen</h3><p>Wählen Sie mindestens drei verschiedene Themen. Unter «Filter» finden Sie kurze und leichte Videos. Das Lesezeichen speichert einen Film für später.</p></li>'+
    '<li><h3>Auf eine Sache achten</h3><p>Öffnen Sie ein Video und lesen Sie die Frage. Die deutsche Übersetzung und drei Wörter helfen Ihnen. Ein kurzer Ausschnitt reicht, wenn Sie die Frage beantworten können.</p></li>'+
    '<li><h3>Das Filmheft ausfüllen</h3><p>Markieren Sie den Film als gesehen. Notieren Sie Ihre Entdeckung auf Deutsch oder Französisch und drei französische Wörter. Vergeben Sie einen bis fünf Sterne.</p></li>'+
    '<li><h3>Einen Film empfehlen</h3><p>Vergleichen Sie Ihre Favoriten zu zweit. Beginnen Sie zum Beispiel so.</p><p class="example" lang="fr">Je recommande … parce que c’est drôle / intéressant / surprenant.</p></li></ol>'+
    '<details><summary>Was tun, wenn das Französisch zu schnell ist?</summary><p>Wählen Sie im Player die französischen Untertitel und stellen Sie die Geschwindigkeit über das Zahnrad auf 0,75. Automatische Untertitel können Fehler enthalten. Sie müssen nicht alles verstehen.</p>'+
    '<p>Grün steht für leicht (A1–A2), Gelb für mittel (A2) und Orange für eine Challenge (A2+ / B1). Bei schnellen Videos helfen Bilder und einzelne Schlüsselwörter.</p></details>'+
    '<details><summary>Wie wird mein Filmheft gespeichert?</summary><p>Die Notizen bleiben auf diesem Gerät im selben Browser und Zugang. Laden Sie Ihr Filmheft als Textdatei herunter oder speichern Sie es über den Druckdialog als PDF. Ihre Notizen werden nicht automatisch abgegeben.</p></details>'+
    '<div class="actionline"><button class="primary" data-action="discover">Videos auswählen '+ico('right')+'</button></div>');
}
function sources(){
  sheet('Quellen & Datenschutz',
   '<p>Die Filme gehören den verlinkten Kanälen. Sie können die Originale im jeweiligen Videofenster aufrufen. Die Niveaus sind Empfehlungen für das Hörverstehen.</p>'+
   '<h3>Wiedergabe</h3><p>Beim Start eines Films wird der YouTube-Player im erweiterten Datenschutzmodus geladen. Dabei erhält YouTube unter anderem Ihre IP-Adresse. Für externe Links gelten die Datenschutzbestimmungen der jeweiligen Anbieter.</p>'+
   '<h3>Ihr Filmheft</h3><p>Ihre Liste, der Status «Gesehen» und die Einträge bleiben lokal in diesem Browser für Ihren aktuellen Zugang. Bei gemeinsam genutzten Zugängen können andere Personen diese Angaben sehen. Sie können die Daten im Filmheft löschen.</p>'+
   '<h3>Bildnachweise</h3><p>Die Titelbilder sind thematisch ausgewählte Fotografien. Sie sind fürs Web komprimiert und werden je nach Bildschirm als Ausschnitt angezeigt.</p>'+
   '<ul class="credits">'+credits.map(c=>'<li>'+esc(c.id?film(c.id).title:'Paris · Titelbild')+' · '+
     external(c.source,(c.id===4?'Sarlat-la-Canéda – Place de la Liberté – 2, ':'')+c.author)+' · '+external(c.licenseUrl,c.license)+'</li>').join('')+'</ul>'+
   '<p>Schriften des Franz Lernateliers und '+external('caveat-OFL.txt','Caveat · SIL Open Font License')+'.</p>');
}
function filmDialog(id,fromBook=false){
  const v=film(id);if(!v)return;
  openId=v.id;returnToBook=fromBook;
  const r=record(v);
  const section=seconds(v)>600?'<span class="suggestion">'+ico('clock')+' Für den Auftrag reichen 5 Minuten.</span>':'';
  dialog('filmWindow',
   '<div class="filmTop"><div><div class="meta"><span>'+cats[v.cat]+'</span><span class="dot l'+v.level+'">'+levels[v.level]+' · '+ranges[v.level]+'</span><span>'+v.duration+'</span></div>'+
   '<h2 lang="fr" tabindex="-1" id="dialogTitle">'+esc(v.title)+'</h2></div>'+closeBtn+'</div>'+
   '<div class="filmCols"><div class="watch">'+
   '<div class="screen"><button type="button" id="startPlayer" aria-label="Video mit YouTube abspielen">'+
     '<img src="'+pic(v)+'" alt="" style="object-position:'+position(v)+'"><span>'+ico('play')+' Video starten</span></button></div>'+
   '<div class="underFilm"><span>'+esc(v.source)+'</span>'+external(yt(v),'Auf YouTube öffnen')+'</div>'+
   '<p class="about">'+esc(v.desc)+'</p>'+section+
   '<div class="actionline"><button class="pillBtn" aria-pressed="'+saved(v)+'" aria-label="'+esc(favLabel(v))+'" data-fav="'+v.id+'">'+ico('bookmark')+'<span>'+(saved(v)?'Gemerkt':'Merken')+'</span></button>'+
     '<button class="pillBtn" id="seen" aria-pressed="'+seen(v)+'">'+ico('done')+'<span>'+(seen(v)?'Gesehen':'Als gesehen markieren')+'</span></button></div>'+
   '<details class="playerHelp"><summary>Untertitel, Tempo & Wiedergabe</summary><p>Starten Sie das Video und wählen Sie im Player «CC» für Untertitel. Über das Zahnrad können Sie die Geschwindigkeit auf 0,75 reduzieren. '+
      (v.autoCC?'Bei diesem Video können die französischen Untertitel automatisch erstellt sein. ':'')+
      'Falls der Player blockiert ist, öffnen Sie den Film direkt auf YouTube.'+(v.original?' Alternativ geht es hier zur '+external(v.original,'Originalseite')+'.':'')+
     '</p></details><p class="fine">Erst mit «Video starten» wird eine Verbindung zu YouTube hergestellt.</p></div>'+
   '<div class="entry"><div class="task"><div class="mini">Achten Sie darauf</div><h3 lang="fr">'+esc(v.question)+'</h3>'+
   '<details><summary>Deutsch anzeigen</summary><p>'+esc(v.hint)+'</p></details></div>'+
   '<details class="vocab"><summary>Drei Wörter als Hilfe</summary><dl>'+v.words.map(([a,b])=>'<div><dt lang="fr">'+esc(a)+'</dt><dd>'+esc(b)+'</dd></div>').join('')+'</dl></details>'+
   '<h3 class="entryTitle">'+ico('book')+' Mein Filmheft</h3>'+
   '<label for="note">Was haben Sie entdeckt?</label><textarea id="note" rows="2" maxlength="800" placeholder="J’ai découvert … oder auf Deutsch">'+esc(r.note)+'</textarea>'+
   '<fieldset><legend>Drei französische Wörter</legend><div class="words">'+[0,1,2].map(i=>'<input type="text" lang="fr" maxlength="70" placeholder="Mot '+(i+1)+'" aria-label="Französisches Wort '+(i+1)+'" autocomplete="off" value="'+esc(r.words?.[i])+'">').join('')+'</div></fieldset>'+
   '<fieldset><legend>Wie gefällt Ihnen der Film?</legend><div class="rating">'+[1,2,3,4,5].map(n=>'<button data-star="'+n+'" aria-label="'+n+(n===1?' Stern':' Sterne')+'">'+ico('star')+'</button>').join('')+'</div></fieldset>'+
   '<div class="entryInfo" id="entryStatus" role="status"></div><button class="primary" id="finishEntry" data-action="finish"></button>'+
   '<small class="fine" id="localState"></small></div></div>');
  positionTask();
  updateEntry(v);
}
function positionTask(){
  const task=$('#win .task');
  if(task)(mobile.matches?$('#win .watch'):$('#win .entry')).prepend(task);
}
mobile.addEventListener('change',positionTask);
function updateEntry(v){
  const r=record(v),a=complete(v),p=progress();
  $('#seen').setAttribute('aria-pressed',seen(v));$('#seen span').textContent=r.seen?'Gesehen':'Als gesehen markieren';
  all('[data-star]').forEach(b=>{
    b.setAttribute('aria-pressed',Number(b.dataset.star)===r.stars);
    b.classList.toggle('lit',Number(b.dataset.star)<=r.stars);
  });
  const missing=[];
  if(!r.note?.trim())missing.push('eine Entdeckung');
  if(!r.words?.every(w=>w.trim())||new Set(r.words.map(w=>w.trim().toLowerCase())).size!==3)missing.push('drei verschiedene Wörter');
  if(!r.stars)missing.push('Ihre Bewertung');
  const msg=$('#entryStatus');
  msg.classList.toggle('success',a);
  msg.textContent=a?'✓ Im Filmheft · '+p.total+(p.total===1?' Video aus ':' Videos aus ')+p.n+(p.n===1?' Thema':' Themen'):
    missing.length?'Bitte noch ergänzen – '+missing.join(', ')+'.':'Bestätigen Sie, dass Sie den Film gesehen haben.';
  $('#finishEntry').textContent=missing.length?(returnToBook?'Zurück zum Filmheft':'Zurück zur Auswahl'):a?'Filmheft ansehen':'Gesehen & ins Filmheft';
  $('#localState').textContent=$('#saveWarning').hidden?'Ihre Eingaben bleiben in diesem Browser.':'Speichern blockiert. Filmheft vor dem Schliessen herunterladen.';
}
function setSeen(v){notes(v).seen=!seen(v);save();updateEntry(v)}
function play(){
  const v=film(openId);
  const frame=document.createElement('iframe');
  frame.title=v.title+' · YouTube';
  frame.referrerPolicy='strict-origin-when-cross-origin';
  frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
  frame.allowFullscreen=true;
  frame.src='https://www.youtube-nocookie.com/embed/'+v.yt+'?autoplay=1&playsinline=1&cc_load_policy=1&cc_lang_pref=fr&hl=de&rel=0';
  $('.screen').replaceChildren(frame);
}
function finish(){
  const v=film(openId);
  if(!seen(v)&&filled(v))setSeen(v);
  if(complete(v)||returnToBook)book();else win.close();
}
function noteFilms(){return films.filter(v=>seen(v)||draft(v))}
function book(){
  openId=null;
  const entries=noteFilms(),p=progress();
  const hint=p.ok?'Bravo ! Ihr Auftrag ist erfüllt. Welchen Film empfehlen Sie?':
    p.n<3&&p.total>=3?'Wählen Sie als Nächstes einen Film aus einem weiteren Thema.':
    'Jeder Eintrag zählt mit «Gesehen», einer Entdeckung, drei französischen Wörtern und einer Bewertung.';
  const next=p.n<3?cats.map((name,i)=>i&&!p.themes.includes(i)?'<button data-recommend="'+i+'">'+name+ico('right')+'</button>':'').join(''):'';
  sheet('Mein Filmheft',
    '<div class="progress"><div><b>'+p.total+' / 4</b> Videos<progress max="4" value="'+p.total+'" aria-label="Vollständige Einträge"></progress></div>'+
    '<div><b>'+p.n+' / 3</b> Themen<progress max="3" value="'+p.n+'" aria-label="Verschiedene Themen"></progress></div></div>'+
    '<p class="'+(p.ok?'success':'')+'">'+hint+'</p>'+
    (p.total&&next?'<div class="moreIdeas">'+next+'</div>':'')+
    (p.ok?'<p class="example" lang="fr">Je recommande … parce que …</p>':'')+
    (entries.length?'<div class="bookList">'+entries.map(v=>{
      const r=record(v);
      return '<button class="bookRow" data-edit="'+v.id+'"><img src="'+pic(v)+'" alt=""><span><strong lang="fr">'+esc(v.title)+'</strong>'+
        '<small class="'+(complete(v)?'success':'')+'">'+cats[v.cat]+' · '+(complete(v)?'✓ Vollständig':!seen(v)?'Gesehen bestätigen':'Eintrag ergänzen')+(r.stars?' · '+r.stars+'/5 ★':'')+'</small>'+
        (r.note?'<span class="snip">'+esc(r.note)+'</span>':'')+'</span>'+ico('right')+'</button>';
    }).join('')+'</div>':'<p class="emptyBook">Hier erscheinen Ihre Notizen, sobald Sie einen Film bearbeiten.</p>')+
    '<div class="actionline"><button class="primary" data-action="discover">Videos auswählen</button>'+
    (entries.length?'<button class="pillBtn" data-action="download">'+ico('download')+' Textdatei</button><button class="pillBtn" data-action="print">'+ico('print')+' PDF / Drucken</button>':'')+'</div>'+
    '<p class="fine">Nur in diesem Browser für den aktuellen Zugang gespeichert. Es erfolgt keine automatische Abgabe.</p>'+
    (Object.keys(state).length?'<details><summary>Daten verwalten</summary><p>Alle Notizen, Bewertungen, Markierungen und Lesezeichen dieser Videothek für diesen Zugang auf diesem Gerät entfernen?</p><button class="textBtn" data-action="clear">Ja, Videothek zurücksetzen</button></details>':''),'sheet notebook');
}
function exportBook(print){
  const f=noteFilms(),p=progress();
  const heading='Destination France · Mein Filmheft · Woche 51';
  const sub=p.total+(p.total===1?' vollständiger Eintrag · ':' vollständige Einträge · ')+p.n+' von mindestens 3 Themen';
  const lines=v=>{
    const r=record(v);
    return [v.title+' · '+cats[v.cat]+(complete(v)?'':' (Entwurf)'), v.question, r.note||'–',
      'Meine Wörter – '+(r.words||[]).filter(Boolean).join(', '),'Meine Bewertung – '+(r.stars?r.stars+' / 5':'–'),yt(v)];
  };
  if(print){
    $('#print').innerHTML='<h1>'+heading+'</h1><p>'+sub+'</p>'+f.map(v=>{
      const [title,...para]=lines(v);
      return '<article><h2>'+esc(title)+'</h2>'+para.map(s=>'<p>'+esc(s)+'</p>').join('')+'</article>';
    }).join('');
    window.print();
  }else{
    const text=[heading,sub,'',...f.map(v=>lines(v).join('\n')+'\n')].join('\n');
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',text],{type:'text/plain;charset=utf-8'}));
    a.download='Filmheft_Destination_France_W51.txt';document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),3000);
  }
}

/* Navigation does not mutate the progress of the verb workshop. */
function discover(n=0){
  restoreFocus=null;win.close();tab='all';resetFilters();showFilters(false);showSearch(false);cat=n;draw();
  $('.topics [data-cat="'+cat+'"]').scrollIntoView({inline:'nearest',block:'nearest'});
  $('#videos').focus({preventScroll:true});toLibrary();
}
const actions={
  help,book,credits:sources,finish,
  close:()=>{if(openId&&returnToBook)book();else win.close()},
  discover:()=>discover(),top:()=>scrollTo({top:0,behavior:smooth()}),
  print:()=>exportBook(true),download:()=>exportBook(false),
  clear:()=>{state={};save();book()},
  reset:()=>{resetFilters();draw();$('.topics').scrollLeft=0}
};
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const d=b.dataset;
  if(d.action)actions[d.action]();
  else if(d.tab)switchTab(d.tab);
  else if(d.shift)selectFeature(slide+Number(d.shift));
  else if(d.slide)selectFeature(Number(d.slide));
  else if(d.cat)chooseCat(+d.cat);
  else if(d.fav)saveToggle(d.fav);
  else if(d.film)filmDialog(d.film);
  else if(d.recommend)discover(+d.recommend);
  else if(d.edit)filmDialog(d.edit,true);
  else if(d.star){const v=film(openId);notes(v).stars=Number(d.star);save();updateEntry(v)}
  else if(b.id==='seen')setSeen(film(openId));
  else if(b.id==='startPlayer')play();
  else if(d.move){
    const rail=b.closest('.group').querySelector('.rail');
    const dx=rail.children[1].offsetLeft-rail.children[0].offsetLeft;
    rail.scrollBy({left:Number(d.move)*dx*Math.max(1,Math.floor((rail.clientWidth+6)/dx)),behavior:smooth()});
  }
  else if(b.id==='filterBtn'){
    showFilters($('#filters').hidden);if(!$('#filters').hidden)toLibrary();
  }else if(b.id==='searchBtn'||b.id==='stopSearch'){
    const opening=$('#searchRow').hidden;showSearch(opening);draw();
    if(opening){scrollTo(0,0);query.focus({preventScroll:true})}
    else $('#searchBtn').focus({preventScroll:true});
  }
});
win.addEventListener('input',e=>{
  if(!openId||!e.target.matches('#note,.words input'))return;
  const v=film(openId),r=notes(v);r.note=$('#note').value;r.words=all('.words input').map(el=>el.value);save();updateEntry(v);
});
win.addEventListener('click',e=>{
  if(e.target!==win)return;
  const r=win.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)win.close();
});
win.addEventListener('close',()=>{
  if(win.open)return;
  openId=null;returnToBook=false;win.replaceChildren();draw();
  if(restoreFocus)$(restoreFocus)?.focus({preventScroll:true});
  restoreFocus=null;
});
query.addEventListener('input',draw);
query.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();$('#stopSearch').click()}});
$('#filters').addEventListener('change',draw);
window.addEventListener('resize',()=>all('.rail').forEach(updateArrows));
window.addEventListener('scroll',setHeader,{passive:true});
window.addEventListener('pagehide',()=>{if(win.open)win.close()});
function refresh(){
  if(currentKey()!==key){location.reload();return}
  if(!win.open&&$('#saveWarning').hidden){state=loadState();draw()}
}
window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
window.addEventListener('storage',e=>{if(!e.key||[key,'franzLernatelierLearner_v1','franzLernatelierLocalOnly_v1'].includes(e.key))refresh()});
window.addEventListener('afterprint',()=>$('#print').replaceChildren());
selectFeature(0);draw();
})();
