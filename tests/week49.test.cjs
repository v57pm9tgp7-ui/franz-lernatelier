const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {JSDOM, VirtualConsole, ResourceLoader} = require('jsdom');
const root = path.resolve(__dirname,'../public');
const origin='https://franzatelier.test', w48='franzoesischLernatelierW48_v1:gast', w49='franzoesischLernatelierW49_v1:gast';
class Local extends ResourceLoader {
  fetch(url) {
    const file = path.join(root,decodeURIComponent(new URL(url).pathname));
    if (file.endsWith('.css')) return Promise.resolve(Buffer.alloc(0));
    return fs.existsSync(file) && fs.statSync(file).isFile() ? Promise.resolve(fs.readFileSync(file)) : null;
  }
}
async function open(file='module/woche-49/index.html',hash='',seed={}) {
  const errors=[], vc=new VirtualConsole();
  vc.on('jsdomError', e=>{if(e.type==='unhandled exception') errors.push(e.message);});
  const dom = new JSDOM(fs.readFileSync(path.join(root,file),'utf8'),{
    url:origin+'/'+file+hash, resources:new Local(), runScripts:'dangerously', virtualConsole:vc, pretendToBeVisual:true,
    beforeParse(w) {
      w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};
      w.CSS={escape:s=>s};w.localStorage.setItem('franzLernatelierLocalOnly_v1','1');
      for(const [k,v] of Object.entries(seed)) w.localStorage.setItem(k,JSON.stringify(v));
    }
  });
  const w=dom.window,d=w.document;
  await new Promise(resolve=>w.addEventListener('load',resolve,{once:true}));
  const get=s=>{const el=d.querySelector(s);assert.ok(el,s);return el;};
  return {w,d,get,close:()=>{w.close();assert.deepEqual(errors,[]);},
    async go(route){if(w.location.hash==='#'+route)return;await new Promise(resolve=>{w.addEventListener('hashchange',resolve,{once:true});w.location.hash=route;});},
    input(key,val){const el=get('[data-field="'+key+'"]');el.value=val;el.dispatchEvent(new w.Event(el.tagName==='SELECT'?'change':'input',{bubbles:true}));},
    click(s){get(s).click();},plan(){return JSON.parse(w.localStorage.getItem(w49+':teamplan')||'{}');}
  };
}
test('The public catalogue opens week 50; week 49 keeps its six steps and paper resources',async()=>{
  const home=await open('index.html');
  try {
    assert.equal(home.get('#currentWeekNumber').textContent,'50');
    assert.equal(new URL(home.get('[data-open-current]').href).pathname,'/module/woche-50/');
    assert.equal(home.d.querySelectorAll('#heroRouteStations button').length,7);
    assert.ok(home.get('[data-open-module="woche-49-2026"]').href.includes('woche-49'));
    const current = home.w.FRANZ_MODULES.find(m => m.status === 'current');
    home.w.localStorage.setItem(current.storageKey, JSON.stringify({missionDone:{1:true,2:true}}));
    home.w.dispatchEvent(new home.w.Event('pageshow'));
    const next = home.get('.next-card [data-open-next]');
    assert.equal(next.dataset.mission,'3');
    assert.equal(next.hash,'#umsetzen');
    assert.equal(home.get('#heroRouteStations [data-open-next]').dataset.mission,'1');
    const q=home.get('#weekQuery'), filter=home.get('#weekFilter');
    const visible=()=>Array.from(home.d.querySelectorAll('#weeksList .week-list-card:not([hidden])'),card=>Number(card.dataset.week));
    const search=text=>{q.value=text;q.dispatchEvent(new home.w.Event('input'));return visible();};
    assert.equal(visible().length,home.w.FRANZ_MODULES.length);
    assert.equal(home.get('.week-overview-link').hidden,false);
    assert.equal(home.get('.is-current [data-open-module]').hash,'#umsetzen');
    assert.deepEqual(search('KW 47'),[47]);
    assert.deepEqual(search('ca cest nous'),[50,49,48]);
    assert.deepEqual(search('inexistant'),[]);
    assert.equal(home.get('.no-weeks').hidden,false);
    home.click('#resetWeeks');
    filter.value='started';filter.dispatchEvent(new home.w.Event('change'));
    assert.deepEqual(visible(),[50]);
    const previous=home.w.FRANZ_MODULES.find(m=>m.week===49);
    home.w.localStorage.setItem(previous.storageKey,JSON.stringify({missionDone:{1:true}}));
    home.w.dispatchEvent(new home.w.StorageEvent('storage',{key:previous.storageKey}));
    assert.deepEqual(visible(),[50,49]);
    assert.deepEqual(search('W49'),[49]);
    home.click('#resetWeeks');
    assert.equal(visible().length,home.w.FRANZ_MODULES.length);
  } finally {home.close();}
  const p=await open();try{
    const catalog=p.w.FRANZ_MODULES;
    assert.deepEqual(Array.from(catalog.filter(w=>w.status==='current'),w=>w.week),[50]);
    assert.equal(p.d.querySelectorAll('atelier-lernweg a').length,6);
    for(const step of catalog.find(item=>item.week===49).missionList){await p.go(step.anchor);assert.match(p.get('[data-af-place]').textContent,new RegExp('Schritt '+step.id));}
    await p.go('material');
    for(const link of p.d.querySelectorAll('main a[href^="material/"]')){
      assert.ok(fs.statSync(path.join(root,new URL(link.href).pathname)).size>5000);
    }
  }finally{p.close();}
});
test('A team carries forward its W48 draft, without replacing W49 work or another learner’s draft',async()=>{
  const old={team:'A und B',title:'W48',format:'Mini-Film',idea:'batterie',start:'Das Handy ist fast leer.',dialogue:'A: Tu as mon billet ?\nB: Oui.'};
  const p=await open(undefined,'#plan',{[w48]:{plan:old},[w48.replace('gast','anderes-konto')]:{plan:{title:'Fremder Entwurf'}},[w49+':teamplan']:{title:'Titel aus KW49'}});
  try{
    assert.match(p.get('#previous').textContent,/A und B/);assert.doesNotMatch(p.get('#previous').textContent,/Fremder/);
    p.click('[data-action="take-old"]');assert.equal(p.plan().title,'Titel aus KW49');assert.equal(p.plan().format,'film');
    assert.equal(p.get('[data-field="dialogue"]').value,old.dialogue);assert.deepEqual(JSON.parse(p.w.localStorage.getItem(w48)).plan,old);
    await p.go('dialog');p.click('[data-line="A"]');assert.match(p.get('[data-field="dialogue"]').value,/\nA: $/);
    p.input('dialogue',old.dialogue+'\nA: On y va ?');await p.go('probe');assert.match(p.get('#rehearsal').textContent,/Person A/);
    p.click('[data-rehearse="show"]');assert.match(p.get('#rehearsal').textContent,/Tu as mon billet/);
    p.click('[data-rehearse="next"]');assert.match(p.get('#rehearsal').textContent,/Person B/);
    await p.go('plan');assert.match(p.get('[data-field="dialogue"]').value,/On y va/);
  }finally{p.close();}
});
test('Both in-person checks require a note; a note can be revised and erasing it reopens the check',async()=>{
  const p=await open();try{
    for(const n of [1,2]){
      await p.go('check-'+n);p.click('[data-record]');assert.match(p.get('#check-status').textContent,/zuerst/);
      assert.ok(!p.plan()['check'+n+'Done']);p.input('check'+n+'Note','Langsamer sprechen.');p.click('[data-record]');
      assert.equal(p.plan()['check'+n+'Done'],true);
      assert.equal(JSON.parse(p.w.localStorage.getItem(w49)).missionDone[n===1?2:5],true);
      p.input('check'+n+'Note','');assert.ok(!p.plan()['check'+n+'Done']);
    }
    await p.go('produktion');for(const format of p.w.W48Formats){
      p.input('format',format.id);assert.equal(p.d.querySelectorAll('#format-steps ol li').length,2);
      assert.equal(new URL(p.get('#format-steps a').href).hash,'#projekt/beispiel/'+format.id);
    }
    await p.go('sprachhilfe');assert.equal(p.get('#language-verb').options.length,26);
  }finally{p.close();}
});
test('W48 text imports and portable W49 exports preserve multiline dialogue, choices, work and conversation notes',async()=>{
  const p=await open();try{
    const W=p.w.ProjectWorkshop;
    const old=W.readPlanFile('Französisch Woche 48 – Unser Projektplan\n\nFormat: Mini-Hörspiel\n\nIdee: Die verflixte Verabredung\n\nUnser Team\nTeam bleu\n\nUnser französischer Dialog mit A und B\nA: Salut !\nB: Salut !');
    assert.equal(old.format,'hoerspiel');assert.equal(old.idea,'rendezvous');assert.equal(old.team,'Team bleu');
    const plan=W.cleanPlan({...old,ownIdea:'<b>Idée</b>',dialogue:old.dialogue+'\n## Unser Team\n\\Scène suivante',check1Note:'Wochentag betonen',check1Done:true});
    assert.deepEqual(JSON.parse(JSON.stringify(W.readPlanFile(W.exportText(plan)))),JSON.parse(JSON.stringify(plan)));
    assert.throws(()=>W.readPlanFile('other file'));assert.throws(()=>W.readPlanFile('Franz Lernatelier · Projektplan Woche 49\n'));
    await p.go('plan');const input=p.get('#import-file');
    Object.defineProperty(input,'files',{value:[{size:120,text:async()=>W.exportText(plan)}]});input.dispatchEvent(new p.w.Event('change',{bubbles:true}));await new Promise(r=>setTimeout(r,0));
    assert.ok(!p.plan().team);p.click('[data-action="merge-file"]');assert.equal(p.plan().team,'Team bleu');
    assert.equal(p.plan().check1Done,true);await p.go('uebersicht');assert.equal(p.get('#full-plan').querySelector('b'),null);
  }finally{p.close();}
});

