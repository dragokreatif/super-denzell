/* EXT31: lobby extras - ring race, balloon ride, daily quests, achievement wall, home plot, buddy, stargazing, secret grotto */
const LX={g:null};
function lxSpot(seed,a0,a1,pad,R){const r=mulb(seed);for(let t=0;t<400;t++){const p=bSpot(r,a0,a1,pad);if(p&&aniOk({water:false,R:R||1},p[0],p[1]))return p;}return null;}
function lxPost(g,x,z,label,col,h){const y=lobbyH(x,z),m=new THREE.MeshStandardMaterial({color:0x7a5230,roughness:.9}),G=new THREE.Group();G.position.set(x,y,z);
  const p=new THREE.Mesh(new THREE.CylinderGeometry(.08,.1,h||2.4,6),m);p.position.y=(h||2.4)/2;G.add(p);
  const lb=lobbyLabel(label,'',col||0xffd84c);lb.scale.set(4,1.5,1);lb.position.y=(h||2.4)+1.1;G.add(lb);g.add(G);colliders.push({x,z,r:.18,rt:.18,top:y+(h||2.4),mesh:false});return G;}
function dqGet(){const d=new Date().toISOString().slice(0,10);if(!S.dq||S.dq.d!==d)S.dq={d,fish:0,trh:0,race:0,c:[]};return S.dq;}
/* ---- ring race ---- */
const RR={rings:[],run:false,idx:0,t:0,chip:null};
function raceBuild(g){
  const c=lxSpot(1201,70,120,6,3);if(!c)return;const [cx,cz]=c;RR.cx=cx;RR.cz=cz;lxPost(g,cx,cz,'🏁 Ring Race','',2.4);
  laAdd({x:cx,z:cz,r:3,label:()=>RR.run?'🏁 Racing…':'🏁 Start race (best '+(S.race?S.race.toFixed(1)+'s':'—')+')',show:()=>!RR.run,fn:raceStart});
  const gm=new THREE.MeshStandardMaterial({color:0xffd84a,emissive:0xffaa00,emissiveIntensity:1.4,roughness:.3,transparent:true,opacity:.95});
  for(let i=0;i<10;i++){const a=i/10*6.283+.4,R=26+Math.sin(i*1.7)*8,x=cx+Math.cos(a)*R*.9-Math.cos(.4)*R*.9,z=cz+Math.sin(a)*R*.9-Math.sin(.4)*R*.9;
    const y=lobbyH(x,z)+3.2+Math.sin(i*2.3)*1.5;const ring=new THREE.Mesh(new THREE.TorusGeometry(2.4,.18,8,28),gm.clone());ring.position.set(x,y,z);ring.rotation.y=a+1.57;ring.visible=false;g.add(ring);RR.rings.push({m:ring,x,y,z});}
  if(!RR.chip){const d=document.createElement('div');d.id='lobRace';document.body.appendChild(d);RR.chip=d;}}
function raceStart(){RR.run=true;RR.idx=0;RR.t=0;RR.rings.forEach((r,i)=>{r.m.visible=true;r.m.material.emissiveIntensity=i===0?2.6:.5;r.m.material.color.setHex(i===0?0x66ff99:0xffd84a);});toast('🏁 GO!','Dash through the rings in order');tone&&tone('square',600,900,.25,.12);}
function raceTick(dt,T){
  for(const r of RR.rings)if(r.m.visible)r.m.rotation.z+=dt*.8;
  if(!RR.run){RR.chip.style.display='none';return;}
  RR.t+=dt;RR.chip.style.display='block';RR.chip.textContent='🏁 '+RR.t.toFixed(1)+'s  ring '+(RR.idx+1)+'/'+RR.rings.length;
  const r=RR.rings[RR.idx];if(Math.hypot(P.pos.x-r.x,P.pos.z-r.z)<3.1&&Math.abs(P.pos.y+1-r.y)<3.2){r.m.visible=false;emit(r.x,r.y,r.z,24,0xffe27a,{spread:3,up:2,life:.8,size:.2});tone&&tone('sine',800+RR.idx*90,1400+RR.idx*90,.12,.1);RR.idx++;
    if(RR.idx>=RR.rings.length){RR.run=false;const t=RR.t,best=S.race;if(!best||t<best){S.race=t;}const g=lobReward(t<40?4:t<60?2:1,'race',8);dqGet().race++;save();toast('🏁 Finished! '+t.toFixed(1)+'s',(g?'+'+g+'💎 ':'')+(!best||t<best?'New best!':''));}
    else{const n=RR.rings[RR.idx];n.m.material.color.setHex(0x66ff99);n.m.material.emissiveIntensity=2.6;}}
  if(RR.t>120){RR.run=false;RR.rings.forEach(r=>r.m.visible=false);toast('Time up','Try again');}}
