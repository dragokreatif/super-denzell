/* EXT41: Daily Challenge. Same enemy waves and one rule twist for everyone each day (UTC date). Tracks today's best and a day streak. */
const DAILY_MODS=[
  {n:'Iron Wall',d:'Enemies have 80% more health',dmg:1,hp:1.8,rage:1,win:1,ls:1,heal:0},
  {n:'Glass Cannon',d:'Enemies hit twice as hard but fall fast',dmg:2,hp:.6,rage:1,win:1,ls:1,heal:0},
  {n:'Rage Surge',d:'Rage fills twice as fast, enemies hit 30% harder',dmg:1.3,hp:1,rage:2,win:1,ls:1,heal:0},
  {n:'No Second Wind',d:'No Last Stand, enemies hit 60% harder',dmg:1.6,hp:1.1,rage:1,win:1,ls:0,heal:0},
  {n:'Frail Horde',d:'Enemies have half health but hit 20% harder',dmg:1.2,hp:.5,rage:1.3,win:1,ls:1,heal:0},
  {n:'Lucky Day',d:'Defeated enemies heal you a little',dmg:1,hp:1,rage:1,win:1,ls:1,heal:3}
];
function dailyKey(){return new Date().toISOString().slice(0,10);}
function dailySeed(){let h=2166136261;for(const c of dailyKey())h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;}
function dailyMod(){return DAILY_MODS[dailySeed()%DAILY_MODS.length];}
function dailyDF(){const m=dailyMod();return{n:'Daily',dmg:m.dmg,hp:m.hp,rage:m.rage,win:m.win,ls:m.ls,heal:m.heal};}
function dailyYesterday(){const d=new Date();d.setUTCDate(d.getUTCDate()-1);return d.toISOString().slice(0,10);}
function dailyInfo(){const k=dailyKey(),t=S.daily&&S.daily.k===k?S.daily:null,st=S.dstreak&&(S.dstreak.last===k||S.dstreak.last===dailyYesterday())?S.dstreak.n:0;
  return{k,today:t,streak:st};}
MODES.daily={n:'Daily Challenge',get d(){const i=dailyInfo(),m=dailyMod();
  return 'Same waves for everyone today. Twist: '+m.n+' - '+m.d+'.'+(i.today?' Today\'s best: '+i.today.score.toLocaleString()+'.':'')+(i.streak?' Streak: '+i.streak+' day'+(i.streak>1?'s':'')+'.':'');}};
/* the waves are the same for everyone: seed the random numbers while a wave is built */
{const sw=spawnWave;spawnWave=function(){
  if(MODE!=='daily')return sw.apply(this,arguments);
  const r=Math.random;Math.random=mulb((dailySeed()+(wave+1)*7919)|0);
  try{return sw.apply(this,arguments);}finally{Math.random=r;}};}
{const wl=EXT.waveLabel;EXT.waveLabel=()=>MODE==='daily'?'DAILY · WAVE '+wave:wl();}
/* streak: counts the first daily run of each day */
{const b=EXT.begin;EXT.begin=function(){b.apply(this,arguments);
  if(MODE!=='daily')return;const k=dailyKey(),d=S.dstreak||(S.dstreak={last:'',n:0});
  if(d.last!==k){d.n=(d.last===dailyYesterday())?d.n+1:1;d.last=k;try{save();}catch(e){}}};}
/* remember today's best score */
{const rb=recordBest;recordBest=function(){rb.apply(this,arguments);
  if(MODE!=='daily')return;const k=dailyKey(),d=(S.daily&&S.daily.k===k)?S.daily:(S.daily={k,score:0,wave:0});
  if(score>d.score)d.score=score;d.wave=Math.max(d.wave,wave);};}
