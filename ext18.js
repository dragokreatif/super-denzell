/* =====================================================================
   EXT18: Wardrobe as a shop — category rail on the left, a grid of item
   cards on the right (tap a card to wear it), locked items show a ♥ cost.
   ===================================================================== */
const WIC={st:'✨',top:'👕',pants:'👖',shoes:'👟',hat:'🎩',neck:'📿',wrist:'⌚',face:'🕶️',back:'🪽',acc:'💎',base:'🧍',skin:'🖐️',hair:'💇',build:'💪',height:'📏',width:'↔️',legs:'🦵'};
const WKW=[['dragon','🐉'],['jetpack','🚀'],['wings','🪽'],['cape','🦸'],['backpack','🎒'],['halo','😇'],['bunny','🐰'],['headphone','🎧'],['wizard','🧙'],['cat ears','🐱'],['crown','👑'],['tiara','👸'],['flower','🌸'],['bow','🎀'],['ribbon','🎀'],['heart','💖'],['star','⭐'],['pearl','🦪'],['chain','⛓️'],['sun hat','👒'],['cowboy','🤠'],['top hat','🎩'],['beret','🎨'],['clip','📎'],['gem','💎'],['visor','🥽'],['glasses','👓'],['shade','😎'],['medallion','🏅'],['bracelet','📿'],['band','🟣'],['scrunch','⭕'],['pendant','🔮'],['none','🚫']];
let wTab=null;
function wIcon(slot,nm){const l=String(nm).toLowerCase();for(const [k,e] of WKW)if(l.includes(k))return e;return WIC[slot]||'•';}
function wardShop(){
  const id=CH.id,def=wDef(id),w=wGet(id);
  if(!def.find(s=>s.k===wTab))wTab=def[0].k;
  const s=def.find(x=>x.k===wTab);
  const tabs=def.map(t=>`<div class="wt${t.k===wTab?' on':''}" data-t="${t.k}"><b>${WIC[t.k]||'•'}</b><span>${t.l}</span></div>`).join('');
  const cards=s.o.map((o,i)=>{const nm=optName(o),lk=isLocked(o),need=lockNeed(o),on=w[s.k]===i;
    const vis=typeof o==='object'&&o.c!=null?`<i class="wsw" style="background:${hex(o.c)}"></i>`:`<em>${wIcon(s.k,nm)}</em>`;
    return`<div class="wc${on?' on':''}${lk?' lk':''}" data-i="${i}">${vis}<span>${nm}</span>${lk?`<u>🔒 ${need}♥</u>`:''}${on?'<s>✓</s>':''}</div>`;}).join('');
  $('#wardList').innerHTML=`<div class="wshop"><div class="wrail">${tabs}</div><div class="wgrid">${cards}</div></div>`;
  const h=$('#wardSheet h2');if(h&&!h.querySelector('small'))h.insertAdjacentHTML('beforeend',` <small>♥ ${S.petHearts||0}</small>`);
}
{const wu=wardUI;wardUI=function(){wu();wardShop();};}
$('#wardList').addEventListener('click',e=>{
  const t=e.target.closest('.wt');if(t){audio();wTab=t.dataset.t;wardShop();return;}
  const c=e.target.closest('.wc');if(!c)return;
  const id=CH.id,def=wDef(id),w=wGet(id),s=def.find(x=>x.k===wTab);if(!s)return;const i=+c.dataset.i;
  if(isLocked(s.o[i])){toast('Locked','Needs '+lockNeed(s.o[i])+' ♥ from Pet Park ('+(S.petHearts||0)+' so far)');return;}
  audio();w[wTab]=i;save();wearMine();if(id==='custom'&&wTab==='base')customRebuild();if(id==='pal'&&wTab==='base')palRebuild();wardUI();});
