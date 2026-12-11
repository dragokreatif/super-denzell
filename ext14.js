/* ---------- Space & the Moon (Training + Pet Park, solo) ---------- */
ACH.push({id:'moon',n:'Moon Walker',d:'Fly into space and land on the Moon'},{id:'moonStars',n:'Moon Crystals',d:'Collect all 10 crystals on the Moon'},{id:'moonRings',n:'Ring Pilot',d:'Fly through all 8 rings above the Moon'},{id:'moonlings',n:'Moonling Friend',d:'Hug all 8 Moonlings'},{id:'moonMission',n:'Mission Complete',d:'Finish the Moon mission'});
TIPS.push('Fly straight up in Training or Pet Park. Space is waiting!');
document.body.insertAdjacentHTML('beforeend','<div id="spaceLoad"><div class="slStars"></div><div class="slStreak"></div><div class="slIn"><small id="slSub">LEAVING EARTH</small><b id="slTitle">BREAKING THROUGH THE SKY</b><div class="slBar"><i id="slFill"></i></div><span id="slPct">0%</span><p id="slTip"></p></div></div><div id="altHud"><span>ALTITUDE</span><b id="altN">0</b><em><i id="altF"></i></em></div><div id="moonHud"></div>');
const MOON={on:false,busy:0,g:null,hid:[],s:null,stars:[],portal:null,cr:[],ring:null,earth:null};
const MN={ph:0,t:0,dir:'up',built:false,tipT:0};
const MTIPS=['Mission: collect all 10 crystals, then the ring opens.','Step on the blue pads to launch into the sky.','Hug the Moonlings by walking up to them.','Fly through all 8 gold rings.','Watch out for meteors. They make a big boom!','The Moon has low gravity. Jump high!','Hold SPACE to fly and float around.','Collect all 10 glowing crystals.','Walk into the cyan ring to go home.','You can see Earth from up here.'];
function moonH(x,z){let h=.25*Math.sin(x*.07)*Math.cos(z*.05)+.12*Math.sin(x*.21+z*.17);
  for(const c of MOON.cr){const d=Math.hypot(x-c[0],z-c[1]);if(d<c[2]*1.7){const u=d/c[2];h+=c[3]*((u<1?-(1-u*u):0)+.38*Math.exp(-((u-1.1)*(u-1.1))/.035));}}
  return h*SS(Math.hypot(x,z),5,22);}
function regTex(){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d'),r=mulb(5);g.fillStyle='#8c8c90';g.fillRect(0,0,512,512);
  const id=g.getImageData(0,0,512,512),d=id.data;for(let i=0;i<d.length;i+=4){const n=(r()-.5)*20;d[i]+=n;d[i+1]+=n;d[i+2]+=n*1.05;}g.putImageData(id,0,0);
  for(let i=0;i<150;i++){const x=r()*512,y=r()*512,rad=2+r()*r()*20,dk=r()<.6;for(const ox of[-512,0,512])for(const oy of[-512,0,512]){const gr=g.createRadialGradient(x+ox,y+oy,0,x+ox,y+oy,rad);gr.addColorStop(0,dk?'rgba(40,40,46,.55)':'rgba(220,220,225,.4)');gr.addColorStop(.75,dk?'rgba(70,70,76,.25)':'rgba(190,190,195,.18)');gr.addColorStop(1,'rgba(128,128,128,0)');g.fillStyle=gr;g.beginPath();g.arc(x+ox,y+oy,rad,0,6.283);g.fill();}}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;}
function earthTex(){const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d');g.fillStyle='#1f5fb8';g.fillRect(0,0,512,256);const r=mulb(42);
  for(let i=0;i<16;i++){g.fillStyle=['#3c9a4a','#4aa655','#b9a35a'][i%3];g.beginPath();const cx=r()*512,cy=40+r()*176;for(let k=0;k<9;k++){const a=k/9*6.283,rr=16+r()*34;g.lineTo(cx+Math.cos(a)*rr*1.4,cy+Math.sin(a)*rr);}g.closePath();g.fill();}
  g.fillStyle='rgba(255,255,255,.85)';g.fillRect(0,0,512,14);g.fillRect(0,242,512,14);
  for(let i=0;i<46;i++){g.fillStyle='rgba(255,255,255,'+(.25+r()*.4)+')';g.beginPath();g.ellipse(r()*512,r()*256,10+r()*40,3+r()*7,0,0,6.283);g.fill();}
  const t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;return t;}
