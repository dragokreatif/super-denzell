/* ===== ext13: Cosmic + Infinity transformation cutscenes, and the opening cutscene ===== */

const STARTX=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.3,'rgba(255,255,255,.6)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
/* ---------- Cosmic (form 8): a spiral of stars pours into him ---------- */
CINES[7]={dur:6.6,cl:4.2,cap:"The stars themselves answer his call...",
 setup(c){const N=520,pos=new Float32Array(N*3);c.sd=[];
  for(let i=0;i<N;i++){c.sd.push({a:Math.random()*6.283,r:5+Math.random()*13,h:(Math.random()-.5)*9,s:.6+Math.random()*1.4});}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
  c.pts=addObj(new THREE.Points(g,new THREE.PointsMaterial({color:0xb7a8ff,map:STARTX,size:.5,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,sizeAttenuation:true})));c.pts.frustumCulled=false;
  c.rings=[];for(let k=0;k<3;k++){const m=addObj(new THREE.Mesh(new THREE.TorusGeometry(1,.03,8,128),gm(0x8f7dff,0)));m.userData.k=k;c.rings.push(m);}
  tone('sine',48,48,4.2,.22);tone('triangle',330,660,4,.03);},
 run(c,k,dt){const cl=c.def.cl,D=c.def.dur;setDim(Math.min(ease(k/.9)*.97,1-ease((k-D+1.3)/1.3)),0x04001c);
  c.lift=k<D-1.4?ease(k/2.4)*1.5:1.5*(1-ease((k-D+1.4)/1.2));
  const cx=P.pos.x,cy=P.pos.y+(c.lift+.9)*CY,cz=P.pos.z,arr=c.pts.geometry.attributes.position.array;
  const pull=c.fired?0:ease(k/cl),burst=c.fired?ease((k-cl)/1.4):0;
  for(let i=0;i<c.sd.length;i++){const s=c.sd[i];s.a+=dt*s.s*(.5+pull*3.2);
   const r=c.fired?s.r*(.15+burst*1.5):s.r*(1-pull*.93)+.25,h=c.fired?s.h*(.2+burst*2):s.h*(1-pull*.9);
   arr[i*3]=cx+Math.cos(s.a)*r;arr[i*3+1]=cy+h*.6;arr[i*3+2]=cz+Math.sin(s.a)*r;}
  c.pts.geometry.attributes.position.needsUpdate=true;c.pts.material.opacity=c.fired?Math.max(0,1-burst*1.1):Math.min(1,k/.7);c.pts.material.size=c.fired?.14:.45+pull*.15;
  c.rings.forEach((m,i)=>{const e=ease((k-.5-i*.5)/.8);m.position.set(cx,cy+(i-1)*.45,cz);m.rotation.x=Math.PI/2+Math.sin(k*1.3+i)*.5;m.rotation.y=k*(i%2?1:-1)*1.1;
    if(!c.fired){m.scale.setScalar(.2+e*(3.1-i*.4));m.material.opacity=e*.75;}else{m.scale.setScalar(Math.max(.01,(1-ease((k-cl)/.3))*(3.1-i*.4)));m.material.opacity=.9*(1-ease((k-cl)/.35));}});
  if(!c.fired){if(k<cl-.8){const a=k*.42;camAt(Math.sin(a)*5.2,1.2+k*.22,Math.cos(a)*5.2,0,c.lift+1.1,0);}
   else{const e=ease((k-cl+.8)/.8);camAt(Math.sin((cl-.8)*.42)*5.2*(1-e)+e*.3,1.2+(cl-.8)*.22-e*.4,Math.cos((cl-.8)*.42)*5.2*(1-e)+e*1.5,0,c.lift+1.15,0);}}
  else{const e=ease((k-cl)/1.4);camAt(Math.sin(e*1.6)*3,1.4+e*5,5+e*14,0,2+e*7,0);}
  if(c.pillar){const s=k-cl;c.pillar.scale.set(1+s*.7,Math.min(1,s*3),1+s*.7);c.pillar.material.opacity=Math.max(0,.8*(1-Math.max(0,s-.5)/1.2));
   c.waves.forEach((w,i)=>{const ss=Math.max(0,s-i*.12);w.scale.set(1+ss*50,1+ss*50,1);w.material.opacity=Math.max(0,.8*(1-ss/1.4));});}},
 pose(c,k){return c.fired?'power':'float';},
 boom(c){c.pillar=addObj(new THREE.Mesh(new THREE.CylinderGeometry(1,1,ROOF_Y,32,1,true).translate(0,ROOF_Y/2,0),gm(0x8f7dff,.85,THREE.DoubleSide)));c.pillar.position.set(P.pos.x,P.pos.y,P.pos.z);
  c.waves=[0x7a6bff,0xb7a8ff,0xffffff].map((col,i)=>{const w=addObj(new THREE.Mesh(new THREE.RingGeometry(.9,1,96),gm(col,.8,THREE.DoubleSide)));w.rotation.x=-Math.PI/2;w.position.set(P.pos.x,P.pos.y+.3+i*.05,P.pos.z);return w;});
  emit(P.pos.x,P.pos.y+1,P.pos.z,260,0x9a8cff,{spread:16,life:1.4,size:.5});emit(P.pos.x,P.pos.y+1,P.pos.z,120,0xffffff,{spread:9,life:.7,size:.3});flash(1);sfx.boom();shake=1.6;shock(P.pos,0xb7a8ff,22,1);}
};

