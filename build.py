# Builds every page of www.clairson.co.uk from one place, so the header, footer, prices and wording stay consistent.
# Run: python3 build.py   (writes index.html and the folder pages)
import json, os, hashlib, html as H

ROOT = os.path.dirname(os.path.abspath(__file__))
VER = hashlib.md5(open(os.path.join(ROOT,"css/site.css"),"rb").read()+open(os.path.join(ROOT,"js/site.js"),"rb").read()).hexdigest()[:8]
BOOK = "https://calendar.google.com/calendar/appointments/schedules/AcZssZ0OHbphkLA897QZ0DhZma5_RBxSkOfN_ePWVm3QwXuNDxi-IYwCIcQvBNrCsu7O_GAUziU_Ha9X"  # Google Calendar booking page (Mon to Sat, 3pm to 7pm), made 5 Dec 2026
LV = hashlib.md5(open(os.path.join(ROOT,"css/laura.css"),"rb").read()+open(os.path.join(ROOT,"js/laura.js"),"rb").read()).hexdigest()[:8]  # Laura chat  # busts browser cache when styles change
L3 = hashlib.md5(open(os.path.join(ROOT,"js/laura3d.js"),"rb").read()).hexdigest()[:8]  # Laura in 3D beside the chat button
EMAIL = "clairson.uk@gmail.com"
PHONE = "07537 175345"
TEL = "+447537175345"

I = {  # line icons
 "web": '<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M3 8h18M8 21h8"/>',
 "ads": '<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1zM15 9a3 3 0 0 1 0 6M18 6a7 7 0 0 1 0 12"/>',
 "social": '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 6h4M9 12l2 2 4-4"/>',
 "strategy": '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
 "phone": '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
 "pin": '<path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
 "star": '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
 "clock": '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 "key": '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3"/>',
 "chart": '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
 "chat": '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
 "video": '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3"/>',
 "target": '<circle cx="12" cy="12" r="9"/><path d="M12 3v4M12 17v4M3 12h4M17 12h4"/>',
 "search": '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
 "mail": '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
 "users": '<circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 7 0 0 1 14 0M16 4a3.5 3.5 0 0 1 0 7M22 20a7 7 0 0 0-5-6.7"/>',
 "spark": '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>',
 "layers": '<path d="M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5"/>',
 "check": '<path d="M5 12l5 5L20 7"/>',
}
def ic(k, y=False): return f'<span class="ic{" y" if y else ""}"><svg viewBox="0 0 24 24" aria-hidden="true">{I[k]}</svg></span>'
AR = '<span class="ar" aria-hidden="true">→</span>'
LOGO = '<svg viewBox="0 0 30 30" aria-hidden="true"><rect width="30" height="30" rx="8" fill="#1f3cff"/><path d="M7 23 C 12 17, 10 11, 16 9 S 22 8, 24 6" stroke="#fff" stroke-width="3.2" fill="none" stroke-linecap="round"/><circle cx="24" cy="6" r="2.6" fill="#ffd43b"/></svg>'

SERV = [
 ("websites", "Websites", "web", "Phone-first sites that turn a visit into a call."),
 ("ads", "Ads that land", "ads", "Facebook, Instagram, Google and TikTok ads, run for you."),
 ("social-media", "Social media", "social", "Posts, short videos and replies, handled every week."),
 ("strategy", "Strategy", "strategy", "Who to reach, what to say and where to spend."),
]

def header(cur):
    sub = "".join(f'<a href="/{s}/">{ic(i)}<span><b>{n}</b><small>{d}</small></span></a>' for s, n, i, d in SERV)
    def a(href, label): return f'<a href="{href}"{" aria-current=page" if cur == href else ""}>{label}</a>'
    mob = "".join(f'<a href="/{s}/">{n}</a>' for s, n, _, _ in SERV)
    return f'''<header class="top"><div class="wrap">
  <a class="logo" href="/"><img class="ld" src="/img/brand/clairson-logo.svg" alt="Clairson" width="150" height="34"><img class="ln" src="/img/brand/clairson-logo-white.svg" alt="Clairson" width="150" height="34"></a>
  <nav class="menu" aria-label="Main"><div class="dd"><button type="button" aria-haspopup="true">Services ▾</button><div class="sub">{sub}</div></div>
  {a("/work/","Our work")}{a("/how-we-work/","How we work")}{a("/pricing/","Pricing")}{a("/laura/","Laura Studio")}{a("/check/","Free check")}</nav>
  <button class="mode" type="button" aria-label="Switch day or night"><span class="d"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg><b>Day</b></span><span class="n"><svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg><b>Night</b></span></button>
  <a class="btn y" href="{BOOK}" target="_blank" rel="noopener">Book a free call {AR}</a>
  <button class="burger" type="button" aria-label="Menu" aria-expanded="false"><span></span><span></span><span></span></button>
</div></header>
<nav class="mob" aria-label="Mobile">{mob}<a href="/work/">Our work</a><a href="/how-we-work/">How we work</a><a href="/pricing/">Pricing</a><a href="/laura/">Laura Studio</a><a href="/about/">About</a><a href="/faq/">Q&amp;A</a><a href="/check/">Free Business Check</a><a class="btn y" href="{BOOK}" target="_blank" rel="noopener">Book a free call {AR}</a></nav>'''

FOOT = f'''<a class="pbar btn y" href="{BOOK}" target="_blank" rel="noopener">Book a free call {AR}</a>
<footer><div class="wrap fgrid">
  <div><a class="logo" href="/"><img src="/img/brand/clairson-logo-white.svg" alt="Clairson" width="150" height="34"></a><p>Websites, ads, social media and strategy for UK businesses. Based in Milton Keynes, working anywhere in the UK by video call.</p></div>
  <div><h4>Services</h4><ul>{"".join(f'<li><a href="/{s}/">{n}</a></li>' for s, n, _, _ in SERV)}</ul></div>
  <div><h4>Clairson</h4><ul><li><a href="/work/">Our work</a></li><li><a href="/world/">Clairson World</a></li><li><a href="/how-we-work/">How we work</a></li><li><a href="/laura/">Laura Studio</a></li><li><a href="/pricing/">Pricing</a></li><li><a href="/about/">About</a></li><li><a href="/faq/">Q&amp;A</a></li><li><a href="/check/">Free Business Check</a></li><li><a href="/contact/">Contact</a></li></ul></div>
  <div><h4>Talk to us</h4><ul><li><a href="tel:{TEL}">{PHONE}</a></li><li><a href="mailto:{EMAIL}">{EMAIL}</a></li><li><a href="{BOOK}" target="_blank" rel="noopener">Book a free 15-minute call</a></li><li><a href="/contact/">Send us a message</a></li><li><a href="/privacy/">Privacy notice</a></li></ul><h4 style="margin-top:20px">Follow us</h4><ul><li><a href="https://www.tiktok.com/@clairsongroup" rel="noopener">TikTok</a></li><li><a href="https://www.instagram.com/clairsongroup/" rel="noopener">Instagram</a></li><li><a href="https://www.facebook.com/clairsongroup" rel="noopener">Facebook</a></li></ul></div>
</div><div class="wrap fbot"><span>© 2026 Clairson, Milton Keynes. Clairson is a trading name of Isreal, sole trader.</span><span>Laura is our AI guide. No cookies, no tracking.</span></div></footer>'''

def page(path, title, desc, body, cur="", robots=""):
    canon = "https://www.clairson.co.uk" + path
    out = f'''<!DOCTYPE html>
<html lang="en-GB" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{H.escape(desc)}">
<link rel="canonical" href="{canon}">{robots}
<meta property="og:title" content="{H.escape(title)}"><meta property="og:description" content="{H.escape(desc)}"><meta property="og:url" content="{canon}"><meta property="og:image" content="https://www.clairson.co.uk/img/work/svc-websites.jpg"><meta property="og:type" content="website">
<meta name="theme-color" content="#1f3cff">
<script>try{{var t=localStorage.getItem("cl-theme")||(matchMedia("(prefers-color-scheme: dark)").matches?"night":"day");if(t=="night")document.documentElement.dataset.theme="night"}}catch(e){{}}</script>

<link rel="icon" href="/img/brand/clairson-mark.svg" type="image/svg+xml"><link rel="icon" href="/img/brand/favicon-32.png" sizes="32x32"><link rel="apple-touch-icon" href="/img/brand/apple-touch-icon.png">
<link rel="preload" href="/fonts/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/fonts/bricolage-grotesque-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>

<link rel="stylesheet" href="/css/site.css?v={VER}">
<link rel="stylesheet" href="/css/type.css?v=1">
<link rel="stylesheet" href="/css/laura.css?v={LV}">
</head>
<body>
{header(cur)}
<main>
{body}
</main>
{FOOT}
<script src="/js/site.js?v={VER}" defer></script>
<script src="/js/laura.js?v={LV}" defer></script>
<script src="/js/laura3d.js?v={L3}" defer></script>
<script src="/js/welcome.js?v=6" defer></script>
</body>
</html>
'''
    d = os.path.join(ROOT, path.strip("/"))
    os.makedirs(d, exist_ok=True)
    open(os.path.join(d, "index.html"), "w").write(out)

# ---------- shared blocks ----------
def cta(h="Let's get you found.", p="Pick a time that suits you for a free 15-minute video call. No obligation, no app needed.", need=""):
    q = f"?need={need}" if need else ""
    return f'''<section class="band"><div class="wrap"><div class="cta rv"><div><h2>{h}</h2><p class="lede">{p}</p></div>
<div class="row"><a class="btn y" href="{BOOK}" target="_blank" rel="noopener">Book a free call {AR}</a><a class="btn o" href="/pro/">Try Laura Studio free</a></div></div></div></section>'''

def faq_html(items):
    return "".join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q, a in items)

def steps(items, n=None):
    n = n or len(items)
    return f'<div class="steps" style="--n:{n}">' + "".join(f'<div class="st rv d{min(i,3)}"><h3>{h}</h3><p>{p}</p></div>' for i, (h, p) in enumerate(items)) + '</div>'

def feats(items, slug=None):
    if not slug:
        return '<div class="feat">' + "".join(f'<div class="card rv d{i%3}">{ic(k)}<h3>{h}</h3><p>{p}</p></div>' for i, (k, h, p) in enumerate(items)) + '</div>'
    # "What you get" as a showcase you tap through: each feature shows itself on a phone or card (Isreal, 11 Dec 2026, 22:04)
    ph = {"websites": "barber", "ads": "cafe", "social-media": "florist", "strategy": "shop"}.get(slug, "shop")
    I = lambda f: f"/img/crew/{f}.jpg"
    def vis(k, h, idx):
        hl = h.lower()
        if "budget" in hl: return '<div class="sw-pay"><div class="sw-flow"><span>💳<small>Your card</small></span><i></i><span>📣<small>Facebook, Google, TikTok</small></span></div><b>Straight to the platform</b><small>We never hold your ad money</small></div>'
        if hl == "your accounts": return '<div class="sw-acc"><div><span>📸</span>@yourshop<em>Owner: you</em></div><div><span>🎵</span>@yourshop<em>Owner: you</em></div><div><span>👍</span>Your Shop<em>Owner: you</em></div><small>Everything stays in your name</small></div>'
        if "made for customers" in hl: return '<div class="sw-ppl"><span>👩</span><span>👨‍👧</span><span>🧑‍🎓</span><span>👵</span><b>Written for the people who buy</b></div>'
        if "channels" in hl: return '<div class="sw-chn"><div class="f"><span>📍 Google</span><em>First</em></div><div class="n"><span>📸 Instagram</span><em>Next</em></div><div class="l"><span>🎵 TikTok</span><em>Later</em></div><small>Where to show up first</small></div>'
        if "30 days" in hl: return '<div class="sw-30"><div class="d"><i>✓</i>Week 1<small>Profiles fixed</small></div><div class="d"><i>✓</i>Week 2<small>First posts out</small></div><div class="d n"><i>3</i>Week 3<small>First video</small></div><div class="d"><i>4</i>Week 4<small>Look at the numbers</small></div></div>'
        if "launch" in hl: return '<div class="sw-30"><div class="d"><i>1</i>Name and offer<small>What you sell, to who</small></div><div class="d n"><i>2</i>Get found<small>Google, socials, site</small></div><div class="d"><i>3</i>Opening push<small>Posts and a small ad</small></div></div>'
        if k == "phone": return f'<div class="sw-ph"><div class="sw-sc"><div class="sw-hero" style="background-image:url({I(ph)})"><b>Your shop</b></div><span class="sw-bt">📞 Call now</span><span class="sw-ln"></span><span class="sw-ln s"></span></div></div><div class="sw-lap"><div style="background-image:url({I(ph)})"></div></div>'
        if k == "clock": return '<div class="sw-speed"><svg viewBox="0 0 120 70"><path d="M10 65a50 50 0 0 1 100 0" class="tr"/><path d="M10 65a50 50 0 0 1 100 0" class="fl"/></svg><b>Fast</b><small>Loads in about a second</small></div>'
        if k == "target" and slug == "ads": return f'<div class="sw-map" style="background-image:url({I("shop")})"><span class="sw-ring"></span><span class="sw-ring r2"></span><span class="sw-pin">📍</span><small>People near you, likely to buy</small></div>'
        if k == "target": return f'<div class="sw-ph"><div class="sw-sc"><div class="sw-hero" style="background-image:url({I(ph)})"><b>Fresh cuts</b></div><span class="sw-pr">From £15</span><span class="sw-bt big">Book now</span><span class="sw-tap"></span></div></div>'
        if k == "star": return '<div class="sw-rev"><div class="sw-stars">★★★★★</div><b>Your real reviews</b><small>Shown where people decide, next to your prices and the book button</small></div>'
        if k == "pin": return f'<div class="sw-gm"><div class="sw-gc"><img src="{I(ph)}" alt=""><div><b>Your shop</b><small class="y">★★★★★ · Open now</small><small class="b"><span>📞 Call</span><span>🧭 Directions</span></small></div></div><span class="sw-pin2">📍</span></div>'
        if k == "key": return '<div class="sw-dom"><div class="sw-url"><span>🔒</span>yourshop.co.uk</div><b>Yours to keep</b><small>Your name on the domain</small></div>'
        if k == "video": return f'<div class="sw-ph"><div class="sw-sc vid" style="background-image:url({I(ph)})"><span class="sw-play">▶</span><span class="sw-cap">New this week</span><span class="sw-side">♥<br>💬<br>↗</span></div></div>'
        if k == "web": return f'<div class="sw-ph"><div class="sw-sc"><div class="sw-hero" style="background-image:url({I(ph)})"><b>£3 off today</b></div><span class="sw-in">Your name</span><span class="sw-in">Phone</span><span class="sw-bt">Send</span></div></div>'
        if k == "chart": return '<div class="sw-ch"><div class="sw-bars"><i style="--h:35%"></i><i style="--h:55%"></i><i style="--h:48%"></i><i style="--h:72%"></i><i style="--h:90%"></i></div><small>Spent · clicked · got in touch, every month</small></div>'
        if k == "users" and slug == "strategy": return '<div class="sw-ppl"><span>🧑‍🍳</span><span>👩‍💼</span><span>👨‍🔧</span><span>👵</span><b>Who buys, and why</b></div>'
        if k == "users": return '<div class="sw-call"><span class="sw-av">📞</span><b>One named contact</b><small>A call every two weeks</small></div>'
        if k == "layers":
            cells = "".join(('<i class="p">%d</i>' % d) if d in (1,3,5,8,10,12) else ('<i>%d</i>' % d) for d in range(1,15))
            return f'<div class="sw-cal"><div class="sw-cg">{cells}</div><small>A month of posts, planned around your busy times</small></div>'
        if k == "chat": return '<div class="sw-cm"><div class="q">Are you open Sunday?</div><div class="a">Yes, 10 till 4. See you then 👋</div><small>Replies handled for you</small></div>'
        if k == "check": return '<div class="sw-real"><span>✓</span><b>Real people only</b><small>No bought followers, ever</small></div>'
        if k == "search": return '<div class="sw-sr"><div class="sw-sb">🔍 <span>barber near me</span></div><div class="sw-rs"><i></i><i class="me"></i><i></i></div></div>'
        if k == "spark": return '<div class="sw-msg"><span>Walk in.</span><span>Walk out sharp.</span><small>The few words that make you the obvious choice</small></div>'
        if k == "video": return ''
        return f'<div class="sw-ph"><div class="sw-sc"><div class="sw-hero" style="background-image:url({I(ph)})"><b>{h}</b></div></div></div>'
    tabs = "".join(f'<button type="button" class="sw-t{" on" if i==0 else ""}" data-sw="{i}">{ic(k)}<span><b>{h}</b><small>{p}</small></span></button>' for i, (k, h, p) in enumerate(items))
    stage = "".join(f'<div class="sw-s" data-ss="{i}"{"" if i==0 else " hidden"}>{vis(k,h,i)}</div>' for i, (k, h, p) in enumerate(items))
    return f'<div class="swc rv"><div class="sw-l">{tabs}</div><div class="sw-st"><div class="sw-bg"></div>{stage}<div class="sw-dots">{"".join("<i></i>" for _ in items)}</div></div></div>'


MARQ = '<div class="mq" aria-label="Where we put your business"><div class="mqt">' + "".join(f"<span>{x}</span>" for x in ["Google Search", "Google Maps", "Facebook", "Instagram", "TikTok", "WhatsApp", "Your own website"] * 2) + "</div></div>"

