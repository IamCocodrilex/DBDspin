'use strict';
const assert=require('node:assert/strict'),B=require('../src/build.js');
const entry=(role,category,id,empty=false)=>({role,category,id,name_es:id,name_en:id,empty_slot:empty});
const chars={killer:entry('killer','characters','K'),survivor:entry('survivor','characters','S')};
const item=entry('survivor','items','I');
const ctx=role=>role==='killer'?chars.killer:item;
const stage=(t,role,cat,n,context=null,empty=false)=>t.record(role,cat,Array.from({length:n},(_,i)=>entry(role,cat,cat+i,empty)),context);
for(const role of ['killer','survivor']){
 const t=B.create();
 assert.equal(stage(t,role,'offerings',1),null);
 t.record(role,'characters',[chars[role]]);
 assert.equal(stage(t,role,'perks',1),null);
 assert.equal(stage(t,role,'perks',4),null); // retry replaces
 if(role==='survivor')t.record(role,'items',[item]);
 assert.equal(stage(t,role,'addons',2,ctx(role)),null);
 const b=stage(t,role,'offerings',1);
 assert.equal(b.character.id,chars[role].id);assert.equal(b.perks.length,4);assert.equal(b.addons.length,2);
 assert.equal(b.item?.id,role==='survivor'?'I':undefined);assert.equal(b.offering.category,'offerings');
 assert.equal(stage(t,role,'offerings',1),null); // cannot use old rolls
 t.record(role,'characters',[chars[role]]);
 stage(t,role,'addons',2,ctx(role)); // out of order
 stage(t,role,'perks',4);stage(t,role,'addons',2,ctx(role));
 assert.equal(stage(t,role,'offerings',1),null);
 t.record(role,'characters',[chars[role]]);stage(t,role,'perks',4);
 if(role==='survivor')t.record(role,'items',[item]);
 stage(t,role,'addons',2,entry(role,role==='killer'?'characters':'items','wrong'));
 assert.equal(stage(t,role,'offerings',1),null);
 t.record(role,'characters',[chars[role]]);
 stage(t,role,'perks',2,null,true);stage(t,role,'addons',1,ctx(role),true);
 const empty=stage(t,role,'offerings',1,null,true);
 assert.ok(empty.perks.every(e=>e.empty_slot));assert.ok(empty.addons.every(e=>e.empty_slot));assert.ok(empty.offering.empty_slot);
}
const t=B.create();
for(const role of ['killer','survivor'])t.record(role,'characters',[chars[role]]);
for(const role of ['killer','survivor'])stage(t,role,'perks',4);
for(const role of ['killer','survivor'])stage(t,role,'addons',2,ctx(role));
for(const role of ['survivor','killer'])assert.equal(stage(t,role,'offerings',1).role,role);
t.record('killer','characters',[chars.killer]);stage(t,'killer','perks',4);
t.record('killer','characters',[entry('killer','characters','new')]);stage(t,'killer','addons',2,chars.killer);
assert.equal(stage(t,'killer','offerings',1),null);
console.log('OK: ordered build tracker, optional item, role independence, retry replacement, count, empty results, incompatible context, missing and out-of-order steps.');
