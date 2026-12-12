// Laura Studio page: crew show that cycles through the agents, and a two-question "which is right for me?" chooser
// (Isreal, 11 Dec 2026, 16:24 and 16:26).
(function(){
  var cs=document.querySelector('.cs');
  if(cs){var bs=[].slice.call(cs.querySelectorAll('.cs-b')),stage=cs.querySelector('.cs-stage'),i=0,t=null;
    var show=function(n){i=n;bs.forEach(function(b,k){b.classList.toggle('on',k===n);var p=cs.querySelector('[data-p="'+k+'"]'),v=cs.querySelector('[data-v="'+k+'"]');
      if(p){p.classList.toggle('on',k===n)}if(v){v.classList.toggle('on',k===n)}});
      stage.style.setProperty('--c',bs[n].style.getPropertyValue('--c'));
      [].slice.call(cs.querySelectorAll('[data-p="'+n+'"],[data-v="'+n+'"]')).forEach(function(el){var c=el.cloneNode(true);el.parentNode.replaceChild(c,el)});};
    var next=function(){if(!cs.classList.contains('paused'))show((i+1)%bs.length)};
    bs.forEach(function(b,k){b.addEventListener('click',function(){show(k);cs.classList.add('paused');clearTimeout(t);t=setTimeout(function(){cs.classList.remove('paused')},15000)})});
    cs.addEventListener('mouseenter',function(){cs.classList.add('paused')});cs.addEventListener('mouseleave',function(){cs.classList.remove('paused')});
    show(0);if(!matchMedia('(prefers-reduced-motion: reduce)').matches)setInterval(next,6000);}
  var ch=document.querySelector('.ch');if(!ch)return;
  var CALL='https://calendar.google.com/calendar/appointments/schedules/AcZssZ0OHbphkLA897QZ0DhZma5_RBxSkOfN_ePWVm3QwXuNDxi-IYwCIcQvBNrCsu7O_GAUziU_Ha9X';
  var Q=[['What do you need most?',[['diy','Ideas and posts I can do myself'],['done','Someone to do it all for me, ads included'],['custom','Just a website, or something specific'],['unsure','Not sure yet']]],
         ['Roughly how much a month for marketing?',[['low','Under £100'],['mid','£100 to £1,000'],['high','Over £1,000'],['skip','Rather not say']]]];
  var A={},step=0,qEl=ch.querySelector('.ch-q'),oEl=ch.querySelector('.ch-o'),dots=ch.querySelectorAll('.ch-dots i'),r=ch.querySelector('.ch-r');
  var R={pro:['Laura Studio','£39 a month, no set-up fee. Your AI crew plans, writes and researches; you post. Try 5 jobs free, no card.','/pro/','Start free'],
    growth:['Growth, done for you','£1,495 a month. We run your website, social media and ads on up to 3 platforms, with a strategy call every two weeks. Ad budget is paid separately, straight to the platform.',CALL,'Book a free 15-minute call'],
    custom:['Custom','A website on its own, a launch or more locations. Priced after a free 15-minute call, no obligation.',CALL,'Book a free 15-minute call'],
    call:['Start with a free call','15 minutes on Google Meet. We look at what you have and point you to what fits: Laura Studio, Growth or something custom. No obligation.',CALL,'Book a free 15-minute call']};
  function pick(){var n=A[0],b=A[1];if(n==='diy')return'pro';if(n==='custom')return'custom';if(n==='done')return b==='high'?'growth':'call';return b==='low'?'pro':'call'}
  function draw(){[].forEach.call(dots,function(d,k){d.classList.toggle('on',k<=step)});
    if(step>=Q.length){var k=pick(),x=R[k];qEl.textContent='Here’s what fits you';oEl.innerHTML='<button type="button" data-re="1">Start again</button>';
      r.innerHTML='<span class="eyebrow">Our suggestion</span><h3>'+x[0]+'</h3><p>'+x[1]+'</p><a class="btn y" href="'+x[2]+'"'+(x[2].indexOf('http')===0?' target="_blank" rel="noopener"':'')+'>'+x[3]+'</a>'+(k!=='pro'?' <a class="btn" href="/pro/" style="margin-left:6px">Or try Laura Studio free</a>':'');r.classList.add('on');
      oEl.querySelector('[data-re]').onclick=function(){A={};step=0;r.classList.remove('on');draw()};return}
    qEl.textContent=Q[step][0];oEl.innerHTML=Q[step][1].map(function(o){return'<button type="button" data-a="'+o[0]+'">'+o[1]+'</button>'}).join('');
    [].forEach.call(oEl.querySelectorAll('[data-a]'),function(b){b.onclick=function(){A[step]=b.dataset.a;step++;draw()}})}
  draw();
})();
(function(){var w=document.querySelector('[data-sw]');if(!w)return;var sw=w.querySelector('.sw2'),bs=sw.querySelectorAll('button');
  [].forEach.call(bs,function(b){b.addEventListener('click',function(){var n=b.dataset.s;sw.dataset.on=n;[].forEach.call(bs,function(x){x.classList.toggle('on',x===b)});
    [].forEach.call(w.querySelectorAll('[data-sc]'),function(c){var on=c.dataset.sc===n;c.hidden=!on;if(on){var k=c.cloneNode(true);c.parentNode.replaceChild(k,c)}})})})})();
