/* =====================================================================
   EXT: combat moves (dash, special, Spirit Bomb), lock-on, training, co-op
   ===================================================================== */
let dashCd=0,spCd=0;
const SPECIAL=[{n:'KI BURST',c:35},{n:'TELEPORT STRIKE',c:40},{n:'METEOR BARRAGE',c:50},{n:'NOVA FINISHER',c:70}];
const tierOf=f=>Math.min(3,f>>1);
const canAct=()=>!P.act||P.act==='bolt'||P.act.startsWith('punch')||P.act==='kick';
EXT.poseOf=a=>a==='spirit'?'charge':a==='special'?(tierOf(hero.form)===3?'beamWind':'bolt'):a==='dash'?'fly':a;
function dmgAll(Rr,dmg,kb,from){let n=0;for(let i=enemies.length-1;i>=0;i--){const e=enemies[i];const d=e.g.position.distanceTo(from);
  if(d<Rr+e.r){const dir=new THREE.Vector3().subVectors(e.g.position,from);dir.y*=.3;dir.normalize();damageEnemy(e,dmg*(1-clamp(d/Rr,0,1)*.4),dir,kb);n++;if(e.hp<=0)killEnemy(e,i);}}return n;}
function perfect(){S.tot.dodges++;if(S.tot.dodges>=5)ach('dodge5');EXT.slow(.8,.3);P.ki=Math.min(100,P.ki+15);label('PERFECT DODGE');sfx.perfect();flash(.15);save();}
function doDash(){
  if(dashCd>0||P.climb||P.mantle>0||['hurt','beam','beamWind','spirit','transform'].includes(P.act))return;
  const dir=(P.mv&&P.mv.lengthSq()>.05)?new THREE.Vector3(P.mv.x,0,P.mv.z).normalize():faceDir().clone();
  P.vel.x=dir.x*38;P.vel.z=dir.z*38;if(!P.onGround)P.vel.y*=.3;P.inv=Math.max(P.inv,.32);P.act='dash';P.actT=0;P.face=Math.atan2(dir.x,dir.z);dashCd=.75;sfx.dash();
  const col=FORMS[hero.form].color;for(let k=0;k<14;k++)emit(P.pos.x-dir.x*k*.2,P.pos.y+.2+Math.random()*1.2,P.pos.z-dir.z*k*.2,1,col,{spread:.5,life:.4,size:.4});
  const c=new THREE.Vector3(P.pos.x,P.pos.y+.8,P.pos.z);
  for(const s of shots){if(s.own!=='e')continue;const d=s.m.position.distanceTo(c);if(d<3.6&&s.vel.dot(c.clone().sub(s.m.position))>0){perfect();break;}}
}
const BARRAGE={n:0,t:0,pw:1,col:0xffffff};
function doSpecial(){
  if(spCd>0||!canAct()||P.climb||P.mantle>0)return;const T=tierOf(hero.form),d=SPECIAL[T];
  if(MODE!=='train'){if(P.ki<d.c){noKi();return;}P.ki-=d.c;}
  spCd=5.5;P.act='special';P.actT=0;sfx.special();label(d.n);autoFace(60);
  const pw=power(),col=FORMS[hero.form].color;
  if(T===0){shock(P.pos,col,14,.7);shock(P.pos,0xffffff,9,.5);emit(P.pos.x,P.pos.y+1,P.pos.z,120,col,{spread:13,life:.7,size:.5});dmgAll(13,30*pw,18,P.pos);shake=Math.max(shake,.6);addScorch(P.pos.x,P.pos.z,3);}
  else if(T===1){const e=nearestEnemy(70);emit(P.pos.x,P.pos.y+1,P.pos.z,60,col,{spread:5,life:.5,size:.5});
    if(e){const dv=new THREE.Vector3().subVectors(e.g.position,P.pos).setY(0);dv.normalize();const bx=e.g.position.x+dv.x*2.4,bz=e.g.position.z+dv.z*2.4;
      P.pos.x=bx;P.pos.z=bz;P.pos.y=Math.max(groundAt(bx,bz,e.g.position.y+3,true),e.g.position.y-.9);P.onGround=false;P.vel.set(0,0,0);P.face=Math.atan2(e.g.position.x-P.pos.x,e.g.position.z-P.pos.z);
      damageEnemy(e,48*pw,dv,24);if(e.hp<=0)killEnemy(e,enemies.indexOf(e));P.inv=Math.max(P.inv,.6);EXT.slow(.35,.2);flash(.3);shock(P.pos,col,8,.5);}
    else{const f=faceDir().clone();P.pos.x+=f.x*10;P.pos.z+=f.z*10;P.vel.y=0;}
    emit(P.pos.x,P.pos.y+1,P.pos.z,70,0xffffff,{spread:7,life:.4,size:.4});}
  else if(T===2){BARRAGE.n=16;BARRAGE.t=0;BARRAGE.pw=pw;BARRAGE.col=col;}
  else{P.inv=Math.max(P.inv,1.1);shock(P.pos,0xffffff,30,1.1,.2);shock(P.pos,col,24,.9,.2);shock(P.pos,col,16,.7,.2);flash(1);shake=Math.max(shake,1.5);hs=Math.max(hs,.1);
    emit(P.pos.x,P.pos.y+1,P.pos.z,300,col,{spread:26,life:1.2,size:.8});dmgAll(26,85*pw,32,P.pos);addScorch(P.pos.x,P.pos.z,7);sfx.boom();}
}
function barrageTick(dt){if(BARRAGE.n<=0)return;BARRAGE.t-=dt;if(BARRAGE.t>0)return;BARRAGE.t=.055;BARRAGE.n--;
  const e=nearestEnemy(60);const f=faceDir().clone();const st=new THREE.Vector3(P.pos.x+(Math.random()-.5)*1.4,P.pos.y+1+Math.random()*.6,P.pos.z+(Math.random()-.5)*1.4);
  const dir=e?new THREE.Vector3().subVectors(e.g.position,st).normalize():f;dir.x+=(Math.random()-.5)*.14;dir.y+=(Math.random()-.5)*.1;dir.z+=(Math.random()-.5)*.14;dir.normalize();
  const m=new THREE.Mesh(boltGeo,new THREE.MeshBasicMaterial({color:new THREE.Color(BARRAGE.col).multiplyScalar(1.6)}));m.position.copy(st);m.scale.setScalar(1.3);scene.add(m);
  shots.push({m,vel:dir.multiplyScalar(40),own:'p',dmg:11*BARRAGE.pw,life:1.6,col:BARRAGE.col});tone('square',700+Math.random()*500,250,.07,.04);}

