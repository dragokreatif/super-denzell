/* EXT25: battle-stage scenery (non-colliding ring decor, one group per stage) */
const STD={built:false,gs:[]};
function stageDecoBuild(){
  if(STD.built)return;STD.built=true;
  const mk=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.8,metalness:.1,flatShading:true},o||{}));
  const gl=(c,s,op)=>{const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:lobGlow(),color:c,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:op||.6}));sp.scale.setScalar(s);return sp;};
  const ring=(r,n,rmin,rmax,fn)=>{for(let i=0;i<n;i++){const a=r()*6.283,d=rmin+r()*(rmax-rmin),x=Math.cos(a)*d,z=Math.sin(a)*d;fn(x,z,terrainH(x,z),r);}};
  for(let si=0;si<4;si++){
    const G=new THREE.Group(),r=mulb(500+si);G.visible=false;scene.add(G);STD.gs.push(G);
    const add=(m,x,y,z)=>{m.position.set(x,y,z);G.add(m);return m;};
    if(si===0){ // Dusk Arena: obsidian spires, broken pillars, floating shards, lanterns
      const ob=mk(0x1c1426,{metalness:.5,roughness:.35}),st=mk(0x6a5a6e),rune=new THREE.MeshBasicMaterial({color:0xb04dff});
      ring(r,26,45,150,(x,z,h)=>{const s=3+r()*9;const m=add(new THREE.Mesh(new THREE.ConeGeometry(s*.45,s*3,5),ob),x,h+s*1.4,z);m.rotation.set((r()-.5)*.2,r()*6,(r()-.5)*.2);if(r()<.5)add(gl(0xb04dff,s*1.2,.35),x,h+s*2.6,z);});
      ring(r,22,40,120,(x,z,h)=>{const hh=3+r()*6;const m=add(new THREE.Mesh(new THREE.CylinderGeometry(.9,1.1,hh,8),st),x,h+hh/2,z);m.rotation.z=(r()-.5)*.25;add(new THREE.Mesh(new THREE.BoxGeometry(.2,hh*.6,.05),rune),x+1,h+hh/2,z);});
      ring(r,18,40,130,(x,z,h)=>{const m=add(new THREE.Mesh(new THREE.OctahedronGeometry(1+r()*2.2),ob),x,h+14+r()*20,z);m.userData.fl=r()*6;m.userData.by=m.position.y;G.userData.fl=(G.userData.fl||[]);G.userData.fl.push(m);});
      ring(r,16,30,90,(x,z,h)=>{add(gl(0xffa860,3.2,.7),x,h+4+r()*2,z);const p=add(new THREE.Mesh(new THREE.CylinderGeometry(.08,.1,4,5),ob),x,h+2,z);});
    }
    if(si===1){ // Ember Volcano: huge volcano, lava rocks, glowing vents
      const rk=mk(0x2a1410,{roughness:.9}),lv=new THREE.MeshBasicMaterial({color:0xff5a10});
      /* huge distant volcanoes, outside the rim hills; fog:false + own haze gradient so they stay readable */
      const vcone=(R,H)=>{const g=new THREE.ConeGeometry(R,H,28,14,true),p=g.attributes.position,col=new Float32Array(p.count*3),c=new THREE.Color();
        for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),t=(y+H/2)/H,th=Math.atan2(z,x);const j=1+.09*fbm(Math.cos(th)*2.2,t*3,Math.sin(th)*2.2,3)+.04*Math.sin(th*7+t*9);p.setXYZ(i,x*j,y,z*j);
          const vein=Math.max(0,Math.sin(th*9+fbm(t*4,th,1,2)*5))*SS(t,.45,.98);c.setRGB(.09+.05*t,.045,.04);c.lerp(new THREE.Color(.95,.32,.06),vein*.55);c.lerp(new THREE.Color(.62,.3,.16),Math.pow(1-t,3)*.7);col.set([c.r,c.g,c.b],i*3);}
        g.setAttribute('color',new THREE.BufferAttribute(col,3));g.computeVertexNormals();return g;};
      for(const [x,z,s] of[[-270,-390,1.5],[400,-270,1.25],[100,470,1.6]]){
        const R=150*s,H=235*s,by=30;
        const cone=add(new THREE.Mesh(vcone(R,H),new THREE.MeshBasicMaterial({vertexColors:true,fog:false,side:THREE.DoubleSide})),x,by+H/2-12,z);
        add(new THREE.Mesh(new THREE.CircleGeometry(R*.2,20),new THREE.MeshBasicMaterial({color:0xff6a18,fog:false})),x,by+H-12+.5,z).rotation.x=-1.571;
        const gs=gl(0xff5a10,R*1.1,.8);gs.material.fog=false;add(gs,x,by+H+5,z);
        for(let k=0;k<7;k++){const sm=new THREE.Sprite(new THREE.SpriteMaterial({map:lobGlow(),color:k<2?0x3a2a26:0x4a3a34,transparent:true,opacity:.5-k*.04,depthWrite:false,fog:false}));sm.scale.setScalar(R*(.7+k*.22));add(sm,x+k*R*.22,by+H+R*.25+k*R*.45,z+k*R*.12);}
      }
      ring(r,40,35,150,(x,z,h)=>{const s=1+r()*4;const m=add(new THREE.Mesh(new THREE.DodecahedronGeometry(s),rk),x,h+s*.5,z);m.rotation.set(r()*3,r()*3,r()*3);if(r()<.5){add(gl(0xff6a20,s*3,.55),x,h+s*.4,z);}});
      ring(r,16,30,100,(x,z,h)=>{const m=add(new THREE.Mesh(new THREE.CircleGeometry(2+r()*3,10),lv),x,h+.15,z);m.rotation.x=-1.571;add(gl(0xff7a20,9,.5),x,h+.8,z);});
    }
    if(si===2){ // Sky Temple: floating islands, pillars, blossom trees, light shafts
      const rk=mk(0x8a8f9c),gr=mk(0x5aa860),wd=mk(0x6a4a34),bl=mk(0xffb7d0,{flatShading:false}),mb=mk(0xf2f0ea,{roughness:.5});
      ring(r,12,60,180,(x,z,h)=>{const s=6+r()*10,y=h+22+r()*40;const g=new THREE.Group();g.position.set(x,y,z);G.add(g);const b=new THREE.Mesh(new THREE.ConeGeometry(s,s*1.3,7),rk);b.rotation.x=Math.PI;b.position.y=-s*.65;g.add(b);const t=new THREE.Mesh(new THREE.CylinderGeometry(s,s,1,9),gr);g.add(t);if(r()<.6){const tr=new THREE.Mesh(new THREE.CylinderGeometry(.3,.4,3,5),wd);tr.position.y=2;g.add(tr);const cr=new THREE.Mesh(new THREE.IcosahedronGeometry(2,0),bl);cr.position.y=4.4;g.add(cr);}g.userData.fl=r()*6;g.userData.by=y;(G.userData.fl=G.userData.fl||[]).push(g);});
      ring(r,24,35,130,(x,z,h)=>{const hh=6+r()*8;add(new THREE.Mesh(new THREE.CylinderGeometry(.7,.9,hh,10),mb),x,h+hh/2,z);add(new THREE.Mesh(new THREE.BoxGeometry(3,.5,3),mb),x,h+hh+.25,z);});
      ring(r,30,30,120,(x,z,h)=>{add(new THREE.Mesh(new THREE.CylinderGeometry(.25,.35,3.2,5),wd),x,h+1.6,z);const c=add(new THREE.Mesh(new THREE.IcosahedronGeometry(1.9+r(),0),bl),x,h+4.2,z);c.scale.y=.8;});
    }
    if(si===3){ // Midnight Storm: dead trees, blue crystals, pylons, glowing mushrooms
      const wd=mk(0x14161e),cr=new THREE.MeshBasicMaterial({color:0x5a9cff,transparent:true,opacity:.85}),py=mk(0x2a2f40,{metalness:.6});
      ring(r,34,30,140,(x,z,h)=>{const hh=5+r()*7;const m=add(new THREE.Mesh(new THREE.CylinderGeometry(.15,.5,hh,5),wd),x,h+hh/2,z);m.rotation.z=(r()-.5)*.3;for(let b=0;b<3;b++){const br=add(new THREE.Mesh(new THREE.CylinderGeometry(.05,.15,hh*.5,4),wd),x+(r()-.5)*1.5,h+hh*.7,z+(r()-.5)*1.5);br.rotation.set((r()-.5)*1.2,0,(r()-.5)*1.2);}});
      ring(r,22,35,130,(x,z,h)=>{const s=1.5+r()*4;const m=add(new THREE.Mesh(new THREE.ConeGeometry(s*.4,s*2,5),cr),x,h+s,z);m.rotation.z=(r()-.5)*.4;add(gl(0x4a8cff,s*3,.5),x,h+s*.8,z);});
      ring(r,8,50,120,(x,z,h)=>{const m=add(new THREE.Mesh(new THREE.CylinderGeometry(.3,.5,22,6),py),x,h+11,z);add(gl(0x9fd0ff,6,.9),x,h+22.5,z);});
      ring(r,26,20,90,(x,z,h)=>{const m=add(new THREE.Mesh(new THREE.SphereGeometry(.6+r()*.6,8,5,0,6.283,0,1.6),new THREE.MeshBasicMaterial({color:0x3affc0})),x,h+.1,z);add(gl(0x3affc0,3,.5),x,h+.5,z);});
    }
  }
}
{const xt=EXT.tick;EXT.tick=(dt,T)=>{xt(dt,T);
  if(STD.gs.length||(typeof scene!=='undefined'&&state==='play'&&!STD.built))stageDecoBuild();
  const world=(typeof LOB!=='undefined'&&LOB.on)||(typeof MOON!=='undefined'&&MOON.on)||MODE==='pets';
  STD.gs.forEach((g,i)=>{g.visible=!world&&curStage===i;if(g.visible&&g.userData.fl)g.userData.fl.forEach(m=>{m.position.y=m.userData.by+Math.sin(T*.6+m.userData.fl)*1.2;m.rotation.y+=dt*.1;});});};}
