/* EXT33: CHAOS MODE (random fight mutators) + HIDE & SEEK (lobby) */
var CHA=CHA||{};Object.assign(CHA,{cur:null,t:0,next:15,left:0,dm:1,hm:1,dur:20});
const CHM=[
 {e:'🌙',n:'MOON GRAVITY',d:'Jump high, fall slow',on(){GRAV=.25;},off(){GRAV=1;}},
 {e:'🐌',n:'SLOW-MO',d:'Everything slows down',ts:.6},
 {e:'⚡',n:'TURBO',d:'Everything is fast!',ts:1.45},
 {e:'💥',n:'DOUBLE DAMAGE',d:'Everyone hits twice as hard',on(){CHA.dm=2;CHA.hm=2;},off(){CHA.dm=CHA.hm=1;}},
 {e:'🍬',n:'GLASS CANNON',d:'You hit 3x harder, but take 3x',on(){CHA.dm=3;CHA.hm=3;},off(){CHA.dm=CHA.hm=1;}},
 {e:'🦘',n:'BOUNCY FLOOR',d:'You cannot stop bouncing'},
 {e:'🔋',n:'KI OVERLOAD',d:'Infinite ki — spam everything'},
 {e:'🌀',n:'DIZZY',d:'The whole world is spinning'},
 {e:'🪩',n:'DISCO',d:'Colors go wild'}];
{const f=damageEnemy;damageEnemy=function(){const a=[...arguments];if(typeof a[1]==='number')a[1]*=CHA.dm;return f.apply(this,a);};}
{const f=hurtPlayer;hurtPlayer=function(){const a=[...arguments];if(typeof a[0]==='number')a[0]*=CHA.hm;return f.apply(this,a);};}
function chOn(){return S.set.chaos!==false;}
function chPlayOK(){return state==='play'&&!LOB.on&&!(typeof MOON!=='undefined'&&MOON.on)&&!PET.on&&!(typeof cine!=='undefined'&&cine);}
function chStart(i,d){chEnd();const m=CHM[i];if(!m)return;CHA.cur=m;CHA.left=d||CHA.dur;CHA.dur=d||CHA.dur;m.on&&m.on();
  try{showBanner('CHAOS: '+m.n,m.e+' '+m.d,1.8);}catch(e){}try{tone('sawtooth',200,700,.4,.1);}catch(e){}chChip();}
function chEnd(){const m=CHA.cur;if(!m)return;m.off&&m.off();if(m.ts&&Math.abs(timeScale-m.ts)<.02)timeScale=1;CHA.cur=null;
  const cv=renderer.domElement;cv.style.transform='';cv.style.filter='';chChip();}
