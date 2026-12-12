/* ---------- Transform v2: hold to charge, rhythm stars, powers, weak spots, swaps, timer, stones, team, fusion, last stand ---------- */
const XF={timer:0,tired:0,stars:0,max:0,swapCd:0,hold:0,holding:false,beatI:0,beatMsg:0,lastElem:null,lastHitT:-9,chain:0,chainT:0,team:0,fuse:0,fuseCd:0,fuseN:0,pressAt:-1e9,lsUsed:false,rdy:false,warn:false,stones:[],wkT:0,msgT:0,busy:false,sg:null,_hp:0};
const ELEM=[null,'fire','bolt','void','light','metal','light','all','all','all'];
const ELN={fire:'Fire',bolt:'Lightning',void:'Void',light:'Light',metal:'Metal',all:'Every element'};
const ELI={fire:'🔥',bolt:'⚡',void:'🌀',light:'✨',metal:'🛡️',all:'🌈'};
const FXD=['Balanced, no special power','Burn: hits set enemies on fire','Chain lightning: bolts jump to a second enemy','Life drain: heal when you hit','Healing glow: slowly heals you','Iron skin: takes 35% less damage','Lightning dash: fast dash and fast ki','Every power at half strength','Cosmic: almost every power at 80%','Infinity: every power at full strength'];
const FXW=[{},{burn:1},{chain:1},{drain:1},{heal:1},{tank:1},{quick:1,tank:.4},{burn:.5,chain:.5,drain:.5,heal:.5,tank:.5,quick:.5},{burn:.8,chain:.8,drain:.8,heal:.8,tank:.7,quick:.8},{burn:1,chain:1,drain:1,heal:1,tank:.8,quick:1}];
const DUR=[0,30,30,30,38,45,70,90,100,120];
const canAsc=()=>hero.form<FORMS.length-1&&(hero.form<7||lvOf(hero.form)>=3);
const WK={shooter:{w:{bolt:1.5,light:1.25},r:{fire:.8}},rusher:{w:{fire:1.5,void:1.25},r:{bolt:.8}}};
const BWK=[{w:{light:1.5},r:{void:.75}},{w:{bolt:1.5},r:{fire:.75}},{w:{void:1.5},r:{bolt:.75}},{w:{fire:1.5},r:{light:.75}}];
const fw=()=>FXW[hero.form]||{};
const lvOf=i=>((S.formLv&&S.formLv[i])|0);
const xfOn=()=>state==='play'&&MODE!=='pets'&&!cine;
function durOf(f){return DUR[f]+XF.stars*8+lvOf(f)*4;}
XF.pm=()=>(1+lvOf(hero.form)*.08)*(1+XF.stars*.06)*(XF.fuse>0?1.8:1)*(XF.team>0?1.25:1)*(XF.tired>0?.85:1);
XF.spd=()=>(XF.tired>0?.8:1)*(XF.holding?.3:1);
XF.taken=d=>{if(MODE==='pets')return 0;const w=fw();return d*DF().dmg*(1-.35*(w.tank||0))*(XF.fuse>0?.7:1);};
XF.dmg=(e,d)=>{if(!xfOn()&&state!=='play')return d;const el=ELEM[hero.form];if(!el)return d;let m=1;
  if(el==='metal')m=1.1;else if(el==='all')m=1.15;
  else{const tb=e.type==='boss'?BWK[curStage%4]:WK[e.type];if(tb){if(tb.w[el])m=tb.w[el];else if(tb.r[el])m=tb.r[el];}}
  if(m>1.2&&XF.wkT<=0){XF.wkT=.9;label('WEAK SPOT! '+ELI[el]);}else if(m<.85&&XF.wkT<=0){XF.wkT=.9;label('Resisted…');}
  return d*m;};
