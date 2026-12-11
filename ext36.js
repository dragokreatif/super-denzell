/* EXT36: PHOTO MODE + SECRET CODES + REPLAY */
var PH={on:false,filter:0,frame:0,fov:0,hide:false,wasPaused:false,ui:null,yaw:0,pit:0,dist:6,tgt:new THREE.Vector3(),from:''};
const PHF=[['None',''],['Vivid','saturate(1.5) contrast(1.1)'],['Noir','grayscale(1) contrast(1.25)'],['Sunset','sepia(.45) saturate(1.5) hue-rotate(-15deg)'],['Retro','sepia(.7) contrast(.9) brightness(1.05)'],['Dreamy','saturate(1.3) brightness(1.12) blur(.6px)'],['Frost','hue-rotate(160deg) saturate(1.2) brightness(1.05)']];
const PHR=['No frame','Polaroid','Cinema','Anime panel'];
function phUI(){if(PH.ui)return;const d=document.createElement('div');d.id='phUI';
  d.innerHTML='<div id="phBar"><div class="phR"><b>Filter</b><span id="phF"></span></div><div class="phR"><b>Frame</b><span id="phR"></span></div><div class="phR"><b>Zoom</b><input type="range" id="phZ" min="-30" max="40" value="0"></div><div class="phR"><b>Height</b><input type="range" id="phH" min="-40" max="60" value="0"></div><div class="phR"><button id="phHide">👤 Hide fighter: OFF</button></div><div class="phR"><button id="phShot">📸 TAKE PHOTO</button><button id="phX">✖ Close</button></div></div><div id="phFlash"></div><div id="phPrev"><img><div><a id="phDl" download="super-denzell.png">⬇ Save</a><button id="phPc">Close</button></div></div>';
  document.body.appendChild(d);PH.ui=d;
  ['pointerdown','touchstart','mousedown'].forEach(ev=>$('#phBar').addEventListener(ev,e=>e.stopPropagation()));
  $('#phF').innerHTML=PHF.map((f,i)=>`<button data-i="${i}">${f[0]}</button>`).join('');$('#phR').innerHTML=PHR.map((f,i)=>`<button data-i="${i}">${f}</button>`).join('');
  $('#phF').onclick=e=>{const b=e.target.closest('button');if(!b)return;PH.filter=+b.dataset.i;phApply();};$('#phR').onclick=e=>{const b=e.target.closest('button');if(!b)return;PH.frame=+b.dataset.i;phApply();};
  $('#phZ').oninput=e=>{PH.zoom=+e.target.value;};$('#phH').oninput=e=>{PH.hgt=+e.target.value;};
  $('#phHide').onclick=()=>{PH.hide=!PH.hide;$('#phHide').textContent='👤 Hide fighter: '+(PH.hide?'ON':'OFF');};
  $('#phShot').onclick=phShot;$('#phDl').onclick=e=>{if(!(window.claude&&claude.use))return;e.preventDefault();o_save();};$('#phX').onclick=phClose;$('#phPc').onclick=()=>{$('#phPrev').style.display='none';};
  phApply();}
function o_save(){claude.use('downloads').then(d=>{if(!d){toast('Long-press the photo to save it','');return;}fetch(PH.url).then(r=>r.blob()).then(b=>d.save({filename:'super-denzell-'+Date.now()+'.png',data:b})).then(()=>toast('Photo saved!','')).catch(er=>{if(!er||er.code!=='declined')toast('Long-press the photo to save it','');});}).catch(()=>toast('Long-press the photo to save it',''));}
function phApply(){$('#phF').querySelectorAll('button').forEach(b=>b.classList.toggle('on',+b.dataset.i===PH.filter));$('#phR').querySelectorAll('button').forEach(b=>b.classList.toggle('on',+b.dataset.i===PH.frame));renderer.domElement.style.filter=PHF[PH.filter][1];}
function phOpen(from){if(PH.on)return;phUI();PH.on=true;PH.from=from||'';PH.zoom=0;PH.hgt=0;$('#phZ').value=0;$('#phH').value=0;PH.wasPaused=paused;paused=true;sheet(null);
  document.body.classList.add('photo');PH.ui.style.display='block';PH.hide=false;$('#phHide').textContent='👤 Hide fighter: OFF';phApply();}
function phClose(){if(!PH.on)return;PH.on=false;PH.ui.style.display='none';document.body.classList.remove('photo');renderer.domElement.style.filter='';hero.root.visible=true;
  if(PH.from==='pause'){paused=true;sheet('#pauseSheet');}else paused=PH.wasPaused;}
