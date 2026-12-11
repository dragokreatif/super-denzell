/* EXT35: solid everything (auto colliders), grounding contact shadows, shadow pruning, realism pass for park/moon/stages */
var SOL={n:0};
function autoSolid(root,out,skipLA){
  if(!root)return 0;const bx=new THREE.Box3(),sz=new THREE.Vector3(),ct=new THREE.Vector3();let n=0;root.updateMatrixWorld(true);
  for(const c of root.children){
    if(c.isLight||c.isPoints||c.isSprite||c.isLine||c.userData.noSolid||c.visible===false)continue;
    c.traverse(o=>{if(!o.isInstancedMesh||o.isSkinnedMesh||o.userData.noSolid||o.count>800||!o.geometry)return;const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox,m=new THREE.Matrix4(),w=new THREE.Matrix4(),p=new THREE.Vector3(),q=new THREE.Quaternion(),sc=new THREE.Vector3();
      for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);w.multiplyMatrices(o.matrixWorld,m);w.decompose(p,q,sc);const sx=Math.abs(sc.x),sy=Math.abs(sc.y),szz=Math.abs(sc.z),h=(bb.max.y-bb.min.y)*sy,f=Math.max((bb.max.x-bb.min.x)*sx,(bb.max.z-bb.min.z)*szz),miny=p.y+bb.min.y*sy;
        if(h<.9||f<.35||f>10||miny>2.2||sc.lengthSq()<.0001)continue;const cx=p.x,cz=p.z;let cv=false;for(const k of out){if(Math.hypot(k.x-cx,k.z-cz)<(k.r||1)+.3){cv=true;break;}}if(cv)continue;
        const r=Math.max(.3,Math.min(f*.4,1.6));out.push({x:cx,z:cz,r,rt:r,top:p.y+bb.max.y*sy,mesh:false,auto:1});n++;}});
    let bad=false,hasMesh=false;c.traverse(o=>{if(o.isInstancedMesh||o.isSkinnedMesh||o.isPoints||o.isLine)bad=true;if(o.isMesh)hasMesh=true;if(o.material&&o.material.transparent&&o.material.opacity<.35&&o===c)bad=true;});
    if(bad||!hasMesh)continue;
    bx.setFromObject(c);if(bx.isEmpty())continue;bx.getSize(sz);bx.getCenter(ct);
    const foot=Math.max(sz.x,sz.z),minf=Math.min(sz.x,sz.z);
    if(sz.y<.6||foot<.3||foot>14||minf<.15||bx.min.y>3.5)continue;
    let cov=false;for(const k of colliders){if(k.hx!==undefined){if(Math.abs(k.x-ct.x)<k.hx+1&&Math.abs(k.z-ct.z)<k.hz+1&&Math.hypot(k.x-ct.x,k.z-ct.z)<Math.max(k.hx,k.hz)+foot*.3){cov=true;break;}}
      else if(Math.hypot(k.x-ct.x,k.z-ct.z)<k.r+foot*.35){cov=true;break;}}
    if(cov)continue;
    if(skipLA&&typeof LA!=='undefined'&&LA.list&&LA.list.some(a=>Math.hypot(a.x-ct.x,a.z-ct.z)<(a.r||3)+.5))continue;
    if(foot/minf>2.2){const k=Math.min(8,Math.ceil(foot/Math.max(minf,.6))),rr=Math.max(.3,minf*.55),alongX=sz.x>=sz.z;for(let i=0;i<k;i++){const t=k===1?0:(i/(k-1)-.5)*(foot-rr*2);out.push({x:ct.x+(alongX?t:0),z:ct.z+(alongX?0:t),r:rr,rt:rr,top:bx.max.y,mesh:false,auto:1});n++;}continue;}
    const r=Math.max(.35,Math.min(foot*.5,minf*.55));
    out.push({x:ct.x,z:ct.z,r,rt:r,top:bx.max.y,mesh:false,auto:1});n++;}
  SOL.n+=n;return n;}
