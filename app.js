
/* AspectSound: WebAudio-generated SFX, only after user interaction. */
window.AspectSound=(function(){var ctx=null,muted=false,lastHover=0;
try{muted=localStorage.getItem('aspect-sound')==='muted'}catch(_){}
function ac(){if(muted)return null;try{if(!ctx)ctx=new(window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume();return ctx}catch(_){return null}}
function tone(f0,f1,dur,type,vol,delay){var c=ac();if(!c)return;var t=c.currentTime+(delay||0),o=c.createOscillator(),g=c.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(f1,1),t+dur);g.gain.setValueAtTime(vol||.08,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+dur+.02)}
function noise(dur,f0,f1,vol,type){var c=ac();if(!c)return;var t=c.currentTime,len=Math.floor(c.sampleRate*dur),buf=c.createBuffer(1,len,c.sampleRate),d=buf.getChannelData(0);for(var i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len);var s=c.createBufferSource();s.buffer=buf;var f=c.createBiquadFilter();f.type=type||'bandpass';f.Q.value=1.1;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(f1,1),t+dur);var g=c.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(g);g.connect(c.destination);s.start(t)}
function play(name){if(muted)return;
 if(name==='click'){noise(.045,1900,900,.10);tone(620,420,.05,'triangle',.035)}
 else if(name==='tab'){tone(520,780,.11,'sine',.06);tone(780,1040,.1,'sine',.04,.05)}
 else if(name==='whoosh'){noise(.28,420,2400,.11,'bandpass')}
 else if(name==='hover'){var n=performance.now();if(n-lastHover<140)return;lastHover=n;tone(880,990,.045,'sine',.012)}
 else if(name==='ding'){tone(880,660,.28,'sine',.13);tone(1320,990,.2,'sine',.05,.02)}
 else if(name==='open'){tone(440,880,.16,'triangle',.07);noise(.12,700,1800,.04)}
 else if(name==='success'){[660,880,1100,1320].forEach(function(f,i){tone(f,f,.16,'sine',.07,i*.07)})}
 else if(name==='error'){tone(220,160,.18,'square',.045)}
}
function syncBtn(){var b=document.getElementById('soundToggle');if(b){b.textContent=muted?'🔇':'🔊';b.setAttribute('aria-pressed',muted?'true':'false');b.setAttribute('aria-label',muted?'Unmute sound effects':'Mute sound effects');b.title=muted?'Sound effects off':'Sound effects on'}}
function toggle(){muted=!muted;try{localStorage.setItem('aspect-sound',muted?'muted':'on')}catch(_){}syncBtn();if(!muted)play('success')}
document.addEventListener('DOMContentLoaded',syncBtn);syncBtn();
var tb=document.getElementById('soundToggle');if(tb)tb.addEventListener('click',function(e){e.stopPropagation();toggle()});
/* generic click + hover (specific handlers add their own sounds; avoid doubles) */
document.addEventListener('click',function(e){var el=e.target.closest('a,button,summary');if(!el||el.id==='soundToggle')return;
 if(el.matches('.tabs [data-tab]'))play('tab');
 else if(el.id==='slidePrev'||el.id==='slideNext')play('whoosh');
 else if(el.classList.contains('book-btn'))play('open');
 else if(el.id==='cookieAccept')play('success');
 else if(el.id==='cookieDecline')play('click');
 else play('click')});
if(window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches){
 document.addEventListener('mouseover',function(e){if(e.target.closest('.btn,.tabs button,.link-card,.slide-arrow,.sound-toggle'))play('hover')})}
return{play:play,toggle:toggle,isMuted:function(){return muted}}})();