/* ---- balloon ride ---- */
const BL={on:false,t:0,b:null};
function balloonBuild(g){
  const c=lxSpot(1301,35,75,5,2.5);if(!c)return;const [x,z]=c,y=lobbyH(x,z);BL.home={x,z,y};lxPost(g,x+2.4,z,'🎈 Balloon Ride','',2.2);
  const B=new THREE.Group();B.position.set(x,y,z);
  const env=new THREE.Mesh(new THREE.SphereGeometry(3.2,20,16),new THREE.MeshStandardMaterial({color:0xff5a6a,roughness:.7}));env.position.y=7.2;env.scale.y=1.15;B.add(env);
  for(let i=0;i<6;i++){const st=new THREE.Mesh(new THREE.SphereGeometry(3.22,20,16,i*1.047,.4),new THREE.MeshStandardMaterial({color:i%2?0xfff0d0:0x3aa0ff,roughness:.7}));st.position.y=7.2;st.scale.y=1.15;B.add(st);}
  const bk=new THREE.Mesh(new THREE.CylinderGeometry(1.1,.9,1,10,1,true),new THREE.MeshStandardMaterial({color:0x8a5a2a,roughness:.9,side:THREE.DoubleSide}));bk.position.y=.55;B.add(bk);
  const fl=new THREE.Mesh(new THREE.CylinderGeometry(.9,.9,.08,10),new THREE.MeshStandardMaterial({color:0x6a4420}));fl.position.y=.06;B.add(fl);
  for(let i=0;i<4;i++){const a=i*1.57+.7,rp=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,5.2,4),new THREE.MeshStandardMaterial({color:0x333333}));rp.position.set(Math.cos(a)*.85,3.2,Math.sin(a)*.85);rp.rotation.set(Math.sin(a)*.2,0,-Math.cos(a)*.2);B.add(rp);}
  g.add(B);BL.b=B;colliders.push({x,z,r:1.1,rt:1.1,top:y+1,mesh:false});
  laAdd({x,z,r:3.2,label:'🎈 Ride the balloon',show:()=>!BL.on,fn:balloonStart});}
function balloonStart(){BL.on=true;BL.t=0;LA.busy={label:'🎈 Enjoy the view  (G to land)',onG:balloonEnd,tick:()=>{}};toast('🎈 Up we go!','Press G to land anywhere');}
function balloonEnd(){BL.on=false;LA.busy=null;const h=lobbyH(BL.b.position.x,BL.b.position.z);P.pos.set(BL.b.position.x+2.2,lobbyH(BL.b.position.x+2.2,BL.b.position.z)+.5,BL.b.position.z);P.vel.set(0,0,0);BL.b.position.set(BL.home.x,BL.home.y,BL.home.z);}
function balloonTick(dt,T){if(!BL.on||!BL.b)return;BL.t+=dt;const k=Math.min(1,BL.t/6),up=k*k*(3-2*k)*36;const a=BL.t*.05;
  const bx=BL.home.x+Math.cos(a)*Math.max(0,BL.t-5)*1.7*0+Math.sin(BL.t*.12)*(BL.t*.9),bz=BL.home.z+Math.cos(BL.t*.12)*(BL.t*.6);
  const bh=lobbyH(bx,bz);BL.b.position.set(bx,Math.max(bh,BL.home.y+up),bz);BL.b.rotation.y+=dt*.1;
  P.pos.set(bx,BL.b.position.y+.4,bz);P.vel.set(0,0,0);P.onGround=true;
  if(BL.t>110)balloonEnd();}
