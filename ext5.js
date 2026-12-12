/* ---------- online co-op (claude.ai room): up to 4 players. Host runs the fight, guests send hits ---------- */
const r1=v=>Math.round(v*10)/10,r2=v=>Math.round(v*100)/100;
const MAXG=3,RCOL=[0xff9a2e,0x4ae3ff,0x9aff4a];
const NETC={ns:undefined,us:undefined,room:null,code:'',role:'',unsubs:[],tmr:0,hitQ:{},hitT:0,shotQ:[],msgT:0,ghosts:new Map(),remotes:new Map(),roster:new Set(),hostPeer:'',me:'',names:{},nameT:0,hostGone:0};
const netSt=t=>{const el=$('#netStatus');if(el)el.textContent=t;};
async function netNs(){if(NETC.ns!==undefined)return NETC.ns;try{NETC.ns=(window.claude&&claude.use)?await claude.use('room'):null;}catch(e){NETC.ns=null;}return NETC.ns;}
async function netUser(){if(NETC.us!==undefined)return NETC.us;try{NETC.us=(window.claude&&claude.use)?await claude.use('user'):null;}catch(e){NETC.us=null;}return NETC.us;}
const pid=p=>p.by||(p.presence&&p.presence.u)||null;
function myPeer(){if(!NETC.room)return'';const m=NETC.room.peers().find(p=>p.sameTab);return m?m.peer:'';}
function guestPeers(){ // lobby: everyone else who joined as a guest, in join order
  if(!NETC.room)return[];
  return NETC.room.peers().filter(p=>!p.sameTab&&p.presence&&p.presence.r==='g').sort((a,b)=>((a.presence.jt||0)-(b.presence.jt||0))||(a.peer<b.peer?-1:1));
}
function hostPeerObj(){return NETC.room?NETC.room.peers().find(p=>!p.sameTab&&p.presence&&p.presence.r==='h')||null:null;}
const cleanNick=t=>String(t||'').replace(/[<>&\u0000-\u001f]/g,'').trim().slice(0,14);
const myNick=()=>cleanNick(S.nick);
const peerNick=peer=>{try{const p=NETC.room&&NETC.room.peers().find(x=>x.peer===peer&&!x.sameTab);return p&&p.presence?cleanNick(p.presence.nm):'';}catch(e){return'';}};
const nameOf=(peer,idx)=>(peerNick(peer)||NETC.names[peer]||('Player '+(idx+1))).slice(0,16);
async function netNames(){
  const u=await netUser();if(!u||!NETC.room)return;
  const ps=NETC.room.peers().filter(p=>!p.sameTab);const ids=[...new Set(ps.map(pid).filter(Boolean))];let prof={};
  if(ids.length){try{prof=await u.profiles(ids);}catch(e){}}
  ps.forEach(p=>{const id=pid(p);const nm=id&&prof[id]&&prof[id].name;NETC.names[p.peer]=nm||'';});
  netLabels();if(!NET.on)netLobbyPeers();
}
NET.send=(t,d)=>{if(!NETC.room||!NET.on)return;NETC.room.emit('g',{t,d:d||{}}).catch(()=>{});};
function netLeaveRoom(){
  NETC.unsubs.forEach(f=>{try{f()}catch(e){}});NETC.unsubs=[];
  if(NETC.room){try{NETC.room.presence({r:null,p:null,e:null,s:null,f:null,hp:null,k:null,w:null,v:null,ig:null,c:null,jt:null,u:null,o:null,nm:null});}catch(e){}try{NETC.room.leave();}catch(e){}}
  NETC.room=null;NETC.role='';NETC.code='';
}
function clearGhosts(){NETC.ghosts.forEach(g=>{scene.remove(g.g);});NETC.ghosts.clear();for(let i=enemies.length-1;i>=0;i--)if(enemies[i].ghost)enemies.splice(i,1);}
function clearRemotes(){NETC.remotes.forEach(R=>{scene.remove(R.H.root);scene.remove(R.ring);R.tag.remove();R.row.remove();});NETC.remotes.clear();}
NET.leave=()=>{
  if(NET.on){clearGhosts();clearRemotes();}
  NET.on=false;NET.host=false;NET.playing=false;NET.pk=false;NET.hs=false;EXT.isGuest=false;NETC.hitQ={};NETC.shotQ=[];NETC.roster=new Set();NETC.hostPeer='';
  netLeaveRoom();
};
const roomCode=()=>{const A='ABCDEFGHJKMNPQRSTUVWXYZ',c=[];for(let i=0;i<4;i++)c.push(A[Math.floor(Math.random()*A.length)]);return c.join('');};
const roomName=c=>'sd-'+c.toLowerCase();