XF.onHit=(e,d)=>{if(state!=='play'||MODE==='pets')return;const el=ELEM[hero.form],w=fw();
  P.rage=Math.min(100,P.rage+Math.min(d,60)*.12*DF().rage);if(el&&el!=='all'){XF.lastElem=el;XF.lastHitT=performance.now()/1000;}
  if(w.burn&&!e.ghost&&e.type!=='dummy')e.burn=Math.max(e.burn||0,2.5+w.burn);
  if(w.drain)P.hp=Math.min(100,P.hp+Math.min(d,50)*.05*w.drain);
  if(w.chain&&!XF.busy&&!e.ghost){let b=null,bd=10;for(const o of enemies){if(o===e||o.ghost)continue;const dd=o.g.position.distanceTo(e.g.position);if(dd<bd){bd=dd;b=o;}}
    if(b){XF.busy=true;const dir=new THREE.Vector3().subVectors(b.g.position,e.g.position).setY(0).normalize();const ax=e.g.position,bx=b.g.position;
      for(let k=0;k<9;k++){const u=k/8;emit(ax.x+(bx.x-ax.x)*u+(Math.random()-.5)*.4,ax.y+(bx.y-ax.y)*u+(Math.random()-.5)*.4,ax.z+(bx.z-ax.z)*u+(Math.random()-.5)*.4,1,0x9ff4ff,{spread:.4,life:.3,size:.35});}
      damageEnemy(b,d*.45*w.chain,dir,3);if(b.hp<=0){const i=enemies.indexOf(b);if(i>=0)killEnemy(b,i);}XF.busy=false;}}
};
XF.ready=()=>{if(!XF.rdy){XF.rdy=true;showBanner('RAGE FULL','HOLD T TO POWER UP',1.4);sfx.phase&&sfx.phase();}};
XF.lastStand=()=>{if(state!=='play'||MODE==='train'||MODE==='pets'||hero.form<1||(XF.lsC||0)>=DF().ls)return false;XF.lsC=(XF.lsC||0)+1;XF.lsUsed=true;ach('laststand');P.hp=42;P.inv=2.2;
  for(let i=shots.length-1;i>=0;i--){if(shots[i].own==='e'){scene.remove(shots[i].m);shots.splice(i,1);}}
  shock(P.pos,FORMS[hero.form].color,12,.9);flash(.8);shake=1;emit(P.pos.x,P.pos.y+1,P.pos.z,160,FORMS[hero.form].color,{spread:12,life:1,size:.6});
  showBanner('LAST STAND','SECOND WIND',1.6);EXT.slow&&EXT.slow(.7,.35);for(const e of enemies){const d=new THREE.Vector3().subVectors(e.g.position,P.pos).setY(0).normalize();damageEnemy(e,20*power(),d,18);}updHud();return true;};
/* ---- hold to charge ---- */
const DIFFS={easy:{n:'Easy',dmg:.5,hp:.6,rage:1.7,win:1.9,ls:2,heal:4},normal:{n:'Normal',dmg:1,hp:1,rage:1,win:1,ls:1,heal:0},hard:{n:'Hard',dmg:1.4,hp:1.3,rage:.8,win:.8,ls:1,heal:0}};
const DHC={n:'Hardcore',dmg:2,hp:1.3,rage:.9,win:.8,ls:0,heal:0};
const DSW={n:'Swarm',dmg:1,hp:.55,rage:1.3,win:1,ls:1,heal:0};
const DF=()=>MODE==='hard'?DHC:MODE==='swarm'?DSW:MODE==='daily'&&typeof dailyDF==='function'?dailyDF():(DIFFS[S.diff]||DIFFS.normal);
const BEAT=.6,WIN=.15;
XF.tPress=()=>{if(!xfOn()||['transform','down','beam','beamWind','spirit'].includes(P.act)||cine)return;
  if(hero.form>=FORMS.length-1){toast('Final form reached','There is nothing above True Super Denzell');return;}
  if(!canAsc()){toast('Not ready to ascend','Upgrade '+FORMS[hero.form].sub+' to Lv 3 in the Stones shop first');return;}
  if(XF.tired>0){toast('You are tired','Rest '+Math.ceil(XF.tired)+' more seconds');return;}
  if(P.rage<100){toast('Rage not full','Fight to fill the rage bar, then hold T');return;}
  XF.holding=true;XF.hold=0;XF.stars=0;XF.lastBeat=0;$('#xfRing').classList.add('on');sfx.charge&&sfx.charge();};
function xfCancel(msg){XF.holding=false;$('#xfRing').classList.remove('on');if(msg)label(msg);}
function xfRelease(){const ok=XF.hold>=BEAT*3;
  if(!ok){xfCancel('Hold longer to power up');XF.stars=0;return;}
  if(XF.hold>=BEAT*5)XF.stars=Math.min(3,XF.stars+1);
  XF.holding=false;$('#xfRing').classList.remove('on');transform();}
