/* Balance bot: plays every malware type on every difficulty with a near-optimal
   strategy and prints win rates and timings.
   Usage: node tests/balance.js [type]   e.g. node tests/balance.js botnet */
const fs=require('fs'),vm=require('vm');
const path=require('path');
const dir=path.join(__dirname,'..','js')+path.sep;
global.window=global;
vm.runInThisContext(fs.readFileSync(dir+'data.js','utf8'));
vm.runInThisContext(fs.readFileSync(dir+'sim.js','utf8'));
const ZD=window.ZD;
const prefs={
 worm:['vec','eva'],
 ransomware:['vec','pay','eva'],
 botnet:['vec','pay','eva'],
 spyware:['vec','eva','pay'],
 wiper:['vec','eva','pay'],
 blackout:['vec','eva','pay'],
};
const want={ // payload ids each type wants
 worm:[], ransomware:['encrypt','countdown','keylog','scraper','double','bank'], botnet:['ddos','amp','bgp','iot1','iot2'],
 spyware:['keylog','scraper','webcam','token'], wiper:['encrypt','wipe','brick','erase'], blackout:['grid','cascade','scada']
};
function play(type,diff,zero){
 const s=ZD.newGame({type,diff,name:'X'});ZD.seed(s,zero);
 let r;
 for(let d=0;d<3000&&!s.over;d++){
  ZD.tick(s);
  // collect 75% packets
  s.packets.slice().forEach(p=>{ if(Math.random()<0.25) ZD.collect(s,p.id)});
  // buy
  let bought=true;
  while(bought){bought=false;
   const opts=ZD.UPGRADES.filter(u=>!s.owned[u.id]&&ZD.reqMet(s,u.id)&&(u.tree!=='pay'||want[type].includes(u.id)||(type==='wiper'&&false)));
   // wiper/destroy: delay destroy payloads until 40% infected
   const tot=ZD.totals(s);
   const ok=opts.filter(u=>{ if(u.tree==='pay'&&['wiper','blackout','botnet','ransomware','spyware'].includes(type)){ return tot.I/ZD.TOTAL_DEV>0.15 || u.id==='keylog'} return true});
   ok.sort((a,b)=>ZD.cost(s,a.id)-ZD.cost(s,b.id));
   if(ok.length&&ZD.canBuy(s,ok[0].id)){ZD.buy(s,ok[0].id);bought=true}
  }
 }
 const t=ZD.totals(s);
 return {type,diff,day:s.day,res:s.result&&(s.result.win?'WIN':'LOSE '+s.result.why),notice:s.noticeDay,deploy:s.deployDay,peak:(s.peakInf*100).toFixed(0),goal:ZD.goalProgress(s).label+" P"+(s.patch/(s.patchReq||100)*100).toFixed(0)+"% o"+s.order.length+" b"+s.bits,owned:s.order.length,bits:s.bits};
}
const types=process.argv[2]?[process.argv[2]]:Object.keys(ZD.TYPES);
for(const ty of types) for(const df of ['easy','normal','hard']){
 const rs=[];for(let k=0;k<6;k++) rs.push(play(ty,df,k%2?ZD.REGION_INDEX.sas:ZD.REGION_INDEX.bra));
 const wins=rs.filter(r=>r.res==='WIN').length;
 console.log(ty.padEnd(11),df.padEnd(6),'wins',wins+'/6', rs.map(r=>`${r.res&&r.res[0]}${r.day} n${r.notice} d${r.deploy} pk${r.peak} [${r.goal}]`).join(' | '));
}
