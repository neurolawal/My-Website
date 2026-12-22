/* Day 01 — Dubai. A scroll-driven skyline day built around the full-width globe.
   Buildings are inline SVG (light vector art) placed in 3D around the globe rim.
   Generic Middle-East homes scroll by on both wings; landmarks ride in at their act. */
window.DAY_ONE = (function () {
  'use strict';

  var SVGNS = 'http://www.w3.org/2000/svg';
  var C = {
    navy0: '#0d1a33', navy1: '#162644', navy2: '#1d3154', navy3: '#27406a', navy4: '#33507f',
    steel: '#4a6694', steelHi: '#7c9cc8',
    sand0: '#66523a', sand1: '#876c4a', sand2: '#a08257', sand3: '#bb9560', sand4: '#d4aa6f',
    trim: '#e0b06a', trimHi: '#f6d59d', coral: '#bd5f43', coral2: '#d97b58',
    gold: '#f2c27c', goldHi: '#ffe4b0', amber: '#e39a4e',
    dark: '#091224', darkWin: '#0c1830', dimWin: '#3d537c',
    palm0: '#24504e', palm1: '#376b5f', trunk: '#6a4b34', wood: '#7a583b'
  };

  // ---------- svg helpers ----------
  function rng(seed) {
    var s = (seed >>> 0) || 1;
    return function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  }
  function R(x, y, w, h, fill, extra) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fill + '"' + (extra || '') + '/>';
  }
  function P(d, fill, extra) {
    return '<path d="' + d + '" fill="' + fill + '"' + (extra || '') + '/>';
  }
  function L(x1, y1, x2, y2, stroke, sw, extra) {
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + stroke + '" stroke-width="' + (sw || 2) + '"' + (extra || '') + '/>';
  }
  function CIR(cx, cy, r, fill, extra) {
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + fill + '"' + (extra || '') + '/>';
  }
  function archD(x, y, w, h) {
    return 'M' + x + ' ' + (y + h) + ' V' + (y + w / 2) + ' A' + (w / 2) + ' ' + (w / 2) + ' 0 0 1 ' + (x + w) + ' ' + (y + w / 2) + ' V' + (y + h) + ' Z';
  }
  function A(x, y, w, h, fill, extra) { return P(archD(x, y, w, h), fill, extra); }
  function svgWrap(w, h, uid, inner) {
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" xmlns="' + SVGNS + '" aria-hidden="true" focusable="false" data-art="' + uid + '">' + inner + '</svg>';
  }
  // pick lit / dim / dark cells deterministically
  function cell(r, pLit, lit, litHi, dim) {
    var a = r(), b = r();
    if (a < pLit) return b < 0.3 ? (litHi || C.goldHi) : (lit || C.gold);
    if (b < 0.24) return dim || C.dimWin;
    return C.darkWin;
  }

  // ============================================================
  //  REGULAR BUILDINGS (generic Dubai homes and blocks)
  // ============================================================
  var ART = {};

  // A. Wind-tower house (barjeel)
  ART.barjeel = { w: 150, h: 220, make: function () {
    var s = '';
    s += R(0, 202, 150, 18, C.dark);
    s += R(8, 74, 134, 128, C.sand2);
    s += R(8, 74, 15, 128, C.sand3);
    s += R(127, 74, 15, 128, C.sand1);
    s += R(8, 74, 134, 5, C.sand4);
    // parapet + merlons
    s += R(4, 64, 142, 11, C.sand4);
    for (var x = 4; x < 144; x += 21) s += R(x, 56, 12, 9, C.sand3);
    // wind tower
    s += R(56, 18, 40, 60, C.sand3);
    s += R(56, 18, 9, 60, C.sand4);
    s += R(88, 18, 8, 60, C.sand1);
    s += R(50, 11, 52, 9, C.sand4);
    s += R(50, 19, 52, 3, C.sand1);
    for (var k = 0; k < 3; k++) s += R(64 + k * 9, 27, 4, 38, C.dark);
    s += L(57, 11, 54, 0, C.wood, 3); s += L(68, 11, 67, 0, C.wood, 3);
    s += L(80, 11, 81, 0, C.wood, 3); s += L(93, 11, 96, 0, C.wood, 3);
    // mashrabiya windows
    function mwin(x, y, w, h, f) {
      return A(x, y, w, h, f) + R(x + w / 2 - 1, y + 5, 2, h - 5, C.sand1) + R(x + 2, y + h * 0.45, w - 4, 2, C.sand1) + R(x + 2, y + h * 0.72, w - 4, 2, C.sand1);
    }
    s += mwin(20, 92, 22, 36, C.gold); s += mwin(64, 92, 22, 36, C.goldHi); s += mwin(106, 92, 20, 36, C.gold);
    s += mwin(22, 148, 22, 30, C.amber); s += mwin(104, 148, 22, 30, C.gold);
    // door
    s += A(58, 160, 34, 44, C.darkWin);
    s += A(64, 170, 22, 34, C.gold);
    s += R(52, 153, 46, 7, C.coral); s += R(52, 153, 46, 2, C.coral2);
    // little roof box
    s += R(118, 51, 16, 13, C.sand1);
    return svgWrap(150, 220, 'barjeel', s);
  } };

  // B. Apartment block with balconies
  ART.apartment = { w: 140, h: 320, make: function () {
    var r = rng(202), s = '', i, j;
    s += R(10, 44, 122, 266, C.navy1);
    s += R(10, 44, 12, 266, C.navy3);
    s += R(120, 44, 12, 266, C.navy0);
    s += R(4, 36, 134, 10, C.navy3);
    s += R(4, 36, 134, 3, C.steel);
    // roof
    s += R(22, 15, 24, 22, C.navy4); s += P('M20 16 Q34 4 48 16 Z', C.navy3); s += R(22, 15, 24, 3, C.steel);
    s += L(112, 8, 112, 36, C.steel, 2); s += L(105, 14, 119, 14, C.steel, 2);
    s += R(60, 24, 18, 12, C.navy3);
    // stair core
    s += R(94, 44, 22, 266, C.navy2);
    s += R(94, 44, 3, 266, C.navy4);
    for (j = 0; j < 8; j++) s += R(101, 62 + j * 30, 8, 14, (j === 2 || j === 5) ? C.gold : C.amber, j === 2 || j === 5 ? '' : ' opacity="0.7"');
    // floors with balconies
    for (j = 0; j < 6; j++) {
      var fy = 58 + j * 32;
      s += R(20, fy + 2, 18, 14, cell(r, 0.5, C.gold, C.goldHi));
      s += R(46, fy + 2, 18, 14, cell(r, 0.42, C.gold, C.goldHi));
      s += R(72, fy + 2, 14, 14, cell(r, 0.45, C.amber, C.gold));
      s += R(14, fy + 18, 74, 5, C.navy4);
      s += R(14, fy + 18, 74, 1.5, C.steel);
      for (i = 18; i < 86; i += 8) s += R(i, fy + 8, 1.6, 10, C.navy4, ' opacity="0.9"');
      s += R(14, fy + 7, 74, 1.6, C.navy4);
    }
    // ground shops
    s += R(14, 258, 100, 50, C.navy0);
    s += A(18, 266, 34, 42, C.gold); s += A(60, 266, 34, 42, C.amber);
    s += R(35, 272, 2, 36, C.navy1); s += R(77, 272, 2, 36, C.navy1);
    s += R(0, 306, 140, 14, C.dark);
    return svgWrap(140, 320, 'apartment', s);
  } };

  // C. Slender tower with a mashrabiya corner strip
  ART.towerC = { w: 120, h: 400, make: function () {
    var r = rng(303), s = '', i, j;
    s += R(58, 0, 4, 9, C.steel);
    s += R(36, 8, 48, 13, C.navy3);
    s += R(24, 20, 72, 15, C.navy2);
    s += R(14, 34, 92, 366, C.navy1);
    s += R(14, 34, 12, 366, C.navy3);
    s += R(96, 34, 10, 366, C.navy0);
    s += R(14, 34, 92, 2, C.steel, ' opacity="0.7"');
    // lattice strip
    s += R(74, 52, 24, 332, C.sand3);
    s += R(74, 52, 24, 4, C.sand4);
    for (j = 0; j < 19; j++) for (i = 0; i < 3; i++) {
      var dx = 77 + i * 8, dy = 58 + j * 17;
      s += P('M' + (dx + 3) + ' ' + dy + ' L' + (dx + 6) + ' ' + (dy + 6) + ' L' + (dx + 3) + ' ' + (dy + 12) + ' L' + dx + ' ' + (dy + 6) + ' Z', C.sand1);
    }
    // windows
    for (j = 0; j < 9; j++) {
      var fy = 60 + j * 29;
      for (i = 0; i < 2; i++) s += R(22 + i * 24, fy, 16, 17, cell(r, 0.42));
      if (j % 3 === 1) { s += R(18, fy + 18, 50, 4, C.navy4); s += R(18, fy + 18, 50, 1.4, C.steel); }
    }
    // arcade
    s += R(16, 314, 84, 4, C.navy4);
    s += A(20, 322, 24, 66, C.gold); s += A(48, 322, 24, 66, C.amber);
    s += R(31, 326, 2, 60, C.navy1); s += R(59, 326, 2, 60, C.navy1);
    s += R(0, 388, 120, 12, C.dark);
    return svgWrap(120, 400, 'towerC', s);
  } };

  // D. Glass residential tower
  ART.glass = { w: 110, h: 480, make: function () {
    var r = rng(404), s = '', i, j;
    s += R(53, 0, 4, 11, C.steel);
    s += R(38, 10, 34, 15, C.navy3);
    s += R(26, 24, 58, 15, C.navy2);
    s += R(16, 38, 78, 430, C.navy2);
    s += R(16, 38, 20, 430, C.navy3);
    s += R(36, 38, 30, 430, '#24456f');
    s += R(66, 38, 28, 430, C.navy1);
    s += P('M36 38 L56 38 L40 468 L28 468 Z', '#9cc8ff', ' opacity="0.07"');
    s += R(10, 62, 6, 406, C.navy3); s += R(94, 62, 6, 406, C.navy0);
    s += R(94, 62, 1.5, 406, C.steel, ' opacity="0.6"');
    for (j = 0; j < 24; j++) s += R(16, 44 + j * 18, 78, 1.6, C.navy0, ' opacity="0.5"');
    for (j = 0; j < 22; j++) for (i = 0; i < 4; i++) {
      var a = r(), b = r();
      if (a < 0.30) s += R(22 + i * 17, 50 + j * 19, 11, 11, b < 0.28 ? C.goldHi : C.gold);
      else if (a < 0.42) s += R(22 + i * 17, 50 + j * 19, 11, 11, C.dimWin, ' opacity="0.65"');
    }
    s += R(4, 430, 102, 50, C.navy1);
    s += R(4, 430, 102, 3, C.navy3);
    s += R(14, 442, 82, 26, C.gold, ' opacity="0.85"');
    for (i = 0; i < 7; i++) s += R(14 + i * 13, 442, 2, 26, C.navy1);
    s += R(0, 470, 110, 10, C.dark);
    return svgWrap(110, 480, 'glass', s);
  } };

  // E. Low villa with a palm
  ART.villa = { w: 180, h: 160, make: function () {
    var s = '', x;
    s += R(0, 138, 180, 22, C.navy0);
    s += R(12, 62, 110, 78, C.sand2);
    s += R(12, 62, 12, 78, C.sand3);
    s += R(108, 62, 14, 78, C.sand1);
    s += R(6, 54, 122, 9, C.sand4);
    for (x = 6; x < 126; x += 20) s += R(x, 47, 11, 8, C.sand3);
    s += A(24, 82, 22, 28, C.gold); s += A(56, 82, 22, 28, C.amber);
    s += R(35, 90, 2, 20, C.sand1); s += R(67, 90, 2, 20, C.sand1);
    s += A(86, 94, 22, 46, C.darkWin); s += A(90, 102, 14, 38, C.gold);
    s += R(20, 36, 16, 14, C.navy3);
    // palm
    s += P('M146 138 Q150 106 143 80', 'none', ' stroke="' + C.trunk + '" stroke-width="6" stroke-linecap="round"');
    s += P('M143 80 Q160 62 176 74 Q160 76 146 86 Z', C.palm1);
    s += P('M143 80 Q150 56 166 54 Q156 66 146 84 Z', C.palm0);
    s += P('M143 80 Q128 60 112 68 Q128 74 141 86 Z', C.palm1);
    s += P('M143 80 Q126 78 114 92 Q130 88 143 88 Z', C.palm0);
    s += P('M143 80 Q158 84 170 98 Q156 92 143 88 Z', C.palm0);
    s += P('M143 80 Q140 58 150 46 Q150 64 147 84 Z', C.palm1);
    // garden gate
    s += R(84, 142, 18, 14, C.gold);
    return svgWrap(180, 160, 'villa', s);
  } };

  // F. Ochre tenement with coral roof
  ART.tenement = { w: 150, h: 270, make: function () {
    var r = rng(606), s = '', i, j, x;
    s += R(26, 22, 98, 13, C.coral);
    s += R(8, 34, 134, 13, C.coral); s += R(8, 34, 134, 3, C.coral2);
    s += R(10, 47, 130, 223, C.sand1);
    s += R(10, 47, 14, 223, C.sand2);
    s += R(126, 47, 14, 223, C.sand0);
    s += R(22, 14, 18, 14, C.navy3); s += R(110, 16, 16, 12, C.navy3);
    for (j = 0; j < 5; j++) {
      var fy = 58 + j * 33;
      for (i = 0; i < 3; i++) {
        var wx = 26 + i * 38;
        s += R(wx, fy, 18, 21, cell(r, 0.48, C.gold, C.goldHi));
        s += R(wx + 7, fy, 4, 21, C.sand0, ' opacity="0.75"');
        s += R(wx - 2, fy + 20, 22, 3, C.sand3);
      }
      if (j === 1 || j === 3) s += R(20, fy - 3, 108, 6, C.coral2);
      if (j === 0 || j === 2 || j === 4) {
        s += R(60, fy + 11, 26, 1.6, C.sand0);
        for (x = 62; x < 86; x += 5) s += R(x, fy + 12, 1.4, 8, C.sand0, ' opacity="0.8"');
      }
    }
    s += A(56, 224, 38, 38, C.darkWin); s += A(62, 232, 26, 30, C.gold);
    s += R(0, 258, 150, 12, C.dark);
    return svgWrap(150, 270, 'tenement', s);
  } };

  // G. Neighbourhood mosque with dome and minaret
  ART.mosque = { w: 160, h: 250, make: function () {
    var s = '';
    s += R(0, 232, 160, 18, C.dark);
    // minaret
    s += R(120, 54, 16, 182, C.sand2);
    s += R(120, 54, 5, 182, C.sand3); s += R(131, 54, 5, 182, C.sand0);
    s += R(115, 102, 26, 7, C.sand4); s += R(113, 102, 30, 3, C.trim);
    s += P('M120 54 Q128 32 136 54 Z', C.trim);
    s += L(128, 34, 128, 24, C.trim, 2) + CIR(128, 23, 2.6, C.goldHi);
    s += R(126, 64, 4, 24, C.dark);
    // hall
    s += R(14, 118, 106, 120, C.sand1);
    s += R(14, 118, 12, 120, C.sand2);
    s += R(14, 118, 106, 4, C.sand3);
    // dome
    s += R(44, 102, 46, 16, C.sand2);
    s += P('M34 104 Q67 34 100 104 Z', C.trim);
    s += P('M34 104 Q52 54 67 44 Q56 70 52 104 Z', C.goldHi, ' opacity="0.3"');
    s += L(67, 69, 67, 58, C.trim, 2.5) + CIR(67, 56, 3, C.goldHi);
    // arches
    s += A(30, 128, 16, 24, C.amber); s += A(58, 128, 16, 24, C.amber); s += A(86, 128, 16, 24, C.amber);
    s += A(22, 166, 26, 58, C.gold); s += A(56, 166, 26, 58, C.goldHi); s += A(90, 166, 24, 58, C.gold);
    return svgWrap(160, 250, 'mosque', s);
  } };

  // ============================================================
  //  LANDMARKS
  // ============================================================
  // Burj Khalifa — stepped needle with a lit beacon
  ART.khalifa = { w: 140, h: 360, make: function () {
    var lv = [[360, 62], [326, 56], [324, 45], [304, 43], [302, 34], [272, 32], [270, 25], [234, 23], [232, 18], [194, 17], [192, 12], [152, 11], [150, 7], [112, 6], [110, 4], [78, 3.4], [76, 2.2], [16, 1.6], [0, 0.8]];
    var pts = [], i;
    for (i = 0; i < lv.length; i++) pts.push((70 - lv[i][1]) + ' ' + lv[i][0]);
    for (i = lv.length - 1; i >= 0; i--) pts.push((70 + lv[i][1]) + ' ' + lv[i][0]);
    var s = '';
    s += P('M' + pts.join(' L') + ' Z', C.navy2);
    // lit left facet and shaded right facet
    var lp = [], rp = [];
    for (i = 0; i < lv.length; i++) lp.push((70 - lv[i][1]) + ' ' + lv[i][0]);
    for (i = lv.length - 1; i >= 0; i--) lp.push((70 - lv[i][1] * 0.42) + ' ' + lv[i][0]);
    for (i = 0; i < lv.length; i++) rp.push((70 + lv[i][1] * 0.55) + ' ' + lv[i][0]);
    for (i = lv.length - 1; i >= 0; i--) rp.push((70 + lv[i][1]) + ' ' + lv[i][0]);
    s += P('M' + lp.join(' L') + ' Z', C.navy3);
    s += P('M' + rp.join(' L') + ' Z', C.navy0, ' opacity="0.75"');
    // gold light lines on the shoulders
    for (i = 2; i < lv.length - 2; i += 2) {
      var y = lv[i][0], hw = lv[i][1];
      s += L(70 - hw, y, 70 + hw, y, C.gold, i < 8 ? 1.6 : 1.2, ' opacity="0.75"');
    }
    // a few lit floors
    var r = rng(909);
    for (i = 0; i < 34; i++) {
      var yy = 80 + Math.floor(r() * 260);
      var side = r() < 0.5 ? -1 : 1;
      var hw2 = 2 + (yy / 360) * 22 * r();
      s += R(70 + side * hw2 - 4, yy, 7, 2.2, r() < 0.35 ? C.goldHi : C.gold, ' opacity="' + (0.5 + r() * 0.5).toFixed(2) + '"');
    }
    s += L(70, 0, 70, 18, C.goldHi, 1.6);
    s += CIR(70, 4, 3.2, C.goldHi);
    s += CIR(70, 4, 8, C.gold, ' opacity="0.22"');
    return svgWrap(140, 360, 'khalifa', s);
  } };

  // Burj Al Arab — the sail hotel on its island
  ART.sail = { w: 190, h: 260, make: function () {
    var s = '';
    // island + waves
    s += P('M48 250 Q95 240 146 250 L150 260 L44 260 Z', C.sand1);
    s += R(40, 256, 112, 4, C.navy4, ' opacity="0.8"');
    // mast / spire
    s += L(62, 74, 62, 30, C.steelHi, 2.4);
    s += L(80, 84, 80, 44, C.steelHi, 2);
    s += L(54, 38, 110, 58, C.steelHi, 1.6);
    // curved sail body
    s += P('M62 250 L62 74 Q116 86 152 150 Q164 176 168 250 Z', C.navy1);
    // lit glass front (inner sail)
    s += P('M78 248 L78 96 Q118 108 142 156 Q152 182 154 248 Z', '#2b5587');
    // gold curved lit edge
    s += P('M62 74 Q116 86 152 150 Q164 176 168 250 L162 250 Q158 180 147 153 Q112 92 62 80 Z', C.gold, ' opacity="0.9"');
    // floor lines on the glass
    for (var j = 0; j < 12; j++) {
      var y = 112 + j * 11.5;
      s += L(82, y, 152 - (j * 0.4), y, C.navy0, 1.1, ' opacity="0.5"');
    }
    // balconies (gold flecks)
    var r = rng(808);
    for (var k = 0; k < 22; k++) {
      var yy = 118 + Math.floor(r() * 124);
      s += R(94 + r() * 42, yy, 5, 2, r() < 0.5 ? C.goldHi : C.gold, ' opacity="' + (0.55 + r() * 0.4).toFixed(2) + '"');
    }
    // spine
    s += L(62, 76, 62, 250, C.trimHi, 2.2);
    // helipad disc
    s += L(44, 96, 62, 92, C.steel, 3);
    s += CIR(38, 90, 15, C.navy3);
    s += CIR(38, 90, 15, 'none', ' stroke="' + C.goldHi + '" stroke-width="2.2"');
    s += CIR(38, 90, 3, C.goldHi);
    // base doors glow
    s += R(86, 232, 52, 16, C.gold, ' opacity="0.85"');
    for (var i = 0; i < 4; i++) s += R(90 + i * 13, 232, 2, 16, C.navy1);
    return svgWrap(190, 260, 'sail', s);
  } };

  // Atlantis, The Palm — coral palace with great arch and palms
  ART.atlantis = { w: 250, h: 200, make: function () {
    var s = '', i, j;
    // palms behind
    s += L(30, 182, 26, 132, C.trunk, 4); s += L(220, 182, 224, 136, C.trunk, 4);
    var fr = [[-16, -8], [-12, -18], [0, -20], [12, -18], [16, -8]];
    for (i = 0; i < 5; i++) {
      s += P('M26 132 Q' + (26 + fr[i][0]) + ' ' + (132 + fr[i][1]) + ' ' + (26 + fr[i][0] * 2.2) + ' ' + (128 + fr[i][1] * 1.5) + ' Q' + (26 + fr[i][0] * 0.6) + ' ' + (134 + fr[i][1] * 0.5) + ' 26 134 Z', i % 2 ? C.palm1 : C.palm0);
      s += P('M224 136 Q' + (224 + fr[i][0]) + ' ' + (136 + fr[i][1]) + ' ' + (224 + fr[i][0] * 2.2) + ' ' + (132 + fr[i][1] * 1.5) + ' Q' + (224 + fr[i][0] * 0.6) + ' ' + (138 + fr[i][1] * 0.5) + ' 224 138 Z', i % 2 ? C.palm0 : C.palm1);
    }
    // base
    s += R(0, 184, 250, 16, C.dark);
    // side wings
    s += R(24, 108, 62, 78, C.coral);
    s += R(164, 108, 62, 78, C.coral);
    s += R(24, 108, 62, 5, C.coral2); s += R(164, 108, 62, 5, C.coral2);
    // side towers
    s += R(10, 84, 26, 102, C.coral2); s += R(214, 84, 26, 102, C.coral2);
    s += R(10, 84, 26, 4, C.trim); s += R(214, 84, 26, 4, C.trim);
    s += P('M10 84 L23 64 L36 84 Z', C.coral); s += P('M214 84 L227 64 L240 84 Z', C.coral);
    // centre block
    s += R(84, 70, 82, 116, C.coral2);
    s += R(84, 70, 82, 5, C.trim);
    s += R(96, 52, 58, 20, C.coral);
    s += P('M96 52 Q125 24 154 52 Z', C.trim);
    s += L(125, 40, 125, 30, C.trim, 2) + CIR(125, 29, 2.6, C.goldHi);
    // great arch
    s += A(104, 106, 42, 80, C.dark);
    s += A(112, 116, 26, 70, C.navy1);
    s += R(96, 100, 58, 6, C.trimHi);
    // windows
    for (j = 0; j < 4; j++) {
      var wy = 122 + j * 16;
      for (i = 0; i < 3; i++) {
        s += R(34 + i * 16, wy, 8, 10, C.gold);
        s += R(174 + i * 16, wy, 8, 10, C.gold);
      }
      s += R(90, wy, 8, 10, C.goldHi);
      s += R(152, wy, 8, 10, C.goldHi);
    }
    for (i = 0; i < 6; i++) { s += R(18, 118 + i * 12, 10, 6, C.gold); s += R(222, 118 + i * 12, 10, 6, C.gold); }
    // crenellations
    for (i = 10; i < 62; i += 12) s += R(i, 78, 7, 7, C.coral);
    for (i = 164; i < 238; i += 12) s += R(i + 24, 78, 7, 7, C.coral);
    return svgWrap(250, 200, 'atlantis', s);
  } };

  // Dubai Frame — golden picture frame
  ART.frame = { w: 170, h: 250, make: function () {
    var s = '', i, j;
    s += R(0, 236, 170, 14, C.dark);
    // outer frame with slight perspective
    s += P('M14 244 L26 12 L144 12 L156 244 L130 244 L124 44 L46 44 L40 244 Z', C.trim);
    // gold facets
    s += P('M14 244 L26 12 L44 12 L34 244 Z', C.trimHi, ' opacity="0.7"');
    s += P('M144 12 L156 244 L138 244 L130 36 Z', C.amber, ' opacity="0.7"');
    s += P('M26 12 L144 12 L140 24 L30 24 Z', C.goldHi, ' opacity="0.85"');
    // pattern grid on the frame
    for (j = 0; j < 15; j++) {
      s += L(18, 34 + j * 14, 48, 34 + j * 14, C.sand0, 1.2, ' opacity="0.55"');
      s += L(150, 34 + j * 14, 121, 34 + j * 14, C.sand0, 1.2, ' opacity="0.55"');
    }
    for (i = 0; i < 3; i++) {
      s += L(24 + i * 8, 30, 26 + i * 12, 244, C.sand0, 1.2, ' opacity="0.5"');
      s += L(146 - i * 8, 30, 144 - i * 12, 244, C.sand0, 1.2, ' opacity="0.5"');
    }
    // frame top band windows
    s += L(30, 24, 140, 24, C.amber, 1.5);
    // base steps
    s += R(4, 244, 162, 6, C.sand3);
    return svgWrap(170, 250, 'frame', s);
  } };

  // Museum of the Future — the calligraphy torus
  ART.museum = { w: 230, h: 210, make: function () {
    var s = '', i, j;
    s += R(0, 194, 230, 16, C.dark);
    // mound base
    s += P('M22 196 Q30 158 70 150 L160 150 Q200 158 208 196 Z', '#1c4a52');
    s += P('M22 196 Q30 158 70 150 L98 150 Q60 166 52 196 Z', '#2b6a6c', ' opacity="0.75"');
    // glow openings at base
    for (i = 0; i < 6; i++) s += R(74 + i * 14, 172, 8, 20, i % 2 ? C.gold : C.amber, ' opacity="0.85"');
    // torus ring: outer ellipse minus inner (even-odd)
    s += P('M115 22 C172 22 212 52 212 92 C212 128 172 150 115 150 C58 150 18 128 18 92 C18 52 58 22 115 22 Z ' +
           'M115 64 C146 64 168 76 168 93 C168 110 146 122 115 122 C84 122 62 110 62 93 C62 76 84 64 115 64 Z', '#2c6f73', ' fill-rule="evenodd"');
    // ring lit rim
    s += P('M115 22 C172 22 212 52 212 92 C212 100 208 108 202 114 C206 104 204 92 198 84 C184 58 152 34 115 34 C78 34 46 58 32 84 C26 92 24 104 28 114 C22 108 18 100 18 92 C18 52 58 22 115 22 Z', '#7fe0d6', ' opacity="0.55"');
    // calligraphy-like diagonal strokes & windows on the ring
    var r = rng(707);
    for (i = 0; i < 40; i++) {
      var side = i % 2 ? 1 : -1;
      var px = 115 + side * (52 + r() * 36);
      var py = 34 + r() * 76;
      if (py > 60 && py < 128 && Math.abs(px - 115) < 66) continue;
      s += L(px, py, px + side * 10, py + 12, r() < 0.5 ? C.goldHi : C.gold, 1.8, ' opacity="' + (0.5 + r() * 0.45).toFixed(2) + '"');
    }
    // window slits around front
    for (i = 0; i < 9; i++) {
      var a = (-64 + i * 16) * Math.PI / 180;
      var x1 = 115 + Math.sin(a) * 84, y1 = 96 - Math.cos(a) * 34 + 30;
      s += R(x1 - 4, 82 + Math.cos(a) * 34, 8, 10, i % 3 === 1 ? C.goldHi : C.gold, ' opacity="0.8"');
    }
    // gold ring line
    s += P('M115 64 C146 64 168 76 168 93 C168 110 146 122 115 122 C84 122 62 110 62 93 C62 76 84 64 115 64 Z', 'none', ' stroke="' + C.gold + '" stroke-width="2.2" opacity="0.85"');
    return svgWrap(230, 210, 'museum', s);
  } };

  // ============================================================
  //  CORRIDOR PLAN (one-point perspective)
  // ============================================================
  // The camera sits near the bottom centre and looks down a corridor.
  // Buildings line both walls and shrink toward one vanishing point at the
  // top centre of the globe. Scroll moves the camera forward, so buildings
  // grow and slide off the screen edges while new ones come out of the distance.
  //
  // Landmarks ride in with the scroll, one group per slide (act k sits at
  // scroll f = k + 0.5):
  //   slide 1: Burj Khalifa (left)
  //   slide 3: Atlantis/Palm (left) + Burj Al Arab (right)
  //   slide 5: Dubai Frame (left) + Museum of the Future (right)
  //   slide 9: Burj Khalifa (left) + Burj Al Arab (right) for the closing
  //   at = slide index; side = -1 left / +1 right;
  //   lane = lateral distance (bigger = closer to the screen edge);
  //   h = height; dz = distance ahead of the camera when the slide is at full size.
  var LANDMARKS = [
    { key: 'khalifa',  at: 0, side: -1, lane: 1.22, h: 1.42, dz: 2.0 },
    { key: 'atlantis', at: 2, side: -1, lane: 1.12, h: 0.95, dz: 2.0 },
    { key: 'sail',     at: 2, side:  1, lane: 1.20, h: 1.35, dz: 2.0 },
    { key: 'frame',    at: 4, side: -1, lane: 1.18, h: 1.30, dz: 2.0 },
    { key: 'museum',   at: 4, side:  1, lane: 1.12, h: 1.20, dz: 2.05 },
    { key: 'khalifa',  at: 8, side: -1, lane: 1.22, h: 1.42, dz: 2.0 },
    { key: 'sail',     at: 8, side:  1, lane: 1.20, h: 1.35, dz: 2.0 }
  ];
  // world heights of the regular homes (camera height is about 0.56 on desktop)
  var BLD_H = { villa: 0.60, barjeel: 0.86, mosque: 0.98, tenement: 1.02, apartment: 1.22, towerC: 1.55, glass: 1.85 };
  var WALL = [
    'glass', 'towerC', 'apartment', 'tenement', 'barjeel', 'mosque', 'villa', 'glass', 'apartment', 'towerC',
    'tenement', 'mosque', 'barjeel', 'villa', 'glass', 'apartment', 'towerC', 'tenement', 'barjeel', 'mosque',
    'apartment', 'villa', 'towerC', 'tenement', 'glass', 'barjeel'
  ];
  var N_WALL = WALL.length;
  var Z_NEAR = 0.72, Z_FAR = 26, Z_SPAN = Z_FAR - Z_NEAR; // depth range of the corridor
  var SPACING = 10;      // world depth the camera travels per act
  var Z_UNIT = 5;        // world depth at which an act is at full size

  // ============================================================
  //  RUNTIME
  // ============================================================
  var mountedIdx = -1;
  var cityEl, orbitEl, orbitPath, orbitG, orbitTp, actsEl, uiEl, stepEl, cueEl;
  var blds = [];        // { el, side, lane, z0, h, ar, fixed }
  var actEls = [];      // { el, tag, words:[inner], kicker, body, n }
  var lastGeo = '';
  var activeAct = -1;

  function norm(a) { a = ((a + 180) % 360 + 360) % 360 - 180; return a; }
  function ss(a, b, x) { var t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]; }); }

  function has(c) { return !!(c && c.acts && c.acts.length); }

  function mount(city, idx) {
    cityEl = cityEl || document.getElementById('day-city');
    orbitEl = orbitEl || document.getElementById('day-orbit');
    orbitPath = orbitPath || document.getElementById('day-orbit-path');
    orbitG = orbitG || document.getElementById('day-orbit-g');
    orbitTp = orbitTp || document.getElementById('day-orbit-tp');
    actsEl = actsEl || document.getElementById('day-acts');
    uiEl = uiEl || document.getElementById('day-ui');
    stepEl = stepEl || document.getElementById('day-step');
    cueEl = cueEl || document.getElementById('day-cue');
    if (!cityEl || !actsEl) return;
    if (mountedIdx === idx) return;

    // corridor walls + landmarks
    var html = '';
    blds = [];
    function addBuilding(key, side, lane, z0, h, fixed) {
      var art = ART[key];
      if (!art) return;
      html += '<div class="city-bld"><div class="city-bld-in">' + art.make() + '</div></div>';
      blds.push({ key: key, side: side, lane: lane, z0: z0, h: h, ar: art.w / art.h, fixed: !!fixed });
    }
    var r = rng(4242);
    var step = Z_SPAN / N_WALL;
    for (var side = -1; side <= 1; side += 2) {
      for (var i = 0; i < N_WALL; i++) {
        var key = WALL[(i * 3 + (side > 0 ? 7 : 0)) % N_WALL];
        var lane = 0.86 + r() * 0.26;
        var hh = BLD_H[key] * (0.86 + r() * 0.34);
        addBuilding(key, side, lane, (i + r() * 0.7) * step, hh, false);
      }
    }
    for (i = 0; i < LANDMARKS.length; i++) {
      var lm = LANDMARKS[i];
      addBuilding(lm.key, lm.side, lm.lane, (lm.at + 0.5) * SPACING + lm.dz, lm.h, true);
    }
    cityEl.innerHTML = html;
    var els = cityEl.querySelectorAll('.city-bld');
    for (i = 0; i < blds.length; i++) { blds[i].el = els[i]; blds[i].vis = null; }

    // acts
    var acts = city.acts || [];
    var ah = '';
    actEls = [];
    acts.forEach(function (a, k) {
      var words = [];
      var lines = (a.lines || []).map(function (ln, li) {
        var ws = String(ln).split(/\s+/).filter(Boolean).map(function (w) {
          words.push(w);
          return '<span class="wd"><span class="wd-i">' + esc(w) + '</span></span>';
        }).join(' ');
        return '<span class="act-line' + (li === (a.lines || []).length - 1 ? ' is-accent' : '') + '">' + ws + '</span>';
      }).join('');
      ah += '<div class="act" data-act="' + k + '">' +
        '<p class="act-kicker">' + esc(a.tag || '') + '</p>' +
        '<h2 class="act-title">' + lines + '</h2>' +
        '<p class="act-body">' + esc(a.body || '') + '</p>' +
        '</div>';
      actEls.push({ tag: a.tag || '', n: words.length });
    });
    actsEl.innerHTML = ah;
    var aels = actsEl.querySelectorAll('.act');
    for (i = 0; i < aels.length; i++) {
      var el = aels[i];
      actEls[i].el = el;
      actEls[i].words = Array.prototype.slice.call(el.querySelectorAll('.wd-i'));
      actEls[i].kicker = el.querySelector('.act-kicker');
      actEls[i].body = el.querySelector('.act-body');
    }
    activeAct = -1;

    // orbit text on the globe face
    var orbit = String(city.orbit || 'Habibi \u2726 my love \u2726 ');
    if (orbitTp) orbitTp.textContent = new Array(9).join(orbit);
    mountedIdx = idx;
    lastGeo = '';
  }

  function update(f, vis, W, H, R, cx, cy, time, reduced) {
    if (mountedIdx < 0) return;
    var total = actEls.length;
    if (!total) return;
    var maxF = total; // scroll range 0..total
    f = clamp(f, 0, maxF);

    // overall layer visibility
    cityEl.style.opacity = vis.toFixed(3);
    actsEl.style.opacity = vis.toFixed(3);
    if (orbitEl) orbitEl.style.opacity = vis.toFixed(3);
    if (vis <= 0.001) return;

    // ---- corridor geometry: vanishing point at the top centre of the globe ----
    var vy = H * 0.5;
    var A = 0.62 * W;               // perspective scale at depth 1
    var K = H / W;                  // camera height (world units)
    var tall = clamp((H / W) / 0.5625 * 0.62, 1, 1.7); // taller homes on narrow screens
    var geo = W + '|' + H + '|' + R.toFixed(1) + '|' + cy.toFixed(1);
    var ro = R * 0.70;              // orbit text radius (sits on the globe face)
    if (geo !== lastGeo) {
      lastGeo = geo;
      if (orbitEl) {
        orbitEl.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
        orbitEl.style.fontSize = Math.max(15, Math.min(30, R * 0.030)).toFixed(1) + 'px';
      }
      if (orbitPath) {
        orbitPath.setAttribute('d', 'M ' + cx + ' ' + (cy - ro) + ' A ' + ro + ' ' + ro + ' 0 1 1 ' + cx + ' ' + (cy + ro) + ' A ' + ro + ' ' + ro + ' 0 1 1 ' + cx + ' ' + (cy - ro));
      }
    }

    // ---- buildings + landmarks: fly forward along the corridor ----
    var camZ = f * SPACING;
    for (var i = 0; i < blds.length; i++) {
      var b = blds[i];
      var z = b.z0 - camZ;
      if (b.fixed) {
        if (z > Z_FAR + 2 || z < 0.5) {
          if (b.vis !== false) { b.vis = false; b.el.style.opacity = '0'; }
          continue;
        }
      } else {
        z = ((z - Z_NEAR) % Z_SPAN + Z_SPAN) % Z_SPAN + Z_NEAR;
      }
      b.vis = true;
      var alpha = ss(Z_FAR, Z_FAR * 0.62, z) * ss(0.66, 1.12, z) * vis;
      var sc = A / z;
      var hp = b.h * (b.fixed ? 1 : tall) * sc;
      var wp = b.ar * hp;
      var x = cx + b.side * b.lane * sc;
      var yb = vy + K * sc;
      b.el.style.width = wp.toFixed(1) + 'px';
      b.el.style.height = hp.toFixed(1) + 'px';
      b.el.style.transform = 'translate3d(' + (x - wp / 2).toFixed(1) + 'px,' + (yb - hp).toFixed(1) + 'px,0)';
      b.el.style.opacity = alpha.toFixed(3);
      b.el.style.zIndex = String(Math.max(1, Math.round(3000 / z)));
    }

    // ---- orbit text ----
    if (orbitG) {
      var ang = (reduced ? 0 : time * 1.6) + f * 22;
      orbitG.setAttribute('transform', 'rotate(' + ang.toFixed(2) + ' ' + cx + ' ' + cy + ')');
    }

    // ---- acts: text waits in the distance and flies toward the camera ----
    // act k sits at world depth (k + 1) * SPACING, so at scroll f its relative
    // depth is t = 2 * (k + 1 - f): t = 2 small in the distance, 1 full size,
    // 0 passing through the camera. Text converges to the vanishing point.
    var yc = H * 0.37;
    for (var k = 0; k < total; k++) {
      var Ae = actEls[k];
      var el = Ae.el;
      var t = 2 * (k + 1 - f);
      var alphaA = ss(2.62, 1.55, t) * ss(0.34, 0.78, t);
      if (t <= 0.3 || alphaA <= 0.002) {
        if (Ae.vis !== false) { Ae.vis = false; el.style.visibility = 'hidden'; el.setAttribute('aria-hidden', 'true'); }
        continue;
      }
      if (Ae.vis !== true) { Ae.vis = true; el.style.visibility = 'visible'; el.setAttribute('aria-hidden', 'false'); }
      var s = 1 / t;
      var ty = vy + (yc - vy) / t;
      el.style.left = cx.toFixed(1) + 'px';
      el.style.top = ty.toFixed(1) + 'px';
      el.style.opacity = alphaA.toFixed(3);
      el.style.transform = 'translate(-50%,-50%) scale(' + s.toFixed(3) + ')';
      el.style.zIndex = String(Math.round(2000 + 1000 / t));

      // words rise in one by one as the act approaches
      var p = ss(2.15, 1.70, t);
      var n = Ae.n || 1;
      for (var j = 0; j < Ae.words.length; j++) {
        var w0 = (j / n) * 0.55;
        var rin = ss(w0, w0 + 0.45, p);
        var y = (1 - rin) * 112;
        var w = Ae.words[j];
        var cur = 'translate3d(0,' + y.toFixed(2) + '%,0)';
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
        stepEl.textContent = (act + 1 < 10 ? '0' : '') + (act + 1) + ' / ' + (total < 10 ? '0' : '') + total + tag;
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
