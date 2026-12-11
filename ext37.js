/* EXT37: TAG-TEAM + SEASON PASS + STORY */
var TG={bench:100,cd:0,flash:0};
function tgOn(){return !!(S.tag&&CHARS[S.tag]&&S.tag!==S.char&&state==='play'&&!LOB.on&&!(typeof MOON!=='undefined'&&MOON.on)&&!PET.on);}
function tgSwap(auto){if(!tgOn())return;if(!auto&&TG.cd>0)return;const f=hero.form||0,pos=hero.root.position.clone(),ry=hero.root.rotation.y,me=S.char,he=S.tag,myhp=Math.max(1,P.hp);
  applyChar(he);try{hero.setForm(f);setAccent(f);}catch(e){}hero.root.position.copy(pos);hero.root.rotation.y=ry;
  P.hp=Math.min(100,TG.bench);TG.bench=auto?0:myhp;S.tag=me;TG.cd=4;P.inv=Math.max(P.inv||0,1.6);P.ki=Math.min(100,P.ki+25);
  emit(pos.x,pos.y+1,pos.z,40,0xffffff,{spread:4,up:2,life:.6,size:.5});flash(.5);
  try{for(let i=enemies.length-1;i>=0;i--){const e=enemies[i];if(e.g.position.distanceTo(pos)<9)damageEnemy(e,25,{x:e.g.position.x-pos.x,z:e.g.position.z-pos.z});}}catch(er){}
  toast('TAG! '+CHARS[he].name,auto?'Partner saves the day!':'Swap-in blast!');save();tgUI();}
function tgUI(){let b=$('#tagBtn');if(!b){b=document.createElement('button');b.id='tagBtn';document.body.appendChild(b);b.onclick=()=>tgSwap();
  ['touchstart','pointerdown'].forEach(ev=>b.addEventListener(ev,e=>e.stopPropagation()));}
  const on=tgOn();b.style.display=on?'block':'none';if(on){b.innerHTML='🔄 TAG<small>'+CHARS[S.tag].name+(TG.cd>0?' · '+TG.cd.toFixed(0)+'s':'')+'</small><i style="width:'+Math.max(0,Math.min(100,TG.bench))+'%"></i>';b.classList.toggle('rdy',TG.cd<=0);}}
setInterval(()=>{if(state!=='play'||paused){tgUI();return;}TG.cd=Math.max(0,TG.cd-.1);if(tgOn())TG.bench=Math.min(100,TG.bench+.4);tgUI();},100);
document.addEventListener('keydown',e=>{if(e.key==='q'||e.key==='Q'){const t=e.target;if(t&&/INPUT|TEXTAREA/.test(t.tagName))return;tgSwap();}});
{const g=gameOver;gameOver=function(){if(tgOn()&&TG.bench>5){tgSwap(true);return;}return g.apply(this,arguments);};}
{const g=startGame;startGame=function(){TG.bench=100;TG.cd=0;return g.apply(this,arguments);};}
function tgLabel(){return S.tag&&CHARS[S.tag]?'🔄 Tag partner: '+CHARS[S.tag].name:'🔄 Tag partner: OFF';}
/* ---------- season pass ---------- */
function spXP(){const t=S.tot||{};return (t.kills|0)+(t.games|0)*15+(t.bosses|0)*40+((S.ach&&Object.keys(S.ach).length)||0)*25+((S.sp&&S.sp.bonus)|0);}
const SPT=[];{const T=['Rookie','Scrapper','Fighter','Spark','Brawler','Blazer','Striker','Ace','Hero','Veteran','Star','Captain','Titan','Phantom','Legend','Mythic','Cosmic','Super','Ultra','Immortal'];
 const TR=[['#ff5a5a','Ruby'],['#5ac8ff','Ice'],['#7dff7a','Lime'],['#ffd24a','Gold'],['#c77dff','Violet'],['#ff8ad8','Pink'],['#ffffff','Pure']];
 for(let i=1;i<=30;i++){let r;if(i%10===0)r={t:'title',v:T[(i/10)+16]||'Champion',l:'Title'};else if(i%5===0){const k=TR[(i/5-1)%TR.length];r={t:'trail',v:k[0],l:k[1]+' trail'};}else if(i%7===3&&i>3){r={t:'title',v:T[i%T.length],l:'Title'};}else r={t:'gems',v:10+Math.floor(i/3)*5,l:'gems'};SPT.push(r);}}
