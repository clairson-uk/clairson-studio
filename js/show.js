// Service page showcase: tap a feature to see it; moves on by itself every 5.5s until someone taps (Isreal, 11 Dec 2026, 22:04)
(function(){document.querySelectorAll('.swc').forEach(function(W){var T=W.querySelectorAll('[data-sw]'),S=W.querySelectorAll('[data-ss]'),D=W.querySelectorAll('.sw-dots i'),k=0,auto=true,tm=null,seen=false;
  function go(i,user){k=i;T.forEach(function(t,j){t.classList.toggle('on',j===i);t.classList.remove('run')});S.forEach(function(s,j){s.hidden=j!==i});D.forEach(function(d,j){d.classList.toggle('on',j===i)});
    if(user){auto=false;clearTimeout(tm)}else if(auto&&seen){void T[i].offsetWidth;T[i].classList.add('run');clearTimeout(tm);tm=setTimeout(function(){go((k+1)%T.length)},5500)}
    if(user&&innerWidth<860)T[i].scrollIntoView({behavior:'smooth',block:'nearest',inline:'start'})}
  T.forEach(function(t,j){t.addEventListener('click',function(){go(j,true)})});
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)auto=false;
  if('IntersectionObserver' in window)new IntersectionObserver(function(es){if(es[0].isIntersecting&&!seen){seen=true;go(0)}},{threshold:.35}).observe(W);else{seen=true;go(0)}})})();
