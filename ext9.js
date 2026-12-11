/* ---------- Pet Park: animals (models, behaviour, interaction) ---------- */
const PET={on:false,g:null,park:null,pets:[],fish:[],ducks:[],ponds:[],bowls:[],treats:[],flakes:[],toys:[],bf:[],spots:[],hearts:0,tag:null,kickT:0,seek:null,time:.3,wx:'clear',timeMode:'auto',lockSun:false,trickI:0,snapT:0,gift:0,cast:null};
const rr=(a,b)=>a+Math.random()*(b-a);
const isG=()=>NET.on&&NET.pk&&!NET.host,isH=()=>NET.on&&NET.pk&&NET.host;
const ST=['idle','walk','follow','followPet','playmate','gather','chase','fetch','toTreat','toBowl','eat','happy','play','trick','hide','sleep'];
function mulb(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function fwd(a,x){NET.send('act',Object.assign({a,p:[r1(P.pos.x),r1(P.pos.y),r1(P.pos.z),r2(P.face)]},x||{}));}
function plPos(p){if(p.st==='gather'&&p.gpeer){const R=NETC.remotes.get(p.gpeer);if(R)return R.pos;}
  if(!isH())return P.pos;let best=P.pos,bd=p.pos.distanceToSquared(P.pos);NETC.remotes.forEach(R=>{const d=p.pos.distanceToSquared(R.pos);if(d<bd){bd=d;best=R.pos;}});return best;}
function withPlayer(R,pp,fn){const sp=P.pos.clone(),sf=P.face,sv=P.vel.clone();P.pos.set(pp?pp[0]:R.pos.x,pp?pp[1]:R.pos.y,pp?pp[2]:R.pos.z);P.face=pp?pp[3]:R.face;P.vel.set(0,0,0);PET.actor=R.peer;MUTE=true;MUTEQ.length=0;
  try{fn();}finally{MUTE=false;PET.actor=null;P.pos.copy(sp);P.face=sf;P.vel.copy(sv);}
  if(MUTEQ.length){NET.send('fb',{to:R.peer,t:String(MUTEQ[0][0]),s:String(MUTEQ[0][1]||'')});MUTEQ.length=0;}}
const NAMES={cat:['Mimi','Luna','Mochi','Tigger','Shadow','Patches'],dog:['Buddy','Daisy','Scout'],bear:['Bobo','Teddy'],raccoon:['Rocky','Coco','Bandit'],mouse:['Pip','Squeak','Nibbles','Peanut','Cheddar','Whisk'],bunny:['Clover','Snowy','Biscuit'],duck:['Quackers','Puddles','Waddles','Daffy'],fox:['Ember'],pony:['Sparkle'],fish:['Goldie','Bubbles','Sunny','Koi','Finn']};
const EMO={panda:'🐼',capybara:'🦫',arctic:'🐺',cat:'🐱',dog:'🐶',bear:'🐻',raccoon:'🦝',mouse:'🐭',bunny:'🐰',duck:'🦆',fox:'🦊',pony:'🦄',fish:'🐟'};
const FAVE={panda:'Bamboo shoots',capybara:'Orange slices',arctic:'Snow berries',cat:'Fish snacks',dog:'Bones',bear:'Honey cookies',raccoon:'Shiny snacks',mouse:'Cheese bits',bunny:'Carrots',duck:'Bread crumbs',fox:'Berries',pony:'Sugar cubes',fish:'Fish flakes'};
const _ps=(par,r,x,y,z,mat,sx=1,sy=1,sz=1,seg=10)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,seg,Math.max(6,seg-3)),mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);par.add(m);return m;};
const _cy=(par,rt,rb,h,x,y,z,mat,seg=7)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),mat);m.position.set(x,y,z);par.add(m);return m;};
const _cn=(par,r,h,x,y,z,mat,seg=5)=>{const m=new THREE.Mesh(new THREE.ConeGeometry(r,h,seg),mat);m.position.set(x,y,z);par.add(m);return m;};
const PMt=(c,r=.9,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r,metalness:0},o||{}));
/* fur: a painted texture gives the coat its colour, markings and a fuzzy bump */
const FURC={};
function furMat(col,pat,dark){const k=col+'_'+pat+'_'+dark;if(FURC[k])return FURC[k];
  const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');const base=new THREE.Color(col).multiplyScalar(.82),dk=new THREE.Color(dark!=null?dark:col).multiplyScalar(.7);
  const cs=o=>'#'+o.getHexString();x.fillStyle=cs(base);x.fillRect(0,0,256,256);
  if(pat==='tabby'){x.fillStyle=cs(dk);for(let i=0;i<9;i++){x.globalAlpha=.55;x.beginPath();const px=i*30+Math.random()*8;x.moveTo(px,0);x.bezierCurveTo(px+16,80,px-16,160,px+8,256);x.lineTo(px+18,256);x.bezierCurveTo(px-4,160,px+28,80,px+12,0);x.fill();}}
  if(pat==='calico'||pat==='patch'){const cols=pat==='calico'?[0xf0902e,0x2a2a30]:[0xf6f2ea];for(let i=0;i<6;i++){x.globalAlpha=.95;x.fillStyle=cs(new THREE.Color(cols[i%cols.length]).multiplyScalar(.8));x.beginPath();x.ellipse(Math.random()*256,Math.random()*256,rr(28,60),rr(20,48),Math.random()*3,0,6.28);x.fill();}}
  if(pat==='spots'){x.fillStyle=cs(dk);for(let i=0;i<14;i++){x.globalAlpha=.8;x.beginPath();x.arc(Math.random()*256,Math.random()*256,rr(6,16),0,6.28);x.fill();}}
  x.globalAlpha=1;for(let i=0;i<2600;i++){const l=Math.random()<.5;x.strokeStyle=l?'rgba(255,255,255,.05)':'rgba(0,0,0,.05)';x.lineWidth=1.2;const px=Math.random()*256,py=Math.random()*256;x.beginPath();x.moveTo(px,py);x.lineTo(px+rr(-2,2),py+rr(4,10));x.stroke();}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;
  return FURC[k]=new THREE.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:.35,roughness:1,metalness:0});}