# ---------- prices (match the live offer, 30 Nov 2026) ----------
TIERS = [
 dict(n="Free call", pr="£0", per="", set="15 minutes, by video", for_="For anyone thinking about a website, ads or social media.", cls="",
      groups=[("What happens", ["We look at where you are now: your website, Google profile and social pages", "We tell you what we'd do first, and what it would cost", "No obligation and no pushy follow-up", "No app needed, just a link"])],
      btn=("Book a free call", "BOOK", "o")),
 dict(n="Laura Studio", pr="£39", per=" a month", set="No set-up fee · 5 free jobs to try, no card", for_="For owners and creators who want to do it themselves, with an AI crew.", cls="",
      groups=[("Your AI crew", ["Finds your real competitors and what works for them", "Plans your videos scene by scene, with real examples", "Posts, captions, opening lines and a month's plan", "Replies to reviews, comments and messages", "Ad and offer ideas, or brand deals for creators"]),
              ("You stay in charge", ["You post it yourself", "Cancel any time"])],
      btn=("Try Laura Studio free", "/pro/", "y")),
 # Laura Studio Pro (Isreal, 12 Dec 2026, 09:51: "keep the thirty nine pound and then we're gonna go for 149"; name his pick, 09:53)
 dict(n="Laura Studio Pro", pr="£149", per=" a month", set="Coming soon · built for all-day use · join the list", for_="Your own marketing team: the whole crew, working all day, even while you sleep.", cls="studio", badge="Coming soon",
      groups=[("Everything in Laura Studio, plus", ["Built for all-day use: about 5 times the room, around 15 research jobs a day", "Your Monday is ready: every week the crew leaves your plan, a fresh competitor check and new deals in your studio, without you asking", "Deeper research on every job, and your jobs go first"]),
              ("Room to grow", ["Up to 3 businesses or brands in one account", "Move between Laura Studio and Laura Studio Pro any time"]),
              ("How the room works", ["Laura Studio: about 3 research jobs a day, plus plenty of quick ones", "Laura Studio Pro: about 15 research jobs a day, plus plenty of quick ones", "Each day's room refills overnight, so it lasts the whole month"])],
      btn=("Join the list", "/contact/?need=Laura%20Studio%20Pro", "y")),
 dict(n="Growth", pr="£1,495", per=" a month", set="£1,495 to set up, waived for our first 3 clients · live in 10 working days", for_="We do it all for you: website, Google, social media and ads.", cls="hi", badge="Done for you",
      groups=[("Your website", ["Up to five pages, built for phones first", "Hosted and kept up to date for you", "On your own domain, in your name"]),
              ("Getting found", ["Google Business Profile set up properly", "Your social profiles set up to match"]),
              ("Social media", ["12 posts a month on 2 platforms", "6 of them short videos", "Comments and messages answered for you"]),
              ("Ads", ["Ads planned, built and run on up to 3 platforms: Facebook and Instagram, Google, TikTok", "4 new ad videos and a fresh campaign every month", "A landing page tested and improved for your ads"]),
              ("Support", ["A strategy call every two weeks", "One named contact who knows your business", "A plain-English monthly report"])],
      btn=("Choose Growth", "/contact/?need=Growth", "y")),
 dict(n="Custom", pr="Let's talk", per="", set="Priced after a free call", for_="For a website on its own, a big launch, more locations or something different.", cls="dark",
      groups=[("We can build", ["A website on its own, ads on their own or social on its own", "More platforms, more posts, more videos", "A launch plan for a new business or idea", "A plan shaped around your goals and budget"])],
      btn=("Talk to us", "/contact/?need=Something custom", "y")),
]
def tiers_html():
    out = '<div class="tiers">'
    for i, t in enumerate(TIERS):
        # Words fold away, nothing is lost (Isreal, 12 Dec 2026: "visuals seventy percent, words thirty percent, but all of the words are still there")
        grp = lambda gs: "".join((f'<h4>{h}</h4>' + (f'<ul>{"".join(f"<li>{x}</li>" for x in xs)}</ul>' if xs else '')) for h, xs in gs)
        gs = t["groups"]; first = gs[:1]; rest = gs[1:]
        if first and first[0][1] and len(first[0][1]) > 3: rest = [(first[0][0] + " (more)", first[0][1][3:])] + rest; first = [(first[0][0], first[0][1][:3])]
        n_more = sum(len(xs or []) for _, xs in rest)
        g = grp(first) + (f'<details class="tmore"><summary>Everything included <span>+{n_more}</span></summary>{grp(rest)}</details>' if rest else "")
        badge = f'<span class="badge">{t["badge"]}</span>' if t.get("badge") else ""
        b, href, k = t["btn"]
        out += f'''<article class="tier {t["cls"]} rv d{i}">{badge}<h3>{t["n"]}</h3><p class="for">{t["for_"]}</p><div class="pr">{t["pr"]}<small>{t["per"]}</small></div><div class="set">{t["set"]}</div><hr>{g}<div class="fill"></div><a class="btn {k}" href="{BOOK if href == 'BOOK' else href}"{' target="_blank" rel="noopener"' if href == 'BOOK' else ''}>{b} {AR}</a></article>'''
    return out + '</div>'
PRICE_NOTES = '''<div class="g3" style="margin-top:20px">
<div class="card rv"><h3>Your ad budget</h3><p>Paid by you, straight to Facebook, Google or TikTok, so you see every pound. We recommend at least £500 a month on Growth, and we never spend more than you agree.</p></div>
<div class="card rv d1"><h3>Founding clients</h3><p>Our first three clients get the set-up fee waived, in return for honest feedback and permission to share their real results.</p></div>
<div class="card rv d2"><h3>Simple terms</h3><p>3 months to start, then month to month with 30 days' notice. No VAT is added. Your website and accounts stay in your name.</p></div></div>'''

# ---------- FAQ bank ----------
FAQ = {
 "Getting started": [
  ("What happens on the free call?", "It's 15 minutes by video, with a link we send you. We ask what you sell, who buys it and where you are now. Then we tell you what we'd do first and what it would cost. No obligation."),
  ("How fast can I go live?", "Your website and profiles go live within 10 working days. On Growth, your first ads go live in the same window."),
  ("What do I need to send you?", "A few lines about what you sell, your prices, some photos if you have them, and about an hour of your time for calls. We do the rest."),
  ("Do you work outside Milton Keynes?", "Yes, anywhere in the UK. Everything happens over video calls and email."),
 ],
 "Prices and paying": [
  ("How does paying work?", "The set-up fee is paid before we start. Your monthly fee begins once you're live and is paid at the start of each month. Invoices are due within 7 days."),
  ("Is VAT added?", "No. The prices you see are the prices you pay."),
  ("Who pays for the ads?", "You pay the platform directly, from your own ad account, so you always see exactly what's spent. Our fee for running them is separate."),
  ("How much should I spend on ads?", "On Growth we recommend at least £500 a month, paid to the platform. We agree the amount with you first and never spend more."),
  ("Is there an offer for early clients?", "Yes. Our first three clients get the set-up fee waived, in return for honest feedback and permission to share their real results."),
 ],
 "Websites": [
  ("Can I just have a website?", "Yes. Choose Custom or ask on your free call and we'll quote it."),
  ("Who owns my website?", "You do, once it's paid for. The domain, the site and your social and ad accounts are all set up in your name."),
  ("Do you keep it up to date?", "Yes. On Growth your site is hosted and kept up to date as part of the monthly fee. Tell us what needs changing and we handle it."),
 ],
 "Ads": [
  ("Can I have ads without a new website?", "Yes. We'll check where your ads will send people first, because ads that land on a page with no prices or phone number waste money."),
  ("Which platforms do you run ads on?", "Facebook and Instagram, Google and TikTok. On Growth we run up to three, chosen with you based on where your customers are."),
  ("Do you promise more customers?", "No one honestly can. We build things that make it easy for people to find and choose you, run them carefully, and show you the real numbers every month."),
 ],
 "Social media": [
  ("Which platforms do you post on?", "Growth covers two platforms for posts, plus ads on up to three. We choose them with you, based on where your customers spend their time."),
  ("Do you reply to comments and messages?", "Yes, comments and messages are answered for you, in your voice. Anything that needs you, we pass straight on."),
  ("Do you buy followers?", "Never. Bought followers don't buy anything from you."),
 ],
 "Contracts and ownership": [
  ("How long is the contract?", "3 months to start, then month to month with 30 days' notice."),
  ("Can I cancel?", "If you're buying as a consumer you can cancel within 14 days. After the first 3 months, plans run month to month and you can cancel with 30 days' notice by email."),
  ("What happens to my accounts if I leave?", "They're yours. Your domain, website and social and ad accounts are in your name from day one."),
 ],
 "Laura and AI": [
  ("How does Laura Studio use AI?", "Laura and her crew are AI. Each job searches the web live and only shows links and numbers it actually found. AI can still get things wrong, so check facts and links before you post. Videos where Laura appears carry each platform's own AI label."),
  ("Is Laura a real person?", "No. Laura is our AI guide. She presents our videos and answers quick questions. A real person reads every message and checks every build."),
  ("Do you use AI?", "Yes, to work faster on drafts, ideas and checks. A person on our team checks everything before it reaches you or your customers."),
 ],
}

# ---------- HOME ----------
qa = [["Are you a real person?", "No, I'm Laura, an AI guide. I'm here for quick answers. A real person on the team reads every message you send and checks every build."],
      ["How fast can I go live?", "Your website and profiles are live within 10 working days, and on Growth your first ads go live in the same window."],
      ["Who pays for the ads?", "You pay the platform directly, from your own ad account, so you always see exactly what's spent. Our fee for running them is separate."],
      ["Who owns my site?", "You do, once it's paid for. The domain, the site and your social and ad accounts are all set up in your name."],
      ["What do I need to send?", "A few lines about what you sell, your prices, some photos if you have them, and about an hour for calls."]]

svc_tiles = "".join(f'''<a class="rv d{i%2}" href="/{s}/"><div class="pic"><img src="/img/work/svc-{'social' if s=='social-media' else s}.jpg" alt="Concept example of our {n.lower()} work" loading="lazy"><span class="tagc">Concept</span></div>
<div class="tx"><span class="n">0{i+1}</span><h3>{n}</h3><p>{d}</p><span class="go">Explore {n.lower()} {AR}</span></div></a>''' for i, (s, n, _, d) in enumerate(SERV))

home = f'''<section class="hero band"><div class="wrap">
 <div>
  <h1>Get found. Get chosen. <span class="hl">Get busy.</span></h1>
  <p class="lede">Clairson builds your website, runs your ads and handles your social media, all joined up by one plan. So the people looking for what you sell find you first, and pick you.</p>
  <div class="row"><a class="btn y" href="{BOOK}" target="_blank" rel="noopener">Book a free 15-minute call {AR}</a><a class="btn o" href="/work/">See our work</a></div>
  <form class="ask" action="/pro/"><span class="lb">Laura</span><input name="q" placeholder="Ask Laura: how much is a website?" aria-label="Ask Laura, our AI guide, a question"><button type="submit" aria-label="Ask">{AR}</button></form>
  <ul class="ticks"><li>Prices on the page, no "call for a quote"</li><li>A real person checks every build and reads every message</li><li>Your website and accounts are in your name</li></ul>
 </div>
 <div class="stage" aria-label="Concept websites we designed">
  <div class="dev lap swap"><span class="tagc">Concept</span><img class="on" src="/img/work/plumb.jpg" alt="Concept website for a plumber"><img src="/img/work/barber.jpg" alt="Concept website for a barber"><img src="/img/work/cafe.jpg" alt="Concept website for a café"><img src="/img/work/groom.jpg" alt="Concept website for a dog groomer"></div>
  <div class="dev ph swap"><img class="on" src="/img/work/groom-m.jpg" alt="The dog groomer concept on a phone"><img src="/img/work/plumb-m.jpg" alt=""><img src="/img/work/barber-m.jpg" alt=""><img src="/img/work/cafe-m.jpg" alt=""></div>
  <div class="chip c1"><i></i>Built for phones first</div>
  <div class="chip c2">{ic("ads",True)}Ads that land on a page that sells</div>
 </div>
</div></section>
{MARQ}
<section class="band tight"><div class="wrap">
 <div class="head"><div class="rv"><span class="eyebrow">New here? Start with the numbers</span><h2>What working with Clairson looks like.</h2></div><p class="lede rv d1">Five plain facts, so you know what you get, how fast, and what it costs before you talk to anyone.</p></div>
 <div class="facts">
 <div class="rv"><span class="fx days" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><em>Live</em></span><b><span class="cu" data-to="10">10</span></b><strong>working days to go live</strong><small>Your website and profiles are live within 10 working days of your yes.</small></div>
 <div class="rv d1"><span class="fx four" aria-hidden="true"><i>Web</i><i>Ads</i><i>Social</i><i>Plan</i></span><b><span class="cu" data-to="4">4</span></b><strong>services, one plan</strong><small>Website, ads, social media and strategy, run together so they pull the same way.</small></div>
 <div class="rv d2"><span class="fx clock" aria-hidden="true"><svg viewBox="0 0 56 56" width="56" height="56"><circle cx="28" cy="28" r="23" class="ring"/><circle cx="28" cy="28" r="23" class="arc"/><line x1="28" y1="28" x2="28" y2="10" class="hand"/><circle cx="28" cy="28" r="2.6" class="pin"/></svg><em>Free</em></span><b><span class="cu" data-to="15">15</span><em> min</em></b><strong>free first call</strong><small>We look at your business and tell you what we'd fix first. No obligation.</small></div>
 <div class="rv d3"><span class="fx flow" aria-hidden="true"><em>You</em><u><s>£</s><s>£</s><s>£</s></u><em>Ads</em></span><b>£<span class="cu" data-to="0">0</span></b><strong>of your ad budget passes through us</strong><small>You pay the ad platform directly, so every pound of ad spend goes on ads.</small></div>
 <a class="rv d4 lpfact" href="/laura/"><span class="lptag">Laura Studio · AI agents</span><span class="fx crew" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><b>£<span class="cu" data-to="39">39</span></b><strong>a month to do it yourself</strong><small>Your own AI marketing agents. 5 free jobs, no card.</small><span class="lptick" aria-hidden="true"><i>Finding your competitors</i><i>Hunting deals near you</i><i>Planning this week's videos</i><i>Writing your posts</i><i>Coaching your filming</i></span><span class="lpgo">Try it free</span></a>
 </div>
</div></section>
<section class="band tight"><div class="wrap"><div class="cta chk rv" style="background:var(--night);color:#fff"><div><span class="eyebrow">Free · 2 minutes · no sign-up</span><h2>Where is your business losing customers?</h2><p class="lede" style="color:#d5d9ee">14 quick questions. Your score out of 100, where enquiries slip away, and the three fixes to make this week.</p>
 <ul class="chkf"><li><b>Your score</b><span>Google, reviews, website, social, replies</span></li><li><b>What it costs</b><span>Missed enquiries, in plain numbers</span></li><li><b>This week's plan</b><span>The 3 fixes that matter most</span></li></ul>
 <div class="row" style="justify-content:flex-start;margin-top:22px"><a class="btn y" href="/check/">Check my business {AR}</a></div></div>
 <div class="chkcard" aria-hidden="true"><span class="ex">Example</span><div class="ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="10"/><circle class="arc" cx="60" cy="60" r="50" fill="none" stroke="#FFD43B" stroke-width="10" stroke-linecap="round" stroke-dasharray="314" stroke-dashoffset="314" transform="rotate(-90 60 60)"/></svg><b><span class="cu" data-to="62">62</span></b><small>out of 100</small></div>
  <div class="rows"><div><i class="g"></i>Google profile<em>Good</em></div><div><i class="a"></i>Reviews last 30 days<em>Needs work</em></div><div><i class="r"></i>Replies within an hour<em>Missing</em></div><div><i class="a"></i>Website booking button<em>Needs work</em></div></div></div>
</div></div></section>

<section class="band" style="padding-top:0"><div class="wrap">
 <div class="head"><div class="rv"><span class="eyebrow">What we do</span><h2>Four services. One team. One plan.</h2></div><p class="lede rv d1">Most businesses don't need more marketing. They need the right pieces, built properly and pulling the same way. Start with one, or hand us all four.</p></div>
 <div class="svc">{svc_tiles}</div>
</div></section>

<section class="band"><div class="wrap">
 <div class="head"><div class="rv"><span class="eyebrow">Our work</span><h2>See what we can build.</h2></div><p class="lede rv d1">We're a new studio, so until our first clients say yes to sharing their results, here are concept designs in our style. Every one is labelled concept.</p></div>
 <div class="work">
  <a class="wk rv" href="/work/"><div class="frame"><img src="/img/work/plumb.jpg" alt="Concept website for a plumber" loading="lazy"><span class="tagc">Concept</span><div class="ph"><img src="/img/work/plumb-m.jpg" alt="" loading="lazy"></div></div><div class="tags"><span>Website</span><span>Google profile</span><span>Ads</span></div><h3>A plumber who gets the call first</h3><p>Price before we start, a tap-to-call button and the area in the first line.</p></a>
  <a class="wk rv d1" href="/work/"><div class="frame"><img src="/img/work/barber.jpg" alt="Concept website for a barber" loading="lazy"><span class="tagc">Concept</span><div class="ph"><img src="/img/work/barber-m.jpg" alt="" loading="lazy"></div></div><div class="tags"><span>Website</span><span>Social media</span><span>TikTok ads</span></div><h3>A barber with a full chair</h3><p>Online booking up top, prices on show and short videos people share.</p></a>
 </div>
 <div class="row" style="margin-top:56px"><a class="btn b" href="/work/">See all our work {AR}</a></div>
</div></section>

<section class="band"><div class="wrap">
 <div class="head center" style="grid-template-columns:1fr;justify-items:center"><div class="rv"><span class="eyebrow">Pricing</span><h2>Clear prices. Pick your pace.</h2></div><p class="lede rv d1">Start free, grow when you're ready, or ask for something built around you. Our fee pays for the work; your ad budget goes straight to the platform.</p></div>
 {tiers_html()}
 <div class="row" style="justify-content:center;margin-top:36px"><a class="btn o" href="/pricing/">Compare plans in full {AR}</a></div>
</div></section>

<section class="band panel"><div class="wrap">
 <div class="head"><div class="rv"><span class="eyebrow">Go deeper</span><h2>Pick your next step.</h2></div><p class="lede rv d1">Short pages, one idea each. Start wherever suits you.</p></div>
 <div class="g3 nxt">
  <a class="card rv" href="/how-we-work/">{ic("search",True)}<h3>How we work</h3><p>Why it matters, our three steps, and what makes us different.</p><span class="go">Read it {AR}</span></a>
  <a class="card rv d1" href="/laura/">{ic("chat",True)}<h3>Meet Laura</h3><p>Our AI guide. Ask her anything, any time, and get a straight answer.</p><span class="go">Meet Laura {AR}</span></a>
  <a class="card rv d2" href="/faq/">{ic("star",True)}<h3>Questions people ask</h3><p>Prices, contracts, ownership and more, in plain English.</p><span class="go">See the answers {AR}</span></a>
 </div>
</div></section>
{cta()}'''
page("/", "Clairson · Websites, ads, social media and strategy for UK businesses", "Clairson builds websites, runs Facebook, Instagram, Google and TikTok ads, and handles social media for UK businesses. Clear prices, live in 10 working days.", home)


