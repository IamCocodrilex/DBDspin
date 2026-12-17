'use strict';
const assert=require('node:assert/strict'),C=require('../src/confetti.js');
for(const role of ['killer','survivor']){
 const particles=C.makeParticles(role,1200,660,()=>.5);
 assert.ok(particles.length<=116&&particles.length>=56);
 assert.ok(particles.every(p=>p.vy<0&&p.life<=2&&p.color.startsWith('#')));
}
let pending=new Map(),id=0;
global.requestAnimationFrame=fn=>{pending.set(++id,fn);return id};
global.cancelAnimationFrame=k=>pending.delete(k);
const ctx=new Proxy({},{get:()=>()=>{},set:()=>true});
const canvas={clientWidth:900,clientHeight:600,hidden:true,getContext:()=>ctx};
const fx=C.create(canvas);
assert.equal(fx.start('killer'),true);assert.equal(canvas.hidden,false);
function frame(time){const callbacks=[...pending.values()];pending.clear();callbacks.forEach(f=>f(time))}
frame(0);frame(1000);frame(2300);
assert.equal(pending.size,0);assert.equal(canvas.hidden,true);assert.equal(fx.isActive(),false);
fx.start('survivor');fx.stop();assert.equal(pending.size,0);assert.equal(canvas.hidden,true);
console.log('OK: finite confetti, cancellation, no remaining animation frames.');
