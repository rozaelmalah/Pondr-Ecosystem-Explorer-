/* Pondr · Bottom sheets: notes, Fix-it, company details. */
"use strict";
/* ---------- sheets ---------- */
function openSheet(html){$('#sheet').innerHTML=html;addEyes($('#sheet'));$('#veil').classList.add('on');}
function addEyes(root){root.querySelectorAll('input[type=password]').forEach(inp=>{const w=document.createElement('div');w.className='pwwrap';inp.parentNode.insertBefore(w,inp);w.appendChild(inp);inp.style.width='100%';inp.style.boxSizing='border-box';inp.style.paddingRight='46px';const b=document.createElement('button');b.type='button';b.className='pweye';b.setAttribute('aria-label','Show password');b.innerHTML=EYE[0];b.onclick=e=>{e.preventDefault();const show=inp.type==='password';inp.type=show?'text':'password';b.innerHTML=EYE[show?1:0];b.setAttribute('aria-label',show?'Hide password':'Show password');inp.focus();};w.appendChild(b);});}
const EYE=['<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="M3 3l18 18"/></svg>'];
function closeSheet(){$('#veil').classList.remove('on');}
$('#veil').addEventListener('click',e=>{if(e.target.id==='veil')closeSheet();});
function openNote(id){const c=S.by[id];openSheet('<h3>Note on '+esc(eff(c).n)+'</h3><textarea id="noteTx" dir="auto" placeholder="Why you caught it, who to ask, next step…">'+esc(rec(id).note||'')+'</textarea><div style="display:flex;gap:8px"><button class="btn" id="noteSave" style="flex:1">Save note</button><button class="btn ghost" style="color:var(--navy);border-color:#cfe3f2" id="noteX">Cancel</button></div>');
 $('#noteTx').focus();$('#noteX').onclick=closeSheet;$('#noteSave').onclick=()=>{setRec(id,{note:$('#noteTx').value.trim()});closeSheet();toast('Note saved');refreshCurrent();};}
function openFix(id){const c=S.by[id],e=eff(c),r=rec(id);let serves=[...(e.v||[])];
 const sug=c.st&&e.t===DOM.unclear?'<div class="sug"><div><b style="font-weight:500">AI suggests:</b> '+esc(TYPE_LABEL[c.st]||c.st)+(c.sr?' — '+esc(c.sr):'')+'</div><button class="btn sm" id="useSug" style="align-self:flex-start">Yes, move it</button></div>':'';
 const edit=canEdit();openSheet('<h3>'+(edit?'Fix ':'Suggest a fix for ')+esc(e.n)+'</h3>'+(S.demo?'':edit?'<div class="muted">Your team owns the company data: fixes go live for everyone.</div>':'<div class="muted">Roza reviews every suggestion. You\u2019ll see her answer in Profile \u2192 Suggestions.</div>')+sug+
 '<label class="muted">'+DOM.catLabel+'</label><select id="fxT">'+TYPES.map(t=>'<option value="'+esc(t)+'"'+(t===e.t?' selected':'')+'>'+esc(TYPE_LABEL[t])+'</option>').join('')+'</select>'+
 '<label class="muted">'+DOM.areaLabel+'</label><select id="fxA">'+AREAS.map(a=>'<option value="'+esc(a)+'"'+(a===e.a?' selected':'')+'>'+esc(TC(a))+'</option>').join('')+'</select>'+
 '<label class="muted">Serves (up to '+MAXV()+')</label><div class="chips" id="fxV"></div>'+
 '<label class="muted">Description</label><textarea id="fxD" dir="auto" placeholder="Paste a better description you found">'+esc(e.d||'')+'</textarea>'+
 (edit?'':'<textarea id="fxM" dir="auto" placeholder="Anything Roza should know? A source? (optional)" style="min-height:56px"></textarea>')+'<div style="display:flex;gap:8px"><button class="btn" id="fxSave" style="flex:1">'+(edit?'Save changes':'Send suggestion')+'</button><button class="btn ghost" style="color:var(--navy);border-color:#cfe3f2" id="fxX">Cancel</button></div>'+
 ((edit&&(S.demo?r.edit:S.edits[id]))?'<button class="tool" id="fxReset" style="align-self:flex-start">Restore the original data</button>':''));
 const rv=()=>{$('#fxV').innerHTML='';SERVES.forEach(s=>{const b=document.createElement('button');b.className='chip'+(serves.includes(s)?' on':'');b.textContent=TC(s);b.onclick=()=>{if(serves.includes(s))serves=serves.filter(x=>x!==s);else{serves.push(s);if(serves.length>MAXV())serves.shift();}rv();};$('#fxV').appendChild(b);});};rv();
 if($('#useSug')){if(!edit)$('#useSug').textContent='Suggest this move';$('#useSug').onclick=()=>{$('#fxT').value=c.st;$('#fxSave').click();};}
 $('#fxX').onclick=closeSheet;if($('#fxReset'))$('#fxReset').onclick=()=>{saveEdit(id,null);closeSheet();toast('Original data restored');refreshCurrent();};
 $('#fxSave').onclick=()=>{const ed={};const t=$('#fxT').value,a=$('#fxA').value,d=$('#fxD').value.trim();
  if(!edit){const sg={};if(t!==e.t)sg.t=t;if(a!==e.a)sg.a=a;if(d!==(e.d||''))sg.d=d;if(serves.join('|')!==(e.v||[]).join('|'))sg.v=serves.slice();
   if(!Object.keys(sg).length){toast('Change something first');return;}sendSuggestion('fix',id,sg,($('#fxM')||{}).value).then(ok=>{if(ok)closeSheet();});return;}
  if(t!==c.t)ed.t=t;if(a!==c.a)ed.a=a;if(d!==(c.d||''))ed.d=d;if(serves.join('|')!==(c.v||[]).join('|'))ed.v=serves.slice();
  saveEdit(id,Object.keys(ed).length?ed:null);closeSheet();toast(ed.t&&c.t===DOM.unclear?'Moved to '+(TYPE_LABEL[t]||t):'Saved');refreshCurrent();};}