function xfHoldTick(dt){
  XF.hold+=dt;hero.auraI=Math.min(1.6,hero.auraI+dt*1.2);if(Math.random()<.6)emit(P.pos.x+(Math.random()-.5)*1.6,P.pos.y+.2,P.pos.z+(Math.random()-.5)*1.6,1,FORMS[Math.min(FORMS.length-1,hero.form+1)].color,{spread:.4,up:3,life:.7,size:.25});
  const ph=XF.hold%BEAT,dtb=BEAT-ph;$('#xfApp').style.transform='scale('+(1+Math.min(1.3,dtb*2.4))+')';
  if(press[' ']||press.j||press.k||press.l){const k=Math.round(XF.hold/BEAT);
    if(k>=1&&Math.abs(XF.hold-k*BEAT)<WIN*DF().win&&k>XF.lastBeat&&XF.stars<3){XF.lastBeat=k;XF.stars++;xfMsg('PERFECT!','#ffe14a');qAdd('stars');if(txAdd('perf')>=9)ach('perfect9');tone('sine',650+XF.stars*250,1000+XF.stars*250,.15,.12);emit(P.pos.x,P.pos.y+1.2,P.pos.z,24,0xffe14a,{spread:3,life:.5,size:.35});}
    else xfMsg('Off beat','#9fb4d0');}
  $('#xfProg').style.setProperty('--p',Math.min(100,XF.hold/(BEAT*3)*100)+'%');
  $('#xfStars').textContent='★'.repeat(XF.stars)+'☆'.repeat(3-XF.stars);
  $('#xfTxt').textContent=XF.hold<BEAT*3?'Tap on the beat!':XF.hold<BEAT*5?'Release to transform!':'OVERCHARGED! Release!';
  if(!keys.t||XF.hold>BEAT*5.8)xfRelease();
  if(P.hp<=0)xfCancel();}
