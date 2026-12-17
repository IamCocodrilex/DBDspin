'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{Catalog}=require('../src/catalog.js'),R=require('../src/roulette.js');
const dir=path.resolve(__dirname,'..'),data=require('../data/runtime.json'),catalog=new Catalog(data);
let counter=0;
for (const [role,categories] of Object.entries(data.pools)){
 for(const [category,ids] of Object.entries(categories)){
  const pool=catalog.pool(role,category);
  assert.equal(pool.length,ids.length);
  assert.equal(new Set(pool.map(e=>e.id)).size,pool.length);
  counter++;
 }
}
assert.equal(catalog.pool('killer','items').length,0);
assert.equal(catalog.pool('survivor','items').length,6);
for(const e of data.entries){
 assert.ok(e.name_en&&e.name_es,e.id);
 assert.ok(fs.existsSync(path.join(dir,e.image)),e.image);
}
let compatibility=0;
for(const role of ['killer','survivor']){
 const subjects=catalog.pool(role,role==='killer'?'characters':'items');
 for(const subject of subjects){
  const addons=R.poolFor(catalog,role,'addons',subject.id);
  assert.ok(addons.length>=2,subject.id);
  assert.ok(addons.every(x=>x.role===role));
  assert.ok(addons.every(x=>role==='killer'?x.character_ids.includes(subject.id):x.item_type===subject.item_type),subject.id);
  compatibility++;
 }
}
for(let len=1;len<=16;len++)for(let index=0;index<len;index++)for(const rotation of [0,0.12,8.7,-4.2,99]){
 const a=R.finishAngle(rotation,index,len);assert.equal(R.pointerIndex(a,len),index);
}
for(const role of ['killer','survivor'])for(let rep=0;rep<250;rep++){
 const remaining=catalog.pool(role,'perks').slice(),results=[];
 for(let i=0;i<4;i++){
  const round=R.wheelRound(remaining),a=R.finishAngle(0,round.winnerIndex,round.segments.length);
  const chosen=round.segments[R.pointerIndex(a,round.segments.length)];
  assert.equal(chosen.id,round.winner.id);assert.ok(remaining.includes(chosen));
  results.push(chosen.id);remaining.splice(remaining.indexOf(chosen),1);
 }
 assert.equal(new Set(results).size,4);
}
for(const item of catalog.pool('survivor','items'))for(let i=0;i<100;i++){
 const o=R.resolveOutcome(catalog,item);assert.ok(item.available_rarities.includes(o.rarity));assert.ok(o.rarity_color);assert.equal(o.id,item.id);
}
console.log('OK: '+counter+' pools, '+data.entries.length+' registros con imagen, '+compatibility+' compatibilidades, 500 builds de 4 perks sin repetir; puntero y rarezas correctos.');

for(let i=0;i<=1000;i++){let p=i/1000;assert.ok(R.spinEase(p)>=0&&R.spinEase(p)<=1);if(i)assert.ok(R.spinEase(p)>=R.spinEase((i-1)/1000));}
assert.equal(R.spinEase(0),0);assert.equal(R.spinEase(1),1);
for(const e of data.entries.filter(e=>e.category==='perks'&&e.character_id)) {let owner=catalog.get(e.character_id);assert.ok(owner&&owner.category==='characters'&&owner.role===e.role,e.id); }
console.log('OK: monotonic spin easing and all assigned perk owners valid.');

const extremeOffsets=[-.485,-.475,-.25,0,.25,.475,.485];
for(let length=1;length<=16;length++)for(let winner=0;winner<length;winner++)for(const offset of extremeOffsets){
 const target=R.finishAngle(0,winner,length,25,offset);
 assert.equal(R.pointerIndex(target,length),winner);
 const actual=R.normalized(target+winner*R.TAU/length);
 const signed=actual>Math.PI?actual-R.TAU:actual;
 assert.ok(Math.abs(signed/(R.TAU/length)-offset)<1e-9);
}
assert.equal(R.landingOffset(()=>0),-.485);
assert.ok(Math.abs(R.landingOffset(()=>.999999)-.485)<1e-9);
let nearStart=0,nearEnd=0;
for(let n=0;n<5000;n++){
 const k=R.landingOffset(),winner=n%12,target=R.finishAngle(0,winner,12,25,k);
 assert.equal(R.pointerIndex(target,12),winner);
 if(k<-.4)nearStart++;if(k>.4)nearEnd++;
}
assert.ok(nearStart>200&&nearEnd>200);
console.log('OK: varied in-sector landing angles, including near both edges, winner remains exact.');