/* ---------- Spirit Bomb ---------- */
const SB={on:false,t:0,orb:null,thr:null,snd:0};
function mkOrb(col){const g=new THREE.Group();
  const core=new THREE.Mesh(new THREE.SphereGeometry(1,28,18),new THREE.MeshBasicMaterial({color:0xffffff}));
  const sh=new THREE.Mesh(new THREE.SphereGeometry(1.35,28,18),new THREE.MeshBasicMaterial({color:new THREE.Color(col).multiplyScalar(1.6),transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false}));
  g.add(core,sh);g.userData={sh};scene.add(g);return g;}
function dropOrb(o){if(!o)return;scene.remove(o);o.traverse(m=>{if(m.geometry)m.geometry.dispose();if(m.material)m.material.dispose();});}
function startSpirit(){if(!canAct()||P.climb||P.mantle>0||SB.on||SB.thr)return;if(MODE!=='train'&&P.ki<25){noKi();return;}
  P.act='spirit';P.actT=0;SB.on=true;SB.t=0;SB.orb=mkOrb(FORMS[hero.form].color);label('SPIRIT BOMB');}
function cancelSpirit(){SB.on=false;dropOrb(SB.orb);SB.orb=null;}
function releaseSpirit(){if(!SB.on)return;SB.on=false;if(P.act==='spirit')P.act=null;
  if(SB.t<.7){dropOrb(SB.orb);SB.orb=null;return;}
  autoFace(80);SB.thr={m:SB.orb,r:.4+SB.t*.75,t:SB.t,life:3.5,dir:faceDir().clone()};SB.orb=null;P.act='bolt';P.actT=0;sfx.special();}
