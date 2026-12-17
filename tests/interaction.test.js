'use strict';
const assert=require('node:assert/strict'),I=require('../src/interaction.js'),R=require('../src/roulette.js');
assert.equal(I.startupDuration(true),3000);assert.equal(I.startupDuration(false),2000);
const origin={x:200,y:200,t:1000};
assert.ok(I.downwardFling(origin,{x:205,y:290,t:1100},750));
assert.ok(!I.downwardFling(origin,{x:202,y:290,t:1600},750));
assert.ok(!I.downwardFling(origin,{x:350,y:234,t:1100},750));
assert.ok(!I.downwardFling(origin,{x:200,y:120,t:1100},750));
assert.ok(!I.downwardFling(origin,{x:200,y:211,t:1030},750));
assert.ok(I.downwardFling(origin,{x:201,y:290,t:5000},750,{x:200,y:255,t:4940}));
assert.equal(I.rotationsFor(6600),25);
assert.deepEqual(I.spinPose(0),I.spinPose(1));
for(let n=1;n<=12;n++){
 for(let i=0;i<n;i++){
  const a=R.finishAngle(0,i,n,I.rotationsFor(6600));
  assert.equal(R.pointerIndex(a,n),i);
 }
}
for(let i=0;i<=2000;i++){const o=I.spinPose(i/2000);assert.ok(Number.isFinite(o.x)&&Number.isFinite(o.y)&&o.scale>=.9&&o.scale<=1)}
console.log('OK: startup timing, direction/speed gesture, 25 turns, bounded pose, pointer accuracy.');
const total=R.TAU*25;
for(const angle of [R.TAU*.1,R.TAU, total, R.TAU*29.8]){
 let previous=0;
 for(let i=1;i<=10000;i++){const p=i/10000,v=I.fairProgress(p,angle);assert.ok(v>=previous-1e-12&&v<=1+1e-12);previous=v}
 assert.equal(I.fairProgress(0,angle),0);assert.equal(I.fairProgress(1,angle),1)
}
const remaining=(1-I.fairProgress(.70,total))*total/R.TAU;
assert.ok(remaining>.70&&remaining<.74);
const lastSector=(I.fairProgress(.99,total)-I.fairProgress(.94,total))*total;
const previousSector=(I.fairProgress(.90,total)-I.fairProgress(.85,total))*total;
assert.ok(lastSector<previousSector);
let moved=false;
for(let i=1;i<1000;i++){const p=i/1000,a=I.fairProgress(p,total)*total,prev=I.fairProgress((i-1)/1000,total)*total;const kick=I.pointerMotion(a,prev,12,6.6,p*6600,p);assert.ok(Number.isFinite(kick)&&Math.abs(kick)<=27);if(Math.abs(kick)>5)moved=true}
assert.ok(moved);assert.equal(I.pointerMotion(total,total,12,16,6600,1),0);
console.log('OK: feria brake 30% with 0.72 last revolutions; continuous progress, slowing final velocity and animated pointer.');
for(let n=1;n<=12;n++)for(let i=0;i<n;i++)for(const rotation of [-.9,0,1.3,2.5,100.8,170.1]){
 const base=I.wheelIconLayout(i,n,0),rest=I.wheelIconLayout(i,n,rotation);
 const {angle,counter}=I.wheelTransforms(rotation,true);
 assert.ok(Math.abs(angle+counter)<1e-12);
 const x=base.x-50,y=base.y-50;
 assert.ok(Math.abs(50+x*Math.cos(angle)-y*Math.sin(angle)-rest.x)<1e-9);
 assert.ok(Math.abs(50+x*Math.sin(angle)+y*Math.cos(angle)-rest.y)<1e-9);
 assert.ok(rest.size>0&&rest.size<=16);
}
assert.deepEqual(I.wheelTransforms(3,false),{angle:0,counter:-0});
console.log('OK: each image orbits its own sector, inverse rotation keeps it upright, final coordinates match.');
