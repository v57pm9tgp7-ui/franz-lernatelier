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
test('The public catalogue opens week 49 with six working steps; previous weeks and paper resources remain accessible',async()=>{
  const home=await open('index.html');
  try {
    assert.equal(home.get('#currentWeekNumber').textContent,'49');
    assert.equal(new URL(home.get('[data-open-current]').href).pathname,'/module/woche-49/');
    assert.equal(home.d.querySelectorAll('#heroRouteStations button').length,6);
    assert.match(home.get('#weeksList').textContent,/48/);
  } finally {home.close();}
  const p=await open();try{
    const catalog=p.w.FRANZ_MODULES;
    assert.deepEqual(Array.from(catalog.filter(w=>w.status==='current'),w=>w.week),[49]);
    assert.equal(p.d.querySelectorAll('atelier-lernweg a').length,6);
    for(const step of catalog[0].missionList){await p.go(step.anchor);assert.match(p.get('[data-af-place]').textContent,new RegExp('Schritt '+step.id));}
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