/* ---- achievement wall + quest board ---- */
function wallBuild(g){
  const c=lxSpot(1401,20,40,5,2.5)||[LSP.x+14,LSP.z+14];const [x,z]=c,y=lobbyH(x,z);
  const G=new THREE.Group();G.position.set(x,y,z);const st=new THREE.MeshStandardMaterial({color:0x9aa0aa,roughness:.8,flatShading:true});
  for(const sx of[-1.8,0,1.8]){const pd=new THREE.Mesh(new THREE.CylinderGeometry(.5,.6,.5,8),st);pd.position.set(sx,.25,0);G.add(pd);const bd=new THREE.Mesh(new THREE.CylinderGeometry(.22,.3,1.1,8),st);bd.position.set(sx,1.05,0);G.add(bd);const hd=new THREE.Mesh(new THREE.SphereGeometry(.26,10,8),st);hd.position.set(sx,1.85,0);G.add(hd);}
  const lb=lobbyLabel('🏆 Hall of Fame','',0xffd84c);lb.scale.set(5,1.9,1);lb.position.set(0,3.6,0);G.add(lb);g.add(G);
  colliders.push({x,z,r:2.6,rt:2.6,hx:2.4,hz:.65,ry:0,top:y+2.2,mesh:false});
  laAdd({x,z,r:4,label:'🏆 Hall of Fame',fn:()=>{const n=ACH.filter(a=>S.ach[a.id]).length;lobSheet('🏆 Hall of Fame ('+n+'/'+ACH.length+')',ACH.map(a=>`<div class="fr${S.ach[a.id]?'':' no'}"><span>${S.ach[a.id]?'🏆':'🔒'}</span><b>${a.n}</b><i>${a.d}</i></div>`).join(''));}});
  // quest board
  const q=lxSpot(1402,18,38,5,1.5)||[x+6,z+6];lxPost(g,q[0],q[1],'📋 Daily Quests','',3);
  laAdd({x:q[0],z:q[1],r:3.6,label:'📋 Daily Quests',fn:questSheet});}
function questList(){const d=dqGet();return[
  {id:'fish',t:'🎣 Catch 3 fish',v:d.fish,n:3,r:3},{id:'trh',t:'🗺 Find 2 treasures',v:d.trh,n:2,r:3},
  {id:'gem',t:'💎 Collect 10 lobby gems',v:(S.lg&&S.lg.d===d.d?S.lg.n:0),n:10,r:2},{id:'race',t:'🏁 Finish the ring race',v:d.race,n:1,r:3}];}
function questSheet(){const d=dqGet(),L=questList();
  lobSheet('📋 Daily Quests',L.map(q=>{const done=q.v>=q.n,cl=d.c.includes(q.id);return `<div class="fr${cl?' no':''}"><b>${q.t}</b><i>${Math.min(q.v,q.n)}/${q.n} · +${q.r}💎</i>${done&&!cl?`<button class="qc" data-q="${q.id}" style="width:auto;margin:0;padding:0 12px">Claim</button>`:cl?'<span>✅</span>':''}</div>`;}).join(''));
  document.querySelectorAll('.qc').forEach(b=>b.onclick=()=>{const q=L.find(x=>x.id===b.dataset.q);if(!d.c.includes(q.id)){d.c.push(q.id);S.stones=(S.stones|0)+q.r;save();toast('Quest complete','+'+q.r+' 💎');tone&&tone('sine',700,1600,.2,.12);}questSheet();});}
