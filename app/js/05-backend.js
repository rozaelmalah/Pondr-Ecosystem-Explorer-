/* Pondr · Supabase: saving swipes, notes, fixes and profile; loading the team. */
"use strict";
/* ---------- backend: Supabase ---------- */
const CFG=window.PONDR_CONFIG||{};
let sb=null;try{if(window.supabase&&/^https?:\/\//.test(CFG.url||'')&&CFG.key)sb=supabase.createClient(CFG.url,CFG.key);}catch(e){console.error(e);sb=null;}
const memberName=m=>m?(m.name||m.email.split('@')[0]):'';
function dbErr(e){console.error(e);toast('Couldn’t save, check your connection');}
const chains={};
function persistRec(id){if(S.demo||!sb||!S.me)return;const r=S.own.rec[id];
 chains[id]=(chains[id]||Promise.resolve()).then(async()=>{let q;
  if(r&&(r.d||r.note))q=await sb.from('swipes').upsert({email:S.me,company_id:id,decision:r.d||null,note:r.note||null,ms:r.ms||null,updated_at:new Date(r.ts||Date.now()).toISOString()});
  else q=await sb.from('swipes').delete().eq('email',S.me).eq('company_id',id);
  if(q.error)throw q.error;}).catch(dbErr);}
let profT=null;
function persistProf(){if(S.demo||!sb||!S.me)return;clearTimeout(profT);profT=setTimeout(async()=>{const p=S.own.prof;
 const {error}=await sb.from('members').update({koi:p.koi||0,prefs:{waters:p.waters,areas:p.areas,onboarded:!!p.onboarded,sound:p.sound!==false,soundStyle:p.soundStyle||'fountain'}}).eq('email',S.me);if(error)dbErr(error);},500);}
function setRec(id,patch){const st=ST();const r=Object.assign({},st.rec[id]||{},patch);Object.keys(r).forEach(k=>{if(r[k]==null||r[k]==='')delete r[k];});if(Object.keys(r).length)st.rec[id]=r;else delete st.rec[id];persistRec(id);}
async function saveEdit(id,ed){if(S.demo){setRec(id,{edit:ed});return;}
 if(ed)S.edits[id]=ed;else delete S.edits[id];if(!sb)return;
 const q=ed?await sb.from('company_edits').upsert({company_id:id,t:ed.t||null,a:ed.a||null,d:ed.d==null?null:ed.d,v:ed.v||null,edited_by:S.me,updated_at:new Date().toISOString()}):await sb.from('company_edits').delete().eq('company_id',id);
 if(q.error)dbErr(q.error);}
async function fetchAll(table){let all=[],from=0;for(;;){const {data,error}=await sb.from(table).select('*').range(from,from+999);if(error)throw error;all=all.concat(data);if(data.length<1000)break;from+=1000;}return all;}
async function loadTeam(){const [mem,sw,ed,ex]=await Promise.all([fetchAll('members'),fetchAll('swipes'),fetchAll('company_edits'),fetchAll('companies_extra').catch(()=>[])]);
 S.member=mem.find(x=>x.email===S.me)||null;const tid=S.member&&S.member.team_id;
 const tm=mem.filter(m=>m.email===S.me||(tid&&m.team_id===tid&&!m.blocked));
 S.members=tm.sort((a,b)=>(a.email===S.me?-1:0)-(b.email===S.me?-1:0)||memberName(a).localeCompare(memberName(b)));
 const team={};tm.forEach(m=>team[m.email]={});
 sw.forEach(r=>{if(!team[r.email])return;const o={};if(r.decision)o.d=r.decision;if(r.note)o.note=r.note;if(r.ms)o.ms=r.ms;o.ts=Date.parse(r.updated_at);team[r.email][r.company_id]=o;});
 S.own.rec=team[S.me]||{};team[S.me]=S.own.rec;S.team=team;
 setExtra(ex);
 S.edits={};S.editsBy={};ed.forEach(r=>{const e={};if(r.t)e.t=r.t;if(r.a)e.a=r.a;if(r.d!=null)e.d=r.d;if(r.v)e.v=r.v;S.edits[r.company_id]=e;S.editsBy[r.company_id]=r.edited_by;});
 if(S.member){S.own.prof.koi=S.member.koi||0;Object.assign(S.own.prof,S.member.prefs||{});}}
async function refreshTeam(){if(S.demo||!sb||!S.me)return;try{await loadTeam();await loadSocial();}catch(e){}}
