/* ===== ext12: quests, awards, modes, slam, pads & rings, emotes, title tips ===== */
const TX=()=>S.tx||(S.tx={});
function txAdd(k,n=1){const t=TX();t[k]=(t[k]||0)+n;return t[k];}

/* ---------- more awards ---------- */
ACH.push(
 {id:'stone50',n:'Stone Collector',d:'Collect 50 Power Stones in total'},
 {id:'stoneLv',n:'Fully Powered',d:'Max out one form in the Stones shop'},
 {id:'quest5',n:'Quest Hunter',d:'Finish 5 quests'},
 {id:'quest25',n:'Quest Legend',d:'Finish 25 quests'},
 {id:'slam3',n:'Earthshaker',d:'Hit 3 enemies with one Ground Slam'},
 {id:'rings10',n:'Ring Runner',d:'Fly through 10 star rings'},
 {id:'pad20',n:'Bounce House',d:'Use the jump pads 20 times'},
 {id:'time',n:'Beat the Clock',d:'Score 2000 in Time Attack'},
 {id:'hard5',n:'No Mercy',d:'Reach wave 5 in Hardcore'},
 {id:'swarm100',n:'Swarm Breaker',d:'Defeat 100 enemies in Swarm mode'},
 {id:'fish10',n:'Gone Fishing',d:'Catch 10 fish in Pet Park'},
 {id:'pat50',n:'Pet Whisperer',d:'Pat or feed pets 50 times'},
 {id:'perfect9',n:'Rhythm Master',d:'Land 9 perfect beats while charging'},
 {id:'swap',n:'Elemental Mixer',d:'Trigger 3 elemental combos'},
 {id:'laststand',n:'Never Give Up',d:'Survive with Last Stand'},
 {id:'easy',n:'Gentle Start',d:'Win a wave on Easy'},
 {id:'hardwave',n:'Brave Heart',d:'Clear 3 waves on Hard'},
 {id:'emote',n:'Friendly Fighter',d:'Send 5 emotes to a friend'},
 {id:'wave20',n:'Arena Legend',d:'Reach wave 20'},
 {id:'daily',n:'Daily Habit',d:'Finish all daily quests in one day'}
);