function phShot(){
  composer.render();const src=renderer.domElement,w=src.width,h=src.height,cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d');
  c.filter=PHF[PH.filter][1]||'none';c.drawImage(src,0,0);c.filter='none';
  const fr=PH.frame;
  if(fr===1){const o=document.createElement('canvas'),pad=Math.round(w*.04);o.width=w+pad*2;o.height=h+pad*2+Math.round(h*.1);const k=o.getContext('2d');k.fillStyle='#f6f2e8';k.fillRect(0,0,o.width,o.height);k.drawImage(cv,pad,pad);k.fillStyle='#444';k.font='italic '+Math.round(h*.05)+'px Georgia,serif';k.textAlign='center';k.fillText('Super Denzell · '+new Date().toLocaleDateString(),o.width/2,o.height-Math.round(h*.04));finish(o);return;}
  if(fr===2){const bh=Math.round(h*.12);c.fillStyle='#000';c.fillRect(0,0,w,bh);c.fillRect(0,h-bh,w,bh);c.fillStyle='rgba(255,255,255,.7)';c.font=Math.round(h*.035)+'px Rajdhani,sans-serif';c.fillText('SUPER DENZELL',w*.03,h-bh*.35);}
  if(fr===3){const b=Math.round(w*.018);c.lineWidth=b;c.strokeStyle='#111';c.strokeRect(b/2,b/2,w-b,h-b);c.lineWidth=b*.35;c.strokeStyle='#fff';c.strokeRect(b*1.1,b*1.1,w-b*2.2,h-b*2.2);
    c.fillStyle='#ffd24a';c.strokeStyle='#111';c.lineWidth=b*.5;c.font='900 '+Math.round(h*.09)+'px Teko,Impact,sans-serif';c.textAlign='left';c.strokeText('SUPER DENZELL!',w*.04,h*.13);c.fillText('SUPER DENZELL!',w*.04,h*.13);}
  finish(cv);
  function finish(o){const url=o.toDataURL('image/png');const fl=$('#phFlash');fl.style.opacity=1;setTimeout(()=>fl.style.opacity=0,120);try{tone('square',1200,900,.08,.08);}catch(e){}
    PH.url=url;$('#phPrev img').src=url;$('#phDl').href=url;$('#phPrev').style.display='flex';}}
/* ---------- replay ---------- */
var REP={buf:[],acc:0,on:false,i:0,spd:1,cam:0,ui:null,cls:null,revived:[],playing:true,t:0};
function repRecord(dt){REP.acc+=dt;if(REP.acc<.05)return;REP.acc=0;const f={h:[hero.root.position.x,hero.root.position.y,hero.root.position.z,hero.root.rotation.y],e:[]};
  for(const e of enemies)f.e.push([e.g,e.g.position.x,e.g.position.y,e.g.position.z,e.g.rotation.y]);REP.buf.push(f);if(REP.buf.length>300)REP.buf.shift();}
function repUI(){if(REP.ui)return;const d=document.createElement('div');d.id='repBar';
  d.innerHTML='<div id="repTop">🎬 REPLAY</div><div id="repRow"><button id="rpP">⏸</button><input type="range" id="rpS" min="0" max="100" value="0"><button id="rpC">🎥 Follow</button><button id="rpV">1×</button><button id="rpX">✖ Close</button></div>';document.body.appendChild(d);REP.ui=d;
  ['pointerdown','touchstart','mousedown'].forEach(ev=>d.addEventListener(ev,e=>e.stopPropagation()));
  $('#rpP').onclick=()=>{REP.playing=!REP.playing;$('#rpP').textContent=REP.playing?'⏸':'▶';};
  $('#rpS').oninput=e=>{REP.i=Math.round(+e.target.value/100*(REP.buf.length-1));REP.playing=false;$('#rpP').textContent='▶';};
  $('#rpC').onclick=()=>{REP.cam=(REP.cam+1)%4;$('#rpC').textContent='🎥 '+['Follow','Orbit','Side','Top'][REP.cam];};
  $('#rpV').onclick=()=>{REP.spd=REP.spd===1?.5:REP.spd===.5?2:1;$('#rpV').textContent=REP.spd+'×';};
  $('#rpX').onclick=repClose;}
function repOpen(from){if(REP.on||REP.buf.length<10){if(REP.buf.length<10)toast('Nothing to replay yet','Fight for a few seconds first');return;}
  repUI();REP.on=true;REP.from=from;REP.i=0;REP.playing=true;REP.t=0;REP.wasPaused=paused;REP.revived=[];
  for(const f of REP.buf)for(const r of f.e){const g=r[0];if(!g.parent&&!REP.revived.includes(g)){scene.add(g);REP.revived.push(g);}}
  paused=true;sheet(null);const ov=$('#over');REP.overOn=ov&&getComputedStyle(ov).display!=='none';if(ov)ov.style.visibility='hidden';
  document.body.classList.add('photo');REP.ui.style.display='block';$('#rpP').textContent='⏸';}
