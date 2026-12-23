/* Pondr · Owner admin: review queue, people, teams, funnel. */
"use strict";
/* ---------- admin (owner) ---------- */
let adminTab='review';
async function openAdmin(tab){adminTab=tab||adminTab;
 const segs=[['review','To review'+(S.openSugg?' ('+S.openSugg+')':'')],['people','People'],['teams','Teams'],['funnel','Funnel']];
 openSheet('<h3>Admin</h3><div class="seg" style="background:#eef7fd" id="adSeg">'+segs.map(([k,l])=>'<button data-ad="'+k+'" class="'+(k===adminTab?'on':'')+'">'+l+'</button>').join('')+'</div><div id="adBody" class="list"><div class="muted">Loading…</div></div><button class="btn ghost" style="'+GHOST+'" onclick="closeSheet()">Done</button>');
 $$('[data-ad]').forEach(b=>b.onclick=()=>openAdmin(b.dataset.ad));const B=$('#adBody');
 if(adminTab==='review'){const {data:all,error}=await sb.from('suggestions').select('*').eq('status','open').order('created_at');if(error){B.innerHTML='<div class="muted">'+esc(rpcErr(error))+'</div>';return;}
  S.openSugg=all.length;updateDots();const data=all.filter(g=>(g.domain||'health')===DOMAIN),other=all.length-data.length;
  const otherNote=other?'<div class="muted">'+other+' more waiting in the other pond. Switch in Profile \u2192 Pond you\u2019re viewing.</div>':'';
  if(!data.length){B.innerHTML='<div class="muted">Nothing to review in this pond. Nice and clear.</div>'+otherNote;return;}
  B.innerHTML=otherNote+data.map(g=>{const cur=g.kind==='fix'&&S.by[g.company_id]?eff(S.by[g.company_id]):null;
   return '<div class="row" style="cursor:default;border-color:#e3eef7" data-g="'+g.id+'"><div class="t" style="font-size:15px">'+esc(sugTitle(g))+'</div><div class="muted">From '+esc(g.email)+' · '+fmtDay(g.created_at)+'</div>'+
    (cur?Object.keys(g.data||{}).map(k=>'<div style="font-size:13px"><span class="muted">'+esc(FLD[k]||k)+':</span> <s style="color:#9fb4c6" dir="auto">'+esc(fmtVal(k,cur[k]))+'</s> → <span dir="auto">'+esc(fmtVal(k,g.data[k]))+'</span></div>').join(''):sugFields(g))+
    (g.comment?'<div style="font-size:13px;color:#7a5600" dir="auto">“'+esc(g.comment)+'”</div>':'')+
    '<textarea class="gr" dir="auto" placeholder="Reply (optional, they’ll see it)" style="min-height:50px"></textarea><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn sm" data-act="accept">Accept</button><button class="btn sm ghost" style="'+GHOST+'" data-act="edit">Edit</button><button class="btn sm ghost" style="'+GHOST+'" data-act="decline">Decline</button></div></div>';}).join('');
  B.querySelectorAll('[data-act]').forEach(b=>b.onclick=async()=>{const box=b.closest('[data-g]'),g=data.find(x=>String(x.id)===box.dataset.g),reply=box.querySelector('.gr').value;
   if(b.dataset.act==='edit'){openEditSuggestion(g,reply);return;}
   await reviewSuggestion(g,b.dataset.act,null,reply);});return;}
 if(adminTab==='people'){const {data,error}=await sb.rpc('admin_users');if(error){B.innerHTML='<div class="muted">'+esc(rpcErr(error))+'</div>';return;}
  B.innerHTML='<div class="muted">'+data.length+' people on Pondr · '+data.filter(u=>u.picks>=20).length+' with 20+ picks</div>'+data.map(u=>'<div class="row" style="cursor:default;border-color:#e3eef7'+(u.blocked?';opacity:.6':'')+'"><div style="display:flex;justify-content:space-between;gap:8px"><span class="t" style="font-size:15px">'+esc(u.name||u.email.split('@')[0])+(u.role==='owner'?' <span class="muted">· owner</span>':'')+pondBadge(u.domain)+'</span>'+(u.blocked?'<span class="bdg" style="background:#ffe1d9;color:#a3341a">Blocked</span>':'')+'</div><div class="muted" style="overflow:hidden;text-overflow:ellipsis">'+esc(u.email)+'</div><div class="muted">'+esc(u.team||'No team')+' · '+u.picks+' picks · joined '+fmtDay(u.joined)+(u.last_active?' · active '+fmtDay(u.last_active):'')+'</div>'+
   (u.role!=='owner'?'<div style="display:flex;gap:6px"><button class="tool" data-blk="'+esc(u.email)+'" data-on="'+(u.blocked?0:1)+'">'+(u.blocked?'Unblock':'Block')+'</button><button class="tool" data-pw="'+esc(u.email)+'">Set password</button></div>':'')+'</div>').join('');
  B.querySelectorAll('[data-blk]').forEach(b=>b.onclick=async()=>{if(b.dataset.on==='1'&&b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Tap to confirm block';return;}
   const {error}=await sb.rpc('set_blocked',{p_email:b.dataset.blk,p_blocked:b.dataset.on==='1'});if(error){toast(rpcErr(error));return;}toast(b.dataset.on==='1'?'Blocked':'Unblocked');openAdmin('people');});
  B.querySelectorAll('[data-pw]').forEach(b=>b.onclick=()=>openSetPassword(b.dataset.pw));return;}
 if(adminTab==='funnel'){let {data,error}=await sb.rpc('admin_funnel_pond',{p_domain:DOMAIN});if(error&&DOMAIN==='health')({data,error}=await sb.rpc('admin_funnel'));if(error){B.innerHTML='<div class="muted">'+(/admin_funnel|function/i.test(error.message)?'Run pondr-v2.2.sql in Supabase to turn on the funnel.':esc(rpcErr(error)))+'</div>';return;}
  const rowsF=[['welcome','Saw the welcome screen'],['demo','Opened the demo'],['start','Tapped Get started'],['signup','Created an account'],['signin','Signed in']];const g=(k,p)=>((data||[]).find(r=>r.kind===k)||{})[p]||0;
  B.innerHTML='<div class="muted">'+esc(DOM.name)+' pond. People counted once per phone or browser. No names or emails are stored.</div><div class="row" style="cursor:default;border-color:#e3eef7"><div style="display:grid;grid-template-columns:1fr auto auto auto;gap:6px 12px;font-size:14px;align-items:center"><span class="muted">Step</span><span class="muted">Today</span><span class="muted">7 days</span><span class="muted">All</span>'+
   rowsF.map(([k,l])=>'<span>'+l+'</span><b style="font-weight:500;text-align:right">'+g(k,'today')+'</b><b style="font-weight:500;text-align:right">'+g(k,'week')+'</b><b style="font-weight:500;text-align:right">'+g(k,'total')+'</b>').join('')+'</div></div>'+
   (g('welcome','week')?'<div class="muted">Last 7 days: '+Math.round(100*g('signup','week')/g('welcome','week'))+'% of visitors created an account; '+Math.round(100*g('demo','week')/g('welcome','week'))+'% opened the demo.</div>':'');return;}
 const {data,error}=await sb.rpc('admin_teams');if(error){B.innerHTML='<div class="muted">'+esc(rpcErr(error))+'</div>';return;}
 B.innerHTML='<div class="muted">'+data.length+' teams</div>'+data.map(t=>'<div class="row" style="cursor:default;border-color:#e3eef7"><div class="t" style="font-size:15px">'+esc(t.name)+(t.data_owner?' <span class="bdg" style="background:#e6f6fd;color:#0b4f86">Data owner</span>':'')+pondBadge(t.domain)+'</div><div class="muted">'+t.people+(t.people==1?' person':' people')+' · creator '+esc(t.creator||'–')+' · since '+fmtDay(t.created)+'</div></div>').join('');}
function pondBadge(d){return d==='city'?' <span class="bdg" style="background:#e7e0ff;color:#4a1fa8">City pond</span>':'';}
async function reviewSuggestion(g,act,data,reply){const {error}=await sb.rpc('review_suggestion',{p_id:g.id,p_action:act,p_data:data,p_reply:reply||null});
 if(error){toast(rpcErr(error));return;}await loadTeam();await loadSocial();toast({accept:'Accepted',edit:'Accepted with your edits',decline:'Declined'}[act]);refreshCurrent();openAdmin('review');}
function openEditSuggestion(g,reply){const cur=g.kind==='fix'&&S.by[g.company_id]?eff(S.by[g.company_id]):{};const d=Object.assign({},g.kind==='fix'?{t:cur.t,a:cur.a,d:cur.d}:{},g.data);
 openSheet('<h3>Edit before accepting</h3><div class="muted">'+esc(sugTitle(g))+'</div>'+
  (g.kind==='add'?'<input id="esN" value="'+esc(d.n||'')+'" placeholder="Name" style="'+INS+'"><input id="esW" value="'+esc(d.w||'')+'" placeholder="Website" style="'+INS+'"><input id="esL" value="'+esc(d.l||'')+'" placeholder="LinkedIn" style="'+INS+'"><input id="esC" value="'+esc(d.c||'')+'" placeholder="City" dir="auto" style="'+INS+'"><label style="display:flex;gap:8px;align-items:center;font-size:15px"><input type="checkbox" id="esAI"'+(d.ai?' checked':'')+'> AI-based</label>':'')+
  '<label class="muted">'+DOM.catLabel+'</label><select id="esT">'+TYPES.map(t=>'<option value="'+esc(t)+'"'+(t===d.t?' selected':'')+'>'+esc(TYPE_LABEL[t])+'</option>').join('')+'</select>'+
  '<label class="muted">'+DOM.areaLabel+'</label><select id="esA">'+AREAS.map(a=>'<option value="'+esc(a)+'"'+(a===d.a?' selected':'')+'>'+esc(TC(a))+'</option>').join('')+'</select>'+
  '<label class="muted">Description</label><textarea id="esD" dir="auto">'+esc(d.d||'')+'</textarea>'+
  '<label class="muted">Reply</label><textarea id="esR" dir="auto" style="min-height:50px">'+esc(reply||'')+'</textarea>'+
  '<div style="display:flex;gap:8px"><button class="btn" id="esOk" style="flex:1">Accept with edits</button><button class="btn ghost" style="'+GHOST+'" id="esX">Back</button></div>');
 $('#esX').onclick=()=>openAdmin('review');
 $('#esOk').onclick=()=>{const o={t:$('#esT').value,a:$('#esA').value,d:$('#esD').value.trim()};
  if(g.kind==='add'){Object.assign(o,{n:$('#esN').value.trim(),w:$('#esW').value.trim(),l:liSlug($('#esL').value),c:$('#esC').value.trim(),ai:$('#esAI').checked});if(!o.n){toast('Name is needed');return;}}
  else{if(g.data.v)o.v=g.data.v;}
  reviewSuggestion(g,'edit',o,$('#esR').value);};}
function openSetPassword(e){openSheet('<h3>Temporary password</h3><div class="muted">For '+esc(e)+'. Tell them this password; they sign in with it and change it in Profile → Change password.</div><input id="tpP" type="text" autocomplete="off" placeholder="At least 6 characters" style="'+INS+'"><div id="tpErr" style="'+ERRS+'"></div><div style="display:flex;gap:8px"><button class="btn" id="tpOk" style="flex:1">Set password</button><button class="btn ghost" style="'+GHOST+'" id="tpX">Back</button></div>');
 $('#tpP').oninput=()=>{$('#tpErr').textContent='';};$('#tpX').onclick=()=>openAdmin('people');
 $('#tpOk').onclick=async()=>{const pw=$('#tpP').value.trim();if(pw.length<6){$('#tpErr').textContent='At least 6 characters';return;}
  const {error}=await sb.rpc('owner_set_password',{target_email:e,new_password:pw});if(error){$('#tpErr').textContent=/hasn/.test(error.message)?'They haven’t created an account yet.':rpcErr(error);return;}
  toast('Password set for '+e);openAdmin('people');};}
