/* ---------- Pet Park: the grassland world, toys, games and buttons ---------- */
const PK={g:null,hidden:[],saveC:null,saveS:null,env:{},envOld:null,lamps:[],lampM:null,swings:[],seesaw:null,cover:[],fount:null,spots:[],found:[],R:104,tm:0,envMode:'',palT:0,wxT:0,bar:null,bobber:null,line:null};
const PP=[{x:-24,z:20,R:4.2},{x:32,z:-30,R:5},{x:50,z:36,R:3.4}];
const PFLAT=[{x:-32,z:-36,R:16},{x:16,z:-16,R:9},{x:10,z:7,R:6},{x:0,z:0,R:6}];
const FINDS=[['Old shoe','👞',.25],['Shiny coin','🪙',.2],['Seashell','🐚',.15],['Acorn','🌰',.15],['Blue gem','💎',.07],['Golden bone','🦴',.06],['Star cookie','🍪',.06],['Rusty key','🗝️',.04],['Rainbow feather','🪶',.02]];
function parkH(x,z){
  const r=Math.hypot(x,z);let h=Math.sin(x*.045)*Math.cos(z*.04)*.9+Math.sin(x*.11+z*.07)*.35+Math.cos(z*.13-x*.09)*.25;
  h*=1-SS(r,4,24)*0+0;
  for(const f of PFLAT){const d=Math.hypot(x-f.x,z-f.z);h+=(.05-h)*(1-SS(d,f.R*.6,f.R));}
  const hill=SS(r,96,150);h+=hill*hill*(16+Math.sin(Math.atan2(z,x)*5)*6+Math.sin(x*.07)*3);
  for(const p of PP){const d=Math.hypot(x-p.x,z-p.z);h+=(.0-h)*(1-SS(d,p.R+1.5,p.R+5));h-=.62*(1-SS(d,p.R*.35,p.R+1.6));}
  return h;}
const _poff=new THREE.Object3D(),_pcol=new THREE.Color();
function pInst(geo,mat,n,cast){const m=new THREE.InstancedMesh(geo,mat,n);m.count=0;m.frustumCulled=false;m.castShadow=!!cast;m.receiveShadow=true;PK.g.add(m);return m;}
function pPut(m,x,y,z,sx,sy,sz,ry,col,rx,rz){_poff.position.set(x,y,z);_poff.rotation.set(rx||0,ry||0,rz||0);_poff.scale.set(sx,sy,sz);_poff.updateMatrix();m.setMatrixAt(m.count,_poff.matrix);if(col!=null){_pcol.set(col);m.setColorAt(m.count,_pcol);}m.count++;}
function pDone(m){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;}
function pBox(par,w,h,d,x,y,z,mat){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;par.add(m);return m;}
function lumpy(g,amt){const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const k=1+amt*Math.sin(x*5.1+y*3.7)*Math.cos(z*4.3+x*2.1);p.setXYZ(i,x*k,y*k,z*k);}g.computeVertexNormals();return g;}

/* ---- palettes and the day/night cycle ---- */
const PAL={
 day:{fog:[0xbfe4ff,.0016],sun:[0xfff3d8,3.1],hemi:[0xcfe6ff,0x6c8a52,.8],sky:{top:[.16,.42,.95],mid:[.45,.7,1],hor:[.88,.95,1],sun:[1,.96,.82],cl:[.88,.92,1],star:0}},
 set:{fog:[0xf2b58a,.0022],sun:[0xff9a5a,2.3],hemi:[0xffc9a0,0x5a4a50,.5],sky:{top:[.25,.28,.62],mid:[.85,.45,.4],hor:[1,.62,.3],sun:[1,.6,.3],cl:[.9,.5,.4],star:.1}},
 night:{fog:[0x0e1630,.0022],sun:[0x8fa8ff,.6],hemi:[0x4a5ca8,0x182030,.34],sky:{top:[.004,.008,.04],mid:[.03,.05,.14],hor:[.08,.12,.26],sun:[.4,.5,.9],cl:[.05,.07,.14],star:1}}
};
const _ca=new THREE.Color(),_cb=new THREE.Color();
function lerpPal(a,b,u){const L=(x,y)=>x+(y-x)*u;
  _ca.set(a.fog[0]);_cb.set(b.fog[0]);_ca.lerp(_cb,u);scene.fog.color.copy(_ca);fogBase.copy(_ca);scene.fog.density=L(a.fog[1],b.fog[1]);
  _ca.set(a.sun[0]);_cb.set(b.sun[0]);sun.color.copy(_ca.lerp(_cb,u));SUN_I=L(a.sun[1],b.sun[1]);
  _ca.set(a.hemi[0]);_cb.set(b.hemi[0]);hemi.color.copy(_ca.lerp(_cb,u));_ca.set(a.hemi[1]);_cb.set(b.hemi[1]);hemi.groundColor.copy(_ca.lerp(_cb,u));HEMI_I=L(a.hemi[2],b.hemi[2]);
  for(const [k,u2] of [['uTop','top'],['uMid','mid'],['uHor','hor'],['uSunC','sun'],['uCloudD','cl']]){const x=a.sky[u2],y=b.sky[u2];su[k].value.setRGB(L(x[0],y[0]),L(x[1],y[1]),L(x[2],y[2]));}
  su.uStar.value=L(a.sky.star,b.sky.star);}
function palAt(t){t=((t%1)+1)%1;const s=Math.floor(t*4),u=t*4-s,sm=u*u*(3-2*u);
  if(s===0)lerpPal(PAL.set,PAL.day,sm);else if(s===1)lerpPal(PAL.day,PAL.set,sm);else if(s===2)lerpPal(PAL.set,PAL.night,sm);else lerpPal(PAL.night,PAL.set,sm);}
