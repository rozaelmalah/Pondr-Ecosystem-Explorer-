/* Pondr · The two ponds (healthtech, smart city) and the app state. */
"use strict";
/* ---------- data & state ---------- */
/* Two domains share one app. Each has its own entry link (/ = healthtech, /#city = smart city, energy & infrastructure),
   its own company file and labels. Users belong to one domain and never see the other. */
const DOMAINS={
 health:{key:'health',file:'/data/companies.json',name:'Healthtech',
  tag:'Fish out your next healthtech partner.',count:'~1,300 Israeli healthtech startups',phrase:'Israeli healthtech startups',
  src:'🙏 Data comes from <a href="https://github.com/mluggy/techmap" target="_blank" rel="noopener" style="color:inherit;font-weight:500">techmap</a> by <a href="https://github.com/mluggy" target="_blank" rel="noopener" style="color:inherit;font-weight:500">Michael Lugassy</a>, an open map of Israeli tech companies. It made Pondr possible. Thank you, Michael!',
  ab1:'Pondr turns a 1,367-row spreadsheet of Israeli healthtech companies into a swipe game for an Innovation Center’s open-innovation scouting. Each startup is a koi: catch it, release it, or mark it as a maybe for later.',
  ab2:'<b style="font-weight:500">What it achieves:</b> first-round screening in hours instead of days, AI-tagged clinical areas on every company, the murky "unclear" ones fixed along the way, and a committee-ready shortlist in Excel.',
  teamHint:'e.g. your hospital, HMO or unit',
  TYPES:['Digital/Software','Physical/Hardware','Nutrition/Supplements/Wellness Products','Cosmetics/Aesthetics','Hospital/Clinical Services','CRO/Lab Research Services','Fitness/Wellness Services','Unclear - review'],
  TYPE_LABEL:{'Digital/Software':'Digital & Software','Physical/Hardware':'Medical Devices','Nutrition/Supplements/Wellness Products':'Nutrition & Wellness','Cosmetics/Aesthetics':'Cosmetics','Hospital/Clinical Services':'Clinical Services','CRO/Lab Research Services':'Labs & Research','Fitness/Wellness Services':'Fitness','Unclear - review':'Unclear'},
  TYPE_COL:{'Digital/Software':['#e7e0ff','#4a1fa8'],'Physical/Hardware':['#d8f3ff','#0b4f86'],'Nutrition/Supplements/Wellness Products':['#dcf7e6','#11663a'],'Cosmetics/Aesthetics':['#ffe0ef','#9a2458'],'Hospital/Clinical Services':['#fff1c7','#7a5600'],'CRO/Lab Research Services':['#e3eef7','#2f5272'],'Fitness/Wellness Services':['#dcf7e6','#11663a'],'Unclear - review':['#fff1c7','#7a5600']},
  AREAS:['Mental health',"Women's & maternal",'Oncology','Aging & longevity','Pediatrics','Cardiology','Neurology','Diagnostics & imaging','Diabetes & metabolic','Respiratory','Orthopedics & rehab','Ophthalmology','Dental','Dermatology','Surgery','General/multi-area'],
  SERVES:['Patients/Consumers','Clinicians','Hospitals & Clinics','Health payers/HMOs','Pharma/Biotech','Labs & Researchers','Other'],
  catLabel:'Category',areaLabel:'Clinical area',unclear:'Unclear - review',unclearLabel:'Unclear fish fixed',defArea:'General/multi-area',
  demoWaters:[0,1,2,8],
  DEMO_IDS:['513048405','513147421','513308247','513445577','514002658','514097450','514103613','514105923','514246677','514469295','514654904','514804343','514842400','515096956','515105112','515166817','515811206','515816247','515853505','515901486','516060787','516147345','516398575','516466661','516492592','516648169','516720331','516838869','516852985','517031597'],
  DEMO_NOTES:{'513048405':'Strong fit for the CDS track, ask for a pilot deck','514246677':'Met them at a conference, very responsive team','515853505':'Check the regulatory status before committee'},
  tour2:['Fix the murky water','Unclear startups come with an AI-suggested category. One tap moves them. You can also correct details and add notes to any card.','Unclear','Digital'],
  tour3:['Pick your waters','Choose broad categories like AI-Native or Medical Devices, then narrow by clinical area if you want.',['AI-Native','Digital','Devices','Nutrition','Mental Health','Oncology']]},
 city:{key:'city',file:'/data/city.json',name:'Smart City, Energy & Infrastructure',
  tag:'Fish out your next Smart City, Energy & Infrastructure partner.',count:'~490 Israeli startups',phrase:'Israeli smart city, energy and infrastructure startups',
  src:'🙏 Data comes from <a href="https://github.com/mluggy/techmap" target="_blank" rel="noopener" style="color:inherit;font-weight:500">techmap</a> by <a href="https://github.com/mluggy" target="_blank" rel="noopener" style="color:inherit;font-weight:500">Michael Lugassy</a>, an open map of Israeli tech companies, plus 99 companies from <a href="https://github.com/tensorspace-ai/startup-db" target="_blank" rel="noopener" style="color:inherit;font-weight:500">startup-db</a>. They made this pond possible. Thank you!',
  ab1:'Pondr turns a list of ~490 Israeli smart city, energy and infrastructure startups into a swipe game for open-innovation scouting. Each startup is a koi: catch it, release it, or mark it as a maybe for later.',
  ab2:'<b style="font-weight:500">What it achieves:</b> first-round screening in hours instead of days, AI tags on every company (who it serves, hardware or software, AI-based), and a committee-ready shortlist in Excel.',
  teamHint:'e.g. your city, utility or unit',
  TYPES:['Energy','Infrastructure','Smart city','Borderline'],
  TYPE_LABEL:{'Energy':'Energy','Infrastructure':'Infrastructure','Smart city':'Smart City','Borderline':'Borderline'},
  TYPE_COL:{'Energy':['#fff1c7','#7a5600'],'Infrastructure':['#d8f3ff','#0b4f86'],'Smart city':['#e7e0ff','#4a1fa8'],'Borderline':['#e3eef7','#2f5272']},
  AREAS:['Solar','Energy storage & batteries','Grid & energy management','Hydrogen & clean fuels','EV charging & e-mobility','Carbon capture & energy from waste','Wind & other renewables','Water','Construction & building materials','Inspection & monitoring','Transport infrastructure','Utilities & pipelines','Mobility & traffic','Parking','Smart buildings','Waste & cleanliness','City services & gov-tech','Public safety & emergency','Lighting & city connectivity','Energy','Infrastructure','Smart city'],
  SERVES:['Municipalities & cities','Utilities & grid','Industry','Buildings & real estate','Homes & consumers','Transport & mobility','Agriculture'],
  catLabel:'Group',areaLabel:'Subcategory',unclear:'Borderline',unclearLabel:'Borderline fish sorted',defArea:'Smart city',
  demoWaters:[0,1,2,3],
  DEMO_IDS:['515717890','514620186','514405893','514020015','514141399','515109643','uc68','uc51','uc73','uc13','514820117','515769099','514844299','514170265','513865329','514144237','514878792','515645919','515441541','516071313','uc86','514739325','uc84','515027282','516034915','516817434','uc81','uc99','513940148','514720374'],
  DEMO_NOTES:{'515717890':'Great fit for the traffic-light pilot, ask for references','515109643':'Ask the water utility whether they already use it','uc13':'Check cost per km before committee'},
  tour2:['Fix what looks off','Spotted a wrong group, subcategory or description? Fix it or suggest a fix in one tap, and add notes to any card.','Borderline','Energy'],
  tour3:['Pick your waters','Choose groups like AI-Native or Energy, then narrow by subcategory if you want.',['AI-Native','Energy','Smart City','Infra','Water','Solar']]}};
