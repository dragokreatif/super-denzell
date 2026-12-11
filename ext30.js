/* EXT30: lobby treasure hunt, weather (rain/fog/snow/storm), seasons */
/* ---------------- treasure hunt ---------------- */
const TRH={spots:[],found:0,chip:null};
function trhSeed(){const d=new Date().toISOString().slice(0,10);let h=0;for(const ch of d)h=(h*31+ch.charCodeAt(0))|0;return Math.abs(h)+7;}
function trhBuild(){
  const d=new Date().toISOString().slice(0,10);S.trh=S.trh&&S.trh.d===d?S.trh:{d,f:[]};
  const r=mulb(trhSeed());TRH.spots=[];TRH.g=new THREE.Group();LOB.g.add(TRH.g);
  const mat=new THREE.MeshStandardMaterial({color:0x8a5a2a,roughness:.7}),gold=new THREE.MeshStandardMaterial({color:0xffd24a,metalness:.8,roughness:.3,emissive:0x553300,emissiveIntensity:.4});
  for(let i=0;i<3;i++){let p=null;for(let t=0;t<200&&!p;t++){const q=bSpot(r,25,125,1.5);if(q&&aniOk({water:false,R:.8},q[0],q[1]))p=q;}if(!p)continue;
    const sp={i,x:p[0],z:p[1],y:lobbyH(p[0],p[1]),done:S.trh.f.includes(i)};TRH.spots.push(sp);
    const mound=new THREE.Mesh(new THREE.SphereGeometry(.45,10,6,0,6.283,0,1.571),new THREE.MeshStandardMaterial({color:0x6b4a2a,roughness:1}));mound.position.set(sp.x,sp.y,sp.z);mound.scale.y=.35;mound.visible=false;TRH.g.add(mound);sp.mound=mound;
    const ch=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(.8,.45,.5),mat),l=new THREE.Mesh(new THREE.CylinderGeometry(.25,.25,.8,10,1,false,0,3.14),mat);l.rotation.z=Math.PI/2;l.position.y=.22;const bd=new THREE.Mesh(new THREE.BoxGeometry(.84,.1,.54),gold);bd.position.y=.12;ch.add(b,l,bd);ch.position.set(sp.x,sp.y+.22,sp.z);ch.visible=false;TRH.g.add(ch);sp.chest=ch;
    if(sp.done){mound.visible=true;}
    laAdd({x:sp.x,z:sp.z,r:2.2,show:()=>!sp.done&&TRH.near(sp)<2.2,label:'⛏ Dig!',fn:()=>trhDig(sp)});}
  TRH.found=S.trh.f.length;trhChip();
}
TRH.near=s=>Math.hypot(s.x-P.pos.x,s.z-P.pos.z);
function trhChip(){if(!TRH.chip){const c=document.createElement('div');c.id='lobTrh';document.body.appendChild(c);TRH.chip=c;}
  const left=TRH.spots.filter(s=>!s.done);let t='🗺 '+TRH.found+'/'+TRH.spots.length;
  if(left.length){let bd=1e9,bs=null;for(const s of left){const d=TRH.near(s);if(d<bd){bd=d;bs=s;}}
    const ang=Math.atan2(bs.x-P.pos.x,bs.z-P.pos.z)-(Math.PI-camYaw)+Math.PI;const rel=((ang+Math.PI*3)%(Math.PI*2))-Math.PI;
    const ar=Math.abs(rel)<.4?'⬆':rel>0&&rel<1.9?'⬅':rel<0&&rel>-1.9?'➡':'⬇';
    const hot=bd<8?'🔥 Burning!':bd<20?'♨ Hot':bd<45?'🙂 Warm':'❄ Cold';t+='  '+ar+' '+hot;}
  else t+='  ✅ All found!';
  TRH.chip.textContent=t;}
function trhDig(sp){
  sp.done=true;S.trh.f.push(sp.i);TRH.found++;sp.mound.visible=true;sp.chest.visible=true;sp.chest.scale.setScalar(.1);sp.pop=0;
  const g=lobReward(3,'trh',9);const loot=[['💎 Gems',''],['🌟 Star dust',''],['🪙 Ancient coin','']][(Math.random()*3)|0];
  S.trhN=(S.trhN|0)+1;save();toast('🏴‍☠️ Treasure found!',(g?'+'+g+' 💎  ':'')+loot[0]);tone&&tone('sine',500,1800,.35,.14);
  emit(sp.x,sp.y+.6,sp.z,40,0xffd24a,{spread:3,up:5,life:1.1,size:.2});sp.t=0;}
