import os
D=os.path.dirname(os.path.abspath(__file__))
import re,sys
src=open(D+'/index.base.html',encoding='utf8').read()
def rep(old,new,count=1):
    global src
    n=src.count(old)
    if n!=count: sys.exit(f'PATCH FAIL ({n} matches, want {count}): {old[:80]!r}')
    src=src.replace(old,new)

# ---- logic patches ----

# ---- characters: Denzell and Adel ----
# ---- graphics + motion polish ----
rep("const KID=.946,LEG=.55","let DRESS=null;\nlet PARKH=null;\nlet GRAV=1;\nlet GLARE=1;\nconst KID=.946,LEG=.55")
rep("vis*=1-sky.material.uniforms.dim.value;","vis*=(1-sky.material.uniforms.dim.value)*GLARE;")
rep("}}else P.vel.y-=22*dt;}","}}else P.vel.y-=22*GRAV*dt;}")
rep("if(!P.onGround)P.vel.y-=22*dt;hero._charging","if(!P.onGround)P.vel.y-=22*GRAV*dt;hero._charging")
rep("function terrainH(x,z){if(!TH)","function terrainH(x,z){if(PARKH)return PARKH(x,z);if(!TH)")
rep("shots.push({m,vel:dir.multiplyScalar(34),own:'p',dmg:15*power(),life:1.6,col});\n}","shots.push({m,vel:dir.multiplyScalar(34),own:'p',dmg:15*power(),life:1.6,col});EXT.fire(start,f,col);\n}")
rep("const rt=new THREE.WebGLRenderTarget(16,16,{type:THREE.HalfFloatType});","const rt=new THREE.WebGLRenderTarget(16,16,{type:THREE.HalfFloatType,samples:2});")
rep("uAspect:{value:1},uExpo:{value:.92},uDesat:{value:0}}","uAspect:{value:1},uExpo:{value:.92},uDesat:{value:0},uShaft:{value:0}}")
rep("uniform float uSunVis,uT,uAspect,uExpo,uDesat;varying vec2 vUv;","uniform float uSunVis,uT,uAspect,uExpo,uDesat,uShaft;varying vec2 vUv;")
rep("   col=aces(col*uExpo);\n","   if(uShaft>.001&&uSunVis>.001){vec2 sdir=(uSun-uv)/16.;vec2 sp=uv+sdir*fract(sin(dot(uv,vec2(12.9898,78.233)))*43758.5453);float acc=0.,sw=1.;for(int i=0;i<16;i++){sp+=sdir;vec3 s3=texture2D(tDiffuse,sp).rgb;float b=max(max(s3.r,s3.g),s3.b);acc+=sw*smoothstep(1.,2.4,b);sw*=.93;}col+=vec3(1.,.72,.48)*acc*.03*uShaft*uSunVis;}\n   col=aces(col*uExpo);\n")
rep("if(shake>0){camera.position.x+=(Math.random()-.5)*shake*.3;camera.position.y+=(Math.random()-.5)*shake*.3;shake=Math.max(0,shake-dt*2.5);}","if(shake>0){shake=EXT.shake(dt,shake);}")
rep("e.g.rotation.y=Math.atan2(flat.x,flat.z);","e.g.rotation.y+=wrapA(Math.atan2(flat.x,flat.z)-e.g.rotation.y)*(1-Math.exp(-dt*7));")
rep("    if(fps<42&&curDPR>.8){curDPR=Math.max(.8,curDPR-.2);renderer.setPixelRatio(curDPR);resize();}\n    else if(fps>57&&curDPR<DPR){curDPR=Math.min(DPR,curDPR+.1);renderer.setPixelRatio(curDPR);resize();}}","    EXT.perf(fps,rawDt);}")

