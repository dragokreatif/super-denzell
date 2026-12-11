/* ---------- wardrobe: clothes, shoes, hats, necklaces, wrists, glasses, capes and wings ---------- */
const WC=(n,c)=>({n,c});
const ACC=[WC('Classic',null),WC('Red',0xa8161f),WC('Blue',0x2f6fe0),WC('Gold',0xe2b43a),WC('Pink',0xff6fae),WC('Green',0x2fb15a),WC('Purple',0x8a4ee0),WC('White',0xf2f2f4),WC('Black',0x18181c),WC('Cyan',0x2fd4e6),WC('Orange',0xf08a22)];
const WR={
 denzell:[
  {k:'top',l:'Shirt',o:[WC('Navy',0x1d3646),WC('Crimson',0xa3161f),WC('Black',0x16161a),WC('White',0xe9e6dc),WC('Forest',0x1f5a35),WC('Orange',0xd9741a),WC('Royal',0x2c4fb0),WC('Purple',0x5a2f94),WC('Gold',0xd6a62a)]},
  {k:'pants',l:'Pants',o:[WC('Midnight',0x141c26),WC('Black',0x0c0c0e),WC('Khaki',0x8a7a55),WC('Denim',0x2d4a7a),WC('Red',0x8a1a22),WC('Grey',0x55585e),WC('Green',0x2c4a30),WC('White',0xdedad0)]},
  {k:'shoes',l:'Shoes',o:[WC('Black',0x121214),WC('White',0xe8e8ea),WC('Red',0xb01a22),WC('Blue',0x2450c0),WC('Gold',0xc99a2a),WC('Green',0x2a7a3a),WC('Neon pink',0xff4f9a),WC('Brown',0x5a3a24)]},
  {k:'hat',l:'Hat',o:['None','Cap','Cap backwards','Beanie','Cowboy hat','Top hat','Crown']},
  {k:'neck',l:'Neck',o:['None','Gold chain','Silver chain','Dog tag','Medallion','Scarf']},
  {k:'wrist',l:'Wrists',o:['None','Wristbands','Gold bracelets','Silver bracelets','Spiked bands']},
  {k:'face',l:'Face',o:['None','Sunglasses','Round glasses','Cyber visor','Face mask']},
  {k:'back',l:'Back',o:['None','Cape','Backpack','Dragon wings']},
  {k:'acc',l:'Accent',o:ACC}],
 adel:[
  {k:'st',l:'Outfit',o:['Gi','Dress','Skirt']},
  {k:'top',l:'Top',o:[WC('Sunny',0xe8b722),WC('Pink',0xf08ab8),WC('Sky',0x6ec1ef),WC('Lilac',0xb99be8),WC('Coral',0xf26f5c),WC('White',0xf4f0e8),WC('Mint',0x7fd9b0),WC('Red',0xc92a3a),WC('Purple',0x6a46b8)]},
  {k:'pants',l:'Bottom',o:[WC('Navy',0x2c3858),WC('Denim',0x3c5d94),WC('White',0xeeeae2),WC('Pink',0xf08ab8),WC('Black',0x1a1a20),WC('Lavender',0x9d86d6),WC('Mint',0x5fc9a0),WC('Red',0xb8283a)]},
  {k:'shoes',l:'Shoes',o:[WC('White',0xf0f0f2),WC('Pink',0xff7fb4),WC('Gold',0xd9a93a),WC('Red',0xc4283a),WC('Lilac',0xa98be6),WC('Sky',0x5fb6ee),WC('Black',0x16161a),WC('Mint',0x6fd6aa)]},
  {k:'hat',l:'Hair',o:['None','Big bow','Flower crown','Tiara','Princess crown','Sun hat','Cat ears','Hair clips','Beret']},
  {k:'neck',l:'Neck',o:['None','Pearls','Heart pendant','Star pendant','Gold chain','Ribbon choker','Flower necklace']},
  {k:'wrist',l:'Wrists',o:['None','Gold bracelets','Color bands','Scrunchies']},
  {k:'face',l:'Face',o:['None','Heart glasses','Round glasses','Sunglasses','Star shades','Face gems']},
  {k:'back',l:'Back',o:['None','Fairy wings','Angel wings','Butterfly wings','Cape','Backpack']},
  {k:'acc',l:'Accent',o:ACC}]
};
const WKEYS=['st','top','pants','shoes','hat','neck','wrist','face','back','acc','base','skin','hair','build','height','width','legs'];
const wDef=id=>WR[id]||WR.denzell;
for(const id of['denzell','adel']){const h=WR[id].find(x=>x.k==='hat').o;h.push('Halo','Bunny ears','Headphones','Wizard hat');
  const bk=WR[id].find(x=>x.k==='back').o;bk.push('Jetpack');
  const cols={top:[['Teal',0x138a8a],['Magenta',0xc2188a],['Lime',0x7ac71e],['Sunset',0xf2602a]],pants:[['Teal',0x145a5a],['Plum',0x4a1f4a],['Sand',0xcdb98a]],shoes:[['Silver',0xc9ced6],['Teal',0x16a0a0],['Rainbow',0xd05aff]]};
  for(const k in cols){const o=WR[id].find(x=>x.k===k).o;cols[k].forEach(([n,c])=>o.push(WC(n,c)));}}