function xfMsg(t,c){const m=$('#xfMsg');m.textContent=t;m.style.color=c;m.classList.remove('go');void m.offsetWidth;m.classList.add('go');}
XF.after=nf=>{
  XF.timer=durOf(nf);XF.max=Math.max(XF.max,nf);XF.lsUsed=false;XF.lsC=0;XF.tired=0;XF.warn=false;
  if(XF.stars>0){showBanner(XF.stars+' STAR'+(XF.stars>1?'S':'')+' POWER-UP','+'+XF.stars*8+' seconds · +'+XF.stars*6+'% power',1.6);for(const e of enemies){const d=new THREE.Vector3().subVectors(e.g.position,P.pos).setY(0).normalize();damageEnemy(e,18*XF.stars*FORMS[nf].power,d,16);}}
  // team surge: allies close by feed on your power
  let n=0;const near=[];if(typeof NETC!=='undefined'&&NET.on)NETC.remotes.forEach(R=>{if(!R.k&&R.pos.distanceTo(P.pos)<16)near.push(R.peer);});
  if(EXT.p2on&&typeof P2!=='undefined'&&P2.pos&&!P2.down&&P2.pos.distanceTo(P.pos)<16)n++;
  n+=near.length;if(n>0){XF.team=15;P.hp=100;shock(P.pos,0xffffff,16,.9);showBanner('TEAM SURGE','Your friends feel your power',1.6);near.forEach(pr=>NET.send('surge',{to:pr}));if(EXT.p2on&&typeof P2!=='undefined'&&P2.hp!=null)P2.hp=Math.min(100,P2.hp+30);}
  XF.stars=0;
};
Object.assign(NETH,{surge:d=>{if(d.to!==NETC.me||state!=='play')return;P.rage=Math.min(100,P.rage+60);P.hp=Math.min(100,P.hp+25);XF.team=15;showBanner('TEAM SURGE','A friend powered up beside you',1.5);flash(.4);}});
/* ---- swap forms: elemental combos ---- */
XF.swap=()=>{if(!xfOn()||MODE==='train'&&false)return;if(hero.form<1||XF.timer<=0){toast('Swap needs a power-up','Transform first');return;}if(XF.swapCd>0)return;
  if(XF.max<2){toast('Only one form so far','Reach a higher form to swap');return;}
  const nf=hero.form+1>XF.max?1:hero.form+1;const oldEl=XF.lastElem,age=performance.now()/1000-XF.lastHitT;
  hero.setForm(nf);setAccent(nf);XF.swapCd=2.5;flash(.3);shock(P.pos,FORMS[nf].color,7,.7);emit(P.pos.x,P.pos.y+1,P.pos.z,70,FORMS[nf].color,{spread:7,life:.7,size:.4});label(FORMS[nf].sub+' '+ELI[ELEM[nf]||'all']);
  const ne=ELEM[nf];if(oldEl&&ne&&ne!=='all'&&ne!==oldEl&&age<3){
    const names={'fire+bolt':'OVERLOAD','bolt+fire':'OVERLOAD','bolt+void':'RIFT','void+bolt':'RIFT','void+light':'ECLIPSE','light+void':'ECLIPSE','light+fire':'SOLAR FLARE','fire+light':'SOLAR FLARE'};
    const nm=names[oldEl+'+'+ne]||'ELEMENT BURST';if(names[oldEl+'+'+ne]&&txAdd('combo')>=3)ach('swap');XF.chain=XF.chainT>0?XF.chain+1:1;XF.chainT=6;
    const dm=45*FORMS[nf].power*(1+.3*(XF.chain-1)),R=12;let n=0;
    for(let i=enemies.length-1;i>=0;i--){const e=enemies[i];if(e.g.position.distanceTo(P.pos)<R){const d=new THREE.Vector3().subVectors(e.g.position,P.pos).setY(0).normalize();damageEnemy(e,dm,d,20);n++;if(e.hp<=0)killEnemy(e,i);}}
    shock(P.pos,FORMS[nf].color,R,.9);shock(P.pos,0xffffff,R*.6,.6);flash(.7);shake=1;EXT.slow&&EXT.slow(.35,.3);showBanner(nm+(XF.chain>1?' x'+XF.chain:''),ELN[oldEl]+' + '+ELN[ne],1.4);sfx.boom&&sfx.boom();
    XF.lastElem=null;}
};
/* ---- fusion ---- */
XF.fusePress=()=>{if(!xfOn()||MODE==='train'&&false)return;
  if(!NET.on&&!EXT.p2on){toast('Fusion needs a partner','Play online or co-op');return;}
  if(XF.fuseCd>0){toast('Fusion is resting',Math.ceil(XF.fuseCd)+'s');return;}if(hero.form<1){toast('Power up first','Fusion needs a super form');return;}
  XF.fuseN++;XF.pressAt=performance.now();label('FUSION… waiting for your partner');
  if(EXT.p2on&&typeof P2!=='undefined'&&P2.pos&&!P2.down&&P2.pos.distanceTo(P.pos)<8)xfFuse();};
function xfFuse(){XF.fuse=20;XF.fuseCd=45;XF.pressAt=-1e9;P.hp=100;P.ki=100;shock(P.pos,0xffd23a,18,1);shock(P.pos,0xffffff,10,.7);flash(.9);shake=1.2;showBanner('FUSION!','Power x1.8 for 20 seconds',2);sfx.form&&sfx.form();emit(P.pos.x,P.pos.y+1,P.pos.z,200,0xffd23a,{spread:14,life:1.2,size:.6});
  for(const e of enemies){const d=new THREE.Vector3().subVectors(e.g.position,P.pos).setY(0).normalize();damageEnemy(e,30*power(),d,20);}}
function fuseNetTick(){if(!(NET.on&&NETC.remotes.size))return;const now=performance.now();
  NETC.remotes.forEach(R=>{const f=R.pr&&R.pr.fu|0;if(f!==R.lastFu){if(R.lastFu!==undefined&&f>0)R.fuAt=now;R.lastFu=f;}
    if(XF.pressAt>0&&R.fuAt&&now-R.fuAt<1700&&now-XF.pressAt<1700&&!R.k&&R.pos.distanceTo(P.pos)<9&&XF.fuse<=0&&XF.fuseCd<=0&&hero.form>=1){R.fuAt=0;xfFuse();}});}
