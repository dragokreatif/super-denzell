/* =====================================================================
   EXT: stages, weather, bosses, modes, waves, story
   ===================================================================== */
const STG=[
 {name:'Dusk Arena',fog:[0x5e2a1e,.0027],sun:[0xffb27a,2.5],hemi:[0x8fa4ff,0x3a2014,.28],sky:{top:[.012,.016,.06],mid:[.13,.05,.16],hor:[.85,.32,.16],sun:[1,.55,.28],cl:[.16,.06,.12],star:1},boss:'Obsidian Warden',bc:0xb04dff},
 {name:'Ember Volcano',fog:[0x6a1808,.0036],sun:[0xff6a30,2.8],hemi:[0xff8a50,0x401005,.36],sky:{top:[.05,.008,.008],mid:[.34,.07,.03],hor:[1,.3,.05],sun:[1,.42,.12],cl:[.2,.045,.03],star:.25},boss:'Magma Warden',bc:0xff6a20,ember:1},
 {name:'Sky Temple',fog:[0xa8cdf5,.0015],sun:[0xfff1d6,3.3],hemi:[0xbfdcff,0x6a7a90,.6],sky:{top:[.2,.45,.92],mid:[.46,.66,1],hor:[.95,.9,.84],sun:[1,.95,.8],cl:[.62,.7,.85],star:0},boss:'Storm Warden',bc:0x4cd0ff,petal:1},
 {name:'Midnight Storm',fog:[0x0c1226,.0033],sun:[0x7f9bff,1],hemi:[0x6070c0,0x10121f,.24],sky:{top:[.004,.007,.03],mid:[.03,.04,.12],hor:[.08,.1,.22],sun:[.35,.45,.8],cl:[.04,.05,.1],star:1},boss:'Eclipse Warden',bc:0xff3aa0,rain:1}
];
let curStage=0;
const su=sky.material.uniforms;
function applyStage(i,fx=true){curStage=i;const s=STG[i];
  scene.fog.color.set(s.fog[0]);scene.fog.density=s.fog[1];fogBase.set(s.fog[0]);
  sun.color.set(s.sun[0]);SUN_I=s.sun[1];hemi.color.set(s.hemi[0]);hemi.groundColor.set(s.hemi[1]);HEMI_I=s.hemi[2];
  su.uTop.value.setRGB(...s.sky.top);su.uMid.value.setRGB(...s.sky.mid);su.uHor.value.setRGB(...s.sky.hor);su.uSunC.value.setRGB(...s.sky.sun);su.uCloudD.value.setRGB(...s.sky.cl);su.uStar.value=s.sky.star;
  setDim(0,0xffffff);sun.intensity=SUN_I;hemi.intensity=HEMI_I;
  if(fx&&state==='play'){flash(.5);}
  if(NET.on&&NET.host&&state==='play')NET.send('stg',{i});
}
let lightT=8,lightFlash=0;
function weatherTick(dt){const s=STG[curStage];const cp=camera.position;
  if(s.rain){for(let k=0;k<6;k++)emit(cp.x+(Math.random()-.5)*38,cp.y+8+Math.random()*8,cp.z+(Math.random()-.5)*38,1,0x9db6d6,{spread:.15,up:-30,life:.8,size:.09});
    lightT-=dt;if(lightT<=0){lightT=5+Math.random()*9;flash(.55);lightFlash=.25;setTimeout(()=>sfx.thunder(),350+Math.random()*500);}
    if(lightFlash>0){lightFlash-=dt;hemi.intensity=HEMI_I+3*clamp(lightFlash*4,0,1);}}
  if(s.ember){for(let k=0;k<2;k++)emit(cp.x+(Math.random()-.5)*40,Math.max(0,cp.y-5)+Math.random()*3,cp.z+(Math.random()-.5)*40,1,Math.random()<.5?0xff7a20:0xffc040,{spread:.5,up:3.4,life:3,size:.13,vx:.8});}
  if(s.petal&&Math.random()<.5)emit(cp.x+(Math.random()-.5)*34,cp.y+3+Math.random()*6,cp.z+(Math.random()-.5)*34,1,0xfff0f4,{spread:.6,up:-.6,life:4,size:.1,vx:1.4});
}