/* ---------------- weather ---------------- */
const WX={type:'clear',k:0,tk:0,next:90,fd:null,rain:null,snow:null,fl:0,pt:-1,base:{}};
function wxBuild(){
  if(WX.rain)return;
  const N=1600,g=new THREE.BufferGeometry(),p=new Float32Array(N*6);g.setAttribute('position',new THREE.BufferAttribute(p,3));
  WX.rain=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xbcd4ff,transparent:true,opacity:.55,depthWrite:false,fog:false}));WX.rain.frustumCulled=false;WX.rain.visible=false;scene.add(WX.rain);WX.rp=new Float32Array(N*3);
  for(let i=0;i<N;i++){WX.rp[i*3]=(Math.random()-.5)*60;WX.rp[i*3+1]=Math.random()*30;WX.rp[i*3+2]=(Math.random()-.5)*60;}
  const M=1400,sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(M*3),3));
  WX.snow=new THREE.Points(sg,new THREE.PointsMaterial({color:0xffffff,size:.28,transparent:true,opacity:.9,depthWrite:false,fog:false,sizeAttenuation:true}));WX.snow.frustumCulled=false;WX.snow.visible=false;scene.add(WX.snow);WX.sp=new Float32Array(M*3);
  for(let i=0;i<M;i++){WX.sp[i*3]=(Math.random()-.5)*60;WX.sp[i*3+1]=Math.random()*25;WX.sp[i*3+2]=(Math.random()-.5)*60;}
  const fl=document.createElement('div');fl.id='wxFlash';document.body.appendChild(fl);WX.flash=fl;
}
function seasonNow(){const m=new Date().getMonth();return m>=2&&m<=4?'spring':m>=5&&m<=7?'summer':m>=8&&m<=10?'autumn':'winter';}
function wxPick(){const s=seasonNow(),r=Math.random();
  if(s==='winter')return r<.5?'snow':r<.65?'fog':'clear';
  if(s==='autumn')return r<.3?'rain':r<.45?'fog':r<.55?'storm':'clear';
  if(s==='spring')return r<.3?'rain':r<.4?'fog':'clear';
  return r<.15?'rain':r<.22?'storm':r<.3?'fog':'clear';}
function wxSet(t){WX.type=t;WX.next=120+Math.random()*180;if(t!=='clear')toast({rain:'🌧 It starts to rain',snow:'❄ Snow is falling',fog:'🌫 Mist rolls in',storm:'⛈ A storm is coming'}[t],'');}
function wxTick(dt,T){
  wxBuild();
  const tgt={clear:0,rain:1,snow:.7,fog:.8,storm:1.25}[WX.type];WX.k+=(tgt-WX.k)*Math.min(1,dt*.35);const k=WX.k;
  WX.next-=dt;if(WX.next<=0)wxSet(wxPick());
  // capture palette values right after the lobby palette refresh
  if(LOB.pt>.24||WX.pt<0){WX.base={fd:scene.fog.density,si:sun.intensity,hi:hemi.intensity,fc:scene.fog.color.clone()};WX.pt=0;}
  const wet=WX.type==='rain'||WX.type==='storm'?1:0,sn=WX.type==='snow'?1:0,fg=WX.type==='fog'?1:0;
  const dark=.45*Math.min(1,k)*(wet?1:sn?.3:fg?.45:0)+(WX.type==='storm'?.15*k:0);
  scene.fog.density=WX.base.fd*(1+k*(wet?1.8:sn?1.2:fg?5:0));
  sun.intensity=WX.base.si*(1-dark);hemi.intensity=WX.base.hi*(1-dark*.5);
  if(k>.02){const gcol=new THREE.Color(.55,.6,.68);scene.fog.color.copy(WX.base.fc).lerp(gcol,Math.min(.6,k*(wet?.55:fg?.7:.4)));}
  const cp=camera.position;
  // rain
  const rv=wet&&k>.05;WX.rain.visible=rv;
  if(rv){const a=WX.rain.geometry.attributes.position,N=a.count/2;const sp=26*dt;
    for(let i=0;i<N;i++){let y=WX.rp[i*3+1]-sp;if(y<0){y+=30;WX.rp[i*3]=(Math.random()-.5)*60;WX.rp[i*3+2]=(Math.random()-.5)*60;}WX.rp[i*3+1]=y;
      const x=cp.x+WX.rp[i*3],z=cp.z+WX.rp[i*3+2],yy=cp.y-8+y;a.setXYZ(i*2,x,yy,z);a.setXYZ(i*2+1,x-.06,yy+.7,z);}
    a.needsUpdate=true;WX.rain.material.opacity=Math.min(.55,k*.55);
    if(Math.random()<dt*3)emit(cp.x+(Math.random()-.5)*14,lobbyH(cp.x,cp.z)+.1,cp.z+(Math.random()-.5)*14,1,0xcfe6ff,{spread:.2,up:.8,life:.25,size:.08});}
  // snow
  const sv=sn&&k>.05;WX.snow.visible=sv;
  if(sv){const a=WX.snow.geometry.attributes.position,N=a.count;
    for(let i=0;i<N;i++){let y=WX.sp[i*3+1]-dt*(1.2+(i%5)*.25);if(y<0){y+=25;WX.sp[i*3]=(Math.random()-.5)*60;WX.sp[i*3+2]=(Math.random()-.5)*60;}WX.sp[i*3+1]=y;
      a.setXYZ(i,cp.x+WX.sp[i*3]+Math.sin(T*.7+i)*.6,cp.y-6+y,cp.z+WX.sp[i*3+2]+Math.cos(T*.5+i*1.3)*.6);}
    a.needsUpdate=true;WX.snow.material.opacity=Math.min(.9,k*1.2);}
  // lightning
  if(WX.type==='storm'){WX.fl-=dt;if(WX.fl<=0){WX.fl=5+Math.random()*9;WX.flash.style.opacity=.85;setTimeout(()=>WX.flash.style.opacity=0,90);setTimeout(()=>{WX.flash.style.opacity=.5;setTimeout(()=>WX.flash.style.opacity=0,70);},170);setTimeout(()=>tone&&tone('sawtooth',90,30,.9,.18),900);}}
  const wc=$('#lobClock');if(wc){const ic={rain:'🌧',snow:'❄',fog:'🌫',storm:'⛈'}[WX.type];if(ic&&k>.3){wc.textContent=ic;wc.dataset.i='';}}
}
/* ---------------- seasons ---------------- */
function seasonApply(){
  const s=seasonNow();LOB.season=s;
  const tint={spring:[1,1,1],summer:[1,1,1],autumn:[1.18,.78,.5],winter:[.82,.95,1.1]}[s];
  LOB.g.traverse(o=>{if(o.isMesh&&o.material&&o.material.userData&&o.material.userData.tx==='leaf'&&!o.material.userData.sea){o.material.userData.sea=1;o.material.color.setRGB(o.material.color.r*tint[0],o.material.color.g*tint[1],o.material.color.b*tint[2]);}});
  const gm=LOB.g.children.find(c=>c.isMesh&&c.geometry&&c.geometry.type==='PlaneGeometry'&&c.material&&c.material.vertexColors);
  if(gm){const gt={spring:[1.04,1.03,1.08],summer:[1,1,1],autumn:[1.28,.95,.62],winter:[1.5,1.65,1.75]}[s];gm.material.color.setRGB(gt[0],gt[1],gt[2]);}
  if(s==='autumn'||s==='spring'){LOB.fall=true;}
}
function seasonTick(dt,T){
  if(!LOB.fall)return;
  if(Math.random()<dt*10){const a=Math.random()*6.283,d=Math.random()*18;const x=camera.position.x+Math.cos(a)*d,z=camera.position.z+Math.sin(a)*d;
    emit(x,lobbyH(x,z)+7+Math.random()*5,z,1,LOB.season==='autumn'?(Math.random()<.5?0xe8892a:0xc9482b):0xffc0dc,{spread:.4,up:-.2,life:5,size:.13,grav:.08,vx:.7});}}