if(!S.wear)S.wear={};
function wGet(id){const d=wDef(id),w=S.wear[id]=S.wear[id]||{};d.forEach(s=>{if(!(w[s.k]>=0&&w[s.k]<s.o.length))w[s.k]=0;});return w;}
function wCode(id){const w=wGet(id);return WKEYS.map(k=>w[k]|0).join('.');}
function wDecode(id,code){const w={};const a=String(code||'').split('.');WKEYS.forEach((k,i)=>{w[k]=(+a[i])|0;});wDef(id).forEach(s=>{if(!(w[s.k]>=0&&w[s.k]<s.o.length))w[s.k]=0;});return w;}
const WMAT=(c,r=.5,m=0,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r,metalness:m},o||{}));
const GOLD=()=>WMAT(0xe2b43a,.28,.9),SILV=()=>WMAT(0xdfe3ea,.2,.95);
function shapeGeo(sh,d){const g=new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);return g;}
function heartS(s){const h=new THREE.Shape();h.moveTo(0,-.9*s);h.bezierCurveTo(-1.1*s,-.1*s,-.8*s,.8*s,0,.35*s);h.bezierCurveTo(.8*s,.8*s,1.1*s,-.1*s,0,-.9*s);return h;}
function starS(r){const h=new THREE.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;const x=Math.cos(a)*rr,y=Math.sin(a)*rr;i?h.lineTo(x,y):h.moveTo(x,y);}h.closePath();return h;}
function mesh(par,geo,mat,x=0,y=0,z=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=false;par.add(m);return m;}
const SPH=(r,w=12,h=9)=>new THREE.SphereGeometry(r,w,h);
const TORG=(r,t,a)=>new THREE.TorusGeometry(r,t,8,a||36);

