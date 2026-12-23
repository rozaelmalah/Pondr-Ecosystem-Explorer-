/* Pondr · Public read-only team shortlist page (#list=TOKEN) and its Excel export. */
"use strict";
/* ---------- public shortlist page (#list=TOKEN) ---------- */
let SL=null,slTab='c';
async function openShortlist(token){go('list');$('#listBody').innerHTML='<div class="gl muted" style="text-align:center">Opening the shortlist…</div>';
 let data=null;
 if(token==='demo'){const T=TEAMR(),M=MEM();const items=[];Object.entries(T).forEach(([e,r])=>{const m=M.find(x=>x.email===e);Object.entries(r).forEach(([id,o])=>{if(o.d==='c'||o.d==='k')items.push({id,d:o.d,by:memberName(m),note:o.note||null});});});
  data={team:'Demo Innovation Team',notes:true,members:M.length,items,edits:{},extra:[]};}
 else if(sb){const r=await sb.rpc('get_shortlist',{p_token:token});data=r.data;}
 if(data&&data.domain&&data.domain!==DOMAIN){try{await loadDomain(data.domain);}catch(e){}}
 if(!data){$('#listTitle').textContent='Shortlist';$('#listBody').innerHTML='<div class="gl" style="text-align:center"><div style="font-size:16px;font-weight:500">This link is off</div><div class="muted">The team turned this shortlist link off, or it never existed. Ask them for a new one.</div></div>';return;}
 const ex={};(data.extra||[]).forEach((x,i)=>{const c=toCompany(x,i);ex[c.id]=c;});
 const by={};data.items.forEach(it=>{const base=S.by[it.id]||ex[it.id];if(!base)return;const e=Object.assign({},base);const ed=(data.edits||{})[it.id];if(ed)['t','a','d','v'].forEach(k=>{if(ed[k]!=null)e[k]=ed[k];});
  const o=by[it.id]=by[it.id]||{e,c:[],k:[],notes:[]};o[it.d].push(it.by);if(it.note)o.notes.push([it.by,it.note]);});
 SL={data,rows:Object.values(by)};renderShortlist();}
function renderShortlist(){const {data,rows}=SL;const nc=rows.filter(o=>o.c.length).length,nk=rows.filter(o=>!o.c.length&&o.k.length).length;
 $('#listTitle').textContent=data.team;
 $('#listSub').textContent=nc+' caught · '+nk+' maybe · shortlist from Pondr';
 const seg=$('#listSeg');seg.innerHTML='';[['c','Caught '+nc],['k','Maybe '+nk]].forEach(([k,l])=>{const b=document.createElement('button');b.className=slTab===k?'on':'';b.textContent=l;b.onclick=()=>{slTab=k;renderShortlist();};seg.appendChild(b);});
 const L=rows.filter(o=>slTab==='c'?o.c.length:!o.c.length&&o.k.length).sort((a,b)=>b.c.length-a.c.length||b.k.length-a.k.length||a.e.n.localeCompare(b.e.n));
 $('#listBody').innerHTML=L.length?L.map(o=>{const e=o.e;return '<div class="row" style="cursor:default"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><span class="t">'+esc(e.n)+'</span>'+badge(e.t)+'</div><div class="muted">'+esc(TC(e.a))+(e.ai?' · AI':'')+(e.c?' · <span dir="auto">'+esc(e.c)+'</span>':'')+'</div><div style="font-size:14px;color:#26425e;line-height:1.4" dir="auto">'+esc(e.d||'')+'</div>'+
  '<div style="font-size:13px"><b style="font-weight:500;color:#e2502a">'+(o.c.length?'Caught by '+esc(o.c.join(', ')):'Maybe: '+esc(o.k.join(', ')))+'</b>'+(o.c.length&&o.k.length?' <span class="muted">· maybe: '+esc(o.k.join(', '))+'</span>':'')+'</div>'+
  o.notes.map(n=>'<div style="font-size:13px;color:#7a5600" dir="auto"><b style="font-weight:500">'+esc(n[0])+':</b> '+esc(n[1])+'</div>').join('')+
  '<div class="links">'+(e.w?'<a href="'+esc(/^https?:/.test(e.w)?e.w:'https://'+e.w)+'" target="_blank" rel="noopener">Website</a>':'')+(e.l?'<a href="https://www.linkedin.com/company/'+encodeURIComponent(e.l)+'" target="_blank" rel="noopener">LinkedIn</a>':'')+'</div></div>';}).join(''):'<div class="gl muted" style="text-align:center">Nothing here yet.</div>';}
function exportShortlist(){if(!SL||!window.XLSX)return;const rows=SL.rows.map(o=>{const e=o.e;return{Company:e.n,'Caught by':o.c.join(', '),'Maybe by':o.k.join(', '),[DOM.catLabel]:TYPE_LABEL[e.t]||e.t,[DOM.areaLabel]:TC(e.a),'AI-based':e.ai?'Yes':'No',City:e.c,Description:e.d,Notes:o.notes.map(n=>n[0]+': '+n[1]).join(' | '),Website:e.w,LinkedIn:e.l?'https://www.linkedin.com/company/'+e.l:''};});
 rows.sort((a,b)=>(b['Caught by']?1:0)-(a['Caught by']?1:0));downloadXlsx(rows,[28,20,20,20,22,9,14,60,50,30,40],'Shortlist','pondr-shortlist-'+new Date().toISOString().slice(0,10)+'.xlsx');}
