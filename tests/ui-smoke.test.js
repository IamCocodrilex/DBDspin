/* Smoke tests with a simulated DOM; no browser renderer. */
const assert=require('node:assert/strict');
const path=require('node:path');
class Element{
 constructor(tag='div'){this.tagName=tag;this.dataset={};this.style={setProperty:(k,v)=>{this.style[k]=String(v);if(this.id==='wheel-icons'&&k==='--counter-angle')rotations.push([this.style.transform,this.style[k]])}};this.children=[];this.attributes={};this.listeners={};this.hidden=false;this.disabled=false;this.classes=new Set;this.classList={toggle:(c,v)=>v?this.classes.add(c):this.classes.delete(c)};this.value='';this.textContent=''}
 append(...nodes){this.children.push(...nodes);if(this.id==="results")stripSnapshots.push(this.children.slice())}
 replaceChildren(...nodes){this.children=nodes}
 setAttribute(k,v){this.attributes[k]=v}
 addEventListener(k,v){(this.listeners[k]??=[]).push(v)}
 async fire(k,event){for(const f of this.listeners[k]??[])await f(event)}
 async click(){if(!this.disabled)await this.fire('click')}
 focus(){}
 getContext(){return new Proxy({},{get:(_t,k)=>()=>{if(k==='clearRect')draws++},set:()=>true})}
}
let draws=0;const stripSnapshots=[],delays=[],startupTimers=[],rotations=[];const ids={};function get(id){if(!ids[id]){ids[id]=new Element();ids[id].id=id}return ids[id]}
const killer=new Element('button'),survivor=new Element('button'),es=new Element('button'),en=new Element('button');
killer.dataset.roleButton='killer';survivor.dataset.roleButton='survivor';es.dataset.language='es';en.dataset.language='en';
const documentEvents=[];
global.document={addEventListener:(type,handler,capture)=>documentEvents.push({type,handler,capture}),getElementById:get,body:new Element('body'),documentElement:new Element('html'),createElement:t=>new Element(t),querySelector:s=>s.includes('killer')?killer:s.includes('survivor')?survivor:new Element(),querySelectorAll:s=>s==='[data-role-button]'?[killer,survivor]:s==='[data-language]'?[es,en]:[]};
global.window={matchMedia:()=>({matches:false}),devicePixelRatio:2};
const returning=process.argv.includes('--returning'),storage=new Map([['dbdspin-settings-v2',JSON.stringify({motion:true,duration:1600,includeEmpty:process.argv.includes('--empty-enabled'),emptyDifficulty:process.argv.includes('--hardcore')?4:1})]]);
if(returning)storage.set('dbdspin-startup-seen','1');
global.localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)};
global.location={href:'file://'+path.resolve(__dirname,'../DBDspin.html')};
global.Image=class{constructor(){this.complete=true;this.naturalWidth=256;this.naturalHeight=256}};
global.Option=class{constructor(text,value){this.textContent=text;this.value=value}};
let resizeCallback;
global.ResizeObserver=class{constructor(cb){resizeCallback=cb}observe(){}};
const realTimeout=global.setTimeout;global.setTimeout=(fn,ms,...args)=>{if(ms===800||ms===950){delays.push(ms);return setImmediate(fn,...args)}if([2700,1700,300].includes(ms)){startupTimers.push(ms);return setImmediate(fn,...args)}return realTimeout(fn,ms,...args)};
let elapsed=0;global.requestAnimationFrame=cb=>setImmediate(()=>{elapsed+=100;cb(elapsed)});global.cancelAnimationFrame=clearImmediate;
require('../data/runtime-data.js');require('../src/catalog.js');require('../src/roulette.js');require('../src/interaction.js');require('../src/confetti.js');require('../src/audio.js');require('../src/build.js');require('../src/support.js');
if(process.argv.includes('--support-link-test'))DBDspinSupport.donationUrl=DBDspinSupport.validDonationUrl('https://example.com/test-support');
const audioEvents=[],audioMock={};
for(const method of ['unlock','tap','launch','tick','result','reveal','preview','stop','setEnabled','setVolume','play'])audioMock[method]=(...args)=>{audioEvents.push([method,...args]);return true};
global.DBDspinAudio={create:opts=>{audioEvents.push(['create',opts]);return audioMock}};
require('../src/ui.js');
const catalog=new FogSpinCatalog.Catalog(FogSpinData);
const R=FogSpinRoulette;
const realRound=R.wheelRound;
async function select(role,cat){await get(role+'-menu-inner').children.find(b=>b.dataset.category===cat).click()}
const cards=()=>get('reveal-grid').children;
function assertReveal(n){assert.equal(cards().length,n);assert.equal(get('reveal-panel').hidden,false);assert.ok(get('wheel-wrap').classes.has('is-hidden'));assert.equal(get('results').hidden,true)}
function forced(id){R.wheelRound=pool=>{const winner=pool.find(e=>e.id===id);assert.ok(winner);return {segments:[winner],winnerIndex:0,winner}}}
(async()=>{
 const contextHandlers=documentEvents.filter(e=>e.type==='contextmenu');
 assert.equal(contextHandlers.length,1);assert.equal(contextHandlers[0].capture,true);
 for(const target of ['startup','settings','wheel','wheel-center','reveal-grid','build-layout','support-link']){
   let canceled=false;contextHandlers[0].handler({target:get(target),preventDefault:()=>{canceled=true}});
   assert.equal(canceled,true,target);
 }
 console.log('OK: context menu blocked in document capture across the app.');
 assert.equal(get('spin').disabled,true);
 assert.equal(get('startup-info').hidden,returning);
 assert.equal(get('startup-logo').hidden,returning);
 await new Promise(r=>setImmediate(r));await new Promise(r=>setImmediate(r));
 assert.equal(get('startup').hidden,true);assert.equal(storage.get('dbdspin-startup-seen'),'1');
 assert.equal(get('app-shell').inert,false);
 assert.deepEqual(startupTimers,[returning?1700:2700,300]);
 assert.equal(get('spin').disabled,true);
 assert.equal(get('support-link').hidden,!DBDspinSupport.donationUrl);
 assert.equal(get('support-unavailable').hidden,Boolean(DBDspinSupport.donationUrl));
 if(DBDspinSupport.donationUrl)assert.equal(get('support-link').attributes.href,DBDspinSupport.donationUrl);
 assert.equal(get('empty-slot-enabled').checked,process.argv.includes('--empty-enabled'));
 assert.equal(get('empty-difficulty').value,process.argv.includes('--hardcore')?'4':'1');
 assert.equal(get('empty-difficulty').disabled,!process.argv.includes('--empty-enabled'));
 if(process.argv.includes('--hardcore')){
   get('empty-difficulty').value='1';await get('empty-difficulty').fire('change');
 }
 get('empty-slot-enabled').checked=false;await get('empty-slot-enabled').fire('change');
 assert.equal(JSON.parse(storage.get('dbdspin-settings-v2')).includeEmpty,false);
 assert.equal(get('sound-enabled').checked,true);assert.equal(get('sound-value').textContent,'55%');
 get('sound-volume').value='27';await get('sound-volume').fire('input');await get('sound-volume').fire('change');
 assert.equal(get('sound-value').textContent,'27%');assert.equal(JSON.parse(storage.get('dbdspin-settings-v2')).volume,27);
 await get('sound-preview').click();assert.deepEqual(audioEvents.slice(-2),[['setVolume',.27],['preview','killer']]);
 // Simulate a live slider value that has not yet emitted its change event.
 get('sound-volume').value='6';await get('sound-preview').click();
 assert.deepEqual(audioEvents.slice(-2),[['setVolume',.06],['preview','killer']]);
 assert.equal(get('sound-value').textContent,'6%');assert.equal(JSON.parse(storage.get('dbdspin-settings-v2')).volume,6);
 get('sound-volume').value='0';await get('sound-volume').fire('input');
 assert.equal(get('sound-preview').disabled,true);assert.ok(audioEvents.some(e=>e[0]==='setVolume'&&e[1]===0));
 get('sound-volume').value='27';await get('sound-volume').fire('input');await get('sound-volume').fire('change');
 get('sound-enabled').checked=false;await get('sound-enabled').fire('change');assert.equal(get('sound-preview').disabled,true);assert.equal(JSON.parse(storage.get('dbdspin-settings-v2')).sound,false);
 get('sound-enabled').checked=true;await get('sound-enabled').fire('change');assert.equal(get('sound-preview').disabled,false);
 get('confetti').clientWidth=900;get('confetti').clientHeight=530;
 assert.ok(get('wheel-wrap').hidden);assert.equal(get('chooser-hint').hidden,false);
 assert.ok(get('roulette-topbar').hidden);assert.ok(get('roulette-bottom').hidden);
 assert.ok(!get('wheel-wrap').classes.has('intro-entrance'));
 await killer.click();assert.ok(get('killer-menu').classes.has('is-open'));
 assert.ok(get('wheel-wrap').hidden);assert.equal(get('spin').disabled,true);
 await select('killer','perks');
 assert.equal(get('chooser-hint').hidden,true);assert.equal(get('wheel-wrap').hidden,false);assert.equal(get('spin').disabled,false);
 assert.ok(get('wheel-wrap').classes.has('intro-entrance'));
 assert.equal(get('wheel-icons').children.length,12);
 assert.ok(get('wheel-icons').children.every(slot=>slot.children[0].tagName==='img'&&slot.style.left.endsWith('%')));
 
 await get('wheel-wrap').fire('animationend',{target:get('wheel-wrap'),animationName:'slide-in-elliptic-top-fwd'});
 assert.ok(!get('wheel-wrap').classes.has('intro-entrance'));
 get('motion').checked=false;await get('motion').fire('change');
 assert.equal(get('duration').value,'6600');assert.ok(get('killer-menu').classes.has('is-open'));
 resizeCallback([{contentRect:{width:700,height:530}}]);assert.equal(get('wheel-wrap').style.width,'530px');assert.equal(get('wheel').width,1060);
 resizeCallback([{contentRect:{width:1650,height:900}}]);assert.equal(get('wheel-wrap').style.width,'900px');assert.equal(get('wheel').width,1800);
 get('count-select').value='4';await get('count-select').fire('change');await get('spin').click();
 assertReveal(4);
 assert.equal(new Set(get('results').children.map(c=>c.title)).size,4);
 for(const card of cards()){
  assert.equal(card.children[1].tagName,'h3');assert.ok(card.children[2].textContent);
  const entry=catalog.pool('killer','perks').find(e=>e.name_es===card.children[1].textContent);
  assert.ok(entry);assert.equal(card.children[2].textContent,entry.character_id?catalog.get(entry.character_id).name_es:'Perk general de Killer');
 }
 await get('back-to-wheel').click();assert.equal(get('reveal-panel').hidden,true);assert.ok(!get('wheel-wrap').classes.has('is-hidden'));
 for(const quantity of [1,2,3,4]){
  get('count-select').value=String(quantity);await get('count-select').fire('change');await get('spin').click();assertReveal(quantity);
 }
 await survivor.click();assert.equal(document.body.dataset.role,'killer');assert.ok(get('survivor-menu').classes.has('is-open'));assert.ok(!get('killer-menu').classes.has('is-open'));
 await select('survivor','perks');assert.equal(document.body.dataset.role,'survivor');
 
 get('count-select').value='1';await get('count-select').fire('change');
 forced('perk:Premonition');await get('spin').click();assertReveal(1);
 assert.equal(cards()[0].children[1].textContent,'Premonición');assert.equal(cards()[0].children[2].textContent,'Perk general de Superviviente');
 await en.click();assert.equal(document.documentElement.lang,'en');assert.equal(get('spin').textContent,'Spin again');assert.equal(cards()[0].children[1].textContent,'Premonition');assert.equal(cards()[0].children[2].textContent,'General survivor perk');
 R.wheelRound=realRound;
 await select('survivor','items');await get('spin').click();assertReveal(1);assert.ok(cards()[0].children[0].style.background);
 const savedItem=cards()[0].children[1].textContent;
 await select('survivor','perks');assertReveal(1);
 assert.equal(cards()[0].children[1].textContent,'Premonition');assert.equal(cards()[0].dataset.animated,'false');
 await get('back-to-wheel').click();assert.ok(get('reveal-panel').hidden);
 await select('survivor','items');assertReveal(1);assert.equal(cards()[0].children[1].textContent,savedItem);
 await select('survivor','perks');assert.ok(get('reveal-panel').hidden);assert.equal(get('results').children[0].title,'Premonition');
 await select('survivor','items');assertReveal(1);
 
 await select('survivor','addons');assert.equal(get('context-control').hidden,false);
 get('count-select').value='2';await get('count-select').fire('change');await get('spin').click();assertReveal(2);
 assert.equal(cards()[0].children[2].textContent,catalog.get(get('context-select').value).name_en);
 const itemContext=get('context-select').value,addonNames=cards().map(c=>c.children[1].textContent);
 const altContext=get('context-select').children.find(o=>o.value!==itemContext).value;
 get('context-select').value=altContext;await get('context-select').fire('change');assert.ok(get('reveal-panel').hidden);
 await get('spin').click();assertReveal(2);
 get('context-select').value=itemContext;await get('context-select').fire('change');assertReveal(2);
 assert.deepEqual(cards().map(c=>c.children[1].textContent),addonNames);
 
 await select('survivor','characters');await get('spin').click();assertReveal(1);
 await select('survivor','offerings');await get('spin').click();assertReveal(1);
 await killer.click();await select('killer','characters');await get('spin').click();assertReveal(1);
 await select('killer','addons');assert.equal(get('count-select').value,'2');await get('spin').click();assertReveal(2);
 await select('killer','offerings');await get('spin').click();assertReveal(1);
 get('motion').checked=true;await get('motion').fire('change');
 rotations.length=0;audioEvents.length=0;const before=elapsed,drawsBefore=draws;await get('spin').click();assertReveal(1);assert.ok(elapsed-before>=6600);assert.ok(draws-drawsBefore<8);assert.ok(!get('wheel-wrap').classes.has('is-spinning'));assert.equal(get('wheel').style.transform,'none');
 assert.equal(get('wheel-icons').style.transform,'none');assert.equal(get('wheel-icons').style['--counter-angle'],'0rad');
 const moving=rotations.filter(([t])=>t.startsWith('rotate('));
 assert.ok(moving.length>=60);assert.ok(moving.some(([t])=>parseFloat(t.slice(7))>.5));
 assert.ok(moving.every(([t,c])=>Math.abs(parseFloat(t.slice(7))+parseFloat(c))<1e-10));
 assert.equal(get('wheel-pointer').style['--pointer-angle'],'0deg');
 assert.equal(audioEvents.filter(e=>e[0]==='launch').length,1);assert.ok(audioEvents.filter(e=>e[0]==='tick').length>20);
 assert.equal(audioEvents.filter(e=>e[0]==='result').length,1);assert.deepEqual(audioEvents.find(e=>e[0]==='reveal'),['reveal','killer',1,true,false,'offerings']);assert.equal(get('spin').textContent,'Spin again');
 assert.ok(get('error').hidden);
 assert.equal(cards()[0].dataset.animated,'true');
 await select('killer','perks');
 assertReveal(4);assert.ok(!get('wheel-wrap').classes.has('intro-entrance'));
 get('count-select').value='3';await get('count-select').fire('change');
 stripSnapshots.length=0;delays.length=0;audioEvents.length=0;
 await get('spin').click();
 assertReveal(3);
 assert.deepEqual(audioEvents.find(e=>e[0]==='reveal'),['reveal','killer',3,true,false,'perks']);
 assert.equal(stripSnapshots.length,3);
 assert.equal(stripSnapshots[0][0],stripSnapshots[1][0]);
 assert.equal(stripSnapshots[1][0],stripSnapshots[2][0]);
 assert.equal(stripSnapshots[1][1],stripSnapshots[2][1]);
 assert.ok(stripSnapshots[2].every(c=>c.className.includes('is-new')));
 assert.deepEqual(delays,[800,800,950]);
 assert.ok(cards().every((c,i)=>c.dataset.animated==='true'&&c.style['--index']===String(i)));
 assert.ok(!get('wheel-wrap').classes.has('intro-entrance'));
 await es.click();assert.ok(cards().every(c=>c.dataset.animated==='false'));
 assert.ok(!get('wheel-wrap').classes.has('intro-entrance'));
 // Gesture: simple click, slow drag and horizontal drag must do nothing.
 await select('killer','perks');await get('back-to-wheel').click();get('count-select').value='1';await get('count-select').fire('change');
 get('motion').checked=false;await get('motion').fire('change');
 const wheel=get('wheel-wrap');wheel.clientWidth=530;
 const evt=(x,y,t)=>({pointerId:1,isPrimary:true,button:0,clientX:x,clientY:y,timeStamp:t,preventDefault(){}});
 await wheel.fire('pointerdown',evt(100,110,0));await wheel.fire('pointerup',evt(100,111,100));
 assert.equal(get('reveal-panel').hidden,true);
 await wheel.fire('pointerdown',evt(100,110,1000));await wheel.fire('pointermove',evt(100,160,1600));await wheel.fire('pointerup',evt(100,180,2000));
 assert.equal(get('reveal-panel').hidden,true);
 await wheel.fire('pointerdown',evt(100,110,3000));await wheel.fire('pointermove',evt(240,135,3060));await wheel.fire('pointerup',evt(250,140,3080));
 assert.equal(get('reveal-panel').hidden,true);
 await wheel.fire('pointerdown',evt(100,110,4000));await wheel.fire('pointermove',evt(101,180,4080));assertReveal(1);
 await wheel.fire('pointerup',evt(101,185,4100));assertReveal(1);
 // A fresh reveal for either character category starts confetti; returning
 // to the same stored reveal never starts another animation.
 get('motion').checked=true;await get('motion').fire('change');
 for(const role of ['killer','survivor']){
   if(role==='survivor')await survivor.click();
   await select(role,'characters');audioEvents.length=0;await get('spin').click();assertReveal(1);assert.equal(get('confetti').hidden,false);
   assert.deepEqual(audioEvents.find(e=>e[0]==='reveal'),['reveal',role,1,true,true,'characters']);
   const character=cards()[0].children[1].textContent;
   await select(role,'perks');assert.equal(get('confetti').hidden,true);
   audioEvents.length=0;await select(role,'characters');assertReveal(1);assert.equal(cards()[0].children[1].textContent,character);assert.ok(!audioEvents.some(e=>e[0]==='reveal'));
   assert.equal(get('confetti').hidden,true);
 }
 console.log('OK: audio cues wired to sector changes, stop and reveal, settings persist, character cue, no replay when revisiting.');
 console.log('OK: orbiting icons stay upright; 60+ sampled moving frames have equal inverse rotation; no final snap.');
 console.log('OK: per-role/per-category session memory, add-on context separation, back-to-wheel state, one-shot character confetti.');
 console.log('OK: '+(returning?'returning 2s splash':'first 3s splash')+', fast downward gesture, click/slow/horizontal rejected; no per-frame canvas redraw.');
 // Returning to a stored wheel view (rather than a reveal) replays entrance.
 await select('survivor','perks');assert.equal(get('reveal-panel').hidden,true);
 assert.ok(get('wheel-wrap').classes.has('intro-entrance'));
 await get('wheel-wrap').fire('animationend',{target:get('wheel-wrap'),animationName:'slide-in-elliptic-top-fwd'});
 assert.ok(!get('wheel-wrap').classes.has('intro-entrance'));
 console.log('OK: hidden wheel on startup; role headers only expand; entry on category select; saved reveals do not replay entry.');
 console.log('OK: entrance plays only for visible wheels; each small card is appended once; 3 staggered reveals; no replay on language change.');
 console.log('OK: responsive resize, migrated 6.6s spin, roles, 1–4 reveals, single-language names & owners, all categories, compatible add-ons, spin again and back.');
 // Toggle while a wheel is visible. Check both languages and every category.
 const slots=()=>get('wheel-icons').children.filter(s=>s.dataset.empty==='true');
 assert.equal(slots().length,0);
 get('empty-slot-enabled').checked=true;await get('empty-slot-enabled').fire('change');
 assert.equal(JSON.parse(storage.get('dbdspin-settings-v2')).includeEmpty,true);
 assert.equal(slots().length,1);assert.equal(slots()[0].children[1].textContent,'Sin ítem');
 assert.equal(get('empty-difficulty').disabled,false);
 for(const difficulty of [2,3,4,1]){
   get('empty-difficulty').value=String(difficulty);await get('empty-difficulty').fire('change');
   assert.equal(slots().length,R.emptySectorCount(difficulty));
   assert.equal(get('wheel-icons').children.length,12);
   assert.equal(new Set(slots().map(s=>s.dataset.iconId)).size,R.emptySectorCount(difficulty));
   assert.equal(JSON.parse(storage.get('dbdspin-settings-v2')).emptyDifficulty,difficulty);
 }
 get('empty-difficulty').value='4';await get('empty-difficulty').fire('change');
 await select('killer','perks');assert.equal(slots().length,8);
 await select('survivor','perks');assert.equal(slots().length,8);
 await select('survivor','items');assert.equal(slots().length,8);assert.equal(get('wheel-icons').children.length,12);
 await select('survivor','perks');
 get('empty-difficulty').value='1';await get('empty-difficulty').fire('change');
 await en.click();assert.equal(slots()[0].children[1].textContent,'No item');
 await es.click();assert.equal(slots()[0].children[1].textContent,'Sin ítem');
 get('motion').checked=false;await get('motion').fire('change');
 for(const role of ['killer','survivor']){
   for(const cat of role==='killer'?['offerings','perks','addons','characters']:['offerings','perks','addons','items','characters']){
     await select(role,cat);
     if(!get('reveal-panel').hidden)await get('back-to-wheel').click();
     if(cat==='characters'){
       assert.equal(slots().length,0,role+':'+cat);
       R.wheelRound=realRound;
       const before=get('wheel-icons').children.map(s=>s.dataset.iconId);
       get('empty-slot-enabled').checked=false;await get('empty-slot-enabled').fire('change');
       get('empty-slot-enabled').checked=true;await get('empty-slot-enabled').fire('change');
       get('empty-difficulty').value='4';await get('empty-difficulty').fire('change');
       assert.deepEqual(get('wheel-icons').children.map(s=>s.dataset.iconId),before);
       get('empty-difficulty').value='1';await get('empty-difficulty').fire('change');
       get('motion').checked=true;await get('motion').fire('change');
       audioEvents.length=0;await get('spin').click();assertReveal(1);
       assert.ok(catalog.pool(role,'characters').some(e=>e.name_es===cards()[0].children[1].textContent));
       assert.equal(slots().length,0);
       assert.equal(get('confetti').hidden,false);
       assert.deepEqual(audioEvents.find(e=>e[0]==='reveal'),['reveal',role,1,true,true,'characters']);
       get('motion').checked=false;await get('motion').fire('change');
       continue;
     }
     assert.equal(slots().length,1,role+':'+cat);
     const count=cat==='perks'?4:cat==='addons'?2:1;
     if(count>1){get('count-select').value=String(count);await get('count-select').fire('change')}
     const context=get('context-select').value;
     forced('empty:'+role+':'+cat);
     audioEvents.length=0;
     await get('spin').click();assertReveal(count);
     assert.ok(cards().every(card=>card.children[1].textContent==='Sin ítem'&&card.children.length===2));
     assert.ok(cards().every(card=>card.children[0].children[0].src.endsWith('sin-item.png')));
     assert.equal(get('confetti').hidden,true);
     if(cat==='addons')assert.equal(get('context-select').value,context);
   }
 }
 R.wheelRound=realRound;
 await select('survivor','offerings');
 // Changing the option keeps the previously-revealed card, but removes the
 // empty sector in future spins and in other saved sections.
 get('empty-slot-enabled').checked=false;await get('empty-slot-enabled').fire('change');
 assert.equal(JSON.parse(storage.get('dbdspin-settings-v2')).includeEmpty,false);
 assert.equal(get('empty-difficulty').disabled,true);
 assertReveal(1);assert.equal(cards()[0].children[1].textContent,'Sin ítem');assert.equal(slots().length,0);
 await select('survivor','perks');assertReveal(4);assert.equal(slots().length,0);
 assert.ok(cards().every(c=>c.children[1].textContent==='Sin ítem'));
 await get('back-to-wheel').click();assert.equal(slots().length,0);
 console.log('OK: empty slot settings and translation, all equipment modes, repeated empty results, saved reveals, real character results and confetti.');
 // New completed builds must use the latest successful spin of each stage.
 const layout=()=>get('build-layout');
 const parts=()=>{const gear=layout().children[1];return [gear.children[0],...gear.children[1].children]};
 const group=(cat)=>parts().find(p=>p.dataset.buildGroup===cat);
 const names=(cat)=>group(cat).children[1].children.map(c=>c.children[1].textContent);
 const count=async n=>{get('count-select').value=String(n);await get('count-select').fire('change')};
 for(const role of ['killer','survivor']){
   await select(role,'characters');await get('spin').click();assertReveal(1);
   const char=cards()[0].children[1].textContent;
   await select(role,'perks');await count(4);await get('spin').click();assertReveal(4);
   const perks=cards().map(c=>c.children[1].textContent);
   let item;
   if(role==='survivor'){
     await select(role,'items');await get('spin').click();assertReveal(1);item=cards()[0].children[1].textContent;
   }
   await select(role,'addons');await count(2);await get('spin').click();assertReveal(2);
   const addons=cards().map(c=>c.children[1].textContent);
   // Visiting a saved result doesn't alter the build progress.
   await select(role,'perks');assertReveal(4);
   await select(role,'offerings');audioEvents.length=0;await get('spin').click();
   assert.equal(layout().hidden,false);assert.equal(get('reveal-grid').hidden,true);
   assert.equal(get('reveal-title').textContent,'Build completa');assert.equal(get('reveal-panel').hidden,false);
   assert.equal(get('roulette-topbar').hidden,true);assert.equal(get('roulette-bottom').hidden,true);
   assert.equal(layout().children[0].children[1].textContent,char);
   assert.deepEqual(names('perks'),perks);assert.deepEqual(names('addons'),addons);
   assert.equal(names('offerings').length,1);
   if(item)assert.deepEqual(names('items'),[item]);
   else assert.equal(group('items'),undefined);
   const offering=names('offerings')[0];
   assert.equal(audioEvents.filter(e=>e[0]==='play'&&e[1]==='ping').length,1);
   await en.click();assert.equal(get('reveal-title').textContent,'Complete build');
   assert.equal(layout().dataset.animated,'false');
   await es.click();assert.equal(layout().children[0].children[1].textContent,char);
   await select(role,'perks');assertReveal(4);assert.equal(layout().hidden,true);
   audioEvents.length=0;await select(role,'offerings');
   assert.equal(layout().hidden,false);assert.deepEqual(names('offerings'),[offering]);
   assert.equal(layout().dataset.animated,'false');assert.ok(!audioEvents.some(e=>e[0]==='play'));
   await get('back-to-wheel').click();assert.equal(layout().hidden,true);assert.equal(get('reveal-panel').hidden,true);assert.equal(get('roulette-bottom').hidden,false);
   await get('spin').click();assertReveal(1);assert.equal(layout().hidden,true);
 }
 console.log('OK: complete builds display fresh character, 4 perks, 2 addons, offering and optional survivor item; localization, saved summary, one-shot sound and back-to-wheel.');
 // Hardcore results can have entirely empty equipment and still finish a build.
 get('empty-slot-enabled').checked=true;await get('empty-slot-enabled').fire('change');
 get('empty-difficulty').value='4';await get('empty-difficulty').fire('change');
 await select('killer','characters');await get('spin').click();assertReveal(1);
 await select('killer','perks');await count(4);forced('empty:killer:perks');await get('spin').click();
 await select('killer','addons');await count(2);forced('empty:killer:addons');await get('spin').click();
 await select('killer','offerings');forced('empty:killer:offerings');await get('spin').click();
 assert.equal(layout().hidden,false);
 for(const cat of ['perks','addons','offerings']){
   assert.ok(names(cat).every(n=>n==='Sin ítem'));
   assert.ok(group(cat).children[1].children.every(c=>c.dataset.empty==='true'));
 }
 R.wheelRound=realRound;
 console.log('OK: empty perks, addons and offering retain their slots in Hardcore build summary.');
})().catch(e=>{console.error(e);process.exitCode=1});
