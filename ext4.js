/* =====================================================================
   EXT: per-frame tick, mode start/end, menus, settings, touch layout
   ===================================================================== */
let beamSc=0;
EXT.tick=(dt,T)=>{
  musicTick(dt);scorchTick(dt);NET.tick(dt,T);
  document.body.classList.toggle('inplay',state==='play'||state==='over');
  if(state==='play'||state==='over')weatherTick(dt);
  if(state==='play'&&!cine&&!paused&&!EXT.storyOn){
    dashCd-=dt;spCd-=dt;
    if(!(EXT.ko>0)){if(press.shift)doDash();if(press.u)doSpecial();if(press.b)startSpirit();}
    if(SB.on&&(!keys.b||SB.t>=3.2||(MODE!=='train'&&P.ki<=0)))releaseSpirit();
    if(press.tab||press.f)toggleLock();
    if(press.m){S.set.mus=S.set.mus>0?0:.6;setVols();save();toast(S.set.mus?'Music on':'Music off','');}
    if(MODE==='train')for(let i=1;i<=8;i++)if(press[''+i])setFormTrain(i-1);
    barrageTick(dt);spiritTick(dt,T);dummyTick();
    if(EXT.p2on&&H2)p2Update(dt,T);
    if(hero._healing)R.healUsed=true;
    if(hero.form>=3)ach('sd3');if(hero.form>=7)ach('true5');
    if(comboN>=10)ach('combo10');if(comboN>=25)ach('combo25');
    if(beamMesh){beamSc-=dt;if(beamSc<=0){beamSc=.12;const f=faceDir(),L=Math.min(45,beamMesh.t*120),ex=P.pos.x+f.x*(L+.55),ez=P.pos.z+f.z*(L+.55);if(P.pos.y+.89-terrainH(ex,ez)<4)addScorch(ex,ez,1.3+Math.random()*.6);}}
    // HUD bits
    const b=enemies.find(e=>e.type==='boss');const bb=$('#bossBar');bb.style.display=b?'block':'none';
    if(b){$('#bbName').textContent=(b.name||'WARDEN').toUpperCase();const f=$('#bbFill');f.style.width=(clamp(b.hp/b.hpMax,0,1)*100)+'%';f.style.background=hex(b.col);}
    const T3=tierOf(hero.form),sp=SPECIAL[T3];
    $('#mvS').textContent='U '+sp.n;$('#mvS').classList.toggle('rdy',spCd<=0&&(MODE==='train'||P.ki>=sp.c));
    $('#mvB').classList.toggle('rdy',MODE==='train'||P.ki>=25);$('#mvD').classList.toggle('rdy',dashCd<=0);
    $('#bSpecial').classList.toggle('cd',spCd>0);$('#bDash').classList.toggle('cd',dashCd>0);
    const lm=$('#lockMark');if(EXT.lock){_dp.copy(EXT.lock.g.position).project(camera);if(_dp.z<1){lm.style.display='block';lm.style.left=((_dp.x*.5+.5)*innerWidth)+'px';lm.style.top=((-_dp.y*.5+.5)*innerHeight)+'px';}else lm.style.display='none';}else lm.style.display='none';
  }
  if(state!=='play'){$('#bossBar').style.display='none';$('#lockMark').style.display='none';}
};
EXT.begin=()=>{
  MODE=NET.on?(NET.pk?'pets':'online'):S.mode;EXT.isGuest=NET.on&&!NET.host;EXT.ko=0;applyUpg();Object.assign(R,{dmg:0,healUsed:false,waveDmg:0,cleanWaves:0,spirit:0,coopWaves:0,bossKills:0});
  lastCleared=-1;pendingStory=null;S.tot.games++;dashCd=spCd=0;cancelSpirit();if(SB.thr){dropOrb(SB.thr.m);SB.thr=null;}BARRAGE.n=0;EXT.lock=null;dummy=null;dmgLog.length=0;dealt=0;bestDps=0;lastHit=0;clearScorch();
  EXT.storyOn=false;$('#story').classList.remove('on');
  if(MODE==='coop'){EXT.p2on=true;p2Start();}else p2Stop();
  applyStage(MODE==='online'?NET.stage:(MODE==='story'||MODE==='rush'||MODE==='pets'?0:S.stage),false);
  $('#over h2').textContent='DEFEATED';$('#overT').textContent=CH.name.toUpperCase()+' HAS FALLEN';$('#keepBtn').style.display='none';
  document.body.classList.toggle('train',MODE==='train');
  document.querySelectorAll('#trainBar [data-f]').forEach(b=>b.classList.toggle('sel',+b.dataset.f===0));
  if(MODE==='story')showStory(LORE.intro,null,'PROLOGUE');
  if(MODE==='pets')petStart();else petStop();
  NET.begin();save();updHud();
};
EXT.end=()=>{petStop();NET.leave();$('#rhud').style.display='none';EXT.isGuest=false;EXT.ko=0;recordBest();save();cancelSpirit();if(SB.thr){dropOrb(SB.thr.m);SB.thr=null;}BARRAGE.n=0;EXT.lock=null;p2Stop();clearScorch();pendingStory=null;
  EXT.storyOn=false;$('#story').classList.remove('on');document.body.classList.remove('train');applyStage(0,false);$('#bossBar').style.display='none';$('#lockMark').style.display='none';
  $('#over h2').textContent='DEFEATED';$('#keepBtn').style.display='none';refreshMenu();};