/* ---- home plot ---- */
const HM={items:['—','🌷 Flowers','🪑 Bench','💡 Lamp','🏆 Trophy','🌳 Sapling','⛺ Tent'],slots:[]};
function homeMesh(i){const g=new THREE.Group();const W=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.8},o||{}));
  if(i===1){for(let k=0;k<5;k++){const f=new THREE.Mesh(new THREE.SphereGeometry(.14,8,6),W([0xff6a8a,0xffd84a,0xffffff,0xb06aff,0xff9a4a][k]));f.position.set(Math.cos(k*1.3)*.25,.4+k%2*.1,Math.sin(k*1.3)*.25);g.add(f);const s=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,.4,4),W(0x3a8a3a));s.position.set(f.position.x,.2,f.position.z);g.add(s);}const pot=new THREE.Mesh(new THREE.CylinderGeometry(.3,.22,.25,10),W(0xb0603a));pot.position.y=.12;g.add(pot);}
  if(i===2){const s=new THREE.Mesh(new THREE.BoxGeometry(1.5,.12,.5),W(0x8a5a2a));s.position.y=.5;g.add(s);const b=new THREE.Mesh(new THREE.BoxGeometry(1.5,.5,.08),W(0x8a5a2a));b.position.set(0,.8,-.24);g.add(b);for(const sx of[-.65,.65]){const l=new THREE.Mesh(new THREE.BoxGeometry(.1,.5,.4),W(0x5a3a1a));l.position.set(sx,.25,0);g.add(l);}}
  if(i===3){const p=new THREE.Mesh(new THREE.CylinderGeometry(.05,.07,2.2,6),W(0x333844,{metalness:.6}));p.position.y=1.1;g.add(p);const l=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),new THREE.MeshBasicMaterial({color:0xffe9a0}));l.position.y=2.3;g.add(l);const gs=new THREE.Sprite(new THREE.SpriteMaterial({map:lobGlow(),color:0xffd890,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:.5}));gs.scale.setScalar(2.6);gs.position.y=2.3;g.add(gs);}
  if(i===4){const b=new THREE.Mesh(new THREE.CylinderGeometry(.3,.35,.3,8),W(0x4a4a55));b.position.y=.15;g.add(b);const c=new THREE.Mesh(new THREE.CylinderGeometry(.28,.12,.55,10),W(0xffd24a,{metalness:.9,roughness:.25}));c.position.y.valueOf();c.position.y=.58;g.add(c);const h=new THREE.Mesh(new THREE.TorusGeometry(.2,.03,6,12),W(0xffd24a,{metalness:.9,roughness:.25}));h.position.y=.6;g.add(h);}
  if(i===5){const t=new THREE.Mesh(new THREE.CylinderGeometry(.06,.1,1,6),W(0x6b4a34));t.position.y=.5;g.add(t);const c=new THREE.Mesh(new THREE.IcosahedronGeometry(.6,1),W(0x4fae48));c.position.y=1.3;g.add(c);}
  if(i===6){const t=new THREE.Mesh(new THREE.ConeGeometry(1,1.4,4),W(0xe8742a,{side:THREE.DoubleSide}));t.position.y=.7;t.rotation.y=.78;g.add(t);}
  return g;}
function homeBuild(g){
  const c=lxSpot(1501,22,45,7,4);if(!c)return;const [x,z]=c,y=lobbyH(x,z);const G=new THREE.Group();G.position.set(x,y,z);g.add(G);HM.G=G;HM.x=x;HM.z=z;
  const pl=new THREE.Mesh(new THREE.CylinderGeometry(4.2,4.4,.16,24),new THREE.MeshStandardMaterial({color:0xcbb68a,roughness:1}));pl.position.y=.05;pl.receiveShadow=true;G.add(pl);
  for(let i=0;i<14;i++){const a=i/14*6.283,fp=new THREE.Mesh(new THREE.BoxGeometry(.12,.7,.12),new THREE.MeshStandardMaterial({color:0xe8d8b0}));fp.position.set(Math.cos(a)*4.5,.4,Math.sin(a)*4.5);G.add(fp);}
  const lb=lobbyLabel('🏡 My Plot','',0x9fe08a);lb.scale.set(4,1.5,1);lb.position.set(0,2.6,0);G.add(lb);
  HM.slots=[];for(let i=0;i<6;i++){const a=i/6*6.283+.3,sg=new THREE.Group();sg.position.set(Math.cos(a)*2.4,.14,Math.sin(a)*2.4);sg.rotation.y=-a+1.57;G.add(sg);HM.slots.push({g:sg,cur:-1});}
  S.home=S.home||[0,0,0,0,0,0];homeRefresh();
  laAdd({x,z,r:5,label:'🏡 Decorate my plot',fn:homeSheet});}
