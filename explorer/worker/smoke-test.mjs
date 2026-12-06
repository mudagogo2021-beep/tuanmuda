// Local smoke test: calls the Worker handler with an in-memory KV and the real Gemini key from the env. Never prints the key.
import w from './src/index.js';
const store=new Map();const KV={get:async(k,t)=>{const v=store.get(k);return v==null?null:(t==='json'?JSON.parse(v):v)},put:async(k,v)=>store.set(k,v)};
const env={CITIES:KV,GEMINI_API_KEY:process.env.GEMINI_API_KEY,MAX_AGE_DAYS:'365'};
const go=async p=>{const r=await w.fetch(new Request('https://w'+p,{headers:{'CF-Connecting-IP':'1.2.3.4'}}),env);return [r.status,await r.json()]};
const t0=Date.now();
let [s,a]=await go('/city?q=Penang, Malaysia');
console.log('status',s,'cached',a.cached,'version',a.version,'ms',Date.now()-t0);
if(s!==200){console.log(JSON.stringify(a).slice(0,300));process.exit(1)}
const c=a.city;
console.log('city',c.cityName,'|',c.currency,'| pop',c.pop2024M,'| groups',c.groups.map(g=>g.id+':'+g.pop2024).join(','));
const sum=k=>c.groups.reduce((x,g)=>x+g[k],0);
console.log('sums pop1980/pop2024/income/wealth',['pop1980','pop2024','income','wealth'].map(k=>sum(k).toFixed(1)).join('/'));
console.log('subRegions',c.subRegions.length,'pillars ok',c.groups.every(g=>Object.keys(g.pillars).length===5),'birthplaceMeta',c.birthplaceMeta.length,'callouts',c.callouts.length);
console.log('sourceLine ends:',c.sourceLine.slice(-60));
[s,a]=await go('/city?q=penang malaysia');console.log('2nd call cached',a.cached,'version',a.version);
console.log(JSON.stringify((await go('/cities'))[1]));
