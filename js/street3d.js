/* Clairson: 3D night high street for the play hero (preview 9, 9 Dec 2026). The visitor's shop lights up as the game runs. */
import * as THREE from './three.module.min.js';
const cv = document.querySelector('canvas.gm3d');
if (cv) (function () {
  const P = cv.closest('[data-play]'), rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch (e) { P.classList.add('no3d'); return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  const scene = new THREE.Scene(), SKY = 0x070a1f;
  scene.background = new THREE.Color(SKY); scene.fog = new THREE.FogExp2(SKY, 0.024);
  const cam = new THREE.PerspectiveCamera(52, 1, 0.1, 220);
  const R = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
  const tex = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); fn(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const glowT = tex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const glow = (col, s, op) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false })); m.scale.set(s, s, 1); return m; };

  // light
  scene.add(new THREE.HemisphereLight(0x3a4a8a, 0x05060a, 0.9));
  const moon = new THREE.DirectionalLight(0x8fa8ff, 0.5); moon.position.set(-20, 30, 10); scene.add(moon);

  // ground: wet road, pavements, markings
  const road = new THREE.Mesh(new THREE.PlaneGeometry(9, 220), new THREE.MeshStandardMaterial({ color: 0x0a0c14, roughness: 0.28, metalness: 0.35 })); road.rotation.x = -Math.PI / 2; road.position.z = -80; scene.add(road);
  for (const s of [-1, 1]) { const pv = new THREE.Mesh(new THREE.BoxGeometry(3, 0.18, 220), new THREE.MeshStandardMaterial({ color: 0x1a1d2b, roughness: 0.6 })); pv.position.set(s * 6, 0.09, -80); scene.add(pv); }
  const dashM = new THREE.MeshBasicMaterial({ color: 0xcfd4e6 });
  for (let z = 14; z > -150; z -= 6) { const d = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 2.2), dashM); d.rotation.x = -Math.PI / 2; d.position.set(0, 0.012, z); scene.add(d); }

  // facades
  const SIGN = ['#ff5d8f', '#39d0c8', '#7c8cff', '#ffb84d', '#ff7a45', '#9be36a', '#f4f1ea', '#c58bff'], WARM = ['#ffd9a0', '#ffe7c2', '#ffcf8a', '#dfe9ff', '#ffd1e0'], BRICK = ['#2a2230', '#1d2233', '#2b2622', '#231f2b', '#1f2a2e', '#30262a'];
  function facade(g, w, h, o) {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, o.brick); gr.addColorStop(1, '#0d0e16'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.globalAlpha = .08; g.fillStyle = '#fff'; for (let y = 0; y < h * .7; y += 9) g.fillRect(0, y, w, 1); g.globalAlpha = 1;
    const rows = o.rows, cols = 3, top = h * .06, sh = h * .3, wh = (h - sh - top) / rows;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const x = w * (.1 + c * .3), y = top + r * wh + wh * .18, ww = w * .2, hh = wh * .58, lit = Math.random() < o.litP;
      g.fillStyle = lit ? pick(WARM) : '#0b0d18'; if (lit) { g.shadowColor = g.fillStyle; g.shadowBlur = 14; } g.fillRect(x, y, ww, hh); g.shadowBlur = 0;
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + ww / 2 - 1, y, 2, hh); if (lit && Math.random() < .5) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x, y, ww, hh * R(.2, .6)); } }
    const y0 = h - sh; // shopfront
    g.fillStyle = '#0a0b12'; g.fillRect(0, y0, w, sh);
    g.fillStyle = o.on ? o.sign : '#15172a'; if (o.on) { g.shadowColor = o.sign; g.shadowBlur = 22; } g.fillRect(w * .06, y0 + sh * .04, w * .88, sh * .2); g.shadowBlur = 0;
    g.fillStyle = o.on ? 'rgba(10,11,20,.8)' : 'rgba(255,255,255,.08)'; const n = 3 + (Math.random() * 3 | 0); let bx = w * .14; for (let i = 0; i < n; i++) { const bw = w * R(.06, .16); g.fillRect(bx, y0 + sh * .1, bw, sh * .08); bx += bw + w * .03; if (bx > w * .8) break; }
    const gl = g.createLinearGradient(0, y0 + sh * .3, 0, h); gl.addColorStop(0, o.on ? o.glass : '#0e1020'); gl.addColorStop(1, o.on ? '#3a2c1c' : '#07080f'); g.fillStyle = gl; if (o.on) { g.shadowColor = o.glass; g.shadowBlur = 18; }
    g.fillRect(w * .08, y0 + sh * .32, w * .52, sh * .6); g.fillRect(w * .68, y0 + sh * .32, w * .24, sh * .68); g.shadowBlur = 0;
    if (o.on) { g.fillStyle = 'rgba(20,14,10,.55)'; for (let i = 0; i < 4; i++) g.fillRect(w * (.12 + i * .12), y0 + sh * R(.55, .7), w * .07, sh * .3); }
    if (o.awn) { for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? o.sign : '#f4f1ea'; g.globalAlpha = o.on ? .95 : .25; g.fillRect(w * .04 + i * w * .092, y0 + sh * .25, w * .092, sh * .08); } g.globalAlpha = 1; }
  }
  const shops = [], glows = [];
  function building(side, z, wid, hero) {
    const hgt = hero ? 9.5 : R(8, 16), o = { brick: pick(BRICK), rows: Math.max(2, Math.round(hgt / 3) - 1), litP: R(.2, .55), on: Math.random() < .68, sign: pick(SIGN), glass: pick(WARM), awn: Math.random() < .4 };
    const body = new THREE.Mesh(new THREE.BoxGeometry(6, hgt, wid), new THREE.MeshStandardMaterial({ color: new THREE.Color(o.brick).multiplyScalar(.55), roughness: .9 })); body.position.set(side * 10.5, hgt / 2, z); scene.add(body);
    let t = null, mat;
    if (!hero) { t = tex(256, 512, (g, w, h) => facade(g, w, h, o)); mat = new THREE.MeshBasicMaterial({ map: t }); } else mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const f = new THREE.Mesh(new THREE.PlaneGeometry(wid - .15, hgt), mat); f.position.set(side * 7.49, hgt / 2, z); f.rotation.y = -side * Math.PI / 2; scene.add(f);
    if (!hero && o.on) { const gw = glow(o.sign, 7, .32); gw.position.set(side * 6.6, 2.6, z); scene.add(gw); glows.push(gw);
      const rf = new THREE.Mesh(new THREE.PlaneGeometry(5.5, wid * .8), new THREE.MeshBasicMaterial({ map: glowT, color: o.sign, transparent: true, opacity: .16, blending: THREE.AdditiveBlending, depthWrite: false })); rf.rotation.x = -Math.PI / 2; rf.position.set(side * 3.4, .02, z); scene.add(rf); glows.push(rf); }
    return { f, hgt, wid, z, side };
  }
  const HZ = 1, HW = 9; let hero;
  for (const s of [-1, 1]) { let z = 16; while (z > -150) { const isHero = s === 1 && !hero && z <= HZ + HW / 2 + 1; const w = isHero ? HW : R(5.5, 8); const b = building(s, z - w / 2, w, isHero); if (isHero) hero = b; else shops.push(b); z -= w + .12; } }

  // hero shop: drawn live from the game state
  const hc = document.createElement('canvas'); hc.width = 720; hc.height = 760; const hg = hc.getContext('2d'), hT = new THREE.CanvasTexture(hc); hT.colorSpace = THREE.SRGBColorSpace; hT.anisotropy = 8; hero.f.material.map = hT; hero.f.material.needsUpdate = true;
  const st = { sign: 0, win: 0, open: 0, name: 'Your business', ac: '#ff7a1a', step: 0 };
  function fit(g, txt, maxW, size, font) { do { g.font = '800 ' + size + 'px ' + font; size -= 2; } while (g.measureText(txt).width > maxW && size > 18); }
  function drawHero() { const g = hg, w = 720, h = 760; const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2b2430'); gr.addColorStop(1, '#0d0e16'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.globalAlpha = .07; g.fillStyle = '#fff'; for (let y = 0; y < 440; y += 11) g.fillRect(0, y, w, 1); g.globalAlpha = 1;
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) { const x = 60 + c * 160, y = 40 + r * 190, lit = st.win > .5 && (r + c) % 3 !== 0; g.fillStyle = lit ? '#ffdca6' : '#0b0d18'; if (lit) { g.shadowColor = '#ffdca6'; g.shadowBlur = 18; } g.fillRect(x, y, 110, 130); g.shadowBlur = 0; g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x + 53, y, 4, 130); }
    const y0 = 440; g.fillStyle = '#090a11'; g.fillRect(0, y0, w, h - y0);
    // sign
    g.fillStyle = '#12142a'; g.fillRect(30, y0 + 12, w - 60, 92);
    if (st.sign > 0) { g.globalAlpha = st.sign; g.fillStyle = st.ac; g.shadowColor = st.ac; g.shadowBlur = 40; g.fillRect(30, y0 + 12, w - 60, 92); g.shadowBlur = 0; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; fit(g, st.name, w - 110, 62, 'Archivo, Inter, sans-serif'); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 6; g.fillText(st.name, w / 2, y0 + 60); g.shadowBlur = 0; g.globalAlpha = 1; }
    // awning
    for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? st.ac : '#f4f1ea'; g.globalAlpha = .18 + .8 * st.win; g.fillRect(30 + i * 55, y0 + 112, 55, 30); } g.globalAlpha = 1;
    // glass and door
    const k = st.win, gl = g.createLinearGradient(0, y0 + 150, 0, h); gl.addColorStop(0, k > 0 ? 'rgba(255,224,170,' + (.15 + .85 * k) + ')' : '#0e1020'); gl.addColorStop(1, k > 0 ? 'rgba(120,80,40,' + (.2 + .8 * k) + ')' : '#07080f');
    g.fillStyle = '#0e1020'; g.fillRect(40, y0 + 152, 420, 150); g.fillRect(500, y0 + 152, 180, 168); g.fillStyle = gl; if (k > .3) { g.shadowColor = '#ffd9a0'; g.shadowBlur = 30 * k; } g.fillRect(40, y0 + 152, 420, 150); g.fillRect(500, y0 + 152, 180, 168); g.shadowBlur = 0;
    if (k > .3) { g.globalAlpha = k; g.fillStyle = 'rgba(30,20,12,.6)'; for (let i = 0; i < 5; i++) g.fillRect(70 + i * 78, y0 + 230 - (i % 2) * 22, 44, 72 + (i % 2) * 22); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(586, y0 + 152, 5, 168); g.globalAlpha = 1; }
    if (st.open > 0) { g.globalAlpha = st.open; g.fillStyle = '#fff'; g.shadowColor = '#fff'; g.shadowBlur = 14; g.fillRect(530, y0 + 176, 120, 40); g.shadowBlur = 0; g.fillStyle = st.ac; g.font = '800 26px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('OPEN', 590, y0 + 197); g.globalAlpha = 1; }
    hT.needsUpdate = true; }
  const hGlow = glow(0xffffff, 13, 0); hGlow.position.set(6.4, 2.8, hero.z); scene.add(hGlow);
  const hRef = new THREE.Mesh(new THREE.PlaneGeometry(8, HW), new THREE.MeshBasicMaterial({ map: glowT, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); hRef.rotation.x = -Math.PI / 2; hRef.position.set(3, .025, hero.z); scene.add(hRef);
  const hLight = new THREE.PointLight(0xffd9a0, 0, 26, 1.8); hLight.position.set(5.6, 2.6, hero.z); scene.add(hLight);

  // lamps
  const poleM = new THREE.MeshStandardMaterial({ color: 0x14161f, roughness: .6 }); let nL = 0;
  for (let z = 10; z > -120; z -= 15) for (const s of [-1, 1]) { const zz = z + (s > 0 ? 0 : -7), p = new THREE.Mesh(new THREE.CylinderGeometry(.07, .1, 5.2, 8), poleM); p.position.set(s * 4.8, 2.6, zz); scene.add(p);
    const b = glow(0xffe2ad, 3.2, .9); b.position.set(s * 4.5, 5.2, zz); scene.add(b); const r = new THREE.Mesh(new THREE.PlaneGeometry(5, 7), new THREE.MeshBasicMaterial({ map: glowT, color: 0xffd9a0, transparent: true, opacity: .1, blending: THREE.AdditiveBlending, depthWrite: false })); r.rotation.x = -Math.PI / 2; r.position.set(s * 3.2, .03, zz); scene.add(r);
    if (nL < 5 && zz > -40) { const l = new THREE.PointLight(0xffd9a0, 26, 20, 1.9); l.position.set(s * 4.4, 5, zz); scene.add(l); nL++; } }

  // traffic, stars, rain
  const cars = []; for (let i = 0; i < 5; i++) { const away = i % 2 === 0, g = new THREE.Group(), col = away ? 0xff3344 : 0xfff3d6; for (const dx of [-.55, .55]) { const s = glow(col, away ? 1.1 : 1.7, 1); s.position.set(dx, .55, 0); g.add(s); }
    const tr = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 7), new THREE.MeshBasicMaterial({ map: glowT, color: col, transparent: true, opacity: .22, blending: THREE.AdditiveBlending, depthWrite: false })); tr.rotation.x = -Math.PI / 2; tr.position.set(0, .04, away ? 2.5 : -2.5); g.add(tr);
    g.position.set(away ? 2.1 : -2.1, 0, R(-140, 10)); g.userData = { v: (away ? -1 : 1) * R(.16, .3) }; scene.add(g); cars.push(g); }
  { const n = 500, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = R(-140, 140); p[i * 3 + 1] = R(18, 90); p[i * 3 + 2] = R(-200, -40); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xcfd8ff, size: .5, sizeAttenuation: true, transparent: true, opacity: .8, fog: false }))); }
  const RN = 700, rp = new Float32Array(RN * 6), rg = new THREE.BufferGeometry(); for (let i = 0; i < RN; i++) { const x = R(-14, 14), y = R(0, 16), z = R(-30, 16); rp.set([x, y, z, x - .03, y - .45, z], i * 6); } rg.setAttribute('position', new THREE.BufferAttribute(rp, 3));
  scene.add(new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: 0x9fb2ff, transparent: true, opacity: .22 })));

  // things that float up when the shop gets busy
  const shape = (fn) => tex(96, 96, (g) => { g.translate(48, 48); fn(g); });
  const icons = [shape(g => { g.fillStyle = '#ff4d79'; g.beginPath(); g.moveTo(0, 30); g.bezierCurveTo(-48, -6, -22, -40, 0, -16); g.bezierCurveTo(22, -40, 48, -6, 0, 30); g.fill(); }),
    shape(g => { g.fillStyle = '#ffd43b'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 15 : 36, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); }),
    shape(g => { g.fillStyle = '#fff'; g.beginPath(); g.roundRect(-34, -26, 68, 44, 12); g.fill(); g.beginPath(); g.moveTo(-14, 16); g.lineTo(-20, 34); g.lineTo(4, 16); g.fill(); g.fillStyle = '#1f3cff'; for (const x of [-16, 0, 16]) { g.beginPath(); g.arc(x, -4, 5, 0, 7); g.fill(); } })];
  const ups = []; for (let i = 0; i < 16; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: icons[i % 3], transparent: true, opacity: 0, depthWrite: false })); s.scale.set(.9, .9, 1); s.userData = { t: R(0, 1), x: R(-3, 3), sp: R(.1, .2) }; scene.add(s); ups.push(s); }

  // camera, sizing, state
  let W = 1, H = 1, mx = 0, my = 0, tx = 0, ty = 0, on = true, port = false;
  const cp = new THREE.Vector3(-1, 2.6, 19), ct = new THREE.Vector3(1.5, 3.4, -30), cpT = cp.clone(), ctT = ct.clone();
  function aim() { const s = st.step; if (s === 0) { cpT.set(port ? -3.2 : -1, 2.6, port ? 15 : 19); ctT.set(port ? 4.5 : 1.5, port ? 3.6 : 3.4, port ? -8 : -30); }
    else if (port) { cpT.set(-4.6, 2.7, hero.z + 9); ctT.set(7.4, 3.6, hero.z - .5); } else { cpT.set(-6.5, 2.8, hero.z + 10.5); ctT.set(2.2, 3.6, hero.z - 3); } }
  function size() { W = cv.clientWidth; H = cv.clientHeight; port = W / H < .85; renderer.setSize(W, H, false); cam.aspect = W / H; cam.fov = port ? 64 : 52; cam.updateProjectionMatrix(); aim(); }
  function sync() { const inp = P.querySelector('input'), S = P.querySelector('.gmv'); st.name = (inp.value || '').replace(/\s+/g, ' ').trim() || 'Your business'; const ac = S && getComputedStyle(S).getPropertyValue('--ac').trim(); if (ac) st.ac = ac; st.step = +P.getAttribute('data-step') || 0; aim(); if (rm) { const s = st.step; st.sign = s >= 1 ? 1 : 0; st.win = s >= 2 ? 1 : 0; st.open = s >= 3 ? 1 : 0; frame(0); } }
  new MutationObserver(sync).observe(P, { attributes: true, attributeFilter: ['data-step'] });
  P.querySelector('input').addEventListener('input', () => setTimeout(sync, 0)); P.querySelectorAll('[data-t]').forEach(b => b.addEventListener('click', () => setTimeout(sync, 0)));
  P.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); tx = (e.clientX - r.left) / W - .5; ty = (e.clientY - r.top) / H - .5; });
  addEventListener('deviceorientation', e => { if (e.gamma == null) return; tx = Math.max(-.5, Math.min(.5, e.gamma / 50)); ty = Math.max(-.5, Math.min(.5, (e.beta - 45) / 60)); });
  addEventListener('resize', size);
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { const was = on; on = es[0].isIntersecting; if (on && !was && !rm) requestAnimationFrame(frame); }).observe(P);
  let last = 0, sig = '';
  function frame(t) { if (!on) return; const dt = Math.min(50, t - last || 16) / 16.7; last = t; const s = st.step, to = (v, g, k) => v + (g - v) * Math.min(1, k * dt);
    let fl = 1; if (s === 1 && st.sign < .98) fl = Math.sin(t / 38) > -.3 ? 1 : .25; st.sign = to(st.sign, s >= 1 ? 1 : 0, .05) ; st.win = to(st.win, s >= 2 ? 1 : 0, .04); st.open = to(st.open, s >= 3 ? 1 : 0, .06);
    const k = [Math.round(st.sign * fl * 30), Math.round(st.win * 30), Math.round(st.open * 20), st.name, st.ac].join('|'); if (k !== sig) { sig = k; const keep = st.sign; st.sign = keep * fl; drawHero(); st.sign = keep; }
    const ac = new THREE.Color(st.ac); hGlow.material.color.copy(ac); hGlow.material.opacity = st.sign * fl * .6 + st.win * .25; hRef.material.color.copy(ac).lerp(new THREE.Color(0xffd9a0), st.win * .6); hRef.material.opacity = st.sign * .25 + st.win * .3; hLight.intensity = st.win * 60 + st.sign * 14;
    mx = to(mx, tx, .05); my = to(my, ty, .05); cp.lerp(cpT, Math.min(1, .022 * dt)); ct.lerp(ctT, Math.min(1, .022 * dt));
    cam.position.set(cp.x + mx * 1.6 + Math.sin(t / 5200) * .25, cp.y - my * .7 + Math.sin(t / 3900) * .08, cp.z); cam.lookAt(ct.x + mx * 3, ct.y - my * 1.5, ct.z);
    for (const c of cars) { c.position.z += c.userData.v * dt; if (c.position.z < -150) c.position.z = 24; if (c.position.z > 24) c.position.z = -150; }
    const a = rg.attributes.position.array; for (let i = 0; i < RN; i++) { let y = a[i * 6 + 1] - .42 * dt; if (y < 0) y = 16; a[i * 6 + 1] = y; a[i * 6 + 4] = y - .45; } rg.attributes.position.needsUpdate = true;
    for (const u of ups) { const d = u.userData; if (s >= 3) { d.t += .0045 * dt * (1 + d.sp); if (d.t > 1) { d.t = 0; d.x = R(-3.4, 3.4); } u.position.set(6.6 - d.t * 1.2, .8 + d.t * 8.5, hero.z + d.x + Math.sin(t / 700 + d.x) * .3); u.material.opacity = Math.sin(d.t * Math.PI) * .95; const sc = .55 + d.t * .7; u.scale.set(sc, sc, 1); } else u.material.opacity = to(u.material.opacity, 0, .1); }
    const pulse = s >= 3 ? 1.5 : 1; for (const g of glows) if (g.isSprite) g.material.opacity = to(g.material.opacity, .32 * pulse, .03);
    renderer.render(scene, cam); if (!rm) requestAnimationFrame(frame); }
  size(); sync(); drawHero(); (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => { sig = ''; if (rm) frame(0); });
  requestAnimationFrame(frame); P.classList.add('is3d');
})();
