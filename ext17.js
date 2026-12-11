/* =====================================================================
   EXT17: Lobby — green grassland, a big river with a bridge, a few trees,
   and a glowing portal for every game mode.
   Runs on top of the Training mode (no dummy, no enemies).
   ===================================================================== */
ACH.push({id:'lobby',n:'Welcome to the Lobby',d:'Visit the grassland lobby.'},{id:'lobbyBridge',n:'Bridge Crosser',d:'Cross the river bridge in the Lobby.'});
const LOB={on:false,want:false,busy:0,g:null,s:null,hid:[],P:[],pads:[],wet:0,wt:0,bf:[],hudT:0,done:0};
const RX=235,RZ=0,RY=.2; // fitting room hidden far east
const LWL=-.9,LHW=13; // water level, half width (visual)
function lcx(z){const s=Math.sin(z*.019);return 24*s*s;}
const LBX0=0,LBZ=0,LBH=1.05; // bridge centre x, z and deck height
const LDEF=[
  ['story',0xff9a2e,'Four chapters and four Wardens'],
  ['survival',0xff4c4c,'Endless waves. Beat your best'],
  ['rush',0xb04dff,'Every Warden in a row'],
  ['train',0x4cd0ff,'A dummy and every form'],
  ['pets',0xff8ad8,'Cats, a bear and a raccoon'],
  ['coop',0x5cff8a,'Two players, one keyboard'],
  ['time',0xffe14c,'Three minutes on the clock'],
  ['hard',0xe0204c,'Hits twice as hard'],
  ['swarm',0x9cff3a,'Huge waves of weak enemies'],
  ['online',0x4cffd0,'Play with friends online']
];
// portal spots: 5 on the west bank, 4 on the east bank (cross the bridge)
const LPOS=[[-36,0],[-34,-34],[-30,-58],[-34,30],[-28,56],[34,-46],[34,-20],[34,22],[28,50],[34,76]];
LDEF.forEach((d,i)=>{const p=LPOS[i];const z=p[1];LOB.pads.push({id:d[0],col:d[1],desc:d[2],x:lcx(z)+p[0],z,y:0});});
LOB.pads.forEach(p=>{p.x=p.x;});
const LSP={x:-27,z:8}; // spawn
LOB.pads.push({id:'wardrobe',name:'WARDROBE',col:0xffa6e8,desc:'Change clothes and your look',x:-34,z:-16,y:0,ui:1});
const LVIL=[
 ['house',-45,-16,1.57,0x8a5a2c,0xc0392b,'WARDROBE'],['house',-50,-5,1.57,0x9a6a38,0x2f6fb3],['house',-53,7,1.57,0x7d5128,0xd9822b],['house',-58,-26,1.2,0x8a5a2c,0x3f8f4a],['house',-60,30,1.9,0x9a6a38,0xc0392b],['house',-44,40,2.2,0x7d5128,0x2f6fb3],['house',-46,-42,1.2,0x8a5a2c,0xd9822b],['house',-24,66,.4,0x9a6a38,0xc0392b],
 ['house',36,-34,-1.5,0x8a5a2c,0x2f6fb3],['house',54,-6,-1.57,0x9a6a38,0xc0392b],['house',57,8,-1.57,0x7d5128,0xd9822b],['house',50,38,-2,0x8a5a2c,0x3f8f4a],['house',50,-62,-1.2,0x9a6a38,0x2f6fb3],['house',68,68,-2.4,0x7d5128,0xc0392b],
 ['stall',-43,16,1.57,0xd23b3b],['stall',-24,-8,1.57,0x2f78d2],['stall',-20,24,1.2,0xe8a321],['stall',26,-11,-1.57,0xd23b3b],['stall',26,11,-1.57,0x3fa34a],
 ['crates',-27,-4,0],['crates',-36,9,.6],['crates',-17,26,0],['crates',23,-13,0],['crates',30,14,.5],['crates',62,-30,0],['crates',-58,0,0],
 ['mill',-78,-62,.8],['mill',72,-58,-.8]];
const LBOUNCE=[[-14,-10],[24,22],[-34,40]];
function lobbyH(x,z){
  if(LOB.inRoom){const d=Math.hypot(x-RX,z-RZ);return d<2.3?RY+.35:RY;}
  let h=Math.sin(x*.035)*Math.cos(z*.03)*1.1+Math.sin(x*.09+z*.05)*.35+Math.cos(z*.1-x*.07)*.2;
  for(const p of LOB.pads){const d=Math.hypot(x-p.x,z-p.z);h+=(.2-h)*(1-SS(d,5,9));}
  { const d=Math.hypot(x-LSP.x,z-LSP.z);h+=(.2-h)*(1-SS(d,4,8)); }
  const dx=Math.abs(x-lcx(z));
  h+=(-1.9-h)*(1-SS(dx,7,18));
  // bridge approach: banks rise to deck height along the bridge strip
  const bw=1-SS(Math.abs(z-LBZ),3.2,5.6),bx=Math.abs(x-LBX0);
  h+=(LBH-h)*bw*SS(bx,12,17)*(1-SS(bx,30,40));
  for(const v of LVIL){if(v[0]==='crates')continue;const d=Math.hypot(x-v[1],z-v[2]);if(d<10)h+=(.2-h)*(1-SS(d,5,9));}
  for(const b of LBOUNCE){const d=Math.hypot(x-b[0],z-b[1]);if(d<7)h+=(.2-h)*(1-SS(d,2.5,6));}
  h+=.6*SS(dx,12,20); // lift the dry land a bit above the river
  const r=Math.hypot(x,z);h+=SS(r,148,172)*30;const hl=SS(r,176,270);h+=hl*hl*34+hl*Math.sin(x*.03)*Math.cos(z*.027)*10;
  return h;}
// dirt paths: curved lines from the two hubs to every portal
const LSEG=[];
(function(){const hubW=[LSP.x,LSP.z],hubE=[17,0],bw=[-16,0];
  function curve(a,b,k){const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1,cx=mx-dz/L*k,cz=mz+dx/L*k;let p=a;for(let i=1;i<=14;i++){const t=i/14,u=1-t,q=[u*u*a[0]+2*u*t*cx+t*t*b[0],u*u*a[1]+2*u*t*cz+t*t*b[1]];LSEG.push(p[0],p[1],q[0],q[1]);p=q;}}
  curve(hubW,bw,0);curve(bw,hubE,0);
  LOB.pads.forEach((q,i)=>{const e=q.x>lcx(q.z)+3;curve(e?hubE:hubW,[q.x,q.z],(i%2?4:-4));});
  curve(hubW,[-34,-16],3);
})();
function lpath(x,z){let m=1e9;for(let i=0;i<LSEG.length;i+=4){const ax=LSEG[i],az=LSEG[i+1],bx=LSEG[i+2],bz=LSEG[i+3],dx=bx-ax,dz=bz-az;let t=((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz);t=t<0?0:t>1?1:t;const ex=ax+dx*t-x,ez=az+dz*t-z,d=ex*ex+ez*ez;if(d<m)m=d;}return Math.sqrt(m);}
function lobbyGrassTex(){
  const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),r=mulb(31);
  g.fillStyle='#d9e6cf';g.fillRect(0,0,256,256);
  for(let i=0;i<900;i++){const v=170+r()*85|0;g.strokeStyle='rgba('+(v*.8|0)+','+v+','+(v*.7|0)+','+(.25+r()*.4)+')';g.lineWidth=1+r()*1.4;const x=r()*256,y=r()*256,l=3+r()*7,a=-1.57+(r()-.5)*.9;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke();}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;}
function lobbyLabel(name,desc,col){
  const c=document.createElement('canvas');c.width=512;c.height=190;const g=c.getContext('2d');
  g.textAlign='center';g.lineJoin='round';
  g.font='800 78px Rajdhani,Arial Black,sans-serif';g.lineWidth=14;g.strokeStyle='rgba(8,12,20,.85)';g.strokeText(name,256,92);g.fillStyle='#fff';g.fillText(name,256,92);
  g.fillStyle='#'+new THREE.Color(col).getHexString();g.fillRect(150,104,212,6);
  g.font='600 34px Rajdhani,Arial,sans-serif';g.lineWidth=8;g.strokeStyle='rgba(8,12,20,.85)';g.strokeText(desc,256,152);g.fillStyle='#e8f2ff';g.fillText(desc,256,152);
  const t=new THREE.CanvasTexture(c);const m=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,fog:false}));m.scale.set(10.5,3.9,1);return m;}
