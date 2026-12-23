/* Pondr · Catch list: my picks and the team view, Excel export. */
"use strict";
/* ---------- catch: mine + team ---------- */
function renderCatch(){const st=ST(),c=counts();const teamOK=S.demo||!!(S.member&&S.member.team_id);if(!teamOK)S.catchMode='mine';
 const md=$('#catchMode');md.style.display=teamOK?'flex':'none';md.innerHTML='';
 [['mine','Mine'],['team','Team']].forEach(([k,l])=>{const b=document.createElement('button');b.className=S.catchMode===k?'on':'';b.textContent=l;b.onclick=async()=>{S.catchMode=k;if(k==='team'){renderCatch();await refreshTeam();}renderCatch();};md.appendChild(b);});
 const f=$('#catchFilter');f.innerHTML='<option value="-1">All waters</option>'+MACROS.map((m,i)=>'<option value="'+i+'"'+(S.catchF==i?' selected':'')+'>'+esc(m.n)+'</option>').join('');f.onchange=()=>{S.catchF=+f.value;renderCatch();};
 const seg=$('#catchSeg');seg.innerHTML='';const L=$('#catchList');
 if(S.catchMode==='team'){seg.style.display='none';renderTeamList(L);return;}
 seg.style.display='flex';
 [['c','Caught',c.c],['k','Maybe',c.k],['r','Released',c.r]].forEach(([k,l,n])=>{const b=document.createElement('button');b.className=S.catchTab===k?'on':'';b.textContent=l+' '+n;b.onclick=()=>{S.catchTab=k;renderCatch();};seg.appendChild(b);});
 const rows=pool().filter(x=>(st.rec[x.id]||{}).d===S.catchTab&&(S.catchF<0||!MACROS[S.catchF]||MACROS[S.catchF].f(eff(x)))).sort((a,b)=>(st.rec[b.id].ts||0)-(st.rec[a.id].ts||0));
 L.innerHTML=rows.length?'':'<div class="gl muted" style="text-align:center">'+(S.catchTab==='c'?'No fish caught yet. Swipe right on a startup you like.':'Nothing here yet.')+'</div>';
 rows.forEach(x=>{const e=eff(x),r=st.rec[x.id];const d=document.createElement('div');d.className='row';
  d.innerHTML='<div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><span class="t">'+esc(e.n)+'</span>'+badge(e.t)+'</div><div class="muted">'+esc(TC(e.a))+(e.ai?' · AI':'')+' · <span dir="auto">'+esc(e.c||'')+'</span></div>'+(r.note?'<div style="font-size:13px;color:#7a5600" dir="auto">'+esc(r.note.slice(0,110))+(r.note.length>110?'…':'')+'</div>':'');
  d.onclick=()=>openDetails(x.id);L.appendChild(d);});}
const DSYM={c:['#ff6b3a','✔','#ffe7dd'],k:['#f0a000','?','#fff3d1'],r:['#9fb4c6','✕','#eef3f7']};
function teamVotes(id){const T=TEAMR();return MEM().map(m=>({m,r:(T[m.email]||{})[id]})).filter(v=>v.r&&(v.r.d||v.r.note));}
function teamRows(){return pool().map(x=>{const v=teamVotes(x.id);return{x,v,c:v.filter(a=>a.r.d==='c').length,k:v.filter(a=>a.r.d==='k').length,r:v.filter(a=>a.r.d==='r').length};})
 .filter(o=>o.v.some(a=>a.r.d)&&(S.catchF<0||!MACROS[S.catchF]||MACROS[S.catchF].f(eff(o.x)))).sort((a,b)=>b.c-a.c||b.k-a.k||a.r-b.r||a.x.n.localeCompare(b.x.n));}
