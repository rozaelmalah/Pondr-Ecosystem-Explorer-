/* Pondr · Screens, tab bar, toasts, splash and welcome. */
"use strict";
/* ---------- navigation ---------- */
const TABS=[['swipe','cards','Swipe'],['net','net','Net'],['catch','basket','Catch'],['stats','chart','Stats'],['profile','user','Profile']];
$$('#tabs button').forEach((b,i)=>{b.innerHTML=icon(TABS[i][1])+TABS[i][2];b.onclick=()=>go(TABS[i][0]);});
let cur='splash';
function go(s){cur=s;$$('.scr').forEach(x=>x.classList.toggle('on',x.id==='s-'+s));const tab=['swipe','net','catch','stats','profile'].includes(s)&&(s!=='net'||ST().prof.onboarded);
 $('#tabs').classList.toggle('on',tab);$('#srchFab').classList.toggle('on',tab);$$('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===s));
 bgPond.setMode(s==='splash'?'splash':'app');
 if(s==='welcome')track('welcome',1);
 ({hi:renderHi,net:renderNet,swipe:enterSwipe,catch:renderCatch,stats:renderStats,profile:renderProfile}[s]||(()=>{}))();updateDots();}
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),2400);}

/* ---------- splash / welcome ---------- */
$('#dive').onclick=()=>{setSound(soundPref()!=='0');bgPond.ripple(innerWidth/2,innerHeight/2,true);plip();if(!S.ready){$('#loadNote').textContent='Filling the pond…';waitReady().then(()=>go('welcome'));}else go('welcome');};
let readyRes;const readyP=new Promise(r=>readyRes=r);const waitReady=()=>readyP;
$('#enterMine').onclick=()=>{track('start');enterMine('up');};$('#enterSignIn').onclick=()=>enterMine('in');
$('#enterDemo').onclick=()=>{track('demo');S.demo=true;S.dem.rec={};$('#demoPill').style.display='block';document.body.classList.add('demo');applyKoi();go('swipe');setTimeout(()=>openTour(),350);};
