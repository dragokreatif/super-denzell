/* EXT26: procedural PBR-ish textures (rock, bark, leaf, metal, marble) applied to decor groups */
const TXL={};
function txNormal(H,S,k){const c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d'),id=x.createImageData(S,S),d=id.data;
  for(let y=0;y<S;y++)for(let i=0;i<S;i++){const l=H[y*S+((i+S-1)%S)],r=H[y*S+((i+1)%S)],u=H[((y+S-1)%S)*S+i],dn=H[((y+1)%S)*S+i];
    let nx=(l-r)*k,ny=(dn-u)*k,nz=1;const q=1/Math.hypot(nx,ny,nz);nx*=q;ny*=q;nz*=q;const o=(y*S+i)*4;d[o]=(nx*.5+.5)*255;d[o+1]=(ny*.5+.5)*255;d[o+2]=(nz*.5+.5)*255;d[o+3]=255;}
  x.putImageData(id,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;}
function txGet(kind){
  if(TXL[kind])return TXL[kind];
  const S=512,rep={rock:[1,1],bark:[1,2],leaf:[2,2],metal:[1,1],marble:[1,1],plaster:[1,1],wood:[1,1]}[kind]||[1,1],HG=new Float32Array(S*S);
  const t=canvasTex(S,(x,S)=>{const id=x.createImageData(S,S),d=id.data;
    for(let y=0;y<S;y++)for(let i=0;i<S;i++){let v,tr=1,tg=1,tb=1,hh;const u=i/S*2,w=y/S*2;
      if(kind==='rock'){const n=fbm(u*7,w*7,3.7,6)*.5+.5,m=fbm(u*30,w*30,1.3,3)*.5+.5,cr=Math.abs(fbm(u*9,w*9,8,4)),crk=cr<.03?(.03-cr)/.03:0,st=Math.sin(w*20+fbm(u*4,w*4,2,3)*6)*.05,sp=h3(i,y,9)>.96?-.18:0,lc=fbm(u*3,w*3,5,3);
        v=.4+n*.42+m*.14+st+sp-crk*.42;hh=.5*n+.3*m-crk*.9+(h3(i,y,2)-.5)*.06;tr=1+lc*.18;tb=1-lc*.18;tg=1+lc*.04;}
      else if(kind==='bark'){const n=fbm(u*40,w*3,5.1,5)*.5+.5,rg=Math.abs(Math.sin(u*70+fbm(u*10,w*3,2,3)*5)),kn=Math.abs(fbm(u*8,w*8,7,2))<.03?-.3:0,mo=fbm(u*12,w*12,3,3)*.5+.5;
        v=.3+n*.3+rg*.32+kn;hh=rg*.8+n*.3+kn;tg=1+(mo-.5)*.25;tr=1+(mo-.4)*.1;}
      else if(kind==='leaf'){const n=fbm(u*16,w*16,4.4,5)*.5+.5,sp=h3(i,y,5)>.9?.12:0,vn=Math.abs(Math.sin((u+w)*30+fbm(u*6,w*6,1,3)*3))<.1?-.14:0,pa=fbm(u*4,w*4,9,3);
        v=.5+n*.42+sp+vn;hh=n*.6+vn;tg=1+pa*.2;tr=1+pa*.12-.04;}
      else if(kind==='metal'){const br=(h3(0,y>>1,3)-.5)*.06,n=fbm(u*6,w*6,2.2,4)*.12,seam=(i%256<4||y%256<4)?-.25:0,rv=((i%64<6)&&(y%64<6)&&(i%256>10)&&(y%256>10))?.14:0,sc=fbm(u*40,w*3,4,3)*.05;
        v=.78+br+n+seam+rv+sc;hh=seam*2+rv*2+br+n;}
      else if(kind==='plaster'){const n=fbm(u*8,w*8,3.1,5)*.5+.5,f=fbm(u*60,w*60,9,2)*.5+.5,cr=Math.abs(fbm(u*6,w*6,7,3))<.02?-.2:0;v=.8+n*.14+f*.06+cr;hh=n*.4+f*.5+cr*2;}
      else if(kind==='wood'){const gr=fbm(u*6,w*70,4.3,5)*.5+.5,ln=Math.abs(Math.sin(w*160+fbm(u*8,w*20,2,3)*3)),seam=(i%128<3)?-.4:0,kn=Math.abs(fbm(u*10,w*10,6.6,2))<.025?-.28:0,wr=fbm(u*3,w*3,8,3);
        v=.38+gr*.36+ln*.18+seam+kn;hh=ln*.5+gr*.3+seam*2+kn;tr=1+wr*.15;tb=1-wr*.15;}
      else{const n=fbm(u*5,w*5,6.2,5),vn=Math.abs(Math.sin(u*10+n*8)),ve=vn<.06?-.26:0;v=.9+n*.12+ve+(h3(i,y,2)-.5)*.04;hh=n+ve;}
      v=Math.max(0,Math.min(1,v));HG[y*S+i]=hh;const o=(y*S+i)*4;d[o]=Math.min(255,v*255*tr);d[o+1]=Math.min(255,v*255*tg);d[o+2]=Math.min(255,v*255*tb);d[o+3]=255;}
    x.putImageData(id,0,0);},true);
  t.repeat.set(rep[0],rep[1]);
  const k={rock:7,bark:6,leaf:3.5,metal:2.5,marble:2,plaster:3,wood:5}[kind]||3;t.userData.nm=txNormal(HG,S,k);t.userData.nm.repeat.set(rep[0],rep[1]);
  return TXL[kind]=t;}
function texturize(root){
  if(!root)return;const seen=new Set(),c=new THREE.Color();
  root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh===undefined&&false)return;const m=o.material;
    if(!m||seen.has(m)||!m.isMeshStandardMaterial||m.map||m.vertexColors||m.transparent||(m.emissiveIntensity>.3&&m.emissive&&m.emissive.getHex()>0))return;seen.add(m);
    const col=m.color,r=col.r,g=col.g,b=col.b,lum=.3*r+.59*g+.11*b,gt=o.geometry&&o.geometry.type||'';
    let k;
    if(m.metalness>=.4)k='metal';
    else if(g>r*1.12&&g>b*1.12)k='leaf';
    else if(lum>.62)k=(m.roughness<.7?'marble':'plaster');
    else if((r-b)>.1&&g>b&&lum>.14&&lum<.5&&gt==='BoxGeometry')k='wood';
    else if(r>g&&g>=b*.9&&lum<.3&&(gt.startsWith('Cylinder')))k='bark';
    else if(m.flatShading||m.roughness>=.8)k='rock';
    if(!k)return;const t=txGet(k);m.map=t;m.normalMap=t.userData.nm;m.normalScale.set(1,1).multiplyScalar(k==='bark'?1.2:k==='rock'?1.3:k==='metal'?.6:k==='wood'?.9:k==='plaster'?.5:.8);
    if(k==='marble'||k==='metal'){m.roughness=Math.min(m.roughness,k==='metal'?.45:.55);}
    m.needsUpdate=true;m.userData.tx=k;});}
{const f=lobbyFun;lobbyFun=function(){f.apply(this,arguments);try{texturize(LOB.F);}catch(e){console.error('tx lob',e);}};}
{const f=stageDecoBuild;stageDecoBuild=function(){const was=STD.built;f();if(!was&&STD.built)try{STD.gs.forEach(texturize);}catch(e){console.error('tx stg',e);}};}
{const f=lobbyEnter;lobbyEnter=function(){f.apply(this,arguments);try{texturize(LOB.g);}catch(e){console.error('tx lobby',e);}};}
{const f=moonBuild;moonBuild=function(){f();try{texturize(MOON.g);}catch(e){console.error('tx moon',e);}};}
if(window.__TEST)Object.assign(window._LOB,{texturize,txGet});

