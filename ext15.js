/* ---------- Style pass: outlines, impacts, speed lines, arena landmarks ---------- */
const OLM=new THREE.ShaderMaterial({side:THREE.BackSide,fog:false,uniforms:{c:{value:new THREE.Color(0x0b0716)}},vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normalize(normal)*.009,1.);}',fragmentShader:'uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);}'});
const _ws=new THREE.Vector3();
function olAdd(root){if(!root)return;root.traverse(o=>{if(!o.isMesh||o.userData.ol||o.userData.isOl)return;o.userData.ol=1;const m=o.material,g=o.geometry;
  if(!m||Array.isArray(m)||m.transparent||m.depthWrite===false||m.side===THREE.BackSide||m.blending!==THREE.NormalBlending||o.isSkinnedMesh||!g||!g.attributes.normal)return;
  if(g.type==='PlaneGeometry'||g.type==='RingGeometry'||g.type==='CircleGeometry'||g.type==='TorusGeometry')return;
  if(!g.boundingSphere)g.computeBoundingSphere();o.getWorldScale(_ws);if(g.boundingSphere.radius*Math.max(_ws.x,_ws.y,_ws.z)<.17)return;
  const h=new THREE.Mesh(g,OLM);h.userData.isOl=1;h.castShadow=false;h.receiveShadow=false;o.add(h);});}
let olT=0;
function olTick(dt){olT-=dt;if(olT>0)return;olT=.6;olAdd(hero.root);if(typeof H2!=='undefined'&&H2)olAdd(H2.root);
  if(typeof INTRO!=='undefined'){if(INTRO.D)olAdd(INTRO.D.root);if(INTRO.A)olAdd(INTRO.A.root);}
  if(!MOON.on&&!PET.on)for(const e of enemies)if(!e.dummy&&e.g&&!e.g.userData.olE){e.g.userData.olE=1;olAdd(e.g);}}
/* impacts */
{const oh=XF.onHit;XF.onHit=(e,d)=>{oh(e,d);if(state!=='play'||!e||!e.g)return;const c=FORMS[hero.form].color,p=e.g.position,big=d>25;
  emit(p.x,p.y+1,p.z,big?28:12,c,{spread:big?6.5:3.6,life:.38,size:.3});emit(p.x,p.y+1,p.z,big?10:4,0xffffff,{spread:big?4:2.4,life:.22,size:.22});
  if(big){shock({x:p.x,z:p.z},c,3.4,.42,Math.max(.1,terrainH(p.x,p.z)+.1));shake=Math.max(shake,.14);}};}
/* speed lines */
document.body.insertAdjacentHTML('beforeend','<div id="speedFx"></div>');
/* arena landmarks: four light pillars that take the stage colour */
const LMK={g:new THREE.Group(),p:[],pm:new THREE.MeshBasicMaterial({color:0xb04dff,transparent:true,opacity:.26,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}),em:[]};
scene.add(LMK.g);
for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4,x=Math.cos(a)*48,z=Math.sin(a)*48;const g=new THREE.Group();g.position.set(x,terrainH(x,z),z);
  const bm=new THREE.MeshStandardMaterial({color:0x2a2440,roughness:.6,metalness:.4,emissive:0xb04dff,emissiveIntensity:.7}),gmt=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xb04dff,emissiveIntensity:2.2,roughness:.2});LMK.em.push(bm,gmt);
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(.8,.8,80,16,1,true),LMK.pm);beam.position.y=40;
  const base=new THREE.Mesh(new THREE.CylinderGeometry(2,2.7,.8,8),bm);base.position.y=.4;base.castShadow=true;
  const gem=new THREE.Mesh(new THREE.OctahedronGeometry(1,0),gmt);gem.position.y=3.4;gem.scale.y=1.7;
  g.add(beam,base,gem);LMK.g.add(g);LMK.p.push({gem,ph:i*1.7});}
function lmkColor(i){const c=STG[i].bc;LMK.pm.color.setHex(c);for(const m of LMK.em)m.emissive.setHex(c);}
lmkColor(0);{const aS=applyStage;applyStage=function(i,fx){aS(i,fx);if(STG[i])lmkColor(i);};}
let moteT=0,spd=0;
{const xs=EXT.tick;EXT.tick=(dt,T)=>{xs(dt,T);
  olTick(dt);
  for(const o of LMK.p){o.gem.rotation.y+=dt*1.4;o.gem.position.y=3.4+Math.sin(T*1.6+o.ph)*.35;}LMK.pm.opacity=.2+.07*Math.sin(T*1.3);
  const play=state==='play'&&!MOON.on&&!PARKH;
  if(play){moteT-=dt;if(moteT<=0){moteT=.3;const c=STG[curStage].bc;emit(P.pos.x+(Math.random()-.5)*34,P.pos.y+Math.random()*7,P.pos.z+(Math.random()-.5)*34,1,c,{spread:.3,up:.9,life:2.6,size:.17});}}
  const v=Math.hypot(P.vel.x,P.vel.y,P.vel.z),want=(state==='play'&&!cine&&!MOON.busy)?Math.min(.7,Math.max(0,(v-14)/12)):0;spd+=(want-spd)*Math.min(1,dt*6);
  const el=$('#speedFx');el.style.opacity=spd.toFixed(2);};}
