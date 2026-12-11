/* EXT28: cute lobby animals (rabbits, deer, foxes, hedgehogs, ducks) - purely decorative; they run from the player */
const ANI={list:[],g:null};
function aniMk(c,o){return new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85,metalness:0},o||{}));}
function aniBall(par,m,r,x,y,z,sx,sy,sz){const b=new THREE.Mesh(new THREE.SphereGeometry(r,14,10),m);b.position.set(x,y,z);b.scale.set(sx||1,sy||1,sz||1);b.castShadow=true;par.add(b);return b;}
function aniEyes(par,x,y,z,sp,r){const em=new THREE.MeshStandardMaterial({color:0x111111,roughness:.2,metalness:.2}),sh=new THREE.MeshBasicMaterial({color:0xffffff});
  for(const sd of[-1,1]){aniBall(par,em,r,x+sd*sp,y,z);aniBall(par,sh,r*.35,x+sd*sp+sd*.0,y+r*.35,z+r*.6);}}
function aniLeg(par,m,x,y,z,len,rad){const g=new THREE.Group();g.position.set(x,y,z);const l=new THREE.Mesh(new THREE.CylinderGeometry(rad,rad*.8,len,6),m);l.position.y=-len/2;l.castShadow=true;g.add(l);par.add(g);return g;}
function aniRabbit(col){const g=new THREE.Group(),b=aniMk(col),w=aniMk(0xfff4f0),pk=aniMk(0xffb0b8);
  aniBall(g,b,.26,0,.3,0,1,.9,1.25);aniBall(g,b,.2,0,.5,.3);aniBall(g,w,.09,0,.3,-.33);
  for(const sd of[-1,1]){const e=aniBall(g,b,.07,sd*.07,.78,.27,1,3.6,.7);e.rotation.z=-sd*.15;aniBall(g,pk,.04,sd*.07,.78,.3,.8,3,.3).rotation.z=-sd*.15;}
  aniEyes(g,0,.54,.46,.09,.035);aniBall(g,pk,.03,0,.47,.5);
  const f=aniBall(g,b,.07,0,.07,.18,1,1,1.8);const fl=[f];
  return {g,legs:[],kind:'rabbit',hop:true};}
function aniDeer(){const g=new THREE.Group(),b=aniMk(0xb87a42),w=aniMk(0xf2e2c8),d=aniMk(0x5a3a22),an=aniMk(0xd9c9a0);
  const body=aniBall(g,b,.5,0,1.15,0,.9,.8,1.7);aniBall(g,w,.3,0,.95,.1,.8,.6,1.4);
  const neck=new THREE.Mesh(new THREE.CylinderGeometry(.14,.2,.8,8),b);neck.position.set(0,1.6,.75);neck.rotation.x=.45;g.add(neck);
  aniBall(g,b,.2,0,2.0,.98,.9,.95,1.25);aniBall(g,d,.07,0,1.93,1.2);aniEyes(g,0,2.05,1.07,.12,.04);
  for(const sd of[-1,1]){const e=aniBall(g,b,.08,sd*.17,2.2,.88,.6,1.3,1);e.rotation.z=-sd*.5;
    const a=new THREE.Mesh(new THREE.CylinderGeometry(.015,.03,.5,5),an);a.position.set(sd*.14,2.45,.85);a.rotation.z=-sd*.3;g.add(a);const a2=new THREE.Mesh(new THREE.CylinderGeometry(.012,.02,.25,5),an);a2.position.set(sd*.24,2.6,.85);a2.rotation.z=-sd*.9;g.add(a2);}
  aniBall(g,w,.1,0,1.3,-.85,1,1.2,1);
  const legs=[];for(const [x,z] of[[-.2,.55],[.2,.55],[-.2,-.55],[.2,-.55]])legs.push(aniLeg(g,d,x,.85,z,.85,.05));
  return {g,legs,kind:'deer',sc:1};}
function aniFox(){const g=new THREE.Group(),o=aniMk(0xe8742a),w=aniMk(0xfff2e6),d=aniMk(0x2a1a14);
  aniBall(g,o,.28,0,.5,0,.85,.8,1.7);aniBall(g,w,.18,0,.4,.2,.8,.6,1.2);
  aniBall(g,o,.2,0,.68,.52,1,.9,1.05);const sn=aniBall(g,w,.11,0,.62,.74,.9,.8,1.3);aniBall(g,d,.035,0,.64,.86);
  for(const sd of[-1,1]){const e=new THREE.Mesh(new THREE.ConeGeometry(.08,.2,4),o);e.position.set(sd*.12,.9,.48);g.add(e);const ei=new THREE.Mesh(new THREE.ConeGeometry(.04,.12,4),d);ei.position.set(sd*.12,.9,.5);g.add(ei);}
  aniEyes(g,0,.72,.64,.09,.03);
  const tail=new THREE.Group();tail.position.set(0,.55,-.45);tail.rotation.x=-.9;g.add(tail);aniBall(tail,o,.16,0,0,-.2,1,1,2.2);aniBall(tail,w,.12,0,0,-.55,1,1,1.2);
  const legs=[];for(const [x,z] of[[-.1,.28],[.1,.28],[-.1,-.28],[.1,-.28]])legs.push(aniLeg(g,d,x,.34,z,.34,.035));
  return {g,legs,kind:'fox',tail};}