(function(){var tabs=[].slice.call(document.querySelectorAll('.tabs [data-tab]'));var panels=[].slice.call(document.querySelectorAll('[data-panel]'));if(!tabs.length)return;var names=tabs.map(function(t){return t.dataset.tab});
var cur=names.indexOf(location.hash.slice(1));if(cur<0)cur=0;var dots=document.getElementById('slideDots');if(dots){dots.innerHTML=names.map(function(){return '<i></i>'}).join('')}function show(name,push,dir){if(names.indexOf(name)<0)name='home';var ni=names.indexOf(name);if(!dir)dir=ni>cur?'r':(ni<cur?'l':'r');cur=ni;panels.forEach(function(pn){pn.classList.remove('dir-r','dir-l')});var act=panels[ni];if(act)act.classList.add('dir-'+dir);if(dots){[].slice.call(dots.children).forEach(function(d,i){d.classList.toggle('on',i===ni)})};tabs.forEach(function(t){var on=t.dataset.tab===name;t.classList.toggle('active',on);t.setAttribute('aria-selected',on?'true':'false');t.tabIndex=on?0:-1});panels.forEach(function(pn){var on=pn.dataset.panel===name;pn.hidden=!on;pn.classList.toggle('active',on);if(on){pn.classList.remove('panel-enter');void pn.offsetWidth;pn.classList.add('panel-enter')}});document.body.dataset.tab=name;window.scrollTo(0,0);if(push&&location.hash!=='#'+name){try{history.pushState({tab:name},'', '#'+name)}catch(_){location.hash=name}}}
tabs.forEach(function(t,i){t.addEventListener('click',function(){show(t.dataset.tab,true)});t.addEventListener('keydown',function(e){var j=null;if(e.key==='ArrowRight')j=(i+1)%tabs.length;else if(e.key==='ArrowLeft')j=(i-1+tabs.length)%tabs.length;else if(e.key==='Home')j=0;else if(e.key==='End')j=tabs.length-1;if(j!==null){e.preventDefault();tabs[j].focus();show(tabs[j].dataset.tab,true)}})});
document.querySelectorAll('[data-tab-link]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();show(a.dataset.tabLink,true)})});
var prevB=document.getElementById('slidePrev'),nextB=document.getElementById('slideNext');
function step(d){var j=(cur+d+names.length)%names.length;show(names[j],true,d>0?'r':'l')}
if(prevB)prevB.addEventListener('click',function(){step(-1)});
if(nextB)nextB.addEventListener('click',function(){step(1)});
document.addEventListener('keydown',function(e){if(e.target.closest('input,select,textarea')||document.getElementById('cookieOverlay')&&!document.getElementById('cookieOverlay').hidden)return;if(e.key==='ArrowRight')step(1);else if(e.key==='ArrowLeft')step(-1)});
var tx=null;document.addEventListener('touchstart',function(e){tx=e.touches[0].clientX},{passive:true});
document.addEventListener('touchend',function(e){if(tx===null)return;var dx=e.changedTouches[0].clientX-tx;tx=null;if(Math.abs(dx)>70)step(dx<0?1:-1)},{passive:true});
window.addEventListener('hashchange',function(){show(location.hash.slice(1),false)});
window.addEventListener('popstate',function(){show(location.hash.slice(1),false)});
show(location.hash.slice(1)||'home',false)})();
(function(){var els=document.querySelectorAll('.reveal');if(!('IntersectionObserver' in window)){els.forEach(e=>e.classList.add('in'));return}var io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.08});els.forEach(e=>io.observe(e))})();
(function(){var modal=document.getElementById('bookingModal');if(!modal)return;var form=document.getElementById('bookingForm'),planLabel=document.getElementById('modalPlan'),err=document.getElementById('formError'),dateInput=document.getElementById('f-date'),currentPlan='',currentLink='';dateInput.min=new Date().toISOString().slice(0,10);
function open(plan,link){currentPlan=plan;currentLink=link;planLabel.innerHTML='You selected <b>'+plan+'</b>. Add your details, then continue to secure checkout.';err.style.display='none';modal.classList.add('open');document.body.style.overflow='hidden';document.getElementById('f-username').focus()}
function close(){modal.classList.remove('open');document.body.style.overflow=''}
document.querySelectorAll('.book-btn').forEach(b=>b.addEventListener('click',()=>open(b.dataset.plan,b.dataset.link)));
document.getElementById('modalClose').addEventListener('click',close);modal.addEventListener('click',e=>{if(e.target===modal)close()});document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
form.addEventListener('submit',function(e){e.preventDefault();var data={plan:currentPlan,username:document.getElementById('f-username').value.trim(),discord:document.getElementById('f-discord').value.trim(),email:document.getElementById('f-email').value.trim(),date:dateInput.value,time:document.getElementById('f-time').value,gamemode:document.getElementById('f-gamemode').value,region:document.getElementById('f-region').value,notes:document.getElementById('f-notes').value.trim(),_subject:'New coaching booking — '+currentPlan};
var missing=[];if(!data.username)missing.push('Minecraft username');if(!data.discord)missing.push('Discord username');if(!data.email||data.email.indexOf('@')<1)missing.push('a valid email');var isSession=currentPlan.indexOf('Membership')<0&&currentPlan.indexOf('Add-on')<0;if(isSession&&!data.date)missing.push('preferred date');if(isSession&&!data.time)missing.push('preferred time');if(isSession&&!data.gamemode)missing.push('gamemode');if(isSession&&!data.region)missing.push('region');
if(missing.length){window.AspectSound&&AspectSound.play('error');err.textContent='Please fill in: '+missing.join(', ')+'.';err.style.display='block';return}
var btn=document.getElementById('continueBtn');btn.disabled=true;btn.textContent='Saving your booking…';
var fallback=function(){btn.textContent='Taking you to checkout…';var go=function(){window.location.href=currentLink+'?prefilled_email='+encodeURIComponent(data.email)};try{Promise.race([fetch('https://formsubmit.co/ajax/b587450a7ead60e110afaee21316ccbf',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(data),keepalive:true}),new Promise(r=>setTimeout(r,4000))]).then(go,go)}catch(_){go()}};
fetch('https://blockmate-pjvm.onrender.com/coaching-booking',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}).then(r=>{if(!r.ok)throw new Error('booking failed');return r.json()}).then(j=>{try{localStorage.setItem('coachingBooking',JSON.stringify({booking_id:j.booking_id,email:data.email,plan:currentPlan}))}catch(_){}window.AspectSound&&AspectSound.play('success');btn.textContent='Taking you to checkout…';setTimeout(function(){window.location.href=j.payment_link},260)}).catch(fallback)})})();
try{if(window.fetch&&localStorage.getItem('aspect-cookie-consent-v2')==='accepted'&&!sessionStorage.getItem('aspect-visit')){sessionStorage.setItem('aspect-visit','1');fetch('https://blockmate-pjvm.onrender.com/visit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({site:'coaching'})}).catch(()=>{})}}catch(_){}
try{var prev=JSON.parse(localStorage.getItem('coachingCode')||'null');var badge=document.getElementById('bookingCodeBadge');if(badge&&prev&&prev.code&&prev.expires&&Date.now()<prev.expires){badge.querySelector('.bc-code').textContent=prev.code;badge.classList.add('show')}}catch(_){}
(function(){var overlay=document.getElementById('cookieOverlay'),banner=document.getElementById('cookieBanner');if(!overlay||!banner)return;var KEY='aspect-cookie-consent-v2',err=document.getElementById('cookieError');
function consent(){try{return localStorage.getItem(KEY)}catch(_){return null}}
function ding(){if(window.AspectSound)AspectSound.play('ding')}
function open(){overlay.hidden=false;document.body.classList.add('consent-lock');var a=document.getElementById('cookieAccept');if(a)a.focus()}
function close(){overlay.hidden=true;document.body.classList.remove('consent-lock')}
function warn(){banner.classList.remove('shake');void banner.offsetWidth;banner.classList.add('shake');if(err)err.hidden=false;ding();setTimeout(function(){banner.classList.remove('shake')},650)}
function set(v){try{localStorage.setItem(KEY,v)}catch(_){}if(err)err.hidden=true;close();if(v==='accepted'){try{if(window.fetch&&!sessionStorage.getItem('aspect-visit')){sessionStorage.setItem('aspect-visit','1');fetch('https://blockmate-pjvm.onrender.com/visit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({site:'coaching'})}).catch(function(){})}}catch(_){}}}
if(!consent())open();
overlay.addEventListener('click',function(e){if(e.target===overlay)warn()});
document.addEventListener('keydown',function(e){if(!overlay.hidden&&(e.key==='Escape'||e.key==='Tab'&&false)){e.preventDefault();warn()}});
document.getElementById('cookieAccept').addEventListener('click',function(){set('accepted')});
document.getElementById('cookieDecline').addEventListener('click',function(){set('declined')});
var cs=document.getElementById('cookieSettings');if(cs)cs.addEventListener('click',function(){open()})})();
