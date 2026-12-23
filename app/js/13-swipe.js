/* Pondr · The swipe deck: cards, gestures, catch / release / maybe, undo. */
"use strict";
/* ---------- swipe ---------- */
function buildDeck(){const st=ST(),p=st.prof;const list=pool().filter(c=>inWaters(c,p)&&!(st.rec[c.id]||{}).d);
 list.sort((a,b)=>(b.ai-a.ai)||(a.o-b.o));S.deck=list.map(c=>c.id);S.pos=0;
 if(S.resumeId!=null){const i=S.deck.indexOf(S.resumeId);if(i>0){S.deck.splice(i,1);S.deck.unshift(S.resumeId);}S.resumeId=null;}}
function enterSwipe(){buildDeck();S.hist=[];renderDeck();}
function badge(t){const c=TYPE_COL[t]||['#eee','#333'];return '<span class="bdg" style="background:'+c[0]+';color:'+c[1]+'">'+esc(TYPE_LABEL[t]||t)+'</span>';}
function cardHTML(c){const e=eff(c),r=rec(c.id),unclear=e.t===DOM.unclear;
 const li=e.l?'<a href="https://www.linkedin.com/company/'+encodeURIComponent(e.l)+'" target="_blank" rel="noopener">LinkedIn</a>':'';const ws=e.w?'<a href="'+esc(/^https?:/.test(e.w)?e.w:'https://'+e.w)+'" target="_blank" rel="noopener">Website</a>':'';
 return '<div style="display:flex;flex-wrap:wrap;gap:6px">'+badge(e.t)+(e.ai?'<span class="bdg" style="background:#ffe1d9;color:#a3341a">AI</span>':'')+'<span class="bdg" style="background:#e6f6fd;color:#0b4f86">'+esc(TC(e.a))+'</span></div>'+
 '<h2 class="name">'+esc(e.n)+'</h2><div class="muted"><span dir="auto">'+esc(e.c||'Israel')+'</span>'+(e.s?' · '+esc(e.s)+' employees':'')+'</div>'+
 '<div class="desc" dir="auto">'+esc(e.d||'No description yet. Add one with Fix it.')+'</div>'+
 '<div class="muted">Serves: '+esc((e.v||[]).map(TC).join(', '))+(e.k?' · '+esc(e.k):'')+'</div>'+
 (ws||li?'<div class="links">'+ws+li+'</div>':'')+
 '<div class="cardtools"><button class="tool" data-a="note">'+icon('pencil')+(r.note?'Edit note':'Add note')+'</button><button class="tool'+(unclear?' hot':'')+'" data-a="fix">'+icon('tool')+(unclear&&c.st?(canEdit()?'Fix: ':'Suggest: ')+esc(TYPE_LABEL[c.st]||c.st)+'?':(canEdit()?'Fix it':'Suggest fix'))+'</button></div>'+
 '<div class="stamp st-c">CATCH</div><div class="stamp st-r">RELEASE</div><div class="stamp st-k">MAYBE</div>';}
function renderDeck(){while(S.pos<S.deck.length&&rec(S.deck[S.pos]).d)S.pos++;const w=$('#deckWrap');w.innerHTML='';const p=ST().prof,left=S.deck.length-S.pos;
 const names=p.waters.map(i=>MACROS[i]&&MACROS[i].n).filter(Boolean);$('#swHead').textContent=(names.slice(0,2).join(' + ')+(names.length>2?' +'+(names.length-2):''))+(p.areas.length?' · '+p.areas.length+' areas':'');
 $('#swCount').textContent=left>0?left.toLocaleString()+' left':'';
 if(left<=0){w.innerHTML='<div class="gl empty"><div style="font-size:22px;font-weight:600">The pond is clear</div><div class="muted">You’ve reviewed every fish in these waters.</div><button class="btn sm" onclick="go(\'net\')">Pick new waters</button><button class="btn sm" onclick="go(\'catch\')">See my catch</button></div>';return;}
 if(S.pos+1<S.deck.length){const b=document.createElement('div');b.className='card back';b.innerHTML=cardHTML(S.by[S.deck[S.pos+1]]);w.appendChild(b);}
 const c=S.by[S.deck[S.pos]],el=document.createElement('div');el.className='card';el.innerHTML=cardHTML(c);w.appendChild(el);bindCard(el,c);S.shownAt=Date.now();}