function chChip(){let c=$('#chaosChip');if(!c){c=document.createElement('div');c.id='chaosChip';c.innerHTML='<b></b><i><u></u></i>';document.body.appendChild(c);}
  if(!CHA.cur){c.style.display='none';return;}c.style.display='block';c.firstChild.textContent=CHA.cur.e+' '+CHA.cur.n;}
{const xt=EXT.tick;EXT.tick=(dt,T)=>{xt(dt,T);
  if(!chPlayOK()){if(CHA.cur)chEnd();CHA.t=0;CHA.next=15;return;}
  const rd=Math.min(.05,dt/(timeScale||1));
  if(CHA.cur){const m=CHA.cur;CHA.left-=rd;
    if(m.ts&&Math.abs(timeScale-1)<.01)timeScale=m.ts;
    if(m.e==='🦘'&&P.onGround&&!P.act){P.vel.y=13;P.onGround=false;}
    if(m.e==='🔋')P.ki=100;
    if(m.e==='🌀'){renderer.domElement.style.transform='rotate('+(Math.sin(T*1.6)*7)+'deg) scale(1.12)';}
    if(m.e==='🪩'){renderer.domElement.style.filter='hue-rotate('+((T*120)%360)+'deg) saturate(1.5)';}
    const u=$('#chaosChip u');if(u)u.style.width=Math.max(0,CHA.left/CHA.dur*100)+'%';
    if(CHA.left<=0){chEnd();CHA.t=0;CHA.next=20+Math.random()*14;}
  }else if(chOn()&&!(NET.on&&!NET.host)){CHA.t+=rd;if(CHA.t>=CHA.next&&enemies.length>0){const i=(Math.random()*CHM.length)|0;if(NET.on&&NET.host)NET.send('mut',{i,d:20});chStart(i,20);}}
};}
Object.assign(NETH,{mut:(d)=>{if(chOn()||true)chStart(d.i|0,d.d||20);}});
{const b=document.createElement('button');b.id='chaosBtn';($('#mgrid')||$('#menu')).appendChild(b);
 const lab=()=>{b.textContent='🎲 Chaos: '+(chOn()?'ON':'OFF');};lab();b.onclick=()=>{S.set.chaos=!chOn();save();lab();toast('Chaos mode '+(chOn()?'ON':'OFF'),chOn()?'Random mutators every ~30s in fights':'Fights are normal');};}
{const ll=gameOver;gameOver=function(){chEnd();return ll.apply(this,arguments);};}
/* ================= HIDE & SEEK ================= */
const HS={mode:null,t:0,hiders:[],found:0,fox:null,pp:null,chip:null,still:0,lastP:null,wp:null,wpT:0};
function hsRand(n){return Math.random()*n;}
function hsSpot(){for(let k=0;k<300;k++){const a=hsRand(6.283),r=18+hsRand(95),x=Math.cos(a)*r,z=Math.sin(a)*r;
  if(Math.abs(x-lcx(z))<LHW+4)continue;if(Math.abs(z)<8&&Math.abs(x)<30)continue;if(lobbyH(x,z)<LWL+.3)continue;if(!aniOk({water:false,R:1},x,z))continue;return[x,z];}return null;}
function hsProp(k){const g=new THREE.Group();let m;
  if(k===0){m=new THREE.Mesh(new THREE.DodecahedronGeometry(.8,0),new THREE.MeshStandardMaterial({color:0x8a8e98,roughness:1,flatShading:true}));m.position.y=.5;m.scale.y=.75;}
  else if(k===1){m=new THREE.Mesh(new THREE.IcosahedronGeometry(.8,1),new THREE.MeshStandardMaterial({color:0x3f9a42,roughness:1,flatShading:true}));m.position.y=.6;}
  else if(k===2){m=new THREE.Mesh(new THREE.CylinderGeometry(.5,.55,1.1,12),new THREE.MeshStandardMaterial({color:0x8a5a2a,roughness:.9}));m.position.y=.55;}
  else{m=new THREE.Mesh(new THREE.SphereGeometry(.7,14,10),new THREE.MeshStandardMaterial({color:0xf5d542,roughness:.8}));m.position.y=.6;m.scale.y=.85;const b=new THREE.Mesh(new THREE.ConeGeometry(.16,.3,6),new THREE.MeshStandardMaterial({color:0xff8a1f}));b.rotation.x=1.57;b.position.set(0,.65,.7);g.add(b);}
  g.add(m);return g;}
function hsChip(t){if(!HS.chip){const d=document.createElement('div');d.id='hsChip';document.body.appendChild(d);HS.chip=d;}HS.chip.style.display=t?'block':'none';if(t)HS.chip.textContent=t;}
function hsSheet(){lobSheet('🙈 Hide & Seek','<div class="fr"><b>🔍 I\'ll seek</b><i>Find 6 sneaky Pips disguised as rocks, bushes, barrels and ducks. 100 seconds. Press G next to one to catch it!</i><button class="hb" data-m="seek" style="width:auto;margin:0;padding:0 12px">Play</button></div><div class="fr"><b>🥷 I\'ll hide</b><i>You become a prop! A big fox hunts you. Stand still to stay hidden. Survive 60 seconds — a second fox joins halfway.</i><button class="hb" data-m="hide" style="width:auto;margin:0;padding:0 12px">Play</button></div>');
  document.querySelectorAll('.hb').forEach(b=>b.onclick=()=>{$('#lobSheet').style.display='none';b.dataset.m==='seek'?hsSeek():hsHide();});}
