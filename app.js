/* AspectSound: WebAudio SFX + generated lo-fi chill music. Audio only after interaction. */
window.AspectSound=(function(){var ctx=null,sfxGain=null,musicGain=null,muted=false,lastHover=0;
var musicOn=true,musicPlaying=false,musicTimer=null,nextStepTime=0,step=0,vinylSrc=null,delayNode=null;
try{muted=localStorage.getItem('aspect-sound')==='muted';musicOn=localStorage.getItem('aspect-music')!=='off'}catch(_){}
function ac(force){if(muted&&!force)return null;try{if(!ctx){ctx=new(window.AudioContext||window.webkitAudioContext)();
 sfxGain=ctx.createGain();sfxGain.gain.value=1;sfxGain.connect(ctx.destination);
 musicGain=ctx.createGain();musicGain.gain.value=0;
 var comp=ctx.createDynamicsCompressor();comp.threshold.value=-24;comp.ratio.value=4;
 musicGain.connect(comp);comp.connect(ctx.destination);
 /* gentle echo for melody */
 delayNode=ctx.createDelay(1);delayNode.delayTime.value=.34;
 var fb=ctx.createGain();fb.gain.value=.28;var wet=ctx.createGain();wet.gain.value=.35;
 delayNode.connect(fb);fb.connect(delayNode);delayNode.connect(wet);wet.connect(musicGain);}
 if(ctx.state==='suspended')ctx.resume();return ctx}catch(_){return null}}
function tone(f0,f1,dur,type,vol,delay,dest){var c=ac();if(!c)return;var t=c.currentTime+(delay||0),o=c.createOscillator(),g=c.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(f1,1),t+dur);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol||.08,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(dest||sfxGain);o.start(t);o.stop(t+dur+.02)}
function noise(dur,f0,f1,vol,type,delay,highpass){var c=ac();if(!c)return;var t=c.currentTime+(delay||0),len=Math.max(1,Math.floor(c.sampleRate*dur)),buf=c.createBuffer(1,len,c.sampleRate),d=buf.getChannelData(0);for(var i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,1.6);var s=c.createBufferSource();s.buffer=buf;var f=c.createBiquadFilter();f.type=highpass?'highpass':(type||'bandpass');f.Q.value=highpass?.7:1.1;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(f1,1),t+dur);var g=c.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(g);g.connect(sfxGain);s.start(t)}
/* crisp mouse click: down-transient + body + tiny release tick */
function mouseClick(strength,pitch){var s=strength||1,p=pitch||1;
 noise(.014,5200*p,3400*p,.5*s,'bandpass',0,true);
 tone(190*p,95*p,.045,'sine',.20*s);
 tone(1250*p,820*p,.028,'triangle',.10*s,.002);
 noise(.010,4200*p,3000*p,.22*s,'bandpass',.055,true);
 tone(150*p,90*p,.03,'sine',.08*s,.055)}