function flagTex(){const c=document.createElement('canvas');c.width=128;c.height=80;const g=c.getContext('2d');g.fillStyle='#ffcf33';g.fillRect(0,0,128,80);g.fillStyle='#d6402a';g.fillRect(0,0,128,10);g.fillRect(0,70,128,10);g.fillStyle='#14102a';g.font='700 46px sans-serif';g.textAlign='center';g.fillText('SD',64,56);return new THREE.CanvasTexture(c);}
function moonBuild(){
  const G=MOON.g=new THREE.Group();scene.add(G);const r=mulb(777);MOON.cr=[];
  for(let i=0;i<40;i++){const a=r()*6.283,d=26+r()*250;const rad=6+r()*r()*30;MOON.cr.push([Math.cos(a)*d,Math.sin(a)*d,rad,1+rad*.12+r()*1.2]);}
  const N=220,geo=new THREE.PlaneGeometry(900,900,N,N).rotateX(-Math.PI/2),pos=geo.attributes.position,col=new Float32Array(pos.count*3);
  for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i),h=moonH(x,z);pos.setY(i,h);const n=.5+.5*Math.sin(x*.9)*Math.cos(z*1.3),k=.3+h*.03+n*.05+(r()-.5)*.05;col[i*3]=k*.98;col[i*3+1]=k;col[i*3+2]=k*1.04;}
  geo.setAttribute('uv2',geo.attributes.uv);geo.attributes.uv.array.forEach((v,i)=>geo.attributes.uv.array[i]=v*34);geo.setAttribute('color',new THREE.BufferAttribute(col,3));geo.computeVertexNormals();
  const rt=regTex();const gm0=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0,map:rt,bumpMap:rt,bumpScale:.5}));gm0.receiveShadow=true;gm0.frustumCulled=false;G.add(gm0);
  // rocks
  const rm=new THREE.MeshStandardMaterial({color:0x4a4a52,roughness:1,flatShading:true});
  for(let i=0;i<70;i++){const a=r()*6.283,d=12+r()*230,x=Math.cos(a)*d,z=Math.sin(a)*d,s=.4+r()*r()*3.2;const m=new THREE.Mesh(new THREE.DodecahedronGeometry(s,0),rm);m.position.set(x,moonH(x,z)+s*.35,z);m.rotation.set(r()*3,r()*3,r()*3);m.scale.y=.7;m.castShadow=m.receiveShadow=true;G.add(m);if(s>1.1)colliders.push({x,z,r:s*.85,rt:s*.85,top:m.position.y+s*.6,mesh:false});}
  // earth
  const eg=new THREE.Group();eg.position.set(-170,150,-330);G.add(eg);
  const em=new THREE.Mesh(new THREE.SphereGeometry(55,48,32),new THREE.MeshBasicMaterial({map:earthTex(),fog:false}));eg.add(em);MOON.earth=em;
  eg.add(new THREE.Mesh(new THREE.SphereGeometry(60,32,20),new THREE.MeshBasicMaterial({color:0x7fc0ff,transparent:true,opacity:.22,side:THREE.BackSide,blending:THREE.AdditiveBlending,depthWrite:false,fog:false})));
  // flag
  const fx=9,fz=-7,fy=moonH(fx,fz);const pole=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,4,8),new THREE.MeshStandardMaterial({color:0xdddddd,metalness:.6,roughness:.4}));pole.position.set(fx,fy+2,fz);G.add(pole);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(2.1,1.3),new THREE.MeshBasicMaterial({map:flagTex(),side:THREE.DoubleSide,fog:false}));fl.position.set(fx+1.1,fy+3.3,fz);G.add(fl);
  // little base
  const bx=-16,bz=-12,by=moonH(bx,bz);const dome=new THREE.Mesh(new THREE.SphereGeometry(3.4,24,14,0,6.283,0,1.571),new THREE.MeshStandardMaterial({color:0xf2f4ff,roughness:.45,metalness:.2}));dome.position.set(bx,by,bz);dome.castShadow=true;G.add(dome);
  const dr=new THREE.Mesh(new THREE.BoxGeometry(1.2,1.8,.3),new THREE.MeshStandardMaterial({color:0x4fd0ff,emissive:0x1a90c0,emissiveIntensity:1.2}));dr.position.set(bx,by+.9,bz+3.3);G.add(dr);
  const an=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,5,6),new THREE.MeshStandardMaterial({color:0xcfcfd6}));an.position.set(bx+2,by+4,bz-1);G.add(an);
  colliders.push({x:bx,z:bz,r:3.3,rt:3.3,top:by+3.4,mesh:false});
  // return ring + beam
  const px=14,pz=14,py=moonH(px,pz);const pg=new THREE.Group();pg.position.set(px,py+2,pz);G.add(pg);
  pg.add(new THREE.Mesh(new THREE.TorusGeometry(1.9,.2,12,40),new THREE.MeshStandardMaterial({color:0x6af0ff,emissive:0x3ad0ff,emissiveIntensity:2.2})));
  const disc=new THREE.Mesh(new THREE.CircleGeometry(1.8,32),new THREE.MeshBasicMaterial({color:0x7fe8ff,transparent:true,opacity:.35,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));pg.add(disc);
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,60,12,1,true),new THREE.MeshBasicMaterial({color:0x7fe8ff,transparent:true,opacity:.2,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));beam.position.y=28;pg.add(beam);
  const pmats=[];pg.traverse(o=>{if(o.isMesh)pmats.push(o.material);});MOON.portal={g:pg,x:px,z:pz,y:py+2,mats:pmats,open:false,msgT:0};moonPortal(false);
  // crystals
  MOON.stars=[];const cm=new THREE.MeshStandardMaterial({color:0xffe14a,emissive:0xffb800,emissiveIntensity:1.8,roughness:.3});
  for(let i=0;i<10;i++){const a=i/10*6.283+r()*.5,d=30+r()*190,x=Math.cos(a)*d,z=Math.sin(a)*d;const m=new THREE.Mesh(new THREE.OctahedronGeometry(.7,0),cm);m.scale.y=1.5;m.position.set(x,moonH(x,z)+1.8,z);G.add(m);const bm2=new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,50,6,1,true),new THREE.MeshBasicMaterial({color:0xffe14a,transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));bm2.position.set(x,moonH(x,z)+25,z);G.add(bm2);MOON.stars.push({m,b:bm2,x,z,y:m.position.y,got:false});}
  MOON.got=0;
  moonExtras(G,r);
}