function hsClear(){for(const h of HS.hiders)LOB.g.remove(h.g);HS.hiders=[];for(const f of HS.foxes||[])LOB.g.remove(f.g);HS.foxes=[];HS.fox=null;if(HS.pp){LOB.g.remove(HS.pp);HS.pp=null;}hero.root.visible=true;}
function hsSeek(){if(HS.mode)return;hsClear();HS.mode='seek';HS.t=100;HS.found=0;
  for(let i=0;i<6;i++){const p=hsSpot();if(!p)continue;const y=lobbyH(p[0],p[1]),g=hsProp(i%4);g.position.set(p[0],y,p[1]);g.rotation.y=hsRand(6);LOB.g.add(g);
    const h={g,x:p[0],z:p[1],found:false,w:hsRand(4)};HS.hiders.push(h);
    laAdd({x:h.x,z:h.z,r:3.3,label:'🙈 Found you!',show:()=>HS.mode==='seek'&&!h.found,fn:()=>hsFound(h)});}
  LA.busy=null;toast('🔍 Seek!','Find the 6 Pips — they wiggle sometimes');lobBig('🔍 GO!',1200);try{tone('square',500,800,.2,.1);}catch(e){}}
function hsFound(h){if(h.found)return;h.found=true;HS.found++;emit(h.x,lobbyH(h.x,h.z)+.8,h.z,36,0xffe27a,{spread:3,up:3,life:.9,size:.25});try{tone('sine',700+HS.found*120,1500,.18,.1);}catch(e){}
  LOB.g.remove(h.g);
  // reveal the pip: a little round creature that waves goodbye
  const pip=new THREE.Mesh(new THREE.SphereGeometry(.45,14,10),new THREE.MeshStandardMaterial({color:0xff9ac8,roughness:.6}));pip.position.set(h.x,lobbyH(h.x,h.z)+.5,h.z);LOB.g.add(pip);
  for(const s of[-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.08,8,6),new THREE.MeshBasicMaterial({color:0x111111}));e.position.set(s*.16,.1,.38);pip.add(e);}
  h.pip=pip;h.pt=0;toast('✅ Found '+HS.found+'/6','');if(HS.found>=6)hsEnd(true);}
function hsHide(){if(HS.mode)return;hsClear();HS.mode='hide';HS.t=60;HS.foxes=[];
  const g=hsProp((Math.random()*3)|0);g.position.copy(P.pos);LOB.g.add(g);HS.pp=g;
  const fx=aniFox();fx.g.scale.setScalar(1.5);let p=hsSpot()||[P.pos.x+30,P.pos.z];
  for(let k=0;k<30;k++){const q=hsSpot();if(q&&Math.hypot(q[0]-P.pos.x,q[1]-P.pos.z)>35){p=q;break;}}
  fx.g.position.set(p[0],lobbyH(p[0],p[1]),p[1]);LOB.g.add(fx.g);fx.wp=null;fx.wpT=0;HS.foxes=[fx];HS.fox=fx;HS.lastP=P.pos.clone();HS.still=0;
  LA.busy={label:'🥷 Hiding… stay still!  (G to quit)',onG:()=>hsEnd(false,true),tick:()=>{}};
  toast('🥷 Hide!','You are a prop. Stand still when the fox is near.');lobBig('🥷 HIDE!',1200);}
