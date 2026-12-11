/* =====================================================================
   EXT24: Moon makeover - lunar base with glass dome, radar dishes, rover, solar panels,
   glowing crystal fields, ringed planet, nebulae, satellite, lamp-lit path.
   ===================================================================== */
function moonDeco(){
  const G=MOON.g,r=mulb(2024),D=new THREE.Group();G.add(D);MOON.deco={dishes:[],crys:[],blink:[],sat:null,nb:null,pulse:[]};
  const mk=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.6,metalness:.3},o||{}));
  const glow=(c,s,y,par,op)=>{const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:lobGlow(),color:c,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:op||.8}));sp.scale.setScalar(s);sp.position.y=y;par.add(sp);return sp;};
  // lunar base
  {const bx=48,bz=-34,by=moonH(bx,bz),g=new THREE.Group();g.position.set(bx,by,bz);D.add(g);
   const hull=mk(0xdfe5ee,{metalness:.5,roughness:.35}),dk=mk(0x39414f),win=new THREE.MeshBasicMaterial({color:0xffe9a8});
   const dome=new THREE.Mesh(new THREE.SphereGeometry(8,24,14,0,6.283,0,1.571),new THREE.MeshStandardMaterial({color:0x9fe8ff,transparent:true,opacity:.22,emissive:0x2a90b0,emissiveIntensity:.5,roughness:.1,side:THREE.DoubleSide,depthWrite:false}));g.add(dome);
   const ring=new THREE.Mesh(new THREE.TorusGeometry(8,.4,8,32),hull);ring.rotation.x=Math.PI/2;ring.position.y=.2;g.add(ring);
   glow(0xbff4ff,16,3,g,.14);
   for(let i=0;i<6;i++){const a=i/6*6.283,t=new THREE.Mesh(new THREE.ConeGeometry(.5,2.4+r()*1.6,5),mk(0x3ad87a,{emissive:0x1a8a4a,emissiveIntensity:.5}));t.position.set(Math.cos(a)*3,1.2,Math.sin(a)*3);g.add(t);} // garden plants inside
   const mod=(x,z,len,ry)=>{const m=new THREE.Group();m.position.set(x,2.4,z);m.rotation.y=ry;g.add(m);const c=new THREE.Mesh(new THREE.CylinderGeometry(2.3,2.3,len,14),hull);c.rotation.z=Math.PI/2;m.add(c);
     for(const e of[-1,1]){const cap=new THREE.Mesh(new THREE.SphereGeometry(2.3,14,10),hull);cap.position.x=e*len/2;m.add(cap);}
     for(let i=0;i<4;i++){const w=new THREE.Mesh(new THREE.BoxGeometry(.7,.5,.1),win);w.position.set(-len/2+1.2+i*(len-2.4)/3,.6,2.25);m.add(w);const w2=w.clone();w2.position.z=-2.25;m.add(w2);}
     const st=new THREE.Mesh(new THREE.BoxGeometry(len*.8,.15,.15),dk);st.position.y=2.4;m.add(st);return m;};
   mod(14,0,9,0);mod(-3,-15,9,Math.PI/2);mod(-3,15,9,Math.PI/2);
   // mast + blinking beacon
   const mast=new THREE.Mesh(new THREE.CylinderGeometry(.12,.2,16,6),dk);mast.position.set(12,8,10);g.add(mast);const bl=glow(0xff3a3a,2.6,16.2,mast,1);bl.position.y=8.2;MOON.deco.blink.push(bl);
   // radar dishes
   for(const [dx,dz,s] of[[-14,-8,1.3],[-17,6,1]]){const dg=new THREE.Group();dg.position.set(dx,0,dz);g.add(dg);const p=new THREE.Mesh(new THREE.CylinderGeometry(.35,.5,3,6),dk);p.position.y=1.5;dg.add(p);
     const head=new THREE.Group();head.position.y=3.2;head.rotation.x=-.8;dg.add(head);const dish=new THREE.Mesh(new THREE.SphereGeometry(2.6*s,18,8,0,6.283,0,.95),new THREE.MeshStandardMaterial({color:0xf2f4f8,metalness:.6,roughness:.3,side:THREE.DoubleSide}));dish.rotation.x=Math.PI;head.add(dish);
     const fd=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,2.2*s,4),dk);fd.position.y=-1.1*s;head.add(fd);MOON.deco.dishes.push(dg);}
   // solar panels
   for(let i=0;i<6;i++){const sp=new THREE.Mesh(new THREE.BoxGeometry(5,.12,2.6),mk(0x16306a,{emissive:0x0a1a40,emissiveIntensity:.6,metalness:.8,roughness:.2}));sp.position.set(-8+i*5.2,1.6,24);sp.rotation.x=-.5;g.add(sp);const lg=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,1.6,5),dk);lg.position.set(-8+i*5.2,.8,24.4);g.add(lg);}
   // flag + landing pad
   const pad=new THREE.Mesh(new THREE.CylinderGeometry(6,6.4,.3,28),mk(0x2a3140,{emissive:0x1a5a8a,emissiveIntensity:.5}));pad.position.set(-22,.15,-20);g.add(pad);
   for(let i=0;i<16;i++){const a=i/16*6.283,l=new THREE.Mesh(new THREE.SphereGeometry(.18,6,5),new THREE.MeshBasicMaterial({color:i%2?0x7ff0ff:0xff7ad0}));l.position.set(-22+Math.cos(a)*5.6,.4,-20+Math.sin(a)*5.6);g.add(l);}
   colliders.push({x:bx,z:bz,r:8.5,rt:8.5,top:by+6,mesh:false},{x:bx+14,z:bz,r:5,rt:5,top:by+5,mesh:false},{x:bx-3,z:bz-15,r:5,rt:5,top:by+5,mesh:false},{x:bx-3,z:bz+15,r:5,rt:5,top:by+5,mesh:false});}
  // rover
  {const rx=18,rz=-22,g=new THREE.Group();g.position.set(rx,moonH(rx,rz),rz);g.rotation.y=.6;D.add(g);
   const bd=new THREE.Mesh(new THREE.BoxGeometry(3.2,.9,1.9),mk(0xf0c040,{metalness:.4}));bd.position.y=1.1;g.add(bd);
   const cb=new THREE.Mesh(new THREE.BoxGeometry(1.4,.8,1.5),mk(0x9fe8ff,{transparent:true,opacity:.6,emissive:0x1a6a8a,emissiveIntensity:.4}));cb.position.set(.3,1.85,0);g.add(cb);
   const wm=mk(0x22252c,{roughness:.9});for(const x of[-1.1,0,1.1])for(const z of[-1.15,1.15]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,.42,12),wm);w.rotation.x=Math.PI/2;w.position.set(x,.5,z);g.add(w);}
   const hl=glow(0xfff2c0,2,1.2,g,.8);hl.position.x=1.8;
   colliders.push({x:rx,z:rz,r:2,rt:2,top:moonH(rx,rz)+2.4,mesh:false});}
  // lamp-lit path from the spawn to the base
  {const lm=new THREE.MeshBasicMaterial({color:0xbff4ff}),pm=mk(0x39414f);
   for(let i=1;i<=9;i++){const t=i/9,x=t*44+Math.sin(t*6)*3,z=-t*30+Math.cos(t*5)*2,side=i%2?3:-3,y=moonH(x,z+side),g=new THREE.Group();g.position.set(x,y,z+side);D.add(g);
     const p=new THREE.Mesh(new THREE.CylinderGeometry(.06,.1,3,6),pm);p.position.y=1.5;g.add(p);const l=new THREE.Mesh(new THREE.SphereGeometry(.24,8,6),lm);l.position.y=3.1;g.add(l);glow(0x7fe8ff,2.4,3.1,g,.6);}}
  // crystal fields
  {const cm=[0x4ad8ff,0xb06aff,0xff6ac8,0x6affc0].map(c=>mk(c,{emissive:c,emissiveIntensity:.8,roughness:.2,flatShading:true,transparent:true,opacity:.92}));MOON.deco.pulse=cm;
   for(let i=0;i<30;i++){const a=r()*6.283,d=20+r()*210,x=Math.cos(a)*d,z=Math.sin(a)*d;if(Math.hypot(x-48,z+34)<14)continue;const y=moonH(x,z),g=new THREE.Group(),m=cm[i%4];g.position.set(x,y,z);D.add(g);
     const n=4+(r()*4|0);for(let j=0;j<n;j++){const h=1.4+r()*r()*5,c=new THREE.Mesh(new THREE.ConeGeometry(.28+r()*.3,h,5),m),aa=r()*6.283,tl=.2+r()*.5;c.position.set(Math.cos(aa)*.6,h*.4,Math.sin(aa)*.6);c.rotation.set(Math.sin(aa)*tl,0,-Math.cos(aa)*tl);g.add(c);}
     glow(m.color.getHex(),2.8,1.2,g,.5);
     const gd=new THREE.Mesh(new THREE.CircleGeometry(3.4,24).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:lobGlow(),color:m.color.getHex(),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:.55}));gd.position.y=.12;g.add(gd);}}
  // sky objects follow the camera (like the star dome)
  {const nb=new THREE.Group();G.add(nb);MOON.deco.nb=nb;
   const cvs=document.createElement('canvas');cvs.width=512;cvs.height=256;const c=cvs.getContext('2d'),gr=c.createLinearGradient(0,0,0,256);['#d9b48a','#b98a5a','#e8cfa8','#a87a4a','#d8b890','#9a6a40','#cfa878'].forEach((s,i,a)=>gr.addColorStop(i/(a.length-1),s));c.fillStyle=gr;c.fillRect(0,0,512,256);
   const sat=new THREE.Mesh(new THREE.SphereGeometry(30,36,24),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cvs),fog:false}));sat.position.set(260,120,150);nb.add(sat);
   const rc=document.createElement('canvas');rc.width=256;rc.height=4;const rx=rc.getContext('2d'),rg=rx.createLinearGradient(0,0,256,0);rg.addColorStop(0,'rgba(220,190,150,0)');rg.addColorStop(.15,'rgba(220,190,150,.9)');rg.addColorStop(.4,'rgba(150,120,90,.4)');rg.addColorStop(.55,'rgba(230,200,160,.95)');rg.addColorStop(.85,'rgba(200,170,130,.5)');rg.addColorStop(1,'rgba(220,190,150,0)');rx.fillStyle=rg;rx.fillRect(0,0,256,4);
   const ring=new THREE.Mesh(new THREE.RingGeometry(40,72,64),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(rc),transparent:true,side:THREE.DoubleSide,fog:false,depthWrite:false}));
   const rp=ring.geometry.attributes.position,uv=ring.geometry.attributes.uv;for(let i=0;i<rp.count;i++)uv.setXY(i,(Math.hypot(rp.getX(i),rp.getY(i))-40)/32,.5);ring.position.copy(sat.position);ring.rotation.set(1.25,.3,.2);nb.add(ring);
   const cols=[[160,80,255],[40,200,255],[255,80,170],[80,255,170],[255,170,60],[120,120,255],[255,90,120]];
   for(let i=0;i<7;i++){const cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d'),gg=x.createRadialGradient(64,64,0,64,64,64),[R,Gc,B]=cols[i];gg.addColorStop(0,`rgba(${R},${Gc},${B},.55)`);gg.addColorStop(.5,`rgba(${R},${Gc},${B},.18)`);gg.addColorStop(1,`rgba(${R},${Gc},${B},0)`);x.fillStyle=gg;x.fillRect(0,0,128,128);
     const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,opacity:.5}));const a=r()*6.283,e=.15+r()*.5;sp.position.set(Math.cos(a)*Math.cos(e)*330,Math.sin(e)*330,Math.sin(a)*Math.cos(e)*330);sp.scale.set(260+r()*220,170+r()*150,1);sp.renderOrder=-1;nb.add(sp);}
   const sg=new THREE.Group();const body=new THREE.Mesh(new THREE.BoxGeometry(2,1.2,1.2),mk(0xdfe5ee,{metalness:.7}));sg.add(body);for(const sx of[-1,1]){const p=new THREE.Mesh(new THREE.BoxGeometry(3.4,.08,1.4),mk(0x16306a,{emissive:0x0a1a40,emissiveIntensity:.8}));p.position.x=sx*2.8;sg.add(p);}
   glow(0xff5a5a,1.4,0,sg,1);G.add(sg);MOON.deco.sat=sg;}
}
{const mb=moonBuild;moonBuild=function(){mb();try{moonDeco();}catch(e){console.error('moonDeco',e);}};}
{const mf=moonFun;moonFun=function(dt,T){mf(dt,T);const d=MOON.deco;if(!d)return;
  if(d.nb)d.nb.position.copy(camera.position);
  for(const g of d.dishes)g.children[1].rotation.y+=dt*.4;
  for(const b of d.blink)b.material.opacity=Math.sin(T*3)>.3?1:.08;
  const p=.55+.4*Math.sin(T*1.6);for(const m of d.pulse)m.emissiveIntensity=p+.3;
  if(d.sat){const a=T*.05;d.sat.position.set(Math.cos(a)*120,95,Math.sin(a)*120);d.sat.rotation.y=-a;}};}
if(window.__TEST)Object.assign(window._LOB,{moonDeco});
/* no pet UI on the Moon (pat/feed bar, hint, tags); restore pets-mode body class when back */
{const xt=EXT.tick;EXT.tick=(dt,T)=>{xt(dt,T);const b=document.body,m=!!(typeof MOON!=='undefined'&&MOON.on);
  b.classList.toggle('onmoon',m);
  if(m){if(b.classList.contains('pets')){b.classList.remove('pets');MOON._pc=true;}}else if(MOON&&MOON._pc){b.classList.add('pets');MOON._pc=false;}};}
