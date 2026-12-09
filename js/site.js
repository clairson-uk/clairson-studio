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