/* ---------- enemies: spawn helpers, boss phases ---------- */
function eShot(pos,dir,speed,dmg,col,sc){const m=new THREE.Mesh(boltGeo,new THREE.MeshBasicMaterial({color:new THREE.Color(col).multiplyScalar(1.4)}));m.position.copy(pos);m.scale.setScalar(sc);scene.add(m);shots.push({m,vel:dir.clone().multiplyScalar(speed),own:'e',dmg,life:3.2,col});}
function addEnemy(type,at){const e=makeEnemy(type);e.id=++NET.eid;const c=at||new THREE.Vector3(P.pos.x,P.pos.y,P.pos.z);const a=Math.random()*6.283,r=20+Math.random()*10;
  e.g.position.set(c.x+Math.cos(a)*r,3+Math.random()*3,c.z+Math.sin(a)*r);e.g.position.y+=Math.max(terrainH(e.g.position.x,e.g.position.z),c.y);
  scene.add(e.g);enemies.push(e);emit(e.g.position.x,e.g.position.y,e.g.position.z,40,e.col,{spread:6,life:.7,size:.5});return e;}
function setBoss(e,si,hpMul){const s=STG[si];e.col=s.bc;e.name=s.boss;e.eye.material.color.set(s.bc);e.core.material.color.set(s.bc);e.g.children[1].material.color.set(s.bc);e.fg.material.color.set(s.bc);e.hp=e.hpMax=Math.round(e.hpMax*hpMul);e.ph=0;e.bt=4;e.bmode=null;}
EXT.bossAI=(e,dt,t,dist,dirTo,ep)=>{
  if(e.dummy||e.ghost)return true;if(e.type!=='boss')return false;
  const r=e.hp/e.hpMax,ph=r>.66?0:r>.33?1:2;
  if(e.ph==null){e.ph=0;e.bt=4;e.bmode=null;}
  if(ph>e.ph){e.ph=ph;showBanner('PHASE '+(ph+1),ph===1?'THE WARDEN AWAKENS':'FINAL FURY',1.3);sfx.phase();flash(.4);shake=Math.max(shake,1);hs=Math.max(hs,.1);
    shock(ep,e.col,20,.9,Math.max(.15,ep.y-1));emit(ep.x,ep.y,ep.z,120,e.col,{spread:14,life:.9,size:.6});
    const nc=ph===1?0xff9a2e:0xff2a2a;e.col=nc;e.core.material.color.set(nc);e.g.children[1].material.color.set(nc);e.fg.material.color.set(nc);
    e.bmode=null;e.bt=2.2;e.cd=1.6;e.kv.set(0,0,0);
    const a=addEnemy('rusher',ep.clone());const b=addEnemy(ph===1?'rusher':'shooter',ep.clone());a.g.position.copy(ep).add(new THREE.Vector3(3,0,0));b.g.position.copy(ep).add(new THREE.Vector3(-3,0,0));}
  if(ph===2&&e.cd>1.25)e.cd=1.25;else if(ph===1&&e.cd>1.8)e.cd=1.8;
  if(state!=='play')return false;
  if(e.bmode==='wind'){e.bw-=dt;e.eye.scale.setScalar(1+Math.sin(t*45)*.5+(1-e.bw/e.bw0)*1.2);
    if(Math.random()<.8)emit(ep.x+(Math.random()-.5)*6,ep.y+(Math.random()-.5)*4,ep.z+(Math.random()-.5)*6,1,e.col,{spread:.2,life:.3,size:.45});
    if(e.bw<=0){e.eye.scale.setScalar(1);e.bmode=null;
      const n=ph===1?16:22;for(let k=0;k<n;k++){const a=k/n*6.283;eShot(ep,_rv.set(Math.cos(a),0,Math.sin(a)),11,10,e.col,1.4);}
      shock(ep,e.col,12,.7,Math.max(.15,ep.y-1));sfx.boom();shake=Math.max(shake,.6);
      if(ph===2)e.ring2=.45;e.bt=ph===2?3.4:4.8;}
    return true;}
  if(e.ring2>0){e.ring2-=dt;if(e.ring2<=0){const n=22;for(let k=0;k<n;k++){const a=(k+.5)/n*6.283;eShot(ep,_rv.set(Math.cos(a),0,Math.sin(a)),9,10,e.col,1.4);}shock(ep,e.col,10,.6,Math.max(.15,ep.y-1));}}
  if(e.bmode==='dash'){e.bw-=dt;
    if(e.bw>0){e.eye.scale.setScalar(1.4+Math.sin(t*50)*.4);if(!e.dd)e.dd=new THREE.Vector3();e.dd.copy(dirTo);if(Math.random()<.9)emit(ep.x,ep.y,ep.z,2,0xff3030,{spread:1,life:.25,size:.4});}
    else{e.eye.scale.setScalar(1);ep.addScaledVector(e.dd,30*dt);e.dashT-=dt;emit(ep.x,ep.y,ep.z,3,e.col,{spread:2,life:.4,size:.6});
      if(!e.hitDone&&dist<2.4*e.sc){e.hitDone=true;EXT.hurtTgt(16,ep,e);}
      if(e.dashT<=0){e.bmode=null;e.bt=3.4;}}
    return true;}
  e.bt-=dt;
  if(ph>=1&&e.bt<=0){e.alt=!e.alt;
    if(ph===2&&e.alt){e.bmode='dash';e.bw=.8;e.dashT=.55;e.hitDone=false;sfx.phase();}
    else{e.bmode='wind';e.bw0=e.bw=.95;tone('sine',150,700,.9,.12);}
    return true;}
  return false;
};
EXT.target=(ep,e)=>{if(EXT.p2on&&!P2.down&&H2&&P2.pos.distanceToSquared(ep)<P.pos.distanceToSquared(ep)){EXT.tg.copy(P2.pos);e._t2=true;}else{EXT.tg.copy(P.pos);e._t2=false;}return EXT.tg;};
EXT.hurtTgt=(d,from,e)=>{if(e&&e._t2&&EXT.p2on)hurtP2(d,from);else hurtPlayer(d,from);};
const _rv=new THREE.Vector3();