const daylight=()=>clamp(Math.sin(PET.time*6.2832)*1.4+.3,0,1);
function pkEnv(){
  try{const pm=new THREE.PMREMGenerator(renderer);const mk=()=>{const es=new THREE.Scene();es.add(new THREE.Mesh(sky.geometry,sky.material));es.add(new THREE.Mesh(new THREE.CircleGeometry(390,32).rotateX(-Math.PI/2).translate(0,-2,0),new THREE.MeshBasicMaterial({color:0x4f8a3a})));return pm.fromScene(es,.03).texture;};
    palAt(.25);PK.env.day=mk();palAt(.75);PK.env.night=mk();pm.dispose();}catch(e){}}

/* ---- ground ---- */
function pkGround(G){
  const N=170,W=420,g=new THREE.PlaneGeometry(W,W,N,N);g.rotateX(-Math.PI/2);const p=g.attributes.position,col=new Float32Array(p.count*3),c=new THREE.Color();
  const paths=[[0,0,-32,-36],[0,0,16,-16],[0,0,10,7],[0,0,-24,20],[0,0,32,-30],[0,0,50,36]];
  const dseg=(x,z,a)=>{const[ax,az,bx,bz]=a,dx=bx-ax,dz=bz-az,t=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz),0,1);return Math.hypot(x-ax-dx*t,z-az-dz*t);};
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=parkH(x,z);p.setY(i,y);const n=Math.sin(x*.21)*Math.cos(z*.19)*.5+Math.sin(x*.7+z*.5)*.25;
    c.setRGB(.34+n*.05,.66+n*.1,.2+n*.04);const r=Math.hypot(x,z);if(r>96)c.lerp(_pcol.setRGB(.2,.5,.16),SS(r,96,130)*.8);
    let pd=99;for(const a of paths)pd=Math.min(pd,dseg(x,z,a));if(r<7||pd<1.5&&r<110)c.lerp(_pcol.setRGB(.86,.76,.52),r<7?SS(r,7,5):1-SS(pd,.9,1.6));
    for(const q of PP){const d=Math.hypot(x-q.x,z-q.z);if(d<q.R+1.2)c.lerp(_pcol.setRGB(.55,.5,.32),1-SS(d,q.R*.9,q.R+1.2));}
    col.set([c.r,c.g,c.b],i*3);}
  g.setAttribute('color',new THREE.BufferAttribute(col,3));g.computeVertexNormals();
  const tx=canvasTex(128,(x,S)=>{x.fillStyle='#c8c8c8';x.fillRect(0,0,S,S);for(let i=0;i<900;i++){x.fillStyle=Math.random()<.5?'rgba(255,255,255,.18)':'rgba(0,0,0,.12)';x.fillRect(Math.random()*S,Math.random()*S,1.5,rr(2,5));}},true);tx.repeat.set(70,70);
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,map:tx,roughness:1,metalness:0}));m.receiveShadow=true;G.add(m);}