/* ---------- Infinity (form 9): a golden loop with no end ---------- */
CINES[8]={dur:6.8,cl:4.3,cap:"Power with no end. Infinity.",
 setup(c){const pts=[];for(let i=0;i<180;i++){const t=i/180*6.283,d=1+Math.sin(t)*Math.sin(t);pts.push(new THREE.Vector3(Math.cos(t)/d,Math.sin(t)*Math.cos(t)/d*1.15,0));}
  c.curve=new THREE.CatmullRomCurve3(pts,true);
  c.inf=addObj(new THREE.Group());c.inf.add(new THREE.Mesh(new THREE.TubeGeometry(c.curve,220,.045,8,true),gm(0xffd84a,0)));
  c.dots=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(90*3),3)),new THREE.PointsMaterial({color:0xfff4c8,map:STARTX,size:.5,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));c.dots.frustumCulled=false;c.inf.add(c.dots);
  c.rays=[];for(let i=0;i<16;i++){const m=addObj(new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,1,6,1,true).translate(0,.5,0),gm(i%2?0xffd84a:0xfff4c8,0)));m.userData.a=i/16*6.283;c.rays.push(m);}
  tone('sine',52,52,4.3,.22);tone('triangle',440,880,4,.03);},
 run(c,k,dt){const cl=c.def.cl,D=c.def.dur;setDim(Math.min(ease(k/.9)*.93,1-ease((k-D+1.3)/1.3)),0x241600);
  c.lift=k<D-1.4?ease(k/2.4)*1.5:1.5*(1-ease((k-D+1.4)/1.2));
  const cx=P.pos.x,cy=P.pos.y+(c.lift+.95)*CY,cz=P.pos.z;
  const grow=c.fired?1+ease((k-cl)/1.3)*5:ease((k-.2)/(cl-.4));const sc=c.fired?3.2*grow:3.1*grow+.01;
  c.inf.position.set(cx,cy,cz);c.inf.rotation.y=k*(c.fired?3:1.2+k*.25);c.inf.scale.setScalar(Math.max(.01,sc));
  const op=c.fired?Math.max(0,1-ease((k-cl)/1.3)):Math.min(.95,k/.6);c.inf.children[0].material.opacity=op;c.dots.material.opacity=op;
  {const a=c.dots.geometry.attributes.position.array;for(let i=0;i<90;i++){const p=c.curve.getPoint(((i/90)+k*.18)%1);a[i*3]=p.x;a[i*3+1]=p.y;a[i*3+2]=p.z;}c.dots.geometry.attributes.position.needsUpdate=true;}
  c.rays.forEach((m,i)=>{const u=m.userData,e=c.fired?ease((k-cl-i*.015)/.5):ease((k-1.6)/(cl-1.7))*.5,r=c.fired?2.5+ease((k-cl)/1.3)*7:2.6;
   m.position.set(cx+Math.cos(u.a+k*.4)*r,P.pos.y,cz+Math.sin(u.a+k*.4)*r);m.scale.set(1,(c.fired?34:7)*e+.01,1);m.material.opacity=c.fired?Math.max(0,.85*(1-(k-cl)/1.4))*e:e*.4;});
  if(!c.fired){if(k<cl-.8){const a=-k*.4;camAt(Math.sin(a)*5,1+k*.2,Math.cos(a)*5,0,c.lift+1.1,0);}
   else{const e=ease((k-cl+.8)/.8);const a=-(cl-.8)*.4;camAt(Math.sin(a)*5*(1-e)+e*.2,1+(cl-.8)*.2-e*.3,Math.cos(a)*5*(1-e)+e*1.7,0,c.lift+1.15,0);}}
  else{const e=ease((k-cl)/1.4);camAt(Math.sin(-e*1.5)*3,1.4+e*5,5+e*15,0,2+e*8,0);}
  if(c.pillar){const s=k-cl,col=new THREE.Color().setHSL(.12+Math.sin(k*3)*.02,1,.6+Math.sin(k*5)*.1);c.pillar.material.color.copy(col);c.pillar.scale.set(1+s*.7,Math.min(1,s*3),1+s*.7);c.pillar.material.opacity=Math.max(0,.85*(1-Math.max(0,s-.5)/1.2));
   c.waves.forEach((w,i)=>{const ss=Math.max(0,s-i*.12);w.scale.set(1+ss*52,1+ss*52,1);w.material.opacity=Math.max(0,.85*(1-ss/1.4));});}},
 pose(c,k){return c.fired?'power':'float';},
 boom(c){c.pillar=addObj(new THREE.Mesh(new THREE.CylinderGeometry(1,1,ROOF_Y,32,1,true).translate(0,ROOF_Y/2,0),gm(0xffd84a,.9,THREE.DoubleSide)));c.pillar.position.set(P.pos.x,P.pos.y,P.pos.z);
  c.waves=[0xffd84a,0xfff4c8,0xffffff].map((col,i)=>{const w=addObj(new THREE.Mesh(new THREE.RingGeometry(.9,1,96),gm(col,.85,THREE.DoubleSide)));w.rotation.x=-Math.PI/2;w.position.set(P.pos.x,P.pos.y+.3+i*.05,P.pos.z);return w;});
  emit(P.pos.x,P.pos.y+1,P.pos.z,300,0xffd84a,{spread:17,life:1.5,size:.5});emit(P.pos.x,P.pos.y+1,P.pos.z,140,0xffffff,{spread:10,life:.7,size:.3});flash(1);sfx.boom();shake=1.7;shock(P.pos,0xffd84a,24,1);}
};