rep("const KID=.946,LEG=.55","const CHARS={denzell:{id:'denzell',name:'Denzell',spd:1,pow:1,adel:false},adel:{id:'adel',name:'Adel',spd:1.1,pow:.95,adel:true},custom:{id:'custom',name:'Friend',spd:1,pow:1,adel:false}};\nconst KID=.946,LEG=.55")
rep("  H.setForm(0);\n  return H;\n}","  H.setForm(0);H.ch=look.id||'denzell';H.ad=AD;DRESS&&DRESS(H);\n  return H;\n}")
rep("function makeHero(){\n","function makeHero(look){look=look||{};const AD=!!look.adel;\n")
rep("const skin=new THREE.MeshPhysicalMaterial({color:0x7a472b,","const skin=new THREE.MeshPhysicalMaterial({color:AD?0xd29a70:0x7a472b,")
rep("({color:0x1d3646,roughness:.9,","({color:AD?0xe8b722:0x1d3646,roughness:.9,")
rep("({color:0x141c26,roughness:.92,","({color:AD?0x2c3858:0x141c26,roughness:.92,")
rep("sash=std(0xb0a693,.85)","sash=std(AD?0xf3dd8a:0xb0a693,.85)")
rep("const wrapM=new THREE.MeshStandardMaterial({color:0xa49b8c,roughness:.9,map:bandTex,bumpMap:bandTex,bumpScale:.006});","const wrapM=AD?new THREE.MeshStandardMaterial({color:0xe8b722,roughness:.9,map:fab,bumpMap:fab,bumpScale:.003}):new THREE.MeshStandardMaterial({color:0xa49b8c,roughness:.9,map:bandTex,bumpMap:bandTex,bumpScale:.006});const legWrapM=AD?std(0xf4f1ea,.9):wrapM;")
rep("M(taper(.051,.047,.12,22),wrapM,kn,0,-.34,0);","M(taper(.051,.047,.12,22),legWrapM,kn,0,-.34,0);")
rep("tail2.rotation.z=.4;","tail2.rotation.z=.4;\n  if(AD){skirt.visible=false;belt.visible=false;knot.visible=false;tail1.visible=false;tail2.visible=false;spine.children.forEach(c=>{if(c.geometry&&c.geometry.type==='TubeGeometry')c.visible=false;});}")
rep("x.fillText('D',128,140);","x.fillText(AD?'A':'D',128,140);")
rep("const tuft=G(head,0,.24,0);tuft.visible=false;","const tuft=G(head,0,.24,0);tuft.visible=false;\n  if(AD){const back=M(taper(.1,.082,.3,24),hairM,head,0,.035,-.062);back.scale.set(1,1,.62);for(const s of[-1,1]){const lock=M(cap(.03,.2),hairM,head,s*.1,-.01,.012);lock.rotation.z=s*.06;lock.scale.set(.85,1,.8);}}")
rep("M(new THREE.SphereGeometry(.035,14,10),hairM,tie);","if(AD){hb.visible=false;hk.visible=false;bandTails.forEach(m=>m.visible=false);}\n  M(new THREE.SphereGeometry(.035,14,10),hairM,tie);")
rep("const L=arm(1),R=arm(-1);","const L=arm(1),R=arm(-1);\n  if(AD){const silver=std(0xe4e4ea,.18,.95);for(const yy of[-.19,-.215]){const br=M(new THREE.TorusGeometry(.043,.0042,8,24),silver,L.el,0,yy,0);br.rotation.x=Math.PI/2;br.castShadow=false;}}")
rep("root.scale.setScalar(KID);head.scale.setScalar(1.32);","const KS=KID*(AD?.95:1);root.scale.setScalar(KS);head.scale.setScalar(AD?1.36:1.32);")
rep("const sole=Math.min(a,b)-.058*KID;","const sole=Math.min(a,b)-.058*KS;")
rep("gi.color.set(i===3?0x1b1530:0x1d3646);","gi.color.set(AD?(i===3?0x6a46b8:0xe8b722):(i===3?0x1b1530:0x1d3646));")
rep("const hero=makeHero();scene.add(hero.root);","let hero=makeHero((()=>{try{const c=JSON.parse(localStorage.getItem('superDenzell_save_v1'+((+localStorage.getItem('sd_slot')||1)>1?'_s'+(+localStorage.getItem('sd_slot')):''))||'{}').char;return CHARS[c]||CHARS.denzell;}catch(e){return CHARS.denzell;}})());scene.add(hero.root);")
rep("hurtPlayer(9+wave*.5,ep);","hurtPlayer(9+wave*.5,ep);") if False else None
rep('cap:"Time stops. Only Denzell moves."','get cap(){return "Time stops. Only "+CH.name+" moves.";}')
rep('cap:"Every form. One power. The true Super Denzell."','get cap(){return "Every form. One power. The true Super "+CH.name+".";}')
rep("<h1>SUPER DENZELL</h1>","<h1 id=\"gameTitle\">SUPER DENZELL</h1>")
rep("if(P.hp<=0){P.hp=0;gameOver();}","if(P.hp<=0){P.hp=0;if(!EXT.netKO())gameOver();}")
rep("e.hp-=85*power()*dt;","EXT.beamHit(e,85*power()*dt);")
rep("g.connect(AC.destination);","g.connect(EXT.sfxBus());")
rep("// slower rage gainP.inv=.5;sfx.hurt();shake=Math.max(shake,.4);","P.inv=.5;sfx.hurt();shake=Math.max(shake,.4);EXT.onHurt(d);")
rep("function killEnemy(e,i){\n","function killEnemy(e,i){\n  EXT.onKill(e);\n")
rep("function spawnWave(){\n  wave++;const n=2+wave;","function spawnWave0(){\n  wave++;const n=2+wave;")
rep("function damageEnemy(e,d,dir,kb=6){\n","function damageEnemy(e,d,dir,kb=6){\n  EXT.hit(e,d);\n")
rep("function power(){return FORMS[hero.form].power*(1+P.rage/200);}","function power(){return FORMS[hero.form].power*(1+P.rage/200)*EXT.upg.pow;}")
rep("function nearestEnemy(maxD=30){let best=null,bd=maxD;","function nearestEnemy(maxD=30){if(EXT.lock&&enemies.includes(EXT.lock))return EXT.lock;let best=null,bd=maxD;")
rep("const sp=F.speed*(P.act&&!locked?.35:1)*(inWater?.6:1);","const sp=F.speed*(P.act&&!locked?.35:1)*(inWater?.6:1)*EXT.upg.spd;")
rep("P.ki=Math.min(100,P.ki+1.5*dt);","P.ki=Math.min(100,P.ki+1.5*dt*EXT.upg.kiR);")
rep("P.ki=Math.min(100,P.ki+38*dt);","P.ki=Math.min(100,P.ki+38*dt*EXT.upg.kiR);")
rep("P.hp=Math.min(100,P.hp+15*dt);","P.hp=Math.min(100,P.hp+15*dt*EXT.upg.heal);")
rep("['beamWind','beam','transform','hurt']","['beamWind','beam','transform','hurt','spirit','dash']")
rep("transform:1.6};","transform:1.6,special:.5,dash:.22};")
rep("else if(P.act==='down'){}","else if(P.act==='down'||P.act==='spirit'){}")
rep("if(P.act&&P.act!=='transform')st=P.act;","if(P.act&&P.act!=='transform')st=EXT.poseOf(P.act);")
rep("let ix=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+touchMove.x;","let ix=(keys.d||(!EXT.p2on&&keys.arrowright)?1:0)-(keys.a||(!EXT.p2on&&keys.arrowleft)?1:0)+touchMove.x;")
rep("let iz=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0)-touchMove.y;","let iz=(keys.w||(!EXT.p2on&&keys.arrowup)?1:0)-(keys.s||(!EXT.p2on&&keys.arrowdown)?1:0)-touchMove.y;")
rep("if(keys.q)camYaw+=dt*2;if(keys.e)camYaw-=dt*2;","if(keys.q)camYaw+=dt*2;if(keys.e)camYaw-=dt*2;EXT.cam(dt);")
rep("v2.subVectors(P.pos,ep);v2.y+=.83;const dist=v2.length();","const _tg=EXT.target(ep,e);v2.subVectors(_tg,ep);v2.y+=.83;const dist=v2.length();")
rep("Math.sin(t*1.3+e.seed)*.8+P.pos.y-ep.y)*2;","Math.sin(t*1.3+e.seed)*.8+EXT.tg.y-ep.y)*2;")
rep("if(state!=='play')want.multiplyScalar(.2);","if(e.stay)want.set(0,0,0);else if(state!=='play')want.multiplyScalar(.2);")
rep("e.cd-=dt;e.hitCd-=dt;","e.cd-=dt;e.hitCd-=dt;if(EXT.bossAI(e,dt,t,dist,dirTo,ep))continue;")
rep("hurtPlayer(9+wave*.5,ep);","EXT.hurtTgt(9+wave*.5,ep,e);")
rep("!los(ep,v1.set(P.pos.x,P.pos.y+.8,P.pos.z))","!los(ep,v1.set(EXT.tg.x,EXT.tg.y+.8,EXT.tg.z))")
rep("const tgt=new THREE.Vector3(P.pos.x,P.pos.y+1.11,P.pos.z);","const tgt=EXT.camT();")
rep("const cd=camDist+(beamMesh?1.5:0)+","const cd=camDist+EXT.camX()+(beamMesh?1.5:0)+")
rep("if(state==='play'&&enemies.length===0){waveDelay-=dt;if(waveDelay<=0){if(wave>0)P.hp=Math.min(100,P.hp+20);spawnWave();waveDelay=2.5;}}","if(state==='play')EXT.waveTick(dt);")
rep("const rawDt=clock.getDelta();let dt=Math.min(rawDt,.05);","const rawDt=clock.getDelta();let dt=EXT.sdt(rawDt);EXT.rdt=rawDt;")
rep("dt*=timeScale;T+=dt;","dt*=timeScale*EXT.tsMul();T+=dt;")
rep("  updParticles(dt);\n  for(let i=fx.length-1;","  updParticles(dt);EXT.tick(dt,T);\n  for(let i=fx.length-1;")
rep("$('#touch').classList.toggle('on',isTouch);updHud();","$('#touch').classList.toggle('on',isTouch);updHud();EXT.begin();")
rep("function toTitle(){\n  clearWorld();","function toTitle(){\n  clearWorld();EXT.end();")
rep(".join('');\n}\nfunction updateDeath",".join('');EXT.onOver();\n}\nfunction updateDeath")
rep("$('#hudWave').textContent='WAVE '+wave;","$('#hudWave').textContent=EXT.waveLabel();")
rep("$('#menu').style.visibility=(id==='#formsSheet'||id==='#ctrlSheet')?'hidden':'visible';","$('#menu').style.visibility=(id&&id!=='#pauseSheet'&&id!=='#over')?'hidden':'visible';")
rep("const sheets=['#formsSheet','#ctrlSheet','#pauseSheet','#over'];","const sheets=['#formsSheet','#ctrlSheet','#pauseSheet','#over','#netSheet','#modeSheet','#upSheet','#achSheet','#setSheet','#wardSheet','#petMore','#petBook','#stoneSheet','#questSheet'];")
rep("function togglePause(){if(state!=='play')return;","function togglePause(){if(state!=='play'||EXT.storyOn)return;")
rep("$('#formDesc').textContent=FORMS[i].desc;","$('#formDesc').innerHTML=EXT.formInfo(i);")
rep("const a=t*.15,r=3.1;","const a=t*.15+EXT.spin,r=3.1;")
rep("if(k===' '||k.startsWith('arrow'))e.preventDefault();","if(k===' '||k.startsWith('arrow')||k==='tab'||k==='/'||(k==='enter'&&state==='play'))e.preventDefault();")
rep("const map={bPunch:'j',bBolt:'k',bBeam:'l',bJump:' ',bCharge:'c',bHeal:'h'};","const map={bPunch:'j',bBolt:'k',bBeam:'l',bJump:' ',bCharge:'c',bHeal:'h',bSpecial:'u',bSpirit:'b',bDash:'shift',bLock:'tab'};")
rep("const SUN_I=2.5,HEMI_I=.28;","let SUN_I=2.5,HEMI_I=.28;")
rep("const PN=2600;","const PN=4200;")
# sky shader: themeable colours
rep("uniform float dim;uniform vec3 tint;","uniform float dim;uniform vec3 tint;uniform vec3 uTop,uMid,uHor,uSunC,uCloudD;uniform float uStar;")
rep("vec3 top=vec3(.012,.016,.06),mid=vec3(.13,.05,.16),hor=vec3(.85,.32,.16);","vec3 top=uTop,mid=uMid,hor=uHor;")
rep("c+=vec3(1.,.55,.28)*pow(s,8.)*.45+vec3(1.,.7,.45)*pow(s,60.)*1.6;","c+=uSunC*pow(s,8.)*.45+uSunC*vec3(1.,1.27,1.6)*pow(s,60.)*1.6;")
rep("vec3 cc=mix(vec3(.16,.06,.12),vec3(1.,.5,.28),lit);cc+=vec3(1.,.75,.5)*pow(s,24.)*.8;","vec3 cc=mix(uCloudD,uSunC,lit);cc+=uSunC*vec3(1.,1.36,1.8)*pow(s,24.)*.8;")
rep("float st=step(.9975,h(q))*smoothstep(.3,.65,y);","float st=step(.9975,h(q))*smoothstep(.3,.65,y)*uStar;")
rep("tint:{value:new THREE.Color(1,1,1)}},","tint:{value:new THREE.Color(1,1,1)},uTop:{value:new THREE.Color(.012,.016,.06)},uMid:{value:new THREE.Color(.13,.05,.16)},uHor:{value:new THREE.Color(.85,.32,.16)},uSunC:{value:new THREE.Color(1,.55,.28)},uCloudD:{value:new THREE.Color(.16,.06,.12)},uStar:{value:1}},")

