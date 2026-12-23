/* Pondr · The animated koi pond: koi patterns, water light (Voronoi caustics), lily pads, ripples. */
"use strict";
/* ---------- koi patterns ---------- */
const KOI=[
 {n:'Kohaku',base:'#fbfaf7',spots:[[0.2,'#ff5a2e',7,0.2],[0.5,'#ff8a3c',7,-0.2]],fin:'rgba(255,255,255,.65)',sw:'conic-gradient(#fbfaf7 0 50%,#ff5a2e 0 75%,#fbfaf7 0)'},
 {n:'Ogon',base:'#ffb52e',spots:[[0.4,'#fff4d4',5,0.1]],fin:'rgba(255,190,70,.6)',sw:'#ffb52e'},
 {n:'Tancho',base:'#fbfaf7',spots:[[0.04,'#ff3b30',6,0]],fin:'rgba(255,255,255,.65)',sw:'radial-gradient(circle at 50% 30%,#ff3b30 0 22%,#fbfaf7 23%)'},
 {n:'Showa',base:'#fbfaf7',spots:[[0.15,'#222',6,0.3],[0.35,'#ff5a2e',7,-0.2],[0.6,'#222',5,0.2]],fin:'rgba(40,40,40,.4)',sw:'conic-gradient(#222 0 30%,#ff5a2e 0 60%,#fbfaf7 0)'},
 {n:'Hi Utsuri',base:'#ff6b3a',spots:[[0.35,'#fbfaf7',6,0.2]],fin:'rgba(255,107,58,.55)',sw:'#ff6b3a'},
 {n:'Lavender',base:'#a77bff',spots:[[0.25,'#fbfaf7',6,0.2],[0.55,'#fbfaf7',5,-0.2]],fin:'rgba(167,123,255,.55)',sw:'conic-gradient(#a77bff 0 60%,#fbfaf7 0)'},
 {n:'Lemon',base:'#ffe14d',spots:[[0.2,'#7a3cff',6,0.2],[0.5,'#7a3cff',5,-0.25]],fin:'rgba(255,225,77,.6)',sw:'conic-gradient(#ffe14d 0 65%,#7a3cff 0)'},
 {n:'Galaxy',base:'#4b2a9b',spots:[[0.2,'#ffd24a',4,0.3],[0.42,'#ffd24a',5,-0.2],[0.65,'#ff7eb6',4,0.2]],fin:'rgba(122,60,255,.5)',sw:'radial-gradient(circle at 35% 35%,#ffd24a 0 14%,#4b2a9b 15%)'}
];

