/* Day 03 — Cairo. Portrait photo cards over a real satellite-map globe.
   - The day globe is a three.js sphere wrapped with the Cairo satellite map
     (assets/textures/cairo_map.jpg). It keeps the round, glowing globe look
     of the home page, but its surface is the actual city.
   - Cards sit on two sides (left, right, left, right). The next card rises
     from below the screen as you scroll; its text flies in from the front to
     meet you. A finished card drifts back into the distance and softens.
   - Empty, blurred ghost cards wait in the distance lanes so the start is
     soft and the two sides stay in balance.
   Home page, Day 01 and Day 02 are not touched by this file. */
window.DAY_THREE = (function () {
  'use strict';

  var BASE = (function () {
    var s = document.querySelector('script[src*="day-three.js"]');
    if (!s || !s.src) return '';
    return s.src.replace(/[?#].*$/, '').replace(/[^/]*$/, '');
  })();

  // Soft neon accent per card (colour + "r, g, b" for rgba()).
  var ACCENTS = [
    ['#f0c27f', '240, 194, 127'],
    ['#7ad9e8', '122, 217, 232'],
    ['#f2907e', '242, 144, 126'],
    ['#b9a2ff', '185, 162, 255'],
    ['#8fe3b0', '143, 227, 176'],
    ['#f5b56b', '245, 181, 107'],
    ['#86b8ff', '134, 184, 255'],
    ['#f2a8c8', '242, 168, 200'],
    ['#9be0c9', '155, 224, 201'],
    ['#f0c27f', '240, 194, 127']
  ];

  // Bounds of assets/textures/cairo_map.jpg (Esri World Imagery export, plate carree).
  var MAP = { lonMin: 29.3806, lonMax: 33.0754, latMin: 29.233, latMax: 30.833 };

  // Empty, blurred ghost cards in the far lanes (side: -1 left, +1 right).
  var GHOSTS = [
    { side: -1, dx: -0.056, dy: 0.004, sc: 0.40, rot: -8, op: 0.44, bl: 2.2 },
    { side: -1, dx: 0.034, dy: 0.044, sc: 0.32, rot: 5, op: 0.36, bl: 2.8 },
    { side: -1, dx: -0.034, dy: 0.090, sc: 0.26, rot: -4, op: 0.30, bl: 3.2 },
    { side: -1, dx: 0.042, dy: 0.134, sc: 0.21, rot: 7, op: 0.24, bl: 3.8 },
    { side: 1, dx: 0.054, dy: 0.010, sc: 0.37, rot: 8, op: 0.40, bl: 2.4 },
    { side: 1, dx: -0.036, dy: 0.058, sc: 0.29, rot: -5, op: 0.32, bl: 3.0 },
    { side: 1, dx: 0.028, dy: 0.108, sc: 0.23, rot: 4, op: 0.25, bl: 3.6 }
  ];

  var RISE = 0.5;                 // scroll distance (before its beat) a card needs to rise from below

  var mountedIdx = -1;
  var rootEl, stepEl, cueEl;
  var sceneEl = null, canvasEl = null, pinsEl = null, orbitEl = null, orbitPath = null, orbitG = null, orbitTp = null, fallbackEl = null;
  var cardEls = [], ghostEls = [], actEls = [], pinEls = [], pinVecs = [];
  var total = 0;
  var lastGeo = '', lastMetGeo = '', activeAct = -1, met = null;

  // three.js state
  var renderer = null, scene3 = null, camera3 = null, globe = null, globeMat = null, starMat3 = null;
  var D3 = 4, tiltX = -0.6, starTick = 0;
  var initTried = false;
  var _v = null, _qTilt = null, _qYaw = null, _axX = null, _axY = null, _sz = null;

  function ss(a, b, x) { var t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]; }); }

  function has(c) { return !!(c && c.layout === 'map-cards' && c.acts && c.acts.length); }

  // Pair layout. Desktop: portrait card and text sit side by side, pair centred.
  // Narrow screens: portrait card above, text below, both centred.
  function metrics(W, H, cx) {
    var narrow = W < 820;
    var m = { narrow: narrow, W: W, H: H };
    if (!narrow) {
      var cw = clamp(W * 0.225, 236, 310);
      var ch = cw * 1.5;
      var tw = clamp(W * 0.36, 320, 560);
      var gap = clamp(W * 0.034, 28, 56);
      var pw = cw + gap + tw;
      var yPair = H * 0.415;
      m.cw = cw; m.ch = ch; m.tw = tw;
      m.cardY = yPair; m.textY = yPair;
      m.cardX = function (side) { return cx + side * (pw / 2 - cw / 2); };
      m.textX = function (side) { return cx - side * (pw / 2 - tw / 2); };
      m.vpy = H * 0.42;
      m.farX = function (side) { return cx + side * W * 0.175; };
      m.farY = H * 0.085;
      m.startY = H * 1.12;
    } else {
      var cw2 = clamp(W * 0.48, 170, 250);
      var ch2 = cw2 * 1.5;
      m.cw = cw2; m.ch = ch2; m.tw = Math.min(W * 0.88, 520);
      m.cardX = function () { return cx; };
      m.textX = function () { return cx; };
      m.cardY = H * 0.30; m.textY = H * 0.635;
      m.vpy = H * 0.36;
      m.farX = function (side) { return cx + side * W * 0.27; };
      m.farY = H * 0.035;
      m.startY = H * 1.10;
    }
    return m;
  }

  // ============================================================
  //  SHADERS (Cairo map globe + glow + stars)
  // ============================================================
  var MAP_VERT = [
    'varying vec3 vObj;',
    'varying vec3 vN;',
    'varying vec3 vP;',
    'void main() {',
    '  vObj = position;',
    '  vN = normalize(mat3(modelMatrix) * normal);',
    '  vec4 wp = modelMatrix * vec4(position, 1.0);',
    '  vP = wp.xyz;',
    '  gl_Position = projectionMatrix * viewMatrix * wp;',
    '}'
  ].join('\n');

  var MAP_FRAG = [
    'uniform sampler2D map;',
    'uniform float hasMap;',
    'uniform vec3 sunDir;',
    'varying vec3 vObj;',
    'varying vec3 vN;',
    'varying vec3 vP;',
    'void main() {',
    '  vec3 n = normalize(vObj);',
    '  float lonP = atan(n.x, n.z);',
    '  float latP = asin(clamp(n.y, -1.0, 1.0));',
    '  vec2 uv = vec2(0.5 + lonP / 6.28318530718, 0.5 + latP / 3.14159265359);',
    '  vec3 N = normalize(vN);',
    '  vec3 V = normalize(cameraPosition - vP);',
    '  vec3 L = normalize(sunDir);',
    '  float ndl = dot(N, L);',
    '  float lit = smoothstep(-0.30, 0.42, ndl);',
    '  vec3 mapC = texture2D(map, uv).rgb;',
    '  vec3 flatC = mix(vec3(0.11, 0.17, 0.32), vec3(0.42, 0.36, 0.28), uv.y);',
    '  mapC = mix(flatC, mapC, hasMap);',
    '  vec3 tint = mix(vec3(1.0, 0.70, 0.48), vec3(1.0, 0.97, 0.93), smoothstep(-0.10, 0.55, ndl));',
    '  vec3 col = mapC * tint * (0.32 + 0.86 * lit);',
    '  float fres = pow(1.0 - max(dot(N, V), 0.0), 2.8);',
    '  col = mix(col, vec3(0.16, 0.34, 0.74), fres * 0.50);',
    '  col += vec3(0.10, 0.22, 0.55) * fres * 0.55;',
    '  gl_FragColor = vec4(col, 1.0);',
    '}'
  ].join('\n');

  var GLOW_VERT = [
    'varying vec3 vNv;',
    'void main() {',
    '  vNv = normalize(normalMatrix * normal);',
    '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
    '}'
  ].join('\n');

  var GLOW_FRAG = [
    'uniform float uBase;',
    'uniform float uPower;',
    'uniform float uStrength;',
    'varying vec3 vNv;',
    'void main() {',
    '  float rim = max(0.0, uBase - dot(normalize(vNv), vec3(0.0, 0.0, 1.0)));',
    '  rim = pow(rim, uPower);',
    '  vec3 col = mix(vec3(0.15, 0.34, 0.92), vec3(0.46, 0.72, 1.0), clamp(rim * 1.6, 0.0, 1.0));',
    '  gl_FragColor = vec4(col * rim * uStrength, 1.0);',
    '}'
  ].join('\n');

  var STAR_VERT = [
    'attribute float aSize;',
    'attribute float aPhase;',
    'uniform float uTime;',
    'uniform float uDpr;',
    'varying float vAlpha;',
    'varying float vWarm;',
    'void main() {',
    '  vec4 mv = modelViewMatrix * vec4(position, 1.0);',
    '  gl_Position = projectionMatrix * mv;',
    '  float tw = 0.78 + 0.22 * sin(uTime * 0.9 + aPhase);',
    '  gl_PointSize = aSize * uDpr * tw;',
    '  vAlpha = 0.55 + 0.45 * sin(uTime * 0.7 + aPhase * 1.7);',
    '  vWarm = step(0.72, fract(aPhase * 0.3183));',
    '}'
  ].join('\n');

  var STAR_FRAG = [
    'varying float vAlpha;',
    'varying float vWarm;',
    'void main() {',
    '  vec2 c = gl_PointCoord - 0.5;',
    '  float d = length(c);',
    '  float a = smoothstep(0.5, 0.05, d);',
    '  a = pow(a, 2.0);',
    '  vec3 col = mix(vec3(0.72, 0.82, 1.0), vec3(1.0, 0.86, 0.68), vWarm * 0.7);',
    '  gl_FragColor = vec4(col, a * (0.35 + 0.65 * vAlpha));',
    '}'
  ].join('\n');

  function initThree() {
    if (initTried) return;
    initTried = true;
    if (!window.THREE || !canvasEl) { if (sceneEl) sceneEl.classList.add('is-fallback'); return; }
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch (e) {
      renderer = null;
      if (sceneEl) sceneEl.classList.add('is-fallback');
      return;
    }
    renderer.setClearColor(0x000000, 0);
    scene3 = new THREE.Scene();
    camera3 = new THREE.PerspectiveCamera(35, 1, 0.1, 400);
    var sunDir = new THREE.Vector3(-0.42, 0.38, 0.82).normalize();

    // 1x1 placeholder until the Cairo map arrives
    var ph = new THREE.DataTexture(new Uint8Array([34, 44, 70, 255]), 1, 1, THREE.RGBAFormat);
    ph.needsUpdate = true;
    globeMat = new THREE.ShaderMaterial({
      uniforms: { map: { value: ph }, hasMap: { value: 0 }, sunDir: { value: sunDir } },
      vertexShader: MAP_VERT,
      fragmentShader: MAP_FRAG
    });
    globe = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 96), globeMat);
    globe.renderOrder = 0;
    scene3.add(globe);

    function addGlow(radius, uBase, uPower, uStrength, order) {
      var mat = new THREE.ShaderMaterial({
        uniforms: { uBase: { value: uBase }, uPower: { value: uPower }, uStrength: { value: uStrength } },
        vertexShader: GLOW_VERT,
        fragmentShader: GLOW_FRAG,
        side: THREE.BackSide,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      var mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 96, 64), mat);
      mesh.renderOrder = order;
      scene3.add(mesh);
    }
    addGlow(1.045, 0.66, 2.4, 1.05, 2);
    addGlow(1.15, 0.55, 4.0, 0.55, 3);

    // stars in the sky behind the globe (the CSS sky shows through the transparent canvas)
    var starCount = window.innerWidth < 640 ? 600 : 1000;
    var pos = new Float32Array(starCount * 3);
    var sizes = new Float32Array(starCount);
    var phases = new Float32Array(starCount);
    var tanH = Math.tan(35 * Math.PI / 360);
    for (var i = 0; i < starCount; i++) {
      var z = -(22 + Math.random() * 44);
      var halfH = -z * tanH * 1.08;
      var halfW = halfH * Math.max(1.4, window.innerWidth / window.innerHeight);
      pos[i * 3] = (Math.random() * 2 - 1) * halfW;
      pos[i * 3 + 1] = (Math.random() * 2 - 1) * halfH;
      pos[i * 3 + 2] = z;
      sizes[i] = 0.7 + Math.pow(Math.random(), 2.4) * 2.1;
      phases[i] = Math.random() * Math.PI * 2;
    }
    var starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    starGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    starGeo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    starMat3 = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uDpr: { value: 1 } },
      vertexShader: STAR_VERT,
      fragmentShader: STAR_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    scene3.add(new THREE.Points(starGeo, starMat3));

    var aniso = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    var tl = new THREE.TextureLoader();
    tl.load(BASE + 'assets/textures/cairo_map.jpg?v=27', function (tex) {
      tex.anisotropy = aniso;
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.needsUpdate = true;
      globeMat.uniforms.map.value = tex;
      globeMat.uniforms.hasMap.value = 1;
      if (ph.dispose) ph.dispose();
    }, undefined, function () {});

    _v = new THREE.Vector3();
    _sz = new THREE.Vector2();
    _qTilt = new THREE.Quaternion();
    _qYaw = new THREE.Quaternion();
    _axX = new THREE.Vector3(1, 0, 0);
    _axY = new THREE.Vector3(0, 1, 0);
    starTick = renderer.capabilities.maxTextureSize || 4096;
  }

  // Match app.js's day-globe framing: sphere centre sits below the screen and
  // its top cap reaches mid-screen, so the round horizon rises from the bottom.
  function layoutThree(W, H, R, cx, cy) {
    if (!renderer) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (renderer.getPixelRatio() !== dpr) renderer.setPixelRatio(dpr);
    renderer.getSize(_sz);
    if (_sz.x !== W || _sz.y !== H) renderer.setSize(W, H, false);
    var fov = 35;
    camera3.fov = fov;
    camera3.aspect = W / H;
    var fy = (H / 2) / Math.tan(fov * Math.PI / 360);
    D3 = Math.sqrt((fy / R) * (fy / R) + 1);
    camera3.position.set(0, 0, D3);
    camera3.near = 0.1;
    camera3.far = 400;
    camera3.setViewOffset(W, H, 0, -(cy - H / 2), W, H);
    camera3.updateProjectionMatrix();
    camera3.updateMatrixWorld(true);
    // Tilt the sphere so its map centre lands on the visible dome
    // (about 0.87 radius above the globe centre).
    var target = 0.87, lo = 0, hi = 1.35;
    for (var it = 0; it < 26; it++) {
      var mid = (lo + hi) / 2;
      var off = Math.sqrt(D3 * D3 - 1) * Math.sin(mid) / (D3 - Math.cos(mid));
      if (off < target) lo = mid; else hi = mid;
    }
    tiltX = -(lo + hi) / 2;
    if (starMat3) starMat3.uniforms.uDpr.value = dpr;
  }

  function drawGlobe(f, time, reduced, W, H, R, cx, cy, actIdx) {
    if (!renderer) return;
    layoutThree(W, H, R, cx, cy);
    // gentle sway with the scroll + a small idle rock so the horizon keeps moving
    var yaw = 0.055 * Math.sin((f - total * 0.5) * 0.35) + (reduced ? 0 : 0.018 * Math.sin(time * 0.2));
    _qTilt.setFromAxisAngle(_axX, tiltX);
    _qYaw.setFromAxisAngle(_axY, yaw);
    globe.quaternion.copy(_qTilt).multiply(_qYaw);
    for (var i = 0; i < pinEls.length; i++) {
      var P = pinVecs[i], pe = pinEls[i];
      if (!P) continue;
      _v.set(P.x, P.y, P.z).applyQuaternion(globe.quaternion);
      var facing = D3 * _v.z - 1.0;
      if (facing <= 0.01) {
        if (pe.vis !== false) { pe.vis = false; pe.el.style.opacity = '0'; }
        continue;
      }
      _v.project(camera3);
      var sx = (_v.x * 0.5 + 0.5) * W, sy = (-_v.y * 0.5 + 0.5) * H;
      pe.el.style.transform = 'translate3d(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px,0)';
      pe.el.style.opacity = (ss(0.02, 0.26, facing) * (i === actIdx ? 1 : 0.62)).toFixed(3);
      var on = (i === actIdx);
      if (on !== pe.on) { pe.on = on; pe.el.classList.toggle('is-active', on); }
      pe.vis = true;
    }
    if (starMat3) starMat3.uniforms.uTime.value = reduced ? 0 : time;
    renderer.render(scene3, camera3);
  }

  // ============================================================
  //  MOUNT
  // ============================================================
  function mount(city, idx) {
    rootEl = rootEl || document.getElementById('day-three');
    stepEl = stepEl || document.getElementById('day-step');
    cueEl = cueEl || document.getElementById('day-cue');
    if (!rootEl) return;
    if (mountedIdx === idx) return;

    var acts = city.acts || [];
    total = acts.length;
    var cardsHTML = '', ghostsHTML = '', actsHTML = '', pinsHTML = '';
    cardEls = []; ghostEls = []; actEls = []; pinEls = []; pinVecs = [];

    acts.forEach(function (a, k) {
      var acc = ACCENTS[k % ACCENTS.length];
      var src = BASE + 'assets/cards/' + encodeURIComponent(String(a.img || ''));
      cardsHTML +=
        '<div class="d2-card d3-card" data-card="' + k + '" style="--accent:' + acc[0] + ';--accent-rgb:' + acc[1] + '">' +
          '<div class="d2-card-in">' +
            '<div class="d2-card-art"><img src="' + esc(src) + '" alt="" draggable="false" decoding="async"></div>' +
            '<div class="d2-card-glass" aria-hidden="true"></div>' +
            '<div class="d2-card-neon" aria-hidden="true"></div>' +
            '<span class="d2-chip"><span class="d2-chip-star" aria-hidden="true">\u2726</span>' + pad2(k + 1) + '</span>' +
          '</div>' +
        '</div>';
      cardEls.push({ el: null, side: (k % 2 === 0) ? -1 : 1, vis: null });
    });

    GHOSTS.forEach(function (g, gi) {
      ghostsHTML +=
        '<div class="d2-card d3-ghost" data-ghost="' + gi + '" aria-hidden="true">' +
          '<div class="d2-card-in d3-ghost-in"></div>' +
        '</div>';
    });

    acts.forEach(function (a, k) {
      var side = (k % 2 === 0) ? -1 : 1;      // card side: card 1 left, card 2 right, ...
      var words = [];
      var linesArr = a.lines || [];
      var lines = linesArr.map(function (ln, li) {
        var ws = String(ln).split(/\s+/).filter(Boolean).map(function (w) {
          words.push(w);
          return '<span class="wd"><span class="wd-i">' + esc(w) + '</span></span>';
        }).join(' ');
        return '<span class="d2-line' + (li === linesArr.length - 1 ? ' is-accent' : '') + '">' + ws + '</span>';
      }).join('');
      actsHTML +=
        '<div class="d2-act d3-act" data-act="' + k + '" data-side="' + (-side) + '">' +
          '<p class="d2-kicker">' + esc(a.tag || '') + '</p>' +
          '<h2 class="d2-title">' + lines + '</h2>' +
          '<p class="d2-body">' + esc(a.body || '') + '</p>' +
        '</div>';
      actEls.push({ tag: a.tag || '', n: words.length, side: side, el: null, words: [] });

      // landmark pin on the globe
      var at = (a.at && a.at.length === 2) ? a.at : [city.lat, city.lon];
      var u = (Number(at[1]) - MAP.lonMin) / (MAP.lonMax - MAP.lonMin);
      var v = (Number(at[0]) - MAP.latMin) / (MAP.latMax - MAP.latMin);
      var phi = (u - 0.5) * Math.PI * 2;
      var th = (v - 0.5) * Math.PI;
      pinVecs.push({ x: Math.cos(th) * Math.sin(phi), y: Math.sin(th), z: Math.cos(th) * Math.cos(phi) });
      pinsHTML +=
        '<div class="d3-pin" data-pin="' + k + '">' +
          '<span class="d3-pin-ring"></span><span class="d3-pin-dot"></span>' +
          '<span class="d3-pin-label">' + esc(a.pin || '') + '</span>' +
        '</div>';
    });

    rootEl.innerHTML =
      '<div class="d3-scene">' +
        '<canvas class="d3-canvas" aria-hidden="true"></canvas>' +
        '<div class="d3-fallback" aria-hidden="true"></div>' +
        '<div class="d3-pins">' + pinsHTML + '</div>' +
        '<svg class="d3-orbit" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
          '<defs><path id="d3-orbit-path" d=""/></defs>' +
          '<g id="d3-orbit-g"><text class="day-orbit-text"><textPath id="d3-orbit-tp" href="#d3-orbit-path" startOffset="50%" text-anchor="middle"></textPath></text></g>' +
        '</svg>' +
      '</div>' +
      '<div class="d2-cards d3-cards">' + cardsHTML + ghostsHTML + '</div>' +
      '<div class="d2-acts d3-acts">' + actsHTML + '</div>' +
      '<p class="d3-credit">Map: Esri World Imagery \u2014 Esri, Maxar, Earthstar Geographics, and the GIS User Community</p>';

    sceneEl = rootEl.querySelector('.d3-scene');
    canvasEl = rootEl.querySelector('.d3-canvas');
    pinsEl = rootEl.querySelector('.d3-pins');
    fallbackEl = rootEl.querySelector('.d3-fallback');
    orbitEl = rootEl.querySelector('.d3-orbit');
    orbitPath = rootEl.querySelector('#d3-orbit-path');
    orbitG = rootEl.querySelector('#d3-orbit-g');
    orbitTp = rootEl.querySelector('#d3-orbit-tp');

    var cels = rootEl.querySelectorAll('.d3-card');
    for (var i = 0; i < cels.length; i++) cardEls[i].el = cels[i];
    var gels = rootEl.querySelectorAll('.d3-ghost');
    for (i = 0; i < gels.length; i++) ghostEls.push({ el: gels[i], def: GHOSTS[i], vis: null });
    var aels = rootEl.querySelectorAll('.d3-act');
    for (i = 0; i < aels.length; i++) {
      var el = aels[i];
      actEls[i].el = el;
      actEls[i].words = Array.prototype.slice.call(el.querySelectorAll('.wd-i'));
      actEls[i].kicker = el.querySelector('.d2-kicker');
      actEls[i].body = el.querySelector('.d2-body');
    }
    var pels = rootEl.querySelectorAll('.d3-pin');
    for (i = 0; i < pels.length; i++) pinEls.push({ el: pels[i], vis: null, on: false });

    rootEl.style.opacity = '0';
    rootEl.style.visibility = 'hidden';

    var orbit = String(city.orbit || 'Ahlan \u2726 Cairo \u2726 ');
    if (orbitTp) orbitTp.textContent = new Array(9).join(orbit);

    mountedIdx = idx;
    lastGeo = '';
    lastMetGeo = '';
    activeAct = -1;

    initThree();
  }

  // ============================================================
  //  UPDATE (called every frame by app.js)
  // ============================================================
  function update(f, vis, W, H, R, cx, cy, time, reduced) {
    if (mountedIdx < 0 || !total) return;
    f = clamp(f, 0, total);

    if (vis <= 0.001) {
      if (rootEl && rootEl.style.visibility !== 'hidden') {
        rootEl.style.opacity = '0';
        rootEl.style.visibility = 'hidden';
      }
      return;
    }
    rootEl.style.visibility = 'visible';
    rootEl.style.opacity = vis.toFixed(3);

    // pair metrics only change with the window, not while the globe grows
    var metGeo = W + '|' + H + '|' + cx.toFixed(1);
    if (metGeo !== lastMetGeo) {
      lastMetGeo = metGeo;
      met = metrics(W, H, cx);
      for (var c = 0; c < cardEls.length; c++) {
        cardEls[c].el.style.width = met.cw.toFixed(1) + 'px';
        cardEls[c].el.style.height = met.ch.toFixed(1) + 'px';
      }
      for (c = 0; c < actEls.length; c++) actEls[c].el.style.width = met.tw.toFixed(1) + 'px';
      for (var gi = 0; gi < ghostEls.length; gi++) {
        var g = ghostEls[gi], gd = g.def;
        g.el.style.width = met.cw.toFixed(1) + 'px';
        g.el.style.height = met.ch.toFixed(1) + 'px';
        g.el.style.left = (met.farX(gd.side) + gd.dx * W).toFixed(1) + 'px';
        g.el.style.top = (met.farY + gd.dy * H).toFixed(1) + 'px';
        g.el.style.filter = 'blur(' + gd.bl.toFixed(2) + 'px)';
      }
    }
    if (!met) return;

    // orbit text on the globe face + its circle (follows the globe radius)
    var geo = W + '|' + H + '|' + R.toFixed(1) + '|' + cy.toFixed(1);
    if (geo !== lastGeo) {
      lastGeo = geo;
      var ro = R * 0.88;
      if (orbitEl) {
        orbitEl.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
        orbitEl.style.fontSize = Math.max(14, Math.min(28, R * 0.028)).toFixed(1) + 'px';
      }
      if (orbitPath) {
        orbitPath.setAttribute('d', 'M ' + cx + ' ' + (cy - ro) + ' A ' + ro + ' ' + ro + ' 0 1 1 ' + cx + ' ' + (cy + ro) + ' A ' + ro + ' ' + ro + ' 0 1 1 ' + cx + ' ' + (cy - ro));
      }
      if (fallbackEl && sceneEl && sceneEl.classList.contains('is-fallback')) {
        fallbackEl.style.left = (cx - R).toFixed(1) + 'px';
        fallbackEl.style.top = (cy - R).toFixed(1) + 'px';
        fallbackEl.style.width = (R * 2).toFixed(1) + 'px';
        fallbackEl.style.height = (R * 2).toFixed(1) + 'px';
      }
    }
    if (orbitG) {
      var ang = (reduced ? 0 : time * 1.6) + f * 18;
      orbitG.setAttribute('transform', 'rotate(' + ang.toFixed(2) + ' ' + cx + ' ' + cy + ')');
    }

    // ---- ghost cards (empty, blurred, far lanes) ----
    for (gi = 0; gi < ghostEls.length; gi++) {
      g = ghostEls[gi]; gd = g.def;
      if (g.vis !== true) { g.vis = true; g.el.style.visibility = 'visible'; }
      var bob = reduced ? 0 : Math.sin(time * 0.35 + gi * 1.7) * 4;
      g.el.style.opacity = (gd.op * vis).toFixed(3);
      g.el.style.transform = 'translate(-50%,-50%) translateY(' + bob.toFixed(1) + 'px) rotate(' + gd.rot + 'deg) scale(' + gd.sc.toFixed(3) + ')';
    }

    // ---- real cards ----
    // Card k meets its text at the front at f = k + 0.5.
    // Before that it rises from below the screen; after that it drifts back
    // into its far lane, turns blurred and lines up in the distance.
    for (var k = 0; k < cardEls.length; k++) {
      var C = cardEls[k];
      var side = C.side;
      var d = (k + 0.5) - f;
      var x, y, scale, alphaC, blur, zI;
      if (d > 0) {
        if (d >= RISE) {
          if (C.vis !== false) { C.vis = false; C.el.style.visibility = 'hidden'; C.el.style.opacity = '0'; }
          continue;
        }
        // rising from below: jumps up into its slot as the beat arrives
        var pr = 1 - d / RISE;                // 0 = just below the screen, 1 = at the slot
        var e = 1 - Math.pow(1 - pr, 2.6);    // ease-out: rises fast, then settles
        x = met.cardX(side);
        y = met.startY + (met.cardY - met.startY) * e;
        scale = 0.86 + 0.14 * e;
        alphaC = ss(0.02, 0.45, pr);
        blur = (1 - e) * 2.4;
        zI = Math.round(400 + 1600 * pr);
      } else {
        // finished: drifts back into its side lane, turns slightly blurred and faint
        var a = -d;
        var tc = 1 + 1.6 * Math.sqrt(a);
        var fx = met.farX(side);
        var xs = met.cardX(side);
        x = fx + (xs - fx) / tc;
        y = met.farY + (met.cardY - met.farY) / tc;
        scale = 1 / tc;
        alphaC = (1 - 0.62 * ss(0.06, 0.55, a)) * (1 - 0.26 * ss(1.2, 8.0, a));
        var bs = clamp(0.25 + 0.62 * ss(0.1, 1.3, a), 0, 1.35);
        blur = bs * tc;
        zI = Math.max(1, Math.round(4000 / tc));
      }
      alphaC *= vis;
      if (alphaC <= 0.004) {
        if (C.vis !== false) { C.vis = false; C.el.style.visibility = 'hidden'; C.el.style.opacity = '0'; }
        continue;
      }
      if (C.vis !== true) { C.vis = true; C.el.style.visibility = 'visible'; }
      C.el.style.left = x.toFixed(1) + 'px';
      C.el.style.top = y.toFixed(1) + 'px';
      C.el.style.opacity = alphaC.toFixed(3);
      C.el.style.transform = 'translate(-50%,-50%) scale(' + scale.toFixed(3) + ')';
      C.el.style.zIndex = String(zI);
      C.el.style.filter = blur > 0.05 ? 'blur(' + blur.toFixed(2) + 'px)' : 'none';
    }

    // ---- text: waits in the centre distance, flies to its side, passes through ----
    for (k = 0; k < actEls.length; k++) {
      var Ae = actEls[k];
      var el = Ae.el;
      var t = 2 * (k + 1 - f);
      var alphaA = ss(2.62, 1.55, t) * ss(0.34, 0.78, t) * vis;
      if (t <= 0.3 || alphaA <= 0.002) {
        if (Ae.vis !== false) { Ae.vis = false; el.style.visibility = 'hidden'; el.setAttribute('aria-hidden', 'true'); }
        continue;
      }
      if (Ae.vis !== true) { Ae.vis = true; el.style.visibility = 'visible'; el.setAttribute('aria-hidden', 'false'); }
      var sT = 1 / t;
      var slotX = met.textX(Ae.side);          // Ae.side is the CARD side; text sits opposite
      var tx = cx + (slotX - cx) * sT;
      var ty = met.vpy + (met.textY - met.vpy) * sT;
      el.style.left = tx.toFixed(1) + 'px';
      el.style.top = ty.toFixed(1) + 'px';
      el.style.opacity = alphaA.toFixed(3);
      el.style.transform = 'translate(-50%,-50%) scale(' + sT.toFixed(3) + ')';
      el.style.zIndex = String(Math.round(2000 + 1000 / t));

      // words rise in one by one as the text approaches
      var p = ss(2.15, 1.70, t);
      var n = Ae.n || 1;
      for (var j = 0; j < Ae.words.length; j++) {
        var w0 = (j / n) * 0.55;
        var rin = ss(w0, w0 + 0.45, p);
        var yw = (1 - rin) * 112;
        var w = Ae.words[j];
        var cur = 'translate3d(0,' + yw.toFixed(2) + '%,0)';
        if (cur !== w._t) { w.style.transform = cur; w._t = cur; }
      }
      if (Ae.kicker) Ae.kicker.style.opacity = ss(2.25, 1.80, t).toFixed(3);
      if (Ae.body) Ae.body.style.opacity = ss(2.00, 1.55, t).toFixed(3);
    }

    // ---- step + cue ----
    var act = Math.min(total - 1, Math.max(0, Math.floor(f)));
    if (act !== activeAct) {
      activeAct = act;
      if (stepEl) {
        var tag = actEls[act] && actEls[act].tag ? ' \u2726 ' + actEls[act].tag.toUpperCase() : '';
        stepEl.textContent = pad2(act + 1) + ' / ' + pad2(total) + tag;
      }
    }
    if (cueEl) {
      var nearEnd = 1 - ss(total - 0.35, total - 0.05, f);
      cueEl.style.opacity = (0.3 + 0.7 * nearEnd).toFixed(3);
    }

    // ---- Cairo globe + landmark pins ----
    drawGlobe(f, time, reduced, W, H, R, cx, cy, act);
  }

  return {
    has: has,
    mount: mount,
    update: update,
    count: function () { return actEls.length; },
    reset: function () { mountedIdx = -1; }
  };
})();