/* ---------------- hooks ---------------- */
{const le=lobbyEnter;lobbyEnter=function(){le.apply(this,arguments);try{trhBuild();seasonApply();WX.pt=-1;wxBuild();if(!LOB._wx){LOB._wx=1;WX.type=wxPick();if(Math.random()<.5)WX.type='clear';WX.k=0;}}catch(e){console.error('ext30',e);}};}
{const ll=lobbyLeave;lobbyLeave=function(){ll.apply(this,arguments);if(TRH.g){TRH.g=null;}if(TRH.chip)TRH.chip.style.display='none';if(WX.rain){WX.rain.visible=false;WX.snow.visible=false;}LOB._wx=0;WX.k=0;scene.fog&&0;};}
{const xt=EXT.tick;EXT.tick=(dt,T)=>{xt(dt,T);if(!LOB.on||state!=='play'||LOB.inRoom){if(TRH.chip)TRH.chip.style.display='none';return;}
  try{wxTick(dt,T);seasonTick(dt,T);
    TRH.t=(TRH.t||0)+dt;if(TRH.chip){TRH.chip.style.display='block';if(((TRH.cf=(TRH.cf||0)+1)%10)===0)trhChip();}
    for(const sp of TRH.spots){if(sp.pop!==undefined&&sp.pop<1){sp.pop=Math.min(1,sp.pop+dt*3);const e=1-Math.pow(1-sp.pop,3);sp.chest.scale.setScalar(Math.max(.1,e));}
      if(!sp.done&&Math.random()<dt*1.2&&TRH.near(sp)<14)emit(sp.x,sp.y+.2,sp.z,1,0xffe9a0,{spread:.3,up:1.5,life:1,size:.1});}
  }catch(e){if(!LOB.err30){LOB.err30=1;console.error('ext30 tick',e);}}};}
if(window.__TEST)Object.assign(window._LOB,{WX,TRH,wxSet,trhDig});