/* ---------- modes, waves, story ---------- */
const MODES={
 story:{n:'Story',d:'4 chapters, 4 Wardens, 4 stages. A short story between each chapter.'},
 survival:{n:'Survival',d:'Endless waves. Bosses every 5th wave. Beat your best score.'},
 rush:{n:'Boss Rush',d:'Fight every Warden in a row, each with 3 phases.'},
 train:{n:'Training',d:'A dummy, unlimited ki, any form. See your damage per second.'},
 pets:{n:'Pet Park',d:'No enemies. Feed, pat and play ball with cats, a bear, a raccoon, mice and fish.'},
 coop:{n:'Co-op',d:'Two players on one keyboard. Player 2 uses arrows, Enter . / ,'},
 online:{n:'Online co-op',d:'Play with a friend over the internet.'}
};
MODES.time={n:'Time Attack',d:'3 minutes on the clock. Every kill adds 2 seconds. Score as much as you can.'};
MODES.hard={n:'Hardcore',d:'Enemies hit twice as hard, no healing between waves and no Last Stand. More Power Stones drop.'};
MODES.swarm={n:'Swarm',d:'Huge waves of weak enemies. Use Ground Slam and your area moves.'};

const LORE={
 intro:['Denzell is nine years old and the bravest big brother in the valley.','The Obsidian Wardens came for the Ember Crystals that keep the valley alive. Nobody else stood up.','So he trained. Today, he fights.'],
 c1:['The first Warden crumbles into black glass.','But the Ember Crystals are pulling toward the mountain. Something under the Ember Volcano is calling the Wardens.'],
 c2:['The magma Warden is gone, and the heat finally fades.','Above the clouds, an old Sky Temple is waking up. Its lights are flickering. The Wardens are climbing it.'],
 c3:['The storm Warden falls and the clouds close in.','Night comes. The last Warden waits at the top of the world, and it is the strongest of all.'],
 end:['The Eclipse Warden shatters. The crystals glow warm again.','The valley is safe. Denzell grins. Everyone in the valley knows his name now.','THE END. You can keep fighting in Survival mode.'],
 rush:['Every Warden has fallen, one after another.','Nobody could say Denzell was small now.']
};
let pendingStory=null,storyCb=null,typeTimer=null;
function showStory(lines,cb,tag){EXT.storyOn=true;paused=true;storyCb=cb;let i=0;const el=$('#stTxt'),bt=$('#stNext');$('#stTag').textContent=tag||'STORY';$('#story').classList.add('on');
  const show=()=>{clearInterval(typeTimer);const txt=lines[i];let k=0;el.textContent='';bt.textContent='...';typeTimer=setInterval(()=>{k+=2;el.textContent=txt.slice(0,k);if(k>=txt.length){clearInterval(typeTimer);bt.textContent=i<lines.length-1?'Next':'Continue';}},28);};
  show();
  $('#story').onclick=()=>{if(bt.textContent==='...'){clearInterval(typeTimer);el.textContent=lines[i];bt.textContent=i<lines.length-1?'Next':'Continue';return;}
    if(i<lines.length-1){i++;show();}else{clearInterval(typeTimer);$('#story').classList.remove('on');EXT.storyOn=false;paused=false;const f=storyCb;storyCb=null;if(f)f();}};}