/* ---------- daily quests ---------- */
const QPOOL=[
 {k:'kills',n:'Defeat {n} enemies',a:[20,40,70],r:[3,5,8],g:'fight'},
 {k:'boss',n:'Defeat {n} Warden',a:[1,1,2],r:[5,6,10],g:'fight'},
 {k:'waves',n:'Reach {n} waves in a battle',a:[4,6,9],r:[3,5,8],g:'fight'},
 {k:'forms',n:'Transform {n} times',a:[2,3,5],r:[3,4,7],g:'fight'},
 {k:'stars',n:'Land {n} perfect beats',a:[3,6,9],r:[3,5,8],g:'fight'},
 {k:'stones',n:'Collect {n} Power Stones',a:[3,6,10],r:[2,4,6],g:'fight'},
 {k:'slam',n:'Hit {n} enemies with Ground Slam',a:[5,10,18],r:[3,5,8],g:'fight'},
 {k:'rings',n:'Fly through {n} star rings',a:[4,8,12],r:[2,4,6],g:'fight'},
 {k:'pads',n:'Use jump pads {n} times',a:[5,10,15],r:[2,3,5],g:'fight'},
 {k:'combo',n:'Reach a x{n} combo',a:[10,15,25],r:[3,5,8],g:'fight'},
 {k:'pet',n:'Pat or feed pets {n} times',a:[8,15,30],r:[2,4,6],g:'pet'},
 {k:'fish',n:'Catch {n} fish',a:[1,3,5],r:[2,4,6],g:'pet'},
 {k:'hearts',n:'Earn {n} hearts in Pet Park',a:[5,10,20],r:[2,4,6],g:'pet'},
 {k:'emotes',n:'Send {n} emotes online',a:[2,4,6],r:[1,2,3],g:'net'}
];
const dayKey=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();};
function rngSeed(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}return()=>{h+=0x6D2B79F5;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function qRoll(){const dk=dayKey();if(S.q&&S.q.day===dk&&S.q.list)return;const r=rngSeed('sd'+dk);
  const pick=(g,n)=>{const p=QPOOL.filter(q=>q.g===g).sort(()=>r()-.5);return p.slice(0,n);};
  const chosen=[...pick('fight',2),...pick('pet',1),...pick(r()<.5?'fight':'pet',1)];const seen=new Set();
  const list=[];for(const q of chosen){if(seen.has(q.k))continue;seen.add(q.k);const t=Math.min(2,Math.floor(r()*3));list.push({k:q.k,n:q.n.replace('{n}',q.a[t]),need:q.a[t],rw:q.r[t],have:0,done:false});}
  S.q={day:dk,list,bonus:false};save();}
function qAdd(k,n=1){qRoll();let ch=false;for(const q of S.q.list){if(q.k!==k||q.done)continue;q.have=Math.min(q.need,q.have+n);ch=true;qCheck(q);}if(ch)save();}
function qMax(k,v){qRoll();for(const q of S.q.list){if(q.k!==k||q.done)continue;if(v>q.have){q.have=Math.min(q.need,v);qCheck(q);}}}
function qCheck(q){if(q.done||q.have<q.need)return;q.done=true;S.stones=(S.stones|0)+q.rw;const c=txAdd('quests');toast('✅ Quest done','+'+q.rw+' 💎 · '+q.n);chime&&chime();
  if(c>=5)ach('quest5');if(c>=25)ach('quest25');
  if(S.q.list.every(x=>x.done)&&!S.q.bonus){S.q.bonus=true;S.stones+=5;ach('daily');setTimeout(()=>toast('🌟 All daily quests!','+5 💎 bonus'),2800);}
  save();}
document.body.insertAdjacentHTML('beforeend',`<div class="sheet" id="questSheet"><h2>Daily Quests</h2><div id="questInfo" class="note" style="text-align:left;margin:0 0 8px"></div><div id="questList"></div><button class="main" id="questClose" style="min-width:0">Back</button></div>`);
function questUI(){qRoll();const done=S.q.list.filter(q=>q.done).length;
  $('#questInfo').textContent=`New quests every day. ${done}/${S.q.list.length} done today. Finish them all for +5 💎 bonus. 💎 ${S.stones|0}`;
  $('#questList').innerHTML=S.q.list.map(q=>`<div class="qrow ${q.done?'ok':''}"><div><b>${q.done?'✅':'🎯'} ${q.n}</b><small>Reward: ${q.rw} 💎</small></div><div class="qbar"><i style="width:${q.have/q.need*100}%"></i><span>${q.have}/${q.need}</span></div></div>`).join('');}
$('#questClose').onclick=()=>{sheet(null);titleCycle=0;};
{const x=document.createElement('button');x.className='xClose';x.type='button';x.textContent='✕';x.setAttribute('aria-label','Close');x.addEventListener('click',e=>{e.stopPropagation();audio();$('#questClose').click();});['touchstart','pointerdown','mousedown'].forEach(ev=>x.addEventListener(ev,e=>e.stopPropagation(),{passive:true}));$('#questSheet').insertBefore(x,$('#questSheet').firstChild);}
['touchstart','pointerdown','mousedown'].forEach(ev=>$('#questSheet').addEventListener(ev,e=>e.stopPropagation(),{passive:true}));
$('#stBtn').insertAdjacentHTML('beforebegin','<button id="qBtn">Quests</button>');
$('#qBtn').onclick=()=>{audio();sheet('#questSheet');questUI();};
function qDot(){qRoll();const n=S.q.list.filter(q=>!q.done).length;$('#qBtn').textContent='Quests'+(n?' ('+n+')':' ✓');}qDot();
{const o=EXT.onKill;EXT.onKill=e=>{o(e);if(e.dummy)return;qAdd('kills');if(e.type==='boss')qAdd('boss');if(MODE==='swarm'&&txAdd('swarmK')>=100)ach('swarm100');if(MODE==='time')TA.t+=2;};}

/* ---------- new modes ---------- */
const TA={t:180,on:false};
document.body.insertAdjacentHTML('beforeend','<div id="taHud"></div>');
{const wl=EXT.waveLabel;EXT.waveLabel=()=>{if(MODE==='time'){const t=Math.max(0,TA.t|0);return'TIME '+((t/60)|0)+':'+String(t%60).padStart(2,'0');}if(MODE==='swarm')return'SWARM · WAVE '+wave;if(MODE==='hard')return'HARDCORE · WAVE '+wave;return wl();};}
{const b=EXT.begin;EXT.begin=()=>{b();TA.t=180;TA.on=MODE==='time';qRoll();};}

/* ---------- Ground Slam (V) ---------- */
const SL={on:false,cd:0,hit:0,prevG:true};
document.querySelector('.pad').insertAdjacentHTML('beforeend','<button id="bSlam">SLAM<br>(V)</button>');
{const b=$('#bSlam');b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();press.v=true;keys.v=true;try{b.setPointerCapture(e.pointerId);}catch(_){}});const rel=()=>{keys.v=false;};b.addEventListener('pointerup',rel);b.addEventListener('pointercancel',rel);b.addEventListener('contextmenu',e=>e.preventDefault());}
function slamLand(){const pw=power();let n=0;const pos=P.pos;
  shock(pos,FORMS[hero.form].color,9,.7);emit(pos.x,pos.y+.2,pos.z,70,FORMS[hero.form].color,{spread:8,up:3,life:.8,size:.3});shake=Math.max(shake,.9);tone('sawtooth',90,30,.5,.2);
  for(const e of enemies.slice()){const v=new THREE.Vector3().subVectors(e.g.position,pos).setY(0);const d=v.length();if(d<7.5+e.r){v.normalize();damageEnemy(e,(26+hero.form*4)*pw*(1-d/14),v,16);n++;}}
  if(n){qAdd('slam',n);if(n>=3)ach('slam3');}SL.cd=2.2;SL.on=false;}
