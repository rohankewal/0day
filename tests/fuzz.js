/* Fuzz test: plays 216 randomised games (random purchases, uninstalls, botnet targets,
   save/load round-trips) and checks simulation invariants every simulated day.
   Exits non-zero if any invariant breaks.
   Usage: node tests/fuzz.js */
const fs=require('fs'),vm=require('vm');
const path=require('path');
const dir=path.join(__dirname,'..','js')+path.sep;
global.window=global;
vm.runInThisContext(fs.readFileSync(dir+'data.js','utf8'));
vm.runInThisContext(fs.readFileSync(dir+'sim.js','utf8'));
const ZD=window.ZD, R=ZD.REGIONS;
const problems={};
function bad(k,msg){ problems[k]=(problems[k]||0)+1; if(problems[k]===1) console.log('PROBLEM',k,msg); }
let games=0, wins=0, maxDay=0;
for(const type of Object.keys(ZD.TYPES)) for(const diff of Object.keys(ZD.DIFFS)) for(let g=0;g<12;g++){
  const s=ZD.newGame({type,diff,name:'Fz'}); ZD.seed(s, Math.floor(Math.random()*R.length)); games++;
  const style=Math.random();
  for(let d=0; d<2500 && !s.over; d++){
    const ev=ZD.tick(s);
    // invariants
    s.regions.forEach((st,i)=>{
      const D=R[i].dev;
      for(const k of ['I','O','P']) if(!isFinite(st[k])||st[k]< -1e-9) bad('neg_'+k, `${type} d${s.day} ${R[i].id} ${k}=${st[k]}`);
      if(st.I+st.O+st.P > D*(1+1e-6)) bad('overflow', `${type} ${R[i].id} sum=${st.I+st.O+st.P} D=${D}`);
      for(const k of ZD.INFRA) if(!(st.infra[k]>=0 && st.infra[k]<=100)) bad('infra', `${k}=${st.infra[k]}`);
      if(st.alert<0||st.alert>4) bad('alert',st.alert);
    });
    if(!Number.isInteger(s.bits)||s.bits<0) bad('bits',s.bits);
    if(!isFinite(s.heat)||s.heat<0||s.heat>100) bad('heat',s.heat);
    if(!isFinite(s.patch)||s.patch<0) bad('patch',s.patch);
    if(!isFinite(s.ransom)||!isFinite(s.exfil)) bad('money','');
    if(s.packets.length>12) bad('packets',s.packets.length);
    if((s.headlines||[]).length>40) bad('headlines',s.headlines.length);
    ev.forEach(e=>{ if(e.k==='news'&&(!e.t||e.t.includes('{')||e.t.includes('undefined'))) bad('newsfmt',e.t);
      if(e.k==='tx'&&(e.a==null||e.b==null)) bad('tx',JSON.stringify(e)); });
    // player actions
    s.packets.slice().forEach(p=>{ if(Math.random()<0.2) ZD.collect(s,p.id); });
    const opts=ZD.UPGRADES.filter(u=>ZD.canBuy(s,u.id));
    if(opts.length && Math.random()<0.5){ const u=opts[Math.floor(Math.random()*opts.length)]; const b=s.bits; ZD.buy(s,u.id); if(s.bits>b) bad('buy','bits increased'); }
    if(style<0.2 && Math.random()<0.01){ const own=s.order.filter(id=>ZD.canUninstall(s,id)); if(own.length) ZD.uninstall(s,own[0]); }
    if(type==='botnet'&&Math.random()<0.01) s.focus=Math.floor(Math.random()*R.length);
    // save/load roundtrip occasionally
    if(Math.random()<0.002){ const c=JSON.parse(JSON.stringify(s)); Object.assign(s,c); }
  }
  if(!s.over) bad('neverEnds', `${type} ${diff} day ${s.day} I=${ZD.totals(s).I}`);
  if(s.result&&s.result.win) wins++;
  maxDay=Math.max(maxDay,s.day);
  const sc=ZD.score(s); if(!isFinite(sc)||sc<0) bad('score',sc);
}
console.log('games',games,'wins',wins,'maxDay',maxDay,'problems',JSON.stringify(problems));
if (Object.keys(problems).length) process.exit(1);