function uiPop(pitch){var p=pitch||1;mouseClick(.55,p*1.25);tone(620*p,940*p,.09,'sine',.10,.01)}
function play(name){if(muted)return;
 if(name==='click')mouseClick(1,1);
 else if(name==='click-soft')mouseClick(.65,1.12);
 else if(name==='pop')uiPop(1);
 else if(name==='tab'){uiPop(1.08);tone(784,1046,.12,'sine',.07,.045)}
 else if(name==='whoosh'){mouseClick(.7,.92);noise(.26,500,2600,.20);noise(.2,2400,700,.08,'bandpass',.05)}
 else if(name==='hover'){var n=performance.now();if(n-lastHover<160)return;lastHover=n;tone(1046,1174,.04,'sine',.022)}
 else if(name==='ding'){tone(880,880,.32,'sine',.20);tone(1318,1318,.24,'sine',.08,.015);tone(1760,1760,.14,'sine',.03,.03)}
 else if(name==='open'){mouseClick(.9,1.05);tone(523,784,.14,'triangle',.10,.03);tone(1046,1046,.1,'sine',.05,.09)}
 else if(name==='success'){mouseClick(.6,1.15);[659,880,1108,1318].forEach(function(f,i){tone(f,f,.18,'sine',.11,.03+i*.07)})}
 else if(name==='step'){noise(.045,700,240,.10);tone(105,72,.055,'sine',.055)}
 else if(name==='stage'){uiPop(1.15);tone(880,1174,.13,'triangle',.09,.04)}
 else if(name==='slash'){noise(.18,3200,650,.22)}
 else if(name==='dragon'){tone(196,65,.75,'sawtooth',.13);tone(98,49,.8,'triangle',.11,.05);noise(.55,900,180,.12,'bandpass',.03)}
 else if(name==='error'){tone(233,174,.2,'triangle',.14);tone(174,146,.22,'triangle',.10,.08)}
}
/* ---- lo-fi chill loop: Fmaj7 – Em7 – Dm7 – Cmaj7, 72bpm ---- */
var CHORDS=[[174.61,220,261.63,329.63],[164.81,196,246.94,293.66],[146.83,174.61,220,261.63],[130.81,164.81,196,246.94]];
var BASS=[87.31,82.41,73.42,65.41];
var MEL=[523.25,587.33,659.25,783.99,880,783.99,659.25,587.33];
var STEP_DUR=60/72/2; /* 8th note */
function padNote(freq,t,dur,vol){var o=ctx.createOscillator(),o2=ctx.createOscillator(),g=ctx.createGain(),f=ctx.createBiquadFilter();
 o.type='triangle';o.frequency.value=freq;o2.type='sine';o2.frequency.value=freq*2.001;
 f.type='lowpass';f.frequency.value=900;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.5);g.gain.setValueAtTime(vol,t+dur-.6);g.gain.linearRampToValueAtTime(0,t+dur);
 var g2=ctx.createGain();g2.gain.value=.25;
 o.connect(f);o2.connect(g2);g2.connect(f);f.connect(g);g.connect(musicGain);
 o.start(t);o2.start(t);o.stop(t+dur+.05);o2.stop(t+dur+.05)}
function bassNote(freq,t){var o=ctx.createOscillator(),g=ctx.createGain(),f=ctx.createBiquadFilter();
 o.type='sine';o.frequency.value=freq;f.type='lowpass';f.frequency.value=320;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+.9);
 o.connect(f);f.connect(g);g.connect(musicGain);o.start(t);o.stop(t+1)}
function melodyNote(freq,t){var o=ctx.createOscillator(),g=ctx.createGain();
 o.type='sine';o.frequency.value=freq;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.045,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+1.1);
 o.connect(g);g.connect(musicGain);g.connect(delayNode);o.start(t);o.stop(t+1.2)}
function brush(t,vol){var len=Math.floor(ctx.sampleRate*.09),buf=ctx.createBuffer(1,len,ctx.sampleRate),d=buf.getChannelData(0);
 for(var i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len);
 var s=ctx.createBufferSource();s.buffer=buf;var f=ctx.createBiquadFilter();f.type='highpass';f.frequency.value=6000;
 var g=ctx.createGain();g.gain.value=vol;s.connect(f);f.connect(g);g.connect(musicGain);s.start(t)}
function scheduleStep(s,t){var bar=Math.floor(s/8)%4,beat=s%8;
 if(beat===0)CHORDS[bar].forEach(function(fr){padNote(fr,t,STEP_DUR*8+.4,.028)});
 if(beat===0||beat===5)bassNote(BASS[bar],t);
 if(beat===2||beat===6)brush(t,.012);
 if(beat===4)brush(t,.006);
 /* sparse melody, deterministic pattern so it feels composed */
 var melPattern=[0,-1,2,-1,3,-1,2,1, 4,-1,3,-1,2,-1,1,-1, 0,-1,1,-1,2,-1,3,-1, 2,-1,1,-1,0,-1,-1,-1];
 var mi=melPattern[s%32];if(mi>=0)melodyNote(MEL[mi],t)}