/* ---- the quadruped builder: cat, dog, bear, raccoon, mouse, bunny, fox, pony ---- */
function buildAnimal(o){
  const A={kind:o.kind,g:new THREE.Group(),legs:[],tail:[],ears:[],eyes:[],lids:[],s:o.s,gait:o.gait||'trot',ph:Math.random()*6,hats:null};
  const m=furMat(o.col,o.pat,o.patCol),bm=o.belly!=null?furMat(o.belly,'plain'):m,dk=PMt(o.dark!=null?o.dark:0x1a1a1e,.8),pk=PMt(0xe88aa6,.8),wh=PMt(0xffffff,.4);
  const pose=new THREE.Group();A.g.add(pose);A.pose=pose;
  const L=o.L,by=o.legH+Math.max(o.rc,o.rh)*.85;A.bodyY=by;
  const body=new THREE.Group();body.position.y=by;pose.add(body);A.body=body;
  const ch=_ps(body,o.rc,0,o.rc*.05,L*.22,m,o.cw||1,1,1.18,14);const hp=_ps(body,o.rh,0,0,-L*.22,m,o.hw||1,.96,1.15,14);
  _ps(body,(o.rc+o.rh)*.46,0,-.01,0,m,.98,.95,1.4,12);
  _ps(body,o.rc*.8,0,-o.rc*.45,L*.18,bm,.85,.6,1.25,10);   // pale belly and chest
  if(o.bib)_ps(body,o.rc*.5,0,o.rc*.2,L*.38,furMat(o.belly||0xffffff,'plain'),.8,1,.6,8);
  if(o.neck){_ps(body,o.rc*.55,0,o.rc*.7,L*.4,m,.9,1.4,.9,10).rotation.x=.9;}
  const head=new THREE.Group();head.position.set(0,o.rc*(o.neck?1.35:.62),L*(o.neck?.55:.46));body.add(head);A.head=head;
  const hr=o.hr;_ps(head,hr,0,0,0,m,1,.95,1.02,16);
  // muzzle + nose
  const ml=o.snout==='long'?1.7:o.snout==='bear'?1.15:o.snout==='horse'?2.2:.85;
  const mz=_ps(head,hr*(o.snout==='horse'?.55:.5),0,-hr*.28,hr*(.5+ml*.3),bm,1,.82,ml,12);
  _ps(head,hr*.13,0,-hr*.12+(o.snout==='horse'?-hr*.2:0),hr*(.85+ml*.55),o.noseCol!=null?PMt(o.noseCol,.35):dk,1.2,.9,.9,8);
  if(o.mask){for(const s of[-1,1])_ps(head,hr*.34,s*hr*.42,hr*.12,hr*.78,dk,1.35,.95,.45,10);}
  if(o.blaze)_ps(head,hr*.22,0,hr*.35,hr*.9,wh,.7,2.2,.4,8);
  // eyes with lids so they can blink and close
  for(const s of[-1,1]){const eg=new THREE.Group();eg.position.set(s*hr*.44,hr*.14,hr*.84);head.add(eg);
    const e=_ps(eg,hr*.17,0,0,0,PMt(o.eyeCol||0x1b1208,.15,{emissive:o.eyeGlow||0x000000}),1,1.15,.75,10);_ps(eg,hr*.05,hr*.04,hr*.07,hr*.1,wh,1,1,1,6);_ps(eg,hr*.025,-hr*.05,-hr*.05,hr*.1,wh,1,1,1,5);
    const lid=_ps(eg,hr*.185,0,hr*.1,hr*.01,m,1,.02,.8,10);lid.scale.y=.02;lid.visible=true;A.lids.push(lid);A.eyes.push(e);}
  if(o.blush)for(const s of[-1,1])_ps(head,hr*.17,s*hr*.64,-hr*.15,hr*.7,PMt(0xff8fb0,.9),1,.6,.4,7);
  if(o.cheek)for(const s of[-1,1]){const c=_cn(head,hr*.22,hr*.5,s*hr*.85,-hr*.2,hr*.15,m,4);c.rotation.z=s*1.45;}
  // ears
  for(const s of[-1,1]){let e;
    if(o.ears==='point'){e=_cn(head,hr*.4,hr*.82,s*hr*.55,hr*.86,-hr*.02,m,4);e.rotation.z=-s*.26;_cn(e,hr*.26,hr*.58,0,-hr*.04,hr*.12,pk,4);}
    else if(o.ears==='fox'){e=_cn(head,hr*.4,hr*1.05,s*hr*.55,hr*.95,-hr*.05,m,4);e.rotation.z=-s*.2;_cn(e,hr*.24,hr*.7,0,-hr*.06,hr*.1,dk,4);}
    else if(o.ears==='floppy'){e=_ps(head,hr*.5,s*hr*.8,hr*.2,-hr*.05,furMat(o.earCol!=null?o.earCol:o.col,'plain'),.35,1.05,.7,10);e.rotation.z=s*.28;}
    else if(o.ears==='long'){e=_ps(head,hr*.3,s*hr*.35,hr*1.5,-hr*.1,m,.55,2.6,.4,10);e.rotation.z=-s*.12;_ps(e,hr*.2,0,0,hr*.1,pk,.5,2.2,.4,8);}
    else if(o.ears==='big'){e=_ps(head,hr*.95,s*hr*.85,hr*.75,-hr*.1,m,1,1,.2,14);_ps(e,hr*.68,0,0,hr*.1,pk,1,1,.4,12);e.rotation.y=s*.35;}
    else if(o.ears==='horse'){e=_cn(head,hr*.3,hr*.7,s*hr*.45,hr*.98,-hr*.2,m,4);e.rotation.z=-s*.12;}
    else{e=_ps(head,hr*.36,s*hr*.62,hr*.84,-hr*.05,o.earDark?dk:m,1,1,.65,10);_ps(e,hr*.2,0,0,hr*.12,pk,1,1,.5,7);}
    A.ears.push(e);}
  if(o.horn){const hn=_cn(head,hr*.1,hr*.95,0,hr*1.15,hr*.35,PMt(0xfff2c0,.3,{emissive:0x403010}),6);hn.rotation.x=.45;}
  if(o.mane){const cols=[0xff6fae,0xffc23a,0x6ec1ef,0xb99be8,0x7fe0a0,0xff8a50];for(let i=0;i<7;i++){const b=_ps(body,.075,0,o.rc*(1.0+i*.17),L*(.2+i*.075),PMt(cols[i%6],.7),1.1,1.7,.9,7);A.tail.push(b);}}
  // legs: upper + lower with a paw (front pair at the chest, back pair at the hips)
  for(let i=0;i<4;i++){const fr=i<2,sd=i%2?1:-1;const piv=new THREE.Group();piv.position.set(sd*(fr?o.rc:o.rh)*.62*(o.stance||1),by-o.rc*.35,(fr?1:-1)*L*.22);pose.add(piv);
    const lm=o.legCol!=null?furMat(o.legCol,'plain'):m,H=o.legH+o.rc*.3;
    const up=_cy(piv,o.lw,o.lw*.82,H,0,-H/2,0,lm,8);const paw=_ps(piv,o.lw*1.25,0,-H+o.lw*.4,o.lw*.55,lm,1,.62,1.5,8);
    piv.userData={fr,H};A.legs.push(piv);}
  // tail
  const tr=new THREE.Group();tr.position.set(0,o.rh*.2,-L*.22-o.rh*.9);body.add(tr);A.tailRoot=tr;let par=tr;const T=o.tail,n=T==='pom'||T==='puff'?1:T==='thin'?7:T==='ring'?6:T==='horse'?7:5;
  for(let i=0;i<n;i++){const g=new THREE.Group();g.position.z=i?-(o.tl||.06):0;par.add(g);
    const tm=T==='ring'?(i%2?dk:furMat(0x9a9aa4,'plain')):T==='thin'?pk:T==='horse'?PMt([0xff6fae,0xffc23a,0x6ec1ef,0xb99be8,0x7fe0a0,0xff8a50,0xff6fae][i],.7):(T==='fox'&&i>=n-1?wh:m);
    const rad=T==='thin'?o.tr*.32:T==='ring'?o.tr*(1+i*.06):T==='puff'?o.tr:T==='pom'?o.tr:T==='horse'?o.tr*(1.1-i*.05):T==='fox'?o.tr*(.8+Math.sin(i/(n-1)*3)*.5):o.tr*(1-i*.04);
    _ps(g,rad,0,0,-(o.tl||.06)*.5,tm,1,1,T==='thin'?2:T==='horse'?1.9:T==='pom'||T==='puff'?1:2.1,8);
    g.rotation.x=T==='catlong'?.36:T==='thin'?.1:T==='ring'?.15:T==='dog'?.7:T==='horse'?-.1:T==='fox'?.12:0;A.tail.push(g);par=g;}
  // soft shadow blob
  const sh=new THREE.Mesh(new THREE.CircleGeometry(1,18),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.3,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.012;sh.scale.set(Math.max(o.rc,o.rh)*1.8,L*.95,1);A.shadow=sh;A.g.add(sh);
  A.g.scale.setScalar(o.s);return A;
}
const SPECS={
 cat:v=>({kind:'cat',col:v.col,pat:v.pat||'plain',patCol:v.patCol,belly:v.belly,s:v.s||1.7,L:.42,rc:.11,rh:.105,legH:.14,lw:.027,hr:.105,ears:'point',tail:'catlong',tr:.032,tl:.075,blush:true,cheek:true,noseCol:0xff8fa8,eyeCol:v.eye||0x3a8a3a,eyeGlow:0x0a2a0a,legCol:v.legCol,stance:.85}),
 dog:v=>({kind:'dog',col:v.col,pat:v.pat||'plain',belly:v.belly,s:v.s||1.8,L:.55,rc:.14,rh:.13,legH:.2,lw:.04,hr:.115,ears:'floppy',earCol:v.earCol,snout:'long',tail:'dog',tr:.04,tl:.07,noseCol:0x15100c,bib:true,legCol:v.legCol}),
 bear:v=>({kind:'bear',col:v.col,belly:0xd8b890,s:v.s||2.4,L:.62,rc:.21,rh:.22,legH:.14,lw:.085,hr:.16,ears:'round',snout:'bear',tail:'pom',tr:.07,tl:.05,noseCol:0x1a100c,cw:1.05,hw:1.05,stance:.95}),
 raccoon:()=>({kind:'raccoon',col:0x8d8f98,belly:0xe8e6e2,dark:0x25252b,mask:true,s:1.7,L:.5,rc:.14,rh:.15,legH:.1,lw:.04,hr:.12,ears:'round',earDark:true,snout:'long',tail:'ring',tr:.055,tl:.07,legCol:0x3a3a42,noseCol:0x1a1a1e}),
 mouse:v=>({kind:'mouse',col:v.col,belly:0xf6eee6,s:1.7,gait:'scurry',L:.2,rc:.06,rh:.065,legH:.035,lw:.016,hr:.055,ears:'big',snout:'long',tail:'thin',tr:.04,tl:.06,blush:true,noseCol:0xff8fa8}),
 bunny:v=>({kind:'bunny',col:v.col,belly:0xfaf4ee,s:1.7,gait:'hop',L:.36,rc:.09,rh:.13,legH:.06,lw:.03,hr:.085,ears:'long',tail:'puff',tr:.05,tl:.05,blush:true,noseCol:0xff8fa8,hw:1.15}),
 fox:()=>({kind:'fox',col:0xdc7a2c,belly:0xf7efe4,s:1.8,L:.55,rc:.11,rh:.11,legH:.2,lw:.03,hr:.1,ears:'fox',snout:'long',tail:'fox',tr:.08,tl:.09,noseCol:0x15100c,legCol:0x3a2a22,eyeCol:0x4a2a08}),
 panda:()=>({kind:'panda',col:0xf6f6f6,belly:0xffffff,dark:0x1c1c22,mask:true,s:2.3,L:.6,rc:.2,rh:.2,legH:.14,lw:.085,hr:.15,ears:'round',earDark:true,snout:'bear',tail:'pom',tr:.05,tl:.04,legCol:0x1c1c22,noseCol:0x111114,cw:1.05,hw:1.05,stance:.95}),
 capybara:()=>({kind:'capybara',col:0x9a6c44,belly:0xb98a62,s:2,L:.62,rc:.17,rh:.16,legH:.09,lw:.055,hr:.13,ears:'round',snout:'long',tail:'puff',tr:.03,tl:.03,noseCol:0x1a100c,legCol:0x7d5232}),
 arctic:()=>({kind:'arctic',col:0xf4f8fc,belly:0xffffff,s:1.8,L:.55,rc:.11,rh:.11,legH:.2,lw:.03,hr:.1,ears:'fox',snout:'long',tail:'fox',tr:.08,tl:.09,noseCol:0x15100c,legCol:0xc4d0dc,eyeCol:0x3a7ac8}),
 pony:()=>({kind:'pony',col:0xf6f0f4,belly:0xffffff,s:2.2,L:.95,rc:.2,rh:.21,legH:.5,lw:.045,hr:.115,ears:'horse',snout:'horse',neck:1,tail:'horse',tr:.075,tl:.1,noseCol:0xe88aa6,horn:true,mane:true,eyeCol:0x6a2a8a,eyeGlow:0x1a0a2a})
};
/* ducks, fish, butterflies */
function buildDuck(col){const g=new THREE.Group(),m=PMt(col,.7),w=PMt(0xffffff,.6),o=PMt(0xff9a2a,.6),dk=PMt(0x101010,.3);
  const body=_ps(g,.2,0,.2,0,m,.85,.7,1.3,12);_ps(g,.12,0,.2,-.28,m,.7,.6,.9,10).rotation.x=.4;
  const neck=new THREE.Group();neck.position.set(0,.3,.17);g.add(neck);_ps(neck,.07,0,.05,.02,m,1,1.5,1,8);
  const head=new THREE.Group();head.position.set(0,.22,.03);neck.add(head);_ps(head,.095,0,0,0,col===0xf4e9a0?m:PMt(0x2a7a5a,.6),1,1,1.05,10);
  const beak=_ps(head,.05,0,-.02,.1,o,1.2,.5,1.5,7);for(const s of[-1,1])_ps(head,.016,s*.05,.03,.07,dk,1,1,1,5);
  const wings=[];for(const s of[-1,1]){const wg=_ps(g,.14,s*.19,.22,-.02,m,.22,.7,1.2,8);wg.rotation.z=s*.12;wings.push(wg);}
  const feet=[];for(const s of[-1,1]){const f=_ps(g,.05,s*.07,.03,.03,o,1.2,.2,1.5,6);feet.push(f);}
  const sh=new THREE.Mesh(new THREE.CircleGeometry(1,16),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.25,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.012;sh.scale.set(.22,.34,1);g.add(sh);
  return{g,body,neck,head,wings,feet,sh};}
function buildFish(col,spots){const g=new THREE.Group(),m=PMt(col,.4,{metalness:.1}),w=PMt(0xffffff,.4),dk=PMt(0x101010,.3);
  _ps(g,.12,0,0,0,m,.55,.6,1.5,10);if(spots)_ps(g,.07,0,.06,-.02,PMt(spots,.4),.7,.4,1.1,7);
  const tail=new THREE.Group();tail.position.z=-.17;g.add(tail);_ps(tail,.1,0,0,-.08,m,.15,.7,1.2,7);
  _ps(g,.06,0,.1,-.02,m,.12,1,1.1,6);for(const s of[-1,1]){_ps(g,.018,s*.05,.04,.14,dk,1,1,1,5);_ps(g,.06,s*.07,-.04,0,m,.12,.45,1,5).rotation.z=s*.6;}
  g.scale.setScalar(1.5);return{g,tail};}
function buildButterfly(col){const g=new THREE.Group(),m=PMt(col,.6,{side:THREE.DoubleSide,emissive:col,emissiveIntensity:.25});const wl=[];
  for(const s of[-1,1]){const w=new THREE.Group();g.add(w);const a=_ps(w,.08,s*.07,0,0,m,1,.1,.9,8);const b=_ps(w,.05,s*.05,0,-.07,m,1,.1,.8,6);wl.push(w);}
  _ps(g,.015,0,0,0,PMt(0x222222,.5),.6,.6,3,6);return{g,wl};}

/* ---- ground helpers ---- */
const platR=()=>0;
function flatAt(x,z,r,tol){const h=terrainH(x,z);for(let i=0;i<8;i++){const a=i*.785,hh=terrainH(x+Math.cos(a)*r,z+Math.sin(a)*r);if(Math.abs(hh-h)>tol)return false;}
  for(const c of colliders){if(c.solid===false)continue;if(Math.hypot(x-c.x,z-c.z)<c.r+r+.3)return false;}
  for(const pd of PET.ponds)if(Math.hypot(x-pd.x,z-pd.z)<pd.R+r+.3)return false;return Math.hypot(x,z)<150;}
const gY=(x,z,y)=>groundAt(x,z,y+.6,true);
function parkSpot(rmin,rmax,r,tol,tries=200){for(let i=0;i<tries;i++){const a=Math.random()*6.283,d=rr(rmin,rmax),x=Math.cos(a)*d,z=Math.sin(a)*d;if(flatAt(x,z,r,tol))return{x,z};}return{x:rr(-5,5),z:rr(-5,5)};}

/* ---- the animals ---- */
function addPet(kind,v,name,at,baby,parent){
  const c=at||parkSpot(4,26,.9,.3);const A=buildAnimal(SPECS[kind](v||{}));if(baby)A.g.scale.multiplyScalar(.55);PET.g.add(A.g);
  const sp0=({cat:3,dog:3.6,bear:1.9,raccoon:2.4,mouse:3.6,bunny:3.2,fox:3.8,pony:4.2})[kind];
  const id=kind+':'+name;
  const p={A,kind,id,name:(S.petNames&&S.petNames[id])||name,pos:new THREE.Vector3(c.x,gY(c.x,c.z,1),c.z),hd:Math.random()*6.28,st:'idle',tm:rr(.5,3),tgt:new THREE.Vector3(),hunger:rr(.1,.5),energy:rr(.5,1),bond:(S.petBond&&S.petBond[id])||0,hop:0,sp:sp0*(baby?1.15:1),talk:0,baby:!!baby,parent:parent||null,hat:0,blinkT:rr(1,4),trick:null,tt:0,roll:0,pitch:0,carry:null,sitting:0};
  p.A.g.position.copy(p.pos);p.spec=[kind,v||{},name,baby?1:0,parent?PET.pets.indexOf(parent):-1,r1(c.x),r1(c.z)];PET.pets.push(p);if(isH()&&PET.base!=null)PET.plT=0;return p;}
function levelOf(p){return p.bond>=20?3:p.bond>=10?2:p.bond>=5?1:0;}
function addHearts(n,p){qAdd('hearts',n);PET.hearts+=n;score=PET.hearts;S.petHearts=(S.petHearts||0)+n;if(isG())return;if(p){p.bond+=n;S.petBond=S.petBond||{};S.petBond[p.id]=p.bond;
  const lv=levelOf(p);if(lv>(p._lv||0)){p._lv=lv;toast(p.name+' likes you more!',['','Friends','Best friends','Family'][lv]+' level '+lv);tone('sine',600,1200,.3,.08);}
  // grown-ups with enough love have a baby
  if(!p.baby&&p.bond>=10&&!p._baby&&['cat','bear','mouse','bunny'].includes(p.kind)&&!(S.babies&&S.babies[p.id])){p._baby=true;S.babies=S.babies||{};S.babies[p.id]=1;
    const nm=({cat:'Kit',bear:'Cub',mouse:'Wee',bunny:'Pom'})[p.kind]+' '+p.name[0];const b=addPet(p.kind,{col:p.kind==='cat'?0xe8c07a:p.kind==='bear'?0xa57040:p.kind==='mouse'?0xd8d0c8:0xf0e8de,pat:p.kind==='cat'?'tabby':'plain',patCol:0x9a6a30,belly:0xfff0dc},nm,{x:p.pos.x+1,z:p.pos.z+1},true,p);
    toast('A baby!',p.name+' has a baby '+p.kind+' named '+nm);emit(b.pos.x,b.pos.y+.5,b.pos.z,40,0xff9ad0,{spread:1.2,up:3,life:1.4,size:.4});}
  if(!PET.fox&&(S.petHearts||0)>=60){PET.fox=addPet('fox',{},'Ember',{x:P.pos.x+8,z:P.pos.z+8});toast('A secret friend!','A fox named Ember came out of the woods');}
  if(!PET.arctic&&(S.petHearts||0)>=100){PET.arctic=addPet('arctic',{},'Frost',{x:P.pos.x+9,z:P.pos.z-9});toast('A snowy friend!','An arctic fox named Frost has arrived');}
  if(!PET.pony&&(S.petHearts||0)>=150){PET.pony=addPet('pony',{},'Sparkle',{x:P.pos.x-9,z:P.pos.z+9});toast('A magical friend!','A unicorn named Sparkle has appeared');}}
  S.bookDirty=1;}
function love(p,n,y){qAdd('pet');if(txAdd('patN')>=50)ach('pat50');addHearts(n,p);emit(p.pos.x,p.pos.y+(y||.6)*(p.A.s||1),p.pos.z,10*Math.max(1,n),0xff5a8a,{spread:.5,up:2.8,life:1.2,size:.35});}

function petStart(){if(NET.on&&NET.pk){const mr=Math.random;Math.random=mulb(NET.seed|0);try{petStartInner();}finally{Math.random=mr;}}else petStartInner();}
function petStartInner(){
  petStop();PET.on=true;PET.hearts=0;score=0;const G=PET.g=new THREE.Group();scene.add(G);
  PET.fox=PET.pony=PET.arctic=null;
  if(typeof parkBuild==='function')parkBuild(G);
  const c=(n,v,nm)=>addPet(n,v,nm);
  c('cat',{col:0xe89a4a,pat:'tabby',patCol:0xa8581c,belly:0xffe8c8},'Mimi');c('cat',{col:0x8b8f99,pat:'tabby',patCol:0x5a5f6a,belly:0xdedede},'Luna');
  c('cat',{col:0xf4f0ea,belly:0xffffff,eye:0x4aa0d8},'Mochi');c('cat',{col:0x24242a,belly:0x3a3a42,eye:0xe8c030},'Shadow');c('cat',{col:0xf6f0e8,pat:'calico',belly:0xffffff},'Patches');
  c('dog',{col:0xd8a050,belly:0xf6e4c0,earCol:0xb87a30},'Buddy');c('dog',{col:0xb98050,pat:'patch',belly:0xffffff,earCol:0x6a4020},'Daisy');
  c('bear',{col:0x8a5a34,s:2.5},'Bobo');c('bear',{col:0xa9724a,s:1.9},'Teddy');
  c('raccoon',{},'Rocky');c('raccoon',{},'Coco');c('raccoon',{},'Bandit');
  [0xb7b7bf,0xf1ece4,0xc9a27a,0x9a9aa6,0xd8c0a0,0x7a7a86].forEach((cl,i)=>c('mouse',{col:cl},NAMES.mouse[i]));
  [0xf4efe8,0xb89a7a,0x9a9a9e].forEach((cl,i)=>c('bunny',{col:cl},NAMES.bunny[i]));
  c('panda',{},'Bamboo');c('panda',{},'Mei');c('capybara',{},'Capy');c('capybara',{},'Bara');
  PET.base=PET.pets.length;PET.snT=0;PET.plT=0;PET.tid=0;PET._lastHt=null;
  if(!(NET.on&&NET.pk)){if((S.petHearts||0)>=60)PET.fox=addPet('fox',{},'Ember');if((S.petHearts||0)>=100)PET.arctic=addPet('arctic',{},'Frost');if((S.petHearts||0)>=150)PET.pony=addPet('pony',{},'Sparkle');}
  // babies already born stay born
  if(!(NET.on&&NET.pk))for(const p of PET.pets.slice()){if(S.babies&&S.babies[p.id]&&!p.baby){p._baby=true;addPet(p.kind,{col:p.kind==='cat'?0xe8c07a:p.kind==='bear'?0xa57040:p.kind==='mouse'?0xd8d0c8:0xf0e8de,pat:p.kind==='cat'?'tabby':'plain',patCol:0x9a6a30,belly:0xfff0dc},({cat:'Kit',bear:'Cub',mouse:'Wee',bunny:'Pom'})[p.kind]+' '+p.name[0],{x:p.pos.x+1,z:p.pos.z+1},true,p);}}
  if(!PET.tag){PET.tag=document.createElement('div');PET.tag.id='petTag';document.body.appendChild(PET.tag);}
  PET.tag.style.display='none';document.body.classList.add('pets');
  toast('Pet Park','No enemies here. Be nice and have fun!');
}
function petStop(){
  PET.on=false;document.body.classList.remove('pets');
  if(typeof parkEnd==='function')parkEnd();
  if(PET.g){scene.remove(PET.g);PET.g.traverse(o=>{if(o.geometry)o.geometry.dispose();});PET.g=null;}
  PET.pets=[];PET.fish=[];PET.ducks=[];PET.ponds=[];PET.bowls=[];PET.treats=[];PET.flakes=[];PET.toys=[];PET.bf=[];PET.spots=[];PET.seek=null;PET.cast=null;
  if(PET.tag)PET.tag.style.display='none';
}
function makePond(G,x,z,R){
  const y=gY(x,z,1);const water=new THREE.Mesh(new THREE.CircleGeometry(R,44),new THREE.MeshStandardMaterial({color:0x3fb4e6,roughness:.08,metalness:.35,transparent:true,opacity:.6,emissive:0x0a3a5a,emissiveIntensity:.35}));
  water.rotation.x=-Math.PI/2;water.position.set(x,y+.14,z);G.add(water);
  const bed=new THREE.Mesh(new THREE.CircleGeometry(R+.25,32),new THREE.MeshStandardMaterial({color:0x2c5a46,roughness:1}));bed.rotation.x=-Math.PI/2;bed.position.set(x,y+.04,z);G.add(bed);
  const rock=PMt(0x8d8478,.95);for(let i=0;i<20;i++){const a=i/20*6.283+Math.random()*.2,s=rr(.22,.36);const r=_ps(G,s,x+Math.cos(a)*(R+.25),y+s*.35,z+Math.sin(a)*(R+.25),rock,1.1,.7,1,6);r.rotation.y=Math.random()*3;}
  for(let i=0;i<5;i++){const a=Math.random()*6.283,d=rr(.3,R*.7);const lp=new THREE.Mesh(new THREE.CircleGeometry(.34,10,0,5.6),PMt(0x3f9a4a,.8,{side:THREE.DoubleSide}));lp.rotation.x=-Math.PI/2;lp.position.set(x+Math.cos(a)*d,y+.16,z+Math.sin(a)*d);G.add(lp);if(i<2)_ps(G,.08,lp.position.x,y+.2,lp.position.z,PMt(0xff9ad0,.6),1,.6,1,7);}
  const pond={x,z,y:y+.14,R,water};PET.ponds.push(pond);colliders.push({x,z,r:R+.6,rt:R+.5,top:99,mesh:false,pond:true});
  const cols=[[0xff8a2a,0xffffff],[0xffc23a,null],[0xf4f0e8,0xff6a3a],[0xff5a2a,0xf4f0e8],[0xffa84a,null]];
  for(let i=0;i<5;i++){const c=cols[i%cols.length],F=buildFish(c[0],c[1]);G.add(F.g);const a=Math.random()*6.283,d=rr(.3,R*.6);
    PET.fish.push({F,pond,name:NAMES.fish[i%5],pos:new THREE.Vector3(x+Math.cos(a)*d,y+.02,z+Math.sin(a)*d),hd:Math.random()*6.28,tgt:new THREE.Vector3(x,y,z),tm:0,ph:Math.random()*6,bond:0,hop:0,kind:'fish'});}
  for(let i=0;i<2;i++){const D=buildDuck([0xf4e9a0,0xb8a070][i%2]);D.g.scale.setScalar(1.5);G.add(D.g);const a=Math.random()*6.283;
    PET.ducks.push({D,pond,name:NAMES.duck[PET.ducks.length%4],pos:new THREE.Vector3(x+Math.cos(a)*R*.5,y,z+Math.sin(a)*R*.5),hd:Math.random()*6.28,tgt:new THREE.Vector3(x,y,z),tm:0,ph:Math.random()*6,bond:0,st:'swim',kind:'duck',onLand:false,hop:0,A:{s:1.5}});}
}
function makeBowl(G,x,z){const y=gY(x,z,1),g=new THREE.Group();g.position.set(x,y,z);
  const b=new THREE.Mesh(new THREE.CylinderGeometry(.3,.22,.15,16),PMt(0xe96a8a,.5));b.position.y=.075;g.add(b);
  const f=new THREE.Mesh(new THREE.CylinderGeometry(.26,.26,.05,14),PMt(0xb8743a,.9));f.position.y=.15;g.add(f);G.add(g);PET.bowls.push({x,z,y,g,food:f,full:1,t:0});}

/* ---- toys: balls, frisbee, bone, yarn ---- */
function makeToy(G,kind,x,z){let m,r=.28,lik=[];
  if(kind==='ball'){m=new THREE.Mesh(new THREE.SphereGeometry(.28,18,12),PMt(0xff4f6a,.45,{emissive:0x300810}));const s1=new THREE.Mesh(new THREE.TorusGeometry(.282,.03,6,24),PMt(0xffffff,.5));m.add(s1);const s2=s1.clone();s2.rotation.y=Math.PI/2;m.add(s2);}
  else if(kind==='beach'){r=.55;m=new THREE.Mesh(new THREE.SphereGeometry(.55,20,14),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.5}));const cols=[0xff4f6a,0xffd23a,0x3fa8ff];for(let i=0;i<6;i++){const sg=new THREE.Mesh(new THREE.SphereGeometry(.552,10,14,i*Math.PI/3,Math.PI/6),PMt(cols[i%3],.5));m.add(sg);}}
  else if(kind==='tennis'){r=.15;m=new THREE.Mesh(new THREE.SphereGeometry(.15,14,10),PMt(0xd6e83a,.9,{emissive:0x303800}));const s=new THREE.Mesh(new THREE.TorusGeometry(.152,.012,5,18),PMt(0xffffff,.8));s.rotation.x=1;m.add(s);}
  else if(kind==='yarn'){r=.2;m=new THREE.Mesh(new THREE.SphereGeometry(.2,14,10),PMt(0xff7ab0,1,{emissive:0x200510}));for(let i=0;i<3;i++){const t=new THREE.Mesh(new THREE.TorusGeometry(.2,.015,5,20),PMt(0xffd0e4,1));t.rotation.set(i,i*1.3,0);m.add(t);}}
  else if(kind==='frisbee'){r=.2;m=new THREE.Mesh(new THREE.CylinderGeometry(.3,.28,.05,22),PMt(0x3fa8ff,.4,{emissive:0x061a30}));const t=new THREE.Mesh(new THREE.TorusGeometry(.22,.02,5,20),PMt(0xffffff,.5));t.rotation.x=Math.PI/2;t.position.y=.03;m.add(t);}
  else{r=.18;m=new THREE.Group();const w=PMt(0xf4ecd8,.8);_cy(m,.04,.04,.34,0,0,0,w,8).rotation.z=Math.PI/2;for(const sx of[-1,1])for(const sz of[-1,1])_ps(m,.065,sx*.18,0,sz*.04,w,1,1,1,8);}
  m.castShadow=true;G.add(m);const T={m,kind,pos:new THREE.Vector3(x,gY(x,z,1)+r+.5,z),vel:new THREE.Vector3(),r,holder:null,bounce:kind==='beach'?.7:.55,drag:kind==='beach'?.7:kind==='frisbee'?.4:1.6};PET.toys.push(T);return T;}
