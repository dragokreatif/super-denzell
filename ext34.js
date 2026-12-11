/* EXT34: ONLINE HIDE & SEEK (Pet Park arena, up to 4 players) + title shortcut */
var HN=HN||{};Object.assign(HN,{seeker:'',phase:'',t:0,seekT:90,kinds:{},found:new Set(),started:false,wait:0,props:new Map(),myProp:null,pingT:0,pingShow:0,tagT:0,last:'',el:null,btns:null,timer:0});
const hnMe=()=>NETC.me||myPeer();
const hnOn=()=>NET.on&&NET.hs&&state==='play';
function hnChip(t){if(!HN.el){const d=document.createElement('div');d.id='hnChip';document.body.appendChild(d);HN.el=d;}HN.el.style.display=t?'block':'none';if(t)HN.el.textContent=t;}
function hnUI(){if(HN.btns)return;const d=document.createElement('div');d.id='hnBtns';d.innerHTML='<button id="hnTag">🔍 TAG</button><button id="hnPing">📡 PING</button>';document.body.appendChild(d);HN.btns=d;
  ['pointerdown','touchstart','mousedown'].forEach(ev=>d.addEventListener(ev,e=>e.stopPropagation()));
  $('#hnTag').onclick=hnTag;$('#hnPing').onclick=hnPing;
  addEventListener('keydown',e=>{if(!hnOn()||document.activeElement.tagName==='INPUT')return;if(e.key==='x'||e.key==='X')hnTag();else if(e.key==='c'||e.key==='C')hnPing();});}
function hnPropFor(R,k){let o=HN.props.get(R.peer);if(o&&o.k===k)return o.g;if(o)scene.remove(o.g);const g=hsProp(k);scene.add(g);HN.props.set(R.peer,{g,k});return g;}
function hnClear(){HN.props.forEach(o=>scene.remove(o.g));HN.props.clear();if(HN.myProp){scene.remove(HN.myProp);HN.myProp=null;}HN.phase='';HN.seeker='';HN.found=new Set();hero.root.visible=true;hnChip('');if(HN.btns)HN.btns.style.display='none';clearTimeout(HN.timer);}
function hnHostRound(){const ids=[...NETC.roster];if(ids.length<2)return;let c=ids.filter(p=>p!==HN.last);if(!c.length)c=ids;const s=c[(Math.random()*c.length)|0];HN.last=s;
  const k={};ids.forEach(p=>{if(p!==s)k[p]=(Math.random()*4)|0;});const d={s,k,hide:15,seek:90};NET.send('hsr',d);hnApplyRound(d);}
function hnApplyRound(d){hnClear();hnUI();HN.seeker=d.s;HN.kinds=d.k||{};HN.phase='hide';HN.t=d.hide||15;HN.seekT=d.seek||90;HN.found=new Set();HN.pingT=0;
  const me=hnMe();if(HN.seeker===me){HN.freeze=P.pos.clone();try{showBanner('YOU ARE THE SEEKER','Eyes closed while they hide…',2);}catch(e){}}
  else{const k=HN.kinds[me];HN.myProp=hsProp(k==null?0:k);scene.add(HN.myProp);try{showBanner('HIDE!','You are a prop — stand still, '+(d.hide||15)+'s head start',2);}catch(e){}}
  try{tone('square',500,800,.2,.1);}catch(e){}}
function hnTag(){if(!hnOn()||HN.phase!=='seek'||HN.seeker!==hnMe())return;if(performance.now()-HN.tagT<500)return;HN.tagT=performance.now();
  let best=null,bd=3.4;NETC.remotes.forEach(R=>{if(HN.kinds[R.peer]==null||HN.found.has(R.peer))return;const d=Math.hypot(R.pos.x-P.pos.x,R.pos.z-P.pos.z);if(d<bd){bd=d;best=R;}});
  if(!best){toast('Nobody close enough','Get within 3 m of a prop');try{tone('sine',300,200,.1,.06);}catch(e){}return;}
  NET.send('hsf',{to:best.peer});hnFound(best.peer);}
function hnPing(){if(!hnOn()||HN.phase!=='seek'||HN.seeker!==hnMe()||HN.pingT>0)return;let bd=1e9;NETC.remotes.forEach(R=>{if(HN.kinds[R.peer]==null||HN.found.has(R.peer))return;bd=Math.min(bd,Math.hypot(R.pos.x-P.pos.x,R.pos.z-P.pos.z));});
  HN.pingT=10;HN.pingShow=4;HN.pingTxt=bd<1e8?'📡 Nearest prop: '+Math.round(bd)+' m':'📡 Nobody left';try{tone('sine',600,1200,.3,.08);}catch(e){}}
function hnFound(peer){if(HN.found.has(peer))return;HN.found.add(peer);const o=HN.props.get(peer);if(o){emit(o.g.position.x,o.g.position.y+.8,o.g.position.z,30,0xffe27a,{spread:3,up:3,life:.8,size:.25});scene.remove(o.g);HN.props.delete(peer);}
  const me=hnMe();if(peer===me){if(HN.myProp){scene.remove(HN.myProp);HN.myProp=null;}hero.root.visible=true;toast('😱 You were found!','You can still watch');try{tone('sawtooth',500,150,.4,.1);}catch(e){}}
  else{const R=NETC.remotes.get(peer);toast('🔍 '+(R?nameOf(peer,R.idx):'A player')+' was found','');try{tone('sine',800,1400,.15,.08);}catch(e){}}
  if(NET.host){const hiders=Object.keys(HN.kinds);if(hiders.length&&hiders.every(p=>HN.found.has(p)))hnHostEnd('seeker');}}