function hsEnd(win,quit){const m=HS.mode;if(!m)return;HS.mode=null;hsChip('');
  if(m==='hide'){LA.busy=null;}
  if(m==='seek'){const g=lobReward(HS.found+(win?3:0),'hs',12);lobBig(win?'🎉 ALL FOUND!':'⏰ '+HS.found+'/6 found',2200);toast(win?'You found them all!':'Time up',g?'+'+g+' 💎':'(daily gem limit reached)');}
  else if(!quit){if(win){const g=lobReward(4,'hs',12);lobBig('🏆 YOU SURVIVED!',2200);toast('The fox never found you',g?'+'+g+' 💎':'(daily gem limit reached)');}
    else{lobBig('😱 CAUGHT!',2200);toast('The fox spotted you','Try standing still next time');}}
  const keep=HS.hiders.filter(h=>h.pip);hsClearKeepPips();}
function hsClearKeepPips(){for(const h of HS.hiders){if(!h.found)LOB.g.remove(h.g);else if(h.pip){const pp=h.pip;setTimeout(()=>LOB.g.remove(pp),1800);}}HS.hiders=[];for(const f of HS.foxes||[])LOB.g.remove(f.g);HS.foxes=[];HS.fox=null;if(HS.pp){LOB.g.remove(HS.pp);HS.pp=null;}hero.root.visible=true;}
function hsTick(dt,T){
  if(!HS.mode)return;HS.t-=dt;
  if(HS.mode==='seek'){let best=1e9;for(const h of HS.hiders){if(h.found){if(h.pip){h.pt+=dt;h.pip.position.y+=dt*(h.pt<.6?0:3);h.pip.scale.setScalar(Math.max(.01,1-Math.max(0,h.pt-1)*1.1));h.pip.rotation.y+=dt*8;}continue;}
      const d=Math.hypot(P.pos.x-h.x,P.pos.z-h.z);if(d<best)best=d;h.w-=dt;if(h.w<0){h.w=3+hsRand(3);h.wig=.6;}
      if(h.wig>0){h.wig-=dt;const s=1+Math.sin(h.wig*30)*.07;h.g.scale.set(s,1/s,s);}else h.g.scale.set(1,1,1);}
    const t=Math.ceil(Math.max(0,HS.t)),hot=best<12?'🔥 Hot':best<30?'🌡 Warm':'❄ Cold';
    hsChip('🔍 '+HS.found+'/6  ·  '+t+'s  ·  '+hot);if(HS.t<=0)hsEnd(false);return;}
  // hide mode
  const pp=HS.pp;if(!HS.foxes||!HS.foxes.length||!pp)return;hero.root.visible=false;pp.position.set(P.pos.x,Math.max(lobbyH(P.pos.x,P.pos.z),P.pos.y),P.pos.z);pp.rotation.y=P.face||0;
  const mv=Math.hypot(P.pos.x-HS.lastP.x,P.pos.z-HS.lastP.z)/Math.max(dt,.001);HS.lastP.copy(P.pos);
  const moving=mv>1.0||!P.onGround;if(moving)HS.still=0;else HS.still+=dt;
  if(HS.t<40&&HS.foxes.length<2){const fx2=aniFox();fx2.g.scale.setScalar(1.35);fx2.g.traverse(o=>{if(o.material&&o.material.color)o.material=o.material.clone();});
    let p=hsSpot()||[P.pos.x-30,P.pos.z];for(let q=0;q<30;q++){const c=hsSpot();if(c&&Math.hypot(c[0]-P.pos.x,c[1]-P.pos.z)>30){p=c;break;}}
    fx2.g.position.set(p[0],lobbyH(p[0],p[1]),p[1]);LOB.g.add(fx2.g);fx2.wp=null;fx2.wpT=0;fx2.ang=1;HS.foxes.push(fx2);toast('🦊🦊 A second fox joins!','');emit(p[0],lobbyH(p[0],p[1])+1,p[1],30,0xff8a3a,{spread:3,up:3,life:.8,size:.3});}
  let anyHunt=false,caught=false;
  for(const fx of HS.foxes){
    const dx=P.pos.x-fx.g.position.x,dz=P.pos.z-fx.g.position.z,d=Math.hypot(dx,dz);
    // sharp senses: moving is spotted from far away, standing still is sniffed out from close up
    const hunt=(moving&&d<10)||(!moving&&d<2.4&&HS.still>.3);if(hunt)anyHunt=true;
    fx.wpT-=dt;
    if(!fx.wp||fx.wpT<=0||Math.hypot(fx.wp[0]-fx.g.position.x,fx.wp[1]-fx.g.position.z)<1.3){if(Math.random()<.45){const a=hsRand(6.283),r=6+hsRand(20);fx.wp=[P.pos.x+Math.cos(a)*r,P.pos.z+Math.sin(a)*r];}else{const q=hsSpot();fx.wp=q||[P.pos.x+20,P.pos.z];}fx.wpT=3+hsRand(3);}
    let tx=fx.wp[0],tz=fx.wp[1];if(hunt){tx=P.pos.x;tz=P.pos.z;}
    const ex=tx-fx.g.position.x,ez=tz-fx.g.position.z,ed=Math.hypot(ex,ez)||1,sp=hunt?12.5:7;
    const nx=fx.g.position.x+ex/ed*sp*dt,nz=fx.g.position.z+ez/ed*sp*dt;if(lobbyH(nx,nz)>LWL+.1){fx.g.position.x=nx;fx.g.position.z=nz;}
    fx.g.position.y=lobbyH(fx.g.position.x,fx.g.position.z)+Math.abs(Math.sin(T*16))*.14;
    const ty=Math.atan2(ex,ez),cr=fx.g.rotation.y;fx.g.rotation.y=cr+Math.atan2(Math.sin(ty-cr),Math.cos(ty-cr))*Math.min(1,dt*9);
    for(let i=0;i<fx.legs.length;i++)fx.legs[i].rotation.x=Math.sin(T*(hunt?22:14)+(i%2?Math.PI:0))*.65;
    if(hunt&&Math.random()<dt*10)emit(fx.g.position.x,fx.g.position.y+.4,fx.g.position.z,2,0xff5030,{spread:.4,up:1.2,life:.5,size:.15});
    if((moving&&d<2.8)||(!moving&&d<1.4))caught=true;}
  const left=Math.ceil(Math.max(0,HS.t));hsChip((anyHunt?'😡 ':'🦊 ')+(HS.foxes.length>1?'x2 ':'')+left+'s'+(moving?'  ·  STAND STILL!':''));
  if(caught){hsEnd(false);return;}if(HS.t<=0)hsEnd(true);}