function toyTick(T,dt){
  if(isG()){if(T.nx==null){T.m.position.copy(T.pos);return;}const k=1-Math.exp(-dt*12),ox=T.pos.x,oz=T.pos.z;T.pos.x+=(T.nx-T.pos.x)*k;T.pos.y+=(T.ny-T.pos.y)*k;T.pos.z+=(T.nz-T.pos.z)*k;T.m.position.copy(T.pos);
    if(T.kind==='frisbee')T.m.rotation.y+=Math.hypot(T.pos.x-ox,T.pos.z-oz)>.01?dt*12:0;else if(T.kind!=='bone'){T.m.rotation.x+=(T.pos.z-oz)/T.r;T.m.rotation.z-=(T.pos.x-ox)/T.r;}else T.m.rotation.y+=Math.hypot(T.pos.x-ox,T.pos.z-oz)*.5;return;}
  if(T.holder){const h=T.holder,hh=h.A.head;hh.getWorldPosition(_pv);const f=Math.sin(h.hd),g2=Math.cos(h.hd);T.pos.set(_pv.x+f*.18*h.A.s,_pv.y-.05*h.A.s,_pv.z+g2*.18*h.A.s);T.vel.set(0,0,0);T.m.position.copy(T.pos);T.m.rotation.y=h.hd;return;}
  T.vel.y-=(T.kind==='frisbee'?5:T.kind==='beach'?9:18)*dt;T.pos.addScaledVector(T.vel,dt);
  const gy=gY(T.pos.x,T.pos.z,T.pos.y)+(T.kind==='frisbee'?.04:T.r);
  if(T.pos.y<gy){T.pos.y=gy;if(T.vel.y<-2.2){T.vel.y*=-T.bounce;}else T.vel.y=0;const f=Math.exp(-dt*(T.vel.y===0?T.drag:.2));T.vel.x*=f;T.vel.z*=f;}
  const px=T.pos.x,pz=T.pos.z;pushOut(T.pos,T.r,T.pos.y-.3,false);if(Math.abs(T.pos.x-px)+Math.abs(T.pos.z-pz)>.001){T.vel.x*=-.45;T.vel.z*=-.45;}
  const d=Math.hypot(T.pos.x,T.pos.z);if(d>140){T.pos.x*=140/d;T.pos.z*=140/d;T.vel.x*=-.4;T.vel.z*=-.4;}
  for(const pd of PET.ponds){if(Math.hypot(T.pos.x-pd.x,T.pos.z-pd.z)<pd.R&&T.pos.y<pd.y+T.r+.1&&Math.hypot(T.vel.x,T.vel.z)>1.2&&Math.random()<.25)emit(T.pos.x,pd.y+.1,T.pos.z,3,0xcfeeff,{spread:.7,up:2,life:.5,size:.2});}
  const ks=[{x:P.pos.x,y:P.pos.y,z:P.pos.z,sp:Math.hypot(P.vel.x,P.vel.z)}];if(isH())NETC.remotes.forEach(R=>ks.push({x:R.pos.x,y:R.pos.y,z:R.pos.z,sp:(R.pr&&R.pr.v)||0}));
  for(const K of ks){const dx=T.pos.x-K.x,dz=T.pos.z-K.z,dd=Math.hypot(dx,dz),sp=K.sp;
    if(dd<1.0+T.r*.6&&Math.abs(T.pos.y-K.y)<1.3&&(T.kickT||0)<=0&&(sp>1.5||dd<.6)){const k=Math.max(5,sp*.9);T.vel.set(dx/(dd||1)*k,3+sp*.12,dz/(dd||1)*k);T.kickT=.35;tone('sine',300,160,.12,.08);}}
  T.kickT=(T.kickT||0)-dt;
  T.m.position.copy(T.pos);if(T.kind==='frisbee'){T.m.rotation.y+=dt*(Math.hypot(T.vel.x,T.vel.z)>1?12:0);}else if(T.kind!=='bone'){T.m.rotation.x+=T.vel.z*dt/T.r;T.m.rotation.z-=T.vel.x*dt/T.r;}else T.m.rotation.y+=Math.hypot(T.vel.x,T.vel.z)*dt*.5;
}
function nearestToy(pos,maxd){let b=null,bd=maxd;for(const T of PET.toys){if(T.holder)continue;const d=Math.hypot(T.pos.x-pos.x,T.pos.z-pos.z);if(d<bd){bd=d;b=T;}}return b;}
function petBall(){
  if(!PET.on)return;if(isG()){fwd('ball');return;}const f=faceDir();let T=nearestToy(P.pos,3.4);
  if(T){T.vel.set(f.x*(T.kind==='frisbee'?18:13),T.kind==='frisbee'?3:6.5,f.z*(T.kind==='frisbee'?18:13));T.kickT=.35;tone('sine',320,150,.14,.1);emit(T.pos.x,T.pos.y,T.pos.z,8,0xffffff,{spread:1.5,life:.3,size:.25});label('Go get it!');}
  else{T=PET.toys[0];if(!T)return;T.holder=null;T.pos.set(P.pos.x+f.x*1.6,P.pos.y+1.1,P.pos.z+f.z*1.6);T.vel.set(f.x*5,4,f.z*5);toast('Here is a ball!','Press again to kick it');}
}
function petCall(){
  if(!PET.on)return;let n=0;label('Come here, friends!');tone('sine',900,1500,.25,.08);emit(P.pos.x,P.pos.y+1.8,P.pos.z,14,0xffe28a,{spread:2,up:1.5,life:.8,size:.35});
  if(isG()){fwd('call');return;}
  for(const p of PET.pets){if(p.pos.distanceTo(P.pos)<70&&!['hide','trick'].includes(p.st)){p.st='gather';p.gpeer=PET.actor||null;p.tm=14;p.gx=rr(0,6.283);p.gr=rr(1.8,3.6)*(p.A.s>2?1.3:1);n++;}}
  for(const d of PET.ducks)d.call=8;
  if(!n)toast('Nobody heard you','Pets are too far away');
}
/* ---- feeding, patting, tricks, dress-up ---- */
function nearestPet(maxd){let best=null,bd=maxd;for(const p of PET.pets){const d=p.pos.distanceTo(P.pos);if(d<bd){bd=d;best=p;}}return best;}
function petSound(p){const k=p.kind;if(k==='cat')tone('sine',650,980,.2,.06);else if(k==='bear')tone('sawtooth',130,90,.35,.05);else if(k==='raccoon')tone('sine',500,820,.12,.05);else if(k==='dog')tone('square',320,520,.12,.04);else if(k==='pony')tone('sine',500,1400,.35,.05);else if(k==='bunny')tone('sine',900,1100,.07,.03);else tone('sine',1500,2100,.08,.04);}
function petPat(){
  if(!PET.on)return;const p=nearestPet(3.6+0*1);
  if(p&&isG()){fwd('pat');return;}
  if(p){p.st='happy';p.tm=1.8;p.hd=Math.atan2(P.pos.x-p.pos.x,P.pos.z-p.pos.z);p.hop=1;love(p,1);petSound(p);if(p.kind==='cat')tone('sine',60,80,.8,.03);
    P.face=Math.atan2(p.pos.x-P.pos.x,p.pos.z-P.pos.z);label(p.name+' loves it!');return;}
  for(const d of PET.ducks){const dd=Math.hypot(P.pos.x-d.pos.x,P.pos.z-d.pos.z);if(dd<3){d.hop=1;addHearts(1);emit(d.pos.x,d.pos.y+.7,d.pos.z,8,0xff5a8a,{spread:.4,up:2.8,life:1.1,size:.3});tone('square',500,700,.1,.04);label(d.name+' quacks happily');return;}}
  for(const f of PET.fish){const pd=f.pond,d=Math.hypot(P.pos.x-pd.x,P.pos.z-pd.z);if(d<pd.R+3.5){f.bond++;addHearts(1);f.hop=1;emit(f.pos.x,pd.y+.1,f.pos.z,10,0xcfeeff,{spread:1,up:2.5,life:.6,size:.25});emit(f.pos.x,pd.y+.3,f.pos.z,4,0xff5a8a,{spread:.4,up:2.8,life:1.1,size:.3});}}
  if(PET.fish.some(f=>Math.hypot(P.pos.x-f.pond.x,P.pos.z-f.pond.z)<f.pond.R+3.5)){tone('sine',700,1300,.12,.05);label('The fish splash happily');return;}
  toast('Walk up to a pet first','Then press PAT');
}
function petFeed(){
  if(!PET.on)return;
  if(isG()&&!PET.ponds.some(pd=>Math.hypot(P.pos.x-pd.x,P.pos.z-pd.z)<pd.R+3.4)){fwd('feed');return;}
  for(const pd of PET.ponds){if(Math.hypot(P.pos.x-pd.x,P.pos.z-pd.z)<pd.R+3.4){for(let i=0;i<7;i++){const a=Math.random()*6.283,d=rr(0,pd.R*.5);const m=_ps(PET.g,.035,0,0,0,PMt(0xff9a5a,.6),1,.5,1,5);const x=pd.x+(P.pos.x-pd.x)*.4+Math.cos(a)*d*.4,z=pd.z+(P.pos.z-pd.z)*.4+Math.sin(a)*d*.4;m.position.set(x,pd.y+.05,z);PET.flakes.push({m,pd,t:9});}
    for(const d of PET.ducks)if(d.pond===pd)d.call=6;tone('sine',900,500,.1,.05);label('Fish food and bread!');return;}}
  const p=nearestPet(14);let x,z;const f=faceDir();
  if(p){const dx=P.pos.x-p.pos.x,dz=P.pos.z-p.pos.z,d=Math.hypot(dx,dz)||1;x=p.pos.x+dx/d*Math.min(1.3,d*.5);z=p.pos.z+dz/d*Math.min(1.3,d*.5);}else{x=P.pos.x+f.x*2.6;z=P.pos.z+f.z*2.6;}
  const m=new THREE.Mesh(new THREE.TorusGeometry(.08,.045,6,12),PMt(0xf2a64a,.7,{emissive:0x3a1a00}));m.rotation.x=Math.PI/2;const gy=gY(x,z,P.pos.y)+.06;m.position.set(x,gy+1.2,z);PET.g.add(m);
  const t={m,x,z,y:gy,vy:0,landed:false,life:30,id:++PET.tid};PET.treats.push(t);if(isH())NET.send('tr',{id:t.id,x:r1(x),z:r1(z)});tone('sine',500,800,.08,.05);
  const near=PET.pets.filter(q=>!['hide','trick'].includes(q.st)&&Math.hypot(q.pos.x-x,q.pos.z-z)<24).sort((a,b)=>Math.hypot(a.pos.x-x,a.pos.z-z)-Math.hypot(b.pos.x-x,b.pos.z-z)).slice(0,3);
  near.forEach(q=>{q.st='toTreat';q.treat=t;q.tm=14;});
  if(!near.length)label('Nobody is nearby');else label(near[0].name+' smells a snack!');
}
const TRICKS=['sit','spin','roll','jump'];
function petTrick(){
  if(!PET.on)return;const p=nearestPet(6);if(!p){toast('Stand near a pet','Then press TRICK');return;}
  if(isG()){fwd('trick');return;}
  const tn=TRICKS[PET.trickI++%TRICKS.length];p.hd=Math.atan2(P.pos.x-p.pos.x,P.pos.z-p.pos.z);P.face=Math.atan2(p.pos.x-P.pos.x,p.pos.z-P.pos.z);
  const ok=Math.random()<.45+levelOf(p)*.2;
  if(!ok){p.st='happy';p.tm=1.3;label(p.name+' looks confused…');tone('sine',400,300,.2,.04);return;}
  p.st='trick';p.trick=tn;p.tt=0;p.tm=tn==='sit'?2.4:1.5;label(p.name+' does a '+(tn==='sit'?'sit':tn==='spin'?'spin':tn==='roll'?'roll over':'jump')+'!');petSound(p);
}
const PHATS=['none','bow','party hat','crown','top hat','sunglasses','scarf','flower'];
function dressPet(p,i){
  if(p.A.hats){p.A.head.remove(p.A.hats);p.A.hats=null;}
  p.hat=i;if(!i)return;const g=new THREE.Group(),hr=.11,kind=PHATS[i];p.A.hats=g;p.A.head.add(g);
  if(kind==='bow'){const m=PMt(0xff6fae,.6);for(const s of[-1,1])_ps(g,hr*.4,s*hr*.45,hr*1.05,hr*.1,m,1.4,.9,.6,8);_ps(g,hr*.2,0,hr*1.05,hr*.1,m,1,1,1,6);}
  else if(kind==='party hat'){const c=_cn(g,hr*.6,hr*1.7,0,hr*1.5,0,PMt(0x6a46ff,.6),12);const pm=_ps(g,hr*.18,0,hr*2.4,0,PMt(0xffe14a,.5),1,1,1,6);}
  else if(kind==='crown'){const m=PMt(0xe2b43a,.3,{metalness:.8});_cy(g,hr*.8,hr*.75,hr*.5,0,hr*1.1,0,m,12);for(let i=0;i<6;i++){const a=i/6*6.283;_cn(g,hr*.12,hr*.4,Math.sin(a)*hr*.78,hr*1.5,Math.cos(a)*hr*.78,m,4);}}
  else if(kind==='top hat'){const m=PMt(0x141418,.4);_cy(g,hr*1.2,hr*1.2,hr*.08,0,hr*.95,0,m,14);_cy(g,hr*.75,hr*.78,hr*1.3,0,hr*1.6,0,m,14);_cy(g,hr*.79,hr*.79,hr*.2,0,hr*1.2,0,PMt(0xd8222c,.6),14);}
  else if(kind==='sunglasses'){const m=PMt(0x0a0a0e,.1,{metalness:.4});for(const s of[-1,1])_ps(g,hr*.3,s*hr*.45,hr*.14,hr*.85,m,1.2,.9,.4,10);_cy(g,hr*.03,hr*.03,hr*.5,0,hr*.18,hr*.85,m,5).rotation.z=Math.PI/2;}
  else if(kind==='scarf'){const m=PMt(0xd8222c,.9);const t=new THREE.Mesh(new THREE.TorusGeometry(hr*.9,hr*.28,8,16),m);t.rotation.x=Math.PI/2;t.position.set(0,-hr*.8,-hr*.2);g.add(t);_ps(g,hr*.3,hr*.4,-hr*1.3,hr*.4,m,.7,1.6,.4,6);}
  else if(kind==='flower'){const cols=[0xff6fae,0xffffff,0xffe14a];for(let i=0;i<6;i++){const a=i/6*6.283;_ps(g,hr*.18,Math.sin(a)*hr*.4+hr*.5,hr*1.1+Math.cos(a)*hr*.12,hr*.1+Math.cos(a)*hr*.4,PMt(cols[i%3],.7),1,.6,1,6);}_ps(g,hr*.16,hr*.5,hr*1.15,hr*.1,PMt(0xffd23a,.6),1,1,1,6);}
}
function petDress(){if(!PET.on)return;const p=nearestPet(5);if(!p){toast('Stand near a pet','Then press DRESS');return;}if(isG()){fwd('dress');return;}dressPet(p,(p.hat+1)%PHATS.length);label(p.name+': '+(PHATS[p.hat]==='none'?'no accessory':PHATS[p.hat]));tone('sine',700,1000,.1,.05);if(p.hat)love(p,0,1);}