function spiritTick(dt,T){
  if(SB.on){if(P.act!=='spirit'){cancelSpirit();}else{
    SB.t+=dt;if(MODE!=='train')P.ki=Math.max(0,P.ki-22*dt);const r=.4+SB.t*.75;const o=SB.orb;
    o.position.set(P.pos.x,P.pos.y+2.1+r*.9,P.pos.z);o.scale.setScalar(r*(1+Math.sin(T*18)*.04));o.userData.sh.scale.setScalar(1+Math.sin(T*9)*.08);
    const col=FORMS[hero.form].color;if(Math.random()<.9)emit(o.position.x+(Math.random()-.5)*r*3,o.position.y+(Math.random()-.5)*r*3,o.position.z+(Math.random()-.5)*r*3,1,col,{spread:1.2,life:.35,size:.3});
    if(Math.random()<.4)emit(P.pos.x+(Math.random()-.5)*3,P.pos.y+.1,P.pos.z+(Math.random()-.5)*3,1,col,{spread:.4,up:4,life:.7,size:.25});
    shake=Math.max(shake,.05+SB.t*.04);SB.snd-=dt;if(SB.snd<=0){SB.snd=.16;sfx.spirit(SB.t/3);}
    if(!keys.b||SB.t>=3.2||(MODE!=='train'&&P.ki<=0))releaseSpirit();}}
  const th=SB.thr;if(th){th.life-=dt;const o=th.m;const e=nearestEnemy(80);
    if(e){const dv=new THREE.Vector3().subVectors(e.g.position,o.position).normalize();th.dir.lerp(dv,Math.min(1,dt*3)).normalize();}
    o.position.addScaledVector(th.dir,22*dt);o.scale.setScalar(th.r);emit(o.position.x,o.position.y,o.position.z,2,FORMS[hero.form].color,{spread:2,life:.4,size:.5});
    let boom=th.life<=0||o.position.y<terrainH(o.position.x,o.position.z)+th.r*.4||blocked(o.position)||Math.hypot(o.position.x,o.position.z)>WALL_R-3;
    if(!boom)for(const en of enemies){if(en.g.position.distanceTo(o.position)<th.r+en.r){boom=true;break;}}
    if(boom)explodeSpirit(th);}
}
function explodeSpirit(th){const o=th.m,p=o.position.clone(),col=FORMS[hero.form].color;const Rr=5+th.t*4.2,dmg=(35+th.t*58)*power();SB.thr=null;
  const n=dmgAll(Rr,dmg,28,p);if(n>=3)ach('spirit3');
  shock({x:p.x,z:p.z},0xffffff,Rr*1.4,.9,Math.max(.15,terrainH(p.x,p.z)+.2));shock({x:p.x,z:p.z},col,Rr,.7,Math.max(.15,terrainH(p.x,p.z)+.2));
  emit(p.x,p.y,p.z,260,col,{spread:Rr*1.8,life:1,size:.8});emit(p.x,p.y,p.z,80,0xffffff,{spread:Rr,life:.5,size:.6});flash(.9);shake=Math.max(shake,1.3);hs=Math.max(hs,.09);sfx.boom();
  if(p.y-terrainH(p.x,p.z)<Rr)addScorch(p.x,p.z,Math.min(8,Rr*.55));dropOrb(o);}

/* ---------- lock-on camera ---------- */
function toggleLock(){const list=enemies.filter(e=>!e.dummy||true).slice().sort((a,b)=>a.g.position.distanceTo(P.pos)-b.g.position.distanceTo(P.pos));
  if(!list.length){EXT.lock=null;return;}
  if(!EXT.lock||!enemies.includes(EXT.lock)){EXT.lock=list[0];return;}
  const i=list.indexOf(EXT.lock);EXT.lock=i>=0&&i<list.length-1?list[i+1]:null;}
EXT.cam=dt=>{const e=EXT.lock;if(!e)return;if(!enemies.includes(e)||e.g.position.distanceTo(P.pos)>75){EXT.lock=null;return;}if(drag)return;
  const want=Math.atan2(P.pos.x-e.g.position.x,P.pos.z-e.g.position.z);camYaw+=wrapA(want-camYaw)*(1-Math.exp(-dt*5));
  const dy=e.g.position.y-P.pos.y;camPitch+=(clamp(.2-dy*.012,-.05,.6)-camPitch)*(1-Math.exp(-dt*3));};
EXT.camT=()=>{const v=new THREE.Vector3(P.pos.x,P.pos.y+1.11,P.pos.z);if(EXT.p2on&&H2&&P2.down<=0){v.x+=(P2.pos.x-P.pos.x)*.38;v.y+=(P2.pos.y-P.pos.y)*.3;v.z+=(P2.pos.z-P.pos.z)*.38;}return v;};
EXT.camX=()=>EXT.p2on&&H2&&P2.down<=0?Math.min(9,P.pos.distanceTo(P2.pos)*.5):0;