SPT[29]={t:'title',v:'SUPER LEGEND',l:'Title'};
S.sp=S.sp||{claimed:[],bonus:0};
function spTier(){return Math.min(30,Math.floor(spXP()/100));}
function spSheet(){const xp=spXP(),tier=spTier(),pct=tier>=30?100:(xp%100);
  let h=`<div class="fm" style="color:#ffe08a;font-weight:800;font-size:18px">Tier ${tier} / 30 · ${xp} XP ${S.title?'· Title: <b>'+S.title+'</b>':''}</div><div style="height:12px;border-radius:8px;background:#0006;overflow:hidden;margin:6px 0"><div style="width:${pct}%;height:100%;background:linear-gradient(90deg,#ffb42e,#ff5a5a)"></div></div><p class="fm">Earn XP: enemies +1, battles +15, bosses +40, awards +25. Free track, no catch!</p><div class="spGrid">`;
  SPT.forEach((r,i)=>{const n=i+1,got=S.sp.claimed.includes(n),can=!got&&tier>=n;h+=`<button class="spT ${got?'got':can?'can':'lock'}" data-n="${n}"><b>${n}</b><span>${r.t==='gems'?'💎'+r.v:r.t==='title'?'🏷 '+r.v:'<i style="background:'+r.v+'"></i>'+r.l}</span><em>${got?'✔':can?'CLAIM':'🔒'}</em></button>`;});
  h+='</div>';if(S.trailCol)h+='<div class="fr"><button id="spNoTr" style="width:auto;margin:0 6px 0 0">Turn trail off</button></div>';
  lobSheet('🎖 Season Pass',h);document.querySelectorAll('.spT.can').forEach(b=>b.onclick=()=>spClaim(+b.dataset.n));const nt=$('#spNoTr');if(nt)nt.onclick=()=>{S.trailCol='';save();spSheet();};}
function spClaim(n){if(S.sp.claimed.includes(n)||spTier()<n)return;const r=SPT[n-1];S.sp.claimed.push(n);
  if(r.t==='gems')S.stones=(S.stones|0)+r.v;else if(r.t==='title')S.title=r.v;else S.trailCol=r.v;if(n===6)codeFound('FRIENDS');if(n===18)codeFound('GEMS100');save();try{tone('sine',700,1900,.3,.14);}catch(e){}spSheet();}
{const xt=EXT.tick;EXT.tick=(dt,T)=>{xt(dt,T);if(S.trailCol&&state==='play'&&!paused&&(Math.abs(P.vel.x)+Math.abs(P.vel.z)>2||!P.onGround))emit(P.pos.x,P.pos.y+.3,P.pos.z,1,new THREE.Color(S.trailCol).getHex(),{spread:.3,up:.5,life:.6,size:.3});};}
/* toast on new tier */
var _spLast=-1;setInterval(()=>{const t=spTier();if(_spLast>=0&&t>_spLast&&state!=='title')try{toast('🎖 Season Tier '+t,'Reward ready in the Season Pass');}catch(e){}_spLast=t;},3000);
/* ---------- story ---------- */
const STORY=[
 ['Chapter 1 — The Crystal Dims',[['Adel','Denzell! The arena crystals are flickering. Something is draining them.'],['Denzell','Then we find it. Nobody messes with our arena.'],['Anakki','*lands on the wall* Heh. Finally something fun.'],['Adel','Stay sharp. The Wardens are acting strange.'],['Denzell','Let\'s go SUPER.']]],
 ['Chapter 2 — Anakki Has A Plan',[['Anakki','I followed the energy trail. It leads to the Moon.'],['Adel','The Moon? Anakki, you just want to jump high.'],['Anakki','...Maybe. But I\'m also right.'],['Denzell','Fine. Fight a few more waves and we go together.']]],
 ['Chapter 3 — The Pets Know',[['Adel','The Pet Park animals keep staring at the sky.'],['Denzell','Animals sense stuff. Even the fox looks nervous.'],['Anakki','The fox is ALWAYS nervous. It\'s a fox.'],['Adel','Something big is coming. Train your forms!']]],
 ['Chapter 4 — Shadow Warden',[['Denzell','That boss just ate a crystal like a snack!'],['Adel','Its power is feeding on the arena itself.'],['Anakki','So we hit it harder than it can eat.'],['Denzell','Tag in, power up, and don\'t let go of the combo!']]],
 ['Final — SUPER DENZELL',[['Adel','You did it. The crystals are glowing again.'],['Anakki','I\'d say we did it. Mostly me.'],['Denzell','Heh. Together. That\'s the whole point.'],['Adel','The arena is yours, champion. Keep training.'],['Denzell','Every day. And I\'m just getting started.']]]];
const STG_NEED=[1,3,6,10,15];
var STO={ui:null,ch:0,li:0,txt:'',ti:0,timer:0,mark:true};
const STC={Denzell:'#ffb42e',Adel:'#6ad0ff',Anakki:'#c77dff'};
function stUI(){if(STO.ui)return;const d=document.createElement('div');d.id='cmstory';d.innerHTML='<div id="cmstBox"><div id="cmstCh"></div><div id="cmstFace"></div><div id="cmstName"></div><div id="cmstTxt"></div><div id="cmstHint">tap to continue ▶</div></div><button id="cmstSkip">Skip ⏭</button>';document.body.appendChild(d);STO.ui=d;
  d.addEventListener('click',e=>{if(e.target.id==='cmstSkip'){stEnd();return;}stNext();});}
