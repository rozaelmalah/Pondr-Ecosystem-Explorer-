/* Pondr · Synthesized pond sounds (Web Audio) and the sound on/off setting. */
"use strict";
/* ---------- sound ---------- */
const SOUNDS={fountain:'Bubbling fountain',fairy:'Fairy fountain',crystal:'Crystal cave',zen:'Zen garden fountain'};
const SOUND_DESC={fountain:'Lively garden fountain, lots of little bubbles',fairy:'Bubbles with soft magical chimes',crystal:'Echoing droplets in a quiet cave pool',zen:'Calm fountain, bamboo knocks, wind chimes'};
let AC=null,out=null,echo=null,nb=null,sNodes=[],sTimers=[],soundOn=false,curStyle=null,unlockEl=null;
function silentWavURL(){const sr=8000,n=sr,b=new ArrayBuffer(44+n*2),v=new DataView(b),w=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i));};
 w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
 return URL.createObjectURL(new Blob([b],{type:'audio/wav'}));}
function unlockIOS(){try{if(navigator.audioSession)navigator.audioSession.type='playback';}catch(e){}
 try{if(!unlockEl){unlockEl=new Audio(silentWavURL());unlockEl.loop=true;unlockEl.setAttribute('playsinline','');}unlockEl.play().catch(()=>{});}catch(e){}}
function initAudio(){if(AC)return true;try{AC=new(window.AudioContext||window.webkitAudioContext)();
 const comp=AC.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=3;const mk=AC.createGain();mk.gain.value=0.7;comp.connect(mk).connect(AC.destination);
 out=AC.createGain();out.gain.value=1;out.connect(comp);
 const d=AC.createDelay(1.5),fb=AC.createGain(),lp=AC.createBiquadFilter();d.delayTime.value=0.31;fb.gain.value=0.42;lp.type='lowpass';lp.frequency.value=2800;echo=AC.createGain();echo.connect(d);d.connect(lp).connect(fb).connect(d);lp.connect(out);echo.connect(out);
 const len=AC.sampleRate*2;nb=AC.createBuffer(1,len,AC.sampleRate);const dd=nb.getChannelData(0);for(let i=0;i<len;i++)dd[i]=Math.random()*2-1;return true;}catch(e){AC=null;return false;}}
function bubble(f0,dur,g,dest){if(!AC)return;const t=AC.currentTime,o=AC.createOscillator(),e=AC.createGain();o.type='sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f0*(2+Math.random()),t+dur);e.gain.setValueAtTime(0.0001,t);e.gain.exponentialRampToValueAtTime(g,t+0.004);e.gain.exponentialRampToValueAtTime(0.0001,t+dur);o.connect(e).connect(dest||out);o.start(t);o.stop(t+dur+0.03);}
function chime(f,g,dl){if(!AC)return;const t=AC.currentTime+(dl||0);[[1,1],[2.76,0.35],[5.4,0.12]].forEach(([m,a])=>{const o=AC.createOscillator(),e=AC.createGain();o.type='sine';o.frequency.value=f*m;e.gain.setValueAtTime(0.0001,t);e.gain.exponentialRampToValueAtTime(g*a,t+0.006);e.gain.exponentialRampToValueAtTime(0.0001,t+1.6/m+0.3);o.connect(e).connect(echo);o.start(t);o.stop(t+2.2);});}
function knock(){if(!AC)return;const t=AC.currentTime;[0,0.14].forEach((dl,i)=>{const o=AC.createOscillator(),e=AC.createGain();o.type='triangle';o.frequency.setValueAtTime(i?240:190,t+dl);o.frequency.exponentialRampToValueAtTime(120,t+dl+0.12);e.gain.setValueAtTime(0.0001,t+dl);e.gain.exponentialRampToValueAtTime(i?0.18:0.35,t+dl+0.004);e.gain.exponentialRampToValueAtTime(0.0001,t+dl+0.16);o.connect(e).connect(echo);o.start(t+dl);o.stop(t+dl+0.2);});}
function bed(type,freq,q,gain){const s=AC.createBufferSource();s.buffer=nb;s.loop=true;const f=AC.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=q;const g=AC.createGain();g.gain.value=gain;s.connect(f).connect(g).connect(out);s.start();sNodes.push(s);}
function every(a,b,fn){const loop=()=>{fn();sTimers.push(setTimeout(loop,a+Math.random()*(b-a)));};loop();}
const RND=Math.random,PENTA=[523.3,587.3,659.3,784,880,1046.5,1174.7,1318.5,1568,1760];
const STY={
 fountain:()=>{bed('bandpass',1500,0.6,0.12);bed('lowpass',600,0.5,0.05);every(15,55,()=>bubble(400+RND()*1800,0.02+RND()*0.05,0.06+RND()*0.09));},
 fairy:()=>{bed('bandpass',1700,0.6,0.08);every(25,80,()=>bubble(600+RND()*1800,0.02+RND()*0.04,0.05+RND()*0.07));
  every(1400,3200,()=>{const n=2+Math.floor(RND()*3),s=Math.floor(RND()*5);for(let i=0;i<n;i++)chime(PENTA[s+i*2>9?9:s+i*2],0.07,i*0.11);});},
 crystal:()=>{bed('lowpass',500,0.5,0.06);every(500,1600,()=>{bubble(700+RND()*1100,0.1+RND()*0.06,0.32,echo);if(RND()<0.35)setTimeout(()=>bubble(1400+RND()*700,0.06,0.12,echo),140);});
  every(4000,8000,()=>chime(PENTA[5+Math.floor(RND()*5)],0.04));},
 zen:()=>{bed('bandpass',1100,0.5,0.1);bed('lowpass',500,0.5,0.05);every(40,140,()=>bubble(350+RND()*1200,0.03+RND()*0.05,0.05+RND()*0.07));
  every(7000,12000,knock);every(4000,9000,()=>{for(let i=0;i<3;i++)chime(PENTA[4+Math.floor(RND()*6)],0.05,i*(0.15+RND()*0.2));});}};
function stopBed(){sNodes.forEach(n=>{try{n.stop()}catch(e){}});sNodes=[];sTimers.forEach(clearTimeout);sTimers=[];curStyle=null;}
function startBed(style){stopBed();if(!AC)return;(STY[style]||STY.fountain)();curStyle=style;}
function plip(vol){if(AC&&soundOn)bubble(600+Math.random()*500,0.1,0.3*(vol||1));}
function soundStyle(){try{const s=ST().prof.soundStyle;return SOUNDS[s]?s:'fountain';}catch(e){return 'fountain';}}
function soundPref(){try{return localStorage.getItem('pondr.sound');}catch(e){return null;}}
function saveSoundPref(on){try{localStorage.setItem('pondr.sound',on?'1':'0');}catch(e){}}
function setSound(on){soundOn=on;if(on){unlockIOS();if(initAudio()){const r=AC.resume();if(r&&r.catch)r.catch(()=>{});if(curStyle!==soundStyle())startBed(soundStyle());}}else{stopBed();if(AC)AC.suspend();if(unlockEl)try{unlockEl.pause()}catch(e){}}
 const f=document.getElementById('sndFab');if(f){f.classList.toggle('off',!on);f.innerHTML='<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/>'+(on?'<path d="M16 9a4 4 0 010 6M19 6a8 8 0 010 12"/>':'<path d="M17 9l5 6M22 9l-5 6"/>')+'</svg>';f.setAttribute('aria-label',on?'Turn water sound off':'Turn water sound on');}
 const v=document.getElementById('pSoundV');if(v)v.textContent=(on?'':'Off · ')+SOUNDS[soundStyle()]+' ›';}