/* hats and hair pieces, built in head space */
const HATS={
 'Cap':(g,c,ac)=>{const m=WMAT(ac||0xa8161f,.6);const d=mesh(g,new THREE.SphereGeometry(.128,28,14,0,Math.PI*2,0,Math.PI/2),m,0,.146,-.004);d.scale.set(1,.95,1.06);
   const v=mesh(g,new THREE.CylinderGeometry(.115,.115,.01,28,1,false,-Math.PI/2,Math.PI),m,0,.16,.022);v.scale.set(1,1,1.15);v.rotation.x=.16;mesh(g,SPH(.012),WMAT(0xffffff,.4),0,.27,-.004);},
 'Cap backwards':(g,c,ac)=>{const t=new THREE.Group();g.add(t);HATS['Cap'](t,c,ac);t.rotation.y=Math.PI;t.position.z=-.008;},
 'Beanie':(g,c,ac)=>{const m=WMAT(ac||0x2f6fe0,.9);const d=mesh(g,new THREE.SphereGeometry(.129,28,16,0,Math.PI*2,0,Math.PI*.62),m,0,.125,-.004);d.scale.set(1,1.02,1.05);
   const cu=mesh(g,TORG(.119,.02,32),WMAT(0xf2f2f4,.9),0,.147,-.004);cu.rotation.x=Math.PI/2;cu.scale.set(1,1.06,1);mesh(g,SPH(.032,14,10),WMAT(0xf2f2f4,.95),0,.268,-.004);},
 'Cowboy hat':(g,c,ac)=>{const m=WMAT(0x7a4a26,.8);const b=mesh(g,new THREE.CylinderGeometry(.21,.21,.008,36),m,0,.168,0);b.scale.set(1,1,.9);
   mesh(g,new THREE.CylinderGeometry(.085,.108,.1,28),m,0,.22,-.004);const cr=mesh(g,new THREE.CylinderGeometry(.088,.088,.008,28),WMAT(0x7a4a26,.8),0,.274,-.004);
   const bd=mesh(g,TORG(.1,.008,32),WMAT(ac||0x2a1a10,.6),0,.188,-.004);bd.rotation.x=Math.PI/2;},
 'Top hat':(g,c,ac)=>{const m=WMAT(0x141418,.35,.1);mesh(g,new THREE.CylinderGeometry(.16,.16,.01,32),m,0,.168,0);mesh(g,new THREE.CylinderGeometry(.098,.1,.18,28),m,0,.256,-.004);
   const bd=mesh(g,TORG(.101,.01,32),WMAT(ac||0xa8161f,.5),0,.19,-.004);bd.rotation.x=Math.PI/2;},
 'Crown':(g,c,ac)=>{const m=GOLD();const r=mesh(g,new THREE.CylinderGeometry(.108,.1,.05,28,1,true),m,0,.19,-.003);m.side=THREE.DoubleSide;
   for(let i=0;i<7;i++){const a=i/7*Math.PI*2,x=Math.sin(a)*.106,z=Math.cos(a)*.106-.003;mesh(g,new THREE.ConeGeometry(.018,.055,8),m,x,.238,z);mesh(g,SPH(.009),WMAT([0xff3a5a,0x3a8cff,0x3aff8a][i%3],.2,.2,{emissive:[0x551018,0x102a55,0x105528][i%3]}),x,.27,z);}},
 'Princess crown':(g,c,ac)=>{HATS['Crown'](g,c,ac);},
 'Tiara':(g,c,ac)=>{const m=SILV();const a=mesh(g,new THREE.TorusGeometry(.112,.006,8,32,Math.PI*.8),m,0,.17,-.004);a.rotation.set(Math.PI/2-.2,0,-Math.PI/2-Math.PI*.4+Math.PI/2);a.rotation.z=Math.PI/2-Math.PI*.4;
   for(let i=-2;i<=2;i++){const an=i*.32,x=Math.sin(an)*.112,z=Math.cos(an)*.112-.004,h=.036-Math.abs(i)*.007;const cn=mesh(g,new THREE.ConeGeometry(.01,h,6),m,x,.19+h/2-Math.abs(i)*.003,z);cn.rotation.x=.15;}
   mesh(g,SPH(.014),WMAT(ac||0xff6fae,.15,.2,{emissive:0x401020}),0,.206,.112);},
 'Big bow':(g,c,ac)=>{const m=WMAT(ac||0xff6fae,.55);const gr=new THREE.Group();gr.position.set(.07,.222,.05);gr.rotation.set(-.35,-.2,-.35);g.add(gr);
   for(const s of[-1,1]){const l=mesh(gr,SPH(.04,14,10),m,s*.045,0,0);l.scale.set(1.5,.95,.5);l.rotation.z=s*.3;}mesh(gr,SPH(.02),m,0,0,.006);
   for(const s of[-1,1]){const t=mesh(gr,new THREE.BoxGeometry(.02,.07,.008),m,s*.02,-.05,-.004);t.rotation.z=s*.35;}},
 'Flower crown':(g,c,ac)=>{const r=mesh(g,TORG(.112,.007,32),WMAT(0x3a8a3a,.9),0,.172,-.004);r.rotation.x=Math.PI/2-.1;r.scale.set(.96,1.06,1);
   const cols=[0xff6fae,0xffffff,0xffe14a,0xc58cff,0xff8a6a];for(let i=0;i<10;i++){const a=i/10*Math.PI*2,x=Math.sin(a)*.108,z=Math.cos(a)*.116-.004;const f=new THREE.Group();f.position.set(x,.176-Math.cos(a)*.012,z);g.add(f);
     for(let p=0;p<5;p++){const pe=mesh(f,SPH(.0125,8,6),WMAT(cols[i%5],.7),Math.cos(p*1.2566)*.017,Math.sin(p*1.2566)*.017,0);pe.scale.z=.6;}mesh(f,SPH(.009,8,6),WMAT(0xffd23a,.6),0,0,.004);f.lookAt(f.position.clone().multiplyScalar(3));}},
 'Sun hat':(g,c,ac)=>{const m=WMAT(0xe8d49a,.95);const b=mesh(g,new THREE.CylinderGeometry(.22,.22,.008,36),m,0,.172,0);b.scale.set(1,1,1.02);
   const cr=mesh(g,new THREE.SphereGeometry(.125,28,14,0,Math.PI*2,0,Math.PI/2),m,0,.168,-.004);cr.scale.set(1,.7,1.04);
   const bd=mesh(g,TORG(.124,.01,32),WMAT(ac||0xff6fae,.6),0,.178,-.004);bd.rotation.x=Math.PI/2;bd.scale.set(1,1.04,1);},
 'Cat ears':(g,c,ac)=>{const m=WMAT(ac||0xff6fae,.7);const bd=mesh(g,TORG(.112,.007,28,Math.PI*1.2),WMAT(0x18181c,.5),0,.19,-.004);bd.rotation.set(Math.PI/2-.1,0,Math.PI*.4);
   for(const s of[-1,1]){const e=mesh(g,new THREE.ConeGeometry(.04,.085,4),WMAT(0x18181c,.8),s*.068,.236,-.006);e.rotation.z=-s*.3;e.rotation.x=-.1;const i2=mesh(g,new THREE.ConeGeometry(.026,.06,4),m,s*.066,.232,.004);i2.rotation.z=-s*.3;i2.rotation.x=-.1;}},
 'Hair clips':(g,c,ac)=>{const m=WMAT(ac||0xff6fae,.4,.1);for(const s of[-1,1])for(let i=0;i<2;i++){const b=mesh(g,new THREE.BoxGeometry(.05,.013,.012),m,s*(.098-i*.006),.19-i*.022,.058+i*.004);b.rotation.z=s*(.5+i*.2);b.rotation.y=s*-.5;}
   for(const s of[-1,1])mesh(g,starGeo(.014),WMAT(0xffe14a,.3,.5),s*.1,.215,.05).rotation.set(0,s*-.6,0);},
 'Beret':(g,c,ac)=>{const m=WMAT(ac||0xa8161f,.9);const b=mesh(g,SPH(.135,24,14),m,.012,.2,-.008);b.scale.set(1,.42,1.02);b.rotation.z=-.15;mesh(g,new THREE.CylinderGeometry(.006,.008,.03,8),m,.016,.262,-.008);}
};
function starGeo(r){return shapeGeo(starS(r),.006);}
const NECK={
 chain:(g,m,n)=>{for(let i=0;i<n;i++){const a=i/n*Math.PI*2,fr=Math.max(0,Math.cos(a));mesh(g,SPH(.0085,8,6),m,Math.sin(a)*.078,.005-fr*fr*.075,Math.cos(a)*.082+.045*fr);}},
 'Gold chain':(g,c,ac)=>{NECK.chain(g,GOLD(),44);},
 'Silver chain':(g,c,ac)=>{NECK.chain(g,SILV(),44);},
 'Dog tag':(g,c,ac)=>{NECK.chain(g,SILV(),44);const t=mesh(g,new THREE.BoxGeometry(.034,.05,.004),SILV(),0,-.088,.128);t.rotation.x=.15;},
 'Medallion':(g,c,ac)=>{NECK.chain(g,GOLD(),44);const s=mesh(g,starGeo(.03),GOLD(),0,-.088,.13);s.rotation.x=.15;},
 'Heart pendant':(g,c,ac)=>{NECK.chain(g,GOLD(),44);const s=mesh(g,shapeGeo(heartS(.028),.008),WMAT(ac||0xff4f8a,.25,.3,{emissive:0x300814}),0,-.088,.13);s.rotation.x=.15;},
 'Star pendant':(g,c,ac)=>{NECK.chain(g,GOLD(),44);const s=mesh(g,starGeo(.03),WMAT(ac||0xffd23a,.25,.6),0,-.088,.13);s.rotation.x=.15;},
 'Pearls':(g,c,ac)=>{const m=WMAT(0xf6efe6,.18,.1,{emissive:0x181410});for(let i=0;i<26;i++){const a=i/26*Math.PI*2,fr=Math.max(0,Math.cos(a));mesh(g,SPH(.0105,10,8),m,Math.sin(a)*.08,.005-fr*fr*.06,Math.cos(a)*.084+.045*fr);}},
 'Flower necklace':(g,c,ac)=>{const cols=[0xff6fae,0xffffff,0xffe14a,0xc58cff];for(let i=0;i<18;i++){const a=i/18*Math.PI*2,fr=Math.max(0,Math.cos(a));mesh(g,SPH(.0135,8,6),WMAT(cols[i%4],.7),Math.sin(a)*.082,.005-fr*fr*.055,Math.cos(a)*.086+.045*fr);}},
 'Ribbon choker':(g,c,ac)=>{const m=WMAT(ac||0xa8161f,.6);const r=mesh(g,TORG(.066,.008,28),m,0,.018,0);r.rotation.x=Math.PI/2;r.scale.set(1,1.1,1);
   for(const s of[-1,1]){const l=mesh(g,SPH(.017),m,s*.02,.018,.077);l.scale.set(1.4,.9,.5);}mesh(g,SPH(.009),m,0,.018,.078);},
 'Scarf':(g,c,ac)=>{const m=WMAT(ac||0xa8161f,.95);const r=mesh(g,TORG(.074,.021,24),m,0,.012,0);r.rotation.x=Math.PI/2;r.scale.set(1,1.1,1.1);
   const t=mesh(g,new THREE.BoxGeometry(.055,.17,.014),m,.045,-.085,.09);t.rotation.set(.12,0,.1);const t2=mesh(g,new THREE.BoxGeometry(.05,.12,.014),m,.06,-.07,.082);t2.rotation.set(.1,.2,-.12);}
};
const WRIST={
 'Wristbands':(g,c,ac)=>{const m=WMAT(ac||0xa8161f,.8);for(const y of[-.17,-.2]){const r=mesh(g,TORG(.046,.011,24),m,0,y,0);r.rotation.x=Math.PI/2;}},
 'Gold bracelets':(g,c,ac)=>{const m=GOLD();for(const y of[-.17,-.19,-.21]){const r=mesh(g,TORG(.046,.0048,24),m,0,y,0);r.rotation.x=Math.PI/2;}},
 'Silver bracelets':(g,c,ac)=>{const m=SILV();for(const y of[-.17,-.19,-.21]){const r=mesh(g,TORG(.046,.0048,24),m,0,y,0);r.rotation.x=Math.PI/2;}},
 'Spiked bands':(g,c,ac)=>{const m=WMAT(0x18181c,.4,.6);const r=mesh(g,TORG(.046,.01,24),m,0,-.19,0);r.rotation.x=Math.PI/2;for(let i=0;i<8;i++){const a=i/8*Math.PI*2;const sp=mesh(g,new THREE.ConeGeometry(.0085,.026,6),SILV(),Math.sin(a)*.055,-.19,Math.cos(a)*.055);sp.rotation.set(Math.cos(a)*Math.PI/2,0,-Math.sin(a)*Math.PI/2);}},
 'Color bands':(g,c,ac)=>{const cols=[ac||0xff6fae,0x6ec1ef,0xffe14a];cols.forEach((col,i)=>{const r=mesh(g,TORG(.046,.0065,24),WMAT(col,.7),0,-.165-i*.02,0);r.rotation.x=Math.PI/2;});},
 'Scrunchies':(g,c,ac)=>{const r=mesh(g,TORG(.047,.014,12,28),WMAT(ac||0xff6fae,.95),0,-.185,0);r.rotation.x=Math.PI/2;}
};
const FACE={
 lens:(g,m,rad)=>{for(const s of[-1,1]){mesh(g,SPH(rad,16,10),m,s*.038,.11,.108).scale.set(1.25,.9,.28);}},
 bridge:(g,m)=>{mesh(g,new THREE.BoxGeometry(.03,.004,.004),m,0,.116,.115);for(const s of[-1,1]){const a=mesh(g,new THREE.BoxGeometry(.004,.004,.12),m,s*.077,.116,.056);a.rotation.y=s*.12;}},
 'Sunglasses':(g,c,ac)=>{const m=WMAT(0x0a0a0e,.08,.4);FACE.lens(g,m,.027);FACE.bridge(g,WMAT(0x0a0a0e,.4));},
 'Round glasses':(g,c,ac)=>{const gm=GOLD();for(const s of[-1,1]){mesh(g,TORG(.03,.0035,24),gm,s*.038,.11,.112);const gl=mesh(g,new THREE.CircleGeometry(.029,20),WMAT(0xbfe8ff,.05,0,{transparent:true,opacity:.18}),s*.038,.11,.111);}FACE.bridge(g,gm);},
 'Star shades':(g,c,ac)=>{const m=WMAT(ac||0xff4f9a,.2,.2,{emissive:0x200810});for(const s of[-1,1])mesh(g,starGeo(.04),m,s*.04,.112,.112);FACE.bridge(g,WMAT(0xdddddd,.3,.6));},
 'Heart glasses':(g,c,ac)=>{const m=WMAT(ac||0xff4f8a,.2,.2,{emissive:0x300814});for(const s of[-1,1])mesh(g,shapeGeo(heartS(.032),.006),m,s*.039,.113,.112);FACE.bridge(g,WMAT(0xdddddd,.3,.6));},
 'Cyber visor':(g,c,ac)=>{const m=WMAT(ac||0x2fd4e6,.1,.3,{emissive:ac||0x2fd4e6,emissiveIntensity:.6,transparent:true,opacity:.75,side:THREE.DoubleSide});mesh(g,new THREE.CylinderGeometry(.112,.112,.034,28,1,true,-1.15,2.3),m,0,.112,-.003);},
 'Face mask':(g,c,ac)=>{const m=WMAT(ac||0x18181c,.8,0,{side:THREE.DoubleSide});mesh(g,new THREE.CylinderGeometry(.107,.1,.05,28,1,true,-1.25,2.5),m,0,.045,.002);},
 'Face gems':(g,c,ac)=>{const cols=[0xffffff,0xff9ac8,0x9ad8ff];for(const s of[-1,1])for(let i=0;i<3;i++){mesh(g,SPH(.0058,8,6),WMAT(cols[i],.1,.5,{emissive:0x202020}),s*(.07+i*.008),.1-i*.012+.006,.092-i*.002);}mesh(g,SPH(.007,8,6),WMAT(0xff9ac8,.1,.5,{emissive:0x401020}),0,.175,.105);}
};
/* wings and capes sit on the back; sy is the shoulder height of this hero */
function wingShape(kind){const s=new THREE.Shape();
 if(kind==='Dragon wings'){s.moveTo(0,0);s.lineTo(.18,.34);s.lineTo(.3,.3);s.quadraticCurveTo(.4,.22,.52,.3);s.quadraticCurveTo(.48,.12,.56,-.02);s.quadraticCurveTo(.44,.0,.42,-.14);s.quadraticCurveTo(.3,-.06,.26,-.26);s.quadraticCurveTo(.16,-.12,0,-.1);}
 else if(kind==='Butterfly wings'){s.moveTo(0,0);s.bezierCurveTo(.1,.4,.5,.55,.58,.28);s.bezierCurveTo(.62,.1,.34,.02,.14,0);s.bezierCurveTo(.4,-.08,.46,-.38,.26,-.38);s.bezierCurveTo(.1,-.38,.04,-.2,0,-.05);}
 else if(kind==='Angel wings'){s.moveTo(0,0);s.quadraticCurveTo(.15,.4,.5,.42);s.quadraticCurveTo(.66,.3,.6,.18);s.quadraticCurveTo(.64,.08,.54,.0);s.quadraticCurveTo(.54,-.1,.42,-.14);s.quadraticCurveTo(.38,-.26,.26,-.26);s.quadraticCurveTo(.16,-.3,.1,-.18);s.quadraticCurveTo(.02,-.1,0,-.04);}
 else{s.moveTo(0,0);s.bezierCurveTo(.08,.45,.5,.5,.56,.22);s.bezierCurveTo(.6,.04,.3,.0,.1,.0);s.bezierCurveTo(.32,-.04,.4,-.3,.22,-.34);s.bezierCurveTo(.08,-.34,.02,-.16,0,-.04);}
 return s;}