/* ---- performance: distance culling of decor + throttled shadow updates ---- */
const DCL={fr:0,lists:new Map()};const CQ=()=>(GFX&&GFX.q&&GFX.q.cull)||1;
function dcList(root,maxD){let l=DCL.lists.get(root);if(!l||l.n!==root.children.length){const bx=new THREE.Box3(),sp=new THREE.Sphere();l={n:root.children.length,maxD,a:[]};
    for(const c of root.children){if(c.isLight||c.userData.noCull)continue;bx.setFromObject(c);if(bx.isEmpty())continue;bx.getBoundingSphere(sp);if(sp.radius>(root.userData.maxR||14)||c.isPoints)continue;let inst=false;c.traverse(o=>{if(o.isInstancedMesh||o.isPoints||o.isSkinnedMesh)inst=true;});if(inst)continue;l.a.push({c,x:sp.center.x,y:sp.center.y,z:sp.center.z,r:sp.radius});}DCL.lists.set(root,l);}return l;}
function dcRun(root,maxD,off){const l=dcList(root,maxD),cp=camera.position;
  for(const e of l.a){const dx=e.x-cp.x,dz=e.z-cp.z,dy=e.y-cp.y;const q=maxD+e.r;e.c.visible=dx*dx+dz*dz+dy*dy<q*q;}}
