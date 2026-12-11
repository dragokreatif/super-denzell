/* ---------- graphics quality + motion polish ---------- */
const GFX={lv:S.set.gfx||'auto',cur:'',q:null,d:0,dprMax:1,scale:1,hi:0,lo:0};
const QS={
 low:{dpr:1,msaa:0,shadow:1024,shafts:0,outline:0,embers:0,cull:.62,bl:4},
 medium:{dpr:1.15,msaa:0,shadow:2048,shafts:0,outline:0,embers:1,cull:.82,bl:3},
 high:{dpr:1.75,msaa:4,shadow:4096,shafts:1,outline:1,embers:2,cull:1,bl:2}
};
const GFX_NAMES={auto:'Auto',low:'Low',medium:'Medium',high:'High'};
function setDpr(d){d=Math.max(.7,d);if(Math.abs(d-GFX.d)<.02)return;GFX.d=d;renderer.setPixelRatio(d);if(composer)composer.setPixelRatio(d);points.material.uniforms.px.value=d;resize();}
function applyQ(name){
  const q=QS[name];GFX.cur=name;GFX.q=q;
  if(composer){[composer.renderTarget1,composer.renderTarget2].forEach(rt=>{if(rt.samples!==q.msaa){rt.samples=q.msaa;rt.dispose();}});}
  if(sun.shadow.mapSize.x!==q.shadow){sun.shadow.mapSize.set(q.shadow,q.shadow);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}}
  if(grade)grade.uniforms.uShaft.value=q.shafts;
  setOutlines(q.outline);BLD=q.bl||2;resize();
  GFX.dprMax=Math.min(devicePixelRatio||1,q.dpr);setDpr(GFX.dprMax*(GFX.lv==='auto'?GFX.scale:1));
}
function pickQ(){GFX.lv=S.set.gfx||'auto';GFX.scale=1;GFX.lo=0;GFX.hi=0;applyQ(GFX.lv==='auto'?(isTouch?'medium':'high'):GFX.lv);const b=$('#gfxBtn');if(b)b.textContent='Graphics: '+GFX_NAMES[GFX.lv];}
EXT.perf=(fps)=>{
  if(GFX.lv!=='auto')return;
  if(fps<44){GFX.hi=0;GFX.scale=Math.max(.62,GFX.scale-.14);if(GFX.scale<=.65&&fps<34){GFX.lo++;if(GFX.lo>=2){GFX.lo=0;const nx=GFX.cur==='high'?'medium':GFX.cur==='medium'?'low':null;if(nx){GFX.scale=.85;applyQ(nx);return;}}}}
  else if(fps>57){GFX.lo=0;GFX.hi++;if(GFX.hi>=2&&GFX.scale<1){GFX.scale=Math.min(1,GFX.scale+.1);GFX.hi=0;}}
  else{GFX.hi=0;}
  setDpr(GFX.dprMax*GFX.scale);
};
$('#gfxBtn').onclick=()=>{const o=['auto','low','medium','high'];S.set.gfx=o[(o.indexOf(S.set.gfx||'auto')+1)%o.length];save();pickQ();};

/* anime outline on the heroes (inverted hull), high quality only */
const OUTM=new THREE.MeshBasicMaterial({color:0x140c0c,side:THREE.BackSide,fog:false});
OUTM.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normalize(normal)*0.0042;');};
function dressHero(H){
  if(H.outl)return;H.outl=[];const list=[];
  H.root.traverse(o=>{if(!o.isMesh||!o.parent)return;const m=o.material;if(!m||m.transparent||m.isMeshBasicMaterial||m.isShaderMaterial)return;
    const g=o.geometry;if(!g.attributes.normal)return;const ty=g.type;if(ty==='PlaneGeometry'||ty==='CircleGeometry'||ty==='RingGeometry')return;
    if(!g.boundingSphere)g.computeBoundingSphere();if(g.boundingSphere.radius<.026)return;list.push(o);});
  for(const o of list){const ol=new THREE.Mesh(o.geometry,OUTM);ol.position.copy(o.position);ol.rotation.copy(o.rotation);ol.scale.copy(o.scale);ol.castShadow=false;ol.receiveShadow=false;ol.visible=!!(GFX.q&&GFX.q.outline);o.parent.add(ol);H.outl.push(ol);}
}
function setOutlines(on){const hs=[hero];NETC.remotes.forEach(R=>hs.push(R.H));hs.forEach(H=>{if(H.outl)H.outl.forEach(m=>m.visible=!!on);});}
DRESS=H=>dressHero(H);dressHero(hero);