const WINGS={
 'Dragon wings':(g,c,ac)=>({col:ac||0x7a1018,mat:WMAT(ac||0x7a1018,.5,.2,{side:THREE.DoubleSide}),sc:1.0,bones:true}),
 'Angel wings':(g,c,ac)=>({mat:WMAT(0xfbfaf6,.55,0,{side:THREE.DoubleSide,emissive:0x303030}),sc:1.05}),
 'Fairy wings':(g,c,ac)=>({mat:WMAT(ac||0xbfe8ff,.1,0,{side:THREE.DoubleSide,transparent:true,opacity:.55,emissive:ac||0x7fb8ff,emissiveIntensity:.35,depthWrite:false}),sc:.95}),
 'Butterfly wings':(g,c,ac)=>({mat:WMAT(ac||0xff6fae,.5,0,{side:THREE.DoubleSide,transparent:true,opacity:.85,emissive:ac||0xff6fae,emissiveIntensity:.25}),sc:.95})
};
function buildBack(H,name,ac){
  const g=new THREE.Group(),sy=H.L.sh.position.y;g.position.set(0,sy,-.1);H.spine.add(g);const anim=[];
  if(name==='Cape'){
    const m=WMAT(ac||0xa8161f,.8,0,{side:THREE.DoubleSide});const gm=new THREE.PlaneGeometry(.36,.66,6,10);gm.translate(0,-.33,0);const pl=new THREE.Mesh(gm,m);pl.castShadow=true;g.add(pl);
    {const pa=gm.attributes.position;for(let i=0;i<pa.count;i++){const f=-pa.getY(i)/.66;pa.setX(i,pa.getX(i)*(.62+.55*f));}}const base=gm.attributes.position.array.slice();
    const cl=mesh(g,TORG(.074,.012,20),m,0,.01,.1);cl.rotation.x=Math.PI/2;cl.visible=false;
    for(const s of[-1,1])mesh(g,SPH(.014),GOLD(),s*.07,.012,.115);
    anim.push((t,spd)=>{g.rotation.x=Math.min(1.0,.14+spd*.03)+Math.sin(t*3)*.02;const p=gm.attributes.position,k=1+spd*.08;for(let i=0;i<p.count;i++){const y=-base[i*3+1],f=y/.66;p.array[i*3+2]=Math.sin(t*5+y*8+base[i*3]*6)*.02*f*k;}p.needsUpdate=true;gm.computeVertexNormals();});
  }else if(name==='Backpack'){
    const m=WMAT(ac||0xa8161f,.8);const b=mesh(g,SPH(.11,16,12),m,0,-.15,-.045);b.scale.set(1,1.15,.55);b.castShadow=true;
    const pk=mesh(g,SPH(.06,12,10),WMAT(0xf2f2f4,.8),0,-.2,-.092);pk.scale.set(1,.8,.4);
    for(const s of[-1,1]){const st=mesh(g,new THREE.BoxGeometry(.03,.26,.012),WMAT(0x18181c,.9),s*.07,-.04,.0);st.rotation.x=.1;}
  }else if(name==='Jetpack'){
    const m=WMAT(ac||0x8a929e,.35,.6);for(const sx of[-1,1]){const t=mesh(g,new THREE.CylinderGeometry(.04,.045,.2,14),m,sx*.055,-.14,-.06);mesh(g,new THREE.ConeGeometry(.03,.07,12),WMAT(0xff7a1a,.3,0,{emissive:0xff5a00,emissiveIntensity:1.2}),sx*.055,-.275,-.06).rotation.x=Math.PI;mesh(g,SPH(.014),WMAT(0xff3a3a,.3),sx*.055,-.06,-.1);}
    mesh(g,new THREE.BoxGeometry(.16,.05,.03),WMAT(0x18181c,.6),0,-.08,-.04);
    }else if(WINGS[name]){
    const o=WINGS[name](g);const geo=new THREE.ShapeGeometry(wingShape(name),12);
    for(const s of[-1,1]){const pv=new THREE.Group();pv.position.set(s*.03,-.02,-.02);g.add(pv);const w=new THREE.Mesh(geo,o.mat);w.castShadow=false;w.scale.set(s*o.sc,o.sc,o.sc);w.rotation.z=s*.35;pv.add(w);
      if(o.bones){const bm=WMAT(0x18181c,.5,.4);[[.18,.34],[.52,.3],[.56,-.02],[.26,-.26]].forEach(p=>{const L=Math.hypot(p[0],p[1])*o.sc,bn=mesh(w,new THREE.CylinderGeometry(.004,.007,L/o.sc,6),bm,p[0]/2,p[1]/2,.002);bn.rotation.z=Math.atan2(p[1],p[0])-Math.PI/2;});}
      anim.push(((pv,s)=>(t,spd)=>{pv.rotation.y=s*(-.5-Math.min(.5,spd*.02)+Math.sin(t*5+(s>0?0:0))*.18);})(pv,s));}
  }
  return{g,anim};
}
/* apply an outfit (index per slot) to a hero */
function wearApply(H,w,id){
  if(!H||!H.mt)return;const m=H.mt,def=wDef(id||H.ch||'denzell'),pick=k=>{const s=def.find(x=>x.k===k);return s?s.o[w[k]|0]:null;};
  H._w=w;H._wid=id||H.ch;
  const first=!H._wInit;H._wInit=1;
  if(!H._sk0)H._sk0={sx:m.skirt.scale.x,sy:m.skirt.scale.y,sz:m.skirt.scale.z,py:m.skirt.position.y,vis:m.skirt.visible,bvis:m.belt.visible};
  if(first){const sf=H.setForm;H.setForm=function(i){sf.call(this,i);if(i<5&&this._w)wearTint(this);};}
  wearTint(H);
  const ac=(pick('acc')||{}).c||null;
  // accent: belt, cuffs, headband
  if(ac){m.sash.color.set(ac);m.bandM.color.set(ac);}
  else{m.sash.color.set(H.ad?0xf3dd8a:0xb0a693);m.bandM.color.set(0xa3161f);}
  // adel outfit style
  if(H.ad){const st=(pick('st')||'Gi'),k=H._sk0;
    if(st==='Gi'){m.skirt.visible=false;m.belt.visible=false;}
    else{m.skirt.visible=true;m.belt.visible=true;
      if(st==='Dress'){m.skirt.material=m.gi;m.skirt.scale.set(k.sx*1.12,k.sy*2.3,k.sz*1.12);m.skirt.position.y=k.py-.095*k.sy*1.0;}
      else{if(!H._skM){H._skM=new THREE.MeshStandardMaterial({roughness:.9,side:THREE.DoubleSide,map:m.gi.map});}H._skM.color.copy(m.pants.color);m.skirt.material=H._skM;m.skirt.scale.set(k.sx*1.14,k.sy*1.35,k.sz*1.14);m.skirt.position.y=k.py-.03;}}}
  // hats hide the headband
  const hat=pick('hat'),hn=hat&&typeof hat==='string'&&hat!=='None';
  const hide=hn&&!H.ad;m.hb.visible=H.ad?false:!hn;m.hk.visible=H.ad?false:!hn;
  slot(H,'hat',H.head,hn?g=>HATS[hat](g,null,ac):null);
  const nk=pick('neck');slot(H,'neck',H.neck,nk&&nk!=='None'?g=>NECK[nk](g,null,ac):null);
  const wr=pick('wrist');slot(H,'wristL',H.L.el,wr&&wr!=='None'?g=>WRIST[wr](g,null,ac):null);slot(H,'wristR',H.R.el,wr&&wr!=='None'?g=>WRIST[wr](g,null,ac):null);
  const fc=pick('face');slot(H,'face',H.head,fc&&fc!=='None'?g=>FACE[fc](g,null,ac):null);
  const bk=pick('back');H.wrAnim=[];slot(H,'back',null,bk&&bk!=='None'?null:null);
  if(H.wr&&H.wr.back){H.wr.back.parent&&H.wr.back.parent.remove(H.wr.back);disposeG(H.wr.back);H.wr.back=null;}
  if(bk&&bk!=='None'){const r=buildBack(H,bk,ac);H.wr.back=r.g;H.wrAnim=r.anim;outlineG(H,r.g);}
  if(!WEAR.live.includes(H))WEAR.live.push(H);
}
function wearTint(H){const m=H.mt,w=H._w,def=wDef(H._wid||H.ch),pick=k=>{const s=def.find(x=>x.k===k);return s?s.o[w[k]|0]:null;};
  const t=pick('top'),p=pick('pants'),s=pick('shoes');if(t&&t.c!=null)m.gi.color.set(t.c);if(p&&p.c!=null)m.pants.color.set(p.c);if(s&&s.c!=null){m.shoeM.color.set(s.c);}
  if(H._skM&&p)H._skM.color.set(p.c);}
