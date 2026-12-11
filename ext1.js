/* =====================================================================
   EXT: audio, hit effects, save data, achievements, upgrades
   ===================================================================== */
const EXT={rdt:.016,p2on:false,lock:null,spin:0,storyOn:false,tg:new THREE.Vector3(),upg:{pow:1,spd:1,kiR:1,heal:1}};
let SLOT=1;try{SLOT=Math.max(1,Math.min(3,+localStorage.getItem('sd_slot')||1));}catch(e){}
const SK='superDenzell_save_v1'+(SLOT>1?'_s'+SLOT:'');
if(CINES.length<9)CINES.push(CINES[6],CINES[6]);
const S={best:{},tot:{kills:0,games:0,bosses:0,dodges:0,dmg:0},pts:0,upg:{pow:0,spd:0,kiR:0,heal:0},ach:{},set:{mus:.6,sfx:.9,ts:1,pos:{},gfx:'auto'},mode:'story',stage:0,char:'denzell',diff:'normal',stones:0,formLv:{},q:{},tx:{},cust:{name:'Friend'}};
(function(){try{const j=JSON.parse(localStorage.getItem(SK)||'{}');for(const k in j){if(j[k]&&typeof j[k]==='object'&&!Array.isArray(j[k])&&S[k]&&typeof S[k]==='object')Object.assign(S[k],j[k]);else S[k]=j[k];}}catch(e){}})();
if(!S.introSeen&&S.tot&&S.tot.games>0)S.introSeen=true; // saves from before slots count as played
const save=()=>{try{localStorage.setItem(SK,JSON.stringify(S));}catch(e){}};
let CH=CHARS[S.char]||CHARS.denzell;
let MODE=S.mode;
const NET={on:false,host:false,playing:false,lobby:false,code:'',room:null,rid:null,acc:{},stage:0,eid:0,send(){},leave(){}};
EXT.isGuest=false;EXT.ko=0;EXT.netHit=null;EXT.netKO=()=>false;EXT.netBolt=()=>{};EXT.beamHit=(e,d)=>{e.hp-=d;};
const R={dmg:0,healUsed:false,waveDmg:0,cleanWaves:0,spirit:0,coopWaves:0,bossKills:0};
function applyUpg(){EXT.upg.pow=(1+S.upg.pow*.06)*CH.pow;EXT.upg.spd=(1+S.upg.spd*.03)*CH.spd;EXT.upg.kiR=1+S.upg.kiR*.1;EXT.upg.heal=1+S.upg.heal*.12;}
applyUpg();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const wrapA=d=>Math.atan2(Math.sin(d),Math.cos(d));

/* ---------- audio: mixer, richer sound effects, procedural battle music ---------- */
let BUS=null,NB=null,duck=1,duckT=1;
function bus(){if(!AC)return null;if(BUS)return BUS;
  const comp=AC.createDynamicsCompressor();comp.threshold.value=-16;comp.knee.value=18;comp.ratio.value=5;comp.connect(AC.destination);
  const mg=AC.createGain(),sg=AC.createGain();mg.connect(comp);sg.connect(comp);BUS={mg,sg,comp};setVols();return BUS;}
