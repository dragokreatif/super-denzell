/* EXT38: public-web online play. Uses claude.ai rooms when available, otherwise peer-to-peer (Trystero, torrent trackers) */
function p2pLoad(){if(window.TRYSTERO)return true;const el=document.getElementById('trystSrc');if(!el)return false;try{const s=document.createElement('script');s.textContent=el.textContent;document.head.appendChild(s);}catch(e){return false;}return !!window.TRYSTERO;}
function p2pJoin(name){
  const T=window.TRYSTERO,me=T.selfId,room=T.joinRoom({appId:'super-denzell-v1'},name);
  const pres=new Map(),known=new Set();let myP={},lg=[],lp=[];
  const aG=room.makeAction('g'),aP=room.makeAction('pr'),sendG=aG[0],getG=aG[1],sendP=aP[0],getP=aP[1];
  const fire=()=>lp.slice().forEach(f=>{try{f();}catch(e){}});
  getG((d,id)=>lg.slice().forEach(f=>{try{f({isMe:false,data:d,peer:id,by:id});}catch(e){}}));
  getP((d,id)=>{pres.set(id,d&&typeof d==='object'?d:{});fire();});
  room.onPeerJoin(id=>{known.add(id);try{sendP(myP,id);}catch(e){}fire();});
  room.onPeerLeave(id=>{known.delete(id);pres.delete(id);fire();});
  return{
    peers:()=>[{peer:me,sameTab:true,presence:myP,by:me}].concat([...known].map(id=>({peer:id,sameTab:false,presence:pres.get(id)||{},by:id}))),
    emit:async(ch,data)=>{sendG(data);},
    on:(ch,cb)=>{lg.push(cb);return()=>{lg=lg.filter(x=>x!==cb);};},
    onPeers:cb=>{lp.push(cb);return()=>{lp=lp.filter(x=>x!==cb);};},
    presence:async o=>{myP=Object.assign({},myP);for(const k in o){if(o[k]===null||o[k]===undefined)delete myP[k];else myP[k]=o[k];}try{sendP(myP);}catch(e){}fire();},
    leave:()=>{try{room.leave();}catch(e){}}};}
netNs=async function(){
  if(NETC.ns!==undefined)return NETC.ns;
  try{NETC.ns=(window.claude&&claude.use)?await claude.use('room'):null;}catch(e){NETC.ns=null;}
  if(!NETC.ns&&p2pLoad())NETC.ns={join:async name=>p2pJoin(name),p2p:true};
  return NETC.ns;};
if(window.__TEST)Object.assign(window._LOB,{p2pJoin,p2pLoad});
