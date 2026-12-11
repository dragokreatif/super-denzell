/* =====================================================================
   EXT23: lobby fun pack - ferris wheel, hot air balloons, campfire, sheep pastures,
   pines/oaks/bushes/flower fields, haystacks, flying lanterns, collectible gems.
   ===================================================================== */
function lobbyFun(){
  const G=LOB.g,r=mulb(4242),F=new THREE.Group();G.add(F);LOB.F=F;
  const mk=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.9,flatShading:true},o||{}));
  const Hh=(x,z)=>lobbyH(x,z);
  const inst=(geo,mat,n)=>{const m=new THREE.InstancedMesh(geo,mat,n);m.count=0;m.frustumCulled=false;F.add(m);return m;};
  const D=new THREE.Object3D(),CC=new THREE.Color();
  const put=(im,x,y,z,sx,sy,sz,ry,col)=>{D.position.set(x,y,z);D.scale.set(sx,sy,sz);D.rotation.set(0,ry||0,0);D.updateMatrix();im.setMatrixAt(im.count,D.matrix);if(col!=null&&im.instanceColor!==undefined||col!=null){CC.setHex(col);im.setColorAt(im.count,CC);}im.count++;};
  const done=im=>{im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;};
  LOB.fun={sheep:[],balloons:[],gems:[],lan:[]};
  // ---- pines (instanced) ----
  {const tr=inst(new THREE.CylinderGeometry(.22,.34,2,6),mk(0x5a3c28),90),c1=inst(new THREE.ConeGeometry(2.1,3,7),mk(0xffffff),90),c2=inst(new THREE.ConeGeometry(1.7,2.6,7),mk(0xffffff),90),c3=inst(new THREE.ConeGeometry(1.2,2.2,7),mk(0xffffff),90);
   const gc=[0x3b8f3a,0x2f7d34,0x479a3e,0x35863a];
   for(let t=0,k=0;t<400&&k<90;t++){const p=bSpot(r,t<300?20:70,142,0);if(!p)continue;const s=.8+r()*1.0,y=Hh(p[0],p[1]),c=gc[(r()*4)|0],ry=r()*6;
     put(tr,p[0],y+s,p[1],s,s,s,ry);put(c1,p[0],y+s*3,p[1],s,s,s,ry,c);put(c2,p[0],y+s*4.5,p[1],s,s,s,ry,c);put(c3,p[0],y+s*5.9,p[1],s,s,s,ry,c);
     colliders.push({x:p[0],z:p[1],r:.34*s,rt:.34*s,top:y+6*s,mesh:false});k++;}
   [tr,c1,c2,c3].forEach(done);}
  // ---- oaks ----
  {const bark=mk(0x6b4a34),gl=[0x4fae48,0x5cbc4c,0x45a042].map(c=>mk(c)),gT=new THREE.CylinderGeometry(.4,.7,4.2,7),gI=new THREE.IcosahedronGeometry(1,1);
   for(let i=0;i<22;i++){const p=bSpot(r,15,120,1);if(!p)continue;const s=1+r()*.9,y=Hh(p[0],p[1]),g=new THREE.Group();g.position.set(p[0],y-.1,p[1]);g.scale.setScalar(s);
     const t=new THREE.Mesh(gT,bark);t.position.y=2.1;g.add(t);
     for(let j=0;j<5;j++){const m=new THREE.Mesh(gI,gl[j%3]),a=j*1.26+r(),d=j?1.5:0,rr=2.1-j*.12;m.scale.set(rr,rr*.85,rr);m.position.set(Math.cos(a)*d,5+(j?r()*.9:1),Math.sin(a)*d);g.add(m);}
     F.add(g);colliders.push({x:p[0],z:p[1],r:.7*s,rt:.7*s,top:y+6*s,mesh:false});}}
  // ---- bushes with blossoms ----
  {const bu=inst(new THREE.IcosahedronGeometry(1,1),mk(0xffffff),120),bl=inst(new THREE.IcosahedronGeometry(.13,0),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.6,emissive:0x331122}),700);
   for(let t=0,k=0;t<500&&k<110;t++){const p=bSpot(r,10,135,-1);if(!p)continue;const s=.7+r()*.8,y=Hh(p[0],p[1]);put(bu,p[0],y+s*.45,p[1],s*1.2,s*.8,s*1.1,r()*6,[0x3f9a48,0x4aa650,0x388c44][(r()*3)|0]);
     const fc=[0xff6aa8,0xffd84a,0xffffff,0xc07aff,0xff8a5a][(r()*5)|0],n=4+(r()*4|0);
     for(let j=0;j<n;j++){const a=r()*6.283,e=r()*1.2;put(bl,p[0]+Math.cos(a)*s*1.05*Math.cos(e),y+s*.45+Math.sin(e)*s*.7,p[1]+Math.sin(a)*s*1.05*Math.cos(e),1,1,1,0,fc);}k++;}
   [bu,bl].forEach(done);}
  // ---- flower meadows ----
  {const st=inst(new THREE.CylinderGeometry(.018,.018,.55,4),mk(0x3f8a3a),900),bm=inst(new THREE.IcosahedronGeometry(.14,0),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.6}),900);
   for(let pi=0;pi<9;pi++){const c=bSpot(r,15,115,0);if(!c)continue;const pal=[[0xff6aa8,0xff9ac4],[0xffd84a,0xfff0a0],[0xc07aff,0x9a8aff],[0xffffff,0xffe0f0],[0xff8a5a,0xffb070]][pi%5];
     for(let j=0;j<85;j++){const a=r()*6.283,d=Math.sqrt(r())*7,x=c[0]+Math.cos(a)*d,z=c[1]+Math.sin(a)*d;if(Math.abs(x-lcx(z))<LHW+3||lpath(x,z)<1.6)continue;const y=Hh(x,z),h=.8+r()*.6;
       put(st,x,y+.27*h,z,1,h,1,0);put(bm,x,y+.55*h,z,1,1,1,0,pal[(r()*2)|0]);}}
   [st,bm].forEach(done);}
  // ---- pastures with fences, haystacks and sheep ----
  {const post=inst(new THREE.BoxGeometry(.18,1.1,.18),mk(0x7a5232),300),rail=inst(new THREE.BoxGeometry(2.1,.12,.1),mk(0x8a6038),600),hay=inst(new THREE.CylinderGeometry(.9,.9,1.2,10),mk(0xe3c35a),20),hayT=inst(new THREE.ConeGeometry(.95,.7,10),mk(0xd1ad45),20);
   const sbody=new THREE.IcosahedronGeometry(.55,1),swh=new THREE.MeshStandardMaterial({color:0xf6f3ee,roughness:1,flatShading:true}),sdk=mk(0x3a3030),gl=new THREE.CylinderGeometry(.06,.06,.4,5),gh=new THREE.SphereGeometry(.22,8,6);
   for(let pi=0;pi<3;pi++){let c=null;for(let t=0;t<80&&!c;t++){const p=bSpot(r,30,110,6);if(p&&bOk(p[0]+6,p[1],0)&&bOk(p[0]-6,p[1],0)&&bOk(p[0],p[1]+6,0)&&bOk(p[0],p[1]-6,0))c=p;}
     if(!c)continue;const R=6.5;
     for(let s=0;s<4;s++){const ax=s%2===0?1:0,sg=s<2?1:-1;for(let i=0;i<=6;i++){const t=-R+i*(2*R/6),x=c[0]+(ax?t:sg*R),z=c[1]+(ax?sg*R:t),y=Hh(x,z);
       put(post,x,y+.5,z,1,1,1,0);
       if(i<6){const x2=c[0]+(ax?t+2*R/6:sg*R),z2=c[1]+(ax?sg*R:t+2*R/6),y2=Hh(x2,z2),mx=(x+x2)/2,mz=(z+z2)/2,my=(y+y2)/2,ry=Math.atan2(-(z2-z),x2-x);
         put(rail,mx,my+.38,mz,1,1,1,ry);put(rail,mx,my+.8,mz,1,1,1,ry);}}}
     for(let h=0;h<2;h++){const x=c[0]+(h?-3.5:3.5),z=c[1]+(h?-3.5:3.5),y=Hh(x,z);put(hay,x,y+.6,z,1,1,1,r()*6);put(hayT,x,y+1.55,z,1,1,1,0);}
     for(let k=0;k<4;k++){const g=new THREE.Group(),b=new THREE.Mesh(sbody,swh);b.scale.set(1.2,.95,1);b.position.y=.75;g.add(b);
       const hd=new THREE.Mesh(gh,sdk);hd.position.set(.66,.82,0);hd.scale.set(1.1,1,.9);g.add(hd);
       for(const [lx,lz] of[[.3,.22],[.3,-.22],[-.3,.22],[-.3,-.22]]){const l=new THREE.Mesh(gl,sdk);l.position.set(lx,.25,lz);g.add(l);}
       const x=c[0]+(r()-.5)*8,z=c[1]+(r()-.5)*8;g.position.set(x,Hh(x,z),z);g.rotation.y=r()*6;F.add(g);LOB.fun.sheep.push({g,cx:c[0],cz:c[1],R:R-1.4,tx:x,tz:z,w:r()*3,sp:.5+r()*.3});}}
   [post,rail,hay,hayT].forEach(done);}
  // ---- campfire camp near the spawn ----
  {let c=null;for(const [ox,oz] of[[-33,20],[-36,14],[-30,24],[-38,22],[-34,28]]){if(bOk(ox,oz,0)){c=[ox,oz];break;}}
   if(c){const g=new THREE.Group(),y=Hh(c[0],c[1]);g.position.set(c[0],y,c[1]);F.add(g);
     const sm=mk(0x8a8f98),lg=mk(0x5a3a22);
     for(let i=0;i<9;i++){const a=i/9*6.283,m=new THREE.Mesh(new THREE.DodecahedronGeometry(.32,0),sm);m.position.set(Math.cos(a)*1.1,.12,Math.sin(a)*1.1);m.scale.set(1,.7,1);g.add(m);}
     for(let i=0;i<5;i++){const a=i/5*6.283,m=new THREE.Mesh(new THREE.CylinderGeometry(.09,.11,1.3,6),lg);m.position.set(Math.cos(a)*.3,.55,Math.sin(a)*.3);m.rotation.set(Math.sin(a)*.7,0,-Math.cos(a)*.7);g.add(m);}
     const fm=new THREE.SpriteMaterial({map:lobGlow(),color:0xff8a1c,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:.95}),fl=[];
     for(let i=0;i<4;i++){const s=new THREE.Sprite(fm);s.scale.set(1.4-i*.2,2.2-i*.3,1);s.position.y=.9+i*.1;g.add(s);fl.push(s);}
     const gw=new THREE.Sprite(new THREE.SpriteMaterial({map:lobGlow(),color:0xffa040,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:.5}));gw.scale.setScalar(9);gw.position.y=1.1;g.add(gw);
     const li=new THREE.PointLight(0xff9a4a,.9,24,2);li.position.y=1.4;g.add(li);
     for(const [tx,tz,col,ry] of[[-4.2,-1.8,0xe85a4a,.5],[3.8,-3.4,0x4a8ae8,-.4]]){const t=new THREE.Mesh(new THREE.ConeGeometry(2.1,2.3,4),mk(col));t.position.set(tx,1.15,tz);t.rotation.y=Math.PI/4+ry;g.add(t);}
     for(const a of[0,2.1,4.2]){const l=new THREE.Mesh(new THREE.CylinderGeometry(.28,.28,1.5,8),lg);l.rotation.z=Math.PI/2;l.rotation.y=a;l.position.set(Math.cos(a+.5)*2.5,.3,Math.sin(a+.5)*2.5);g.add(l);}
     LOB.fun.fire={x:c[0],y:y,z:c[1],fl,gw,li};}}
  // ---- ferris wheel ----
  {const p=bSpot(mulb(99),50,95,14)||[60,60],x=p[0],z=p[1],y=Hh(x,z),g=new THREE.Group();g.position.set(x,y-.2,z);g.rotation.y=Math.atan2(-x,-z);F.add(g);
   const steel=mk(0xe9edf2,{flatShading:false,roughness:.5,metalness:.3}),leg=new THREE.BoxGeometry(.7,15.2,.7);
   for(const zz of[-1.7,1.7])for(const sx of[-1,1]){const m=new THREE.Mesh(leg,steel);m.position.set(sx*2.55,7.1,zz);m.rotation.z=sx*.343;g.add(m);}
   const W=new THREE.Group();W.position.y=14;g.add(W);
   const hub=new THREE.Mesh(new THREE.CylinderGeometry(1,1,4.2,12),mk(0xff5a7a));hub.rotation.x=Math.PI/2;W.add(hub);
   for(const zz of[-1.5,1.5]){const rm=new THREE.Mesh(new THREE.TorusGeometry(10,.28,6,48),mk(0xff5a7a,{flatShading:false}));rm.position.z=zz;W.add(rm);const rm2=new THREE.Mesh(new THREE.TorusGeometry(5.5,.16,6,32),steel);rm2.position.z=zz;W.add(rm2);
     for(let i=0;i<8;i++){const sp=new THREE.Mesh(new THREE.BoxGeometry(.16,20,.16),steel);sp.rotation.z=i*Math.PI/8;sp.position.z=zz;W.add(sp);}}
   const bulb=new THREE.MeshBasicMaterial({color:0x777777}),bg=new THREE.SphereGeometry(.2,6,5);
   for(let i=0;i<32;i++){const a=i/32*6.283,b=new THREE.Mesh(bg,bulb);b.position.set(Math.cos(a)*10.3,Math.sin(a)*10.3,i%2?1.5:-1.5);W.add(b);}
   const cols=[0xff5a5a,0xffb23a,0xffe24a,0x5ae07a,0x4ab8ff,0x9a6aff,0xff7ac8,0x5affd0];const pv=[];
   for(let i=0;i<12;i++){const a=i/12*6.283,pg=new THREE.Group();pg.position.set(Math.cos(a)*10,Math.sin(a)*10,0);W.add(pg);
     const cab=new THREE.Mesh(new THREE.BoxGeometry(2.1,1.5,2.7),mk(cols[i%8]));cab.position.y=-1.5;pg.add(cab);
     const roof=new THREE.Mesh(new THREE.ConeGeometry(1.9,.8,4),mk(0xffffff));roof.position.y=-.5;roof.rotation.y=Math.PI/4;pg.add(roof);pv.push(pg);}
   colliders.push({x:x,z:z,r:2.2,rt:2.2,top:y+15,mesh:false});LOB.fun.wheel={W,pv,bulb};}
  // ---- hot air balloons ----
  {const stripes=[0xff4a4a,0xffffff,0xffb62a,0xffffff,0x4ab0ff,0xffffff,0x6ad46a,0xffffff];
   for(let i=0;i<3;i++){const g=new THREE.Group(),sg=new THREE.SphereGeometry(5,24,16),pos=sg.attributes.position,col=new Float32Array(pos.count*3),cc=new THREE.Color(),pal=[[0xff4a4a,0xfff0e0],[0x4ab0ff,0xffe05a],[0xb06aff,0xffffff]][i];
     for(let v=0;v<pos.count;v++){const a=Math.atan2(pos.getZ(v),pos.getX(v)),k=((a/6.283+1)*8|0)%2;cc.setHex(pal[k]);col[v*3]=cc.r;col[v*3+1]=cc.g;col[v*3+2]=cc.b;}
     sg.setAttribute('color',new THREE.BufferAttribute(col,3));const env=new THREE.Mesh(sg,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7,emissive:0x221a10,emissiveIntensity:.4}));env.scale.y=1.2;env.position.y=3;g.add(env);
     const bk=new THREE.Mesh(new THREE.BoxGeometry(1.8,1.2,1.8),mk(0x8a5a32));bk.position.y=-5;g.add(bk);
     const pts=[];for(const [bx,bz] of[[-.8,-.8],[.8,-.8],[.8,.8],[-.8,.8]]){pts.push(bx,-4.4,bz,bx*3.4,.4,bz*3.4);}
     const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));g.add(new THREE.LineSegments(gg,new THREE.LineBasicMaterial({color:0x3a2a1a})));
     const bf=new THREE.Sprite(new THREE.SpriteMaterial({map:lobGlow(),color:0xffa040,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:.5,fog:false}));bf.scale.setScalar(5);bf.position.y=-2.6;g.add(bf);
     g.scale.setScalar(1.3);F.add(g);LOB.fun.balloons.push({g,cx:(i-1)*70,cz:-20+i*50,R:35+i*15,h:55+i*14,a:r()*6.283,sp:.03+i*.008,bf:bf.material});}}
  // ---- flying lanterns (night) ----
  {const lm=new THREE.SpriteMaterial({map:lobGlow(),color:0xffc060,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:0,fog:false});LOB.fun.lanM=lm;
   for(let i=0;i<34;i++){const s=new THREE.Sprite(lm);s.scale.setScalar(1.6+r());s.position.set((r()-.5)*220,r()*60,(r()-.5)*220);F.add(s);LOB.fun.lan.push({s,sp:1.4+r()*1.2,ph:r()*6});}}
  // ---- collectible gems ----
  {const gg=new THREE.OctahedronGeometry(.5,0),cols=[0x4ad8ff,0xff5ac8,0xffe04a,0x6aff8a,0xb07aff];
   for(let i=0;i<36;i++){const p=bSpot(r,6,135,-1);if(!p)continue;const m=new THREE.Mesh(gg,new THREE.MeshStandardMaterial({color:cols[i%5],emissive:cols[i%5],emissiveIntensity:.8,roughness:.2,metalness:.3,flatShading:true})),y=Hh(p[0],p[1])+1.3;m.scale.set(.8,1.3,.8);m.position.set(p[0],y,p[1]);F.add(m);
     const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:lobGlow(),color:cols[i%5],blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:.6}));gl.scale.setScalar(2.2);m.add(gl);
     LOB.fun.gems.push({m,y,ph:r()*6,x:p[0],z:p[1]});}
   LOB.gemN=0;LOB.gemT=LOB.fun.gems.length;}
}
{const le=lobbyEnter;lobbyEnter=function(){le();try{lobbyFun();}catch(e){console.error('fun',e);}LOB.pt=0;};}
{const ll=lobbyLeave;lobbyLeave=function(){ll();LOB.F=null;LOB.fun=null;};}
function gemCap(){const d=new Date().toISOString().slice(0,10);if(!S.lg||S.lg.d!==d)S.lg={d,n:0};return S.lg;}
function funTick(dt,T){
  const f=LOB.fun,nt=LOB.nt||0,lp=P.pos;if(!f)return;
  for(const s of f.sheep){s.w-=dt;if(s.w<=0){s.w=2+Math.random()*4;const a=Math.random()*6.283,d=Math.random()*s.R;s.tx=s.cx+Math.cos(a)*d;s.tz=s.cz+Math.sin(a)*d;if(Math.random()<.4)s.stop=1+Math.random()*2;}
    let mv=0;if(s.stop>0)s.stop-=dt;else{const dx=s.tx-s.g.position.x,dz=s.tz-s.g.position.z,d=Math.hypot(dx,dz);if(d>.3){mv=1;const ty=Math.atan2(-dz,dx);let da=((ty-s.g.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI;s.g.rotation.y+=da*Math.min(1,dt*4);s.g.position.x+=dx/d*s.sp*dt;s.g.position.z+=dz/d*s.sp*dt;}}
    s.g.position.y=lobbyH(s.g.position.x,s.g.position.z)+(mv?Math.abs(Math.sin(T*8+s.cx))*.08:0);}
  if(f.wheel){const w=f.wheel;w.W.rotation.z-=dt*.12;for(const p of w.pv)p.rotation.z=-w.W.rotation.z;w.bulb.color.setRGB(.4+nt*.6,.4+nt*.5,.35+nt*.1);}
  for(const b of f.balloons){b.a+=dt*b.sp;b.g.position.set(b.cx+Math.cos(b.a)*b.R,b.h+Math.sin(T*.5+b.cx)*2.5,b.cz+Math.sin(b.a)*b.R);b.g.rotation.y+=dt*.05;b.bf.opacity=.25+nt*.75;}
  if(f.fire){const q=f.fire;for(let i=0;i<q.fl.length;i++){const k=1+Math.sin(T*(11+i*3)+i)*.18+Math.sin(T*23+i*2)*.1;q.fl[i].scale.set((1.4-i*.2)*k,(2.2-i*.3)*(1+(k-1)*1.6),1);}
    q.li.intensity=(.7+nt*.9)*(.85+Math.sin(T*17)*.1+Math.random()*.1);q.gw.material.opacity=.3+nt*.35;
    if(Math.random()<.5)emit(q.x+(Math.random()-.5)*.6,q.y+1,q.z+(Math.random()-.5)*.6,1,Math.random()<.5?0xffa030:0xffdc70,{spread:.5,up:2.2,life:1.4,size:.09,grav:-.1});}
  if(f.lanM){f.lanM.opacity=Math.min(.9,nt*1.1);for(const l of f.lan){l.s.position.y+=dt*l.sp;l.s.position.x+=Math.sin(T*.4+l.ph)*dt*.6;if(l.s.position.y>80){l.s.position.y=lobbyH(l.s.position.x,l.s.position.z)+1;}}}
  let g=null;for(let i=f.gems.length-1;i>=0;i--){const e=f.gems[i];e.m.rotation.y+=dt*1.8;e.m.position.y=e.y+Math.sin(T*2+e.ph)*.25;
    if(Math.hypot(e.x-lp.x,e.z-lp.z)<1.7&&Math.abs(e.m.position.y-(lp.y+1))<2.4){
      const c=gemCap();if(c.n<20){c.n++;S.stones=(S.stones|0)+1;save();}else if(!LOB.capMsg){LOB.capMsg=1;toast&&toast('💎 Daily gem limit','You found 20 gems today. They still sparkle!');}
      LOB.gemN++;F_remove(e.m);f.gems.splice(i,1);tone&&tone('sine',900,1700,.15,.1);emit(e.x,e.y,e.z,14,0xffe9a0,{spread:2.5,up:2.5,life:.8,size:.16});
      const ch=$('#lobGem');if(ch)ch.textContent='💎 '+LOB.gemN+'/'+LOB.gemT;}}
}
function F_remove(m){m.parent&&m.parent.remove(m);}
{const xt=EXT.tick;EXT.tick=(dt,T)=>{xt(dt,T);if(LOB.on&&LOB.fun&&state==='play'&&!LOB.inRoom)funTick(dt,T);};}
{const c=document.createElement('div');c.id='lobGem';c.textContent='💎 0/36';document.body.appendChild(c);
 const f=()=>{c.style.display=(LOB.on&&!LOB.inRoom&&state==='play')?'flex':'none';requestAnimationFrame(f);};f();}
if(window.__TEST)Object.assign(window._LOB,{funTick});