rep("const H={root,hips,spine,neck,head,L,R,LL,RL,tailG,","const H={mt:{hairM,gi,pants,shoeM,soleM,sash,wrapM,bandM,skin,skirt,belt,knot,tail1,tail2,hb,hk,tuft,std,taper,cap},root,hips,spine,neck,head,L,R,LL,RL,tailG,")
# ---- sub-stepped movement: fast forms no longer tunnel through rocks/mountains ----
rep("""    const ix=P.vel.x*dt,iz=P.vel.z*dt;
    P.pos.addScaledVector(P.vel,dt);""","""    const NS=Math.min(10,Math.max(1,Math.ceil(Math.hypot(P.vel.x,P.vel.y,P.vel.z)*dt/.22)));
    for(let si=0;si<NS;si++){
    const sdt=dt/NS,ox=P.pos.x,oz=P.pos.z,oy=P.pos.y;
    const ix=P.vel.x*sdt,iz=P.vel.z*sdt;
    P.pos.addScaledVector(P.vel,sdt);""")
rep("""      if(canGrab&&want>.02&&got<want*.5)tryClimb(pushDir);}
  }
  P.climbT=""","""      if(canGrab&&want>.02&&got<want*.5)tryClimb(pushDir);}
    if(P.climb||P.mantle>0)break;}
  }
  P.climbT=""")