function homeRefresh(){HM.slots.forEach((s,i)=>{const v=S.home[i]|0;if(s.cur===v)return;while(s.g.children.length)s.g.remove(s.g.children[0]);if(v>0)s.g.add(homeMesh(v));s.cur=v;});}
function homeSheet(){lobSheet('🏡 My Plot',HM.slots.map((s,i)=>`<div class="fr"><b>Spot ${i+1}</b><i>${HM.items[S.home[i]|0]}</i><button class="hc" data-i="${i}" style="width:auto;margin:0;padding:0 12px">Change</button></div>`).join(''));
  document.querySelectorAll('.hc').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;S.home[i]=((S.home[i]|0)+1)%HM.items.length;save();homeRefresh();homeSheet();tone&&tone('sine',500,800,.1,.08);});}
/* ---- buddy ---- */
const BD={m:null,opts:['None','🐰 Bunny','🦊 Fox','🦌 Fawn']};
function buddyBuild(g){const c=lxSpot(1601,18,35,4,2);if(!c)return;lxPost(g,c[0],c[1],'🐾 Buddy','',2.2);laAdd({x:c[0],z:c[1],r:3.2,label:'🐾 Choose a buddy',fn:buddySheet});buddyMake();}
function buddySheet(){lobSheet('🐾 Buddy',BD.opts.map((o,i)=>`<div class="fr"><b>${o}</b>${(S.buddy|0)===i?'<span>✅</span>':`<button class="bc" data-i="${i}" style="width:auto;margin:0;padding:0 12px">Pick</button>`}</div>`).join('')+'<p class="fm">Your buddy follows you around.</p>');
  document.querySelectorAll('.bc').forEach(b=>b.onclick=()=>{S.buddy=+b.dataset.i;save();buddyMake();buddySheet();});}
function buddyMake(){if(BD.m){BD.m.parent&&BD.m.parent.remove(BD.m);BD.m=null;}const k=S.buddy|0;if(!k||!LOB.g)return;
  const a=k===1?aniRabbit(0xf2efe8):k===2?aniFox():aniDeer();const g=a.g;g.scale.setScalar(k===3?.45:k===2?.7:.8);g.position.set(P.pos.x+2,P.pos.y,P.pos.z+2);LOB.g.add(g);BD.m=g;BD.a=a;BD.v=new THREE.Vector3();}
function buddyTick(dt,T){if(!BD.m)return;const g=BD.m,dx=P.pos.x-g.position.x,dz=P.pos.z-g.position.z,d=Math.hypot(dx,dz);
  if(d>30){g.position.set(P.pos.x+1.5,P.pos.y,P.pos.z+1.5);return;}
  let sp=0;if(d>3){sp=Math.min(12,2+(d-3)*2.2);const nx=g.position.x+dx/d*sp*dt,nz=g.position.z+dz/d*sp*dt;if(lobbyH(nx,nz)>LWL+.1||P.pos.y>LWL+2){g.position.x=nx;g.position.z=nz;}}
  if(d>.5){const ty=Math.atan2(dx,dz),cur=g.rotation.y;g.rotation.y=cur+Math.atan2(Math.sin(ty-cur),Math.cos(ty-cur))*Math.min(1,dt*8);}
  const gy=Math.max(lobbyH(g.position.x,g.position.z),LWL);let hop=0;if(sp>0){hop=BD.a.hop?Math.abs(Math.sin(T*10))*.35:0;}g.position.y=gy+hop;
  if(BD.a.legs)for(let i=0;i<BD.a.legs.length;i++)BD.a.legs[i].rotation.x=sp>0?Math.sin(T*12+(i%2?Math.PI:0))*.5:0;}
