/* Pondr · Users and teams: demo teammates, added companies, notifications, Your team. */
"use strict";
/* ---------- V2.1: users, teams, suggestions, admin, shortlist ---------- */
const ROZA_EMAIL='rozaminov3@gmail.com';
const INS='font-family:inherit;font-size:16px;border:2px solid #cfe3f2;border-radius:14px;padding:11px';
const ERRS='color:#c0392b;font-size:14px;min-height:18px';
const GHOST='color:var(--navy);border-color:#cfe3f2';
const isOwner=()=>!!(S.member&&S.member.role==='owner');
const canEdit=()=>S.demo||isOwner()||!!(S.myTeam&&S.myTeam.is_data_owner);
const isCreator=()=>S.demo||!!(S.myTeam&&S.myTeam.creator===S.me);
const lockedDemo=()=>{if(!S.demo)return false;toast('Demo pond: nothing is saved here');return true;};
function rpcErr(e){return (e&&e.message||'Something went wrong').replace(/^.*?ERROR:\s*/,'');}
function liSlug(s){s=(s||'').trim();const m=s.match(/linkedin\.com\/company\/([^\/?#]+)/i);return m?decodeURIComponent(m[1]):s.replace(/^@/,'');}
function fmtDay(t){try{return new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'short'});}catch(e){return '';}}

/* demo team: sample teammates so portfolio visitors see the full product */
const DEMO_MATES=[{email:'maya@demo',name:'Maya',koi:2},{email:'avi@demo',name:'Avi',koi:4},{email:'dana@demo',name:'Dana',koi:5}];
let DEMO_TEAM_REC=null;
function demoTeamRec(){if(DEMO_TEAM_REC)return DEMO_TEAM_REC;const T={};
 DEMO_MATES.forEach((m,mi)=>{const r={};DEMO_IDS.forEach((id,i)=>{const k=(i*7+mi*5+mi*i)%13;const d=k<2?'c':k<4?'k':k<9?'r':null;if(d)r[id]={d,ts:Date.now()-(i+mi)*36e5};});T[m.email]=r;});
 Object.entries(DOM.DEMO_NOTES).forEach(([id,n],i)=>{const m=DEMO_MATES[i%3].email;T[m][id]=Object.assign({d:'c'},T[m][id],{d:'c',note:n});});
 return DEMO_TEAM_REC=T;}
const MEM=()=>S.demo?[{email:'you@demo',name:'You',koi:S.dem.prof.koi||0}].concat(DEMO_MATES):S.members;
const TEAMR=()=>S.demo?Object.assign({'you@demo':S.dem.rec},demoTeamRec()):S.team;
const ME=()=>S.demo?'you@demo':S.me;

/* extra companies added through approved suggestions */
function toCompany(x,i){return{id:x.company_id,o:1e6+i,n:x.n,t:x.t||DOM.unclear,a:x.a||DOM.defArea,d:x.d||'',v:x.v||[],w:x.w||'',l:x.l||'',c:x.c||'',s:x.s||'',ai:x.ai?1:0,st:null,sr:null,x:1};}
function setExtra(list){S.extraRaw=list||[];S.all=S.base.concat(S.extraRaw.filter(x=>(x.domain||'health')===DOMAIN).map(toCompany));S.by={};S.all.forEach(c=>S.by[c.id]=c);}

/* notification dot on the Profile tab */
function unseenReplies(){return (S.sugg||[]).filter(g=>g.status!=='open'&&!g.seen_reply).length;}
function updateDots(){const n=S.demo||!S.me?0:(S.invites||[]).length+unseenReplies()+(isOwner()?S.openSugg||0:0);
 const b=document.querySelector('#tabs button[data-t="profile"]');if(b)b.classList.toggle('dot',n>0);}

async function loadSocial(){if(S.demo||!sb||!S.me)return;
 const tid=S.member&&S.member.team_id;
 const qs=[sb.from('invites').select('id,team_id,invited_by,created_at,teams(name,creator)').eq('email',S.me).eq('status','pending'),
  sb.from('suggestions').select('*').eq('email',S.me).order('created_at',{ascending:false}),
  tid?sb.from('teams').select('*').eq('id',tid).maybeSingle():Promise.resolve({data:null}),
  tid?sb.from('invites').select('id,email,created_at').eq('team_id',tid).eq('status','pending'):Promise.resolve({data:[]}),
  isOwner()?sb.from('suggestions').select('id',{count:'exact',head:true}).eq('status','open'):Promise.resolve({count:0})];
 const [inv,sg,tm,sent,open]=await Promise.all(qs);
 S.invites=(inv.data||[]);S.sugg=sg.data||[];S.myTeam=tm.data||null;S.sent=sent.data||[];S.openSugg=open.count||0;updateDots();}

/* ---------- your team ---------- */
function memRow(m,opts){return '<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid #e3eef7"><span class="sw" style="width:26px;height:26px;flex:none;background:'+KOI[m.koi||0].sw+'"></span><div style="flex:1;min-width:0"><div style="font-weight:500">'+esc(memberName(m))+(m.email===ME()&&memberName(m)!=='You'?' <span class="muted">· you</span>':'')+(opts.creator===m.email?' <span class="bdg" style="background:#e6f6fd;color:#0b4f86">Creator</span>':'')+'</div><div class="muted" style="overflow:hidden;text-overflow:ellipsis">'+esc(m.email)+'</div></div>'+(opts.canRemove&&m.email!==ME()?'<button class="tool" data-rm="'+esc(m.email)+'">Remove</button>':'')+'</div>';}
function inviteMail(email){const team=S.demo?'Demo Innovation Team':(S.myTeam&&S.myTeam.name)||'my team';const from=memberName(S.member)||'A colleague';
 const body='Hi,\n\n'+from+' invited you to join "'+team+'" on Pondr, a swipe tool for screening '+DOM.phrase+' as a team.\n\n1. Open '+pondURL()+'\n2. Tap "Get started" and create an account with this email: '+email+'\n3. Go to Profile → Your team and accept the invite.\n\nSee you in the pond!';
 return 'mailto:'+encodeURIComponent(email)+'?subject='+encodeURIComponent('Join '+team+' on Pondr')+'&body='+encodeURIComponent(body);}
function openTeam(){
 if(!S.demo&&!(S.member&&S.member.team_id)){openNoTeam();return;}
 const T=S.demo?{name:'Demo Innovation Team',creator:'you@demo',share_token:'demo',share_notes:true,is_data_owner:false}:S.myTeam||{name:'Your team'};
 const others=(S.invites||[]);
 const mates=MEM();const creatorRec=mates.find(m=>m.email===T.creator);
 const shareURL=T.share_token?location.origin+'/#list='+T.share_token:'';
 openSheet('<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><h3 style="margin:0">'+esc(T.name)+'</h3>'+(isCreator()?'<button class="tool" id="tmRen">Rename</button>':'')+'</div>'+
  '<div class="muted">'+mates.length+(mates.length===1?' person':' people')+(T.is_data_owner?' · this team owns the company data':'')+'. Everyone in the team sees each other’s picks and notes.</div>'+
  others.map(i=>'<div class="sug"><div><b style="font-weight:500">'+esc(i.invited_by)+'</b> invited you to <b style="font-weight:500">'+esc(i.teams&&i.teams.name||'a team')+'</b>. You’re already in '+esc(T.name)+', and Pondr allows one team per person. To switch, contact '+(creatorRec?esc(memberName(creatorRec))+' ('+esc(creatorRec.email)+')':'your team creator')+' or Roza ('+ROZA_EMAIL+').</div><button class="tool" data-dis="'+i.id+'" style="align-self:flex-start">Dismiss</button></div>').join('')+
  mates.map(m=>memRow(m,{creator:T.creator,canRemove:isCreator()})).join('')+
  '<div style="font-size:15px;font-weight:500;margin-top:8px">Invite someone</div><div class="muted">Anyone with an email. If they already use Pondr, they’ll see your invite in the app. If not, you’ll send them an email with the link.</div>'+
  '<input id="tmE" type="email" placeholder="their.email@company.com" style="'+INS+'"><div id="tmErr" style="'+ERRS+'"></div><div id="tmOut"></div><button class="btn" id="tmInv">Invite</button>'+
  ((S.demo?[{id:'d1',email:'noa@hospital.org'}]:S.sent||[]).map(i=>'<div style="display:flex;justify-content:space-between;align-items:center;font-size:14px"><span>'+esc(i.email)+' <span class="muted">· invited, waiting</span></span><button class="tool" data-cx="'+i.id+'">Cancel</button></div>').join(''))+
  '<div style="font-size:15px;font-weight:500;margin-top:8px">Shortlist link</div><div class="muted">A read-only page of the team’s catches and maybes. Anyone with the link can open it, no account needed.</div>'+
  '<label style="display:flex;gap:8px;align-items:center;font-size:15px"><input type="checkbox" id="shOn"'+(T.share_token?' checked':'')+'> Link is on</label>'+
  (T.share_token?'<label style="display:flex;gap:8px;align-items:center;font-size:15px"><input type="checkbox" id="shNotes"'+(T.share_notes?' checked':'')+'> Show our notes on the page</label><div style="display:flex;gap:8px"><button class="btn sm" id="shCopy">Copy link</button><button class="btn sm ghost" style="'+GHOST+'" id="shOpen">Open it</button></div>':'')+
  '<button class="tool" id="tmLeave" style="align-self:flex-start;margin-top:10px;color:#c0392b">Leave the team</button><button class="btn ghost" style="'+GHOST+'" onclick="closeSheet()">Done</button>');
 $$('[data-dis]').forEach(b=>b.onclick=async()=>{const {error}=await sb.rpc('respond_invite',{p_id:b.dataset.dis,p_accept:false});if(error)toast(rpcErr(error));await loadSocial();openTeam();});
 $$('[data-rm]').forEach(b=>b.onclick=async()=>{if(lockedDemo())return;const e=b.dataset.rm;if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Tap to confirm';return;}
  const {error}=await sb.rpc('remove_member',{p_email:e});if(error){toast(rpcErr(error));return;}await loadTeam();await loadSocial();toast('Removed from the team');openTeam();});
 $$('[data-cx]').forEach(b=>b.onclick=async()=>{if(lockedDemo())return;const {error}=await sb.rpc('cancel_invite',{p_id:b.dataset.cx});if(error)toast(rpcErr(error));await loadSocial();openTeam();});
 if($('#tmRen'))$('#tmRen').onclick=()=>{if(lockedDemo())return;openSheet('<h3>Team name</h3><input id="rnI" value="'+esc(T.name)+'" style="'+INS+'"><div id="rnErr" style="'+ERRS+'"></div><div style="display:flex;gap:8px"><button class="btn" id="rnOk" style="flex:1">Save</button><button class="btn ghost" style="'+GHOST+'" id="rnX">Back</button></div>');
  $('#rnX').onclick=openTeam;$('#rnOk').onclick=async()=>{const {error}=await sb.rpc('rename_team',{p_name:$('#rnI').value});if(error){$('#rnErr').textContent=rpcErr(error);return;}await loadSocial();openTeam();renderProfile();};};
 $('#tmE').oninput=()=>{$('#tmErr').textContent='';};
 $('#tmInv').onclick=async()=>{const e=$('#tmE').value.trim().toLowerCase();if(!/^\S+@\S+\.\S+$/.test(e)){$('#tmErr').textContent='Enter a valid email';return;}
  let st;if(S.demo)st='not_user';else{$('#tmInv').textContent='Inviting…';const {data,error}=await sb.rpc('invite_member',{p_email:e});$('#tmInv').textContent='Invite';if(error){$('#tmErr').textContent=rpcErr(error);return;}st=data;}
  const mail='<a class="btn sm" style="text-decoration:none;align-self:flex-start" href="'+esc(inviteMail(e))+'">'+(st==='not_user'?'Write the invite email':'Also send an email')+'</a>';
  const msg={invited:'Invite sent. '+esc(e)+' will see it in Pondr (Profile → Your team).',
   not_user:esc(e)+' isn’t on Pondr yet. The invite is saved; when they sign up with this email they’ll see it. Send them the link now:',
   in_other_team:esc(e)+' is already in another team. They’ll see your invite with a note to contact their team creator or Roza.',
   already_member:esc(e)+' is already in your team.',other_domain:esc(e)+' uses Pondr for another field, so they can’t join this team. Questions? Write to Roza ('+ROZA_EMAIL+').',already_invited:'You already invited '+esc(e)+'. They haven’t answered yet.'}[st]||'Done';
  $('#tmOut').innerHTML='<div class="sug" style="background:#eef7fd;color:#0b3d6b"><div>'+msg+'</div>'+(st==='invited'||st==='not_user'?mail:'')+'</div>';
  if(S.demo)$('#tmOut').insertAdjacentHTML('beforeend','<div class="muted">Demo pond: nothing is saved.</div>');
  if(!S.demo){await loadSocial();}$('#tmE').value='';};
 $('#shOn').onchange=async()=>{if(lockedDemo()){$('#shOn').checked=true;return;}const {error}=await sb.rpc('set_share',{p_on:$('#shOn').checked,p_notes:!!($('#shNotes')&&$('#shNotes').checked)});if(error)toast(rpcErr(error));await loadSocial();openTeam();};
 if($('#shNotes'))$('#shNotes').onchange=async()=>{if(lockedDemo()){$('#shNotes').checked=true;return;}const {error}=await sb.rpc('set_share',{p_on:true,p_notes:$('#shNotes').checked});if(error)toast(rpcErr(error));await loadSocial();};
 if($('#shCopy'))$('#shCopy').onclick=async()=>{try{await navigator.clipboard.writeText(shareURL);toast('Link copied');}catch(e){toast(shareURL);}};
 if($('#shOpen'))$('#shOpen').onclick=()=>{closeSheet();openShortlist(T.share_token);};
 $('#tmLeave').onclick=()=>{if(lockedDemo())return;const next=mates.filter(m=>m.email!==S.me).sort((a,b)=>Date.parse(a.team_joined_at||a.created_at)-Date.parse(b.team_joined_at||b.created_at))[0];
  openSheet('<h3>Leave '+esc(T.name)+'?</h3><div style="font-size:15px;line-height:1.5">You keep all your picks and notes. The team stops seeing them, and you stop seeing theirs.'+(T.creator===S.me&&next?' '+esc(memberName(next))+' becomes the team creator.':'')+'</div><div style="display:flex;gap:8px"><button class="btn" id="lvOk" style="flex:1;background:#c0392b;border-color:#c0392b">Leave team</button><button class="btn ghost" style="'+GHOST+'" id="lvX">Stay</button></div>');
  $('#lvX').onclick=openTeam;$('#lvOk').onclick=async()=>{const {error}=await sb.rpc('leave_team');if(error){toast(rpcErr(error));return;}await loadTeam();await loadSocial();closeSheet();toast('You left the team');renderProfile();};};}

function openNoTeam(){const inv=S.invites||[];
 openSheet('<h3>Your team</h3><div class="muted">Screen startups together: teammates see each other’s picks and notes. One team per person.</div>'+
  (inv.length?'<div style="font-size:15px;font-weight:500">Invites for you</div>'+inv.map(i=>'<div class="sug" style="background:#eef7fd;color:#0b3d6b"><div><b style="font-weight:500">'+esc(i.invited_by)+'</b> invited you to join <b style="font-weight:500">'+esc(i.teams&&i.teams.name||'a team')+'</b>.</div><div style="display:flex;gap:8px"><button class="btn sm" data-acc="'+i.id+'">Accept</button><button class="btn sm ghost" style="'+GHOST+'" data-dec="'+i.id+'">Decline</button></div></div>').join(''):'')+
  '<div style="font-size:15px;font-weight:500;margin-top:6px">Start a team</div><div class="muted">Add a name for your innovation team, '+DOM.teamHint+'.</div><input id="ntN" placeholder="Add a name for your innovation team" style="'+INS+'"><div id="ntErr" style="'+ERRS+'"></div><button class="btn" id="ntOk">Create team</button>'+
  '<div class="muted">After you create it, invite people from here.</div><button class="btn ghost" style="'+GHOST+'" onclick="closeSheet()">Not now</button>');
 $$('[data-acc]').forEach(b=>b.onclick=()=>{const i=inv.find(x=>x.id===b.dataset.acc);
  openSheet('<h3>Join '+esc(i.teams&&i.teams.name||'the team')+'?</h3><div style="font-size:15px;line-height:1.5">Your teammates will see all your picks and notes, including the ones you made before joining. You can leave anytime; your picks stay yours.</div><div id="acErr" style="'+ERRS+'"></div><div style="display:flex;gap:8px"><button class="btn" id="acOk" style="flex:1">Join the team</button><button class="btn ghost" style="'+GHOST+'" id="acX">Back</button></div>');
  $('#acX').onclick=openNoTeam;$('#acOk').onclick=async()=>{const {error}=await sb.rpc('respond_invite',{p_id:i.id,p_accept:true});if(error){$('#acErr').textContent=/already_in_team/.test(error.message)?'You’re already in a team. Leave it first, or contact Roza ('+ROZA_EMAIL+').':/other_domain/.test(error.message)?'This team screens startups in another field, so you can’t join it. Questions? Write to Roza ('+ROZA_EMAIL+').':rpcErr(error);return;}
   await loadTeam();if(S.member&&(S.member.domain||'health')!==DOMAIN&&!isOwner()){await switchDomain(S.member.domain);await loadTeam();}await loadSocial();closeSheet();toast('Welcome to '+(S.myTeam?S.myTeam.name:'the team'));renderProfile();};});
 $$('[data-dec]').forEach(b=>b.onclick=async()=>{const {error}=await sb.rpc('respond_invite',{p_id:b.dataset.dec,p_accept:false});if(error)toast(rpcErr(error));await loadSocial();openNoTeam();});
 $('#ntN').oninput=()=>{$('#ntErr').textContent='';};
 $('#ntOk').onclick=async()=>{const {error}=await sb.rpc('create_team',{p_name:$('#ntN').value});if(error){$('#ntErr').textContent=rpcErr(error);return;}await loadTeam();await loadSocial();toast('Team created. Now invite people.');openTeam();renderProfile();};}