# ---------- HOME, established look (preview for Isreal, 9 Dec 2026) ----------
EXAMPLE_HOME = f'''<section class="band night"><div class="wrap split" style="align-items:start">
 <div class="rv"><span class="eyebrow">A worked example</span><h2>What Growth costs, <span class="yel">to the pound.</span></h2>
  <p class="lede">No "call for a quote". This is the whole bill for our Growth plan, and where every pound goes.</p>
  <ul class="ticks"><li>Ads planned, built and run on up to 3 platforms</li><li>4 new ad videos and a fresh campaign every month</li><li>A landing page tested and improved for your ads</li><li>A strategy call every two weeks, with one named contact</li><li>Your website, Google profile and social media, all done for you</li></ul>
  <div class="row" style="margin-top:28px"><a class="btn y" href="/pricing/">See every plan {AR}</a></div></div>
 <div class="bill rv d1"><h3>Growth, month by month</h3>
  <div class="bl"><span>Set-up, paid before we start</span><b>£1,495</b></div>
  <div class="bl"><span>Our monthly fee, from the month you go live</span><b>£1,495</b></div>
  <div class="bl"><span>Your ad budget, paid by you straight to the platform</span><b>from £500</b></div>
  <div class="bl"><span>VAT added</span><b>£0</b></div>
  <div class="bl"><span>Of your ad budget that passes through us</span><b>£0</b></div>
  <p class="bn">3 months to start, then month to month with 30 days' notice. Our first three clients get the set-up fee waived, in return for honest feedback and permission to share their real results.</p></div>
</div></section>'''
STRAIGHT_HOME = f'''<section class="band"><div class="wrap">
 <div class="head"><div class="rv"><span class="eyebrow">Straight answers</span><h2>What you should know before you pick anyone.</h2></div><p class="lede rv d1">Including the things most studios leave for the small print.</p></div>
 <div class="g3">
  <div class="card rv">{ic("web",True)}<h3>You own it</h3><p>Your domain, website and social and ad accounts are set up in your name from day one. If you leave, they stay with you.</p></div>
  <div class="card rv d1">{ic("ads",True)}<h3>You see every pound</h3><p>You pay the ad platform directly from your own account. We agree the amount first and never spend more.</p></div>
  <div class="card rv d2">{ic("star",True)}<h3>No promises we can't keep</h3><p>No one can honestly promise more customers. We build it properly, run it carefully and show you the real numbers every month.</p></div>
  <div class="card rv">{ic("chat",True)}<h3>AI, checked by a person</h3><p>Laura is our AI guide, and we use AI to work faster. A person checks everything before it reaches you or your customers.</p></div>
  <div class="card rv d1">{ic("search",True)}<h3>We're new, and we say so</h3><p>The designs on this site are concepts, each one labelled. Real client results go up when our first clients say yes to sharing them.</p></div>
  <div class="card rv d2">{ic("star",True)}<h3>Simple terms</h3><p>3 months to start, then 30 days' notice. If you're buying as a consumer you can cancel within 14 days.</p></div>
 </div>
</div></section>'''

HERO2 = f'''<section class="hero2"><div class="wrap">
 <div>
  <span class="eyebrow">Websites · Ads · Social media · Strategy</span>
  <h1>Get found. Get chosen. <span class="hl">Get busy.</span></h1>
  <p class="lede">Clairson builds your website, runs your ads and handles your social media, all joined up by one plan. So the people looking for what you sell find you first, and pick you.</p>
  <div class="row"><a class="btn y" href="{BOOK}" target="_blank" rel="noopener">Book a free 15-minute call {AR}</a><a class="btn o" href="/work/">See our work</a></div>
  <form class="ask" action="/pro/"><span class="lb">Laura</span><input name="q" placeholder="Ask Laura: how much is a website?" aria-label="Ask Laura, our AI guide, a question"><button type="submit" aria-label="Ask">{AR}</button></form>
  <ul class="trust"><li>Live in 10 working days</li><li>Prices on the page</li><li>Everything in your name</li></ul>
 </div>
 <div class="mos" aria-label="Laura, our AI guide, and concept work we designed">
  <figure class="m1"><img src="/img/laura-studio.jpg" alt="Laura, Clairson's AI guide"><span class="tagc">Laura</span></figure>
  <figure class="m2"><img src="/img/work/plumb.jpg" alt="Concept website for a plumber"><span class="tagc">Concept website</span></figure>
  <figure class="m3"><img src="/img/work/svc-ads.jpg" alt="Concept ads for local businesses"><span class="tagc">Concept ads</span></figure>
 </div>
</div></section>'''
_reel = [("work/barber.jpg","Concept website for a barber"),("work/svc-social.jpg","Concept social media posts"),("work/cafe.jpg","Concept website for a café"),("work/svc-strategy.jpg","Concept growth plan"),("work/groom.jpg","Concept website for a dog groomer"),("work/svc-websites.jpg","Concept website on laptop and phone"),("work/plumb.jpg","Concept website for a plumber"),("work/svc-ads.jpg","Concept ads")]
REEL = '<section class="reel" aria-label="Concept work we designed"><div class="reel-t">' + "".join(f'<figure{" aria-hidden=true" if k>=len(_reel) else ""}><img src="/img/{f}" alt="{"" if k>=len(_reel) else a}" loading="lazy"><span class="tagc">Concept</span></figure>' for k,(f,a) in enumerate(_reel+_reel)) + '</div></section>'
HOW_HOME = f'''<section class="band panel"><div class="wrap">
 <div class="head"><div class="rv"><span class="eyebrow">How it works</span><h2>Three steps. Live in 10 working days.</h2></div><p class="lede rv d1">The same three steps for every client, so you always know what happens next and what it costs.</p></div>
 <div class="pics3">
  <div class="pc rv"><figure><img src="/img/work/svc-strategy.jpg" alt="Concept growth plan" loading="lazy"><span class="tagc">Concept</span></figure><span class="n">01</span><h3>Think</h3><p>A free 15-minute call. We learn what you sell and who buys it, check what your competitors do and agree the plan and the price.</p></div>
  <div class="pc rv d1"><figure><img src="/img/work/svc-websites.jpg" alt="Concept website on a laptop and a phone" loading="lazy"><span class="tagc">Concept</span></figure><span class="n">02</span><h3>Do</h3><p>We build from your words and photos, phone-first, set up your profiles and send a private preview link. One round of changes is included.</p></div>
  <div class="pc rv d2"><figure><img src="/img/work/svc-social.jpg" alt="Concept social media posts" loading="lazy"><span class="tagc">Concept</span></figure><span class="n">03</span><h3>Done</h3><p>You go live on your own domain with a 15-minute handover. Then we run your ads and social media every month, or hand you the keys.</p></div>
 </div>
 <div class="row" style="margin-top:40px"><a class="btn b" href="/how-we-work/">See how we work {AR}</a></div>
</div></section>'''
LAURA_HOME = f'''<section class="band"><div class="wrap split">
 <figure class="lph rv"><img src="/img/laura-cafe.jpg" alt="Laura, Clairson's AI guide" loading="lazy"><span class="tagc">Laura</span></figure>
 <div class="rv d1"><span class="eyebrow">Meet Laura</span><h2>Questions at 11pm? Ask Laura.</h2>
  <p class="lede">Laura is our AI guide. She isn't a person, and she says so. She answers questions about prices, timings and what you'd get, any hour of the day.</p>
  <ul class="ticks"><li>Gives you the price first, not a sales pitch</li><li>Books your free 15-minute call</li><li>A person reads every message she takes</li></ul>
  <div class="row" style="margin-top:28px"><a class="btn b" href="/laura/">Ask Laura {AR}</a></div></div>
</div></section>'''
TRADES_HOME = f'''<section class="band" style="padding-top:0"><div class="wrap">
 <div class="head"><div class="rv"><span class="eyebrow">Who we build for</span><h2>Local businesses that want the phone to ring.</h2></div><p class="lede rv d1">Trades, shops, salons, cafés and services. Four concept designs in our style, built phone-first, because that is where your customers look.</p></div>
 <div class="tr4">
  <a class="tr rv" href="/work/"><img src="/img/work/plumb-m.jpg" alt="Concept phone website for a plumber" loading="lazy"><span class="tagc">Concept</span><div><h3>Trades</h3><p>Tap to call, price before we start.</p></div></a>
  <a class="tr rv d1" href="/work/"><img src="/img/work/barber-m.jpg" alt="Concept phone website for a barber" loading="lazy"><span class="tagc">Concept</span><div><h3>Barbers and salons</h3><p>Booking up top, prices on show.</p></div></a>
  <a class="tr rv d2" href="/work/"><img src="/img/work/cafe-m.jpg" alt="Concept phone website for a café" loading="lazy"><span class="tagc">Concept</span><div><h3>Cafés and food</h3><p>Menu, hours and the way in.</p></div></a>
  <a class="tr rv d3" href="/work/"><img src="/img/work/groom-m.jpg" alt="Concept phone website for a dog groomer" loading="lazy"><span class="tagc">Concept</span><div><h3>Local services</h3><p>What you do, where, and how to book.</p></div></a>
 </div>
</div></section>'''
TIMELINE_HOME = f'''<section class="band panel"><div class="wrap">
 <div class="head"><div class="rv"><span class="eyebrow">Your first month</span><h2>From first call to first enquiries.</h2></div><p class="lede rv d1">No guessing what happens when. This is the order every job runs in.</p></div>
 <div class="tl">
  <div class="tp rv"><b>Day 1</b><h3>Free call</h3><p>15 minutes by video. We agree the plan and the price.</p></div>
  <div class="tp rv d1"><b>Days 2 to 9</b><h3>We build</h3><p>From your words and photos. You get a private preview link and one round of changes.</p></div>
  <div class="tp rv d2"><b>Day 10</b><h3>You go live</h3><p>On your own domain, with a 15-minute handover. On Growth, your first ads go live in the same window.</p></div>
  <div class="tp rv d3"><b>Every month</b><h3>We run it</h3><p>Ads and social media kept moving, and the real numbers shown to you each month.</p></div>
 </div>
</div></section>'''
FAQ_HOME = f'''<section class="band"><div class="wrap split" style="align-items:start"><div class="rv"><span class="eyebrow">Q&amp;A</span><h2>The questions everyone asks first.</h2><p class="lede">Straight answers. More on the Q&amp;A page.</p><div class="row" style="margin-top:24px"><a class="btn o" href="/faq/">All questions {AR}</a></div></div><div class="faq rv d1">{faq_html([FAQ["Getting started"][1],FAQ["Prices and paying"][0],FAQ["Prices and paying"][2],FAQ["Websites"][1],FAQ["Getting started"][3]])}</div></div></section>'''
_rest = home.split(MARQ, 1)[1]
_a = _rest.split('<section class="band" style="padding-top:0"><div class="wrap">', 1)
_GD = '<section class="band panel"><div class="wrap">\n <div class="head"><div class="rv"><span class="eyebrow">Go deeper</span>'
_m = ('<section class="band"><div class="wrap">' + _a[1]).split(_GD, 1)
SEC = dict(facts=_a[0], trades=TRADES_HOME, how=HOW_HOME, mid=_m[0], example=EXAMPLE_HOME, timeline=TIMELINE_HOME,
           laura=LAURA_HOME, straight=STRAIGHT_HOME, faq=FAQ_HOME, tail=_GD + _m[1], reel=REEL, marq=MARQ)
_CTA2 = f'<div class="row"><a class="btn y" href="{BOOK}" target="_blank" rel="noopener">Book a free 15-minute call {AR}</a><a class="btn o" href="/work/">See our work</a></div>'
_CTAK = f'<div class="row"><a class="btn k" href="{BOOK}" target="_blank" rel="noopener">Book a free 15-minute call {AR}</a><a class="btn o" href="/work/">See our work</a></div>'
_LEDE = "Clairson builds your website, runs your ads and handles your social media, all joined up by one plan. So the people looking for what you sell find you first, and pick you."

HV2 = f'''<section class="hv2"><div class="wrap">
 <span class="eyebrow">A marketing studio for UK businesses</span>
 <h1>Get found.<br>Get chosen.<br><em>Get busy.</em></h1>
 <div class="hv2r"><p class="lede">{_LEDE}</p>{_CTAK}</div>
</div>
<div class="hv2p"><figure><img src="/img/work/plumb.jpg" alt="Concept website for a plumber"><span class="tagc">Concept website</span></figure><figure><img src="/img/work/svc-social.jpg" alt="Concept social media posts"><span class="tagc">Concept posts</span></figure><figure><img src="/img/work/cafe.jpg" alt="Concept website for a café"><span class="tagc">Concept website</span></figure></div></section>'''

HV3 = f'''<section class="hv3"><div class="wrap">
 <span class="eyebrow">Websites · Ads · Social media · Strategy</span>
 <h1>Your next customer is on their phone. <span class="hl">Be what they find.</span></h1>
 <p class="lede">{_LEDE}</p>
 <div class="row" style="justify-content:center"><a class="btn y" href="{BOOK}" target="_blank" rel="noopener">Book a free 15-minute call {AR}</a><a class="btn o" href="/work/">See our work</a></div>
</div>
<div class="phones" aria-label="Concept phone websites we designed">''' + "".join(f'<figure class="pn p{i}"><img src="/img/work/{f}" alt="{a}"><span class="tagc">Concept</span></figure>' for i,(f,a) in enumerate([("cafe-m.jpg","Concept café website on a phone"),("plumb-m.jpg","Concept plumber website on a phone"),("ad-barber.jpg","Concept ad for a barber"),("groom-m.jpg","Concept dog groomer website on a phone"),("barber-m.jpg","Concept barber website on a phone")])) + '</div><p class="cap c">Sample designs from our studio.</p></section>'

HV4 = f'''<section class="hv4"><div class="wrap">
 <figure class="hv4p"><img src="/img/laura-tree.jpg" alt="Laura, Clairson's AI guide"><span class="tagc">Laura</span></figure>
 <div>
  <span class="eyebrow">Get found. Get chosen. Get busy.</span>
  <h1>Ask Laura. <em>Then let us build it.</em></h1>
  <p class="lede">Laura is our AI guide. She gives you the price first, any hour of the day. Then Clairson builds your website, runs your ads and handles your social media, all joined up by one plan.</p>
  <div class="chatm" aria-label="Example of a chat with Laura, our AI guide">
   <p class="q">How much is a website?</p>
   <p class="a"><b>Laura · AI</b>Two ways: Laura Studio is £39 a month and you do it yourself with an AI crew. Or Growth, £1,495 a month, and we do it all for you, website included. Want to book a free 15-minute call?</p>
   <p class="q">Yes please.</p>
  </div>
  <div class="row"><a class="btn b" href="/laura/">Ask Laura now {AR}</a><a class="btn o" href="{BOOK}" target="_blank" rel="noopener">Book a free call</a></div>
 </div>
</div></section>'''

HV5 = f'''<section class="hv5"><div class="wrap">
 <div class="hv5h"><div><span class="eyebrow">One plan, three results</span><h1>Found. Chosen. <span class="hl">Busy.</span></h1></div><div><p class="lede">{_LEDE}</p>{_CTA2}</div></div>
 <div class="flow">
  <a href="/ads/" class="fl"><figure><img src="/img/work/svc-ads.jpg" alt="Concept ads"><span class="tagc">Concept</span></figure><b>01</b><h3>Get found</h3><p>Ads and social media that put you in front of people already looking.</p></a>
  <span class="fa" aria-hidden="true">{AR}</span>
  <a href="/websites/" class="fl"><figure><img src="/img/work/svc-websites.jpg" alt="Concept website"><span class="tagc">Concept</span></figure><b>02</b><h3>Get chosen</h3><p>A phone-first website with your prices, your area and one clear button.</p></a>
  <span class="fa" aria-hidden="true">{AR}</span>
  <a href="/strategy/" class="fl"><figure><img src="/img/work/svc-strategy.jpg" alt="Concept growth plan"><span class="tagc">Concept</span></figure><b>03</b><h3>Get busy</h3><p>One plan behind it all, checked against the real numbers every month.</p></a>
 </div>
</div></section>'''

HV6 = f'''<section class="hv6"><div class="wrap">
 <div><span class="eyebrow">Websites · Ads · Social media · Strategy</span>
  <h1>Marketing that looks like somebody cares.</h1>
  <p class="lede">{_LEDE}</p>{_CTAK}</div>
 <div class="bento" aria-label="Concept posts and ads we designed">''' + "".join(f'<figure class="b{i}"><img src="/img/work/{f}" alt="{a}"><span class="tagc">Concept</span></figure>' for i,(f,a) in enumerate([("ad-plumb.jpg","Concept ad for a plumber"),("post-p1.jpg","Concept social post"),("post-p5.jpg","Concept social post"),("ad-cafe.jpg","Concept ad for a café"),("post-p3.jpg","Concept social post"),("post-p6.jpg","Concept social post")])) + '''</div>
</div></section>'''

