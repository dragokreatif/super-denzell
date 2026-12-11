/* EXT27: first-person mode (key O / button) + split-screen co-op (own camera for player 2) */
const FPV={on:false,fov:55};
const SPLIT={on:false,yaw:0,pitch:.22,pos:new THREE.Vector3(),cam:new THREE.PerspectiveCamera(55,1,.1,900),init:false,wantSize:null};
function CY2(){return SPLIT.on?SPLIT.yaw:camYaw;}
/* ---------- UI ---------- */
document.body.insertAdjacentHTML('beforeend','<button id="fpBtn" title="First person (O)">👁 1st</button><div id="fpDot"></div><div id="splitDiv"></div>');
function setFP(v){FPV.on=v;$('#fpBtn').classList.toggle('on',v);$('#fpDot').style.display=v?'block':'none';
  if(!v){hero.root.visible=true;camera.fov=FPV.fov;camera.updateProjectionMatrix();}
  toast(v?'First person':'Third person',v?'O to switch back':'');}
$('#fpBtn').addEventListener('click',e=>{e.stopPropagation();setFP(!FPV.on);});
['pointerdown','touchstart','mousedown'].forEach(ev=>$('#fpBtn').addEventListener(ev,e=>e.stopPropagation()));
addEventListener('keydown',e=>{if(e.key==='o'||e.key==='O'){if(state==='play'&&!/INPUT|TEXTAREA/.test((e.target||{}).tagName||''))setFP(!FPV.on);}});
/* ---------- split-screen ---------- */
function splitWanted(){return !!(EXT.p2on&&!NET.on&&state==='play'&&!(typeof LOB!=='undefined'&&LOB.on)&&!(typeof MOON!=='undefined'&&MOON.on)&&S.set.split!==false);}
function splitApply(on){
  SPLIT.on=on;document.body.classList.toggle('split',on);
  const w=innerWidth,h=innerHeight,ww=on?w/2:w;
  camera.aspect=ww/h;camera.updateProjectionMatrix();SPLIT.cam.aspect=ww/h;SPLIT.cam.updateProjectionMatrix();
  if(composer){composer.setSize(ww,h);bloom.resolution.set(ww/2,h/2);grade.uniforms.uAspect.value=ww/h;}
  if(on){SPLIT.yaw=P2.face+Math.PI;SPLIT.pitch=.22;SPLIT.pos.copy(P2.pos);SPLIT.pos.y+=3;}
}
{const rs=resize;resize=function(){rs();if(SPLIT.on)splitApply(true);};}
function splitCam(dt){
  const kx=(keys[']']?1:0)-(keys['[']?1:0);SPLIT.yaw-=kx*dt*2.2;
  const iz=(keys.arrowup?1:0)-(keys.arrowdown?1:0),ix=(keys.arrowright?1:0)-(keys.arrowleft?1:0);
  if(iz>0&&!ix&&!kx&&P2.down<=0)SPLIT.yaw+=wrapA((P2.face+Math.PI)-SPLIT.yaw)*(1-Math.exp(-dt*1.6));
  const tgt=new THREE.Vector3(P2.pos.x,P2.pos.y+1.11,P2.pos.z),cd=camDist;
  const cp=new THREE.Vector3(tgt.x+Math.sin(SPLIT.yaw)*Math.cos(SPLIT.pitch)*cd,tgt.y+Math.sin(SPLIT.pitch)*cd,tgt.z+Math.cos(SPLIT.yaw)*Math.cos(SPLIT.pitch)*cd);
  cp.y=Math.max(cp.y,terrainH(cp.x,cp.z)+.4);
  for(let i=1;i<=12;i++){_s.lerpVectors(tgt,cp,i/12);if(blocked(_s)){cp.lerpVectors(tgt,cp,Math.max(.15,(i-1.5)/12));break;}}
  SPLIT.pos.lerp(cp,1-Math.exp(-dt*10));SPLIT.cam.position.copy(SPLIT.pos);SPLIT.cam.lookAt(tgt);}
/* per-frame */
{const xt=EXT.tick;EXT.tick=(dt,T)=>{xt(dt,T);
  const want=splitWanted();if(want!==SPLIT.on)splitApply(want);
  if(SPLIT.on&&H2)splitCam(dt);
  if(state!=='play'&&FPV.on)setFP(false);
  $('#fpBtn').style.display=state==='play'?'block':'none';
  $('#splitDiv').style.display=SPLIT.on?'block':'none';};}
/* render hook: split into two viewports; first person camera */
{const r0=render;render=function(){
  const cp=camera.position.clone(),cq=camera.quaternion.clone(),cf=camera.fov;let hid=false;
  if(FPV.on&&state==='play'){
    const eye=hero.head.getWorldPosition(new THREE.Vector3());const f=new THREE.Vector3(-Math.sin(camYaw),0,-Math.cos(camYaw));
    camera.position.copy(eye).addScaledVector(f,.12);camera.position.y+=.04;
    camera.rotation.order='YXZ';camera.rotation.set(-camPitch,camYaw,0);camera.fov=FPV.fov+22;camera.updateProjectionMatrix();hero.root.visible=false;hid=true;}
  if(!SPLIT.on){r0();}
  else{
    const w=innerWidth,h=innerHeight,hw=w/2;
    renderer.setScissorTest(true);
    renderer.setViewport(0,0,hw,h);renderer.setScissor(0,0,hw,h);r0();
    const sp=camera.position.clone(),sq=camera.quaternion.clone(),sf=camera.fov;
    camera.position.copy(SPLIT.cam.position);camera.quaternion.copy(SPLIT.cam.quaternion);camera.fov=FPV.fov;camera.updateProjectionMatrix();
    renderer.setViewport(hw,0,hw,h);renderer.setScissor(hw,0,hw,h);r0();
    camera.position.copy(sp);camera.quaternion.copy(sq);camera.fov=sf;camera.updateProjectionMatrix();
    renderer.setScissorTest(false);renderer.setViewport(0,0,w,h);}
  if(hid){hero.root.visible=true;camera.position.copy(cp);camera.quaternion.copy(cq);camera.fov=cf;camera.updateProjectionMatrix();}
};}
if(window.__TEST)Object.assign(window._LOB,{FPV,SPLIT,setFP,splitApply});
