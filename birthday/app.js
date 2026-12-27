/* Birthday Globe — a scroll-driven Earth with curved rim text. */
(function () {
  'use strict';

  // Folder of this script (for example https://site/birthday/), so textures load
  // even when the page is opened without a trailing slash (site/birthday).
  var BASE = (function () {
    var s = document.querySelector('script[src*="app.js"]');
    if (!s || !s.src) return '';
    return s.src.replace(/[?#].*$/, '').replace(/[^/]*$/, '');
  })();

  var J = window.JOURNEY || {};
  var CITIES = Array.isArray(J.cities) ? J.cities : [];
  var N = CITIES.length;
  var STOPS = N + 2; // intro + cities + finale
  var BELOVED = String(J.beloved || '').trim();
  var SIGNATURE = String(J.signature || '').trim();
  var REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) || /[?&]still=1/.test(window.location.search);

  var body = document.body;
  var canvas = document.getElementById('globe-canvas');
  var ribbon = document.getElementById('ribbon');
  var ribbonPath = document.getElementById('ribbon-path');
  var ribbonArc = document.getElementById('ribbon-arc');
  var ribbonIntro = document.getElementById('ribbon-intro');
  var ribbonRing = document.getElementById('ribbon-ring');
  var ribbonFinale = document.getElementById('ribbon-finale');
  var markersLayer = document.getElementById('markers');
  var panelsLayer = document.getElementById('panels');
  var rail = document.getElementById('rail');
  var scrollSpace = document.getElementById('scroll-space');
  var brandEl = document.getElementById('brand');
  var loader = document.getElementById('loader');
  var dayView = document.getElementById('day-view');
  var dayBack = document.getElementById('day-back');
  var dayKicker = document.getElementById('day-kicker');
  var dayTitle = document.getElementById('day-title');
  var daySub = document.getElementById('day-sub');
  var dayNote = document.getElementById('day-note');
  var daySlot = document.getElementById('day-slot');
  var dayInner = document.getElementById('day-inner');
  var dayScroll = document.getElementById('day-scroll');
  var dayEngineOne = window.DAY_ONE || null;
  var dayEngineTwo = window.DAY_TWO || null;
  var dayEngineThree = window.DAY_THREE || null;
  var stageEngine = null; // engine of the open built day (kept while it fades out)
  var toastEl = document.getElementById('toast');

  // ---------- helpers ----------
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function smoothstep(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function statusOf(c) {
    c = c || {};
    return c.status === 'locked' || c.status === 'soft' ? c.status : 'open';
  }
  function dayNo(c, i) { return pad2(c && c.day != null ? c.day : i + 1); }
  function latText(lat) { return Math.abs(lat).toFixed(2) + '° ' + (lat >= 0 ? 'N' : 'S'); }
  function lonText(lon) { return Math.abs(lon).toFixed(2) + '° ' + (lon >= 0 ? 'E' : 'W'); }
  var SVGNS = 'http://www.w3.org/2000/svg';

  // ---------- state ----------
  var W = 0, H = 0, R = 0, centerX = 0, centerY = 0, shiftPx = 40;
  var homeR = 0, homeCy = 0, dayR = 0, dayCy = 0, dayMix = 0, dayFTarget = 0, dayFv = 0;
  var targetF = 0, f = 0, time = 0, lastT = 0;
  var panelEls = [], railBtns = [], ringLabels = [], markerEls = [], stopEls = [];
  var activeLabel = -2, liveStop = -1;
  var snapTimer = 0, snapTarget = null;
  var three = null, cityData = [], fallbackMode = false, finished = false;
  var dayOpen = -1, dayReturnFocus = null, toastTimer = 0;
  // Docking for map-card days (Day 03, Day 04): one small scroll = one slide.
  var dayDock = 0, dayDockLockUntil = 0, dayDockLastWheel = 0, dayDockWheelAcc = 0;
  var dayDockProg = false, dayDockProgTimer = 0, dayDockSnapTimer = 0, dayDockTouchY = null;

  // ============================================================
  //  CONTENT
  // ============================================================
  function addArcText(group, text, cls, pathId) {
    var t = document.createElementNS(SVGNS, 'text');
    t.setAttribute('class', 'ribbon-text ' + (cls || ''));
    var tp = document.createElementNS(SVGNS, 'textPath');
    tp.setAttribute('href', '#' + (pathId || 'ribbon-path'));
    tp.setAttribute('text-anchor', 'middle');
    tp.setAttribute('startOffset', '50%');
    tp.textContent = text;
    t.appendChild(tp);
    group.appendChild(t);
    return t;
  }

  function buildContent() {
    brandEl.innerHTML = '<span class="brand-star" aria-hidden="true">✦</span> For ' + esc(BELOVED || 'my love');

    var intro = J.intro || {};
    var fin = J.finale || {};
    var sep = ' <span class="k-sep" aria-hidden="true">✦</span> ';
    var html = '';

    // Intro panel
    html +=
      '<article class="panel" data-stop="0">' +
        '<div class="panel-inner">' +
          '<p class="kicker">' + esc(intro.kicker || 'For your birthday') + '</p>' +
          '<h1 class="intro-title">' +
            '<span class="line">' + esc(intro.titleTop || 'Every day,') + '</span>' +
            '<span class="line accent"><em>' + esc(intro.titleAccent || 'a city for you.') + '</em></span>' +
          '</h1>' +
          '<p class="body-text">' + esc(intro.body || '') + '</p>' +
          '<div class="scroll-cue" aria-hidden="true"><span class="cue-line"></span><span>Scroll to travel</span></div>' +
          '<p class="phone-hint">Best on a desktop or tablet</p>' +
        '</div>' +
      '</article>';

    // City panels (one per day: open, soft or locked)
    CITIES.forEach(function (c, i) {
      var day = dayNo(c, i);
      var st = statusOf(c);
      var panel;
      if (st === 'locked') {
        var hiddenPhrase = '';
        if (c.phrase) {
          hiddenPhrase = '<p class="phrase" aria-hidden="true"><em>“' + esc(c.phrase) + '”</em>' +
            (c.meaning ? '<span class="phrase-meaning">' + esc(c.meaning) + '</span>' : '') + '</p>';
        }
        panel =
          '<article class="panel city-panel is-locked" data-stop="' + (i + 1) + '" data-locked="' + i + '">' +
            '<div class="panel-inner">' +
              '<p class="kicker">Day ' + day + sep + 'Still a secret</p>' +
              '<h2 class="city-title" aria-hidden="true">' + esc(c.city || 'A secret place') + '</h2>' +
              hiddenPhrase +
              '<p class="body-text" aria-hidden="true">' + esc(c.note || 'Something is being built here for this day, wrapped up until it is time.') + '</p>' +
              '<p class="day-hint"><span class="hint-star" aria-hidden="true">✦</span>Opens on the day</p>' +
            '</div>' +
          '</article>';
      } else {
        var parts = ['Day ' + day];
        if (c.date) parts.push(c.date);
        if (c.country) parts.push(c.country);
        var kicker = parts.map(esc).join(sep);
        var phrase = '';
        if (c.phrase) {
          phrase = '<p class="phrase"><em>“' + esc(c.phrase) + '”</em>' +
            (c.meaning ? '<span class="phrase-meaning">' + esc(c.meaning) + '</span>' : '') + '</p>';
        }
        var coords = '';
        if (typeof c.lat === 'number' && typeof c.lon === 'number') {
          coords = '<p class="coords">' + latText(c.lat) + ' &nbsp;·&nbsp; ' + lonText(c.lon) + '</p>';
        }
        var cta = st === 'soft'
          ? '<button class="day-cta is-ghost" type="button" data-day-open="' + i + '">Peek inside <span aria-hidden="true">→</span></button>' +
            '<p class="day-hint"><span class="hint-star" aria-hidden="true">✦</span>A glimpse — built in full on the day</p>'
          : '<button class="day-cta" type="button" data-day-open="' + i + '">Open Day ' + day + ' <span aria-hidden="true">→</span></button>';
        panel =
          '<article class="panel city-panel is-' + st + '" data-stop="' + (i + 1) + '" data-day="' + i + '">' +
            '<div class="panel-inner">' +
              '<p class="kicker">' + kicker + '</p>' +
              '<h2 class="city-title">' + esc(c.city || 'Somewhere') + '</h2>' +
              phrase +
              '<p class="body-text">' + esc(c.note || '') + '</p>' +
              coords +
              cta +
            '</div>' +
          '</article>';
      }
      html += panel;
    });

    // Finale panel
    var sign = SIGNATURE
      ? '<p class="signature">with all my love,<span class="sig-name">' + esc(SIGNATURE) + '</span></p>'
      : '';
    html +=
      '<article class="panel" data-stop="' + (N + 1) + '">' +
        '<div class="panel-inner">' +
          '<p class="kicker">' + esc(fin.kicker || 'The last stop') + '</p>' +
          '<h2 class="finale-title">' +
            '<span class="line">' + esc(fin.titleTop || 'Happy birthday,') + '</span>' +
            '<span class="line accent"><em>' + esc(fin.titleAccent || 'my love.') + '</em></span>' +
          '</h2>' +
          '<p class="body-text">' + esc(fin.body || '') + '</p>' +
          sign +
        '</div>' +
      '</article>';
    panelsLayer.innerHTML = html;

    // Stop rail
    var labels = ['Start'].concat(CITIES.map(function (c, i) {
      return statusOf(c) === 'locked' ? 'Day ' + dayNo(c, i) : (c.city || 'City');
    })).concat(['Birthday']);
    var railHTML = '';
    for (var k = 0; k < STOPS; k++) {
      var stCls = '';
      if (k >= 1 && k <= N) {
        var stK = statusOf(CITIES[k - 1]);
        if (stK !== 'open') stCls = ' is-' + stK;
      }
      railHTML += '<button class="rail-btn' + stCls + '" type="button" data-stop="' + k + '" aria-label="Go to ' + esc(labels[k]) + '">' +
        '<span class="rail-label">' + esc(labels[k]) + '</span><span class="rail-dot"></span></button>';
    }
    rail.innerHTML = railHTML;

    // Scroll stops
    var stopsHTML = '';
    for (var s = 0; s < STOPS; s++) stopsHTML += '<div class="stop"></div>';
    scrollSpace.innerHTML = stopsHTML;

    // Ribbon text
    ribbonIntro.innerHTML = '';
    ribbonRing.innerHTML = '';
    ribbonFinale.innerHTML = '';
    addArcText(ribbonIntro, String(intro.ribbon || 'For you, my love  ✦  scroll to travel').toUpperCase(), 'ribbon-center', 'ribbon-arc');
    addArcText(ribbonFinale, String(fin.ribbon || 'Happy birthday  ✦  I love you').toUpperCase(), 'ribbon-center', 'ribbon-arc');
    CITIES.forEach(function (c, i) {
      var day = dayNo(c, i);
      var st = statusOf(c);
      var t = addArcText(ribbonRing, ('Day ' + day).toUpperCase(), 'ring-label' + (st === 'open' ? '' : ' is-' + st));
      t.setAttribute('data-idx', String(i));
      // half-step offset so no label sits exactly on the path start (which would clip half of it)
      t.querySelector('textPath').setAttribute('startOffset', (((i + 0.5) / Math.max(N, 1)) * 100).toFixed(4) + '%');
    });

    // Markers (locked days stay unmarked so their place on Earth stays a secret)
    markersLayer.innerHTML = '';
    markerEls = [];
    CITIES.forEach(function (c, i) {
      markerEls[i] = null;
      var st = statusOf(c);
      if (st === 'locked') return;
      var m = document.createElement('div');
      m.className = 'marker' + (st === 'soft' ? ' marker-soft' : '');
      m.dataset.idx = String(i);
      m.innerHTML = '<span class="marker-dot"></span><span class="marker-hit"></span>';
      markersLayer.appendChild(m);
      markerEls[i] = m;
    });

    panelEls = Array.prototype.slice.call(panelsLayer.querySelectorAll('.panel'));
    railBtns = Array.prototype.slice.call(rail.querySelectorAll('.rail-btn'));
    ringLabels = Array.prototype.slice.call(ribbonRing.querySelectorAll('.ring-label'));
    stopEls = Array.prototype.slice.call(scrollSpace.querySelectorAll('.stop'));
  }

  function applyHeights() {
    stopEls.forEach(function (el) { el.style.height = H + 'px'; });
    scrollSpace.style.height = (STOPS * H) + 'px';
  }

  // ============================================================
  //  LAYOUT (globe docked to the bottom of the screen)
  // ============================================================
  function layoutScene() {
    W = window.innerWidth;
    H = window.innerHeight;
    var vmin = Math.min(W, H);
    var short = H < 560 && W > H;
    homeR = 0.50 * vmin * (short ? 0.82 : 1);
    homeR = Math.min(homeR, 0.46 * H);
    homeCy = H + homeR * 0.02;            // globe centre sits at the bottom edge
    // Built day: the globe fills the bottom half of the screen and spans the full width.
    // Top of the globe sits at mid-screen; the circle centre is below the screen.
    var capY = H * 0.5, capHalfW = W * (W >= 700 ? 0.52 : 0.54);
    dayR = (capY + (capHalfW * capHalfW) / capY) / 2;
    dayCy = capY + dayR;
    R = homeR;
    centerX = W / 2;
    centerY = homeCy;
    var Rr = R + Math.max(26, R * 0.085); // radius of the curved text ribbon
    var ribbonTop = centerY - Rr - 16;
    shiftPx = clamp(H * 0.07, 22, 60);
    if (rail) rail.style.gap = clamp((H * 0.56) / STOPS - 10, 2, 16).toFixed(1) + 'px'; // fit the dot rail with 22+ stops

    var root = document.documentElement.style;
    root.setProperty('--vh', H + 'px');
    root.setProperty('--globe-top', (centerY - R).toFixed(1) + 'px');
    root.setProperty('--ribbon-top', ribbonTop.toFixed(1) + 'px');
    root.setProperty('--globe-d', (R * 2).toFixed(1) + 'px');

    ribbonPath.setAttribute('d',
      'M ' + centerX + ' ' + (centerY - Rr) +
      ' A ' + Rr + ' ' + Rr + ' 0 1 1 ' + centerX + ' ' + (centerY + Rr) +
      ' A ' + Rr + ' ' + Rr + ' 0 1 1 ' + centerX + ' ' + (centerY - Rr));
    // Half circle from the left horizon through the top to the right horizon (centred captions)
    ribbonArc.setAttribute('d', 'M ' + (centerX - Rr) + ' ' + centerY + ' A ' + Rr + ' ' + Rr + ' 0 0 1 ' + (centerX + Rr) + ' ' + centerY);
    ribbon.setAttribute('viewBox', '0 0 ' + W + ' ' + H);

    if (dayScroll) {
      var actsN = isBuiltDay(dayOpen) ? CITIES[dayOpen].acts.length : 0;
      dayScroll.style.height = actsN ? ((actsN + 1) * H) + 'px' : '0px';
    }

    if (three) {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      three.renderer.setPixelRatio(dpr);
      three.renderer.setSize(W, H, false);
      three.starMat.uniforms.uDpr.value = dpr;
      applyCamera();
    }
  }

  function applyCamera() {
    if (!three) return;
    var cam = three.camera;
    cam.fov = 35;
    cam.aspect = W / H;
    var fy = (H / 2) / Math.tan(35 * Math.PI / 360);
    var D = Math.sqrt((fy / R) * (fy / R) + 1);
    three.D = D;
    cam.position.set(0, 0, D);
    cam.near = 0.1;
    cam.far = 400;
    cam.setViewOffset(W, H, 0, -(centerY - H / 2), W, H);
    cam.updateProjectionMatrix();
  }

  // ============================================================
  //  SCROLL
  // ============================================================
  function readTarget() {
    var y = window.scrollY || window.pageYOffset || 0;
    targetF = clamp(y / H, 0, STOPS - 1);
    if (snapTarget !== null && Math.abs(y - snapTarget) < 2) snapTarget = null;
    if (REDUCED) return;
    clearTimeout(snapTimer);
    snapTimer = setTimeout(maybeSnap, 180);
  }
  function maybeSnap() {
    if (snapTarget !== null) return;
    var k = clamp(Math.round(targetF), 0, STOPS - 1);
    if (Math.abs(targetF - k) > 0.015) {
      snapTarget = k * H;
      window.scrollTo({ top: snapTarget, behavior: 'smooth' });
    }
  }
  function cancelSnap() {
    snapTarget = null;
    clearTimeout(snapTimer);
  }
  function goToStop(k, instant) {
    cancelSnap();
    var y = clamp(k, 0, STOPS - 1) * H;
    snapTarget = y;
    window.scrollTo({ top: y, behavior: (instant || REDUCED) ? 'auto' : 'smooth' });
  }

  // ---------- map-card days: slide docking ----------
  function isMapDay() {
    return dayOpen >= 0 && !!(CITIES[dayOpen] && CITIES[dayOpen].layout === 'map-cards') && isBuiltDay(dayOpen);
  }
  // True while the day's opening intro (yesterday's map, "Enter today?", the
  // flight) is still on screen, so scroll and keys cannot move the day yet.
  function introBusy() {
    return !!(dayEngineThree && dayEngineThree.isIntro && dayEngineThree.isIntro());
  }
  // Dock the day view on slide k (k = 0 is the blank start). The engine's own
  // smoothing carries the globe turn, the card and the text to slide k at once.
  function dockSlide(k, instant) {
    if (!isMapDay() || introBusy()) return;
    var acts = CITIES[dayOpen].acts.length;
    k = clamp(k, 0, acts);
    dayDock = k;
    dayFTarget = k;
    if (!dayView) return;
    dayDockProg = true;
    clearTimeout(dayDockProgTimer);
    dayDockProgTimer = setTimeout(function () { dayDockProg = false; }, 1500);
    if (instant || REDUCED) {
      dayView.scrollTop = k * H;
      dayDockProg = false;
      return;
    }
    try { dayView.scrollTo({ top: k * H, behavior: 'smooth' }); }
    catch (e) { dayView.scrollTop = k * H; dayDockProg = false; }
  }

  // ============================================================
  //  UI UPDATE (panels, rail, ribbon, markers)
  // ============================================================
  function updateUI(fr) {
    // panels cross-fade around their stop
    for (var i = 0; i < panelEls.length; i++) {
      var d = fr - i;
      var vis = 1 - smoothstep(0.20, 0.58, Math.abs(d));
      var p = panelEls[i];
      p.style.opacity = vis.toFixed(3);
      p.style.transform = 'translate3d(0,' + (d * shiftPx).toFixed(2) + 'px,0)';
      var live = vis > 0.6;
      if (live !== p._live) {
        p._live = live;
        p.classList.toggle('is-live', live);
        p.inert = !live;
        p.setAttribute('aria-hidden', live ? 'false' : 'true');
      }
    }

    // rail
    var active = clamp(Math.round(fr), 0, STOPS - 1);
    if (active !== liveStop) {
      liveStop = active;
      railBtns.forEach(function (b, idx) {
        var on = idx === active;
        b.classList.toggle('is-active', on);
        if (on) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      });
    }

    // ribbons
    var introA = 1 - smoothstep(0.10, 0.48, fr);
    var ringA = smoothstep(0.34, 0.68, fr) * (1 - smoothstep(N + 0.30, N + 0.60, fr));
    var finA = smoothstep(N + 0.38, N + 0.66, fr);
    ribbonIntro.style.opacity = introA.toFixed(3);
    ribbonRing.style.opacity = ringA.toFixed(3);
    ribbonRing.classList.toggle('is-live', ringA > 0.6);
    ribbonFinale.style.opacity = finA.toFixed(3);

    var sway = REDUCED ? 0 : Math.sin(time * 0.32) * 1.1;
    ribbonIntro.setAttribute('transform', 'rotate(' + sway.toFixed(3) + ' ' + centerX + ' ' + centerY + ')');
    ribbonFinale.setAttribute('transform', 'rotate(' + sway.toFixed(3) + ' ' + centerX + ' ' + centerY + ')');

    if (N > 0) {
      var step = 360 / N;
      var rot = -(fr - 0.5) * step; // label i sits at the top when fr = i + 1
      ribbonRing.setAttribute('transform', 'rotate(' + rot.toFixed(3) + ' ' + centerX + ' ' + centerY + ')');
      var act = Math.round(fr) - 1;
      if (act < 0 || act > N - 1) act = -1;
      if (act !== activeLabel) {
        activeLabel = act;
        ringLabels.forEach(function (t, idx) { t.classList.toggle('is-active', idx === act); });
      }
    }
  }

  var _m = null;
  function updateMarkers(q, fr) {
    if (!three || !_m) return;
    var cam = three.camera;
    var strength = smoothstep(0.82, 1.0, fr) * (1 - smoothstep(N + 0.12, N + 0.45, fr));
    var act = Math.round(fr) - 1;
    for (var i = 0; i < markerEls.length; i++) {
      var el = markerEls[i];
      var cd = cityData[i];
      if (!cd || !el) continue;
      _m.copy(cd.vec).applyQuaternion(q);
      var mx = _m.x, my = _m.y, mz = _m.z;
      var vx = -mx, vy = -my, vz = three.D - mz;
      var vl = Math.sqrt(vx * vx + vy * vy + vz * vz) || 1;
      var facing = (mx * vx + my * vy + mz * vz) / vl;
      var faceFade = smoothstep(0.02, 0.30, facing);
      _m.project(cam);
      var x = (_m.x * 0.5 + 0.5) * W;
      var y = (-_m.y * 0.5 + 0.5) * H;
      var on = (i === act && Math.abs(fr - (i + 1)) < 0.5);
      el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
      el.style.opacity = (faceFade * strength * (on ? 1 : 0.55)).toFixed(3);
      el.classList.toggle('is-active', on);
      el.classList.toggle('is-clickable', on);
    }
  }

  // ============================================================
  //  DAY VIEW (opened by clicking a day; built on the spinning globe)
  // ============================================================
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2600);
  }

  function fillDay(i) {
    var c = CITIES[i];
    var st = statusOf(c);
    var day = dayNo(c, i);
    // Built days (Day 01) run their own scroll scene; the card stays empty underneath.
    if (isBuiltDay(i)) {
      dayKicker.textContent = '';
      dayTitle.textContent = c.city || 'A city for you';
      daySub.hidden = true;
      dayNote.hidden = true;
      daySlot.innerHTML = '';
      return;
    }
    var parts = ['Day ' + day];
    if (c.date) parts.push(c.date);
    if (c.city) parts.push(c.city);
    if (c.country) parts.push(c.country);
    dayKicker.textContent = parts.join('  ✦  ');
    dayTitle.textContent = c.city || 'A city for you';
    var sub = '';
    if (c.phrase) sub = '“' + c.phrase + '”' + (c.meaning ? ' — ' + c.meaning : '');
    daySub.textContent = sub;
    daySub.hidden = !sub;
    dayNote.textContent = c.note || '';
    dayNote.hidden = !c.note;
    // Placeholder slot for the day build. Replace this with the real day experience.
    daySlot.innerHTML =
      '<span class="slot-star" aria-hidden="true">✦</span>' +
      '<p class="slot-title">' + (st === 'soft' ? 'Day ' + day + ' is still taking shape.' : 'Something is being built here.') + '</p>' +
      '<p class="slot-text">' + (st === 'soft' ? 'This place opens in full on its day.' : 'Day ' + day + ' will come alive on this spinning globe.') + '</p>';
  }

  // Day 01 runs the skyline corridor (day-one.js); Day 02 runs the card path (day-two.js);
  // a "map-cards" day (Day 03, Cairo) runs portrait cards over a real city-map globe (day-three.js).
  function engineFor(i) {
    if (i < 0 || i >= N) return null;
    var c = CITIES[i];
    if (!c || !c.acts || !c.acts.length) return null;
    if (c.layout === 'map-cards') return (dayEngineThree && dayEngineThree.has(c)) ? dayEngineThree : null;
    if (c.layout === 'cards') return (dayEngineTwo && dayEngineTwo.has(c)) ? dayEngineTwo : null;
    return (dayEngineOne && dayEngineOne.has(c)) ? dayEngineOne : null;
  }

  function isBuiltDay(i) {
    return !!engineFor(i);
  }

  // Built days take over the stage: full-width globe, card path or skyline, rolling text.
  // Soft days keep the reading card on the spinning globe.
  function applyDayMode() {
    var built = isBuiltDay(dayOpen);
    var eng = built ? engineFor(dayOpen) : null;
    var cards = built && CITIES[dayOpen].layout === 'cards';
    var mapCards = built && CITIES[dayOpen].layout === 'map-cards';
    document.documentElement.classList.toggle('day-built', built);
    body.classList.toggle('day-built', built);
    document.documentElement.classList.toggle('day-cards', cards);
    body.classList.toggle('day-cards', cards);
    document.documentElement.classList.toggle('day-map', mapCards);
    body.classList.toggle('day-map', mapCards);
    dayFTarget = 0;
    dayFv = 0;
    dayDock = 0;
    dayDockLockUntil = 0;
    dayDockWheelAcc = 0;
    dayDockProg = false;
    dayDockTouchY = null;
    clearTimeout(dayDockProgTimer);
    clearTimeout(dayDockSnapTimer);
    if (dayView) dayView.scrollTop = 0;
    if (eng) {
      // switching straight from another built day: hide the old stage at once
      if (stageEngine && stageEngine !== eng) stageEngine.update(0, 0, W, H, R, centerX, centerY, time, true);
      stageEngine = eng;
      eng.mount(CITIES[dayOpen], dayOpen);
      if (dayScroll) dayScroll.style.height = ((CITIES[dayOpen].acts.length + 1) * H) + 'px';
      if (!mapCards && three && three.loadHiRes) three.loadHiRes(); // sharper 8K Earth for the big day globe
    }
  }

  function openDay(i, noHistory) {
    var c = CITIES[i];
    if (!c) return;
    var st = statusOf(c);
    var day = dayNo(c, i);
    if (st === 'locked') {
      showToast('Day ' + day + ' is still a secret. It opens on the day.');
      return;
    }
    if (dayOpen === i) return;
    if (dayOpen >= 0) { dayOpen = i; fillDay(i); applyDayMode(); return; }
    dayOpen = i;
    dayReturnFocus = document.activeElement;
    fillDay(i);
    document.documentElement.classList.add('day-open');
    body.classList.add('day-open');
    dayView.classList.add('is-open');
    dayView.inert = false;
    dayView.setAttribute('aria-hidden', 'false');
    applyDayMode();
    cancelSnap();
    if (!noHistory) {
      try { history.pushState({ day: i + 1 }, '', '#day-' + day); } catch (e) {}
    }
    if (dayBack) { try { dayBack.focus({ preventScroll: true }); } catch (e) {} }
  }

  function closeDay(noHistory) {
    if (dayOpen < 0) return;
    if (dayEngineThree && dayEngineThree.cancelIntro) dayEngineThree.cancelIntro();
    if (!noHistory && history.state && history.state.day != null) {
      history.back(); // popstate closes the view and clears the hash
      return;
    }
    dayOpen = -1;
    document.documentElement.classList.remove('day-open');
    body.classList.remove('day-open');
    dayView.classList.remove('is-open');
    dayView.inert = true;
    dayView.setAttribute('aria-hidden', 'true');
    applyDayMode();
    if (!noHistory && /^#day-\d+$/.test(location.hash || '')) {
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    }
    if (dayReturnFocus && dayReturnFocus.focus) {
      try { dayReturnFocus.focus({ preventScroll: true }); } catch (e) {}
    }
    dayReturnFocus = null;
  }

  function syncFromHash() {
    var m = /^#day-(\d+)$/.exec(location.hash || '');
    var idx = m ? parseInt(m[1], 10) - 1 : -1;
    if (idx >= 0 && idx < N && statusOf(CITIES[idx]) !== 'locked') {
      if (dayOpen !== idx) openDay(idx, true);
    } else if (dayOpen >= 0) {
      closeDay(true);
    }
  }

  // ============================================================
  //  SCENE (photoreal Earth: day map, city lights, clouds, glow, stars)
  // ============================================================
  function enableFallback() {
    fallbackMode = true;
    body.classList.add('no-webgl');
  }

  function finishLoad() {
    if (finished) return;
    finished = true;
    body.classList.add('is-ready');
    setTimeout(function () {
      if (loader && loader.parentNode) loader.parentNode.removeChild(loader);
    }, 1100);
  }

  var SPHERE_VERT = [
    'varying vec2 vUv;',
    'varying vec3 vN;',
    'varying vec3 vP;',
    'void main() {',
    '  vUv = uv;',
    '  vN = normalize(mat3(modelMatrix) * normal);',
    '  vec4 wp = modelMatrix * vec4(position, 1.0);',
    '  vP = wp.xyz;',
    '  gl_Position = projectionMatrix * viewMatrix * wp;',
    '}'
  ].join('\n');

  var EARTH_FRAG = [
    'uniform sampler2D dayMap;',
    'uniform sampler2D nightMap;',
    'uniform sampler2D specMap;',
    'uniform vec3 sunDir;',
    'varying vec2 vUv;',
    'varying vec3 vN;',
    'varying vec3 vP;',
    'void main() {',
    '  vec3 N = normalize(vN);',
    '  vec3 V = normalize(cameraPosition - vP);',
    '  vec3 L = normalize(sunDir);',
    '  float ndl = dot(N, L);',
    '  float day = smoothstep(-0.08, 0.28, ndl);',
    '  vec3 dayC = texture2D(dayMap, vUv).rgb;',
    '  vec3 nightC = texture2D(nightMap, vUv).rgb;',
    '  vec3 sunTint = mix(vec3(1.0, 0.70, 0.48), vec3(1.0), smoothstep(0.0, 0.55, ndl));',
    '  vec3 col = dayC * sunTint * (0.035 + 1.05 * day) * (0.80 + 0.24 * clamp(ndl, 0.0, 1.0));',
    '  vec3 lights = max(nightC - vec3(0.045), 0.0) * 2.4;',
    '  col += lights * vec3(1.15, 0.95, 0.68) * (1.0 - day);',
    '  vec3 H = normalize(L + V);',
    '  float ocean = texture2D(specMap, vUv).r;',
    '  float glint = pow(max(dot(N, H), 0.0), 46.0) * ocean * day;',
    '  col += vec3(0.80, 0.90, 1.0) * glint * 0.50;',
    '  float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);',
    '  col += vec3(0.24, 0.48, 0.95) * fres * (0.20 + 0.80 * day);',
    '  gl_FragColor = vec4(col, 1.0);',
    '}'
  ].join('\n');

  var CLOUD_FRAG = [
    'uniform sampler2D cloudMap;',
    'uniform vec3 sunDir;',
    'varying vec2 vUv;',
    'varying vec3 vN;',
    'varying vec3 vP;',
    'void main() {',
    '  vec4 c = texture2D(cloudMap, vUv);',
    '  vec3 N = normalize(vN);',
    '  vec3 L = normalize(sunDir);',
    '  float ndl = dot(N, L);',
    '  float day = smoothstep(-0.10, 0.32, ndl);',
    '  vec3 tint = mix(vec3(1.0, 0.66, 0.46), vec3(1.0), smoothstep(0.0, 0.5, ndl));',
    '  vec3 col = vec3(0.93, 0.96, 1.0) * tint * (0.05 + 0.95 * day);',
    '  float a = c.a * (0.05 + 0.95 * day) * 0.78;',
    '  gl_FragColor = vec4(col, a);',
    '}'
  ].join('\n');

  var GLOW_VERT = [
    'varying vec3 vNv;',
    'varying vec3 vNw;',
    'void main() {',
    '  vNv = normalize(normalMatrix * normal);',
    '  vNw = normalize(mat3(modelMatrix) * normal);',
    '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
    '}'
  ].join('\n');

  var GLOW_FRAG = [
    'uniform vec3 sunDir;',
    'uniform float uBase;',
    'uniform float uPower;',
    'uniform float uStrength;',
    'varying vec3 vNv;',
    'varying vec3 vNw;',
    'void main() {',
    '  vec3 nv = normalize(vNv);',
    '  float rim = max(0.0, uBase - dot(nv, vec3(0.0, 0.0, 1.0)));',
    '  rim = pow(rim, uPower);',
    '  float sunSide = smoothstep(-0.70, 0.55, dot(normalize(vNw), normalize(sunDir)));',
    '  vec3 col = mix(vec3(0.15, 0.34, 0.92), vec3(0.46, 0.72, 1.0), clamp(rim * 1.6, 0.0, 1.0));',
    '  gl_FragColor = vec4(col * rim * (0.25 + 0.75 * sunSide) * uStrength, 1.0);',
    '}'
  ].join('\n');

  function initScene() {
    if (!window.THREE) { enableFallback(); return false; }
    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    } catch (err) {
      enableFallback();
      return false;
    }
    renderer.setClearColor(0x03050b, 1);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(35, 1, 0.1, 400);

    // Night-sky backdrop drawn inside WebGL so the additive glow and stars blend properly
    var skyMat = new THREE.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      vertexShader: [
        'varying vec2 vUv;',
        'void main() {',
        '  vUv = uv;',
        '  gl_Position = vec4(position.xy, 1.0, 1.0);',
        '}'
      ].join('\n'),
      fragmentShader: [
        'varying vec2 vUv;',
        'void main() {',
        '  vec3 top = vec3(0.012, 0.020, 0.045);',
        '  vec3 mid = vec3(0.024, 0.040, 0.092);',
        '  vec3 bot = vec3(0.040, 0.074, 0.180);',
        '  vec3 col = mix(bot, mid, smoothstep(0.0, 0.55, vUv.y));',
        '  col = mix(col, top, smoothstep(0.5, 1.0, vUv.y));',
        '  vec2 p = vec2((vUv.x - 0.5) * 1.9, vUv.y);',
        '  float glow = exp(-pow(p.x * 1.35, 2.0) * 2.2) * exp(-vUv.y * 2.4);',
        '  col += vec3(0.10, 0.22, 0.52) * glow * 0.85;',
        '  float bloom = exp(-pow((vUv.x - 0.82) * 2.6, 2.0) - pow((vUv.y - 0.94) * 3.0, 2.0));',
        '  col += vec3(0.16, 0.08, 0.24) * bloom * 0.55;',
        '  gl_FragColor = vec4(col, 1.0);',
        '}'
      ].join('\n')
    });
    var skyMesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), skyMat);
    skyMesh.frustumCulled = false;
    skyMesh.renderOrder = -1000;
    scene.add(skyMesh);

    // Earth textures (local copies, originally from the three.js examples / NASA Blue Marble)
    var manager = new THREE.LoadingManager();
    var failed = false;
    manager.onError = function () { failed = true; };
    manager.onLoad = function () {
      if (failed) enableFallback();
      finishLoad();
    };
    var texLoader = new THREE.TextureLoader(manager);
    var base = BASE + 'assets/textures/';
    var dayMap = texLoader.load(base + 'earth_atmos_4096.jpg');
    var nightMap = texLoader.load(base + 'earth_lights_2048.png');
    var specMap = texLoader.load(base + 'earth_specular_2048.jpg');
    var cloudMap = texLoader.load(base + 'earth_clouds_2048.png');
    var aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    [dayMap, nightMap, specMap, cloudMap].forEach(function (t) {
      t.anisotropy = aniso;
      t.wrapS = THREE.RepeatWrapping;
    });

    var sunDir = new THREE.Vector3(-0.46, 0.40, 0.78).normalize();

    // Earth, clouds and atmosphere live in an inner group.
    // The -90deg turn lines the equirectangular texture up with the lat/lon math used for the city markers.
    var earthGroup = new THREE.Group();
    var earthInner = new THREE.Group();
    earthInner.rotation.y = -Math.PI / 2;
    earthGroup.add(earthInner);
    scene.add(earthGroup);

    var earthMat = new THREE.ShaderMaterial({
      uniforms: { dayMap: { value: dayMap }, nightMap: { value: nightMap }, specMap: { value: specMap }, sunDir: { value: sunDir } },
      vertexShader: SPHERE_VERT,
      fragmentShader: EARTH_FRAG
    });
    var earthMesh = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 96), earthMat);
    earthMesh.renderOrder = 0;
    earthInner.add(earthMesh);

    var cloudMat = new THREE.ShaderMaterial({
      uniforms: { cloudMap: { value: cloudMap }, sunDir: { value: sunDir } },
      vertexShader: SPHERE_VERT,
      fragmentShader: CLOUD_FRAG,
      transparent: true,
      depthWrite: false
    });
    var cloudMesh = new THREE.Mesh(new THREE.SphereGeometry(1.006, 96, 72), cloudMat);
    cloudMesh.renderOrder = 1;
    earthInner.add(cloudMesh);

    function addGlow(radius, uBase, uPower, uStrength, order) {
      var mat = new THREE.ShaderMaterial({
        uniforms: {
          sunDir: { value: sunDir },
          uBase: { value: uBase },
          uPower: { value: uPower },
          uStrength: { value: uStrength }
        },
        vertexShader: GLOW_VERT,
        fragmentShader: GLOW_FRAG,
        side: THREE.BackSide,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      var mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 96, 64), mat);
      mesh.renderOrder = order;
      earthInner.add(mesh);
    }
    addGlow(1.05, 0.68, 2.6, 1.05, 2);
    addGlow(1.16, 0.56, 4.2, 0.55, 3);

    // Stars: scattered in the visible sky behind the globe
    var starCount = window.innerWidth < 640 ? 700 : 1300;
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
    var starMat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uDpr: { value: 1 } },
      vertexShader: [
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
      ].join('\n'),
      fragmentShader: [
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
      ].join('\n'),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    var stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // City positions (earth-fixed) and the globe orientation that shows each city
    var DEG = Math.PI / 180;
    cityData = CITIES.map(function (c) {
      var lat = Number(c.lat), lon = Number(c.lon);
      if (!isFinite(lat)) lat = 20;
      if (!isFinite(lon)) lon = 0;
      var phi = lat * DEG, lam = lon * DEG;
      var vec = new THREE.Vector3(Math.cos(phi) * Math.sin(lam), Math.sin(phi), Math.cos(phi) * Math.cos(lam));
      var latDisp = clamp(phi, 16 * DEG, 40 * DEG); // keep every city on the visible upper face
      var q = new THREE.Quaternion().setFromEuler(new THREE.Euler(phi - latDisp, -lam, 0, 'XYZ'));
      return { vec: vec, q: q, latDisp: latDisp };
    });
    _m = new THREE.Vector3();

    // Sharper 8K day map for the big day globe. It loads only when a built day opens,
    // and only on devices that can handle an 8192px texture, so the home page stays light.
    var hiResState = 0; // 0 idle, 1 loading, 2 loaded
    function loadHiRes() {
      if (hiResState) return;
      var maxTex = renderer.capabilities.maxTextureSize || 4096;
      if (maxTex < 8192 || window.innerWidth < 700) return;
      hiResState = 1;
      var tl = new THREE.TextureLoader();
      tl.load(base + 'earth_day_8192.jpg', function (tex) {
        hiResState = 2;
        tex.anisotropy = aniso;
        tex.wrapS = THREE.RepeatWrapping;
        tex.needsUpdate = true;
        earthMat.uniforms.dayMap.value = tex;
        if (dayMap.dispose) dayMap.dispose();
      }, undefined, function () { hiResState = 0; });
    }

    three = {
      renderer: renderer,
      scene: scene,
      camera: camera,
      earthGroup: earthGroup,
      cloudMesh: cloudMesh,
      starMat: starMat,
      D: 4,
      loadHiRes: loadHiRes
    };
    return true;
  }

  // ============================================================
  //  GLOBE ORIENTATION PER SCROLL POSITION
  // ============================================================
  var _qA = null, _qB = null, _qR = null, _qSpin = null, _qTilt = null, _eul = null;

  function earthQuat(fr) {
    var t = REDUCED ? 0 : time;
    if (!cityData.length) {
      return _qR.setFromEuler(_eul.set(0.06, -0.22 + 0.045 * t, 0, 'XYZ'));
    }
    if (fr <= 1) {
      // intro: gentle idle spin over Europe and Africa, then turn to the first city
      _qA.setFromEuler(_eul.set(0.06, -0.22 + 0.045 * t, 0, 'XYZ'));
      var u = smoothstep(0, 1, clamp(fr, 0, 1));
      return _qR.slerpQuaternions(_qA, cityData[0].q, u);
    }
    if (fr <= N) {
      // between cities: turn the globe from one city to the next
      var c = fr - 1;
      var i = Math.min(Math.floor(c), N - 1);
      var j = Math.min(i + 1, N - 1);
      var u2 = c - i;
      var s = u2 * u2 * (3 - 2 * u2);
      return _qR.slerpQuaternions(cityData[i].q, cityData[j].q, s);
    }
    // finale: drift slowly over the Atlantic
    _qA.setFromEuler(_eul.set(0.06, 0.42 + 0.05 * t, 0, 'XYZ'));
    var u3 = smoothstep(0, 1, clamp(fr - N, 0, 1));
    return _qR.slerpQuaternions(cityData[N - 1].q, _qA, u3);
  }

  // ============================================================
  //  RENDER LOOP
  // ============================================================
  function loop(now) {
    requestAnimationFrame(loop);
    var t = now / 1000;
    var dt = lastT ? Math.min(0.05, Math.max(0, t - lastT)) : 0.016;
    lastT = t;
    if (!REDUCED) time += dt;

    if (REDUCED) {
      f = targetF;
    } else {
      f += (targetF - f) * (1 - Math.exp(-dt * 7.2));
      if (Math.abs(targetF - f) < 0.0004) f = targetF;
    }

    var built = isBuiltDay(dayOpen);
    var mixT = built ? 1 : 0;
    if (REDUCED) {
      dayMix = mixT;
      dayFv = dayFTarget;
    } else {
      dayMix += (mixT - dayMix) * (1 - Math.exp(-dt * 6.2));
      if (Math.abs(mixT - dayMix) < 0.001) dayMix = mixT;
      dayFv += (dayFTarget - dayFv) * (1 - Math.exp(-dt * 7.5));
      if (Math.abs(dayFTarget - dayFv) < 0.0005) dayFv = dayFTarget;
    }
    var mix = dayMix * dayMix * (3 - 2 * dayMix);
    R = homeR + (dayR - homeR) * mix;
    centerY = homeCy + (dayCy - homeCy) * mix;

    updateUI(f);
    if (stageEngine && (dayMix > 0.001 || built)) {
      stageEngine.update(built ? dayFv : 0, mix, W, H, R, centerX, centerY, time, REDUCED);
    }

    if (three && !fallbackMode) {
      if (built || dayMix > 0.001) applyCamera();
      var q = earthQuat(f);
      if (dayOpen >= 0 && !REDUCED && !built) {
        // soft day: the globe keeps turning slowly under the card
        _qSpin.setFromEuler(_eul.set(0, time * 0.09, 0, 'XYZ'));
        q.premultiply(_qSpin);
      }
      if (mix > 0.0005) {
        // built day: tilt the globe so the city sits on the visible cap (around 74% down the screen)
        var focusY = 0.74;
        var tgtElev = Math.asin(clamp((centerY - focusY * H) / R, -0.85, 0.85));
        var latElev = cityData.length ? cityData[Math.max(0, Math.min(cityData.length - 1, liveStop - 1))].latDisp : 0;
        if (!(latElev >= 0)) latElev = 25 * Math.PI / 180;
        _qTilt.setFromEuler(_eul.set((latElev - tgtElev) * mix, 0, 0, 'XYZ'));
        q.premultiply(_qTilt);
        // and let it hover slowly
        _qSpin.setFromEuler(_eul.set(0, (0.10 * dayFv + (REDUCED ? 0 : Math.sin(time * 0.12) * 0.05)) * mix, 0, 'XYZ'));
        q.premultiply(_qSpin);
      }
      three.earthGroup.quaternion.copy(q);
      three.cloudMesh.rotation.y = REDUCED ? 0 : time * 0.006;
      three.starMat.uniforms.uTime.value = REDUCED ? 0 : time;
      three.renderer.render(three.scene, three.camera);
      updateMarkers(q, f);
    }
  }

  // ============================================================
  //  EVENTS + START
  // ============================================================
  function bindEvents() {
    window.addEventListener('scroll', readTarget, { passive: true });
    window.addEventListener('wheel', cancelSnap, { passive: true });
    window.addEventListener('touchstart', cancelSnap, { passive: true });
    window.addEventListener('keydown', cancelSnap);

    rail.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('.rail-btn') : null;
      if (!btn) return;
      goToStop(parseInt(btn.dataset.stop, 10) || 0);
    });

    // Clicking a day: open it, or say it is still a secret
    panelsLayer.addEventListener('click', function (e) {
      if (!e.target.closest) return;
      var openBtn = e.target.closest('[data-day-open]');
      if (openBtn) { openDay(parseInt(openBtn.dataset.dayOpen, 10)); return; }
      var locked = e.target.closest('[data-locked]');
      if (locked) openDay(parseInt(locked.dataset.locked, 10));
    });

    markersLayer.addEventListener('click', function (e) {
      var m = e.target.closest ? e.target.closest('.marker') : null;
      if (!m) return;
      var i = parseInt(m.dataset.idx, 10);
      if (i === liveStop - 1) openDay(i);
    });

    // Rim labels: click the active day to open it, any other day to travel there
    ribbonRing.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('.ring-label') : null;
      if (!t) return;
      var i = parseInt(t.getAttribute('data-idx'), 10);
      if (!(i >= 0)) return;
      if (i === liveStop - 1) openDay(i);
      else goToStop(i + 1);
    });

    if (dayBack) dayBack.addEventListener('click', function () { closeDay(); });
    dayView.addEventListener('click', function (e) {
      if (isBuiltDay(dayOpen)) return; // the built day uses the whole stage for scrolling
      if (e.target === dayView || (e.target.classList && e.target.classList.contains('day-backdrop'))) closeDay();
    });
    dayView.addEventListener('scroll', function () {
      if (!isBuiltDay(dayOpen) || introBusy()) return;
      var acts = CITIES[dayOpen].acts.length;
      if (isMapDay()) {
        if (dayDockProg) {
          if (Math.abs(dayView.scrollTop - dayDock * H) < 2) dayDockProg = false;
          return;
        }
        // scrollbar drag (or any other native scroll): dock to the nearest slide
        var raw = clamp(dayView.scrollTop / H, 0, acts);
        var k = clamp(Math.round(raw), 0, acts);
        if (Math.abs(raw - k) < 0.2 && k !== dayDock) { dayDock = k; dayFTarget = k; }
        clearTimeout(dayDockSnapTimer);
        dayDockSnapTimer = setTimeout(function () {
          if (!isMapDay() || dayDockProg) return;
          if (Math.abs(dayView.scrollTop - dayDock * H) > 2) dockSlide(dayDock);
        }, 180);
        return;
      }
      dayFTarget = clamp(dayView.scrollTop / H, 0, acts);
    }, { passive: true });
    // map-card days: one wheel gesture (or one swipe) moves exactly one slide
    dayView.addEventListener('wheel', function (e) {
      if (!isMapDay()) return;
      e.preventDefault();
      if (introBusy()) return;
      var now = Date.now();
      if (now - dayDockLastWheel > 120) dayDockWheelAcc = 0;
      dayDockLastWheel = now;
      if (now < dayDockLockUntil) return;     // same gesture / trackpad momentum
      dayDockWheelAcc += e.deltaY * (e.deltaMode === 1 ? 16 : (e.deltaMode === 2 ? H : 1));
      if (Math.abs(dayDockWheelAcc) >= 22) {
        var dir = dayDockWheelAcc > 0 ? 1 : -1;
        dayDockWheelAcc = 0;
        dayDockLockUntil = now + 700;
        dockSlide(dayDock + dir);
      }
    }, { passive: false });
    dayView.addEventListener('touchstart', function (e) {
      if (!isMapDay() || introBusy()) return;
      dayDockTouchY = e.touches && e.touches[0] ? e.touches[0].clientY : null;
    }, { passive: true });
    dayView.addEventListener('touchmove', function (e) {
      if (!isMapDay() || introBusy()) return;
      e.preventDefault();
    }, { passive: false });
    dayView.addEventListener('touchend', function (e) {
      if (!isMapDay() || introBusy() || dayDockTouchY == null) return;
      var t = e.changedTouches && e.changedTouches[0];
      var y0 = dayDockTouchY;
      dayDockTouchY = null;
      if (!t) return;
      var dy = y0 - t.clientY;
      if (Math.abs(dy) < 28) return;
      dockSlide(dayDock + (dy > 0 ? 1 : -1));
    }, { passive: true });
    window.addEventListener('popstate', syncFromHash);
    window.addEventListener('hashchange', syncFromHash);
    window.addEventListener('keydown', function (e) {
      if ((e.key === 'Escape' || e.key === 'Esc') && dayOpen >= 0) { closeDay(); return; }
      if (!isMapDay() || introBusy() || e.metaKey || e.ctrlKey || e.altKey) return;
      var tagEl = e.target && e.target.tagName ? e.target.tagName : '';
      if (tagEl === 'INPUT' || tagEl === 'TEXTAREA' || tagEl === 'BUTTON') return;
      var key = e.key;
      if (key === 'ArrowDown' || key === 'PageDown' || (key === ' ' && !e.shiftKey)) { e.preventDefault(); dockSlide(dayDock + 1); }
      else if (key === 'ArrowUp' || key === 'PageUp' || (key === ' ' && e.shiftKey)) { e.preventDefault(); dockSlide(dayDock - 1); }
      else if (key === 'Home') { e.preventDefault(); dockSlide(0); }
      else if (key === 'End') { e.preventDefault(); dockSlide(CITIES[dayOpen].acts.length); }
    });

    var resizeTimer = 0;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        var keep = clamp(f, 0, STOPS - 1);
        layoutScene();
        applyHeights();
        window.scrollTo(0, Math.round(keep * H));
        readTarget();
        if (REDUCED) f = targetF;
        if (isBuiltDay(dayOpen) && dayView) dayView.scrollTop = Math.round(dayFTarget * H);
      }, 90);
    });

    canvas.addEventListener('webglcontextlost', function (e) {
      e.preventDefault();
      enableFallback();
    });
  }

  function start() {
    buildContent();
    layoutScene();
    applyHeights();

    targetF = clamp((window.scrollY || 0) / H, 0, STOPS - 1);
    f = targetF;

    var ok = initScene();
    if (ok && window.THREE) {
      _qA = new THREE.Quaternion();
      _qB = new THREE.Quaternion();
      _qR = new THREE.Quaternion();
      _qSpin = new THREE.Quaternion();
      _qTilt = new THREE.Quaternion();
      _eul = new THREE.Euler();
      layoutScene();
    } else {
      finishLoad();
    }

    bindEvents();

    // after a map day's opening intro: show its first slide
    if (dayEngineThree && dayEngineThree.setHandover) {
      dayEngineThree.setHandover(function () { if (isMapDay()) dockSlide(1); });
    }

    // deep link: #day-01 opens that day straight away
    var hm = /^#day-(\d+)$/.exec(location.hash || '');
    if (hm) {
      var hi = parseInt(hm[1], 10) - 1;
      if (hi >= 0 && hi < N && statusOf(CITIES[hi]) !== 'locked') {
        goToStop(hi + 1, true);
        targetF = hi + 1;
        if (REDUCED) f = targetF;
        openDay(hi, true);
      }
    }

    updateUI(f);
    requestAnimationFrame(loop);

    // safety: never leave the loader up if a texture stalls
    setTimeout(function () { if (!finished) finishLoad(); }, 9000);
  }

  start();
})();