function repClose(){if(!REP.on)return;REP.on=false;REP.ui.style.display='none';document.body.classList.remove('photo');for(const g of REP.revived)if(!enemies.some(e=>e.g===g))scene.remove(g);REP.revived=[];
  const ov=$('#over');if(ov)ov.style.visibility='';if(REP.from==='pause'){paused=true;sheet('#pauseSheet');}else paused=REP.wasPaused;}
function repStep(dt){if(REP.playing){REP.t+=dt*REP.spd;while(REP.t>=.05){REP.t-=.05;REP.i++;}if(REP.i>=REP.buf.length-1){REP.i=REP.buf.length-1;REP.playing=false;$('#rpP').textContent='▶';}}
  const f=REP.buf[REP.i];if(!f)return;hero.root.position.set(f.h[0],f.h[1],f.h[2]);hero.root.rotation.y=f.h[3];hero.root.visible=true;
  for(const g of REP.revived)g.visible=false;for(const r of f.e){r[0].visible=true;r[0].position.set(r[1],r[2],r[3]);r[0].rotation.y=r[4];}
  $('#rpS').value=REP.i/Math.max(1,REP.buf.length-1)*100;}
/* camera override at render time */
var _rl=performance.now();
{const cr=composer.render.bind(composer);composer.render=function(){
  const _n=performance.now(),_d=Math.min(.05,(_n-_rl)/1000);_rl=_n;
  if(REP.on&&REP.buf.length){repStep(_d);const f=REP.buf[REP.i],hx=f.h[0],hy=f.h[1]+1.2,hz=f.h[2],T=performance.now()/1000;
    let cx,cy,cz;if(REP.cam===0){cx=hx-Math.sin(f.h[3])*7;cz=hz-Math.cos(f.h[3])*7;cy=hy+2.6;}else if(REP.cam===1){const a=T*.5;cx=hx+Math.cos(a)*9;cz=hz+Math.sin(a)*9;cy=hy+3;}else if(REP.cam===2){cx=hx+11;cz=hz;cy=hy+1.5;}else{cx=hx;cz=hz+.01;cy=hy+22;}
    camera.position.set(cx,cy,cz);camera.lookAt(hx,hy,hz);}
  else if(PH.on){const hx=P.pos.x,hy=P.pos.y+1.3+(PH.hgt||0)*.1,hz=P.pos.z,d=Math.max(1.5,6-(PH.zoom||0)*.12),cp=Math.cos(camPitch);
    camera.position.set(hx+Math.sin(camYaw)*cp*d*-1,hy+Math.sin(camPitch)*d,hz+Math.cos(camYaw)*cp*d*-1);camera.lookAt(hx,hy,hz);hero.root.visible=!PH.hide;}
  return cr.apply(null,arguments);};}
{const xt=EXT.tick;EXT.tick=(dt,T)=>{xt(dt,T);
  if(state==='play'&&!paused&&!REP.on&&!LOB.on&&!(typeof MOON!=='undefined'&&MOON.on)&&!PET.on)repRecord(dt);
};}
/* buttons: pause menu + game over */
{const ps=$('#pauseSheet').querySelector('div');const b1=document.createElement('button');b1.textContent='📷 Photo mode';b1.onclick=()=>phOpen('pause');const b2=document.createElement('button');b2.textContent='🎬 Replay';b2.onclick=()=>repOpen('pause');ps.insertBefore(b2,ps.children[1]);ps.insertBefore(b1,ps.children[1]);
  const orow=$('#over .row');const b3=document.createElement('button');b3.textContent='🎬 Replay';b3.onclick=()=>repOpen('over');orow.insertBefore(b3,orow.children[1]);
  const gb=document.createElement('button');gb.id='phLobby';gb.textContent='📷 Photo mode';gb.onclick=()=>{if(state==='title'||LOB.on)phOpen('free');};}
{const pw=EXT.tick;}
/* ---------- secret codes ---------- */
S.codes=S.codes||{};
const CODES={RAINBOW:['🌈 Rainbow world',1],SPARKLE:['✨ Sparkle trail',1],MOONJUMP:['🌙 Moon jump',1],RETRO:['👾 Retro pixels',1],CHAOSPLUS:['🎲 Chaos plus (rules every ~6s)',1],GEMS100:['💎 +100 gems (once)',0],DRAGO:['🐉 +50 gems (once)',0],FRIENDS:['🤝 +25 gems (once)',0]};
function codesSheet(msg){let h='<div class="fr"><input id="cdIn" placeholder="Enter secret code" maxlength="20" style="flex:1;min-width:0;padding:9px 12px;border-radius:10px;border:1px solid #fff5;background:#0007;color:#fff;font:700 18px Rajdhani,sans-serif;text-transform:uppercase"><button id="cdGo" style="width:auto;margin:0;padding:0 16px">GO</button></div>';
  if(msg)h+='<p class="fm" style="color:#ffe08a;font-weight:700">'+msg+'</p>';
  const act=Object.keys(S.codes).filter(k=>S.codes[k]&&CODES[k]&&CODES[k][1]);
  h+=act.length?act.map(k=>`<div class="fr"><b>${CODES[k][0]}</b><button class="cdOff" data-k="${k}" style="width:auto;margin:0;padding:0 12px">Turn off</button></div>`).join(''):'<p class="fm">No codes active. Find codes from friends — there are secrets hidden everywhere!</p>';
  if(typeof codeClues==='function')h+=codeClues();
  lobSheet('🔑 Secret codes',h);const go=()=>{const v=($('#cdIn').value||'').trim().toUpperCase();if(v)codeTry(v);};
  $('#cdGo').onclick=go;$('#cdIn').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')go();});$('#cdIn').addEventListener('keyup',e=>e.stopPropagation());
  document.querySelectorAll('.cdOff').forEach(b=>b.onclick=()=>{S.codes[b.dataset.k]=0;codeApply();save();codesSheet('Turned off');});}