/* ---- the animals' own lives ---- */
const _pv=new THREE.Vector3(),_pv2=new THREE.Vector3();
function moveToward(p,tx,tz,sp,dt,turn=9){const dx=tx-p.pos.x,dz=tz-p.pos.z,d=Math.hypot(dx,dz);if(d<.05)return true;
  const want=Math.atan2(dx,dz);p.hd+=wrapA(want-p.hd)*(1-Math.exp(-dt*turn));const st=Math.min(d,sp*dt);const nx=p.pos.x+Math.sin(p.hd)*st,nz=p.pos.z+Math.cos(p.hd)*st;
  const cy=p.pos.y,ny=gY(nx,nz,cy);if(ny-cy>.5)return true;
  p.pos.x=nx;p.pos.z=nz;pushOut(p.pos,.3*(p.A.s||1),p.pos.y,false);p.A.ph+=st*(4.2/Math.pow(p.A.s||1,.45))*1.15;
  return d-st<.08;}
function decide(p){const PL=plPos(p);
  const night=1-daylight();const pl=p.pos.distanceTo(PL);
  if(p.hunger>.6){const bw=PET.bowls.filter(b=>b.full>.5).sort((a,b)=>Math.hypot(a.x-p.pos.x,a.z-p.pos.z)-Math.hypot(b.x-p.pos.x,b.z-p.pos.z))[0];if(bw&&Math.hypot(bw.x-p.pos.x,bw.z-p.pos.z)<60){p.st='toBowl';p.bowl=bw;p.tm=24;return;}}
  if(p.energy<.28||(night>.6&&p.energy<.85&&Math.random()<.6)){p.st='sleep';p.tm=rr(9,18);return;}
  if(p.baby&&p.parent&&p.parent.pos.distanceTo(p.pos)>2.5){p.st='followPet';p.tm=6;return;}
  const T=nearestToy(p.pos,16);
  if(T&&p.kind!=='bear'||T&&Math.random()<.4){if(Math.random()<(p.kind==='mouse'?.25:.7)){p.st='chase';p.toy=T;p.tm=9;return;}}
  const lv=levelOf(p);
  if(lv>=1&&pl<30&&Math.random()<.35+lv*.15){p.st='follow';p.tm=rr(6,12);return;}
  if(Math.random()<.22){const mates=PET.pets.filter(q=>q!==p&&q.pos.distanceTo(p.pos)<16&&!q.baby&&!['sleep','hide'].includes(q.st));if(mates.length){p.st='playmate';p.mate=mates[(Math.random()*mates.length)|0];p.tm=rr(4,7);return;}}
  if(Math.random()<.16&&p.energy<.7){p.st='sleep';p.tm=rr(6,11);return;}
  for(let k=0;k<8;k++){const a=Math.random()*6.283,d=rr(2,10),x=p.pos.x+Math.cos(a)*d,z=p.pos.z+Math.sin(a)*d;if(flatAt(x,z,.5,.4)&&Math.hypot(x,z)<120){p.tgt.set(x,0,z);p.st='walk';p.tm=11;return;}}
  p.st='idle';p.tm=rr(1,3);
}
function petUpdate(p,dt,t){const PL=plPos(p);
  p.hunger=Math.min(1,p.hunger+dt*.011);if(p.st==='sleep')p.energy=Math.min(1,p.energy+dt*.07);else p.energy=Math.max(0,p.energy-dt*.008);
  p.tm-=dt;let moving=false;const sp=p.sp,s=p.A.s||1,pl=Math.hypot(PL.x-p.pos.x,PL.z-p.pos.z);
  const far=pl>90;p.A.g.visible=pl<110;
  if(isG()){const k=1-Math.exp(-dt*10),dx=(p.nx==null?p.pos.x:p.nx)-p.pos.x,dz=(p.nz==null?p.pos.z:p.nz)-p.pos.z;if(dx*dx+dz*dz>400){p.pos.x=p.nx;p.pos.z=p.nz;}else{p.pos.x+=dx*k;p.pos.z+=dz*k;}
    if(p.nhd!=null)p.hd+=wrapA(p.nhd-p.hd)*k;moving=!!p._nmv;if(moving)p.A.ph+=(p.st==='walk'?sp:sp*1.5)*dt*(4.2/Math.pow(s,.45))*1.15;if(p.st==='trick')p.tt+=dt;
    if(p.hop>0)p.hop=Math.max(0,p.hop-dt*.9);if(p.st==='eat'&&Math.random()<dt*7)emit(p.pos.x+Math.sin(p.hd)*.25*s,p.pos.y+.12,p.pos.z+Math.cos(p.hd)*.25*s,1,0xe0a458,{spread:.3,up:1.2,life:.5,size:.12});
    if(p.st==='sleep'&&Math.random()<dt*1.1)emit(p.pos.x,p.pos.y+.45*s,p.pos.z,1,0xcfe8ff,{spread:.08,up:.7,life:1.8,size:.28});}
  else switch(p.st){
   case'idle':if(p.tm<=0)decide(p);else if(pl<6)p.hd+=wrapA(Math.atan2(PL.x-p.pos.x,PL.z-p.pos.z)-p.hd)*(1-Math.exp(-dt*3));break;
   case'walk':moving=!moveToward(p,p.tgt.x,p.tgt.z,sp,dt);if(!moving||p.tm<=0){p.st='idle';p.tm=rr(1,3.5);}break;
   case'follow':{if(pl>2.4){moving=true;moveToward(p,PL.x,PL.z,sp*(pl>9?1.7:pl>5?1.2:.8),dt);}else{p.hd+=wrapA(Math.atan2(PL.x-p.pos.x,PL.z-p.pos.z)-p.hd)*(1-Math.exp(-dt*4));if(levelOf(p)>=1&&Math.hypot(P.vel.x,P.vel.z)<.5&&p.tm<2&&!p.sitting)p.sitting=1;}if(p.tm<=0){p.st='idle';p.tm=1;}if(Math.hypot(P.vel.x,P.vel.z)>1)p.sitting=0;break;}
   case'followPet':{const q=p.parent;if(!q){p.st='idle';break;}const d=Math.hypot(q.pos.x-p.pos.x,q.pos.z-p.pos.z);if(d>1.8){moving=true;moveToward(p,q.pos.x,q.pos.z,sp*1.2,dt);}else if(p.tm<=0){p.st='idle';p.tm=1;}if(p.tm<=0)p.st='idle';break;}
   case'playmate':{const q=p.mate;if(!q||p.tm<=0){p.st='idle';p.tm=1;break;}moving=true;const d=Math.hypot(q.pos.x-p.pos.x,q.pos.z-p.pos.z);if(d>1.4*s)moveToward(p,q.pos.x,q.pos.z,sp*1.3,dt);else{const a=t*3+p.A.ph;moveToward(p,p.pos.x+Math.cos(a)*3,p.pos.z+Math.sin(a)*3,sp*1.4,dt);p.hop=Math.max(p.hop,.4);}break;}
   case'gather':{const gx=PL.x+Math.cos(p.gx)*p.gr,gz=PL.z+Math.sin(p.gx)*p.gr;const d=Math.hypot(gx-p.pos.x,gz-p.pos.z);if(d>.5){moving=true;moveToward(p,gx,gz,sp*1.8,dt);}else{p.hd+=wrapA(Math.atan2(PL.x-p.pos.x,PL.z-p.pos.z)-p.hd)*(1-Math.exp(-dt*5));if(!p.sitting&&Math.random()<dt*2)p.sitting=1;}if(Math.hypot(P.vel.x,P.vel.z)>3){p.sitting=0;}if(p.tm<=0){p.st='idle';p.sitting=0;}break;}
   case'chase':{const T=p.toy;if(!T||(T.holder&&T.holder!==p)){p.st='idle';p.tm=1;break;}moving=true;const tx=T.pos.x,tz=T.pos.z,d=Math.hypot(tx-p.pos.x,tz-p.pos.z);moveToward(p,tx,tz,sp*1.6,dt);
      if(d<.5*s+T.r+.2&&T.pos.y<p.pos.y+1.2*s){
        const canCarry=T.r<.3&&['dog','cat','raccoon','fox','bunny'].includes(p.kind)&&Math.random()<.8;
        if(canCarry){T.holder=p;p.carry=T;p.st='fetch';p.tm=14;petSound(p);}
        else{const a=p.hd+rr(-.5,.5);T.vel.set(Math.sin(a)*rr(4,8),rr(2.5,4.5),Math.cos(a)*rr(4,8));T.kickT=.4;p.st='play';p.tm=1.1;p.hop=1;petSound(p);}}
      else if(p.tm<=0)p.st='idle';break;}
   case'fetch':{const T=p.carry;if(!T){p.st='idle';break;}moving=true;const d=Math.hypot(PL.x-p.pos.x,PL.z-p.pos.z);if(d>2){moveToward(p,PL.x,PL.z,sp*1.5,dt);}else{T.holder=null;p.carry=null;T.pos.set(p.pos.x+Math.sin(p.hd)*.7,p.pos.y+.6,p.pos.z+Math.cos(p.hd)*.7);T.vel.set(0,2,0);love(p,1);label(p.name+' brought it back!');petSound(p);p.st='happy';p.tm=1.6;p.hop=1;}
      if(p.tm<=0&&p.carry){p.carry.holder=null;p.carry=null;p.st='idle';}break;}
   case'toTreat':{const tr=p.treat;if(!tr||!PET.treats.includes(tr)){p.st='idle';p.tm=1;break;}moving=true;if(moveToward(p,tr.x,tr.z,sp*1.5,dt)||Math.hypot(tr.x-p.pos.x,tr.z-p.pos.z)<.5*s+.2){p.st='eat';p.tm=2.2;p.eatT=tr;}else if(p.tm<=0)p.st='idle';break;}
   case'toBowl':{const b=p.bowl;if(!b||b.full<.5){p.st='idle';p.tm=1;break;}moving=true;const d=Math.hypot(b.x-p.pos.x,b.z-p.pos.z);if(d<.7*s+.15||moveToward(p,b.x,b.z,sp*1.3,dt)){p.st='eat';p.tm=3;p.eatT=b;}else if(p.tm<=0)p.st='idle';break;}
   case'eat':{if(Math.random()<dt*7)emit(p.pos.x+Math.sin(p.hd)*.25*s,p.pos.y+.12,p.pos.z+Math.cos(p.hd)*.25*s,1,0xe0a458,{spread:.3,up:1.2,life:.5,size:.12});
      if(p.tm<=0){p.hunger=0;p.energy=Math.min(1,p.energy+.1);if(p.eatT&&p.eatT.m){const i=PET.treats.indexOf(p.eatT);if(i>=0){PET.g.remove(p.eatT.m);PET.treats.splice(i,1);if(isH())NET.send('td',{id:p.eatT.id});}}else if(p.eatT&&p.eatT.food){p.eatT.full=0;p.eatT.food.visible=false;p.eatT.t=0;}love(p,1);petSound(p);p.eatT=null;p.st='happy';p.tm=1.2;p.hop=.6;}break;}
   case'happy':if(p.hop>0)p.hop=Math.max(0,p.hop-dt*.7);if(p.tm<=0){p.st='idle';p.tm=rr(1,2);}break;
   case'play':if(p.hop>0)p.hop=Math.max(0,p.hop-dt*1.2);if(p.tm<=0){p.st=Math.random()<.5?'chase':'idle';p.tm=6;}break;
   case'trick':p.tt+=dt;if(p.tm<=0){love(p,2);label(p.name+' did it! +2 ♥');p.trick=null;p.st='happy';p.tm=1.3;p.hop=1;}break;
   case'hide':{const h=p.hideAt;if(!h){p.st='idle';break;}const d=Math.hypot(h.x-p.pos.x,h.z-p.pos.z);if(d>.5){moving=true;moveToward(p,h.x,h.z,sp*1.8,dt);}else{p.sitting=1;}
      if(PET.seek&&!p.found&&pl<4.2){p.found=true;p.sitting=0;PET.seek.found++;love(p,2);label('Found '+p.name+'! ('+PET.seek.found+'/'+PET.seek.n+')');p.st='happy';p.tm=1.6;p.hop=1;petSound(p);}
      break;}
   case'sleep':if(Math.random()<dt*1.1)emit(p.pos.x,p.pos.y+.45*s,p.pos.z,1,0xcfe8ff,{spread:.08,up:.7,life:1.8,size:.28});
      if(p.tm<=0||p.energy>.97){p.st='idle';p.tm=1.5;}
      {const T=nearestToy(p.pos,2);if(T&&Math.hypot(T.vel.x,T.vel.z)>3){p.st='idle';p.tm=.5;}}break;
  }
  if(!isG()&&p.st!=='sleep'&&p.st!=='hide'&&p.st!=='gather'&&p.st!=='follow')p.sitting=0;
  p._mv=moving;
  // ---- body animation ----
  const A=p.A,sl=p.st==='sleep',y=gY(p.pos.x,p.pos.z,p.pos.y);p.pos.y+=(y-p.pos.y)*Math.min(1,dt*14);
  let hopY=0;if(p.hop>0&&(p.st==='happy'||p.st==='play'||p.st==='playmate'))hopY=Math.abs(Math.sin(t*11))*.18*s*Math.min(1,p.hop*1.5);
  let rot=0,rolZ=0,pitch=0;
  if(p.st==='trick'){const u=p.tt;if(p.trick==='spin'){p.hd+=dt*(Math.PI*2/1.1);}else if(p.trick==='roll'){rolZ=Math.min(1,u/1.2)*Math.PI*2;}else if(p.trick==='jump'){hopY=Math.abs(Math.sin(Math.min(1,u/1.1)*Math.PI))*.7*s;pitch=-Math.sin(Math.min(1,u/1.1)*Math.PI*2)*.6;}else{p.sitting=1;}if(p.trick!=='sit')p.sitting=0;}
  const sit=(p.sitting||p.st==='trick'&&p.trick==='sit')&&!sl;
  A.g.position.set(p.pos.x,p.pos.y+hopY,p.pos.z);A.g.rotation.y=p.hd;
  A.pose.rotation.z+=((rolZ||0)-A.pose.rotation.z)*(rolZ?1:Math.min(1,dt*10));A.pose.rotation.x+=(pitch-A.pose.rotation.x)*Math.min(1,dt*12);
  const swing=moving&&!far?Math.sin(A.ph)*(A.gait==='hop'?.9:.75):0;
  A.legs.forEach((l,i)=>{const fr=l.userData.fr;l.visible=!sl;
    let rx;if(A.gait==='hop'){rx=(fr?-1:1)*swing*(fr?.6:1);}else rx=(i===0||i===3?1:-1)*swing;
    if(sit&&!fr)rx=-1.1;if(sit&&fr)rx=.1;l.rotation.x+=(rx-l.rotation.x)*Math.min(1,dt*14);});
  const sqv=sl?.62:1;A.body.scale.y+=(sqv-A.body.scale.y)*Math.min(1,dt*6);
  const bobY=(moving?(A.gait==='hop'?Math.abs(Math.sin(A.ph))*.1*s:Math.abs(Math.sin(A.ph*2))*.012*s):0);
  A.body.position.y+=(((sl?A.bodyY*.62:sit?A.bodyY*.8:A.bodyY)+bobY+Math.sin(t*2+A.ph)*.002)-A.body.position.y)*Math.min(1,dt*10);
  A.body.rotation.x+=(((sit?-.55:0))-A.body.rotation.x)*Math.min(1,dt*8);
  A.body.scale.x=sl?1+Math.sin(t*1.6+A.ph)*.03:1;
  // eyes: blink, close for sleep
  p.blinkT-=dt;let lid=sl?1:0;if(p.blinkT<0){lid=Math.max(lid,1-Math.min(1,(-p.blinkT)/.1));if(p.blinkT<-.2){p.blinkT=rr(2,5);}else lid=Math.max(lid,1);}
  A.lids.forEach(l=>{l.scale.y=.02+lid*1.0;});
  const happy=p.st==='happy'||p.st==='play'||p.st==='trick';
  const tgtHx=sl?.55:p.st==='eat'?.55+Math.sin(t*14)*.1:moving?.05+(A.gait==='hop'?Math.sin(A.ph)*.1:0):Math.sin(t*1.3+A.ph)*.05;A.head.rotation.x+=(tgtHx-A.head.rotation.x)*Math.min(1,dt*8);
  // look at the player when near
  let look=0;if(!sl&&!moving&&pl<8&&p.st!=='eat'){look=clamp(wrapA(Math.atan2(PL.x-p.pos.x,PL.z-p.pos.z)-p.hd),-.8,.8);}
  A.head.rotation.y+=(look-A.head.rotation.y)*Math.min(1,dt*6);A.head.rotation.z=sl?.35:Math.sin(t*1.7+A.ph)*.04*(p.st==='idle'?1:0);
  const wag=happy||p.st==='eat'?10:p.st==='follow'||p.st==='fetch'?6:2;A.tail.forEach((g,i)=>{g.rotation.y=Math.sin(t*wag+i*.7+A.ph)*(.12+i*.04)*(happy?2:1);});
  A.ears.forEach((e,i)=>{e.rotation.x=(p.st==='chase'||p.st==='toTreat'?-.2:0)+Math.sin(t*3+A.ph+i)*.02;});
}
function fishUpdate(f,dt,t){
  const pd=f.pond;f.tm-=dt;
  let fl=null,fd=99;for(const q of PET.flakes){if(q.pd!==pd)continue;const d=Math.hypot(q.m.position.x-f.pos.x,q.m.position.z-f.pos.z);if(d<fd){fd=d;fl=q;}}
  if(fl){f.tgt.set(fl.m.position.x,pd.y,fl.m.position.z);f.tm=.3;if(fd<.22){fl.t=0;PET.g.remove(fl.m);f.bond+=.2;if(Math.random()<.5){addHearts(1);emit(f.pos.x,pd.y+.25,f.pos.z,3,0xff5a8a,{spread:.2,up:2,life:.9,size:.25});}emit(f.pos.x,pd.y+.1,f.pos.z,5,0xcfeeff,{spread:.4,up:1.5,life:.4,size:.15});}}
  else if(f.tm<=0){const a=Math.random()*6.283,d=rr(.2,pd.R*.75);f.tgt.set(pd.x+Math.cos(a)*d,pd.y,pd.z+Math.sin(a)*d);f.tm=rr(1.5,4);}
  const dx=f.tgt.x-f.pos.x,dz=f.tgt.z-f.pos.z,d=Math.hypot(dx,dz);
  if(d>.05){f.hd+=wrapA(Math.atan2(dx,dz)-f.hd)*(1-Math.exp(-dt*3.5));const spd=fl?1.1:.5;f.pos.x+=Math.sin(f.hd)*spd*dt;f.pos.z+=Math.cos(f.hd)*spd*dt;}
  const rx=f.pos.x-pd.x,rz=f.pos.z-pd.z,rd=Math.hypot(rx,rz);if(rd>pd.R*.82){f.pos.x=pd.x+rx/rd*pd.R*.82;f.pos.z=pd.z+rz/rd*pd.R*.82;}
  f.hop=Math.max(0,f.hop-dt*1.6);const jump=f.hop>0?Math.abs(Math.sin(f.hop*Math.PI*1.4))*.45:0;
  f.ph+=dt*6;f.F.g.position.set(f.pos.x,pd.y-.05+Math.sin(t*.8+f.ph)*.02+jump,f.pos.z);f.F.g.rotation.y=f.hd;f.F.tail.rotation.y=Math.sin(f.ph*1.3)*.5;f.F.g.rotation.x=jump>0?-.5:0;
  if(Math.random()<dt*.4)emit(f.pos.x,pd.y+.03,f.pos.z,1,0xdff4ff,{spread:.05,up:.1,life:.9,size:.18});
}
function duckUpdate(d,dt,t){
  const pd=d.pond;d.tm-=dt;d.hop=Math.max(0,d.hop-dt*1.4);d.call=Math.max(0,(d.call||0)-dt);
  const pl=Math.hypot(P.pos.x-d.pos.x,P.pos.z-d.pos.z);let sp=.5;
  if(d.call>0&&pl>2){d.tgt.set(P.pos.x,0,P.pos.z);sp=1.6;}
  else if(d.tm<=0){const a=Math.random()*6.283,rr0=rr(.2,pd.R*.7);if(Math.random()<.15){d.tgt.set(pd.x+Math.cos(a)*(pd.R+2+rr(0,3)),0,pd.z+Math.sin(a)*(pd.R+2+rr(0,3)));}else d.tgt.set(pd.x+Math.cos(a)*rr0,0,pd.z+Math.sin(a)*rr0);d.tm=rr(2,6);}
  const dx=d.tgt.x-d.pos.x,dz=d.tgt.z-d.pos.z,dd=Math.hypot(dx,dz);
  if(dd>.08){d.hd+=wrapA(Math.atan2(dx,dz)-d.hd)*(1-Math.exp(-dt*4));const nx=d.pos.x+Math.sin(d.hd)*sp*dt,nz=d.pos.z+Math.cos(d.hd)*sp*dt;
    const inPond=Math.hypot(nx-pd.x,nz-pd.z)<pd.R+.2;const gyN=gY(nx,nz,d.pos.y);if(Math.abs(gyN-d.pos.y)<.5){d.pos.x=nx;d.pos.z=nz;pushOut(d.pos,.25,d.pos.y,false);}d.ph+=dt*(inPond?3:9)*(sp>1?1.5:1);}
  const inW=Math.hypot(d.pos.x-pd.x,d.pos.z-pd.z)<pd.R;const gy=inW?pd.y-.02:gY(d.pos.x,d.pos.z,d.pos.y);d.pos.y+=(gy-d.pos.y)*Math.min(1,dt*10);
  const G=d.D.g;G.position.set(d.pos.x,d.pos.y+(d.hop>0?Math.abs(Math.sin(t*14))*.3*d.hop:0)+(inW?Math.sin(t*2+d.ph)*.012:Math.abs(Math.sin(d.ph))*.04),d.pos.z);G.rotation.y=d.hd;G.rotation.z=inW?Math.sin(t*2+d.ph)*.03:Math.sin(d.ph)*.18;
  d.D.neck.rotation.x=Math.sin(t*2.2+d.ph)*.08+(inW&&Math.sin(t*.7+d.ph*3)>.93?.9:0);d.D.wings.forEach((w,i)=>{w.rotation.z=(i?1:-1)*(.12+(d.hop>0?Math.sin(t*30)*.8:0));});d.D.feet.forEach((f,i)=>{f.visible=!inW;f.position.z=.03+Math.sin(d.ph+i*3.14)*.05;});
  d.D.sh.visible=!inW;if(inW&&Math.random()<dt*.5)emit(d.pos.x,pd.y+.03,d.pos.z,1,0xdff4ff,{spread:.1,up:.1,life:.9,size:.2});
}
function butterflyUpdate(b,dt,t){b.ph+=dt*14;b.wl.forEach((w,i)=>{w.rotation.z=(i?1:-1)*Math.sin(b.ph)*.9;});
  b.tm-=dt;if(b.tm<=0){b.tgt.set(b.cx+rr(-8,8),rr(.8,2.8),b.cz+rr(-8,8));b.tm=rr(2,5);}
  _pv2.subVectors(b.tgt,b.pos);const d=_pv2.length();if(d>.1){_pv2.multiplyScalar(1/d);b.pos.addScaledVector(_pv2,dt*(.9+Math.sin(t*3+b.ph)*.3));b.g.rotation.y=Math.atan2(_pv2.x,_pv2.z);}
  b.g.position.set(b.pos.x,b.pos.y+Math.sin(t*5+b.ph)*.08,b.pos.z);}