_secs = ['<section' + x for x in _m[0].split('<section')[1:]]
assert len(_secs) == 3, len(_secs)
SEC.update(services=_secs[0], work=_secs[1], pricing=_secs[2])
JOURNEY = f'''<section class="band tight jr"><div class="wrap">
 <div class="head"><div class="rv"><span class="eyebrow">How people buy now</span><h2>Scroll. Search. Check. Book.</h2></div><p class="lede rv d1">Four moments between a stranger and a customer. We build and run all four, so none of them leaks.</p></div>
 <div class="jrg">
  <div class="jc rv"><div class="jv"><img src="/img/work/ad-barber.jpg" alt="A short video ad designed by Clairson" loading="lazy"><i class="play"></i><span class="chipx">For you</span></div><b>01 · They scroll</b><h3>Short video and ads</h3><p>We make and post the videos and run the ads, on TikTok, Instagram and Facebook.</p></div>
  <div class="jc rv d1"><div class="jv ui"><div class="sb"><i></i>plumber near me</div><div class="res"><u></u><span><b>Your business</b><small>Open now · Prices on site</small></span></div><div class="res dim"><u></u><span><b></b><small></small></span></div><div class="res dim"><u></u><span><b></b><small></small></span></div></div><b>02 · They search</b><h3>Google profile</h3><p>Set up and kept fresh, so you show up with your hours, area and photos.</p></div>
  <div class="jc rv d2"><div class="jv"><img src="/img/work/plumb-m.jpg" alt="A phone website designed by Clairson" loading="lazy"></div><b>03 · They check</b><h3>Your website</h3><p>Phone-first, price on show, one clear button. Built in 10 working days.</p></div>
  <div class="jc rv d3"><div class="jv ui dark"><div class="nt"><i></i><span><b>New enquiry</b><small>Sent from your website</small></span></div><div class="nt"><i></i><span><b>Call booked</b><small>Added to your calendar</small></span></div><div class="nt"><i></i><span><b>Monthly numbers</b><small>What worked, what's next</small></span></div></div><b>04 · They book</b><h3>Enquiries to you</h3><p>Straight to your phone and inbox, with the real numbers every month.</p></div>
 </div>
 <p class="jn">Screens 02 and 04 are illustrations of how it works, not results.</p>
</div></section>'''
_gi = [("w","plumb.jpg","Website design for a plumber"),("a","ad-barber.jpg","Ad design for a barber"),("s","post-p1.jpg","Social post design"),("p","cafe-m.jpg","Phone website design for a café"),("w","barber.jpg","Website design for a barber"),("s","post-p5.jpg","Social post design"),("a","ad-plumb.jpg","Ad design for a plumber"),("p","groom-m.jpg","Phone website design for a dog groomer"),("s","post-p2.jpg","Social post design"),("w","cafe.jpg","Website design for a café"),("a","ad-cafe.jpg","Ad design for a café"),("s","post-p3.jpg","Social post design"),("p","plumb-m.jpg","Phone website design for a plumber"),("w","groom.jpg","Website design for a dog groomer"),("s","post-p6.jpg","Social post design"),("a","ad-groom.jpg","Ad design for a dog groomer"),("p","barber-m.jpg","Phone website design for a barber"),("s","post-p4.jpg","Social post design")]
GALLERY = f'''<section class="band" style="padding-top:0"><div class="wrap">
 <div class="head"><div class="rv"><span class="eyebrow">Our work</span><h2>Made in our studio.</h2></div><p class="lede rv d1">Websites, ads and social posts, designed and built by us to show what yours could look like. Client results join them as our clients say yes to sharing.</p></div>
 <div class="gf" data-gf><button data-f="*" aria-pressed="true">Everything</button><button data-f="w" aria-pressed="false">Websites</button><button data-f="p" aria-pressed="false">On a phone</button><button data-f="a" aria-pressed="false">Ads</button><button data-f="s" aria-pressed="false">Social posts</button></div>
 <div class="gal">''' + "".join(f'<figure data-k="{k}"><img src="/img/work/{f}" alt="{a}" loading="lazy"></figure>' for k,f,a in _gi) + f'''</div>
 <div class="row" style="margin-top:36px"><a class="btn b" href="{BOOK}" target="_blank" rel="noopener">Want yours? Book a free call {AR}</a></div>
</div></section>'''
SEC['gallery'] = GALLERY
TABS = [("what","What we do","services"),("work","Our work","gallery"),("how","How it works","how timeline"),("price","Pricing","pricing example"),("laura","Laura","laura"),("qa","Questions","straight faq")]
def _tabs():
    bar = '<div class="tabbar" role="tablist" aria-label="Sections">' + "".join(f'<button role="tab" id="tb-{k}" aria-controls="tp-{k}" aria-selected="{"true" if i==0 else "false"}">{n}</button>' for i,(k,n,_) in enumerate(TABS)) + '</div>'
    pans = "".join(f'<div class="tabp" role="tabpanel" id="tp-{k}" aria-labelledby="tb-{k}">' + "".join(SEC[x] for x in o.split()) + '</div>' for k,n,o in TABS)
    return f'<div class="tabs" data-tabs><div class="tabwrap"><div class="wrap">{bar}</div></div>{pans}</div>'
import re as _re
def _noc(h):
    h = _re.sub(r'<span class="tagc">Concept[^<]*</span>', '', h)
    h = h.replace('alt="Concept ', 'alt="Sample design: ').replace('aria-label="Concept ', 'aria-label="Sample: ')
    h = h.replace('<span class="eyebrow">Who we build for</span><h2>Local businesses that want the phone to ring.</h2>', '<span class="eyebrow">What we\'d build for you</span><h2>Your trade, done properly.</h2>')
    h = h.replace("Trades, shops, salons, cafés and services. Four concept designs in our style, built phone-first, because that is where your customers look.", "Sample designs from our studio for four kinds of business. Yours is built from your own words and photos, phone-first, because that is where your customers look.")
    h = h.replace('<span class="eyebrow">Our work</span><h2>See what we can build.</h2>', '<span class="eyebrow">What we\'d build for you</span><h2>See what we can build.</h2>')
    h = h.replace("We're a new studio, so until our first clients say yes to sharing their results, here are concept designs in our style. Every one is labelled concept.", "Sample designs from our studio, to show exactly what you'd get. Client results go up here as our clients say yes to sharing them.")
    h = h.replace("The designs on this site are concepts, each one labelled. Real client results", "The business designs on this site are samples from our studio. Real client results")
    h = h.replace("and concept work we designed", "and sample work we designed").replace("Concept example of our", "Sample of our")
    h = h.replace("Screens 02 and 04 are illustrations of how it works, not results.", "Sample screens from our studio, shown to explain how it works.")
    return h
_wall = [("work/cafe-m.jpg","Sample phone website from our studio","s","Website"),("work/post-p2.jpg","Sample social post from our studio","s","Post"),("work/ad-barber.jpg","Sample video ad from our studio","v","Video ad"),("work/ad-plumb.jpg","Sample ad from our studio","s","Ad"),("work/plumb-m.jpg","Sample phone website from our studio","s","Website")]
HV1 = f'''<section class="hv1"><div class="wrap">
 <span class="eyebrow">Websites · Ads · Social media · Strategy</span>
 <h1>We market ourselves the way <span class="hl">we'd market you.</span></h1>
 <p class="lede">Clairson builds your website, runs your ads and handles your social media, all joined up by one plan. Everything on this page was made in our studio. We are our own first client.</p>
 <div class="row" style="justify-content:center"><a class="btn y" href="{BOOK}" target="_blank" rel="noopener">Book a free 15-minute call {AR}</a><a class="btn o" href="#proof">See the proof</a></div>
</div>
<div class="vwall" aria-label="Sample designs from our studio">''' + "".join(f'<figure class="pn p{i}"><img src="/img/{f}" alt="{a}">' + ('<i class="play"></i><span class="vb"><u></u><u></u><u></u></span>' if k=="v" else '') + (f'<span class="chipx">{c}</span>' if c else '') + '</figure>' for i,(f,a,k,c) in enumerate(_wall)) + '''</div></section>'''
PROOF = f'''<section class="band night" id="proof"><div class="wrap">
 <div class="head"><div class="rv"><span class="eyebrow">Our own proof</span><h2>Clairson is client number one.</h2></div><p class="lede rv d1">We're a new studio, so we don't ask you to take our word for it. Here is what we've built and run for ourselves. Yours gets run the same way.</p></div>
 <div class="pf">
  <div class="pfc big rv"><div class="pfv soc">
   <a class="sx tk" href="https://www.tiktok.com/@clairsongroup" target="_blank" rel="noopener" aria-label="Clairson on TikTok"><svg class="bot" viewBox="0 0 120 150" aria-hidden="true"><line x1="60" y1="14" x2="60" y2="30" stroke="#ffd43b" stroke-width="4" stroke-linecap="round"/><circle class="ant" cx="60" cy="11" r="6" fill="#ffd43b"/><rect x="26" y="28" width="68" height="52" rx="20" fill="#ff2e88"/><rect x="36" y="42" width="48" height="22" rx="11" fill="#0d0f1a"/><circle class="eye" cx="50" cy="53" r="5" fill="#2ef2ff"/><circle class="eye" cx="70" cy="53" r="5" fill="#2ef2ff"/><rect x="38" y="86" width="44" height="44" rx="14" fill="#ff2e88"/><rect x="50" y="98" width="20" height="12" rx="6" fill="#ffd43b"/><g class="arm"><rect x="80" y="88" width="12" height="34" rx="6" fill="#ff2e88" transform="rotate(-38 86 90)"/><rect x="92" y="52" width="22" height="38" rx="5" fill="#0d0f1a" stroke="#fff" stroke-width="2"/><circle class="recd" cx="103" cy="60" r="3.2" fill="#ff3b4e"/></g><rect x="42" y="130" width="12" height="16" rx="6" fill="#ff2e88"/><rect x="66" y="130" width="12" height="16" rx="6" fill="#ff2e88"/></svg><span class="hts" aria-hidden="true"><i>♥</i><i>♥</i><i>♥</i></span><span class="chipx2">New videos daily</span><em>TikTok</em></a>
   <a class="sx ig" href="https://www.instagram.com/clairsongroup/" target="_blank" rel="noopener" aria-label="Clairson on Instagram"><span class="stk" aria-hidden="true"><img src="/img/home/florist.jpg" alt="" loading="lazy"><img src="/img/home/cafe.jpg" alt="" loading="lazy"><img src="/img/home/barber.jpg" alt="" loading="lazy"></span><span class="chipx2">Posts and reels</span><em>Instagram</em></a>
   <a class="sx fb" href="https://www.facebook.com/clairsongroup" target="_blank" rel="noopener" aria-label="Clairson on Facebook"><span class="fbp" aria-hidden="true"><img src="/img/home/shop.jpg" alt="" loading="lazy"><u></u><u class="s"></u><span class="rx"><i>👍</i><i>💬</i><b></b></span></span><span class="chipx2">Local updates</span><em>Facebook</em></a>
  </div><b>Social media</b><h3>Videos, pictures and posts, made by us</h3><p>Written, made and posted by us on TikTok, Instagram and Facebook. Presented by Laura. Tap one to see it.</p><a class="go" href="https://www.tiktok.com/@clairsongroup" target="_blank" rel="noopener">Watch on TikTok {AR}</a></div>
  <a class="pfc rv d1" href="/laura/"><div class="pfu"><p class="q">How much is a website?</p><p class="a">Laura<br>Here's the price first...</p></div><b>Ask Laura</b><h3>Laura, live on this site</h3><p>She answers questions at any hour and books free calls. We built her.</p><span class="go">Ask Laura {AR}</span></a>
  <a class="pfc rv d2" href="/check/"><div class="pfu sc"><i style="--w:82%"></i><i style="--w:54%"></i><i style="--w:68%"></i><i style="--w:38%"></i></div><b>Free tool</b><h3>The Business Check</h3><p>14 quick questions, a score and a plan for this week. Built by us, free to use.</p><span class="go">Take the check {AR}</span></a>
  <a class="pfc rv" href="/work/"><div class="pfu mk"><u></u><u></u><u></u><u></u><u></u><u></u></div><b>Real build</b><h3>A trades marketplace we built</h3><p>A working marketplace that connects customers with local trades.</p><span class="go">See our work {AR}</span></a>
  <div class="pfc rv d1"><div class="pfu site"><u></u><span></span><span></span><span></span></div><b>Website</b><h3>The site you're on</h3><p>Designed, written and built by us. Phone-first, prices on the page, no tracking cookies.</p></div>
 </div>
</div></section>'''
_trades = [("plumber","Plumber"),("barber","Barber"),("cafe","Café"),("groomer","Dog groomer"),("cleaner","Cleaner"),("other","Something else")]
HV8 = f'''<section class="gm" data-play data-step="0"><canvas class="gmbg" aria-hidden="true"></canvas><div class="wrap"><div class="bgp" data-bgpick><span>Background</span><button data-bg="1">1 Night lights</button><button data-bg="2">2 3D city</button><button data-bg="3">3 Golden hour</button><button data-bg="4">4 Rainy window</button><button data-bg="5">5 Always changing</button></div></div><div class="wrap gmw">
 <div class="gmc">
  <span class="eyebrow">Try it. It takes 10 seconds.</span>
  <h1>Type your business. <span class="hl">Watch it get found.</span></h1>
  <p class="lede">Pick what you do and press build. This is a quick demo of what we make for real: your website, your ads and your social media, joined up by one plan.</p>
  <form class="gmf" autocomplete="off">
   <input name="n" maxlength="26" placeholder="Your business name" aria-label="Your business name">
   <div class="gmt" role="group" aria-label="What you do">''' + "".join(f'<button type="button" data-t="{k}" aria-pressed="{"true" if i==0 else "false"}">{n}</button>' for i,(k,n) in enumerate(_trades)) + f'''</div>
   <button class="btn y" type="submit">Build it {AR}</button>
  </form>
  <ol class="lv"><li><b>1</b>Get found</li><li><b>2</b>Get chosen</li><li><b>3</b>Get busy</li></ol>
  <div class="gmbar"><i></i></div>
  <div class="gmend"><p><b>That took 10 seconds.</b> The real one takes 10 working days, and it's yours to keep.</p><div class="row"><a class="btn y" href="{BOOK}" target="_blank" rel="noopener">Book a free 15-minute call {AR}</a><button class="btn o" type="button" data-again>Play again</button></div></div>
  <small class="gmn">A demo. Nothing you type is saved or sent.</small>
 </div>
 <div class="gms" aria-live="polite">
  <div class="pcard srch"><div class="sb"><i></i><span data-q>plumber near me</span></div><div class="res"><u></u><span><b data-nm>Your business</b><small>Open now · Prices on site</small></span></div><div class="res dim"><u></u><span><b></b><small></small></span></div></div>
  <div class="pcard adc"><em>Ad</em><strong data-ad>Boiler down?</strong><span data-nm>Your business</span></div>
  <div class="phone"><div class="scr"><div class="sh"><b data-nm>Your business</b><i data-c1>Call now</i></div><h3 data-h>Leak? Boiler down? We're on our way.</h3><p data-s>Fixed price, agreed before we start.</p><div class="sbt"><span data-c2>Call now</span><span>Prices</span></div><div class="sblk"></div><div class="sblk s"></div><div class="sblk s2"></div></div></div>
  <div class="pcard nt n1"><i></i><span><b>New enquiry</b><small>From your website</small></span></div>
  <div class="pcard nt n2"><i></i><span><b>Call booked</b><small>Added to your calendar</small></span></div>
  <div class="pcard nt n3"><i></i><span><b>New follower</b><small>Saw your video</small></span></div>
  <div class="cf" aria-hidden="true"></div>
 </div>
</div></section>'''
HV9 = f'''<section class="gm gx3" data-play data-3d data-step="0"><canvas class="gm3d" aria-hidden="true"></canvas><div class="wrap gmw">
 <div class="gmc">
  <span class="eyebrow">Try it. It takes 10 seconds.</span>
  <h1>Type your business. <span class="hl">Light up your high street.</span></h1>
  <p class="lede">Pick what you do and press build. Watch your shop switch on. It's a quick demo of what we do for real: your website, your ads and your social media, joined up by one plan.</p>
  <form class="gmf" autocomplete="off">
   <input name="n" maxlength="26" placeholder="Your business name" aria-label="Your business name">
   <div class="gmt" role="group" aria-label="What you do">''' + "".join(f'<button type="button" data-t="{k}" aria-pressed="{"true" if i==0 else "false"}">{n}</button>' for i,(k,n) in enumerate(_trades)) + f'''</div>
   <button class="btn y" type="submit">Build it {AR}</button>
  </form>
  <ol class="lv"><li><b>1</b>Get found</li><li><b>2</b>Get chosen</li><li><b>3</b>Get busy</li></ol>
  <div class="gmbar"><i></i></div>
  <div class="gmend"><p><b>That took 10 seconds.</b> The real one takes 10 working days, and it's yours to keep.</p><div class="row"><a class="btn y" href="{BOOK}" target="_blank" rel="noopener">Book a free 15-minute call {AR}</a><button class="btn o" type="button" data-again>Play again</button></div></div>
  <small class="gmn">A demo. Nothing you type is saved or sent.</small>
 </div>
 <div class="gmv" aria-live="polite"><div class="cap3"><p class="c1"><b>Found.</b> Your sign is on.</p><p class="c2"><b>Chosen.</b> Your shop window is live.</p><p class="c3"><b>Busy.</b> Here they come.</p></div><div class="cf" aria-hidden="true"></div></div>
</div></section>'''
HV10 = f'''<section class="hx" data-scene data-step="0">
 <div class="hxbg" aria-hidden="true">
  <video class="hxl on" data-k="street" autoplay muted loop playsinline webkit-playsinline disablepictureinpicture disableremoteplayback x-webkit-airplay="deny" preload="metadata" poster="/img/video/street-day.jpg"><source src="/img/video/street-day-m.mp4" type="video/mp4" media="(max-width:860px)"><source src="/img/video/street-day-hd.mp4" type="video/mp4"></video>
  <div class="hxl" data-k="barber" data-src="/img/home/barber.jpg"></div>
  <div class="hxl" data-k="cafe" data-src="/img/home/cafe.jpg"></div>
  <div class="hxl" data-k="groomer" data-src="/img/home/groomer.jpg"></div>
  <div class="hxl" data-k="plumber" data-src="/img/home/plumber.jpg"></div>
  <div class="hxl" data-k="cleaner" data-src="/img/home/cleaner.jpg"></div>
  <div class="hxl" data-k="clothing" data-src="/img/home/clothing.jpg"></div>
  <div class="hxl" data-k="shop" data-src="/img/home/shop.jpg"></div>
  <div class="hxl" data-k="florist" data-src="/img/home/florist.jpg"></div>
 </div>
 <div class="hxshade" aria-hidden="true"></div>
 <div class="wrap hxw">
  <div class="hxstage" aria-live="polite">
   <p class="hxq">Right now, most customers walk straight past.</p>
   <a class="hxp hxweb" data-view="web" href="/websites/"><span class="hxlab">Your website {AR}</span><span class="wbar"><i></i><i></i><i></i><span><span data-url>yourbusiness</span>.co.uk</span></span><span class="whero"><span class="wimg"></span><span class="wtxt"><b data-nm>Your business</b><span data-h>What you do, where, and how to book.</span><i data-c>Get in touch</i></span></span></a>
   <a class="hxp hxreel" data-view="social" href="/social-media/"><span class="hxlab">Your video {AR}</span><span class="rimg"></span><span class="rplay"></span><span class="rside"><u></u><u></u><u></u></span><span class="rcap"><b>@<span data-url>yourbusiness</span></b><span data-rc>A day in the life.</span></span></a>
   <a class="hxp hxc hxgo" data-view="google" href="/how-we-work/"><span class="hxlab">On Google {AR}</span><span class="hxsb"><u></u><span data-q>near me</span></span><span class="gres"><u></u><span><b data-nm>Your business</b><small>Open now · Prices on site</small></span></span></a>
   <a class="hxp hxad" data-view="ad" href="/ads/"><span class="hxlab">Your ad {AR}</span><span class="adh"><u></u><span><b data-nm>Your business</b><small>Sponsored</small></span></span><span class="adimg"><b data-ad>Now booking</b></span><span class="adf"><span data-s>Said plainly, in the first line.</span><i data-c>Get in touch</i></span></a>
   <a class="hxp hxn n1" data-view="inbox" href="/how-we-work/"><u></u><span><b>New enquiry</b><small>How it works {AR}</small></span></a>
   <a class="hxp hxn n2" data-view="inbox" data-more-label="Book your free call" href="{BOOK}" target="_blank" rel="noopener"><u></u><span><b>Call booked</b><small>Book yours {AR}</small></span></a>
   <a class="hxp hxn n3" data-view="social" href="/social-media/"><u></u><span><b>New follower</b><small>Our social {AR}</small></span></a>
   <div class="cf" aria-hidden="true"></div>
  </div>
  <div class="hxm" hidden role="dialog" aria-modal="true" aria-label="What you would have"><div class="hxmc">
   <button class="hxmx" type="button" aria-label="Close">×</button>
   <h2 data-mt>Your website, built to get the call.</h2>
   <div class="mv" data-view="web"><div class="mph"><div class="mscr"><div class="mtop"><b data-nm>Your business</b><i data-c>Get in touch</i></div><div class="mhero"><b data-h></b><span data-s></span><i data-c></i></div><div class="mrow"><u></u><u></u><u></u></div><div class="mblk"></div><div class="mblk s"></div><div class="mcall"><span data-c>Get in touch</span></div></div></div></div>
   <div class="mv" data-view="ad" hidden><div class="mads"><div class="ma feed"><span class="adh"><u></u><span><b data-nm>Your business</b><small>Sponsored</small></span></span><span class="adimg"><b data-ad></b></span><span class="adf"><span data-s></span><i data-c></i></span></div><div class="ma story"><em>Story</em><b data-ad></b><i data-c></i></div><div class="ma srch"><small>Sponsored · <span data-url>yourbusiness</span>.co.uk</small><b><span data-nm>Your business</span> | <span data-ad></span></b><span data-s></span></div></div></div>
   <div class="mv" data-view="social" hidden><div class="mpro"><div class="mpt"><u></u><span><b>@<span data-url>yourbusiness</span></b><small data-nm>Your business</small></span><i>Follow</i></div><div class="mgrow"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><small class="mcapn">Followers, week by week</small><div class="mgrid"><u></u><u></u><u></u><u></u><u></u><u></u></div><div class="mplus" aria-hidden="true"></div></div></div>
   <div class="mv" data-view="google" hidden><div class="mmap"><u></u></div><div class="mlist"><b data-nm>Your business</b><small>Open now · Prices on site</small><div><i>Call</i><i>Directions</i><i>Website</i></div></div></div>
   <div class="mv" data-view="inbox" hidden><div class="mnote"><u></u><span><b>New enquiry</b><small>From your website, just now</small></span></div><div class="mbub">Hi, are you free this week?</div><div class="mcal"><span>Mon</span><span>Tue</span><span>Wed</span><span class="on">Thu<b>Booked</b></span><span>Fri</span><span class="on2">Sat<b>Booked</b></span></div><div class="mnote b"><u></u><span><b>Call booked</b><small>Added to your calendar</small></span></div></div>
   <p class="mfoot"><a class="btn y" data-more href="/websites/"><span data-mlab>See how we do it</span> {AR}</a><small>A picture of what we build. Not a promise of results.</small></p>
  </div></div>
  <div class="hxpanel">
   <div class="cwh"><h1><span class="hl">Welcome.</span></h1>
   <p class="cwh-l">We help UK businesses get found and get customers.</p>
   <div class="cwh-g"><a href="/websites/" style="--d:.15s"><i>🌐</i><b>Websites</b><small>Built and kept up to date</small></a><a href="/social-media/" style="--d:.3s"><i>🎬</i><b>Social media</b><small>Posts and short videos</small></a><a href="/ads/" style="--d:.45s"><i>📣</i><b>Ads</b><small>Facebook, Instagram, TikTok, Google</small></a><a href="/laura/" style="--d:.6s"><i><img src="/pro/icon-192.png?v=3" alt="" style="width:1.15em;height:1.15em;border-radius:22%;vertical-align:-.18em;display:inline-block"></i><b>Laura Studio</b><small>Your AI crew, £39 a month</small></a></div>
   <div class="cwh-b"><button class="btn y" type="button" data-cwfit>✨ Find what fits you</button><a class="btn o" href="{BOOK}" target="_blank" rel="noopener">Book a free call {AR}</a></div></div>
   <div hidden aria-hidden="true">   <p>Type your business.</p>   <form class="hxf" autocomplete="off"><input name="n" maxlength="30" placeholder="e.g. Jay's Barbers" aria-label="Your business name"><button class="btn y" type="submit">Build it {AR}</button></form>   <div class="hxbar"><i></i></div>   <div class="hxchips" role="group" aria-label="Or pick one to try"><span>Or try:</span><button type="button" data-pick="barber" data-pn="Your Barber Shop">Barber</button><button type="button" data-pick="cafe" data-pn="Your Café">Café</button><button type="button" data-pick="plumber" data-pn="Your Plumbing Co">Plumber</button><button type="button" data-pick="groomer" data-pn="Your Dog Groomers">Dog groomer</button><button type="button" data-pick="clothing" data-pn="Your Clothing Brand">Clothing brand</button><button type="button" data-pick="shop" data-pn="Your Gift Shop">Gift shop</button><button type="button" data-pick="florist" data-pn="Your Flower Shop">Florist</button><button type="button" data-pick="cleaner" data-pn="Your Cleaning Co">Cleaner</button><button type="button" data-pick="street" data-pn="Your Business">Anything else</button></div>   <div class="hxend"><p><b>That took 10 seconds.</b> The real one takes 10 working days. Tap anything that popped up to see how we do it.</p><div class="row"><a class="btn y" href="{BOOK}" target="_blank" rel="noopener">Book a free 15-minute call {AR}</a><button class="btn o" type="button" data-again>Type your business again</button></div></div>   <small class="hxn0">A demo. Nothing you type is saved or sent.</small></div>
  </div>
 </div>
</section>'''