/* setup in lobby */
{const le=lobbyEnter;lobbyEnter=function(){le.apply(this,arguments);try{HS.mode=null;HS.hiders=[];HS.fox=null;HS.pp=null;
  const c=lxSpot(2001,18,60,5,2.5)||[LSP.x+10,LSP.z-10];lxPost(LX.g||LOB.g,c[0],c[1],'🙈 Hide & Seek','',2.6);
  laAdd({x:c[0],z:c[1],r:3.4,label:'🙈 Hide & Seek',show:()=>!HS.mode,fn:hsSheet});}catch(e){console.error('ext33',e);}};}
{const ll=lobbyLeave;lobbyLeave=function(){if(HS.mode){HS.mode=null;LA.busy=null;}hsChip('');HS.hiders=[];HS.foxes=[];HS.fox=null;HS.pp=null;hero.root.visible=true;ll.apply(this,arguments);};}
{const xt=EXT.tick;EXT.tick=(dt,T)=>{xt(dt,T);if(!LOB.on||state!=='play'||LOB.inRoom)return;try{hsTick(dt,T);}catch(e){if(!HS.err){HS.err=1;console.error('ext33 tick',e);}}};}
if(window.__TEST)Object.assign(window._LOB,{CHA,CHM,chStart,chEnd,HS,hsSeek,hsHide,hsEnd,hsFound});
