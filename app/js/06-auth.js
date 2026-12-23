/* Pondr · Sign in, sign up, passwords, and anonymous funnel counts. */
"use strict";
/* ---------- sign in ---------- */
function openLogin(msg,mode){mode=mode||'in';const up=mode==='up';const keepE=($('#lgE')||{}).value||'';
 openSheet('<h3>'+(up?'Create your pond':'Welcome back')+'</h3><div class="muted">'+(msg||(up?'Use your work email and pick a password. It\u2019s free and takes a few seconds.':'Sign in with your email and password.'))+'</div>'+
 '<input id="lgE" type="email" autocomplete="email" placeholder="name@company.com" value="'+esc(keepE)+'" style="font-family:inherit;font-size:16px;border:2px solid #cfe3f2;border-radius:14px;padding:11px">'+
 '<input id="lgP" type="password" autocomplete="'+(up?'new-password':'current-password')+'" placeholder="Password (6+ characters)" style="font-family:inherit;font-size:16px;border:2px solid #cfe3f2;border-radius:14px;padding:11px">'+
 '<div id="lgErr" style="color:#c0392b;font-size:14px;min-height:18px"></div>'+
 (up?'<button class="btn" id="lgUp">Create account</button>':'<button class="btn" id="lgIn">Sign in</button>')+
 '<button class="tool" id="lgSw" style="align-self:center">'+(up?'Already have an account? Sign in':'New here? Create an account')+'</button>'+
 (up?'':'<button class="tool" id="lgForgot" style="align-self:center">Forgot password?</button>'));
 $('#lgSw').onclick=()=>openLogin(null,up?'in':'up');
 if($('#lgForgot')) $('#lgForgot').onclick=async()=>{const e=$('#lgE').value.trim().toLowerCase();if(!/^\S+@\S+\.\S+$/.test(e)){$('#lgErr').textContent='Type your email above first';return;}
  $('#lgForgot').textContent='Sending\u2026';const {error}=await sb.auth.resetPasswordForEmail(e,{redirectTo:location.origin+'/'});$('#lgForgot').textContent='Forgot password?';
  const m=$('#lgErr');m.style.color='#0b4f86';m.textContent=error&&/rate|limit|seconds/i.test(error.message)?'Too many requests. Wait a minute and try again.':'If this email has an account, a reset link is on its way. No email within a few minutes? Ask Roza to set a temporary password for you in Pondr.';};
 const val=()=>{const e=$('#lgE').value.trim().toLowerCase(),p=$('#lgP').value;if(!/^\S+@\S+\.\S+$/.test(e)){$('#lgErr').textContent='Enter a valid email';return null;}if(p.length<6){$('#lgErr').textContent='Password needs at least 6 characters';return null;}$('#lgErr').textContent='';return{email:e,password:p};};
 ['#lgE','#lgP'].forEach(s=>$(s).oninput=()=>{$('#lgErr').textContent='';$('#lgErr').style.color='#c0392b';});
 if($('#lgIn'))$('#lgIn').onclick=async()=>{const c=val();if(!c)return;$('#lgIn').textContent='Signing in…';const {data,error}=await sb.auth.signInWithPassword(c);$('#lgIn').textContent='Sign in';
  if(error){$('#lgErr').textContent=/invalid/i.test(error.message)?'Wrong email or password. New here? Tap \u201CCreate an account\u201D below.':error.message;return;}track('signin');closeSheet();afterLogin(data.session);};
 if($('#lgUp'))$('#lgUp').onclick=async()=>{const c=val();if(!c)return;$('#lgUp').textContent='Creating…';const {data,error}=await sb.auth.signUp(c);$('#lgUp').textContent='Create account';
  if(error){$('#lgErr').textContent=/registered/i.test(error.message)?'This email already has an account. Tap \u201CSign in\u201D below.':error.message;return;}
  if(!data.session){$('#lgErr').textContent='Check your inbox to confirm your email, then sign in.';return;}track('signup');closeSheet();afterLogin(data.session);};
 setTimeout(()=>$('#lgE').focus(),100);}