let DOMAIN='health',DOM=DOMAINS.health;
let TYPES,TYPE_LABEL,TYPE_COL,AREAS,SERVES,MACROS,DEMO_IDS;
const TC=s=>String(s||'').replace(/(^|[\s\/\-])([a-z])/g,(m,p,c)=>p+c.toUpperCase());
function setDomainVars(d){DOMAIN=DOMAINS[d]?d:'health';DOM=DOMAINS[DOMAIN];
 ({TYPES,TYPE_LABEL,TYPE_COL,AREAS,SERVES,DEMO_IDS}=DOM);
 MACROS=[{n:'AI-Native',f:c=>c.ai},...TYPES.map(t=>({n:TYPE_LABEL[t],f:c=>c.t===t}))];
 try{S.dem.prof.waters=DOM.demoWaters.slice();DEMO_TEAM_REC=null;}catch(e){/* first call runs before S exists */}
 const t=document.getElementById('wTag');if(t){t.textContent=DOM.tag;document.getElementById('wCount').textContent=DOM.count;t.style.fontSize=DOM.tag.length>45?'22px':'25px';t.style.maxWidth=DOM.tag.length>45?'330px':'300px';document.getElementById('ab1').textContent=DOM.ab1;document.getElementById('ab2').innerHTML=DOM.ab2;const _src=document.getElementById('abSrc');if(_src&&DOM.src)_src.innerHTML=DOM.src;}}