function setVols(){if(!BUS)return;BUS.mg.gain.value=S.set.mus*.5*duck;BUS.sg.gain.value=S.set.sfx;}
EXT.sfxBus=()=>{const b=bus();return b?b.sg:AC.destination;};
const noiseBuf=()=>NB||(NB=(()=>{const b=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b;})());
const mtof=m=>440*Math.pow(2,(m-69)/12);
function mnote(type,f,t,dur,vol,fc,att=.006){const o=AC.createOscillator(),g=AC.createGain(),fl=AC.createBiquadFilter();o.type=type;o.frequency.value=f;fl.type='lowpass';fl.frequency.value=fc;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(fl);fl.connect(g);g.connect(BUS.mg);o.start(t);o.stop(t+dur+.05);}
function mnoise(t,dur,vol,ftype,f){const s=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noiseBuf();fl.type=ftype;fl.frequency.value=f;
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(fl);fl.connect(g);g.connect(BUS.mg);s.start(t,Math.random()*.4);s.stop(t+dur+.02);}
function mkick(t,v){const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(160,t);o.frequency.exponentialRampToValueAtTime(38,t+.13);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.26);o.connect(g);g.connect(BUS.mg);o.start(t);o.stop(t+.3);}
const MU={run:false,step:0,next:0,bar:0,int:.1,tgt:.1};
const ROOTS=[45,41,48,43],TRI=[[0,3,7],[0,4,7],[0,4,7],[0,4,7]];
function mstep(s,t){
  const I=MU.int,bar=MU.bar&3,root=ROOTS[bar],ch=TRI[bar];
  if(s===0){for(let k=0;k<3;k++){const o=AC.createOscillator(),g=AC.createGain(),fl=AC.createBiquadFilter();o.type='sawtooth';o.frequency.value=mtof(root+12+ch[k]);o.detune.value=(k-1)*9;fl.type='lowpass';fl.frequency.value=520+I*500;
      const len=60/(96+I*44)*4;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05,t+len*.35);g.gain.linearRampToValueAtTime(0,t+len);o.connect(fl);fl.connect(g);g.connect(BUS.mg);o.start(t);o.stop(t+len+.05);}}
  if(I<.3){if(s%4===0)mnote('sine',mtof(root+24+ch[(s>>2)%3]),t,.9,.07,3000,.01);return;}
  if(s%4===0&&(I>.6||s===0||s===8))mkick(t,.5);
  if(I>.78&&(s===10||s===14))mkick(t,.32);
  if(s===4||s===12)mnoise(t,.16,.2,'bandpass',1800);
  if(I>.45&&s%4===2)mnoise(t,.05,.07,'highpass',7000);
  if(I>.7&&s%2===1)mnoise(t,.03,.04,'highpass',8000);
  if(s%2===0||(I>.7&&s===7)){const oct=(s===6||s===14)?12:0;mnote('sawtooth',mtof(root+oct),t,.2,.17,380+I*420,.004);}
  if(I>.55){const seq=[0,1,2,1,2,1,0,2];const n=ch[seq[(s>>1)&7]%3]+(s%4===3?12:0);mnote('square',mtof(root+36+n),t,.13,.045,2400+I*1800,.003);}
}
function sched(){if(!AC||AC.state!=='running'||!BUS)return;if(MU.next<AC.currentTime-.4)MU.next=AC.currentTime+.05;
  while(MU.next<AC.currentTime+.2){mstep(MU.step,MU.next);MU.next+=60/(96+MU.int*44)/4;MU.step=(MU.step+1)&15;if(!MU.step)MU.bar++;}}
function musicTick(dt){
  if(!MU.run&&AC&&bus()){MU.run=true;MU.next=AC.currentTime+.15;setInterval(sched,40);}
  let v=.12;
  if(state==='over')v=0;else if(cine)v=.14;else if(state==='play'){v=MODE==='train'?.35:.42;if(enemies.some(e=>e.type==='boss'))v=.82;else v+=Math.min(.25,P.rage/420+enemies.length*.02);}
  MU.int+=(v-MU.int)*Math.min(1,dt*.7);
  duckT=(paused||EXT.storyOn)?.35:(state==='over'?.25:1);
  if(Math.abs(duckT-duck)>.01){duck+=(duckT-duck)*Math.min(1,dt*3);if(BUS)BUS.mg.gain.value=S.set.mus*.5*duck;}
}
function chime(){if(!AC)return;[0,4,7,12].forEach((n,i)=>setTimeout(()=>tone('sine',mtof(76+n),mtof(76+n),.35,.12),i*90));}
Object.assign(sfx,{
  punch(){tone(0,1500,180,.1,.4,true);tone('sine',190,48,.15,.38);tone('triangle',560,150,.07,.1);},
  hit(){tone('triangle',340,80,.16,.16);tone(0,2200,300,.07,.14,true);},
  hurt(){tone('sawtooth',220,60,.24,.14);tone(0,900,120,.12,.25,true);},
  boom(){tone(0,1400,50,.7,.45,true);tone('sine',90,30,.6,.4);},
  dash(){tone(0,350,6500,.2,.22,true);tone('sine',300,700,.12,.06);},
  special(){tone('sawtooth',80,520,.5,.12);tone(0,300,7000,.45,.2,true);tone('sine',120,60,.5,.3);},
  perfect(){tone('sine',880,880,.18,.15);setTimeout(()=>tone('sine',1320,1320,.3,.15),90);},
  phase(){tone('sawtooth',60,30,1.1,.2);tone(0,200,3000,.9,.3,true);tone('sine',70,35,1.2,.4);},
  thunder(){tone(0,380,40,1.8,.5,true);tone('sine',60,30,1.4,.3);},
  spirit(p){tone('sine',160+p*160,200+p*200,.2,.07);}
});
addEventListener('pointerdown',()=>audio(),{capture:true});
addEventListener('keydown',()=>audio(),{capture:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&AC&&AC.state==='running')AC.suspend().catch(()=>{});else audio();});

