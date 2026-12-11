/* EXT29: lobby interactions (G key / button) + FISHING */
const LA={list:[],cur:null,busy:null};
document.body.insertAdjacentHTML('beforeend','<button id="lobAct"></button><div id="lobBig"></div><div id="lobSheet"><div class="ls-card"><h2 id="lsT"></h2><div id="lsB"></div><button id="lsX">Close</button></div></div>');
function lobReward(n,key,cap){const d=new Date().toISOString().slice(0,10);S.lgx=S.lgx||{};const e=S.lgx[key]=(S.lgx[key]&&S.lgx[key].d===d)?S.lgx[key]:{d,n:0};
  const g=Math.max(0,Math.min(n,cap-e.n));e.n+=g;S.stones=(S.stones|0)+g;save();return g;}
function lobBig(t,ms){const b=$('#lobBig');b.textContent=t;b.style.display=t?'block':'none';if(ms){clearTimeout(lobBig.t);lobBig.t=setTimeout(()=>b.style.display='none',ms);}}
function lobSheet(title,html){$('#lsT').textContent=title;$('#lsB').innerHTML=html;$('#lobSheet').style.display='flex';}
$('#lsX').onclick=()=>{$('#lobSheet').style.display='none';};
['pointerdown','touchstart','mousedown'].forEach(ev=>{$('#lobAct').addEventListener(ev,e=>e.stopPropagation());$('#lobSheet').addEventListener(ev,e=>e.stopPropagation());});
function laTrigger(){if(LA.busy&&LA.busy.onG){LA.busy.onG();return;}if(LA.cur&&!LA.busy){audio&&audio();LA.cur.fn(LA.cur);}}
$('#lobAct').addEventListener('click',e=>{e.stopPropagation();laTrigger();});
addEventListener('keydown',e=>{if((e.key==='g'||e.key==='G')&&LOB.on&&state==='play')laTrigger();});
function laAdd(o){LA.list.push(o);return o;}
function laTick(dt,T){
  const btn=$('#lobAct');if(!LOB.on||state!=='play'||LOB.inRoom){btn.style.display='none';return;}
  if(LA.busy){btn.style.display='block';btn.textContent=LA.busy.label||'';if(LA.busy.tick)LA.busy.tick(dt,T);return;}
  let best=null,bd=1e9;for(const a of LA.list){if(a.show&&!a.show())continue;const d=Math.hypot(a.x-P.pos.x,a.z-P.pos.z);if(d<a.r&&d<bd){bd=d;best=a;}}
  LA.cur=best;if(best){btn.style.display='block';btn.textContent=(typeof best.label==='function'?best.label():best.label)+'  [G]';}else btn.style.display='none';}
