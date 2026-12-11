// Laura Pro post designer (Isreal, 11 Dec 2026, 17:35: "upload their own pictures, edit the pictures, then download...
// very high quality posts they can design... options and buttons"). Runs in the browser only: no AI credit, photos never leave the phone.
(function () {
  var SIZES = [['Square', 1080, 1080], ['Portrait', 1080, 1350], ['Story', 1080, 1920]];
  var LAYOUTS = ['Bold band', 'Bottom card', 'Headline top', 'Big quote', 'Split', 'Offer badge'];
  var FILTERS = ['None', 'Warm', 'Cool', 'Vivid', 'B&W', 'Fade'];
  var FONTS = [['Bold', '900', 'Archivo, Inter, system-ui, sans-serif'], ['Clean', '700', 'Inter, system-ui, sans-serif'], ['Classic', 'italic 700', 'Georgia, "Times New Roman", serif']];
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
    '@media (max-width:760px){#ps .pm{flex-direction:column;padding:8px;gap:8px}#ps .pv{flex:0 0 46vh}#ps .pc{width:auto;flex:1 1 auto}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  window.postStudio = function (p) {
    p = p || {};
    var biz = (window.proBiz && window.proBiz()) || {}, pic = p.picture || {};
    var S = { size: 1, layout: 0, filter: 0, font: 0, col: '#FFD43B', head: pic.on_screen || p.hook || p.headline || '', sub: p.cta || '', badge: '', name: true,
      zoom: 1, ox: 0, oy: 0, bright: 0, contrast: 0, dark: 25 };
    var img = null, proc = null, ov = document.createElement('div'); ov.id = 'ps';
    ov.innerHTML = '<div class="pt"><b>🎨 Design your post</b><button type="button" data-x>Close</button></div><div class="pm"><div class="pv"><canvas></canvas></div><div class="pc">' +
      '<div class="tb">' + ['Photo', 'Words', 'Style', 'Size'].map(function (t, i) { return '<button type="button" data-tab="' + i + '"' + (i ? '' : ' class="on"') + '>' + t + '</button>' }).join('') + '</div>' +
      // photo
      '<div class="pn on" data-pn="0"><label class="up">📷 Upload your photo<input type="file" accept="image/*" hidden data-f></label><div class="hint">Drag the picture to move it. Your photo stays on your device.</div>' +
      '<label class="l">Zoom</label><input type="range" min="1" max="3" step="0.01" value="1" data-r="zoom"><label class="l">Filter</label><div class="ch" data-c="filter">' + FILTERS.map(function (f, i) { return '<button type="button" data-v="' + i + '"' + (i ? '' : ' class="on"') + '>' + f + '</button>' }).join('') + '</div>' +
      '<label class="l">Brightness</label><input type="range" min="-60" max="60" value="0" data-r="bright"><label class="l">Contrast</label><input type="range" min="-50" max="60" value="0" data-r="contrast"><label class="l">Darken behind the words</label><input type="range" min="0" max="70" value="25" data-r="dark"></div>' +
      // words
      '<div class="pn" data-pn="1"><label class="l">Headline</label><textarea rows="2" data-t="head" maxlength="90"></textarea><label class="l">Second line</label><input type="text" data-t="sub" maxlength="70" placeholder="e.g. Book today, link in bio"><label class="l">Badge (optional)</label><input type="text" data-t="badge" maxlength="14" placeholder="e.g. £18 or NEW"><label class="tg"><input type="checkbox" data-name checked> Show my business name</label></div>' +
      // style
      '<div class="pn" data-pn="2"><label class="l">Layout</label><div class="ch" data-c="layout">' + LAYOUTS.map(function (f, i) { return '<button type="button" data-v="' + i + '"' + (i ? '' : ' class="on"') + '>' + f + '</button>' }).join('') + '</div>' +
      '<label class="l">Colour</label><div class="sw">' + SW.map(function (c, i) { return '<button type="button" data-col="' + c + '" style="background:' + c + '"' + (i ? '' : ' class="on"') + ' aria-label="Colour ' + c + '"></button>' }).join('') + '<input type="color" value="#FFD43B" data-pick style="width:34px;height:34px;border:0;background:none;padding:0"></div>' +
      '<label class="l">Font</label><div class="ch" data-c="font">' + FONTS.map(function (f, i) { return '<button type="button" data-v="' + i + '"' + (i ? '' : ' class="on"') + '>' + f[0] + '</button>' }).join('') + '</div></div>' +
      // size
      '<div class="pn" data-pn="3"><label class="l">Where it\'s going</label><div class="ch" data-c="size">' + SIZES.map(function (z, i) { return '<button type="button" data-v="' + i + '"' + (i === 1 ? ' class="on"' : '') + '>' + z[0] + ' ' + z[1] + '×' + z[2] + '</button>' }).join('') + '</div><div class="hint">Portrait suits Instagram and Facebook feeds. Story suits TikTok, Reels and Stories.</div></div>' +
      '<button class="dl" type="button" data-dl>⬇ Download high quality</button><div class="hint" style="text-align:center">Made with Laura Pro</div></div></div>';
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
    function fit(text, maxW, size, minSize, lines) { var F = FONTS[S.font]; for (var s = size; s >= minSize; s -= 4) { x.font = F[1] + ' ' + s + 'px ' + F[2]; var L = wrap(text, maxW); if (L.length <= lines) return { s: s, L: L } } x.font = F[1] + ' ' + minSize + 'px ' + F[2]; return { s: minSize, L: wrap(text, maxW).slice(0, lines) } }
    function draw() {
      var Z = SIZES[S.size], W = Z[1], H = Z[2]; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      var L = S.layout, col = S.col, on = ink(col);
      x.fillStyle = '#15182b'; x.fillRect(0, 0, W, H);
      var area = L === 4 ? [0, 0, W, Math.round(H * .62)] : [0, 0, W, H];
      if (proc) {
        var r = Math.max(area[2] / proc.width, area[3] / proc.height) * S.zoom, w = proc.width * r, h = proc.height * r;
        x.save(); x.beginPath(); x.rect(area[0], area[1], area[2], area[3]); x.clip();
        x.drawImage(proc, area[0] + (area[2] - w) / 2 + S.ox * W, area[1] + (area[3] - h) / 2 + S.oy * H, w, h); x.restore();
      } else { var g0 = x.createLinearGradient(0, 0, W, H); g0.addColorStop(0, col); g0.addColorStop(1, '#15182b'); x.fillStyle = g0; x.fillRect(area[0], area[1], area[2], area[3]); }
      if (S.dark && L !== 4) { var g = x.createLinearGradient(0, 0, 0, H), d = S.dark / 100; if (L === 2) { g.addColorStop(0, 'rgba(0,0,0,' + d * 1.4 + ')'); g.addColorStop(.55, 'rgba(0,0,0,0)'); } else if (L === 3) { g.addColorStop(0, 'rgba(0,0,0,' + d + ')'); g.addColorStop(1, 'rgba(0,0,0,' + d + ')'); } else { g.addColorStop(.35, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,' + d * 1.6 + ')'); } x.fillStyle = g; x.fillRect(0, 0, W, H); }
      var head = S.head.trim(), sub = S.sub.trim(), pad = 70, F = FONTS[S.font];
      x.textAlign = 'left'; x.textBaseline = 'alphabetic';
      if (L === 0 && head) { var f = fit(head.toUpperCase(), W - pad * 2 - 40, 104, 56, 3), lh = f.s * 1.08, bh = f.L.length * lh + 60, y0 = H * .64 - bh / 2; x.fillStyle = col; rr(pad - 20, y0, W - pad * 2 + 40, bh, 26); x.fill(); x.fillStyle = on; f.L.forEach(function (l, i) { x.fillText(l, pad + 10, y0 + 30 + lh * (i + .82)) }); if (sub) { x.font = '700 40px Inter, sans-serif'; x.fillStyle = '#fff'; x.fillText(sub, pad, y0 + bh + 66) } }
      if (L === 1 && head) { var f1 = fit(head, W - pad * 2 - 60, 84, 46, 3), lh1 = f1.s * 1.15, bh1 = f1.L.length * lh1 + (sub ? 120 : 70), y1 = H - bh1 - 90; x.fillStyle = 'rgba(255,255,255,.95)'; rr(pad - 20, y1, W - pad * 2 + 40, bh1, 30); x.fill(); x.fillStyle = col; rr(pad - 20, y1, 16, bh1, 8); x.fill(); x.fillStyle = '#111'; f1.L.forEach(function (l, i) { x.fillText(l, pad + 20, y1 + 35 + lh1 * (i + .8)) }); if (sub) { x.font = '600 38px Inter, sans-serif'; x.fillStyle = '#444'; x.fillText(sub, pad + 20, y1 + bh1 - 40) } }
      if (L === 2 && head) { var f2 = fit(head, W - pad * 2, 112, 60, 3), lh2 = f2.s * 1.06; x.fillStyle = '#fff'; f2.L.forEach(function (l, i) { x.fillText(l, pad, 170 + lh2 * i) }); x.fillStyle = col; x.fillRect(pad, 170 + lh2 * (f2.L.length - 1) + 40, 160, 14); if (sub) { x.font = '700 42px Inter, sans-serif'; x.fillStyle = '#fff'; x.fillText(sub, pad, 170 + lh2 * (f2.L.length - 1) + 120) } }
      if (L === 3 && head) { x.textAlign = 'center'; var f3 = fit('\u201c' + head + '\u201d', W - pad * 2 - 40, 96, 52, 5), lh3 = f3.s * 1.18, y3 = H / 2 - (f3.L.length * lh3) / 2 + lh3 * .75; x.fillStyle = '#fff'; f3.L.forEach(function (l, i) { x.fillText(l, W / 2, y3 + lh3 * i) }); if (sub) { x.font = '700 40px Inter, sans-serif'; x.fillStyle = col; x.fillText(sub, W / 2, y3 + lh3 * f3.L.length + 30) } x.textAlign = 'left' }
      if (L === 4) { x.fillStyle = col; x.fillRect(0, area[3], W, H - area[3]); if (head) { var f4 = fit(head, W - pad * 2, 92, 48, 3), lh4 = f4.s * 1.1; x.fillStyle = on; f4.L.forEach(function (l, i) { x.fillText(l, pad, area[3] + 80 + lh4 * (i + .7)) }); if (sub) { x.font = '700 38px Inter, sans-serif'; x.fillText(sub, pad, area[3] + 80 + lh4 * (f4.L.length + .5) + 20) } } }
      if (L === 5 && head) { var f5 = fit(head, W - pad * 2, 96, 52, 3), lh5 = f5.s * 1.08, y5 = H - 150 - f5.L.length * lh5; x.fillStyle = '#fff'; f5.L.forEach(function (l, i) { x.fillText(l, pad, y5 + lh5 * (i + .8)) }); if (sub) { x.font = '700 40px Inter, sans-serif'; x.fillStyle = col; x.fillText(sub, pad, y5 + lh5 * f5.L.length + 50) } }
      if (S.badge.trim() || L === 5) { var bt = (S.badge.trim() || 'NEW').toUpperCase(), R = 120, bx = W - R - 60, by = R + 70; x.save(); x.translate(bx, by); x.rotate(-.18); x.fillStyle = col; x.beginPath(); for (var k = 0; k < 24; k++) { var a2 = k / 24 * Math.PI * 2, rad = k % 2 ? R * .88 : R; x.lineTo(Math.cos(a2) * rad, Math.sin(a2) * rad) } x.closePath(); x.fill(); x.fillStyle = on; x.textAlign = 'center'; x.textBaseline = 'middle'; var bs = bt.length > 5 ? 44 : 64; x.font = '900 ' + bs + 'px Archivo, Inter, sans-serif'; x.fillText(bt, 0, 4); x.restore(); x.textAlign = 'left'; x.textBaseline = 'alphabetic' }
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
    var drag = null; cv.addEventListener('pointerdown', function (e) { drag = [e.clientX, e.clientY, S.ox, S.oy]; cv.setPointerCapture(e.pointerId) });
    cv.addEventListener('pointermove', function (e) { if (!drag) return; var k = cv.getBoundingClientRect(); S.ox = drag[2] + (e.clientX - drag[0]) / k.width; S.oy = drag[3] + (e.clientY - drag[1]) / k.height; draw() });
    cv.addEventListener('pointerup', function () { drag = null });
    ov.querySelector('[data-dl]').onclick = function () { draw(); cv.toBlob(function (bl) { var n = ((biz.name || 'post') + '-post').replace(/[^a-z0-9]+/gi, '-') + '.png', f = new File([bl], n, { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] }) && matchMedia('(pointer:coarse)').matches) navigator.share({ files: [f] }).catch(function () {}); else { var a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = n; a.click() } }, 'image/png') };
    ov.querySelector('[data-x]').onclick = function () { ov.remove() };
    draw();
    return ov;
  };
})();