/* ---- lobby ---- */
async function netOpen(){
  audio();sheet('#netSheet');netReset();
  const ns=await netNs();
  if(!ns){netSt('Online play could not start. Check your internet connection and reload the page.');$('#netHost').disabled=true;$('#netJoin').disabled=true;return;}
  netSt('Host a game and give the code to up to 3 friends, or type a code to join.');
}
function netReset(){
  netLeaveRoom();NET.on=false;NET.host=false;
  $('#netCode').textContent='';$('#netList').textContent='';$('#netGo').style.display='none';$('#netHost').disabled=false;$('#netJoin').disabled=false;$('#netIn').value='';
}
function netWire(room){
  NETC.room=room;
  NETC.unsubs.push(room.on('g',m=>{if(m.isMe)return;const d=m.data;if(!d||typeof d.t!=='string')return;const h=NETH[d.t];if(h)h(d.d||{},m);},()=>{}));
  NETC.unsubs.push(room.onPeers(()=>{netLobbyPeers();if(Date.now()-NETC.nameT>1500){NETC.nameT=Date.now();netNames();}},()=>{}));
}
function netLobbyPeers(){
  if(NET.on||!NETC.room)return;
  const gs=guestPeers();
  if(NETC.role==='host'){
    const sh=gs.slice(0,MAXG);
    $('#netList').textContent=sh.map((p,i)=>nameOf(p.peer,i+1)).join(' · ');
    if(sh.length){netSt(sh.length+' of '+MAXG+' players joined. Press Start when ready.');$('#netGo').style.display='';}
    else{netSt('Waiting for players. Give them the code.');$('#netGo').style.display='none';}
    if(gs.length>MAXG)netSt(netStText()+' (Room is full, extra players cannot join.)');
  }else if(NETC.role==='guest'){
    const h=hostPeerObj();
    if(h&&h.presence.ig){netSt('That game already started. Ask the host to open a new one.');return;}
    const me=myPeer(),rank=gs.findIndex(p=>p.peer===me);
    if(h)netSt('Connected to the host. Waiting for the host to start...');
  }
}
const netStText=()=>$('#netStatus').textContent;
async function netJoinPresence(role){
  const u=await netUser();let id=null;try{id=u?await u.id():null;}catch(e){}
  const o={r:role,jt:Date.now()};if(id)o.u=id;if(myNick())o.nm=myNick();NETC.room.presence(o).catch(()=>{});
}
async function netHost(){
  const ns=await netNs();if(!ns)return;NETC.code=roomCode();NETC.role='host';
  $('#netHost').disabled=true;$('#netJoin').disabled=true;netSt('Opening room...');
  try{const room=await ns.join(roomName(NETC.code));netWire(room);await netJoinPresence('h');
    $('#netCode').textContent=NETC.code;netSt('Waiting for players. Give them the code.');}
  catch(e){netSt('Could not open a room. Try again in a moment.');$('#netHost').disabled=false;$('#netJoin').disabled=false;NETC.role='';}
}
async function netJoin(){
  const ns=await netNs();if(!ns)return;const code=($('#netIn').value||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,4);
  if(code.length!==4){netSt('Type the 4 letter code from the host.');return;}
  NETC.code=code;NETC.role='guest';$('#netHost').disabled=true;$('#netJoin').disabled=true;netSt('Joining...');
  try{const room=await ns.join(roomName(code));netWire(room);await netJoinPresence('g');$('#netCode').textContent=code;
    if(ns.p2p)netSt('Looking for the host... this can take up to 30 seconds on a different network.');
    setTimeout(()=>{if(NETC.role==='guest'&&!NET.on&&!hostPeerObj())netSt(ns.p2p?'Still looking for the host. Check the code and that the host has pressed Host a game. Different networks can take a while.':'No host found with that code yet. Check the code, or wait a moment.');},ns.p2p?30000:4000);
    if(ns.p2p)setTimeout(()=>{if(NETC.role==='guest'&&!NET.on&&!hostPeerObj())netSt('Could not connect to the host. Your networks may block direct connections (strict Wi-Fi, some mobile data). Try the other player as host, or the same Wi-Fi.');},60000);}
  catch(e){netSt('Could not join. Try again.');$('#netHost').disabled=false;$('#netJoin').disabled=false;NETC.role='';}
}
function netStartHost(){
  if(!NETC.room)return;const gs=guestPeers().slice(0,MAXG);if(!gs.length)return;
  NETC.me=myPeer();NETC.hostPeer=NETC.me;NETC.roster=new Set([NETC.me,...gs.map(p=>p.peer)]);
  NET.on=true;NET.host=true;NET.stage=S.stage;NET.eid=0;NET.pk=!!NET.pkSel;NET.hs=!!NET.hsSel;NET.seed=(Math.random()*2147483647)|0;
  NETC.room.emit('g',{t:'go',d:{stage:S.stage,ids:gs.map(p=>p.peer),pk:NET.pk?1:0,hs:NET.hs?1:0,sd:NET.seed}}).catch(()=>{});
  startGame();
}
NET.pkSel=false;NET.hsSel=false;const pkLabel=()=>{$('#netPK').textContent='Game: '+(NET.hsSel?'Hide & Seek 🙈':NET.pkSel?'Pet Park (no enemies)':'Fight')};
$('#netPK').onclick=()=>{if(!NET.pkSel&&!NET.hsSel)NET.pkSel=true;else if(NET.pkSel&&!NET.hsSel)NET.hsSel=true;else{NET.pkSel=false;NET.hsSel=false;}pkLabel();};
$('#netBtn').onclick=()=>{NET.pkSel=S.mode==='pets';NET.hsSel=false;pkLabel();netOpen();};$('#netHost').onclick=netHost;$('#netJoin').onclick=netJoin;$('#netGo').onclick=netStartHost;
$('#netBack').onclick=()=>{netReset();sheet(null);titleCycle=0;};