function petTick(dt,t){
  if(!PET.on||state!=='play')return;
  P.hp=100;P.ki=100;
  $('#hudWave').textContent='PET PARK';$('#hudScore').textContent='♥ '+PET.hearts;
  for(const T of PET.toys)toyTick(T,dt);
  for(const p of PET.pets)petUpdate(p,dt,t);
  for(const f of PET.fish)fishUpdate(f,dt,t);
  for(const d of PET.ducks)duckUpdate(d,dt,t);
  for(const b of PET.bf)butterflyUpdate(b,dt,t);
  for(const b of PET.bowls){if(b.full<1){b.t+=dt;if(b.t>25){b.full=1;b.food.visible=true;}}}
  for(let i=PET.treats.length-1;i>=0;i--){const tr=PET.treats[i];if(!tr.landed){tr.vy-=14*dt;tr.m.position.y+=tr.vy*dt;tr.m.position.x=tr.x;tr.m.position.z=tr.z;if(tr.m.position.y<=tr.y){tr.m.position.y=tr.y;tr.landed=true;}}tr.m.rotation.z+=dt;tr.life-=dt;if(tr.life<=0){PET.g.remove(tr.m);PET.treats.splice(i,1);if(isH())NET.send('td',{id:tr.id});}}
  for(let i=PET.flakes.length-1;i>=0;i--){const q=PET.flakes[i];q.t-=dt;if(q.t<=0){PET.g.remove(q.m);PET.flakes.splice(i,1);}else q.m.position.y=q.pd.y+.05+Math.sin(t*2+i)*.01;}
  for(const pd of PET.ponds){if(Math.hypot(P.pos.x-pd.x,P.pos.z-pd.z)<pd.R&&P.onGround&&Math.hypot(P.vel.x,P.vel.z)>1&&Math.random()<dt*10)emit(P.pos.x,pd.y+.1,P.pos.z,3,0xcfeeff,{spread:.7,up:1.4,life:.5,size:.18});}
  if(isH()){PET.snT-=dt;if(PET.snT<=0){PET.snT=.17;snapSend();}PET.plT-=dt;if(PET.plT<=0){PET.plT=2.5;listSend();}}
  if(typeof parkTick==='function')parkTick(dt,t);
  // name tag over the nearest animal
  let best=null,bd=8,kind=null;for(const p of PET.pets){const d=p.pos.distanceTo(P.pos);if(d<bd){bd=d;best=p;kind='pet';}}
  if(!best){for(const f of PET.fish){const d=f.pos.distanceTo(P.pos);if(d<bd){bd=d;best=f;kind='fish';}}for(const f of PET.ducks){const d=f.pos.distanceTo(P.pos);if(d<bd){bd=d;best=f;kind='duck';}}}
  const tg=PET.tag;if(best){const e=EMO[best.kind];const st=kind!=='pet'?'':{sleep:' 😴',eat:' 🍖',play:' ⚽',happy:' 💗',chase:' ⚽',toTreat:' 👀',toBowl:' 🍽️',fetch:' 🦴',trick:' ✨',gather:' 🐾',hide:' 🙈',playmate:' 🎈'}[best.st]||'';
    const hs=Math.min(5,Math.floor((best.bond||0)/4));
    _pv.set(best.pos.x,(kind==='fish'?best.pond.y+.6:best.pos.y+(.55+.45*(best.A?best.A.s:1))),best.pos.z).project(camera);
    if(_pv.z<1){tg.style.display='block';tg.style.left=((_pv.x*.5+.5)*innerWidth)+'px';tg.style.top=((-_pv.y*.5+.5)*innerHeight)+'px';tg.textContent=e+' '+best.name+st+(kind==='pet'?'  '+'♥'.repeat(hs)+'♡'.repeat(5-hs):'');}else tg.style.display='none';}
  else tg.style.display='none';
}
const petTickBase=EXT.tick;EXT.tick=(dt,T)=>{petTickBase(dt,T);petTick(dt,T);};
addEventListener('keydown',e=>{if(!PET.on||state!=='play'||paused)return;const k=e.key.toLowerCase();if(k==='r')petPat();else if(k==='g')petFeed();else if(k==='v')petBall();else if(k==='z')petCall();else if(k==='x')petTrick();});
if(window.__TEST)window._PET={PET,petPat,petFeed,petBall,petStart,petStop,petCall,petTrick,petDress,addHearts,dressPet,PHATS};