/* ---- trees, bushes, flowers, grass ---- */
function pkPlants(G){
  const trunkG=new THREE.CylinderGeometry(.2,.32,1,6).translate(0,.5,0),crownG=lumpy(new THREE.IcosahedronGeometry(1,1),.12),coneG=new THREE.ConeGeometry(1,1.5,7).translate(0,.75,0);
  const std=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.95,flatShading:true});
  PK.trunk=pInst(trunkG,PMt(0x7a5232,1),400,true);PK.crown=pInst(crownG,std,900,true);PK.cone=pInst(coneG,std,500,true);
  const greens=[0x4fae3e,0x5cbd48,0x3f9a42,0x68c24e],pines=[0x2f7a4a,0x3a8a52,0x286a44],pinks=[0xffb0cf,0xff9ec2,0xffc4da];
  const free=(x,z,r)=>{if(Math.hypot(x,z)<13)return false;for(const f of PFLAT)if(Math.hypot(x-f.x,z-f.z)<f.R+r)return false;for(const q of PP)if(Math.hypot(x-q.x,z-q.z)<q.R+r+2)return false;return true;};
  const tree=(x,z,type,s,solid)=>{const y=parkH(x,z),ry=Math.random()*6.28;
    if(type==='pine'){const h=1.4*s;pPut(PK.trunk,x,y-.1,z,s*.9,h,s*.9,ry);for(let i=0;i<4;i++){const k=1-i*.2;pPut(PK.cone,x,y+h*.6+i*1.15*s,z,1.9*s*k,1.5*s*(1.05-i*.1),1.9*s*k,ry,pines[(Math.random()*3)|0]);}if(solid)colliders.push({x,z,r:.4*s+.1,rt:.4*s+.1,top:y+8*s,mesh:false});PK.cover.push({x,z});return;}
    const h=2.5*s,col=type==='cherry'?pinks[(Math.random()*3)|0]:greens[(Math.random()*4)|0];pPut(PK.trunk,x,y-.1,z,s,h,s,ry);
    pPut(PK.crown,x,y+h+1.1*s,z,2.1*s,1.7*s,2.1*s,ry,col);pPut(PK.crown,x+1.2*s,y+h+.4*s,z+.4*s,1.5*s,1.2*s,1.5*s,ry,col);pPut(PK.crown,x-1*s,y+h+.5*s,z-.6*s,1.4*s,1.15*s,1.4*s,ry,col);
    if(solid)colliders.push({x,z,r:.4*s+.1,rt:.4*s+.1,top:y+h+3,mesh:false});PK.cover.push({x,z});
    if(type==='cherry'&&Math.random()<.9)for(let i=0;i<3;i++)emitPetalSpot.push([x,y+h+2*s,z]);};
  PK.cover=[];window.emitPetalSpot=[];
  let n=0;for(let i=0;i<900&&n<62;i++){const a=Math.random()*6.283,d=rr(15,PK.R-6),x=Math.cos(a)*d,z=Math.sin(a)*d;if(!free(x,z,2))continue;
    if(PK.cover.some(c=>Math.hypot(c.x-x,c.z-z)<6))continue;const t=Math.random();tree(x,z,t<.18?'cherry':t<.5?'pine':'round',rr(.9,1.5),true);n++;}
  for(let i=0;i<150;i++){const a=i/150*6.283+Math.random()*.04,d=rr(PK.R+3,PK.R+36),x=Math.cos(a)*d,z=Math.sin(a)*d;tree(x,z,Math.random()<.5?'pine':'round',rr(1.8,3),false);}
  PK.cover=PK.cover.slice(0,n);
  [PK.trunk,PK.crown,PK.cone].forEach(pDone);
  // bushes
  const bush=pInst(lumpy(new THREE.IcosahedronGeometry(1,1),.15),std,160,true);let bn=0;
  for(let i=0;i<600&&bn<95;i++){const a=Math.random()*6.283,d=rr(10,PK.R-4),x=Math.cos(a)*d,z=Math.sin(a)*d;if(!free(x,z,1))continue;const s=rr(.6,1.1);pPut(bush,x,parkH(x,z)+s*.45,z,s*1.2,s*.8,s*1.1,Math.random()*6,[0x3f9a42,0x4fae3e,0x35883c,0x5cbd48][i%4]);
    if(Math.random()<.5)PK.cover.push({x,z});bn++;}pDone(bush);
  // flowers
  const fh=pInst(new THREE.IcosahedronGeometry(.13,0),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.7,flatShading:true,emissive:0x221018}),900),fs=pInst(new THREE.CylinderGeometry(.015,.015,.4,3).translate(0,.2,0),PMt(0x3f9a42,1),900);
  const fc=[0xff6fae,0xffe14a,0xffffff,0xb99be8,0xff8a50,0x6ec1ef];
  for(let k=0;k<26;k++){const a=Math.random()*6.283,d=rr(8,PK.R-8),cx=Math.cos(a)*d,cz=Math.sin(a)*d;if(!free(cx,cz,0))continue;const cc=fc[k%6];for(let i=0;i<30;i++){const x=cx+rr(-3,3),z=cz+rr(-3,3);if(!free(x,z,0))continue;const y=parkH(x,z);const hh=rr(.7,1.1);pPut(fs,x,y,z,1,hh,1,0);pPut(fh,x,y+.4*hh+.02,z,1,.8,1,Math.random()*6,Math.random()<.8?cc:0xffe14a);}}
  pDone(fh);pDone(fs);
  // grass tufts
  const gt=pInst(new THREE.ConeGeometry(.1,.5,3).translate(0,.25,0),new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,side:THREE.DoubleSide}),3200);
  for(let i=0;i<3200;i++){const a=Math.random()*6.283,d=Math.sqrt(Math.random())*(PK.R+14),x=Math.cos(a)*d,z=Math.sin(a)*d;if(Math.hypot(x,z)<7||!free(x,z,-1.5))continue;const s=rr(.7,1.6);const j=Math.random();pPut(gt,x,parkH(x,z)-.03,z,s,s*rr(.8,1.5),s,Math.random()*6,j<.5?0x5fb843:j<.8?0x78cc4c:0x4a9c38,rr(-.2,.2),rr(-.2,.2));}
  pDone(gt);
}

