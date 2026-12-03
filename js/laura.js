// Laura chat on every page. Talks to the Laura Worker; shows nothing until it's switched on.
(function(){
  var API='https://laura.clairson.co.uk', d=document, hist=[], busy=false, box, log, input, sendBtn;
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
    busy=true;sendBtn.disabled=true;input.value='';
    var chips=box.querySelector('.lchips');if(chips)chips.remove();
    add('user',esc(text).replace(/\n/g,'<br>'));hist.push({role:'user',content:text});
    var t=add('l','<span class="ldots"><i></i><i></i><i></i></span>');
    fetch(API+'/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:hist})})
      .then(function(r){return r.json().then(function(j){return {ok:r.ok,j:j}})})
      .then(function(x){
        t.remove();
        if(!x.ok||!x.j.reply){hist.pop();add('l',esc(x.j.error||'Something went wrong. Try again.'));return}
        hist.push({role:'assistant',content:x.j.reply});add('l',fmt(x.j.reply),x.j.sources);
      })
      .catch(function(){t.remove();hist.pop();add('l','I can\'t connect right now. Try again, or email <a href="mailto:clairson.uk@gmail.com">clairson.uk@gmail.com</a>.')})
      .then(function(){busy=false;sendBtn.disabled=false;input.focus()});
  }
  function open(prefill){
    box.classList.add('open');d.body.classList.add('laura-open');
    if(prefill){send(prefill)}else input.focus();
  }
  function build(){
    var w=d.createElement('div');w.id='laura';
    w.innerHTML='<button class="lfab" type="button" aria-label="Chat with Laura, our AI guide"><img src="/img/laura-studio.jpg" alt=""><span><b>Ask Laura</b><small>AI guide · any business question</small></span></button>'
     +'<section class="lbox" role="dialog" aria-label="Chat with Laura, Clairson\'s AI guide"><header><img src="/img/laura-studio.jpg" alt=""><div><b>Laura</b><small><span class="ltag">AI guide</span> Growth, ads, social, admin</small></div><button type="button" class="lx" aria-label="Close chat">×</button></header>'
     +'<div class="llog" aria-live="polite"><div class="lm l"><p>Hi, I\'m Laura, Clairson\'s AI guide. Ask me anything about getting more customers: Google, your website, ads, social media, reviews, pricing or the admin side.</p></div></div>'
     +'<div class="lchips"><button type="button">How do I get more Google reviews?</button><button type="button">Are Facebook ads worth it for a small business?</button><button type="button">What should I sort before I start trading?</button></div>'
     +'<form class="lform"><textarea rows="1" maxlength="1500" placeholder="Ask Laura anything…" aria-label="Your message"></textarea><button type="submit" aria-label="Send">↑</button></form>'
     +'<p class="lnote">Laura is an AI and can make mistakes. Don\'t share passwords or bank details. <a href="/privacy/#laura">Privacy</a></p></section>';
    d.body.appendChild(w);box=w;log=w.querySelector('.llog');input=w.querySelector('textarea');sendBtn=w.querySelector('.lform button');
    w.querySelector('.lfab').addEventListener('click',function(){open()});
    w.querySelector('.lx').addEventListener('click',function(){box.classList.remove('open');d.body.classList.remove('laura-open')});
    w.querySelector('.lform').addEventListener('submit',function(e){e.preventDefault();send(input.value)});
    input.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send(input.value)}});
    input.addEventListener('input',function(){input.style.height='auto';input.style.height=Math.min(input.scrollHeight,120)+'px'});
    w.querySelectorAll('.lchips button').forEach(function(b){b.addEventListener('click',function(){send(b.textContent)})});
    d.addEventListener('keydown',function(e){if(e.key==='Escape'&&box.classList.contains('open')){box.classList.remove('open');d.body.classList.remove('laura-open')}});
    window.lauraOpen=open;
    d.dispatchEvent(new Event('laura:ready'));
    setTimeout(function(){w.classList.add('in')},400);
  }
  fetch(API+'/health').then(function(r){return r.json()}).then(function(j){if(j&&j.ok)build()}).catch(function(){});
})();