/* ---------- opening cutscene ---------- */
const INTRO={on:!(window.__TEST&&!window.__INTRO_ON)&&!S.introSeen,phase:'tap',t:0,ws:[],rings:[],boomed:false,skipping:false};
if(INTRO.on)document.body.classList.add('intro');
document.body.insertAdjacentHTML('beforeend',`<div id="intro" class="tap"><div id="inTap"><b>TAP TO START</b><small>Turn your sound on</small></div><div id="inLogo"><div id="inA">DENZELL GAMES</div><div id="inB">PRESENTS</div></div></div><div id="inTitle"><span>SUPER</span><span>DENZELL</span></div>`);
const INCAP=[[.2,3.0,"In the Ember Valley, Denzell and his little sister Adel trained every single day."],[3.2,6.0,"Then the Obsidian Wardens came for the crystals."],[6.2,8.5,"Nobody else stood up. So Denzell and Adel did, together."]];
if(!INTRO.on)$('#intro').style.display='none';
const SCN=10.6;let introAt=0,capI=-1;
function introWardens(){for(let i=0;i<7;i++){const a=(-.95+i*.32),r=10+(i%2)*3.2,g=new THREE.Group();
  const body=new THREE.Mesh(new THREE.ConeGeometry(.75,2.6,5),new THREE.MeshBasicMaterial({color:0x07070c}));body.position.y=1.3;g.add(body);
  const crown=new THREE.Mesh(new THREE.ConeGeometry(.32,.7,5),new THREE.MeshBasicMaterial({color:0x14141c}));crown.position.y=3;g.add(crown);
  const eye=new THREE.Mesh(new THREE.SphereGeometry(.2,12,10),new THREE.MeshBasicMaterial({color:i%2?0xff3a3a:0xff8a3a}));eye.position.set(0,1.9,.62);g.add(eye);
  g.position.set(Math.sin(a)*r,-3.5,Math.cos(a)*r+4);g.lookAt(0,1.5,0);g.userData={a,r,eye,t0:3.3+i*.18};g.scale.setScalar(1.15+(i%3)*.12);scene.add(g);INTRO.ws.push(g);}}