/* ---- furniture: benches, lamps, fountain, picnic, playground ---- */
function pkProps(G){
  const wood=PMt(0xa8743c,.9),iron=PMt(0x3a3a46,.5,{metalness:.6});
  const bench=(x,z,ry)=>{const g=new THREE.Group();g.position.set(x,parkH(x,z),z);g.rotation.y=ry;pBox(g,1.7,.1,.5,0,.5,0,wood);pBox(g,1.7,.5,.08,0,.85,-.22,wood);for(const s of[-1,1])pBox(g,.08,.5,.5,s*.75,.25,0,iron);G.add(g);colliders.push({x,z,r:.75,rt:.75,top:parkH(x,z)+.6,mesh:false});};
  for(const p of PP){const a=Math.atan2(p.z,p.x)+Math.PI;bench(p.x+Math.cos(a)*(p.R+2.2),p.z+Math.sin(a)*(p.R+2.2),-a+Math.PI/2);}
  bench(6,-4,.3);bench(-6,5,-2.6);bench(-20,-30,.5);
  // lamps
  PK.lampM=new THREE.MeshStandardMaterial({color:0xfff2c0,emissive:0xffd070,emissiveIntensity:0,roughness:.4});
  const lamps=[[8,0],[-8,0],[0,8],[0,-8],[14,-20],[-24,-24],[-38,-30],[26,-10],[-14,24],[40,30]];
  for(const [x,z] of lamps){const y=parkH(x,z),g=new THREE.Group();g.position.set(x,y,z);const pole=new THREE.Mesh(new THREE.CylinderGeometry(.06,.08,3.2,6),iron);pole.position.y=1.6;g.add(pole);const b=new THREE.Mesh(new THREE.SphereGeometry(.28,10,8),PK.lampM);b.position.y=3.3;g.add(b);G.add(g);colliders.push({x,z,r:.2,rt:.2,top:y+4,mesh:false});PK.lamps.push(b);}
  // fountain
  {const x=11,z=7,y=parkH(x,z),g=new THREE.Group();g.position.set(x,y,z);const stone=PMt(0xc9c2b4,.9);const b=new THREE.Mesh(new THREE.CylinderGeometry(2.4,2.6,.7,28),stone);b.position.y=.35;b.castShadow=b.receiveShadow=true;g.add(b);
    const w=new THREE.Mesh(new THREE.CircleGeometry(2.2,28),new THREE.MeshStandardMaterial({color:0x4cc2f0,roughness:.1,metalness:.3,transparent:true,opacity:.75}));w.rotation.x=-Math.PI/2;w.position.y=.62;g.add(w);
    const p=new THREE.Mesh(new THREE.CylinderGeometry(.2,.3,1.4,10),stone);p.position.y=1.2;g.add(p);const t=new THREE.Mesh(new THREE.CylinderGeometry(.9,.5,.2,14),stone);t.position.y=1.9;g.add(t);G.add(g);PK.fount={x,y,z};colliders.push({x,z,r:2.6,rt:2.6,top:y+.8,mesh:false});}
  // picnic
  {const x=16,z=-16,y=parkH(x,z),g=new THREE.Group();g.position.set(x,y+.02,z);g.rotation.y=.4;
    const bt=canvasTex(64,(c,S)=>{for(let i=0;i<8;i++)for(let j=0;j<8;j++){c.fillStyle=(i+j)%2?'#fff':'#e84a5f';c.fillRect(i*8,j*8,8,8);}},true);bt.repeat.set(2,2);
    const bl=new THREE.Mesh(new THREE.PlaneGeometry(4,3),new THREE.MeshStandardMaterial({map:bt,roughness:1}));bl.rotation.x=-Math.PI/2;bl.receiveShadow=true;g.add(bl);
    pBox(g,.7,.4,.5,-.8,.22,-.3,PMt(0xb8743a,.9));const hd=new THREE.Mesh(new THREE.TorusGeometry(.3,.04,6,12,3.14),PMt(0x8a5a2a,.9));hd.position.set(-.8,.42,-.3);g.add(hd);
    const pole=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,2.4,6),PMt(0xffffff,.6));pole.position.set(1.4,1.2,-1.2);g.add(pole);const um=new THREE.Mesh(new THREE.ConeGeometry(1.5,.6,10,1,true),new THREE.MeshStandardMaterial({color:0xff7aa8,roughness:.8,side:THREE.DoubleSide}));um.position.set(1.4,2.5,-1.2);um.castShadow=true;g.add(um);
    G.add(g);makeBowl(G,x-4,z+2);makeBowl(G,x+3.5,z+3.5);}
  // playground
  {const bx=-32,bz=-36,by=parkH(bx,bz),g=new THREE.Group();g.position.set(bx,by,bz);G.add(g);const red=PMt(0xe84a5f,.7),blu=PMt(0x3fa8ff,.7),yel=PMt(0xffd23a,.7),grn=PMt(0x4fc26a,.7),sand=PMt(0xe6cf94,1);
    const pad=new THREE.Mesh(new THREE.CylinderGeometry(15,15,.12,36),sand);pad.position.y=.04;pad.receiveShadow=true;g.add(pad);
    // swing set
    const sw=new THREE.Group();sw.position.set(-6,0,0);g.add(sw);for(const s of[-1,1]){for(const k of[-1,1]){const l=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,3.1,6),blu);l.position.set(s*2.1,1.5,k*.9);l.rotation.z=-s*.0;l.rotation.x=k*.28;l.castShadow=true;sw.add(l);}}
    const bar=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,4.6,8),blu);bar.rotation.z=Math.PI/2;bar.position.y=3;bar.castShadow=true;sw.add(bar);
    for(const s of[-.8,.8]){const pv=new THREE.Group();pv.position.set(s,3,0);sw.add(pv);for(const k of[-.25,.25]){const rp=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,2.2,4),PMt(0x222222,.6));rp.position.set(k,-1.1,0);pv.add(rp);}pBox(pv,.7,.08,.3,0,-2.2,0,red);PK.swings.push(pv);}
    colliders.push({x:bx-8.1,z:bz,r:.5,rt:.5,top:by+3.2,mesh:false},{x:bx-3.9,z:bz,r:.5,rt:.5,top:by+3.2,mesh:false});
    // slide
    const sl=new THREE.Group();sl.position.set(3,0,-3);sl.rotation.y=-.5;g.add(sl);pBox(sl,1.4,.12,1.4,0,1.7,0,yel);for(const sx of[-.6,.6])for(const sz of[-.6,.6])pBox(sl,.1,1.7,.1,sx,.85,sz,blu);
    const ramp=pBox(sl,1,.08,3.4,0,.85,2.4,red);ramp.rotation.x=.5;for(const s of[-.5,.5]){const r=pBox(sl,.06,.3,3.4,s,.95,2.4,yel);r.rotation.x=.5;}
    for(let i=0;i<6;i++)pBox(sl,.9,.06,.12,0,.2+i*.28,-.78-0,grn).rotation.x=0;pBox(sl,.08,1.8,.08,-.5,.9,-.8,blu);pBox(sl,.08,1.8,.08,.5,.9,-.8,blu);
    colliders.push({x:bx+3,z:bz-3,r:1.1,rt:1.1,top:by+1.8,mesh:false});
    // seesaw
    const ss=new THREE.Group();ss.position.set(-2,0,8);g.add(ss);const tri=new THREE.Mesh(new THREE.ConeGeometry(.5,.8,3),blu);tri.position.y=.4;tri.rotation.y=Math.PI/2;ss.add(tri);const pl=new THREE.Group();pl.position.y=.8;ss.add(pl);pBox(pl,4,.1,.5,0,0,0,red);for(const s of[-1,1])pBox(pl,.1,.3,.5,s*1.7,.2,0,yel);PK.seesaw=pl;
    // tunnel
    const tn=new THREE.Mesh(new THREE.CylinderGeometry(1,1,4,16,1,true,0,Math.PI).rotateZ(Math.PI/2),new THREE.MeshStandardMaterial({color:0xff9a3a,roughness:.7,side:THREE.DoubleSide}));tn.position.set(5,.02,9);tn.rotation.y=.4;tn.scale.set(1,1,1);tn.rotation.z=0;tn.castShadow=true;g.add(tn);
    // sandbox
    const sb=new THREE.Group();sb.position.set(6,0,3);g.add(sb);for(const[x,z,w,d]of[[0,-1.3,3,.2],[0,1.3,3,.2],[-1.4,0,.2,2.6],[1.4,0,.2,2.6]])pBox(sb,w,.3,d,x,.2,z,wood);const sd=new THREE.Mesh(new THREE.BoxGeometry(2.7,.1,2.4),PMt(0xf0d890,1));sd.position.y=.2;sb.add(sd);const bk=new THREE.Mesh(new THREE.CylinderGeometry(.18,.13,.22,10),red);bk.position.set(.5,.4,.2);sb.add(bk);}
}
function parkToys(G){[['ball',4,6],['yarn',-5,7],['tennis',6,-5],['beach',-7,-5],['frisbee',9,11],['bone',3,-9]].forEach(([k,x,z])=>makeToy(G,k,x,z));}