/* ---- more moon: sky, mountains, moonlings, pads, rings, UFO, meteors ---- */
function moonExtras(G,r){
  // star field + milky way (follows the camera)
  const N=2600,sp=new Float32Array(N*3),sc=new Float32Array(N*3);
  for(let i=0;i<N;i++){let x,y,z;if(i<1500){x=r()*2-1;y=r()*2-1;z=r()*2-1;}else{const a=r()*6.283,b=(r()-.5)*(r()-.5)*.9;x=Math.cos(a);z=Math.sin(a);y=b;const t=y*.8;const yy=x*.5+t;y=yy;z=z*.9+x*.4;}
    const l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l;sp[i*3]=x*370;sp[i*3+1]=y*370;sp[i*3+2]=z*370;const w=i<1500?.6+r()*.4:.35+r()*.35,tn=r();sc[i*3]=w*(tn<.2?1:.85+tn*.15);sc[i*3+1]=w*(tn>.8?.85:.95);sc[i*3+2]=w*(tn>.6?1:.8);}
  const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(sp,3));sg.setAttribute('color',new THREE.BufferAttribute(sc,3));
  MOON.sky=new THREE.Points(sg,new THREE.PointsMaterial({size:1.7,sizeAttenuation:false,vertexColors:true,fog:false,depthWrite:false,transparent:true,opacity:.95}));MOON.sky.frustumCulled=false;MOON.sky.renderOrder=-5;G.add(MOON.sky);
  // far mountains
  const mm=new THREE.MeshStandardMaterial({color:0x3c3c44,roughness:1,flatShading:true});
  for(let i=0;i<34;i++){const a=i/34*6.283+r()*.1,d=360+r()*70,h=26+r()*r()*95,w=40+r()*70;const m=new THREE.Mesh(new THREE.ConeGeometry(w,h,6+((r()*3)|0),1),mm);m.position.set(Math.cos(a)*d,h/2-6,Math.sin(a)*d);m.rotation.y=r()*3;m.castShadow=false;G.add(m);}
  // moonlings
  MOON.ml=[];const bm=new THREE.MeshStandardMaterial({color:0xf4f6ff,roughness:.5}),em=new THREE.MeshBasicMaterial({color:0x10122a}),gl=new THREE.MeshBasicMaterial({color:0xffffff});
  const cols=[0x6af0ff,0xff7ad0,0xffe14a,0x8affa0,0xb08aff,0xff9a5a,0x6aa8ff,0xff6a8a];
  for(let i=0;i<8;i++){const a=i/8*6.283+.4,d=22+r()*70,x=Math.cos(a)*d,z=Math.sin(a)*d;const g=new THREE.Group();
    const b=new THREE.Mesh(new THREE.SphereGeometry(.55,16,12),bm);b.scale.y=.9;b.position.y=.55;b.castShadow=true;g.add(b);
    for(const sx of[-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.13,10,8),em);e.position.set(sx*.2,.68,.46);e.scale.z=.6;g.add(e);const h=new THREE.Mesh(new THREE.SphereGeometry(.045,6,6),gl);h.position.set(sx*.2+.04,.73,.54);g.add(h);
      const ft=new THREE.Mesh(new THREE.SphereGeometry(.14,8,6),bm);ft.position.set(sx*.25,.08,.1);ft.scale.y=.6;g.add(ft);}
    const st=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,.4,5),bm);st.position.y=1.25;g.add(st);
    const tip=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),new THREE.MeshBasicMaterial({color:cols[i]}));tip.position.y=1.47;g.add(tip);
    g.position.set(x,moonH(x,z),z);G.add(g);MOON.ml.push({g,hx:x,hz:z,x,z,y:g.position.y,vy:0,tx:x,tz:z,t:r()*2,cd:0,hug:false,col:cols[i],face:0});}
  MOON.hugs=0;
  // launch pads
  MOON.pads=[];for(let i=0;i<6;i++){const a=i/6*6.283+.9,d=34+r()*110,x=Math.cos(a)*d,z=Math.sin(a)*d,y=moonH(x,z);
    const pm=new THREE.Mesh(new THREE.CylinderGeometry(1.5,1.7,.25,20),new THREE.MeshStandardMaterial({color:0x1a2640,emissive:0x2fd0ff,emissiveIntensity:1.6}));pm.position.set(x,y+.12,z);G.add(pm);
    const rg=new THREE.Mesh(new THREE.TorusGeometry(1.2,.07,8,24),new THREE.MeshBasicMaterial({color:0x9ff4ff,fog:false}));rg.rotation.x=Math.PI/2;rg.position.set(x,y+.35,z);G.add(rg);MOON.pads.push({x,z,y,rg,cd:0});}
  // ring course
  MOON.rings=[];MOON.rgot=0;const rmt=new THREE.MeshStandardMaterial({color:0xffd84a,emissive:0xffb000,emissiveIntensity:1.8,roughness:.3});
  for(let i=0;i<8;i++){const a=i/8*6.283+.2,d=45+i*14,x=Math.cos(a)*d,z=Math.sin(a)*d,y=14+i*5+moonH(x,z);const m=new THREE.Mesh(new THREE.TorusGeometry(3.4,.3,10,32),rmt);m.position.set(x,y,z);m.rotation.y=a+Math.PI/2;G.add(m);MOON.rings.push({m,x,y,z,got:false});}
  // ufo
  const u=new THREE.Group();const um=new THREE.MeshStandardMaterial({color:0xc9d0e0,metalness:.7,roughness:.3});
  const disc=new THREE.Mesh(new THREE.SphereGeometry(4,24,10),um);disc.scale.y=.28;u.add(disc);
  const dome=new THREE.Mesh(new THREE.SphereGeometry(1.8,18,10,0,6.283,0,1.571),new THREE.MeshStandardMaterial({color:0x9fe8ff,transparent:true,opacity:.7,emissive:0x2a90b0,emissiveIntensity:.8}));dome.position.y=.7;u.add(dome);
  for(let i=0;i<8;i++){const l=new THREE.Mesh(new THREE.SphereGeometry(.2,6,6),new THREE.MeshBasicMaterial({color:i%2?0xff5a8a:0x7ff0ff}));const a=i/8*6.283;l.position.set(Math.cos(a)*3.5,-.1,Math.sin(a)*3.5);u.add(l);}
  const cone=new THREE.Mesh(new THREE.ConeGeometry(5,30,24,1,true),new THREE.MeshBasicMaterial({color:0x9ff4ff,transparent:true,opacity:.16,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));cone.position.y=-15;cone.rotation.x=Math.PI;u.add(cone);
  u.position.set(60,42,0);G.add(u);MOON.ufo={g:u,a:0};
  MOON.met=[];MOON.metT=3;MOON.dustT=0;
}
function moonMeteor(){const a=Math.random()*6.283,d=130+Math.random()*120,x=P.pos.x+Math.cos(a)*d,z=P.pos.z+Math.sin(a)*d,y=170+Math.random()*60;
  const tx=P.pos.x+(Math.random()-.5)*260,tz=P.pos.z+(Math.random()-.5)*260;const dir=new THREE.Vector3(tx-x,moonH(tx,tz)-y,tz-z).normalize();
  const m=new THREE.Mesh(new THREE.CylinderGeometry(.35,.05,16,6),new THREE.MeshBasicMaterial({color:0xffc890,transparent:true,opacity:.95,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));
  m.position.set(x,y,z);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,-1,0),dir);MOON.g.add(m);MOON.met.push({m,dir,tx,tz});}
