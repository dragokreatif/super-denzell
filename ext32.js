/* EXT32: boot splash (Denzell Games presents -> SUPER DENZELL -> START -> saves) + online chat */
var SPL=SPL||{el:null,done:false,tm:[],raf:0};
function splashShow(){
  if(!SPL||!SPL.tm)SPL={el:null,done:false,tm:[],raf:0};
  if(SPL.el)return;
  const d=document.createElement('div');d.id='splash';
  d.innerHTML='<canvas id="spC"></canvas><div id="spRing"></div><div id="spFlash"></div>'+
   '<div id="spPre"><div id="spA">DENZELL GAMES</div><div id="spB">PRESENTS</div></div>'+
   '<div id="spTitle"><div class="spW" data-w="SUPER"></div><div class="spW" data-w="DENZELL"></div><div id="spSub">THE ULTIMATE ANIME FIGHTER</div><button id="spStart">START</button></div>'+
   '<div id="spHint">🔊 Turn your sound on</div>';
  document.body.appendChild(d);SPL.el=d;
  d.querySelectorAll('.spW').forEach((w,wi)=>{[...w.dataset.w].forEach((ch,i)=>{const s=document.createElement('span');s.textContent=ch;
    const a=Math.random()*6.283,r=500+Math.random()*500;
    s.style.setProperty('--dx',Math.cos(a)*r+'px');s.style.setProperty('--dy',Math.sin(a)*r+'px');s.style.setProperty('--rot',(Math.random()*360-180)+'deg');
    s.style.setProperty('--dl',(wi*.35+i*.07)+'s');w.appendChild(s);});});
  // particles
  const cv=d.querySelector('#spC'),c=cv.getContext('2d');let W=0,H=0;const P=[];
  function rs(){W=cv.width=innerWidth;H=cv.height=innerHeight;}rs();addEventListener('resize',rs);
  for(let i=0;i<70;i++)P.push({x:Math.random(),y:Math.random(),v:.02+Math.random()*.08,s:.6+Math.random()*2.2,h:Math.random()<.5?45:200,p:Math.random()*6});
  let t0=performance.now(),burst=0;
  SPL.burst=()=>{burst=performance.now();for(let i=0;i<70;i++){const a=Math.random()*6.283,v=.3+Math.random()*.9;P.push({x:.5,y:.5,v:0,s:1+Math.random()*3,h:Math.random()<.6?45:195,p:0,bx:Math.cos(a)*v,by:Math.sin(a)*v,life:1,burst:1});}};
  function frame(){SPL.raf=requestAnimationFrame(frame);if(!SPL.el)return;const t=(performance.now()-t0)/1000;
    c.clearRect(0,0,W,H);
    for(let i=P.length-1;i>=0;i--){const p=P[i];
      if(p.burst){p.x+=p.bx*.016;p.y+=p.by*.016;p.bx*=.985;p.by*=.985;p.life-=.012;if(p.life<=0){P.splice(i,1);continue;}c.globalAlpha=p.life;}
      else{p.y-=p.v*.016;if(p.y<-.02){p.y=1.02;p.x=Math.random();}c.globalAlpha=.35+Math.sin(t*2+p.p)*.25;}
      c.fillStyle='hsl('+p.h+',100%,'+(p.burst?75:65)+'%)';c.beginPath();c.arc(p.x*W,p.y*H,p.s,0,6.283);c.fill();}
    c.globalAlpha=1;}
  frame();
  const at=(ms,f)=>SPL.tm.push(setTimeout(f,ms));
  const snd=(...a)=>{try{tone(...a);}catch(e){}};
  at(300,()=>{d.classList.add('s1');snd('sine',150,300,1.4,.05);});
  at(1500,()=>d.classList.add('s2'));
  at(3500,()=>{d.classList.add('s3');snd('sawtooth',50,40,1.4,.1);});
  at(4700,()=>{d.classList.add('s4');SPL.burst();snd('sawtooth',90,30,1.1,.16);snd('triangle',400,800,.6,.06);});
  at(5700,()=>{d.classList.add('s5');});
  function skip(e){if(e&&e.target&&e.target.id==='spStart')return;if(d.classList.contains('s5'))return;
    SPL.tm.forEach(clearTimeout);SPL.tm=[];d.classList.add('s1','s2','s3','s4','s5','fast');}
  d.addEventListener('pointerdown',skip);addEventListener('keydown',function k(e){if(!SPL.el)return removeEventListener('keydown',k);if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();if(!d.classList.contains('s5'))skip();else spStart();}},true);
  d.querySelector('#spStart').onclick=spStart;
}
function spStart(){const d=SPL.el;if(!d||SPL.done)return;SPL.done=true;
  try{audio&&audio();}catch(e){}try{tone('sine',500,1500,.35,.12);}catch(e){}
  d.classList.add('go');
  slotOpen(true);
  setTimeout(()=>{cancelAnimationFrame(SPL.raf);d.remove();SPL.el=null;},650);}