function startVinyl(){if(vinylSrc||!ctx)return;var len=ctx.sampleRate*2,buf=ctx.createBuffer(1,len,ctx.sampleRate),d=buf.getChannelData(0),last=0;
 for(var i=0;i<len;i++){var w=Math.random()*2-1;last=(last+.02*w)/1.02;d[i]=last*2.2;if(Math.random()<.00012)d[i]+=(Math.random()>.5?1:-1)*.5}
 vinylSrc=ctx.createBufferSource();vinylSrc.buffer=buf;vinylSrc.loop=true;
 var f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=3800;
 var g=ctx.createGain();g.gain.value=.035;
 vinylSrc.connect(f);f.connect(g);g.connect(musicGain);vinylSrc.start()}
function musicStart(){if(!musicOn||musicPlaying||document.hidden)return;var c=ac(true);if(!c)return;
 musicPlaying=true;startVinyl();
 c.resume&&c.resume();
 var t=c.currentTime;musicGain.gain.cancelScheduledValues(t);musicGain.gain.setValueAtTime(musicGain.gain.value,t);
 musicGain.gain.linearRampToValueAtTime(.5,t+1.6);
 nextStepTime=Math.max(nextStepTime,t+.08);
 if(musicTimer)clearInterval(musicTimer);
 musicTimer=setInterval(function(){if(!musicPlaying)return;
  while(nextStepTime<ctx.currentTime+.7){scheduleStep(step,nextStepTime);step=(step+1)%32;nextStepTime+=STEP_DUR}},200);
 syncMusicBtn()}
function musicStop(fade){if(!musicPlaying){syncMusicBtn();return}musicPlaying=false;
 if(musicTimer){clearInterval(musicTimer);musicTimer=null}
 if(ctx&&musicGain){var t=ctx.currentTime;musicGain.gain.cancelScheduledValues(t);
  musicGain.gain.setValueAtTime(musicGain.gain.value,t);
  musicGain.gain.linearRampToValueAtTime(0,t+(fade===undefined?.7:fade))}
 nextStepTime=0;syncMusicBtn()}
function syncMusicBtn(){var b=document.getElementById('musicToggle');if(b){var on=musicOn;
 b.textContent=on?'🎧':'🎵';b.classList.toggle('off',!on);
 b.setAttribute('aria-pressed',on?'true':'false');
 b.setAttribute('aria-label',on?'Turn background music off':'Turn background music on');
 b.title=on?'Chill music on':'Chill music off'}}
function toggleMusic(){musicOn=!musicOn;try{localStorage.setItem('aspect-music',musicOn?'on':'off')}catch(_){}
 if(musicOn){musicStart();if(!muted)play('pop')}else musicStop();syncMusicBtn()}
