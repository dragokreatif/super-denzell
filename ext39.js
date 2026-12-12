/* EXT39: "Test my connection" on the Play online sheet.
   Checks the matchmaking servers and whether your network allows direct peer-to-peer connections (NAT type). */
(function(){
  const btn=$('#netTest'),out=$('#netTestOut');if(!btn||!out)return;
  const STUNS=['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478'];
  function gather(url){return new Promise(res=>{
    let pc,done=false;const found=[];
    const fin=()=>{if(done)return;done=true;try{pc.close();}catch(e){}res(found);};
    try{pc=new RTCPeerConnection({iceServers:[{urls:url}]});}catch(e){res(found);return;}
    pc.createDataChannel('t');
    pc.onicecandidate=e=>{if(!e.candidate){fin();return;}const c=e.candidate.candidate;if(/ typ srflx/.test(c)){const p=c.split(' ');found.push(p[4]+':'+p[5]);}};
    pc.createOffer().then(o=>pc.setLocalDescription(o)).catch(fin);
    setTimeout(fin,5000);});}
  function trackerUp(url){return new Promise(res=>{
    let ws,done=false;const fin=v=>{if(done)return;done=true;try{ws.close();}catch(e){}res(v);};
    try{ws=new WebSocket(url);}catch(e){res(false);return;}
    ws.onopen=()=>fin(true);ws.onerror=()=>fin(false);setTimeout(()=>fin(false),5000);});}
  async function run(){
    btn.disabled=true;out.textContent='Testing your connection...';
    let trackers=[],a=[],b=[];
    try{
      const list=(typeof P2P_TRACKERS!=='undefined')?P2P_TRACKERS:[];
      const r=await Promise.all([Promise.all(list.map(trackerUp)),gather(STUNS[0]),gather(STUNS[1])]);
      trackers=r[0];a=r[1];b=r[2];
    }catch(e){}
    const up=trackers.filter(Boolean).length,total=trackers.length;
    const ipA=a.map(x=>x.split(':')[0])[0],pa=a.map(x=>x.split(':')[1]),pb=b.map(x=>x.split(':')[1]);
    let nat,verdict;
    if(!a.length&&!b.length){nat='blocked';verdict='❌ Your network blocks direct connections (UDP). Try other Wi-Fi or mobile data.';}
    else if(a.length&&b.length&&pa[0]!==pb[0]&&!a.some(x=>b.includes(x))){nat='strict';verdict='⚠️ Strict network (symmetric NAT). Connecting to players on other networks may fail. Playing on the same Wi-Fi works, or have the other player host.';}
    else{nat='ok';verdict='✅ Your network allows direct connections.';}
    let srv=total?(up===total?'✅':up?'⚠️':'❌')+' Matchmaking servers: '+up+' of '+total+' reachable':'';
    if(total&&!up)srv+='. Check your internet connection.';
    out.textContent=[verdict,srv].filter(Boolean).join('\n');
    btn.disabled=false;
  }
  btn.onclick=run;
  $('#netBtn').addEventListener('click',()=>{out.textContent='';});
  if(window.__TEST)window._NETTEST={run};
})();
