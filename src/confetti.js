/* DBDspin v0.5.0: bounded, one-shot celebration. No external dependencies. */
(function(root){
'use strict';
const palettes={
 killer:['#ef566e','#b72f4c','#ff98a6','#f9bd78','#f5e9dd','#a93651'],
 survivor:['#65adff','#2e75cb','#88d9fa','#fae19c','#f7f4ed','#4e88d7']
};
function makeParticles(role,width,height,random=Math.random){
 const colors=palettes[role]||palettes.killer,n=Math.round(Math.min(116,Math.max(56,width/7)));
 const size=Math.max(.7,Math.min(1.3,height/550));
 return Array.from({length:n},(_,i)=>{
   const left=i%2===0,sign=left?1:-1;
   const x=width*(left?.13:.87)+(random()-.5)*width*.08;
   return {x,y:height*(.66+random()*.12),vx:sign*(35+random()*Math.min(270,width*.4))+(random()-.5)*90,
     vy:-(165+random()*Math.min(420,height*.7)),g:Math.max(260,height*.72),drag:.9,
     angle:random()*Math.PI*2,spin:(random()-.5)*14,flutter:random()*Math.PI*2,
     w:(5+random()*7)*size,h:(8+random()*9)*size,color:colors[Math.floor(random()*colors.length)],
     delay:random()*.16,life:1.35+random()*.65};
 });
}
function create(canvas){
 let frame=null,context=null,active=false,generation=0;
 const stop=()=>{
   if(frame!==null&&typeof root.cancelAnimationFrame==='function')root.cancelAnimationFrame(frame);
   frame=null;active=false;generation++;canvas.hidden=true;
   if(context)context.clearRect(0,0,canvas.width||0,canvas.height||0);
 };
 function start(role){
   stop();canvas.hidden=false;
   const w=canvas.clientWidth,h=canvas.clientHeight;
   if(!w||!h){canvas.hidden=true;return false}
   context=canvas.getContext('2d');
   if(!context){canvas.hidden=true;return false}
   const dpr=Math.min(1.5,Math.max(1,root.devicePixelRatio||1));
   canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
   context.setTransform(dpr,0,0,dpr,0,0);
   const particles=makeParticles(role,w,h);
   active=true;let first;const token=generation;
   function tick(now){
     if(!active||token!==generation)return;
     if(first===undefined)first=now;
     const time=(now-first)/1000;
     if(time>=2.24){stop();return}
     context.clearRect(0,0,w,h);
     for(const p of particles){
       const t=time-p.delay;
       if(t<0||t>=p.life)continue;
       const x=p.x+p.vx*(1-Math.exp(-p.drag*t))/p.drag+Math.sin(t*5+p.flutter)*15;
       const y=p.y+p.vy*t+.5*p.g*t*t;
       context.save();context.translate(x,y);context.rotate(p.angle+p.spin*t);
       context.globalAlpha=Math.min(1,(p.life-t)/.38);
       context.fillStyle=p.color;
       const width=p.w*(.35+.65*Math.abs(Math.cos(t*8+p.flutter)));
       context.fillRect(-width/2,-p.h/2,width,p.h);context.restore();
     }
     frame=root.requestAnimationFrame(tick);
   }
   frame=root.requestAnimationFrame(tick);return true;
 }
 return {start,stop,isActive:()=>active};
}
const api={makeParticles,create};
root.DBDspinConfetti=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(globalThis);