function syncBtn(){var b=document.getElementById('soundToggle');if(b){b.textContent=muted?'🔇':'🔊';b.setAttribute('aria-pressed',muted?'true':'false');b.setAttribute('aria-label',muted?'Unmute sound effects':'Mute sound effects');b.title=muted?'Sound effects off':'Sound effects on'}}
function toggle(){muted=!muted;try{localStorage.setItem('aspect-sound',muted?'muted':'on')}catch(_){}syncBtn();if(!muted)play('success')}
document.addEventListener('DOMContentLoaded',function(){syncBtn();syncMusicBtn()});syncBtn();syncMusicBtn();
var tb=document.getElementById('soundToggle');if(tb)tb.addEventListener('click',function(e){e.stopPropagation();toggle()});
var mb=document.getElementById('musicToggle');if(mb)mb.addEventListener('click',function(e){e.stopPropagation();toggleMusic()});
/* start music after first interaction / privacy choice (autoplay rules) */
function firstInteraction(){musicStart()}
document.addEventListener('pointerdown',firstInteraction);
document.addEventListener('keydown',firstInteraction);
document.addEventListener('visibilitychange',function(){if(document.hidden)musicStop(.25);else musicStart()});
/* generic click + hover */
document.addEventListener('click',function(e){var el=e.target.closest('a,button,summary');if(!el||el.id==='soundToggle'||el.id==='musicToggle')return;
 if(el.matches('.tabs [data-tab]'))play('tab');
 else if(el.id==='slidePrev'||el.id==='slideNext')play('whoosh');
 else if(el.classList.contains('book-btn'))play('open');
 else if(el.id==='cookieAccept'){play('success');musicStart()}
 else if(el.id==='cookieDecline'){play('click-soft');musicStart()}
 else if(el.classList.contains('link-card')||el.classList.contains('gamemode-chip')||el.tagName==='SUMMARY')play('pop');
 else if(el.classList.contains('btn'))play('click');
 else play('click-soft')});
if(window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches){
 document.addEventListener('mouseover',function(e){if(e.target.closest('.btn,.tabs button,.link-card,.slide-arrow,.sound-toggle'))play('hover')})}
