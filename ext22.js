/* ---------- Pal: a second custom fighter (black swept-up hair, black shirt) with the same helper story ---------- */
ACH.push({id:'pal',n:'Anakki Joins',d:'Fight beside Denzell'});
CHARS.pal={id:'pal',name:'Anakki',spd:1,pow:1,adel:false};
if(!S.wear.pal)S.wear.pal={base:0,skin:1,hair:0,top:2,pants:1,shoes:0,build:2,height:3,width:1};
if(S.palv!==2){S.palv=2;Object.assign(S.wear.pal,{build:2,height:3,width:1});}
if(!S.pal)S.pal={name:'Anakki'};
WR.pal=[];
function palDef(girl){return[
  {k:'base',l:'Outfit set',o:['Boy outfits','Girl outfits']},
  {k:'skin',l:'Skin tone',o:SKINS.map(s=>WC(s[0],s[1]))},
  {k:'hair',l:'Hair color',o:HAIRC.map(s=>WC(s[0],s[1]))},
  {k:'build',l:'Body shape',o:['Slim','Average','Athletic','Strong','Round']},
  {k:'height',l:'Height',o:['Tiny','Short','Medium','Tall','Giant']},
  {k:'width',l:'Width',o:['Thin','Normal','Wide','Extra wide']},
  {k:'legs',l:'Legs',o:['Slim','Normal','Thick','Baggy']},
  ...(girl?WR.adel:WR.denzell)];}
function palSync(){S.pal=S.pal||{name:'Anakki'};if(S.pal.name==='Hero')S.pal.name='Anakki';const w=(S.wear.pal=S.wear.pal||{});const girl=w.base===1;
  const c=CHARS.pal;c.adel=girl;c.name=(S.pal.name||'Anakki').slice(0,12);
  WR.pal.length=0;WR.pal.push(...palDef(girl));
  const N=c.name;
  LORES.pal={
   intro:["Denzell is nine years old and the bravest boy in the Ember Valley, but he is not strong yet. His little sister Adel believes in him anyway.","Then the Obsidian Wardens came for the Ember Crystals that keep the valley alive. They stole the crystal necklace Adel wears every day.","Denzell ran after them with a wooden stick and a red headband. He was brave, but the first Warden knocked him flat with one hit.","Denzell is too weak to fight the Wardens. He knows it, and it hurts more than the fall.","But "+N+" was watching from the hills. "+N+" has trained for years and knows exactly how Wardens fight: their armor cracks when you hit the glowing seams.",""+N+" walked down to Denzell, held out a hand and said, \"You are not alone. Get up. I will fight, and you will learn.\"","Denzell wiped his eyes and nodded. Adel cheered from behind a rock.","So "+N+" steps forward. Today, "+N+" fights to bring the necklace back, and to make sure Denzell never has to fight alone."],
   c1:["The first Warden crumbles into black glass. A piece of Adel's necklace glows in the rubble.","Denzell picks it up with shaking hands. \"I couldn't even touch him,\" he says. "+N+" smiles. \"Watch my feet. Next time, you try.\"","The trail leads to the Ember Volcano. Adel is already running ahead."],
   c2:["The magma Warden is gone, and the heat finally fades. Two pieces of the necklace now.","Denzell copies "+N+"'s stance and lands his first real punch on a training rock. It cracks right down the middle.","Above the clouds, the Sky Temple is waking up. The Wardens are climbing it."],
   c3:["The storm Warden falls and the clouds close in. Night comes, and three pieces are glowing in Denzell's hand.",""+N+" is tired but never lets it show. \"One more,\" "+N+" says. \"The strongest one waits at the top of the world.\"","Denzell takes a deep breath. He is still not strong enough to win alone, but this time he is not afraid."],
   end:["The Eclipse Warden shatters. The last piece rises and snaps into place with the others.","The necklace glows warm, and the Ember Crystals light up the whole valley again.","Adel hugs Denzell, then hugs "+N+" so hard they almost fall over. \"Thank you for helping my brother,\" she says.","Denzell grins. \"Next time I will fight too. You taught me how.\" "+N+" laughs. \"Then we are a team now.\" THE END. You can keep fighting in Survival mode, or try playing as Denzell or Adel."],
   rush:["Every Warden has fallen, one after another.","Denzell and Adel cheer the loudest. Nobody could say "+N+" was just a helper now."]};
  if(typeof INCAP!=='undefined'&&CH.id==='pal'){if(!INCAP.o3)INCAP.o3=INCAP[2][2];INCAP[2][2]=CH.id==='pal'?"Denzell was too weak to fight. So "+N+" stepped forward to help.":INCAP.o3;}
  palLabel();}