/* ---------- pond engine ---------- */
class Pond{
 constructor(cv,o){this.cv=cv;this.ctx=cv.getContext('2d');this.o=o||{};this.mode=this.o.mode||'app';this.ripples=[];this.fish=(this.o.fish||[]).map(f=>Object.assign({dir:1,c:0},f));this.resize();}
 resize(){const s=this.o.size;this.W=s||innerWidth;this.H=s||innerHeight;const d=Math.min(devicePixelRatio||1,2);this.cv.width=this.W*d;this.cv.height=this.H*d;if(!s){this.cv.style.width=this.W+'px';this.cv.style.height=this.H+'px';}this.ctx.setTransform(d,0,0,d,0,0);this.build();}
 setMode(m){if(m!==this.mode){this.mode=m;this.build();}}
 blob(rx,ry){const p=new Path2D(),cx=this.W/2,cy=this.H/2;for(let k=0;k<=140;k++){const a=k/140*Math.PI*2;const r=1+0.05*Math.sin(3*a+1)+0.035*Math.sin(5*a+2)+0.015*Math.sin(11*a);const x=cx+rx*r*Math.cos(a),y=cy+ry*r*Math.sin(a);k?p.lineTo(x,y):p.moveTo(x,y);}p.closePath();return p;}
 build(){const W=this.W,H=this.H,sp=this.mode==='splash';
  if(sp){this.rx=Math.min(W*0.44,320);this.ry=Math.min(H*0.43,420);this.shape=this.blob(this.rx,this.ry);this.rim=this.blob(this.rx+12,this.ry+12);this.deep=this.blob(this.rx*0.6,this.ry*0.62);}
  else{this.rx=Math.min(W/2,300);this.ry=Math.min(H/2,440);this.shape=null;this.rim=null;this.deep=new Path2D();this.deep.ellipse(W/2,H*0.53,W*0.46,H*0.34,0,0,Math.PI*2);}
  const cell=this.o.size?28:Math.max(52,Math.min(W,H)/9);this.cell=cell;this.seeds=[];
  for(let x=-cell;x<W+cell;x+=cell)for(let y=-cell;y<H+cell;y+=cell)this.seeds.push({x:x+Math.random()*cell*0.8,y:y+Math.random()*cell*0.8,a:cell*0.12+Math.random()*cell*0.14,p:Math.random()*6});
  const m=Math.min(W,H),pr=this.o.size?0:Math.max(22,Math.min(m*0.075,50));
  this.pads=this.o.size?[]:(sp?[[0.5-this.rx/W*0.72,0.5-this.ry/H*0.78,1,0.6,0],[0.5+this.rx/W*0.8,0.5-this.ry/H*0.45,0.85,2.3,1],[0.5+this.rx/W*0.86,0.5+this.ry/H*0.3,1.05,3.5,0],[0.5-this.rx/W*0.86,0.5+this.ry/H*0.15,0.95,5.1,1],[0.5+this.rx/W*0.3,0.5+this.ry/H*0.9,1.1,1.1,0]]:[[0.05,0.24,1,0.5,1],[0.95,0.26,0.8,2.2,0],[0.04,0.55,0.85,4.4,0],[0.95,0.72,1.05,1.1,1],[0.18,0.97,0.8,3,0]]).map(p=>({x:p[0]*W,y:p[1]*H,r:pr*p[2],a:p[3],f:p[4]}));
 }
 koi(f,t,sh){const ctx=this.ctx,n=24,K=KOI[f.k]||KOI[0],w=f.w*(this.o.size?1:Math.max(0.85,Math.min(1.35,Math.min(this.W,this.H)/560)));
  const A=f.fa*this.rx,B=f.fb*this.ry,R=Math.max(A,B),C=(f.fc||0)*this.ry,cx=this.W/2+(f.ox||0)*this.W,cy=this.H/2+(f.oy||0)*this.H;
  const s=(f.v||28)/R,du=w*0.3/R,u=f.dir*t*s+f.p;const P=[];
  for(let i=0;i<n;i++){const uu=u-f.dir*i*du;P.push([cx+A*Math.cos(uu),cy+B*Math.sin(uu)+C*Math.sin(2*uu)]);}
  const perp=i=>{const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)];const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1;return[-dy/L,dx/L];};
  const Q=P.map((_,i)=>perp(i));for(let i=0;i<n;i++){const wg=Math.sin(t*5+f.p-i*0.4)*i*0.11*(w/9);P[i][0]+=Q[i][0]*wg;P[i][1]+=Q[i][1]*wg;}
  const pf=fr=>fr<0.18?0.62+0.38*Math.sin(fr/0.18*Math.PI/2):Math.max(0.1,Math.pow(1-(fr-0.18)/0.82,1.15));
  const body=new Path2D();for(let i=0;i<n;i++){const r=w*pf(i/(n-1));i?body.lineTo(P[i][0]+Q[i][0]*r,P[i][1]+Q[i][1]*r):body.moveTo(P[i][0]+Q[i][0]*r,P[i][1]+Q[i][1]*r);}
  for(let i=n-1;i>=0;i--){const r=w*pf(i/(n-1));body.lineTo(P[i][0]-Q[i][0]*r,P[i][1]-Q[i][1]*r);}body.closePath();body.moveTo(P[0][0]+w*0.62,P[0][1]);body.arc(P[0][0],P[0][1],w*0.62,0,Math.PI*2);
  const b=P[n-1],a=P[n-4],ang=Math.atan2(b[1]-a[1],b[0]-a[0])+Math.sin(t*5+f.p)*0.3,L=w*2.5,pt=(an,d)=>[b[0]+Math.cos(an)*d,b[1]+Math.sin(an)*d];
  const tl=new Path2D(),t1=pt(ang+0.5,L),t2=pt(ang-0.5,L),nt=pt(ang,L*0.55),c1=pt(ang+0.8,L*0.5),c2=pt(ang+0.18,L*0.8),c3=pt(ang-0.18,L*0.8),c4=pt(ang-0.8,L*0.5);
  tl.moveTo(b[0],b[1]);tl.quadraticCurveTo(c1[0],c1[1],t1[0],t1[1]);tl.quadraticCurveTo(c2[0],c2[1],nt[0],nt[1]);tl.quadraticCurveTo(c3[0],c3[1],t2[0],t2[1]);tl.quadraticCurveTo(c4[0],c4[1],b[0],b[1]);
  if(sh){ctx.save();ctx.translate(w*0.6,w*0.8);ctx.fillStyle='rgba(0,40,90,.22)';ctx.fill(body);ctx.fill(tl);ctx.restore();return;}
  const da=Math.atan2(P[4][1]-P[7][1],P[4][0]-P[7][0]);ctx.fillStyle=K.fin;
  [1,-1].forEach(sg=>{const fp=P[6],q=Q[6];ctx.beginPath();ctx.ellipse(fp[0]+q[0]*sg*w,fp[1]+q[1]*sg*w,w*1.15,w*0.45,da+Math.PI+sg*0.85,0,Math.PI*2);ctx.fill();});
  ctx.fill(tl);ctx.fillStyle=K.base;ctx.fill(body);ctx.save();ctx.clip(body);
  K.spots.forEach(([fr,c,r,off])=>{const i=Math.round(fr*(n-1)),j=Math.min(n-1,i+2);ctx.fillStyle=c;ctx.beginPath();ctx.arc(P[i][0]+Q[i][0]*off*w,P[i][1]+Q[i][1]*off*w,r*w/9,0,Math.PI*2);ctx.arc(P[j][0]-Q[i][0]*off*w*0.5,P[j][1]-Q[i][1]*off*w*0.5,r*0.75*w/9,0,Math.PI*2);ctx.fill();});
  ctx.fillStyle='rgba(255,255,255,.18)';ctx.beginPath();ctx.arc(P[2][0]+Q[2][0]*w*0.25,P[2][1]+Q[2][1]*w*0.25,w*0.35,0,Math.PI*2);ctx.fill();ctx.restore();
  ctx.fillStyle='#1d1d1d';[1,-1].forEach(sg=>{ctx.beginPath();ctx.arc(P[1][0]+Q[1][0]*sg*w*0.45,P[1][1]+Q[1][1]*sg*w*0.45,Math.max(1.2,w*0.12),0,Math.PI*2);ctx.fill();});}
 pad(p,t){const ctx=this.ctx,r=p.r,a=p.a+Math.sin(t*0.35+p.x)*0.06,col=this.mode==='splash'?'#45b07f':'#4fd48a';ctx.save();ctx.translate(p.x,p.y+Math.sin(t*0.5+p.y)*1.2);
  ctx.fillStyle='rgba(0,40,90,.2)';ctx.beginPath();ctx.ellipse(4,6,r,r,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,r,a+0.3,a-0.3+Math.PI*2);ctx.closePath();ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.15)';ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,r*0.8,a+0.3,a-0.3+Math.PI*2);ctx.closePath();ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.3)';ctx.lineWidth=1;for(let k=1;k<10;k++){const aa=a+0.3+k*(Math.PI*2-0.6)/10;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(aa)*r*0.9,Math.sin(aa)*r*0.9);ctx.stroke();}
  if(p.f){const s=r/34;for(let ring=0;ring<2;ring++)for(let k=0;k<8;k++){const aa=k/8*Math.PI*2+ring*0.4,d=(ring?6:10)*s,l=(ring?7:11)*s;ctx.fillStyle=ring?'#ffd3e6':'#ff7eb6';ctx.beginPath();ctx.ellipse(Math.cos(aa)*d,Math.sin(aa)*d,l,l*0.45,aa,0,Math.PI*2);ctx.fill();}ctx.fillStyle='#ffd24a';ctx.beginPath();ctx.arc(0,0,4*s,0,Math.PI*2);ctx.fill();}
  ctx.restore();}
 ripple(x,y,big){for(let i=0;i<(big?3:1);i++)this.ripples.push({x,y,r:2+i*14,l:1});}
 draw(t){const ctx=this.ctx,W=this.W,H=this.H,sp=this.mode==='splash';ctx.clearRect(0,0,W,H);
  if(sp){ctx.fillStyle='#f4efe6';ctx.fillRect(0,0,W,H);ctx.fillStyle='#c9ebf6';ctx.fill(this.rim);ctx.save();ctx.clip(this.shape);}else ctx.save();
  ctx.fillStyle=sp?'#3aa7dd':'#12b5ea';ctx.fillRect(0,0,W,H);ctx.fillStyle=sp?'#2687c8':'#0b8fd6';ctx.fill(this.deep);
  if(window.d3&&d3.Delaunay){const c=this.cell,pts=this.seeds.map(s=>[s.x+s.a*Math.sin(t*0.45+s.p),s.y+s.a*Math.cos(t*0.38+s.p*1.3)]);const v=d3.Delaunay.from(pts).voronoi([-c,-c,W+c,H+c]);ctx.lineJoin='round';ctx.beginPath();v.render(ctx);ctx.strokeStyle='rgba(160,240,255,.32)';ctx.lineWidth=this.o.size?3:5;ctx.stroke();ctx.strokeStyle='rgba(255,255,255,.46)';ctx.lineWidth=1.3;ctx.stroke();}
  this.fish.forEach(f=>this.koi(f,t,true));this.fish.forEach(f=>this.koi(f,t,false));
  for(let i=this.ripples.length-1;i>=0;i--){const r=this.ripples[i];r.r+=0.9;r.l-=0.011;if(r.l<=0){this.ripples.splice(i,1);continue;}ctx.strokeStyle='rgba(255,255,255,'+(r.l*0.8)+')';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(r.x,r.y,r.r,r.r*0.6,0,0,Math.PI*2);ctx.stroke();}
  ctx.restore();this.pads.forEach(p=>this.pad(p,t));}
}
const bgPond=new Pond($('#bg'),{mode:'splash',fish:[
 {k:0,fa:0.7,fb:0.68,fc:0.06,p:0,w:12,v:30},{k:1,fa:0.76,fb:0.74,fc:-0.05,p:1.7,w:11,v:26},{k:2,fa:0.55,fb:0.55,fc:0.05,p:3.2,w:10,v:32},
 {k:4,fa:0.82,fb:0.8,fc:0.02,p:4.5,w:12,v:24,dir:-1},{k:6,fa:0.48,fb:0.46,fc:-0.06,p:5.6,w:9,v:30,dir:-1},{k:5,fa:0.65,fb:0.62,fc:0.04,p:2.5,w:11,v:27,dir:-1}]});
const ponds=[bgPond];
function mini(cv){const p=new Pond(cv,{size:120,fish:[{k:0,fa:0.42,fb:0.42,p:0,w:8.5,v:34}]});ponds.push(p);return p;}
const avHi=mini($('#avHi')),avPro=mini($('#avPro'));
let rafT0=performance.now();
function loop(now){const t=(now-rafT0)/1000;ponds.forEach(p=>{if(p===bgPond||p.cv.offsetParent)p.draw(t);});requestAnimationFrame(loop);}
requestAnimationFrame(loop);
addEventListener('resize',()=>bgPond.resize());
document.addEventListener('pointerdown',e=>{if(e.target.closest('.card,button,.btn,.chip,.gl,#tabs,#sheet,.act,select,a'))return;bgPond.ripple(e.clientX,e.clientY);plip(0.5);});