/* ---------------- fishing ---------------- */
const FISH=[['Minnow','🐟',.45,6,14],['Carp','🐠',.25,25,60],['Trout','🐟',.14,30,70],['Salmon','🍣',.08,50,110],['Golden Koi','🎏',.045,40,90],['Rainbow Dragonfish','🐉',.012,80,160],['Old Boot','👢',.023,0,0]];
function fishPick(){let r=Math.random(),s=0;for(const f of FISH){s+=f[2];if(r<s)return f;}return FISH[0];}
const FSH={spots:[],bob:null,rod:null,line:null,st:'idle',t:0,tgt:null};
function fishBuild(){
  if(FSH.built)return;FSH.built=true;const G=LOB.g,r=mulb(311);
  const mat=new THREE.MeshStandardMaterial({color:0x7a5230,roughness:.9});
  const zs=[-62,-18,30,58];
  for(const z of zs){for(const side of[-1,1]){const x=lcx(z)+side*(LHW+2.3);if(lobbyH(x,z)<LWL+.3)continue;if(!aniOk({water:false,R:.5},x,z))continue;
    const y=lobbyH(x,z);const g=new THREE.Group();g.position.set(x,y,z);G.add(g);
    // little jetty plank + fishing sign
    const pl=new THREE.Mesh(new THREE.BoxGeometry(1.4,.12,2.2),mat);pl.position.set(-side*.2,.07,0);g.add(pl);
    const post=new THREE.Mesh(new THREE.CylinderGeometry(.06,.07,1.5,6),mat);post.position.set(side*.7,.75,.9);g.add(post);
    const sg=new THREE.Mesh(new THREE.BoxGeometry(.9,.45,.06),new THREE.MeshStandardMaterial({color:0xd9b27a,roughness:.9}));sg.position.set(side*.7,1.45,.9);sg.rotation.y=-side*.35;g.add(sg);
    const lb=lobbyLabel('🎣 Fishing','',0x66ccff);lb.scale.set(2.6,1,1);lb.position.set(side*.7,2.3,.9);g.add(lb);
    const spo={x,z,side,y};FSH.spots.push(spo);
    laAdd({x,z,r:2.6,label:'🎣 Fish here',fn:()=>fishStart(spo)});}}
  // fish board near the village
  const bx=lcx(8)+LHW+7,bz=8;if(aniOk({water:false,R:.5},bx,bz)){const y=lobbyH(bx,bz),g=new THREE.Group();g.position.set(bx,y,bz);G.add(g);
    for(const sx of[-.9,.9]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.08,.09,2.6,6),mat);p.position.set(sx,1.3,0);g.add(p);}
    const bd=new THREE.Mesh(new THREE.BoxGeometry(2.2,1.5,.1),new THREE.MeshStandardMaterial({color:0xe9d2a2,roughness:.9}));bd.position.set(0,2.2,0);g.add(bd);
    const lb=lobbyLabel('🐟 Fish Board','',0xffd84c);lb.scale.set(4.2,1.6,1);lb.position.set(0,3.8,0);g.add(lb);
    colliders.push({x:bx,z:bz,r:1.3,rt:1.3,hx:1.05,hz:.25,ry:0,top:y+3.4,mesh:false});
    laAdd({x:bx,z:bz,r:3.6,label:'🐟 Fish Board',fn:fishBoard});}
  // rod + bobber + line
  const rod=new THREE.Group(),rm=new THREE.Mesh(new THREE.CylinderGeometry(.012,.025,1.8,5),new THREE.MeshStandardMaterial({color:0x4a2e14}));rm.position.y=.9;rod.add(rm);rod.visible=false;FSH.rod=rod;scene.add(rod);
  const bob=new THREE.Group();bob.add(new THREE.Mesh(new THREE.SphereGeometry(.12,12,8,0,6.283,0,1.571),new THREE.MeshStandardMaterial({color:0xff3a3a})),new THREE.Mesh(new THREE.SphereGeometry(.12,12,8,0,6.283,1.571,1.571),new THREE.MeshStandardMaterial({color:0xffffff})));bob.visible=false;FSH.bob=bob;scene.add(bob);
  const lg=new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(6),3));FSH.line=new THREE.Line(lg,new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.7}));FSH.line.frustumCulled=false;FSH.line.visible=false;scene.add(FSH.line);
}
function fishBoard(){const F=S.fish||{};const rows=FISH.filter(f=>f[3]>0).map(f=>{const e=F[f[0]];return `<div class="fr${e?'':' no'}"><span>${f[1]}</span><b>${e?f[0]:'???'}</b><i>${e?('×'+e.n+' · best '+e.best+' cm'):'not caught'}</i></div>`;}).join('');
  lobSheet('🐟 Fish Board',rows+`<p class="fm">Caught ${Object.keys(F).length}/${FISH.length-1} kinds</p>`);}
function fishEnd(){FSH.st='idle';FSH.rod.visible=false;FSH.bob.visible=false;FSH.line.visible=false;LA.busy=null;lobBig('');}
function fishStart(sp){if(!sp)return;FSH.sp=sp;
  const w=new THREE.Vector3(lcx(sp.z)-sp.x,0,0).normalize();FSH.dir=w;const face=Math.atan2(w.x,w.z);P.face=face;
  const bx=sp.x+w.x*(5+Math.random()*4),bz=sp.z+(Math.random()-.5)*3;FSH.tgt=new THREE.Vector3(bx,LWL,bz);
  FSH.bob.position.set(sp.x,sp.y+1.2,sp.z);FSH.bob.visible=true;FSH.rod.visible=true;FSH.line.visible=true;FSH.st='cast';FSH.t=0;FSH.bite=2.5+Math.random()*5;
  LA.busy={label:'Waiting…  (G to reel in)',onG:()=>{if(FSH.st==='bite')fishHook();else if(FSH.st==='wait'||FSH.st==='cast'){toast('Too early','Wait for the bobber to dip');fishEnd();}else if(FSH.st==='done')fishEnd();},tick:fishTick};
  tone&&tone('sine',500,300,.12,.08);}