/* ---- online: the host runs the pets and sends what the other players need to see ---- */
function snapSend(){
  const wi=['clear','rain','snow'].indexOf(PET.wx);
  NET.send('ps',{p:PET.pets.map(p=>[Math.round(p.pos.x*10),Math.round(p.pos.z*10),Math.round(wrapA(p.hd)*100),Math.max(0,ST.indexOf(p.st)),(p.sitting?1:0)|(p._mv?2:0)|(p.hop>0?4:0)|((TRICKS.indexOf(p.trick)+1)<<3)|(p.hat<<8)]),
    t:PET.toys.map(T=>[Math.round(T.pos.x*10),Math.round(T.pos.y*10),Math.round(T.pos.z*10)]),ht:PET.hearts,tm:Math.round(PET.time*1000),wx:wi,
    bw:PET.bowls.reduce((a,b,i)=>a|(b.full>.5?1<<i:0),0),sk:PET.seek?[PET.seek.found,PET.seek.n,Math.ceil(PET.seek.t)]:0});}
function listSend(){NET.send('pl',{x:PET.pets.slice(PET.base).map(p=>p.spec),nm:PET.pets.map(p=>p.name),bd:PET.pets.map(p=>Math.round(p.bond))});}
Object.assign(NETH,{
  ps:d=>{if(!isG()||!PET.on||!Array.isArray(d.p))return;
    d.p.forEach((a,i)=>{const p=PET.pets[i];if(!p)return;const first=p.nx==null;p.nx=a[0]/10;p.nz=a[1]/10;p.nhd=a[2]/100;if(first){p.pos.x=p.nx;p.pos.z=p.nz;p.hd=p.nhd;}
      const ns=ST[a[3]]||'idle';if(ns!==p.st){p.st=ns;p.tt=0;if(ns==='happy'||ns==='play')p.hop=1;}
      p.sitting=a[4]&1;p._nmv=!!(a[4]&2);if(a[4]&4)p.hop=Math.max(p.hop,.5);const tr=((a[4]>>3)&31)-1;p.trick=tr>=0?TRICKS[tr]:null;const hat=a[4]>>8;if(hat!==p.hat)dressPet(p,hat);});
    d.t.forEach((a,i)=>{const T=PET.toys[i];if(T){T.nx=a[0]/10;T.ny=a[1]/10;T.nz=a[2]/10;}});
    if(PET._lastHt==null)PET._lastHt=d.ht;const dh=d.ht-PET._lastHt;if(dh>0){PET.hearts+=dh;S.petHearts=(S.petHearts||0)+dh;score=PET.hearts;}PET._lastHt=d.ht;
    PET.time=d.tm/1000;PET.wx=['clear','rain','snow'][d.wx]||'clear';PET.gsk=d.sk||null;
    PET.bowls.forEach((b,i)=>{const f=!!(d.bw&(1<<i));b.full=f?1:0;b.food.visible=f;});},
  pl:d=>{if(!isG()||!PET.on)return;
    (d.x||[]).forEach((sp,j)=>{const idx=PET.base+j;if(PET.pets[idx])return;const par=sp[4]>=0?PET.pets[sp[4]]:null;addPet(sp[0],sp[1],sp[2],{x:sp[5],z:sp[6]},!!sp[3],par);toast('A new friend!',sp[2]+' joined the park');});
    (d.nm||[]).forEach((n,i)=>{if(PET.pets[i])PET.pets[i].name=n;});(d.bd||[]).forEach((b,i)=>{if(PET.pets[i])PET.pets[i].bond=b;});},
  tr:d=>{if(!isG()||!PET.on)return;const m=new THREE.Mesh(new THREE.TorusGeometry(.08,.045,6,12),PMt(0xf2a64a,.7,{emissive:0x3a1a00}));m.rotation.x=Math.PI/2;const gy=gY(d.x,d.z,P.pos.y)+.06;m.position.set(d.x,gy+1.2,d.z);PET.g.add(m);PET.treats.push({m,x:d.x,z:d.z,y:gy,vy:0,landed:false,life:30,id:d.id});},
  td:d=>{if(!isG())return;const i=PET.treats.findIndex(t=>t.id===d.id);if(i>=0){PET.g.remove(PET.treats[i].m);PET.treats.splice(i,1);}},
  fb:d=>{if(d.to===NETC.me)toast(d.t,d.s||'');},
  act:(d,m)=>{if(!isH()||!PET.on)return;const R=NETC.remotes.get(m.peer);if(!R)return;const f={pat:petPat,feed:petFeed,ball:petBall,call:petCall,trick:petTrick,dress:petDress,seek:()=>petSeek()}[d.a];if(!f)return;
    withPlayer(R,Array.isArray(d.p)&&d.p.length===4?d.p:null,f);},
  rn:d=>{if(!isH())return;const p=PET.pets[d.i|0];if(p&&typeof d.n==='string'&&d.n.trim()){p.name=d.n.trim().slice(0,14);S.petNames=S.petNames||{};S.petNames[p.id]=p.name;listSend();}}
});
