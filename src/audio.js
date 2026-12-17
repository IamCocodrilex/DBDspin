/* DBDspin v0.9.0 — original procedural sound effects, local/offline.
   No music, recordings, game audio, CDN or third-party dependencies. */
(function(root){
'use strict';
const TAU=Math.PI*2;
const durations={tap:.085,tick:.057,launch:.48,stop:.20,reveal_killer:.53,reveal_survivor:.53,confetti:.86,ping:1.8};
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
const sine=(hz,t)=>Math.sin(TAU*hz*t);
function renderCue(kind,sampleRate=24000){
 const duration=durations[kind];
 if(!duration)throw new RangeError('Unknown cue '+kind);
 const count=Math.ceil(duration*sampleRate),out=new Float32Array(count);
 let seed=78231,low=0,mid=0;
 for(let i=0;i<count;i++){
   const t=i/sampleRate;
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const noise=seed/2147483648-1;low+=.08*(noise-low);mid+=.28*(noise-mid);
   const high=noise-mid;let v=0;
   if(kind==='tick'){
     // Small metal/wood ratchet: a bright contact and short resonant body.
     v=.38*high*Math.exp(-t*122)+.34*sine(750,t)*Math.exp(-t*97)+.18*sine(1770,t)*Math.exp(-t*137);
     if(t>.010){const u=t-.010;v+=.17*high*Math.exp(-u*192)}
   }else if(kind==='tap'){
     v=.17*high*Math.exp(-t*100)+.35*sine(470,t)*Math.exp(-t*73)+.10*sine(940,t)*Math.exp(-t*102);
   }else if(kind==='launch'){
     const p=t/duration,w=Math.sin(Math.PI*p)**1.7;
     v=w*(.23*(mid-low)+.14*high+.17*Math.sin(TAU*(65*t+145*t*t)));
   }else if(kind==='stop'){
     v=.35*low*Math.exp(-t*29)+.27*sine(155,t)*Math.exp(-t*34)+.20*sine(530,t)*Math.exp(-t*68)+.19*high*Math.exp(-t*110);
     if(t>.035){const u=t-.035;v+=.16*sine(1060,u)*Math.exp(-u*70)+.12*high*Math.exp(-u*124)}
   }else if(kind.startsWith('reveal_')){
     const killer=kind==='reveal_killer',base=killer?147:220;
     const p=clamp(t/.16,0,1);
     if(t<.16)v+=.23*Math.sin(Math.PI*p)**1.5*(mid-low+high*.48);
     if(t>.115){
       const u=t-.115,attack=Math.min(1,u/.009),env=attack*Math.exp(-u*8);
       v+=env*(.25*sine(base,u)+.17*sine(base*(killer?1.19:1.5),u)+.10*sine(base*2.04,u)+.1*low);
       v+=.20*high*Math.exp(-u*84);
       v+=.12*sine(81,u)*Math.exp(-u*35);
     }
     if(t>.23){const u=t-.23;v+=.08*Math.min(1,u/.008)*Math.exp(-u*13)*sine(killer?710:1030,u)}
   }else if(kind==='ping'){
     // Long, clear crystal bell with a soft metallic shimmer and a gentle tail.
     const attack=Math.min(1,t/.008);
     v=attack*(.33*sine(1046.5,t)*Math.exp(-t*2.7)
       +.125*sine(1569.75,t)*Math.exp(-t*4.2)
       +.07*sine(2354.6,t)*Math.exp(-t*6.5)
       +.035*sine(3185,t)*Math.exp(-t*15));
   }else if(kind==='confetti'){
     // Three short, non-musical sparkles and a soft airy burst.
     v+=.14*(mid-low)*Math.sin(Math.PI*clamp(t/.58,0,1))**2;
     for(let j=0;j<4;j++){
       const u=t-(.035+j*.11);if(u<0)continue;
       const hz=880+j*285;
       v+=.105*Math.min(1,u/.005)*Math.exp(-u*17)*(sine(hz,u)+.35*sine(hz*1.67,u));
       v+=.055*high*Math.exp(-u*72);
     }
   }
   // Edge fade prevents hard digital clicks; soft saturation bounds peaks.
   const fade=Math.min(1,t/.002,(duration-t)/.012);
   out[i]=Math.tanh(v*1.15)*Math.max(0,fade);
 }
 return out;
}
function create(options={}){
 let enabled=options.enabled!==false,volume=clamp(Number(options.volume??.55)||0,0,1);
 let ctx=null,master=null,compressor=null,lastTick=-Infinity;
 const buffers=new Map(),active=new Set();
 function setMaster(immediate=false){
   if(!master||!ctx)return;
   const gain=master.gain,target=enabled?volume*.72:0,now=ctx.currentTime;
   try{
     if(immediate){
       // The first sample of a preview must use the latest slider value,
       // not the previous automation ramp.
       gain.cancelScheduledValues(now);
       gain.setValueAtTime(target,now);
     }else{
       if(typeof gain.cancelAndHoldAtTime==='function')gain.cancelAndHoldAtTime(now);
       else gain.cancelScheduledValues(now);
       gain.setTargetAtTime(target,now,.025);
     }
   }catch{gain.value=target}
 }
 function unlock(){
   if(!enabled||volume===0)return false;
   try{
     if(!ctx){
       const Audio=root.AudioContext||root.webkitAudioContext;
       if(!Audio)return false;
       ctx=new Audio();master=ctx.createGain();master.gain.value=enabled?volume*.72:0;
       if(typeof ctx.createDynamicsCompressor==='function'){
         compressor=ctx.createDynamicsCompressor();compressor.threshold.value=-15;compressor.knee.value=18;compressor.ratio.value=3;compressor.attack.value=.004;compressor.release.value=.12;
         // Master is after the dynamics processor: slider scales output
         // directly instead of changing how strongly the compressor acts.
         compressor.connect(master);
       }
       master.connect(ctx.destination);
     }
     if(ctx.state==='suspended'||ctx.state==='interrupted'){const p=ctx.resume();p?.catch?.(()=>{})}
     return true;
   }catch{return false}
 }
 function release(record){
   if(!active.delete(record))return;
   try{record.source.disconnect();record.gain.disconnect()}catch{}
 }
 function stop(group){
   for(const rec of [...active]){
     if(group&&rec.group!==group)continue;
     try{rec.source.stop()}catch{}
     release(rec);
   }
 }
 function setEnabled(value){enabled=Boolean(value);if(!enabled)stop();setMaster()}
 function setVolume(value){volume=clamp(Number(value)||0,0,1);if(volume===0)stop();setMaster()}
 function bufferFor(kind){
   if(buffers.has(kind))return buffers.get(kind);
   const pcm=renderCue(kind,ctx.sampleRate),buffer=ctx.createBuffer(1,pcm.length,ctx.sampleRate);
   buffer.getChannelData(0).set(pcm);buffers.set(kind,buffer);return buffer;
 }
 function play(kind,opts={}){
   if(!enabled||volume<=0||!ctx||!durations[kind])return false;
   // Cap simultaneous sounds; avoid accumulated sources at high wheel speed.
   if(active.size>=18)return false;
   let source,gain,record;
   try{
     source=ctx.createBufferSource();source.buffer=bufferFor(kind);
     source.playbackRate.value=clamp(opts.rate??1,.73,1.4);
     gain=ctx.createGain();gain.gain.value=clamp(opts.gain??1,0,1);
     source.connect(gain);gain.connect(compressor||master);
     record={source,gain,group:opts.group||'ui'};active.add(record);
     source.onended=()=>release(record);
     source.start(ctx.currentTime+Math.max(0,opts.delay||0));
     return true;
   }catch{if(record)release(record);else if(source){try{source.disconnect();gain?.disconnect()}catch{}}return false}
 }
 function tap(){if(unlock())play('tap',{gain:.42})}
 function launch(){lastTick=-Infinity;play('launch',{gain:.62,group:'spin'})}
 function tick(sectorsPerSecond){
   if(!enabled||!ctx||volume<=0)return false;
   const now=ctx.currentTime;
   if(now-lastTick<.032)return false;lastTick=now;
   const fast=clamp(sectorsPerSecond/55,0,1);
   return play('tick',{group:'spin',gain:.63-.28*fast,rate:1+.16*fast});
 }
 function result(){play('stop',{gain:.73,group:'spin'})}
 function reveal(role,count,animated,character,category){
   stop('reveal');
   const cue=role==='survivor'?'reveal_survivor':'reveal_killer';
   const total=Math.max(1,Math.min(4,Math.trunc(Number(count)||1)));
   if(category==='perks'&&total>1){
     // Match the CSS card stagger and let the last owner label finish.
     // Without motion, use a compact audible sequence instead.
     const stagger=animated?.29:.13;
     for(let i=0;i<total;i++){
       const p=i/(total-1);
       play(cue,{gain:.48+.44*p,rate:.94+.24*p,delay:(animated?.13:0)+i*stagger,group:'reveal'});
     }
     play('ping',{gain:.85,delay:(total-1)*stagger+(animated?1.30:.50),group:'reveal'});
     return;
   }
   const n=animated?total:1;
   for(let i=0;i<n;i++)play(cue,{gain:n>1?.66:.82,rate:1+i*.035,delay:animated?.13+i*.29:0,group:'reveal'});
   if(character)play('confetti',{gain:.56,delay:animated?.25:.07,group:'reveal'});
 }
 function preview(role){stop('preview');if(unlock()){setMaster(true);play('tick',{gain:.8,group:'preview'});play(role==='survivor'?'reveal_survivor':'reveal_killer',{delay:.13,gain:.83,group:'preview'})}}
 return {unlock,setEnabled,setVolume,tap,launch,tick,result,reveal,preview,stop,play,activeCount:()=>active.size};
}
const api={renderCue,durations,create};
root.DBDspinAudio=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(globalThis);
