// Laura as her own character, built from scratch (Isreal, 11 Dec 2026: "build a character from scratch").
// Stylised, game-style figure from her photos: long wavy brown hair with caramel ends, black blazer, white top,
// gold chain and hoops, black trousers. About 3 units tall, faces +z. No outside models or images: all made here.
// Usage: const L = makeLaura(THREE); scene.add(L.group); L.set('Walking'|'Idle'|'Wave'|'Dance'|'Jump'|'ThumbsUp'|'Yes'); L.update(dt) every frame.
(function (w) {
  w.makeLaura = function (THREE, opt) {
    opt = opt || {};
    const S = opt.scale || 1, g = new THREE.Group(), M = (c, r, m) => { const mt = new THREE.MeshStandardMaterial({ color: c, roughness: r == null ? .6 : r, metalness: m || 0 }); mt.color.convertSRGBToLinear(); return mt; };
    const skin = M('#e8b99a', .7), black = M('#16161b', .55), white = M('#f4f1ea', .8), gold = M('#d9a62e', .3, .9), hairM = M('#3a2416', .75), hairC = M('#9c6a3c', .75), shoe = M('#0d0d10', .4);
    const mesh = (geo, mat, x, y, z, par) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = true; (par || g).add(o); return o; };
    const pivot = (x, y, z, par) => { const p = new THREE.Group(); p.position.set(x, y, z); (par || g).add(p); return p; };

    // face texture painted on a canvas: eyes, brows, nose, lips, a little blush
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const c = cv.getContext('2d');
    c.fillStyle = '#e8b99a'; c.fillRect(0, 0, 1024, 512);
    // the whole head is one sphere; the face sits at u = .25 (the front), drawn in a 256 box and stretched to fit
    c.setTransform(1.45, 0, 0, 1.55, 256 - 128 * 1.45, 262 - 140 * 1.55);
    const eye = (x) => { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x, 118, 17, 11, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = '#6b4226'; c.beginPath(); c.arc(x, 119, 9, 0, Math.PI * 2); c.fill(); c.fillStyle = '#1a1010'; c.beginPath(); c.arc(x, 119, 4.5, 0, Math.PI * 2); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + 3, 116, 2.4, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#2a1a14'; c.lineWidth = 3.5; c.beginPath(); c.ellipse(x, 118, 18, 12, 0, Math.PI * 1.05, Math.PI * 1.95); c.stroke(); };
    eye(92); eye(164);
    c.strokeStyle = '#4a2f1d'; c.lineWidth = 6; c.lineCap = 'round'; [[70, 92, 112, 88], [144, 88, 186, 92]].forEach(b => { c.beginPath(); c.moveTo(b[0], b[1]); c.quadraticCurveTo((b[0] + b[2]) / 2, b[1] - 9, b[2], b[3]); c.stroke(); });
    c.strokeStyle = '#c98f74'; c.lineWidth = 3; c.beginPath(); c.moveTo(128, 128); c.quadraticCurveTo(122, 152, 132, 156); c.stroke();
    c.fillStyle = '#c4626c'; c.beginPath(); c.moveTo(106, 178); c.quadraticCurveTo(128, 170, 150, 178); c.quadraticCurveTo(128, 196, 106, 178); c.fill();
    c.fillStyle = 'rgba(230,120,120,.25)'; [[78, 158], [178, 158]].forEach(p => { c.beginPath(); c.arc(p[0], p[1], 15, 0, Math.PI * 2); c.fill(); });
    const faceTx = new THREE.CanvasTexture(cv); faceTx.encoding = THREE.sRGBEncoding; faceTx.anisotropy = 4;

    // legs and shoes
    const hipY = .95;
    const legL = pivot(-.17, hipY, 0), legR = pivot(.17, hipY, 0);
    [legL, legR].forEach(p => { mesh(new THREE.CylinderGeometry(.13, .11, .85, 10), black, 0, -.43, 0, p); mesh(new THREE.BoxGeometry(.21, .1, .34), shoe, 0, -.88, .07, p); });
    // body: white top under an open black blazer
    const body = pivot(0, hipY, 0);
    mesh(new THREE.CylinderGeometry(.3, .33, .25, 14), black, 0, .08, 0, body);
    const torso = mesh(new THREE.CylinderGeometry(.36, .31, .95, 14), black, 0, .62, 0, body);
    mesh(new THREE.BoxGeometry(.26, .78, .06), white, 0, .66, .3, body);
    [-1, 1].forEach(sx => { const lap = mesh(new THREE.BoxGeometry(.09, .5, .05), black, sx * .13, .85, .31, body); lap.rotation.z = sx * .35; });
    const chain = mesh(new THREE.TorusGeometry(.14, .012, 6, 24, Math.PI), gold, 0, .98, .29, body); chain.rotation.z = Math.PI;
    const chain2 = mesh(new THREE.TorusGeometry(.19, .012, 6, 24, Math.PI), gold, 0, .95, .27, body); chain2.rotation.z = Math.PI;
    // glass-and-light core (Isreal, 11 Dec 2026: "specialist pros" look): a soft gold light inside a glass shell on her chest
    if (opt.core) { const glow = new THREE.MeshStandardMaterial({ color: '#ffd76a', emissive: '#ffb800', emissiveIntensity: 1.4, roughness: .2 }); const glass = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .05, metalness: 0, transmission: .9, transparent: true, opacity: .45, clearcoat: 1 });
      const core = mesh(new THREE.SphereGeometry(.075, 18, 14), glow, 0, .74, .36, body); core.castShadow = false; const shell = mesh(new THREE.SphereGeometry(.12, 22, 16), glass, 0, .74, .36, body); shell.castShadow = false;
      const ring = mesh(new THREE.TorusGeometry(.13, .012, 8, 32), gold, 0, .74, .35, body); ring.castShadow = false; const lt = new THREE.PointLight('#ffc84a', .8, 2.2); lt.position.set(0, .74, .5); body.add(lt); g.userData.core = core; }
    // arms on shoulder pivots
    const armL = pivot(-.43, 1.05, 0, body), armR = pivot(.43, 1.05, 0, body);
    [armL, armR].forEach(p => { mesh(new THREE.CylinderGeometry(.1, .09, .78, 10), black, 0, -.39, 0, p); mesh(new THREE.SphereGeometry(.085, 10, 8), skin, 0, -.82, 0, p); });
    // neck and head
    mesh(new THREE.CylinderGeometry(.09, .1, .18, 10), skin, 0, 1.15, 0, body);
    const head = pivot(0, 1.62, 0, body); head.scale.setScalar(1.3);
    const skull = mesh(new THREE.SphereGeometry(.4, 40, 30), new THREE.MeshStandardMaterial({ map: faceTx, roughness: .7 }), 0, 0, 0, head); skull.scale.set(.92, 1.05, .95);
    [-1, 1].forEach(sx => { const h = mesh(new THREE.TorusGeometry(.05, .012, 6, 16), gold, sx * .37, -.16, .02, head); h.rotation.y = Math.PI / 2; });
    // hair: a cap with a centre part, then long waves down the back and over the shoulders, caramel at the ends
    const cap = mesh(new THREE.SphereGeometry(.43, 24, 16, 0, Math.PI * 2, 0, Math.PI * .36), hairM, 0, .07, -.03, head); cap.scale.set(.97, 1.08, 1.02);
    const back = mesh(new THREE.SphereGeometry(.43, 20, 14, Math.PI * 1.2, Math.PI * .6, 0, Math.PI * .75), hairM, 0, .03, -.02, head); back.scale.set(.98, 1.05, 1.03);
    [-1, 1].forEach(sx => { const side = mesh(new THREE.SphereGeometry(.2, 14, 10), hairM, sx * .33, -.02, -.02, head); side.scale.set(.55, 1.4, .9); });
    [-1, 1].forEach(sx => { const f = mesh(new THREE.SphereGeometry(.2, 14, 10), hairM, sx * .19, .27, .2, head); f.scale.set(1.15, .38, .7); f.rotation.z = sx * .32; });
    const strands = [];
    for (let i = 0; i < 11; i++) {
      const a = -1 + i / 5, x = Math.sin(a * 1.15) * .36, z = -Math.cos(a * 1.15) * .3 + (Math.abs(a) > .75 ? .12 : 0);
      const s = pivot(x, -.05, z, head); strands.push(s);
      const len = Math.abs(a) > .75 ? .8 : 1.0;
      mesh(new THREE.CapsuleGeometry ? new THREE.CapsuleGeometry(.1, len * .55, 4, 8) : new THREE.CylinderGeometry(.1, .09, len * .7, 8), hairM, 0, -len * .32, 0, s);
      const end = mesh(new THREE.SphereGeometry(.1, 10, 8), hairC, 0, -len * .7, .02, s); end.scale.set(1, 1.3, 1);
    }
    g.scale.setScalar(S);

    // simple hand-made animations
    let mode = 'Idle', t = 0, once = 0;
    const L = { group: g, height: 2.9 * S };
    L.set = (n, isOnce) => { if (n === mode && !isOnce) return; mode = n; t = 0; once = isOnce ? (n === 'Dance' ? 2.4 : n === 'Jump' ? 0.9 : 1.6) : 0; };
    L.update = (dt) => {
      t += dt; if (once && t > once) { mode = 'Idle'; once = 0; t = 0; }
      const s = Math.sin, k = mode === 'Walking' ? 7 : 0;
      let lx = 0, rx = 0, al = 0, ar = 0, alz = .12, arz = -.12, by = 0, hy = 0, hr = 0, br = 0;
      if (mode === 'Walking') { lx = s(t * k) * .55; rx = -lx; al = -lx * .7; ar = lx * .7; by = Math.abs(s(t * k)) * .05; }
      else if (mode === 'Wave') { arz = -2.6 + s(t * 10) * .35; ar = 0; hr = s(t * 2) * .1; by = s(t * 3) * .02; }
      else if (mode === 'Dance') { by = Math.abs(s(t * 8)) * .12; alz = 1.2 + s(t * 8) * .5; arz = -1.2 + s(t * 8 + 1) * .5; br = s(t * 4) * .25; hr = s(t * 4 + .5) * .15; lx = s(t * 8) * .2; rx = -lx; }
      else if (mode === 'Jump') { const p = Math.min(1, t / once); by = s(p * Math.PI) * .6; alz = .6; arz = -.6; lx = -.3; rx = -.3; }
      else if (mode === 'ThumbsUp' || mode === 'Yes') { ar = -1.3; arz = -.3; hy = s(t * 6) * .12; by = s(t * 2) * .02; }
      else { by = s(t * 1.8) * .015; hr = s(t * .7) * .08; al = s(t * 1.8) * .04; ar = -al; }
      legL.rotation.x = lx; legR.rotation.x = rx; armL.rotation.x = al; armR.rotation.x = ar; armL.rotation.z = alz; armR.rotation.z = arz;
      body.position.y = hipY + by; legL.position.y = legR.position.y = hipY + by * .3; body.rotation.y = br; head.rotation.y = hr; head.rotation.x = hy;
      strands.forEach((st, i) => { st.rotation.x = .08 + (mode === 'Walking' ? s(t * k + i) * .08 : s(t * 1.5 + i) * .03) + (mode === 'Jump' ? -.3 : 0); st.rotation.z = s(t * 2 + i * .7) * (mode === 'Dance' ? .15 : .03); });
    };
    L.update(0);
    return L;
  };
})(window);