rep('<div class="sub">8 FORMS · ONE FIGHTER</div>','<div class="sub">10 FORMS · 3 FIGHTERS</div>')
rep("<h2>The 8 forms</h2>","<h2>The 10 forms</h2>")
rep("[0xffffff,0xffffff,.35]][i];","[0xffffff,0xffffff,.35],[0x1a1458,0x7a6bff,.65],[0xfff4c8,0xffd84a,.6]][i];")
rep(""" {name:'True Super Denzell 5',sub:'True',tag:'TRUE FORM',color:0xf4f0ff,power:10,speed:20,drain:0,desc:'Every form at once. A rainbow aura that never stops changing. The real final form.'}""",""" {name:'True Super Denzell 5',sub:'True',tag:'TRUE FORM',color:0xf4f0ff,power:10,speed:20,drain:0,desc:'Every form at once. A rainbow aura that never stops changing. The true form, but not the last one.'},
 {name:'Cosmic Denzell',sub:'Cosmic',tag:'COSMIC FORM',color:0x7a6bff,power:13,speed:22,drain:0,desc:'Starlight pours out of him. Unlocks when True is upgraded to Lv 3 in the Stones shop.'},
 {name:'Infinity Denzell',sub:'Infinity',tag:'INFINITY FORM',color:0xffd84a,power:17,speed:25,drain:0,desc:'Golden light with no end. Unlocks when Cosmic is upgraded to Lv 3 in the Stones shop.'}""")