test('Week 50 opens every lesson step, restores progress, and links to the shared project plan', async()=>{
  const week50 = 'module/woche-50/index.html';
  const key = 'franzoesischLernatelierW50_v1:gast';
  const saved = {[key]:{globalLevel:'support', missionDone:{1:true}}, [w49+':teamplan']:{next:'Die Schlussfrage einsprechen.'}};
  const p = await open(week50, '#onedrive', saved);
  try {
    const week = p.w.FRANZ_MODULES.find(item => item.week === 50);
    assert.equal(week.storageKey, key);
    assert.equal(p.get('[data-page]:not([hidden])').id, 'ablage');
    assert.match(p.get('#teams').textContent, /Abgabe Franzprojekt/);
    assert.match(p.get('#ablage').textContent, /Abgabebestätigung/);
    assert.equal(p.get('#continue').hash, '#teams');
    for (const step of week.missionList) {
      await p.go(step.anchor);
      assert.equal(p.d.querySelectorAll('[data-page]:not([hidden])').length, 1);
      assert.equal(p.get('[data-page]:not([hidden])').id, step.anchor);
      assert.equal(p.get('[data-af-place]').textContent, 'Schritt '+step.id+' von 7');
      const check = p.get('[data-complete="'+step.id+'"]');
      if (!check.checked) check.click();
    }
    assert.match(p.get('#previous-task').textContent, /Schlussfrage/);
    assert.match(p.get('#plan-pattern').textContent, /Datum, Uhrzeit/);
    assert.match(p.get('#absprachen').textContent, /Montagabend, 14\. Dezember/);
    assert.equal(p.get('#continue').hash, '#ablage');
    assert.equal(JSON.parse(p.w.localStorage.getItem(key)).globalLevel, 'support');
    assert.deepEqual(JSON.parse(p.w.localStorage.getItem(w49+':teamplan')), saved[w49+':teamplan']);
    assert.equal(p.get('atelier-lernweg .af-roadmap-head span').textContent, '7 von 7 Schritten abgeschlossen');
    p.click('#copy-plan');
    await new Promise(resolve => setTimeout(resolve, 0));
    assert.match(p.get('#copy-status').textContent, /markiert|kopiert/);
    await p.go('start');
    p.get('[data-complete="7"]').click();
    assert.equal(p.get('#continue').hash, '#absprachen');
  } finally { p.close(); }
});