/* ---- power stones ---- */
const stoneGeo=new THREE.OctahedronGeometry(.3,0),stoneM=new THREE.MeshStandardMaterial({color:0x8fe4ff,emissive:0x2aa8ff,emissiveIntensity:1.8,roughness:.2,metalness:.2});
XF.drop=e=>{if(MODE==='pets'||e.dummy||e.ghost)return;if(DF().heal&&state==='play')P.hp=Math.min(100,P.hp+DF().heal);const n=e.type==='boss'?5:Math.random()<(MODE==='hard'?.4:.22)?1:0;
  for(let i=0;i<n;i++){const m=new THREE.Mesh(stoneGeo,stoneM);const a=Math.random()*6.283,r=n>1?rr(1,4):.3;m.position.set(e.g.position.x+Math.cos(a)*r,Math.max(terrainH(e.g.position.x,e.g.position.z),0)+1,e.g.position.z+Math.sin(a)*r);scene.add(m);XF.stones.push({m,t:30,ph:Math.random()*6});}};
function stoneTick(dt,t){for(let i=XF.stones.length-1;i>=0;i--){const s=XF.stones[i];s.t-=dt;s.m.rotation.y+=dt*2;
    const d=Math.hypot(P.pos.x-s.m.position.x,P.pos.z-s.m.position.z),dy=P.pos.y+.9-s.m.position.y;
    if(d<6){const k=(1-d/6)*14*dt;s.m.position.x+=(P.pos.x-s.m.position.x)*k;s.m.position.z+=(P.pos.z-s.m.position.z)*k;s.m.position.y+=dy*k;}else s.m.position.y+=Math.sin(t*3+s.ph)*.004;
    if(d<1.5&&Math.abs(dy)<2.6){S.stones=(S.stones|0)+1;qAdd('stones');if(txAdd('stoneN')>=50)ach('stone50');save();tone('sine',900,1600,.15,.1);emit(s.m.position.x,s.m.position.y,s.m.position.z,10,0x8fe4ff,{spread:1.5,life:.4,size:.25});label('+1 💎 Power Stone ('+S.stones+')');scene.remove(s.m);XF.stones.splice(i,1);continue;}
    if(s.t<=0){scene.remove(s.m);XF.stones.splice(i,1);}}}