rep("const KS=KID*(AD?.95:1);","const KS=KID*(AD?.807:1);")
# ---- HTML ----
rep('''    <button class="main" id="startBtn">Start battle</button>
    <div class="row"><button id="formsBtn">Forms</button><button id="ctrlBtn">Controls</button><button class="fsBtn">Fullscreen</button></div>''',
'''    <button class="main" id="startBtn">Start battle</button>
    <div class="row s" id="charRow"><button data-c="denzell">Denzell</button><button data-c="adel">Adel</button></div>
    <button id="netBtn">Play online with a friend</button>
    <div class="row s"><button id="modeBtn">Mode</button><button id="upBtn">Upgrades</button><button id="achBtn">Awards</button><button id="setBtn">Settings</button></div>
    <div class="row s"><button id="wardBtn">Wardrobe</button><button id="formsBtn">Forms</button><button id="ctrlBtn">Controls</button><button class="fsBtn">Fullscreen</button></div>''')
rep('<tr><td>Rage bar</td>','''<tr><td>U</td><td>Special move. It changes with your form (4 different ones)</td></tr>
    <tr><td>B (hold)</td><td>Spirit Bomb: hold to charge, let go to throw</td></tr>
    <tr><td>Shift</td><td>Dash. Dash right before a hit lands for a PERFECT DODGE</td></tr>
    <tr><td>Tab / F</td><td>Lock on to an enemy. Press again to switch target</td></tr>
    <tr><td>M</td><td>Music on / off</td></tr>
    <tr><td>Player 2</td><td>Arrows move · Enter fly · . punch · / bolt · , charge</td></tr>
    <tr><td>Rage bar</td>''')
