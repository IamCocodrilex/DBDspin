/* DBDspin v0.6.1 — motion/input maths, independent of DOM. */
(function(root){
'use strict';
function downwardFling(origin,point,wheelDiameter=500,speedOrigin=origin){
 const dx=point.x-origin.x,dy=point.y-origin.y,dt=Math.max(1,point.t-speedOrigin.t),speedDy=point.y-speedOrigin.y;
 // A fast deliberate downward movement, not a click or side swipe.
 const minimum=Math.max(30,Math.min(72,wheelDiameter*.095));
 return dy>=minimum&&dy>=Math.abs(dx)*.8&&speedDy>=Math.min(14,minimum)&&speedDy/dt>=.28;
}
function rotationsFor(duration){return Math.max(18,Math.min(32,Math.round(duration/260)))}
function spinPose(p){
 if(p<=0||p>=1)return {x:0,y:0,scale:1,driftX:0,driftY:0};
 const envelope=Math.pow(Math.sin(Math.PI*p),1.35),phase=p*Math.PI*2*3.2;
 return {
  x:Math.sin(phase)*29*envelope,
  y:Math.cos(phase*.87+.7)*23*envelope,
  scale:1-envelope*(.065+.034*Math.sin(phase*1.35)),
  driftX:Math.sin(phase+.7)*3.4*envelope,
  driftY:Math.cos(phase*.8)*2.1*envelope
 };
}
// Reserve the final ~30% of elapsed time for less than one revolution.
// Velocity matches at both joins; the last sectors tick past ever slower.
function fairProgress(p,totalAngle){
 p=Math.max(0,Math.min(1,p));
 if(p===0||p===1)return p;
 const a=.10,b=.35,j=.70,d=j-b,end=1-j;
 const tail=Math.min(.19,Math.PI*2*.72/Math.max(.001,Math.abs(totalAngle)));
 const v=2*tail/end;
 const peak=(1-tail-v*d/2)/(a/2+b-a+d/2);
 if(p<a)return peak*(p/2-a*Math.sin(Math.PI*p/a)/(2*Math.PI));
 if(p<b)return peak*(p-a/2);
 if(p<j){const t=p-b;return peak*(b-a/2)+(peak+v)*t/2+(peak-v)*d*Math.sin(Math.PI*t/d)/(2*Math.PI)}
 const t=(p-j)/end;return 1-tail+tail*(1-(1-t)**2);
}
// The flapper springs back after each divider passes. At high speed the
// individual impacts visually blend into a continuous flutter.
function pointerMotion(angle,previous,length,dt,elapsed,p){
 if(length<1||p<=0||p>=1)return 0;
 const step=Math.PI*2/length;
 const phase=((angle/step+.5)%1+1)%1;
 const rate=Math.abs(angle-previous)/step/Math.max(.001,dt/1000);
 const blend=Math.max(0,Math.min(1,(rate-8)/24));
 const kick=phase<.50?-27*Math.sin(Math.PI*phase/.50)*Math.exp(-phase*2):0;
 const flutter=-10+8*Math.sin(elapsed/1000*Math.PI*2*9);
 const envelope=Math.min(1,p*12,(1-p)*18);
 return (kick*(1-blend)+flutter*blend)*envelope;
}
// The icon's orbital position is relative to the same 640px geometry as
// the wheel's sectors. Counter-rotation keeps the PNG upright.
function wheelIconLayout(index,length,baseRotation=0){
 const step=Math.PI*2/length,r=314,middle=-Math.PI/2+index*step+baseRotation,dist=r*.71;
 const size=Math.min(100,Math.max(38,r*Math.sin(Math.min(step/2,Math.PI/2))*.95));
 return {x:50+Math.cos(middle)*dist/6.4,y:50+Math.sin(middle)*dist/6.4,size:size/6.4};
}
function wheelTransforms(rotation,moving){
 const tau=Math.PI*2,angle=moving?((rotation%tau)+tau)%tau:0;
 return {angle,counter:-angle};
}
function startupDuration(firstLaunch){return firstLaunch?3000:2000}
const api={downwardFling,rotationsFor,spinPose,fairProgress,pointerMotion,wheelIconLayout,wheelTransforms,startupDuration};
root.DBDspinInteraction=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(globalThis);
