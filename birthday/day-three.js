/* Day 03 (Cairo) and Day 04 (Antakya): portrait photo cards over a zoomed
   satellite-map globe. The map frame comes from `map` on the city entry.
   - The day globe is a three.js sphere that works like a round window over a
     city map. At each stop the view sits about 1.5 km wide over the landmark
     (assets/textures/<tex>_pinNN.jpg, house-level detail). To go to the next
     stop the view lifts out to the city overview (<tex>_overview_6k/sm.jpg),
     glides across, and settles into the next stop. Near stops slide across.
   - Landmark pins sit on their real map point and move with the map. The
     active pin sits at the same spot on the dome for every stop.
   - Each slide docks at f = k + 1. The card rides in from the side the globe
     roll starts from (near the globe's edge, out of view), carried by the roll,
     and settles at the front. A finished card drifts back into the distance
     and softens.
   - The text is a fixed object in the sky. It never moves with the roll.
     Day 03/04: as the globe turns, a curved horizon (the same curve as the
     globe's edge) sinks across the text slot, so the words rise like a
     sunrise. Day 05 (textReveal: "approach"): the text is like the moon. It
     stays at its fixed spot, and as the globe turns toward it, it comes
     nearer: tiny and far at first, then bigger and bigger until it is full
     size at the dock. After the dock it keeps growing as we pass it, then it
     is gone behind us. The start (f = 0) is blank: no text, only the globe and
     the empty ghost cards.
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

  // Map frame per city: `map: { lat, lon, half, tex }` on the city entry. The
  // overview image is a square in degrees (2*half x 2*half) around (lat, lon);
  // each stop has one 0.032 deg x 0.032 deg near image. Missing map -> Cairo.
  var MAP_FALLBACK = { lat: 30.0459, lon: 31.2087, half: 0.17, tex: 'cairo' };
  var NEAR_HALF = 0.016;                     // per-stop image half-size in degrees (2048 px)
  var M = null;                              // active map frame (set in mount)
  var texKey = '';                           // texture set currently loaded
  function makeMap(cfg) {
    var c = cfg || MAP_FALLBACK;
    var mLat = 110574, mLon = 111320 * Math.cos((Number(c.lat) || 0) * Math.PI / 180);
    var overHalf = Number(c.half) || 0.17;
    var nearSX = 2 * NEAR_HALF * mLon, nearSY = 2 * NEAR_HALF * mLat;
    var inner = nearSX * 0.465;              // safe inner half-width (metres) of a near image
    return {
      lat: Number(c.lat) || 0, lon: Number(c.lon) || 0, mLat: mLat, mLon: mLon,
      overSX: 2 * overHalf * mLon, overSY: 2 * overHalf * mLat,
      nearSX: nearSX, nearSY: nearSY, inner: inner, panMax: inner * 0.8,
      tex: String(c.tex || 'cairo')
    };
  }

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

  var mountedIdx = -1;
  var rootEl, stepEl, cueEl;
  var sceneEl = null, canvasEl = null, pinsEl = null, orbitEl = null, orbitPath = null, orbitG = null, orbitTp = null, fallbackEl = null;
  var cardEls = [], ghostEls = [], actEls = [], pinEls = [], pinMap = [], entrySides = [];
  var total = 0, maxStep = 0;
  var lastGeo = '', lastMetGeo = '', activeAct = -1, met = null;

  // three.js state
  var renderer = null, scene3 = null, camera3 = null, globe = null, globeMat = null, starMat3 = null;
  var texLoader = null, aniso3 = 4, blankTex = null;
  var overTex = null, overState = 0;
  var nearTex = [];               // per stop: { tex, s }  s: 0 none, 1 loading, 2 ready, 3 failed
  var D3 = 4, aF = 0.6, starTick = 0, scaleF = 700;
  var initTried = false;
  var _v = null, _p = null, _sz = null;
  var uF = null, uE = null, uN = null;
  var geoKey = '', kVis = 0.9;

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
      m.enterY = H * 0.56;              // start height near the globe's side edge
      m.arc = H * 0.018;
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
      m.enterY = H * 0.50;
      m.arc = H * 0.012;
    }
    return m;
  }

  // ============================================================
  //  SHADERS (zoomable Cairo map window on the globe + glow + stars)
  // ============================================================
  var MAP_VERT = [
    'varying vec3 vW;',
    'void main() {',
    '  vec4 wp = modelMatrix * vec4(position, 1.0);',
    '  vW = wp.xyz;',
    '  gl_Position = projectionMatrix * viewMatrix * wp;',
    '}'
  ].join('\n');

  // The sphere works like a lens over a flat map (gnomonic view around the focus
  // point uF): q = uRg * tangent offsets. Map position M = uAnchor + q is looked
  // up in the overview image and in one or two near images, then lit and wrapped
  // in a soft blue atmosphere so the round globe look stays.
  var MAP_FRAG = [
    'uniform sampler2D overMap;',
    'uniform sampler2D nearA;',
    'uniform sampler2D nearB;',
    'uniform vec3 uF;',
    'uniform vec3 uE;',
    'uniform vec3 uN;',
    'uniform vec2 uAnchor;',
    'uniform float uRg;',
    'uniform vec4 uOver;',
    'uniform vec4 uNearA;',
    'uniform vec4 uNearB;',
    'uniform vec3 uW;',
    'uniform vec3 sunDir;',
    'varying vec3 vW;',
    'vec4 pick(sampler2D t, vec4 cs, vec2 M, float wt) {',
    '  vec2 uv = (M - cs.xy) / cs.zw + 0.5;',
    '  vec2 e0 = smoothstep(vec2(0.0), vec2(0.04), uv);',
    '  vec2 e1 = vec2(1.0) - smoothstep(vec2(0.96), vec2(1.0), uv);',
    '  vec2 e = e0 * e1;',
    '  return vec4(texture2D(t, clamp(uv, 0.0, 1.0)).rgb, e.x * e.y * wt);',
    '}',
    'void main() {',
    '  vec3 w = normalize(vW);',
    '  float d = dot(w, uF);',
    '  vec2 q = uRg * vec2(dot(w, uE), dot(w, uN)) / max(d, 0.06);',
    '  vec2 M = uAnchor + q;',
    '  vec4 o = pick(overMap, uOver, M, uW.x);',
    '  vec4 a = pick(nearA, uNearA, M, uW.y);',
    '  vec4 b = pick(nearB, uNearB, M, uW.z);',
    '  vec3 acc = o.rgb * o.a + a.rgb * a.a + b.rgb * b.a;',
    '  float wa = o.a + a.a + b.a;',
    '  vec3 base = vec3(0.07, 0.13, 0.24);',
    '  vec3 mapC = mix(base, acc / max(wa, 0.0001), clamp(wa, 0.0, 1.0));',
    '  vec3 N = w;',
    '  vec3 V = normalize(cameraPosition - vW);',
    '  vec3 L = normalize(sunDir);',
    '  float ndl = dot(N, L);',
    '  float lit = smoothstep(-0.34, 0.42, ndl);',
    '  vec3 tint = mix(vec3(1.0, 0.74, 0.54), vec3(1.0, 0.97, 0.93), smoothstep(-0.10, 0.55, ndl));',
    '  vec3 col = mapC * tint * (0.34 + 0.84 * lit);',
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

  function prepTex(tex) {
    tex.anisotropy = aniso3;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    return tex;
  }

  var overReq = 0;
  function ensureOver() {
    if (overState !== 0 || !texLoader || !M) return;
    overState = 1;
    var req = ++overReq, tk = M.tex;
    var big = !!(renderer && renderer.capabilities.isWebGL2 && renderer.capabilities.maxTextureSize >= 6144);
    var url = BASE + 'assets/textures/' + tk + (big ? '_overview_6k.jpg' : '_overview_sm.jpg') + '?v=29';
    texLoader.load(url, function (tex) {
      if (req !== overReq || !M || M.tex !== tk) return;
      overTex = prepTex(tex);
      overState = 2;
    }, undefined, function () { if (req === overReq) overState = 3; });
  }

  function ensureNear(k) {
    if (k < 0 || k >= total || !texLoader || !M) return;
    var n = nearTex[k];
    if (!n) n = nearTex[k] = { tex: null, s: 0 };
    if (n.s !== 0) return;
    var tk = M.tex;
    n.s = 1;
    texLoader.load(BASE + 'assets/textures/' + tk + '_pin' + pad2(k + 1) + '.jpg?v=29', function (tex) {
      if (!M || M.tex !== tk) return;
      n.tex = prepTex(tex);
      n.s = 2;
    }, undefined, function () { n.s = 3; });
  }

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

    blankTex = new THREE.DataTexture(new Uint8Array([10, 20, 40, 255]), 1, 1, THREE.RGBAFormat);
    blankTex.needsUpdate = true;
    globeMat = new THREE.ShaderMaterial({
      uniforms: {
        overMap: { value: blankTex },
        nearA: { value: blankTex },
        nearB: { value: blankTex },
        uF: { value: new THREE.Vector3(0, 0.56, 0.83) },
        uE: { value: new THREE.Vector3(1, 0, 0) },
        uN: { value: new THREE.Vector3(0, 0.83, -0.56) },
        uAnchor: { value: new THREE.Vector2(0, 0) },
        uRg: { value: 1500 },
        uOver: { value: new THREE.Vector4(0, 0, M ? M.overSX : 0, M ? M.overSY : 0) },
        uNearA: { value: new THREE.Vector4(0, 0, M ? M.nearSX : 0, M ? M.nearSY : 0) },
        uNearB: { value: new THREE.Vector4(0, 0, M ? M.nearSX : 0, M ? M.nearSY : 0) },
        uW: { value: new THREE.Vector3(0, 0, 0) },
        sunDir: { value: sunDir }
      },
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

    aniso3 = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    texLoader = new THREE.TextureLoader();
    ensureOver();
    ensureNear(0);
    ensureNear(1);

    _v = new THREE.Vector3();
    _p = new THREE.Vector3();
    _sz = new THREE.Vector2();
    uF = new THREE.Vector3();
    uE = new THREE.Vector3();
    uN = new THREE.Vector3();
    starTick = renderer.capabilities.maxTextureSize || 4096;
  }

  // Camera + framing: same as app.js's day globe (sphere centre below the screen,
  // top cap at mid-screen, round horizon). The focus point is the spot on the dome
  // 0.87 R above the globe centre; every stop is shown there.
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
    var target = 0.87, lo = 0, hi = 1.35;
    for (var it = 0; it < 26; it++) {
      var mid = (lo + hi) / 2;
      var off = Math.sqrt(D3 * D3 - 1) * Math.sin(mid) / (D3 - Math.cos(mid));
      if (off < target) lo = mid; else hi = mid;
    }
    aF = (lo + hi) / 2;
    uF.set(0, Math.sin(aF), Math.cos(aF));
    uE.set(1, 0, 0);
    uN.set(0, Math.cos(aF), -Math.sin(aF));
    // screen pixels per radian of ground at the focus point
    scaleF = fy * Math.sin(aF) / (D3 - Math.cos(aF));
    if (starMat3) starMat3.uniforms.uDpr.value = dpr;

    // how far (in uRg units) the visible globe area reaches from the focus point
    var gk = W + '|' + H + '|' + Math.round(R) + '|' + Math.round(cy);
    if (gk !== geoKey) {
      geoKey = gk;
      var maxT = 0, o = camera3.position, oo = o.dot(o) - 1;
      var pts = [], n, j, px, py, b, disc, t, dep, tn;
      for (j = 0; j <= 16; j++) pts.push([W * j / 16, H]);
      for (j = 0; j <= 14; j++) {
        py = H * (0.35 + 0.65 * j / 14);
        pts.push([0, py]); pts.push([W, py]);
      }
      for (n = 0; n < pts.length; n++) {
        px = pts[n][0]; py = pts[n][1];
        _v.set((px / W) * 2 - 1, 1 - (py / H) * 2, 0.5).unproject(camera3).sub(o);
        if (_v.lengthSq() < 1e-9) continue;
        _v.normalize();
        b = o.dot(_v);
        disc = b * b - oo;
        if (disc <= 0) continue;
        t = -b - Math.sqrt(disc);
        if (t <= 0) continue;
        _p.copy(_v).multiplyScalar(t).add(o);
        dep = D3 * _p.z - 1.0;
        if (dep <= 0.002) continue;
        tn = Math.sqrt(Math.pow(_p.dot(uE), 2) + Math.pow(_p.dot(uN), 2)) / Math.max(_p.dot(uF), 0.02);
        if (tn > maxT) maxT = tn;
      }
      kVis = clamp(maxT, 0.35, 2.4);
    }
  }

  function drawGlobe(f, time, reduced, W, H, R, cx, cy, actIdx) {
    if (!renderer || !M) return;
    layoutThree(W, H, R, cx, cy);

    // at the beats the view is ~1.5 km wide on a laptop screen; wider screens zoom out a
    // little so the same map pixels stay sharp, always inside one near image
    var RgNear = clamp(scaleF / 0.46, 600, 1400 / kVis);
    var n = pinMap.length;
    ensureNear(actIdx);
    ensureNear(actIdx + 1);
    if (actIdx > 0) ensureNear(actIdx - 1);

    var tt = f - 1;                        // stop k sits at tt = k (f = k + 1)
    var iA = Math.floor(tt);
    var ax, ay, rg, overW = 0, wA = 0, wB = 0, ia = -1, ib = -1, nearWa = 0, nearWb = 0;
    if (!n) return;
    if (iA < 0) {
      ax = pinMap[0].x; ay = pinMap[0].y; rg = RgNear; ia = 0; nearWa = 1;
    } else if (iA >= n - 1) {
      ax = pinMap[n - 1].x; ay = pinMap[n - 1].y; rg = RgNear; ia = n - 1; nearWa = 1;
    } else {
      var A = pinMap[iA], B = pinMap[iA + 1];
      var u = tt - iA;
      var s = clamp((u - 0.22) / 0.66, 0, 1);
      var dx = B.x - A.x, dy = B.y - A.y;
      var d = Math.sqrt(dx * dx + dy * dy);
      var su = ss(0, 1, s);
      ax = A.x + dx * su; ay = A.y + dy * su;
      if (s <= 0) {
        ia = iA; nearWa = 1; rg = RgNear;
      } else if (s >= 1) {
        ia = iA + 1; nearWa = 1; rg = RgNear;
      } else if (d <= M.panMax) {
        // close stops: slide across, dipping a little closer so both images cover the view
        var Rpan = clamp((M.inner - d / 2) / kVis, 0.5 * RgNear, RgNear);
        var buf = Math.min(ss(0, 0.35, s), ss(1, 0.65, s));
        rg = RgNear - (RgNear - Rpan) * buf;
        ia = iA; ib = iA + 1;
        nearWa = 1 - su; nearWb = su;
      } else {
        // far stop: lift out to the city overview (same altitude for every flight, so the
        // overview stays sharp and a longer trip simply travels further), glide across,
        // then settle into the next stop's image
        var RgFly = Math.max(RgNear, (maxStep / 2 + 420) / kVis);
        var bell = Math.min(ss(0.06, 0.46, s), ss(0.94, 0.54, s));
        rg = RgNear + (RgFly - RgNear) * bell;
        overW = Math.min(ss(0, 0.09, s), ss(1, 0.91, s));
        if (s < 0.5) { ia = iA; nearWa = 1 - overW; } else { ia = iA + 1; nearWa = 1 - overW; }
      }
    }
    wA = nearWa; wB = nearWb;

    // gentle idle drift so the surface never looks frozen
    if (!reduced) { ax += Math.sin(time * 0.11) * 9; ay += Math.cos(time * 0.083) * 6; }

    // textures that are not ready yet give their weight to the overview (or fade out)
    var ta = (ia >= 0 && nearTex[ia] && nearTex[ia].tex) ? nearTex[ia].tex : null;
    var tb = (ib >= 0 && nearTex[ib] && nearTex[ib].tex) ? nearTex[ib].tex : null;
    if (!ta && wA > 0) { overW += wA; wA = 0; ia = -1; }
    if (!tb && wB > 0) { overW += wB; wB = 0; ib = -1; }
    if (!overTex) {
      overW = 0;
      var sum = wA + wB;
      if (sum > 0) { wA /= sum; wB /= sum; }
    }
    if (overState === 0) ensureOver();

    var U = globeMat.uniforms;
    U.uAnchor.value.set(ax, ay);
    U.uRg.value = rg;
    U.uF.value.copy(uF); U.uE.value.copy(uE); U.uN.value.copy(uN);
    U.uOver.value.set(0, 0, M.overSX, M.overSY);
    if (ta) { U.nearA.value = ta; U.uNearA.value.set(pinMap[ia].x, pinMap[ia].y, M.nearSX, M.nearSY); } else { U.nearA.value = blankTex; }
    if (tb) { U.nearB.value = tb; U.uNearB.value.set(pinMap[ib].x, pinMap[ib].y, M.nearSX, M.nearSY); } else { U.nearB.value = blankTex; }
    U.overMap.value = overTex || blankTex;
    U.uW.value.set(overW, wA, wB);

    // pins: map point -> unit sphere near the focus -> screen
    for (var i = 0; i < pinEls.length; i++) {
      var P = pinMap[i], pe = pinEls[i];
      if (!P) continue;
      var qx = P.x - ax, qy = P.y - ay;
      _v.set(
        uF.x + (qx * uE.x + qy * uN.x) / rg,
        uF.y + (qx * uE.y + qy * uN.y) / rg,
        uF.z + (qx * uE.z + qy * uN.z) / rg
      ).normalize();
      var facing = D3 * _v.z - 1.0;
      if (facing <= 0.003) {
        if (pe.vis !== false) { pe.vis = false; pe.el.style.opacity = '0'; }
        if (pe.on) { pe.on = false; pe.el.classList.remove('is-active'); }
        continue;
      }
      _p.copy(_v).project(camera3);
      var sx = (_p.x * 0.5 + 0.5) * W, sy = (-_p.y * 0.5 + 0.5) * H;
      pe.el.style.transform = 'translate3d(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px,0)';
      var on = (i === actIdx);
      pe.el.style.opacity = (ss(0.0, 0.14, facing) * (on ? 1 : 0.6)).toFixed(3);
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
    M = makeMap(city.map);
    M.approach = city.textReveal === 'approach';   // Day 05 moon-style text
    var cardsHTML = '', ghostsHTML = '', actsHTML = '', pinsHTML = '';
    cardEls = []; ghostEls = []; actEls = []; pinEls = []; pinMap = [];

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
      // Small header line only on the first slide; the other slides carry text alone.
      var kick = (k === 0 && a.tag) ? '<p class="d2-kicker">' + esc(a.tag) + '</p>' : '';
      actsHTML +=
        '<div class="d2-act d3-act" data-act="' + k + '" data-side="' + (-side) + '">' +
          kick +
          '<h2 class="d2-title">' + lines + '</h2>' +
          '<p class="d2-body">' + esc(a.body || '') + '</p>' +
        '</div>';
      actEls.push({ tag: a.tag || '', n: words.length, side: side, el: null, words: [] });

      // landmark pin: real map point (metres east/north of the Cairo centre)
      var at = (a.at && a.at.length === 2) ? a.at : [city.lat, city.lon];
      pinMap.push({
        x: (Number(at[1]) - M.lon) * M.mLon,
        y: (Number(at[0]) - M.lat) * M.mLat
      });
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

    maxStep = 0;
    for (i = 1; i < pinMap.length; i++) {
      var sdx = pinMap[i].x - pinMap[i - 1].x, sdy = pinMap[i].y - pinMap[i - 1].y;
      maxStep = Math.max(maxStep, Math.sqrt(sdx * sdx + sdy * sdy));
    }

    // Entry side per slide: the side the globe roll starts from (+1 = the card
    // and text come in from the right, -1 = from the left). It follows the real
    // direction of the hop; mostly north/south hops use the card's own lane.
    entrySides = [];
    for (i = 0; i < pinMap.length; i++) {
      var ex = (i === 0) ? pinMap[0].x : (pinMap[i].x - pinMap[i - 1].x);
      var ey = (i === 0) ? pinMap[0].y : (pinMap[i].y - pinMap[i - 1].y);
      var lane = (i % 2 === 0) ? -1 : 1;
      var ed = Math.sqrt(ex * ex + ey * ey);
      entrySides[i] = (ed > 60 && Math.abs(ex) >= ed * 0.35) ? (ex > 0 ? 1 : -1) : lane;
    }

    rootEl.style.opacity = '0';
    rootEl.style.visibility = 'hidden';
    rootEl.style.setProperty('--d3-fallback', 'url("' + BASE + 'assets/textures/' + M.tex + '_overview_sm.jpg?v=29")');

    var orbit = String(city.orbit || 'Ahlan \u2726 Cairo \u2726 ');
    if (orbitTp) orbitTp.textContent = new Array(9).join(orbit);

    mountedIdx = idx;
    lastGeo = '';
    lastMetGeo = '';
    activeAct = -1;
    if (M.tex !== texKey) {
      texKey = M.tex;
      for (var ti = 0; ti < nearTex.length; ti++) {
        if (nearTex[ti] && nearTex[ti].tex && nearTex[ti].tex.dispose) nearTex[ti].tex.dispose();
      }
      if (overTex && overTex.dispose) overTex.dispose();
      overTex = null;
      overState = 0;
    }
    nearTex = [];

    initThree();
    if (texLoader) { ensureOver(); ensureNear(0); ensureNear(1); }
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
      for (c = 0; c < actEls.length; c++) actEls[c].h = actEls[c].el.offsetHeight || 150;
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
    // Card k docks at the front at f = k + 1 (u = f - k: 0..1 arrival, > 1 done).
    // It rides in from the side the globe roll starts from, out of view near
    // the globe's edge, and grows into its slot. A finished card drifts back
    // into its far lane, turns blurred and lines up in the distance.
    for (var k = 0; k < cardEls.length; k++) {
      var C = cardEls[k];
      var side = C.side;
      var u = f - k;
      if (u <= 0.001) {
        if (C.vis !== false) { C.vis = false; C.el.style.visibility = 'hidden'; C.el.style.opacity = '0'; }
        continue;
      }
      var x, y, scale, alphaC, blur, zI, rot = 0;
      if (u <= 1) {
        // arriving with the roll: sideways from the entry edge into the slot
        var es = entrySides[k] || side;
        var p = ss(0.08, 0.92, u);
        var startX = cx + es * (W / 2 + met.cw * 0.86);
        var startY = met.enterY;
        x = startX + (met.cardX(side) - startX) * p;
        y = startY + (met.cardY - startY) * p - Math.sin(p * Math.PI) * met.arc;
        scale = 0.60 + 0.40 * p;
        rot = es * 5 * (1 - p);
        alphaC = ss(0.02, 0.22, p);
        blur = (1 - p) * 2.6;
        zI = Math.round(300 + 1800 * p);
      } else {
        // finished: drifts back into its side lane, turns slightly blurred and faint
        var a = u - 1;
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
      C.el.style.transform = 'translate(-50%,-50%) scale(' + scale.toFixed(3) + ')' + (Math.abs(rot) > 0.02 ? ' rotate(' + rot.toFixed(2) + 'deg)' : '');
      C.el.style.zIndex = String(zI);
      C.el.style.filter = blur > 0.05 ? 'blur(' + blur.toFixed(2) + 'px)' : 'none';
    }

    // ---- text: a fixed object in the sky. It never rides the roll: its place
    // on screen stays still.
    // Day 05 (M.approach): like the moon. The text stays at its spot and the
    // globe turns toward it: it comes from far away (tiny), grows as we get
    // closer, is full size at the dock, then keeps growing as we pass it and
    // goes behind us (fades out).
    // Day 03/04: a curved horizon sinks across the text slot, so the words
    // come into view from behind the horizon and rise like a sunrise.
    for (k = 0; k < actEls.length; k++) {
      var Ae = actEls[k];
      var el = Ae.el;
      var ua = f - k;                       // docks at ua = 1
      if (ua <= 0.001) {
        if (Ae.vis !== false) { Ae.vis = false; el.style.visibility = 'hidden'; el.setAttribute('aria-hidden', 'true'); }
        continue;
      }
      var ta = Math.max(0, ua - 1);
      if (M.approach) {
        var sM = clamp((Math.min(1, ua) - 0.22) / 0.66, 0, 1);   // roll clock
        var pM = ss(0, 1, sM);
        var scM, alM;
        if (ta <= 0) {
          scM = 1 / (1 + 8 * (1 - pM));                        // far (1/9) -> full (1)
          alM = 0.18 + 0.82 * ss(0, 0.55, sM);
        } else {
          var pa = clamp(ta / 0.55, 0, 1);
          scM = 1 + 1.9 * pa * pa;                             // in your face, then behind
          alM = 1 - ss(0.10, 0.52, ta);
        }
        alM *= vis;
        if (alM <= 0.003 || ta >= 0.52) {
          if (Ae.vis !== false) { Ae.vis = false; el.style.visibility = 'hidden'; el.setAttribute('aria-hidden', 'true'); }
          continue;
        }
        if (Ae.vis !== true) {
          Ae.vis = true;
          el.style.visibility = 'visible';
          el.setAttribute('aria-hidden', 'false');
        }
        if (Ae.maskOn) {
          Ae.maskOn = false; Ae._m = '';
          el.style.webkitMaskImage = 'none'; el.style.maskImage = 'none';
        }
        el.style.left = met.textX(Ae.side).toFixed(1) + 'px';
        el.style.top = met.textY.toFixed(1) + 'px';
        el.style.opacity = alM.toFixed(3);
        el.style.transform = 'translate(-50%,-50%) scale(' + scM.toFixed(4) + ')';
        el.style.zIndex = '2000';
        el.style.filter = 'none';
        continue;
      }
      var alphaA = (1 - ss(0.04, 0.34, ta)) * vis;
      // the roll clock of the map glide: s = 0..1 while the globe turns to this stop
      var sT = clamp((Math.min(1, ua) - 0.22) / 0.66, 0, 1);
      var rise = ss(0, 1, sT);              // 0 hidden behind the horizon, 1 fully up
      if (alphaA <= 0.002 || ta >= 0.34) {
        if (Ae.vis !== false) { Ae.vis = false; el.style.visibility = 'hidden'; el.setAttribute('aria-hidden', 'true'); }
        continue;
      }
      if (Ae.vis !== true) {
        Ae.vis = true;
        if (!Ae.h) Ae.h = el.offsetHeight || 150;
        el.style.visibility = 'visible';
        el.setAttribute('aria-hidden', 'false');
      }
      var slotX = met.textX(Ae.side);          // Ae.side is the CARD side; text sits opposite
      el.style.left = slotX.toFixed(1) + 'px';
      el.style.top = met.textY.toFixed(1) + 'px';
      el.style.opacity = alphaA.toFixed(3);
      el.style.transform = 'translate(-50%,-50%)';
      el.style.zIndex = '2000';
      el.style.filter = 'none';
      // horizon mask: clear below the arc (behind the globe), black above it (in view)
      if (rise >= 0.999) {
        if (Ae.maskOn) {
          Ae.maskOn = false; Ae._m = '';
          el.style.webkitMaskImage = 'none'; el.style.maskImage = 'none';
        }
      } else {
        var hh = Ae.h || 150;
        var Rc = Math.max(160, R);           // same curve as the globe's edge
        var pad = 18 + (met.tw * 0.5) * (met.tw * 0.5) / (2 * Rc);
        var topT = met.textY - hh / 2, botT = met.textY + hh / 2;
        var hz = (topT - pad) + ((botT + pad) - (topT - pad)) * rise;  // horizon apex y on screen
        var gx = cx - (slotX - met.tw / 2);
        var gy = (hz + Rc) - topT;           // circle centre below the arc
        var m = 'radial-gradient(circle ' + Rc.toFixed(1) + 'px at ' + gx.toFixed(1) + 'px ' + gy.toFixed(1) + 'px,' +
          ' rgba(0,0,0,0) ' + Rc.toFixed(1) + 'px, #000 ' + (Rc + 8).toFixed(1) + 'px)';
        if (m !== Ae._m) {
          Ae._m = m; Ae.maskOn = true;
          el.style.webkitMaskImage = m;
          el.style.maskImage = m;
        }
      }
    }

    // ---- step + cue ----
    // The active slide is the one the globe is rolling toward (or resting on).
    var act = Math.min(total - 1, Math.max(0, Math.ceil(f - 0.0001) - 1));
    if (stepEl) stepEl.style.opacity = ss(0.012, 0.08, f).toFixed(3);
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

    // ---- map globe + landmark pins ----
    // At the blank start (f = 0) no pin is active, so no pin label shows.
    var pinAct = f < 0.02 ? -1 : act;
    drawGlobe(f, time, reduced, W, H, R, cx, cy, pinAct);
  }

  return {
    has: has,
    mount: mount,
    update: update,
    count: function () { return actEls.length; },
    reset: function () { mountedIdx = -1; }
  };
})();