/* ---- build and tear down ---- */
function parkBuild(G){
  PK.g=new THREE.Group();G.add(PK.g);PET.time=S.petTime!=null?S.petTime:.28;PET.timeMode='auto';PET.wx='clear';PK.lamps=[];PK.swings=[];PK.found=[];
  // hide the canyon world
  const keep=new Set([sky,points,hero.root,G]);PK.hidden=[];for(const o of scene.children){if(o.isLight||o===sun.target||keep.has(o)||!o.visible)continue;o.visible=false;PK.hidden.push(o);}
  PK.saveC=colliders.splice(0,colliders.length);PK.saveS=solids.splice(0,solids.length);PARKH=parkH;
  pkEnv();PK.envOld=scene.environment;
  pkGround(G);for(const p of PP)makePond(G,p.x,p.z,p.R);pkPlants(G);pkProps(G);parkToys(G);
  // butterflies
  for(let i=0;i<16;i++){const B=buildButterfly([0xffa0d0,0xffe14a,0x7fc8ff,0xffffff,0xb99be8][i%5]);G.add(B.g);const cx=rr(-60,60),cz=rr(-60,60);PET.bf.push({g:B.g,wl:B.wl,pos:new THREE.Vector3(cx,2,cz),tgt:new THREE.Vector3(cx,2,cz),tm:0,ph:Math.random()*6,cx,cz});}
  // buried treasure
  PK.spots=[];for(let i=0;i<10;i++){const s=parkSpot(10,PK.R-8,.5,.6);PK.spots.push({x:s.x,z:s.z,done:false});}
  // fixed spawn: next to the fountain and picnic, on the sunny side
  P.pos.set(NET.on&&!NET.host?(performance.now()%2000)/700:0,parkH(0,0)+.5,-2);if(isG())PET.timeMode='sync';P.vel.set(0,0,0);
  scene.fog.density=.0016;palAt(PET.time);PK.palT=0;
  $('#petHint').textContent='R PAT · G FEED · V BALL · Z CALL · X TRICK';
  PK.bar.classList.add('on');
}
function parkEnd(){
  if(!PK.g)return;
  for(const o of PK.hidden)o.visible=true;PK.hidden=[];
  if(PK.saveC){colliders.splice(0,colliders.length,...PK.saveC);PK.saveC=null;}
  if(PK.saveS){solids.splice(0,solids.length,...PK.saveS);PK.saveS=null;}
  PARKH=null;if(PK.envOld!==undefined)scene.environment=PK.envOld;PK.envOld=null;
  PK.g.traverse(o=>{if(o.geometry)o.geometry.dispose();});if(PK.g.parent)PK.g.parent.remove(PK.g);PK.g=null;
  if(!NET.on)S.petTime=PET.time;save();applyStage(0,false);if(PK.bar)PK.bar.classList.remove('on');if(PK.bobber){PK.bobber=null;}if(PK.line){PK.line=null;}
  $('#seekHud').style.display='none';PK.envMode='';sheet(null);
}

/* ---- the games ---- */
const pBand=d=>d<4?'🔥 burning hot':d<9?'♨️ hot':d<16?'🙂 warm':d<28?'❄️ cold':'🧊 ice cold';
function petSeek(){
  if(!PET.on)return;if(isG()){fwd('seek');return;}if(PET.seek){toast('Already playing','Find all your friends first');return;}
  const list=PET.pets.filter(p=>!p.baby&&p.kind!=='pony'&&p.pos.distanceTo(P.pos)<70).sort(()=>Math.random()-.5).slice(0,4);
  if(list.length<2){toast('Not enough friends nearby','Walk closer to the pets');return;}
  const used=[];list.forEach(p=>{let c=null;for(let i=0;i<30;i++){const k=PK.cover[(Math.random()*PK.cover.length)|0];if(!k)break;const d=Math.hypot(k.x-P.pos.x,k.z-P.pos.z);if(d>18&&d<62&&!used.includes(k)){c=k;break;}}
    c=c||{x:P.pos.x+rr(-30,30),z:P.pos.z+rr(-30,30)};used.push(c);const dx=c.x-P.pos.x,dz=c.z-P.pos.z,dd=Math.hypot(dx,dz)||1;p.hideAt={x:c.x+dx/dd*1.4,z:c.z+dz/dd*1.4};p.st='hide';p.found=false;p.sitting=0;});
  PET.seek={n:list.length,found:0,t:150,list};toast('Hide and seek!','Close your eyes… 3… 2… 1… Go find them!');tone('sine',500,900,.3,.08);
}
function seekTick(dt){if(isG()){const g=PET.gsk,h=$('#seekHud');if(!g){h.style.display='none';return;}h.style.display='block';h.textContent='🙈 Found '+g[0]+'/'+g[1]+'  ·  '+g[2]+'s';return;}const sk=PET.seek,h=$('#seekHud');if(!sk){h.style.display='none';return;}
  sk.t-=dt;let nd=999;for(const p of sk.list)if(!p.found)nd=Math.min(nd,p.pos.distanceTo(P.pos));
  h.style.display='block';h.textContent='🙈 Found '+sk.found+'/'+sk.n+'  ·  '+Math.ceil(sk.t)+'s  ·  '+(nd<999?pBand(nd):'');
  if(sk.found>=sk.n){addHearts(6);toast('You found everyone!','+6 hearts. What a great seeker!');tone('sine',500,1500,.5,.1);for(const p of sk.list){p.st='happy';p.tm=2;p.hop=1;}PET.seek=null;}
  else if(sk.t<=0){toast('Time is up','Your friends come out to say hi');for(const p of sk.list){p.st='idle';p.tm=1;p.sitting=0;}PET.seek=null;}}