// Every equipment wheel gains exactly one real, equally sized empty sector.
// The virtual option is deliberately not inserted into the database.
for(const role of ['killer','survivor']){
 const context=catalog.pool(role,role==='killer'?'characters':'items')[0].id;
 const modes=role==='killer'?['characters','perks','addons','offerings']:['characters','perks','addons','items','offerings'];
 for(const category of modes){
   const original=R.poolFor(catalog,role,category,context),pool=R.poolFor(catalog,role,category,context,true);
   if(category==='characters'){
     assert.deepEqual(pool,original);
     for(let i=0;i<100;i++){const round=R.wheelRound(pool);assert.ok(round.segments.every(e=>!e.empty_slot));assert.ok(catalog.get(round.winner.id))}
     continue;
   }
   assert.equal(pool.length,original.length+1);
   assert.deepEqual(pool.slice(0,-1),original);
   const empty=pool.at(-1);
   assert.ok(empty.empty_slot&&empty.name_es==='Sin ítem'&&empty.name_en==='No item');
   assert.equal(catalog.get(empty.id),null);
   assert.ok(fs.existsSync(path.join(dir,empty.image)));
   assert.equal(R.resolveOutcome(catalog,empty),empty);
   for(let i=0;i<100;i++){
     const round=R.wheelRound(pool);
     assert.equal(round.segments.length,12);
     assert.equal(round.segments.filter(e=>e.empty_slot).length,1);
     if(original.length>=11)assert.equal(new Set(round.segments.map(e=>e.id)).size,12);
     const target=R.finishAngle(0,round.winnerIndex,round.segments.length,25,R.landingOffset());
     assert.equal(round.segments[R.pointerIndex(target,round.segments.length)].id,round.winner.id);
   }
   const remaining=pool.slice();
   R.consumeOutcome(remaining,empty);R.consumeOutcome(remaining,empty);
   assert.equal(remaining.length,pool.length);
   R.consumeOutcome(remaining,original[0]);assert.equal(remaining.length,pool.length-1);
   assert.ok(!remaining.includes(original[0]));assert.ok(remaining.includes(empty));
 }
}
assert.deepEqual(R.poolFor(catalog,'killer','addons',null,true),[]);
console.log('OK: seven equipment wheels include empty slots; both character wheels always yield real characters; real items do not repeat.');

// Four difficulty levels, all eligible categories, including small pools.
for(const role of ['killer','survivor']){
 const context=catalog.pool(role,role==='killer'?'characters':'items')[0].id;
 const modes=role==='killer'?['characters','perks','addons','offerings']:['characters','perks','addons','items','offerings'];
 for(const cat of modes)for(let difficulty=0;difficulty<=4;difficulty++){
   const count=R.emptySectorCount(difficulty);
   const pool=R.poolFor(catalog,role,cat,context,count);
   const expected=cat==='characters'?0:count;
   assert.equal(pool.filter(e=>e.empty_slot).length,expected);
   assert.equal(new Set(pool.map(e=>e.id)).size,pool.length);
   for(let i=0;i<100;i++){
     const round=R.wheelRound(pool);
     assert.equal(round.segments.length,expected?12:Math.min(pool.length,12));
     assert.equal(round.segments.filter(e=>e.empty_slot).length,expected);
     assert.ok(round.segments.includes(round.winner));
     const remaining=pool.slice();
     for(const e of pool.filter(e=>e.empty_slot))R.consumeOutcome(remaining,e);
     assert.equal(remaining.length,pool.length);
   }
 }
}
assert.equal(R.poolFor(catalog,'killer','perks',null,99).filter(e=>e.empty_slot).length,8);
assert.equal(R.poolFor(catalog,'killer','perks',null,-1).filter(e=>e.empty_slot).length,0);
console.log('OK: exact empty-sector counts for each difficulty, all nine modes, no invalid IDs, small item wheels.');

// An empty sector has exactly the configured chance in each displayed wheel.
// Repeating candidate icons in small pools never permits repeated real outcomes.
assert.deepEqual([0,1,2,3,4].map(R.emptySectorCount),[0,1,2,6,8]);
for(const role of ['killer','survivor'])for(const level of [1,2,3,4])for(let trial=0;trial<150;trial++){
 const n=R.emptySectorCount(level),remaining=R.poolFor(catalog,role,'perks',null,n);
 const winners=new Set();
 for(let slot=0;slot<4;slot++){
   const round=R.wheelRound(remaining);
   assert.equal(round.segments.length,12);assert.equal(round.segments.filter(e=>e.empty_slot).length,n);
   if(!round.winner.empty_slot){assert.ok(!winners.has(round.winner.id));winners.add(round.winner.id)}
   R.consumeOutcome(remaining,round.winner);
 }
}
const tiny=R.poolFor(catalog,'survivor','items',null,8);
const ring=R.sampleWheel(tiny,12);
assert.equal(ring.length,12);assert.equal(ring.filter(e=>e.empty_slot).length,8);
console.log('OK: cross-category odds 1/12, 2/12, 6/12, 8/12 and no repeated real winners.');