function codeTry(v){const c=CODES[v];if(!c){codesSheet('Nope — that code does nothing.');return;}
  if(!c[1]){if(S.codes[v]){codesSheet('Already used!');return;}S.codes[v]=1;S.stones=(S.stones|0)+(v==='GEMS100'?100:v==='DRAGO'?50:25);save();try{tone('sine',600,1800,.4,.14);}catch(e){}codesSheet('🎉 '+c[0]);return;}
  S.codes[v]=S.codes[v]?0:1;codeApply();save();try{tone('sine',600,1800,.3,.12);}catch(e){}codesSheet(c[0]+(S.codes[v]?' ON':' OFF'));}
function codeApply(){const cv=renderer.domElement;if(!S.codes.RAINBOW&&!CHA.cur)cv.style.filter=PH.on?PHF[PH.filter][1]:'';if(!S.codes.MOONJUMP&&state==='play'&&!CHA.cur&&!(typeof MOON!=='undefined'&&MOON.on))GRAV=1;if(!S.codes.RETRO){cv.style.imageRendering='';pickQ();}else{cv.style.imageRendering='pixelated';setDpr(.3);}}
{const p=EXT.perf;EXT.perf=f=>{if(S.codes.RETRO){setDpr(.3);return;}if(p)p(f);};}
{const xt=EXT.tick;EXT.tick=(dt,T)=>{xt(dt,T);
  if(S.codes.RAINBOW&&!PH.on&&!(CHA.cur&&CHA.cur.e==='🪩'))renderer.domElement.style.filter='hue-rotate('+((T*45)%360)+'deg)';
  if(state==='play'&&!paused&&S.codes.SPARKLE&&(Math.abs(P.vel.x)+Math.abs(P.vel.z)>1||!P.onGround))emit(P.pos.x,P.pos.y+.2,P.pos.z,2,new THREE.Color().setHSL((T*.5)%1,1,.65).getHex(),{spread:.5,up:.8,life:.7,size:.22});
  if(S.codes.MOONJUMP&&state==='play'&&!CHA.cur&&!(typeof MOON!=='undefined'&&MOON.on))GRAV=.45;
  if(S.codes.CHAOSPLUS&&!CHA.cur&&CHA.next>8)CHA.next=CHA.t+6;};}
{const b=document.createElement('button');b.id='codeBtn';b.textContent='🔑 Codes';($('#mgrid')||$('#menu')).appendChild(b);b.onclick=()=>codesSheet();
 const b2=document.createElement('button');b2.id='photoTitleBtn';b2.textContent='📷 Photo mode';($('#mgrid')||$('#menu')).appendChild(b2);b2.onclick=()=>{if(state==='title')phOpen('free');};}
setTimeout(codeApply,1500);
if(window.__TEST)Object.assign(window._LOB,{PH,REP,phOpen,phClose,phShot,repOpen,repClose,codeTry,CODES});