let loadedDomain=null;
async function loadDomain(d){setDomainVars(d);rememberDomain(DOMAIN);if(loadedDomain===DOMAIN)return;
 const res=await fetch(DOM.file);if(!res.ok)throw new Error('data '+res.status);S.base=await res.json();loadedDomain=DOMAIN;setExtra(S.extraRaw||[]);}
/* owner can open either pond; everyone else always gets the pond of their account */
async function switchDomain(d){if(d===DOMAIN&&loadedDomain===d)return;S.catchF=-1;await loadDomain(d);
 try{history.replaceState(null,'',location.pathname+(d==='city'?'#city':''));}catch(e){}}
const MAXV=()=>DOMAIN==='city'?3:2;
function rememberDomain(d){try{localStorage.setItem('pondr.domain',d);}catch(e){}}
function savedDomain(){try{return localStorage.getItem('pondr.domain');}catch(e){return null;}}
/* entry link decides: #city / #city-demo = city, #demo / #health = healthtech; a plain link keeps the last pond used on this device */
function domainFromLink(){const h=location.hash;if(/^#city/.test(h))return 'city';if(h==='#demo'||h==='#health')return 'health';return null;}
setDomainVars(domainFromLink()||savedDomain()||'health');
const S={all:[],base:[],by:{},myTeam:null,invites:[],sugg:[],sent:[],openSugg:0,demo:false,owner:null,db:null,dl:null,local:false,own:{rec:{},prof:{koi:0,waters:[0,1],areas:[],onboarded:false,sound:true}},dem:{rec:{},prof:{koi:6,waters:DOM.demoWaters.slice(),areas:[],onboarded:true,sound:true}},deck:[],pos:0,hist:[],shownAt:0,catchTab:'c',catchF:-1,ready:false,me:null,member:null,members:[],team:{},edits:{},editsBy:{},catchMode:'mine'};
const ST=()=>S.demo?S.dem:S.own;
const rec=id=>ST().rec[id]||{};
const eff=c=>{const e=S.demo?rec(c.id).edit:S.edits[c.id];return e?Object.assign({},c,e):c;};
const pool=()=>S.demo?DEMO_IDS.map(i=>S.by[i]).filter(Boolean):S.all;
function inWaters(c,p){const e=eff(c);const m=p.waters.length?p.waters.some(i=>MACROS[i]&&MACROS[i].f(e)):true;return m&&(!p.areas.length||p.areas.includes(e.a));}