/* ---------- training ---------- */
let dummy=null,dmgLog=[],lastHp=0,dealt=0,bestDps=0,lastHit=0;
function trainTick(dt){P.ki=100;P.hp=100;
  if(!dummy||!enemies.includes(dummy)){const f=faceDir();dummy=addEnemy('shooter');dummy.dummy=true;dummy.stay=true;dummy.hpMax=dummy.hp=3000;
    const x=P.pos.x+f.x*9,z=P.pos.z+f.z*9;dummy.home=new THREE.Vector3(x,Math.max(terrainH(x,z),P.pos.y)+2.2,z);dummy.g.position.copy(dummy.home);lastHp=dummy.hp;}
  dummy.g.position.lerp(dummy.home,Math.min(1,dt*1.2));}
function dummyTick(){if(MODE!=='train'||!dummy||!enemies.includes(dummy))return;const d=lastHp-dummy.hp;
  if(d>0){dmgLog.push([performance.now(),d]);dealt+=d;lastHit=d;S.tot.dmg+=d;if(dealt>=5000)ach('train');}lastHp=dummy.hp;
  if(dummy.hp<dummy.hpMax*.3){dummy.hp=dummy.hpMax;lastHp=dummy.hp;}
  const now=performance.now();while(dmgLog.length&&now-dmgLog[0][0]>3000)dmgLog.shift();let sum=0;for(const x of dmgLog)sum+=x[1];const dps=Math.round(sum/3);bestDps=Math.max(bestDps,dps);
  $('#dps').innerHTML='<b>'+dps+'</b> DPS · last hit '+Math.round(lastHit)+' · best '+bestDps;}
function setFormTrain(i){if(i===hero.form)return;hero.setForm(i);setAccent(i);flash(.3);shock(P.pos,FORMS[i].color,6,.7);emit(P.pos.x,P.pos.y+1,P.pos.z,80,FORMS[i].color,{spread:8,life:.8,size:.5});updHud();
  document.querySelectorAll('#trainBar [data-f]').forEach(b=>b.classList.toggle('sel',+b.dataset.f===i));}

/* ---------- co-op: second player on the same keyboard ---------- */
let H2=null,p2Ring=null;
const P2={pos:new THREE.Vector3(),vel:new THREE.Vector3(),face:0,hp:100,ki:100,onGround:true,act:null,actT:0,combo:0,inv:0,down:0,flying:false,run:0};
function p2Start(){if(!H2){H2=makeHero();scene.add(H2.root);}
  if(!p2Ring){p2Ring=new THREE.Mesh(new THREE.RingGeometry(.55,.75,32),new THREE.MeshBasicMaterial({color:0xff9a2e,transparent:true,opacity:.9,side:THREE.DoubleSide,depthWrite:false}));p2Ring.rotation.x=-Math.PI/2;scene.add(p2Ring);}
  H2.root.visible=true;p2Ring.visible=true;H2.setForm(hero.form);Object.assign(P2,{hp:100,ki:100,act:null,actT:0,inv:1,down:0,flying:false,onGround:true});P2.vel.set(0,0,0);
  const x=P.pos.x+1.8,z=P.pos.z+1.2;P2.pos.set(x,groundAt(x,z,P.pos.y+2,true),z);P2.face=0;$('#p2hud').style.display='block';$('#p2tag').style.display='block';}
function p2Stop(){EXT.p2on=false;if(H2)H2.root.visible=false;if(p2Ring)p2Ring.visible=false;$('#p2hud').style.display='none';$('#p2tag').style.display='none';}
function hurtP2(d,from){if(NET.on&&NET.host){if(EXT.p2on&&P2.down<=0&&from)NET.send('hurt',{d:Math.round(d),x:+from.x.toFixed(1),y:+from.y.toFixed(1),z:+from.z.toFixed(1)});return;}
  if(!EXT.p2on||P2.inv>0||P2.down>0)return;P2.hp-=d;P2.inv=.5;sfx.hurt();shake=Math.max(shake,.2);
  if(from){const v=new THREE.Vector3().subVectors(P2.pos,from).setY(0).normalize();P2.vel.addScaledVector(v,8);}
  if(P2.hp<=0){P2.hp=0;P2.down=10;emit(P2.pos.x,P2.pos.y+1,P2.pos.z,40,0xff9a2e,{spread:6,life:.7,size:.5});toast('Player 2 is down','Back up in 10 seconds');}}
