/* Laura Pro film-along (11 Dec 2026). Three guides for getting a script filmed:
   voice (Laura, AI, reads each clip out), steps (one clip on screen at a time),
   record (film each clip in the page, then join them into one video with the on-screen words).
   Nothing is uploaded: the camera, the clips and the joined video stay on the owner's device. */
(() => {
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clean = s => { s = String(s || '').trim(); return /^[-–—]?$/.test(s) ? '' : s; };
  const frameOf = s => /close|tight/i.test(s) ? 'close' : /wide|whole|full/i.test(s) ? 'wide' : 'middle';

  window.parseClips = body => {
    body = String(body || '');
    const m = body.match(/\n[ \t]*CLIPS[ \t]*:?[ \t]*\n([\s\S]*)$/);
    if (!m) return { text: body, clips: [], caption: '' };
    let caption = ''; const clips = [];
    m[1].split('\n').forEach(l => {
      const p = l.split('|').map(x => x.trim());
      if (/^CAPTION$/i.test(p[0])) { caption = p.slice(1).join(' | '); return; }
      if (p.length >= 5 && /^\d+/.test(p[0])) clips.push({ frame: frameOf(p[1]), shot: clean(p[2]), say: clean(p[3]).replace(/^["“]|["”]$/g, ''), secs: Math.max(1, Math.min(60, parseInt(p[4], 10) || 4)), text: clean(p[5]) });
    });
    return { text: body.slice(0, m.index).trim(), clips, caption };
  };
  window.scenesToClips = scenes => (scenes || []).map(s => {
    const r = String(s.secs || '').match(/(\d+)\D+(\d+)/), n = r ? Math.max(1, r[2] - r[1]) : parseInt(s.secs, 10) || 4;
    return { frame: frameOf(s.shot || ''), shot: clean(s.shot), say: clean(s.say), secs: Math.min(60, n), text: clean(s.text) };
  });

  const css = `#fa{position:fixed;inset:0;z-index:99999;background:#0b1020;color:#fff;font:16px/1.45 system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;display:flex;flex-direction:column;overflow:auto}
#fa *{box-sizing:border-box}#fa header{display:flex;align-items:center;gap:10px;padding:12px 16px;border-bottom:1px solid rgba(255,255,255,.12)}#fa header b{flex:1;font-size:15px}
#fa .x{background:none;border:1px solid rgba(255,255,255,.3);color:#fff;border-radius:10px;padding:8px 12px;font-size:15px;cursor:pointer}
#fa main{flex:1;width:100%;max-width:560px;margin:0 auto;padding:16px}#fa h2{font-size:22px;margin:6px 0 4px}#fa p{margin:6px 0}#fa .dim{opacity:.75;font-size:14px}
#fa .pick{display:block;width:100%;text-align:left;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.16);border-left:6px solid var(--c);color:#fff;border-radius:14px;padding:14px;margin:10px 0;cursor:pointer;font:inherit}
#fa .pick b{display:block;font-size:17px}#fa .pick span{opacity:.8;font-size:14px}
#fa .bar{height:6px;background:rgba(255,255,255,.14);border-radius:6px;overflow:hidden;margin:6px 0 12px}#fa .bar i{display:block;height:100%;background:#FFD43B}
#fa .clip{display:flex;gap:14px;align-items:flex-start}#fa .clip svg{flex:0 0 96px;border-radius:12px;background:#17203a}
#fa .lab{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#FFD43B;margin-top:10px}#fa .say{font-size:22px;font-weight:700;line-height:1.3}
#fa .btns{display:flex;gap:10px;margin:16px 0;flex-wrap:wrap}#fa .b{flex:1;min-width:110px;border:0;border-radius:12px;padding:14px 12px;font:600 16px/1 system-ui,sans-serif;cursor:pointer;background:#FFD43B;color:#111}
#fa .b.g{background:rgba(255,255,255,.12);color:#fff}#fa .b.r{background:#ff3b4e;color:#fff}#fa .b:disabled{opacity:.5}
#fa video{width:100%;max-height:52vh;background:#000;border-radius:14px;display:block}#fa .cap{background:rgba(255,255,255,.06);border-radius:12px;padding:12px;margin:10px 0;white-space:pre-wrap}
#fa .dot{display:inline-block;width:10px;height:10px;border-radius:50%;background:#ff3b4e;margin-right:6px;animation:fab 1s infinite}@keyframes fab{50%{opacity:.2}}`;

  const pic = f => {
    const s = f === 'close' ? 1.9 : f === 'wide' ? .55 : 1, cy = f === 'close' ? 78 : f === 'wide' ? 96 : 84;
    return `<svg viewBox="0 0 96 170" width="96" height="170" aria-label="${f} shot"><rect x="1" y="1" width="94" height="168" rx="12" fill="#17203a" stroke="#FFD43B" stroke-width="2"/><g transform="translate(48 ${cy}) scale(${s})"><circle cx="0" cy="-22" r="11" fill="#FFD43B"/><path d="M-20 34c0-24 8-36 20-36s20 12 20 36z" fill="#FFD43B"/></g><text x="48" y="160" text-anchor="middle" font-size="11" fill="#fff" font-family="system-ui,sans-serif">${f === 'close' ? 'CLOSE' : f === 'wide' ? 'WIDE' : 'MIDDLE'}</text></svg>`;
  };
  const MIME = () => ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'].find(m => window.MediaRecorder && MediaRecorder.isTypeSupported(m));

  let S = null, root = null, sr = null, hearing = false;
  const $ = q => root.querySelector(q);
  const quiet = () => { try { if (typeof music !== 'undefined') { const on = typeof music.on === 'function' ? music.on() : music.on; if (on) music.toggle(); } } catch (e) { } };
  // Laura's real voice (ElevenLabs, high quality) for the coach, cached per line; the device voice only if that fails (11 Dec 2026)
  let AU = null; const VC = {};
  // Coach voice: Laura (default) or Theo (Isreal, 11 Dec 2026: "male option and female option... Theo"). Audio is unlocked on the
  // first tap, so phones play the real voice instead of falling back to the robot device voice.
  let VO = 'laura'; try { VO = localStorage.getItem('coachVoice') || 'laura'; } catch (e) { }
  const unlock = () => { if (AU) return; AU = new Audio(); AU.src = (() => { const n = 800, b = new ArrayBuffer(44 + n), v = new DataView(b), w = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0))); w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true); for (let i = 0; i < n; i++) v.setUint8(44 + i, 128); return URL.createObjectURL(new Blob([b], { type: 'audio/wav' })); })(); const p = AU.play(); if (p && p.catch) p.catch(() => { }); };
  document.addEventListener('pointerdown', unlock, { once: true, capture: true });
  const voiceBtn = () => `<button type="button" id="fa-vo" style="float:right;font-size:12px;padding:4px 10px;border-radius:99px;border:1px solid #ffffff33;background:#ffffff12;color:inherit">🎙 ${VO === 'theo' ? 'Theo' : 'Laura'} (AI voice) · switch</button>`;
  document.addEventListener('click', e => { if (e.target && e.target.id === 'fa-vo') { VO = VO === 'theo' ? 'laura' : 'theo'; try { localStorage.setItem('coachVoice', VO); } catch (x) { } e.target.outerHTML = voiceBtn(); speak(VO === 'theo' ? "Hi, I'm Theo, an AI coach. I'll talk you through each clip." : "Hi, I'm Laura, your AI coach. I'll talk you through each clip."); } });
  const devSpeak = (t, fin) => {
    if (!('speechSynthesis' in window)) return fin();
    speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t), vs = speechSynthesis.getVoices();
    const v = vs.find(x => /en-GB/i.test(x.lang) && /natural|neural|online|google|sonia|libby|serena|kate/i.test(x.name)) || vs.find(x => /en-GB/i.test(x.lang)) || vs.find(x => /^en/i.test(x.lang)); if (v) u.voice = v; u.lang = v ? v.lang : 'en-GB'; u.rate = .95; u.pitch = 1;
    u.onend = fin; u.onerror = fin; speechSynthesis.speak(u);
  };
  const shush = () => { try { AU && AU.pause(); } catch (e) { } try { speechSynthesis.cancel(); } catch (e) { } };
  const speak = (t, then) => {
    let fired = false; const fin = () => { if (!fired) { fired = true; then && then(); } };
    shush(); t = String(t || '').trim(); if (!t) return fin();
    const api = (typeof API !== 'undefined' ? API : 'https://laura.clairson-uk.workers.dev');
    const play = url => { AU = AU || new Audio(); AU.src = url; AU.onended = fin; AU.onerror = () => devSpeak(t, fin); const p = AU.play(); if (p && p.catch) p.catch(() => devSpeak(t, fin)); };
    const ck = VO + '|' + t; if (VC[ck]) return play(VC[ck]);
    fetch(api + '/pro/voice', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: t, voice: VO }) }).then(r => r.json()).then(j => { if (!j.url) throw 0; VC[ck] = j.url; play(j.url); }).catch(() => devSpeak(t, fin));
  };
  const hear = on => {
    const R = window.SpeechRecognition || window.webkitSpeechRecognition; if (!R) return false;
    if (!on) { hearing = false; try { sr && sr.stop(); } catch (e) { } return true; }
    if (!sr) {
      sr = new R(); sr.lang = 'en-GB'; sr.continuous = true; sr.interimResults = false;
      sr.onresult = e => { const t = e.results[e.results.length - 1][0].transcript.toLowerCase(); if (/next clip|laura.{0,14}next/.test(t)) go(1); else if (/go back|laura.{0,14}back/.test(t)) go(-1); else if (/say (it|that) again|laura.{0,14}(again|repeat)/.test(t)) clip(); };
      sr.onend = () => { if (hearing) try { sr.start(); } catch (e) { } };
    }
    hearing = true; try { sr.start(); } catch (e) { } return true;
  };
  const stopCam = () => { if (S && S.stream) { S.stream.getTracks().forEach(t => t.stop()); S.stream = null; } };
  const close = () => { hear(false); shush(); try { S.rec && S.rec.state !== 'inactive' && S.rec.stop(); } catch (e) { } stopCam(); if (root) root.remove(); root = null; S = null; };
  const shell = (inner) => { $('main').innerHTML = inner; root.scrollTop = 0; };

  window.filmAlong = (o, mode) => {
    if (root) close();
    S = { title: o.title || 'Your video', clips: (o.clips || []).filter(c => c.shot || c.say), caption: o.caption || '', i: 0, mode: null, takes: [], durs: [], facing: 'environment' };
    if (!document.getElementById('fa-css')) { const st = document.createElement('style'); st.id = 'fa-css'; st.textContent = css; document.head.appendChild(st); }
    root = document.createElement('div'); root.id = 'fa'; root.setAttribute('role', 'dialog');
    root.innerHTML = `<header><b>Film it: ${E(S.title)}</b><button class="x" type="button">Close</button></header><main></main>`;
    document.body.appendChild(root); $('.x').onclick = close;
    if (!S.clips.length) return shell('<p>There are no clips to film in this one yet. Run "Coach me through filming a script" first.</p>');
    mode ? start(mode) : choose();
  };

  function choose() {
    const rec = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
    shell(`<h2>How do you want to film it?</h2><p class="dim">${S.clips.length} short clips. Pick how you want to film. You can change at any time.</p>
<button class="pick" style="--c:#b892ff" data-m="guide" type="button"><b>Laura guides you, one clip at a time</b><span>Each clip on screen with a picture of the shot. Laura (AI) reads it out too: turn her voice off any time. Film on your phone, tap next.</span></button>
<button class="pick" style="--c:#ff2e88" data-m="record" type="button"${rec ? '' : ' disabled'}><b>The Camera: film it right here</b><span>${rec ? 'Record each clip in this page. It joins them into one video with your on-screen words.' : 'This browser can\'t record here. Use one of the other two.'}</span></button>
<p class="dim">Laura is an AI guide and can get things wrong. Never film a customer's face without their yes.</p>`);
    root.querySelectorAll('.pick').forEach(b => b.onclick = () => start(b.dataset.m));
  }
  async function start(m) {
    if (m === 'voice' || m === 'steps') { if (S.voice === undefined) S.voice = m === 'voice'; m = 'guide'; } if (S.voice === undefined) { try { S.voice = localStorage.getItem('lp-fa-voice') !== 'off'; } catch (e) { S.voice = true; } } S.mode = m; quiet();
    if (m === 'record') {
      shell('<p>Opening your camera. Your browser will ask you to allow the camera and microphone.</p>');
      if (!await cam()) return shell('<h2>The camera didn\'t open</h2><p>Allow the camera and microphone for this page in your browser, then try again. Or use another guide.</p><div class="btns"><button class="b" id="fa-re" type="button">Try again</button><button class="b g" id="fa-ch" type="button">Pick another guide</button></div>'), $('#fa-re').onclick = () => start('record'), $('#fa-ch').onclick = choose;
    }
    clip();
  }
  async function cam() {
    stopCam();
    try { S.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: S.facing, width: { ideal: 1080 }, height: { ideal: 1920 } }, audio: true }); return true; } catch (e) { return false; }
  }
  function go(d) { if (!S) return; const n = S.i + d; if (n < 0) return; if (n >= S.clips.length) return wrap(); S.i = n; clip(); }
  const shotOf = c => { try { const u = window.lpShot && window.lpShot({ shot: (c.frame || '') + ' ' + (c.shot || ''), action: c.shot || '', say: c.say || '', setting: /outside|street|door|front/i.test(c.shot || '') ? 'outside' : 'inside' }); return u ? `<img src="${u}" alt="${E(c.frame || '')} shot" style="flex:0 0 96px;width:96px;height:170px;object-fit:cover;border-radius:12px;border:2px solid #FFD43B">` : pic(c.frame); } catch (e) { return pic(c.frame); } };
  const info = c => `<div class="clip">${shotOf(c)}<div><div class="lab">Point the phone at</div><div>${E(c.shot || 'The same spot as before')}</div><div class="lab">${c.say ? 'Say' : 'No talking'}</div><div class="say" data-own>${c.say ? (c.own ? '“' + E(c.own) + '” (your words)' : '“' + E(c.say) + '”') : 'Silent clip. Let the picture do the work: just film it, no talking needed.'}</div><div style="margin:6px 0 8px"><a href="#" class="fa-own" style="color:#FFD43B;font-size:13px">${c.own ? (c.orig ? 'Use the suggested words' : 'Make it silent again') : c.say ? 'Put it in my own words' : 'Add my own words (optional)'}</a></div><div class="lab">How long</div><div>About ${c.secs} second${c.secs === 1 ? '' : 's'}</div>${c.text ? `<div class="lab">Words on screen</div><div>${E(c.text)}</div>` : ''}</div></div>`;

  function clip() {
    if (!S) return; const c = S.clips[S.i], n = S.clips.length, top = voiceBtn() + `<p class="dim">Clip ${S.i + 1} of ${n}</p><div class="bar"><i style="width:${(S.i + 1) / n * 100}%"></i></div>`;
    hear(false);
    if (S.mode === 'record') return recView(c, top);
    shell(top + info(c) + `<div class="btns">${S.i ? '<button class="b g" id="fa-b" type="button">Back</button>' : ''}${S.mode === 'guide' && S.voice ? '<button class="b g" id="fa-a" type="button">Say it again</button>' : ''}<button class="b" id="fa-n" type="button">${S.i + 1 === n ? 'Done. Finish' : 'Got it. Next clip'}</button></div>${S.mode === 'guide' && S.voice ? '<p class="dim" id="fa-h"></p>' : ''}<p class="dim">${S.mode === 'guide' ? `<a href="#" id="fa-vo" style="color:#FFD43B">${S.voice ? 'Turn Laura\'s voice off' : 'Turn Laura\'s voice on'}</a> · ` : ''}<a href="#" id="fa-sw" style="color:#FFD43B">Change how I film</a></p>`);
    { const o = root.querySelector('.fa-own'); if (o) o.onclick = e => { e.preventDefault(); if (c.own) { c.own = ''; c.say = c.orig || ''; return clip(); }
      const box = root.querySelector('[data-own]'); box.innerHTML = `<div style="font-size:13px;opacity:.8;margin-bottom:4px">${c.say ? 'Say the same idea your way. Keep it short and natural.' : 'Optional. This clip works silent, but add a line if you want to talk.'}</div><textarea id="fa-ow" rows="3" style="width:100%;border-radius:10px;padding:8px;background:#11162e;color:#fff;border:1px solid rgba(255,255,255,.25);font:15px Inter,system-ui,sans-serif">${E(c.say || '')}</textarea><button class="b" id="fa-os" type="button" style="margin-top:6px">Use my words</button>`;
      root.querySelector('#fa-ow').focus(); root.querySelector('#fa-os').onclick = () => { const v = root.querySelector('#fa-ow').value.trim(); if (c.orig === undefined) c.orig = c.say || ''; c.own = v && v !== c.orig ? v : ''; c.say = c.own || c.orig; clip(); }; }; }
    if ($('#fa-b')) $('#fa-b').onclick = () => go(-1); $('#fa-n').onclick = () => go(1); $('#fa-sw').onclick = e => { e.preventDefault(); hear(false); shush(); choose(); };
    if ($('#fa-vo')) $('#fa-vo').onclick = e => { e.preventDefault(); S.voice = !S.voice; hear(false); shush(); try { localStorage.setItem('lp-fa-voice', S.voice ? 'on' : 'off'); } catch (x) { } quiet(); clip(); };
    if (S.mode === 'guide' && S.voice) {
      $('#fa-a').onclick = clip;
      const line = `Clip ${S.i + 1} of ${n}. ${c.frame === 'close' ? 'Close up' : c.frame === 'wide' ? 'Wide shot' : 'Middle shot'}. Point the phone at ${c.shot || 'the same spot as before'}. ${c.say ? 'Say: ' + c.say + '.' : 'No talking in this one.'} About ${c.secs} seconds.${c.text ? '' : ''} When you have it, say next clip.`;
      speak(line, () => { if (!S || S.mode !== 'guide' || !S.voice) return; const ok = hear(true); const h = $('#fa-h'); if (h) h.textContent = ok ? 'Listening for "next clip", "go back" or "say it again". Your browser may ask to use the microphone.' : 'Voice commands don\'t work in this browser, so tap the button when you\'ve got the clip.'; });
    }
  }

  function recView(c, top) {
    const have = S.takes[S.i];
    shell(top + `<div style="position:relative"><video id="fa-v" playsinline ${have ? 'controls' : 'muted autoplay'}></video>${!have && c.say ? `<div id="fa-tp" style="position:absolute;left:8px;right:8px;top:8px;background:rgba(0,0,0,.55);color:#fff;border-radius:12px;padding:10px 12px;font:800 22px/1.25 Inter,system-ui,sans-serif;text-align:center">${E(c.say)}</div>` : ''}<div id="fa-cd" style="position:absolute;inset:0;display:none;align-items:center;justify-content:center;font:900 110px Inter,system-ui,sans-serif;color:#fff;text-shadow:0 4px 24px rgba(0,0,0,.7)"></div></div>` + info(c) + (have
      ? `<div class="btns"><button class="b g" id="fa-rt" type="button">Retake</button><button class="b" id="fa-n" type="button">${S.i + 1 === S.clips.length ? 'Keep it. Finish' : 'Keep it. Next clip'}</button></div>`
      : `<div class="btns"><button class="b g" id="fa-fl" type="button">Flip camera</button><button class="b r" id="fa-rec" type="button">Record</button></div><p class="dim">${S.i ? '<a href="#" id="fa-b" style="color:#FFD43B">Back</a> · ' : ''}<a href="#" id="fa-sk" style="color:#FFD43B">Skip this clip</a></p>`));
    const v = $('#fa-v');
    if (have) { v.src = URL.createObjectURL(have); $('#fa-rt').onclick = () => { S.takes[S.i] = null; clip(); }; $('#fa-n').onclick = () => go(1); return; }
    v.srcObject = S.stream; v.play().catch(() => { });
    $('#fa-fl').onclick = async () => { S.facing = S.facing === 'environment' ? 'user' : 'environment'; await cam(); clip(); };
    $('#fa-sk').onclick = e => { e.preventDefault(); go(1); }; if ($('#fa-b')) $('#fa-b').onclick = e => { e.preventDefault(); go(-1); };
    const b = $('#fa-rec');
    // Teleprompter (Isreal, 11 Dec 2026): the line sits on top of the camera, and a 3-2-1 countdown gives them a breath before recording.
    b.onclick = () => {
      if (S.rec && S.rec.state === 'recording') return S.rec.stop();
      if (b.dataset.counting) return; b.dataset.counting = 1; const cd = $('#fa-cd'); let n = 3; cd.style.display = 'flex'; cd.textContent = n;
      const iv = setInterval(() => { n--; if (n > 0) { cd.textContent = n; return; } clearInterval(iv); cd.style.display = 'none'; delete b.dataset.counting; startRec(); }, 800);
    };
    const startRec = () => {
      const mt = MIME(), parts = [], t0 = performance.now(), at = S.i; let tick;
      try { S.rec = new MediaRecorder(S.stream, mt ? { mimeType: mt, videoBitsPerSecond: 6e6 } : undefined); } catch (e) { b.textContent = 'Recording isn\'t supported here'; b.disabled = true; return; }
      S.rec.ondataavailable = e => e.data && e.data.size && parts.push(e.data);
      S.rec.onstop = () => { clearInterval(tick); if (!S) return; S.takes[at] = new Blob(parts, { type: (mt || 'video/webm').split(';')[0] }); S.durs[at] = (performance.now() - t0) / 1000; if (S.i === at) clip(); };
      S.rec.start(250); $('#fa-fl').disabled = true;
      const show = () => { b.innerHTML = `<span class="dot"></span>Stop (${Math.floor((performance.now() - t0) / 1000)}s of about ${c.secs}s)`; }; show(); tick = setInterval(show, 500);
    };
  }

  function wrap() {
    hear(false); stopCam(); const got = S.takes.filter(Boolean).length;
    const words = S.clips.map((c, i) => c.text ? `Clip ${i + 1}: ${c.text}` : '').filter(Boolean);
    const cap = S.caption ? `<div class="lab">Your caption</div><div class="cap" id="fa-cap">${E(S.caption)}</div><div class="btns"><button class="b g" id="fa-cp" type="button">Copy caption</button></div>` : '';
    if (S.mode === 'record' && got) {
      shell(`<h2>${got} clip${got === 1 ? '' : 's'} filmed</h2><p>Join them into one video, in order, with your on-screen words added.</p><div class="btns"><button class="b" id="fa-j" type="button">Join my clips</button></div><p class="dim">Keep this page open while it joins. It takes about as long as the video itself. Nothing is uploaded: it all stays on this device.</p>${cap}`);
      $('#fa-j').onclick = async () => {
        $('#fa-j').disabled = true; let blob = null;
        try { blob = await join(p => { if ($('#fa-j')) $('#fa-j').textContent = `Joining clip ${p + 1} of ${got}`; }); } catch (e) { }
        if (!S) return;
        if (!blob || !blob.size) { shell(`<h2>The join didn't work in this browser</h2><p>Your clips are still fine. Save each one and put them in order in the TikTok or Instagram editor.</p><div id="fa-each"></div>${cap}`); each(); bindCap(); return; }
        const ext = /mp4/.test(blob.type) ? 'mp4' : 'webm', url = URL.createObjectURL(blob);
        shell(`<h2>Your video is ready</h2><video controls playsinline src="${url}"></video><div class="btns"><a class="b" style="text-align:center;text-decoration:none" download="clairson-video.${ext}" href="${url}">Save the video</a></div><p class="dim">${ext === 'webm' ? 'This browser saved it as a .webm file. If your app won\'t take it, save the clips one by one below and join them in the app. ' : ''}Watch it once before you post. Add a sound from the app's own library if you want one.</p><div id="fa-each"></div>${cap}`);
        each(); bindCap();
      };
    } else {
      shell(`<h2>That's a wrap</h2><p>Now open TikTok or Instagram and:</p><p>1. Add your clips in the order you filmed them.<br>2. Trim the start and end of each so there's no dead air.<br>3. Add the words on screen${words.length ? ':' : '.'}</p>${words.length ? `<div class="cap">${E(words.join('\n'))}</div>` : ''}<p>4. Turn on captions, then post.</p>${cap}<div class="btns"><button class="b g" id="fa-again" type="button">Go through it again</button></div>`);
      $('#fa-again').onclick = () => { S.i = 0; clip(); };
    }
    bindCap();
  }
  function bindCap() { const b = root && $('#fa-cp'); if (b) b.onclick = () => { navigator.clipboard && navigator.clipboard.writeText(S.caption); b.textContent = 'Copied'; }; }
  function each() { const box = $('#fa-each'); if (!box) return; box.innerHTML = '<div class="lab">Each clip on its own</div>' + S.takes.map((t, i) => t ? `<p><a style="color:#FFD43B" download="clip-${i + 1}.${/mp4/.test(t.type) ? 'mp4' : 'webm'}" href="${URL.createObjectURL(t)}">Save clip ${i + 1}</a></p>` : '').join(''); }

  async function join(onStep) {
    const W = 720, H = 1280, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    const AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') await AC.resume();
    const dest = AC.createMediaStreamDestination(), mt = MIME();
    const out = new MediaStream([...cv.captureStream(30).getVideoTracks(), ...dest.stream.getAudioTracks()]);
    const r = new MediaRecorder(out, mt ? { mimeType: mt, videoBitsPerSecond: 5e6 } : undefined), parts = [];
    r.ondataavailable = e => e.data && e.data.size && parts.push(e.data); const done = new Promise(res => r.onstop = res); r.start(250);
    const words = t => {
      g.font = '800 54px system-ui,Arial,sans-serif'; g.textAlign = 'center'; g.lineJoin = 'round'; const ws = t.split(/\s+/), lines = []; let l = '';
      ws.forEach(w => { const x = l ? l + ' ' + w : w; if (g.measureText(x).width > W - 110 && l) { lines.push(l); l = w; } else l = x; }); if (l) lines.push(l);
      lines.forEach((s, k) => { const y = H * .72 + k * 64; g.lineWidth = 12; g.strokeStyle = 'rgba(0,0,0,.85)'; g.strokeText(s, W / 2, y); g.fillStyle = '#fff'; g.fillText(s, W / 2, y); });
    };
    const list = S.clips.map((c, i) => ({ c, b: S.takes[i], d: S.durs[i] || 10 })).filter(x => x.b);
    for (let k = 0; k < list.length; k++) {
      onStep && onStep(k);
      await new Promise(res => {
        const { c, b, d } = list[k], v = document.createElement('video'); v.playsInline = true; v.src = URL.createObjectURL(b);
        let raf, over = false, guard; try { AC.createMediaElementSource(v).connect(dest); } catch (e) { }
        const end = () => { if (over) return; over = true; cancelAnimationFrame(raf); clearTimeout(guard); try { v.pause(); } catch (e) { } URL.revokeObjectURL(v.src); res(); };
        const draw = () => { if (over) return; if (v.videoWidth) { const s = Math.max(W / v.videoWidth, H / v.videoHeight), w = v.videoWidth * s, h = v.videoHeight * s; g.drawImage(v, (W - w) / 2, (H - h) / 2, w, h); if (c.text && v.currentTime < 3) words(c.text); } raf = requestAnimationFrame(draw); };
        v.onended = end; v.onerror = end; guard = setTimeout(end, (d + 4) * 1000); v.play().then(draw).catch(end);
      });
    }
    await new Promise(r2 => setTimeout(r2, 200)); r.stop(); await done; try { AC.close(); } catch (e) { }
    return new Blob(parts, { type: (mt || 'video/webm').split(';')[0] });
  }
})();