return{play:play,toggle:toggle,isMuted:function(){return muted},musicStart:musicStart,musicStop:musicStop,toggleMusic:toggleMusic,isMusicOn:function(){return musicOn}}})();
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
(function(){var modal=document.getElementById('bookingModal');if(!modal)return;
var form=document.getElementById('bookingForm'),planLabel=document.getElementById('modalPlan'),err=document.getElementById('formError'),summary=document.getElementById('pickSummary'),currentPlan='',currentLink='',selectedDate='',selectedDateLabel='',selectedTime='',selectedTimeLabel='';
function pop(){window.AspectSound&&AspectSound.play('pop')}
function updateSummary(){summary.textContent=(selectedDateLabel&&selectedTimeLabel)?(selectedDateLabel+' · '+selectedTimeLabel+' Central — confirmed in Discord'):''}
/* Date chips: next 7 days (Central), tap one — no date typing */
(function(){var wrap=document.getElementById('dateChips');if(!wrap)return;
var parts=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
var y=+parts.find(function(x){return x.type==='year'}).value,m=+parts.find(function(x){return x.type==='month'}).value,d=+parts.find(function(x){return x.type==='day'}).value;
for(var i=0;i<7;i++){var dt=new Date(Date.UTC(y,m-1,d+i,12));
var value=dt.toISOString().slice(0,10);
var top=i===0?'Today':i===1?'Tomorrow':dt.toLocaleDateString('en-US',{weekday:'short',timeZone:'UTC'});
var main=dt.toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
var label=dt.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',timeZone:'UTC'});
var b=document.createElement('button');b.type='button';b.className='pick-chip';b.setAttribute('aria-pressed','false');
b.innerHTML='<span class="pc-top">'+top+'</span><span class="pc-main">'+main+'</span>';
(function(btn,val,lab){btn.addEventListener('click',function(){wrap.querySelectorAll('.pick-chip').forEach(function(c){c.classList.remove('selected');c.setAttribute('aria-pressed','false')});btn.classList.add('selected');btn.setAttribute('aria-pressed','true');selectedDate=val;selectedDateLabel=lab;pop();updateSummary()})})(b,value,label);
wrap.appendChild(b)}})();
/* Time chips: simple Central times, tap one — no --:-- typing */
(function(){var wrap=document.getElementById('timeChips');if(!wrap)return;
for(var mins=15*60;mins<=20*60+30;mins+=30){var h=Math.floor(mins/60),mm=mins%60;
var value=String(h).padStart(2,'0')+':'+String(mm).padStart(2,'0');
var label=(h-12)+':'+String(mm).padStart(2,'0')+' PM';
var b=document.createElement('button');b.type='button';b.className='pick-chip';b.setAttribute('aria-pressed','false');
b.innerHTML='<span class="pc-main">'+label+'</span>';
(function(btn,val,lab){btn.addEventListener('click',function(){wrap.querySelectorAll('.pick-chip').forEach(function(c){c.classList.remove('selected');c.setAttribute('aria-pressed','false')});btn.classList.add('selected');btn.setAttribute('aria-pressed','true');selectedTime=val;selectedTimeLabel=lab;pop();updateSummary()})})(b,value,label);
wrap.appendChild(b)}})();
function open(plan,link){currentPlan=plan;currentLink=link;planLabel.innerHTML='You selected <b>'+plan+'</b>. Add your details, then continue to secure checkout.';err.style.display='none';modal.classList.add('open');document.body.style.overflow='hidden';document.getElementById('f-username').focus()}
function close(){modal.classList.remove('open');document.body.style.overflow=''}
document.querySelectorAll('.book-btn').forEach(b=>b.addEventListener('click',()=>open(b.dataset.plan,b.dataset.link)));
document.getElementById('modalClose').addEventListener('click',close);modal.addEventListener('click',e=>{if(e.target===modal)close()});document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
form.addEventListener('submit',function(e){e.preventDefault();var data={plan:currentPlan,username:document.getElementById('f-username').value.trim(),discord:document.getElementById('f-discord').value.trim(),date:selectedDate,time:selectedTime,gamemode:document.getElementById('f-gamemode').value,region:document.getElementById('f-region').value,notes:document.getElementById('f-notes').value.trim(),_subject:'New coaching booking — '+currentPlan};
var missing=[];if(!data.username)missing.push('Minecraft username');if(!data.discord)missing.push('Discord username');var isSession=currentPlan.indexOf('Membership')<0&&currentPlan.indexOf('Add-on')<0;if(isSession&&!data.date)missing.push('a date (tap a day)');if(isSession&&!data.time)missing.push('a time (tap one)');if(isSession&&!data.gamemode)missing.push('gamemode');if(isSession&&!data.region)missing.push('region');
if(missing.length){window.AspectSound&&AspectSound.play('error');err.textContent='Please fill in: '+missing.join(', ')+'.';err.style.display='block';return}
var btn=document.getElementById('continueBtn');btn.disabled=true;btn.textContent='Saving your booking…';
var fallback=function(){btn.textContent='Taking you to checkout…';var go=function(){window.location.href=currentLink};try{Promise.race([fetch('https://formsubmit.co/ajax/b587450a7ead60e110afaee21316ccbf',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(data),keepalive:true}),new Promise(r=>setTimeout(r,4000))]).then(go,go)}catch(_){go()}};
fetch('https://blockmate-pjvm.onrender.com/coaching-booking',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}).then(r=>{if(!r.ok)throw new Error('booking failed');return r.json()}).then(j=>{try{localStorage.setItem('coachingBooking',JSON.stringify({booking_id:j.booking_id,plan:currentPlan}))}catch(_){}window.AspectSound&&AspectSound.play('success');btn.textContent='Taking you to checkout…';setTimeout(function(){window.location.href=j.payment_link},260)}).catch(fallback)})})();
try{var prev=JSON.parse(localStorage.getItem('coachingCode')||'null');var badge=document.getElementById('bookingCodeBadge');if(badge&&prev&&prev.code&&prev.expires&&Date.now()<prev.expires){badge.querySelector('.bc-code').textContent=prev.code;badge.classList.add('show')}}catch(_){}
(function(){var overlay=document.getElementById('cookieOverlay'),banner=document.getElementById('cookieBanner');if(!overlay||!banner)return;var KEY='aspect-cookie-consent-v2',err=document.getElementById('cookieError');
function consent(){try{return localStorage.getItem(KEY)}catch(_){return null}}
function ding(){if(window.AspectSound)AspectSound.play('ding')}
function open(){overlay.hidden=false;document.body.classList.add('consent-lock');var a=document.getElementById('cookieAccept');if(a)a.focus()}
function close(){overlay.hidden=true;document.body.classList.remove('consent-lock')}
function warn(){banner.classList.remove('shake');void banner.offsetWidth;banner.classList.add('shake');if(err)err.hidden=false;ding();setTimeout(function(){banner.classList.remove('shake')},650)}
function set(v){try{localStorage.setItem(KEY,v)}catch(_){}if(err)err.hidden=true;close();}
open(); /* every page load/refresh, per owner request */
overlay.addEventListener('click',function(e){if(e.target===overlay)warn()});
document.addEventListener('keydown',function(e){if(!overlay.hidden&&(e.key==='Escape'||e.key==='Tab'&&false)){e.preventDefault();warn()}});
document.getElementById('cookieAccept').addEventListener('click',function(){set('accepted')});
document.getElementById('cookieDecline').addEventListener('click',function(){set('declined')});
var cs=document.getElementById('cookieSettings');if(cs)cs.addEventListener('click',function(){open()})})();