function palLabel(){const b=$('#palBtn');if(b)b.textContent='🖤 '+CHARS.pal.name;}
{const ac=applyChar;applyChar=function(id){ac(id);if(typeof INCAP!=='undefined')palSync();};}
function palRebuild(){palSync();if(CH.id==='pal'){hero.ch='_';applyChar('pal');}}
function palCol(H,i){const c=H._pu;if(!c)return;if(i<5&&c.skin!=null)H.mt.skin.color.set(c.skin);if(i===0&&c.hair!=null){const h=H.mt.hairM;if(h.map){h.map=null;h.bumpMap=null;h.needsUpdate=true;}h.color.set(c.hair);}}
function palApply(H,w){const d=WR.pal,pk=k=>{const s=d.find(x=>x.k===k);return s?s.o[w[k]|0]:null;};
  const sk=pk('skin'),hr=pk('hair');H._pu={skin:sk&&sk.c,hair:hr&&(hr.c===0x241a14?0x08080b:hr.c)};
  const bw=[.86,1,1.06,1.14,1.26][w.build|0]||1,hw=[.82,.92,1,1.1,1.22][w.height|0]||1,ww=[.88,1,1.12,1.28][w.width|0]||1,lg=[.85,1,1.18,1.34][w.legs|0]||1;
  if(!H._ks1)H._ks1=H.root.scale.x;const k=H._ks1;H.root.scale.set(k*bw*ww,k*hw,k*bw*ww);
  for(const L of[H.LL,H.RL])if(L&&L.hp)L.hp.scale.set(lg,1,lg);
  if(!H._ps){H._ps=1;const sf=H.setForm;H.setForm=function(i){sf.call(this,i);palCol(this,i);};}
  palCol(H,H.form);}
{const wa=wearApply;wearApply=function(H,w,id){wa(H,w,id);if(H&&H.mt&&(id||H.ch)==='pal')palApply(H,w);};}
{const wc=wardChange;wardChange=function(k,d){wc(k,d);if(CH.id==='pal'&&k==='base')palRebuild();};}
$('#wardList').insertAdjacentHTML('beforebegin','<div id="palName"><label>Fighter name</label><input id="palIn" maxlength="12" autocomplete="off" spellcheck="false" placeholder="Name your fighter"></div>');
{const wu=wardUI;wardUI=function(){wu();const on=CH.id==='pal';$('#palName').style.display=on?'flex':'none';if(on)$('#wardSheet h2').textContent='Create Anakki';if(on&&document.activeElement!==$('#palIn'))$('#palIn').value=S.pal.name||'';};}
$('#palIn').addEventListener('input',e=>{const v=e.target.value.replace(/[<>&"'`]/g,'').slice(0,12);S.pal.name=v.trim()||'Anakki';CHARS.pal.name=S.pal.name;palSync();if(CH.id==='pal')refreshChar();if(S.pal.name!=='Anakki')ach('pal');save();});
$('#palIn').addEventListener('keydown',e=>e.stopPropagation());$('#palIn').addEventListener('keyup',e=>e.stopPropagation());
{const cb=document.querySelector('#custBtn');cb.insertAdjacentHTML('beforebegin','<button data-c="pal" id="palBtn">🖤 Anakki</button>');}
palSync();
if(CH.id==='pal'){if(hero.ad!==CHARS.pal.adel){palRebuild();}else{refreshChar();wearMine();}}

/* Anakki: swept-up hair, collar, buttons, no headband */
function palLook(H){
  if(!H||!H.mt||H.ch!=='pal'||H.ad||H._pLook)return;H._pLook=1;
  const hm=H.mt.hairM,gi=H.mt.gi,A=(g,m,p,r,s)=>{const o=new THREE.Mesh(g,m);o.position.set(...p);if(r)o.rotation.set(...r);if(s)o.scale.set(...s);o.castShadow=false;H.head.add(o);return o;};
  A(new THREE.SphereGeometry(.07,12,8),hm,[0,.19,.01],null,[1.5,.45,1.7]);
  const sp=[[0,.215,.085,-1.15,0,1.5],[.04,.215,.08,-1.1,-.2,1.4],[-.04,.215,.08,-1.1,.2,1.4],[.075,.205,.05,-.9,-.45,1.3],[-.075,.205,.05,-.9,.45,1.3],[0,.235,.03,-.7,0,1.6],[.05,.23,.03,-.65,-.25,1.5],[-.05,.23,.03,-.65,.25,1.5],[.09,.2,.0,-.3,-.7,1.2],[-.09,.2,.0,-.3,.7,1.2],[0,.225,-.03,.2,0,1.5],[.055,.215,-.04,.25,-.3,1.3],[-.055,.215,-.04,.25,.3,1.3],[0,.19,-.085,.7,0,1.2]];
  for(const [x,y,z,rx,rz,s] of sp)A(new THREE.ConeGeometry(.026,.08,6),hm,[x,y,z],[rx,0,rz],[s,s,s]);
  // eyebrows
  for(const sx of[-1,1]){const o=A(new THREE.CapsuleGeometry(.0065,.036,4,8),hm,[sx*.042,.153,.109],[-.12,0,Math.PI/2+sx*.18]);}
  // side hair a little fuller
  for(const sx of[-1,1])A(new THREE.SphereGeometry(.035,8,6),hm,[sx*.108,.12,-.01],null,[.7,1.5,1.2]);
  // collar + placket + buttons on the neck and chest
  const cm=gi,N=H.neck,B=(g,m,p,r)=>{const o=new THREE.Mesh(g,m);o.position.set(...p);if(r)o.rotation.set(...r);o.castShadow=false;N.add(o);return o;};
  for(const sx of[-1,1]){B(new THREE.BoxGeometry(.075,.012,.05),cm,[sx*.042,.0,.05],[-.55,0,sx*-.65]);}
  const bm=new THREE.MeshStandardMaterial({color:0x9aa0a8,roughness:.3,metalness:.8});
  for(let i=0;i<3;i++)B(new THREE.CylinderGeometry(.008,.008,.004,8),bm,[0,-.04-i*.07,.098-i*.006],[Math.PI/2-.15,0,0]);
}
{const wa=wearApply;wearApply=function(H,w,id){wa(H,w,id);if(H&&H.mt&&(id||H.ch)==='pal'){palLook(H);if(!H.ad){H.mt.hb.visible=false;H.mt.hk.visible=false;if(H.tailG)H.tailG.visible=false;}}};}