/* ---- message handlers ---- */
const NETH={
  go:(d,m)=>{if(NETC.role!=='guest'||NET.on)return;NETC.me=myPeer();const ids=Array.isArray(d.ids)?d.ids:[];
    if(!ids.includes(NETC.me)){netSt('The game started without you (the room holds 4 players).');return;}
    NETC.hostPeer=m.peer;NETC.roster=new Set([m.peer,...ids]);NET.on=true;NET.host=false;NET.stage=d.stage|0;NET.pk=!!d.pk;NET.hs=!!d.hs;NET.seed=d.sd|0;startGame();},
  stg:d=>{if(NET.on&&!NET.host&&!NET.pk&&state==='play')applyStage(d.i|0,true);},
  ban:d=>{if(NET.on&&!NET.host)showBanner(String(d.n||'WAVE'),String(d.s||''),1);},
  wc:()=>{if(NET.on&&!NET.host){P.hp=Math.min(100,P.hp+20);toast('Wave clear','+20 health');}},
  kill:d=>{if(!NET.on||NET.host)return;const c=d.c|0;emit(d.x,d.y,d.z,d.b?200:70,c,{spread:d.b?16:9,life:1,size:.6,grav:4});shock(new THREE.Vector3(d.x,d.y,d.z),c,d.b?18:6,.6,Math.max(.15,d.y-1));sfx.boom();kills++;score+=100*Math.max(1,wave)*(d.b?10:1)|0;updHud();},
  hurt:d=>{if(!NET.on||NET.host||d.to!==NETC.me)return;hurtPlayer(+d.d||5,new THREE.Vector3(+d.x||0,+d.y||0,+d.z||0));},
  over:()=>{if(NET.on&&state==='play'){EXT.ko=0;P.hp=0;gameOver();}},
  es:d=>{if(!NET.on||NET.host||!Array.isArray(d.s))return;
    for(const a of d.s){const col=a[7]|0;const m=new THREE.Mesh(boltGeo,new THREE.MeshBasicMaterial({color:new THREE.Color(col).multiplyScalar(1.4)}));m.position.set(a[0],a[1],a[2]);m.scale.setScalar(a[8]||1.1);scene.add(m);
      shots.push({m,vel:new THREE.Vector3(a[3],a[4],a[5]),own:'e',dmg:a[6]||8,life:3,col});}},
  hit:(d,msg)=>{if(!NET.on||!NET.host||!Array.isArray(d.h))return;const R=NETC.remotes.get(msg.peer);
    for(const a of d.h){const id=a[0]|0,dm=Math.min(400,Math.max(0,+a[1]||0));const i=enemies.findIndex(e=>e.id===id);if(i<0)continue;const e=enemies[i];
      e.hp-=dm;e.flash=.12;if(R){const kb=new THREE.Vector3().subVectors(e.g.position,R.pos).setY(0).normalize();e.kv.addScaledVector(kb,Math.min(14,dm*.3)/(e.type==='boss'?4:1));}
      emit(e.g.position.x,e.g.position.y,e.g.position.z,6,0xff9a2e,{spread:5,life:.3,size:.3});
      if(e.hp<=0)killEnemy(e,i);}}
};