function moonFun(dt,T){
  const G=MOON.g;if(!G)return;
  MOON.sky.position.copy(camera.position);
  // dust under feet
  MOON.dustT-=dt;const sp=Math.hypot(P.vel.x,P.vel.z);if(MOON.dustT<=0&&P.onGround&&sp>3){MOON.dustT=.1;emit(P.pos.x,P.pos.y+.05,P.pos.z,2,0xa6a6ae,{spread:1.3,up:1.5,life:1.2,size:.5});}
  // moonlings
  for(const o of MOON.ml){const dx=P.pos.x-o.x,dz=P.pos.z-o.z,dp=Math.hypot(dx,dz);o.cd-=dt;
    const gy=moonH(o.x,o.z);
    if(o.y<=gy+.001&&o.vy<=0){o.y=gy;o.vy=0;o.t-=dt;
      if(o.t<=0){if(dp<8&&dp>1.6){o.tx=P.pos.x-dx/dp*1.2;o.tz=P.pos.z-dz/dp*1.2;}else if(dp<=1.6){o.tx=o.x;o.tz=o.z;}else{const a=Math.random()*6.283,rr=4+Math.random()*5;o.tx=o.hx+Math.cos(a)*rr;o.tz=o.hz+Math.sin(a)*rr;}
        const tl=Math.hypot(o.tx-o.x,o.tz-o.z)||1;o.hvx=(o.tx-o.x)/tl*Math.min(5,tl*1.5);o.hvz=(o.tz-o.z)/tl*Math.min(5,tl*1.5);o.vy=6+Math.random()*3;o.face=Math.atan2(o.hvx,o.hvz);o.t=.6+Math.random()*1.6;}
      if(dp<2.1&&o.cd<=0){o.cd=3;o.vy=10;o.hvx=o.hvz=0;if(!o.hug){o.hug=true;MOON.hugs++;if(MOON.hugs>=8){ach('moonlings');S.stones=(S.stones||0)+2;save();toast('All 8 Moonlings hugged!','+2 Power Stones');}else toast('Moonling hugged '+MOON.hugs+'/8','💞');}
        emit(o.x,o.y+1.3,o.z,10,0xff7aa8,{spread:1.6,up:3,life:.9,size:.3});tone('sine',600,1100,.15,.07);}}
    else{o.vy-=4.4*dt;o.y+=o.vy*dt;o.x+=(o.hvx||0)*dt;o.z+=(o.hvz||0)*dt;if(o.y<gy){o.y=gy;o.vy=0;}}
    o.g.position.set(o.x,o.y,o.z);o.g.rotation.y+=(o.face-o.g.rotation.y)*Math.min(1,dt*8);const sq=o.y-gy<.05?1+Math.sin(T*6)*.03:1.12;o.g.scale.set(1/Math.sqrt(sq),sq,1/Math.sqrt(sq));}
  // pads
  for(const p of MOON.pads){p.cd-=dt;p.rg.rotation.z+=dt*2;p.rg.position.y=p.y+.35+Math.sin(T*3+p.x)*.08;
    if(p.cd<=0&&Math.hypot(P.pos.x-p.x,P.pos.z-p.z)<1.7&&P.pos.y-p.y<1.6){p.cd=.8;P.vel.y=19;P.onGround=false;P.flying=false;tone('sine',300,1100,.35,.14);emit(p.x,p.y+.3,p.z,26,0x6af0ff,{spread:2.4,up:6,life:.7,size:.32});}}
  // rings
  for(const q of MOON.rings){if(q.got)continue;q.m.rotation.z+=dt*.8;if(Math.hypot(P.pos.x-q.x,P.pos.y+.9-q.y,P.pos.z-q.z)<3.4){q.got=true;q.m.material=q.m.material.clone();q.m.material.emissive.setHex(0x38ffa0);q.m.material.color.setHex(0x38ffa0);MOON.rgot++;P.ki=100;tone('sine',700,1700,.25,.1);emit(q.x,q.y,q.z,34,0xffe14a,{spread:5,life:.8,size:.35});
      if(MOON.rgot>=8){ach('moonRings');S.stones=(S.stones||0)+2;save();toast('All 8 rings!','+2 Power Stones');}else toast('Ring '+MOON.rgot+'/8','Ki refilled');}}
  // ufo
  const u=MOON.ufo;u.a+=dt*.18;u.g.position.set(Math.cos(u.a)*70,40+Math.sin(T*.8)*2,Math.sin(u.a)*70);u.g.rotation.y+=dt*.9;
  // meteors
  MOON.metT-=dt;if(MOON.metT<=0){MOON.metT=3+Math.random()*4;moonMeteor();}
  for(let i=MOON.met.length-1;i>=0;i--){const q=MOON.met[i];q.m.position.addScaledVector(q.dir,dt*110);const gy=moonH(q.m.position.x,q.m.position.z);
    if(q.m.position.y<gy+1||q.m.position.y<-2){const x=q.m.position.x,z=q.m.position.z;emit(x,gy+.5,z,40,0xffb070,{spread:7,up:7,life:1,size:.5});emit(x,gy+.5,z,30,0xa6a6ae,{spread:6,up:3,life:1.6,size:.8});
      const d=Math.hypot(x-P.pos.x,z-P.pos.z);if(d<70)shake=Math.max(shake,.35*(1-d/70));shock({x,z},0xffc890,6,.7,gy+.15);G.remove(q.m);q.m.geometry.dispose();MOON.met.splice(i,1);}}
}
function moonPortal(open){const p=MOON.portal;if(!p)return;p.open=open;const c=open?0x6af0ff:0xff4a4a;for(const mt of p.mats){if(mt.emissive)mt.emissive.setHex(open?0x3ad0ff:0xc01818);mt.color.setHex(open?(mt.emissive?0x6af0ff:0x7fe8ff):(mt.emissive?0xff4a4a:0xff6a6a));}}
function moonEnter(){
  const s=MOON.s={x:P.pos.x,z:P.pos.z,C:colliders.slice(),S:solids.slice(),PARKH,pet:PET.on,env:scene.environment,fd:scene.fog.density,fc:scene.fog.color.getHex(),st:curStage};
  MOON.hid=[];for(const o of scene.children){if(o.isLight||o===sun.target||o===sky||o===points||o===hero.root||!o.visible)continue;o.visible=false;MOON.hid.push(o);}
  colliders.splice(0,colliders.length);solids.splice(0,solids.length);
  moonBuild();PARKH=moonH;PET.on=false;curStage=0;GRAV=.2;GLARE=.22;scene.environment=null;
  scene.fog.color.set(0x000006);scene.fog.density=.0003;fogBase.set(0x000006);
  sun.color.set(0xffffff);SUN_I=1.15;hemi.color.set(0x4a4e62);hemi.groundColor.set(0x16161c);HEMI_I=.28;sun.intensity=SUN_I;hemi.intensity=HEMI_I;
  su.uTop.value.setRGB(0,0,.004);su.uMid.value.setRGB(0,0,.008);su.uHor.value.setRGB(.01,.012,.03);su.uSunC.value.setRGB(1,1,1);su.uCloudD.value.setRGB(0,0,0);su.uStar.value=1;
  P.pos.set(0,moonH(0,0)+.6,0);P.vel.set(0,0,0);P.onGround=true;hero.root.position.copy(P.pos);
  MOON.on=true;MOON.got=0;MOON.done=false;S.moons=(S.moons||0)+1;ach('moon');save();
}
function moonLeave(){
  const s=MOON.s;if(!s)return;
  if(MOON.g){scene.remove(MOON.g);MOON.g.traverse(o=>{if(o.geometry)o.geometry.dispose();});MOON.g=null;}
  for(const o of MOON.hid)o.visible=true;MOON.hid=[];
  colliders.splice(0,colliders.length,...s.C);solids.splice(0,solids.length,...s.S);
  PARKH=s.PARKH;PET.on=s.pet;scene.environment=s.env;curStage=s.st;GRAV=1;GLARE=1;MOON.on=false;
  scene.fog.density=s.fd;scene.fog.color.setHex(s.fc);fogBase.setHex(s.fc);
  if(s.pet){PK.envMode='';PK.palT=0;}else applyStage(s.st,false);
  P.pos.set(s.x,terrainH(s.x,s.z)+2,s.z);P.vel.set(0,0,0);P.onGround=false;hero.root.position.copy(P.pos);MOON.s=null;
  $('#moonHud').style.display='none';
}
function moonTrip(dir){
  if(MOON.busy||state!=='play'||cine)return;MOON.busy=1;MN.ph=0;MN.t=0;MN.dir=dir;MN.built=false;MN.tipT=0;
  const up=dir==='up',el=$('#spaceLoad');
  $('#slSub').textContent=up?'LEAVING EARTH':'LEAVING THE MOON';$('#slTitle').textContent=up?'BREAKING THROUGH THE SKY':'HEADING HOME';
  $('#slFill').style.width='0%';$('#slPct').textContent='0%';$('#slTip').textContent='💡 '+MTIPS[(Math.random()*MTIPS.length)|0];
  el.classList.add('on');el.classList.toggle('rush',true);tone('sawtooth',90,900,1.8,.12);
}
function moonStop(){ // quit to title while away
  if(MOON.on||MOON.s)moonLeave();MOON.busy=0;$('#spaceLoad').classList.remove('on','rush');$('#altHud').classList.remove('on');
}
{const xe=EXT.end;EXT.end=()=>{moonStop();xe();};}
function moonTick(dt,T){
  const solo=!NET.on&&(MODE==='train'||MODE==='pets')&&!LOB.on;
  const alt=Math.max(0,P.pos.y-(typeof terrainH==='function'?terrainH(P.pos.x,P.pos.z):0));
  // altitude meter on the way up
  const showAlt=state==='play'&&solo&&!MOON.on&&!MOON.busy&&alt>45;
  $('#altHud').classList.toggle('on',showAlt);
  if(showAlt){$('#altN').textContent=Math.round(P.pos.y)+' m';$('#altF').style.width=Math.min(100,P.pos.y/(ROOF_Y-6)*100)+'%';
    if(P.pos.y>120&&!MN.hint){MN.hint=1;toast('Keep flying up!','Space is above the clouds');}}
  if(P.pos.y<30)MN.hint=0;
  if(state==='play'&&!MOON.busy&&!MOON.on&&P.pos.y>ROOF_Y-7){
    if(solo&&!cine&&!paused)moonTrip('up');
    else if(NET.on&&!MN.nohint){MN.nohint=1;toast('Space trips are solo','Leave the online game to fly to the Moon');setTimeout(()=>MN.nohint=0,6000);}}
  if(MOON.on&&!MOON.busy&&state==='play'){
    const pt=MOON.portal;MOON.earth.rotation.y+=dt*.03;
    if(pt){pt.g.rotation.y+=dt*.8;pt.msgT-=dt;if(Math.hypot(P.pos.x-pt.x,P.pos.z-pt.z)<2.5&&Math.abs(P.pos.y+.9-pt.y)<3.4){if(MOON.done)moonTrip('down');else if(pt.msgT<=0){pt.msgT=3;toast('The ring is locked','Collect all 10 crystals first ('+MOON.got+'/10)');tone('square',200,120,.25,.08);}}}
    moonFun(dt,T);
    for(const s of MOON.stars){if(s.got)continue;s.m.rotation.y+=dt*2;s.m.position.y=s.y+Math.sin(T*2+s.x)*.25;if(Math.hypot(P.pos.x-s.x,P.pos.z-s.z)<1.9&&Math.abs(P.pos.y+.9-s.m.position.y)<2.6){s.got=true;s.m.visible=false;MOON.got++;tone('sine',700,1500,.2,.1);emit(s.x,s.m.position.y,s.z,22,0xffe14a,{spread:3,life:.6,size:.3});
      s.b.visible=false;if(MOON.got>=10){MOON.done=true;moonPortal(true);ach('moonStars');ach('moonMission');const first=!(S.moonM>0),rw=first?8:3;S.moonM=(S.moonM||0)+1;S.stones=(S.stones||0)+rw;save();shock({x:P.pos.x,z:P.pos.z},0xffe14a,9,.9,P.pos.y);flash(.5);tone('sine',500,1800,.6,.14);showBanner('MISSION COMPLETE','+'+rw+' POWER STONES',2);toast('The ring home is open!','Rings and Moonlings are bonus fun');}else toast('Moon crystal '+MOON.got+'/10','');}}
    const h=$('#moonHud');h.style.display='block';h.textContent=MOON.done?'🌙 Mission done! Go home any time · 🟡 '+MOON.rgot+'/8 · 💞 '+MOON.hugs+'/8':'🌙 MISSION: collect crystals ⭐ '+MOON.got+'/10 to unlock the ring home';
    if(P.pos.y<-5){P.pos.set(0,moonH(0,0)+1,0);P.vel.set(0,0,0);}
  }
  if(!MOON.busy)return;
  MN.t+=dt;const el=$('#spaceLoad');const up=MN.dir==='up';
  P.inv=Math.max(P.inv,2);
  if(MN.ph===0){const L=up?2:.5;if(up&&!MOON.on)P.vel.y=Math.max(P.vel.y,18);else P.vel.set(0,0,0);
    if(MN.t>=L){MN.ph=1;MN.t=0;el.classList.remove('rush');}}
  else if(MN.ph===1){const L=4.2,p=Math.min(1,MN.t/L),e=p*p*(3-2*p);P.vel.set(0,0,0);
    $('#slFill').style.width=(e*100).toFixed(0)+'%';$('#slPct').textContent=Math.round(e*100)+'%';
    MN.tipT+=dt;if(MN.tipT>1.4){MN.tipT=0;$('#slTip').textContent='💡 '+MTIPS[(Math.random()*MTIPS.length)|0];}
    if(e>.45&&!MN.built){MN.built=true;if(up)moonEnter();else moonLeave();}
    if(p>=1){MN.ph=2;MN.t=0;el.classList.remove('on');
      if(up){showBanner('THE MOON','LOW GRAVITY',1.6);toast('Moon mission','Collect all 10 crystals to open the ring home');}else toast('Welcome home','');}}
  else if(MN.ph===2){if(MN.t>.9){MOON.busy=0;}}
}
{const xm=EXT.tick;EXT.tick=(dt,T)=>{xm(dt,T);moonTick(dt,T);};}
if(window.__TEST)window._MOON={MOON,moonTrip,moonH,moonFun,get GRAV(){return GRAV}};