function petDig(){
  if(!PET.on)return;const f=faceDir();const x=P.pos.x+f.x*1.2,z=P.pos.z+f.z*1.2;P.face=P.face;
  emit(x,P.pos.y+.1,z,30,0x8a6038,{spread:2.2,up:3.5,life:.8,size:.22});tone('sine',200,90,.25,.1,true);
  let sp=null,bd=4.2;for(const s of PK.spots)if(!s.done){const d=Math.hypot(s.x-x,s.z-z);if(d<bd){bd=d;sp=s;}}
  if(sp){sp.done=true;PK.spots.push({...parkSpot(10,PK.R-8,.5,.6),done:false});}
  if(sp||Math.random()<.12){const r=Math.random();let acc=0,it=FINDS[0];for(const k of FINDS){acc+=k[2];if(r<=acc){it=k;break;}}
    if(!sp)it=FINDS[(Math.random()<.5?0:2)];S.finds=S.finds||{};S.finds[it[0]]=(S.finds[it[0]]||0)+1;addHearts(sp?2:1);save();
    toast('You found '+it[1]+' '+it[0]+'!',sp?'+2 hearts':'Lucky dig! +1 heart');tone('sine',700,1700,.4,.1);emit(x,P.pos.y+1,z,40,0xffe28a,{spread:2,up:4,life:1,size:.35});}
  else toast('Nothing here','Dig near the glittering sparkles');
}
function petFish(){
  if(!PET.on)return;const c=PET.cast;
  if(c){if(c.bite){const fh=PET.fish.filter(q=>q.pond===c.pd),f=fh[(Math.random()*fh.length)|0];S.caught=S.caught||{};S.caught[f.name]=(S.caught[f.name]||0)+1;addHearts(2);save();f.hop=1;
      emit(c.bx,c.pd.y+.2,c.bz,40,0xcfeeff,{spread:2,up:4,life:.8,size:.28});qAdd('fish');if(txAdd('fishN')>=10)ach('fish10');toast('You caught '+f.name+'! 🐟','You let it swim away. +2 hearts');tone('sine',500,1600,.4,.1);}
    else{toast('Too early','Wait for the bobber to dip');}
    killCast();return;}
  let pd=null,bd=99;for(const q of PET.ponds){const d=Math.hypot(P.pos.x-q.x,P.pos.z-q.z)-q.R;if(d<bd){bd=d;pd=q;}}
  if(!pd||bd>5){toast('Walk to a pond','Then press FISH');return;}
  const a=Math.atan2(P.pos.z-pd.z,P.pos.x-pd.x),bx=pd.x+Math.cos(a)*pd.R*.55,bz=pd.z+Math.sin(a)*pd.R*.55;
  const m=new THREE.Mesh(new THREE.SphereGeometry(.1,10,8),PMt(0xff3a3a,.4));m.position.set(bx,pd.y+.05,bz);PET.g.add(m);
  const lg=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]);const ln=new THREE.Line(lg,new THREE.LineBasicMaterial({color:0xffffff}));ln.frustumCulled=false;PET.g.add(ln);
  PET.cast={pd,m,ln,bx,bz,t:rr(2,5),bite:false,bt:0};P.face=Math.atan2(bx-P.pos.x,bz-P.pos.z);emit(bx,pd.y+.1,bz,12,0xcfeeff,{spread:1,up:2,life:.5,size:.2});tone('sine',900,300,.2,.06);label('Wait for the bite…');}
function killCast(){const c=PET.cast;if(!c)return;PET.g.remove(c.m);PET.g.remove(c.ln);PET.cast=null;}
function fishTick(dt,t){const c=PET.cast;if(!c)return;
  c.m.position.y=c.pd.y+.05+Math.sin(t*3)*.015+(c.bite?-.08-Math.abs(Math.sin(t*20))*.05:0);
  const hp=hero.root.position,pa=c.ln.geometry.attributes.position;pa.setXYZ(0,hp.x,hp.y+1.5,hp.z);pa.setXYZ(1,c.m.position.x,c.m.position.y,c.m.position.z);pa.needsUpdate=true;
  if(Math.hypot(P.pos.x-c.bx,P.pos.z-c.bz)>16){killCast();toast('Line snapped','You walked too far');return;}
  if(!c.bite){c.t-=dt;if(c.t<=0){c.bite=true;c.bt=1.5;tone('sine',1200,1800,.15,.1);label('BITE! Press FISH!');emit(c.bx,c.pd.y+.1,c.bz,14,0xcfeeff,{spread:1.2,up:2,life:.5,size:.2});}}
  else{c.bt-=dt;if(c.bt<=0){toast('It got away','Try again!');killCast();}}}
function petPhoto(){
  if(!PET.on)return;const near=PET.pets.filter(p=>p.pos.distanceTo(P.pos)<14);
  try{composer.render();const src=renderer.domElement,cv=document.createElement('canvas'),w=720,h=Math.round(720*src.height/src.width);cv.width=w;cv.height=h;cv.getContext('2d').drawImage(src,0,0,w,h);
    $('#polImg').src=cv.toDataURL('image/jpeg',.85);}catch(e){return;}
  S.photos=(S.photos||0)+1;save();const names=near.slice(0,3).map(p=>p.name);
  $('#polCap').textContent=CH.name+(names.length?' & '+names.join(', '):'')+' · Pet Park';$('#polaroid').classList.add('on');
  tone('sine',1500,800,.12,.12,true);flash(.7);S.bookDirty=1;}
