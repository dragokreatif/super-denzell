/* =====================================================================
   EXT20: lobby makeover + day/night cycle.
   World tree, sakura trees, lanterns, fireflies, birds, floating islands, rainbow, lily pads, boulders.
   ===================================================================== */
const LP={
 day:{fog:[0xa9d4fb,.0005],sun:[0xfff1d6,1.05],hemi:[0xcfe6ff,0x6d8a4a,.4],sky:{top:[.03,.2,.8],mid:[.14,.45,.96],hor:[.6,.84,1],sun:[1,.96,.8],cl:[.78,.86,1],star:0}},
 set:{fog:[0xf0a67c,.0007],sun:[0xff9a5a,.85],hemi:[0xffc9a0,0x5a4a50,.34],sky:{top:[.2,.22,.56],mid:[.9,.5,.42],hor:[1,.66,.34],sun:[1,.6,.3],cl:[.95,.6,.5],star:.05}},
 night:{fog:[0x0f1838,.0008],sun:[0x8fa8ff,.12],hemi:[0x5a6cc0,0x182030,.2],sky:{top:[.004,.008,.05],mid:[.03,.05,.16],hor:[.08,.12,.28],sun:[.4,.5,.9],cl:[.05,.07,.14],star:1}}};
function lobPal(t){t=((t%1)+1)%1;const s=Math.floor(t*4),u=t*4-s,sm=u*u*(3-2*u);
  if(s===0)lerpPal(LP.set,LP.day,sm);else if(s===1)lerpPal(LP.day,LP.set,sm);else if(s===2)lerpPal(LP.set,LP.night,sm);else lerpPal(LP.night,LP.set,sm);}
const lobNight=t=>1-clamp(Math.sin(t*6.2832)*1.4+.3,0,1);
LOB.time=.2;LOB.glide=null;
function lobGlow(){
  if(LOB.gtex)return LOB.gtex;
  const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);
  gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.25,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);
  return LOB.gtex=new THREE.CanvasTexture(c);}
function bOk(x,z,pad){
  pad=pad||0;if(Math.abs(x-lcx(z))<LHW+5)return false;if(Math.abs(z-LBZ)<7)return false;
  for(const p of LOB.pads)if(Math.hypot(x-p.x,z-p.z)<pad+7)return false;
  for(const v of LVIL)if(Math.hypot(x-v[1],z-v[2])<(v[0]==='crates'?3:7))return false;
  if(Math.hypot(x-LSP.x,z-LSP.z)<7)return false;
  for(const b of LBOUNCE)if(Math.hypot(x-b[0],z-b[1])<4)return false;
  for(const c of colliders)if(Math.hypot(x-c.x,z-c.z)<(c.r||1)+1.6+pad)return false;
  return lpath(x,z)>2.6;}