function slamTick(dt){if(SL.cd>0)SL.cd-=dt;
  if(state!=='play'||MODE==='pets'||paused||cine){SL.on=false;SL.prevG=true;return;}
  if(press.v&&!P.onGround&&!SL.on&&SL.cd<=0&&P.pos.y-terrainH(P.pos.x,P.pos.z)>1.2){SL.on=true;P.flying=false;P.vel.y=-34;P.vel.x*=.3;P.vel.z*=.3;tone('sawtooth',400,80,.35,.14);}
  if(SL.on){P.vel.y=Math.min(P.vel.y,-30);P.inv=Math.max(P.inv,.15);emit(P.pos.x,P.pos.y+.8,P.pos.z,1,FORMS[hero.form].color,{spread:.4,life:.3,size:.22});
    if(P.onGround||P.pos.y-terrainH(P.pos.x,P.pos.z)<.25)slamLand();}}

/* ---------- jump pads & star rings ---------- */
const PADS=[],RINGS=[];const PADG=new THREE.Group();scene.add(PADG);
{const padGeo=new THREE.CylinderGeometry(1.5,1.7,.25,28),ringGeo=new THREE.TorusGeometry(1.1,.07,8,36);
 for(let i=0;i<4;i++){const a=i/4*6.283+.785,x=Math.cos(a)*15,z=Math.sin(a)*15;
  const m=new THREE.Mesh(padGeo,new THREE.MeshBasicMaterial({color:0x5ff0ff}));m.position.set(x,terrainH(x,z)+.15,z);
  const gl=new THREE.Mesh(new THREE.TorusGeometry(1.2,.05,8,32),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.7,blending:THREE.AdditiveBlending}));gl.rotation.x=Math.PI/2;gl.position.copy(m.position);gl.position.y+=.2;
  PADG.add(m,gl);PADS.push({m,gl,x,z,cd:0});}
 for(let i=0;i<6;i++){const m=new THREE.Mesh(ringGeo,new THREE.MeshBasicMaterial({color:0xffe14a,transparent:true,opacity:.9,blending:THREE.AdditiveBlending}));PADG.add(m);RINGS.push({m,t:0,x:0,y:0,z:0,live:false});}}
function ringPlace(r){const a=Math.random()*6.283,d=8+Math.random()*24;r.x=Math.cos(a)*d;r.z=Math.sin(a)*d;r.y=terrainH(r.x,r.z)+5+Math.random()*9;r.m.position.set(r.x,r.y,r.z);r.m.rotation.y=Math.random()*3;r.live=true;r.m.visible=true;r.t=0;}
let padCnt=0,ringCnt=0;
function padsTick(dt,T){const on=state==='play'&&MODE!=='pets'&&MODE!=='train'&&!PARKH;PADG.visible=on;if(!on)return;
  for(const p of PADS){p.cd-=dt;p.gl.scale.setScalar(1+Math.sin(T*5+p.x)*.12);p.gl.position.y=p.m.position.y+.2+(Math.sin(T*3+p.z)*.5+.5)*.3;
    if(p.cd<=0&&Math.hypot(P.pos.x-p.x,P.pos.z-p.z)<1.6&&P.pos.y-terrainH(p.x,p.z)<1.1&&!SL.on){p.cd=.8;P.vel.y=19;P.onGround=false;P.flying=false;tone('sine',300,900,.3,.14);emit(p.x,p.m.position.y+.3,p.z,26,0x5ff0ff,{spread:2,up:6,life:.6,size:.28});
      qAdd('pads');if(txAdd('pads')>=20)ach('pad20');}}
  for(const r of RINGS){if(!r.live){r.t+=dt;if(r.t>4+Math.random()*3)ringPlace(r);else r.m.visible=false;continue;}
    r.m.rotation.y+=dt*1.4;r.m.scale.setScalar(1+Math.sin(T*4+r.x)*.06);
    if(Math.hypot(P.pos.x-r.x,P.pos.y+1-r.y,P.pos.z-r.z)<1.9){r.live=false;r.t=0;r.m.visible=false;P.ki=Math.min(100,P.ki+18);score+=75;tone('sine',700,1500,.2,.14);emit(r.x,r.y,r.z,34,0xffe14a,{spread:4,life:.7,size:.3});
      qAdd('rings');if(txAdd('rings')>=10)ach('rings10');if(typeof updHud==='function')updHud();}}}
