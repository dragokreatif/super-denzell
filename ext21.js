/* =====================================================================
   EXT21: save codes (move a slot between devices), emotes, shooting stars
   ===================================================================== */
function saveCode(){save();return 'SD1:'+btoa(unescape(encodeURIComponent(JSON.stringify(S))));}
function loadCode(t){
  t=(t||'').trim();if(t.indexOf('SD1:')!==0)throw new Error('That is not a Super Denzell code.');
  const j=JSON.parse(decodeURIComponent(escape(atob(t.slice(4)))));if(!j||typeof j!=='object'||!j.set)throw new Error('The code looks damaged.');
  return j;}
{const box=document.querySelector('#slotSheet .slBox');
 box.insertAdjacentHTML('beforeend','<div id="slCode"><button id="slExp">📤 Copy save code</button><button id="slImp">📥 Import code</button><textarea id="slTxt" placeholder="Paste a save code here" rows="3"></textarea><button id="slGo">Load into this slot</button><div id="slMsg"></div></div>');
 const tx=$('#slTxt'),go=$('#slGo'),msg=$('#slMsg');tx.style.display=go.style.display='none';
 const say=(m,ok)=>{msg.textContent=m;msg.style.color=ok?'#7dff9d':'#ff9a9a';};
 $('#slExp').onclick=async()=>{const c=saveCode();tx.style.display='block';go.style.display='none';tx.value=c;tx.select();
   let ok=false;try{await navigator.clipboard.writeText(c);ok=true;}catch(e){try{document.execCommand('copy');ok=true;}catch(e2){}}
   say(ok?'Copied! Paste it on your other device with Import.':'Select the text above and copy it.',ok);};
 $('#slImp').onclick=()=>{tx.style.display='block';go.style.display='block';tx.value='';tx.focus();say('Paste a code, then press Load. This replaces the slot you are playing.',true);};
 go.onclick=()=>{try{const j=loadCode(tx.value);localStorage.setItem(SLOTKEY(SLOT),JSON.stringify(j));try{sessionStorage.setItem('sd_picked','1');}catch(e){}say('Loaded! Restarting...',true);setTimeout(()=>location.reload(),500);}catch(e){say(e.message||'Could not read that code.',false);}};
 tx.addEventListener('pointerdown',e=>e.stopPropagation());}
/* emotes */
const LEMO=[['👋','wave'],['💃','dance'],['💪','flex'],['😂','laugh']];
LOB.emo=null;
{const bar=document.createElement('div');bar.id='lobEmo';bar.innerHTML=LEMO.map((e,i)=>`<button data-i="${i}">${e[0]}</button>`).join('');document.body.appendChild(bar);
 bar.addEventListener('pointerdown',e=>e.stopPropagation());
 bar.onclick=e=>{const b=e.target.closest('button');if(b)doEmote(+b.dataset.i);};
 addEventListener('keydown',e=>{if(state==='play'&&LOB.on&&!LOB.inRoom&&e.key>='1'&&e.key<='4'&&!e.ctrlKey&&!e.altKey&&!e.metaKey){}},true);
 const f=()=>{bar.style.display=(LOB.on&&!LOB.inRoom&&state==='play')?'flex':'none';requestAnimationFrame(f);};f();}
function doEmote(i){
  if(!LOB.on||!P||state!=='play')return;
  if(LOB.emo&&LOB.emo.s){hero.root.remove(LOB.emo.s);}
  const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.font='96px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(LEMO[i][0],64,70);
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthTest:false,fog:false}));sp.scale.set(1.6,1.6,1);sp.position.y=3.6;sp.renderOrder=20;hero.root.add(sp);
  LOB.emo={s:sp,t:0,i};
  tone&&tone('triangle',500+i*120,900+i*100,.25,.12);
  emit(P.pos.x,P.pos.y+1.5,P.pos.z,16,[0xffe14c,0xff7ab8,0x7ad0ff,0xfff3b0][i],{spread:3,up:3,life:1,size:.25});
  if(P.onGround&&i!==0){P.vel.y=i===1?9:i===2?6:7;P.onGround=false;}}
function emoTick(dt){const e=LOB.emo;if(!e)return;e.t+=dt;const k=e.t;
  e.s.position.y=3.6+Math.sin(k*5)*.12+Math.min(k,.3);e.s.material.opacity=k>2.2?Math.max(0,1-(k-2.2)/.5):1;
  if(e.i===1&&k<2){hero.root.rotation.y+=dt*9;}
  if(k>2.7){hero.root.remove(e.s);LOB.emo=null;}}
/* shooting stars (lobby, night) */
LOB.ss=[];
function shootTick(dt){
  if((LOB.nt||0)>.7&&Math.random()<dt*.18){const a=Math.random()*6.283,d=150+Math.random()*60,x=P.pos.x+Math.cos(a)*d,z=P.pos.z+Math.sin(a)*d;
    const m=new THREE.Mesh(new THREE.CylinderGeometry(.18,.02,16,5),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:1,fog:false}));
    m.position.set(x,150+Math.random()*60,z);m.rotation.set(0,0,0);const dir=new THREE.Vector3(-Math.cos(a+1.2),-.35,-Math.sin(a+1.2)).normalize();m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.clone().negate());
    scene.add(m);LOB.ss.push({m,dir,t:0});}
  for(let i=LOB.ss.length-1;i>=0;i--){const s=LOB.ss[i];s.t+=dt;s.m.position.addScaledVector(s.dir,dt*210);s.m.material.opacity=Math.max(0,1-s.t/1.4);
    if(s.t>1.4){scene.remove(s.m);s.m.geometry.dispose();s.m.material.dispose();LOB.ss.splice(i,1);}}}
{const xt=EXT.tick;EXT.tick=(dt,T)=>{xt(dt,T);if(LOB.on&&state==='play'&&!LOB.inRoom){emoTick(dt);shootTick(dt);}};}
{const ll=lobbyLeave;lobbyLeave=function(){for(const s of LOB.ss){scene.remove(s.m);}LOB.ss=[];if(LOB.emo){hero.root.remove(LOB.emo.s);LOB.emo=null;}ll();};}
if(window.__TEST)Object.assign(window._LOB,{doEmote,saveCode,loadCode});