function stoneClear(){for(const s of XF.stones)scene.remove(s.m);XF.stones=[];}
/* ---- per frame ---- */
XF.reset=()=>{XF.timer=XF.tired=XF.stars=XF.max=XF.swapCd=XF.hold=XF.team=XF.fuse=XF.fuseCd=XF.chain=XF.chainT=0;XF.holding=false;XF.lsUsed=false;XF.lsC=0;XF.rdy=false;XF.warn=false;XF.pressAt=-1e9;stoneClear();$('#xfRing').classList.remove('on');};
function xfTick(dt,t){
  const on=state==='play'&&MODE!=='pets'&&!paused;
  $('#xfHud').style.display=on?'block':'none';['bXform','bSwap','bFuse'].forEach(id=>{const b=$('#'+id);if(b)b.style.display=on?'':'none';});
  if(!on){if(XF.holding)xfCancel();return;}
  const bF=$('#bFuse');if(bF)bF.style.display=(NET.on||EXT.p2on)?'':'none';
  if(cine){if((press[' ']||press.j)&&cine.t>.9)cine.t=cine.def.dur;return;}
  XF.wkT-=dt;XF.swapCd-=dt;XF.team-=dt;XF.fuse-=dt;XF.fuseCd-=dt;XF.chainT-=dt;if(XF.chainT<=0)XF.chain=0;
  if(P.rage<100)XF.rdy=false;
  if(XF.tired>0)XF.tired-=dt;
  // burning enemies
  for(let i=enemies.length-1;i>=0;i--){const e=enemies[i];if(e.burn>0){e.burn-=dt;if(!e.ghost){e.hp-=6*FORMS[Math.max(1,hero.form)].power*dt;e.flash=Math.max(e.flash||0,.06);if(Math.random()<dt*14)emit(e.g.position.x+(Math.random()-.5),e.g.position.y+.4,e.g.position.z+(Math.random()-.5),1,0xff7a20,{spread:.4,up:2.5,life:.5,size:.3});if(e.hp<=0)killEnemy(e,i);}}}
  // form timer and tiredness
  if(hero.form>=1&&MODE!=='train'){
    if(XF.timer<=0&&XF.tired<=0&&!XF.fresh){XF.timer=durOf(hero.form);XF.max=Math.max(XF.max,hero.form);}
    XF.timer-=dt;
    if(XF.timer>0&&XF.timer<5&&!XF.warn){XF.warn=true;label('Power fading… '+Math.ceil(XF.timer)+'s');}
    if(XF.timer<=0){hero.setForm(0);setAccent(0);XF.tired=14;XF.max=0;XF.warn=false;flash(.4);shock(P.pos,0x888888,8,.7);showBanner('POWER FADES','Rest for 14 seconds',1.6);}
  }else if(hero.form<1){XF.timer=0;}
  // form powers over time
  const w=fw();
  if(w.heal)P.hp=Math.min(100,P.hp+2.2*w.heal*dt);
  if(w.quick){P.ki=Math.min(100,P.ki+4*dt);if(dashCd>.25)dashCd=.25;}
  if(XF.fuse>0){P.hp=Math.min(100,P.hp+5*dt);P.ki=100;if(Math.random()<.7)emit(P.pos.x+(Math.random()-.5)*1.4,P.pos.y+Math.random()*2,P.pos.z+(Math.random()-.5)*1.4,1,0xffd23a,{spread:.4,up:3,life:.8,size:.3});}
  else if(XF.team>0&&Math.random()<.3)emit(P.pos.x+(Math.random()-.5),P.pos.y+Math.random()*2,P.pos.z+(Math.random()-.5),1,0xffffff,{spread:.3,up:2.5,life:.6,size:.2});
  if(P.rage>=100&&!XF.rdy&&canAsc()&&XF.tired<=0)XF.ready();
  if(XF.holding)xfHoldTick(dt);
  if(MODE!=='train'||true){if(press.z)XF.swap();if(press.x)XF.fusePress();}
  if(NET.on)fuseNetTick();
  stoneTick(dt,t);
  // HUD
  const el=ELEM[hero.form],parts=[];
  if(hero.form>=1)parts.push((ELI[el]||'')+' '+FORMS[hero.form].sub.toUpperCase());
  if(XF.timer>0&&MODE!=='train')parts.push('⏱ '+Math.ceil(XF.timer)+'s');
  if(XF.tired>0)parts.push('😮‍💨 TIRED '+Math.ceil(XF.tired)+'s');
  if(XF.fuse>0)parts.push('🌟 FUSION '+Math.ceil(XF.fuse)+'s');else if(XF.team>0)parts.push('🤝 TEAM '+Math.ceil(XF.team)+'s');
  if(XF.swapCd>0&&hero.form>=1)parts.push('swap '+XF.swapCd.toFixed(1));
  parts.push('💎 '+(S.stones|0));
  $('#xfHud').textContent=parts.join('  ·  ');
  const bx=$('#bXform');if(bx)bx.classList.toggle('rdy',P.rage>=100&&XF.tired<=0&&canAsc());
}
const xfBase=EXT.tick;EXT.tick=(dt,T)=>{xfBase(dt,T);xfTick(dt,T);
  if(state==='play'&&!EXT.isGuest&&MODE!=='pets'){const k=DF().hp;for(const e of enemies)if(!e._ds){e._ds=1;if(k!==1&&!e.dummy){e.hp*=k;e.hpMax*=k;}}}};
const xfBegin=EXT.begin;EXT.begin=()=>{xfBegin();XF.reset();};
const xfEnd=EXT.end;EXT.end=()=>{xfEnd();XF.reset();};
/* ---- interface ---- */
document.body.insertAdjacentHTML('beforeend',`
<div id="xfHud"></div>
<div id="xfRing"><div id="xfApp"></div><div id="xfProg"><b id="xfStars">☆☆☆</b></div><div id="xfTxt"></div><div id="xfMsg"></div></div>
<div class="sheet" id="stoneSheet"><h2>Power Stones</h2><div id="stoneInfo" class="note" style="text-align:left;margin:0 0 8px"></div><div id="stoneList"></div><button class="main" id="stoneClose" style="margin-top:12px;min-width:0;width:100%">Done</button></div>`);
document.querySelector('.pad').insertAdjacentHTML('beforeend','<button id="bXform">POWER<br>UP (T)</button><button id="bSwap">SWAP</button><button id="bFuse">FUSE</button>');
$('#hint').textContent='RAGE FULL: HOLD T TO POWER UP';
{const map={bXform:'t',bSwap:'z',bFuse:'x'};
 for(const id in map){const b=$('#'+id),k=map[id];b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(!keys[k])press[k]=true;keys[k]=true;try{b.setPointerCapture(e.pointerId);}catch(_){}});
  const rel=()=>{keys[k]=false;};b.addEventListener('pointerup',rel);b.addEventListener('pointercancel',rel);b.addEventListener('contextmenu',e=>e.preventDefault());}}