/* steadier frame time (removes one-frame spikes so movement does not stutter) */
const SD={a:.016,b:.016,c:.016,s:.016};
EXT.sdt=raw=>{undoAdds();raw=Math.min(raw,.1);SD.a=SD.b;SD.b=SD.c;SD.c=raw;
  const m=Math.max(Math.min(SD.a,SD.b),Math.min(Math.max(SD.a,SD.b),SD.c));
  if(raw>.03&&raw>m*2.2)SD.s=Math.min(raw,.05);else SD.s+=(m-SD.s)*.35;
  return Math.min(.05,Math.max(.002,SD.s));};

/* smooth camera shake instead of random jitter */
EXT.shake=(dt,sh)=>{const t=performance.now()*.001,a=sh*.14;
  camera.position.x+=(Math.sin(t*37.1)+Math.sin(t*23.7+1.3)*.6)*a;camera.position.y+=(Math.sin(t*41.3+2.1)+Math.sin(t*19.9)*.6)*a;
  camera.rotateZ(Math.sin(t*29.3)*sh*.006);return Math.max(0,sh-dt*2.2);};

/* shooting: muzzle flash, recoil, camera kick */
const MUZ=new THREE.PointLight(0xffffff,0,7,2);scene.add(MUZ);
const VZ={kick:0,rec:0,muz:0};
EXT.fire=(start,f,col)=>{
  emit(start.x,start.y,start.z,16,col,{spread:2.4,life:.3,size:.32,vx:f.x*7,vz:f.z*7});emit(start.x,start.y,start.z,6,0xffffff,{spread:1.2,life:.14,size:.4,vx:f.x*4,vz:f.z*4});
  MUZ.color.set(col);MUZ.position.copy(start);VZ.muz=1;VZ.rec=1;VZ.kick=1;
};