function stShow(ch,mark){stUI();STO.ch=ch;STO.li=0;STO.mark=mark;STO.ui.style.display='flex';$('#cmstCh').textContent=STORY[ch][0];stLine();}
function stLine(){const L=STORY[STO.ch][1][STO.li];STO.txt=L[1];STO.ti=0;$('#cmstName').textContent=L[0];$('#cmstName').style.color=STC[L[0]]||'#fff';$('#cmstFace').textContent=L[0][0];$('#cmstFace').style.background=STC[L[0]]||'#888';$('#cmstTxt').textContent='';clearInterval(STO.timer);
  const t0=performance.now();STO.timer=setInterval(()=>{STO.ti=Math.min(STO.txt.length,Math.floor((performance.now()-t0)/28)+1);$('#cmstTxt').textContent=STO.txt.slice(0,STO.ti);if(STO.ti>=STO.txt.length)clearInterval(STO.timer);},40);try{tone('square',500+L[0].length*60,520,.03,.04);}catch(e){}}
function stNext(){if(STO.ti<STO.txt.length){clearInterval(STO.timer);STO.ti=STO.txt.length;$('#cmstTxt').textContent=STO.txt;return;}STO.li++;if(STO.li>=STORY[STO.ch][1].length)stEnd();else stLine();}
function stEnd(){clearInterval(STO.timer);STO.ui.style.display='none';if(STO.mark){codeFound(['SPARKLE','MOONJUMP','RETRO','CHAOSPLUS','DRAGO'][STO.ch]);S.story=Math.max(S.story|0,STO.ch+1);save();try{S.stones=(S.stones|0)+15;toast('Chapter complete','+15 gems');}catch(e){}}}
function stList(){let h='';STORY.forEach((c,i)=>{const open=(S.tot.games|0)>=STG_NEED[i];h+=`<div class="fr"><b>${open?c[0]:'🔒 '+c[0].split('—')[0]+'— play '+STG_NEED[i]+' battles'}</b>${open?`<button class="stRe" data-i="${i}" style="width:auto;margin:0;padding:0 14px">▶ Watch</button>`:''}</div>`;});lobSheet('📖 Story',h);document.querySelectorAll('.stRe').forEach(b=>b.onclick=()=>{$('#lobSheet').style.display='none';stShow(+b.dataset.i,false);});}
setInterval(()=>{if(state!=='title'||STO.ui&&STO.ui.style.display==='flex'||document.querySelector('#splash')||document.querySelector('#slotSheet.on')||document.querySelector('#lobLoad'))return;
  const n=S.story|0;if(n<STORY.length&&(S.tot.games|0)>=STG_NEED[n]&&!cine)stShow(n,true);},1500);
/* title buttons */
{const m=$('#mgrid')||$('#menu');const tb=document.createElement('button');tb.id='tagSel';m.appendChild(tb);const up=()=>tb.textContent=tgLabel();up();
 tb.onclick=()=>{const ids=Object.keys(CHARS).filter(k=>k!==S.char);const i=ids.indexOf(S.tag);S.tag=i+1>=ids.length?'':ids[i+1];save();up();};
 setInterval(up,1500);
 const a=document.createElement('button');a.id='spBtn';a.textContent='🎖 Season Pass';a.onclick=spSheet;m.appendChild(a);
 const b=document.createElement('button');b.id='stBtn';b.textContent='📖 Story';b.onclick=stList;m.appendChild(b);}
if(window.__TEST)Object.assign(window._LOB,{TG,tgSwap,tgOn,SPT,spXP,spTier,spSheet,spClaim,STORY,stShow,stNext,stEnd,stList});

/* ---------- code discovery ---------- */
const CRID={RAINBOW:'Sign in the lobby: "After rain, look up."',SPARKLE:'Story chapter 1 holds a glittering secret.',MOONJUMP:'Story chapter 2 — Anakki loves the Moon.',RETRO:'Story chapter 3 — the old days.',CHAOSPLUS:'Story chapter 4 — pure chaos.',DRAGO:'Story finale — the maker signs his name.',FRIENDS:'Season Pass tier 6.',GEMS100:'Season Pass tier 18.'};
S.cseen=S.cseen||{};
function codeFound(c){if(!c||S.cseen[c])return;S.cseen[c]=1;save();try{toast('🔑 Secret code found!',c+' — enter it in 🔑 Codes');tone('sine',800,2000,.4,.14);}catch(e){}}
function codeClues(){let h='<p class="fm" style="margin-top:10px;color:#9fc4ff"><b>Clues</b></p>';for(const k in CODES)h+='<div class="fr"><span>'+(S.cseen[k]||S.codes[k]?'✔ <b>'+k+'</b> — '+CODES[k][0]:'❓ '+CRID[k])+'</span></div>';return h;}
{const le=lobbyEnter;lobbyEnter=function(){le.apply(this,arguments);try{const g=LX.g||LOB.g,c=lxSpot(7731,18,40,5,1.5);if(c){lxPost(g,c[0],c[1],'🪧 Odd Sign','',2.6);laAdd({x:c[0],z:c[1],r:3.4,label:'🪧 Read the odd sign',fn:()=>{codeFound('RAINBOW');lobSheet('🪧 Odd Sign','<p class="fm" style="font-size:20px;text-align:center">"After the rain, look up…<br>and say <b style="color:#ffd24a">RAINBOW</b>."</p>');}});}}catch(e){console.error('sign',e);}};}