rep('<div id="hint">RAGE FULL — GO SUPER!</div>','''<div id="hint">RAGE FULL — GO SUPER!</div>
    <div id="p2hud" class="xhud" style="display:none"><div class="bar" id="p2bar"><i id="p2fill"></i><span>P2</span></div></div>
    <div id="rhud" class="xhud" style="display:none"></div>
    <div id="moves" class="xhud"><span id="mvS">U SPECIAL</span><span id="mvB">B SPIRIT</span><span id="mvD">SHIFT DASH</span><span>TAB LOCK</span></div>''')
rep('<button id="bHeal">HEAL</button>','''<button id="bHeal">HEAL</button>
      <button id="bSpecial">SPECIAL</button><button id="bDash">DASH</button><button id="bSpirit">SPIRIT</button><button id="bLock">LOCK</button>
      <button class="big pbt" id="bPat">PAT</button><button class="big pbt" id="bFeed">FEED</button><button class="big pbt" id="bBall">BALL</button>''')
rep('<div id="moves" class="xhud">','<div id="petHint" class="xhud">R  PAT · G  FEED · V  BALL · Z  CALL · X  TRICK</div><div id="moves" class="xhud">')
rep('<button class="main" id="resumeBtn">Resume</button>','<button class="main" id="resumeBtn">Resume</button><button id="pauseUp">Upgrades</button><button id="pauseSet">Settings</button>')
rep('<button class="main" id="retryBtn">Fight again</button>','<button class="main" id="retryBtn">Fight again</button><button id="keepBtn" style="display:none">Keep fighting</button><button id="overUp">Upgrades</button>')
extra_html='''
<div id="toast"></div>
<div id="story"><div class="in"><small id="stTag">STORY</small><p id="stTxt"></p><button class="main" id="stNext">Next</button></div></div>
<div id="bossBar" class="xhud"><b id="bbName">WARDEN</b><div><i id="bbFill"></i><u class="p1"></u><u class="p2"></u></div></div>
<div id="mvName" class="xhud"></div><div id="lockMark" class="xhud"></div><div id="p2tag" class="xhud" style="display:none">P2</div>
<div id="dps" class="xhud">0 DPS</div><div id="trainBar" class="xhud"></div>
<div id="editBar"><span>Drag the buttons where you like</span><button id="editDone" class="main" style="min-width:0">Done</button></div>
<div class="sheet" id="wardSheet"><h2>Wardrobe</h2><div id="wardList"></div><div style="display:flex;gap:10px;margin-top:12px"><button id="wardRand" style="min-width:0">Surprise me</button><button id="wardReset" style="min-width:0">Reset</button><button class="main" id="wardClose" style="min-width:0">Done</button></div></div>
<div class="sheet" id="netSheet"><h2>Play online</h2><div id="netStatus" class="note" style="text-align:left;margin:0 0 10px"></div><div id="netCode" class="netcode"></div><div id="netList" class="note" style="text-align:center;margin:0 0 10px"></div>
  <div style="margin:0 0 10px;display:flex;gap:8px;align-items:center"><label for="netNick" class="note" style="margin:0">Nickname</label><input id="netNick" maxlength="14" placeholder="Your nickname" autocomplete="off" style="flex:1;min-width:0"></div>
  <div style="margin:0 0 10px"><button id="netPK" style="min-width:0;width:100%">Game: Fight</button></div>
  <div class="netrow"><button class="main" id="netHost" style="min-width:0">Host a game</button><input id="netIn" maxlength="4" placeholder="CODE" autocomplete="off" autocapitalize="characters"><button id="netJoin">Join</button></div>
  <div style="margin-top:10px"><button id="netTest" style="min-width:0;width:100%">Test my connection</button><div id="netTestOut" class="note" style="text-align:left;margin:8px 0 0;white-space:pre-line"></div></div>
  <div style="display:flex;gap:10px;margin-top:12px"><button class="main" id="netGo" style="min-width:0;display:none">Start</button><button id="netBack">Back</button></div></div>
<div class="sheet" id="modeSheet"><h2>Choose a mode</h2><div class="modes" id="modeList"></div><div id="stageRow"><div class="lbl">Stage</div><div class="chips" id="stageChips"></div></div><div id="modeBest" class="note" style="text-align:left"></div>
  <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px"><button class="main" id="modeGo" style="min-width:0">Start</button><button id="modeBack">Back</button></div></div>
<div class="sheet" id="upSheet"><h2>Upgrades <small id="ptsTxt"></small></h2><div class="note" style="text-align:left;margin:0 0 8px">Earn points by clearing waves (+1) and defeating Wardens (+3).</div><div id="upList"></div><button id="upBack" style="margin-top:10px">Back</button></div>
<div class="sheet" id="achSheet"><h2>Awards</h2><div id="statTxt" class="note" style="text-align:left"></div><div id="achList"></div><button id="achBack" style="margin-top:10px">Back</button></div>
<div class="sheet" id="setSheet"><h2>Settings</h2>
  <label class="sl">Music<input type="range" id="sMus" min="0" max="1" step=".05"></label>
  <label class="sl">Sound effects<input type="range" id="sSfx" min="0" max="1" step=".05"></label>
  <label class="sl">Touch button size<input type="range" id="sTs" min=".7" max="1.5" step=".05"></label>
  <button id="gfxBtn" style="margin:2px 0 8px"></button>
  <div id="instRow" style="display:none;margin:0 0 8px"><button id="instBtn" style="min-width:0;width:100%">Install the game as an app</button><div id="instNote" class="note" style="text-align:left;margin:6px 0 0"></div></div>
  <div style="display:flex;gap:10px;flex-wrap:wrap;margin:10px 0"><button id="editLay">Move touch buttons</button><button id="resetLay">Reset buttons</button><button id="resetAll">Reset all progress</button></div>
  <button id="setBack">Back</button></div>
'''
rep('<div id="loading">LOADING</div>',extra_html+'<div id="loading">LOADING</div>')