EXT.onOver=()=>{recordBest();cancelSpirit();EXT.lock=null;const b=S.best[MODE];
  $('#overStats').innerHTML+=`<div><b>${S.pts}</b><span>SKILL POINTS</span></div>`+(b&&b.newBest?`<div><b style="color:var(--fc)">NEW</b><span>BEST SCORE</span></div>`:'');
  if(b)b.newBest=false;save();$('#overT').textContent=(MODES[MODE]?MODES[MODE].n.toUpperCase()+' · ':'')+CH.name.toUpperCase()+' HAS FALLEN';};
const maxSpeed=Math.max(...FORMS.map(f=>f.speed)),maxPow=Math.max(...FORMS.map(f=>f.power));
EXT.formInfo=i=>{const f=FORMS[i];return f.desc+`<div class="stat"><span>POWER</span><i><u style="width:${f.power/maxPow*100}%"></u></i><span>SPEED</span><i><u style="width:${f.speed/maxSpeed*100}%"></u></i></div><div class="mvl">Special move: <b>${SPECIAL[tierOf(i)].n}</b></div>`;};

/* ---------- menus ---------- */
const sheetBack=()=>{const v=state==='play'&&$('#over h2').textContent==='VICTORY';sheet(v?'#over':state==='play'?'#pauseSheet':state==='over'?'#over':null);if(state==='title')titleCycle=0;};
function refreshMenu(){$('#modeBtn').textContent='Mode: '+MODES[S.mode].n;$('#upBtn').textContent='Upgrades'+(S.pts>0?' ('+S.pts+')':'');}
function buildModes(){
  $('#modeList').innerHTML=Object.keys(MODES).filter(k=>k!=='online').map(k=>`<button data-m="${k}" class="${k===S.mode?'sel':''}"><b>${MODES[k].n}</b><small>${MODES[k].d}</small></button>`).join('');
  $('#stageChips').innerHTML=STG.map((s,i)=>`<button data-s="${i}" class="${i===S.stage?'sel':''}">${s.name}</button>`).join('');
  $('#stageRow').style.display=['survival','train','coop'].includes(S.mode)?'block':'none';
  const b=S.best[S.mode];$('#modeBest').textContent=b&&S.mode!=='train'?`Best: wave ${b.wave} · score ${b.score.toLocaleString()}`:'';
}
$('#modeList').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.mode=b.dataset.m;save();buildModes();refreshMenu();});
$('#stageChips').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.stage=+b.dataset.s;save();buildModes();});
$('#modeBtn').onclick=()=>{audio();buildModes();sheet('#modeSheet');};
$('#modeGo').onclick=()=>{audio();startGame();};
$('#modeBack').onclick=sheetBack;
const UPG=[{k:'pow',n:'Power',d:'+6% damage per level'},{k:'spd',n:'Speed',d:'+3% move speed per level'},{k:'kiR',n:'Ki flow',d:'+10% ki charge and regen per level'},{k:'heal',n:'Recovery',d:'+12% heal speed per level'}];
function buildUp(){
  $('#ptsTxt').textContent=S.pts+' points';
  $('#upList').innerHTML=UPG.map(u=>{const lv=S.upg[u.k],cost=lv+1,max=lv>=10;return `<div class="upr"><div><b>${u.n}</b><small>${u.d}</small><div class="pips">${Array.from({length:10},(_,i)=>`<u class="${i<lv?'on':''}"></u>`).join('')}</div></div><button data-u="${u.k}" ${max||S.pts<cost?'disabled':''}>${max?'MAX':'Buy · '+cost}</button></div>`;}).join('');
}
$('#upList').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const k=b.dataset.u,lv=S.upg[k];if(lv>=10||S.pts<lv+1)return;S.pts-=lv+1;S.upg[k]++;applyUpg();save();chime();buildUp();refreshMenu();});
const openUp=()=>{audio();buildUp();sheet('#upSheet');};
$('#upBtn').onclick=openUp;$('#overUp').onclick=openUp;$('#pauseUp').onclick=openUp;$('#upBack').onclick=sheetBack;
function buildAch(){
  const n=Object.keys(S.ach).length;const bs=Object.keys(MODES).filter(k=>k!=='train'&&S.best[k]).map(k=>`${MODES[k].n}: wave ${S.best[k].wave}, score ${S.best[k].score.toLocaleString()}`);
  $('#statTxt').innerHTML=`<div>${n} / ${ACH.length} unlocked · ${S.tot.kills} enemies · ${S.tot.bosses} Wardens · ${S.tot.games} battles</div>`+(bs.length?`<div>${bs.join(' &nbsp;|&nbsp; ')}</div>`:'');
  $('#achList').innerHTML=ACH.map(a=>`<div class="ach ${S.ach[a.id]?'on':''}"><b>${S.ach[a.id]?'🏆':'🔒'} ${a.n}</b><small>${a.d}</small></div>`).join('');
}
$('#achBtn').onclick=()=>{buildAch();sheet('#achSheet');};$('#achBack').onclick=sheetBack;