function bSpot(r,a0,a1,pad){for(let t=0;t<80;t++){const a=r()*6.283,d=a0+r()*(a1-a0),x=Math.cos(a)*d,z=Math.sin(a)*d;if(bOk(x,z,pad))return[x,z];}return null;}
function lobbyBeauty(){
  const G=LOB.g,r=mulb(777),B=new THREE.Group();G.add(B);
  const MS=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:1,flatShading:true},o||{}));
  LOB.em=[];LOB.gl=[];LOB.sak=[];LOB.birds=[];LOB.isl=[];
  const bark=MS(0x6b4a34),leaf=[0xffb3d1,0xff9fc6,0xffc6dc,0xf58fba].map(h=>{const m=MS(h,{emissive:0xc04a86,emissiveIntensity:.12});LOB.em.push({m,d:.12,n:.7});return m;});
  const gIco=new THREE.IcosahedronGeometry(1,1),gTr=new THREE.CylinderGeometry(.28,.5,3.6,7),gBr=new THREE.CylinderGeometry(.1,.2,2,5);
  const lumps=(par,mats,n,rad,cy,sp,sc)=>{for(let i=0;i<n;i++){const a=i/n*6.283+r()*.6,d=sp*(.35+r()*.65);const m=new THREE.Mesh(gIco,mats[(r()*mats.length)|0]);const s=rad*(.7+r()*.6);m.scale.set(s,s*.8,s);m.position.set(Math.cos(a)*d,cy+(r()-.3)*sc,Math.sin(a)*d);m.castShadow=false;par.add(m);}};
  const sakura=(par,x,y,z,s,col)=>{const g=new THREE.Group();g.position.set(x,y-.1,z);g.scale.setScalar(s);
    const tr=new THREE.Mesh(gTr,bark);tr.position.y=1.8;tr.rotation.z=(r()-.5)*.18;g.add(tr);
    for(let i=0;i<3;i++){const b=new THREE.Mesh(gBr,bark),a=i*2.1+r();b.position.set(Math.cos(a)*.6,3.5,Math.sin(a)*.6);b.rotation.set(Math.sin(a)*.8,0,-Math.cos(a)*.8);g.add(b);}
    lumps(g,col||leaf,6,2.0,4.6,.5,1.2);par.add(g);return g;};
  // ---- the giant world tree ----
  {const tx=92,tz=-96,ty=lobbyH(tx,tz),g=new THREE.Group();g.position.set(tx,ty-.4,tz);B.add(g);
   const trunk=new THREE.Mesh(new THREE.CylinderGeometry(3.2,5.6,30,9),bark);trunk.position.y=15;trunk.castShadow=true;g.add(trunk);
   for(let i=0;i<7;i++){const a=i/7*6.283,rt=new THREE.Mesh(new THREE.ConeGeometry(2,6,5),bark);rt.position.set(Math.cos(a)*5,1.8,Math.sin(a)*5);rt.rotation.set(Math.sin(a)*.9,0,-Math.cos(a)*.9);rt.scale.set(1,1.2,1);g.add(rt);}
   for(let i=0;i<7;i++){const a=i/7*6.283+.3,b=new THREE.Mesh(new THREE.CylinderGeometry(.8,1.5,16,6),bark);b.position.set(Math.cos(a)*5,32,Math.sin(a)*5);b.rotation.set(Math.sin(a)*.95,0,-Math.cos(a)*.95);g.add(b);}
   const wl=[0xffb3d1,0xffd0e4,0xff9fc6,0xfff0f6].map(h=>{const m=MS(h,{emissive:0xd05a96,emissiveIntensity:.25});LOB.em.push({m,d:.25,n:1.1});return m;});
   const cn=new THREE.Group();cn.position.y=34;g.add(cn);lumps(cn,wl,15,13,0,22,14);
   const gs=new THREE.SphereGeometry(.45,8,6),gm=new THREE.MeshBasicMaterial({color:0xfff2b0}),sm=new THREE.SpriteMaterial({map:lobGlow(),color:0xffe29a,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,fog:false,opacity:.2});
   for(let i=0;i<46;i++){const a=r()*6.283,d=6+r()*22,o=new THREE.Mesh(gs,gm);o.position.set(Math.cos(a)*d,22+r()*18,Math.sin(a)*d);g.add(o);
     const sp=new THREE.Sprite(sm);sp.scale.setScalar(2.2);sp.position.copy(o.position);g.add(sp);}
   LOB.gl.push({m:sm,d:.25,n:1});
   const hl=new THREE.Sprite(new THREE.SpriteMaterial({map:lobGlow(),color:0xff9fd0,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,fog:false,opacity:.35}));hl.scale.setScalar(110);hl.position.y=40;g.add(hl);LOB.gl.push({m:hl.material,d:.25,n:.7});
   colliders.push({x:tx,z:tz,r:6.2,rt:6.2,top:ty+34,mesh:false});LOB.wt2={x:tx,z:tz,y:ty};
   // a circle of stones and lanterns around the roots
   const sg=new THREE.DodecahedronGeometry(1,0),sm2=MS(0x9aa0aa);
   for(let i=0;i<12;i++){const a=i/12*6.283,m=new THREE.Mesh(sg,sm2),x=tx+Math.cos(a)*11,z=tz+Math.sin(a)*11;m.position.set(x,lobbyH(x,z)+.1,z);m.scale.set(1.3,.9,1.1);m.rotation.y=r()*6;B.add(m);}}
  // ---- sakura grove ----
  for(let i=0;i<26;i++){const p=bSpot(r,18,125,2);if(!p)continue;const s=.9+r()*.9,y=lobbyH(p[0],p[1]);
    sakura(B,p[0],y,p[1],s);colliders.push({x:p[0],z:p[1],r:.5*s,rt:.5*s,top:y+4*s,mesh:false});LOB.sak.push({x:p[0],y:y+5*s,z:p[1]});}
  // ---- boulders ----
  {const bg=new THREE.DodecahedronGeometry(1,0),N=80,im=new THREE.InstancedMesh(bg,MS(0xffffff),N),d=new THREE.Object3D(),c=new THREE.Color();let k=0;
   for(let t=0;t<N*3&&k<N;t++){const p=bSpot(r,12,140,0);if(!p)continue;const s=.5+r()*r()*2.4;d.position.set(p[0],lobbyH(p[0],p[1])+s*.25,p[1]);const sx=s*(1+r()*.5),sz=s*(1+r()*.5);d.scale.set(sx,s*(.6+r()*.4),sz);d.rotation.set(r()*.4,r()*6,r()*.4);d.updateMatrix();im.setMatrixAt(k,d.matrix);
     c.setHSL(.1+r()*.08,.05+r()*.08,.45+r()*.2);im.setColorAt(k,c);if(s>.7)colliders.push({x:p[0],z:p[1],r:Math.min(sx,sz)*.82,rt:Math.min(sx,sz)*.82,top:lobbyH(p[0],p[1])+d.scale.y*.8,mesh:false});k++;}
   im.count=k;im.instanceMatrix.needsUpdate=true;im.instanceColor.needsUpdate=true;im.castShadow=true;B.add(im);}
  // ---- lanterns along the paths ----
  {const gp=new THREE.CylinderGeometry(.07,.1,2.7,6),gl=new THREE.BoxGeometry(.42,.55,.42),gc=new THREE.ConeGeometry(.42,.3,4),dk=MS(0x3a2a1c),
    lm=new THREE.MeshBasicMaterial({color:0xfff0c8}),sm=new THREE.SpriteMaterial({map:lobGlow(),color:0xffc060,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,fog:true,opacity:.25});
   LOB.lan=lm;LOB.gl.push({m:sm,d:.22,n:1});let n=0,side=1;
   for(let i=0;i<LSEG.length&&n<60;i+=4*5){const ax=LSEG[i],az=LSEG[i+1],bx=LSEG[i+2],bz=LSEG[i+3],dx=bx-ax,dz=bz-az,L=Math.hypot(dx,dz)||1;side=-side;
     const x=ax-dz/L*2.1*side,z=az+dx/L*2.1*side;if(Math.abs(x-lcx(z))<LHW+3||Math.abs(z-LBZ)<7)continue;if(Math.hypot(x-LSP.x,z-LSP.z)<4)continue;
     let bad=false;for(const p of LOB.pads)if(Math.hypot(x-p.x,z-p.z)<6.5)bad=true;for(const v of LVIL)if(Math.hypot(x-v[1],z-v[2])<4.5)bad=true;if(bad)continue;
     const y=lobbyH(x,z),g=new THREE.Group();g.position.set(x,y,z);const p=new THREE.Mesh(gp,dk);p.position.y=1.35;g.add(p);
     const l=new THREE.Mesh(gl,lm);l.position.y=2.9;g.add(l);const c=new THREE.Mesh(gc,dk);c.position.y=3.3;c.rotation.y=.78;g.add(c);
     const s=new THREE.Sprite(sm);s.scale.setScalar(2.3);s.position.y=2.9;g.add(s);B.add(g);n++;}}
  // ---- lily pads and lotus on the river ----
  {const pg2=new THREE.CircleGeometry(.95,10).rotateX(-Math.PI/2),pm=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.8,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),
    N=150,im=new THREE.InstancedMesh(pg2,pm,N),lg=new THREE.IcosahedronGeometry(.34,0),lmat=MS(0xffffff,{emissive:0xff6aa8,emissiveIntensity:.15}),lm2=new THREE.InstancedMesh(lg,lmat,40),d=new THREE.Object3D(),c=new THREE.Color();let k=0,lk=0;
   for(let ci=0;ci<26&&k<N;ci++){const z=-125+r()*250;if(Math.abs(z-LBZ)<9)continue;const cx=lcx(z)+(r()-.5)*(LHW-6)*2,m=3+(r()*5|0);
     for(let j=0;j<m&&k<N;j++){const x=cx+(r()-.5)*5,zz=z+(r()-.5)*5;if(Math.abs(zz-LBZ)<8||lobbyH(x,zz)>LWL-.55)continue;const s=.7+r()*.7;
       d.position.set(x,LWL+.06,zz);d.scale.set(s,1,s);d.rotation.set(0,r()*6,0);d.updateMatrix();im.setMatrixAt(k,d.matrix);c.setHSL(.3+r()*.06,.55,.3+r()*.12);im.setColorAt(k,c);k++;
       if(r()<.35&&lk<40){d.position.set(x+.2,LWL+.28,zz);d.scale.set(s,s*.7,s);d.updateMatrix();lm2.setMatrixAt(lk,d.matrix);c.setHex(r()<.5?0xff9ac4:0xffffff);lm2.setColorAt(lk,c);lk++;}}}
   im.count=k;lm2.count=lk;for(const m of [im,lm2]){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;B.add(m);}}
  // ---- rainbow at the waterfall ----
  {const cz=-150,cx=lcx(cz),g=new THREE.RingGeometry(54,64,64,6,0,Math.PI),pos=g.attributes.position,col=new Float32Array(pos.count*3),cc=new THREE.Color(),cols=[0xff4a4a,0xff9a3a,0xffe84a,0x5ae05a,0x4ab4ff,0x6a5aff,0xb06aff];
   for(let i=0;i<pos.count;i++){const rr=Math.hypot(pos.getX(i),pos.getY(i)),u=clamp((rr-54)/10,0,.999)*6,a=cols[u|0],b=cols[Math.min(6,(u|0)+1)];cc.setHex(a).lerp(new THREE.Color(b),u-(u|0));col[i*3]=cc.r;col[i*3+1]=cc.g;col[i*3+2]=cc.b;}
   g.setAttribute('color',new THREE.BufferAttribute(col,3));
   const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.34,depthWrite:false,fog:false,side:THREE.DoubleSide}));m.position.set(cx,-4,cz);m.renderOrder=2;B.add(m);LOB.rb=m;}
  // ---- floating islands ----
  {const rk=MS(0x7a6a5a),gr=MS(0x58b848),cr=new THREE.MeshBasicMaterial({color:0x8fe8ff}),rg=new THREE.ConeGeometry(10,15,9,1),pp=rg.attributes.position;
   for(let i=0;i<pp.count;i++){const x=pp.getX(i),y=pp.getY(i),z=pp.getZ(i),h=Math.sin(x*3.1+z*2.3)*.6+Math.cos(y*1.7+x)*.5;pp.setXYZ(i,x+h*.4,y,z+h*.4);}rg.computeVertexNormals();
   const fm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{t:{value:0}},vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
     fragmentShader:'varying vec2 vU;uniform float t;void main(){float e=smoothstep(0.,.25,vU.x)*smoothstep(1.,.75,vU.x);float f=fract(vU.y*5.-t*1.4+sin(vU.x*9.)*.2);gl_FragColor=vec4(mix(vec3(.5,.85,1.),vec3(1.),smoothstep(.6,1.,f)),e*(.35+.35*smoothstep(.5,1.,f))*smoothstep(0.,.1,vU.y));}'});LOB.fm2=fm;
   const IS=[[-120,105,-110,1.3],[130,120,40,1.5],[-40,135,-170,1.0],[60,95,150,1.1],[-150,115,70,1.2],[10,150,-40,.8]];
   for(const [x,y,z,s] of IS){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);B.add(g);
     const rock=new THREE.Mesh(rg,rk);rock.rotation.x=Math.PI;rock.position.y=-7;g.add(rock);const top=new THREE.Mesh(new THREE.CylinderGeometry(10.2,10,1.4,16),gr);top.position.y=.2;g.add(top);
     sakura(g,r()*4-2,.8,r()*4-2,1.5+r()*.4);if(r()<.7)sakura(g,5,.8,-3,1.1);
     for(let i=0;i<4;i++){const a=r()*6.283,c=new THREE.Mesh(new THREE.OctahedronGeometry(.6+r()*.5,0),cr);c.position.set(Math.cos(a)*7,1.5,Math.sin(a)*7);c.scale.y=2;g.add(c);}
     const wf=new THREE.Mesh(new THREE.PlaneGeometry(3.4,34),fm);wf.position.set(0,-13,8.2);g.add(wf);
     LOB.isl.push({g,y:y,ph:r()*6,sp:.15+r()*.1});}}
  // ---- birds ----
  {const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0, 1.5,0,-.5, .3,0,.5, 0,0,0, .3,0,.5, 0,0,.1],3));wg.computeVertexNormals();
   const bm=new THREE.MeshBasicMaterial({color:0x24283a,side:THREE.DoubleSide});
   for(let f=0;f<4;f++){const cx=(r()-.5)*160,cz=(r()-.5)*160,R=40+r()*50,ht=45+r()*30,n=5+(r()*4|0);
     for(let i=0;i<n;i++){const g=new THREE.Group(),w1=new THREE.Mesh(wg,bm),w2=new THREE.Mesh(wg,bm);w2.scale.x=-1;g.add(w1,w2);g.scale.setScalar(1.1+r()*.4);B.add(g);
       LOB.birds.push({g,w1,w2,cx,cz,R:R+(r()-.5)*10,ht:ht+(r()-.5)*8,a:r()*6.283+i*.12,sp:.14+f*.01,ph:r()*6});}}}
  // ---- fireflies ----
  {const N=520,pos=new Float32Array(N*3),ph=new Float32Array(N);
   for(let i=0;i<N;i++){const a=r()*6.283,d=8+Math.sqrt(r())*130,x=Math.cos(a)*d,z=Math.sin(a)*d;pos[i*3]=x;pos[i*3+1]=Math.max(lobbyH(x,z),LWL)+.5+r()*3;pos[i*3+2]=z;ph[i]=r();}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('ph',new THREE.BufferAttribute(ph,1));
   const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:{value:0},n:{value:0},sc:{value:20}},
     vertexShader:'attribute float ph;uniform float t,n,sc;varying float vA;void main(){vec3 p=position;p.x+=sin(t*.7+ph*6.)*1.4;p.z+=cos(t*.6+ph*9.)*1.4;p.y+=sin(t*1.1+ph*13.)*.7;vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;float bl=pow(.5+.5*sin(t*2.+ph*40.),3.);vA=n*(.3+.7*bl);gl_PointSize=(6.+ph*6.)*sc/-mv.z;}',
     fragmentShader:'varying float vA;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,0.,d);gl_FragColor=vec4(1.,.9,.4,a*vA);}'});
   const p=new THREE.Points(g,m);p.frustumCulled=false;p.renderOrder=4;B.add(p);LOB.ff=m;}
  // window glow bookkeeping
  LOB.win=new Set();G.traverse(o=>{if(o.isMesh&&o.material&&o.material.isMeshBasicMaterial&&o.material.color.getHex()===0xcdeeff)LOB.win.add(o.material);});
  LOB.B=B;
}
{const le=lobbyEnter;lobbyEnter=function(){le();try{lobbyBeauty();}catch(e){console.error('beauty',e);}LOB.pt=0;lobPal(LOB.time);sun.intensity=SUN_I;hemi.intensity=HEMI_I;};}
{const ll=lobbyLeave;lobbyLeave=function(){ll();rim.intensity=.85;LOB.B=null;LOB.ff=null;LOB.birds=[];LOB.isl=[];LOB.sak=[];LOB.gl=[];LOB.em=[];LOB.win=null;LOB.rb=null;LOB.lan=null;LOB.fm2=null;};}
const _wd=new THREE.Color(0xcdeeff),_wn=new THREE.Color(0xffc457),_wc=new THREE.Color();
function beautyTick(dt,T){
  // time of day (a full day takes about 7 minutes)
  if(LOB.glide!=null){const d=((LOB.glide-LOB.time+1.5)%1)-.5;if(Math.abs(d)<.004){LOB.time=LOB.glide;LOB.glide=null;}else LOB.time=(LOB.time+Math.sign(d)*Math.min(Math.abs(d),dt*.14)+1)%1;}
  else LOB.time=(LOB.time+dt/420)%1;
  LOB.pt-=dt;if(LOB.pt<=0){LOB.pt=.25;lobPal(LOB.time);sun.intensity=SUN_I;hemi.intensity=HEMI_I;
    const u=su.uCloudD.value,cl=LOB.cl&&LOB.cl[0];if(cl){cl.g.children.forEach(m=>{});}
    for(const c of LOB.cl||[])c.g.children.forEach((m,i)=>{if(i===0)m.material.color.setRGB(u.r,u.g,u.b);else m.material.color.setRGB(Math.min(1,u.r*1.25),Math.min(1,u.g*1.25),Math.min(1,u.b*1.25));});
    const nt=lobNight(LOB.time);LOB.nt=nt;rim.intensity=.85*(1-.88*nt);if(LOB.wm)LOB.wm.uniforms.k.value=1-.72*nt;
    for(const e of LOB.em||[])e.m.emissiveIntensity=e.d+(e.n-e.d)*nt;
    for(const g of LOB.gl||[])g.m.opacity=g.d+(g.n-g.d)*nt*(g.d<.24?3.2:1.4)*(g.n<1?1:1);
    if(LOB.lan)LOB.lan.color.setRGB(1,.94-.2*nt,.78-.38*nt);
    _wc.copy(_wd).lerp(_wn,Math.min(1,nt*1.6));for(const m of LOB.win||[])m.color.copy(_wc);
    if(LOB.rb)LOB.rb.material.opacity=.34*(1-nt*1.4>0?1-nt*1.4:0);
    for(const b of LOB.birds||[])b.g.visible=nt<.55;
    const c=$('#lobClock');if(c){const ic=nt>.6?'🌙':nt>.2?'🌇':'☀️';if(c.dataset.i!==ic){c.dataset.i=ic;c.textContent=ic;}}}
  const nt=LOB.nt||0;
  if(LOB.ff){LOB.ff.uniforms.t.value=T;LOB.ff.uniforms.n.value=Math.min(1,nt*1.4);LOB.ff.uniforms.sc.value=renderer.domElement.height/27;}
  if(LOB.fm2)LOB.fm2.uniforms.t.value=T;
  const lp=P.pos;
  for(const b of LOB.birds||[]){b.a+=dt*b.sp;const x=b.cx+Math.cos(b.a)*b.R,z=b.cz+Math.sin(b.a)*b.R;b.g.position.set(x,b.ht+Math.sin(T*.6+b.ph)*2,z);b.g.rotation.y=-b.a;
    const f=Math.sin(T*8+b.ph)*.75;b.w1.rotation.z=f;b.w2.rotation.z=-f;}
  for(const i of LOB.isl||[])i.g.position.y=i.y+Math.sin(T*.4+i.ph)*1.3,i.g.rotation.y+=dt*i.sp*.05;
  // falling petals near the trees + drifting pollen
  if(LOB.sak&&Math.random()<.6){const s=LOB.sak[(Math.random()*LOB.sak.length)|0];if(s&&Math.hypot(s.x-lp.x,s.z-lp.z)<55)emit(s.x+(Math.random()-.5)*5,s.y,s.z+(Math.random()-.5)*5,1,Math.random()<.5?0xffc0dc:0xffe3ef,{spread:.8,up:.2,life:5,size:.2,grav:.35,vx:.8});}
  if(LOB.wt2&&Math.random()<.9){const w=LOB.wt2;if(Math.hypot(w.x-lp.x,w.z-lp.z)<120){const a=Math.random()*6.283,d=Math.random()*22;emit(w.x+Math.cos(a)*d,w.y+40,w.z+Math.sin(a)*d,1,0xffc0dc,{spread:1.2,up:-.5,life:9,size:.5,grav:.3,vx:1.2});}}
  if(Math.random()<.12)emit(lp.x+(Math.random()-.5)*50,lobbyH(lp.x,lp.z)+1+Math.random()*4,lp.z+(Math.random()-.5)*50,1,nt>.5?0xbfe0ff:0xfff3b0,{spread:.6,up:.15,life:4,size:.06});
}
{const xt=EXT.tick;EXT.tick=(dt,T)=>{xt(dt,T);if(LOB.on&&LOB.B&&state==='play'&&!LOB.inRoom)beautyTick(dt,T);};}
{const b=document.createElement('button');b.id='lobClock';b.textContent='☀️';document.body.appendChild(b);
 b.addEventListener('pointerdown',e=>e.stopPropagation());
 b.onclick=()=>{if(!LOB.on)return;LOB.glide=(Math.floor(LOB.time*4+.001)+1)/4%1;tone&&tone('sine',500,700,.2,.1);};}
{const f=()=>{const b=$('#lobClock');if(b)b.style.display=(LOB.on&&!LOB.inRoom&&state==='play')?'flex':'none';requestAnimationFrame(f);};f();}
if(window.__TEST)Object.assign(window._LOB,{setTime(t){LOB.time=t;LOB.glide=null;LOB.pt=0;},bOk});
