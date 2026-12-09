// Clairson site behaviour: header shadow, mobile menu, scroll reveals, count-ups, hero image swap, Laura Q&A, contact form.
(function(){
  var d=document,rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  d.documentElement.classList.remove('no-js');
  var top=d.querySelector('.top');
  var onS=function(){if(top)top.classList.toggle('scrolled',scrollY>8)};addEventListener('scroll',onS,{passive:true});onS();
  var bg=d.querySelector('.burger'),mob=d.querySelector('.mob');
  if(bg&&mob){bg.addEventListener('click',function(){var o=mob.classList.toggle('open');d.body.classList.toggle('nav-open',o);bg.setAttribute('aria-expanded',String(o))});
    mob.addEventListener('click',function(e){if(e.target.closest('a')){mob.classList.remove('open');d.body.classList.remove('nav-open');bg.setAttribute('aria-expanded','false')}})}
  var count=function(c){var to=+c.dataset.to;if(!to||rm)return;var st=null;var f=function(ts){st=st||ts;var k=Math.min(1,(ts-st)/1300);c.textContent=Math.round(to*(1-Math.pow(1-k,3))).toLocaleString('en-GB');if(k<1)requestAnimationFrame(f)};c.textContent='0';requestAnimationFrame(f)};
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;e.target.classList.add('in');e.target.querySelectorAll('.cu').forEach(count);io.unobserve(e.target)})},{threshold:.12,rootMargin:'0px 0px -40px 0px'});
    d.querySelectorAll('.rv').forEach(function(el){io.observe(el)});
  }else d.querySelectorAll('.rv').forEach(function(el){el.classList.add('in')});
  d.querySelectorAll('.swap').forEach(function(s){var im=s.querySelectorAll('img');if(im.length<2||rm)return;var i=0;setInterval(function(){im[i].classList.remove('on');i=(i+1)%im.length;im[i].classList.add('on')},3800)});
  var qs=d.getElementById('qs');
  if(qs){var qa=JSON.parse(qs.dataset.qa),ans=d.getElementById('ans');
    qs.innerHTML=qa.map(function(q,i){return '<button type="button" data-i="'+i+'" aria-pressed="'+(i===0)+'">'+q[0]+'</button>'}).join('');
    var pick=function(i){qs.querySelectorAll('button').forEach(function(b,j){b.setAttribute('aria-pressed',String(i===j))});ans.textContent=qa[i][1]};
    qs.addEventListener('click',function(e){var b=e.target.closest('button');if(b)pick(+b.dataset.i)});pick(0)}
  var f=d.getElementById('f');
  if(f){var p=new URLSearchParams(location.search).get('need');if(p){var s=d.getElementById('need');for(var o of s.options)if(o.value===p)s.value=p}
    f.addEventListener('submit',function(e){e.preventDefault();var v=function(id){return d.getElementById(id).value};
    var b='What I sell or my idea: '+v('idea')+'\nWhat I need: '+v('need')+'\nName: '+v('nm')+'\nEmail: '+v('em')+'\nPhone (optional): '+v('ph');
    location.href='mailto:clairson.uk@gmail.com?subject='+encodeURIComponent('Free 15-minute call, '+v('nm'))+'&body='+encodeURIComponent(b);
    d.getElementById('sent').style.display='block'})}
})();
/* day and night switch */
(function(){var h=document.documentElement,b=document.querySelector(".mode"),m=document.querySelector('meta[name=theme-color]');
function set(t,keep){if(t=="night")h.dataset.theme="night";else delete h.dataset.theme;if(m)m.content=t=="night"?"#0B0D1A":"#1f3cff";if(b)b.setAttribute("aria-pressed",t=="night");if(keep)try{localStorage.setItem("cl-theme",t)}catch(e){}}
if(b){set(h.dataset.theme=="night"?"night":"day");b.addEventListener("click",function(){set(h.dataset.theme=="night"?"day":"night",1)})}})();
/* Ask Laura bar and buttons */
document.querySelectorAll('form.ask').forEach(function(f){f.addEventListener('submit',function(e){if(window.lauraAsk){e.preventDefault();var q=f.q.value.trim();f.q.value='';window.lauraAsk(q)}})});
document.querySelectorAll('[data-laura]').forEach(function(b){b.addEventListener('click',function(){if(window.lauraOpen)window.lauraOpen()})});
/* page-load count: a daily total only, no cookies, nothing about who you are */
try{fetch('https://laura.clairson-uk.workers.dev/event',{method:'POST',body:'view',keepalive:true}).catch(function(){})}catch(e){}
/* campaign landing visits (/start/), daily total only */
if(location.pathname.indexOf('/start')===0){try{fetch('https://laura.clairson-uk.workers.dev/event',{method:'POST',body:'start',keepalive:true}).catch(function(){})}catch(e){}}

