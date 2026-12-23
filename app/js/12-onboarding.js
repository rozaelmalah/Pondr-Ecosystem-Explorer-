/* Pondr · Hi screen and Net (choose your waters). */
"use strict";
/* ---------- hi ---------- */
function counts(){const st=ST(),out={c:0,k:0,r:0};pool().forEach(c=>{const d=(st.rec[c.id]||{}).d;if(d)out[d]++;});return out;}
function renderHi(){$('#hiName').textContent='Hi '+(S.demo?'there':(memberName(S.member)||'there'));const n=pool().length,c=counts(),done=c.c+c.k+c.r;$('#hiProg').textContent=done+' of '+n.toLocaleString()+' fish reviewed';$('#hiBar').style.width=(n?done/n*100:0)+'%';
 $('#hiChips').innerHTML='<span class="bdg" style="background:#ffe1d9;color:#a3341a">'+c.c+' caught</span><span class="bdg" style="background:#fff1c7;color:#7a5600">'+c.k+' maybe</span><span class="bdg" style="background:#e3eef7;color:#2f5272">'+c.r+' released</span>';}
$('#jump').onclick=()=>go('swipe');

/* ---------- net ---------- */
let narrowOpen=false;
$('#narrowHead').onclick=()=>{narrowOpen=!narrowOpen;renderNet();};
function renderNet(){const p=ST().prof,P=pool();const mac=$('#macros');mac.innerHTML='';
 MACROS.forEach((m,i)=>{const n=P.filter(c=>m.f(eff(c))).length;if(!n&&!p.waters.includes(i))return;const b=document.createElement('button');b.className='chip'+(p.waters.includes(i)?' on':'');b.innerHTML=esc(m.n)+' <b>'+n+'</b>';
  b.onclick=()=>{const w=p.waters;w.includes(i)?w.splice(w.indexOf(i),1):w.push(i);p.areas=[];renderNet();bgPond.ripple(innerWidth/2,innerHeight*0.7);plip(0.5);};mac.appendChild(b);});
 const inM=P.filter(c=>{const e=eff(c);return p.waters.some(i=>MACROS[i]&&MACROS[i].f(e));});const cnt={};inM.forEach(c=>{const a=eff(c).a;cnt[a]=(cnt[a]||0)+1;});
 const mic=$('#micros');mic.innerHTML='';mic.style.display=narrowOpen?'flex':'none';
 AREAS.filter(a=>cnt[a]).sort((x,y)=>cnt[y]-cnt[x]).forEach(a=>{const b=document.createElement('button');b.className='chip'+(p.areas.includes(a)?' on':'');b.innerHTML=esc(TC(a))+' <b>'+cnt[a]+'</b>';b.onclick=()=>{p.areas.includes(a)?p.areas.splice(p.areas.indexOf(a),1):p.areas.push(a);renderNet();};mic.appendChild(b);});
 $('#narrowCount').innerHTML=(p.areas.length?p.areas.length+' picked':Object.keys(cnt).length+' areas')+' '+(narrowOpen?'▴':'▾');
 const fin=inM.filter(c=>!p.areas.length||p.areas.includes(eff(c).a)).length;$('#cast').textContent='Cast the net · '+fin.toLocaleString()+' fish';$('#cast').disabled=!fin;}
$('#cast').onclick=()=>{const p=ST().prof;if(!p.waters.length){toast('Pick at least one water');return;}p.onboarded=true;persistProf();bgPond.ripple(innerWidth/2,innerHeight/2,true);plip();go('swipe');};
