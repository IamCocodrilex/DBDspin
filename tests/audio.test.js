'use strict';
const assert=require('node:assert/strict'),A=require('../src/audio.js');
for(const [cue,duration] of Object.entries(A.durations)){
 const wave=A.renderCue(cue,24000);
 assert.equal(wave.length,Math.ceil(24000*duration));assert.equal(wave[0],0);
 let peak=0,sq=0;
 for(const v of wave){assert.ok(Number.isFinite(v));peak=Math.max(peak,Math.abs(v));sq+=v*v}
 assert.ok(peak>.04&&peak<.96,cue);assert.ok(sq/wave.length>.000001,cue);
 console.log(cue,'peak='+peak.toFixed(3),'RMS='+Math.sqrt(sq/wave.length).toFixed(3));
}
const history=[],contexts=[];
class Gain{
 constructor(){
   // Model a pending automation ramp: it has NOT yet reached the target.
   this.gain={value:1,pending:null,
     cancelScheduledValues:()=>{this.gain.pending=null},
     setValueAtTime:v=>{this.gain.value=v;this.gain.pending=null},
     setTargetAtTime:v=>{this.gain.pending=v}
   };
 }
 connect(node){this.next=node}disconnect(){}
}
class Source{
 constructor(){this.playbackRate={value:1};this.stopped=false}
 connect(gain){this.gainNode=gain}disconnect(){}
 start(at){history.push({source:this,at,rate:this.playbackRate.value,gain:this.gainNode.gain.value})}
 stop(){this.stopped=true;this.onended?.()}
}
class Audio{
 constructor(){contexts.push(this);this.sampleRate=24000;this.currentTime=100;this.state='suspended';this.destination={}}
 createGain(){const g=new Gain();(this.gains??=[]).push(g);return g}
 createDynamicsCompressor(){
   const c={threshold:{},knee:{},ratio:{},attack:{},release:{},connect(node){this.next=node}};
   this.compressor=c;return c;
 }
 createBuffer(_n,count){const samples=new Float32Array(count);return {getChannelData:()=>samples}}
 createBufferSource(){return new Source()}
 resume(){this.state='running';return Promise.resolve()}
}
global.AudioContext=Audio;
const engine=A.create({enabled:true,volume:.55});
assert.equal(contexts.length,0);
assert.equal(engine.play('tick'),false);assert.equal(engine.unlock(),true);assert.equal(contexts.length,1);
const ctx=contexts[0];assert.equal(ctx.state,'running');
engine.launch();assert.ok(engine.tick(30));assert.equal(engine.tick(30),false);
ctx.currentTime+=.04;assert.ok(engine.tick(10));engine.result();
assert.ok(engine.activeCount()>=4);
engine.stop('spin');assert.equal(engine.activeCount(),0);
engine.reveal('killer',4,true,true);
const reveal=history.slice(-5);assert.equal(reveal.length,5);
assert.ok(Math.abs(reveal[1].at-reveal[0].at-.29)<1e-8);
assert.ok(Math.abs(reveal[2].at-reveal[1].at-.29)<1e-8);
assert.ok(Math.abs(reveal[3].at-reveal[2].at-.29)<1e-8);
assert.equal(engine.activeCount(),5);
engine.stop('reveal');assert.equal(engine.activeCount(),0);
assert.ok(reveal.every(r=>r.source.stopped));
// Crescendo only for multiple perks, both roles and motion preferences.
for(const role of ['killer','survivor'])for(const animated of [true,false])for(const count of [2,3,4]){
 const before=history.length;
 engine.reveal(role,count,animated,false,'perks');
 const sequence=history.slice(before),cards=sequence.slice(0,-1),ping=sequence.at(-1);
 assert.equal(sequence.length,count+1);
 assert.equal(ping.source.buffer.getChannelData(0).length,Math.ceil(A.durations.ping*24000));
 for(let i=1;i<cards.length;i++){
   assert.ok(cards[i].gain>cards[i-1].gain);
   assert.ok(cards[i].rate>cards[i-1].rate);
   assert.ok(Math.abs(cards[i].at-cards[i-1].at-(animated?.29:.13))<1e-8);
 }
 assert.ok(Math.abs(ping.at-ctx.currentTime-((count-1)*(animated?.29:.13)+(animated?1.30:.50)))<1e-8);
 assert.ok(ping.at>=cards.at(-1).at+A.durations['reveal_'+role]/cards.at(-1).rate);
 engine.stop('reveal');assert.ok(sequence.every(r=>r.source.stopped));
}
for(const [category,count] of [['perks',1],['addons',2],['offerings',1]]){
 const before=history.length;
 engine.reveal('killer',count,true,false,category);
 assert.equal(history.length-before,count);
 engine.stop('reveal');
}
// Preview must bypass any unfinished ramp but still use the master gain once.
const master=ctx.gains[0];
assert.equal(ctx.compressor.next,master);
assert.equal(master.next,ctx.destination);
for(const volume of [1,.5,.1,.01]){
 const before=history.length;
 engine.setVolume(volume);assert.equal(master.gain.pending,volume*.72);
 engine.preview('survivor');assert.equal(engine.activeCount(),2);
 assert.equal(master.gain.value,volume*.72);
 assert.equal(master.gain.pending,null);
 for(const event of history.slice(before)){
   assert.equal(event.source.gainNode.next,ctx.compressor);
   assert.equal(event.source.gainNode.next.next,master);
 }
}
engine.setVolume(0);
const muted=history.length;engine.preview('killer');assert.equal(history.length,muted);assert.equal(engine.activeCount(),0);
engine.setVolume(.55);engine.preview('survivor');assert.equal(engine.activeCount(),2);
engine.setEnabled(false);assert.equal(engine.activeCount(),0);assert.equal(engine.tick(1),false);assert.equal(engine.unlock(),false);
engine.setEnabled(true);engine.setVolume(0);assert.equal(engine.play('stop'),false);
engine.setVolume(.5);engine.play('stop');assert.equal(engine.activeCount(),1);history.at(-1).source.onended();assert.equal(engine.activeCount(),0);
for(let i=0;i<30;i++)engine.play('tick');assert.equal(engine.activeCount(),18);engine.stop();assert.equal(engine.activeCount(),0);
delete global.AudioContext;assert.equal(A.create({enabled:true}).unlock(),false);
console.log('OK: eight original PCM cues, perk crescendo and final ping, lazy unlock, rate-limited ticks, reveal scheduling, preview, master mute, source cleanup, safe fallback, slider preview applied exactly before playback.');