/* ---- stargazing hill ---- */
const SG={on:false};
function starBuild(g){
  const c=lxSpot(1701,60,110,10,5);if(!c)return;const [x,z]=c,y=lobbyH(x,z);const G=new THREE.Group();G.position.set(x,y,z);
  const t=new THREE.Group();const ma=new THREE.MeshStandardMaterial({color:0xcfd4dc,metalness:.7,roughness:.3});
  const tube=new THREE.Mesh(new THREE.CylinderGeometry(.18,.24,1.5,12),ma);tube.rotation.z=-1;tube.position.set(0,1.9,0);t.add(tube);
  for(let i=0;i<3;i++){const a=i*2.094,l=new THREE.Mesh(new THREE.CylinderGeometry(.03,.04,1.7,5),new THREE.MeshStandardMaterial({color:0x333844}));l.position.set(Math.cos(a)*.45,.85,Math.sin(a)*.45);l.rotation.set(Math.sin(a)*.25,0,-Math.cos(a)*.25);t.add(l);}
  G.add(t);const lb=lobbyLabel('🔭 Stargazing','',0xb0c8ff);lb.scale.set(4,1.5,1);lb.position.y=3.8;G.add(lb);g.add(G);colliders.push({x,z,r:.6,rt:.6,top:y+2.6,mesh:false});
  laAdd({x,z,r:3.2,label:'🔭 Look through the telescope',fn:starOpen});}
function starOpen(){
  let ov=$('#starOv');if(!ov){ov=document.createElement('div');ov.id='starOv';ov.innerHTML='<canvas></canvas><div id="starTx"></div><button id="starX">Close</button>';document.body.appendChild(ov);$('#starX').onclick=()=>{ov.style.display='none';SG.on=false;LA.busy=null;};['pointerdown','touchstart','mousedown'].forEach(e=>ov.addEventListener(e,ev=>ev.stopPropagation()));}
  ov.style.display='block';SG.on=true;LA.busy={label:'',onG:()=>$('#starX').click(),tick:()=>{}};
  const cv=ov.querySelector('canvas');cv.width=innerWidth;cv.height=innerHeight;const c=cv.getContext('2d'),r=mulb(91),night=(LOB.nt||0)>.45;
  c.fillStyle=night?'#050a1c':'#6fa8e0';c.fillRect(0,0,cv.width,cv.height);
  const R=Math.min(cv.width,cv.height)*.46,cx=cv.width/2,cy=cv.height/2;c.save();c.beginPath();c.arc(cx,cy,R,0,6.283);c.clip();
  const gr=c.createRadialGradient(cx,cy,0,cx,cy,R);gr.addColorStop(0,night?'#10204a':'#8fc4f0');gr.addColorStop(1,night?'#02040e':'#5a96d0');c.fillStyle=gr;c.fillRect(0,0,cv.width,cv.height);
  const st=[];if(night)for(let i=0;i<260;i++){const x=cx+(r()-.5)*2*R,y=cy+(r()-.5)*2*R,s=r()*1.8+.3;st.push([x,y]);c.fillStyle='rgba(255,255,255,'+(.4+r()*.6)+')';c.beginPath();c.arc(x,y,s,0,6.283);c.fill();}
  if(night){const cons=[['Dragon',[[-.5,-.3],[-.3,-.45],[-.05,-.4],[.15,-.25],[.3,-.05],[.5,.1]]],['Crown',[[-.45,.35],[-.3,.2],[-.15,.35],[0,.2],[.15,.35]]],['Kite',[[.3,.45],[.45,.3],[.35,.15],[.2,.3],[.3,.45]]]];
    c.strokeStyle='rgba(150,190,255,.7)';c.lineWidth=1.4;c.fillStyle='#fff';c.font='700 15px Rajdhani,sans-serif';
    for(const [n,p] of cons){c.beginPath();p.forEach(([a,b],i)=>{const x=cx+a*R,y=cy+b*R;i?c.lineTo(x,y):c.moveTo(x,y);});c.stroke();p.forEach(([a,b])=>{c.beginPath();c.arc(cx+a*R,cy+b*R,3.2,0,6.283);c.fill();});c.fillText(n,cx+p[0][0]*R,cy+p[0][1]*R-8);}
    c.fillStyle='#fff6d0';c.beginPath();c.arc(cx-.62*R,cy-.55*R,18,0,6.283);c.fill();c.fillStyle='rgba(0,0,0,.18)';c.beginPath();c.arc(cx-.62*R+6,cy-.55*R-4,16,0,6.283);c.fill();}
  c.restore();c.strokeStyle='#9aa4b8';c.lineWidth=14;c.beginPath();c.arc(cx,cy,R,0,6.283);c.stroke();
  $('#starTx').textContent=night?'🌌 The Dragon, the Crown and the Kite':'☀ Too bright to see stars — come back at night';
  if(night&&!S.starN){S.starN=1;const g=lobReward(2,'star',2);save();toast('🔭 First look at the stars!',g?'+'+g+'💎':'');}}