function introActors(){if(!INTRO.D){INTRO.D=makeHero(CHARS.denzell);INTRO.A=makeHero(CHARS.adel);scene.add(INTRO.D.root,INTRO.A.root);}
  for(const [H,id,x,z] of [[INTRO.D,'denzell',.6,0],[INTRO.A,'adel',-.7,.15]]){try{wearApply(H,wGet(id),id);}catch(e){}H.setForm(0);H.auraI=0;H.root.visible=true;H.root.position.set(x,.32,z);H.root.rotation.y=0;}
  hero.root.visible=false;}
function introActorsOff(){if(INTRO.D){INTRO.D.root.visible=false;INTRO.A.root.visible=false;}hero.root.visible=true;}
function introClean(){for(const g of INTRO.ws){scene.remove(g);g.traverse(m=>{m.geometry&&m.geometry.dispose();m.material&&m.material.dispose();});}INTRO.ws.length=0;
  for(const r of INTRO.rings){scene.remove(r);r.geometry.dispose();r.material.dispose();}INTRO.rings.length=0;}
function introEnd(){if(!INTRO.on)return;INTRO.on=false;S.introSeen=true;save();{const ib=document.querySelector('#introBtn');if(ib)ib.style.display='none';}introClean();setDim(0,0xffffff);document.body.classList.remove('intro','cine');$('#cap').classList.remove('on');
  const it=$('#inTitle');it.classList.remove('slam');it.style.display='none';$('#intro').style.display='none';
  introActorsOff();hero.setForm(0);setAccent(0);previewForm(0);titleCycle=0;P.face=0;state='title';}
function introStart(){INTRO.phase='logo';INTRO.t=0;$('#intro').className='logo';audio();tone('sine',180,360,1.8,.07);setTimeout(()=>tone('triangle',360,720,1.6,.05),1500);
  hero.setForm(0);setAccent(0);P.pos.set(0,0,0);P.face=0;introActors();}