PREV = [
 ("Own proof", "Our own videos up top. Clairson shown as client number one.", HV1),
 ("Big type", "Cream paper, huge headline, one strong picture row.", HV2),
 ("Phone wall", "Bright blue, a row of moving phones.", HV3),
 ("Ask Laura", "Warm and personal, led by Laura and a live-style chat.", HV4),
 ("The journey", "Deep green, the three results shown as one path.", HV5),
 ("Poster", "Loud yellow, a collage of posts and ads.", HV6),
 ("Own proof, in green", "Version 1's layout in version 5's green and lime.", HV1),
 ("Play: build yours", "The visitor types their business and watches it get built. Game-like.", HV8),
 ("Play in 3D: the high street", "A real 3D night street. The visitor's own shop lights up as they play.", HV9),
 ("Your business, your scene", "A small panel over a living scene. Type any business: the background changes to match it, and every pop-up is a link.", HV10),
]
_NOI = '<meta name="robots" content="noindex,nofollow">'
def _bar(i):
    n = len(PREV); pv = (i - 1) % n + 1; nx = (i + 1) % n + 1
    return f'<div class="pvbar"><div class="wrap"><span><b>Preview {i+1} of {n}</b> · {PREV[i][0]}</span><span><a href="/preview/{pv}/">‹ Back</a><a href="/preview/">All</a><a href="/preview/{nx}/">Next ›</a></span></div></div>'
for i, (nm, ds, hero) in enumerate(PREV):
    body = _noc(f'<div class="pv pv{i+1}">' + _bar(i) + hero + MARQ + SEC["facts"] + JOURNEY + PROOF + _tabs() + SEC["tail"] + _bar(i) + '</div>')
    if 'data-3d' in body: body += '<script type="module" src="/js/street3d.js?v=1"></script>'
    page(f"/preview/{i+1}/", f"Clairson · preview {i+1}: {nm}", "Preview of a new Clairson home page.", body, robots=_NOI)
_cards = "".join(f'<a class="pvc rv d{i%3}" href="/preview/{i+1}/"><figure><img src="/img/preview/v{i+1}.jpg" alt="Preview {i+1}: {nm}" loading="lazy"></figure><b>0{i+1}</b><h3>{nm}</h3><p>{ds}</p></a>' for i, (nm, ds, _) in enumerate(PREV))
page("/preview/", "Clairson · ten home page previews", "Ten previews of a new Clairson home page.", f'''<section class="band"><div class="wrap">
 <div class="head"><div><span class="eyebrow">Private preview</span><h1 style="font-size:clamp(36px,5vw,64px)">Ten directions for the home page.</h1></div><p class="lede">Same facts and prices in every one. Only the look and the order change. The live home page is unchanged.</p></div>
 <div class="pvg">{_cards}</div>
</div></section>''', robots=_NOI)

# ---------- SERVICE PAGES ----------
SP = {
"websites": dict(name="Websites", icon="web", img="svc-websites", need="Not sure yet",
  h1='Websites that turn a visit into a <span class="yel">phone call.</span>',
  lede="Before anyone calls, books or buys, they look you up. Most do it on a phone, in seconds. We build sites that load fast, look the part and make saying yes easy.",
  why="If your site is slow, hard to read or hides your prices, people go back and pick the next name. A good website doesn't need to be big. It needs to answer three questions fast: what do you do, what does it cost, and how do I get in touch.",
  feats=[("phone","Built for phones first","Designed for the screen your customers actually use, then scaled up for laptops."),("clock","Fast and simple","Pages that load quickly and get to the point. No clutter, no stock waffle."),("target","Clear next step","Prices, phone number and a bold button at the top of every page."),("star","Trust where it counts","Your real photos and reviews placed right where people decide."),("pin","Found on Google","Your Google Business Profile set up properly, so you show on Maps and search."),("key","Yours to keep","Your own domain, in your name. Hosted and kept up to date on our plans.")],
  steps=[("Free call","15 minutes. What you sell, who buys it, what your site needs to do."),("Your words and photos","You send a few lines and some pictures. We write, design and build."),("Private preview","A link to the site on your phone. One round of changes included."),("Live","On your own domain within 10 working days, with a 15-minute handover.")],
  plan="Included in Growth: a website of up to five pages, hosted and kept up to date. Just need a website? Choose Custom and we'll quote it.",
  faq=[FAQ["Websites"][0],FAQ["Websites"][1],FAQ["Websites"][2],FAQ["Getting started"][2]],
  gallery=["plumb","barber","cafe","groom"]),
"ads": dict(name="Ads that land", icon="ads", img="svc-ads", need="Ads on Facebook, Google or TikTok",
  h1='Ads in front of the people <span class="yel">ready to buy.</span>',
  lede="We plan, build and run your ads on Facebook and Instagram, Google and TikTok. The offer, the video, who sees it and the page it lands on, all handled for you.",
  why="Posting and hoping is slow. Paid ads put your offer in front of people in your area who are searching or scrolling right now. Done badly, they burn money. Done well, you can see what every pound brought back. That's why we look after the whole journey, not just the ad.",
  feats=[("target","The right people","Local, interested and likely to buy, not everyone with a phone."),("video","Ads people stop for","4 new ad videos and a fresh campaign every month on Growth."),("web","Pages that convert","Your ads land on a page tested and improved to turn clicks into enquiries."),("key","Your budget, your account","Ad spend goes straight to the platform from your own account. We never hold it."),("chart","Numbers you can read","Every month: what was spent, who clicked and who got in touch."),("users","A named contact","A strategy call every two weeks with someone who knows your business.")],
  steps=[("Plan","Who to reach, what to offer, how much to spend. Agreed before a penny goes out."),("Make","We write the ads, make the videos and build or fix the page they land on."),("Launch","Ads live within 10 working days on up to three platforms."),("Improve","Every two weeks we look at what's working, move money to it and try something new.")],
  plan="Included in Growth: ads on up to three platforms, 4 new ad videos and a fresh campaign every month, landing page testing and a strategy call every two weeks. Ad budget is separate, paid by you to the platform; we recommend at least £500 a month.",
  faq=[FAQ["Ads"][0],FAQ["Ads"][1],FAQ["Prices and paying"][2],FAQ["Prices and paying"][3],FAQ["Ads"][2]],
  gallery=["ad-plumb","ad-barber","ad-cafe","ad-groom"]),
"social-media": dict(name="Social media", icon="social", img="svc-social", need="Social media management",
  h1='Show up every week, <span class="yel">without finding the time.</span>',
  lede="Posts, short videos and replies, planned and handled for you. Content made for your customers, in your voice, on the platforms they actually use.",
  why="People check your social pages to see if you're real, busy and worth trusting. A page that went quiet months ago makes them wonder. Steady posts and quick replies keep you front of mind, so when they need you, they remember you.",
  feats=[("layers","Planned for you","A month of posts mapped out around your offers, seasons and busy times."),("video","Short videos","6 short videos a month on Growth, the format people watch most."),("chat","Replies handled","Comments and messages answered for you. Anything that needs you comes straight to you."),("users","Made for customers","Written for the people who buy from you, not for other businesses."),("key","Your accounts","Everything stays in your name. We just keep it busy."),("check","No shortcuts","No bought followers, ever. Real people only.")],
  steps=[("Get to know you","What you sell, who buys it and how you like to sound."),("Plan the month","Topics, videos and dates agreed with you."),("Post and reply","We publish, answer comments and messages and pass on enquiries."),("Look back","A plain-English summary and a 30-minute review call each month.")],
  plan="Included in Growth: 12 posts a month on 2 platforms, 6 of them short videos, with comments and messages answered for you. Want more platforms or more posts? Choose Custom.",
  faq=[FAQ["Social media"][0],FAQ["Social media"][1],FAQ["Social media"][2],FAQ["Laura and AI"][1]],
  gallery=["post-p1","post-p2","post-p3","post-p4","post-p5","post-p6"]),
"strategy": dict(name="Strategy", icon="strategy", img="svc-strategy", need="Not sure yet",
  h1='Know who to reach, what to say <span class="yel">and where.</span>',
  lede="Strategy is the plan behind everything: who your best customers are, what your competitors do, and where your money and time work hardest.",
  why="A great website and good ads still fail if they speak to the wrong people. A clear plan means every post, every page and every pound pulls in the same direction, and you know why you're doing each thing.",
  feats=[("users","Your best customers","Who buys, why they buy and where they look first."),("search","Your competitors","What they say, what they charge and where they're weak."),("spark","Your message","The few words that make you the obvious choice."),("target","Your channels","Where to show up first, and what to leave for later."),("layers","Launch plans","For a new business or idea: the first steps, in order."),("chart","Your first 30 days","Content and actions mapped out, so nothing stalls.")],
  steps=[("Listen","A free call to understand your business, goals and budget."),("Research","We look at your customers, your area and your competitors."),("Plan","A clear, short plan: who, what, where and what it costs."),("Review","On Growth, a strategy call every two weeks to adjust as results come in.")],
  plan="Strategy is built into every plan. Growth adds a strategy call every two weeks with a named contact. Launching something new? Choose Custom and we'll build a launch plan with you.",
  faq=[FAQ["Getting started"][0],("Do I need strategy if I just want a website?","A little goes a long way. Even a one-page site works better when it's written for the right customers, so every build starts with a short check of who they are and where they look."),FAQ["Ads"][2]],
  gallery=None),
}
# ---------- showcases: the thing itself, not words (Isreal, 10 Dec 2026 04:29) ----------
_SC = {"barber":dict(v=1,n="Your Barber Shop",u="yourbarbershop",h="Sharp cuts. No waiting.",s="Book your chair in 30 seconds.",c="Book a cut",ad="No more waiting rooms",sm="Walk-ins welcome",f=["Skin fades","Beard trims","Kids' cuts"],ac="#b8862b",rc="Fresh fade in 30 seconds."),
 "cafe":dict(v=2,n="Your Café",u="yourcafe",h="Good coffee, slow mornings.",s="Fresh bakes every day, brunch till 3.",c="See the menu",ad="Brunch is on",sm="Open 8 till 4",f=["Brunch","Fresh bakes","Takeaway"],ac="#2f6b4f",rc="Straight out of the oven."),
 "groomer":dict(v=3,n="Your Dog Groomers",u="yourdoggroomers",h="Happy dogs, tidy coats.",s="Calm, one-to-one grooming.",c="Book a groom",ad="Fresh coat, happy dog",sm="One dog at a time",f=["Full groom","Puppy intro","Nail trims"],ac="#e0457b",rc="Before and after."),
 "plumber":dict(v=4,n="Your Plumbing Co",u="yourplumbingco",h="Leak? Boiler down? We're on our way.",s="Fixed price, agreed before we start.",c="Call now",ad="Boiler down?",sm="Same-day call-outs",f=["Boilers","Leaks","Bathrooms"],ac="#ff7a1a",rc="How to stop a dripping tap.")}