function hnHostEnd(w){if(HN.phase==='end')return;NET.send('hse',{w});hnApplyEnd(w);}
function hnApplyEnd(w){if(HN.phase==='end')return;HN.phase='end';const me=hnMe(),iSeek=HN.seeker===me,won=(w==='seeker')===iSeek;
  try{showBanner(w==='seeker'?'SEEKER WINS!':'HIDERS WIN!',won?'You won! +gems':'Better luck next round',2.4);}catch(e){}
  if(won){const g=lobReward(3,'hsn',12);if(g)toast('🏆 +'+g+' 💎','');}
  hnChip(w==='seeker'?'🔍 Seeker wins!':'🥷 Hiders win!');
  if(NET.host){clearTimeout(HN.timer);HN.timer=setTimeout(()=>{if(hnOn())hnHostRound();},6500);}}
{const xt=EXT.tick;EXT.tick=(dt,T)=>{xt(dt,T);
  const b=document.body;b.classList.toggle('hsOn',!!(NET.on&&NET.hs));
  if(!hnOn()){if(HN.phase||HN.props.size||HN.myProp)hnClear();HN.started=false;HN.wait=0;return;}
  hnUI();const me=hnMe();
  if(NET.host&&!HN.started){HN.wait+=dt;if(HN.wait>3&&(NETC.remotes.size>=NETC.roster.size-1||HN.wait>9)){HN.started=true;hnHostRound();}}
  if(!HN.phase){hnChip('🙈 Hide & Seek — waiting for the round…');HN.btns.style.display='none';return;}
  const rd=Math.min(.05,dt);
  if(HN.phase==='hide'||HN.phase==='seek'){HN.t-=rd;
    if(HN.phase==='hide'&&HN.t<=0){HN.phase='seek';HN.t=HN.seekT;try{showBanner('SEEK!','Find them all',1.4);tone('square',700,1100,.3,.12);}catch(e){}}
    else if(HN.phase==='seek'&&HN.t<=0&&NET.host)hnHostEnd('hiders');}
  if(HN.pingT>0)HN.pingT=Math.max(0,HN.pingT-rd);if(HN.pingShow>0)HN.pingShow-=rd;
  const iSeek=HN.seeker===me,left=Math.ceil(Math.max(0,HN.t));
  // my own look
  if(iSeek){if(HN.phase==='hide'&&HN.freeze){P.pos.x=HN.freeze.x;P.pos.z=HN.freeze.z;P.vel.x=P.vel.z=0;}hero.root.visible=true;}
  else if(HN.myProp&&!HN.found.has(me)){hero.root.visible=false;HN.myProp.position.set(P.pos.x,P.pos.y,P.pos.z);HN.myProp.rotation.y=P.face||0;}
  // everybody else
  NETC.remotes.forEach(R=>{const k=HN.kinds[R.peer];if(k==null||HN.found.has(R.peer)||R.peer===HN.seeker)return;
    const g=hnPropFor(R,k);g.position.set(R.pos.x,R.pos.y,R.pos.z);R.H.root.visible=false;R.ring.visible=false;R.tag.style.display='none';});
  HN.props.forEach((o,p)=>{if(!NETC.remotes.has(p)){scene.remove(o.g);HN.props.delete(p);}});
  // seekers' name tags stay; hiders see the seeker as a normal hero
  // UI
  const showB=iSeek&&HN.phase==='seek';HN.btns.style.display=showB?'flex':'none';$('#hnPing').textContent=HN.pingT>0?'📡 '+Math.ceil(HN.pingT)+'s':'📡 PING';
  let txt='';const hidersLeft=Object.keys(HN.kinds).filter(p=>!HN.found.has(p)).length;
  if(HN.phase==='hide')txt=iSeek?'🙈 Eyes closed… '+left+'s':'🥷 Hide! '+left+'s';
  else if(HN.phase==='seek')txt=(iSeek?'🔍 Seeker':'🥷 '+(HN.found.has(me)?'Found':'Hiding'))+'  ·  '+hidersLeft+' hidden  ·  '+left+'s'+(iSeek&&HN.pingShow>0?'  ·  '+HN.pingTxt:'');
  else if(HN.phase==='end')txt=HN.el&&HN.el.textContent;
  hnChip(txt);
  const bl=$('#hnBlind');if(!bl){const d=document.createElement('div');d.id='hnBlind';document.body.appendChild(d);}
  $('#hnBlind').style.display=(iSeek&&HN.phase==='hide')?'block':'none';
};}
{const lv=NET.leave;NET.leave=function(){hnClear();return lv.apply(this,arguments);};}
Object.assign(NETH,{hsr:(d)=>{if(!NET.on||!NET.hs||NET.host)return;if(typeof d.s!=='string')return;hnApplyRound(d);},
  hsf:(d)=>{if(!hnOn()||typeof d.to!=='string')return;hnFound(d.to);},
  hse:(d)=>{if(!hnOn())return;hnApplyEnd(d.w==='seeker'?'seeker':'hiders');}});
/* title shortcut -> solo lobby game */
{const b=document.createElement('button');b.id='hsBtn';b.textContent='🙈 Hide & Seek';($('#mgrid')||$('#menu')).appendChild(b);
 b.onclick=()=>{if(state!=='title')return;HS.auto=true;const lb=$('#lobBtn');lb&&lb.click();};}
{const le=lobbyEnter;lobbyEnter=function(){le.apply(this,arguments);if(HS.auto){HS.auto=false;setTimeout(()=>{if(LOB.on&&!HS.mode)try{hsSheet();}catch(e){}},2200);}};}
if(window.__TEST)Object.assign(window._LOB,{HN,hnApplyRound,hnApplyEnd,hnFound});