/* cheap soft contact shadows under every solid object (one draw call) */
let _cdTex=null;
function contactDecals(parent,cols,gy){
  if(!_cdTex)_cdTex=canvasTex(64,(c,s)=>{const g=c.createRadialGradient(s/2,s/2,2,s/2,s/2,s/2);g.addColorStop(0,'rgba(0,0,0,.75)');g.addColorStop(.55,'rgba(0,0,0,.35)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,s,s);},false);
  const L=cols.filter(k=>(k.hx!==undefined?Math.max(k.hx,k.hz)<8:k.r>=.25&&k.r<8));if(!L.length)return null;
  const geo=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),mat=new THREE.MeshBasicMaterial({map:_cdTex,transparent:true,depthWrite:false,opacity:.62,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
  const im=new THREE.InstancedMesh(geo,mat,L.length),m=new THREE.Matrix4(),q=new THREE.Quaternion(),sc=new THREE.Vector3(),ps=new THREE.Vector3(),e=new THREE.Euler();
  L.forEach((k,i)=>{const s=k.hx!==undefined?Math.max(k.hx,k.hz)*2.5:k.r*3.1;const y=(gy?gy(k.x,k.z):0)+.05;e.set(0,k.ry||0,0);q.setFromEuler(e);ps.set(k.x,y,k.z);sc.set(k.hx!==undefined?k.hx*2.6:s,1,k.hz!==undefined?k.hz*2.6:s);m.compose(ps,q,sc);im.setMatrixAt(i,m);});
  im.frustumCulled=false;im.renderOrder=1;im.userData.noCull=true;im.userData.noSolid=true;parent.add(im);return im;}
/* small things never cast shadows -> fewer shadow draw calls */
function shadowPrune(root){let n=0;if(!root)return 0;root.traverse(o=>{if(!o.isMesh||!o.castShadow)return;const g=o.geometry;if(!g)return;if(!g.boundingSphere)g.computeBoundingSphere();
  const sm=o.isInstancedMesh?1:Math.max(o.scale.x,o.scale.y,o.scale.z),rad=g.boundingSphere.radius*sm;if(rad<(o.isInstancedMesh?.9:.4)){o.castShadow=false;n++;}});return n;}
function worldPass(root,gy,skipLA){if(!root)return;const L=[];const n=autoSolid(root,colliders,skipLA);
  const mine=colliders.filter(k=>k.auto&&!k._d);mine.forEach(k=>k._d=1);
  try{texturize(root);}catch(e){}shadowPrune(root);return n;}
/* ---- lobby ---- */
{const le=lobbyEnter;lobbyEnter=function(){le.apply(this,arguments);try{
  const before=colliders.length;autoSolid(LOB.g,colliders,true);if(LOB.F)autoSolid(LOB.F,colliders,true);
  shadowPrune(LOB.g);
  if(LOB.cd){LOB.cd.parent&&LOB.cd.parent.remove(LOB.cd);}
  LOB.cd=contactDecals(LOB.g,colliders,lobbyH);}catch(e){console.error('ext35 lobby',e);}};}
/* ---- pet park ---- */
{const pb=parkBuild;parkBuild=function(G){pb.apply(this,arguments);try{autoSolid(PK.g,colliders,false);shadowPrune(PK.g);try{texturize(PK.g);}catch(e){}PK.cd=contactDecals(PK.g,colliders,parkH);}catch(e){console.error('ext35 park',e);}};}
/* ---- moon ---- */
{const me=moonEnter;moonEnter=function(){me.apply(this,arguments);try{autoSolid(MOON.g,colliders,false);shadowPrune(MOON.g);MOON.cd=contactDecals(MOON.g,colliders,moonH);}catch(e){console.error('ext35 moon',e);}};}
/* ---- arena stage scenery: colliders only active on their own stage ---- */
var STDC={by:[[],[],[],[]],done:false,cur:-1,act:[]};
{const sd=stageDecoBuild;stageDecoBuild=function(){const was=STD.built;sd.apply(this,arguments);if(was||STDC.done||!STD.built)return;STDC.done=true;
  try{const tmp=[];STD.gs.forEach((g,i)=>{const arr=[];const save=colliders.length;
    // use a throwaway list so these don't leak into other stages
    const keep=colliders.splice(0,colliders.length);autoSolid(g,arr,false);colliders.splice(0,colliders.length,...keep);STDC.by[i]=arr;shadowPrune(g);});}catch(e){console.error('ext35 stages',e);}};}
{const xt=EXT.tick;EXT.tick=(dt,T)=>{xt(dt,T);
  const ok=!LOB.on&&!(typeof MOON!=='undefined'&&MOON.on)&&!PET.on&&STDC.done;const want=ok?curStage:-1;
  if(want!==STDC.cur){for(const k of STDC.act){const i=colliders.indexOf(k);if(i>=0)colliders.splice(i,1);}STDC.act=[];STDC.cur=want;
    if(want>=0&&STDC.by[want]){for(const k of STDC.by[want]){colliders.push(k);STDC.act.push(k);}}}};}
if(window.__TEST)Object.assign(window._LOB,{SOL,STDC,autoSolid,contactDecals});
