// Laura chat on every page. Talks to the Laura Worker; shows nothing until it's switched on.
(function(){
  var API='https://laura.clairson-uk.workers.dev', d=document, hist=[], cid=(window.crypto&&crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random().toString(36).slice(2)), busy=false, box, log, input, sendBtn, opened=false, asked=false;
  var BOOK='https://calendar.google.com/calendar/appointments/schedules/AcZssZ0OHbphkLA897QZ0DhZma5_RBxSkOfN_ePWVm3QwXuNDxi-IYwCIcQvBNrCsu7O_GAUziU_Ha9X';
  // Daily counts only: no personal data, no cookies.
  function track(k){try{fetch(API+'/event',{method:'POST',body:k,keepalive:true}).catch(function(){})}catch(e){}}
  var esc=function(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
  function fmt(t){
    var h=esc(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>')
      .replace(/(https?:\/\/[^\s<)]+|www\.clairson\.co\.uk[^\s<)]*)/g,function(u){var href=u.indexOf('http')===0?u:'https://'+u;return '<a href="'+href+'" target="'+(href.indexOf('clairson.co.uk')>-1?'_self':'_blank')+'" rel="noopener">'+u+'</a>'});
    return h.split(/\n{2,}/).map(function(p){
      var lines=p.split('\n');
      if(lines.every(function(l){return /^\s*(\d+\.|[-*])\s+/.test(l)})){
        var ol=/^\s*\d+\./.test(lines[0]);
        return '<'+(ol?'ol':'ul')+'>'+lines.map(function(l){return '<li>'+l.replace(/^\s*(\d+\.|[-*])\s+/,'')+'</li>'}).join('')+'</'+(ol?'ol':'ul')+'>';
      }
      return '<p>'+lines.join('<br>')+'</p>';
    }).join('');
  }
  function add(role,html,sources){
    var m=d.createElement('div');m.className='lm '+(role==='user'?'u':'l');m.innerHTML=html;
    if(sources&&sources.length){m.innerHTML+='<div class="lsrc">Sources: '+sources.map(function(s){return '<a href="'+esc(s.url)+'" target="_blank" rel="noopener">'+esc(s.title.slice(0,60))+'</a>'}).join(' · ')+'</div>'}
    log.appendChild(m);log.scrollTop=log.scrollHeight;return m;
  }
  function send(text){
    text=(text||'').trim();if(!text||busy)return;
    busy=true;sendBtn.disabled=true;input.value='';input.style.height='44px';
    var chips=box.querySelector('.lchips');if(chips)chips.remove();
    add('user',esc(text).replace(/\n/g,'<br>'));hist.push({role:'user',content:text});if(!asked){asked=true;track('ask')}
    var t=add('l','<span class="ldots"><i></i><i></i><i></i></span>');
    fetch(API+'/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:hist,convo:cid})})
      .then(function(r){return r.json().then(function(j){return {ok:r.ok,j:j}})})
      .then(function(x){
        t.remove();
        if(!x.ok||!x.j.reply){hist.pop();add('l',esc(x.j.error||'Something went wrong. Try again.'));return}
        hist.push({role:'assistant',content:x.j.reply});add('l',fmt(x.j.reply),x.j.sources);if(window.lauraSay)window.lauraSay(x.j.reply);acts();if(x.j.leadForm)leadForm();
      })
      .catch(function(){t.remove();hist.pop();add('l','I can\'t connect right now. Try again, or email <a href="mailto:clairson.uk@gmail.com">clairson.uk@gmail.com</a>.')})
      .then(function(){busy=false;sendBtn.disabled=false;input.focus()});
  }
  function acts(){
    var old=log.querySelector('.lacts');if(old)old.remove();
    var a=d.createElement('div');a.className='lacts';
    a.innerHTML='<a class="lbk" href="'+BOOK+'" target="_blank" rel="noopener">Book a free call</a><a data-k="prices" href="/pricing/">See prices</a><a data-k="check" href="/check/">Free Business Check</a>';
    a.querySelectorAll('a[data-k]').forEach(function(l){l.addEventListener('click',function(){track(l.getAttribute('data-k'))})});
    log.appendChild(a);log.scrollTop=log.scrollHeight;
  }
  var leadDone=false;
  function transcript(){return hist.map(function(m){return (m.role==='user'?'Visitor: ':'Laura: ')+m.content}).join('\n\n')}
  function leadForm(){
    if(leadDone||log.querySelector('.llead'))return;
    var f=d.createElement('form');f.className='lm l llead';
    f.innerHTML='<p><b>Get help from Clairson</b><br>We\'ll reply within one working day. Free, no obligation.</p>'
      +'<input name="name" placeholder="Your name" autocomplete="name" required maxlength="80">'
      +'<input name="email" type="email" placeholder="Your email" autocomplete="email" required maxlength="120">'
      +'<input name="business" placeholder="Your business and town (optional)" maxlength="200">'
      +'<label class="lcons"><input type="checkbox" name="consent"> Send my details and this chat to Clairson so they can reply. <a href="/privacy/#laura">Privacy</a></label>'
      +'<div class="lrow"><button type="submit">Send to Clairson</button><button type="button" class="lno">Not now</button></div><p class="lerr" role="status"></p>';
    log.appendChild(f);log.scrollTop=log.scrollHeight;
    f.querySelector('.lno').addEventListener('click',function(){f.remove()});
    f.addEventListener('submit',function(e){
      e.preventDefault();var g=function(n){return f.elements[n].value.trim()},err=f.querySelector('.lerr');
      if(!g('name')||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(g('email'))){err.textContent='Please add your name and a valid email.';return}
      if(!f.elements.consent.checked){err.textContent='Please tick the box so we can send it.';return}
      var b=f.querySelector('button[type=submit]');b.disabled=true;err.textContent='Sending…';
      fetch(API+'/lead',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:g('name'),email:g('email'),business:g('business'),need:(hist.filter(function(m){return m.role==='user'}).slice(-1)[0]||{}).content||'',page:location.pathname,consent:true,convo:cid,transcript:transcript()})})
        .then(function(r){return r.json().then(function(j){return {ok:r.ok,j:j}})})
        .then(function(x){if(!x.ok){b.disabled=false;err.textContent=x.j.error||'That didn\'t send. Try again.';return}
          leadDone=true;f.outerHTML='<div class="lm l"><p><b>Sent.</b> Clairson will reply to '+esc(g('email'))+' within one working day. Anything else I can help with meanwhile?</p></div>';log.scrollTop=log.scrollHeight})
        .catch(function(){b.disabled=false;err.textContent='That didn\'t send. Email clairson.uk@gmail.com instead.'});
    });
  }
  function open(prefill){
    box.classList.add('open');d.body.classList.add('laura-open');if(!opened){opened=true;track('open')}
    if(prefill){send(prefill)}else input.focus();
  }
  function build(){
    var w=d.createElement('div');w.id='laura';
    w.innerHTML='<button class="lfab" type="button" aria-label="Chat with Laura, our AI guide"><img src="/img/laura-studio.jpg" alt=""><span><b>Ask Laura</b><small>AI guide · any business question</small></span></button>'
     +'<section class="lbox" role="dialog" aria-label="Chat with Laura, Clairson\'s AI guide"><header><img src="/img/laura-studio.jpg" alt=""><div><b>Laura</b><small><span class="ltag">AI guide</span> Growth, ads, social, admin</small></div><button type="button" class="lx" aria-label="Close chat">×</button></header>'
     +'<button type="button" class="lget">Want Clairson to help? Send your details</button>'
     +'<div class="llog" aria-live="polite"><div class="lm l"><p>Hi, I\'m Laura, Clairson\'s AI guide. Ask me anything about getting more customers: Google, your website, ads, social media, reviews, pricing or the admin side.</p></div></div>'
     +'<div class="lchips"><button type="button">How do I get more Google reviews?</button><button type="button">Are Facebook ads worth it for a small business?</button><button type="button">What should I sort before I start trading?</button></div>'
     +'<form class="lform"><textarea rows="1" maxlength="1500" placeholder="Ask Laura anything…" aria-label="Your message"></textarea><button type="button" class="lmic" aria-label="Ask by voice" hidden><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button><button type="submit" aria-label="Send">↑</button></form>'
     +'<p class="lnote">Laura is an AI and can make mistakes. Don\'t share passwords or bank details. <a href="/privacy/#laura">Privacy</a></p></section>';
    d.body.appendChild(w);box=w;log=w.querySelector('.llog');input=w.querySelector('textarea');sendBtn=w.querySelector('.lform button[type=submit]');
    w.querySelector('.lfab').addEventListener('click',function(){open()});
    w.querySelector('.lget').addEventListener('click',function(){leadForm()});
    function shut(){box.classList.add('closing');box.classList.remove('open');d.body.classList.remove('laura-open');setTimeout(function(){box.classList.remove('closing')},230)}
    w.querySelector('.lx').addEventListener('click',shut);
    w.querySelector('.lform').addEventListener('submit',function(e){e.preventDefault();send(input.value)});
    input.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send(input.value)}});
    function grow(){input.style.height='44px';var h=Math.min(input.scrollHeight+3,120);input.style.height=h+'px';input.style.overflowY=h>=120?'auto':'hidden'}
    input.addEventListener('input',grow);
    // Voice: speak a question (free, uses the browser's own speech tools; no extra AI credits).
    (function(){
      var SR=window.SpeechRecognition||window.webkitSpeechRecognition, mb=w.querySelector('.lmic'), rec=null, on=false, byVoice=false, said='';
      var tts=window.speechSynthesis;
      function plain(t){return String(t).replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/https?:\/\/\S+/g,'the link').replace(/[*_#>`]/g,'').replace(/\n+/g,'. ')}
      function stopTalk(){if(tts)tts.cancel()}
      window.lauraSay=function(t){if(!byVoice||!tts)return;byVoice=false;try{stopTalk();var u=new SpeechSynthesisUtterance(plain(t));u.lang='en-GB';var v=tts.getVoices().filter(function(x){return /en-GB/i.test(x.lang)});var f=v.filter(function(x){return /female|libby|sonia|serena|kate|martha|google uk english female/i.test(x.name)});if(f[0]||v[0])u.voice=f[0]||v[0];u.rate=1.03;tts.speak(u)}catch(e){}};
      if(!SR||!mb)return;
      mb.hidden=false;
      function stop(){if(rec){try{rec.stop()}catch(e){}}}
      mb.addEventListener('click',function(){
        if(on){stop();return}
        stopTalk();rec=new SR();rec.lang='en-GB';rec.interimResults=true;rec.continuous=false;said='';
        rec.onstart=function(){on=true;mb.classList.add('on');mb.setAttribute('aria-label','Stop and send');input.placeholder='Listening… speak now'};
        rec.onresult=function(e){var t='';for(var i=0;i<e.results.length;i++)t+=e.results[i][0].transcript;said=t;input.value=t;grow()};
        rec.onerror=function(e){if(e.error==='not-allowed'||e.error==='service-not-allowed')add('l','I can\'t hear you because the microphone is blocked. Allow it in your browser settings, or type your question instead.')};
        rec.onend=function(){on=false;mb.classList.remove('on');mb.setAttribute('aria-label','Ask by voice');input.placeholder='Ask Laura anything…';if(said.trim()){byVoice=true;track('voice');send(said)}};
        try{rec.start()}catch(e){}
      });
      w.querySelector('.lx').addEventListener('click',function(){stop();stopTalk()});
    })();

    // On phones, fit the chat to the space above the keyboard.
    if(window.visualViewport){var fit=function(){if(innerWidth<=560&&box.classList.contains('open')){box.querySelector('.lbox').style.height=(visualViewport.height-20)+'px'}else{box.querySelector('.lbox').style.height=''}};visualViewport.addEventListener('resize',fit);box.addEventListener('click',fit)}
    w.querySelectorAll('.lchips button').forEach(function(b){b.addEventListener('click',function(){send(b.textContent)})});
    d.addEventListener('keydown',function(e){if(e.key==='Escape'&&box.classList.contains('open'))shut()});
    d.addEventListener('click',function(e){var l=e.target.closest&&e.target.closest('a[href*="appointments/schedules"]');if(l)track('book')},true);
    window.lauraOpen=open;window.lauraAsk=function(q){open();if(q)setTimeout(function(){send(q)},350)};
    d.dispatchEvent(new Event('laura:ready'));
    setTimeout(function(){w.classList.add('in')},400);
  }
  // Main website: no Ask Laura chat any more (Isreal, 11 Dec 2026). The robot Laura leads to Laura Studio; only Clairson World keeps the chat.
  if(!/\/world\//.test(location.pathname)){
    var go=function(){track('open');location.href='/pro/'};window.lauraOpen=go;window.lauraAsk=go;
    d.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-laura]');if(b){e.preventDefault();go()}},true);
    var m=d.createElement('a');m.href='/pro/';m.id='lpro';m.innerHTML='<b>Laura Studio</b><small>Try your AI marketing crew free</small>';
    var st=d.createElement('style');st.textContent='#lpro{position:fixed;right:12px;bottom:76px;z-index:58;display:flex;flex-direction:column;background:#0d0f1a;color:#FFD43B;border:2px solid #FFD43B;border-radius:16px;padding:8px 14px;text-decoration:none;font:700 14px Inter,system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.35)}#lpro small{color:#fff;font-weight:500;font-size:11.5px}@media(min-width:700px){#lpro{display:none}}@media(max-width:699px){#lpro{flex-direction:row;align-items:center;gap:6px;padding:8px 13px;border-radius:99px}#lpro small{display:none}#lpro b::before{content:\'\';display:inline-block;width:20px;height:20px;margin-right:6px;vertical-align:-4px;border-radius:5px;background:url(/pro/icon-192.png?v=3) center/cover}}';
    d.head.appendChild(st);(d.body?d.body.appendChild(m):d.addEventListener('DOMContentLoaded',function(){d.body.appendChild(m)}));
    return;
  }
  fetch(API+'/health').then(function(r){return r.json()}).then(function(j){if(j&&j.ok)build()}).catch(function(){});
})();
