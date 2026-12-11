/* =====================================================================
   EXT19: three save slots. Each slot is its own save file.
   A new slot plays the opening cutscene once; a slot that has seen it never plays it again.
   ===================================================================== */
const SLOTKEY=n=>'superDenzell_save_v1'+(n>1?'_s'+n:'');
function slotInfo(n){
  let j=null;try{j=JSON.parse(localStorage.getItem(SLOTKEY(n))||'null');}catch(e){}
  if(n===SLOT)j=S; // the live one
  if(!j||typeof j!=='object')return null;
  const used=!!(j.introSeen||(j.tot&&j.tot.games>0)||j.pts||j.stones);
  if(!used)return null;
  const cid=j.char||'denzell',cn=cid==='custom'?((j.cust&&j.cust.name)||'Friend'):((CHARS[cid]&&CHARS[cid].name)||'Denzell');
  const ach=j.ach?Object.keys(j.ach).filter(k=>j.ach[k]).length:0;
  return{cid,name:cn,games:(j.tot&&j.tot.games)||0,stones:j.stones||0,ach,kills:(j.tot&&j.tot.kills)||0,bosses:(j.tot&&j.tot.bosses)||0};
}
document.body.insertAdjacentHTML('beforeend','<div id="slotSheet"><div class="slBox"><div class="slFx"></div><h2>Choose your save</h2><div class="slLine"></div><p>Each slot keeps its own progress.</p><div id="slotList"></div><button id="slotClose">Close</button></div></div>');
let slotDel=0;
function slotRender(){
  const ICO={denzell:'🔥',adel:'🌸',anakki:'⚡',custom:'✨'};
  $('#slotList').innerHTML=[1,2,3].map(n=>{const i=slotInfo(n),on=n===SLOT;
    const body=i?`<b class="nm">${i.name}</b><div class="chips"><span>🎮 ${i.games}</span><span>⚔ ${i.kills}</span><span>💎 ${i.stones}</span><span>🏆 ${i.ach}</span></div><div class="act">${on?'▶ CONTINUE':'▶ LOAD SAVE'}</div>`:`<b class="nm">NEW GAME</b><div class="chips"><span>Start a fresh adventure</span></div><div class="act">✚ BEGIN STORY</div>`;
    const cid=i?i.cid:'new';
    return`<div class="slot c-${cid}${on?' on':''}${i?'':' empty'}" data-n="${n}" style="--d:${n*.12}s"><div class="big">${n}</div><div class="av">${i?(ICO[i.cid]||'⭐'):'✚'}</div><div class="slBody">${body}</div>${on?'<em>PLAYING</em>':''}${i?`<u data-d="${n}">${slotDel===n?'TAP AGAIN TO DELETE':'🗑'}</u>`:''}</div>`;}).join('');
}
function slotOpen(boot){slotDel=0;slotRender();$('#slotSheet').classList.toggle('boot',!!boot);$('#slotSheet').classList.add('on');$('#slotClose').style.display=boot?'none':'';}
function slotShut(){$('#slotSheet').classList.remove('on');}
function slotGo(n){
  if(n===SLOT){slotShut();return;}
  try{localStorage.setItem('sd_slot',String(n));sessionStorage.setItem('sd_picked','1');}catch(e){}
  location.reload();}
$('#slotSheet').addEventListener('pointerdown',e=>e.stopPropagation());
$('#slotSheet').addEventListener('keydown',e=>e.stopPropagation());
$('#slotList').addEventListener('click',e=>{
  audio&&audio();
  const d=e.target.closest('u');
  if(d){const n=+d.dataset.d;if(slotDel!==n){slotDel=n;slotRender();return;}
    try{localStorage.removeItem(SLOTKEY(n));}catch(er){}
    if(n===SLOT){try{sessionStorage.setItem('sd_picked','1');}catch(er){}location.reload();return;}
    slotDel=0;slotRender();return;}
  const c=e.target.closest('.slot');if(c)slotGo(+c.dataset.n);});
$('#slotClose').onclick=()=>{slotShut();};
{const b=document.createElement('button');b.id='slotBtn';b.textContent='💾 Saves';const top=$('#mtop');(top||$('#menu')).appendChild(b);b.onclick=()=>{if(state!=='title')return;slotOpen(false);};}
{let picked=false;try{picked=sessionStorage.getItem('sd_picked')==='1';}catch(e){}
 if(!window.__TEST||window.__SLOTS_ON||window.__SPLASH_ON){if(!picked){if(typeof splashShow==='function')splashShow();else slotOpen(true);}}}
if(window.__TEST)window._SLOTS={SLOT,slotInfo,slotOpen,slotGo,SLOTKEY};