// Support goal: fetch live total, bobblehead runner, play full run, donate via Stripe
(function(){var fill=document.getElementById('goalFill');if(!fill)return;
var runner=document.getElementById('goalRunner'),raised=document.getElementById('goalRaised'),pct=document.getElementById('goalPct'),bar=document.getElementById('goalBar'),note=document.getElementById('goalNote'),track=document.getElementById('goalBar'),playBtn=document.getElementById('goalPlay'),status=document.getElementById('goalAnimStatus'),stages=[].slice.call(document.querySelectorAll('.goal-stage')),DEFAULT_LINK='https://buy.stripe.com/dRmdR872G6qIcgbf0pgYU0f',link=DEFAULT_LINK,actual=63,playing=false;
var stageNames=['Spawn','Village','Nether','Stronghold','Ender Dragon'],stageAt=[0,25,50,75,100];
function paint(p,activeIdx){fill.style.width=p+'%';runner.style.left=p+'%';
 stages.forEach(function(el,i){el.classList.toggle('passed',p>=stageAt[i]);el.classList.toggle('active',i===activeIdx)})}
function render(d){actual=Math.max(0,Math.min(100,Number(d.percent)||0));
 if(!playing)paint(actual,-1);
 raised.textContent='$'+Number(d.raised_dollars).toLocaleString();pct.textContent=actual+'%';
 bar.setAttribute('aria-valuenow',Math.round(d.raised_dollars));link=d.payment_link||DEFAULT_LINK;
 note.textContent=actual+'% reached'+(link?'. Donations update this bar automatically after Stripe payment.':'. Donation checkout is being set up — check back soon.')}
fetch('https://blockmate-pjvm.onrender.com/support-goal').then(function(r){return r.json()}).then(render).catch(function(){render({percent:63,raised_dollars:630,payment_link:DEFAULT_LINK})});
function sound(n){if(window.AspectSound)AspectSound.play(n)}
function ease(t){return t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2}
function animateRun(){
 if(playing)return;playing=true;playBtn.disabled=true;playBtn.textContent='▶ Running…';
 track.classList.add('playing');runner.classList.remove('celebrate');runner.classList.add('running');
 var reduced=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 var runMs=reduced?900:5200,returnMs=reduced?350:1300,start=null,lastStep=-10,lastStage=-1;
 function frame(now){if(!start)start=now;var t=Math.min(1,(now-start)/runMs),p=ease(t)*100;
  var idx=0;stageAt.forEach(function(at,i){if(p>=at-1)idx=i});
  paint(p,idx);status.textContent='🏃 '+stageNames[idx]+' — '+Math.round(p)+'%';
  if(idx!==lastStage){lastStage=idx;if(idx>0)sound('stage')}
  if(p-lastStep>=4&&t<1){lastStep=p;sound('step')}
  if(t<1){requestAnimationFrame(frame);return}
  /* dragon finale */
  runner.classList.remove('running');runner.classList.add('celebrate');paint(100,4);
  status.textContent='🐉 Ender Dragon reached!';sound('slash');setTimeout(function(){sound('dragon')},180);setTimeout(function(){sound('success')},650);
  setTimeout(function(){runner.classList.remove('celebrate');runner.classList.add('running');sound('whoosh');
   var rStart=null;function back(now2){if(!rStart)rStart=now2;var rt=Math.min(1,(now2-rStart)/returnMs),rp=100-(100-actual)*ease(rt);
    paint(rp,-1);status.textContent='↩ Back to the real goal — '+Math.round(rp)+'%';
    if(rt<1){requestAnimationFrame(back);return}
    runner.classList.remove('running');track.classList.remove('playing');paint(actual,-1);
    status.textContent='✅ Back at '+actual+'% — donate to move him for real';
    playBtn.disabled=false;playBtn.textContent='▶ Play animation again';playing=false}
   requestAnimationFrame(back)},reduced?500:1250)}
 requestAnimationFrame(frame)}
if(playBtn)playBtn.addEventListener('click',function(){sound('pop');animateRun()});
document.querySelectorAll('.donate-btn').forEach(function(b){b.addEventListener('click',function(){sound('success');if(!link){note.textContent='Donation checkout is being set up — check back soon.';return}var ref='support-'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);window.location.href=link+(link.indexOf('?')>-1?'&':'?')+'client_reference_id='+encodeURIComponent(ref)})});
})();