EXT.waveLabel=()=>{if(MODE==='pets')return'PET PARK';if(MODE==='train')return'TRAINING';if(MODE==='rush')return'BOSS '+(((wave-1)%4)+1)+' / 4';if(MODE==='story')return'CH '+(Math.floor(Math.max(0,wave-1)/5)+1)+' · WAVE '+(((Math.max(1,wave)-1)%5)+1);if(MODE==='coop')return'CO-OP · WAVE '+wave;if(MODE==='online')return'ONLINE · WAVE '+wave;return'WAVE '+wave;};
function spawnWave(){
  wave++;const list=[];let banner=null,sub='INCOMING',si=curStage,bossMul=1;
  if(MODE==='rush'){list.push('boss');const idx=(wave-1)%4;si=idx;bossMul=2.2+Math.floor((wave-1)/4)*1.2+idx*.5;banner='BOSS '+(idx+1);sub=STG[idx].boss.toUpperCase();}
  else if(MODE==='story'){const ch=Math.min(3,Math.floor((wave-1)/5)),lw=(wave-1)%5+1;si=ch;
    const n=Math.min(8,2+lw+ch);if(lw===5)list.push('boss');for(let i=0;i<n-(lw===5?2:0);i++)list.push(wave>=3&&Math.random()<.28+ch*.08?'rusher':'shooter');
    if(lw===1){banner=STG[ch].name.toUpperCase();sub='CHAPTER '+(ch+1);}else if(lw===5){banner='WARDEN WAVE';sub=STG[ch].boss.toUpperCase();}else{banner='WAVE '+lw;}}
  else if(MODE==='swarm'){const n=Math.min(24,8+wave*2);for(let i=0;i<n;i++)list.push(Math.random()<.55?'rusher':'shooter');banner='SWARM '+wave;sub='THEY KEEP COMING';}
  else{const n=Math.min(10,2+wave);if(wave%5===0)list.push('boss');for(let i=0;i<n-(wave%5===0?2:0);i++)list.push(wave>=3&&Math.random()<.4?'rusher':'shooter');
    if(wave>1&&(wave-1)%5===0&&(MODE==='survival'||MODE==='online'||MODE==='daily')){si=((wave-1)/5|0)%4;}
    banner=wave%5===0?'WARDEN WAVE':'WAVE '+wave;sub=wave%5===0?'A GIANT APPROACHES':'INCOMING';}
  if(si!==curStage)applyStage(si);
  list.forEach(tp=>{const e=addEnemy(tp);if(tp==='boss')setBoss(e,si,bossMul);});
  showBanner(banner,sub,tp1(list)?1.3:1);if(NET.on&&NET.host)NET.send('ban',{n:banner,s:sub});updHud();
}
const tp1=l=>l.includes('boss');
let lastCleared=-1;
function waveClear(){
  if(lastCleared===wave)return;lastCleared=wave;
  S.pts+=1;
  if(MODE==='online')NET.send('wc',{});
  if(MODE==='story'||MODE==='coop'||MODE==='online'){P.hp=Math.min(100,P.hp+20);if(EXT.p2on){P2.hp=Math.min(100,P2.hp+20);}}
  else if(MODE==='survival'||MODE==='swarm'||MODE==='time'||MODE==='daily')P.hp=Math.min(100,P.hp+10);
  else if(MODE==='rush'){P.hp=Math.min(100,P.hp+35);P.ki=Math.min(100,P.ki+30);}
  if(DF().n==='Easy')ach('easy');if(DF().n==='Hard'&&MODE!=='hard'&&txAdd('hw')>=3)ach('hardwave');
  if(R.waveDmg===0){R.cleanWaves++;if(R.cleanWaves>=3)ach('clean3');}R.waveDmg=0;
  if(wave>=5){ach('wave5');if(!R.healUsed)ach('pure');}if(wave>=10)ach('wave10');
  if(MODE==='coop'){R.coopWaves++;if(R.coopWaves>=3)ach('coop');}
  recordBest();save();toast('Wave cleared','+1 skill point');
}
function recordBest(){if(MODE==='train')return;const b=S.best[MODE]||(S.best[MODE]={score:0,wave:0,kills:0});if(score>b.score){b.score=score;b.newBest=true;}b.wave=Math.max(b.wave,wave);b.kills=Math.max(b.kills,kills);}
EXT.onKill=e=>{
  if(NET.on&&NET.host&&!e.dummy)NET.send('kill',{x:+e.g.position.x.toFixed(1),y:+e.g.position.y.toFixed(1),z:+e.g.position.z.toFixed(1),c:e.col,b:e.type==='boss'?1:0});
  S.tot.kills++;ach('first');addScorchAtEnemy(e);
  if(e.dummy)return;
  if(e.type==='boss'){S.tot.bosses++;S.pts+=3;R.bossKills++;ach('boss1');if(S.tot.bosses>=10)ach('boss10');EXT.slow(.9,.25);hs=Math.max(hs,.12);save();toast(e.name||'Warden defeated','+3 skill points');
    if(MODE==='story'){const ch=Math.floor((wave-1)/5);pendingStory=ch>=3?{lines:LORE.end,cb:()=>{ach('story');recordBest();save();victory('STORY COMPLETE');},tag:'EPILOGUE'}:{lines:LORE['c'+(ch+1)],cb:null,tag:'CHAPTER '+(ch+1)+' COMPLETE'};}
    else if(MODE==='rush'&&(wave-1)%4===3&&wave<=4){pendingStory={lines:LORE.rush,cb:()=>{ach('rush');recordBest();save();victory('BOSS RUSH COMPLETE');},tag:'CHAMPION'};}}
};
function addScorchAtEnemy(e){const p=e.g.position;if(p.y-terrainH(p.x,p.z)<5)addScorch(p.x,p.z,e.type==='boss'?4.5:1.8);}
function victory(title){
  if(state!=='play')return;paused=true;$('#over h2').textContent='VICTORY';$('#overT').textContent=title;
  $('#overStats').innerHTML=[['WAVE',wave],['KILLS',kills],['SCORE',score.toLocaleString()],['POINTS',S.pts]].map(([k,v])=>`<div><b>${v}</b><span>${k}</span></div>`).join('');
  $('#keepBtn').style.display='';sheet('#over');}
EXT.waveTick=dt=>{
  if(MODE==='pets')return;
  if(MODE==='train'){trainTick(dt);return;}
  if(EXT.isGuest)return;
  if(enemies.length===0){
    if(pendingStory){const p=pendingStory;pendingStory=null;if(wave>0)waveClear();showStory(p.lines,p.cb,p.tag);waveDelay=1.2;return;}
    waveDelay-=dt;if(waveDelay<=0){if(wave>0)waveClear();spawnWave();waveDelay=2.5;}}
};
