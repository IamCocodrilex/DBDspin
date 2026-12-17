/* Pure roulette logic. No DOM or network. */
(function(root){
'use strict';
const TAU=Math.PI*2;
// Settings keep their stable 1–4 keys across upgrades. These are sector counts.
const emptySectorCount=level=>[0,1,2,6,8][level]??0;
function randomInt(max,random=Math.random){
 if(!Number.isSafeInteger(max)||max<1)throw new RangeError('Invalid pool');
 if(random!==Math.random || !root.crypto?.getRandomValues)return Math.floor(random()*max);
 // Rejection sampling prevents modulo bias.
 const limit=4294967296-(4294967296%max), buf=new Uint32Array(1);
 do{root.crypto.getRandomValues(buf)}while(buf[0]>=limit);
 return buf[0]%max;
}
function sample(pool,n,random=Math.random){
 const list=pool.slice(); n=Math.max(0,Math.min(list.length,Math.trunc(n)));
 for(let i=0;i<n;i++){const j=i+randomInt(list.length-i,random);[list[i],list[j]]=[list[j],list[i]];}
 return list.slice(0,n);
}
// Guarantee the selected number of equally sized empty sectors, shuffled
// among real entries. Unselected real entries remain eligible for later spins.
function sampleWheel(pool,segmentCount=12,random=Math.random){
 const n=Math.max(0,Math.trunc(segmentCount));
 const empty=pool.filter(e=>e.empty_slot===true);
 if(!empty.length)return sample(pool,n,random);
 if(!n)return [];
 const reserved=sample(empty,n,random);
 const candidates=pool.filter(e=>!e.empty_slot),real=[];
 // Fill the real positions to preserve the advertised empty-sector odds,
 // even for the six-item wheel. Each pass is a fresh uniform permutation;
 // this keeps every real candidate equally likely in the marginal draw.
 while(candidates.length&&real.length<n-reserved.length){
   real.push(...sample(candidates,n-reserved.length-real.length,random));
 }
 const segments=[...real,...reserved];
 return sample(segments,segments.length,random);
}
function wheelRound(pool,segmentCount=12,random=Math.random){
 const segments=sampleWheel(pool,segmentCount,random);
 if(!segments.length)throw new Error('Empty pool');
 const winnerIndex=randomInt(segments.length,random);
 return {segments,winnerIndex,winner:segments[winnerIndex]};
}
// Pointer sits at 12 o'clock; sector 0 is centered at the pointer at zero rotation.
function normalized(angle){return ((angle%TAU)+TAU)%TAU;}
// The exact stop is independent of selection; it may be very near either
// divider but never exactly on an ambiguous boundary.
function landingOffset(random=Math.random){return randomInt(9701,random)/10000-.485}
function finishAngle(current,index,length,turns=3,offset=0){
 const safeOffset=Math.max(-.485,Math.min(.485,Number(offset)||0));
 const target=normalized((-index+safeOffset)*TAU/length);
 return current+turns*TAU+normalized(target-current);
}
function pointerIndex(rotation,length){return Math.round(normalized(-rotation)/(TAU/length))%length;}
function poolFor(catalog,role,category,context,emptyCount=0){
 const pool=category==='addons'?(context?catalog.addonsFor(context).filter(e=>e.role===role):[]):catalog.pool(role,category);
 // An empty result never becomes a catalogue character/item or an addon context.
 const count=Math.max(0,Math.min(8,Math.trunc(Number(emptyCount)||0)));
 if(!count||category==='characters'||!pool.length)return pool;
 return [...pool,...Array.from({length:count},(_,i)=>({
   id:'empty:'+role+':'+category+(i?':'+(i+1):''),role,category,empty_slot:true,
   name_es:'Sin ítem',name_en:'No item',image:'assets/General/sin-item.png'
 }))];
}
function consumeOutcome(remaining,chosen){
 if(chosen.empty_slot)return;
 const index=remaining.findIndex(e=>e.id===chosen.id);
 if(index!==-1)remaining.splice(index,1);
}
function resolveOutcome(catalog,entry,random=Math.random){
 if(entry.empty_slot||entry.category!=='items')return entry;
 const options=catalog.itemOutcomes(entry.id);
 if(!options.length)return entry;
 const o=options[randomInt(options.length,random)];
 return {...entry,rarity:o.rarity,rarity_color:o.color,outcome_id:o.id};
}
// Integración de una velocidad que acelera, mantiene y desacelera suavemente.
// El área total normaliza el recorrido; la función siempre termina exactamente en 1.
function spinEase(p){
 p=Math.max(0,Math.min(1,p)); if(p===0||p===1)return p;
 const a=.12,b=.42,d=1-b,total=b-a/2+d/2;
 if(p<a)return p*p/(2*a*total);
 if(p<b)return (p-a/2)/total;
 const t=p-b;return (b-a/2+t/2+d*Math.sin(Math.PI*t/d)/(2*Math.PI))/total;
}
const api={TAU,emptySectorCount,randomInt,sample,sampleWheel,wheelRound,normalized,landingOffset,finishAngle,pointerIndex,poolFor,consumeOutcome,resolveOutcome,spinEase};
root.FogSpinRoulette=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(globalThis);
