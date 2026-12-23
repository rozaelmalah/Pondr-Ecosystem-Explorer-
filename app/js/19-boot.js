/* Pondr · Start-up: pick the pond from the link, restore the session, show the first screen. */
"use strict";
/* ---------- boot ---------- */
(async()=>{try{await loadDomain(DOMAIN);}catch(e){$('#loadNote').textContent='Couldn’t load the companies. Reload to try again.';return;}
 S.ready=true;readyRes();
 if(location.hash==='#demo'||location.hash==='#city-demo'){$('#enterMine').style.display='none';$('#enterSignIn').style.display='none';$('#enterDemo').className='btn';$('#enterDemo').removeAttribute('style');$('#enterDemo').textContent='Try the demo pond';}
 const lm=location.hash.match(/^#list=([\w-]+)/);if(lm){setSound(false);openShortlist(lm[1]);}})();
$('#listXlsx').onclick=exportShortlist;$('#listOpen').onclick=()=>{try{history.replaceState(null,'',location.pathname+(DOMAIN==='city'?'#city':''));}catch(e){}go('splash');};
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));
setSound(false);
/* links open in a new tab; if the phone reloads Pondr meanwhile, come back to the same card */
document.addEventListener('click',e=>{const a=e.target.closest('.card .links a, #sheet .links a');if(!a)return;try{localStorage.setItem('pondr.resume',JSON.stringify({t:Date.now(),demo:!!S.demo,id:S.deck&&cur==='swipe'?S.deck[S.pos]:null,s:cur}));}catch(err){}},true);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)try{localStorage.removeItem('pondr.resume');}catch(e){}});
function readResume(){try{const r=JSON.parse(localStorage.getItem('pondr.resume')||'null');localStorage.removeItem('pondr.resume');return r&&Date.now()-r.t<3600e3?r:null;}catch(e){return null;}}
const RES=readResume();
if(RES){waitReady().then(async()=>{S.resumeId=RES.id;if(RES.demo){S.demo=true;S.dem.rec={};$('#demoPill').style.display='block';document.body.classList.add('demo');applyKoi();go('swipe');return;}
 if(!sb){go('welcome');return;}const {data}=await sb.auth.getSession();if(data&&data.session){S.resumeTo=1;afterLogin(data.session);}else{S.resumeId=null;go('welcome');}});}
go('splash');