/* ---------- settings + touch layout editor ---------- */
const TB=['stick','bPunch','bBolt','bBeam','bJump','bCharge','bHeal','bSpecial','bSpirit','bDash','bLock'];
function applyLayout(){const ts=S.set.ts;document.documentElement.style.setProperty('--ts',ts);
  for(const id of TB){const el=$('#'+id),p=S.set.pos[id]||[0,0];el.style.transform=id==='stick'?`translate(${p[0]}px,${p[1]}px) scale(${ts})`:(p[0]||p[1]?`translate(${p[0]}px,${p[1]}px)`:'');}}
function buildSet(){$('#sMus').value=S.set.mus;$('#sSfx').value=S.set.sfx;$('#sTs').value=S.set.ts;$('#resetAll').textContent='Reset all progress';}
$('#sMus').oninput=e=>{S.set.mus=+e.target.value;setVols();};$('#sSfx').oninput=e=>{S.set.sfx=+e.target.value;setVols();if(AC)sfx.punch();};
$('#sTs').oninput=e=>{S.set.ts=+e.target.value;applyLayout();};
['sMus','sSfx','sTs'].forEach(id=>$('#'+id).addEventListener('change',save));
$('#setBtn').onclick=()=>{buildSet();sheet('#setSheet');};$('#pauseSet').onclick=()=>{buildSet();sheet('#setSheet');};$('#setBack').onclick=sheetBack;
$('#resetLay').onclick=()=>{S.set.pos={};S.set.ts=1;buildSet();applyLayout();save();};
let rstArm=false;$('#resetAll').onclick=()=>{if(!rstArm){rstArm=true;$('#resetAll').textContent='Tap again to erase everything';setTimeout(()=>{rstArm=false;$('#resetAll').textContent='Reset all progress';},3500);return;}
  rstArm=false;try{localStorage.removeItem(SK);}catch(e){}Object.assign(S,{best:{},pts:0,ach:{},mode:'story',stage:0});S.tot={kills:0,games:0,bosses:0,dodges:0,dmg:0};S.upg={pow:0,spd:0,kiR:0,heal:0};applyUpg();save();refreshMenu();$('#resetAll').textContent='Done';};
$('#editLay').onclick=()=>{sheet(null);document.body.classList.add('editctl');$('#title').style.display='none';};
$('#editDone').onclick=()=>{document.body.classList.remove('editctl');$('#title').style.display='flex';save();sheet('#setSheet');};
{let dr=null;
  $('#touch').addEventListener('pointerdown',e=>{if(!document.body.classList.contains('editctl'))return;e.stopPropagation();e.preventDefault();const el=e.target.closest('#stick,.pad button');if(!el)return;const id=el.id;const p=S.set.pos[id]||[0,0];dr={id,x:e.clientX,y:e.clientY,p0:p.slice()};},true);
  addEventListener('pointermove',e=>{if(!dr)return;const ts=S.set.ts||1;S.set.pos[dr.id]=[dr.p0[0]+(e.clientX-dr.x)/ts,dr.p0[1]+(e.clientY-dr.y)/ts];applyLayout();});
  const up=()=>{if(dr){dr=null;save();}};addEventListener('pointerup',up);addEventListener('pointercancel',up);}
/* training bar */
$('#trainBar').innerHTML=FORMS.map((f,i)=>`<button data-f="${i}" style="--fc:${hex(f.color)}">${i+1}</button>`).join('')+'<button id="trStage">Stage</button>';
$('#trainBar').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='trStage'){S.stage=(curStage+1)%STG.length;applyStage(S.stage,true);save();toast(STG[curStage].name,'');return;}setFormTrain(+b.dataset.f);});
$('#keepBtn').onclick=()=>{sheet(null);paused=false;$('#over h2').textContent='DEFEATED';$('#keepBtn').style.display='none';if(MODE==='story')MODE='survival';};
/* drag to spin the model on the forms sheet */
{let sd=null;canvas.addEventListener('pointerdown',e=>{if(state==='title'&&$('#formsSheet').classList.contains('on'))sd=e.clientX;});
  addEventListener('pointermove',e=>{if(sd!=null&&state==='title'){EXT.spin-=(e.clientX-sd)*.01;sd=e.clientX;titleCycle=-6;}});addEventListener('pointerup',()=>{sd=null;});}
applyLayout();refreshMenu();applyStage(0,false);
if(window.__TEST)window._X={hurtPlayer,gameOver,EXT,S,R,STG,MODES,LORE,SB,P2,get MODE(){return MODE},set MODE(v){MODE=v},get H2(){return H2},get curStage(){return curStage},get dummy(){return dummy},spawnWave,applyStage,doSpecial,doDash,startSpirit,releaseSpirit,toggleLock,hurtP2,ach,victory,showStory,get pendingStory(){return pendingStory},get hs(){return hs},addEnemy,setBoss};