def _st(k): d=_SC[k]; return f'data-v="{d["v"]}" style="--img:url(/img/scene/{k}.jpg);--ac:{d["ac"]}"'
def site_mock(k, cls=""):
    d=_SC[k]
    return f'''<div class="sm {cls}" {_st(k)} role="img" aria-label="A website we would build for a {k}"><div class="smi"><div class="smb"><i></i><i></i><i></i><span>{d["u"]}.co.uk</span></div><div class="smn"><b>{d["n"]}</b><span>{d["f"][0]}</span><span>Prices</span><span>Find us</span><em>{d["c"]}</em></div><div class="smh"><div class="smp"></div><div class="smt"><small>{d["sm"]}</small><h3>{d["h"]}</h3><p>{d["s"]}</p><em>{d["c"]}</em></div></div><div class="smf">{"".join(f"<span><u></u><b>{x}</b></span>" for x in d["f"])}</div></div></div>'''
def phone_mock(k):
    d=_SC[k]
    return f'''<div class="mph" {_st(k)} aria-hidden="true"><div class="mscr"><div class="mtop"><b>{d["n"]}</b><i>{d["c"]}</i></div><div class="mhero"><b>{d["h"]}</b><span>{d["s"]}</span><i>{d["c"]}</i></div><div class="mrow"><u></u><u></u><u></u></div><div class="mblk"></div><div class="mblk s"></div><div class="mcall"><span>{d["c"]}</span></div></div></div>'''
def ad_feed(k, video=False):
    d=_SC[k]
    return f'''<div class="ax ma feed" {_st(k)} role="img" aria-label="A {'video' if video else 'picture'} ad we would make for a {k}"><span class="adh"><u></u><span><b>{d["n"]}</b><small>Sponsored</small></span></span><span class="adimg">{'<span class="rplay"></span>' if video else ''}<b>{d["ad"]}</b></span><span class="adf"><span>{d["s"]}</span><i>{d["c"]}</i></span></div>'''
def ad_story(k):
    d=_SC[k]
    return f'''<div class="ax ma story" {_st(k)} role="img" aria-label="A story ad we would make for a {k}"><em>Story</em><b>{d["ad"]}</b><i>{d["c"]}</i></div>'''
def ad_search(k):
    d=_SC[k]
    return f'''<div class="ax ma srch" {_st(k)} role="img" aria-label="A search ad we would write for a {k}"><small>Sponsored · {d["u"]}.co.uk</small><b>{d["n"]} | {d["ad"]}</b><span>{d["s"]}</span></div>'''
def reel(k):
    d=_SC[k]
    return f'''<div class="ax hxreel" {_st(k)} role="img" aria-label="A short video we would make for a {k}"><span class="rimg"></span><span class="rplay"></span><span class="rside"><u></u><u></u><u></u></span><span class="rcap"><b>@{d["u"]}</b><span>{d["rc"]}</span></span></div>'''
def profile(k):
    d=_SC[k]
    return f'''<div class="mph flat" {_st(k)} role="img" aria-label="A social media page we would run for a {k}"><div class="mscr pad"><div class="mpro"><div class="mpt"><u></u><span><b>@{d["u"]}</b><small>{d["n"]}</small></span><i>Follow</i></div><div class="mgrid"><u></u><u></u><u></u><u></u><u></u><u></u></div></div></div></div>'''
def tip_post(k, text):
    return f'<div class="ax tpost" {_st(k)} role="img" aria-label="A tip post we would make"><b>{text}</b><small>Swipe {AR}</small></div>'
_CAP = '<p class="shcap">Made in our studio, to show what you would get. Your name, your photos, your prices.</p>'
SHOW_HERO = {
 "websites": f'<div class="shw">{site_mock("barber")}{phone_mock("barber")}</div>',
 "ads": f'<div class="sha">{ad_feed("cafe")}{ad_story("barber")}{ad_feed("plumber", True)}</div>',
 "social-media": f'<div class="shs">{profile("cafe")}{reel("groomer")}{reel("barber")}</div>',
}
SHOW_GAL = {
 "websites": f'<div class="shg2">{site_mock("cafe")}{site_mock("plumber")}{site_mock("groomer")}{site_mock("barber")}</div>' + _CAP,
 "ads": f'<div class="shg3">{ad_feed("groomer")}{ad_story("cafe")}{ad_feed("barber", True)}{ad_story("plumber")}{ad_search("plumber")}{ad_search("cafe")}</div>' + _CAP,
 "social-media": f'<div class="shg3 soc">{reel("cafe")}{tip_post("plumber","3 signs your boiler needs a service")}{reel("plumber")}{tip_post("barber","How often should you really get a trim?")}{reel("groomer")}{tip_post("cafe","What is in this week's bake box")}</div>' + _CAP,
}
STRAT = f'''<div class="stb" role="img" aria-label="A simple picture of a growth plan"><div class="stc"><small>1 · Who</small><b>Your best customers</b><span class="chips"><i>Lives within 5 miles</i><i>Searches on a phone</i><i>Wants a price first</i></span></div><div class="stc"><small>2 · Where</small><b>Where they look</b><span class="bars"><i style="--w:92%">Google</i><i style="--w:74%">Instagram</i><i style="--w:58%">Facebook</i><i style="--w:40%">TikTok</i></span></div><div class="stc wide"><small>3 · When</small><b>Your first 30 days</b><span class="cal">{"".join(f'<u class="{"p" if i%3==0 else "a" if i%7==2 else "r" if i%11==5 else ""}"></u>' for i in range(28))}</span><span class="key"><i class="p">Post</i><i class="a">Ad</i><i class="r">Review</i></span></div></div>'''

for slug, s in SP.items():
    if s["gallery"] and slug == "websites":
        gal = '<div class="work">' + "".join(f'<div class="wk rv d{i%2}"><div class="frame"><img src="/img/work/{g}.jpg" alt="Concept website" loading="lazy"><span class="tagc">Concept</span><div class="ph"><img src="/img/work/{g}-m.jpg" alt="" loading="lazy"></div></div></div>' for i, g in enumerate(s["gallery"])) + '</div>'
    elif s["gallery"] and slug == "ads":
        gal = '<div class="g4">' + "".join(f'<img class="rv d{i}" src="/img/work/{g}.jpg" alt="Concept ad" loading="lazy" style="border-radius:18px;box-shadow:0 14px 30px rgba(13,15,26,.12)">' for i, g in enumerate(s["gallery"])) + '</div>'
    elif s["gallery"]:
        gal = '<div class="posts">' + "".join(f'<img class="rv d{i%3}" src="/img/work/{g}.jpg" alt="Concept social post" loading="lazy">' for i, g in enumerate(s["gallery"])) + '</div>'
    else:
        gal = f'<div class="shot rv"><img src="/img/work/{s["img"]}.jpg" alt="Concept strategy board" loading="lazy"><span class="tagc">Concept</span></div>'
    if slug in SHOW_GAL: gal = SHOW_GAL[slug]
    elif slug == "strategy": gal = STRAT + '<p class="shcap">A picture of how a plan is laid out. Yours is built around your business on the free call.</p>'
    hero_vis = f'<div class="pshow">{SHOW_HERO[slug]}</div>' if slug in SHOW_HERO else f'<div class="pshow">{STRAT}</div>'
    others = "".join(f'<a class="card rv d{i}" href="/{o}/" style="text-decoration:none">{ic(oi)}<h3>{on}</h3><p>{od}</p><span class="go" style="color:var(--co);font-weight:600">Explore {AR}</span></a>' for i, (o, on, oi, od) in enumerate([x for x in SERV if x[0] != slug]))
    body = f'''<div class="sv sv-{slug}"><section class="phero band"><div class="wrap">
 <div><div class="crumbs"><a href="/">Home</a> / Services / {s["name"]}</div><h1>{s["h1"]}</h1><p class="lede">{s["lede"]}</p>
  <div class="row"><a class="btn y" href="{BOOK}" target="_blank" rel="noopener">Book a free call {AR}</a><a class="btn o" href="/pricing/">See prices</a></div></div>
 {hero_vis}
</div></section>
<section class="band"><div class="wrap {"" if slug in SHOW_GAL else "split"}">
 <div class="rv"><span class="eyebrow">Why it matters</span><h2>{ {"websites":"Your website is your first impression.","ads":"Ads work when the whole journey works.","social-media":"Quiet pages lose customers.","strategy":"Doing more isn't the answer. Doing the right things is."}[slug] }</h2><p class="why">{s["why"]}</p></div>
 <div class="rv d1 {"shwide" if slug in SHOW_GAL else ""}">{gal}</div>
</div></section>
<section class="band panel"><div class="wrap"><div class="head"><div class="rv"><span class="eyebrow">What you get</span><h2>Everything done properly.</h2></div><p class="lede rv d1">No jargon, no padding. Here's exactly what's included.</p></div>{feats(s["feats"], slug)}<link rel="stylesheet" href="/css/show.css?v=2"><script src="/js/show.js?v=1" defer></script></div></section>
<section class="band"><div class="wrap"><div class="head"><div class="rv"><span class="eyebrow">How it works</span><h2>From first call to live.</h2></div></div>{steps(s["steps"],4)}</div></section>
<section class="band night"><div class="wrap split">
 <div class="rv"><span class="eyebrow">Which plan</span><h2>{ {"websites":"Where websites fit.","ads":"Where ads fit.","social-media":"Where social media fits.","strategy":"Where strategy fits."}[slug] }</h2><p class="lede">{s["plan"]}</p><div class="row"><a class="btn y" href="/pricing/">Compare plans {AR}</a></div></div>
 <div class="faq rv d1" style="--line:#262a3d">{faq_html(s["faq"]).replace("<p>","<p style='color:#b4b8c8'>")}</div>
</div></section>
<section class="band"><div class="wrap"><h2 class="rv" style="margin-bottom:32px">Works even better with</h2><div class="g3">{others}</div></div></section>
</div>{cta(need=s["need"])}'''
    page(f"/{slug}/", f"{s['name']} · Clairson", s["lede"][:155], body, cur=f"/{slug}/")

# ---------- HOW WE WORK ----------
howp = f'''<section class="phero band"><div class="wrap"><div><span class="eyebrow">How we work</span><h1>Clear plan. <span class="hl">Real results.</span></h1><p class="lede">Why your online presence matters, the three steps we take, and why businesses pick us.</p><div class="row"><a class="btn y" href="{BOOK}" target="_blank" rel="noopener">Book a free call {AR}</a></div></div></div></section>
<section class="band night"><div class="wrap">
 <div class="split">
  <div class="rv"><span class="eyebrow">Why it matters</span><h2>Your next customer is <span class="yel">already looking.</span></h2>
   <p class="lede">They're on their phone, searching Google, scrolling Facebook or watching TikTok. In a few seconds they decide who looks trustworthy, who's easy to contact and who to call. We make sure that's you.</p>
   <div class="row"><a class="btn y" href="{BOOK}" target="_blank" rel="noopener">Book a free call {AR}</a></div></div>
  <div class="g2">
   <div class="card rv">{ic("search",True)}<h3>Be there when they search</h3><p>A clear website and a proper Google profile, so you show up and make sense.</p></div>
   <div class="card rv d1">{ic("star",True)}<h3>Look like the safe choice</h3><p>Real photos, prices and reviews where people decide.</p></div>
   <div class="card rv d2">{ic("ads",True)}<h3>Reach people who aren't searching yet</h3><p>Ads put your offer in front of locals while they scroll.</p></div>
   <div class="card rv d3">{ic("chat",True)}<h3>Never leave them waiting</h3><p>Comments and messages answered fast, in your voice.</p></div>
  </div>
 </div>
</div></section>

<section class="band panel"><div class="wrap">
 <div class="head"><div class="rv"><span class="eyebrow">How it works</span><h2>Think. Do. Done.</h2></div><p class="lede rv d1">A one-page site needs about an hour of your time, mostly on calls. We handle the rest.</p></div>
 {steps([("Think","A free 15-minute call. We learn what you sell and who buys it, check what your competitors do and agree the plan and the price."),("Do","We build from your words and photos, phone-first, set up your profiles and send a private preview link. One round of changes is included."),("Done","You go live on your own domain with a 15-minute handover. Then we run your ads and social media every month, or hand you the keys.")])}
</div></section>

<section class="band night"><div class="wrap">
 <h2 class="rv">Why businesses pick Clairson</h2>
 <div class="vals" style="margin-top:36px">
  <div class="rv"><b>Prices on the page</b><p>You know the cost before we speak.</p></div>
  <div class="rv d1"><b>Yours to keep</b><p>Your domain, site and accounts belong to you.</p></div>
  <div class="rv d2"><b>Joined up</b><p>Website, ads, social and plan all pull the same way.</p></div>
  <div class="rv d3"><b>Honest numbers</b><p>We show you what happened, good or bad, every month.</p></div>
 </div>
</div></section>

{cta()}'''
page("/how-we-work/", "How we work · Clairson", "How Clairson works: a free call, a clear plan, then we build and run it. Prices on the page and your accounts in your name.", howp, cur="/how-we-work/")

# ---------- LAURA ----------
TWO_WAYS = f'''<section class="band"><div class="wrap"><div class="head"><div class="rv"><span class="eyebrow">Two ways to work with us</span><h2>Do it yourself with Laura, or we do it for you.</h2></div><p class="lede rv d1">Same thinking behind both. The difference is who does the work.</p></div>
 <div class="g2 ways">
  <div class="card rv"><span class="wtag">Try it free</span><h3>Laura Studio: you do it, with help</h3><p><b>5 free jobs, no card needed.</b> Then £39 a month. No set-up fee. Cancel any time.</p>
   <ul class="ticks"><li>A team of AI agents that research, hunt deals, plan your videos, write your posts and coach your filming. For businesses and creators.</li><li>Real competitors, real example videos and this week's trends, shown as pictures, not walls of text.</li><li>Laura, your marketing assistant (AI), answers your questions. You post it yourself.</li></ul>
   <p class="wnote">Move up to Growth later and your last 3 months of Laura Studio come off the set-up fee.</p>
   <a class="btn o" href="/pro/">Try Laura Studio free {AR}</a></div>
  <div class="card rv d1 on"><span class="wtag y">Done for you</span><h3>Growth: we do it all</h3><p><b>£1,495 a month</b>, £1,495 set-up, waived for our first three clients.</p>
   <ul class="ticks"><li>Our team builds your website and makes and posts your content.</li><li>We answer your comments and messages. On Growth we run your ads too.</li><li>Laura Studio is included free.</li></ul>
   <p class="wnote">Ad budget is paid by you to the platform. No VAT is added.</p>
   <a class="btn y" href="{BOOK}" target="_blank" rel="noopener">Book a free call {AR}</a></div>
 </div></div></section>'''