function aniHog(){const g=new THREE.Group(),b=aniMk(0x6a4a34),s=aniMk(0x8a6a4c),f=aniMk(0xe8c8a0);
  aniBall(g,b,.2,0,.2,0,1,.9,1.3);for(let i=0;i<22;i++){const sp=new THREE.Mesh(new THREE.ConeGeometry(.03,.14,4),s),a=Math.random()*3.14-1.57,e=Math.random()*3-.5;sp.position.set(Math.sin(a)*.17,.22+Math.cos(a)*.14,-.05-Math.random()*.2);sp.rotation.set(-.8-Math.random()*.4,0,Math.sin(a)*1.2);g.add(sp);}
  aniBall(g,f,.11,0,.14,.22,1,.9,1.2);aniBall(g,aniMk(0x111111),.03,0,.14,.33);aniEyes(g,0,.19,.29,.05,.02);
  const legs=[];for(const [x,z] of[[-.08,.08],[.08,.08]])legs.push(aniLeg(g,f,x,.07,z,.07,.025));
  return {g,legs,kind:'hog'};}
function aniDuck(){const g=new THREE.Group(),y=aniMk(0xfff0a0),o=aniMk(0xff9a22),w=aniMk(0xffffff);
  aniBall(g,w,.22,0,.18,0,.9,.8,1.35);aniBall(g,w,.14,0,.42,.2);aniBall(g,o,.07,0,.4,.35,1.4,.5,1.7);aniEyes(g,0,.46,.29,.07,.025);aniBall(g,w,.12,0,.24,-.28,.8,.8,1.2).rotation.x=.5;
  for(const sd of[-1,1]){const wg=aniBall(g,w,.12,sd*.2,.2,0,.4,.7,1.2);}
  return {g,legs:[],kind:'duck',water:true};}
function aniBuild(){
  if(ANI.g)return;const G=new THREE.Group();LOB.g.add(G);ANI.g=G;ANI.list=[];const r=mulb(8128);
  const add=(a,x,z,o)=>{a.g.position.set(x,lobbyH(x,z),z);a.g.rotation.y=r()*6.283;a.g.scale.setScalar((o&&o.s||1)*(.9+r()*.2));
    Object.assign(a,{x,z,h:r()*6.283,st:'idle',t:1+r()*4,sp:0,fl:(o&&o.fl)||10,wk:(o&&o.wk)||2,run:(o&&o.run)||9,ph:r()*9,R:(o&&o.R)||.4,blk:0,cool:0,home:[x,z]});G.add(a.g);ANI.list.push(a);};
  const rc=[0xd8c3a5,0xf2efe8,0x9a8470,0xb8a088,0x6a5a4a];
  for(let i=0;i<14;i++){const p=bSpot(r,20,135,1.2);if(p)add(aniRabbit(rc[i%5]),p[0],p[1],{s:.9,fl:11,wk:1.2,run:9});}
  for(let i=0;i<5;i++){const p=bSpot(r,40,135,2);if(p)add(aniDeer(),p[0],p[1],{s:.8,fl:16,wk:1.5,run:11,R:.9});}
  for(let i=0;i<4;i++){const p=bSpot(r,35,135,1.5);if(p)add(aniFox(),p[0],p[1],{s:.9,fl:13,wk:1.6,run:10,R:.5});}
  for(let i=0;i<6;i++){const p=bSpot(r,25,130,1);if(p)add(aniHog(),p[0],p[1],{s:1.1,fl:7,wk:.5,run:3.5,R:.3});}
  for(let i=0,n=0;i<300&&n<8;i++){const z=-55+r()*110,x=lcx(z)+(r()-.5)*14;if(lobbyH(x,z)<LWL-.25){const a=aniDuck();add(a,x,z,{s:1.2,fl:9,wk:.5,run:3,R:.3});a.g.position.y=LWL;n++;}}
  for(const a of ANI.list)if(a.water)a.g.position.y=LWL;
}
function aniOk(a,x,z){
  const h=lobbyH(x,z);if(a.water){if(h>LWL-.1)return false;}else{if(h<LWL+.2)return false;}
  if(Math.hypot(x,z)>150)return false;
  for(const c of colliders){if(c.solid===false)continue;if(c.hx!==undefined){const dx=x-c.x,dz=z-c.z,cs=Math.cos(c.ry||0),sn=Math.sin(c.ry||0),lx=dx*cs-dz*sn,lz=dx*sn+dz*cs;if(Math.abs(lx)<c.hx+a.R&&Math.abs(lz)<c.hz+a.R)return false;}
    else if(Math.hypot(x-c.x,z-c.z)<c.r+a.R)return false;}
  return true;}