/* ---- guest: hits are sent to the host in batches ---- */
const hitBase=EXT.hit;
EXT.hit=(e,d)=>{hitBase(e,d);if(e.ghost&&NET.on)NETC.hitQ[e.id]=(NETC.hitQ[e.id]||0)+d;};
EXT.beamHit=(e,d)=>{if(e.ghost&&NET.on)NETC.hitQ[e.id]=(NETC.hitQ[e.id]||0)+d;else e.hp-=d;};
function flushHits(){const h=[];for(const k in NETC.hitQ){h.push([+k,Math.round(NETC.hitQ[k])]);}NETC.hitQ={};if(h.length)NET.send('hit',{h:h.slice(0,24)});}

/* ---- host: enemies pick the nearest living player (you or a guest) ---- */
const baseTarget=EXT.target,baseHurt=EXT.hurtTgt;
EXT.target=(ep,e)=>{
  if(!(NET.on&&NET.host&&NETC.remotes.size))return baseTarget(ep,e);
  let best=P.pos,bd=EXT.ko>0?1e18:P.pos.distanceToSquared(ep),bp=null;
  NETC.remotes.forEach(R=>{if(R.k)return;const d=R.pos.distanceToSquared(ep);if(d<bd){bd=d;best=R.pos;bp=R.peer;}});
  EXT.tg.copy(best);e._tp=bp;return EXT.tg;
};
EXT.hurtTgt=(d,from,e)=>{
  if(NET.on&&NET.host&&e&&e._tp){const R=NETC.remotes.get(e._tp);if(R&&!R.k)NET.send('hurt',{to:e._tp,d:Math.round(d),x:r1(from.x),y:r1(from.y),z:r1(from.z)});return;}
  baseHurt(d,from,e);
};