laurap = f"""<section class="phero band lp-hero"><div class="wrap"><div><span class="eyebrow">Laura Studio · AI agents for business owners and creators</span><h1>Your whole marketing team. <span class="hl">Working before you wake up.</span></h1><p class="lede">Laura Studio is a team of AI agents that research, hunt, plan, write and coach, all on your business. They search the web live, show you real examples and real links, and get sharper every time you tell them what worked. You stay in charge. Try 5 jobs free, no card. Then £39 a month.</p><div class="row"><a class="btn y" href="/pro/">Try Laura Studio free {AR}</a><a class="btn o" href="#everything">See everything it does</a></div></div><a class="lpx" href="/pro/" aria-label="Example of a Laura Studio result: a competitor card. Try Laura Studio free"><span class="lpx-tag">Example result</span><div class="lpx-top"><span class="lpx-dot"></span><b>Competitor scout</b><span class="lpx-for">for your business</span></div><div class="lpx-card"><div class="lpx-chips"><span>Local</span><span class="g">Established</span><span class="v">Small, near you</span></div><h3>A rival on your street</h3><p>Posts the same three photos every week and never shows prices.</p><div class="lpx-row"><b>You win on</b><span>Prices in every post</span></div><div class="lpx-row"><b>Borrow</b><span>Their Saturday queue video</span></div><div class="lpx-row"><b>Your version</b><span>Film your own Saturday, with your town in the first line</span></div><span class="lpx-go">Open their page</span></div><div class="lpx-feed"><span>🔎 Searching your town</span><span>📄 Found their pages</span><span>✍️ Writing it up</span></div></a></div></section>
<div class="mq" aria-hidden="true"><div class="mqt"><span>Finding your competitors</span><span>Hunting deals</span><span>Planning this week's videos</span><span>Spotting trends</span><span>Writing your posts</span><span>Replying to reviews</span><span>Coaching your filming</span><span>Pitching brands</span><span>Planning your ads</span><span>Learning what works for you</span><span>Finding your competitors</span><span>Hunting deals</span><span>Planning this week's videos</span><span>Spotting trends</span><span>Writing your posts</span><span>Replying to reviews</span><span>Coaching your filming</span><span>Pitching brands</span><span>Planning your ads</span><span>Learning what works for you</span></div></div>
<section class="band"><div class="wrap"><div class="lst rv"><div style="--c:#b892ff"><div class="mini m-dots"><i style="background:#b892ff"></i><i style="background:#ff2e88"></i><i style="background:#2ef2ff"></i><i style="background:#5b8cff"></i><i style="background:#ffb36b"></i><i style="background:#FFD43B"></i></div><div class="n">6</div><b>on your crew</b><p>Five agents and Laura, each with one job.</p></div><div style="--c:#2ef2ff"><div class="mini m-ring"><svg viewBox="0 0 34 34"><circle cx="17" cy="17" r="14" fill="none" stroke="currentColor" stroke-opacity=".15" stroke-width="4"/><circle class="f" cx="17" cy="17" r="14"/></svg></div><div class="n">1<small>min</small></div><b>per job, roughly</b><p>Live research while you wait.</p></div><div style="--c:#7ee36a"><div class="mini m-ticks"><i>✓</i><i>✓</i><i>✓</i><i>✓</i><i>✓</i></div><div class="n">5</div><b>free jobs to try</b><p>No card, no sign-up form.</p></div><div style="--c:#FFD43B"><div class="mini m-coin"><i>£</i></div><div class="n">£39</div><b>a month after that</b><p>No set-up fee. Cancel any time.</p></div></div></div></section>
<section class="band" id="everything"><div class="wrap"><div class="head"><div class="rv"><span class="eyebrow">Meet your crew</span><h2>More than a chatbot. <span class="yel">A team that does the work.</span></h2></div><p class="lede rv d1">Five agents and Laura, each with one job. Tap one to see what it does.</p></div>
 <link rel="stylesheet" href="/css/crew.css?v=8"><div class="cs rv"><div class="cs-list"><button type="button" class="cs-b" style="--c:#b892ff"><i>🔎</i><span><b>Competitor scout</b><small>Know who you're up against</small></span><span class="cs-t"></span></button><button type="button" class="cs-b" style="--c:#ff2e88"><i>🎬</i><span><b>Content maker</b><small>Videos and posts, planned</small></span><span class="cs-t"></span></button><button type="button" class="cs-b" style="--c:#2ef2ff"><i>📈</i><span><b>Trend spotter</b><small>What's working right now</small></span><span class="cs-t"></span></button><button type="button" class="cs-b" style="--c:#5b8cff"><i>📍</i><span><b>Get found</b><small>Show up on Google and AI</small></span><span class="cs-t"></span></button><button type="button" class="cs-b" style="--c:#ffb36b"><i>📣</i><span><b>Ads planner</b><small>Ads that fit your budget</small></span><span class="cs-t"></span></button><button type="button" class="cs-b" style="--c:#FFD43B"><i>✨</i><span><b>Laura</b><small>Your guide, any time</small></span><span class="cs-t"></span></button></div><div class="cs-stage" style="--c:#b892ff"><div><div class="cs-pane cs-txt" data-p="0"><span class="k">Competitor scout</span><h3>Know who you're up against</h3><ul><li>Finds your real competitors nearby</li><li>Shows their best posts and why they work</li><li>Spots the gap you can take</li></ul></div><div class="cs-pane cs-txt" data-p="1"><span class="k">Content maker</span><h3>Videos and posts, planned</h3><ul><li>Plans videos scene by scene from real top posts</li><li>Opening lines that stop the scroll</li><li>Coaches your filming with a teleprompter</li><li>A month of posts, planned for you</li></ul></div><div class="cs-pane cs-txt" data-p="2"><span class="k">Trend spotter</span><h3>What's working right now</h3><ul><li>Trends for your topic or town, with real videos</li><li>Send a clip you saw, get your own version</li><li>Sounds, formats and topics, never the same twice</li></ul></div><div class="cs-pane cs-txt" data-p="3"><span class="k">Get found</span><h3>Show up on Google and AI</h3><ul><li>Checks if people can find you, and who's above you</li><li>Rewrites your Google profile, ready to paste</li><li>Finds groups, chats and events near you</li><li>A Found score you push up, fix by fix</li></ul></div><div class="cs-pane cs-txt" data-p="4"><span class="k">Ads planner</span><h3>Ads that fit your budget</h3><ul><li>Facebook, Instagram, TikTok, Google, YouTube or LinkedIn</li><li>The picture and the words, ready to use</li><li>What's working for others right now</li><li>A budget you choose, never more</li></ul></div><div class="cs-pane cs-txt" data-p="5"><span class="k">Laura</span><h3>Your guide, any time</h3><ul><li>Ask her anything about your marketing</li><li>Deals, events and grants she found for you</li><li>Remembers your business, so you never repeat yourself</li></ul></div></div><div class="cs-vis"><div class="cs-pane" data-v="0"><div class="v-radar v-pic" style="--bg:url(/img/crew/shop.jpg)"><div class="rg"><div class="sw"></div><i class="dot" style="left:30%;top:28%"></i><i class="dot" style="left:66%;top:40%;animation-delay:.8s"></i><i class="dot" style="left:44%;top:70%;animation-delay:1.6s"></i><span class="rc" style="left:4%;top:8%"><img src="/img/crew/barber.jpg" alt="" loading="lazy"><span><b>Rival A</b>★ 4.7 · 212</span></span><span class="rc" style="left:46%;top:24%;animation-delay:.8s"><img src="/img/crew/groomer.jpg" alt="" loading="lazy"><span><b>Rival B</b>No TikTok</span></span><span class="rc gap" style="left:16%;top:72%;animation-delay:1.6s"><span>🎯</span><span><b>Your gap</b>Sunday hours</span></span></div></div></div><div class="cs-pane" data-v="1"><div class="v-story v-film"><div class="fr"><img src="/img/crew/barber.jpg" alt="" loading="lazy"><b>1</b><span>“3 cuts in 30 seconds”</span><em>0-3s</em></div><div class="fr"><img src="/img/crew/clothing.jpg" alt="" loading="lazy"><b>2</b><span>Show the before</span><em>3-9s</em></div><div class="fr"><img src="/img/crew/cafe.jpg" alt="" loading="lazy"><b>3</b><span>“Which one?”</span><em>9-15s</em></div></div></div><div class="cs-pane" data-v="2"><div class="v-chart"><div class="tphone"><img src="/img/crew/florist.jpg" alt="" loading="lazy"><span class="tb">🔥 Rising</span><span class="tv">▶ 1.2M</span></div><svg viewBox="0 0 300 170" preserveAspectRatio="none"><path d="M0 150 C40 140 60 120 90 125 S140 90 170 80 S230 30 300 15"/></svg><div class="tg"><span>🎵 Rising sound</span><span>🎞 Before and after</span><span>📍 Local spotlight</span></div></div></div><div class="cs-pane" data-v="3"><div class="v-found v-gm"><div class="gm"><img src="/img/crew/barber.jpg" alt="" loading="lazy"><div><b>Your shop</b><small>★★★★★ 4.9 · Barber · Open</small><small class="gm-b"><span>📞 Call</span><span>🧭 Directions</span></small></div></div><div class="gm-r"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="50" fill="none" stroke="#ffffff1a" stroke-width="12"/><circle class="ring" cx="60" cy="60" r="50"/><text class="num" x="60" y="70" text-anchor="middle">72</text></svg><ul><li>✅ Google profile</li><li>✅ Same phone everywhere</li><li>⚠️ Claim Bing Places</li></ul></div></div></div><div class="cs-pane" data-v="4"><div class="v-ad"><div class="ad fbad"><div class="fb-h"><img src="/img/crew/barber.jpg" alt="" loading="lazy"><div><b>Your shop</b><small>Sponsored · 🌐</small></div><span class="fb-x">···</span></div><p class="fb-t">Fresh cuts, no waiting. Walk in today ✂️</p><div class="im" style="background-image:url(/img/crew/barber.jpg)"><span class="fb-tag">Walk-ins today</span></div><div class="fb-l"><div><small>YOURSHOP.CO.UK</small><b>Book in 30 seconds</b></div><span class="cta">Book now</span></div><div class="fb-r"><span>👍❤️ 128</span><span>14 comments</span></div></div><div class="plats"><i>f</i><i>◎</i><i>♪</i><i>G</i><i>▶</i><i>in</i></div><div class="bud-h"><span>Budget a day</span><b>£5</b></div><div class="bud"><i></i></div><div class="bud-s"><span>£1</span><span>You choose</span><span>£20</span></div></div></div><div class="cs-pane" data-v="5"><div class="v-chat"><div class="u">What should I post this week?</div><div class="l">Your Saturday kids' cuts did best. Film one, and I've drafted the caption.<img src="/img/crew/barber.jpg" alt="" loading="lazy"></div><div class="u">Do it</div></div></div></div></div></div><div class="cs-more rv"><span>📈 Tell it how a post did, it makes more of what works</span><span>🗣 Learns how you sound</span><span>🔁 Never repeats itself</span><span>✨ New features every week</span></div><div class="ch rv" id="which"><div class="ch-dots"><i></i><i></i></div><div class="ch-q"></div><div class="ch-o"></div><div class="ch-r"></div><noscript><p>Not sure what fits? <a href="/contact/">Talk to us</a>.</p></noscript></div><script src="/js/crew.js?v=2" defer></script></div></section>
<section class="band panel"><div class="wrap"><div class="head"><div class="rv"><span class="eyebrow">Two sides, same power</span><h2>A business, or you as a creator.</h2></div></div><div class="rv" data-sw><div class="sw2" data-on="0"><span class="kn"></span><button type="button" class="on" data-s="0">🏪 Business</button><button type="button" data-s="1">🎥 Creator</button></div><div class="sw2c" data-sc="0"><div><i>📍</i><b>Rivals on your street</b><p>Who's nearby, what they charge and what they miss.</p></div><div><i>🎟</i><b>Local events and grants</b><p>Markets, fairs and funding near you, with links.</p></div><div><i>💷</i><b>Ideas that bring paying customers</b><p>The offer most likely to work this month.</p></div></div><div class="sw2c" data-sc="1" hidden><div><i>🔎</i><b>Creators in your niche</b><p>What's working for them, and the gap you can own.</p></div><div><i>🤝</i><b>Brands that pay creators like you</b><p>And the real way to reach them.</p></div><div><i>📄</i><b>Your media kit and rates</b><p>A one-page profile to send brands.</p></div></div></div></div></section>
<section class="band"><div class="wrap"><div class="head"><div class="rv"><span class="eyebrow">Real, not made up</span><h2>If it can't show you the link, it doesn't show it.</h2></div></div><div class="rl rv"><div><div class="ic">🔍</div><h3>Live search</h3><p>Every research job searches the web as you wait.</p><div class="demo r-type">🔍 <span>barbers near Wolverton</span></div></div><div><div class="ic">🔗</div><h3>Real links and numbers</h3><p>Every competitor, example and deal comes with its page.</p><div class="demo r-link"><u>google.com/maps/…</u><b>✓ checked</b></div></div><div><div class="ic">🛡</div><h3>You stay in charge</h3><p>Nothing posts without you. Check facts before you share.</p><div class="demo r-you"><span>Post it?</span><span class="tg"></span><span style="opacity:.7">your call</span></div></div></div></div></section>
<section class="band panel"><div class="wrap"><div class="head"><div class="rv"><span class="eyebrow">How it works</span><h2>About a minute per job.</h2></div></div><div class="stp rv"><div><span class="dot">1</span><h3>Tell Laura what you're growing</h3><p>A business or your creator page. She finds you online so the crew works on the real thing.</p></div><div><span class="dot">2</span><h3>Tap who you need</h3><p>Pick a job. It comes back in about a minute, as pictures and links you can check.</p></div><div><span class="dot">3</span><h3>Tell it what worked</h3><p>Share how a post did and the crew makes more of what works for you.</p></div></div></div></section>
<section class="band" id="price"><div class="wrap"><div class="head"><div class="rv"><span class="eyebrow">Price</span><h2>Try it free. Keep it for £39 a month.</h2></div></div>
 <div class="g2 ways"><div class="card rv on"><span class="wtag y">Free</span><h3>Try it</h3><p><b>5 free jobs.</b> No card, no sign-up form. The full job, not a taster.</p><a class="btn y" href="/pro/">Start free {AR}</a></div>
 <div class="card rv d1"><span class="wtag">Laura Studio</span><h3>Keep your team</h3><p><b>£39 a month.</b> No set-up fee. Cancel any time.</p><ul class="ticks"><li>Every agent, every week</li><li>The Laura Studio app on your phone's home screen</li><li>Move up to Growth later and your last 3 months of Laura Studio come off the set-up fee</li></ul></div></div>
 <p class="rv" style="margin-top:14px;opacity:.75;font-size:14px">Laura Studio is AI. It can get things wrong, so check facts and links before you post. Want it all done for you instead? See <a href="/pricing/">Growth</a>.</p></div></section>
{cta()}"""
page("/laura/", "Laura Studio: AI marketing agents for businesses and creators, £39 a month · Clairson", "Laura Studio is a team of AI agents for UK businesses and creators: competitor research, a deal hunter, video planning with real examples, a filming coach, reviews, ads and brand deals. Try 5 jobs free, then £39 a month.", laurap, cur="/laura/")

# ---------- CAMPAIGN LANDING (/start/, 8 Dec 2026) ----------
startp = f'''<section class="phero band sp"><div class="wrap"><div>
 <span class="eyebrow">For UK business owners</span>
 <h1>Busy, good at what you do, <span class="hl">but the phone's too quiet?</span></h1>
 <p class="lede">Clairson plans, builds and runs your website, social media and ads, so more local people find you and get in touch. Prices on the page, no long contracts.</p>
 <form class="ask" action="/pro/"><span class="lb">Laura</span><input name="q" placeholder="Ask Laura: what would help my business?" aria-label="Ask Laura, our AI guide, a question"><button type="submit" aria-label="Ask">{AR}</button></form>
 <div class="row" style="margin-top:22px"><a class="btn y" href="{BOOK}" target="_blank" rel="noopener">Book a free 15-minute call {AR}</a><a class="btn o" href="/check/">Free 2-minute Business Check</a></div>
</div></div></section>
<section class="band"><div class="wrap">
 <div class="head"><div class="rv"><span class="eyebrow">Sound familiar?</span><h2>Three problems we fix every week.</h2></div></div>
 <div class="g3 nxt">
  <a class="card rv" href="/ads/">{ic("search",True)}<h3>"Ads cost money and bring nothing."</h3><p>We aim them at local people ready to buy, track every enquiry and show you the real numbers each month.</p><span class="go">How we run ads {AR}</span></a>
  <a class="card rv d1" href="/social-media/">{ic("chat",True)}<h3>"No time for social media."</h3><p>We make the videos, post them and reply to comments, so you stay seen without lifting a finger.</p><span class="go">How we do social {AR}</span></a>
  <a class="card rv d2" href="/websites/">{ic("star",True)}<h3>"My website doesn't bring calls."</h3><p>A fast, phone-first site that turns visitors into calls, live in 10 working days.</p><span class="go">How we build sites {AR}</span></a>
 </div>
</div></section>
<section class="band panel"><div class="wrap">
 <div class="head"><div class="rv"><span class="eyebrow">Prices on the page</span><h2>Two plans. No VAT added.</h2></div></div>
 <div class="g3 nxt">
  <a class="card rv" href="/pro/"><h3>Laura Studio</h3><p><b>£39 a month</b>, no set-up fee. Do it yourself with an AI crew. 5 free jobs to try, no card needed.</p></a>
  <div class="card rv d1"><h3>Growth</h3><p><b>£1,495 a month</b>, £1,495 set-up. Website, Google and social profiles, 12 posts a month, replies, ads on up to 3 platforms and a strategy call every two weeks. Ad budget is separate, paid to the platform: we recommend at least £500 a month.</p></div>
  <a class="card rv d2" href="/pricing/"><h3>Founding clients</h3><p>Our first three clients get the set-up fee waived.</p><span class="go">See full pricing {AR}</span></a>
 </div>
</div></section>
{cta()}'''
page("/start/", "Get more customers · Clairson", "Clairson plans, builds and runs websites, social media and ads for UK businesses. Prices on the page. Book a free 15-minute call.", startp)

# ---------- PRICING ----------
rows = [("Who does the work",None),("Who makes and posts it","You, with your AI crew","Us, for you"),
        ("Getting found",None),("Website up to five pages, hosted and kept up to date","","G"),("Google Business Profile set up","Step-by-step help","G"),("Social profiles set up","Step-by-step help","G"),
        ("Social media",None),("Post and video ideas with real examples","P","G"),("12 posts a month on 2 platforms, made and posted","","G"),("6 short videos a month, filmed and edited","Filming coach","G"),("Comments and messages answered","Replies written for you","G"),
        ("Ads",None),("Ad ideas and words","P","G"),("Ads run for you on up to 3 platforms","","G"),("4 new ad videos and a fresh campaign every month","","G"),
        ("Support",None),("Strategy call every two weeks","","G"),("One named contact","","G"),
        ("Price",None),("Monthly","£39","£1,495"),("Set-up","None","£1,495 (waived for our first 3 clients)")]
tb = ""
for r in rows:
    if r[1] is None: tb += f'<tr class="sec"><td colspan="3">{r[0]}</td></tr>'; continue
    cell = lambda v: '<span class="y1">✓</span>' if v in ("P","G") else ('<span class="n1">·</span>' if v == "" else v)
    tb += f'<tr><td>{r[0]}</td><td>{cell(r[1])}</td><td>{cell(r[2])}</td></tr>'
pricing = f'''<section class="phero band solo"><div class="wrap"><div class="center" style="max-width:860px;margin:0 auto"><div class="crumbs"><a href="/">Home</a> / Pricing</div><h1>Clear prices. <span class="yel">No surprises.</span></h1><p class="lede" style="margin-inline:auto">Start with a free call, choose a plan, or ask for something built around you. No VAT is added and your ad budget always goes straight to the platform.</p></div></div></section>
<section class="band" style="margin-top:-40px"><div class="wrap">{tiers_html()}{PRICE_NOTES}</div></section>
{TWO_WAYS}
<section class="band panel"><div class="wrap"><div class="head"><div class="rv"><span class="eyebrow">Compare</span><h2>Laura Studio and Growth, side by side.</h2></div><p class="lede rv d1">Do it yourself with an AI crew, or have us do it all for you.</p></div>
 <details class="cmpd rv"><summary>Compare every feature</summary><div class="tblw"><table class="cmp"><thead><tr><th></th><th>Laura Studio<br><small style="font:500 13px Inter;opacity:.8">£39 a month · no set-up</small></th><th>Growth<br><small style="font:500 13px Inter;opacity:.8">£1,495 a month · £1,495 set-up</small></th></tr></thead><tbody>{tb}</tbody></table></div></details>
</div></section>
<section class="band"><div class="wrap split" style="align-items:start"><div class="rv"><span class="eyebrow">Q&amp;A</span><h2>Money questions, answered.</h2></div><div class="faq rv d1">{faq_html(FAQ["Prices and paying"]+FAQ["Contracts and ownership"][:2])}</div></div></section>
{cta("Not sure which plan?","Book a free 15-minute call. We'll tell you honestly which plan fits, or whether you need a plan at all.")}'''
page("/pricing/", "Pricing · Clairson", "Clairson prices: a free 15-minute call, Laura Studio at £39 a month, Growth at £1,495 a month, or a custom plan. No VAT added.", pricing, cur="/pricing/")

