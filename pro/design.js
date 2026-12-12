// Laura Studio post designer (Isreal, 11 Dec 2026, 17:35: "upload their own pictures, edit the pictures, then download...
// very high quality posts they can design... options and buttons"). Runs in the browser only: no AI credit, photos never leave the phone.
(function () {
  var SIZES = [['Square', 1080, 1080], ['Portrait', 1080, 1350], ['Story', 1080, 1920]];
  var LAYOUTS = ['Bold band', 'Bottom card', 'Headline top', 'Big quote', 'Split', 'Offer badge'];
  var FILTERS = ['None', 'Warm', 'Cool', 'Vivid', 'B&W', 'Fade'];
  var FONTS = [['Bold', '900', 'Archivo, Inter, system-ui, sans-serif'], ['Clean', '700', 'Inter, system-ui, sans-serif'], ['Classic', 'italic 700', 'Georgia, "Times New Roman", serif']];
  var EL = [['text', 'Text'], ['button', 'Button'], ['burst', 'Sale burst'], ['tag', 'Price tag'], ['ribbon', 'Ribbon'], ['bubble', 'Speech'], ['stars', '5 stars'], ['pin', 'Location'], ['arrow', 'Arrow'], ['heart', 'Heart'], ['circle', 'Circle'], ['box', 'Box'], ['line', 'Line'], ['frame', 'Frame'], ['logo', 'Logo or photo']];
  var EF = [['Bold', '900 80px Archivo, Inter, sans-serif'], ['Clean', '600 76px Inter, sans-serif'], ['Classic', 'italic 700 80px Georgia, "Times New Roman", serif'], ['Hand', '700 86px "Segoe Script", "Bradley Hand", "Brush Script MT", cursive'], ['Type', '700 72px "Courier New", monospace']];
  var EST = ['Plain', 'Outline', 'Highlight'];
  // ready-made designs: a layout, a colour and a few extras the owner then edits (no made-up numbers: every word is theirs to change)
  var READY = [
    ['Offer of the week', { layout: 0, col: '#FFD43B', filter: 3 }, [{ k: 'burst', t: 'OFFER', x: .78, y: .18, s: 1, r: -10 }, { k: 'button', t: '@cta', x: .5, y: .9, s: 1, r: 0 }]],
    ['New in', { layout: 2, col: '#4ADE80', filter: 0 }, [{ k: 'ribbon', t: 'JUST IN', x: .5, y: .86, s: 1, r: 0 }]],
    ['Customer review', { layout: 3, col: '#FFD43B', filter: 4 }, [{ k: 'stars', t: '', x: .5, y: .26, s: .9, r: 0 }, { k: 'text', t: 'Name, your town', x: .5, y: .8, s: .55, r: 0, f: 1 }]],
    ['Opening hours', { layout: 1, col: '#60A5FA', filter: 5 }, [{ k: 'box', t: '', x: .5, y: .3, s: 1.2, r: 0, o: .85 }, { k: 'text', t: 'Mon to Sat, 9 to 6', x: .5, y: .3, s: .65, r: 0, f: 1, col: '#ffffff' }, { k: 'pin', t: '', x: .5, y: .12, s: .9, r: 0 }]],
    ['Event', { layout: 4, col: '#FF2E88', filter: 3 }, [{ k: 'tag', t: 'Sat 7pm', x: .76, y: .12, s: .9, r: 6 }]],
    ['Price list', { layout: 1, col: '#FFD43B', filter: 1 }, [{ k: 'tag', t: 'Your price', x: .74, y: .2, s: 1.1, r: -6 }, { k: 'heart', t: '', x: .18, y: .16, s: .6, r: -12 }]]
  ];
  var BA = [{ k: 'line', t: '', x: .5, y: .38, s: 1.6, r: 90, col: '#ffffff' }, { k: 'tag', t: 'Before', x: .25, y: .1, s: .7, r: 0 }, { k: 'tag', t: 'After', x: .75, y: .1, s: .7, r: 0 }];
  var BYKIND = {
    food: [['Menu board', { layout: 2, col: '#FFD43B', filter: 1 }, [{ k: 'box', t: '', x: .5, y: .72, s: 1.5, r: 0, o: .85, col: '#111111' }, { k: 'text', t: 'Your dish · your price', x: .5, y: .68, s: .55, r: 0, f: 4, col: '#ffffff' }, { k: 'text', t: 'Your dish · your price', x: .5, y: .76, s: .55, r: 0, f: 4, col: '#ffffff' }]], ['Today\'s special', { layout: 0, col: '#FF8A3D', filter: 3 }, [{ k: 'ribbon', t: 'TODAY ONLY', x: .5, y: .14, s: 1, r: -4 }]], ['Order online', { layout: 5, col: '#4ADE80', filter: 3 }, [{ k: 'button', t: '@cta', x: .5, y: .92, s: 1, r: 0 }]]],
    beauty: [['Before and after', { layout: 1, col: '#FF2E88', filter: 0 }, BA], ['Book your slot', { layout: 2, col: '#FF2E88', filter: 5 }, [{ k: 'bubble', t: 'Slots this week', x: .66, y: .66, s: .8, r: 0 }, { k: 'button', t: '@cta', x: .5, y: .9, s: 1, r: 0 }]], ['Price list', { layout: 1, col: '#FFD43B', filter: 1 }, [{ k: 'tag', t: 'Your price', x: .74, y: .2, s: 1.1, r: -6 }]]],
    trade: [['Before and after', { layout: 1, col: '#FFD43B', filter: 3 }, BA], ['Job done', { layout: 0, col: '#4ADE80', filter: 3 }, [{ k: 'ribbon', t: 'JOB DONE', x: .5, y: .14, s: 1, r: 0 }, { k: 'pin', t: '', x: .5, y: .27, s: .8, r: 0 }]], ['Free quote', { layout: 2, col: '#60A5FA', filter: 0 }, [{ k: 'button', t: '@cta', x: .5, y: .9, s: 1, r: 0 }]]],
    gym: [['This week\'s classes', { layout: 1, col: '#4ADE80', filter: 3 }, [{ k: 'box', t: '', x: .5, y: .3, s: 1.3, r: 0, o: .85, col: '#111111' }, { k: 'text', t: 'Mon · Wed · Fri', x: .5, y: .3, s: .65, r: 0, f: 0, col: '#ffffff' }]], ['Join offer', { layout: 0, col: '#FFD43B', filter: 3 }, [{ k: 'burst', t: 'JOIN', x: .78, y: .18, s: 1, r: -10 }, { k: 'button', t: '@cta', x: .5, y: .9, s: 1, r: 0 }]], ['Progress post', { layout: 1, col: '#60A5FA', filter: 4 }, BA]],
    shop: [['New in', { layout: 2, col: '#4ADE80', filter: 0 }, [{ k: 'ribbon', t: 'JUST IN', x: .5, y: .86, s: 1, r: 0 }]], ['Price drop', { layout: 0, col: '#FF2E88', filter: 3 }, [{ k: 'tag', t: 'Your price', x: .74, y: .2, s: 1.1, r: -6 }]], ['Gift idea', { layout: 3, col: '#FFD43B', filter: 5 }, [{ k: 'heart', t: '', x: .5, y: .2, s: .7, r: 0 }, { k: 'button', t: '@cta', x: .5, y: .9, s: 1, r: 0 }]]],
    creator: [['New video', { layout: 0, col: '#FF2E88', filter: 3 }, [{ k: 'ribbon', t: 'NEW VIDEO', x: .5, y: .14, s: 1, r: 0 }]], ['Ask me anything', { layout: 3, col: '#60A5FA', filter: 0 }, [{ k: 'bubble', t: 'Ask me anything', x: .5, y: .2, s: 1, r: -4 }]], ['Collab', { layout: 2, col: '#FFD43B', filter: 5 }, [{ k: 'text', t: '@yourname', x: .5, y: .88, s: .6, r: 0, f: 1, col: '#ffffff' }]]],
    other: [['New in', { layout: 2, col: '#4ADE80', filter: 0 }, [{ k: 'ribbon', t: 'JUST IN', x: .5, y: .86, s: 1, r: 0 }]], ['Event', { layout: 4, col: '#FF2E88', filter: 3 }, [{ k: 'tag', t: 'Sat 7pm', x: .76, y: .12, s: .9, r: 6 }]], ['Price list', { layout: 1, col: '#FFD43B', filter: 1 }, [{ k: 'tag', t: 'Your price', x: .74, y: .2, s: 1.1, r: -6 }]]]
  };
  function readyFor(b) { return (BYKIND[kindOf(b)] || BYKIND.other).concat([READY[0], READY[2], READY[3]]) }
  function kindOf(b) { var c = cta(b); return { 'Order now': 'food', 'Book now': 'beauty', 'Get a quote': 'trade', 'Join today': 'gym', 'Follow for more': 'creator', 'Shop now': 'shop' }[c] || 'other' }
  function cta(b) { var k = ((b.trade || '') + ' ' + (b.kind || '') + ' ' + (b.name || '')).toLowerCase();
    if (/food|restaurant|cafe|café|kitchen|takeaway|bakery|pizza|grill|catering|chop|jollof/.test(k)) return 'Order now';
    if (/barber|hair|salon|beauty|nail|lash|brow|spa|massage|tattoo|clinic|dentist|physio/.test(k)) return 'Book now';
    if (/plumb|electric|build|roof|joiner|carpent|decorat|landscap|garden|clean|removal|mechanic|garage|trade/.test(k)) return 'Get a quote';
    if (/gym|fitness|personal train|yoga|pilates|boxing|martial/.test(k)) return 'Join today';
    if (/creator|influencer|youtube|tiktok|podcast|artist|music/.test(k)) return 'Follow for more';
    if (/shop|store|boutique|fashion|cloth|jewel|retail|gift/.test(k)) return 'Shop now';
    return 'Get in touch' }
  var ELT = { text: 'Your text', button: 'Book now', burst: 'SALE', tag: '£18', ribbon: 'LIMITED TIME', bubble: 'You need this', stars: '', pin: 'Near you', arrow: '', heart: '' };
  var SW = ['#FFD43B', '#ff2e88', '#2ef2ff', '#5b8cff', '#7ee36a', '#ffb36b', '#ffffff', '#111111'];
  var css = '#ps{position:fixed;inset:0;z-index:95;background:#070a1a;color:#fff;display:flex;flex-direction:column;font:15px/1.4 Inter,system-ui,sans-serif}' +
    '#ps .pt{display:flex;align-items:center;gap:10px;padding:10px 14px;border-bottom:1px solid #ffffff1a}#ps .pt b{flex:1}#ps .pt button{background:#ffffff14;border:0;color:#fff;border-radius:99px;padding:8px 14px;font:600 14px Inter,sans-serif;cursor:pointer}' +
    '#ps .pm{flex:1;min-height:0;display:flex;gap:16px;padding:12px;overflow:hidden}#ps .pv{flex:1;min-width:0;display:flex;align-items:center;justify-content:center;min-height:0}' +
    '#ps canvas{max-width:100%;max-height:100%;border-radius:12px;box-shadow:0 20px 60px #0009;touch-action:none;cursor:grab;background:#222}' +
    '#ps .pc{width:340px;flex:0 0 340px;overflow-y:auto;display:flex;flex-direction:column;gap:10px}#ps .tb{display:flex;gap:6px}#ps .tb button{flex:1;background:#ffffff12;border:1px solid #ffffff22;color:#fff;border-radius:12px;padding:9px 4px;font:600 13px Inter,sans-serif;cursor:pointer}#ps .tb button.on{background:#FFD43B;color:#111;border-color:#FFD43B}' +
    '#ps .pn{display:none;flex-direction:column;gap:9px}#ps .pn.on{display:flex}#ps label.l{font-size:12.5px;opacity:.75;margin-top:2px}#ps input[type=text],#ps textarea{width:100%;box-sizing:border-box;border-radius:10px;padding:10px;background:#11162e;color:#fff;border:1px solid #ffffff33;font:15px Inter,system-ui,sans-serif}' +
    '#ps .ch{display:flex;flex-wrap:wrap;gap:6px}#ps .ch button{background:#ffffff10;border:1px solid #ffffff26;color:#fff;border-radius:99px;padding:7px 12px;font:600 13px Inter,sans-serif;cursor:pointer}#ps .ch button.on{background:#FFD43B;color:#111;border-color:#FFD43B}' +
    '#ps .sw{display:flex;gap:7px;flex-wrap:wrap}#ps .sw button{width:32px;height:32px;border-radius:50%;border:2px solid #ffffff44;cursor:pointer}#ps .sw button.on{outline:3px solid #fff;outline-offset:2px}' +
    '#ps input[type=range]{width:100%;accent-color:#FFD43B}#ps .up{display:block;text-align:center;padding:14px;border-radius:14px;border:2px dashed #FFD43B88;background:#FFD43B12;cursor:pointer;font-weight:700}' +
    '#ps .dl{background:#FFD43B;color:#111;border:0;border-radius:14px;padding:14px;font:800 16px Inter,sans-serif;cursor:pointer;margin-top:4px}#ps .hint{font-size:12px;opacity:.6}' +
    '#ps .tg{display:flex;align-items:center;gap:8px;font-size:14px}' +
    '#ps .stk{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:7px}#ps .stk button{display:flex;flex-direction:column;align-items:center;gap:6px;background:#ffffff0d;border:1px solid #ffffff22;color:#fff;border-radius:14px;padding:10px 4px;font:600 12.5px Inter,sans-serif;cursor:pointer}#ps .stk button:active{transform:scale(.96)}' +
    '#ps .ei{display:block;width:34px;height:26px;border-radius:8px;background:#FFD43B}#ps .ei-text{background:none;border:2px solid #fff;border-radius:4px}#ps .ei-text::after{content:"Aa";font:800 13px Inter;color:#fff;display:block;text-align:center;line-height:22px}#ps .ei-button{border-radius:99px}#ps .ei-burst{clip-path:polygon(50% 0,61% 30%,95% 20%,72% 48%,98% 75%,63% 70%,50% 100%,37% 70%,2% 75%,28% 48%,5% 20%,39% 30%)}#ps .ei-tag{clip-path:polygon(18% 0,100% 0,100% 100%,18% 100%,0 50%)}#ps .ei-ribbon{clip-path:polygon(0 0,100% 0,90% 50%,100% 100%,0 100%,10% 50%)}#ps .ei-bubble{background:#fff;border-radius:10px 10px 10px 2px}#ps .ei-stars{clip-path:polygon(50% 0,63% 35%,100% 38%,71% 60%,81% 100%,50% 78%,19% 100%,29% 60%,0 38%,37% 35%)}#ps .ei-pin{background:#fff;border-radius:99px}#ps .ei-arrow{clip-path:polygon(0 35%,60% 35%,60% 10%,100% 50%,60% 90%,60% 65%,0 65%)}#ps .ei-heart{clip-path:path("M17 25 C2 15 2 4 10 3 C14 2 17 6 17 8 C17 6 20 2 24 3 C32 4 32 15 17 25 Z");width:34px}' +
    '#ps .rdy{display:flex;gap:7px;overflow-x:auto;padding-bottom:4px;scrollbar-width:none}#ps .rdy button{flex:0 0 auto;background:linear-gradient(135deg,#FFD43B22,#FF2E8822);border:1px solid #ffffff2e;color:#fff;border-radius:12px;padding:12px 14px;font:700 13px Inter,sans-serif;cursor:pointer;white-space:nowrap}' +
    '#ps .ei-circle{border-radius:99px}#ps .ei-box{border-radius:4px}#ps .ei-line{height:5px;margin:10px 0;border-radius:3px}#ps .ei-frame{background:none;border:3px solid #FFD43B;border-radius:4px}#ps .ei-logo{background:#fff;border-radius:6px;box-shadow:inset 0 0 0 4px #ffffff,inset 0 -10px 0 4px #60A5FA}' +
    '#ps .selp{display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:14px;background:#ffffff0a;border:1px solid #FFD43B55;margin-top:6px}#ps .r3{display:flex;gap:6px}#ps .r3 button{flex:1;background:#ffffff12;border:1px solid #ffffff26;color:#fff;border-radius:10px;padding:9px 4px;font:600 13px Inter,sans-serif;cursor:pointer}#ps .r3 [data-del]{border-color:#ff6b6b88;color:#ffb3b3}' +
    '#ps details.more{border-top:1px solid #ffffff1a;padding-top:8px}#ps details.more summary{cursor:pointer;font:600 13.5px Inter,sans-serif;opacity:.85;list-style:none}#ps details.more summary::before{content:"+ "}#ps details.more[open] summary::before{content:"\u2212 "}#ps details.more>*:not(summary){margin-top:8px}' +
    '#ps .rs{background:#ffffff14;border:1px solid #ffffff33;color:#fff;border-radius:12px;padding:10px;font:600 14px Inter,sans-serif;cursor:pointer}' +
    '@media (max-width:760px){#ps .pm{flex-direction:column;padding:6px;gap:8px}#ps .pv{flex:0 0 58vh}#ps .pc{width:auto;flex:1 1 auto}#ps .tb button{padding:12px 4px;font-size:14px}#ps .ch button{padding:9px 14px;font-size:14px}#ps input[type=range]{height:28px}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // A finished-looking preview for each post, so the list never shows a blank picture (Isreal, 12 Dec 2026, 10:12:
  // "I don't like the fact it's a blank screen. People need to be curious enough to say, let me hit design").
  var PCOL = ['#FFD43B', '#ff2e88', '#5b8cff', '#7ee36a', '#ffb36b', '#2ef2ff'];
  window.postPreview = function (p, i, bg) {
    p = p || {}; i = i || 0; var biz = (window.proBiz && window.proBiz()) || {}, pic = p.picture || {};
    var W = 1080, H = 1080, c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d'), col = PCOL[i % PCOL.length], L = i % 3;
    function rr(X, Y, w, h, R) { x.beginPath(); if (x.roundRect) x.roundRect(X, Y, w, h, R); else x.rect(X, Y, w, h); }
    function wrap(t, max) { var w = String(t).split(/\s+/), out = [], l = ''; w.forEach(function (q) { var tt = l ? l + ' ' + q : q; if (x.measureText(tt).width > max && l) { out.push(l); l = q } else l = tt }); if (l) out.push(l); return out }
    if (bg && bg.width) { var r = Math.max(W / bg.width, H / bg.height), w = bg.width * r, h = bg.height * r; x.drawImage(bg, (W - w) / 2, (H - h) / 2, w, h); }
    else { var g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#1b1f33'); g.addColorStop(.55, '#262b46'); g.addColorStop(1, '#0d0f1a'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      var rg = x.createRadialGradient(W * .78, H * .22, 10, W * .78, H * .22, 620); rg.addColorStop(0, col + 'aa'); rg.addColorStop(1, col + '00'); x.fillStyle = rg; x.fillRect(0, 0, W, H);
      x.globalAlpha = .07; x.strokeStyle = '#fff'; x.lineWidth = 2; for (var k = -H; k < W; k += 46) { x.beginPath(); x.moveTo(k, H); x.lineTo(k + H, 0); x.stroke() } x.globalAlpha = 1; }
    var dk = x.createLinearGradient(0, H * .35, 0, H); dk.addColorStop(0, 'rgba(0,0,0,0)'); dk.addColorStop(1, 'rgba(0,0,0,.55)'); x.fillStyle = dk; x.fillRect(0, 0, W, H);
    var head = String(pic.on_screen || p.hook || p.headline || '').trim() || 'Your post', sub = String(p.cta || '').trim(), on = col === '#7ee36a' || col === '#FFD43B' || col === '#ffb36b' || col === '#2ef2ff' ? '#111' : '#fff';
    function fitF(t, maxW, sz, lines, f) { for (var s2 = sz; s2 >= 48; s2 -= 4) { x.font = f.replace('{s}', s2); var Lw = wrap(t, maxW); if (Lw.length <= lines) return { s: s2, L: Lw } } return { s: 48, L: wrap(t, maxW).slice(0, lines) } }
    x.textBaseline = 'alphabetic'; x.textAlign = 'left';
    if (L === 0) { var f = fitF(head.toUpperCase(), W - 220, 100, 3, '900 {s}px Archivo, Inter, sans-serif'), lh = f.s * 1.08, bh = f.L.length * lh + 60, y0 = H * .6 - bh / 2; x.fillStyle = col; rr(70, y0, W - 140, bh, 26); x.fill(); x.fillStyle = on; f.L.forEach(function (l, k) { x.fillText(l, 110, y0 + 30 + lh * (k + .82)) }); if (sub) { x.font = '700 40px Inter, sans-serif'; x.fillStyle = '#fff'; x.fillText(sub.slice(0, 40), 90, y0 + bh + 66) } }
    if (L === 1) { var f1 = fitF(head, W - 260, 82, 3, '700 {s}px Inter, sans-serif'), lh1 = f1.s * 1.15, bh1 = f1.L.length * lh1 + (sub ? 120 : 70), y1 = H - bh1 - 90; x.fillStyle = 'rgba(255,255,255,.96)'; rr(70, y1, W - 140, bh1, 30); x.fill(); x.fillStyle = col; rr(70, y1, 16, bh1, 8); x.fill(); x.fillStyle = '#111'; f1.L.forEach(function (l, k) { x.fillText(l, 120, y1 + 35 + lh1 * (k + .8)) }); if (sub) { x.font = '600 38px Inter, sans-serif'; x.fillStyle = '#444'; x.fillText(sub.slice(0, 40), 120, y1 + bh1 - 40) } }
    if (L === 2) { var f2 = fitF(head, W - 160, 108, 3, '900 {s}px Archivo, Inter, sans-serif'), lh2 = f2.s * 1.06; x.fillStyle = '#fff'; f2.L.forEach(function (l, k) { x.fillText(l, 80, 200 + lh2 * k) }); x.fillStyle = col; x.fillRect(80, 200 + lh2 * (f2.L.length - 1) + 40, 160, 14); if (sub) { x.font = '700 42px Inter, sans-serif'; x.fillStyle = '#fff'; x.fillText(sub.slice(0, 40), 80, 200 + lh2 * (f2.L.length - 1) + 120) } }
    if (biz.name) { x.font = '700 34px Inter, sans-serif'; var nw = x.measureText(biz.name).width, ny = L === 2 ? H - 60 : 64; x.fillStyle = 'rgba(0,0,0,.45)'; rr(50, ny - 46, nw + 40, 62, 31); x.fill(); x.fillStyle = '#fff'; x.fillText(biz.name, 70, ny - 4) }
    // a small "Tap to design" chip in the corner
    x.font = '800 30px Inter, sans-serif'; var tl = 'Tap to design', tw = x.measureText(tl).width + 56; x.fillStyle = 'rgba(255,255,255,.92)'; rr(W - tw - 40, 34, tw, 56, 28); x.fill(); x.fillStyle = '#111'; x.fillText(tl, W - tw - 12, 72);
    return c.toDataURL('image/jpeg', .86);
  };
  window.postStudio = function (p) {
    p = p || {};
    var biz = (window.proBiz && window.proBiz()) || {}, pic = p.picture || {};
    var RD = readyFor(biz);
    var S = { size: 1, layout: 0, filter: 0, font: 0, col: '#FFD43B', head: pic.on_screen || p.hook || p.headline || '', sub: p.cta || '', badge: '', name: true,
      zoom: 1, ox: 0, oy: 0, bright: 0, contrast: 0, dark: 25, tx: 0, ty: 0, ts: 1, shadow: true, el: [], sel: -1, vig: 0, flip: false };
    var HIST = [], hTimer = null; function flush() { clearTimeout(hTimer); var c = JSON.stringify(S, function (k, v) { return k[0] === '_' || k === 'sel' || k === 'selT' ? undefined : v }); if (HIST[HIST.length - 1] !== c) { HIST.push(c); if (HIST.length > 40) HIST.shift() } } function snap() { clearTimeout(hTimer); hTimer = setTimeout(flush, 250) }
    var img = null, proc = null, ov = document.createElement('div'); ov.id = 'ps';
    ov.innerHTML = '<div class="pt"><b>Design your post</b><button type="button" data-undo title="Undo">↶ Undo</button><button type="button" data-x>Close</button></div><div class="pm"><div class="pv"><canvas></canvas></div><div class="pc">' +
      '<div class="tb">' + ['Photo', 'Words', 'Extras', 'Style', 'Size'].map(function (t, i) { return '<button type="button" data-tab="' + i + '"' + (i ? '' : ' class="on"') + '>' + t + '</button>' }).join('') + '</div>' +
      // photo
      '<div class="pn on" data-pn="0"><label class="up">📷 Upload your photo<input type="file" accept="image/*" hidden data-f></label><div class="hint">Drag the picture to move it. Your photo stays on your device.</div>' +
      '<label class="l">Zoom</label><input type="range" min="1" max="3" step="0.01" value="1" data-r="zoom"><label class="l">Filter</label><div class="ch" data-c="filter">' + FILTERS.map(function (f, i) { return '<button type="button" data-v="' + i + '"' + (i ? '' : ' class="on"') + '>' + f + '</button>' }).join('') + '</div>' +
      '<label class="l">Brightness</label><input type="range" min="-60" max="60" value="0" data-r="bright"><label class="l">Contrast</label><input type="range" min="-50" max="60" value="0" data-r="contrast"><label class="l">Darken behind the words</label><input type="range" min="0" max="70" value="25" data-r="dark"><details class="more"><summary>More photo tools</summary><label class="l">Soft edges (vignette)</label><input type="range" min="0" max="80" value="0" data-r="vig"><label class="tg"><input type="checkbox" data-flip> Mirror the photo</label></details></div>' +
      // words
      '<div class="pn" data-pn="1"><label class="l">Headline</label><textarea rows="2" data-t="head" maxlength="90"></textarea><label class="l">Second line</label><input type="text" data-t="sub" maxlength="70" placeholder="e.g. Book today, link in bio"><label class="l">Badge (optional)</label><input type="text" data-t="badge" maxlength="14" placeholder="e.g. £18 or NEW"><label class="l">Text size</label><input type="range" min="0.6" max="1.6" step="0.02" value="1" data-r="ts"><label class="tg"><input type="checkbox" data-shadow checked> Soft shadow behind the words</label><label class="tg"><input type="checkbox" data-name checked> Show my business name</label><button type="button" class="rs" data-reset>Put the words back</button><div class="hint">Drag the words on the picture to move them. Drag anywhere else to move the photo.</div></div>' +
      // style
      // extras: stickers, shapes and free text (Isreal, 12 Dec 2026, 10:15: "add as much juice as possible... not fall behind CapCut or Canva... very neat, click to see more")
      '<div class="pn" data-pn="2"><label class="l">Start from a ready-made design</label><div class="rdy">' + RD.map(function (q, i) { return '<button type="button" data-ready="' + i + '">' + q[0] + '</button>' }).join('') + '</div><label class="l">Add to your post</label><input type="file" accept="image/*" hidden data-lf><div class="stk">' + EL.map(function (q) { return '<button type="button" data-add="' + q[0] + '"><i class="ei ei-' + q[0] + '"></i>' + q[1] + '</button>' }).join('') + '</div>' +
      '<div class="selp" data-selp hidden><label class="l">Selected</label><input type="text" data-et maxlength="40"><label class="l">Size</label><input type="range" min="0.4" max="2.6" step="0.02" data-es><label class="l">Turn</label><input type="range" min="-45" max="45" step="1" data-er>' +
      '<div data-tonly><label class="l">Font</label><div class="ch" data-ef>' + EF.map(function (f, i) { return '<button type="button" data-v="' + i + '">' + f[0] + '</button>' }).join('') + '</div><label class="l">Look</label><div class="ch" data-est>' + EST.map(function (f, i) { return '<button type="button" data-v="' + i + '">' + f + '</button>' }).join('') + '</div></div><label class="l">See-through</label><input type="range" min="0.15" max="1" step="0.01" data-eo><label class="l">Colour</label><div class="sw" data-ec>' + SW.map(function (c) { return '<button type="button" data-ecol="' + c + '" style="background:' + c + '" aria-label="Colour ' + c + '"></button>' }).join('') + '</div>' +
      '<div class="r3"><button type="button" data-front>To front</button><button type="button" data-dup>Copy</button><button type="button" data-del>Delete</button></div></div>' +
      '<div class="hint">Tap anything on the picture to pick it, then drag to move it.</div></div>' +
      '<div class="pn" data-pn="3"><label class="l">Layout</label><div class="ch" data-c="layout">' + LAYOUTS.map(function (f, i) { return '<button type="button" data-v="' + i + '"' + (i ? '' : ' class="on"') + '>' + f + '</button>' }).join('') + '</div>' +
      '<label class="l">Colour</label><div class="sw">' + SW.map(function (c, i) { return '<button type="button" data-col="' + c + '" style="background:' + c + '"' + (i ? '' : ' class="on"') + ' aria-label="Colour ' + c + '"></button>' }).join('') + '<input type="color" value="#FFD43B" data-pick style="width:34px;height:34px;border:0;background:none;padding:0"></div>' +
      '<label class="l">Font</label><div class="ch" data-c="font">' + FONTS.map(function (f, i) { return '<button type="button" data-v="' + i + '"' + (i ? '' : ' class="on"') + '>' + f[0] + '</button>' }).join('') + '</div></div>' +
      // size
      '<div class="pn" data-pn="4"><label class="l">Where it\'s going</label><div class="ch" data-c="size">' + SIZES.map(function (z, i) { return '<button type="button" data-v="' + i + '"' + (i === 1 ? ' class="on"' : '') + '>' + z[0] + ' ' + z[1] + '×' + z[2] + '</button>' }).join('') + '</div><div class="hint">Portrait suits Instagram and Facebook feeds. Story suits TikTok, Reels and Stories.</div></div>' +
      '<button class="dl" type="button" data-dl>⬇ Download high quality</button><div class="hint" style="text-align:center">Made with Laura Studio</div></div></div>';
    document.body.appendChild(ov);
    var cv = ov.querySelector('canvas'), x = cv.getContext('2d');
    ov.querySelector('[data-t="head"]').value = S.head; ov.querySelector('[data-t="sub"]').value = S.sub;
    // a starting picture: the storyboard frame for this post, if there is one
    if (window.lpShot && pic.what) { var b = new Image(); b.onload = function () { if (!img) { img = b; process(); } }; try { b.src = window.lpShot({ shot: pic.shot, action: pic.what, say: '', setting: pic.setting }) || ''; } catch (e) {} }

    function process() { // filter, brightness and contrast baked once into an offscreen copy (works on every phone)
      if (!img) { proc = null; draw(); return; }
      var w = Math.min(img.naturalWidth || img.width, 2160), h = Math.round(w * (img.naturalHeight || img.height) / (img.naturalWidth || img.width));
      var c = document.createElement('canvas'); c.width = w; c.height = h; var cx = c.getContext('2d'); cx.drawImage(img, 0, 0, w, h);
      if (S.filter || S.bright || S.contrast) {
        var d = cx.getImageData(0, 0, w, h), a = d.data, br = S.bright * 1.6, ct = (259 * (S.contrast * 1.6 + 255)) / (255 * (259 - S.contrast * 1.6)), f = S.filter;
        for (var i = 0; i < a.length; i += 4) {
          var r = a[i], g = a[i + 1], bl = a[i + 2];
          if (f === 1) { r *= 1.08; g *= 1.02; bl *= .88; } else if (f === 2) { r *= .9; g *= 1.0; bl *= 1.1; }
          else if (f === 3) { var m = (r + g + bl) / 3; r = m + (r - m) * 1.35; g = m + (g - m) * 1.35; bl = m + (bl - m) * 1.35; }
          else if (f === 4) { r = g = bl = r * .3 + g * .59 + bl * .11; } else if (f === 5) { r = r * .85 + 30; g = g * .85 + 28; bl = bl * .85 + 34; }
          r = ct * (r + br - 128) + 128; g = ct * (g + br - 128) + 128; bl = ct * (bl + br - 128) + 128;
          a[i] = r < 0 ? 0 : r > 255 ? 255 : r; a[i + 1] = g < 0 ? 0 : g > 255 ? 255 : g; a[i + 2] = bl < 0 ? 0 : bl > 255 ? 255 : bl;
        }
        cx.putImageData(d, 0, 0);
      }
      proc = c; draw();
    }
    function wrap(t, max) { var w = String(t).split(/\s+/), L = [], l = ''; w.forEach(function (q) { var tt = l ? l + ' ' + q : q; if (x.measureText(tt).width > max && l) { L.push(l); l = q } else l = tt }); if (l) L.push(l); return L }
    function rr(X, Y, W, H, R) { x.beginPath(); if (x.roundRect) x.roundRect(X, Y, W, H, R); else x.rect(X, Y, W, H); }
    function ink(c) { var h = c.replace('#', ''); if (h.length === 3) h = h.split('').map(function (q) { return q + q }).join(''); var n = parseInt(h, 16), r = n >> 16 & 255, g = n >> 8 & 255, b2 = n & 255; return (r * 299 + g * 587 + b2 * 114) / 1000 > 150 ? '#111' : '#fff' }
    function fit(text, maxW, size, minSize, lines) { var F = FONTS[S.font]; size = Math.round(size * S.ts); minSize = Math.round(minSize * Math.min(1, S.ts)); for (var s = size; s >= minSize; s -= 4) { x.font = F[1] + ' ' + s + 'px ' + F[2]; var L = wrap(text, maxW); if (L.length <= lines) return { s: s, L: L } } x.font = F[1] + ' ' + minSize + 'px ' + F[2]; return { s: minSize, L: wrap(text, maxW).slice(0, lines) } }
    function star(cx, cy, R, r, n) { x.beginPath(); for (var k = 0; k < n * 2; k++) { var a = k / (n * 2) * Math.PI * 2 - Math.PI / 2, rad = k % 2 ? r : R; x.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad) } x.closePath() }
    function drawEl(e, W, H, sel) {
      var X = e.x * W, Y = e.y * H, sc = e.s * (W / 1080), c = e.col, o = ink(c), t = e.t || '', bw = 120, bh = 80;
      x.save(); x.translate(X, Y); x.rotate((e.r || 0) * Math.PI / 180); x.scale(sc, sc); x.textAlign = 'center'; x.textBaseline = 'middle';
      x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 18; x.shadowOffsetY = 6;
      x.globalAlpha = e.o == null ? 1 : e.o;
      if (e.k === 'text') { x.font = EF[e.f || 0][1]; var tw = x.measureText(t).width, st = e.st || 0; bw = tw / 2 + 16; bh = 52;
        if (st === 2) { x.fillStyle = c; rr(-tw / 2 - 30, -62, tw + 60, 118, 20); x.fill(); x.shadowColor = 'transparent'; x.fillStyle = o; x.fillText(t, 0, 2); bw += 20; bh = 62 }
        else if (st === 1) { x.shadowColor = 'transparent'; x.lineJoin = 'round'; x.lineWidth = 10; x.strokeStyle = c; x.strokeText(t, 0, 0); }
        else { x.fillStyle = c; x.fillText(t, 0, 0) } }
      else if (e.k === 'circle') { x.fillStyle = c; x.beginPath(); x.arc(0, 0, 130, 0, 7); x.fill(); bw = bh = 130 }
      else if (e.k === 'box') { x.fillStyle = c; rr(-260, -130, 520, 260, 28); x.fill(); bw = 260; bh = 130 }
      else if (e.k === 'line') { x.fillStyle = c; rr(-260, -9, 520, 18, 9); x.fill(); bw = 260; bh = 30 }
      else if (e.k === 'frame') { x.shadowColor = 'transparent'; x.strokeStyle = c; x.lineWidth = 16; rr(-400, -400, 800, 800, 30); x.stroke(); bw = bh = 400 }
      else if (e.k === 'logo') { var li = IMGS[e.iid]; if (li && li.complete) { var lw = 360, lh = lw * li.height / li.width; if (lh > 360) { lh = 360; lw = lh * li.width / li.height } x.drawImage(li, -lw / 2, -lh / 2, lw, lh); bw = lw / 2; bh = lh / 2 } else { bw = bh = 100 } }
      else if (e.k === 'button') { x.font = '800 52px Inter, sans-serif'; var bwid = x.measureText(t + '  ›').width + 90; x.fillStyle = c; rr(-bwid / 2, -56, bwid, 112, 56); x.fill(); x.shadowColor = 'transparent'; x.fillStyle = o; x.fillText(t + '  ›', 0, 3); bw = bwid / 2; bh = 56 }
      else if (e.k === 'burst') { star(0, 0, 150, 118, 14); x.fillStyle = c; x.fill(); x.shadowColor = 'transparent'; x.fillStyle = o; x.font = '900 ' + (t.length > 5 ? 52 : 68) + 'px Archivo, Inter, sans-serif'; x.fillText(t.toUpperCase(), 0, 4); bw = bh = 150 }
      else if (e.k === 'tag') { x.font = '900 72px Archivo, Inter, sans-serif'; var tw2 = Math.max(180, x.measureText(t).width + 80); x.fillStyle = c; x.beginPath(); x.moveTo(-tw2 / 2 - 60, 0); x.lineTo(-tw2 / 2, -70); x.lineTo(tw2 / 2, -70); x.lineTo(tw2 / 2, 70); x.lineTo(-tw2 / 2, 70); x.closePath(); x.fill(); x.shadowColor = 'transparent'; x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.arc(-tw2 / 2 - 14, 0, 12, 0, 7); x.fill(); x.fillStyle = o; x.fillText(t, 20, 4); bw = tw2 / 2 + 60; bh = 70 }
      else if (e.k === 'ribbon') { x.font = '900 50px Archivo, Inter, sans-serif'; var rw = x.measureText(t.toUpperCase()).width + 140; x.fillStyle = c; x.beginPath(); x.moveTo(-rw / 2, -48); x.lineTo(rw / 2, -48); x.lineTo(rw / 2 - 34, 0); x.lineTo(rw / 2, 48); x.lineTo(-rw / 2, 48); x.lineTo(-rw / 2 + 34, 0); x.closePath(); x.fill(); x.shadowColor = 'transparent'; x.fillStyle = o; x.fillText(t.toUpperCase(), 0, 3); bw = rw / 2; bh = 48 }
      else if (e.k === 'bubble') { x.font = '800 54px Inter, sans-serif'; var qw = Math.max(260, x.measureText(t).width + 90); x.fillStyle = '#fff'; rr(-qw / 2, -75, qw, 150, 44); x.fill(); x.beginPath(); x.moveTo(-qw / 2 + 60, 70); x.lineTo(-qw / 2 + 40, 120); x.lineTo(-qw / 2 + 110, 72); x.fill(); x.shadowColor = 'transparent'; x.fillStyle = c === '#ffffff' ? '#111' : (ink(c) === '#111' ? '#111' : c); x.fillText(t, 0, 2); bw = qw / 2; bh = 100 }
      else if (e.k === 'stars') { x.fillStyle = c; for (var k2 = 0; k2 < 5; k2++) { star(-200 + k2 * 100, 0, 46, 20, 5); x.fill() } bw = 250; bh = 50 }
      else if (e.k === 'pin') { x.font = '800 48px Inter, sans-serif'; var pw = x.measureText(t).width + 150; x.fillStyle = '#fff'; rr(-pw / 2, -50, pw, 100, 50); x.fill(); x.shadowColor = 'transparent'; x.fillStyle = c === '#ffffff' ? '#ff2e88' : c; x.beginPath(); var px0 = -pw / 2 + 58; x.moveTo(px0, 28); x.bezierCurveTo(px0 - 30, -2, px0 - 24, -32, px0, -32); x.bezierCurveTo(px0 + 24, -32, px0 + 30, -2, px0, 28); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(px0, -12, 9, 0, 7); x.fill(); x.fillStyle = '#111'; x.textAlign = 'left'; x.fillText(t, -pw / 2 + 100, 2); bw = pw / 2; bh = 50 }
      else if (e.k === 'arrow') { x.fillStyle = c; x.beginPath(); x.moveTo(-150, -26); x.lineTo(40, -26); x.lineTo(40, -70); x.lineTo(150, 0); x.lineTo(40, 70); x.lineTo(40, 26); x.lineTo(-150, 26); x.closePath(); x.fill(); bw = 150; bh = 70 }
      else if (e.k === 'heart') { x.fillStyle = c; x.beginPath(); x.moveTo(0, 90); x.bezierCurveTo(-170, -10, -90, -130, 0, -50); x.bezierCurveTo(90, -130, 170, -10, 0, 90); x.fill(); bw = 110; bh = 100 }
      x.globalAlpha = 1; x.restore();
      var m = Math.max(bw, bh) * sc * .1; e._bb = [X - bw * sc - m, Y - bh * sc - m, X + bw * sc + m, Y + bh * sc + m];
      if (sel) { x.save(); x.setLineDash([14, 10]); x.lineWidth = 4; x.strokeStyle = 'rgba(255,255,255,.9)'; rr(e._bb[0], e._bb[1], e._bb[2] - e._bb[0], e._bb[3] - e._bb[1], 16); x.stroke(); x.restore() }
    }
    function selUI() { var P = ov.querySelector('[data-selp]'), e = S.el[S.sel]; P.hidden = !e; if (!e) return; var ti = ov.querySelector('[data-et]'); ti.value = e.t || ''; ti.disabled = ['stars', 'arrow', 'heart', 'circle', 'box', 'line', 'frame', 'logo'].indexOf(e.k) >= 0; ov.querySelector('[data-tonly]').hidden = e.k !== 'text'; ov.querySelector('[data-eo]').value = e.o == null ? 1 : e.o; ov.querySelectorAll('[data-ef] button').forEach(function (b) { b.classList.toggle('on', +b.dataset.v === (e.f || 0)) }); ov.querySelectorAll('[data-est] button').forEach(function (b) { b.classList.toggle('on', +b.dataset.v === (e.st || 0)) }); ov.querySelector('[data-es]').value = e.s; ov.querySelector('[data-er]').value = e.r || 0; ov.querySelectorAll('[data-ecol]').forEach(function (b) { b.classList.toggle('on', b.dataset.ecol === e.col) }) }
    function showTab(n) { ov.querySelectorAll('[data-tab]').forEach(function (q) { q.classList.toggle('on', +q.dataset.tab === n) }); ov.querySelectorAll('[data-pn]').forEach(function (q) { q.classList.toggle('on', +q.dataset.pn === n) }) }
    function draw() {
      var Z = SIZES[S.size], W = Z[1], H = Z[2]; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      var L = S.layout, col = S.col, on = ink(col);
      x.fillStyle = '#15182b'; x.fillRect(0, 0, W, H);
      var area = L === 4 ? [0, 0, W, Math.round(H * .62)] : [0, 0, W, H];
      if (proc) {
        var r = Math.max(area[2] / proc.width, area[3] / proc.height) * S.zoom, w = proc.width * r, h = proc.height * r;
        x.save(); x.beginPath(); x.rect(area[0], area[1], area[2], area[3]); x.clip();
        if (S.flip) { x.translate(W, 0); x.scale(-1, 1); } x.drawImage(proc, (S.flip ? W - area[2] - area[0] : area[0]) + (area[2] - w) / 2 + (S.flip ? -1 : 1) * S.ox * W, area[1] + (area[3] - h) / 2 + S.oy * H, w, h); x.restore();
        if (S.vig) { var vg = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.max(W, H) * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,' + S.vig / 100 + ')'); x.fillStyle = vg; x.fillRect(0, 0, W, H); }
      } else { var g0 = x.createLinearGradient(0, 0, W, H); g0.addColorStop(0, col); g0.addColorStop(1, '#15182b'); x.fillStyle = g0; x.fillRect(area[0], area[1], area[2], area[3]); }
      if (S.dark && L !== 4) { var g = x.createLinearGradient(0, 0, 0, H), d = S.dark / 100; if (L === 2) { g.addColorStop(0, 'rgba(0,0,0,' + d * 1.4 + ')'); g.addColorStop(.55, 'rgba(0,0,0,0)'); } else if (L === 3) { g.addColorStop(0, 'rgba(0,0,0,' + d + ')'); g.addColorStop(1, 'rgba(0,0,0,' + d + ')'); } else { g.addColorStop(.35, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,' + d * 1.6 + ')'); } x.fillStyle = g; x.fillRect(0, 0, W, H); }
      var head = S.head.trim(), sub = S.sub.trim(), pad = 70, F = FONTS[S.font];
      x.textAlign = 'left'; x.textBaseline = 'alphabetic';
      if (L === 4) { x.fillStyle = col; x.fillRect(0, area[3], W, H - area[3]); } // the split colour block stays put; only the words move
      // the words are one movable group (Isreal, 12 Dec 2026, 10:09: "you should be able to move the headline")
      var bb = null, ofT = x.fillText, ofR = x.fill;
      x.fillText = function (t, X, Y) { var m = x.measureText(t), w = m.width, sz = parseInt((x.font.match(/(\d+)px/) || [0, 40])[1]), Lx = x.textAlign === 'center' ? X - w / 2 : X, top = x.textBaseline === 'middle' ? Y - sz / 2 : Y - sz * .85; bb = bb ? { l: Math.min(bb.l, Lx), t: Math.min(bb.t, top), r: Math.max(bb.r, Lx + w), b: Math.max(bb.b, top + sz) } : { l: Lx, t: top, r: Lx + w, b: top + sz }; return ofT.call(x, t, X, Y) };
      x.save(); x.translate(S.tx * W, S.ty * H); if (S.shadow && L !== 1 && L !== 4) { x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 22; x.shadowOffsetY = 4 }
      if (L === 0 && head) { var f = fit(head.toUpperCase(), W - pad * 2 - 40, 104, 56, 3), lh = f.s * 1.08, bh = f.L.length * lh + 60, y0 = H * .64 - bh / 2; x.fillStyle = col; rr(pad - 20, y0, W - pad * 2 + 40, bh, 26); x.fill(); x.fillStyle = on; f.L.forEach(function (l, i) { x.fillText(l, pad + 10, y0 + 30 + lh * (i + .82)) }); if (sub) { x.font = '700 40px Inter, sans-serif'; x.fillStyle = '#fff'; x.fillText(sub, pad, y0 + bh + 66) } }
      if (L === 1 && head) { var f1 = fit(head, W - pad * 2 - 60, 84, 46, 3), lh1 = f1.s * 1.15, bh1 = f1.L.length * lh1 + (sub ? 120 : 70), y1 = H - bh1 - 90; x.fillStyle = 'rgba(255,255,255,.95)'; rr(pad - 20, y1, W - pad * 2 + 40, bh1, 30); x.fill(); x.fillStyle = col; rr(pad - 20, y1, 16, bh1, 8); x.fill(); x.fillStyle = '#111'; f1.L.forEach(function (l, i) { x.fillText(l, pad + 20, y1 + 35 + lh1 * (i + .8)) }); if (sub) { x.font = '600 38px Inter, sans-serif'; x.fillStyle = '#444'; x.fillText(sub, pad + 20, y1 + bh1 - 40) } }
      if (L === 2 && head) { var f2 = fit(head, W - pad * 2, 112, 60, 3), lh2 = f2.s * 1.06; x.fillStyle = '#fff'; f2.L.forEach(function (l, i) { x.fillText(l, pad, 170 + lh2 * i) }); x.fillStyle = col; x.fillRect(pad, 170 + lh2 * (f2.L.length - 1) + 40, 160, 14); if (sub) { x.font = '700 42px Inter, sans-serif'; x.fillStyle = '#fff'; x.fillText(sub, pad, 170 + lh2 * (f2.L.length - 1) + 120) } }
      if (L === 3 && head) { x.textAlign = 'center'; var f3 = fit('\u201c' + head + '\u201d', W - pad * 2 - 40, 96, 52, 5), lh3 = f3.s * 1.18, y3 = H / 2 - (f3.L.length * lh3) / 2 + lh3 * .75; x.fillStyle = '#fff'; f3.L.forEach(function (l, i) { x.fillText(l, W / 2, y3 + lh3 * i) }); if (sub) { x.font = '700 40px Inter, sans-serif'; x.fillStyle = col; x.fillText(sub, W / 2, y3 + lh3 * f3.L.length + 30) } x.textAlign = 'left' }
      if (L === 4) { if (head) { var f4 = fit(head, W - pad * 2, 92, 48, 3), lh4 = f4.s * 1.1; x.fillStyle = on; f4.L.forEach(function (l, i) { x.fillText(l, pad, area[3] + 80 + lh4 * (i + .7)) }); if (sub) { x.font = '700 38px Inter, sans-serif'; x.fillText(sub, pad, area[3] + 80 + lh4 * (f4.L.length + .5) + 20) } } }
      if (L === 5 && head) { var f5 = fit(head, W - pad * 2, 96, 52, 3), lh5 = f5.s * 1.08, y5 = H - 150 - f5.L.length * lh5; x.fillStyle = '#fff'; f5.L.forEach(function (l, i) { x.fillText(l, pad, y5 + lh5 * (i + .8)) }); if (sub) { x.font = '700 40px Inter, sans-serif'; x.fillStyle = col; x.fillText(sub, pad, y5 + lh5 * f5.L.length + 50) } }
      x.restore(); x.fillText = ofT; S._tb = bb ? { l: bb.l + S.tx * W - 30, t: bb.t + S.ty * H - 30, r: bb.r + S.tx * W + 30, b: bb.b + S.ty * H + 30 } : null;
      if (S.selT && S._tb) { x.save(); x.setLineDash([14, 10]); x.lineWidth = 4; x.strokeStyle = 'rgba(255,255,255,.85)'; rr(S._tb.l, S._tb.t, S._tb.r - S._tb.l, S._tb.b - S._tb.t, 18); x.stroke(); x.restore() }
      if (S.badge.trim() || L === 5) { var bt = (S.badge.trim() || 'NEW').toUpperCase(), R = 120, bx = W - R - 60, by = R + 70; x.save(); x.translate(bx, by); x.rotate(-.18); x.fillStyle = col; x.beginPath(); for (var k = 0; k < 24; k++) { var a2 = k / 24 * Math.PI * 2, rad = k % 2 ? R * .88 : R; x.lineTo(Math.cos(a2) * rad, Math.sin(a2) * rad) } x.closePath(); x.fill(); x.fillStyle = on; x.textAlign = 'center'; x.textBaseline = 'middle'; var bs = bt.length > 5 ? 44 : 64; x.font = '900 ' + bs + 'px Archivo, Inter, sans-serif'; x.fillText(bt, 0, 4); x.restore(); x.textAlign = 'left'; x.textBaseline = 'alphabetic' }
      S.el.forEach(function (e, i) { drawEl(e, W, H, i === S.sel) }); snap();
      if (S.name && biz.name) { x.font = '700 34px Inter, sans-serif'; var nw = x.measureText(biz.name).width, ny = L === 2 ? H - 60 : 64; x.fillStyle = 'rgba(0,0,0,.45)'; rr(pad - 20, ny - 46, nw + 40, 62, 31); x.fill(); x.fillStyle = '#fff'; x.fillText(biz.name, pad, ny - 4) }
    }
    // controls
    ov.querySelectorAll('[data-tab]').forEach(function (b) { b.onclick = function () { ov.querySelectorAll('[data-tab]').forEach(function (q) { q.classList.toggle('on', q === b) }); ov.querySelectorAll('[data-pn]').forEach(function (q) { q.classList.toggle('on', q.dataset.pn === b.dataset.tab) }) } });
    ov.querySelectorAll('[data-c]').forEach(function (g) { g.querySelectorAll('button').forEach(function (b) { b.onclick = function () { g.querySelectorAll('button').forEach(function (q) { q.classList.toggle('on', q === b) }); S[g.dataset.c] = +b.dataset.v; if (g.dataset.c === 'filter') process(); else draw() } }) });
    ov.querySelectorAll('[data-r]').forEach(function (r) { var t; r.oninput = function () { S[r.dataset.r] = +r.value; if (r.dataset.r === 'bright' || r.dataset.r === 'contrast') { clearTimeout(t); t = setTimeout(process, 120) } else draw() } });
    ov.querySelectorAll('[data-t]').forEach(function (t) { t.oninput = function () { S[t.dataset.t] = t.value; draw() } });
    ov.querySelector('[data-name]').onchange = function (e) { S.name = e.target.checked; draw() };
    ov.querySelectorAll('[data-col]').forEach(function (b) { b.onclick = function () { ov.querySelectorAll('[data-col]').forEach(function (q) { q.classList.toggle('on', q === b) }); S.col = b.dataset.col; draw() } });
    ov.querySelector('[data-pick]').oninput = function (e) { S.col = e.target.value; ov.querySelectorAll('[data-col]').forEach(function (q) { q.classList.remove('on') }); draw() };
    ov.querySelector('[data-f]').onchange = function (e) { var f = e.target.files[0]; if (!f) return; var r = new FileReader(); r.onload = function () { var i = new Image(); i.onload = function () { img = i; S.zoom = 1; S.ox = S.oy = 0; ov.querySelector('[data-r="zoom"]').value = 1; process() }; i.src = r.result }; r.readAsDataURL(f) };
    var drag = null; cv.addEventListener('pointerdown', function (e) { var k = cv.getBoundingClientRect(), px = (e.clientX - k.left) / k.width * cv.width, py = (e.clientY - k.top) / k.height * cv.height;
      for (var q = S.el.length - 1; q >= 0; q--) { var b = S.el[q]._bb; if (b && px >= b[0] && px <= b[2] && py >= b[1] && py <= b[3]) { S.sel = q; drag = [e.clientX, e.clientY, S.el[q].x, S.el[q].y, 'el']; S.selT = false; cv.setPointerCapture(e.pointerId); selUI(); showTab(2); draw(); return } }
      var onT = S._tb && px >= S._tb.l && px <= S._tb.r && py >= S._tb.t && py <= S._tb.b; S.sel = -1; selUI();
      drag = [e.clientX, e.clientY, onT ? S.tx : S.ox, onT ? S.ty : S.oy, onT]; S.selT = onT; cv.setPointerCapture(e.pointerId); draw() });
    cv.addEventListener('pointermove', function (e) { if (!drag) return; var k = cv.getBoundingClientRect(), dx = (e.clientX - drag[0]) / k.width, dy = (e.clientY - drag[1]) / k.height;
      if (drag[4] === 'el') { var el = S.el[S.sel]; if (el) { el.x = Math.max(0, Math.min(1, drag[2] + dx)); el.y = Math.max(0, Math.min(1, drag[3] + dy)); } } else if (drag[4]) { S.tx = Math.max(-.45, Math.min(.45, drag[2] + dx)); S.ty = Math.max(-.6, Math.min(.6, drag[3] + dy)); } else { S.ox = drag[2] + dx; S.oy = drag[3] + dy; } draw() });
    cv.addEventListener('pointerup', function () { drag = null; setTimeout(function () { S.selT = false; draw() }, 700) });
    ov.querySelector('[data-shadow]').onchange = function (e) { S.shadow = e.target.checked; draw() };
    ov.querySelector('[data-flip]').onchange = function (e) { S.flip = e.target.checked; draw() };
    ov.querySelector('[data-lf]').onchange = function (ev) { var f = ev.target.files[0]; if (!f) return; var r = new FileReader(); r.onload = function () { var id = 'i' + Date.now(), im = new Image(); im.onload = function () { IMGS[id] = im; flush(); S.el.push({ k: 'logo', t: '', iid: id, x: .8, y: .82, s: .6, r: 0, col: S.col }); S.sel = S.el.length - 1; selUI(); draw() }; im.src = r.result }; r.readAsDataURL(f); ev.target.value = '' };
    ov.querySelectorAll('[data-ready]').forEach(function (b) { b.onclick = function () { var q = RD[+b.dataset.ready]; flush(); Object.keys(q[1]).forEach(function (k) { S[k] = q[1][k] }); S.tx = S.ty = 0; S.el = q[2].map(function (e) { var c = JSON.parse(JSON.stringify(e)); if (!e.col) c.col = c.k === 'pin' ? '#ffffff' : (c.k === 'text' && S.layout !== 1 ? '#ffffff' : (c.k === 'box' ? '#111111' : q[1].col)); if (c.k === 'pin') c.t = biz.town || 'Near you'; if (c.t === '@cta') c.t = cta(biz); return c }); S.sel = -1; ['layout', 'filter'].forEach(function (k) { ov.querySelectorAll('[data-c="' + k + '"] button').forEach(function (z) { z.classList.toggle('on', +z.dataset.v === S[k]) }) }); ov.querySelectorAll('[data-col]').forEach(function (z) { z.classList.toggle('on', z.dataset.col === S.col) }); selUI(); process() } });
    ov.querySelectorAll('[data-add]').forEach(function (b) { b.onclick = function () { var k = b.dataset.add, n = S.el.length; if (k === 'logo') { ov.querySelector('[data-lf]').click(); return } var SP = [[.76, .2], [.3, .86], [.5, .12], [.74, .84], [.26, .22], [.5, .92]], sp = SP[n % SP.length]; flush(); S.el.push({ k: k, t: k === 'pin' ? (biz.town || ELT.pin) : k === 'button' ? cta(biz) : ELT[k], x: sp[0], y: sp[1], s: k === 'stars' ? .8 : 1, r: k === 'burst' ? -10 : 0, col: k === 'bubble' || k === 'pin' || k === 'frame' ? '#ffffff' : S.col, o: k === 'box' || k === 'circle' ? .9 : 1 }); S.sel = S.el.length - 1; selUI(); draw() } });
    ov.querySelector('[data-et]').oninput = function (e) { var el = S.el[S.sel]; if (el) { el.t = e.target.value; draw() } };
    ov.querySelector('[data-es]').oninput = function (e) { var el = S.el[S.sel]; if (el) { el.s = +e.target.value; draw() } };
    ov.querySelector('[data-er]').oninput = function (e) { var el = S.el[S.sel]; if (el) { el.r = +e.target.value; draw() } };
    ov.querySelectorAll('[data-ecol]').forEach(function (b) { b.onclick = function () { var el = S.el[S.sel]; if (el) { el.col = b.dataset.ecol; selUI(); draw() } } });
    ov.querySelectorAll('[data-ef] button').forEach(function (b) { b.onclick = function () { var el = S.el[S.sel]; if (el) { el.f = +b.dataset.v; selUI(); draw() } } });
    ov.querySelectorAll('[data-est] button').forEach(function (b) { b.onclick = function () { var el = S.el[S.sel]; if (el) { el.st = +b.dataset.v; selUI(); draw() } } });
    ov.querySelector('[data-eo]').oninput = function (e) { var el = S.el[S.sel]; if (el) { el.o = +e.target.value; draw() } };
    ov.querySelector('[data-del]').onclick = function () { if (S.sel >= 0) { S.el.splice(S.sel, 1); S.sel = -1; selUI(); draw() } };
    ov.querySelector('[data-dup]').onclick = function () { var el = S.el[S.sel]; if (el) { var c = JSON.parse(JSON.stringify(el)); c.x = Math.min(.95, c.x + .05); c.y = Math.min(.95, c.y + .05); S.el.push(c); S.sel = S.el.length - 1; selUI(); draw() } };
    ov.querySelector('[data-front]').onclick = function () { var el = S.el[S.sel]; if (el) { S.el.splice(S.sel, 1); S.el.push(el); S.sel = S.el.length - 1; draw() } };
    ov.querySelector('[data-undo]').onclick = function () { flush(); if (HIST.length < 2) return; HIST.pop(); var prev = JSON.parse(HIST[HIST.length - 1]); Object.keys(prev).forEach(function (k) { S[k] = prev[k] }); S.sel = -1; selUI(); ov.querySelector('[data-t="head"]').value = S.head; ov.querySelector('[data-t="sub"]').value = S.sub; var needP = true; if (needP) process(); else draw() };
    ov.querySelector('[data-reset]').onclick = function () { S.tx = S.ty = 0; S.ts = 1; ov.querySelector('[data-r="ts"]').value = 1; draw() };
    ov.querySelector('[data-dl]').onclick = function () { S.sel = -1; S.selT = false; selUI(); draw(); cv.toBlob(function (bl) { var n = ((biz.name || 'post') + '-post').replace(/[^a-z0-9]+/gi, '-') + '.png', f = new File([bl], n, { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] }) && matchMedia('(pointer:coarse)').matches) navigator.share({ files: [f] }).catch(function () {}); else { var a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = n; a.click() } }, 'image/png') };
    ov.querySelector('[data-x]').onclick = function () { ov.remove() };
    draw();
    return ov;
  };
})();