// Live total views: each device counts once per 12 hours (localStorage timestamp), anonymous, disclosed in privacy/cookies
(function(){var el=document.getElementById('viewCount');if(!el)return;var shown=0;
function animate(to){var from=shown,start=Date.now();function step(){var p=Math.min(1,(Date.now()-start)/800);shown=Math.round(from+(to-from)*p);el.textContent=shown.toLocaleString();if(p<1)requestAnimationFrame(step)}step()}
var KEY='aspectViewCountedAt',WINDOW=12*60*60*1000,last=0;
try{last=parseInt(localStorage.getItem(KEY)||'0',10)||0}catch(e){}
if(!last||Date.now()-last>WINDOW){
fetch('https://blockmate-pjvm.onrender.com/view',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({site:'coaching'})}).then(function(r){return r.json()}).then(function(d){try{localStorage.setItem(KEY,String(Date.now()))}catch(e){}animate(d.total_views)}).catch(function(){el.textContent='—'});
}else{
fetch('https://blockmate-pjvm.onrender.com/views-total').then(function(r){return r.json()}).then(function(d){animate(d.total_views)}).catch(function(){el.textContent='—'});
}
setInterval(function(){fetch('https://blockmate-pjvm.onrender.com/views-total').then(function(r){return r.json()}).then(function(d){if(d.total_views!==shown)animate(d.total_views)}).catch(function(){})},10000);
})();


/* coaching gamemode chips: select + carry into booking form */
(function(){var chips=[].slice.call(document.querySelectorAll('.gamemode-chip'));if(!chips.length)return;var sel=document.getElementById('f-gamemode'),hint=document.getElementById('gamemodeHint');
chips.forEach(function(chip){chip.addEventListener('click',function(){chips.forEach(function(c){c.classList.remove('selected');c.setAttribute('aria-pressed','false')});chip.classList.add('selected');chip.setAttribute('aria-pressed','true');if(sel)sel.value=chip.dataset.gamemode;if(hint)hint.textContent=chip.dataset.gamemode+' selected — now pick your plan below.'})});
if(sel)sel.addEventListener('change',function(){chips.forEach(function(c){var on=c.dataset.gamemode===sel.value;c.classList.toggle('selected',on);c.setAttribute('aria-pressed',on?'true':'false')})})})();