# ---- transform v2 hooks ----
rep("function damageEnemy(e,d,dir,kb=6){\n  EXT.hit(e,d);","function damageEnemy(e,d,dir,kb=6){d=XF.dmg(e,d);\n  EXT.hit(e,d);")
rep("e.hp-=d;e.flash=.12;e.kv.addScaledVector(dir,kb/(e.type==='boss'?4:1));","e.hp-=d;e.flash=.12;XF.onHit(e,d);e.kv.addScaledVector(dir,kb/(e.type==='boss'?4:1));")
rep("if(P.inv>0||state!=='play')return;P.hp-=d;","if(P.inv>0||state!=='play')return;d=XF.taken(d);if(d<=0)return;P.hp-=d;")
rep("if(P.hp<=0){P.hp=0;if(!EXT.netKO())gameOver();}\n  else if(P.rage>=100&&hero.form<FORMS.length-1&&!cine){showBanner('RAGE!','FULL RAGE',1.2);startCine(hero.form+1,'play');}","if(P.hp<=0&&XF.lastStand()){}\n  else if(P.hp<=0){P.hp=0;if(!EXT.netKO())gameOver();}\n  else if(P.rage>=100&&hero.form<FORMS.length-1&&!cine){XF.ready();}")
rep("(1+P.rage/200)*EXT.upg.pow;}","(1+P.rage/200)*EXT.upg.pow*XF.pm();}")
rep("*(inWater?.6:1)*EXT.upg.spd;","*(inWater?.6:1)*EXT.upg.spd*XF.spd();")
rep("if(press.t)transform();","if(press.t)XF.tPress();")
rep("scene.remove(e.g);enemies.splice(i,1);kills++;","XF.drop(e);scene.remove(e.g);enemies.splice(i,1);kills++;")
rep("showBanner(FORMS[nf].name.toUpperCase(),FORMS[nf].tag,2);updHud();","showBanner(FORMS[nf].name.toUpperCase(),FORMS[nf].tag,2);XF.after(nf);updHud();")

