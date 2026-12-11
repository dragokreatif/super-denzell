/* ---------- Custom fighter: name, body, clothes ---------- */
ACH.push({id:'custom',n:'My Own Friend',d:'Make and name your own fighter'});
const SKINS=[['Porcelain',0xf3d2bc],['Peach',0xe8b896],['Tan',0xd29a70],['Caramel',0xb9784a],['Brown',0x8a5535],['Deep',0x5e3622],['Ebony',0x3e2418],['Rosy',0xe9a99c]];
const HAIRC=[['Black',0x241a14],['Brown',0x5a3a22],['Blonde',0xe0c068],['Ginger',0xb5482a],['Red',0xa8141c],['Pink',0xff7ab6],['Blue',0x2f6fe0],['Purple',0x7a3ac8],['Green',0x2fb15a],['White',0xf2f0ea],['Silver',0x9aa0b0],['Teal',0x20c0b8]];
WR.custom=[];
function customDef(girl){return[
  {k:'base',l:'Outfit set',o:['Boy outfits','Girl outfits']},
  {k:'skin',l:'Skin tone',o:SKINS.map(s=>WC(s[0],s[1]))},
  {k:'hair',l:'Hair color',o:HAIRC.map(s=>WC(s[0],s[1]))},
  {k:'build',l:'Body shape',o:['Slim','Average','Athletic','Strong','Round']},
  {k:'height',l:'Height',o:['Tiny','Short','Medium','Tall','Giant']},
  {k:'width',l:'Width',o:['Thin','Normal','Wide','Extra wide']},
  {k:'legs',l:'Legs',o:['Slim','Normal','Thick','Baggy']},
  ...(girl?WR.adel:WR.denzell)];}
function customSync(){S.cust=S.cust||{name:'Friend'};if(S.cust.name==='Hero')S.cust.name='Friend';const w=(S.wear.custom=S.wear.custom||{});const girl=w.base===1;
  const c=CHARS.custom;c.adel=girl;c.name=(S.cust.name||'Friend').slice(0,12);
  WR.custom.length=0;WR.custom.push(...customDef(girl));
  const N=c.name;
  LORES.custom={
   intro:["Denzell is nine years old and the bravest boy in the Ember Valley, but he is not strong yet. His little sister Adel believes in him anyway.","Then the Obsidian Wardens came for the Ember Crystals that keep the valley alive. They stole the crystal necklace Adel wears every day.","Denzell ran after them with a wooden stick and a red headband. He was brave, but the first Warden knocked him flat with one hit.","Denzell is too weak to fight the Wardens. He knows it, and it hurts more than the fall.","But "+N+" was watching from the hills. "+N+" has trained for years and knows exactly how Wardens fight: their armor cracks when you hit the glowing seams.",""+N+" walked down to Denzell, held out a hand and said, \"You are not alone. Get up. I will fight, and you will learn.\"","Denzell wiped his eyes and nodded. Adel cheered from behind a rock.","So "+N+" steps forward. Today, "+N+" fights to bring the necklace back, and to make sure Denzell never has to fight alone."],
   c1:["The first Warden crumbles into black glass. A piece of Adel's necklace glows in the rubble.","Denzell picks it up with shaking hands. \"I couldn't even touch him,\" he says. "+N+" smiles. \"Watch my feet. Next time, you try.\"","The trail leads to the Ember Volcano. Adel is already running ahead."],
   c2:["The magma Warden is gone, and the heat finally fades. Two pieces of the necklace now.","Denzell copies "+N+"'s stance and lands his first real punch on a training rock. It cracks right down the middle.","Above the clouds, the Sky Temple is waking up. The Wardens are climbing it."],
   c3:["The storm Warden falls and the clouds close in. Night comes, and three pieces are glowing in Denzell's hand.",""+N+" is tired but never lets it show. \"One more,\" "+N+" says. \"The strongest one waits at the top of the world.\"","Denzell takes a deep breath. He is still not strong enough to win alone, but this time he is not afraid."],
   end:["The Eclipse Warden shatters. The last piece rises and snaps into place with the others.","The necklace glows warm, and the Ember Crystals light up the whole valley again.","Adel hugs Denzell, then hugs "+N+" so hard they almost fall over. \"Thank you for helping my brother,\" she says.","Denzell grins. \"Next time I will fight too. You taught me how.\" "+N+" laughs. \"Then we are a team now.\" THE END. You can keep fighting in Survival mode, or try playing as Denzell or Adel."],
   rush:["Every Warden has fallen, one after another.","Denzell and Adel cheer the loudest. Nobody could say "+N+" was just a helper now."]};
  if(typeof INCAP!=='undefined'){if(!INCAP.o3)INCAP.o3=INCAP[2][2];INCAP[2][2]=CH.id==='custom'?"Denzell was too weak to fight. So "+N+" stepped forward to help.":INCAP.o3;}
  custLabel();}
