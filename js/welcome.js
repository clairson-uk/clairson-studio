// First visit: a short intro of what Clairson does, then a small pop-up in the bottom corner that asks 3 quick questions
// and tailors the site to them (Isreal, 11 Dec 2026, 16:44: "not everyone is computer literate... ask them a couple
// of questions and it tailors the services to what they've given as replies"). Shown once; skippable; calm motion.
(function(){
  if(/^\/(pro|preview|check|privacy)\//.test(location.pathname))return;
  var d=document,LS=window.localStorage,get=function(k){try{return LS.getItem(k)}catch(e){return null}},set=function(k,v){try{LS.setItem(k,v)}catch(e){}};
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var CALL='https://calendar.google.com/calendar/appointments/schedules/AcZssZ0OHbphkLA897QZ0DhZma5_RBxSkOfN_ePWVm3QwXuNDxi-IYwCIcQvBNrCsu7O_GAUziU_Ha9X';
  var css='#cw-in{position:fixed;inset:0;z-index:200;background:radial-gradient(120% 80% at 50% 0%,#1d2556,#070a1a 70%);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px;font:16px/1.5 Inter,system-ui,sans-serif;transition:opacity .6s}'+
  '#cw-in.cw-out{opacity:0;pointer-events:none}#cw-in h2{font:800 clamp(30px,6vw,56px)/1.1 Inter,system-ui,sans-serif;margin:0 0 10px;letter-spacing:-.02em}#cw-in p{opacity:.8;margin:0 0 26px;max-width:520px}'+
  '#cw-in .cw-s{opacity:0;transform:translateY(14px);animation:cwi .7s forwards}#cw-in .cw-g{display:grid;grid-template-columns:repeat(4,minmax(0,150px));gap:12px}'+
  '#cw-in .cw-t{padding:16px 12px;border-radius:18px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14);opacity:0;transform:translateY(20px) scale(.95);animation:cwi .6s forwards}'+
  '#cw-in .cw-t i{display:block;font-style:normal;font-size:28px;margin-bottom:6px}#cw-in .cw-t b{display:block;font-size:15px}#cw-in .cw-t small{opacity:.7;font-size:12.5px}'+
  '#cw-in .cw-y{color:#FFD43B}#cw-in .cw-k{position:absolute;top:16px;right:16px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.2);color:#fff;border-radius:99px;padding:8px 16px;font:600 14px Inter,sans-serif;cursor:pointer}'+
  '#cw-in .cw-bar{position:absolute;left:0;bottom:0;height:4px;background:#FFD43B;animation:cwb 7s linear forwards}'+
  '@keyframes cwi{to{opacity:1;transform:none}}@keyframes cwb{from{width:0}to{width:100%}}'+
  '#cw-p{position:fixed;right:18px;bottom:92px;z-index:70;width:min(340px,calc(100vw - 28px));border-radius:20px;background:#0d1230;color:#fff;border:1px solid rgba(255,212,59,.55);box-shadow:0 20px 50px rgba(0,0,0,.35);padding:16px 16px 14px;font:15px/1.45 Inter,system-ui,sans-serif;transform:translateY(20px);opacity:0;transition:transform .45s,opacity .45s}'+
  '#cw-p.cw-show{transform:none;opacity:1}#cw-p .cw-h{display:flex;gap:10px;align-items:center;margin-bottom:10px}#cw-p .cw-av{width:34px;height:34px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff3b0,#FFD43B 45%,#c8961a);flex:0 0 34px;box-shadow:0 0 14px #FFD43B88}'+
  '#cw-p .cw-x{margin-left:auto;background:none;border:0;color:#fff;opacity:.6;font-size:20px;cursor:pointer;line-height:1}#cw-p .cw-q{font-weight:700;font-size:16px;margin:2px 0 10px}'+
  '#cw-p .cw-o{display:flex;flex-direction:column;gap:7px}#cw-p .cw-o button{text-align:left;padding:10px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.05);color:#fff;font:inherit;cursor:pointer}'+
  '#cw-p .cw-o button:hover{background:rgba(255,212,59,.18);border-color:#FFD43B}#cw-p .cw-dt{display:flex;gap:5px;margin-bottom:8px}#cw-p .cw-dt i{flex:1;height:4px;border-radius:4px;background:rgba(255,255,255,.15)}#cw-p .cw-dt i.cw-on{background:#FFD43B}'+
  '#cw-p .cw-r h3{margin:4px 0 6px;font-size:18px}#cw-p .cw-r p{margin:0 0 10px;opacity:.9;font-size:14px}#cw-p .cw-r a{display:block;text-align:center;padding:10px;border-radius:12px;margin-top:7px;font-weight:700;text-decoration:none}'+
  '#cw-p .cw-r a.cw-y{background:#FFD43B;color:#111}#cw-p .cw-r a.cw-l{border:1px solid rgba(255,255,255,.2);color:#fff}#cw-p .cw-sm{font-size:12px;opacity:.6;margin-top:8px}'+
  '#cw-chip{position:fixed;right:18px;bottom:92px;z-index:70;background:#0d1230;color:#fff;border:1px solid #FFD43B;border-radius:99px;padding:8px 14px;font:600 13.5px Inter,sans-serif;cursor:pointer;box-shadow:0 10px 30px rgba(0,0,0,.3)}'+
  '@media (max-width:640px){#cw-in .cw-g{grid-template-columns:repeat(2,minmax(0,1fr))}#cw-p,#cw-chip{right:12px;bottom:84px}}'+
  '@media (prefers-reduced-motion:reduce){#cw-in .cw-s,#cw-in .cw-t{animation:none;opacity:1;transform:none}#cw-p{transition:none}}';
  css+='.cwh h1{margin-bottom:6px}.cwh-l{margin:0 0 16px;opacity:.85;font-size:17px}.cwh-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}'+
  '.cwh-g a{display:flex;flex-direction:column;gap:2px;padding:14px;border-radius:16px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14);color:inherit;text-decoration:none;opacity:0;transform:translateY(14px);animation:cwi .55s forwards;animation-delay:var(--d);transition:background .2s,border-color .2s}'+
  '.cwh-g a:hover{background:rgba(255,212,59,.14);border-color:#FFD43B}.cwh-g i{font-style:normal;font-size:24px}.cwh-g b{font-size:16px}.cwh-g small{opacity:.72;font-size:12.5px;line-height:1.35}'+
  '.cwh-b{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px}.cwh-b .btn{flex:1 1 auto;justify-content:center}'+
  '@media (prefers-reduced-motion:reduce){.cwh-g a{animation:none;opacity:1;transform:none}}';
  var st=d.createElement('style');st.textContent=css;d.head.appendChild(st);
  var Q=[['What do you need most?',[['customers','More customers'],['website','A new or better website'],['social','Social media and videos'],['ads','Ads that bring people in'],['unsure','Not sure yet']]],
         ['Who should do the work?',[['diy','Me, with smart help'],['done','You, do it all for me'],['mix','A bit of both']]],
         ['Roughly how much a month for marketing?',[['low','Under £100'],['mid','£100 to £1,000'],['high','Over £1,000'],['skip','Rather not say']]]];
  var PAGE={website:['/websites/','See our websites'],social:['/social-media/','See social media'],ads:['/ads/','See how we run ads'],customers:['/how-we-work/','See how we work'],unsure:['/work/','See our work']};
  function fit(a){if(a[1]==='diy')return 'pro';if(a[0]==='website'&&a[1]!=='diy')return 'custom';if(a[1]==='done'&&a[2]==='high')return 'growth';if(a[2]==='low')return 'pro';return 'call'}
  var R={pro:['Laura Studio','Your own AI marketing crew for £39 a month. It finds your competitors, plans your videos and posts, and gets you found on Google. Try 5 jobs free, no card.',['/pro/','Try Laura Studio free','y'],['/laura/','See what it does','l']],
    growth:['Growth, done for you','£1,495 a month. We run your website, social media and ads on up to 3 platforms, with a strategy call every two weeks. Ad budget is paid separately, straight to the platform.',[CALL,'Book a free 15-minute call','y'],['/pricing/','See what’s included','l']],
    custom:['A website, made for you','Priced after a free 15-minute call: a website on its own, a launch or more locations. No obligation.',[CALL,'Book a free 15-minute call','y'],['/websites/','See our websites','l']],
    call:['Start with a free call','15 minutes on Google Meet. We look at what you have and tell you honestly what fits: Laura Studio, Growth or something custom.',[CALL,'Book a free 15-minute call','y'],['/laura/','Or try Laura Studio free','l']]};
  var A=[],step=0,P=null;
  function hidePro(h){var e=d.getElementById('lpro');if(e)e.style.visibility=h?'hidden':''}
  function chip(){return;var c=d.getElementById('cw-chip');if(c)return;c=d.createElement('button');c.id='cw-chip';c.type='button';c.textContent='✨ Find what fits you';c.onclick=function(){c.remove();A=[];step=0;open()};d.body.appendChild(c)}
  function open(){if(!P){P=d.createElement('div');P.id='cw-p';P.setAttribute('role','dialog');P.setAttribute('aria-label','Find what fits you');d.body.appendChild(P)}draw();hidePro(true);requestAnimationFrame(function(){P.classList.add('cw-show')})}
  function close(){if(!P)return;P.classList.remove('cw-show');set('cw-closed',String(Date.now()));hidePro(false);setTimeout(function(){P&&P.remove();P=null;chip()},400)}
  function draw(){var head='<div class="cw-h"><span class="cw-av"></span><b>Laura</b><button class="cw-x" type="button" aria-label="Close">×</button></div>';
    if(step<Q.length){P.innerHTML=head+'<div class="cw-dt">'+Q.map(function(_,k){return'<i class="'+(k<=step?'cw-on':'')+'"></i>'}).join('')+'</div>'+(step?'':'<div class="cw-sm" style="margin:0 0 6px;opacity:.8">Hi, I’m Laura, Clairson’s AI assistant. 3 quick taps and I’ll show you what fits.</div>')+'<div class="cw-q">'+Q[step][0]+'</div><div class="cw-o">'+Q[step][1].map(function(o){return'<button type="button" data-a="'+o[0]+'">'+o[1]+'</button>'}).join('')+'</div>';
      [].forEach.call(P.querySelectorAll('[data-a]'),function(b){b.onclick=function(){A[step]=b.dataset.a;step++;draw()}})}
    else{var k=fit(A),x=R[k],pg=PAGE[A[0]];set('cw-fit',JSON.stringify({need:A[0],who:A[1],budget:A[2],fit:k,at:Date.now()}));
      P.innerHTML=head+'<div class="cw-r"><span style="font-size:12px;font-weight:700;letter-spacing:.06em;color:#FFD43B">WHAT FITS YOU</span><h3>'+x[0]+'</h3><p>'+x[1]+'</p>'+[x[2],x[3]].concat(pg&&k!=='pro'&&pg[0]!==x[3][0]?[[pg[0],pg[1],'l']]:[]).map(function(l){return'<a class="cw-'+l[2]+'" href="'+l[0]+'"'+(l[0].indexOf('http')===0?' target="_blank" rel="noopener"':'')+'>'+l[1]+'</a>'}).join('')+'<div class="cw-sm"><a href="#" data-re style="display:inline;padding:0;color:#9fd0ff;font-weight:400">Start again</a></div></div>';
      P.querySelector('[data-re]').onclick=function(e){e.preventDefault();A=[];step=0;draw()}}
    P.querySelector('.cw-x').onclick=close}
  function intro(done){var o=d.createElement('div');o.id='cw-in';o.setAttribute('role','dialog');o.setAttribute('aria-label','Welcome to Clairson');
    o.innerHTML='<button class="cw-k" type="button">Skip</button><h2 class="cw-s"><span class="cw-y">Welcome.</span></h2><p class="cw-s" style="animation-delay:.5s">We help UK businesses get found and get customers.</p><div class="cw-g">'+
      [['🌐','Websites','built and kept up to date'],['🎬','Social media','posts and short videos'],['📣','Ads','Facebook, Instagram, TikTok, Google'],['<img src="/pro/icon-192.png?v=3" alt="" style="width:1.15em;height:1.15em;border-radius:22%;vertical-align:-.18em;display:inline-block">','Laura Studio','your AI crew, £39 a month']].map(function(t,i){return'<div class="cw-t" style="animation-delay:'+(1.1+i*.35)+'s"><i>'+t[0]+'</i><b>'+t[1]+'</b><small>'+t[2]+'</small></div>'}).join('')+
      '</div><p class="cw-s" style="animation-delay:3.2s;margin-top:26px;color:#FFD43B;opacity:1">Let’s find what fits you</p><span class="cw-bar"></span>';
    d.body.appendChild(o);var end=function(){if(!o.parentNode)return;o.classList.add('cw-out');setTimeout(function(){o.remove();done()},600)};
    o.querySelector('.cw-k').onclick=end;var t=setTimeout(end,7000);d.addEventListener('keydown',function e(ev){if(ev.key==='Escape'){clearTimeout(t);end();d.removeEventListener('keydown',e)}})}
  window.cwOpen=function(){A=[];step=0;open()};
  function start(){[].forEach.call(d.querySelectorAll('[data-cwfit]'),function(b){b.addEventListener('click',function(){window.cwOpen()})});
    var seen=get('cw-intro');set('cw-intro','1');if(seen||get('cw-fit'))return;setTimeout(function(){if(!P)open()},4000)}
  if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',start);else start();
  // Welcome box on the home page: hide it to see the pictures, bring it back with one tap, both smooth
  // (Isreal, 11 Dec 2026, 19:31: "people can't see the imagery... close it... open it up again... very smooth").
  // The floating buttons (Laura Studio, Book a free call) stay, but glide in once the box is out of the way.
  (function(){var H=d.querySelector('.hxpanel'),W=H&&H.querySelector('.cwh');if(!W)return;
    var s2=d.createElement('style');s2.textContent=
      '.hxpanel{position:relative;transition:opacity .45s ease,transform .5s cubic-bezier(.2,.8,.2,1),filter .45s ease}'+
      '.hxpanel.cw-hid{opacity:0;transform:translateY(24px) scale(.96);filter:blur(4px);pointer-events:none}'+
      '.cw-close{position:absolute;top:12px;right:12px;width:36px;height:36px;border-radius:50%;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.08);color:#fff;font:600 20px/1 Inter,sans-serif;cursor:pointer;display:grid;place-items:center;transition:background .2s,transform .2s}'+
      '.cw-close:hover{background:rgba(255,212,59,.25);transform:rotate(90deg)}'+
      '.cw-reopen{position:absolute;left:50%;top:16px;z-index:5;transform:translate(-50%,-14px);opacity:0;pointer-events:none;background:rgba(8,10,22,.78);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);color:#fff;border:1px solid #FFD43B;border-radius:99px;padding:11px 20px;font:700 15px Inter,sans-serif;cursor:pointer;box-shadow:0 12px 30px rgba(0,0,0,.35);transition:opacity .4s ease .15s,transform .5s cubic-bezier(.2,.8,.2,1) .15s;white-space:nowrap}'+
      '.cw-reopen.cw-on{opacity:1;transform:translate(-50%,0);pointer-events:auto}'+
      '#lpro,.pbar{transition:opacity .45s ease,transform .5s cubic-bezier(.2,.8,.2,1)}'+
      'body.cw-boxon #lpro,body.cw-boxon .pbar{opacity:0;transform:translateY(18px);pointer-events:none}'+
      '@media (prefers-reduced-motion:reduce){.hxpanel,.cw-reopen,#lpro,.pbar{transition:opacity .2s}.hxpanel.cw-hid{transform:none;filter:none}}';
    d.head.appendChild(s2);
    var x=d.createElement('button');x.type='button';x.className='cw-close';x.setAttribute('aria-label','Hide this box to see the pictures');x.textContent='×';H.appendChild(x);
    var hero=H.closest('section')||H.parentNode;if(getComputedStyle(hero).position==='static')hero.style.position='relative';
    var r=d.createElement('button');r.type='button';r.className='cw-reopen';r.textContent='Show welcome';hero.appendChild(r);
    var shut=false,inView=true;
    function paint(){d.body.classList.toggle('cw-boxon',!shut&&inView)}
    function hide(){shut=true;H.classList.add('cw-hid');H.setAttribute('aria-hidden','true');r.classList.add('cw-on');try{sessionStorage.setItem('cw-box','0')}catch(e){}paint();setTimeout(function(){r.focus({preventScroll:true})},500)}
    function show(){shut=false;r.classList.remove('cw-on');H.classList.remove('cw-hid');H.removeAttribute('aria-hidden');try{sessionStorage.setItem('cw-box','1')}catch(e){}paint();setTimeout(function(){x.focus({preventScroll:true})},500)}
    x.onclick=hide;r.onclick=show;
    if('IntersectionObserver' in window)new IntersectionObserver(function(es){inView=es[0].intersectionRatio>.35;paint()},{threshold:[0,.35,.6]}).observe(H);
    try{if(sessionStorage.getItem('cw-box')==='0')hide()}catch(e){}
    paint()})();

})();