function disposeG(g){g.traverse(o=>{if(o.geometry&&o.geometry!==OUTM.geometry)o.geometry.dispose();if(o.material&&o.material!==OUTM){(Array.isArray(o.material)?o.material:[o.material]).forEach(x=>x.dispose());}});}
function outlineG(H,g){if(!H.outl)H.outl=[];const list=[];g.traverse(o=>{if(!o.isMesh||o.userData.ol)return;const mt=o.material;if(!mt||mt.transparent||mt.side===THREE.DoubleSide)return;const gg=o.geometry;const ty=gg.type;if(ty==='PlaneGeometry'||ty==='CircleGeometry'||ty==='ShapeGeometry')return;if(!gg.boundingSphere)gg.computeBoundingSphere();if(gg.boundingSphere.radius<.02)return;list.push(o);});
  for(const o of list){const ol=new THREE.Mesh(o.geometry,OUTM);ol.userData.ol=1;ol.position.copy(o.position);ol.rotation.copy(o.rotation);ol.scale.copy(o.scale);ol.visible=!!(GFX.q&&GFX.q.outline);o.parent.add(ol);H.outl.push(ol);}}
function slot(H,key,parent,fn){
  if(!H.wr)H.wr={};const old=H.wr[key];if(old){if(old.parent)old.parent.remove(old);disposeG(old);if(H.outl)H.outl=H.outl.filter(x=>x.parent);H.wr[key]=null;}
  if(!fn||!parent)return;const g=new THREE.Group();parent.add(g);fn(g);outlineG(H,g);H.wr[key]=g;
}
const WEAR={live:[]};
function wearAnimTick(dt,T){
  WEAR.live=WEAR.live.filter(H=>H.root.parent);
  for(const H of WEAR.live){if(!H.wrAnim||!H.wrAnim.length)continue;const spd=H===hero?Math.hypot(P.vel.x,P.vel.z):6;for(const f of H.wrAnim)f(T,spd);}
}
const wtBase=EXT.tick;EXT.tick=(dt,T)=>{wtBase(dt,T);wearAnimTick(dt,T);};
/* make every hero (player, online players) wear what it should */
Object.assign(HATS,{
 'Halo':(g,c,ac)=>{const m=WMAT(ac||0xffe14a,.25,.6,{emissive:ac||0xffd23a,emissiveIntensity:.9});const h=mesh(g,TORG(.085,.011,32),m,0,.3,-.004);h.rotation.x=Math.PI/2;},
 'Bunny ears':(g,c,ac)=>{const m=WMAT(ac||0xf6f2f4,.85),pk=WMAT(0xff9ab8,.8);const bd=mesh(g,TORG(.108,.007,28,Math.PI*1.1),WMAT(0x18181c,.5),0,.19,-.004);bd.rotation.set(Math.PI/2-.1,0,Math.PI*.45);
   for(const s of[-1,1]){const e=mesh(g,SPH(.032,12,10),m,s*.058,.3,-.01);e.scale.set(1,3.2,.5);e.rotation.z=-s*.18;const i2=mesh(g,SPH(.02,10,8),pk,s*.058,.3,.001);i2.scale.set(1,3,.4);i2.rotation.z=-s*.18;}},
 'Headphones':(g,c,ac)=>{const m=WMAT(ac||0x18181c,.4,.3),pd=WMAT(0xff4f9a,.6);const b=mesh(g,TORG(.128,.008,32,Math.PI),m,0,.12,-.004);b.rotation.set(0,0,0);
   for(const s of[-1,1]){const cup=mesh(g,new THREE.CylinderGeometry(.04,.04,.03,16),pd,s*.126,.07,-.004);cup.rotation.z=Math.PI/2;mesh(g,new THREE.CylinderGeometry(.03,.03,.04,16),m,s*.138,.07,-.004).rotation.z=Math.PI/2;}},
 'Wizard hat':(g,c,ac)=>{const m=WMAT(ac||0x3a2a9a,.7);mesh(g,new THREE.CylinderGeometry(.17,.17,.008,32),m,0,.168,0);const cn=mesh(g,new THREE.ConeGeometry(.1,.3,24),m,0,.32,-.004);cn.rotation.x=-.12;
   mesh(g,TORG(.1,.012,28),WMAT(0xffd23a,.4,.5),0,.19,-.004).rotation.x=Math.PI/2;mesh(g,starGeo(.02),WMAT(0xffe14a,.3,.5,{emissive:0xffcc00,emissiveIntensity:.5}),0,.3,.098);}
});
const wearMine=()=>wearApply(hero,wGet(CH.id),CH.id);
const dressBase=DRESS;DRESS=H=>{dressBase&&dressBase(H);};
wearMine();
const _applyChar=applyChar;applyChar=id=>{_applyChar(id);wearMine();wardUI();};

