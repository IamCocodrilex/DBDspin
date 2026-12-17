/* DBDspin v0.11.0 - capa de interfaz. La lógica aleatoria vive en roulette.js. */
(function(){
'use strict';
// Block the host browser's context menu throughout the app, including
// startup, modals, links, cards and dynamically created roulette elements.
document.addEventListener('contextmenu',event=>event.preventDefault(),true);
const $=id=>document.getElementById(id);
const R=FogSpinRoulette,I=DBDspinInteraction;
const lang={
 es:{buildGuide:'La build completa puede salir al seguir este orden de giros:',buildGuideOrder:'Killer / Survi > Perks > Addons > Ofrenda',supportTitle:'Apoya DBDspin',supportDescription:'DBDspin es gratuito. Si te gusta, puedes apoyar su desarrollo con una donación voluntaria.',donate:'Donar en Ko-fi',donateSoon:'Donaciones próximamente',buildComplete:'Build completa',emptyDifficulty:'Dificultad · probabilidad de «Sin ítem»',emptyEasy:'Fácil · 8,3 % (1/12)',emptyMedium:'Medio · 16,7 % (2/12)',emptyHard:'Difícil · 50 % (6/12)',emptyHardcore:'Hardcore · ≈67 % (8/12)',emptySlotEnabled:'Permitir «Sin ítem»',emptySlotHint:'Permite dejar un slot vacío en perks, addons, accesorios y ofrendas.',soundEnabled:'Efectos de sonido',soundVolume:'Volumen',soundPreview:'Probar sonido',chooseWheel:'Elige una ruleta del menú lateral',gestureHint:'Arrastra la ruleta hacia abajo para girar',startupInfo:'Ruletas de Dead by Daylight para tus partidas y directos.',startupEnjoy:'¡Disfrútala!',killer:'Killer',survivor:'Superviviente',characters:'Personajes',perks:'Perks',addons:'Addons',items:'Accesorios',offerings:'Ofrendas',language:'Idioma',settings:'Configuración',duration:'Duración del giro',fast:'Rápida · 5,9 s',normal:'Normal · 6,6 s',slow:'Lenta · 7,6 s',motion:'Animación de giro',close:'Cerrar',quantity:'Cantidad',ready:'Listo',spin:'Girar',spinning:'Girando…',killerContext:'Killer',itemContext:'Accesorio',available:'opciones disponibles',collapse:'Contraer menú',expand:'Expandir menú',empty:'No hay opciones para este filtro.',failure:'No se pudo completar el giro.',of:'de',finalResults:'Resultados',backToWheel:'Volver a la ruleta',spinAgain:'Girar de nuevo',generalKiller:'Perk general de Killer',generalSurvivor:'Perk general de Superviviente',unknownOwner:'Personaje no asignado',selectKiller:'Killer',selectSurvivor:'Superviviente',title_killer_characters:'Ruleta de Killers',title_survivor_characters:'Ruleta de Supervivientes',title_killer_perks:'Perks de Killer',title_survivor_perks:'Perks de Superviviente',title_killer_addons:'Addons de Killer',title_survivor_addons:'Addons de Superviviente',title_survivor_items:'Accesorios',title_killer_offerings:'Ofrendas de Killer',title_survivor_offerings:'Ofrendas de Superviviente'},
 en:{buildGuide:'The complete build can appear by spinning in this order:',buildGuideOrder:'Killer / Survivor > Perks > Add-ons > Offering',supportTitle:'Support DBDspin',supportDescription:'DBDspin is free. If you enjoy it, you can support its development with a voluntary donation.',donate:'Donate on Ko-fi',donateSoon:'Donations coming soon',buildComplete:'Complete build',emptyDifficulty:'Difficulty · “No item” chance',emptyEasy:'Easy · 8.3% (1/12)',emptyMedium:'Medium · 16.7% (2/12)',emptyHard:'Hard · 50% (6/12)',emptyHardcore:'Hardcore · ≈67% (8/12)',emptySlotEnabled:'Allow “No item”',emptySlotHint:'Allows empty slots for perks, add-ons, items and offerings.',soundEnabled:'Sound effects',soundVolume:'Volume',soundPreview:'Test sound',chooseWheel:'Choose a wheel from the sidebar',gestureHint:'Drag the wheel down to spin',startupInfo:'Dead by Daylight roulettes for your games and streams.',startupEnjoy:'Enjoy!',killer:'Killer',survivor:'Survivor',characters:'Characters',perks:'Perks',addons:'Add-ons',items:'Items',offerings:'Offerings',language:'Language',settings:'Settings',duration:'Spin duration',fast:'Fast · 5.9 s',normal:'Normal · 6.6 s',slow:'Slow · 7.6 s',motion:'Spin animation',close:'Close',quantity:'Quantity',ready:'Ready',spin:'Spin',spinning:'Spinning…',killerContext:'Killer',itemContext:'Item',available:'available options',collapse:'Collapse menu',expand:'Expand menu',empty:'No options for this filter.',failure:'Could not finish the spin.',of:'of',finalResults:'Results',backToWheel:'Back to wheel',spinAgain:'Spin again',generalKiller:'General killer perk',generalSurvivor:'General survivor perk',unknownOwner:'Unassigned character',selectKiller:'Killer',selectSurvivor:'Survivor',title_killer_characters:'Killer roulette',title_survivor_characters:'Survivor roulette',title_killer_perks:'Killer perks',title_survivor_perks:'Survivor perks',title_killer_addons:'Killer add-ons',title_survivor_addons:'Survivor add-ons',title_survivor_items:'Items',title_killer_offerings:'Killer offerings',title_survivor_offerings:'Survivor offerings'}
};
const categories={killer:['characters','perks','addons','offerings'],survivor:['characters','perks','items','addons','offerings']};
function readPrefs(){try{return JSON.parse(localStorage.getItem('dbdspin-settings-v2')||localStorage.getItem('fogspin-settings-v1'))||{}}catch{return {}}}
const prefs=readPrefs();
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const durationPref=[900,1600,2600].includes(prefs.duration)?prefs.duration+5000:prefs.duration;
const state={role:'killer',category:null,expanded:null,collapsed:false,language:prefs.language==='en'?'en':'es',duration:[5900,6600,7600].includes(durationPref)?durationPref:6600,motion:typeof prefs.motion==='boolean'?prefs.motion:!reduced,sound:prefs.sound!==false,includeEmpty:prefs.includeEmpty===true,emptyDifficulty:[1,2,3,4].includes(prefs.emptyDifficulty)?prefs.emptyDifficulty:1,volume:Number.isFinite(prefs.volume)?Math.min(100,Math.max(0,prefs.volume)):55,quantity:{perks:Math.min(4,Math.max(1,Number(prefs.perks)||1)),addons:Math.min(2,Math.max(1,Number(prefs.addons)||1))},killer:null,item:null,rotation:0,segments:[],results:[],busy:false,reveal:false,build:null,loading:true,wheelMoving:false};
let catalog;
const canvas=$('wheel'),ctx=canvas.getContext('2d'),iconLayer=$('wheel-icons');
const celebration=DBDspinConfetti.create($('confetti')),wheelSessions=new Map(),buildTracker=DBDspinBuild.create();
const audio=DBDspinAudio.create({enabled:state.sound,volume:state.volume/100});
const T=k=>lang[state.language][k]||k;
const name=e=>catalog.format(e,state.language);
function ownerName(e,addonContext=currentContext()){
 if(e.empty_slot)return '';
 if(e.category==='perks'){
   if(!e.character_id)return T(e.role==='killer'?'generalKiller':'generalSurvivor');
   const owner=catalog.get(e.character_id);return owner?name(owner):T('unknownOwner');
 }
 if(e.category==='addons'){
   const owner=catalog.get(addonContext);return owner?name(owner):'';
 }
 return '';
}
const rarity=e=>catalog.rarities[e.rarity]?.['name_'+state.language]||'';
const currentContext=()=>state.role==='killer'?state.killer:state.item;
const emptyForWheel=()=>state.includeEmpty&&state.category!=='characters'?R.emptySectorCount(state.emptyDifficulty):0;
const currentPool=()=>state.category?R.poolFor(catalog,state.role,state.category,currentContext(),emptyForWheel()):[];
function save(){try{localStorage.setItem('dbdspin-settings-v2',JSON.stringify({language:state.language,duration:state.duration,motion:state.motion,sound:state.sound,includeEmpty:state.includeEmpty,emptyDifficulty:state.emptyDifficulty,volume:state.volume,...state.quantity}))}catch{}}
function fail(msg){$('error').textContent=msg;$('error').hidden=false}
function make(tag,cls,content){const node=document.createElement(tag);if(cls)node.className=cls;if(content!==undefined)node.textContent=content;return node}
function setImage(el,e){el.src=catalog.imageUrl(e,location.href);el.alt=name(e);el.draggable=false;el.onerror=()=>{el.style.visibility='hidden'}}
function applyWheelTransforms(){
 const {angle,counter}=I.wheelTransforms(state.rotation,state.wheelMoving);
 const transform=state.wheelMoving?'rotate('+angle+'rad)':'none';
 canvas.style.transform=transform;
 iconLayer.style.transform=transform;
 iconLayer.style.setProperty('--counter-angle',counter+'rad');
}
function drawIconLayer(){
 const entries=state.segments,n=entries.length,old=Array.from(iconLayer.children);
 if(old.length!==n||old.some((slot,i)=>slot.dataset.iconId!==entries[i].id)){
   iconLayer.replaceChildren();
   for(const e of entries){
     const slot=make('div','wheel-icon-slot'),img=make('img','wheel-icon');
     slot.dataset.iconId=e.id;setImage(img,e);slot.append(img);
     if(e.empty_slot){slot.dataset.empty='true';slot.append(make('span','wheel-empty-label',name(e)))}
     iconLayer.append(slot);
   }
 }
 const base=state.wheelMoving?0:state.rotation;
 for(let i=0;i<n;i++){
   const slot=iconLayer.children[i],layout=I.wheelIconLayout(i,n,base);
   slot.style.left=layout.x+'%';slot.style.top=layout.y+'%';
   slot.style.width=layout.size+'%';slot.style.height=layout.size+'%';
   if(entries[i].empty_slot){slot.children[0].alt=name(entries[i]);slot.children[1].textContent=name(entries[i])}
 }
 applyWheelTransforms();
}
function drawWheel(){
 if(!ctx)return;
 const size=640,center=size/2,r=center-6,n=state.segments.length;
 ctx.setTransform(canvas.width/size,0,0,canvas.height/size,0,0);ctx.clearRect(0,0,size,size);ctx.save();ctx.translate(center,center);
 if(!n){ctx.beginPath();ctx.arc(0,0,r,0,R.TAU);ctx.fillStyle='#292932';ctx.fill();ctx.restore();drawIconLayer();return}
 const step=R.TAU/n;
 const colors=state.role==='killer'?['#862c40','#b23c4f','#5b2433','#942f41']:['#20578a','#2f74b2','#173e65','#2867a2'];
 for(let i=0;i<n;i++){
   const middle=-Math.PI/2+i*step+(state.wheelMoving?0:state.rotation),a=middle-step/2,b=middle+step/2;
   ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,r,a,b);ctx.closePath();
   ctx.fillStyle=state.segments[i].empty_slot?'#383943':colors[i%colors.length];ctx.fill();ctx.strokeStyle='#ffffff40';ctx.lineWidth=1.5;ctx.stroke();
 }
 ctx.beginPath();ctx.arc(0,0,r,0,R.TAU);ctx.strokeStyle='#ffffff90';ctx.lineWidth=4;ctx.stroke();ctx.restore();
 drawIconLayer();
}
function updateMenu(){
 for(const role of ['killer','survivor']){
   const roleBtn=document.querySelector('[data-role-button="'+role+'"]'),menu=$(role+'-menu'),inner=$(role+'-menu-inner');
   const open=state.expanded===role;
   roleBtn.setAttribute('aria-expanded',String(open));
   menu.classList.toggle('is-open',open);
   menu.setAttribute('aria-hidden',String(!open));
   menu.inert=!open;
   // Preserve the menu elements between updates so height/slide transitions are uninterrupted.
   if(!inner.children.length){
     for(const cat of categories[role]){
       const button=make('button','');button.type='button';button.dataset.category=cat;button.dataset.role=role;
       button.addEventListener('click',()=>selectCategory(role,cat));inner.append(button);
     }
   }
   for(const button of inner.children){
     const cat=button.dataset.category;
     button.textContent=cat==='characters'?T(role==='killer'?'selectKiller':'selectSurvivor'):T(cat);
     button.classList.toggle('active',state.role===role&&state.category===cat);
     button.setAttribute('aria-current',state.role===role&&state.category===cat?'page':'false');
     button.disabled=state.busy;
   }
   roleBtn.disabled=state.busy;
 }
}
function renderControls(){
 if(!state.category){$('context-control').hidden=true;$('count-control').hidden=true;return}
 const isAddon=state.category==='addons';
 $('context-control').hidden=!isAddon;
 if(isAddon){
   const key=state.role==='killer'?'killer':'item',opts=catalog.pool(state.role,state.role==='killer'?'characters':'items');
   $('context-label').textContent=T(key==='killer'?'killerContext':'itemContext');
   opts.sort((a,b)=>name(a).localeCompare(name(b),state.language));
   if(!opts.some(e=>e.id===state[key]))state[key]=opts[0]?.id||null;
   $('context-select').replaceChildren(...opts.map(e=>new Option(name(e),e.id)));
   $('context-select').value=state[key]||'';
 }
 const max=state.category==='perks'?4:isAddon?2:1;
 $('count-control').hidden=max===1;
 $('count-select').replaceChildren(...Array.from({length:max},(_,i)=>new Option(String(i+1),String(i+1))));
 $('count-select').value=String(state.quantity[state.category]||1);
}
function renderCenter(){
 const center=$('wheel-center'),e=state.results.at(-1);center.replaceChildren();
 center.style.background=e?.rarity_color?'linear-gradient(145deg,'+e.rarity_color+',#17171e 90%)':'#17171e';
 if(state.busy){center.append(make('span','center-placeholder',T('spinning')));return}
 if(!e){center.append(make('span','center-placeholder',T('ready')));return}
 const img=make('img');setImage(img,e);
 const label=make('span','entry-name',name(e));label.title=name(e);
 center.append(img,label);
 const owner=ownerName(e);if(owner)center.append(make('span','owner',owner));
 if(rarity(e))center.append(make('span','rarity',rarity(e)));
}
function renderResults(animate=false){
 const strip=$('results');
 const key=e=>e.outcome_id||e.id;
 // Reset only when the actual sequence or language changes. Preserve DOM nodes
 // during subsequent spins so earlier cards don't bounce a second time.
 const old=Array.from(strip.children);
 const reusable=old.length<=state.results.length&&old.every((card,i)=>card.dataset.resultKey===key(state.results[i])&&card.dataset.language===state.language);
 if(!reusable)strip.replaceChildren();
 for(let i=strip.children.length;i<state.results.length;i++){
   const e=state.results[i];
   const card=make('div',animate&&state.motion&&!reduced?'result-card is-new':'result-card'),img=make('img'),label=make('span','',name(e));setImage(img,e);
   card.dataset.resultKey=key(e);card.dataset.language=state.language;
   if(e.rarity_color)img.style.background=e.rarity_color;
   const owner=ownerName(e);if(owner)label.append(make('small','owner',owner));
   if(rarity(e))label.append(make('small','',rarity(e)));
   card.title=name(e);card.append(img,label);strip.append(card);
 }
}
function showBuild(animate=false){
 const b=state.build,panel=$('reveal-panel'),layout=$('build-layout');
 state.reveal=true;
 panel.classList.toggle('build-mode',true);
 $('reveal-title').textContent=T('buildComplete');
 $('reveal-grid').hidden=true;$('reveal-grid').replaceChildren();layout.hidden=false;layout.replaceChildren();
 layout.dataset.animated=String(animate&&state.motion&&!reduced);
 let index=0;
 function stamp(node){node.style.setProperty('--build-index',String(index++));return node}
 const portrait=stamp(make('article','build-portrait'));
 const photo=make('img','build-portrait-image');setImage(photo,b.character);
 portrait.append(photo,make('h3','build-character-name',name(b.character)));
 function group(entries,title,kind){
   const section=make('section','build-group');
   section.dataset.buildGroup=kind;
   section.append(make('h3','build-group-title',title));
   const cards=make('div','build-cards');cards.style.setProperty('--build-count',String(entries.length));
   for(const e of entries){
     const card=stamp(make('article','build-card')),img=make('img','build-card-image');
     card.dataset.resultId=e.id;card.dataset.empty=String(Boolean(e.empty_slot));setImage(img,e);
     if(e.rarity_color){img.style.background='radial-gradient(ellipse,'+e.rarity_color+'55,transparent 80%)';card.style.borderColor=e.rarity_color}
     card.append(img,make('h4','build-card-name',name(e)));
     const owner=ownerName(e,b.addonContext?.id);
     if(owner)card.append(make('p','build-card-meta',owner));
     if(rarity(e))card.append(make('p','build-card-meta',rarity(e)));
     cards.append(card);
   }
   section.append(cards);return section;
 }
 const gear=make('div','build-gear'),tail=make('div','build-tail');
 gear.append(group(b.perks,T('perks'),'perks'));
 tail.dataset.hasItem=String(Boolean(b.item));
 if(b.item)tail.append(group([b.item],T('itemContext'),'items'));
 tail.append(group(b.addons,T('addons'),'addons'),group([b.offering],T('offerings'),'offerings'));
 gear.append(tail);layout.append(portrait,gear);
 $('wheel-wrap').classList.toggle('is-hidden',true);$('wheel-wrap').setAttribute('aria-hidden','true');
 $('results').hidden=true;panel.hidden=false;renderStatus();
 if(animate){
   $('reveal-title').focus?.({preventScroll:true});
   audio.reveal(state.role,state.results.length,state.motion&&!reduced,false,'offerings');
   audio.play('ping',{gain:.82,delay:state.motion&&!reduced?Math.max(.95,(index-1)*.095+.62):.55,group:'reveal'});
 }
}
function showReveal(animate=false){
 if(state.build){showBuild(animate);return}
 const panel=$('reveal-panel'),grid=$('reveal-grid');
 panel.classList.toggle('build-mode',false);$('build-layout').hidden=true;grid.hidden=false;
 $('reveal-title').textContent=T('finalResults');
 state.reveal=true;grid.replaceChildren();
 grid.dataset.count=String(state.results.length);grid.style.setProperty('--result-count',state.results.length);
 for(const [i,e] of state.results.entries()){
   const card=make('article','reveal-card'),art=make('div','reveal-art'),img=make('img');
   card.style.setProperty('--index',animate?i:0);card.dataset.animated=String(animate&&state.motion&&!reduced);
   setImage(img,e);art.append(img);
   if(e.rarity_color){art.style.background='radial-gradient(ellipse,'+e.rarity_color+',#13131a 80%)';card.style.borderColor=e.rarity_color;}
   card.append(art,make('h3','',name(e)));
   const owner=ownerName(e);if(owner)card.append(make('p','owner',owner));
   if(rarity(e))card.append(make('p','rarity',rarity(e)));
   grid.append(card);
 }
 $('wheel-wrap').classList.toggle('is-hidden',true);$('wheel-wrap').setAttribute('aria-hidden','true');
 $('results').hidden=true;panel.hidden=false;renderStatus();
 if(animate&&typeof $('reveal-title').focus==='function')$('reveal-title').focus({preventScroll:true});
 // A new character result celebrates once, never when revisiting a saved screen.
 if(animate){
   const characterWon=state.category==='characters'&&state.results.some(e=>!e.empty_slot);
   audio.reveal(state.role,state.results.length,state.motion&&!reduced,characterWon,state.category);
   if(state.motion&&!reduced&&characterWon)celebration.start(state.role);
 }
}
function finishIntro(){
 $('wheel-wrap').classList.toggle('intro-entrance',false);
}
function showIntro(){
 if(!state.category||state.reveal||state.loading||!state.motion||reduced)return;
 const wrap=$('wheel-wrap');
 finishIntro();
 // Restart the entrance even if another category is chosen during it.
 void wrap.offsetWidth;
 wrap.classList.toggle('intro-entrance',true);
}
function hideReveal(){
 audio.stop('reveal');celebration.stop();
 state.reveal=false;state.build=null;$('reveal-panel').hidden=true;$('build-layout').hidden=true;$('reveal-grid').hidden=false;
 $('wheel-wrap').classList.toggle('is-hidden',false);$('wheel-wrap').setAttribute('aria-hidden','false');
 $('results').hidden=false;
}
function resizeWheel(rect){
 const diameter=Math.floor(Math.min(rect.width,rect.height));
 if(!Number.isFinite(diameter)||diameter<1)return;
 $('wheel-wrap').style.width=diameter+'px';
 const pixels=Math.max(1,Math.min(1800,Math.round(diameter*(window.devicePixelRatio||1))));
 if(canvas.width!==pixels||canvas.height!==pixels){canvas.width=pixels;canvas.height=pixels;if(state.category)drawWheel()}
}
function installResponsiveWheel(){
 const stage=$('wheel-stage');
 if(typeof ResizeObserver==='function'){
   const observer=new ResizeObserver(entries=>{for(const entry of entries)resizeWheel(entry.contentRect)});
   observer.observe(stage);
 }else if(typeof window.addEventListener==='function'){
   const resize=()=>{const b=stage.getBoundingClientRect(),cs=getComputedStyle(stage);resizeWheel({width:b.width-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight),height:b.height-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom)})};
   window.addEventListener('resize',resize);resize();
 }
}
function renderStatus(){
 const selected=Boolean(state.category);
 $('chooser-hint').hidden=selected;
 const fullBuild=Boolean(state.reveal&&state.build);
 $('roulette-topbar').hidden=!selected||fullBuild;
 $('roulette-bottom').hidden=!selected||fullBuild;
 $('wheel-wrap').hidden=!selected;
 if(!selected){
   $('wheel-wrap').setAttribute('aria-hidden','true');
   $('spin').disabled=true;$('language-button').disabled=false;$('settings-button').disabled=false;
   return;
 }
 $('category-title').textContent=T('title_'+state.role+'_'+state.category);
 $('pool-info').textContent=currentPool().length+' '+T('available');
 if(!currentPool().length) $('pool-info').textContent=T('empty');
 $('spin').textContent=T(state.busy?'spinning':state.reveal?'spinAgain':'spin');
 $('spin').disabled=state.loading||state.busy||!currentPool().length;
 $('gesture-hint').hidden=state.busy||state.reveal;
 $('context-select').disabled=state.busy;$('count-select').disabled=state.busy;
 $('language-button').disabled=state.busy;
 $('settings-button').disabled=state.busy;
}
function resetWheel(){
 hideReveal();state.rotation=0;state.results=[];state.segments=R.sampleWheel(currentPool(),12);$('error').hidden=true;
 drawWheel();renderCenter();renderResults();renderStatus();
}
function sectionKey(){
 const base=state.role+':'+state.category;
 return state.category==='addons'?base+':'+(currentContext()||''):base;
}
function saveSection(){
 if(!catalog||state.busy||!state.category)return;
 wheelSessions.set(sectionKey(),{rotation:state.rotation,segments:state.segments.slice(),results:state.results.slice(),reveal:state.reveal,build:state.build,emptyCount:emptyForWheel()});
}
function restoreSection(){
 const stored=wheelSessions.get(sectionKey());
 if(!stored){resetWheel();return}
 hideReveal();state.rotation=stored.rotation;
 state.segments=stored.segments.slice();state.results=stored.results.slice();state.build=stored.build||null;
 // Keep previously won results while refreshing the wheel to the new preference.
 if(stored.emptyCount!==emptyForWheel()){state.rotation=0;state.segments=R.sampleWheel(currentPool(),12)}
 $('error').hidden=true;$('results').replaceChildren();
 drawWheel();renderCenter();renderResults();renderStatus();
 if(stored.reveal&&state.results.length)showReveal(false);
}
function selectCategory(role,category){
 if(state.loading||state.busy||!categories[role].includes(category))return;
 if(state.role===role&&state.category===category)return;
 audio.tap();finishIntro();
 saveSection();
 state.role=role;state.category=category;state.expanded=role;state.collapsed=false;
 document.body.dataset.role=role;
 updateCollapse();updateMenu();renderControls();restoreSection();
 if(!state.reveal)showIntro();
}
function updateCollapse(){
 $('sidebar').classList.toggle('collapsed',state.collapsed);
 $('toggle-sidebar').textContent=state.collapsed?'›':'‹';
 $('toggle-sidebar').title=T(state.collapsed?'expand':'collapse');
 $('toggle-sidebar').setAttribute('aria-label',$('toggle-sidebar').title);
}
function translate(){
 document.documentElement.lang=state.language;
 document.querySelectorAll('[data-i18n]').forEach(el=>el.textContent=T(el.dataset.i18n));
 $('wheel-wrap').title=T('gestureHint');
 $('settings-button').title=T('settings');$('settings-button').setAttribute('aria-label',T('settings'));
 document.querySelector('.btn-close').setAttribute('aria-label',T('close'));
 document.querySelectorAll('[data-language]').forEach(el=>{el.classList.toggle('active',el.dataset.language===state.language);el.setAttribute('aria-current',el.dataset.language===state.language?'true':'false')});
 updateCollapse();updateMenu();renderControls();renderStatus();if(state.category){renderCenter();renderResults();if(state.reveal)showReveal(false);drawWheel()}
}
function setWheelPose(p){
 const pose=I.spinPose(p),wrap=$('wheel-wrap');
 wrap.style.setProperty('--spin-tilt-x',pose.x+'deg');
 wrap.style.setProperty('--spin-tilt-y',pose.y+'deg');
 wrap.style.setProperty('--spin-drift-x',pose.driftX+'%');
 wrap.style.setProperty('--spin-drift-y',pose.driftY+'%');
 wrap.style.setProperty('--spin-scale',pose.scale);
}
function endWheelMotion(){
 $('wheel-pointer').style.setProperty('--pointer-angle','0deg');
 if(!state.wheelMoving)return;
 state.wheelMoving=false;setWheelPose(1);
 $('wheel-wrap').classList.toggle('is-spinning',false);
 drawWheel();
}
function animateTo(target,duration){
 if(!state.motion||reduced){state.rotation=target;$('wheel-pointer').style.setProperty('--pointer-angle','0deg');drawWheel();return Promise.resolve()}
 const start=state.rotation,delta=target-start;
 audio.launch();state.wheelMoving=true;setWheelPose(0);$('wheel-wrap').classList.toggle('is-spinning',true);
 drawWheel();
 // Render wedges once per round. Transform the canvas rather than redrawing
 // wedge geometry every frame. The orbiting PNG layer counter-rotates its images.
 return new Promise(resolve=>{
  let first,previousTime;
  function frame(now){
   if(first===undefined){first=now;previousTime=now}
   const elapsed=now-first,p=Math.min(1,elapsed/duration),ease=I.fairProgress(p,delta);
   const previousRotation=state.rotation;
   state.rotation=start+delta*ease;
   const length=state.segments.length,dt=now-previousTime;
   const kick=I.pointerMotion(state.rotation,previousRotation,length,dt,elapsed,p);
   $('wheel-pointer').style.setProperty('--pointer-angle',kick+'deg');
   // One mechanical tick when crossing a sector boundary. Audio engine
   // limits very high rates to avoid a wall of overlapping clicks.
   if(length){
     const step=R.TAU/length;
     const passed=Math.floor(state.rotation/step+.5)-Math.floor(previousRotation/step+.5);
     if(passed>0)audio.tick(Math.abs(state.rotation-previousRotation)/step/Math.max(.001,dt/1000));
   }
   previousTime=now;
   applyWheelTransforms();
   setWheelPose(p);
   if(p<1)requestAnimationFrame(frame);
   else{state.rotation=target;endWheelMotion();resolve()}
  }
  requestAnimationFrame(frame);
 });
}
function installGesture(){
 const wrap=$('wheel-wrap');let gesture=null;
 const point=e=>({x:e.clientX,y:e.clientY,t:e.timeStamp});
 function release(){
   if(!gesture)return;
   const id=gesture.id;gesture=null;wrap.classList.toggle('is-dragging',false);
   try{if(wrap.hasPointerCapture?.(id))wrap.releasePointerCapture(id)}catch{}
 }
 function evaluate(e,end){
   if(!gesture||gesture.id!==e.pointerId)return;
   const p=point(e);
   const recent=gesture.history.find(sample=>p.t-sample.t<=140)||gesture.history.at(-1)||gesture.origin;
   const matches=I.downwardFling(gesture.origin,p,wrap.clientWidth||500,recent);
   gesture.history.push(p);
   if(gesture.history.length>10)gesture.history.shift();
   if(matches&&!state.loading&&!state.busy&&!state.reveal){
     release();e.preventDefault?.();return spin();
   }
   if(end)release();
 }
 wrap.addEventListener('pointerdown',e=>{
   if(state.loading||state.busy||state.reveal||!currentPool().length||e.isPrimary===false||e.button!==0)return;
   if(gesture)return;
   audio.unlock();const origin=point(e);gesture={id:e.pointerId,origin,history:[origin]};
   wrap.classList.toggle('is-dragging',true);
   try{wrap.setPointerCapture?.(e.pointerId)}catch{}
   e.preventDefault?.();
 });
 wrap.addEventListener('pointermove',e=>evaluate(e,false));
 wrap.addEventListener('pointerup',e=>evaluate(e,true));
 wrap.addEventListener('pointercancel',release);
 wrap.addEventListener('lostpointercapture',release);
 // No native image dragging or accidental text selection over the wheel.
 wrap.addEventListener('dragstart',e=>e.preventDefault?.());
}
function closeStartup(){
 $('startup').hidden=true;
 const shell=$('app-shell');shell.inert=false;shell.setAttribute('aria-hidden','false');
 state.loading=false;renderStatus();
}
function startStartup(){
 let seen=false;
 try{seen=localStorage.getItem('dbdspin-startup-seen')==='1'}catch{}
 const first=!seen,fade=state.motion&&!reduced?300:0;
 $('startup-logo').hidden=!first;$('startup-info').hidden=!first;
 const finish=()=>{
   try{localStorage.setItem('dbdspin-startup-seen','1')}catch{}
   closeStartup();
 };
 setTimeout(()=>{
   if(fade){$('startup').classList.toggle('leaving',true);setTimeout(finish,fade)}
   else finish();
 },I.startupDuration(first)-fade);
}
function delay(ms){return new Promise(resolve=>setTimeout(resolve,ms))}
async function spin(){
 if(state.loading||state.busy||!state.category)return;
 const pool=currentPool(),wanted=state.quantity[state.category]||1;
 if(!pool.length)return;
 audio.unlock();audio.stop('preview');finishIntro();hideReveal();state.busy=true;state.results=[];$('error').hidden=true;
 updateMenu();renderStatus();renderCenter();renderResults();
 let complete=false;
 try{
   const remaining=pool.slice(),n=Math.min(wanted,remaining.length);
   for(let i=0;i<n;i++){
     const round=R.wheelRound(remaining,12);
     state.segments=round.segments;state.rotation=0;drawWheel();
     const target=R.finishAngle(0,round.winnerIndex,round.segments.length,I.rotationsFor(state.duration),R.landingOffset());
     await animateTo(target,state.duration);
     // El resultado se deriva del mismo sector señalado por la flecha.
     const chosen=state.segments[R.pointerIndex(state.rotation,state.segments.length)];
     const result=R.resolveOutcome(catalog,chosen);
     state.results.push(result);
     if(state.motion&&!reduced||i===n-1)audio.result();
     R.consumeOutcome(remaining,chosen);
     if(!result.empty_slot&&result.category==='characters'&&state.role==='killer')state.killer=result.id;
     if(!result.empty_slot&&result.category==='items')state.item=result.id;
     renderResults(true);
     // Muestra cada resultado en el centro antes del siguiente giro.
     state.busy=false;renderCenter();state.busy=true;
     if(state.motion&&!reduced)await delay(i<n-1?800:950);
     if(i<n-1)renderCenter();
   }
   complete=state.results.length===n;
 }catch(err){audio.stop('spin');console.error(err);fail(T('failure'))}
 finally{endWheelMotion();state.busy=false;updateMenu();renderStatus();renderCenter();renderResults();if(complete&&state.results.length){
    state.build=buildTracker.record(state.role,state.category,state.results,state.category==='addons'?catalog.get(currentContext()):null);
    showReveal(true);
  }saveSection()}
}
function updateEmptyControls(){
 $('empty-slot-enabled').checked=state.includeEmpty;
 $('empty-difficulty').value=String(state.emptyDifficulty);
 $('empty-difficulty').disabled=!state.includeEmpty;
}
function refreshEmptyWheel(){
 if(!state.category||state.category==='characters')return;
 state.rotation=0;state.segments=R.sampleWheel(currentPool(),12);
 drawWheel();renderStatus();saveSection();
}
function readSoundVolume(){
 state.volume=Math.min(100,Math.max(0,Number($('sound-volume').value)||0));
 audio.setVolume(state.volume/100);
 $('sound-value').textContent=Math.round(state.volume)+'%';
 $('sound-preview').disabled=!state.sound||state.volume===0;
}
function updateSoundControls(){
 $('sound-enabled').checked=state.sound;
 $('sound-volume').value=String(state.volume);
 $('sound-value').textContent=Math.round(state.volume)+'%';
 $('sound-volume').disabled=!state.sound;
 $('sound-preview').disabled=!state.sound||state.volume===0;
}
function initializeSupport(){
 const url=DBDspinSupport.donationUrl;
 $('support-link').hidden=!url;
 $('support-unavailable').hidden=Boolean(url);
 if(url)$('support-link').setAttribute('href',url);
}
function initialize(){
 initializeSupport();
 catalog=new FogSpinCatalog.Catalog(FogSpinData);
 state.killer=catalog.pool('killer','characters')[0]?.id;
 state.item=catalog.pool('survivor','items')[0]?.id;
 $('toggle-sidebar').addEventListener('click',()=>{audio.tap();state.collapsed=!state.collapsed;updateCollapse()});
 document.querySelectorAll('[data-role-button]').forEach(button=>button.addEventListener('click',()=>{
   if(state.loading||state.busy)return;audio.tap();const role=button.dataset.roleButton;
   if(state.collapsed){state.collapsed=false;state.expanded=role;updateCollapse();updateMenu();return}
   state.expanded=state.expanded===role?null:role;updateMenu();
 }));
 document.querySelectorAll('[data-language]').forEach(button=>button.addEventListener('click',()=>{
   if(state.loading||state.busy)return;audio.tap();state.language=button.dataset.language;save();translate();
 }));
 $('count-select').addEventListener('change',()=>{state.quantity[state.category]=Number($('count-select').value);save()});
 $('context-select').addEventListener('change',()=>{if(state.busy)return;audio.tap();saveSection();state[state.role==='killer'?'killer':'item']=$('context-select').value;restoreSection()});
 $('duration').value=String(state.duration);$('motion').checked=state.motion;
 $('duration').addEventListener('change',()=>{state.duration=Number($('duration').value);save()});
 $('motion').addEventListener('change',()=>{state.motion=$('motion').checked;document.body.dataset.motion=state.motion?'on':'off';if(!state.motion){finishIntro();celebration.stop()}save()});
 updateEmptyControls();
 $('empty-slot-enabled').addEventListener('change',()=>{
   if(state.busy){updateEmptyControls();return}
   audio.tap();state.includeEmpty=$('empty-slot-enabled').checked;
   updateEmptyControls();save();refreshEmptyWheel();
 });
 $('empty-difficulty').addEventListener('change',()=>{
   if(state.busy||!state.includeEmpty){updateEmptyControls();return}
   const level=Number($('empty-difficulty').value);
   if(![1,2,3,4].includes(level)){updateEmptyControls();return}
   state.emptyDifficulty=level;save();refreshEmptyWheel();audio.tap();
 });
 updateSoundControls();
 $('sound-enabled').addEventListener('change',()=>{
   state.sound=$('sound-enabled').checked;audio.setEnabled(state.sound);
   updateSoundControls();if(state.sound)audio.tap();save();
 });
 $('sound-volume').addEventListener('input',()=>{readSoundVolume();audio.unlock()});
 $('sound-volume').addEventListener('change',()=>{readSoundVolume();save()});
 $('sound-preview').addEventListener('click',()=>{
   // Read the live control immediately before playback, even if no change
   // event has fired yet. The audio engine applies it before starting.
   readSoundVolume();save();audio.preview(state.role);
 });
 $('settings-button').addEventListener('click',()=>audio.tap());
 $('wheel-wrap').addEventListener('animationend',event=>{if(event.target===$('wheel-wrap')&&event.animationName==='slide-in-elliptic-top-fwd')finishIntro()});
 $('spin').addEventListener('click',spin);
 $('back-to-wheel').addEventListener('click',()=>{audio.tap();hideReveal();renderStatus();saveSection();$('spin').focus?.()});
 document.body.dataset.motion=state.motion?'on':'off';
 translate();installResponsiveWheel();installGesture();startStartup();
}
try{initialize()}catch(err){console.error(err);$('startup').hidden=true;$('app-shell').inert=false;$('app-shell').setAttribute('aria-hidden','false');fail('Error al cargar el catálogo / Could not load catalogue: '+err.message);$('spin').disabled=true}
})();
