/* ---------- characters: Denzell and Adel, each with their own story ---------- */
const LORES={
 denzell:{
  intro:['Denzell is nine years old and the bravest big brother in the valley. His little sister Adel is the smallest fighter of all, and she never doubts him.','The Obsidian Wardens came for the Ember Crystals that keep the valley alive. They took the crystal necklace Adel wears every day.','So Denzell trained. Today, he fights to bring it back.'],
  c1:['The first Warden crumbles into black glass. A piece of Adel\'s necklace glows in the rubble.','The Wardens are heading for the Ember Volcano. Denzell can almost hear Adel cheering: "Don\'t stop, big brother!"'],
  c2:['The magma Warden is gone, and the heat finally fades. Two pieces of the necklace now.','Above the clouds, the Sky Temple is waking up. The Wardens are climbing it.'],
  c3:['The storm Warden falls and the clouds close in. Night comes, and three pieces are glowing in his hand.','The last Warden waits at the top of the world, and it is the strongest of all.'],
  end:['The Eclipse Warden shatters. The last piece rises and snaps into place with the others.','Denzell runs all the way home. Adel hugs him so hard he almost falls over.','"I knew you could do it," she says. THE END. You can keep fighting in Survival mode, or try playing as Adel.'],
  rush:['Every Warden has fallen, one after another.','Adel cheers the loudest. Nobody could say Denzell was not a hero.']},
 adel:{
  intro:['Adel is the smallest fighter in the valley, and her big brother Denzell always says she is the bravest.','When the Obsidian Wardens came for the Ember Crystals, Denzell went to stop them. He did not come back that night.','Adel pulled on her yellow shirt, fixed her silver bracelet, and followed his trail. Today, she fights to find him.'],
  c1:['The first Warden crumbles into black glass. Beside it lies Denzell\'s red headband.','The trail leads to the Ember Volcano. "Hold on, Denzell," Adel whispers.'],
  c2:['The magma Warden is gone, and the heat finally fades. Far above the clouds, she hears her brother\'s voice.','The Sky Temple is waking up. The Wardens are guarding the stairs.'],
  c3:['The storm Warden falls and the clouds close in. Night comes, and Adel can finally see the top of the world.','The last Warden waits there, the strongest of all. Denzell is somewhere behind it.'],
  end:['The Eclipse Warden shatters. The crystals glow warm again.','Denzell was holding the last gate shut the whole time. He grins, tired but safe.','"You found me," he says. "Of course I did," says Adel. THE END. You can keep fighting in Survival mode.'],
  rush:['Every Warden has fallen, one after another.','Denzell cheers from the sidelines. Nobody could say Adel was small now.']}
};
function refreshChar(){
  FORMS.forEach(f=>{if(!f.n0)f.n0=f.name;f.name=f.n0.replace('Denzell',CH.name);});
  Object.assign(LORE,LORES[CH.id]);
  $('#gameTitle').textContent='SUPER '+CH.name.toUpperCase();document.title='Super '+CH.name;
  fl.innerHTML=FORMS.map((f,i)=>`<button data-i="${i}" style="--fc:${hex(f.color)}"><b style="color:${hex(f.color)}">${f.name}</b><small>${f.tag} · ×${f.power} power</small></button>`).join('');
  document.querySelectorAll('#charRow button').forEach(b=>b.classList.toggle('sel',b.dataset.c===CH.id));
  applyUpg();
}
function applyChar(id){
  id=CHARS[id]?id:'denzell';CH=CHARS[id];S.char=id;
  if(hero.ch!==id){
    const old=hero;scene.remove(old.root);old.root.traverse(o=>{if(o.geometry)o.geometry.dispose();});
    hero=makeHero(CH);scene.add(hero.root);hero.root.position.copy(old.root.position);hero.root.rotation.copy(old.root.rotation);
    hero.setForm(0);setAccent(0);
  }
  refreshChar();
  if(state==='title')previewForm(0);
}
$('#charRow').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||state!=='title')return;audio();applyChar(b.dataset.c);save();});
refreshChar();