function renderTeamList(L){const M=MEM(),N=M.length,T=TEAMR();
 const solo=N<2;
 const who=S.teamWho&&M.some(m=>m.email===S.teamWho)?S.teamWho:null;
 let rows=teamRows().filter(o=>o.c||o.k);if(who)rows=rows.filter(o=>{const r=(T[who]||{})[o.x.id];return r&&(r.d==='c'||r.d==='k');});
 const wm=who&&M.find(m=>m.email===who);
 L.innerHTML=(solo?'<div class="gl" style="display:flex;align-items:center;gap:10px;padding:10px 12px"><div style="flex:1;font-size:14px">You\u2019re the only one in '+esc(S.myTeam?S.myTeam.name:'your team')+' so far. Invite teammates to see who caught what.</div><button class="btn sm" id="tlInv" style="flex:none">Invite</button></div>':'')+'<div style="display:'+(solo?'none':'flex')+';gap:6px;overflow-x:auto;padding-bottom:2px">'+[['','Everyone']].concat(M.map(m=>[m.email,memberName(m)])).map(([e,n])=>'<button class="chip'+((who||'')===e?' on':'')+'" data-who="'+esc(e)+'" style="flex:none;padding:6px 12px;font-size:14px">'+esc(n)+'</button>').join('')+'</div>'+
  (rows.length?'<div class="ot2" style="font-size:14px;margin:0 2px">'+(wm?rows.length+' caught or maybe by '+esc(memberName(wm)):rows.length+' startups caught or maybe by the team · '+N+(N===1?' person':' people'))+'</div>':'<div class="gl muted" style="text-align:center">'+(wm?esc(memberName(wm))+' hasn\u2019t caught anything yet.':'No catches from the team yet.')+'</div>');
 L.querySelectorAll('[data-who]').forEach(b=>b.onclick=()=>{S.teamWho=b.dataset.who||null;renderTeamList(L);});if($('#tlInv'))$('#tlInv').onclick=openTeam;
 rows.forEach(o=>{const e=eff(o.x),d=document.createElement('div');d.className='row';
  const dots=MEM().filter(m=>{const r=(T[m.email]||{})[o.x.id];return r&&(r.d==='c'||r.d==='k');}).map(m=>{const r=(T[m.email]||{})[o.x.id],s=DSYM[r.d];return '<span title="'+esc(memberName(m))+'" style="display:inline-flex;align-items:center;gap:6px;font-size:14px;font-weight:500;background:'+(s?s[2]:'#f2f8fc')+';border-radius:99px;padding:3px 4px 3px 3px"><span class="sw" style="width:22px;height:22px;border-width:2px;background:'+KOI[m.koi||0].sw+'"></span>'+esc(memberName(m))+'<b style="display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:50%;font-size:17px;font-weight:700;line-height:1;background:'+(s?s[0]:'#e3eef7')+';color:'+(s?'#fff':'#9fb4c6')+'">'+(s?s[1]:'–')+'</b></span>';}).join('');
  const notes=o.v.filter(a=>a.r.note).map(a=>'<div style="font-size:13px;color:#7a5600" dir="auto"><b style="font-weight:500">'+esc(memberName(a.m))+':</b> '+esc(a.r.note.slice(0,140))+(a.r.note.length>140?'…':'')+'</div>').join('');
  d.innerHTML='<div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><span class="t">'+esc(e.n)+'</span><span class="bdg" style="background:'+(o.c>=Math.max(2,Math.ceil(N/2))?'#ff6b3a;color:#fff':'#ffe1d9;color:#a3341a')+'">'+o.c+' of '+N+' caught</span></div><div class="muted">'+esc(TYPE_LABEL[e.t]||e.t)+' · '+esc(TC(e.a))+(e.ai?' · AI':'')+'</div><div style="display:flex;flex-wrap:wrap;gap:5px">'+dots+'</div>'+notes;
  d.onclick=()=>openDetails(o.x.id);L.appendChild(d);});}