function custLabel(){const b=$('#custBtn');if(b)b.textContent='✨ '+CHARS.custom.name;}
{const ac=applyChar;applyChar=function(id){ac(id);if(typeof INCAP!=='undefined')customSync();};}
function customRebuild(){customSync();if(CH.id==='custom'){hero.ch='_';applyChar('custom');}}
function customCol(H,i){const c=H._cu;if(!c)return;if(i<5&&c.skin!=null)H.mt.skin.color.set(c.skin);if(i===0&&c.hair!=null){const h=H.mt.hairM;if(h.map){h.map=null;h.bumpMap=null;h.needsUpdate=true;}h.color.set(c.hair);}}
function customApply(H,w){const d=WR.custom,pk=k=>{const s=d.find(x=>x.k===k);return s?s.o[w[k]|0]:null;};
  const sk=pk('skin'),hr=pk('hair');H._cu={skin:sk&&sk.c,hair:hr&&hr.c};
  const bw=[.86,1,1.06,1.14,1.26][w.build|0]||1,hw=[.82,.92,1,1.1,1.22][w.height|0]||1,ww=[.88,1,1.12,1.28][w.width|0]||1,lg=[.85,1,1.18,1.34][w.legs|0]||1;
  if(!H._ks0)H._ks0=H.root.scale.x;const k=H._ks0;H.root.scale.set(k*bw*ww,k*hw,k*bw*ww);
  for(const L of[H.LL,H.RL])if(L&&L.hp)L.hp.scale.set(lg,1,lg);
  if(!H._cs){H._cs=1;const sf=H.setForm;H.setForm=function(i){sf.call(this,i);customCol(this,i);};}
  customCol(H,H.form);}
{const wa=wearApply;wearApply=function(H,w,id){wa(H,w,id);if(H&&H.mt&&(id||H.ch)==='custom')customApply(H,w);};}
{const wc=wardChange;wardChange=function(k,d){wc(k,d);if(CH.id==='custom'&&k==='base')customRebuild();};}
$('#wardList').insertAdjacentHTML('beforebegin','<div id="custName"><label>Fighter name</label><input id="custIn" maxlength="12" autocomplete="off" spellcheck="false" placeholder="Name your friend"></div>');
{const wu=wardUI;wardUI=function(){wu();const on=CH.id==='custom';$('#custName').style.display=on?'flex':'none';$('#wardSheet h2').textContent=on?'Create your friend':'Wardrobe';if(on&&document.activeElement!==$('#custIn'))$('#custIn').value=S.cust.name||'';};}
$('#custIn').addEventListener('input',e=>{const v=e.target.value.replace(/[<>&"'`]/g,'').slice(0,12);S.cust.name=v.trim()||'Friend';CHARS.custom.name=S.cust.name;customSync();if(CH.id==='custom')refreshChar();if(S.cust.name!=='Friend')ach('custom');save();});
$('#custIn').addEventListener('keydown',e=>e.stopPropagation());$('#custIn').addEventListener('keyup',e=>e.stopPropagation());
document.querySelector('#charRow').insertAdjacentHTML('beforeend','<button data-c="custom" id="custBtn">✨ Friend</button>');
$('#custBtn').addEventListener('click',()=>{if(state!=='title')return;if(!S.cust.made){S.cust.made=1;save();setTimeout(()=>{$('#wardBtn').click();},300);}});
customSync();$('#netBtn').textContent='Play online';
if(CH.id==='custom'){if(hero.ad!==CHARS.custom.adel){customRebuild();}else{refreshChar();wearMine();}}
/* ---------- tidy title menu ---------- */
{const m=$('#menu'),top=document.createElement('div'),grid=document.createElement('div');top.id='mtop';grid.id='mgrid';
  const take=id=>{const e=document.getElementById(id);if(e)grid.appendChild(e);};
  top.appendChild($('#startBtn'));top.appendChild($('#netBtn'));
  m.insertBefore(top,m.firstChild);m.insertBefore(grid,$('#fsNote'));
  ['modeBtn','dfBtn','upBtn','stBtn','qBtn','achBtn','wardBtn','formsBtn','ctrlBtn','setBtn'].forEach(take);
  const fs=document.querySelector('.fsBtn');if(fs)grid.appendChild(fs);take('introBtn');
  [...m.querySelectorAll('.row.s')].forEach(r=>{if(!r.children.length||r.id!=='charRow')r.remove();});
  const cr=$('#charRow');m.insertBefore(cr,grid);}