function introTap(e){if(INTRO.phase!=='tap')return;INTRO.skipping=false;introStart();}
['pointerdown','keydown'].forEach(ev=>addEventListener(ev,e=>{if(!INTRO.on)return;if(INTRO.phase==='tap'){introTap(e);return;}if(ev==='pointerdown'&&INTRO.t>.8){introEnd();return;}if(ev==='keydown'&&(e.key==='Escape'||e.key===' '||e.key==='Enter')){e.preventDefault();introEnd();}},true));
$('#skip').addEventListener('click',()=>{if(INTRO.on&&INTRO.phase!=='tap')introEnd();});
const _ut=updateTitle;
updateTitle=function(dt,t){
  if(!INTRO.on){_ut(dt,t);return;}
  if(INTRO.phase==='tap'){camera.position.set(0,1,3.2);camera.lookAt(0,.9,0);return;}
  INTRO.t+=dt;const T0=INTRO.t;
  hero.root.position.set(0,.32,0);hero.root.rotation.y=0;hero.root.visible=false;const ACT=[INTRO.D,INTRO.A];
  if(INTRO.phase==='logo'){camera.position.set(0,1.1,3.6);camera.lookAt(0,.85,0);for(const H of ACT){H.apply(pose('title',t),1-Math.exp(-dt*8));H.plant(.32);H.tick(dt,t,false);}
    if(T0>3.1){INTRO.phase='scene';INTRO.t=0;$('#intro').className='scene';document.body.classList.add('cine');setDim(.55,0x1a0a30);introWardens();capI=-1;tone('sine',55,55,8,.14);}return;}
  const s=INTRO.t;
  /* captions */
  let ci=-1;for(let i=0;i<INCAP.length;i++)if(s>=INCAP[i][0]&&s<INCAP[i][1])ci=i;
  if(ci!==capI){capI=ci;const cap=$('#cap');cap.classList.remove('on');if(ci>=0){cap.textContent=INCAP[ci][2];setTimeout(()=>{if(capI===ci)cap.classList.add('on');},250);}}
  /* wardens rise */
  for(const g of INTRO.ws){const u=g.userData,e=ease((s-u.t0)/1.1);g.position.y=-3.5+e*3.5+Math.sin(t*1.5+u.a*5)*.05*e;u.eye.material.color.setHex(Math.sin(t*6+u.a*9)>0?0xff3030:0xff9a30);}
  if(s>3.3&&s<3.45&&!INTRO.rumble){INTRO.rumble=true;tone('sawtooth',90,40,1.6,.12);shake=Math.max(shake,.8);flash(.25);}
  /* sky darkens when they come, then brightens with the boom */
  if(!INTRO.boomed)setDim(s<3.2?.4+s*.03:Math.min(.8,.5+(s-3.2)*.1),s<3.2?0x1a0a30:0x30060a);
  const ch=INTRO.boomed?'power':s>6.2?'charge':'title';
  for(const H of ACT){H.apply(pose(ch,t),1-Math.exp(-dt*10));H.plant(.32);H.wind=INTRO.boomed?.9:.3+Math.max(0,s-6)*.15;H.tick(dt,t,!INTRO.boomed&&s>6.2);H.tailG.rotation.x=tailBase()+Math.sin(t*3)*.1;}
  hero.auraI=INTRO.D.auraI;
  if(s>6.2&&!INTRO.boomed){for(const H of ACT)H.auraI=Math.min(1.5,H.auraI+dt*.7);
    if(Math.random()<.6)emit((Math.random()-.5)*2,.2,(Math.random()-.5)*2,1,0x7fd8ff,{spread:.4,up:3,life:1,size:.16});
    if(s-INTRO.lr>.9||!INTRO.lr){INTRO.lr=s;const m=new THREE.Mesh(new THREE.RingGeometry(.9,1,64),new THREE.MeshBasicMaterial({color:0x7fd8ff,transparent:true,opacity:.7,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.set(0,.4,0);m.userData.t=0;scene.add(m);INTRO.rings.push(m);tone('sine',200,500,.5,.06);}}
  for(let i=INTRO.rings.length-1;i>=0;i--){const r=INTRO.rings[i];r.userData.t+=dt;const k=r.userData.t/(INTRO.boomed?1.4:1.8);r.scale.setScalar(.6+k*(INTRO.boomed?60:7));r.material.opacity=Math.max(0,.7*(1-k));if(k>=1){scene.remove(r);r.geometry.dispose();r.material.dispose();INTRO.rings.splice(i,1);}}
  /* camera */
  if(!INTRO.boomed){
    if(s<3.2){const e=ease(s/3.2),a=2.6+e*1.2;camera.position.set(Math.sin(a)*(16-e*5),9-e*6,Math.cos(a)*(16-e*5));camera.lookAt(0,1.6,0);}
    else if(s<6.2){const e=ease((s-3.2)/3);camera.position.set(.9-e*.3,1.15-e*.1,-2.6+e*.4);camera.lookAt(0,1.7+e*.2,9);}
    else{const e=ease((s-6.2)/1.9);camera.position.set(.7*(1-e)+Math.sin(s*2)*.01,1.1,-2.3*(1-e)+e*2.7);camera.lookAt(-.05,.95+e*.05,0);}
    if(s>=8.4){INTRO.boomed=true;INTRO.bt=0;flash(1);shake=1.8;sfx.boom();tone('sawtooth',60,30,1.2,.2);
      for(const H of ACT){H.setForm(2);H.auraI=1.8;}setAccent(2);shock(INTRO.D.root.position,0x38e6ff,26,1);emit(0,1,0,260,0x38e6ff,{spread:16,life:1.4,size:.5});emit(0,1,0,120,0xffffff,{spread:9,life:.7,size:.3});
      for(const g of INTRO.ws){emit(g.position.x,1.5,g.position.z,40,0xff5a3a,{spread:4,life:1,size:.4});}
      for(let i=0;i<3;i++){const m=new THREE.Mesh(new THREE.RingGeometry(.9,1,64),new THREE.MeshBasicMaterial({color:[0x38e6ff,0xffffff,0x7fd8ff][i],transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.set(0,.4+i*.05,0);m.userData.t=-i*.12;scene.add(m);INTRO.rings.push(m);}
      $('#cap').classList.remove('on');setTimeout(()=>{const it=$('#inTitle');it.style.display='flex';it.classList.add('slam');},350);}
  }else{
    INTRO.bt+=dt;const b=INTRO.bt,e=ease(b/1.6);camera.position.set(Math.sin(e*.8)*2.5,1.3+e*1.1,2.2+e*5.8);camera.lookAt(0,1.2+e*.5,0);
    for(const g of INTRO.ws){g.scale.multiplyScalar(Math.max(.01,1-dt*4));g.position.y-=dt*4;}
    setDim(Math.max(0,.8-b*1.2),0x30060a);
    if(b>2.7)introEnd();}
};

/* replay the intro when the game comes back after being closed or hidden, or from the title button */
function introRestart(){if(S.introSeen||INTRO.on||cine||state!=='title'||document.querySelector('.sheet.on')||NETC.room||NETC.role)return;introClean();sheet(null);
  Object.assign(INTRO,{on:true,phase:'tap',t:0,boomed:false,rumble:false,lr:0,bt:0});capI=-1;
  document.body.classList.remove('cine');document.body.classList.add('intro');
  const el=$('#intro');el.style.display='flex';el.className='tap';const it=$('#inTitle');it.style.display='none';it.classList.remove('slam');
  hero.setForm(0);setAccent(0);hero.auraI=0;$('#cap').classList.remove('on');}
let hiddenAt=0;
document.addEventListener('visibilitychange',()=>{if(document.hidden){hiddenAt=Date.now();return;}if(hiddenAt&&Date.now()-hiddenAt>6000)introRestart();hiddenAt=0;});
addEventListener('pageshow',e=>{if(e.persisted)introRestart();});
document.querySelector('#fsNote').insertAdjacentHTML('beforebegin','<div class="row s"><button id="introBtn">Replay intro</button></div>');
$('#introBtn').onclick=()=>{audio();introRestart();};
if(S.introSeen){const ib=$('#introBtn');if(ib)ib.style.display='none';}
if(window.__TEST)window._INTRO={INTRO,introEnd,introStart,introRestart};

/* ---------- HUD emblem (shows the form number) ---------- */
document.querySelector('.hbox').insertAdjacentHTML('afterbegin','<div id="emblem"><b>0</b><small>FORM</small></div>');
{let last=-1;const xe=EXT.tick;EXT.tick=(dt,T)=>{xe(dt,T);if(hero.form!==last){last=hero.form;$('#emblem b').textContent=last===0?'★':last;}};}
