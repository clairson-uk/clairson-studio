// Laura, live in 3D beside the "Ask Laura" button. Loads only after the page has settled, on screens wide
// enough to have room, and never when the visitor asked to save data. Tap her to open the chat.
// Robot model: RobotExpressive by Tomás Laulhé (Quaternius), CC0 (credits in /world/assets/CREDITS.txt).
(function () {
  var d = document, w = window;
  if (/\/(pro|world)\//.test(location.pathname)) return; // those pages have their own Laura
  if (innerWidth < 700 || (navigator.connection && navigator.connection.saveData)) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function load(src) { return new Promise(function (ok, no) { var s = d.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; d.head.appendChild(s); }); }
  function start() {
    var T = 'https://cdn.jsdelivr.net/npm/three@0.147.0/';
    (w.THREE ? Promise.resolve() : load(T + 'build/three.min.js'))
      .then(function () { return w.THREE.GLTFLoader ? 0 : load(T + 'examples/js/loaders/GLTFLoader.js'); })
      .then(build).catch(function () {});
  }
  function build() {
    var THREE = w.THREE, W = 128, H = 168;
    var box = d.createElement('div');
    box.id = 'laura3d';
    box.innerHTML = '<canvas width="' + W * 2 + '" height="' + H * 2 + '" aria-hidden="true"></canvas><button type="button" aria-label="Open Laura Pro, your AI marketing crew">Laura · AI marketing assistant</button><span class="l3say">Hi! Try my crew free</span>';
    var css = d.createElement('style');
    css.textContent = '#laura3d{position:fixed;right:14px;bottom:14px;width:' + W + 'px;height:' + H + 'px;z-index:59;opacity:0;transform:translateY(16px) scale(.9);transition:opacity .5s,transform .5s;pointer-events:none}' +
      '#laura3d.in{opacity:1;transform:none}#laura3d canvas{width:100%;height:100%;cursor:pointer;pointer-events:auto;filter:drop-shadow(0 10px 18px rgba(13,15,26,.35))}' +
      '#laura3d button{position:absolute;left:50%;bottom:-2px;transform:translateX(-50%);white-space:nowrap;border:0;border-radius:999px;background:#0d0f1a;color:#FFD43B;font:700 11px Inter,system-ui,sans-serif;padding:3px 9px;cursor:pointer;pointer-events:auto}' +
      '#laura3d .l3say{position:absolute;right:100%;top:22px;margin-right:4px;white-space:nowrap;background:#fff;color:#0d0f1a;border-radius:14px 14px 2px 14px;padding:7px 11px;font:600 13px Inter,system-ui,sans-serif;box-shadow:0 8px 22px rgba(13,15,26,.18);opacity:0;transform:translateX(8px);transition:opacity .4s,transform .4s}' +
      '#laura3d.talk .l3say{opacity:1;transform:none}#laura3d.hide{opacity:0!important;pointer-events:none}#laura3d.hide canvas,#laura3d.hide button{pointer-events:none}';
    d.head.appendChild(css); d.body.appendChild(box);
    var cv = box.querySelector('canvas');
    var R = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true }); R.setPixelRatio(1); R.setSize(W * 2, H * 2, false);
    R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping;
    var scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, W / H, .1, 50); cam.position.set(0, 2.2, 9.5); cam.lookAt(0, 2, 0);
    scene.add(new THREE.HemisphereLight('#ffffff', '#5a5a7a', 1.1)); var key = new THREE.DirectionalLight('#fff2d8', 1.4); key.position.set(3, 6, 6); scene.add(key);
    var rim = new THREE.PointLight('#1f3cff', 2.2, 20); rim.position.set(-3, 4, -3); scene.add(rim);
    var halo = new THREE.Mesh(new THREE.TorusGeometry(.55, .06, 8, 32), new THREE.MeshBasicMaterial({ color: '#FFD43B', toneMapped: false })); halo.rotation.x = Math.PI / 2; scene.add(halo);
    var mixer, acts = {}, cur, model, t0 = performance.now(), mx = 0, last = 0;
    // Laura's look from her photos (Isreal, 11 Dec 2026): her face on the screen, long brown hair, black blazer, gold earrings.
    function lauraLook(m, ry) {
      var head = m.getObjectByName('Head'); if (!head) return; m.updateMatrixWorld(true);
      var hp = new THREE.Vector3(); head.getWorldPosition(hp); var ws = new THREE.Vector3(); head.getWorldScale(ws);
      function ball(ox, oy, oz, r, mat) { var v = new THREE.Vector3(ox, oy, oz).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry).add(hp); head.worldToLocal(v); var o = new THREE.Mesh(new THREE.SphereGeometry(r / ws.x, 14, 10), mat); o.position.copy(v); head.add(o); }
      var hair = new THREE.MeshStandardMaterial({ color: '#5a3a24', roughness: .7 }), hair2 = new THREE.MeshStandardMaterial({ color: '#a8743f', roughness: .7 }), gold = new THREE.MeshStandardMaterial({ color: '#d9a62e', metalness: .9, roughness: .25 });
      ball(0, .62, -.12, .5, hair); [[-.42, .2, -.18, .24, hair], [.42, .2, -.18, .24, hair], [-.46, -.12, -.2, .22, hair2], [.46, -.12, -.2, .22, hair2], [0, .25, -.45, .42, hair], [0, -.15, -.5, .36, hair2], [-.3, -.4, -.35, .2, hair2], [.3, -.4, -.35, .2, hair2]].forEach(function (a) { ball(a[0], a[1], a[2], a[3], a[4]); });
      [-.48, .48].forEach(function (x) { ball(x, .05, .12, .05, gold); });
      new THREE.TextureLoader().load('/img/laura-face.jpg', function (tx) { tx.encoding = THREE.sRGBEncoding; var fc = new THREE.Mesh(new THREE.CircleGeometry(.5 / ws.x, 32), new THREE.MeshBasicMaterial({ map: tx })); var v = new THREE.Vector3(0, -.02, 1.12).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry).add(hp); head.worldToLocal(v); fc.position.copy(v); var q = new THREE.Quaternion(); head.getWorldQuaternion(q); fc.quaternion.copy(q.invert()).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry)); head.add(fc); });
    }
    function play(n, once) {
      var a = acts[n]; if (!a) return; a.reset(); a.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, once ? 1 : Infinity); a.clampWhenFinished = !!once;
      a.fadeIn(.3).play(); if (cur && cur !== a) cur.fadeOut(.3); cur = a;
      if (once) setTimeout(function () { if (cur === a) play('Idle'); }, (a.getClip().duration * 1000) - 150);
    }
    new THREE.GLTFLoader().load('/world/assets/RobotExpressive.glb', function (g) {
      model = g.scene;
      model.traverse(function (o) { if (o.isMesh) { o.material = o.material.clone(); if (o.material.name === 'Main') { o.material.color.set('#1c1c22').convertSRGBToLinear(); o.material.metalness = .3; o.material.roughness = .4; } if (o.material.name === 'Grey') o.material.color.set('#f4f1ea'); } });
      var b = new THREE.Box3().setFromObject(model), h = b.max.y - b.min.y || 4.5; model.scale.setScalar(4 / h); scene.add(model); halo.position.y = 4.35; try { lauraLook(model, 0); } catch (e) {}
      mixer = new THREE.AnimationMixer(model); g.animations.forEach(function (a) { acts[a.name] = mixer.clipAction(a); });
      box.classList.add('in');
      if (reduce) { play('Idle'); } else { play('Jump', true); setTimeout(function () { play('Wave', true); box.classList.add('talk'); setTimeout(function () { box.classList.remove('talk'); }, 5000); }, 1200); }
      loop();
    }, undefined, function () { box.remove(); });
    // she turns to follow the visitor's pointer, waves when they come close, and does a little move now and then
    d.addEventListener('pointermove', function (e) { mx = Math.max(-1, Math.min(1, (e.clientX - (innerWidth - 80)) / 500)); }, { passive: true });
    cv.addEventListener('pointerenter', function () { if (!reduce) play('Wave', true); box.classList.add('talk'); });
    cv.addEventListener('pointerleave', function () { box.classList.remove('talk'); });
    function openChat() { location.href = '/pro/'; }
    cv.addEventListener('click', openChat); box.querySelector('button').addEventListener('click', openChat);
    if (!reduce) setInterval(function () { if (d.hidden || !mixer) return; var m = ['Wave', 'Yes', 'ThumbsUp', 'Dance'][Math.floor(Math.random() * 4)]; play(m, true); }, 16000);
    // hide her while the chat is open, so she never covers it
    var lw = d.getElementById('laura');
    function sync() { lw = lw || d.getElementById('laura'); box.classList.toggle('hide', !!(lw && lw.classList.contains('open'))); }
    new MutationObserver(sync).observe(d.body, { subtree: true, attributes: true, attributeFilter: ['class'] });
    function loop(now) {
      requestAnimationFrame(loop); if (d.hidden) return; now = now || 0; if (now - last < 33) return; var dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
      if (mixer) mixer.update(dt);
      if (model) model.rotation.y += ((mx * .7) - model.rotation.y) * .08;
      halo.position.y = 4.35 + Math.sin(now / 400) * .06; halo.rotation.z += .01;
      R.render(scene, cam);
    }
  }
  function later() { (w.requestIdleCallback || function (f) { setTimeout(f, 1500); })(start, { timeout: 4000 }); }
  if (d.readyState === 'complete') setTimeout(later, 1500); else w.addEventListener('load', function () { setTimeout(later, 1500); });
})();