function refreshCurrent(){if(cur==='swipe'){const el=$('#deckWrap .card:not(.back)');if(el&&S.deck[S.pos]){el.innerHTML=cardHTML(S.by[S.deck[S.pos]]);bindCard(el,S.by[S.deck[S.pos]]);}}else if(cur==='catch')renderCatch();}
function openDetails(id){const c=S.by[id],e=eff(c),r=rec(id);
 openSheet('<div style="display:flex;flex-wrap:wrap;gap:6px">'+badge(e.t)+(e.ai?'<span class="bdg" style="background:#ffe1d9;color:#a3341a">AI</span>':'')+'<span class="bdg" style="background:#e6f6fd;color:#0b4f86">'+esc(TC(e.a))+'</span></div><h3>'+esc(e.n)+'</h3><div class="muted"><span dir="auto">'+esc(e.c||'Israel')+'</span>'+(e.s?' · '+esc(e.s)+' employees':'')+'</div><div dir="auto" style="font-size:15px;line-height:1.45">'+esc(e.d||'')+'</div><div class="muted">Serves: '+esc((e.v||[]).map(TC).join(', '))+(e.k?' · '+esc(e.k):'')+'</div>'+
 (r.note?'<div class="sug" style="background:#eef7fd;color:#0b3d6b">'+esc(r.note)+'</div>':'')+(MEM().length>1?teamDetail(id):'')+
 '<div class="links">'+(e.w?'<a href="'+esc(/^https?:/.test(e.w)?e.w:'https://'+e.w)+'" target="_blank" rel="noopener">Website</a>':'')+(e.l?'<a href="https://www.linkedin.com/company/'+encodeURIComponent(e.l)+'" target="_blank" rel="noopener">LinkedIn</a>':'')+'</div>'+
 '<div class="seg" style="background:#eef7fd" id="dSeg"><button data-d="c">Catch</button><button data-d="k">Maybe</button><button data-d="r">Release</button></div>'+
 '<div class="cardtools"><button class="tool" id="dNote">'+icon('pencil')+(r.note?'Edit note':'Add note')+'</button><button class="tool" id="dFix">'+icon('tool')+(canEdit()?'Fix it':'Suggest fix')+'</button></div>');
 $$('#dSeg button').forEach(b=>{b.classList.toggle('on',b.dataset.d===r.d);b.onclick=()=>{setRec(id,{d:b.dataset.d,ts:Date.now()});closeSheet();afterDecisionChange();toast({c:'Caught',k:'Marked as maybe',r:'Released'}[b.dataset.d]);};});
 $('#dNote').onclick=()=>openNote(id);$('#dFix').onclick=()=>openFix(id);}