function fishHook(){const f=fishPick();FSH.st='done';FSH.t=0;FSH.res=f;
  const size=f[3]?Math.round(f[3]+Math.random()*(f[4]-f[3])):0;S.fish=S.fish||{};
  if(f[3]>0){const e=S.fish[f[0]]=S.fish[f[0]]||{n:0,best:0};e.n++;if(size>e.best)e.best=size;
    const rare=f[2]<.05,g=lobReward(rare?4:1+(f[2]<.15?1:0),'fish',14);save();
    lobBig(f[1]+' '+f[0]+' · '+size+' cm'+(g?'  +'+g+'💎':''),2600);tone&&tone('sine',700,1500,.2,.12);if(rare)toast('Rare catch!',f[0]);
    emit(FSH.bob.position.x,LWL+.3,FSH.bob.position.z,18,0x9fe0ff,{spread:2,up:4,life:.8,size:.12});}
  else{lobBig('👢 An old boot…',2000);tone&&tone('sine',200,120,.2,.1);}
  LA.busy.label='Nice!  (G to continue)';setTimeout(()=>{if(FSH.st==='done')fishEnd();},2800);}
function fishTick(dt,T){if(!FSH.sp||!FSH.dir||FSH.st==="idle")return;
  const sp=FSH.sp,b=FSH.bob,hand=new THREE.Vector3(P.pos.x+Math.sin(P.face)*.5,P.pos.y+1.2,P.pos.z+Math.cos(P.face)*.5);
  P.vel.x=P.vel.z=0;P.face=Math.atan2(FSH.dir.x,FSH.dir.z);
  if(Math.hypot(P.pos.x-sp.x,P.pos.z-sp.z)>3.4){toast('Fishing stopped','');fishEnd();return;}
  FSH.rod.position.copy(hand).addScaledVector(new THREE.Vector3(Math.sin(P.face),0,Math.cos(P.face)),.1);FSH.rod.rotation.set(Math.PI/2*.75+.1,P.face,0,'YXZ');
  FSH.rod.rotation.order='YXZ';FSH.rod.rotation.set(-.9,P.face,0);
  const tip=FSH.rod.localToWorld(new THREE.Vector3(0,1.8,0));
  FSH.t+=dt;
  if(FSH.st==='cast'){const k=Math.min(1,FSH.t/.7);b.position.lerpVectors(new THREE.Vector3(tip.x,tip.y,tip.z),FSH.tgt,k);b.position.y+=Math.sin(k*Math.PI)*2.2;if(k>=1){FSH.st='wait';FSH.t=0;emit(FSH.tgt.x,LWL+.1,FSH.tgt.z,10,0xbfe8ff,{spread:1.2,up:2,life:.5,size:.1});}}
  else if(FSH.st==='wait'){b.position.copy(FSH.tgt);b.position.y=LWL+.02+Math.sin(T*2)*.03;if(FSH.t>FSH.bite){FSH.st='bite';FSH.t=0;lobBig('❗ BITE!  Press G / tap',1200);LA.busy.label='❗ REEL IN!  (G)';tone&&tone('square',900,900,.12,.12);}}
  else if(FSH.st==='bite'){b.position.copy(FSH.tgt);b.position.y=LWL-.1+Math.sin(T*30)*.08;if(Math.random()<.3)emit(FSH.tgt.x,LWL+.1,FSH.tgt.z,2,0xbfe8ff,{spread:.6,up:1.5,life:.4,size:.08});
    if(FSH.t>1.3){toast('It got away…','');fishEnd();return;}}
  else if(FSH.st==='done'){b.position.lerp(tip,Math.min(1,dt*6));}
  const pa=FSH.line.geometry.attributes.position;pa.setXYZ(0,tip.x,tip.y,tip.z);pa.setXYZ(1,b.position.x,b.position.y,b.position.z);pa.needsUpdate=true;}
{const le=lobbyEnter;lobbyEnter=function(){le.apply(this,arguments);try{FSH.built=false;LA.list.length=0;fishBuild();}catch(e){console.error('fish',e);}};}
{const ll=lobbyLeave;lobbyLeave=function(){if(LA.busy&&FSH.st!=='idle')fishEnd();LA.list.length=0;LA.cur=null;FSH.built=false;ll.apply(this,arguments);};}
{const xt=EXT.tick;EXT.tick=(dt,T)=>{xt(dt,T);try{laTick(dt,T);}catch(e){if(!LA.err){LA.err=1;console.error('laTick',e);}}};}
if(window.__TEST)Object.assign(window._LOB,{LA,FSH,fishStart,fishHook});