function downloadXlsx(rows,cols,sheet,name){const wb=XLSX.utils.book_new();const ws=XLSX.utils.json_to_sheet(rows);ws['!cols']=cols.map(w=>({wch:w}));XLSX.utils.book_append_sheet(wb,ws,sheet);
 const buf=XLSX.write(wb,{type:'array',bookType:'xlsx'});const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},2000);}
async function exportCatch(){const day=new Date().toISOString().slice(0,10),D={c:'Caught',k:'Maybe',r:'Released'};
 try{if(!window.XLSX)throw new Error('xlsx');
 if(S.catchMode==='team'){const T=TEAMR();const rows=teamRows().map(o=>{const e=eff(o.x),row={Company:e.n,'Caught by':o.c,'Maybe by':o.k,'Released by':o.r,[DOM.catLabel]:TYPE_LABEL[e.t]||e.t,'AI-based':e.ai?'Yes':'No',[DOM.areaLabel]:TC(e.a)};
   MEM().forEach(m=>{const r=(T[m.email]||{})[o.x.id];row[memberName(m)]=r&&r.d?D[r.d]:'';});
   row.Notes=o.v.filter(a=>a.r.note).map(a=>memberName(a.m)+': '+a.r.note).join(' | ');Object.assign(row,{Description:e.d,Website:e.w,LinkedIn:e.l?'https://www.linkedin.com/company/'+e.l:''});return row;});
  if(!rows.length){toast('Nothing to export yet');return;}
  downloadXlsx(rows,[28,10,10,11,20,9,22].concat(MEM().map(()=>12)).concat([50,60,30,40]),'Team catch','pondr-team-'+day+'.xlsx');toast('Team export downloaded');return;}
 const st=ST();const rows=pool().filter(x=>(st.rec[x.id]||{}).d).map(x=>{const e=eff(x),r=st.rec[x.id];return{Decision:D[r.d],Company:e.n,[DOM.catLabel]:TYPE_LABEL[e.t]||e.t,'AI-based':e.ai?'Yes':'No',[DOM.areaLabel]:TC(e.a),Serves:(e.v||[]).map(TC).join('; '),...(e.k?{'Hardware or software':e.k}:{}),Description:e.d,Size:e.s,City:e.c,Website:e.w,LinkedIn:e.l?'https://www.linkedin.com/company/'+e.l:'',Note:r.note||'','Decided at':r.ts?new Date(r.ts).toISOString().slice(0,16).replace('T',' '):''};});
 if(!rows.length){toast('Nothing to export yet');return;}rows.sort((a,b)=>a.Decision.localeCompare(b.Decision));
 downloadXlsx(rows,[12,28,20,9,22,28,60,10,14,30,40,40,17],'My catch','pondr-catch-'+day+'.xlsx');toast('Export downloaded');}
 catch(e){toast('Export didn’t work, try again');}}
$('#exportBtn').onclick=exportCatch;
function teamDetail(id){const T=TEAMR();const v=MEM().filter(m=>m.email!==ME()).map(m=>({m,r:(T[m.email]||{})[id]}));if(!v.length)return '';
 return '<div style="background:#f2f8fc;border-radius:14px;padding:10px 12px;display:flex;flex-direction:column;gap:5px"><div style="font-size:13px;font-weight:500">Team</div>'+v.map(a=>{const s=a.r&&a.r.d?DSYM[a.r.d]:null;return '<div style="font-size:13px;display:flex;gap:6px;align-items:flex-start"><span class="sw" style="width:18px;height:18px;border-width:2px;flex:none;background:'+KOI[a.m.koi||0].sw+'"></span><span><b style="font-weight:500">'+esc(memberName(a.m))+'</b> <b style="color:'+(s?s[0]:'#9fb4c6')+'">'+(s?{c:'caught',k:'maybe',r:'released'}[a.r.d]:'not yet')+'</b>'+(a.r&&a.r.note?'<br><span dir="auto" style="color:#7a5600">'+esc(a.r.note)+'</span>':'')+'</span></div>';}).join('')+'</div>';}