/* ---- ghosts (guest copies of the host's enemies) ---- */
function ghostFor(id,tp){
  let g=NETC.ghosts.get(id);if(g)return g;
  const e=makeEnemy(tp===2?'boss':tp===1?'rusher':'shooter');e.id=id;e.ghost=true;e.stay=true;
  if(tp===2)setBoss(e,curStage,1);
  e.hpMax=1e9;e.hp=1e9;scene.add(e.g);enemies.push(e);NETC.ghosts.set(id,e);return e;
}
function guestApplyEnemies(list){
  const alive=new Set();
  for(const a of list){const id=a[0];alive.add(id);const e=ghostFor(id,a[1]);
    e.tx=a[2];e.ty=a[3];e.tz=a[4];if(!e.spawned){e.spawned=true;e.g.position.set(a[2],a[3],a[4]);}
    e.hp=1e9*Math.max(.001,a[6]/100);}
  NETC.ghosts.forEach((e,id)=>{if(!alive.has(id)){scene.remove(e.g);const i=enemies.indexOf(e);if(i>=0)enemies.splice(i,1);NETC.ghosts.delete(id);}});
}
function ghostTick(dt){
  NETC.ghosts.forEach(e=>{if(e.tx==null)return;const p=e.g.position,k=1-Math.exp(-dt*14);p.x+=(e.tx-p.x)*k;p.y+=(e.ty-p.y)*k;p.z+=(e.tz-p.z)*k;e.kv.set(0,0,0);e.cd=9;});
}