/* ---------- hit-stop, slow motion, scorch marks ---------- */
let hs=0,slow=0,slowF=1;
EXT.tsMul=()=>{const d=EXT.rdt;let m=1;if(hs>0){hs-=d;m=.03;}if(slow>0){slow-=d;m=Math.min(m,slowF);}return m;};
EXT.slow=(t,f)=>{slow=Math.max(slow,t);slowF=f;};
EXT.hit=(e,d)=>{if(d>45){hs=Math.max(hs,.07);shock(e.g.position,FORMS[hero.form].color,5,.35,Math.max(.15,e.g.position.y-.8));}else if(d>26)hs=Math.max(hs,.05);else if(d>12)hs=Math.max(hs,.028);
  if(d>20)shake=Math.max(shake,.25);};
const scorch=[],scGeo=new THREE.CircleGeometry(1,28);
function addScorch(x,z,r){if(Math.hypot(x,z)>WALL_R-4)return;const y=terrainH(x,z);
  for(const [dx,dz] of [[r,0],[-r,0],[0,r],[0,-r]])if(Math.abs(terrainH(x+dx,z+dz)-y)>r*.5)return;
  if(Math.abs(y-.32)>.05&&Math.hypot(x,z)<15.2*AR+.5)return;
  const m=new THREE.Mesh(scGeo,new THREE.MeshBasicMaterial({color:0x040201,transparent:true,opacity:.6,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));
  m.rotation.x=-Math.PI/2;m.rotation.z=Math.random()*6;m.position.set(x,y+.04,z);m.scale.setScalar(r);scene.add(m);scorch.push({m,t:0,r});
  if(scorch.length>36){const o=scorch.shift();scene.remove(o.m);o.m.material.dispose();}}
function scorchTick(dt){for(let i=scorch.length-1;i>=0;i--){const o=scorch[i];o.t+=dt;o.m.material.opacity=.6*clamp(1-o.t/28,0,1)*Math.min(1,o.t*4);o.m.scale.setScalar(o.r*(.6+Math.min(1,o.t*5)*.4));if(o.t>28){scene.remove(o.m);o.m.material.dispose();scorch.splice(i,1);}}}
function clearScorch(){for(const o of scorch){scene.remove(o.m);o.m.material.dispose();}scorch.length=0;}

/* ---------- toast + achievements ---------- */
const ACH=[
 {id:'first',n:'First Blood',d:'Defeat your first enemy'},
 {id:'combo10',n:'Combo Kid',d:'Reach a x10 combo'},
 {id:'combo25',n:'Combo Master',d:'Reach a x25 combo'},
 {id:'wave5',n:'Getting Warm',d:'Reach wave 5'},
 {id:'wave10',n:'Arena Veteran',d:'Reach wave 10'},
 {id:'boss1',n:'Warden Slayer',d:'Defeat a Warden boss'},
 {id:'boss10',n:'Warden Hunter',d:'Defeat 10 Wardens in total'},
 {id:'clean3',n:'Untouchable',d:'Clear 3 waves in one run without taking damage'},
 {id:'sd3',n:'Rising Power',d:'Reach Super Denzell 3'},
 {id:'true5',n:'True Power',d:'Reach True Super Denzell 5'},
 {id:'dodge5',n:'Too Slow',d:'Do 5 perfect dodges in total'},
 {id:'spirit3',n:'Spirit Breaker',d:'Hit 3 enemies with one Spirit Bomb'},
 {id:'pure',n:'Pure Fighter',d:'Reach wave 5 without healing'},
 {id:'story',n:'Friend of the Valley',d:'Finish Story mode'},
 {id:'rush',n:'Boss Crusher',d:'Finish Boss Rush'},
 {id:'coop',n:'Better Together',d:'Clear 3 waves in Co-op'},
 {id:'train',n:'Dedicated',d:'Deal 5000 damage in Training'}
];
let toastQ=[],toastBusy=false;
let MUTE=false;const MUTEQ=[];
function toast(t,s){if(MUTE){MUTEQ.push([t,s]);return;}toastQ.push([t,s]);if(!toastBusy)nextToast();}
function nextToast(){const q=toastQ.shift();if(!q){toastBusy=false;return;}toastBusy=true;const el=$('#toast');el.innerHTML='<b>'+q[0]+'</b><small>'+q[1]+'</small>';el.classList.add('on');setTimeout(()=>{el.classList.remove('on');setTimeout(nextToast,350);},2600);}
function ach(id){if(S.ach[id])return;S.ach[id]=1;const a=ACH.find(x=>x.id===id);if(!a)return;save();toast('🏆 '+a.n,a.d);chime();}
function label(t){if(MUTE){MUTEQ.push([t,'']);return;}const el=$('#mvName');el.textContent=t;el.classList.remove('go');void el.offsetWidth;el.classList.add('go');}
EXT.onHurt=d=>{R.dmg+=d;R.waveDmg+=d;};
