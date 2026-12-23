/* Day 02 — St Davids. A scroll-driven path of glass cards around the full-width globe.
   Cards sit on two sides (left, right, left, right). The active card and its text
   meet at the front as one centred pair; finished cards drift back into the distance
   and soften, while the next card comes forward from the other side.
   The globe, rim labels and Day 01 (day-one.js) are not touched by this file. */
window.DAY_TWO = (function () {
  'use strict';

  // Folder of this script (for example https://site/birthday/), so card photos load
  // even when the page is opened without a trailing slash (site/birthday).
  var BASE = (function () {
    var s = document.querySelector('script[src*="day-two.js"]');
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
    ['#f0c27f', '240, 194, 127']
  ];

  var AHEAD = 1.8;                 // how fast an upcoming card grows (depth per scroll)
  var PAST = 1.7;                  // how fast a finished card drifts back (depth = 1 + PAST * sqrt(scroll))
  var FADE_IN = [5.2, 2.4];        // depth range where an upcoming card fades in

  var mountedIdx = -1;
  var rootEl, orbitEl, orbitPath, orbitG, orbitTp, stepEl, cueEl;
  var cardEls = [], actEls = [], total = 0;
  var lastGeo = '', lastMetGeo = '', activeAct = -1, met = null;

  function ss(a, b, x) { var t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]; }); }

  function has(c) { return !!(c && c.layout === 'cards' && c.acts && c.acts.length); }

  // Pair layout. Desktop: card and text sit side by side and the pair is centred.
  // Narrow screens: card above, text below, both centred.
  function metrics(W, H, cx) {
    var narrow = W < 820;
    var m = { narrow: narrow, W: W, H: H };
    if (!narrow) {
      var cw = clamp(W * 0.305, 300, 450);
      var ch = cw * 2 / 3;
      var tw = clamp(W * 0.37, 320, 560);
      var gap = clamp(W * 0.032, 26, 54);
      var pw = cw + gap + tw;
      var yPair = H * 0.335;
      m.cw = cw; m.ch = ch; m.tw = tw;
      m.cardY = yPair; m.textY = yPair;
      m.cardX = function (side) { return cx + side * (pw / 2 - cw / 2); };
      m.textX = function (side) { return cx - side * (pw / 2 - tw / 2); };
      m.vpy = H * 0.37;
      m.farX = function (side) { return cx + side * W * 0.145; }; // where cards wait / retreat (up, left & right)
      m.farY = H * 0.075;
    } else {
      var cw2 = clamp(W * 0.64, 230, 400);
      var ch2 = cw2 * 2 / 3;
      m.cw = cw2; m.ch = ch2; m.tw = Math.min(W * 0.88, 520);
      m.cardX = function () { return cx; };
      m.textX = function () { return cx; };
      m.cardY = H * 0.225; m.textY = H * 0.585;
      m.vpy = H * 0.30;
      m.farX = function (side) { return cx + side * W * 0.24; };
      m.farY = H * 0.03;
    }
    return m;
  }

  function mount(city, idx) {
    rootEl = rootEl || document.getElementById('day-cards');
    orbitEl = orbitEl || document.getElementById('day-orbit-two');
    orbitPath = orbitPath || document.getElementById('day-orbit-two-path');
    orbitG = orbitG || document.getElementById('day-orbit-two-g');
    orbitTp = orbitTp || document.getElementById('day-orbit-two-tp');
    stepEl = stepEl || document.getElementById('day-step');
    cueEl = cueEl || document.getElementById('day-cue');
    if (!rootEl) return;
    if (mountedIdx === idx) return;

    var acts = city.acts || [];
    total = acts.length;
    var cardsHTML = '', actsHTML = '';
    cardEls = [];
    actEls = [];

    acts.forEach(function (a, k) {
      var acc = ACCENTS[k % ACCENTS.length];
      var src = BASE + 'assets/cards/' + encodeURIComponent(String(a.img || ''));
      cardsHTML +=
        '<div class="d2-card" data-card="' + k + '" style="--accent:' + acc[0] + ';--accent-rgb:' + acc[1] + '">' +
          '<div class="d2-card-in">' +
            '<div class="d2-card-art"><img src="' + esc(src) + '" alt="" draggable="false" decoding="async"></div>' +
            '<div class="d2-card-glass" aria-hidden="true"></div>' +
            '<div class="d2-card-neon" aria-hidden="true"></div>' +
            '<span class="d2-chip"><span class="d2-chip-star" aria-hidden="true">\u2726</span>' + pad2(k + 1) + '</span>' +
          '</div>' +
        '</div>';
      cardEls.push({ el: null, side: (k % 2 === 0) ? -1 : 1, vis: null });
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
        '<div class="d2-act" data-act="' + k + '" data-side="' + (-side) + '">' +
          '<p class="d2-kicker">' + esc(a.tag || '') + '</p>' +
          '<h2 class="d2-title">' + lines + '</h2>' +
          '<p class="d2-body">' + esc(a.body || '') + '</p>' +
        '</div>';
      actEls.push({ tag: a.tag || '', n: words.length, side: side, el: null, words: [] });
    });

    rootEl.innerHTML =
      '<div class="d2-cards">' + cardsHTML + '</div>' +
      '<div class="d2-acts">' + actsHTML + '</div>';

    var cels = rootEl.querySelectorAll('.d2-card');
    for (var i = 0; i < cels.length; i++) cardEls[i].el = cels[i];
    var aels = rootEl.querySelectorAll('.d2-act');
    for (i = 0; i < aels.length; i++) {
      var el = aels[i];
      actEls[i].el = el;
      actEls[i].words = Array.prototype.slice.call(el.querySelectorAll('.wd-i'));
      actEls[i].kicker = el.querySelector('.d2-kicker');
      actEls[i].body = el.querySelector('.d2-body');
    }

    rootEl.style.opacity = '0';
    rootEl.style.visibility = 'hidden';

    var orbit = String(city.orbit || 'Cariad \u2726 2021 \u2726 ');
    if (orbitTp) orbitTp.textContent = new Array(9).join(orbit);

    mountedIdx = idx;
    lastGeo = '';
    lastMetGeo = '';
    activeAct = -1;
  }

  function update(f, vis, W, H, R, cx, cy, time, reduced) {
    if (mountedIdx < 0 || !total) return;
    f = clamp(f, 0, total);

    if (vis <= 0.001) {
      if (rootEl && rootEl.style.visibility !== 'hidden') {
        rootEl.style.opacity = '0';
        rootEl.style.visibility = 'hidden';
      }
      if (orbitEl) orbitEl.style.opacity = '0';
      return;
    }
    rootEl.style.visibility = 'visible';
    rootEl.style.opacity = vis.toFixed(3);
    if (orbitEl) orbitEl.style.opacity = vis.toFixed(3);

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
    }
    if (!met) return;

    // orbit text on the globe face + its circle (follows the globe radius)
    var geo = W + '|' + H + '|' + R.toFixed(1) + '|' + cy.toFixed(1);
    if (geo !== lastGeo) {
      lastGeo = geo;
      var ro = R * 0.70;
      if (orbitEl) {
        orbitEl.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
        orbitEl.style.fontSize = Math.max(15, Math.min(30, R * 0.030)).toFixed(1) + 'px';
      }
      if (orbitPath) {
        orbitPath.setAttribute('d', 'M ' + cx + ' ' + (cy - ro) + ' A ' + ro + ' ' + ro + ' 0 1 1 ' + cx + ' ' + (cy + ro) + ' A ' + ro + ' ' + ro + ' 0 1 1 ' + cx + ' ' + (cy - ro));
      }
    }
    if (orbitG) {
      var ang = (reduced ? 0 : time * 1.6) + f * 22;
      orbitG.setAttribute('transform', 'rotate(' + ang.toFixed(2) + ' ' + cx + ' ' + cy + ')');
    }

    // ---- cards ----
    // Card k is at the front at f = k + 0.5 (same beat as its text).
    // Ahead of that it grows out of its side lane; after that it drifts back,
    // turns slightly blurred and lines up in the distance (left, right, left ...).
    for (var k = 0; k < cardEls.length; k++) {
      var C = cardEls[k];
      var side = C.side;
      var d = (k + 0.5) - f;
      var tc, alphaC, blur;
      if (d >= 0) {
        // upcoming: waits faint and soft in its side lane, clears up as it comes forward
        tc = 1 + d * AHEAD;
        alphaC = ss(FADE_IN[0], FADE_IN[1], tc) * (0.12 + 0.88 * ss(1.72, 1.18, tc));
        blur = 0.8 * ss(1.05, 1.5, tc) * tc;
      } else {
        // finished: drifts back into its side lane, turns slightly blurred and faint
        var a = -d;
        tc = 1 + PAST * Math.sqrt(a);
        alphaC = (1 - 0.62 * ss(0.06, 0.55, a)) * (1 - 0.28 * ss(1.2, 8.0, a));
        var bScreen = clamp(0.25 + 0.6 * ss(0.1, 1.3, a), 0, 1.35);
        blur = bScreen * tc; // element blur, so the on-screen blur stays ~0.3-1.3px
      }
      alphaC *= vis;
      if (alphaC <= 0.004) {
        if (C.vis !== false) { C.vis = false; C.el.style.visibility = 'hidden'; C.el.style.opacity = '0'; }
        continue;
      }
      if (C.vis !== true) { C.vis = true; C.el.style.visibility = 'visible'; }
      var s = 1 / tc;
      var fx = met.farX(side);
      var xs = met.cardX(side);
      var x = fx + (xs - fx) * s;
      var y = met.farY + (met.cardY - met.farY) * s;
      C.el.style.left = x.toFixed(1) + 'px';
      C.el.style.top = y.toFixed(1) + 'px';
      C.el.style.opacity = alphaC.toFixed(3);
      C.el.style.transform = 'translate(-50%,-50%) scale(' + s.toFixed(3) + ')';
      C.el.style.zIndex = String(Math.max(1, Math.round(4000 / tc)));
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
  }

  return {
    has: has,
    mount: mount,
    update: update,
    count: function () { return actEls.length; },
    reset: function () { mountedIdx = -1; }
  };
})();