function petTime(){if(isG()){toast('The host picks the time','Ask your sister or brother');return;}const m=['auto','day','sunset','night'],i=(m.indexOf(PET.timeMode)+1)%4;PET.timeMode=m[i];if(i===1)PET.time=.25;else if(i===2)PET.time=.5;else if(i===3)PET.time=.75;toast('Time of day',['Moves on its own','Sunny day','Sunset','Night time with fireflies'][i]);PK.envMode='';}
function petWx(){if(isG()){toast('The host picks the weather','Ask them to change it');return;}const m=['clear','rain','snow'],i=(m.indexOf(PET.wx)+1)%3;PET.wx=m[i];toast('Weather',['Clear sky','Rain 🌧️','Snow ❄️'][i]);}
function petName(){const p=nearestPet(5);if(!p){toast('Stand near a pet','Then press NAME');return;}const nn=prompt('New name for your '+p.kind+':',p.name);if(nn&&nn.trim()&&isG()){NET.send('rn',{i:PET.pets.indexOf(p),n:nn.trim().slice(0,14)});p.name=nn.trim().slice(0,14);return;}if(nn&&nn.trim()){p.name=nn.trim().slice(0,14);if(isH())listSend();S.petNames=S.petNames||{};S.petNames[p.id]=p.name;save();toast('New name','Hello, '+p.name+'!');}}

/* ---- per-frame park life ---- */
const _fl=new THREE.Vector3();
function parkTick(dt,t){
  if(!PK.g)return;
  // boundary
  const d=Math.hypot(P.pos.x,P.pos.z);if(d>PK.R){P.pos.x*=PK.R/d;P.pos.z*=PK.R/d;}
  // time and light
  if(PET.timeMode==='auto')PET.time=(PET.time+dt/420)%1;
  PK.palT-=dt;if(PK.palT<=0){PK.palT=.25;palAt(PET.time);const w=PET.wx==='rain'?.55:PET.wx==='snow'?.8:1;SUN_I*=w;HEMI_I*=PET.wx==='rain'?.8:1;if(PET.wx==='rain')su.uCloudD.value.multiplyScalar(.5);}
  const dl=daylight(),night=1-dl;const em=night>.45?1:0;PK.lampM.emissiveIntensity+=((night>.35?2.2:0)-PK.lampM.emissiveIntensity)*Math.min(1,dt*3);
  const em2=dl>.45?'day':'night';if(PK.envMode!==em2&&PK.env[em2]){scene.environment=PK.env[em2];PK.envMode=em2;}
  const cp=camera.position;
  if(PET.wx==='rain')for(let k=0;k<7;k++)emit(cp.x+(Math.random()-.5)*38,cp.y+8+Math.random()*8,cp.z+(Math.random()-.5)*38,1,0xaec6e6,{spread:.15,up:-30,life:.8,size:.09});
  else if(PET.wx==='snow')for(let k=0;k<3;k++)emit(cp.x+(Math.random()-.5)*36,cp.y+6+Math.random()*8,cp.z+(Math.random()-.5)*36,1,0xffffff,{spread:.5,up:-1.6,life:5,size:.13,vx:.6});
  if(night>.45&&Math.random()<dt*14)emit(P.pos.x+(Math.random()-.5)*34,P.pos.y+.4+Math.random()*2.4,P.pos.z+(Math.random()-.5)*34,1,0xd8ff6a,{spread:.35,up:.15,life:3,size:.14});
  if(Math.random()<dt*2.2&&window.emitPetalSpot&&emitPetalSpot.length){const q=emitPetalSpot[(Math.random()*emitPetalSpot.length)|0];if(Math.hypot(q[0]-P.pos.x,q[2]-P.pos.z)<50)emit(q[0]+rr(-1,1),q[1],q[2]+rr(-1,1),1,0xffc0d8,{spread:.5,up:-.5,life:4,size:.1,vx:.8});}
  // fountain
  if(PK.fount&&Math.hypot(P.pos.x-PK.fount.x,P.pos.z-PK.fount.z)<60)for(let k=0;k<2;k++)emit(PK.fount.x,PK.fount.y+2.1,PK.fount.z,1,0xcfeeff,{spread:.9,up:4.8,life:1.1,size:.14});
  // playground motion
  PK.swings.forEach((s,i)=>{s.rotation.x=Math.sin(t*1.4+i*1.3)*.4;});if(PK.seesaw)PK.seesaw.rotation.z=Math.sin(t*1.1)*.18;
  // treasure sparkles
  for(const s of PK.spots)if(!s.done&&Math.hypot(s.x-P.pos.x,s.z-P.pos.z)<15&&Math.random()<dt*2.5)emit(s.x+rr(-.3,.3),parkH(s.x,s.z)+.1,s.z+rr(-.3,.3),1,0xfff1a0,{spread:.2,up:1.4,life:1,size:.22});
  seekTick(dt);fishTick(dt,t);
  if(S.bookDirty&&$('#petBook').classList.contains('on'))bookUI();
}