/* ---- remote heroes: one per other player, each drawn from that player's own state ---- */
function addRemote(peer,idx,chId){
  const H=makeHero(CHARS[chId]||CHARS.denzell);scene.add(H.root);wearApply(H,wDecode(chId||'denzell',''),chId||'denzell');
  const col=RCOL[(idx-1)%RCOL.length];
  const ring=new THREE.Mesh(new THREE.RingGeometry(.55,.75,32),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.9,side:THREE.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;scene.add(ring);
  const tag=document.createElement('div');tag.className='xhud rtag';tag.style.background=hex(col);document.body.appendChild(tag);
  const row=document.createElement('div');row.className='bar rrow';row.innerHTML='<i></i><span></span>';row.querySelector('i').style.background=hex(col);row.querySelector('i').style.boxShadow='0 0 10px '+hex(col);$('#rhud').appendChild(row);
  const R={ch:chId||'denzell',peer,idx,H,ring,tag,row,pos:new THREE.Vector3(),face:0,run:0,hp:100,k:0,f:0,pr:null,gone:0,init:false};
  R.fill=row.querySelector('i');R.lab=row.querySelector('span');
  NETC.remotes.set(peer,R);return R;
}
function removeRemote(peer){const R=NETC.remotes.get(peer);if(!R)return;scene.remove(R.H.root);scene.remove(R.ring);R.tag.remove();R.row.remove();NETC.remotes.delete(peer);}
function netLabels(){NETC.remotes.forEach(R=>{const nm=nameOf(R.peer,R.idx);R.tag.textContent=nm;R.lab.textContent=nm;});}
function remoteUpdate(R,dt,t){
  const pr=R.pr;if(!pr)return;
  if(pr.c&&pr.c!==R.ch&&CHARS[pr.c]){scene.remove(R.H.root);R.H=makeHero(CHARS[pr.c]);scene.add(R.H.root);R.ch=pr.c;R.o=null;}
  if(pr.o!==R.o){R.o=pr.o;wearApply(R.H,wDecode(R.ch,pr.o),R.ch);}
  const H=R.H;
  const pf=pr.f|0;if(H.form!==pf)H.setForm(pf);
  const p=pr.p||[0,0,0,0];
  if(!R.init){R.pos.set(p[0],p[1],p[2]);R.init=true;}
  const dx=p[0]-R.pos.x,dz=p[2]-R.pos.z;
  if(dx*dx+dz*dz>900)R.pos.set(p[0],p[1],p[2]);else{const k=1-Math.exp(-dt*12);R.pos.x+=dx*k;R.pos.y+=(p[1]-R.pos.y)*k;R.pos.z+=dz*k;}
  R.face+=wrapA(p[3]-R.face)*(1-Math.exp(-dt*14));
  const hsp=pr.v||0;R.hp=pr.hp==null?100:pr.hp;R.k=pr.k?1:0;const alive=!R.k;
  let st=pr.s||'idle',ph=0;if(st==='run'){R.run+=dt*hsp*1.25;ph=R.run;}else if(st==='fly'||st==='jump'){ph=Math.min(1,hsp/12);}else if(st==='climb'){R.run+=dt*2;ph=R.run;}
  if(!alive)st='limp';
  H.root.position.copy(R.pos);
  if(!alive){H.root.rotation.set(0,R.face,0);H.root.rotateZ(-Math.PI/2);H.root.position.y+=.13;}
  else{H.root.rotation.z=0;H.root.rotation.x=0;H.root.rotation.y+=wrapA(R.face-H.root.rotation.y)*(1-Math.exp(-dt*16));}
  H.apply(pose(st,t,ph),1-Math.exp(-dt*(st.startsWith('punch')||st==='kick'?28:14)));
  if(st==='idle'||st==='run')H.plant(R.pos.y);
  H.wind=Math.min(1,hsp/14);H.tick(dt,t,st==='charge');H.tailG.rotation.x=tailBase()+Math.min(1,hsp/12)*(pf<3?.9:.3)+Math.sin(t*5)*.06;
  H.root.visible=true;R.ring.position.set(R.pos.x,R.pos.y+.06,R.pos.z);R.ring.visible=alive;
  if(pf>0&&Math.random()<.3)emit(R.pos.x+(Math.random()-.5),R.pos.y+.2,R.pos.z+(Math.random()-.5),1,FORMS[pf].color,{spread:.3,up:2.5,life:.9,size:.14});
  R.fill.style.width=clamp(R.hp,0,100)+'%';
  _dp.set(R.pos.x,R.pos.y+2.1,R.pos.z).project(camera);const tg=R.tag;if(_dp.z<1&&alive){tg.style.display='block';tg.style.left=((_dp.x*.5+.5)*innerWidth)+'px';tg.style.top=((-_dp.y*.5+.5)*innerHeight)+'px';}else tg.style.display='none';
}

/* ---- KO and revive: the game ends only when every player is down ---- */
const othersAlive=()=>{let n=0;NETC.remotes.forEach(R=>{if(!R.k)n++;});return n;};
EXT.netKO=()=>{
  if(!NET.on)return false;
  if(NETC.remotes.size===0)return false;
  if(othersAlive()===0){NET.send('over',{});setTimeout(()=>NET.send('over',{}),250);return false;}
  EXT.ko=10;P.act='down';P.actT=0;P.inv=99;P.vel.set(0,0,0);toast('You are down','Your team can still win. Back up in 10 seconds');return true;
};
function koTick(dt){
  if(!(EXT.ko>0))return;
  EXT.ko-=dt;P.act='down';P.vel.x=P.vel.z=0;P.inv=99;
  if(othersAlive()===0){EXT.ko=0;P.inv=0;P.hp=0;NET.send('over',{});gameOver();return;}
  if(EXT.ko<=0){EXT.ko=0;P.hp=60;P.act=null;P.inv=2;shock(P.pos,FORMS[hero.form].color,7,.7);toast('You are back!','');updHud();}
}

/* ---- per frame ---- */
function stateStr(){
  if(EXT.ko>0)return'limp';
  if(P.act&&P.act!=='transform')return EXT.poseOf(P.act);
  if(P.act==='transform'||hero._charging)return'charge';
  if(P.mantle>0)return'mantle';if(P.climb)return'climb';
  const hs=Math.hypot(P.vel.x,P.vel.z);
  if(!P.onGround)return(P.flying||P.pos.y-terrainH(P.pos.x,P.pos.z)>2.5)?'fly':'jump';
  return hs>1.2?'run':'idle';
}
NET.begin=()=>{
  if(!NET.on||!NETC.room){NET.on=false;return;}
  NET.playing=true;NETC.hitQ={};NETC.shotQ=[];NETC.tmr=0;NETC.hitT=0;NETC.hostGone=0;clearGhosts();clearRemotes();
  $('#rhud').style.display='block';
  NETC.room.presence({ig:1,c:CH.id,o:wCode(CH.id)}).catch(()=>{});
  netNames();
  if(NET.host)NET.send('stg',{i:NET.stage});
};
NET.tick=(dt,T)=>{
  if(!NET.on||!NETC.room||!NET.playing)return;
  // keep the list of other players in step with who is in the room
  const live=new Map();NETC.room.peers().forEach(p=>{if(!p.sameTab&&NETC.roster.has(p.peer)&&p.presence&&p.presence.ig)live.set(p.peer,p);});
  let idx=1;const order=[NETC.hostPeer,...[...NETC.roster].filter(x=>x!==NETC.hostPeer)];
  live.forEach((p,peer)=>{let R=NETC.remotes.get(peer);if(!R){R=addRemote(peer,Math.max(1,order.indexOf(peer)),p.presence.c);netLabels();R.tag.textContent=nameOf(peer,R.idx);if(state==='play')toast(nameOf(peer,R.idx)+' joined','');}R.pr=p.presence;R.gone=0;});
  NETC.remotes.forEach((R,peer)=>{if(!live.has(peer)){R.gone+=dt;if(R.gone>3){const nm=nameOf(peer,R.idx);removeRemote(peer);if(state==='play')toast(nm+' left','');}}});
  if(!NET.host){if(!NETC.remotes.has(NETC.hostPeer)){NETC.hostGone+=dt;if(NETC.hostGone>3&&state==='play'){toast('The host left the game','');EXT.ko=0;P.hp=0;gameOver();}}else NETC.hostGone=0;}
  if(state!=='play')return;
  koTick(dt);
  NETC.remotes.forEach(R=>remoteUpdate(R,dt,T));
  if(!NET.host){ghostTick(dt);const H=NETC.remotes.get(NETC.hostPeer);const pr=H&&H.pr;if(pr){if(pr.w!=null)wave=pr.w;if(pr.e)guestApplyEnemies(pr.e);}}
  // my state, about 8 times a second (the room allows about 40 messages a second per player)
  NETC.tmr+=dt;
  if(NETC.tmr>=.125){NETC.tmr=0;
    const o={p:[r1(P.pos.x),r1(P.pos.y),r1(P.pos.z),r2(P.face)],s:stateStr(),f:hero.form,hp:Math.round(Math.max(0,P.hp)),k:EXT.ko>0?1:0,v:Math.round(Math.hypot(P.vel.x,P.vel.z)*10)/10};
    if(NET.host){o.w=wave;o.e=enemies.filter(e=>!e.dummy).slice(0,24).map(e=>[e.id|0,e.type==='boss'?2:e.type==='rusher'?1:0,r1(e.g.position.x),r1(e.g.position.y),r1(e.g.position.z),r2(e.g.rotation.y),Math.max(0,Math.round(e.hp/e.hpMax*100))]);}
    NETC.room.presence(o).catch(()=>{});
  }
  if(NET.host){
    for(const s of shots){if(s.own==='e'&&!s.n&&s.life>0){s.n=1;const p=s.m.position,v=s.vel;NETC.shotQ.push([r1(p.x),r1(p.y),r1(p.z),r1(v.x),r1(v.y),r1(v.z),Math.round(s.dmg),new THREE.Color(s.col).getHex(),r1(s.m.scale.x)]);}}
    NETC.msgT+=dt;if(NETC.msgT>=.12){NETC.msgT=0;if(NETC.shotQ.length)NET.send('es',{s:NETC.shotQ.splice(0,12)});}
  }else{NETC.hitT+=dt;if(NETC.hitT>=.12){NETC.hitT=0;flushHits();}}
};
if(window.__TEST)window._N={NET,NETC,NETH};

/* nickname: saved with the game, shown to other players in labels and chat */
{const ni=$('#netNick');if(ni){ni.value=S.nick||'';$('#netBtn').addEventListener('click',()=>{ni.value=S.nick||'';});
  ['keydown','keyup','keypress'].forEach(ev=>ni.addEventListener(ev,e=>e.stopPropagation()));
  ni.addEventListener('input',()=>{const v=cleanNick(ni.value);S.nick=v;try{save();}catch(e){}
    if(NETC.room){try{NETC.room.presence({nm:v||null}).catch(()=>{});}catch(e){}}if(window._CHAT)_CHAT.refreshName&&_CHAT.refreshName();});}}