/* per frame visual layer on top of the pose: lean, banking, head look, landing, smoothing of pops */
const V={pp:new THREE.Vector3(),pd:new THREE.Vector3(),off:new THREE.Vector3(),pf:0,bank:0,lean:0,hy:0,hx:0,was:true,vy:0,dip:0,dv:0,init:false,fov:55,ek:0};
const _a=new THREE.Vector3(),_b=new THREE.Vector3(),_c=new THREE.Vector3();
const AD=[];
function addv(o,p,v){o[p]+=v;AD.push([o,p,v]);}
function undoAdds(){for(const [o,p,v] of AD)o[p]-=v;AD.length=0;}
function visTick(dt,t){
  if(state!=='play'||cine){V.init=false;V.off.set(0,0,0);V.dip=V.dv=0;if(camera.fov!==55&&!cine){camera.fov+=(55-camera.fov)*.2;camera.updateProjectionMatrix();}return;}
  const R=hero.root;
  if(!V.init){V.pp.copy(P.pos);V.pd.set(0,0,0);V.off.set(0,0,0);V.pf=P.face;V.was=P.onGround;V.vy=0;V.init=true;}
  // 1) pops (collision push-outs, landings, ledge snaps): keep the picture where it was and ease it over
  const d=_a.subVectors(P.pos,V.pp);
  const ex=(P.climb||P.mantle>0)?_b.copy(V.pd):_b.copy(P.vel).multiplyScalar(dt);
  const pop=_c.subVectors(d,ex);const pl=pop.length();
  if(pl>.07&&pl<1.2&&!P.climb&&P.mantle<=0)V.off.addScaledVector(pop,-1);
  V.pd.copy(d);V.pp.copy(P.pos);
  V.off.multiplyScalar(Math.exp(-dt*14));if(V.off.y<0)V.off.y=0;if(V.off.y>.3)V.off.y=.3;if(V.off.x*V.off.x+V.off.z*V.off.z>.09){V.off.x*=.5;V.off.z*=.5;}if(V.off.lengthSq()<1e-6)V.off.set(0,0,0);
  addv(R.position,'x',V.off.x);addv(R.position,'y',V.off.y);addv(R.position,'z',V.off.z);
  // 2) lean into the run, bank into turns, look at the target
  const hs=Math.hypot(P.vel.x,P.vel.z),grounded=P.onGround&&!P.climb&&P.mantle<=0;
  const tl=grounded&&!P.act?clamp(hs/18,0,1)*.2:0;V.lean+=(tl-V.lean)*(1-Math.exp(-dt*8));
  const turn=wrapA(P.face-V.pf)/Math.max(dt,.001);V.pf=P.face;
  const tb=clamp(-turn*hs*.0032,-.2,.2)*(grounded?1:.5);V.bank+=(tb-V.bank)*(1-Math.exp(-dt*7));
  VZ.rec=Math.max(0,VZ.rec-dt*7);
  const dp=Math.abs(V.dip)>.001?V.dip:0;addv(hero.spine.rotation,'x',V.lean-VZ.rec*.1-dp*1.6);addv(hero.spine.rotation,'z',V.bank);
  let ty=0,tx=0,tg=null;
  if(EXT.lock&&enemies.includes(EXT.lock))tg=EXT.lock;else{let bd=22;for(const e of enemies){const dd=e.g.position.distanceTo(P.pos);if(dd<bd){bd=dd;tg=e;}}}
  if(tg&&!P.climb&&P.mantle<=0&&P.act!=='down'){const dx=tg.g.position.x-P.pos.x,dz=tg.g.position.z-P.pos.z;ty=clamp(wrapA(Math.atan2(dx,dz)-P.face),-.9,.9)*.7;
    tx=clamp(-Math.atan2(tg.g.position.y-(P.pos.y+1.1),Math.hypot(dx,dz))*.4,-.35,.35);}
  V.hy+=(ty-V.hy)*(1-Math.exp(-dt*6));V.hx+=(tx-V.hx)*(1-Math.exp(-dt*6));
  addv(hero.head.rotation,'y',V.hy);addv(hero.head.rotation,'x',V.hx);
  // 3) landing: knees bend and recover like a spring
  if(!V.was&&grounded&&V.vy<-5){V.dv=-clamp(-V.vy,0,24)*.012;}
  V.was=grounded;V.vy=P.vel.y;
  V.dv+=(-260*V.dip-18*V.dv)*dt;V.dip+=V.dv*dt;V.dip=clamp(V.dip,-.16,.06);
  addv(hero.hips.position,'y',dp);addv(hero.LL.kn.rotation,'x',-dp*4);addv(hero.RL.kn.rotation,'x',-dp*4);
  // 4) lens: wider when fast, a little tighter when firing
  VZ.kick=Math.max(0,VZ.kick-dt*8);
  const tf=55+clamp(hs/20,0,1)*7+(P.act==='dash'?5:0)-(hero._charging?2.5:0)-VZ.kick*1.6;
  V.fov+=(tf-V.fov)*(1-Math.exp(-dt*6));if(Math.abs(camera.fov-V.fov)>.03){camera.fov=V.fov;camera.updateProjectionMatrix();}
  // 5) muzzle light, bolt trails, charge-up gather, floating embers
  VZ.muz=Math.max(0,VZ.muz-dt*9);MUZ.intensity=VZ.muz*3.2;
  for(const s of shots){if(s.own==='p'&&s.life>0){const p=s.m.position;emit(p.x,p.y,p.z,2,s.col,{spread:.25,life:.28,size:.3});}}
  if(hero._charging||P.act==='transform'){const c=FORMS[hero.form].color;for(let k=0;k<2;k++){const a=t*8+k*3.14+Math.random()*.6,r=1.9+Math.random()*.6;
    emit(P.pos.x+Math.cos(a)*r,P.pos.y+.15+Math.random()*1.5,P.pos.z+Math.sin(a)*r,1,c,{spread:.15,vx:-Math.cos(a)*3.4,vz:-Math.sin(a)*3.4,up:1.2,life:.6,size:.22});}}
  const em=GFX.q?GFX.q.embers:0;if(em&&Math.random()<.35*em){emit(P.pos.x+(Math.random()-.5)*46,P.pos.y+Math.random()*9,P.pos.z+(Math.random()-.5)*46,1,0xffa45a,{spread:.35,up:.9,life:4,size:.1,vx:-.6,vz:.4});}
}
const tickBase=EXT.tick;
EXT.tick=(dt,T)=>{tickBase(dt,T);visTick(dt,T);};
renderer.shadowMap.type=THREE.PCFSoftShadowMap;rim.intensity=.85;hemi.intensity=.34;
pickQ();
if(window.__TEST)window._GFX={GFX,QS,applyQ,V};
