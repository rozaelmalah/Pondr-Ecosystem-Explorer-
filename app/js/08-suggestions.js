/* Pondr · Suggest a fix or a company, and My suggestions. */
"use strict";
/* ---------- suggestions ---------- */
async function sendSuggestion(kind,company_id,data,comment){if(S.demo){toast('Demo pond: in the real pond this goes to Roza for review');return true;}
 const {error}=await sb.from('suggestions').insert(Object.assign({kind,company_id:company_id||null,data,comment:comment||null,email:S.me},DOMAIN==='health'?{}:{domain:DOMAIN}));
 if(error){toast('Couldn’t send: '+rpcErr(error));return false;}await loadSocial();toast('Sent to Roza for review');return true;}
function openAddCompany(name){
 openSheet('<h3>Suggest a company</h3><div class="muted">Missing from the pond? Roza reviews every suggestion and adds it for everyone. You’ll see her answer in Profile → Suggestions.</div>'+
  '<input id="acN" placeholder="Company name *" value="'+esc(name||'')+'" style="'+INS+'"><input id="acW" placeholder="Website" style="'+INS+'"><input id="acL" placeholder="LinkedIn page (link or name)" style="'+INS+'"><input id="acC" placeholder="City" dir="auto" style="'+INS+'">'+
  '<label class="muted">'+DOM.catLabel+'</label><select id="acT">'+TYPES.map(t=>'<option value="'+esc(t)+'"'+(t===DOM.unclear?' selected':'')+'>'+esc(TYPE_LABEL[t])+'</option>').join('')+'</select>'+
  '<label class="muted">'+DOM.areaLabel+'</label><select id="acA">'+AREAS.map(a=>'<option value="'+esc(a)+'"'+(a===DOM.defArea?' selected':'')+'>'+esc(TC(a))+'</option>').join('')+'</select>'+
  '<textarea id="acD" dir="auto" placeholder="What does the company do?"></textarea><textarea id="acM" dir="auto" placeholder="Anything Roza should know? (optional)" style="min-height:60px"></textarea>'+
  '<div id="acErr" style="'+ERRS+'"></div><div style="display:flex;gap:8px"><button class="btn" id="acOk" style="flex:1">Send suggestion</button><button class="btn ghost" style="'+GHOST+'" onclick="closeSheet()">Cancel</button></div>');
 $('#acOk').onclick=async()=>{const n=$('#acN').value.trim();if(n.length<2){$('#acErr').textContent='Enter the company name';return;}
  const dup=S.all.find(c=>c.n.toLowerCase()===n.toLowerCase());if(dup&&$('#acOk').dataset.sure!=='1'){$('#acErr').textContent='“'+dup.n+'” is already in the pond. Tap Send again if it’s a different company.';$('#acOk').dataset.sure='1';return;}
  const d={n,w:$('#acW').value.trim(),l:liSlug($('#acL').value),c:$('#acC').value.trim(),t:$('#acT').value,a:$('#acA').value,d:$('#acD').value.trim()};Object.keys(d).forEach(k=>{if(!d[k])delete d[k];});
  if(await sendSuggestion('add',null,d,$('#acM').value.trim()))closeSheet();};}
const SST={open:['Waiting for review','#fff1c7','#7a5600'],accepted:['Accepted','#dcf7e6','#11663a'],edited:['Accepted with edits','#dcf7e6','#11663a'],declined:['Declined','#e3eef7','#2f5272']};
const FLD={n:'Name',get t(){return DOM.catLabel;},get a(){return DOM.areaLabel;},d:'Description',v:'Serves',c:'City',w:'Website',l:'LinkedIn'};
function fmtVal(k,v){if(k==='t')return TYPE_LABEL[v]||v;if(k==='a')return TC(v);if(k==='v')return (v||[]).map(TC).join(', ');return v;}
function sugTitle(g){return g.kind==='add'?'New company: '+(g.data.n||''):'Fix: '+((S.by[g.company_id]||{}).n||g.company_id);}
function sugFields(g){const K=Object.keys(FLD);return Object.entries(g.data||{}).sort((x,y)=>(K.indexOf(x[0])+99)%99-(K.indexOf(y[0])+99)%99).map(([k,v])=>'<div style="font-size:13px"><span class="muted">'+esc(FLD[k]||k)+':</span> <span dir="auto">'+esc(fmtVal(k,v))+'</span></div>').join('');}
function openMySuggestions(){const L=S.sugg||[];
 openSheet('<h3>Suggestions</h3><div class="muted">Help keep the pond accurate. Roza reviews every suggestion.</div><div style="display:flex;flex-direction:column;gap:8px"><button class="btn" id="msFix" style="text-align:left">1. Suggest a fix <span style="font-weight:400;font-size:14px">\u00B7 wrong category, area or description</span></button><button class="btn" id="msNew" style="text-align:left">2. Suggest a company <span style="font-weight:400;font-size:14px">\u00B7 missing from the pond</span></button></div>'+(L.length?'<div style="font-size:15px;font-weight:500;margin-top:6px">Sent by you</div>':'')+
  L.map(g=>{const s=SST[g.status]||SST.open;return '<div class="row" style="cursor:default;border-color:#e3eef7"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><span class="t" style="font-size:15px">'+esc(sugTitle(g))+'</span><span class="bdg" style="background:'+s[1]+';color:'+s[2]+'">'+s[0]+'</span></div>'+sugFields(g)+(g.reply?'<div class="sug" style="background:#eef7fd;color:#0b3d6b"><b style="font-weight:500">Roza:</b> <span dir="auto">'+esc(g.reply)+'</span></div>':'')+'<div class="muted">'+fmtDay(g.created_at)+'</div></div>';}).join('')+
  '<button class="btn ghost" style="'+GHOST+'" onclick="closeSheet()">Done</button>');
 $('#msFix').onclick=()=>openSearch('',id=>openFix(id));$('#msNew').onclick=()=>openAddCompany('');
 if(unseenReplies()&&sb){sb.rpc('mark_replies_seen').then(()=>{S.sugg.forEach(g=>{if(g.status!=='open')g.seen_reply=true;});updateDots();renderProfile();});}}
