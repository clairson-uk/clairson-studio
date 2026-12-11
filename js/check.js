// Clairson Business Check: a guided check that runs entirely in the visitor's browser.
// Nothing is stored or sent unless the visitor chooses to email their plan.
(function(){
  var d=document, root=d.getElementById('bc');
  if(!root) return;
  var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var chat=d.getElementById('bc-chat'), opts=d.getElementById('bc-opts'), bar=d.getElementById('bc-bar'), res=d.getElementById('bc-res');
  var A={}, step=0;

  var TYPES={trades:'trades',beauty:'hair and beauty',food:'food and drink',retail:'shop',service:'local service'};
  var SEARCH={trades:'plumber',beauty:'hairdresser',food:'cafe',retail:'gift shop',service:'cleaner'};

  // q: question; area: which score it feeds; opts: [value, label, score]
  var Q=[
    {id:'type',q:"First, what kind of business do you run?",opts:[['trades','Trades: plumber, electrician, builder'],['beauty','Hair, beauty or wellness'],['food','Food and drink'],['retail','A shop or products'],['service','Another local service']]},
    {id:'town',text:true,q:"Which town or area do most of your customers come from?",ph:"For example: Milton Keynes"},
    {id:'gbp',area:'found',q:"Do you have a Google Business Profile? That's the box with your details on Google Maps.",opts:[['full',"Yes, and it's up to date",100],['old',"Yes, but I rarely touch it",50],['no',"No",0],['unsure',"I'm not sure",10]]},
    {id:'site',area:'found',q:"Do you have a website?",opts:[['good',"Yes, it works well on a phone and has a call button",100],['old',"Yes, but it's old or slow",45],['social',"Just a social media page",20],['no',"No",0]]},
    {id:'reviews',area:'trust',q:"Roughly how many Google reviews do you have?",opts:[['0',"None yet",0],['few',"1 to 9",35],['mid',"10 to 49",70],['lots',"50 or more",100]]},
    {id:'ask',area:'trust',q:"Do you ask happy customers to leave a review?",opts:[['always',"Every time",100],['some',"Sometimes",50],['never',"Never",0]]},
    {id:'enq',q:"How many enquiries (calls, messages, forms) do you get in a normal week?",opts:[['1',"0 to 2"],['4',"3 to 5"],['8',"6 to 10"],['15',"11 to 20"],['25',"More than 20"]]},
    {id:'missed',area:'response',q:"How many calls or messages a week go unanswered, or get answered too late?",opts:[['0',"None",100],['1.5',"1 or 2",60],['4',"3 to 5",25],['7',"6 or more",0]]},
    {id:'speed',area:'response',q:"When someone gets in touch, how fast do they usually hear back?",opts:[['hour',"Within the hour",100],['day',"The same day",60],['later',"The next day or later",10]]},
    {id:'post',area:'content',q:"How often do you post on social media?",opts:[['3',"3 or more times a week",100],['1',"About once a week",60],['rare',"Now and then",25],['never',"Never",0]]},
    {id:'ads',area:'content',q:"Have you paid for ads on Facebook, Google or TikTok?",opts:[['tracked',"Yes, and I know what each enquiry costs me",100],['unsure',"Yes, but I'm not sure they work",30],['never',"Never",55]]},
    {id:'value',q:"What's a typical job or sale worth to you?",opts:[['30',"Under £50"],['100',"£50 to £150"],['300',"£150 to £500"],['1000',"£500 to £2,000"],['3000',"Over £2,000"]]},
    {id:'cap',q:"Could you take on more work right now?",opts:[['lots',"Yes, plenty more"],['some',"A few more jobs a week"],['full',"No, I'm full"]]},
    {id:'admin',area:'admin',multi:true,q:"Last one. Which of these have you already sorted? Pick all that apply.",opts:[['hmrc',"Registered with HMRC"],['bank',"A separate business bank account"],['ins',"Business insurance"],['inv',"Proper invoices or invoicing software"],['books',"Bookkeeping kept up to date"],['ico',"Checked whether the ICO data fee applies to me"]]}
  ];
  var AREAS=[['found','Easy to find'],['trust','Trusted'],['response','Quick to reply'],['content','Seen every week'],['admin','Set up properly']];

  var esc=function(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
  var wait=function(ms){return new Promise(function(r){setTimeout(r,rm?0:ms)})};
  var scrollDown=function(){chat.scrollTop=chat.scrollHeight};

  function say(html){
    var typing=d.createElement('div');typing.className='m l typing';typing.innerHTML='<i></i><i></i><i></i>';chat.appendChild(typing);scrollDown();
    return wait(520).then(function(){typing.remove();var m=d.createElement('div');m.className='m l';m.innerHTML=html;chat.appendChild(m);scrollDown()});
  }
  function me(text){var m=d.createElement('div');m.className='m u';m.textContent=text;chat.appendChild(m);scrollDown()}

  // Back goes one question back, not off the page (Isreal, 11 Dec 2026)
  var popping=false,pushed=0;
  function goBack(fromPop){if(step<=0)return;var ms=chat.querySelectorAll('.m');for(var k=0;k<3&&ms.length-1-k>=0;k++)ms[ms.length-1-k].remove();step--;delete A[Q[step].id];if(!fromPop&&pushed>0){popping=true;pushed--;history.back();setTimeout(function(){popping=false},50)}ask(true)}
  window.addEventListener('popstate',function(){if(popping)return;if(step>0&&step<Q.length){pushed=Math.max(0,pushed-1);goBack(true)}});
  function ask(back){
    if(!back&&step>0&&step<Q.length){history.pushState({bc:step},'');pushed++}
    bar.style.width=Math.round(step/Q.length*100)+'%';
    if(step>=Q.length){opts.innerHTML='';return finish()}
    var q=Q[step];opts.innerHTML='';
    say(esc(q.q)).then(function(){
      if(q.text){
        opts.innerHTML='<form class="bc-text"><input id="bc-in" placeholder="'+esc(q.ph)+'" autocomplete="address-level2" aria-label="'+esc(q.q)+'"><button class="btn y" type="submit">Next</button><button class="btn o" type="button" data-skip>Skip</button></form>';
        var f=opts.querySelector('form'),inp=d.getElementById('bc-in');inp.focus();
        f.addEventListener('submit',function(e){e.preventDefault();var v=inp.value.trim();if(!v){inp.focus();return}A[q.id]=v.slice(0,40);me(A[q.id]);step++;ask()});
        f.querySelector('[data-skip]').addEventListener('click',function(){A[q.id]='';me('Skip');step++;ask()});if(step>0){var bk2=d.createElement('button');bk2.type='button';bk2.className='btn o';bk2.textContent='‹ Back';bk2.addEventListener('click',function(){goBack(false)});f.appendChild(bk2)}
        return;
      }
      opts.innerHTML=q.opts.map(function(o){return '<button type="button" class="bcc" data-v="'+o[0]+'"'+(q.multi?' aria-pressed="false"':'')+'>'+esc(o[1])+'</button>'}).join('')+(q.multi?'<button type="button" class="btn y" data-done>Show my results</button>':'');
      opts.querySelectorAll('.bcc').forEach(function(b){b.addEventListener('click',function(){
        if(q.multi){b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));return}
        A[q.id]=b.dataset.v;me(b.textContent);step++;ask();
      })});
      var done=opts.querySelector('[data-done]');
      if(done) done.addEventListener('click',function(){
        var on=[].slice.call(opts.querySelectorAll('.bcc[aria-pressed=true]'));
        A[q.id]=on.map(function(b){return b.dataset.v});
        me(on.length?on.map(function(b){return b.textContent}).join(', '):'None of these yet');step++;ask();
      });
      if(step>0){var bk=d.createElement('button');bk.type='button';bk.className='btn o';bk.textContent='‹ Back';bk.style.marginTop='6px';bk.addEventListener('click',function(){goBack(false)});opts.appendChild(bk)}
      var first=opts.querySelector('button');if(first&&!rm)first.focus({preventScroll:true});
    });
  }

  function scoreOf(id){var q=Q.filter(function(x){return x.id===id})[0];var o=q.opts.filter(function(x){return x[0]===A[id]})[0];return o?o[2]:0}
  function compute(){
    var S={found:(scoreOf('gbp')+scoreOf('site'))/2,trust:(scoreOf('reviews')+scoreOf('ask'))/2,response:(scoreOf('missed')+scoreOf('speed'))/2,content:(scoreOf('post')+scoreOf('ads'))/2,admin:(A.admin||[]).length/6*100};
    Object.keys(S).forEach(function(k){S[k]=Math.round(S[k])});
    var total=Math.round((S.found*1.3+S.trust+S.response*1.3+S.content*.8+S.admin*.6)/5);
    var missed=+A.missed||0, value=+A.value||0;
    var leak=Math.round(missed*4.33*value*0.5/10)*10; // half of missed enquiries assumed to turn into work
    return {S:S,total:Math.min(100,total),leak:leak,missed:missed,value:value};
  }

  function actions(R){
    var t=A.type||'service', town=A.town||'your area', s=SEARCH[t]||'business';
    var L=[];
    if(A.gbp==='no'||A.gbp==='unsure') L.push(['found',"Claim your free Google Business Profile","At business.google.com. Add your phone number, the areas you cover, opening hours and five real photos. It's what shows when people search \""+s+" near me\" in "+esc(town)+"."]);
    if(A.gbp==='old') L.push(['found',"Bring your Google profile back to life","New photos, your main services with prices, and one update a week. An active profile looks open for business."]);
    if(A.site==='no'||A.site==='social') L.push(['found',"Get a one-page site with a call button at the top","Your price, your area and your number, one tap away. A social page alone is hard to find on Google."]);
    if(A.site==='old') L.push(['found',"Test your website on your phone today","If the call button isn't on screen the moment it opens, move it to the top. That's where most of your customers will see it."]);
    if(A.ask!=='always') L.push(['trust',"Ask for a review after every job","Text your last five happy customers your Google review link today, then make it part of finishing every job."]);
    if(R.missed>0) L.push(['response',"Stop losing missed calls","Set up an auto-reply text for calls you can't take, saying when you'll call back. Then call back the same day."]);
    if(A.speed==='later') L.push(['response',"Reply the same day, every time","Even \"Got it, I'll call you at 5\" keeps the customer from ringing the next name on Google."]);
    if(A.post==='rare'||A.post==='never') L.push(['content',"Post one real job a week","A short video or photo: the before, the after and one tip. Real work shows people exactly what they'll get."]);
    if(A.ads==='unsure') L.push(['content',"Work out what each enquiry costs you","Ad spend divided by enquiries. If you can't work it out, stop raising the budget until tracking is fixed."]);
    if(A.cap==='full') L.push(['content',"You're full: choose better work, not more","Use your profile and posts to attract the jobs you want most, and review your prices."]);
    var order={};AREAS.forEach(function(a){order[a[0]]=R.S[a[0]]});
    L.sort(function(a,b){return order[a[0]]-order[b[0]]});
    if(R.leak>0){var i=L.findIndex(function(x){return x[1]==="Stop losing missed calls"});if(i>0)L.unshift(L.splice(i,1)[0])}
    return L.slice(0,4);
  }
  var ADMIN=[['hmrc',"Register with HMRC","Tell HMRC you're self-employed, or set up a company. Search \"register for Self Assessment\" on GOV.UK."],['bank',"Open a separate business bank account","It keeps tax, records and invoices simple."],['ins',"Get business insurance quotes","Public liability is common for anyone working in customers' homes or premises."],['inv',"Use proper invoices","Your business name, the date, what you did, the price and when payment is due."],['books',"Book 30 minutes a week for your books","Receipts and income kept up to date make tax time much easier."],['ico',"Check the ICO data protection fee","The ICO has a short online check to see whether it applies to you."]];

  function finish(){
    bar.style.width='100%';
    var steps=["Reading your answers","Checking how easy you are to find","Checking trust and reviews","Working out what missed enquiries cost you","Checking your admin","Writing your plan"];
    var scan=d.createElement('div');scan.className='m l scan';scan.innerHTML='<b>Building your report</b><ul>'+steps.map(function(s){return '<li>'+s+'</li>'}).join('')+'</ul>';
    chat.appendChild(scan);scrollDown();
    var lis=scan.querySelectorAll('li'),p=Promise.resolve();
    lis.forEach(function(li){p=p.then(function(){li.classList.add('go');return wait(420)}).then(function(){li.classList.add('ok')})});
    p.then(function(){return say("Done. Your report is ready below.")}).then(function(){render(compute())});
  }

  function render(R){
    var L=actions(R), missingAdmin=ADMIN.filter(function(a){return (A.admin||[]).indexOf(a[0])<0});
    var weakest=AREAS.slice().sort(function(a,b){return R.S[a[0]]-R.S[b[0]]});
    var growth=(A.ads==='unsure'||A.ads==='tracked'||+A.value>=300)&&A.cap!=='full';
    var plan=growth?['Growth','Everything in Presence, plus ads run for you on up to three platforms, a new campaign every month and a strategy call every two weeks.']:['Presence','A phone-first website, your Google and social profiles set up properly, posts every week, replies handled and a monthly report.'];
    var label=R.total>=75?'Strong. A few gaps to close.':R.total>=50?'Good base, but customers are slipping away.':R.total>=30?'Customers are finding it hard to choose you.':'Big room to grow. The fixes below are quick.';
    var C=2*Math.PI*52;
    var leakHtml=R.leak>0
      ? '<div class="leak"><span class="k">Missed-enquiry cost, from your answers</span><b>About £<span class="cu" data-to="'+R.leak+'">'+R.leak.toLocaleString('en-GB')+'</span> a month</b><p>You told us about '+(R.missed===1.5?'1 or 2':R.missed===4?'3 to 5':'6 or more')+' missed enquiries a week and a typical job worth '+(R.value>=3000?'over £2,000':'around £'+R.value.toLocaleString('en-GB'))+'. If even half of those would have booked, that\'s the work going to someone else. An estimate, not a promise.</p></div>'
      : '<div class="leak ok"><span class="k">Missed enquiries</span><b>None. Nice work.</b><p>You answer everyone, which most small businesses don\'t. Now the job is getting more people to find you.</p></div>';
    res.innerHTML=
      '<div class="rhead"><div class="ring" style="--c:'+C+';--o:'+(C*(1-R.total/100))+'"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52"/><circle class="v" cx="60" cy="60" r="52"/></svg><span><b class="cu" data-to="'+R.total+'">'+R.total+'</b><small>out of 100</small></span></div>'
      +'<div><span class="k">Your Business Check score</span><h3>'+label+'</h3><p>Worked out from your answers, for a '+esc(TYPES[A.type]||'local')+' business'+(A.town?' in '+esc(A.town):'')+'.</p></div></div>'
      +'<div class="bars">'+AREAS.map(function(a){var v=R.S[a[0]];return '<div class="bar"><span>'+a[1]+'</span><i><em style="--w:'+v+'%" class="'+(v<40?'lo':v<70?'mid':'hi')+'"></em></i><b>'+v+'</b></div>'}).join('')+'</div>'
      +leakHtml
      +'<h3 class="sub">Your plan for this week</h3><p class="note">Free things you can do yourself, starting with your weakest area: '+weakest[0][1].toLowerCase()+'.</p>'
      +'<ol class="plan">'+L.map(function(x){return '<li><b>'+x[1]+'</b><span>'+x[2]+'</span></li>'}).join('')+'</ol>'
      +(missingAdmin.length?'<h3 class="sub">Your admin checklist</h3><p class="note">Information to check, not legal or tax advice.</p><ul class="adm">'+missingAdmin.map(function(x){return '<li><b>'+x[1]+'</b><span>'+x[2]+'</span></li>'}).join('')+'</ul>':'<div class="leak ok"><span class="k">Admin</span><b>All six sorted.</b><p>You\'re set up better than most. Keep the weekly bookkeeping habit.</p></div>')
      +'<div class="us"><span class="k">Or let Clairson do it for you</span><h3>'+plan[0]+' fits what you told us.</h3><p>'+plan[1]+'</p><div class="row"><a class="btn y" href="/contact/?need='+plan[0]+'">Book a free 15-minute call</a><a class="btn o" href="/pricing/">See prices</a></div></div>'
      +'<div class="row tools"><button type="button" class="btn y" data-laura hidden>Ask Laura about my results</button><button type="button" class="btn b" data-mail>Email me this plan</button><button type="button" class="btn o" data-copy>Copy my plan</button><button type="button" class="btn o" data-again>Start again</button></div><p class="note" id="bc-copied" role="status"></p>';
    res.hidden=false;
    requestAnimationFrame(function(){res.classList.add('in')});
    res.querySelectorAll('.cu').forEach(function(c){var to=+c.dataset.to;if(rm||!to)return;var st=null;var f=function(ts){st=st||ts;var k=Math.min(1,(ts-st)/1400);c.textContent=Math.round(to*(1-Math.pow(1-k,3))).toLocaleString('en-GB');if(k<1)requestAnimationFrame(f)};c.textContent='0';requestAnimationFrame(f)});
    setTimeout(function(){res.scrollIntoView({behavior:rm?'auto':'smooth',block:'start'})},150);

    var text=function(){
      var t='My Clairson Business Check\nScore: '+R.total+' out of 100\n\n'+AREAS.map(function(a){return a[1]+': '+R.S[a[0]]}).join('\n');
      if(R.leak>0) t+='\n\nEstimated missed-enquiry cost: about £'+R.leak.toLocaleString('en-GB')+' a month';
      t+='\n\nMy plan this week:\n'+L.map(function(x,i){return (i+1)+'. '+x[1]+': '+x[2]}).join('\n');
      if(missingAdmin.length) t+='\n\nAdmin to check:\n'+missingAdmin.map(function(x){return '- '+x[1]}).join('\n');
      t+='\n\nBusiness type: '+(TYPES[A.type]||'')+(A.town?'\nArea: '+A.town:'')+'\nSuggested plan: '+plan[0]+'\n\nwww.clairson.co.uk/check/';
      return t.replace(/&quot;/g,'"');
    };
    res.querySelector('[data-mail]').addEventListener('click',function(){
      location.href='mailto:clairson.uk@gmail.com?subject='+encodeURIComponent('My Business Check, score '+R.total)+'&body='+encodeURIComponent('Hi Clairson, here are my results. Please send me my plan and a link for a free call.\n\n'+text());
      d.getElementById('bc-copied').textContent='Your email app should open with your results ready. Just press send and we\'ll reply within one working day.';
    });
    res.querySelector('[data-copy]').addEventListener('click',function(){
      var done=function(){d.getElementById('bc-copied').textContent='Copied. Paste it into your notes so you can tick things off.'};
      if(navigator.clipboard) navigator.clipboard.writeText(text()).then(done,function(){d.getElementById('bc-copied').textContent='Copy didn\'t work in this browser. Use "Email me this plan" instead.'});
    });
    res.querySelector('[data-again]').addEventListener('click',function(){location.reload()});
    var lb=res.querySelector('[data-laura]');
    var showL=function(){if(window.lauraOpen)lb.hidden=false};showL();d.addEventListener('laura:ready',showL);
    lb.addEventListener('click',function(){window.lauraOpen('I just did the Business Check. '+text().replace('My Clairson Business Check\n','').split('\n\nBusiness type')[0]+'\n\nI run a '+(TYPES[A.type]||'local')+' business'+(A.town?' in '+A.town:'')+'. What should I focus on first, and how?')});
  }

  d.getElementById('bc-start').addEventListener('click',function(){
    root.classList.add('live');this.parentNode.remove();
    say("Hi, I'm Laura, Clairson's AI guide. Answer 14 quick questions and I'll show you where customers might be slipping away, and what to fix first.").then(function(){return say("It takes about two minutes. Nothing is saved or sent unless you choose to email your plan.")}).then(ask);
  });
})();
