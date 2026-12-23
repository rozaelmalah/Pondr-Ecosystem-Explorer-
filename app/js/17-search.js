/* Pondr · Search all companies. */
"use strict";
/* ---------- search ---------- */
function afterDecisionChange(){if(cur==='catch')renderCatch();else if(cur==='swipe')renderDeck();else if(cur==='stats')renderStats();}
const DLAB={c:['Caught','#ffe1d9','#a3341a'],k:['Maybe','#fff1c7','#7a5600'],r:['Released','#e3eef7','#2f5272']};
function searchText(c){const e=eff(c);return (e.n+' '+(e.d||'')+' '+(e.c||'')+' '+(e.a||'')+' '+(TYPE_LABEL[e.t]||e.t)+' '+(e.v||[]).join(' ')+(e.ai?' ai artificial intelligence':'')).toLowerCase();}
function runSearch(q){const L=$('#sqL'),N=$('#sqN');q=q.trim().toLowerCase();L.innerHTML='';
 if(q.length<2){N.textContent='Type at least 2 letters. Search works on names, cities, topics and descriptions, in English or Hebrew.';return;}
 const terms=q.split(/\s+/).filter(Boolean);const res=[];
 pool().forEach(c=>{const e=eff(c),nm=e.n.toLowerCase(),tx=searchText(c);if(!terms.every(t=>tx.includes(t)))return;
  let sc=0;if(nm===q)sc=100;else if(nm.startsWith(q))sc=50;else if(nm.includes(q))sc=30;terms.forEach(t=>{if(nm.includes(t))sc+=5;});res.push([sc,c]);});
 res.sort((a,b)=>b[0]-a[0]||a[1].n.localeCompare(b[1].n));
 N.textContent=res.length?(res.length>50?'Showing the top 50 of '+res.length+' matches':res.length+(res.length===1?' match':' matches')):'No company matches “'+q+'”. Try a shorter word or another spelling.';
 setTimeout(()=>{if(!$('#sqL'))return;const a=document.createElement('button');a.className='tool';a.style.alignSelf='center';a.textContent='Can\u2019t find a company? Suggest it';a.onclick=()=>openAddCompany(res.length?'':q.replace(/\b\w/g,x=>x.toUpperCase()));$('#sqL').appendChild(a);},0);
 res.slice(0,50).forEach(([,c])=>{const e=eff(c),r=rec(c.id),d=r.d?DLAB[r.d]:null;
  let team='';const M=MEM(),T=TEAMR();if(M.length>1){const n=M.filter(m=>((T[m.email]||{})[c.id]||{}).d==='c').length;if(n)team='<span class="bdg" style="background:#ffe1d9;color:#a3341a">'+n+' of '+M.length+' caught</span>';}
  const b=document.createElement('button');b.className='srow';
  b.innerHTML='<div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><span style="font-size:16px;font-weight:600">'+esc(e.n)+'</span>'+(d?'<span class="bdg" style="background:'+d[1]+';color:'+d[2]+'">'+d[0]+'</span>':'<span class="bdg" style="background:#e6f6fd;color:#0b4f86">Not yet</span>')+'</div>'+
   '<div class="muted">'+esc(TYPE_LABEL[e.t]||e.t)+' · '+esc(TC(e.a))+(e.ai?' · AI':'')+' · <span dir="auto">'+esc(e.c||'')+'</span></div>'+
   '<div style="font-size:13px;color:#26425e;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical" dir="auto">'+esc(e.d||'')+'</div>'+(team?'<div>'+team+'</div>':'');
  b.onclick=()=>searchPick?searchPick(c.id):openFromSearch(c.id);L.appendChild(b);});}
let searchPick=null;
function openSearch(q,pick){q=q||'';searchPick=pick||null;openSheet('<div style="display:flex;justify-content:space-between;align-items:center"><h3>'+(pick?'Which company needs a fix?':'Find a company')+'</h3><button class="tool" id="sqX">Close</button></div>'+
 '<input id="sq" type="search" dir="auto" autocomplete="off" placeholder="Name, city, topic…" style="font-family:inherit;font-size:16px;border:2px solid #cfe3f2;border-radius:14px;padding:11px" value="'+esc(q)+'">'+
 '<div class="muted" id="sqN"></div><div class="list" id="sqL"></div>');
 $('#sqX').onclick=closeSheet;let t=null;$('#sq').oninput=()=>{clearTimeout(t);t=setTimeout(()=>{const i=$('#sq');if(i)runSearch(i.value);},120);};
 $('#sq').onkeydown=e=>{if(e.key==='Enter'){const f=$('#sqL .srow');if(f)f.click();}};runSearch(q);setTimeout(()=>{const i=$('#sq');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length);}},80);}
function openFromSearch(id){const q=($('#sq')||{}).value||'';openDetails(id);const b=document.createElement('button');b.className='tool';b.style.alignSelf='flex-start';b.textContent='‹ Back to search';b.onclick=()=>openSearch(q);$('#sheet').prepend(b);}
$('#srchFab').innerHTML='<svg viewBox="0 0 56 56" aria-hidden="true"><ellipse cx="30" cy="31" rx="24" ry="24" fill="rgba(0,40,90,.22)"/><path d="M28 28 L49.6 15.5 A25 25 0 1 0 49.6 40.5 Z" fill="#4fd48a" stroke="#2e9e63" stroke-width="2" stroke-linejoin="round"/><g stroke="rgba(255,255,255,.35)" stroke-width="1"><path d="M28 28 L28 4"/><path d="M28 28 L8 16"/><path d="M28 28 L6 38"/><path d="M28 28 L22 52"/><path d="M28 28 L42 49"/></g><circle cx="26" cy="27" r="9.5" fill="#fff" stroke="#0b4f86" stroke-width="3"/><path d="M33 34 L40 41" stroke="#0b4f86" stroke-width="4" stroke-linecap="round"/><g transform="translate(13 13) scale(1.3)"><g fill="#ff7eb6"><ellipse rx="3" ry="6.5" transform="rotate(0)"/><ellipse rx="3" ry="6.5" transform="rotate(60)"/><ellipse rx="3" ry="6.5" transform="rotate(120)"/></g><g fill="#ffd3e6"><ellipse rx="2" ry="4.2" transform="rotate(30)"/><ellipse rx="2" ry="4.2" transform="rotate(90)"/><ellipse rx="2" ry="4.2" transform="rotate(150)"/></g><circle r="2" fill="#ffd24a"/></g></svg>';$('#srchFab').onclick=()=>openSearch('');
addEventListener('keydown',e=>{if(e.key==='/'&&!$('#veil').classList.contains('on')&&$('#srchFab').classList.contains('on')&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();openSearch('');}});