# ---------- WORK ----------
CON = [("plumb","Northfield Plumbing","A plumber who gets the call first","Emergency work is won by whoever looks trustworthy and is easiest to call. So the price comes first, the phone number is one tap away and the area is in the first line.",["Website","Google profile","Facebook ads"]),
       ("barber","Fade & Co","A barber with a full chair","Younger customers book on their phones and find barbers on TikTok. Online booking sits at the top, prices are on show and the look carries into short videos.",["Website","Social media","TikTok ads"]),
       ("cafe","Bean There","A café people make a detour for","Cafés are chosen on feel. Warm colours, the menu one tap away, opening hours up top and posts that show the food at its best.",["Website","Instagram","Google profile"]),
       ("groom","Pawfect Grooming","A mobile groomer booked weeks ahead","Pet owners want calm and care. Soft colours, prices from day one and booking that takes seconds, backed by local Facebook ads.",["Website","Facebook ads","Social media"])]
cases = ""
_wk = {"plumb":"plumber","barber":"barber","cafe":"cafe","groom":"groomer"}
for i, (k, n, h, p, t) in enumerate(CON):
    rev = " rev" if i % 2 else ""; kk = _wk[k]
    cases += f'''<div class="split{rev} wcase" style="margin-bottom:clamp(56px,8vw,110px)"><div class="rv"><div class="shw">{site_mock(kk)}{phone_mock(kk)}</div></div>
<div class="rv d1"><div class="tags">{"".join(f"<span>{x}</span>" for x in t)}</div><h2 style="margin-top:14px">{h}</h2><p class="lede">{p}</p><div class="wpair">{ad_feed(kk)}{reel(kk)}</div></div></div>'''
work = f'''<section class="phero band solo"><div class="wrap"><div style="max-width:900px"><div class="crumbs"><a href="/">Home</a> / Our work</div><h1>Work that shows what <span class="yel">we can do.</span></h1><p class="lede">We're a new studio, and we only share client work with the client's written yes. So here is what we'd build for four kinds of business: the website, the ad and the video, made in our studio.</p></div></div></section>
<section class="band"><div class="wrap">{cases}</div></section>
<section class="band night"><div class="wrap"><div class="head"><div class="rv"><span class="eyebrow">Ads</span><h2>Ads people stop scrolling for.</h2></div><p class="lede rv d1">One clear offer, one clear action, in the business's own look. Picture ads, story ads, video ads and search ads.</p></div>
 <div class="shg3 rv">{ad_feed("plumber")}{ad_story("barber")}{ad_feed("cafe", True)}{ad_story("groomer")}{ad_search("plumber")}{ad_search("barber")}</div></div></section>
<section class="band"><div class="wrap"><div class="head"><div class="rv"><span class="eyebrow">Social media</span><h2>Posts that are useful, not noise.</h2></div><p class="lede rv d1">Tips, behind the scenes and before-and-afters that answer what customers actually ask.</p></div>
 <div class="shg3 soc rv">{reel("barber")}{tip_post("plumber","3 signs your boiler needs a service")}{reel("groomer")}{tip_post("cafe","What is in this week's bake box")}{reel("plumber")}{tip_post("barber","How often should you really get a trim?")}</div>{_CAP}</div></section>
<section class="band panel"><div class="wrap"><div class="cta rv" style="background:var(--night)"><div><span class="eyebrow">Real build</span><h2>A trades marketplace we built.</h2><p class="lede">We built a marketplace that connects customers with local tradespeople. We keep it unnamed here, but we're happy to talk it through on a call.</p></div><div class="row"><a class="btn y" href="/contact/">Ask about it {AR}</a></div></div></div></section>
{cta("Want yours to be the first real one here?","Our first three clients get the set-up fee waived, in return for honest feedback and permission to share their real results.")}'''
page("/work/", "Our work · Clairson", "Websites, ads and social posts made in the Clairson studio, plus a trades marketplace we built.", work, cur="/work/")

# ---------- NEW HOME (Isreal, 10 Dec 2026 04:39: "mix everything together, we can go live") ----------
SEC['gallery'] = f'''<section class="band" style="padding-top:0"><div class="wrap">
 <div class="head"><div class="rv"><span class="eyebrow">Our work</span><h2>Made in our studio.</h2></div><p class="lede rv d1">The website, the ad and the video we'd build for four kinds of business. Client results join them as our clients say yes to sharing.</p></div>
 <div class="shg2 rv">{site_mock("plumber")}{site_mock("cafe")}</div>
 <div class="shg3 rv">{ad_feed("barber")}{reel("groomer")}{ad_story("plumber")}</div>
 <div class="row" style="margin-top:36px"><a class="btn b" href="/work/">See all our work {AR}</a><a class="btn o" href="{BOOK}" target="_blank" rel="noopener">Want yours? Book a free call</a></div>
</div></section>'''
_jr = JOURNEY.replace('<div class="jv"><img src="/img/work/plumb-m.jpg" alt="A phone website designed by Clairson" loading="lazy"></div>', f'<div class="jv jvm">{phone_mock("plumber")}</div>')
# Home order and look (Isreal and friends, 12 Dec 2026, 13:30: "anyone that lands should understand what it's all about... each section differentiated... use more of the page... intuitive"):
# what we do first, then how customers find you, then the numbers, then the free check, then the next step. Each section gets its own background and layout.
NEWHOME = _noc(HV10 + MARQ + _tabs() + _jr + SEC["facts"] + SEC["tail"])
def _sx(h, marker, cls):
    i = h.find(marker)
    if i < 0: return h
    j = h.rfind('<section class="', 0, i)
    return h if j < 0 else h[:j] + '<section class="' + cls + ' ' + h[j + len('<section class="'):]
for _mk, _c in [("Scroll. Search.", "sx-jr"), ("What working with", "sx-facts"), ("Where is your", "sx-chk"), ("Pick your next step", "sx-next")]:
    NEWHOME = _sx(NEWHOME, _mk, _c)
NEWHOME = '<div class="home2">' + NEWHOME + '</div>'
_pv = {"websites": site_mock("barber"), "ads": ad_feed("cafe") + ad_story("barber") + ad_feed("plumber", True), "social": reel("cafe") + reel("groomer") + reel("barber"), "strategy": STRAT}
NEWHOME = _re.sub(r'<img src="/img/work/ad-barber\.jpg"[^>]*>', '<span class="jvbg" style="position:absolute;inset:0;background:url(/img/scene/barber.jpg) center/cover" role="img" aria-label="A short video ad for a barber"></span>', NEWHOME)
NEWHOME = _re.sub(r'<img src="/img/work/svc-(websites|ads|social|strategy)\.jpg"[^>]*>', lambda m: f'<div class="picv pv-{m.group(1)}">{_pv[m.group(1)]}</div>', NEWHOME)
page("/", "Clairson · Websites, ads, social media and strategy for UK businesses", "Clairson builds websites, runs Facebook, Instagram, Google and TikTok ads, and handles social media for UK businesses. Clear prices, live in 10 working days.", NEWHOME)

# ---------- ABOUT ----------
about = f'''<section class="phero band solo"><div class="wrap"><div style="max-width:920px"><div class="crumbs"><a href="/">Home</a> / About</div><h1>Good businesses should be <span class="yel">easy to find.</span></h1><p class="lede">Clairson is a Milton Keynes studio for websites, ads, social media and strategy. We help UK businesses get found, get chosen and get busy, with clear prices and no jargon.</p></div></div></section>
<section class="band"><div class="wrap split">
 <div class="rv"><span class="eyebrow">Our story</span><h2>Why Clairson exists.</h2>
  <p class="lede">Too many small businesses are great at what they do and hard to find online. Their website is out of date, their Google profile is half filled in, their social pages went quiet, and the agencies they ask hide their prices.</p>
  <p class="lede">Clairson was started in Milton Keynes in 2026 to do it differently: put the prices on the page, join every piece up with one plan, keep everything in the client's name and show the real numbers every month.</p></div>
 <div class="rv d1"><div class="card" style="background:var(--co);color:#fff;border:0;padding:clamp(28px,4vw,48px)"><p class="quote">"Clair" means clear. That's the whole idea: clear prices, clear plans, and a business customers can see clearly.</p></div></div>
</div></section>
<section class="band night"><div class="wrap"><div class="head"><div class="rv"><span class="eyebrow">What we believe</span><h2>How we work.</h2></div></div>
 <div class="vals">
  <div class="rv"><b>Prices on the page</b><p>No "call for a quote" on our plans. You know the cost before we speak.</p></div>
  <div class="rv d1"><b>Yours to keep</b><p>Your domain, website and social and ad accounts are in your name from day one.</p></div>
  <div class="rv d2"><b>Real only</b><p>No bought followers, no fake reviews, no made-up results. Concepts are labelled concept.</p></div>
  <div class="rv d3"><b>Plain English</b><p>We explain what we're doing and why, and show you what happened every month.</p></div>
 </div></div></section>
<section class="band"><div class="wrap"><div class="head"><div class="rv"><span class="eyebrow">The team</span><h2>People and AI, each doing what they're best at.</h2></div><p class="lede rv d1">We use AI tools to work faster. People make the decisions and check everything.</p></div>
 <div class="g3">
  <div class="card rv">{ic("users")}<h3>Our founder</h3><p>Runs Clairson, leads the strategy and is your point of contact. Every plan, build and campaign is checked before it goes out.</p></div>
  <div class="card rv d1">{ic("spark")}<h3>Laura, our AI guide</h3><p>Fronts our videos and answers quick questions. She's an AI, not a person, and she's always labelled as one.</p></div>
  <div class="card rv d2">{ic("check")}<h3>A real person on every job</h3><p>Every message you send is read by a person, and every build is checked before it goes live.</p></div>
 </div></div></section>
<section class="band panel"><div class="wrap split"><div class="rv"><span class="eyebrow">Where we are</span><h2>Milton Keynes, working across the UK.</h2><p class="lede">We're based in Milton Keynes and work with businesses anywhere in the UK by video call and email. No travel, no long meetings, no app to download.</p></div>
 <div class="g2 rv d1"><div class="card">{ic("pin")}<h3>Based in</h3><p>Milton Keynes</p></div><div class="card">{ic("video")}<h3>Working</h3><p>Anywhere in the UK, by video call</p></div><div class="card">{ic("phone")}<h3>Phone</h3><p><a href="tel:{TEL}">{PHONE}</a></p></div><div class="card">{ic("mail")}<h3>Email</h3><p>{EMAIL}</p></div><div class="card">{ic("clock")}<h3>Reply time</h3><p>Within one working day</p></div></div></div></section>
{cta()}'''
page("/about/", "About · Clairson", "Clairson is a Milton Keynes studio for websites, ads, social media and strategy, founded in 2026.", about, cur="/about/")

# ---------- FAQ ----------
tabs = "".join(f'<a href="#q{i}">{k}</a>' for i, k in enumerate(FAQ))
cats = "".join(f'<h3 class="faqcat" id="q{i}">{k}</h3>{faq_html(v)}' for i, (k, v) in enumerate(FAQ.items()))
faqp = f'''<section class="phero band solo"><div class="wrap"><div style="max-width:860px"><div class="crumbs"><a href="/">Home</a> / Q&amp;A</div><h1>Questions and <span class="yel">straight answers.</span></h1><p class="lede">Everything people ask us about prices, websites, ads, social media and how we work. Still stuck? Book a free call.</p></div></div></section>
<section class="band"><div class="wrap" style="max-width:980px"><div class="qtabs">{tabs}</div><div class="faq">{cats}</div></div></section>
{cta("Still have a question?","Ask us on a free 15-minute call. No obligation.")}'''
page("/faq/", "Q&A · Clairson", "Answers about Clairson's prices, websites, ads, social media, contracts and Laura, our AI guide.", faqp, cur="/faq/")

# ---------- CONTACT ----------
opts = ["Not sure yet","A website","Ads on Facebook, Google or TikTok","Social media management","Laura Studio","Growth","Something custom","All of it"]
contact = f'''<section class="phero band solo"><div class="wrap"><div style="max-width:860px"><div class="crumbs"><a href="/">Home</a> / Contact</div><h1>Let's <span class="yel">talk.</span></h1><p class="lede">Pick a time that suits you for a free 15-minute video call, Monday to Saturday, 3pm to 7pm. No obligation, no app needed.</p><div class="row"><a class="btn y" href="{BOOK}" target="_blank" rel="noopener">Pick a time {AR}</a></div><p class="lede">Rather send a message first? Use the form below and we'll reply within one working day.</p></div></div></section>
<section class="band"><div class="wrap ct">
 <div class="rv"><span class="eyebrow">What happens next</span><h2>Three easy steps.</h2>
  {steps([("You send this form","It opens your email app with your message ready. Just press send."),("We reply","Within one working day, with a link to pick a time for your free 15-minute call."),("We talk","What you sell, who buys it, what we'd do first and what it costs.")],1)}
  <div class="info"><div>{ic("phone")}<span><b>Phone</b><br><a href="tel:{TEL}">{PHONE}</a></span></div><div>{ic("mail")}<span><b>Email</b><br><a href="mailto:{EMAIL}">{EMAIL}</a></span></div><div>{ic("pin")}<span><b>Based in</b><br>Milton Keynes, working anywhere in the UK</span></div></div>
 </div>
 <form id="f" class="rv d1" novalidate>
  <label for="idea">What do you sell, or what's your idea?<textarea id="idea" placeholder="For example: mobile dog grooming in Milton Keynes"></textarea></label>
  <label for="need">What do you need?<select id="need">{"".join(f"<option>{o}</option>" for o in opts)}</select></label>
  <div class="r2"><label for="nm">Your name<input id="nm" autocomplete="name"></label><label for="em">Email<input id="em" type="email" autocomplete="email"></label></div>
  <label for="ph">Phone (optional)<input id="ph" type="tel" autocomplete="tel"></label>
  <button class="btn b" type="submit">Send to Clairson {AR}</button>
  <p style="font-size:13px;color:var(--soft)">We only use your details to reply to you. See our <a href="/privacy/">privacy notice</a>.</p>
  <div class="sent" id="sent" role="status">Your email app should now open with your message ready. Just press send. If it didn't open, email us at {EMAIL}.</div>
 </form>
</div></section>'''
page("/contact/", "Contact · Clairson", "Book a free 15-minute video call with Clairson: pick a time, Monday to Saturday, 3pm to 7pm.", contact, cur="/contact/")

# ---------- BUSINESS CHECK ----------
CV = hashlib.md5(open(os.path.join(ROOT,"css/check.css"),"rb").read()+open(os.path.join(ROOT,"js/check.js"),"rb").read()).hexdigest()[:8]
checkp = f'''<link rel="stylesheet" href="/css/check.css?v={CV}">
<section class="phero band night bc-hero" style="padding-bottom:140px"><div class="wrap"><div style="max-width:860px"><div class="crumbs"><a href="/">Home</a> / Business Check</div><span class="eyebrow">Free · 2 minutes · No sign-up</span><h1>The free <span class="yel">Business Check.</span></h1><p class="lede">Find out where customers are slipping away, what missed enquiries may be costing you, and the first things to fix. Built for UK trades, salons, cafes, shops and local services.</p>
<div class="bc-pills"><span>Your score out of 100</span><span>Your missed-enquiry cost</span><span>A plan for this week</span><span>An admin checklist</span></div></div></div></section>
<section class="band" style="padding-top:0"><div class="wrap">
 <div class="bc" id="bc">
  <div class="bc-top"><img src="/img/laura-studio.jpg" alt="Laura, Clairson's AI guide"><div><b>Laura</b><small>Clairson Business Check</small></div><span class="dot" aria-hidden="true"></span></div>
  <div class="bc-prog"><i id="bc-bar"></i></div>
  <div class="bc-start"><h2>Ready when you are.</h2><p>14 quick questions about how people find you, trust you and reach you, plus your admin. Tap your answers, no typing needed.</p><button class="btn y" id="bc-start" type="button">Start my free check {AR}</button></div>
  <div id="bc-chat" aria-live="polite"></div>
  <div id="bc-opts"></div>
  <p class="bc-foot">Laura is an AI guide, not a person. Your results are worked out in your browser using rules written by Clairson. Nothing is saved or sent unless you choose to email your plan. Estimates come from your own answers and aren't a promise.</p>
 </div>
 <div id="bc-res" aria-live="polite" hidden></div>
</div></section>
<section class="band panel"><div class="wrap"><div class="head"><div class="rv"><span class="eyebrow">What it checks</span><h2>Five things that decide who gets the job.</h2></div></div>
 <div class="g3">
  <div class="card rv">{ic("pin")}<h3>Easy to find</h3><p>Your Google profile and website: what shows when someone nearby searches for what you do.</p></div>
  <div class="card rv d1">{ic("check")}<h3>Trusted</h3><p>Reviews, and whether you ask for them. People pick the business others vouch for.</p></div>
  <div class="card rv d2">{ic("clock")}<h3>Quick to reply</h3><p>Missed calls and slow replies. We work out what they may be costing you each month.</p></div>
  <div class="card rv">{ic("social")}<h3>Seen every week</h3><p>Posts and ads: whether people see you between the times they need you.</p></div>
  <div class="card rv d1">{ic("strategy")}<h3>Set up properly</h3><p>HMRC, a business account, insurance, invoices, bookkeeping and the ICO fee.</p></div>
  <div class="card rv d2">{ic("spark")}<h3>Your plan</h3><p>Free fixes for this week, starting with your weakest area, and what we'd do if you want help.</p></div>
 </div></div></section>
{cta("Rather talk it through?","Book a free 15-minute video call and we'll go through your results with you. No obligation.")}
<script src="/js/check.js?v={CV}" defer></script>'''
page("/check/", "Free Business Check · Clairson", "Free 2-minute check for UK small businesses: your score, what missed enquiries may be costing you, and a plan for this week.", checkp, cur="/check/")
print("built")