/* tabbed home sections (previews, 9 Dec 2026) */
(function(){var d=document;d.querySelectorAll('[data-tabs]').forEach(function(T){
  var bs=T.querySelectorAll('[role=tab]'),ps=T.querySelectorAll('.tabp');
  function show(k,sc){bs.forEach(function(b){b.setAttribute('aria-selected',b.id=='tb-'+k?'true':'false')});
    ps.forEach(function(p){var on=p.id=='tp-'+k;p.hidden=!on;if(on)p.querySelectorAll('.rv').forEach(function(e){e.classList.add('in')})});
    var ab=T.querySelector('[aria-selected=true]');if(ab)ab.parentNode.scrollLeft=ab.offsetLeft-20;
    if(sc){var y=T.getBoundingClientRect().top+window.pageYOffset-70;window.scrollTo({top:y,behavior:'smooth'})}}
  bs.forEach(function(b){b.addEventListener('click',function(){var k=b.id.slice(3);show(k,true);try{history.replaceState(null,'','#'+k)}catch(e){}})});
  var h=location.hash.slice(1),ok=false;bs.forEach(function(b){if(b.id=='tb-'+h)ok=true});show(ok?h:bs[0].id.slice(3),ok);
})})();

/* work gallery filter (previews, 9 Dec 2026) */
(function(){document.querySelectorAll('[data-gf]').forEach(function(G){var gal=G.parentNode.querySelector('.gal');
  G.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var f=b.getAttribute('data-f');
    G.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
    gal.querySelectorAll('figure').forEach(function(x){x.hidden=!(f=='*'||x.getAttribute('data-k')==f)})})})})();

/* play hero: type your business, watch it get built (preview 8, 9 Dec 2026) */
(function(){var P=document.querySelector('[data-play]');if(!P)return;
  var T={plumber:{q:'plumber near me',h:"Leak? Boiler down? We're on our way.",s:'Fixed price, agreed before we start.',c:'Call now',ad:'Boiler down?',a:'#ff7a1a',b:'#0f2a43',f:'#fff'},
    barber:{q:'barber near me',h:'Sharp cuts. No waiting.',s:'Book your chair in 30 seconds.',c:'Book a cut',ad:'No more waiting rooms',a:'#e6c06a',b:'#141414',f:'#fff'},
    cafe:{q:'café near me',h:'Good coffee, slow mornings.',s:'Fresh bakes every day, brunch till 3.',c:'See the menu',ad:'Brunch is on',a:'#2f6b4f',b:'#f3ecdf',f:'#1d1a16'},
    groomer:{q:'dog groomer near me',h:'A full groom, parked outside your door.',s:'Calm, one-to-one grooming in our van.',c:'Book a groom',ad:'We come to you',a:'#e0457b',b:'#fff0f5',f:'#2a1220'},
    cleaner:{q:'cleaner near me',h:'A spotless home, without the hassle.',s:'Prices on the page. Same cleaner every time.',c:'Get a quote',ad:'Back to spotless',a:'#12a3a3',b:'#eefafa',f:'#0d2a2a'},
    other:{q:'near me',h:'What you do, where, and how to book.',s:'Said plainly, in the first line.',c:'Get in touch',ad:'Now booking',a:'#1f3cff',b:'#ffffff',f:'#0d0f1a'}};
  var t='plumber',tm=[],S=P.querySelector('.gms'),inp=P.querySelector('input');
  function set(sel,v){P.querySelectorAll(sel).forEach(function(e){e.textContent=v})}
  function paint(){var d=T[t],n=(inp.value||'').replace(/\s+/g,' ').trim()||'Your business';
    set('[data-nm]',n);set('[data-q]',t=='other'?n.toLowerCase()+' near me':d.q);set('[data-h]',d.h);set('[data-s]',d.s);set('[data-c1]',d.c);set('[data-c2]',d.c);set('[data-ad]',d.ad);
    S.style.setProperty('--ac',d.a);S.style.setProperty('--sb',d.b);S.style.setProperty('--sf',d.f)}
  function step(n){P.setAttribute('data-step',n)}
  function confetti(){var c=P.querySelector('.cf');c.textContent='';var cols=['#ffd43b','#1f3cff','#fff',T[t].a];for(var i=0;i<26;i++){var s=document.createElement('i');s.style.left=(4+Math.random()*92)+'%';s.style.background=cols[i%4];s.style.animationDelay=(Math.random()*.5)+'s';s.style.transform='rotate('+(Math.random()*180)+'deg)';c.appendChild(s)}}
  function run(){tm.forEach(clearTimeout);tm=[];paint();step(1);var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(rm){step(4);return}
    tm.push(setTimeout(function(){step(2)},1500),setTimeout(function(){step(3);confetti()},3400),setTimeout(function(){step(4)},5200));
    if(window.innerWidth<861){var y=S.getBoundingClientRect().top+window.pageYOffset-140;window.scrollTo({top:y,behavior:'smooth'})}}
  P.querySelectorAll('[data-t]').forEach(function(b){b.addEventListener('click',function(){t=b.getAttribute('data-t');P.querySelectorAll('[data-t]').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});paint()})});
  inp.addEventListener('input',paint);
  P.querySelector('form').addEventListener('submit',function(e){e.preventDefault();inp.blur();run()});
  P.querySelector('[data-again]').addEventListener('click',function(){tm.forEach(clearTimeout);step(0);inp.focus()});
  paint();
})();
