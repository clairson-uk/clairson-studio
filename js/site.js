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
  var t='plumber',tm=[],S=P.querySelector('.gms')||P.querySelector('.gmv'),inp=P.querySelector('input');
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

/* living backgrounds for the play hero: five concepts, switchable (9 Dec 2026) */
(function(){var c=document.querySelector('canvas.gmbg');if(!c||!c.getContext)return;var x=c.getContext('2d'),P=c.parentNode,W,H,D=Math.min(window.devicePixelRatio||1,2),mx=0,my=0,tx=0,ty=0,on=true,rip=[],
  rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,mode=1,S={};
  function R(a,b){return a+Math.random()*(b-a)}
  function init(){var i,n;
    n=Math.round(Math.min(70,W*H/16000));S.st=[];var cols=['255,212,59','255,212,59','31,60,255','111,131,255','255,255,255'];
    for(i=0;i<n;i++){var z=Math.random();S.st.push({x:R(0,W),y:R(0,H),z:z,r:1.2+z*z*9,vx:R(-.09,.09),vy:-.06-z*.22,c:cols[i%5],p:R(0,6.28)})}
    S.tw=[];for(i=0;i<26;i++)S.tw.push({x:R(-.1,1.1),w:R(.02,.06),h:R(.06,.3),z:R(.3,1),l:Math.floor(R(2,7))});
    S.ff=[];for(i=0;i<34;i++)S.ff.push({x:R(0,1),y:R(.45,.98),p:R(0,6.28),s:R(.4,1.2)});
    S.bk=[];var bc=['255,212,59','255,190,80','255,255,255','90,120,255','255,120,90'];for(i=0;i<30;i++)S.bk.push({x:R(0,1),y:R(.05,.95),r:R(18,70),c:bc[i%5],v:R(-.00006,.00006),p:R(0,6.28)});
    S.rn=[];for(i=0;i<40;i++)S.rn.push({x:R(0,1),y:R(0,1),l:R(8,26),v:R(.0006,.0016)})}
  function size(){W=P.offsetWidth;H=P.offsetHeight;c.width=W*D;c.height=H*D;c.style.width=W+'px';c.style.height=H+'px';x.setTransform(D,0,0,D,0,0);init()}
  function glow(px,py,r,col,a){var g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,'rgba('+col+','+a+')');g.addColorStop(1,'rgba('+col+',0)');x.fillStyle=g;x.beginPath();x.arc(px,py,r,0,6.29);x.fill()}
  var M={
   1:function(t){var i,j,a,b,dx,dy,d,p=S.st;
    for(i=0;i<p.length;i++){a=p[i];a.x+=a.vx;a.y+=a.vy;if(a.y<-20){a.y=H+20;a.x=R(0,W)}if(a.x<-20)a.x=W+20;if(a.x>W+20)a.x=-20;a.sx=a.x+mx*a.z*40;a.sy=a.y+my*a.z*40}
    x.lineWidth=1;for(i=0;i<p.length;i++){a=p[i];if(a.z>.6)continue;for(j=i+1;j<p.length;j++){b=p[j];if(b.z>.6)continue;dx=a.sx-b.sx;dy=a.sy-b.sy;d=dx*dx+dy*dy;if(d<12000){x.strokeStyle='rgba(255,212,59,'+(.16*(1-d/12000))+')';x.beginPath();x.moveTo(a.sx,a.sy);x.lineTo(b.sx,b.sy);x.stroke()}}}
    for(i=0;i<p.length;i++){a=p[i];glow(a.sx,a.sy,a.r*(a.z>.6?5:2.2),a.c,(a.z>.6?.22:.85)*(.55+.45*Math.sin(t/900+a.p)))}},
   2:function(t){var HH=Math.min(H,(window.innerHeight||H)*.92),y0=HH*.6,cx=W/2+mx*60,i,k,g=x.createLinearGradient(0,0,0,H);g=x.createLinearGradient(0,0,0,y0);g.addColorStop(0,'#070818');g.addColorStop(1,'#1a2270');x.fillStyle=g;x.fillRect(0,0,W,y0);g=x.createLinearGradient(0,y0,0,H);g.addColorStop(0,'#0a0b1e');g.addColorStop(1,'#05060f');x.fillStyle=g;x.fillRect(0,y0,W,H-y0);
    glow(cx,y0,Math.min(W,H)*.42,'255,212,59',.55);x.fillStyle='#ffd43b';x.beginPath();x.arc(cx,y0,Math.min(W,H)*.13,Math.PI,0);x.fill();
    for(i=0;i<S.tw.length;i++){var b=S.tw[i],bx=(b.x*W)+mx*90*b.z,bw=b.w*W,bh=b.h*HH*.6;x.fillStyle='rgba('+(10+b.z*14|0)+','+(12+b.z*18|0)+','+(40+b.z*50|0)+',1)';x.fillRect(bx,y0-bh,bw,bh);
      x.fillStyle='rgba(255,212,59,'+(.35+.3*Math.sin(t/1400+i))+')';for(k=0;k<b.l;k++)x.fillRect(bx+bw*.2+(k%2)*bw*.35,y0-bh+8+k*(bh/(b.l+1)),bw*.16,3)}
    x.lineWidth=1.2;for(i=-14;i<=14;i++){x.strokeStyle='rgba(80,110,255,.45)';x.beginPath();x.moveTo(cx+i*26,y0);x.lineTo(cx+i*W*.2-mx*40,H);x.stroke()}
    for(k=0;k<12;k++){var q=((k/12)+t*.00009)%1,yy=y0+(H-y0)*q*q;x.strokeStyle='rgba(255,212,59,'+(.08+q*.5)+')';x.beginPath();x.moveTo(0,yy);x.lineTo(W,yy);x.stroke()}},
   3:function(t){var i,L,HH=Math.min(H,(window.innerHeight||H)*.98),g=x.createLinearGradient(0,0,0,HH);g.addColorStop(0,'#081028');g.addColorStop(.5,'#1b2a5e');g.addColorStop(.74,'#c9862b');g.addColorStop(.86,'#ffd43b');g.addColorStop(1,'#0b1a12');x.fillStyle=g;x.fillRect(0,0,W,HH);x.fillStyle='#0a1711';x.fillRect(0,HH-1,W,H-HH+1);
    glow(W*.72+mx*30,HH*.8,Math.min(W,H)*.5,'255,225,120',.6);
    var hc=['#3a3f6e','#1f3a44','#12281e','#0a1711'];for(L=0;L<4;L++){x.fillStyle=hc[L];x.beginPath();x.moveTo(0,H);var by=HH*(.7+L*.075),am=HH*(.07-L*.012),off=t*.00004*(L+1)+L*3+mx*.25*(L+1);for(i=0;i<=W;i+=8)x.lineTo(i,by-Math.sin(i/W*4.5+off)*am-Math.sin(i/W*11+off*1.7)*am*.35);x.lineTo(W,H);x.fill()}
    x.strokeStyle='rgba(8,20,14,.9)';x.lineWidth=2;for(i=0;i<W;i+=9){var sw=Math.sin(t/1100+i*.05)*5;x.beginPath();x.moveTo(i,H);x.quadraticCurveTo(i+sw*.5,H-14,i+sw,H-22-(i%4)*5);x.stroke()}
    for(i=0;i<S.ff.length;i++){var f=S.ff[i],fx=f.x*W+Math.sin(t/2600*f.s+f.p)*30+mx*20,fy=f.y*HH+Math.cos(t/2100*f.s+f.p)*18;glow(fx,fy,7,'255,230,120',Math.max(0,Math.sin(t/700*f.s+f.p))*.95)}},
   4:function(t){var i,g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#06070f');g.addColorStop(1,'#101226');x.fillStyle=g;x.fillRect(0,0,W,H);
    for(i=0;i<S.bk.length;i++){var b=S.bk[i];b.x+=b.v*16;if(b.x<-.1)b.x=1.1;if(b.x>1.1)b.x=-.1;var px=b.x*W+mx*50*(b.r/70),py=b.y*H+my*30*(b.r/70),a=.1+.1*Math.sin(t/1600+b.p);x.fillStyle='rgba('+b.c+','+a+')';x.beginPath();x.arc(px,py,b.r,0,6.29);x.fill();x.strokeStyle='rgba('+b.c+','+(a*1.3)+')';x.lineWidth=1.5;x.stroke()}
    x.lineWidth=1.4;for(i=0;i<S.rn.length;i++){var r=S.rn[i];r.y+=r.v*16;if(r.y>1.05){r.y=-.05;r.x=R(0,1)}x.strokeStyle='rgba(220,230,255,.28)';x.beginPath();x.moveTo(r.x*W,r.y*H);x.lineTo(r.x*W-2,r.y*H+r.l);x.stroke()}}};
  function frame(t){if(!on)return;mx+=(tx-mx)*.04;my+=(ty-my)*.04;x.clearRect(0,0,W,H);
    if(mode==5){var seg=9000,k=Math.floor(t/seg)%4+1,f=(t%seg)/seg;M[k](t);if(f>.84){x.save();x.globalAlpha=(f-.84)/.16;M[k%4+1](t);x.restore()}}else M[mode](t);
    for(var i=rip.length-1;i>=0;i--){var a=rip[i];a.r+=3.2;a.o-=.018;if(a.o<=0){rip.splice(i,1);continue}x.strokeStyle='rgba(255,212,59,'+a.o+')';x.lineWidth=2;x.beginPath();x.arc(a.x,a.y,a.r,0,6.29);x.stroke()}
    if(!rm)requestAnimationFrame(frame)}
  function pt(e){var r=P.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
  P.addEventListener('pointermove',function(e){var q=pt(e);tx=(q.x/W-.5)*-1;ty=(q.y/H-.5)*-1});
  P.addEventListener('pointerdown',function(e){var q=pt(e);rip.push({x:q.x,y:q.y,r:4,o:.6});if(rm)frame(0)});
  window.addEventListener('deviceorientation',function(e){if(e.gamma==null)return;tx=Math.max(-.5,Math.min(.5,e.gamma/60));ty=Math.max(-.5,Math.min(.5,(e.beta-45)/60))});
  window.addEventListener('resize',size);
  if('IntersectionObserver' in window)new IntersectionObserver(function(es){var was=on;on=es[0].isIntersecting;if(on&&!was&&!rm)requestAnimationFrame(frame)}).observe(P);
  function setMode(m){mode=m;P.setAttribute('data-bg',m);document.querySelectorAll('[data-bgpick] button').forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-bg')==m?'true':'false')});if(rm)frame(0)}
  document.querySelectorAll('[data-bgpick] button').forEach(function(b){b.addEventListener('click',function(){var m=+b.getAttribute('data-bg');setMode(m);try{history.replaceState(null,'','?bg='+m)}catch(e){}})});
  var q=/[?&]bg=([1-5])/.exec(location.search);size();setMode(q?+q[1]:1);requestAnimationFrame(frame);
})();

/* preview 10 v2: living scene that changes with the business typed (10 Dec 2026) */
(function(){var P=document.querySelector('[data-scene]');if(!P)return;
  var T={barber:{v:1,rc:'Fresh fade in 30 seconds.',k:/barber|hair|fade|trim|cuts?\b|salon/i,q:'barber near me',h:'Sharp cuts. No waiting.',s:'Book your chair in 30 seconds.',c:'Book a cut',ad:'No more waiting rooms',a:'#b8862b'},
    cafe:{v:2,rc:'Straight out of the oven.',k:/caf[eé]|coffee|kitchen|restaurant|bak(e|ery)|cake|food|takeaway|pizza|grill|brunch|deli|catering|tea ?room|bistro|diner/i,q:'café near me',h:'Good coffee, slow mornings.',s:'Fresh bakes every day, brunch till 3.',c:'See the menu',ad:'Brunch is on',a:'#2f6b4f'},
    groomer:{v:3,rc:'Before and after.',k:/dog|groom|pet|paws?|pup|pooch|canine|vet\b/i,q:'dog groomer near me',h:'Happy dogs, tidy coats.',s:'Calm, one-to-one grooming.',c:'Book a groom',ad:'Fresh coat, happy dog',a:'#e0457b'},
    plumber:{v:4,rc:'How to stop a dripping tap.',k:/plumb|heating|boiler|gas\b|bathroom|tiler|tiling|handyman|drain|pipe/i,q:'plumber near me',h:"Leak? Boiler down? We're on our way.",s:'Fixed price, agreed before we start.',c:'Call now',ad:'Boiler down?',a:'#ff7a1a'},
    cleaner:{v:0,rc:'Oven door, before and after.',k:/clean|maid|housekeep|window|carpet|oven|laundry|ironing/i,q:'cleaner near me',h:'Home spotless. Weekend back.',s:'Same cleaner every visit.',c:'Get a quote',ad:'Come home to clean',a:'#0e8f8a'},
    clothing:{v:0,rc:'New drop, first look.',k:/cloth|boutique|fashion|apparel|streetwear|\bwear\b|tailor|dress|shoe|sneaker|trainer|vintage|denim|\bbrand\b/i,q:'clothing shop near me',h:'New drop. Limited run.',s:'In store and online. Easy returns.',c:'Shop the drop',ad:'The new drop is live',a:'#7c3aed'},
    florist:{v:0,rc:'Today\'s bouquets, just in.',k:/flor|flower|bloom|bouquet|petal|plant|garden centre/i,q:'florist near me',h:'Fresh flowers, same day.',s:'Order by 2pm for delivery today.',c:'Order flowers',ad:'Say it with flowers',a:'#be185d'},
    shop:{v:0,rc:'New in this week.',k:/gift|shop|store|craft|handmade|candle|book|toy|jewel|antique|homeware|market|studio/i,q:'gift shop near me',h:'Find something they will love.',s:'Handmade and local. Open 7 days.',c:'Visit us',ad:'One of a kind',a:'#b45309'},
    street:{v:0,rc:'A day in the life.',q:'',h:'What you do, where, and how to book.',s:'Said plainly, in the first line.',c:'Get in touch',ad:'Now booking',a:'#1f3cff'}};
  var order=['street','clothing','barber','shop','cafe','florist','plumber','groomer','cleaner'],cur='street',ci=0,cyc=null,tm=[],inp=P.querySelector('input'),S=P.querySelector('.hxstage'),
    rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,L={},M=P.querySelector('.hxm');
  P.querySelectorAll('.hxl').forEach(function(e){L[e.getAttribute('data-k')]=e});
  function load(k){var e=L[k],u=e&&e.getAttribute('data-src');if(u){e.style.backgroundImage='url('+u+')';e.removeAttribute('data-src')}}
  function show(k){if(!L[k])k='street';load(k);for(var n in L)L[n].classList.toggle('on',n===k);cur=k;var v=L.street;if(v&&v.play){if(k==='street'){var p=v.play();if(p&&p.catch)p.catch(function(){})}else v.pause()}}
  var forced=null;function detect(n){if(forced)return forced;for(var k in T){if(T[k].k&&T[k].k.test(n))return k}return 'street'}
  function name(){return (inp.value||'').replace(/\s+/g,' ').trim()}
  function set(sel,v){P.querySelectorAll(sel).forEach(function(e){e.textContent=v})}
  function paint(){var n=name(),k=detect(n),d=T[k],nm=n||'Your business';
    set('[data-nm]',nm);set('[data-q]',d.q||(nm.toLowerCase()+' near me'));set('[data-h]',d.h);set('[data-s]',d.s);set('[data-c]',d.c);set('[data-ad]',d.ad);set('[data-rc]',d.rc);set('[data-url]',(n.toLowerCase().replace(/&/g,'and').replace(/[^a-z0-9]+/g,'').slice(0,24))||'yourbusiness');var im='url('+(k==='street'?'/img/video/street-day.jpg':'/img/home/'+k+'.jpg')+')';[S,M].forEach(function(e){if(!e)return;e.style.setProperty('--ac',d.a);e.setAttribute('data-v',d.v);e.style.setProperty('--img',im)});return k}
  function cycle(){stop();if(rm)return;cyc=setInterval(function(){ci=(ci+1)%order.length;show(order[ci])},5200)}
  function stop(){if(cyc){clearInterval(cyc);cyc=null}}
  function step(n){P.setAttribute('data-step',n)}
  function confetti(){var c=P.querySelector('.cf');c.textContent='';var cols=['#ffd43b','#1f3cff','#fff'];for(var i=0;i<26;i++){var s=document.createElement('i');s.style.left=(4+Math.random()*92)+'%';s.style.background=cols[i%3];s.style.animationDelay=(Math.random()*.5)+'s';s.style.transform='rotate('+(Math.random()*180)+'deg)';c.appendChild(s)}}
  function run(){tm.forEach(clearTimeout);tm=[];stop();show(paint());step(1);
    if(window.innerWidth<861)setTimeout(function(){var y=S.getBoundingClientRect().top+window.pageYOffset-84;window.scrollTo({top:y,behavior:rm?'auto':'smooth'})},60);
    if(rm){step(4);return}
    tm.push(setTimeout(function(){step(2)},1400),setTimeout(function(){step(3);confetti()},3000),setTimeout(function(){step(4)},4600))}
  P.querySelectorAll('[data-pick]').forEach(function(b){b.addEventListener('click',function(){if(!name()||inp.getAttribute('data-auto'))  {inp.value=b.getAttribute('data-pn');inp.setAttribute('data-auto','1')}forced=b.getAttribute('data-pick');run()})});
  var deb;inp.addEventListener('input',function(){forced=null;inp.removeAttribute('data-auto');clearTimeout(deb);deb=setTimeout(function(){var k=paint();if(name()){stop();if(k!==cur)show(k)}else if(P.getAttribute('data-step')==='0')cycle()},350)});
  P.querySelector('form').addEventListener('submit',function(e){e.preventDefault();inp.blur();run()});
  P.querySelector('[data-again]').addEventListener('click',function(){tm.forEach(clearTimeout);step(0);inp.value='';forced=null;inp.removeAttribute('data-auto');paint();ci=order.indexOf(cur);cycle();inp.focus()});
  /* tap a pop-up: show what they would have, as a picture, not a page of words */
  var TT={web:'Your website, built to get the call.',ad:'Your ads, in every format.',social:'Your page, growing every week.',google:'Your business, on the map.',inbox:'Enquiries in. Calls booked.'},pl=null;
  function openM(a){var v=a.getAttribute('data-view');M.querySelectorAll('.mv').forEach(function(e){e.hidden=e.getAttribute('data-view')!==v});M.querySelector('[data-mt]').textContent=TT[v];var mo=M.querySelector('[data-more]');mo.href=a.href;if(a.target){mo.target='_blank';mo.rel='noopener'}else{mo.removeAttribute('target')}
    M.querySelector('[data-mlab]').textContent=a.getAttribute('data-more-label')||'See how we do it';M.hidden=false;M.classList.remove('go');void M.offsetWidth;M.classList.add('go');document.documentElement.style.overflow='hidden';M.querySelector('.hxmx').focus();
    clearInterval(pl);if(v==='social'&&!rm){var box=M.querySelector('.mplus');pl=setInterval(function(){var c=document.createElement('i');c.textContent='+1 follower';c.style.left=(8+Math.random()*60)+'%';box.appendChild(c);setTimeout(function(){c.remove()},2200)},650)}}
  function closeM(){M.hidden=true;clearInterval(pl);document.documentElement.style.overflow=''}
  if(M){P.querySelectorAll('.hxp[data-view]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();openM(a)})});
    M.addEventListener('click',function(e){if(e.target===M||e.target.closest('.hxmx'))closeM()});document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!M.hidden)closeM()})}
  /* phones in Low Power Mode block autoplay and show a dead play button: start the video on the first touch, and keep the scene moving if it still cannot play (10 Dec 2026) */
  var V=L.street;function kick(){if(!V||!V.play||cur!=='street'||!V.paused)return;V.muted=true;var p=V.play();if(p&&p.then)p.then(function(){P.classList.remove('novid')}).catch(function(){P.classList.add('novid')})}
  if(V){V.muted=true;V.setAttribute('muted','');V.addEventListener('playing',function(){P.classList.remove('novid')});['touchend','click','keydown'].forEach(function(ev){document.addEventListener(ev,kick,{passive:true})});
    setTimeout(function(){if(V.paused&&cur==='street'){P.classList.add('novid');kick()}},1500)}
  paint();
  function warm(){order.forEach(load);cycle()}
  if(document.readyState==='complete')setTimeout(warm,600);else window.addEventListener('load',function(){setTimeout(warm,600)});
})();
