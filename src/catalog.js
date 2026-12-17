/* FogSpin local catalogue reader v0.5.0. Browser, Tauri WebView2 and Node.
   No network request for search; only the selected PNG is loaded by the UI. */
(function (root) {
  'use strict';
  const normalize = value => String(value ?? '').normalize('NFKD').replace(/[^\x00-\x7f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  class Catalog {
    constructor(data) {
      if (!data || data.schema_version !== 1 || !Array.isArray(data.entries)) throw new Error('Catálogo inválido.');
      this.data = data;
      this.byId = new Map(data.entries.map(entry => [entry.id,entry]));
      if (this.byId.size !== data.entries.length) throw new Error('IDs duplicados.');
      this.byName = new Map(Object.entries(data.search_index));
      this.families = new Map(data.families.map(f => [f.id,f]));
      this.rarities = data.rarities;
    }
    static async fromUrl(url) {
      const response = await fetch(url);
      if (!response.ok) throw new Error('No se pudo leer el catálogo: '+response.status);
      return new Catalog(await response.json());
    }
    get(id) { return this.byId.get(id) ?? null; }
    byIds(ids) { return (ids ?? []).map(i => this.get(i)).filter(Boolean); }
    matches(entry,filters={}) {
      return (!filters.role || entry.role === filters.role || entry.role === 'both') &&
        (!filters.category || entry.category === filters.category) &&
        (!filters.rarity || entry.rarity === filters.rarity || (entry.available_rarities ?? []).includes(filters.rarity));
    }
    exact(query,filters={}) {
      const q=normalize(query), ids=new Set([...(this.byName.get(q) ?? []),...(this.byName.get(q.replace(/ /g,'')) ?? [])]);
      return this.byIds([...ids]).filter(r => this.matches(r,filters));
    }
    search(query='',filters={}) {
      const q=normalize(query);
      const limit=Math.max(0,Math.min(Number.isInteger(filters.limit)?filters.limit:50,2000));
      if (!q) return [...this.byId.values()].filter(r=>this.matches(r,filters)).slice(0,limit);
      const compact=q.replace(/ /g,'');
      const ranks=new Map();
      for (const [name,ids] of this.byName) {
        const score=name===q||name===compact?0:name.startsWith(q)||name.startsWith(compact)?1:name.includes(q)||name.includes(compact)?2:3;
        if (score===3) continue;
        for (const id of ids) if (!ranks.has(id)||ranks.get(id)>score) ranks.set(id,score);
      }
      return [...ranks].sort((a,b)=>a[1]-b[1]||this.get(a[0]).name_es.localeCompare(this.get(b[0]).name_es,'es'))
        .map(([id])=>this.get(id)).filter(r=>this.matches(r,filters)).slice(0,limit);
    }
    pool(role,category) { return this.byIds(this.data.pools[role]?.[category]); }
    addonsFor(subjectId) { return this.byIds(this.data.compatibility[subjectId]); }
    perksOf(characterId) {
      return [...this.byId.values()].filter(r=>r.category==='perks' && r.character_id===characterId);
    }
    itemOutcomes(itemId) {
      return (this.families.get(itemId)?.outcomes ?? []).map(o=>({...o, image:this.get(itemId).image, name_en:this.get(itemId).name_en,name_es:this.get(itemId).name_es}));
    }
    format(entry,language='both') {
      if(!entry) return '';
      return language==='es'?entry.name_es:language==='en'?entry.name_en:entry.name_en+' / '+entry.name_es;
    }
    imageUrl(entry,baseUrl) {
      const rel=typeof entry==='string'?entry:entry?.image;
      if(!rel || !rel.startsWith('assets/') || rel.includes('..')) throw new Error('Ruta de imagen inválida.');
      const encoded=rel.split('/').map(encodeURIComponent).join('/');
      return new URL(encoded,baseUrl).href;
    }
  }
  const exports={Catalog,normalize};
  root.FogSpinCatalog=exports;
  if(typeof module!=='undefined' && module.exports) module.exports=exports;
})(globalThis);