/* ---- secret grotto ---- */
const GR={};
function grottoBuild(g){
  const c=lxSpot(1801,95,135,9,5);if(!c)return;const [x,z]=c,y=lobbyH(x,z);const G=new THREE.Group();G.position.set(x,y,z);
  const rk=new THREE.MeshStandardMaterial({color:0x6a6e78,roughness:1,flatShading:true});
  for(let i=0;i<9;i++){const a=i/9*Math.PI+.1,m=new THREE.Mesh(new THREE.DodecahedronGeometry(2+(i%3)*.5,0),rk);m.position.set(Math.cos(a)*3.6,1.6+Math.sin(a)*1.9,0);m.scale.set(1,1.1,1.3);m.rotation.set(i,i*2,0);G.add(m);}
  const back=new THREE.Mesh(new THREE.DodecahedronGeometry(4.2,0),rk);back.position.set(0,1.8,-3.2);G.add(back);
  const cm=new THREE.MeshBasicMaterial({color:0x7ad0ff});for(let i=0;i<7;i++){const cr=new THREE.Mesh(new THREE.ConeGeometry(.15+(i%3)*.05,.8+(i%3)*.3,5),cm);cr.position.set(-1.8+i*.6,.4,-1.4+(i%2)*.8);cr.rotation.z=(i-3)*.12;G.add(cr);}
  const gs=new THREE.Sprite(new THREE.SpriteMaterial({map:lobGlow(),color:0x66ccff,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:.5}));gs.scale.setScalar(7);gs.position.set(0,1.2,-1.4);G.add(gs);
  const ch=new THREE.Group();const mt=new THREE.MeshStandardMaterial({color:0x8a5a2a,roughness:.7}),gd=new THREE.MeshStandardMaterial({color:0xffd24a,metalness:.8,roughness:.3,emissive:0x553300,emissiveIntensity:.5});
  ch.add(new THREE.Mesh(new THREE.BoxGeometry(.9,.5,.6),mt));const lid=new THREE.Mesh(new THREE.BoxGeometry(.94,.12,.64),gd);lid.position.y=.3;ch.add(lid);ch.position.set(0,.3,-1);G.add(ch);GR.chest=ch;
  const lb=lobbyLabel('🕳 Secret Grotto','',0x7ad0ff);lb.scale.set(4.4,1.6,1);lb.position.set(0,5.4,0);G.add(lb);g.add(G);
  colliders.push({x:x-3.6,z,r:2,rt:2,top:y+3,mesh:false},{x:x+3.6,z,r:2,rt:2,top:y+3,mesh:false},{x,z:z-3.4,r:3.2,rt:3.2,top:y+5,mesh:false});
  laAdd({x,z:z-1,r:2.4,label:()=>S.grot===dqGet().d?'💤 Empty today':'🧰 Open the chest',fn:()=>{const d=dqGet().d;if(S.grot===d){toast('The chest is empty','Come back tomorrow');return;}S.grot=d;const gg=lobReward(5,'grot',5);save();toast('🧰 Secret chest!','+'+gg+' 💎');emit(x,y+.8,z-1,40,0x9fe0ff,{spread:3,up:4,life:1.1,size:.2});tone&&tone('sine',500,1800,.4,.14);}});}