renderer.shadowMap.autoUpdate=false;
{const xt=EXT.tick;EXT.tick=(dt,T)=>{xt(dt,T);DCL.fr++;
  const slow=isTouch||(typeof GFX!=='undefined'&&GFX.scale<1);
  renderer.shadowMap.needsUpdate=!slow||(DCL.fr&1)===0||DCL.fr<4;
  if(DCL.fr%6===0){
    if(typeof LOB!=='undefined'&&LOB.on&&LOB.g){dcRun(LOB.g,(isTouch?80:110)*CQ(),0);if(LOB.F)dcRun(LOB.F,(isTouch?70:95)*CQ(),0);for(const c of LOB.g.children)if(c!==LOB.F&&c.children&&c.children.length>40)dcRun(c,(isTouch?80:110)*CQ(),0);}
    if(STD.built)STD.gs.forEach(g=>{if(g.visible)dcRun(g,(isTouch?105:150)*CQ(),0);});
  }};}

/* ---- lobby ground: richer grass/dirt detail map + normal map ---- */
function lobbyGroundTex(){
  if(LOB.gt2)return LOB.gt2;const S=512,H=new Float32Array(S*S),r=mulb(77);
  const t=canvasTex(S,(x,S)=>{const id=x.createImageData(S,S),d=id.data;
    for(let y=0;y<S;y++)for(let i=0;i<S;i++){const u=i/S*3,w=y/S*3;const n=fbm(u*5,w*5,2.1,6)*.5+.5,f=fbm(u*45,w*45,4.7,3)*.5+.5,p=fbm(u*2,w*2,8.8,3)*.5+.5,bl=h3(i,y,3)>.92?.1:0,dr=h3(i>>1,y>>1,6)>.985?-.25:0;
      const v=Math.max(0,Math.min(1,.62+n*.22+f*.16+bl+dr));H[y*S+i]=n*.35+f*.5+bl+dr;const o=(y*S+i)*4;d[o]=Math.min(255,v*255*(1+(p-.5)*.14));d[o+1]=Math.min(255,v*255*(1+(p-.5)*.05));d[o+2]=v*255*(1-(p-.5)*.2);d[o+3]=255;}
    x.putImageData(id,0,0);},true);
  t.userData.nm=txNormal(H,S,3.2);return LOB.gt2=t;}
{const f=lobbyEnter;lobbyEnter=function(){f.apply(this,arguments);try{
  const gm=LOB.g.children.find(c=>c.isMesh&&c.geometry&&c.geometry.type==='PlaneGeometry'&&c.material&&c.material.vertexColors);
  if(gm){const t=lobbyGroundTex(),nm=t.userData.nm;t.repeat.set(1,1);gm.material.map=t;gm.material.normalMap=nm;gm.material.normalScale.set(.8,.8);gm.material.needsUpdate=true;
    const uv=gm.geometry.attributes.uv.array;if(!gm.userData.uv2){for(let i=0;i<uv.length;i++)uv[i]*=1.25;gm.userData.uv2=1;gm.geometry.attributes.uv.needsUpdate=true;}}
  }catch(e){console.error('tx ground',e);}};}