$('#upBtn').insertAdjacentHTML('afterend','<button id="stBtn">Stones</button>');
function stoneUI(){const n=S.stones|0;$('#stoneInfo').textContent='💎 '+n+' stones. Each upgrade level gives +8% power and +4 seconds in that form. Win stones from enemies and bosses.';
  S.formLv=S.formLv||{};$('#stoneList').innerHTML=[1,2,3,4,5,6,7,8,9].map(i=>{const lv=lvOf(i),cost=4*(lv+1),max=lv>=5;
    return`<div class="bk-row" style="cursor:default"><span>${ELI[ELEM[i]]||''} ${FORMS[i].sub} · Lv ${lv}/5</span><button data-i="${i}" ${max||n<cost?'disabled':''} style="min-width:0;padding:4px 12px;min-height:34px">${max?'MAX':'💎 '+cost}</button></div>`;}).join('');}
$('#stoneList').addEventListener('click',e=>{const b=e.target.closest('button[data-i]');if(!b)return;const i=+b.dataset.i,lv=lvOf(i),cost=4*(lv+1);if((S.stones|0)<cost||lv>=5)return;audio();S.stones-=cost;S.formLv=S.formLv||{};S.formLv[i]=lv+1;if(lv+1>=5)ach('stoneLv');save();tone('sine',600,1400,.25,.1);stoneUI();});
$('#stBtn').insertAdjacentHTML('afterend','<button id="dfBtn"></button>');
function dfShow(){$('#dfBtn').textContent='Difficulty: '+DF().n;}dfShow();
$('#dfBtn').onclick=()=>{audio();const k=Object.keys(DIFFS);S.diff=k[(k.indexOf(S.diff||'normal')+1)%k.length];save();dfShow();tone('sine',500,900,.12,.08);};
$('#stBtn').onclick=()=>{audio();sheet('#stoneSheet');stoneUI();};$('#stoneClose').onclick=()=>{sheet(null);titleCycle=0;};
for(const sel of['#stoneSheet'])['touchstart','pointerdown','mousedown'].forEach(ev=>$(sel).addEventListener(ev,e=>e.stopPropagation(),{passive:true}));
const fiBase=EXT.formInfo;EXT.formInfo=i=>fiBase(i)+`<div style="margin-top:8px;font-size:14px;line-height:1.4;opacity:.92">${ELEM[i]?ELI[ELEM[i]]+' <b>'+ELN[ELEM[i]]+'</b> · ':''}${FXD[i]}${i>=1?'<br>Lasts about '+(DUR[i]+lvOf(i)*4)+' seconds. Level '+lvOf(i)+'/5.':''}</div>`;
if(window.__TEST)window._XF={XF,xfFuse,ELEM,durOf,DIFFS,DF};
// ---- always-visible close (X) on every menu sheet, plus Esc ----
{const SH=['#questSheet','#formsSheet','#ctrlSheet','#netSheet','#modeSheet','#upSheet','#achSheet','#setSheet','#wardSheet','#petMore','#petBook','#stoneSheet'];
 const closeOf=el=>{const b=[...el.querySelectorAll('button')].reverse().find(x=>/^(back|close|done|ok|leave)/i.test(x.textContent.trim())&&!x.classList.contains('xClose'));if(b)b.click();else{sheet(null);}};
 for(const sel of SH){const el=document.querySelector(sel);if(!el)continue;const x=document.createElement('button');x.className='xClose';x.type='button';x.setAttribute('aria-label','Close');x.textContent='✕';
  x.addEventListener('click',e=>{e.stopPropagation();audio&&audio();closeOf(el);});['touchstart','pointerdown','mousedown'].forEach(ev=>x.addEventListener(ev,e=>e.stopPropagation(),{passive:true}));el.insertBefore(x,el.firstChild);}
 addEventListener('keydown',e=>{if(e.key!=='Escape')return;const el=document.querySelector('.sheet.on');if(el&&SH.includes('#'+el.id)){e.preventDefault();e.stopPropagation();closeOf(el);}},true);}