/* extra items: Halo, Bunny ears, Headphones, Wizard hat, Jetpack, plus more colors */
/* the wardrobe screen */
const LOCKN={'Bunny ears':8,'Headphones':12,'Halo':25,'Wizard hat':35,'Jetpack':50,'Cowboy hat':10,'Top hat':20,'Crown':40,'Cyber visor':30,'Medallion':15,'Dragon wings':60,'Flower crown':5,'Tiara':15,'Princess crown':40,'Fairy wings':20,'Angel wings':40,'Butterfly wings':60,'Star shades':10,'Face gems':25};
const optName=o=>typeof o==='string'?o:o.n;
const lockNeed=o=>LOCKN[optName(o)]||0;
const isLocked=o=>lockNeed(o)>(S.petHearts||0);
function wardUI(){
  const id=CH.id,def=wDef(id),w=wGet(id);
  $('#wardList').innerHTML=def.map(s=>{const o=s.o[w[s.k]],nm=typeof o==='string'?o:o.n,sw=typeof o==='object'&&o.c!=null?`<i class="sw" style="background:${hex(o.c)}"></i>`:'';
    return`<div class="wrow"><label>${s.l}</label><button data-k="${s.k}" data-d="-1">‹</button><div class="wv">${sw}${nm}</div><button data-k="${s.k}" data-d="1">›</button></div>`;}).join('');
}
function wardChange(k,d){const id=CH.id,def=wDef(id),w=wGet(id),s=def.find(x=>x.k===k);if(!s)return;let n=0,hit=0;do{w[k]=(w[k]+d+s.o.length)%s.o.length;n++;if(isLocked(s.o[w[k]]))hit=lockNeed(s.o[w[k]]);}while(isLocked(s.o[w[k]])&&n<s.o.length+1);if(hit&&!isLocked(s.o[w[k]]))toast('Locked items','Earn hearts in Pet Park to unlock more ('+(S.petHearts||0)+' ♥ so far)');save();wearMine();wardUI();}
$('#wardList').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;audio();wardChange(b.dataset.k,+b.dataset.d);});
$('#wardBtn').onclick=()=>{audio();sheet('#wardSheet');wardUI();};
$('#wardClose').onclick=()=>{sheet(null);titleCycle=0;};
$('#wardReset').onclick=()=>{audio();S.wear[CH.id]={};save();wearMine();wardUI();};
$('#wardRand').onclick=()=>{audio();const def=wDef(CH.id),w=S.wear[CH.id]={};def.forEach(s=>{let v=0;for(let i=0;i<20;i++){v=Math.floor(Math.random()*s.o.length);if(!isLocked(s.o[v]))break;v=0;}w[s.k]=v;});save();wearMine();wardUI();};
if(window.__TEST){window._WEAR={wearApply,wGet,wearMine,wardChange,WR};const cr=composer.render;composer.render=function(...a){window._pre&&window._pre(camera,hero);return cr.apply(this,a);};}