function aniTick(dt,T){
  if(!ANI.g||!LOB.on)return;const px=P.pos.x,pz=P.pos.z,cp=camera.position;
  for(const a of ANI.list){
    const g=a.g,dxp=g.position.x-cp.x,dzp=g.position.z-cp.z;if(dxp*dxp+dzp*dzp>130*130){g.visible=false;continue;}g.visible=true;
    const dp=Math.hypot(a.x-px,a.z-pz);
    let sp=0;
    if(dp<a.fl&&a.cool<=0){if(a.st!=='flee'){a.st='flee';}a.h=Math.atan2(a.x-px,a.z-pz)+(Math.random()-.5)*.6*(a.blk>0?3:1);a.t=1.2;}
    else if(a.st==='flee'){a.t-=dt;if(a.t<=0&&dp>a.fl+4){a.st='idle';a.t=2+Math.random()*3;}}
    if(a.st==='idle'){a.t-=dt;if(a.t<=0){if(Math.random()<.55){a.st='walk';a.t=1.5+Math.random()*3;a.h=Math.random()*6.283;}else a.t=1.5+Math.random()*4;}}
    else if(a.st==='walk'){a.t-=dt;if(a.t<=0){a.st='idle';a.t=1+Math.random()*3;}}
    if(a.st==='flee')sp=a.run;else if(a.st==='walk')sp=a.wk;
    if(sp>0){const nx=a.x+Math.sin(a.h)*sp*dt,nz=a.z+Math.cos(a.h)*sp*dt;
      if(aniOk(a,nx,nz)){a.x=nx;a.z=nz;a.blk=0;}
      else{a.blk+=dt;let found=false;for(const da of[.7,-.7,1.4,-1.4,2.2,-2.2]){const hx=a.h+da,tx=a.x+Math.sin(hx)*sp*dt,tz=a.z+Math.cos(hx)*sp*dt;if(aniOk(a,tx,tz)){a.h=hx;a.x=tx;a.z=tz;found=true;break;}}
        if(!found){a.cool=.3;a.st='idle';a.t=.4;}}}
    if(a.cool>0)a.cool-=dt;
    // visuals
    const moving=sp>0;a.sp+=((moving?sp:0)-a.sp)*Math.min(1,dt*8);
    const ty=a.h,cur=g.rotation.y;g.rotation.y=cur+Math.atan2(Math.sin(ty-cur),Math.cos(ty-cur))*Math.min(1,dt*(a.st==='flee'?14:6));
    g.position.x=a.x;g.position.z=a.z;
    if(a.water){g.position.y=LWL+Math.sin(T*2+a.ph)*.03;g.rotation.z=Math.sin(T*1.5+a.ph)*.03;}
    else if(a.hop){const hp=moving?Math.abs(Math.sin(T*(a.st==='flee'?11:7)+a.ph)):0;g.position.y=lobbyH(a.x,a.z)+hp*(a.st==='flee'?.6:.22);g.rotation.x=moving?-Math.cos(T*(a.st==='flee'?11:7)+a.ph)*.25:0;}
    else{g.position.y=lobbyH(a.x,a.z);const f=a.st==='flee'?14:8;for(let i=0;i<a.legs.length;i++){a.legs[i].rotation.x=moving?Math.sin(T*f+a.ph+(i%2?Math.PI:0)+(i>1?Math.PI*.5:0))*(.35+.015*a.sp):0;}
      if(a.tail)a.tail.rotation.z=Math.sin(T*3+a.ph)*.25;}
    if(!a.hop&&!a.water&&a.kind==='hog')g.rotation.z=0;
  }
}
{const le=lobbyEnter;lobbyEnter=function(){le.apply(this,arguments);try{aniBuild();}catch(e){console.error('ani',e);}};}
{const ll=lobbyLeave;lobbyLeave=function(){ll.apply(this,arguments);ANI.g=null;ANI.list=[];};}
{const xt=EXT.tick;EXT.tick=(dt,T)=>{xt(dt,T);try{aniTick(dt,T);}catch(e){if(!ANI.err){ANI.err=1;console.error('aniTick',e);}}};}
if(window.__TEST)Object.assign(window._LOB,{ANI});
