/* Pondr · The quick demo tour. */
"use strict";
/* ---------- quick demo tour ---------- */
const MC_LINES='<i class="h"></i><i></i><i></i><i style="width:60%"></i>';
const TOUR=[
 ['Swipe to decide','Swipe right to <b>catch</b> a startup you want. Left to <b>release</b> it. Up for <b>maybe</b>, to come back later. Undo anytime.','<div class="stage"><div class="mc a-swipe" style="padding-top:22px"><span class="sp s1">CATCH</span><span class="sp s2">RELEASE</span><span class="sp s3">MAYBE</span>'+MC_LINES+'</div><div class="hand"></div></div>'],
 null,
 null,
 ['Bring your catch','Your catch becomes an Excel shortlist, ready for the portfolio committee.','<div class="stage"><div class="fly"></div><div class="sheetIc"><i></i><i></i><i></i><i></i></div></div>']];
function tourStep(i){if(TOUR[i])return TOUR[i];const a=DOM.tour2,b=DOM.tour3;
 if(i===1)return [a[0],a[1],'<div class="stage"><div class="mc" style="padding-top:26px"><span class="bdA">'+esc(a[2])+'</span><span class="bdB">'+esc(a[3])+'</span>'+MC_LINES+'<span class="fixp">Fix it</span></div></div>'];
 const st=['','animation-delay:.5s','animation:none','animation:none','animation-delay:1s','animation:none'];
 return [b[0],b[1],'<div class="stage"><div class="mchips">'+b[2].map((x,j)=>'<span'+(st[j]?' style="'+st[j]+'"':'')+'>'+esc(x)+'</span>').join('')+'</div></div>'];}
function openTour(i){i=i||0;const t=tourStep(i);openSheet('<div class="tour" style="display:flex;flex-direction:column;gap:12px">'+t[2]+'<h3>'+t[0]+'</h3><div style="font-size:15px;line-height:1.5;color:#26425e">'+t[1]+'</div><div class="dots">'+TOUR.map((_,j)=>'<i class="'+(j===i?'on':'')+'"></i>').join('')+'</div><div style="display:flex;gap:8px;width:100%">'+(i>0?'<button class="btn ghost" style="color:var(--navy);border-color:#cfe3f2" id="tBack">Back</button>':'')+'<button class="btn" id="tNext" style="flex:1">'+(i<TOUR.length-1?'Next':'Start swiping')+'</button></div></div>');
 if($('#tBack'))$('#tBack').onclick=()=>openTour(i-1);
 $('#tNext').onclick=()=>{if(i<TOUR.length-1)openTour(i+1);else{closeSheet();if(cur!=='swipe')go('swipe');}};}
$('#tourBtn').onclick=()=>openTour(0);