if(window.__TEST)window._SPL={splashShow,spStart,SPL};

/* ---- online chat ---- */
var CHAT={log:[],open:false,last:0};
const CHQ=['GG!','Nice one!','Help me!','Heal please','Follow me','Watch out!','Thanks!','Let\'s go!','Wait for me','Good luck!'];
(function(){
  document.body.insertAdjacentHTML('beforeend','<button id="chBtn">💬</button><div id="chFeed"></div><div id="chPanel"><div id="chLog"></div><div id="chQ">'+CHQ.map(q=>'<button>'+q.replace(/</g,'&lt;')+'</button>').join('')+'</div><div id="chRow"><input id="chIn" maxlength="60" placeholder="Type a message…" autocomplete="off"><button id="chSend">Send</button></div></div>');
  const panel=$('#chPanel'),inp=$('#chIn'),feed=$('#chFeed');
  ['pointerdown','touchstart','mousedown','keydown','keyup','keypress'].forEach(ev=>{panel.addEventListener(ev,e=>e.stopPropagation());$('#chBtn').addEventListener(ev,e=>e.stopPropagation());});
  function myName(){return myNick()||(NETC.names&&NETC.room&&NETC.names[myPeer()])||'You';}
  function add(who,txt,me){CHAT.log.push([who,txt,me]);if(CHAT.log.length>40)CHAT.log.shift();
    const lg=$('#chLog'),r=document.createElement('div');if(me)r.className='me';const b=document.createElement('b');b.textContent=who+': ';const s=document.createElement('span');s.textContent=txt;r.append(b,s);lg.appendChild(r);while(lg.children.length>40)lg.removeChild(lg.firstChild);lg.scrollTop=1e9;
    if(!CHAT.open||true){const f=document.createElement('div');const b2=document.createElement('b');b2.textContent=who+': ';const s2=document.createElement('span');s2.textContent=txt;f.append(b2,s2);feed.appendChild(f);while(feed.children.length>5)feed.removeChild(feed.firstChild);setTimeout(()=>f.remove(),CHAT.open?9000:7000);}
    if(!me&&!CHAT.open){$('#chBtn').classList.add('new');}}
  function send(txt){txt=String(txt||'').trim().slice(0,60);if(!txt||!NET.on)return;const now=Date.now();if(now-CHAT.last<700)return;CHAT.last=now;
    add(myName(),txt,true);NET.send('ch',{m:txt,n:myName()});try{tone('sine',700,900,.06,.05);}catch(e){}}
  function toggle(v){CHAT.open=v===undefined?!CHAT.open:v;panel.classList.toggle('on',CHAT.open);$('#chBtn').classList.remove('new');if(CHAT.open){setTimeout(()=>inp.focus(),30);}else inp.blur();}
  $('#chBtn').onclick=()=>toggle();
  $('#chSend').onclick=()=>{send(inp.value);inp.value='';inp.focus();};
  inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();send(inp.value);inp.value='';}else if(e.key==='Escape'){toggle(false);}});
  $('#chQ').addEventListener('click',e=>{const b=e.target.closest('button');if(b)send(b.textContent);});
  addEventListener('keydown',e=>{if(!NET.on||!document.body.classList.contains('chatOn'))return;const tag=(document.activeElement&&document.activeElement.tagName)||'';if(tag==='INPUT'||tag==='TEXTAREA')return;if(e.key==='Enter'&&state==='play'){e.preventDefault();toggle(true);}},true);
  Object.assign(NETH,{ch:(d,m)=>{const t=String(d.m||'').slice(0,60);if(!t)return;add(cleanNick(d.n)||peerNick(m&&m.peer)||'Friend',t,false);try{tone('sine',900,1100,.05,.04);}catch(e){}}});
  window._CHAT={send,toggle,add};
})();

/* don't draw the 3D game behind the opaque splash / boot save screen (big FPS saver) */
{const cr=composer.render.bind(composer),rr=renderer.render.bind(renderer);
 const hid=()=>SPL.el||(document.querySelector('#slotSheet.on.boot'));
 composer.render=function(){if(hid())return;return cr.apply(null,arguments);};
 renderer.render=function(){if(hid())return;return rr.apply(null,arguments);};}