# ---- CSS ----
css=open(D+'/ext.css',encoding='utf8').read()
rep('</style>',css+'\n</style>')

# ---- JS ----
head_tags='<link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#0a1020"><link rel="apple-touch-icon" href="icons/apple-touch-icon.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Super Denzell">'
src=src.replace('</head>',head_tags+'</head>',1)
js=''.join(open(D+f'/ext{i}.js',encoding='utf8').read()+'\n' for i in (1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41))
js+="document.body.classList.toggle('touchui',isTouch);\n"
rep("$('#loading').remove();\nstate='title';",js+"$('#loading').remove();\nstate='title';")
src=src.replace('</body>','<script type="text/plain" id="trystSrc">'+open(D+'/vendor/trystero-torrent.min.js',encoding='utf8').read()+'</script></body>',1)
open(D+'/index.html','w',encoding='utf8').write(src)

# test copy
t=src.replace('https://cdn.jsdelivr.net/npm/three@0.147.0/','node_modules/three/')
t=t.replace("scene.add(hero.root);\n\nfunction pose(","scene.add(hero.root);window._T=THREE;Object.defineProperty(window,'_hero',{get:()=>hero});\n\nfunction pose(",1)
t=t.replace("const P={pos:new THREE.Vector3()","window._G=()=>({P,colliders,terrainH,enemies,groundAt,solids,shots});const P={pos:new THREE.Vector3()",1)
t=t.replace("<script>\n{","<script>window.__TEST=1;</script>\n<script>\n{",1)
open(D+'/test.html','w',encoding='utf8').write(t)
print('built',len(src))