for(const r of RINGS)ringPlace(r);

/* ---------- online emotes ---------- */
const EMJ=['👍','😂','⚡','❤️','😮','👏'];
document.body.insertAdjacentHTML('beforeend','<div id="emoBar">'+EMJ.map((e,i)=>`<button data-i="${i}">${e}</button>`).join('')+'</div><div id="emoShow"></div>');
function emoShow(who,i){const el=$('#emoShow');el.textContent=who+': '+EMJ[i];el.classList.remove('go');void el.offsetWidth;el.classList.add('go');}
$('#emoBar').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!NET.on)return;const i=+b.dataset.i;emoShow(myNick()||'You',i);NET.send('em',{i,n:myNick()||(NETC.names&&NETC.names[NETC.room&&myPeer()])||''});qAdd('emotes');if(txAdd('emo')>=5)ach('emote');});
['touchstart','pointerdown','mousedown'].forEach(ev=>$('#emoBar').addEventListener(ev,e=>e.stopPropagation(),{passive:true}));
Object.assign(NETH,{em:(d,m)=>{const i=d.i|0;if(i<0||i>=EMJ.length)return;emoShow((d.n||'Friend').toString().slice(0,14),i);}});

/* ---------- title tips ---------- */
const TIPS=['Hold T when rage is full and tap on the beat for stars.','Press V in the air for a Ground Slam.','Step on the glowing pads to jump high.','Fly through gold rings to refill ki.','Z swaps forms to make elemental combos.','Finish daily quests for Power Stones.','Hardcore mode drops extra Power Stones.','Try Swarm mode with Ground Slam.','Pet your friends in Pet Park to earn hearts.','Hearts unlock new wardrobe items.','Press X to fuse with a friend online.'];
document.querySelector('#title .form-tag').insertAdjacentHTML('afterend','<div id="tipLine"></div>');
let tipI=(Math.random()*TIPS.length)|0;$('#tipLine').textContent='💡 '+TIPS[tipI];setInterval(()=>{tipI=(tipI+1)%TIPS.length;$('#tipLine').textContent='💡 '+TIPS[tipI];},5200);

/* ---------- tick ---------- */
let lastWaveQ=0,okLast=0;
const x12=EXT.tick;EXT.tick=(dt,T)=>{x12(dt,T);
  const play=state==='play'&&!paused;
  document.body.classList.toggle('online',!!(NET.on&&!NET.pk));document.body.classList.toggle('chatOn',!!NET.on);
  slamTick(dt);padsTick(dt,T);
  if(MODE==='time'&&play&&!cine){TA.t-=dt;$('#taHud').textContent=EXT.waveLabel();$('#taHud').classList.toggle('low',TA.t<20);
    if(TA.t<=0){TA.t=0;if(score>=2000)ach('time');recordBest();save();victory('TIME UP · SCORE '+score.toLocaleString());}}
  else $('#taHud').textContent='';
  if(play&&MODE!=='pets'&&MODE!=='train'){
    if(wave>lastWaveQ&&wave>0){if(lastWaveQ>0)qMax('waves',wave-1);}lastWaveQ=wave;
    if(wave>=20)ach('wave20');if(MODE==='hard'&&wave>=5)ach('hard5');
    if(P.combo>0&&typeof comboN==='number'&&comboN>0)qMax('combo',comboN);}
  if(state!=='play')lastWaveQ=0;
};
/* quest hooks from other parts */
{const fa=XF.after;XF.after=nf=>{fa(nf);qAdd('forms');};}
if(window.__TEST)window._X12={qRoll,qAdd,qCheck,TA,SL,PADS,RINGS,slamLand,TX};
/* controls sheet: new keys */
{const tb=document.querySelector('#ctrlSheet .keys tbody');if(tb){const rows=[['T (hold)','Power up when rage is full. Tap J / K / L / Space on the beat for stars'],['Z','Swap to another form you have reached (elemental combos)'],['X','Fuse with a friend online'],['V (in air)','Ground Slam: crash down and shock nearby enemies'],['Glowing pads','Step on them to jump high. Gold rings refill ki']];
  for(const [k,v] of rows){if(tb.textContent.includes(k))continue;const tr=document.createElement('tr');tr.innerHTML='<td>'+k+'</td><td>'+v+'</td>';tb.appendChild(tr);}}}