function p2Update(dt,t){
  const F=FORMS[hero.form];if(H2.form!==hero.form)H2.setForm(hero.form);
  P2.inv=Math.max(0,P2.inv-dt);const alive=P2.down<=0;
  if(!alive){P2.down-=dt;if(P2.down<=0){P2.down=0;P2.hp=60;P2.inv=2;shock(P2.pos,0xff9a2e,7,.7);toast('Player 2 is back!','');}}
  const ix=(keys.arrowright?1:0)-(keys.arrowleft?1:0),iz=(keys.arrowup?1:0)-(keys.arrowdown?1:0);
  const cy2=(typeof CY2==='function'?CY2():camYaw);const mv=new THREE.Vector3(-Math.sin(cy2)*iz+Math.cos(cy2)*ix,0,-Math.cos(cy2)*iz-Math.sin(cy2)*ix);if(mv.lengthSq()>1)mv.normalize();
  const charging=alive&&keys[',']&&!P2.act&&P2.onGround;
  if(alive&&!charging){const sp=F.speed*.95*EXT.upg.spd*(P2.act?.35:1);P2.vel.x+=(mv.x*sp-P2.vel.x)*(1-Math.exp(-dt*10));P2.vel.z+=(mv.z*sp-P2.vel.z)*(1-Math.exp(-dt*10));
    if(mv.lengthSq()>.01&&!P2.act)P2.face+=wrapA(Math.atan2(mv.x,mv.z)-P2.face)*(1-Math.exp(-dt*12));}
  else{P2.vel.x*=Math.exp(-dt*8);P2.vel.z*=Math.exp(-dt*8);}
  if(alive&&press.enter&&P2.onGround){P2.vel.y=8;P2.onGround=false;}
  P2.flying=alive&&!P2.onGround&&keys.enter;
  if(!P2.onGround){if(P2.flying){P2.vel.y+=(9-P2.vel.y)*(1-Math.exp(-dt*3));if(P2.pos.y>ROOF_Y-2){P2.pos.y=ROOF_Y-2;P2.vel.y=Math.min(0,P2.vel.y);}}else P2.vel.y-=22*dt;}
  const pw=F.power*EXT.upg.pow;
  if(alive&&press['.']&&(!P2.act||P2.actT>.13)){let best=null,bd=5;for(const e of enemies){const d=e.g.position.distanceTo(P2.pos);if(d<bd){bd=d;best=e;}}
    if(best)P2.face=Math.atan2(best.g.position.x-P2.pos.x,best.g.position.z-P2.pos.z);P2.combo=(P2.combo+1)%3;P2.act=P2.combo===2?'kick':P2.combo?'punchR':'punchL';P2.actT=0;
    const f=new THREE.Vector3(Math.sin(P2.face),0,Math.cos(P2.face));P2.vel.addScaledVector(f,3);sfx.punch();
    for(let i=enemies.length-1;i>=0;i--){const e=enemies[i];const dv=new THREE.Vector3().subVectors(e.g.position,P2.pos);dv.y-=.78;const d=dv.length();
      if(d<2.4+e.r*.5&&dv.normalize().dot(f)>.2){damageEnemy(e,(P2.combo===2?18:12)*pw,f,P2.combo===2?14:6);P2.ki=Math.min(100,P2.ki+6);sfx.hit();if(e.hp<=0)killEnemy(e,i);}}}
  if(alive&&press['/']&&(!P2.act||P2.actT>.18)&&P2.ki>=5){P2.ki-=5;let best=null,bd=40;for(const e of enemies){const d=e.g.position.distanceTo(P2.pos);if(d<bd){bd=d;best=e;}}
    if(best)P2.face=Math.atan2(best.g.position.x-P2.pos.x,best.g.position.z-P2.pos.z);P2.act='bolt';P2.actT=0;sfx.bolt();
    const f=new THREE.Vector3(Math.sin(P2.face),0,Math.cos(P2.face));const st=new THREE.Vector3(P2.pos.x,P2.pos.y+.95,P2.pos.z).addScaledVector(f,.7);
    const dir=best?new THREE.Vector3().subVectors(best.g.position,st).normalize():f;const col=F.color;
    const m=new THREE.Mesh(boltGeo,new THREE.MeshBasicMaterial({color:new THREE.Color(col).multiplyScalar(1.6)}));m.position.copy(st);scene.add(m);
    shots.push({m,vel:dir.multiplyScalar(34),own:'p',dmg:15*pw,life:1.6,col});}
  if(P2.act){P2.actT+=dt;if(P2.actT>=(P2.act==='kick'?.38:.3))P2.act=null;}
  if(charging){P2.ki=Math.min(100,P2.ki+38*dt);if(Math.random()<.8)emit(P2.pos.x+(Math.random()-.5)*1.4,.1+P2.pos.y,P2.pos.z+(Math.random()-.5)*1.4,2,0xff9a2e,{spread:.5,up:4,life:.8,size:.3});}
  else P2.ki=Math.min(100,P2.ki+2*dt);
  if(alive&&P2.hp<100&&P2.inv<=0)P2.hp=Math.min(100,P2.hp+.8*dt);
  const ox=P2.pos.x,oz=P2.pos.z,oy=P2.pos.y;P2.pos.addScaledVector(P2.vel,dt);
  const rr=Math.hypot(P2.pos.x,P2.pos.z),RB=WALL_R-1.2;if(rr>RB){P2.pos.x*=RB/rr;P2.pos.z*=RB/rr;}
  {const hd=Math.hypot(P2.pos.x-ox,P2.pos.z-oz),rise=terrainH(P2.pos.x,P2.pos.z)-P2.pos.y;if(rise>.6||(hd>1e-4&&rise>.04&&rise/hd>1.1)){P2.pos.x=ox;P2.pos.z=oz;}}
  pushOut(P2.pos,.32,Math.max(P2.pos.y,oy),true);
  let gM=-1e9;{const sp=P.pos;P.pos=P2.pos;try{gM=meshCollide(ox,oy,oz);}finally{P.pos=sp;}}
  const gy=Math.max(groundAt(P2.pos.x,P2.pos.z,Math.max(P2.pos.y,oy),true),gM);
  if(P2.pos.y<=gy){P2.pos.y=gy;P2.vel.y=Math.max(0,P2.vel.y);P2.onGround=true;}else if(P2.pos.y>gy+.05)P2.onGround=false;
  // pose
  const hsp=Math.hypot(P2.vel.x,P2.vel.z);let st='idle',p=0;
  if(!alive)st='limp';else if(P2.act)st=P2.act;else if(charging)st='charge';else if(!P2.onGround){st=P2.flying?'fly':'jump';p=Math.min(1,hsp/12);}else if(hsp>1.2){st='run';P2.run+=dt*hsp*1.25;p=P2.run;}
  H2.root.position.copy(P2.pos);
  if(!alive){H2.root.rotation.set(0,P2.face,0);H2.root.rotateZ(-Math.PI/2);H2.root.position.y+=.13;}
  else{H2.root.rotation.z=0;H2.root.rotation.x=0;H2.root.rotation.y+=wrapA(P2.face-H2.root.rotation.y)*(1-Math.exp(-dt*16));}
  H2.apply(pose(st,t,p),1-Math.exp(-dt*(st.startsWith('punch')||st==='kick'?28:14)));if(P2.onGround&&alive)H2.plant(P2.pos.y);
  H2.wind=Math.min(1,hsp/14+(P2.onGround?0:.35));H2.tick(dt,t,charging);H2.tailG.rotation.x=tailBase()+Math.min(1,hsp/12)*(hero.form<3?.9:.3)+Math.sin(t*5)*.06;
  H2.root.visible=!(P2.inv>0&&alive&&Math.floor(t*20)%2);
  p2Ring.position.set(P2.pos.x,P2.pos.y+.06,P2.pos.z);p2Ring.visible=alive;
  if(hero.form>0&&Math.random()<.3)emit(P2.pos.x+(Math.random()-.5),P2.pos.y+.2,P2.pos.z+(Math.random()-.5),1,F.color,{spread:.3,up:2.5,life:.9,size:.14});
  // enemy shots can hit player 2
  for(const s of shots){if(s.own!=='e'||s.life<=0||!alive)continue;if(s.m.position.distanceTo(new THREE.Vector3(P2.pos.x,P2.pos.y+.78,P2.pos.z))<.65){hurtP2(s.dmg,s.m.position);s.life=0;}}
  $('#p2fill').style.width=P2.hp+'%';
  _dp.set(P2.pos.x,P2.pos.y+2.1,P2.pos.z).project(camera);const tg=$('#p2tag');if(_dp.z<1&&alive&&!(typeof SPLIT!=='undefined'&&SPLIT.on)){tg.style.display='block';tg.style.left=((_dp.x*.5+.5)*innerWidth)+'px';tg.style.top=((-_dp.y*.5+.5)*innerHeight)+'px';}else tg.style.display='none';
}