async function afterLogin(session){S.me=(session.user.email||'').toLowerCase();toast('Filling your pond…');
 let st=null;try{let r=await sb.rpc('join_pondr',{p_domain:DOMAIN});if(r.error)r=await sb.rpc('join_pondr');st=r.data;}catch(e){}
 if(st==='blocked'){openSheet('<h3>Access paused</h3><div style="font-size:15px;line-height:1.5">Your access to Pondr is paused. If you think this is a mistake, write to Roza at '+ROZA_EMAIL+'.</div><button class="btn" id="soBtn">Sign out</button>');$('#soBtn').onclick=()=>{closeSheet();signOut();};return;}
 try{await loadTeam();await loadSocial();}catch(e){console.error(e);toast('Couldn’t load your pond, try again');return;}
 if(!S.member){toast('Couldn’t load your pond, try again');return;}
 const md=S.member.domain||'health';if(md!==DOMAIN&&!isOwner()){try{await switchDomain(md);}catch(e){toast('Couldn’t load your pond, try again');return;}}
 if(!S.member.name){openSheet('<h3>Welcome to the pond</h3><div class="muted">What should your teammates call you?</div><input id="nmI" placeholder="Your first name" style="font-family:inherit;font-size:16px;border:2px solid #cfe3f2;border-radius:14px;padding:11px"><div id="nmErr" style="color:#c0392b;font-size:14px;min-height:18px"></div><button class="btn" id="nmOk">Continue</button>');
  $('#nmI').oninput=()=>{$('#nmErr').textContent='';};
  $('#nmOk').onclick=async()=>{const n=$('#nmI').value.trim();if(!n){$('#nmErr').textContent='Enter your name';return;}S.member.name=n;const {error}=await sb.from('members').update({name:n}).eq('email',S.me);if(error)dbErr(error);closeSheet();enterPond();};return;}
 enterPond();}
function greetNews(){if(S.demo)return;const i=(S.invites||[])[0],r=unseenReplies();
 if(i)setTimeout(()=>toast((i.invited_by||'Someone')+' invited you to '+(i.teams&&i.teams.name||'a team')+'. See Profile → Your team.'),900);
 else if(r)setTimeout(()=>toast('Roza answered '+(r===1?'your suggestion':r+' suggestions')+'. See Profile.'),900);
 else if(isOwner()&&S.openSugg)setTimeout(()=>toast(S.openSugg+' suggestion'+(S.openSugg>1?'s':'')+' waiting in Profile → Admin'),900);}
function enterPond(){S.demo=false;$('#demoPill').style.display='none';document.body.classList.remove('demo');applyKoi();const sp=soundPref();stopBed();setSound(S.resumeTo?false:(sp!==null?sp==='1':S.own.prof.sound!==false));greetNews();if(S.resumeTo){S.resumeTo=null;go('swipe');return;}go(S.own.prof.onboarded?'hi':'net');}
async function signOut(){try{await sb.auth.signOut();}catch(e){}S.me=null;S.member=null;S.own.rec={};S.team={};S.members=[];S.myTeam=null;S.invites=[];S.sugg=[];S.sent=[];S.openSugg=0;setExtra([]);updateDots();S.own.prof={koi:0,waters:[0,1],areas:[],onboarded:false,sound:true};go('welcome');}
async function enterMine(mode){if(!sb){toast('Pondr isn’t connected to its database yet');return;}
 const {data}=await sb.auth.getSession();if(data&&data.session)afterLogin(data.session);else openLogin(null,mode);}
/* simple anonymous funnel counts (no personal data): welcome, demo, start, signup, signin */
function sid(){try{let v=localStorage.getItem('pondr.sid');if(!v){v=Math.random().toString(36).slice(2)+Date.now().toString(36);localStorage.setItem('pondr.sid',v);}return v;}catch(e){return 'nostore';}}
const tracked={};function track(kind,once){if(!sb)return;if(once&&tracked[kind])return;tracked[kind]=1;try{sb.from('pondr_events').insert(DOMAIN==='health'?{kind,sid:sid()}:{kind,sid:sid(),domain:DOMAIN}).then(()=>{},()=>{});}catch(e){}}


function openNewPassword(title,after){openSheet('<h3>'+esc(title)+'</h3><div class="muted">At least 6 characters. Your phone can save it for you.</div><input id="npP" type="password" autocomplete="new-password" placeholder="New password" style="font-family:inherit;font-size:16px;border:2px solid #cfe3f2;border-radius:14px;padding:11px"><input id="npP2" type="password" autocomplete="new-password" placeholder="Type it again" style="font-family:inherit;font-size:16px;border:2px solid #cfe3f2;border-radius:14px;padding:11px"><div id="npErr" style="color:#c0392b;font-size:14px;min-height:18px"></div><button class="btn" id="npOk">Save password</button>');
 ['#npP','#npP2'].forEach(q=>$(q).oninput=()=>{$('#npErr').textContent='';});
 $('#npOk').onclick=async()=>{const a=$('#npP').value,b=$('#npP2').value;if(a.length<6){$('#npErr').textContent='Password needs at least 6 characters';return;}if(a!==b){$('#npErr').textContent='The two passwords don\u2019t match';return;}
  $('#npOk').textContent='Saving\u2026';const {error}=await sb.auth.updateUser({password:a});$('#npOk').textContent='Save password';if(error){$('#npErr').textContent=error.message;return;}
  closeSheet();toast('Password saved');if(after)after();};}
if(sb)sb.auth.onAuthStateChange((ev,session)=>{if(ev==='PASSWORD_RECOVERY'&&session){try{history.replaceState(null,'',location.pathname);}catch(e){}
 setTimeout(()=>openNewPassword('Choose a new password',()=>afterLogin(session)),400);}});