/* ---- toolbar, sheets, book ---- */
document.body.insertAdjacentHTML('beforeend',`
<div id="petBar"><button data-a="pat">🤚<small>PAT</small></button><button data-a="feed">🍖<small>FEED</small></button><button data-a="ball">⚽<small>BALL</small></button><button data-a="call">📣<small>CALL</small></button><button data-a="trick">✨<small>TRICK</small></button><button data-a="more">☰<small>MORE</small></button></div>
<div class="sheet" id="petMore"><h2>Pet Park fun</h2><div id="moreGrid">
<button data-a="fish">🎣<small>Fishing</small></button><button data-a="dig">⛏️<small>Dig for treasure</small></button><button data-a="seek">🙈<small>Hide and seek</small></button><button data-a="dress">🎀<small>Dress up pet</small></button>
<button data-a="photo">📸<small>Photo</small></button><button data-a="book">📖<small>Pet book</small></button><button data-a="time">🌗<small>Time of day</small></button><button data-a="wx">🌦️<small>Weather</small></button><button data-a="name">✏️<small>Rename pet</small></button></div>
<button class="main" id="moreClose" style="margin-top:12px;min-width:0;width:100%">Close</button></div>
<div class="sheet" id="petBook"><h2>Pet book</h2><div id="bookList"></div><button class="main" id="bookClose" style="margin-top:12px;min-width:0;width:100%">Close</button></div>
<div id="polaroid"><div class="pol"><img id="polImg" alt=""><div id="polCap"></div><div class="polb"><button id="polClose" class="main">Close</button></div></div></div>
<div id="seekHud"></div>`);
PK.bar=$('#petBar');document.body.appendChild($('#petHint'));
function bookUI(){S.bookDirty=0;
  const lv=['New friend','Friend','Best friend','Family'],tot=S.petHearts||0;let h=`<div class="bk-sum">♥ ${tot} total · 📸 ${S.photos||0} photos · 🎣 ${Object.values(S.caught||{}).reduce((a,b)=>a+b,0)} fish · ⛏️ ${Object.values(S.finds||{}).reduce((a,b)=>a+b,0)} finds</div>`;
  h+='<h3>Friends (tap to rename)</h3>';
  for(const p of PET.pets){const l=levelOf(p),hs=Math.min(5,Math.floor(p.bond/4));h+=`<div class="bk-row" data-id="${p.id}"><span>${EMO[p.kind]} ${p.name}${p.baby?' (baby)':''}</span><span>${'♥'.repeat(hs)}${'♡'.repeat(5-hs)} <i>${lv[l]}</i></span></div>`;}
  for(const[k,n,need]of[['fox','???',60],['pony','???',150]])if(!PET[k])h+=`<div class="bk-row dim"><span>${EMO[k]} ${n}</span><span>${need-tot>0?need-tot+' more hearts':'soon'}</span></div>`;
  h+='<h3>Treasure</h3><div class="bk-grid">'+FINDS.map(f=>`<div class="${(S.finds&&S.finds[f[0]])?'':'dim'}">${(S.finds&&S.finds[f[0]])?f[1]:'❓'}<small>${(S.finds&&S.finds[f[0]])?f[0]+' ×'+S.finds[f[0]]:'???'}</small></div>`).join('')+'</div>';
  const fn=NAMES.fish;h+='<h3>Fish caught</h3><div class="bk-grid">'+fn.map(f=>`<div class="${(S.caught&&S.caught[f])?'':'dim'}">${(S.caught&&S.caught[f])?'🐟':'❓'}<small>${(S.caught&&S.caught[f])?f+' ×'+S.caught[f]:'???'}</small></div>`).join('')+'</div>';
  $('#bookList').innerHTML=h;}
$('#bookList').addEventListener('click',e=>{const r=e.target.closest('.bk-row[data-id]');if(!r)return;const p=PET.pets.find(q=>q.id===r.dataset.id);if(!p)return;const nn=prompt('New name for '+p.name+':',p.name);if(nn&&nn.trim()){p.name=nn.trim().slice(0,14);S.petNames=S.petNames||{};S.petNames[p.id]=p.name;save();bookUI();}});
const ACT={pat:()=>petPat(),feed:()=>petFeed(),ball:()=>petBall(),call:()=>petCall(),trick:()=>petTrick(),more:()=>{sheet('#petMore');},fish:()=>{sheet(null);petFish();},dig:()=>{sheet(null);petDig();},seek:()=>{sheet(null);petSeek();},dress:()=>{sheet(null);petDress();},
  photo:()=>{sheet(null);setTimeout(petPhoto,80);},book:()=>{sheet('#petBook');bookUI();},time:()=>{petTime();},wx:()=>{petWx();},name:()=>{sheet(null);petName();}};
for(const sel of['#petBar','#moreGrid'])$(sel).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;audio();ACT[b.dataset.a]&&ACT[b.dataset.a]();});
$('#moreClose').onclick=()=>sheet(null);$('#bookClose').onclick=()=>sheet(null);$('#polClose').onclick=()=>$('#polaroid').classList.remove('on');
for(const sel of['#petBar','.sheet','#polaroid'])document.querySelectorAll(sel).forEach(el=>['touchstart','pointerdown','mousedown'].forEach(ev=>el.addEventListener(ev,e=>e.stopPropagation(),{passive:true})));
if(window.__TEST)window._PK={PK,PP,parkH,petSeek,petDig,petFish,petPhoto,petTime,petWx,bookUI,FINDS};

/* ---- stuck keys: let go of everything when the window loses focus or a key-up is missed ---- */
function releaseAll(){for(const k in keys)keys[k]=false;for(const k in press)press[k]=false;for(const k in tbtn)tbtn[k]=false;drag=null;}
addEventListener('blur',releaseAll);addEventListener('focusout',e=>{if(!e.relatedTarget)releaseAll();});
document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseAll();});
addEventListener('contextmenu',releaseAll);addEventListener('pagehide',releaseAll);
addEventListener('keydown',e=>{if(!e.shiftKey)keys.shift=false;if(!e.ctrlKey)keys.control=false;if(!e.altKey)keys.alt=false;if(e.metaKey&&e.key.length===1)keys[e.key.toLowerCase()]=false;},true);
addEventListener('pointerup',()=>{drag=null;});addEventListener('pointercancel',()=>{drag=null;});