function bindCard(el,c){let sx=0,sy=0,dx=0,dy=0,drag=false;const stC=el.querySelector('.st-c'),stR=el.querySelector('.st-r'),stK=el.querySelector('.st-k');
 el.querySelectorAll('.tool').forEach(b=>b.onclick=e=>{e.stopPropagation();b.dataset.a==='note'?openNote(c.id):openFix(c.id);});
 el.addEventListener('pointerdown',e=>{if(e.target.closest('a,button,.desc'))return;drag=true;sx=e.clientX;sy=e.clientY;el.setPointerCapture(e.pointerId);el.style.transition='none';el.style.cursor='grabbing';});
 el.addEventListener('pointermove',e=>{if(!drag)return;dx=e.clientX-sx;dy=e.clientY-sy;el.style.transform='translate('+dx+'px,'+dy+'px) rotate('+dx*0.06+'deg)';
  const up=-dy>Math.abs(dx);stC.style.opacity=!up&&dx>0?Math.min(1,dx/110):0;stR.style.opacity=!up&&dx<0?Math.min(1,-dx/110):0;stK.style.opacity=up?Math.min(1,-dy/110):0;});
 const end=()=>{if(!drag)return;drag=false;el.style.cursor='grab';if(-dy>110&&-dy>Math.abs(dx))decide('k');else if(dx>110)decide('c');else if(dx<-110)decide('r');else{el.style.transition='transform .25s';el.style.transform='';stC.style.opacity=stR.style.opacity=stK.style.opacity=0;}dx=dy=0;};
 el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);}
function decide(d){if(S.pos>=S.deck.length)return;const id=S.deck[S.pos],el=$('#deckWrap .card:not(.back)');const prev=rec(id).d||null;
 setRec(id,{d,ts:Date.now(),ms:Math.min(Date.now()-S.shownAt,120000)});S.hist.push({id,prev});
 const W=innerWidth,tx=d==='c'?W:d==='r'?-W:0,ty=d==='k'?-innerHeight:0;
 if(el){el.querySelector(d==='c'?'.st-c':d==='r'?'.st-r':'.st-k').style.opacity=1;el.style.transition='transform .35s ease-in,opacity .35s';el.style.transform='translate('+tx+'px,'+ty+'px) rotate('+(tx*0.04)+'deg)';el.style.opacity='0';}
 const bb=$('#deckWrap').getBoundingClientRect();bgPond.ripple(d==='c'?bb.right:d==='r'?bb.left:bb.left+bb.width/2,d==='k'?bb.top:bb.top+bb.height/2,true);plip();
 S.pos++;setTimeout(renderDeck,260);}
function undo(){const h=S.hist.pop();if(!h){toast('Nothing to undo');return;}setRec(h.id,{d:h.prev,ts:h.prev?Date.now():null,ms:h.prev?rec(h.id).ms:null});S.pos=Math.max(0,S.pos-1);S.deck[S.pos]=h.id;renderDeck();plip(0.6);}
$('#aCatch').innerHTML=icon('fish');$('#aRel').innerHTML=icon('x');$('#aKeep').innerHTML=icon('up');$('#aUndo').innerHTML=icon('undo');
$('#aCatch').onclick=()=>decide('c');$('#aRel').onclick=()=>decide('r');$('#aKeep').onclick=()=>decide('k');$('#aUndo').onclick=undo;
addEventListener('keydown',e=>{if(cur!=='swipe'||$('#veil').classList.contains('on')||/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))return;
 if(e.key==='ArrowRight')decide('c');else if(e.key==='ArrowLeft')decide('r');else if(e.key==='ArrowUp'){e.preventDefault();decide('k');}else if(e.key==='Backspace'||(e.key==='z'&&(e.metaKey||e.ctrlKey)))undo();});