/* ---- hooks ---- */
{const le=lobbyEnter;lobbyEnter=function(){le.apply(this,arguments);try{
  const g=new THREE.Group();LOB.g.add(g);LX.g=g;RR.rings=[];RR.run=false;BL.on=false;BL.b=null;
  raceBuild(g);balloonBuild(g);wallBuild(g);homeBuild(g);buddyBuild(g);starBuild(g);grottoBuild(g);
  texturize(g);}catch(e){console.error('ext31',e);}};}
{const ll=lobbyLeave;lobbyLeave=function(){if(BL.on){LA.busy=null;BL.on=false;}if(SG.on){const o=$('#starOv');o&&(o.style.display='none');SG.on=false;LA.busy=null;}if(RR.chip)RR.chip.style.display='none';BD.m=null;$('#lobSheet').style.display='none';ll.apply(this,arguments);};}
{const f=fishHook;fishHook=function(){f();if(FSH.res&&FSH.res[3]>0)dqGet().fish++;};}
{const f=trhDig;trhDig=function(sp){f(sp);dqGet().trh++;save();};}
{const xt=EXT.tick;EXT.tick=(dt,T)=>{xt(dt,T);if(!LOB.on||state!=='play'||LOB.inRoom)return;try{raceTick(dt,T);balloonTick(dt,T);buddyTick(dt,T);}catch(e){if(!LX.err){LX.err=1;console.error('ext31 tick',e);}}};}
if(window.__TEST)Object.assign(window._LOB,{RR,BL,HM,BD,raceStart,balloonStart,questSheet,homeSheet,starOpen});
/* ---- lobby loading screen ---- */
const LL={el:null,f:0,t0:0,on:false};
function lobLoadShow(){
  if(!LL.el){const d=document.createElement('div');d.id='lobLoad';d.innerHTML='<div class="ll-t">SUPER DENZELL</div><div class="ll-s">Loading the Lobby…</div><div class="ll-b"><i></i></div><div class="ll-tip"></div>';document.body.appendChild(d);LL.el=d;}
  const tips=['Press G near glowing spots to fish, dig and ride.','Animals are shy — run at them and they flee.','Dig for treasure: follow the hot/cold chip.','Daily quests refresh every day.','Night is the best time to stargaze.','Set your buddy at the Buddy post.'];
  LL.el.querySelector('.ll-tip').textContent='Tip: '+tips[(Math.random()*tips.length)|0];
  LL.el.classList.remove('out');LL.el.style.display='grid';LL.f=0;LL.t0=performance.now();LL.on=true;
  const bar=LL.el.querySelector('i');bar.style.width='8%';requestAnimationFrame(()=>{bar.style.width='55%';});}
{const xt=EXT.tick;EXT.tick=(dt,T)=>{xt(dt,T);if(!LL.on)return;
  if(LOB.on){LL.f++;LL.el.querySelector('i').style.width=Math.min(100,55+LL.f*2.5)+'%';}
  if((LOB.on&&LL.f>20&&performance.now()-LL.t0>900)||performance.now()-LL.t0>20000){LL.on=false;LL.el.classList.add('out');setTimeout(()=>{if(!LL.on)LL.el.style.display='none';},500);}};}
if(typeof lobbyLeave==='function'){const ll2=lobbyLeave;lobbyLeave=function(){if(LL.el){LL.on=false;LL.el.style.display='none';}ll2.apply(this,arguments);};}
