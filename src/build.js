/* DBDspin — track completed rolls by role, independent of navigation and rendering. */
(function(root){
'use strict';
function create(){
 const runs=new Map();
 function reset(role){runs.delete(role)}
 function record(role,category,results,context=null){
   if(role!=='killer'&&role!=='survivor')return null;
   if(!Array.isArray(results)||!results.length||!results.every(e=>e&&e.category===category&&(e.role===role||e.role==='both')))return null;
   const entries=results.map(e=>({...e}));
   if(category==='characters'){
     reset(role);
     if(entries.length===1&&!entries[0].empty_slot)
       runs.set(role,{role,stage:'characters',character:entries[0],perks:[],addons:[],item:null,addonContext:null});
     return null;
   }
   const run=runs.get(role);
   if(!run)return null;
   // An optional survivor item may be rolled before or after perks, but
   // must precede the add-ons it determines.
   if(category==='items'&&role==='survivor'&&['characters','perks'].includes(run.stage)){
     run.item=entries[0];return null;
   }
   if(category==='perks'&&['characters','perks'].includes(run.stage)){
     run.perks=entries;run.stage='perks';return null;
   }
   if(category==='addons'&&['perks','addons'].includes(run.stage)){
     // Prevent a build from attributing add-ons to an incompatible character
     // or to a different nonempty survivor item that was actually rolled.
     if(!context||(role==='killer'&&context.id!==run.character.id)||
        (role==='survivor'&&run.item&&!run.item.empty_slot&&context.id!==run.item.id)){
       reset(role);return null;
     }
     run.addons=entries;run.addonContext={...context};run.stage='addons';return null;
   }
   if(category==='offerings'&&run.stage==='addons'){
     const {stage,...build}=run;
     reset(role);
     return {...build,offering:entries[0]};
   }
   // A genuinely out-of-order roll breaks this sequence, unlike browsing.
   reset(role);return null;
 }
 return {record,reset};
}
const api={create};
root.DBDspinBuild=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(globalThis);