function lobbyWater(){
  const segs=110,L=440,geo=new THREE.BufferGeometry(),pos=[],idx=[];
  for(let i=0;i<=segs;i++){const z=-L/2+L*i/segs,cx=lcx(z);pos.push(cx-24,LWL,z,cx+24,LWL,z);if(i<segs){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2);}}
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setIndex(idx);
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,
    uniforms:{t:{value:0},k:{value:1}},
    vertexShader:'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:`varying vec3 vW;uniform float t,k;
     float cxf(float z){float s=sin(z*.019);return 24.*s*s;}
     void main(){vec2 p=vW.xz;float d=abs(p.x-cxf(p.y));
      float f=p.y*.35-t*1.1;
      float dx=cos(p.x*1.1+f*1.3)*.6+cos(p.x*2.7-p.y*.6+t*1.7)*.4+cos(p.x*5.1+p.y*1.7-t*2.3)*.25;
      float dz=cos(p.y*.5-t*1.4)*.6+cos(p.y*1.9+p.x*.8-t*2.2)*.35+cos(p.y*4.1+p.x*2.9+t*2.6)*.2;
      vec3 n=normalize(vec3(-dx*.07,1.,-dz*.07));
      vec3 V=normalize(cameraPosition-vW);float fres=.04+.96*pow(1.-max(dot(n,V),0.),4.);
      vec3 R=reflect(-V,n);vec3 S=normalize(vec3(-.45,.7,-.55));
      vec3 skyc=mix(vec3(.3,.58,.9),vec3(.1,.34,.8),smoothstep(0.,.7,R.y));
      float spec=pow(max(dot(R,S),0.),160.)*3.;
      float depth=smoothstep(14.,6.,d);
      vec3 deep=mix(vec3(.04,.42,.5),vec3(.01,.2,.46),depth);
      vec3 col=mix(deep,skyc,fres*.55)+vec3(1.,.97,.85)*spec;
      float streak=smoothstep(.72,1.,sin(p.y*.9-t*2.2+sin(p.x*.8)*2.)*.5+.5)*.12*depth;
      float foam=smoothstep(.0,1.,1.-abs(d-13.)/1.2)*(.55+.45*sin(p.y*1.7+t*2.+p.x*2.3))*.35;
      col+=streak+foam;
      gl_FragColor=vec4(col*k,mix(.55,.93,depth)*(1.-smoothstep(21.,24.,d)));}`});
  const w=new THREE.Mesh(geo,m);w.renderOrder=2;w.frustumCulled=false;LOB.wm=m;return w;}
function lobbyBuild(){
  const G=LOB.g=new THREE.Group();scene.add(G);const r=mulb(4242);
  // ---- terrain ----
  const N=290,W=580,geo=new THREE.PlaneGeometry(W,W,N,N).rotateX(-Math.PI/2),pos=geo.attributes.position,col=new Float32Array(pos.count*3),c=new THREE.Color();
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getZ(i),h=lobbyH(x,z);pos.setY(i,h);
    const n=.5+.5*Math.sin(x*.21)*Math.cos(z*.17)+.25*Math.sin(x*.07+z*.11),dx=Math.abs(x-lcx(z));
    c.setRGB(.17+n*.06,.5+n*.09,.06+n*.03);
    const rr=Math.hypot(x,z);c.lerp(new THREE.Color(.24,.55,.12),SS(rr,150,250)*.6);
    const sand=1-SS(dx,LHW-1.5,LHW+3.2);c.lerp(new THREE.Color(.62,.54,.34),sand*.9);
    if(h<LWL-.2)c.lerp(new THREE.Color(.28,.25,.19),.8*SS(LWL-h,0,1));
    const bw=1-SS(Math.abs(z-LBZ),2.6,4.2);if(bw>0&&Math.abs(x-LBX0)>11&&Math.abs(x-LBX0)<42)c.lerp(new THREE.Color(.52,.4,.25),bw*.85);
    for(const p of LOB.pads){const d=Math.hypot(x-p.x,z-p.z);if(d<7)c.lerp(new THREE.Color(.5,.46,.34),(1-SS(d,3.5,7))*.8);}
    { const d=Math.hypot(x-LSP.x,z-LSP.z);if(d<5)c.lerp(new THREE.Color(.5,.46,.34),(1-SS(d,2,5))*.5); }
    if(h>LWL+.3&&dx>LHW+1){const pd=lpath(x,z);if(pd<3)c.lerp(new THREE.Color(.66+n*.04,.5+n*.04,.27),(1-SS(pd,.9,1.8))*.9);}
    col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;}
  const uv=geo.attributes.uv.array;for(let i=0;i<uv.length;i++)uv[i]*=95;
  geo.computeVertexNormals();
  {const nr=geo.attributes.normal;for(let i=0;i<pos.count;i++){const ny=nr.getY(i),hh=pos.getY(i);if(ny<.8){const k=SS(ny,.8,.55),st=.5+.5*Math.sin(hh*1.3+pos.getX(i)*.05);col[i*3]+=((.66-.1*st)-col[i*3])*k;col[i*3+1]+=((.5-.08*st)-col[i*3+1])*k;col[i*3+2]+=((.32-.06*st)-col[i*3+2])*k;}}}
  geo.setAttribute('color',new THREE.BufferAttribute(col,3));
  const tex=lobbyGrassTex();
  const gm=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,map:tex,roughness:1,metalness:0}));gm.receiveShadow=true;gm.frustumCulled=false;G.add(gm);
  G.add(lobbyWater());
  const free=(x,z,pad=6)=>{if(Math.abs(x-lcx(z))<LHW+4)return false;if(Math.abs(z)<9)return false;for(const p of LOB.pads)if(Math.hypot(x-p.x,z-p.z)<pad+3)return false;for(const v of LVIL)if(Math.hypot(x-v[1],z-v[2])<(v[0]==='crates'?3:7))return false;if(Math.hypot(x-LSP.x,z-LSP.z)<pad)return false;return true;};
  // ---- grass tufts + flowers ----
  {const gc=new THREE.ConeGeometry(.12,.55,4).translate(0,.27,0),gmat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,flatShading:true});
   const NT=1700,im=new THREE.InstancedMesh(gc,gmat,NT),dm=new THREE.Object3D();let k=0;
   for(let t=0;t<NT*3&&k<NT;t++){const a=r()*6.283,d=Math.sqrt(r())*180,x=Math.cos(a)*d,z=Math.sin(a)*d;if(!free(x,z,2))continue;
     dm.position.set(x,lobbyH(x,z)-.02,z);const s=.7+r()*1.1;dm.scale.set(s,s*(.8+r()*.9),s);dm.rotation.set((r()-.5)*.3,r()*6,(r()-.5)*.3);dm.updateMatrix();im.setMatrixAt(k,dm.matrix);
     c.setRGB(.2+r()*.12,.5+r()*.15,.1+r()*.08);im.setColorAt(k,c);k++;}
   im.count=k;im.instanceMatrix.needsUpdate=true;im.instanceColor.needsUpdate=true;G.add(im);
   const fg=new THREE.IcosahedronGeometry(.16,0),fm=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.8,flatShading:true}),FN=420,fi=new THREE.InstancedMesh(fg,fm,FN);k=0;
   const FC=[0xffe14c,0xffffff,0xff7ab8,0xb98cff,0xff8a4c,0x7ad0ff];
   for(let t=0;t<FN*3&&k<FN;t++){const a=r()*6.283,d=8+Math.sqrt(r())*150,x=Math.cos(a)*d,z=Math.sin(a)*d;if(!free(x,z,2))continue;
     dm.position.set(x,lobbyH(x,z)+.28,z);const s=.8+r()*.9;dm.scale.setScalar(s);dm.rotation.set(0,0,0);dm.updateMatrix();fi.setMatrixAt(k,dm.matrix);c.setHex(FC[(r()*FC.length)|0]);fi.setColorAt(k,c);k++;}
   fi.count=k;fi.instanceMatrix.needsUpdate=true;fi.instanceColor.needsUpdate=true;G.add(fi);}
  // ---- a few trees ----
  {const tm=new THREE.MeshStandardMaterial({color:0x6b4423,roughness:1,flatShading:true}),lm=[0x3f9a34,0x4cae3a,0x338a30].map(h=>new THREE.MeshStandardMaterial({color:h,roughness:1,flatShading:true}));
   const spots=[[-60,-14],[-12,-40],[-74,36],[-18,64],[-52,86],[-70,-52],[72,-4],[70,34],[52,-58],[80,-26],[10,92],[-26,-86],[66,70]];
   for(const [bx,bz] of spots){const x=bx+(lcx(bz)-0)*(bx>0?1:.4),z=bz;if(!free(x,z,5))continue;const y=lobbyH(x,z),s=.9+r()*.5;
     const t=new THREE.Group();t.position.set(x,y,z);t.scale.setScalar(s);
     const tr=new THREE.Mesh(new THREE.CylinderGeometry(.4,.6,3.4,7),tm);tr.position.y=1.7;tr.castShadow=true;t.add(tr);
     for(const [py,pr,ox,oz,mi] of [[4.2,2.4,0,0,0],[5.5,1.8,.4,-.2,1],[3.6,1.7,-1.2,.5,2],[4.0,1.6,1.3,.6,1]]){const cm=new THREE.Mesh(new THREE.IcosahedronGeometry(pr,1),lm[mi]);cm.position.set(ox,py,oz);cm.castShadow=true;t.add(cm);}
     G.add(t);colliders.push({x,z,r:.6*s,rt:.6*s,top:y+6*s,mesh:false});}}
  // ---- rocks ----
  {const rm=new THREE.MeshStandardMaterial({color:0x8d9097,roughness:1,flatShading:true});
   for(let i=0;i<26;i++){const a=r()*6.283,d=15+r()*150,x=Math.cos(a)*d,z=Math.sin(a)*d;if(!free(x,z,3))continue;const s=.4+r()*r()*1.7;
     const m=new THREE.Mesh(new THREE.DodecahedronGeometry(s,0),rm);m.position.set(x,lobbyH(x,z)+s*.3,z);m.rotation.set(r()*3,r()*3,r()*3);m.scale.y=.7;m.castShadow=true;G.add(m);}
   // stepping stones across the river, up the stream from the bridge
   for(let i=0;i<7;i++){const z=-26+0,x=lcx(z)-12+i*4,s=1.1;const m=new THREE.Mesh(new THREE.CylinderGeometry(1.25,1.45,.9,8),rm);m.position.set(x,LWL+.05,z-.0);m.visible=false;G.add(m);}}
  // ---- bridge ----
  {const wood=new THREE.MeshStandardMaterial({color:0x8a5a2c,roughness:.9,flatShading:true}),dark=new THREE.MeshStandardMaterial({color:0x5a3818,roughness:1,flatShading:true});
   const L=36,deck=new THREE.Mesh(new THREE.BoxGeometry(L,.3,5.8),wood);deck.position.set(LBX0,LBH-.2,LBZ);deck.receiveShadow=true;deck.castShadow=true;G.add(deck);
   for(let i=-8;i<=8;i++){const pl=new THREE.Mesh(new THREE.BoxGeometry(.06,.02,5.8),dark);pl.position.set(LBX0+i*2.1,LBH-.04,LBZ);G.add(pl);}
   for(const sz of [-2.8,2.8]){const rail=new THREE.Mesh(new THREE.BoxGeometry(L,.14,.16),dark);rail.position.set(LBX0,LBH+.95,LBZ+sz);G.add(rail);
     const rail2=rail.clone();rail2.position.y=LBH+.5;rail2.scale.y=.6;G.add(rail2);
     for(let i=-8;i<=8;i++){const post=new THREE.Mesh(new THREE.BoxGeometry(.18,1.15,.18),dark);post.position.set(LBX0+i*2.1,LBH+.4,LBZ+sz);G.add(post);
       if(i%4===0){const lamp=new THREE.Mesh(new THREE.SphereGeometry(.2,10,8),new THREE.MeshBasicMaterial({color:0xffd27a}));lamp.position.set(LBX0+i*2.1,LBH+1.2,LBZ+sz);G.add(lamp);}}}
   for(const px of [-12,-4,4,12]){for(const sz of [-2.2,2.2]){const pil=new THREE.Mesh(new THREE.CylinderGeometry(.28,.32,4,7),dark);pil.position.set(LBX0+px,LBH-2.2,LBZ+sz);G.add(pil);}}
   for(let x=-17;x<=17;x+=2){colliders.push({x:LBX0+x,z:LBZ,r:2.9,rt:2.9,top:LBH,mesh:false,solid:false});}}
  // ---- portals (big swirling gates) ----
  LOB.P=[];
  const stone=new THREE.MeshStandardMaterial({color:0x3a4256,roughness:.7,metalness:.2,flatShading:true});
  const ICON={story:'📖',survival:'🔥',rush:'👹',train:'🥊',pets:'🐾',coop:'🤝',time:'⏱️',hard:'💀',swarm:'🐝',online:'🌐',wardrobe:'👗'};
  const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.3,'rgba(255,255,255,.5)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
  const VS='varying vec2 vU;varying vec2 vP;void main(){vU=uv;vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
  const vFS=`varying vec2 vU;uniform float t,k;uniform vec3 col;
   void main(){vec2 p=vU*2.-1.;float r=length(p);if(r>1.)discard;float a=atan(p.y,p.x);
    float sw=a+r*6.-t*(1.7+k*3.);float arms=.5+.5*sin(sw*3.);float arms2=.5+.5*sin(sw*5.+t*1.3+r*9.);
    float core=exp(-r*r*5.);float edge=smoothstep(.7,1.,r);
    vec3 c=col*(.35+arms*.55+arms2*.25)+mix(col,vec3(1.),.35)*core*(.35+k*.3)+col*edge*.7;
    float al=(.4+arms*.5+core*.4+edge*.55)*(1.-smoothstep(.95,1.,r))*(.8+k*.3);
    gl_FragColor=vec4(c,min(1.,al*1.2));}`;
  const rFS=`varying vec2 vU;varying vec2 vP;uniform float t,k,n,ri,ro;uniform vec3 col;
   void main(){float r=length(vP);float a=atan(vP.y,vP.x);float u=(r-ri)/(ro-ri);
    float d=smoothstep(.0,.15,abs(sin(a*n*.5)))*.0+step(.35,.5+.5*sin(a*n));
    float e=1.-abs(u*2.-1.);float pulse=.7+.3*sin(t*3.+a*3.);
    vec3 c=col*(1.0+k*.6)*mix(.55,1.,d)*pulse+vec3(.25)*pow(e,3.);
    gl_FragColor=vec4(c,(.55+.45*d)*smoothstep(0.,.35,e)*(.85+k*.15));}`;
  const gFS=`varying vec2 vU;varying vec2 vP;uniform float t,k;uniform vec3 col;
   void main(){float r=length(vP)/5.;float a=atan(vP.y,vP.x);if(r>1.)discard;
    float rings=smoothstep(.02,0.,abs(r-.93))+smoothstep(.02,0.,abs(r-.62))*.8+smoothstep(.015,0.,abs(r-.34))*.7;
    float tick=step(.5,fract(a*24./6.2832+t*.4))*smoothstep(.14,.0,abs(r-.78))*.7;
    float star=smoothstep(.03,0.,abs(sin(a*3.+t*.5))*r-.0)*smoothstep(.62,.5,r)*.5;
    float wave=exp(-pow((r-fract(t*.45+k))*7.,2.))*.8;
    float fill=(1.-r)*.22+.1;
    float al=(rings+tick+star+wave+fill)*(1.-smoothstep(.9,1.,r))*(.8+k*.5);
    gl_FragColor=vec4(col*(1.4+k)*al+vec3(.5)*wave*k,al);}`;
  const mkMat=(fs,u,extra)=>new THREE.ShaderMaterial(Object.assign({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,vertexShader:VS,fragmentShader:fs,uniforms:Object.assign({t:{value:0},k:{value:0}},u)},extra||{}));
  for(const p of LOB.pads){
    const y=lobbyH(p.x,p.z);p.y=y;const col=new THREE.Color(p.col),colv=new THREE.Vector3(col.r,col.g,col.b);
    const g=new THREE.Group();g.position.set(p.x,y,p.z);G.add(g);
    g.rotation.y=(p.x<lcx(p.z))?Math.PI/2:-Math.PI/2;
    if(p.id==='wardrobe'){
      const wood=new THREE.MeshStandardMaterial({color:0xc98443,map:lobbyTexWood(),roughness:.8,flatShading:true}),dk=new THREE.MeshStandardMaterial({color:0x6a3d18,roughness:.9,flatShading:true}),gold=new THREE.MeshStandardMaterial({color:0xffd24a,roughness:.3,metalness:.6,emissive:0x553300,emissiveIntensity:.4});
      const rug=new THREE.Mesh(new THREE.CylinderGeometry(3.4,3.4,.14,32),new THREE.MeshStandardMaterial({color:0xff7ab8,roughness:1}));rug.position.set(0,.1,2.6);g.add(rug);
      const rug2=new THREE.Mesh(new THREE.CylinderGeometry(2.6,2.6,.16,32),new THREE.MeshStandardMaterial({color:0xffd6ec,roughness:1}));rug2.position.set(0,.11,2.6);g.add(rug2);
      const body=new THREE.Mesh(new THREE.BoxGeometry(5,6.6,2.2),wood);body.position.y=3.3;body.castShadow=true;g.add(body);
      const inner=new THREE.Mesh(new THREE.BoxGeometry(4.2,5.8,.1),new THREE.MeshBasicMaterial({color:0xff9ad8}));inner.position.set(0,3.3,1.12);g.add(inner);
      const ig=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xff9ad8,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));ig.scale.set(7,8,1);ig.position.set(0,3.4,1.9);g.add(ig);
      const rail=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,4,8),gold);rail.rotation.z=Math.PI/2;rail.position.set(0,5.6,1.7);g.add(rail);
      const shirts=[];[0xff4f6d,0x3aa0ff,0xffd24a,0x5cff8a,0xb04dff,0xff8a2e].forEach((c,i)=>{const s=new THREE.Mesh(new THREE.BoxGeometry(.5,1.3,.12),new THREE.MeshStandardMaterial({color:c,roughness:.7,emissive:c,emissiveIntensity:.25}));s.position.set(-1.6+i*.64,4.8,1.7);g.add(s);shirts.push(s);});
      const mk=(sx)=>{const piv=new THREE.Group();piv.position.set(sx*2.5,3.3,1.15);g.add(piv);const d=new THREE.Mesh(new THREE.BoxGeometry(2.4,6,.18),wood);d.position.set(-sx*1.2,0,.1);d.castShadow=true;piv.add(d);
        const pn=new THREE.Mesh(new THREE.BoxGeometry(1.8,2.3,.06),dk);pn.position.set(-sx*1.2,1.3,.2);piv.add(pn);const pn2=pn.clone();pn2.position.y=-1.5;piv.add(pn2);
        const hd=new THREE.Mesh(new THREE.SphereGeometry(.14,10,8),gold);hd.position.set(-sx*2.05,0,.25);piv.add(hd);return piv;};
      const dl=mk(-1),dr=mk(1);
      const top=new THREE.Mesh(new THREE.BoxGeometry(5.5,.4,2.6),dk);top.position.y=6.8;g.add(top);
      const cr=new THREE.Mesh(new THREE.OctahedronGeometry(.55,0),gold);cr.scale.y=1.4;cr.position.y=7.9;g.add(cr);
      const hat=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,.12,20),new THREE.MeshStandardMaterial({color:0x3a2a9a,roughness:.7}));hat.position.set(-1.7,7.1,.2);g.add(hat);const hat2=new THREE.Mesh(new THREE.ConeGeometry(.42,.9,16),hat.material);hat2.position.set(-1.7,7.6,.2);g.add(hat2);
      const mir=new THREE.Mesh(new THREE.BoxGeometry(2,4.6,.15),dk);mir.position.set(4.6,2.5,1.2);mir.rotation.y=-.35;g.add(mir);
      const mg=new THREE.Mesh(new THREE.PlaneGeometry(1.7,4.2),new THREE.MeshBasicMaterial({color:0xbfe8ff}));mg.position.set(4.58,2.5,1.29);mg.rotation.y=-.35;g.add(mg);
      const ec=document.createElement('canvas');ec.width=ec.height=128;const eg=ec.getContext('2d');eg.font='96px sans-serif';eg.textAlign='center';eg.textBaseline='middle';eg.fillText('👗',64,70);
      const em=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(ec),transparent:true,depthWrite:false,fog:false}));em.scale.set(2.2,2.2,1);em.position.set(p.x,y+10.3,p.z);G.add(em);
      const lab=lobbyLabel('WARDROBE',p.desc,p.col);lab.position.set(p.x,y+12.4,p.z);G.add(lab);
      LOB.P.push({p,g,lab,em,y,ph:r()*6,k:0,wd:{dl,dr,cr,shirts,ig}});continue;}
    // stone base with rune circle
    const base=new THREE.Mesh(new THREE.CylinderGeometry(4.2,4.6,.5,28),stone);base.position.y=.03;base.receiveShadow=true;g.add(base);
    const rune=new THREE.Mesh(new THREE.CircleGeometry(5,64).rotateX(-Math.PI/2),mkMat(gFS,{col:{value:colv}}));rune.position.y=.34;g.add(rune);
    // two carved pillars with glowing bands + floating crystals
    const crys=[];
    for(const sx of [-3.35,3.35]){
      const pil=new THREE.Mesh(new THREE.BoxGeometry(.95,5,.95),stone);pil.position.set(sx,2.5,0);pil.castShadow=true;g.add(pil);
      const cap=new THREE.Mesh(new THREE.BoxGeometry(1.25,.35,1.25),stone);cap.position.set(sx,5.15,0);g.add(cap);
      for(const yy of [1.2,2.6,4.0]){const band=new THREE.Mesh(new THREE.BoxGeometry(1.0,.14,1.0),new THREE.MeshBasicMaterial({color:col.clone().multiplyScalar(2)}));band.position.set(sx,yy,0);g.add(band);}
      const cr=new THREE.Mesh(new THREE.OctahedronGeometry(.62,0),new THREE.MeshBasicMaterial({color:col.clone().multiplyScalar(1.8)}));cr.scale.y=1.6;cr.position.set(sx,6.6,0);g.add(cr);
      const hl=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:col,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));hl.scale.set(3.2,3.2,1);hl.position.copy(cr.position);g.add(hl);
      crys.push({cr,hl});}
    // the vortex + three counter-rotating rings
    const vm=mkMat(vFS,{col:{value:colv}},{blending:THREE.NormalBlending});const v=new THREE.Mesh(new THREE.CircleGeometry(2.7,64),vm);v.position.y=3.2;g.add(v);
    const rg=(ri,ro,n)=>{const m=mkMat(rFS,{col:{value:colv},n:{value:n},ri:{value:ri},ro:{value:ro}});const mm=new THREE.Mesh(new THREE.RingGeometry(ri,ro,72),m);mm.position.y=3.2;g.add(mm);return mm;};
    const r1=rg(2.75,3.4,24),r2=rg(3.55,3.8,48),r3=rg(2.3,2.55,16);r1.position.z=.02;r2.position.z=-.03;r3.position.z=.05;
    // orbs circling the gate
    const orbs=[];for(let i=0;i<6;i++){const o=new THREE.Mesh(new THREE.SphereGeometry(.17,10,8),new THREE.MeshBasicMaterial({color:col.clone().multiplyScalar(2.2)}));const hs=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:col,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));hs.scale.set(1.1,1.1,1);o.add(hs);g.add(o);orbs.push(o);}
    // light beams
    const bm=new THREE.MeshBasicMaterial({color:col.clone().multiplyScalar(1.2),transparent:true,opacity:.08,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false});
    const beam=new THREE.Mesh(new THREE.CylinderGeometry(.9,2.2,80,20,1,true),bm);beam.position.y=40;g.add(beam);
    const beam2=new THREE.Mesh(new THREE.CylinderGeometry(.35,.9,80,12,1,true),bm.clone());beam2.material.opacity=.2;beam2.position.y=40;g.add(beam2);
    const M=MODES[p.id],ic=ICON[p.id]||'🌀';
    const lab=lobbyLabel(p.name||(M?M.n.toUpperCase():p.id.toUpperCase()),p.desc,p.col);lab.position.set(p.x,y+10.2,p.z);G.add(lab);
    const ec=document.createElement('canvas');ec.width=ec.height=128;const eg=ec.getContext('2d');eg.font='96px sans-serif';eg.textAlign='center';eg.textBaseline='middle';eg.fillText(ic,64,70);
    const em=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(ec),transparent:true,depthWrite:false,fog:false}));em.scale.set(2.3,2.3,1);em.position.set(p.x,y+7.9,p.z);G.add(em);
    LOB.P.push({p,g,v,vm,r1,r2,r3,orbs,crys,rune,beam,beam2,lab,em,y,ph:r()*6,k:0});}
  // ---- a welcome sign by the spawn ----
  {const sy=lobbyH(LSP.x+4,LSP.z+3);const post=new THREE.Mesh(new THREE.CylinderGeometry(.12,.14,2,6),new THREE.MeshStandardMaterial({color:0x6b4423,roughness:1}));post.position.set(LSP.x+4,sy+1,LSP.z+3);G.add(post);
   const sg=lobbyLabel('LOBBY','Walk into a portal to play',0x7aff9a);sg.scale.set(4.6,1.7,1);sg.position.set(LSP.x+4,sy+2.9,LSP.z+3);G.add(sg);}
  // ---- butterflies ----
  lobbyVillage(G,r);lobbyClouds(G,r);lobbyFall(G);
  LOB.bf=[];{const wm=new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide});
   for(let i=0;i<16;i++){const g=new THREE.Group(),w1=new THREE.Mesh(new THREE.PlaneGeometry(.34,.26).translate(.17,0,0),wm.clone()),w2=new THREE.Mesh(new THREE.PlaneGeometry(.34,.26).translate(-.17,0,0),w1.material);
     const cc=[0xffe14c,0xff9ad0,0x8ad8ff,0xffffff][i%4];w1.material.color.setHex(cc);g.add(w1,w2);G.add(g);
     LOB.bf.push({g,w1,w2,a:r()*6.28,d:10+r()*60,cz:(r()-.5)*160,cx:(r()-.5)*120,ph:r()*9,sp:.3+r()*.4});}}
}
function lobbyTexWood(){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=mulb(9);g.fillStyle='#e6d2b0';g.fillRect(0,0,128,128);
  for(let y=0;y<128;y+=16){g.fillStyle='rgba(60,35,12,.55)';g.fillRect(0,y,128,2);for(let k=0;k<7;k++){g.fillStyle='rgba(90,60,25,'+(.08+r()*.12)+')';g.fillRect(r()*128,y+3+r()*10,20+r()*50,1.5);}}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;}
function lobbyTexStripe(col){const c=document.createElement('canvas');c.width=64;c.height=16;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,64,16);g.fillStyle='#'+new THREE.Color(col).getHexString();for(let i=0;i<64;i+=16)g.fillRect(i,0,8,16);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,1);return t;}
function lobbyVillage(G,r){
  const wt=lobbyTexWood(),dark=new THREE.MeshStandardMaterial({color:0x4a2e14,roughness:1,flatShading:true}),stone=new THREE.MeshStandardMaterial({color:0x9aa0a8,roughness:1,flatShading:true}),
    win=new THREE.MeshBasicMaterial({color:0xcdeeff}),cream=new THREE.MeshStandardMaterial({color:0xf3e6c8,roughness:1,flatShading:true});
  const gab=new THREE.Shape();gab.moveTo(-3.1,0);gab.lineTo(3.1,0);gab.lineTo(0,2.3);gab.closePath();
  const gabG=new THREE.ExtrudeGeometry(gab,{depth:7,bevelEnabled:false}).translate(0,0,-3.5).rotateY(Math.PI/2);
  LOB.mills=[];const CR=[0x2f78d2,0xe8a321,0xd23b3b,0x3fa34a,0xa86ad6];
  for(const v of LVIL){const [k,x,z,rot]=v,y=lobbyH(x,z);const g=new THREE.Group();g.position.set(x,y-.15,z);g.rotation.y=rot;G.add(g);
    if(k==='house'){const wm=new THREE.MeshStandardMaterial({color:v[4],map:wt,roughness:1,flatShading:true});
      const w=new THREE.Mesh(new THREE.BoxGeometry(6,3.6,5),wm);w.position.y=1.8;w.castShadow=w.receiveShadow=true;g.add(w);
      const rf=new THREE.Mesh(gabG,new THREE.MeshStandardMaterial({color:v[5],roughness:.9,flatShading:true}));rf.position.y=3.6;rf.scale.set(1.0,1,1.05);rf.castShadow=true;g.add(rf);
      const ov=new THREE.Mesh(new THREE.BoxGeometry(7.2,.2,.3),dark);ov.position.set(0,3.62,2.7);g.add(ov);
      const door=new THREE.Mesh(new THREE.BoxGeometry(1.3,2.3,.14),dark);door.position.set(0,1.15,2.53);g.add(door);
      for(const wx of [-2.0,2.0]){const f=new THREE.Mesh(new THREE.BoxGeometry(1.3,1.3,.12),dark);f.position.set(wx,2.0,2.52);g.add(f);const gl=new THREE.Mesh(new THREE.BoxGeometry(1.0,1.0,.14),win);gl.position.set(wx,2.0,2.54);g.add(gl);}
      const ch=new THREE.Mesh(new THREE.BoxGeometry(.8,1.8,.8),stone);ch.position.set(1.9,4.7,-.8);g.add(ch);
      colliders.push({x,z,r:3.9,rt:3.9,hx:3.02,hz:2.52,ry:rot,top:y+6,mesh:false});
      if(v[6]){const lb=lobbyLabel(v[6],'',0xffa6e8);lb.scale.set(7,2.6,1);lb.position.set(x,y+7.2,z);G.add(lb);}}
    else if(k==='stall'){const cc=v[4];
      for(const [px,pz] of [[-1.7,-.8],[1.7,-.8],[-1.7,.9],[1.7,.9]]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,2.5,6),dark);p.position.set(px,1.25,pz);g.add(p);}
      const cn=new THREE.Mesh(new THREE.BoxGeometry(3.5,1,1.3),new THREE.MeshStandardMaterial({color:0x9a6a38,map:wt,roughness:1,flatShading:true}));cn.position.set(0,.5,.9);cn.castShadow=true;g.add(cn);
      const aw=new THREE.Mesh(new THREE.BoxGeometry(4,.12,2.6),new THREE.MeshStandardMaterial({color:0xffffff,map:lobbyTexStripe(cc),roughness:.9,flatShading:true}));aw.position.set(0,2.6,.1);aw.rotation.x=.22;aw.castShadow=true;g.add(aw);
      const bk=new THREE.Mesh(new THREE.BoxGeometry(3.5,2.2,.12),new THREE.MeshStandardMaterial({color:0xb08050,map:wt,roughness:1}));bk.position.set(0,1.1,-.85);g.add(bk);
      for(let i=0;i<3;i++){const b=new THREE.Mesh(new THREE.BoxGeometry(.5,.5,.5),new THREE.MeshStandardMaterial({color:CR[(i+Math.floor(x))&3?i%5:2],roughness:.8,flatShading:true}));b.position.set(-1+i*1,1.25,.9);b.rotation.y=i;g.add(b);}
      const bar=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,.7,10),new THREE.MeshStandardMaterial({color:0x7a4a22,roughness:1,flatShading:true}));bar.position.set(2.4,.35,1.4);g.add(bar);
      colliders.push({x:x+.35*Math.sin(rot),z:z+.35*Math.cos(rot),r:2.5,rt:2.5,hx:2.05,hz:1.25,ry:rot,top:y+3,mesh:false});
      if(v[5]){const lb=lobbyLabel(v[5],'',0xffd84c);lb.scale.set(6,2.2,1);lb.position.set(x,y+4.6,z);G.add(lb);}}
    else if(k==='crates'){const n=3+(r()*3|0),pl=[[0,0,0],[1.15,0,.1],[.6,1.05,0],[-1.1,0,.2],[.0,0,1.15],[.55,1.05,1.0]];
      for(let i=0;i<n;i++){const b=new THREE.Mesh(new THREE.BoxGeometry(1.05,1.05,1.05),new THREE.MeshStandardMaterial({color:CR[(r()*CR.length)|0],map:wt,roughness:.8,flatShading:true}));b.position.set(pl[i][0],.52+pl[i][1],pl[i][2]);b.rotation.y=(r()-.5)*.4;b.castShadow=true;g.add(b);}
      colliders.push({x:x+.45*Math.cos(rot),z:z-.45*Math.sin(rot),r:1.55,rt:1.55,top:y+2.2,mesh:false});}
    else if(k==='mill'){const t=new THREE.Mesh(new THREE.CylinderGeometry(1.7,2.7,8,10),cream);t.position.y=4;t.castShadow=true;g.add(t);
      const rf=new THREE.Mesh(new THREE.ConeGeometry(2.4,2.8,10),new THREE.MeshStandardMaterial({color:0xc0392b,roughness:.9,flatShading:true}));rf.position.y=9.4;g.add(rf);
      const dr=new THREE.Mesh(new THREE.BoxGeometry(1,1.8,.12),dark);dr.position.set(0,.9,2.6);g.add(dr);
      const bl=new THREE.Group();bl.position.set(0,7.2,2.1);g.add(bl);
      for(let i=0;i<4;i++){const a=new THREE.Group();a.rotation.z=i*Math.PI/2;const arm=new THREE.Mesh(new THREE.BoxGeometry(.25,7,.2),dark);arm.position.y=3.5;const sail=new THREE.Mesh(new THREE.BoxGeometry(1.5,5,.08),new THREE.MeshStandardMaterial({color:0xffffff,map:lobbyTexStripe(0xd23b3b),roughness:1}));sail.position.set(.9,3.8,.1);a.add(arm,sail);bl.add(a);}
      LOB.mills.push(bl);colliders.push({x,z,r:2.72,rt:2.72,top:y+10,mesh:false});}}
  // bounce pads
  LOB.bounce=[];const rm=new THREE.MeshStandardMaterial({color:0xe03b3b,roughness:.7}),bm=new THREE.MeshStandardMaterial({color:0x3aa0ff,emissive:0x1a60c0,emissiveIntensity:.6,roughness:.5});
  for(const [x,z] of LBOUNCE){const y=lobbyH(x,z),g=new THREE.Group();g.position.set(x,y,z);G.add(g);
    const a=new THREE.Mesh(new THREE.CylinderGeometry(1.7,1.9,.45,20),rm);a.position.y=.2;g.add(a);const b=new THREE.Mesh(new THREE.CylinderGeometry(1.3,1.3,.5,20),bm);b.position.y=.25;g.add(b);
    LOB.bounce.push({x,z,y,b,t:0});}
}
function lobbyClouds(G,r){
  LOB.cl=[];const cm=new THREE.MeshBasicMaterial({color:0xffffff,fog:false}),sh=new THREE.MeshBasicMaterial({color:0xdfe9f7,fog:false}),ig=new THREE.IcosahedronGeometry(1,1);
  for(let i=0;i<30;i++){const g=new THREE.Group(),n=4+(r()*4|0);
    for(let k=0;k<n;k++){const m=new THREE.Mesh(ig,k===0?sh:cm),s=7+r()*9;m.scale.set(s*1.2,s*.62,s);m.position.set((k-n/2)*9+r()*5,r()*4+(k===0?-2:0),(r()-.5)*8);g.add(m);}
    const a=r()*6.283,d=90+r()*340;g.position.set(Math.cos(a)*d,75+r()*70,Math.sin(a)*d);G.add(g);LOB.cl.push({g,sp:1.2+r()*2.2});}
}
function lobbyFall(G){
  const NX=14,NZ=46,z0=-140,z1=-178,pos=[],uv=[],idx=[];
  for(let j=0;j<=NZ;j++){const z=z0+(z1-z0)*j/NZ;for(let i=0;i<=NX;i++){const u=i/NX,x=lcx(z)+(u-.5)*16;pos.push(x,lobbyH(x,z)+.22,z);uv.push(u,j/NZ*7);}}
  for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i;idx.push(a,a+1,a+NX+1,a+1,a+NX+2,a+NX+1);}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{t:{value:0}},
   vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 vU;uniform float t;void main(){float e=smoothstep(0.,.14,vU.x)*smoothstep(1.,.86,vU.x);float s=sin(vU.x*22.+sin(vU.y*3.)*2.)*.5+.5;float f=fract(vU.y*2.2+t*1.6+s*.35);float st=smoothstep(.55,.95,f)*.55+smoothstep(.2,.0,abs(vU.x-.5)-.3)*.0;vec3 c=mix(vec3(.2,.62,.98),vec3(.92,.98,1.),st+.15*s);gl_FragColor=vec4(c,.9*e);}'});
  const w=new THREE.Mesh(geo,m);w.renderOrder=3;w.frustumCulled=false;G.add(w);LOB.fm=m;
}
function lobbyEnter(){
  const s=LOB.s={C:colliders.slice(),S:solids.slice(),PARKH,pet:PET.on,env:scene.environment,fd:scene.fog.density,fc:scene.fog.color.getHex(),st:curStage};
  LOB.hid=[];for(const o of scene.children){if(o.isLight||o===sun.target||o===sky||o===points||o===hero.root||!o.visible)continue;o.visible=false;LOB.hid.push(o);}
  colliders.splice(0,colliders.length);solids.splice(0,solids.length);
  lobbyBuild();PARKH=lobbyH;PET.on=false;curStage=0;GLARE=.25;scene.environment=null;
  const T=STG[2];
  scene.fog.color.set(0xa9d4fb);scene.fog.density=.0005;fogBase.set(0xa9d4fb);
  sun.color.set(0xfff1d6);SUN_I=1.05;hemi.color.set(0xcfe6ff);hemi.groundColor.set(0x6d8a4a);HEMI_I=.4;sun.intensity=SUN_I;hemi.intensity=HEMI_I;
  su.uTop.value.setRGB(.03,.2,.8);su.uMid.value.setRGB(.14,.45,.96);su.uHor.value.setRGB(.6,.84,1);su.uSunC.value.setRGB(1,.96,.8);su.uCloudD.value.setRGB(.78,.86,1);su.uStar.value=0;
  P.pos.set(LSP.x,lobbyH(LSP.x,LSP.z)+.4,LSP.z);P.vel.set(0,0,0);P.onGround=true;P.face=Math.PI/2;hero.root.position.copy(P.pos);camYaw=-Math.PI/2;
  LOB.on=true;LOB.busy=0;LOB.done=0;LOB.wet=0;LOB.wt=0;document.body.classList.add('lobby');$('#lobHud').classList.add('on');
  ach('lobby');
}
function lobbyLeave(){
  const s=LOB.s;if(!s)return;
  if(LOB.rm){scene.remove(LOB.rm);LOB.rm.traverse(o=>{if(o.geometry)o.geometry.dispose();});LOB.rm=null;}for(const l of LOB.rl||[])scene.remove(l);LOB.rl=null;if(LOB.inRoom){LOB.inRoom=false;camDist=LOB.camOld||4.9;}LOB.ward=false;
  if(LOB.g){scene.remove(LOB.g);LOB.g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.material.map)o.material.map.dispose();});LOB.g=null;}
  for(const o of LOB.hid)o.visible=true;LOB.hid=[];
  colliders.splice(0,colliders.length,...s.C);solids.splice(0,solids.length,...s.S);
  PARKH=s.PARKH;PET.on=s.pet;scene.environment=s.env;curStage=s.st;GLARE=1;LOB.on=false;LOB.P=[];LOB.bf=[];
  scene.fog.density=s.fd;scene.fog.color.setHex(s.fc);fogBase.setHex(s.fc);
  applyStage(s.st,false);LOB.s=null;
  document.body.classList.remove('lobby');$('#lobHud').classList.remove('on');
}
{const xb=EXT.begin;EXT.begin=()=>{
  if(LOB.want&&!NET.on){const pm=S.mode;LOB.want=false;S.mode='train';try{xb();}finally{S.mode=pm;}save();lobbyEnter();}
  else xb();};}
{const wl=EXT.waveLabel;EXT.waveLabel=()=>LOB.on?'LOBBY':wl();}
{const xe=EXT.end;EXT.end=()=>{if(LOB.on||LOB.s)lobbyLeave();xe();};}
{const ot=trainTick;trainTick=function(dt){if(!LOB.on)return ot(dt);P.ki=100;P.hp=100;};}
function lobbyGo(id){
  if(LOB.busy)return;LOB.busy=1;const M=MODES[id];if(id!=='online'&&id!=='wardrobe'){S.mode=id;save();}flash(.9);tone('triangle',300,900,.5,.14);
  {const q=LOB.P.find(z=>z.p.id===id);if(q){q.imp=1;q.k=1;emit(q.p.x,q.y+3.2,q.p.z,60,q.p.col,{spread:5,up:4,life:1.2,size:.3});shock({x:q.p.x,z:q.p.z},q.p.col,9,.9,q.y+.4);}}
  $('#lobHud').textContent='▶ '+(M?M.n:id.toUpperCase());
  setTimeout(()=>{if(state!=='play'){LOB.busy=0;return;}toTitle();if(id==='online')$('#netBtn').click();else if(id==='wardrobe')$('#wardBtn').click();else startGame();},420);
}
function lobbyLight(){
  scene.fog.color.set(0xa9d4fb);scene.fog.density=.0005;fogBase.set(0xa9d4fb);
  sun.color.set(0xfff1d6);SUN_I=1.05;hemi.color.set(0xcfe6ff);hemi.groundColor.set(0x6d8a4a);HEMI_I=.4;sun.intensity=SUN_I;hemi.intensity=HEMI_I;
  su.uTop.value.setRGB(.03,.2,.8);su.uMid.value.setRGB(.14,.45,.96);su.uHor.value.setRGB(.6,.84,1);su.uSunC.value.setRGB(1,.96,.8);su.uCloudD.value.setRGB(.78,.86,1);su.uStar.value=0;}
function lobbyRoomBuild(){
  const G=new THREE.Group();scene.add(G);const r=mulb(77),y0=RY,P0=(x,y,z)=>[RX+x,y0+y,RZ+z];
  const set=(m,x,y,z)=>{m.position.set(RX+x,y0+y,RZ+z);G.add(m);return m;};
  const wood=lobbyTexWood();
  const stripe=(()=>{const c=document.createElement('canvas');c.width=128;c.height=16;const g=c.getContext('2d');g.fillStyle='#f3e6ff';g.fillRect(0,0,128,16);g.fillStyle='#e0c9ff';for(let i=0;i<128;i+=32)g.fillRect(i,0,16,16);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(5,1);return t;})();
  const wallM=new THREE.MeshStandardMaterial({color:0xffffff,map:stripe,roughness:1,side:THREE.BackSide});
  set(new THREE.Mesh(new THREE.BoxGeometry(20,7.4,20),wallM),0,3.7,0);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(20,20).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:0xe2a96a,map:(()=>{const t=wood.clone();t.needsUpdate=true;t.repeat.set(7,7);return t;})(),roughness:.8}));set(fl,0,.02,0);
  const dk=new THREE.MeshStandardMaterial({color:0x6a3d18,roughness:.9,flatShading:true}),gold=new THREE.MeshStandardMaterial({color:0xffd24a,roughness:.3,metalness:.6,emissive:0x553300,emissiveIntensity:.35}),wd=new THREE.MeshStandardMaterial({color:0xb87a3c,map:wood,roughness:.85});
  // wainscot + crown trim + ceiling beams
  for(const [w,d,x,z] of [[20,.3,0,-9.85],[20,.3,0,9.85],[.3,20,-9.85,0],[.3,20,9.85,0]]){set(new THREE.Mesh(new THREE.BoxGeometry(w,1.5,d),wd),x,.75,z);set(new THREE.Mesh(new THREE.BoxGeometry(w,.25,d+.1),dk),x,7.2,z);set(new THREE.Mesh(new THREE.BoxGeometry(w,.14,d+.12),gold),x,1.55,z);}
  for(let i=-7;i<=7;i+=3.5)set(new THREE.Mesh(new THREE.BoxGeometry(.35,.35,19.8),dk),i,7.1,0);
  // rugs + podium + spotlight
  const rg1=new THREE.Mesh(new THREE.CylinderGeometry(4.6,4.6,.05,40),new THREE.MeshStandardMaterial({color:0xff7ab8,roughness:1}));set(rg1,0,.06,0);
  const rg2=new THREE.Mesh(new THREE.CylinderGeometry(3.7,3.7,.06,40),new THREE.MeshStandardMaterial({color:0xffe3f1,roughness:1}));set(rg2,0,.08,0);
  const pod=new THREE.Mesh(new THREE.CylinderGeometry(2.3,2.5,.4,32),new THREE.MeshStandardMaterial({color:0xfff2f8,roughness:.4,metalness:.1}));set(pod,0,.2,0);
  const pr=new THREE.Mesh(new THREE.TorusGeometry(2.38,.07,8,48).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:0xff9ad8}));set(pr,0,.4,0);G.userData.pr=pr;
  const sp=new THREE.Mesh(new THREE.CylinderGeometry(.3,2.7,7,28,1,true),new THREE.MeshBasicMaterial({color:0xfff0d0,transparent:true,opacity:.1,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false}));set(sp,0,3.8,0);sp.visible=false;G.userData.sp=sp;
  // big mirror + neon sign on the back wall
  set(new THREE.Mesh(new THREE.BoxGeometry(7,5.2,.3),gold),0,3.9,-9.7);
  const mc=document.createElement('canvas');mc.width=256;mc.height=192;{const g=mc.getContext('2d'),gr=g.createLinearGradient(0,0,256,192);gr.addColorStop(0,'#cfeeff');gr.addColorStop(.5,'#a9d8f5');gr.addColorStop(1,'#d9f2ff');g.fillStyle=gr;g.fillRect(0,0,256,192);g.fillStyle='rgba(255,255,255,.45)';for(const [x,w] of [[40,16],[78,6],[150,24]]){g.save();g.translate(x,0);g.transform(1,0,-.45,1,0,0);g.fillRect(0,0,w,192);g.restore();}}
  set(new THREE.Mesh(new THREE.PlaneGeometry(6.5,4.7),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(mc)})),0,3.9,-9.52);
  const neon=lobbyLabel('FITTING ROOM','Try everything on!',0xff7ab8);neon.scale.set(8,3,1);set(neon,0,7.0-.2,-9.3);
  // clothes rack (left wall)
  set((()=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,9,10),gold);m.rotation.x=Math.PI/2;return m;})(),-8.4,4.6,0);
  for(const z of [-4.4,4.4])set(new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,4.6,8),dk),-8.4,2.3,z);
  G.userData.cl=[];const CC=[0xff4f6d,0x3aa0ff,0xffd24a,0x5cff8a,0xb04dff,0xff8a2e,0xffffff,0x22d3c5];
  for(let i=0;i<14;i++){const piv=new THREE.Group();piv.position.set(RX-8.4,y0+4.6,RZ-4.2+i*.65);G.add(piv);const s=new THREE.Mesh(new THREE.BoxGeometry(.12,1.5,.55),new THREE.MeshStandardMaterial({color:CC[i%8],roughness:.7,emissive:CC[i%8],emissiveIntensity:.15}));s.position.y=-.8;piv.add(s);G.userData.cl.push(piv);}
  // shelves with hats and shoe boxes (right wall)
  for(const yy of [1.6,3.1,4.6])set(new THREE.Mesh(new THREE.BoxGeometry(1.6,.14,8.6),wd),8.9,yy,0);
  for(let row=0;row<3;row++)for(let k=0;k<6;k++){const yy=1.67+row*1.5,z=-3.8+k*1.5,c=CC[(row*6+k)%8];
    if(row===1){const hb=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,.5,14),new THREE.MeshStandardMaterial({color:c,roughness:.7}));set(hb,8.9,yy+.32,z);const cn=new THREE.Mesh(new THREE.ConeGeometry(.34,.6,12),new THREE.MeshStandardMaterial({color:CC[(k+3)%8],roughness:.7}));set(cn,8.9,yy+.9,z);}
    else{const sb=new THREE.Mesh(new THREE.BoxGeometry(.9,.5,.6),new THREE.MeshStandardMaterial({color:c,roughness:.7}));sb.rotation.y=(r()-.5)*.3;set(sb,8.9,yy+.32,z);}}
  // fitting booth with curtain (front-left corner)
  for(const [x] of [[-7.2],[-3.6]])set(new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,6.2,8),gold),x,3.1,7.4);
  set((()=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,3.6,8),gold);m.rotation.z=Math.PI/2;return m;})(),-5.4,6.2,7.4);
  const cm=new THREE.MeshStandardMaterial({color:0xff7ab8,roughness:1,side:THREE.DoubleSide});for(const [x,w] of [[-6.5,1.5],[-4.3,1.5]]){const c=new THREE.Mesh(new THREE.PlaneGeometry(w,5.6,6,1),cm);set(c,x,3.3,7.4);}
  // armchair + plant + small table
  {const cs=new THREE.MeshStandardMaterial({color:0x8a5be0,roughness:.9});set(new THREE.Mesh(new THREE.BoxGeometry(2.1,.9,2),cs),6.3,.55,6.6);set(new THREE.Mesh(new THREE.BoxGeometry(2.1,1.5,.5),cs),6.3,1.3,7.5);for(const s of [-1,1])set(new THREE.Mesh(new THREE.BoxGeometry(.4,1.2,2),cs),6.3+s*1.15,.8,6.6);
   set(new THREE.Mesh(new THREE.CylinderGeometry(.55,.4,.9,12),new THREE.MeshStandardMaterial({color:0xc0603a,roughness:1})),-8.4,.5,-7.8);
   for(let i=0;i<7;i++){const l=new THREE.Mesh(new THREE.IcosahedronGeometry(.45+r()*.2,0),new THREE.MeshStandardMaterial({color:0x3fae45,roughness:1,flatShading:true}));set(l,-8.4+(r()-.5)*.8,1.4+r()*1.3,-7.8+(r()-.5)*.8);}}
  // string lights
  G.userData.bulbs=[];for(let i=0;i<26;i++){const x=-9+i*.72,yy=6.55-Math.sin(i/25*Math.PI)*.0-Math.abs(Math.sin(i*.6))*.25;const b=new THREE.Mesh(new THREE.SphereGeometry(.13,8,6),new THREE.MeshBasicMaterial({color:CC[i%8]}));set(b,x,yy,-9.1);G.userData.bulbs.push(b);const b2=b.clone();b2.material=b.material.clone();set(b2,x,yy,9.1);G.userData.bulbs.push(b2);}
  // exit door (front wall)
  set(new THREE.Mesh(new THREE.BoxGeometry(2.9,4.4,.3),dk),0,2.2,9.7);
  set(new THREE.Mesh(new THREE.BoxGeometry(2.3,3.9,.2),new THREE.MeshStandardMaterial({color:0x3ddc6a,emissive:0x1d8a3a,emissiveIntensity:.6,roughness:.6})),0,2.0,9.55);
  const ex=lobbyLabel('EXIT','Back to the village',0x5cff8a);ex.scale.set(4.2,1.6,1);set(ex,0,5.4,9.3);
  G.userData.door=[RX,RZ+8.7];
  // lights
  LOB.rl=[[0xfff0d8,.35,0,6.2,0,30],[0xff9ad8,.3,-6,4.5,-5,24],[0x8ad8ff,.3,6,4.5,4,24]].map(a=>{const l=new THREE.PointLight(a[0],a[1],a[5],2);l.position.set(RX+a[2],y0+a[3],RZ+a[4]);return l;});
  G.visible=false;return G;}
function lobbyRoomEnter(q){
  if(LOB.inRoom||LOB.busy)return;
  const ry=q.g.rotation.y;LOB.back={x:q.p.x+Math.sin(ry)*5.4,z:q.p.z+Math.cos(ry)*5.4};q.lock=true;q.in=0;
  flash(.95);tone('triangle',420,1300,.4,.12);
  if(!LOB.rm)LOB.rm=lobbyRoomBuild();
  LOB.rm.visible=true;LOB.g.visible=false;LOB.inRoom=true;LOB.ward=true;LOB.camOld=camDist;camDist=3.6;GLARE=0;
  for(const l of LOB.rl)scene.add(l);
  scene.fog.color.set(0x2b2140);scene.fog.density=.0012;fogBase.set(0x2b2140);SUN_I=.12;HEMI_I=.5;hemi.color.set(0xffeaf5);hemi.groundColor.set(0x9a7a60);sun.intensity=SUN_I;hemi.intensity=HEMI_I;
  P.pos.set(RX,RY+.4,RZ+.2);P.vel.set(0,0,0);P.onGround=true;P.face=Math.PI;hero.root.position.copy(P.pos);camYaw=Math.PI;
  $('#lobHud').classList.remove('on');sheet('#wardSheet');wardUI();}
function lobbyRoomExit(){
  if(!LOB.inRoom)return;flash(.8);tone('triangle',1100,380,.3,.1);
  LOB.inRoom=false;LOB.ward=false;camDist=LOB.camOld||4.9;if(LOB.rm)LOB.rm.visible=false;if(LOB.g)LOB.g.visible=true;
  for(const l of LOB.rl||[])scene.remove(l);lobbyLight();GLARE=.25;
  const b=LOB.back||{x:LSP.x,z:LSP.z};P.pos.set(b.x,lobbyH(b.x,b.z)+.4,b.z);P.vel.set(0,0,0);P.onGround=true;hero.root.position.copy(P.pos);camYaw=-Math.PI/2;
  $('#lobHud').classList.add('on');}
function lobbyWard(q){lobbyRoomEnter(q);}
function roomTick(dt,T){
  const G=LOB.rm;if(!G)return;const u=G.userData;
  P.pos.x=Math.max(RX-8.3,Math.min(RX+8.3,P.pos.x));P.pos.z=Math.max(RZ-8.3,Math.min(RZ+8.3,P.pos.z));
  u.cl.forEach((c,i)=>{c.rotation.z=Math.sin(T*1.3+i*.7)*.05;});
  u.bulbs.forEach((b,i)=>{const on=.55+.45*Math.sin(T*3+i*1.7);b.scale.setScalar(.8+on*.5);});
  u.pr.material.color.setHSL((T*.12)%1,.8,.65);u.sp.material.opacity=.09+.03*Math.sin(T*2);
  if(Math.random()<.5)emit(RX+(Math.random()-.5)*4,RY+.5+Math.random()*5,RZ+(Math.random()-.5)*4,1,Math.random()<.5?0xffe14c:0xffd6ec,{spread:.15,up:.5,life:2,size:.1});
  if(!LOB.exiting&&Math.hypot(P.pos.x-u.door[0],P.pos.z-u.door[1])<1.9){LOB.exiting=1;sheet(null);setTimeout(()=>{LOB.exiting=0;},800);}
}
{const ws=$('#wardSheet');new MutationObserver(()=>{if(LOB.inRoom&&!ws.classList.contains('on'))lobbyRoomExit();}).observe(ws,{attributes:true,attributeFilter:['class']});}
function lobbyTick(dt,T){
  if(!LOB.on||state!=='play')return;
  if(LOB.inRoom){roomTick(dt,T);return;}
  const lp=P.pos;let best=null,bd=1e9;
  for(const q of LOB.P){const dd=Math.hypot(lp.x-q.p.x,lp.z-q.p.z);if(dd<bd){bd=dd;best=q;}
    if(q.wd){const kt=Math.max(0,Math.min(1,1-(dd-3)/9));q.k+=(kt-q.k)*Math.min(1,dt*4);const kk=q.k,w=q.wd;
      w.dl.rotation.y=-kk*1.9;w.dr.rotation.y=kk*1.9;w.cr.rotation.y=T*1.4;w.cr.position.y=7.9+Math.sin(T*1.8)*.2;w.ig.material.opacity=.45+.55*kk;
      w.shirts.forEach((s,i)=>{s.rotation.z=Math.sin(T*2+i)*.1*(.4+kk);});
      q.em.position.y=q.y+10.3+Math.sin(T*1.5)*.25;q.lab.position.y=q.y+12.4+Math.sin(T*1.2)*.2;
      if(dd<30&&Math.random()<.2+.5*kk)emit(q.p.x+(Math.random()-.5)*4,q.y+2+Math.random()*5,q.p.z+(Math.random()-.5)*2,1,Math.random()<.5?0xffd6ec:0xffe14c,{spread:.3,up:1.6,life:1.4,size:.18});
      if(q.lock&&dd>4.5)q.lock=false;if(!LOB.busy&&!q.lock&&dd<2.3&&lp.y<q.y+5&&state==='play'){q.in=(q.in||0)+dt;if(q.in>.3)lobbyWard(q);}else q.in=0;continue;}
    const kt=Math.max(0,Math.min(1,1-(dd-4)/16));q.k+=(kt-q.k)*Math.min(1,dt*3.5);const kk=q.k;
    q.vm.uniforms.t.value=T+q.ph;q.vm.uniforms.k.value=kk;q.rune.material.uniforms.t.value=T+q.ph;q.rune.material.uniforms.k.value=kk;
    for(const m of [q.r1,q.r2,q.r3])m.material.uniforms.t.value=T;
    q.r1.rotation.z=T*(.35+kk*1.6);q.r2.rotation.z=-T*(.6+kk*2.2);q.r3.rotation.z=T*(1.1+kk*3);
    const vs=1+.04*Math.sin(T*2.2+q.ph)+kk*.08+(q.imp?q.imp*1.4:0);q.v.scale.setScalar(vs);
    q.orbs.forEach((o,i)=>{const a=T*(1.1+kk*2.4)+i*1.0472+q.ph,rr=3.7-kk*.5+Math.sin(T*2+i)*.15;o.position.set(Math.cos(a)*rr,3.2+Math.sin(a)*rr,.1);});
    q.crys.forEach((c,i)=>{c.cr.rotation.y=T*(1.2+kk*2)*(i?1:-1);c.cr.position.y=6.6+Math.sin(T*1.6+i*2+q.ph)*.22;c.hl.position.y=c.cr.position.y;c.hl.material.opacity=.7+.3*Math.sin(T*3+i);});
    q.beam.material.opacity=.06+.05*kk+.015*Math.sin(T*2+q.ph);q.beam2.material.opacity=.1+.1*kk;
    q.lab.position.y=q.y+10.2+Math.sin(T*1.2+q.ph)*.2;q.em.position.y=q.y+7.9+Math.sin(T*1.5+q.ph)*.25;q.em.material.rotation=Math.sin(T*1.1+q.ph)*.12;
    if(dd<50){const sp=T*3.2+q.ph,hot=Math.random()<(.25+.6*kk);
      if(hot){const a=Math.random()*6.283,rr=3.8*(1-Math.random()*.2);emit(q.p.x+Math.cos(a)*rr,q.y+.5,q.p.z+Math.sin(a)*rr,1,q.p.col,{spread:.25,up:3+kk*3,life:1.5,size:.18});}
      if(kk>.15&&Math.random()<.5){const ax=q.p.x+(q.g.rotation.y>0?0:0),a=Math.random()*6.283;const wx=Math.cos(q.g.rotation.y)*Math.cos(a)*2.6,wz=-Math.sin(q.g.rotation.y)*Math.cos(a)*2.6;emit(q.p.x+wx,q.y+3.2+Math.sin(a)*2.6,q.p.z+wz,1,0xffffff,{spread:.2,up:.6,life:.8,size:.16});}}
    if(q.imp){q.imp=Math.max(0,q.imp-dt*.0);}
    if(!LOB.busy&&dd<2.1&&lp.y<q.y+5&&state==='play'){q.in=(q.in||0)+dt;if(q.in>.22)lobbyGo(q.p.id);}else q.in=0;}
  // HUD
  const h=$('#lobHud');if(!LOB.busy){const msg=best&&bd<16?'🌀 '+(best.p.name?best.p.name:(MODES[best.p.id]?MODES[best.p.id].n:best.p.id))+(best.p.ui?' — walk in to open it':' — walk into the portal to play'):'Walk into a glowing portal to choose a mode · cross the bridge for more';
    if(LOB.hmsg!==msg){LOB.hmsg=msg;h.textContent=msg;}}
  // water: wade slowly, splash
  const gH=lobbyH(lp.x,lp.z);const wet=P.onGround&&gH<LWL-.35;
  if(wet){const k=Math.pow(.02,dt);P.vel.x*=k;P.vel.z*=k;LOB.wt-=dt;
    if(LOB.wt<=0&&(Math.abs(P.vel.x)+Math.abs(P.vel.z)>1)){LOB.wt=.22;emit(lp.x,LWL+.1,lp.z,6,0xdff2ff,{spread:2.2,up:3.2,life:.55,size:.14});shock({x:lp.x,z:lp.z},0xcfeaff,2.2,.55,LWL+.04);}}
  // bridge achievement
  if(!LOB.done&&Math.abs(lp.z-LBZ)<3&&lp.x>LBX0+16&&P.onGround){LOB.done=1;ach('lobbyBridge');}
  // soft edge of the world
  const r=Math.hypot(lp.x,lp.z);if(r>205){const k=205/r;lp.x*=k;lp.z*=k;}
  // butterflies
  for(const b of LOB.bf){b.a+=dt*b.sp*.5;const x=b.cx+Math.cos(b.a)*b.d*.4,z=b.cz+Math.sin(b.a*1.3)*b.d*.4;
    if(Math.abs(x-lcx(z))<LHW+2){b.cx+=3*dt;}
    b.g.position.set(x,lobbyH(x,z)+1.4+Math.sin(T*1.5+b.ph)*.5,z);b.g.rotation.y=-b.a*1.3+1.57;
    const f=Math.sin(T*16+b.ph)*.9;b.w1.rotation.z=f;b.w2.rotation.z=-f;}
  if(LOB.wm)LOB.wm.uniforms.t.value=T;if(LOB.fm)LOB.fm.uniforms.t.value=T;
  for(const c of LOB.cl||[]){c.g.position.x+=c.sp*dt;if(c.g.position.x>440)c.g.position.x=-440;}
  for(const m of LOB.mills||[])m.rotation.z+=dt*.8;
  for(const b of LOB.bounce||[]){b.t=Math.max(0,b.t-dt);b.b.scale.y=1+b.t*1.4;b.b.position.y=.25+b.t*.25;
    if(P.onGround&&Math.hypot(lp.x-b.x,lp.z-b.z)<1.7&&b.t<=0){P.vel.y=26;P.onGround=false;b.t=.35;emit(b.x,b.y+.5,b.z,14,0x7ad0ff,{spread:2.5,up:5,life:.7,size:.2});tone('sine',380,760,.25,.12);}}
  if(Math.random()<.5)emit(0+lcx(-146)+(Math.random()-.5)*10,LWL+.3,-146,1,0xffffff,{spread:1.5,up:3.2,life:1,size:.4});
}
{const xm=EXT.tick;EXT.tick=(dt,T)=>{xm(dt,T);lobbyTick(dt,T);};}

/* ---- HUD overlay + title button ---- */
{const d=document.createElement('div');d.id='lobHud';document.body.appendChild(d);}
{const b=document.createElement('button');b.id='lobBtn';b.textContent='🌿 Lobby';const top=$('#mtop');(top||$('#menu')).appendChild(b);
  b.onclick=()=>{if(state!=='title')return;LOB.want=true;lobLoadShow();setTimeout(startGame,90);};}
window._LOB={LOB,lobbyH,lcx,lobbyGo,get MODE(){return MODE;},setYaw(v){camYaw=v;},dbg(js){return eval(js);}};
