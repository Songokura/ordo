/* Изометрический рисовальщик: сцены собираются из простых объёмов */
(function () {
  'use strict';
  var U = 56, CX = Math.cos(Math.PI / 6), UID = 0;
  var PAL = {
    bg: '#EFECE6', white: '#FBFAF7', graph: '#2A2A2A', wood: '#D9B48A', wood2: '#C49C6E',
    red: '#D7322B', glass: '#CFE2E4', wall: '#E7E2D9', steel: '#BDB8AE', green: '#2E8B57',
    floor: '#E4DED4', skin: '#E6C7A6', ink2: '#4A4743'
  };
  function r1(n) { return Math.round(n * 10) / 10; }
  function h2(c) { c = c.replace('#', ''); return [parseInt(c.substr(0, 2), 16), parseInt(c.substr(2, 2), 16), parseInt(c.substr(4, 2), 16)]; }
  function mix(a, b, t) {
    var A = h2(a), B = h2(b), o = '#';
    for (var i = 0; i < 3; i++) { var v = Math.round(A[i] + (B[i] - A[i]) * t).toString(16); o += v.length < 2 ? '0' + v : v; }
    return o;
  }
  function poly(pts, fill, extra) {
    return '<polygon points="' + pts.join(' ') + '" fill="' + fill + '"' + (extra || ' stroke="' + fill + '" stroke-width=".7" stroke-linejoin="round"') + '/>';
  }
  function Model(o) {
    o = o || {};
    this.it = []; this.gh = []; this.defs = ''; this.mir = !!o.mirror;
    this.bb = [1e9, 1e9, -1e9, -1e9]; this.uid = 'i' + (++UID); this.n = 0;
  }
  var M = Model.prototype;
  M.Pn = function (x, y, z) {
    if (this.mir) { var t = x; x = y; y = t; }
    var sx = (x - y) * CX * U, sy = (x + y) * 0.5 * U - (z || 0) * U, b = this.bb;
    if (!this.noTrack) { if (sx < b[0]) b[0] = sx; if (sy < b[1]) b[1] = sy; if (sx > b[2]) b[2] = sx; if (sy > b[3]) b[3] = sy; }
    return [sx, sy];
  };
  M.P = function (x, y, z) { var p = this.Pn(x, y, z); return r1(p[0]) + ',' + r1(p[1]); };
  M.add = function (bb, svg, o) {
    o = o || {};
    this.it.push({ bb: bb, svg: svg, s: o.s || 0, cls: o.cls || '', at: o.at || '', i: this.n++ });
    return this;
  };
  M.box = function (x, y, z, w, d, h, c, o) {
    o = o || {};
    var self = this, P = function (a, b, cc) { return self.P(a, b, cc); }, a = '';
    var ct = o.t || mix(c, '#ffffff', 0.24), cl = o.l || c, cr = o.r || mix(c, '#1d1814', 0.17);
    var ex = null;
    if (o.op != null) ex = ' fill-opacity="' + o.op + '"' + (o.stroke ? ' stroke="' + o.stroke + '" stroke-width="1" stroke-opacity=".9" stroke-linejoin="round"' : '');
    if (o.sh !== false && z < 0.2 && h > 0.3 && o.op == null) {
      var L = Math.min(h * 0.4, 0.7);
      a += '<polygon points="' + [P(x + w, y, z), P(x + w + L, y + L * 0.25, z), P(x + w + L, y + d + L * 0.25, z), P(x + w, y + d, z)].join(' ') + '" fill="#2A2A2A" fill-opacity=".08"/>';
    }
    a += poly([P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)], ct, ex);
    a += poly([P(x, y + d, z + h), P(x + w, y + d, z + h), P(x + w, y + d, z), P(x, y + d, z)], cl, ex);
    a += poly([P(x + w, y, z + h), P(x + w, y + d, z + h), P(x + w, y + d, z), P(x + w, y, z)], cr, ex);
    function fo(q) { return q[5] != null && q[5] < 1 ? ' fill-opacity="' + q[5] + '"' : null; }
    (o.L || []).forEach(function (q) {
      a += poly([P(x + q[0] * w, y + d, z + q[1] * h), P(x + q[2] * w, y + d, z + q[1] * h), P(x + q[2] * w, y + d, z + q[3] * h), P(x + q[0] * w, y + d, z + q[3] * h)], q[4], fo(q));
    });
    (o.R || []).forEach(function (q) {
      a += poly([P(x + w, y + q[0] * d, z + q[1] * h), P(x + w, y + q[2] * d, z + q[1] * h), P(x + w, y + q[2] * d, z + q[3] * h), P(x + w, y + q[0] * d, z + q[3] * h)], mix(q[4], '#1d1814', 0.12), fo(q));
    });
    (o.T || []).forEach(function (q) {
      a += poly([P(x + q[0] * w, y + q[1] * d, z + h), P(x + q[2] * w, y + q[1] * d, z + h), P(x + q[2] * w, y + q[3] * d, z + h), P(x + q[0] * w, y + q[3] * d, z + h)], q[4], fo(q));
    });
    if (o.grid) {
      var g = o.grid, dd = '', i;
      for (i = 1; i < g[0]; i++) dd += 'M' + P(x + w * i / g[0], y, z + h) + 'L' + P(x + w * i / g[0], y + d, z + h);
      for (i = 1; i < g[1]; i++) dd += 'M' + P(x, y + d * i / g[1], z + h) + 'L' + P(x + w, y + d * i / g[1], z + h);
      a += '<path d="' + dd + '" fill="none" stroke="' + (g[2] || '#2A2A2A') + '" stroke-opacity="' + (g[3] || 0.08) + '" stroke-width="1"/>';
    }
    return this.add([x, y, z, x + w, y + d, z + h], a, o);
  };
  M.flat = function (x, y, z, w, d, fill, o) {
    o = o || {};
    var a = '<polygon points="' + [this.P(x, y, z), this.P(x + w, y, z), this.P(x + w, y + d, z), this.P(x, y + d, z)].join(' ') + '" fill="' + fill + '"' + (o.a || '') + '/>';
    return this.add([x, y, z, x + w, y + d, z], a, o);
  };
  M.cyl = function (x, y, z, r, h, c, o) {
    o = o || {};
    var p = this.Pn(x, y, z), rx = r * U * 1.2247, ry = r * U * 0.7071, ty = p[1] - h * U;
    this.Pn(x - r, y + r, z); this.Pn(x + r, y - r, z + h); this.Pn(x, y, z + h + r);
    var a = '';
    if (o.sh !== false && z < 0.2 && h > 0.3) a += '<ellipse cx="' + r1(p[0] + rx * 0.5) + '" cy="' + r1(p[1] + ry * 0.3) + '" rx="' + r1(rx * 1.1) + '" ry="' + r1(ry) + '" fill="#2A2A2A" fill-opacity=".08"/>';
    a += '<path d="M' + r1(p[0] - rx) + ',' + r1(ty) + 'L' + r1(p[0] - rx) + ',' + r1(p[1]) + 'A' + r1(rx) + ',' + r1(ry) + ' 0 0 0 ' + r1(p[0] + rx) + ',' + r1(p[1]) + 'L' + r1(p[0] + rx) + ',' + r1(ty) + 'Z" fill="' + (o.l || mix(c, '#1d1814', 0.1)) + '"/>';
    a += '<ellipse cx="' + r1(p[0]) + '" cy="' + r1(ty) + '" rx="' + r1(rx) + '" ry="' + r1(ry) + '" fill="' + (o.t || mix(c, '#ffffff', 0.22)) + '"/>';
    return this.add([x - r, y - r, z, x + r, y + r, z + h], a, o);
  };
  M.blob = function (x, y, z, r, c, o) {
    var p = this.Pn(x, y, z), R = r * U;
    this.Pn(x, y, z + r * 2);
    var a = '<circle cx="' + r1(p[0]) + '" cy="' + r1(p[1] - R) + '" r="' + r1(R) + '" fill="' + c + '"/>' +
      '<circle cx="' + r1(p[0] - R * 0.25) + '" cy="' + r1(p[1] - R * 1.3) + '" r="' + r1(R * 0.62) + '" fill="' + mix(c, '#ffffff', 0.18) + '"/>';
    return this.add([x - r * 0.6, y - r * 0.6, z, x + r * 0.6, y + r * 0.6, z + r * 2], a, o || {});
  };
  M.glow = function (x, y, z, r, c, o) {
    o = o || {};
    var p = this.Pn(x, y, z), id = this.uid + 'g' + this.n;
    this.defs += '<radialGradient id="' + id + '"><stop offset="0" stop-color="' + c + '" stop-opacity="' + (o.k || 0.85) + '"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></radialGradient>';
    var a = '<ellipse cx="' + r1(p[0]) + '" cy="' + r1(p[1]) + '" rx="' + r1(r * U * 1.2247) + '" ry="' + r1(r * U * 0.7071) + '" fill="url(#' + id + ')"/>';
    return this.add(o.bb || [x - 0.01, y - 0.01, z, x + 0.01, y + 0.01, z], a, o);
  };
  M.person = function (x, y, o) {
    o = o || {};
    var p = this.Pn(x, y, o.z || 0), c = o.c || PAL.ink2, k = o.k || 1;
    this.Pn(x, y, (o.z || 0) + 1.8);
    var a = '<g transform="translate(' + r1(p[0]) + ',' + r1(p[1]) + ') scale(' + k + ')">' +
      (o.noSh ? '' : '<ellipse cx="5" cy="1" rx="17" ry="7" fill="#2A2A2A" fill-opacity=".13"/>') +
      '<path d="M-8,-46L-6.5,0L-1,0L0,-32L1,0L6.5,0L8,-46Z" fill="' + (o.legs || mix(c, '#1d1814', 0.35)) + '"/>' +
      '<rect x="-11" y="-80" width="22" height="40" rx="9" fill="' + c + '"/>' +
      (o.bag ? '<rect x="9" y="-52" width="11" height="14" rx="2" fill="' + o.bag + '"/>' : '') +
      '<circle cx="0" cy="-89" r="8" fill="' + (o.head || PAL.skin) + '"/></g>';
    return this.add([x - 0.2, y - 0.2, o.z || 0, x + 0.2, y + 0.2, (o.z || 0) + 1.75], a, o);
  };
  M.spot = function (x, y, w, d, o) {
    o = o || {};
    var P = this.P.bind(this), id = this.uid + 'm';
    var dd = 'M' + P(x + w, y + d, 0) + 'L' + P(x, y + d, 0) + 'L' + P(x, y, 0) + 'L' + P(x + w, y, 0) + 'Z';
    this.defs += '<mask id="' + id + '" maskUnits="userSpaceOnUse" x="-4000" y="-4000" width="8000" height="8000"><path class="spot-m" d="' + dd + '" fill="none" stroke="#fff" stroke-width="8" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></mask>';
    var c = 0.22, cm = '';
    [[x, y, 1, 1], [x + w, y, -1, 1], [x + w, y + d, -1, -1], [x, y + d, 1, -1]].forEach(function (q) {
      cm += 'M' + P(q[0] + c * q[2], q[1], 0) + 'L' + P(q[0], q[1], 0) + 'L' + P(q[0], q[1] + c * q[3], 0);
    });
    var a = '<path class="spot-f" d="' + dd + '" fill="#D7322B" fill-opacity=".06"/>' +
      '<g mask="url(#' + id + ')"><path class="spot-l" d="' + dd + '" fill="none" stroke="#D7322B" stroke-width="2.4" stroke-dasharray="10 8" stroke-linejoin="round"/>' +
      '<path d="' + cm + '" fill="none" stroke="#D7322B" stroke-width="3" stroke-linecap="square"/></g>';
    return this.add([x, y, 0, x + w, y + d, 0], a, { cls: 'spot' });
  };
  M.ghost = function (x, y, z, w, d, h) {
    var P = this.P.bind(this);
    var dd = 'M' + P(x, y, z + h) + 'L' + P(x + w, y, z + h) + 'L' + P(x + w, y, z) + 'L' + P(x + w, y + d, z) + 'L' + P(x, y + d, z) + 'L' + P(x, y + d, z + h) + 'Z' +
      'M' + P(x + w, y + d, z + h) + 'L' + P(x, y + d, z + h) + 'M' + P(x + w, y + d, z + h) + 'L' + P(x + w, y, z + h) + 'M' + P(x + w, y + d, z + h) + 'L' + P(x + w, y + d, z);
    this.gh.push('<path class="gh" d="' + dd + '"/>');
    return this;
  };
  function before(A, B) {
    var e = 0.001, a = A.bb, b = B.bb;
    var dx = a[3] <= b[0] + e ? 1 : (b[3] <= a[0] + e ? -1 : 0);
    var dy = a[4] <= b[1] + e ? 1 : (b[4] <= a[1] + e ? -1 : 0);
    if (dx && dy && dx !== dy) return 0; /* на экране не пересекаются */
    var dz = a[5] <= b[2] + e ? 1 : (b[5] <= a[2] + e ? -1 : 0), xy = dx || dy;
    if (xy && dz && xy !== dz) return 0; /* выше и позади: решают соседи */
    return xy || dz;
  }
  M.sorted = function () {
    var it = this.it, n = it.length, out = [], deg = [], adj = [], i, j, r, done = [];
    for (i = 0; i < n; i++) { deg[i] = 0; adj[i] = []; }
    for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) {
      r = before(it[i], it[j]);
      if (r > 0) { adj[i].push(j); deg[j]++; } else if (r < 0) { adj[j].push(i); deg[i]++; }
    }
    for (var k = 0; k < n; k++) {
      var pick = -1;
      for (i = 0; i < n; i++) if (!done[i] && deg[i] === 0) { pick = i; break; }
      if (pick < 0) { var md = 1e9; for (i = 0; i < n; i++) if (!done[i] && deg[i] < md) { md = deg[i]; pick = i; } }
      done[pick] = 1; out.push(it[pick]);
      adj[pick].forEach(function (q) { deg[q]--; });
    }
    return out;
  };
  M.html = function () {
    var s = this.defs ? '<defs>' + this.defs + '</defs>' : '';
    this.sorted().forEach(function (t) {
      s += '<g class="pt' + (t.cls ? ' ' + t.cls : '') + '"' + (t.s ? ' data-s="' + t.s + '"' : '') + (t.at ? ' ' + t.at : '') + '>' + t.svg + '</g>';
    });
    if (this.gh.length) s += '<g class="ghs">' + this.gh.join('') + '</g>';
    return s;
  };
  M.viewBox = function (pad) {
    pad = pad == null ? 24 : pad; var b = this.bb;
    return [r1(b[0] - pad), r1(b[1] - pad), r1(b[2] - b[0] + pad * 2), r1(b[3] - b[1] + pad * 2)].join(' ');
  };
  window.ISO = { Model: Model, PAL: PAL, mix: mix, U: U, CX: CX };
})();
/* Сцены: помещения и изделия ORDO в одном и том же пятне на полу */
(function () {
  'use strict';
  var I = window.ISO, C = I.PAL, mix = I.mix;
  var SP = { x: 0.08, y: 0.08, w: 4.6, d: 3.6 };
  var ITEMS = [C.red, C.wood, C.graph, '#FFFFFF', '#8FB7BE', C.green, '#E9C46A'];

  function shelf(rows, per, seed, o) {
    o = o || {};
    var a = [[0.05, 0.04, 0.95, 0.97, o.back || '#2A2A2A', o.bo != null ? o.bo : 0.12]], r, j, s = seed || 1;
    for (r = 0; r < rows; r++) {
      var v0 = 0.04 + (0.93 / rows) * r;
      a.push([0.05, v0, 0.95, v0 + 0.022, o.line || '#FFFFFF', 0.95]);
      for (j = 0; j < per; j++) {
        s = (s * 9301 + 49297) % 233280;
        var q = s / 233280;
        if (q < 0.16) continue;
        var u0 = 0.09 + (0.82 / per) * j, hh = (0.93 / rows) * (0.38 + q * 0.4);
        a.push([u0, v0 + 0.022, u0 + (0.82 / per) * (0.55 + q * 0.3), v0 + 0.022 + hh, (o.items || ITEMS)[Math.floor(q * 97) % (o.items || ITEMS).length], 0.92]);
      }
    }
    return a;
  }
  function doors(n, c, o) {
    var a = [], i;
    for (i = 1; i < n; i++) a.push([i / n - 0.006, 0.03, i / n + 0.006, 0.97, '#2A2A2A', 0.28]);
    if (o !== false) for (i = 0; i < n; i++) a.push([(i + 0.5) / n - 0.012 + (i % 2 ? -0.38 / n : 0.38 / n), 0.42, (i + 0.5) / n + 0.012 + (i % 2 ? -0.38 / n : 0.38 / n), 0.6, c || C.graph, 0.8]);
    return a;
  }
  function top(m, x, y, z, w, d, c, s) { m.box(x - 0.04, y - 0.04, z, w + 0.08, d + 0.08, 0.06, c || C.graph, { s: s, sh: false }); }
  function table(m, x, y, w, d, h, s, tc, lc) {
    var t = 0.06;
    [[x, y], [x + w - t, y], [x, y + d - t], [x + w - t, y + d - t]].forEach(function (q) { m.box(q[0], q[1], 0, t, t, h - 0.05, lc || C.graph, { s: s, sh: false }); });
    m.box(x - 0.03, y - 0.03, h - 0.05, w + 0.06, d + 0.06, 0.05, tc || C.wood, { s: s, sh: false });
    m.flat(x + 0.1, y + 0.1, 0.004, w, d, '#2A2A2A', { a: ' fill-opacity=".07"', s: s });
  }
  function chair(m, x, y, s, c, back) {
    c = c || C.graph;
    m.box(x, y, 0, 0.42, 0.42, 0.44, c, { s: s, sh: false, l: mix(c, '#ffffff', 0.08) });
    if (back === 'x0') m.box(x, y, 0.44, 0.07, 0.42, 0.44, c, { s: s });
    else if (back === 'x1') m.box(x + 0.35, y, 0.44, 0.07, 0.42, 0.44, c, { s: s });
    else if (back === 'y1') m.box(x, y + 0.35, 0.44, 0.42, 0.07, 0.44, c, { s: s });
    else m.box(x, y, 0.44, 0.42, 0.07, 0.44, c, { s: s });
  }
  function stool(m, x, y, s, c, h, z) {
    h = h || 0.72; z = z || 0;
    m.cyl(x, y, z, 0.16, 0.03, C.graph, { s: s, sh: false });
    m.cyl(x, y, z + 0.03, 0.035, h - 0.1, C.graph, { s: s, sh: false });
    m.cyl(x, y, z + h - 0.07, 0.19, 0.07, c || C.wood, { s: s, sh: false });
  }
  function room(m, W, D, o) {
    o = o || {};
    var H = o.H || 2.75, wc = o.wall || C.wall, t = 0.16;
    m.box(-t, -t, -t, W + t, t, H + t, wc, { L: o.L, sh: false, t: mix(wc, '#ffffff', 0.5) });
    m.box(-t, 0, -t, t, D, H + t, wc, { R: o.R, sh: false, t: mix(wc, '#ffffff', 0.5) });
    m.box(0, 0, -t, W, D, t, o.slab || '#D8D1C5', { t: o.floor || C.floor, grid: o.grid, sh: false });
    m.glow(W * 0.62, D * 0.72, -t - 0.02, Math.max(W, D) * 0.95, '#2A2A2A', { k: 0.16, bb: [-9, -9, -1, 19, 19, -1] });
  }
  function ghostSet(m, a) { a.forEach(function (g) { m.ghost.apply(m, g); }); }

  /* 1. Торговый островок */
  function island(m, o) {
    if (o.env) {
      m.glow(2.6, 2.4, -0.03, 5.6, '#2A2A2A', { k: 0.12, bb: [-9, -9, -1, 19, 19, -1] });
      m.box(-0.9, -0.8, -0.02, 6.6, 5.6, 0.01, '#F6F3EE', { sh: false, t: '#F6F3EE', l: '#D9D3C8', r: '#CFC8BC', grid: [6, 5, '#2A2A2A', 0.13] });
      m.box(-0.7, 3.6, 0, 0.5, 0.5, 0.5, '#CFC8BC', {}); m.blob(-0.45, 3.85, 0.5, 0.4, '#3F9A68');
      m.box(4.9, -0.5, 0, 0.45, 1.7, 0.42, C.wood, { R: [[0, 0, 1, 0.25, C.graph, 0.8]] });
    }
    m.spot(SP.x, SP.y, SP.w, SP.d);
    m.box(0.3, 0.3, 0, 4.16, 3.16, 0.1, '#F7F4EF', { s: 1, sh: false, l: '#D9D3C8', r: '#CFC8BC' });
    m.box(0.55, 0.5, 0.1, 2.86, 0.65, 0.9, C.wood, { s: 2, L: doors(4, C.graph), sh: false });
    top(m, 0.55, 0.5, 1.0, 2.86, 0.65, C.graph, 3);
    m.box(3.54, 0.5, 0.1, 0.66, 2.7, 0.9, C.graph, { s: 2, sh: false, R: [[0.04, 0.12, 0.96, 0.2, C.red, 1]] });
    top(m, 3.54, 0.5, 1.0, 0.66, 2.7, '#3A3A3A', 3);
    m.box(3.72, 1.2, 1.07, 0.24, 0.24, 0.16, C.wood, { s: 4, sh: false });
    m.box(3.72, 1.75, 1.07, 0.24, 0.24, 0.24, C.red, { s: 4, sh: false });
    m.box(3.72, 2.3, 1.07, 0.24, 0.24, 0.12, '#FFFFFF', { s: 4, sh: false });
    m.box(3.6, 1.0, 1.06, 0.5, 1.9, 0.42, C.glass, { s: 4, op: 0.5, stroke: '#FFFFFF' });
    m.box(0.55, 2.55, 0.1, 1.9, 0.6, 0.5, C.wood, { s: 2, sh: false, L: doors(3, C.graph, false) });
    m.box(0.8, 2.75, 0.6, 0.25, 0.2, 0.2, C.graph, { s: 4, sh: false });
    m.box(1.3, 2.75, 0.6, 0.25, 0.2, 0.28, C.red, { s: 4, sh: false });
    m.box(1.8, 2.75, 0.6, 0.25, 0.2, 0.14, '#FFFFFF', { s: 4, sh: false });
    m.box(0.55, 2.55, 0.6, 1.9, 0.6, 0.46, C.glass, { s: 4, op: 0.5, stroke: '#FFFFFF' });
    m.box(0.55, 1.2, 0.1, 0.55, 1.15, 2.0, C.white, { s: 4, sh: false, R: shelf(4, 3, 7) });
    m.box(1.9, 0.62, 1.06, 0.34, 0.2, 0.3, C.graph, { s: 4, sh: false, L: [[0.08, 0.1, 0.92, 0.9, '#8FB7BE', 0.9]] });
    m.box(0.55, 0.36, 0.1, 0.1, 0.1, 2.35, C.graph, { s: 5, sh: false });
    m.box(4.1, 0.36, 0.1, 0.1, 0.1, 2.35, C.graph, { s: 5, sh: false });
    m.box(0.45, 0.28, 2.35, 3.85, 0.26, 0.52, '#B92A24', { s: 5, t: '#D9D4CB', r: '#8E1F1A' });
    m.box(0.45, 0.28, 2.35, 3.85, 0.262, 0.52, C.red, { cls: 'lit', t: '#FFFFFF', l: '#F0453D', r: '#B92A24', L: [[0.06, 0.3, 0.42, 0.7, '#FFFFFF', 0.95]] });
    m.glow(2.3, 1.9, 0.105, 2.3, '#FFE2A0', { cls: 'lit', k: 0.75, bb: [0.3, 0.3, 0.1, 4.46, 3.46, 0.1] });
    m.person(2.55, 1.75, { cls: 'lit', c: C.graph, z: 0.1 });
    m.person(1.5, 4.25, { cls: 'cust', c: '#6F8A91', bag: C.wood });
    ghostSet(m, [[0.55, 0.5, 0.1, 2.86, 0.65, 0.96], [3.5, 0.5, 0.1, 0.7, 2.7, 0.96], [0.55, 2.55, 0.1, 1.9, 0.6, 0.96], [0.55, 1.2, 0.1, 0.55, 1.15, 2.0], [0.45, 0.28, 2.35, 3.85, 0.26, 0.52]]);
  }

  /* 2. Аптека */
  function pharmacy(m) {
    room(m, 6, 5, { floor: '#F1EEE8', grid: [8, 7, '#2A2A2A', 0.08], R: [[0.74, 0.34, 0.95, 0.86, C.glass, 0.9], [0.842, 0.34, 0.848, 0.86, '#FFFFFF', 1]] });
    m.spot(SP.x, SP.y, SP.w, SP.d);
    for (var i = 0; i < 4; i++) m.box(0.62 + i * 1.0, 0.1, 0, 0.98, 0.4, 2.1, C.white, { s: 1 + (i % 2), L: shelf(5, 5, 11 + i * 7), sh: false });
    m.box(0.62, 0.08, 2.1, 3.98, 0.44, 0.26, C.green, { s: 4, sh: false });
    m.box(0.1, 0.6, 0, 0.4, 1.3, 2.1, C.white, { s: 2, R: shelf(5, 5, 5), sh: false });
    m.box(0.1, 1.92, 0, 0.4, 1.3, 2.1, C.white, { s: 1, R: shelf(5, 5, 23), sh: false });
    m.box(0.08, 0.6, 2.1, 0.44, 2.62, 0.26, C.green, { s: 4, sh: false });
    m.box(1.25, 1.25, 0, 1.5, 0.45, 1.15, C.white, { s: 3, L: shelf(3, 6, 31) });
    m.box(1.9, 2.45, 0, 2.6, 0.6, 0.98, C.white, { s: 3, L: [[0, 0, 1, 0.1, C.graph, 0.85], [0.04, 0.2, 0.96, 0.78, C.wood, 1], [0.04, 0.84, 0.96, 0.9, C.green, 1]] });
    top(m, 1.9, 2.45, 0.98, 2.6, 0.6, '#FFFFFF', 4);
    m.box(3.5, 2.6, 1.04, 0.34, 0.2, 0.3, C.graph, { s: 5, sh: false });
    m.box(2.0, 2.98, 1.04, 2.4, 0.04, 0.6, C.glass, { s: 5, op: 0.45, stroke: '#FFFFFF' });
    m.box(-0.02, 3.75, 1.75, 0.1, 0.62, 0.62, '#FFFFFF', { s: 5, sh: false, R: [[0.36, 0.1, 0.64, 0.9, C.green, 1], [0.1, 0.36, 0.9, 0.64, C.green, 1]] });
    m.glow(3.1, 3.4, 0.005, 2.0, '#FFE2A0', { cls: 'lit', k: 0.6, bb: [0, 0, 0, 6, 5, 0] });
    m.glow(0.15, 4.06, 2.05, 0.8, '#7BE0A5', { cls: 'lit', k: 0.7 });
    m.person(3.0, 2.05, { cls: 'lit', c: '#FFFFFF', legs: '#8FB7BE' });
    m.person(3.3, 3.75, { cls: 'cust', c: '#B5654B', bag: '#FFFFFF' });
    ghostSet(m, [[0.62, 0.1, 0, 3.98, 0.4, 2.36], [0.1, 0.6, 0, 0.4, 2.62, 2.36], [1.9, 2.45, 0, 2.6, 0.6, 1.04], [1.25, 1.25, 0, 1.5, 0.45, 1.15]]);
  }

  /* 3. Заведение */
  function cafe(m) {
    room(m, 6, 5, { floor: '#D8BD9A', slab: '#BFA27C', grid: [1, 12, '#5A4630', 0.2], wall: '#E3DDD2', R: [[0.3, 0.3, 0.93, 0.9, C.glass, 0.9], [0.5, 0.3, 0.508, 0.9, '#FFFFFF', 1], [0.72, 0.3, 0.728, 0.9, '#FFFFFF', 1]], L: [[0.62, 0.42, 0.9, 0.8, '#2A2A2A', 0.85]] });
    m.spot(SP.x, SP.y, SP.w, SP.d);
    m.box(0.2, 0.1, 0, 3.2, 0.36, 2.2, '#3A3531', { s: 1, sh: false, L: shelf(4, 9, 3, { back: '#000000', bo: 0.35, line: C.wood, items: [C.wood, '#E9C46A', C.green, C.red, '#FFFFFF', '#8FB7BE'] }) });
    m.box(0.2, 1.15, 0, 3.2, 0.6, 1.05, C.wood, { s: 2, L: doors(9, C.graph, false).concat([[0, 0, 1, 0.09, C.graph, 1]]) });
    top(m, 0.2, 1.15, 1.05, 3.2, 0.6, C.graph, 3);
    m.box(0.5, 1.3, 1.11, 0.4, 0.3, 0.34, '#D9D4CB', { s: 4, sh: false, L: [[0.2, 0.3, 0.8, 0.7, C.graph, 1]] });
    m.cyl(2.5, 1.45, 1.11, 0.07, 0.2, '#FFFFFF', { s: 4, sh: false });
    m.cyl(2.8, 1.5, 1.11, 0.07, 0.2, C.red, { s: 4, sh: false });
    [0.7, 1.7, 2.7].forEach(function (x) { stool(m, x, 2.12, 4, C.wood, 0.76); });
    m.cyl(4.0, 0.95, 0, 0.05, 0.7, C.graph, { s: 4 }); m.cyl(4.0, 0.95, 0.7, 0.4, 0.05, C.wood, { s: 4, sh: false });
    chair(m, 3.78, 0.2, 5, C.red, 'y0'); chair(m, 3.78, 1.5, 5, C.red, 'y1');
    m.cyl(1.1, 3.0, 0, 0.05, 0.7, C.graph, { s: 4 }); m.cyl(1.1, 3.0, 0.7, 0.4, 0.05, C.wood, { s: 4, sh: false });
    chair(m, 0.25, 2.8, 5, C.red, 'x0'); chair(m, 1.65, 2.8, 5, C.red, 'x1');
    m.cyl(3.6, 2.9, 0, 0.05, 0.7, C.graph, { s: 4 }); m.cyl(3.6, 2.9, 0.7, 0.4, 0.05, C.wood, { s: 4, sh: false });
    chair(m, 2.75, 2.7, 5, C.red, 'x0'); chair(m, 4.15, 2.7, 5, C.red, 'x1');
    [0.8, 1.8, 2.8].forEach(function (x) {
      m.box(x - 0.01, 1.44, 2.1, 0.02, 0.02, 0.6, C.graph, { s: 5, sh: false });
      m.cyl(x, 1.45, 1.9, 0.16, 0.2, C.graph, { s: 5, sh: false, t: '#FFE2A0' });
      m.glow(x, 1.45, 1.12, 0.7, '#FFD98A', { cls: 'lit', k: 0.8 });
    });
    m.person(1.7, 0.8, { cls: 'lit', c: '#FFFFFF', legs: C.graph });
    m.person(4.75, 2.2, { cls: 'cust', c: '#5F7F6B' });
    ghostSet(m, [[0.2, 0.1, 0, 3.2, 0.36, 2.2], [0.2, 1.15, 0, 3.2, 0.6, 1.11], [3.6, 0.55, 0, 0.8, 0.8, 0.75], [0.7, 2.6, 0, 0.8, 0.8, 0.75], [3.2, 2.5, 0, 0.8, 0.8, 0.75]]);
  }

  /* 4. Школа и офис */
  function office(m) {
    room(m, 6, 5, { floor: '#DCD8D0', slab: '#C9C3B8', grid: [6, 5, '#2A2A2A', 0.07], R: [[0.1, 0.34, 0.5, 0.82, '#33413B', 1], [0.1, 0.3, 0.5, 0.34, C.wood, 1], [0.66, 0.34, 0.94, 0.86, C.glass, 0.9]] });
    m.spot(SP.x, SP.y, SP.w, SP.d);
    for (var i = 0; i < 3; i++) m.box(0.75 + i * 0.95, 0.1, 0, 0.93, 0.45, 2.1, C.wood, { s: 1 + (i % 2), sh: false, L: doors(2, C.graph).concat([[0, 0.48, 1, 0.492, '#2A2A2A', 0.25]]) });
    m.box(3.6, 0.1, 0, 0.95, 0.45, 2.1, C.white, { s: 2, L: shelf(5, 6, 41, { items: [C.graph, C.red, '#FFFFFF', '#8FB7BE', C.wood] }) });
    table(m, 0.45, 1.1, 1.15, 0.5, 0.72, 3); chair(m, 0.8, 1.7, 4, '#5F7F6B', 'y1');
    table(m, 0.45, 2.5, 1.15, 0.5, 0.72, 3); chair(m, 0.8, 3.1, 4, '#5F7F6B', 'y1');
    m.box(2.35, 1.75, 0, 2.1, 0.55, 0.72, C.wood, { s: 2, sh: false });
    m.box(2.35, 2.3, 0, 2.1, 0.5, 1.1, C.white, { s: 3, L: [[0, 0, 1, 0.1, C.graph, 0.9], [0.05, 0.22, 0.95, 0.72, C.wood, 1], [0.05, 0.8, 0.95, 0.86, C.red, 1]] });
    top(m, 2.35, 2.3, 1.1, 2.1, 0.5, C.graph, 4);
    m.box(3.3, 1.9, 0.72, 0.5, 0.06, 0.36, C.graph, { s: 5, sh: false, L: [[0.06, 0.1, 0.94, 0.9, '#8FB7BE', 0.9]] });
    m.box(2.6, 1.95, 0.72, 0.3, 0.22, 0.04, '#FFFFFF', { s: 5, sh: false });
    m.cyl(4.25, 3.2, 0, 0.17, 0.4, '#FFFFFF', { s: 5 }); m.blob(4.25, 3.2, 0.4, 0.3, C.green, { s: 5 });
    m.glow(3.4, 3.3, 0.005, 2.0, '#FFE2A0', { cls: 'lit', k: 0.55, bb: [0, 0, 0, 6, 5, 0] });
    m.person(3.2, 1.35, { cls: 'lit', c: C.graph });
    m.person(3.1, 3.75, { cls: 'cust', c: '#B5654B', bag: C.graph });
    ghostSet(m, [[0.75, 0.1, 0, 3.8, 0.45, 2.1], [2.35, 1.75, 0, 2.1, 1.05, 1.16], [0.45, 1.1, 0, 1.15, 0.5, 0.72], [0.45, 2.5, 0, 1.15, 0.5, 0.72]]);
  }

  /* 5. Выставочный стенд */
  function expo(m) {
    m.box(-1.3, -1.2, -0.16, 8.2, 7.2, 0.16, '#C9C3B8', { t: '#DEDAD2', sh: false });
    m.flat(-1.3, 4.3, 0.002, 8.2, 0.7, '#D3CEC5'); m.flat(5.2, -1.2, 0.002, 0.7, 7.2, '#D3CEC5');
    m.glow(3.4, 3.2, -0.2, 7.4, '#2A2A2A', { k: 0.16, bb: [-9, -9, -1, 19, 19, -1] });
    m.box(-1.1, -1.0, 0, 0.9, 0.12, 2.4, '#E6E1D8', { sh: false }); m.box(5.9, -1.0, 0, 0.12, 2.2, 2.4, '#E6E1D8', { R: [[0.1, 0.2, 0.9, 0.75, '#D3CCC0', 1]] });
    m.spot(SP.x, SP.y, SP.w, SP.d);
    m.box(0.2, 0.2, 0, 4.36, 3.36, 0.1, C.wood, { s: 1, sh: false, grid: [1, 10, '#5A4630', 0.2], l: C.wood2 });
    m.box(0.2, 0.2, 0.1, 4.36, 0.12, 2.5, C.white, { s: 2, sh: false, L: [[0.04, 0.14, 0.5, 0.84, C.graph, 1], [0.08, 0.56, 0.36, 0.62, '#FFFFFF', 0.9], [0.08, 0.46, 0.28, 0.5, '#FFFFFF', 0.5], [0.55, 0.5, 0.96, 0.84, C.wood, 1], [0.55, 0.14, 0.96, 0.44, '#E7E2D9', 1]] });
    m.box(0.2, 0.32, 0.1, 0.12, 2.3, 2.5, C.white, { s: 2, sh: false, R: [[0.08, 0.14, 0.92, 0.84, C.red, 1], [0.2, 0.6, 0.6, 0.66, '#FFFFFF', 0.9]] });
    m.box(4.44, 3.44, 0.1, 0.12, 0.12, 2.5, C.graph, { s: 3, sh: false });
    m.box(0.2, 3.44, 0.1, 0.12, 0.12, 2.5, C.graph, { s: 3, sh: false });
    m.box(4.44, 0.2, 0.1, 0.12, 0.12, 2.5, C.graph, { s: 3, sh: false });
    m.box(4.44, 0.2, 2.6, 0.12, 3.36, 0.22, C.graph, { s: 5, sh: false });
    m.box(0.2, 3.44, 2.6, 4.36, 0.12, 0.22, C.graph, { s: 5, sh: false, L: [[0.04, 0.2, 0.3, 0.8, '#FFFFFF', 0.9]] });
    m.box(0.9, 0.8, 0.1, 0.5, 0.5, 0.95, C.white, { s: 4, sh: false }); m.box(1.02, 0.92, 1.05, 0.26, 0.26, 0.3, C.wood, { s: 4, sh: false });
    m.box(1.6, 0.8, 0.1, 0.5, 0.5, 0.65, C.white, { s: 4, sh: false }); m.box(1.72, 0.92, 0.75, 0.26, 0.26, 0.4, C.graph, { s: 4, sh: false });
    m.box(2.3, 0.8, 0.1, 0.5, 0.5, 0.4, C.white, { s: 4, sh: false }); m.box(2.42, 0.92, 0.5, 0.26, 0.26, 0.24, C.red, { s: 4, sh: false });
    m.box(3.1, 2.55, 0.1, 1.1, 0.5, 0.95, C.white, { s: 4, sh: false, L: [[0, 0, 1, 0.22, C.red, 1]] });
    top(m, 3.1, 2.55, 1.05, 1.1, 0.5, C.graph, 4);
    m.cyl(1.2, 2.5, 0.1, 0.04, 0.95, C.graph, { s: 4, sh: false }); m.cyl(1.2, 2.5, 1.05, 0.33, 0.05, C.white, { s: 4, sh: false });
    stool(m, 0.75, 2.95, 5, C.graph, 0.86, 0.1); stool(m, 1.75, 2.95, 5, C.graph, 0.86, 0.1);
    m.glow(2.3, 1.9, 0.105, 2.3, '#FFE2A0', { cls: 'lit', k: 0.7, bb: [0.2, 0.2, 0.1, 4.56, 3.56, 0.1] });
    m.person(3.6, 2.15, { cls: 'lit', c: C.graph, z: 0.1 });
    m.person(2.6, 4.3, { cls: 'cust', c: '#6F8A91', bag: '#FFFFFF' });
    ghostSet(m, [[0.2, 0.2, 0.1, 4.36, 0.12, 2.5], [0.2, 0.32, 0.1, 0.12, 2.3, 2.5], [4.44, 0.2, 2.6, 0.12, 3.36, 0.22], [0.2, 3.44, 2.6, 4.36, 0.12, 0.22], [3.1, 2.55, 0.1, 1.1, 0.5, 1.0]]);
  }

  /* 6. Квартира */
  function flat(m) {
    room(m, 6, 5, { floor: '#DCC3A1', slab: '#C4A680', grid: [1, 14, '#5A4630', 0.18], wall: '#EAE5DC', R: [[0.72, 0.3, 0.95, 0.88, C.glass, 0.9], [0.832, 0.3, 0.838, 0.88, '#FFFFFF', 1]], L: [[0.1, 0.34, 0.585, 0.52, '#F6F3EE', 1]] });
    m.spot(SP.x, SP.y, SP.w, SP.d);
    for (var i = 0; i < 3; i++) m.box(0.75 + i * 0.95, 0.1, 0, 0.94, 0.6, 0.84, C.wood, { s: 1, sh: false, L: i === 1 ? [[0.05, 0.05, 0.95, 0.3, '#2A2A2A', 0.18], [0.05, 0.36, 0.95, 0.62, '#2A2A2A', 0.18], [0.05, 0.68, 0.95, 0.94, '#2A2A2A', 0.18]] : doors(2, C.graph) });
    m.box(0.71, 0.06, 0.84, 2.93, 0.68, 0.06, C.graph, { s: 2, sh: false, T: [[0.08, 0.2, 0.3, 0.8, '#55524E', 1], [0.6, 0.2, 0.9, 0.8, '#111111', 1]] });
    m.cyl(1.32, 0.3, 0.9, 0.025, 0.28, C.steel, { s: 3, sh: false });
    m.box(0.75, 0.1, 1.45, 2.85, 0.35, 0.72, C.white, { s: 4, sh: false, L: doors(3, C.wood) });
    m.box(3.6, 0.1, 0, 0.65, 0.62, 2.17, C.graph, { s: 2, L: [[0.1, 0.5, 0.9, 0.68, '#55524E', 1], [0.1, 0.72, 0.9, 0.9, '#6A6660', 1], [0, 0.44, 1, 0.45, '#000000', 0.5]] });
    m.box(0.1, 0.9, 0, 0.6, 2.4, 2.3, C.white, { s: 3, R: doors(4, C.wood).concat([[0, 0, 1, 0.05, C.graph, 0.6]]) });
    m.flat(1.7, 1.85, 0.004, 2.6, 1.6, '#EFE9DF', { s: 3 });
    table(m, 2.1, 2.2, 1.6, 0.8, 0.74, 4, C.wood, C.graph);
    chair(m, 2.3, 3.05, 5, '#5F7F6B', 'y1'); chair(m, 3.1, 3.05, 5, '#5F7F6B', 'y1'); chair(m, 2.7, 1.7, 5, '#5F7F6B', 'y0');
    m.box(2.89, 2.59, 2.0, 0.02, 0.02, 0.7, C.graph, { s: 5, sh: false });
    m.cyl(2.9, 2.6, 1.75, 0.22, 0.25, C.red, { s: 5, sh: false, t: '#FFE2A0' });
    m.box(0.75, 0.44, 1.42, 2.85, 0.02, 0.03, '#FFE2A0', { cls: 'lit', sh: false });
    m.glow(2.2, 0.55, 0.91, 1.5, '#FFD98A', { cls: 'lit', k: 0.7 });
    m.glow(2.9, 2.6, 0.75, 1.0, '#FFD98A', { cls: 'lit', k: 0.8 });
    m.cyl(4.25, 1.4, 0, 0.17, 0.4, '#FFFFFF', { s: 5 }); m.blob(4.25, 1.4, 0.4, 0.3, C.green, { s: 5 });
    m.person(4.2, 3.3, { cls: 'cust', c: '#B5654B' });
    ghostSet(m, [[0.75, 0.1, 0, 2.85, 0.6, 0.9], [0.75, 0.1, 1.45, 2.85, 0.35, 0.72], [3.6, 0.1, 0, 0.65, 0.62, 2.17], [0.1, 0.9, 0, 0.6, 2.4, 2.3], [2.1, 2.2, 0, 1.6, 0.8, 0.74]]);
  }

  /* Зал ТРЦ - дальний план героя */
  function mall(m) {
    var i, d = '', P = m.P.bind(m);
    for (i = -22; i <= 30; i += 1.15) d += 'M' + P(i, -22, 0) + 'L' + P(i, 30, 0) + 'M' + P(-22, i, 0) + 'L' + P(30, i, 0);
    m.add([-22, -22, -1, 30, 30, -0.5], '<path d="' + d + '" fill="none" stroke="#2A2A2A" stroke-opacity=".075" stroke-width="1"/>');
    m.flat(-9, 1.6, -0.4, 26, 1.6, '#FFFFFF', { a: ' fill-opacity=".55"' });
    m.flat(-9, -3.6, -0.4, 26, 1.1, '#FFFFFF', { a: ' fill-opacity=".4"' });
    m.flat(-9, 6.8, -0.4, 26, 1.3, '#FFFFFF', { a: ' fill-opacity=".4"' });
    var sig = [C.wood, '#3A3A3A', '#FFFFFF', '#8FB7BE', C.wood2, '#3A3A3A'];
    for (i = 0; i < 7; i++) m.box(-6.6 + i * 3.45, -7.4, 0, 3.35, 1.2, 3.6, '#E2DCD1', { sh: false, L: [[0.05, 0.03, 0.95, 0.7, '#F6F4EF', 1], [0.08, 0.05, 0.6, 0.68, C.glass, 0.7], [0.66, 0.05, 0.92, 0.68, '#D9D3C8', 1], [0.05, 0.76, 0.95, 0.93, sig[i % 6], 0.9]] });
    for (i = 0; i < 6; i++) m.box(-7.6, -6.2 + i * 3.45, 0, 1.2, 3.35, 3.6, '#E2DCD1', { sh: false, R: [[0.05, 0.03, 0.95, 0.7, '#F6F4EF', 1], [0.08, 0.05, 0.6, 0.68, C.glass, 0.7], [0.66, 0.05, 0.92, 0.68, '#D9D3C8', 1], [0.05, 0.76, 0.95, 0.93, sig[(i + 2) % 6], 0.9]] });
    [[-2.6, -2.9], [6.6, -2.9], [15.8, -2.9], [-11.8, -2.9]].forEach(function (q) {
      m.box(q[0], q[1], 0, 0.8, 0.8, 7, '#DAD4C9', { l: '#DAD4C9', r: '#C6BFB3' });
      m.box(q[0] - 0.08, q[1] - 0.08, 0, 0.96, 0.96, 0.18, C.steel, { sh: false });
    });
    m.box(7.6, 2.4, 0, 1.9, 0.6, 0.45, '#CFC8BC', {}); m.blob(8.0, 2.7, 0.45, 0.36, C.green); m.blob(8.6, 2.7, 0.45, 0.42, '#3F9A68'); m.blob(9.1, 2.7, 0.45, 0.33, C.green);
    m.box(7.6, 3.4, 0, 1.9, 0.45, 0.42, C.wood, { L: [[0, 0, 1, 0.25, C.graph, 0.8]] });
    m.box(1.2, -5.6, 0, 2.2, 1.6, 1.0, '#D9D3C8', {}); m.box(1.2, -5.6, 1.0, 2.2, 1.6, 0.06, '#EDE8DF', { sh: false }); m.box(1.2, -5.5, 2.2, 2.2, 0.2, 0.4, '#C9A27A', { sh: false });
    m.box(-2.2, 1.0, 0, 0.5, 0.5, 0.5, '#CFC8BC', {}); m.blob(-1.95, 1.25, 0.5, 0.4, '#3F9A68');
    [[-4, -1.7, 'x', 13, 26, '#8A9AA0'], [9, -2.0, 'x', -12, 30, '#B5654B'], [6.3, -6, 'y', 11, 28, '#5F7F6B'], [10.2, -3, 'y', 9, 34, '#77726B'], [11, -4.4, 'x', -14, 38, '#C49C6E'], [3, -3.9, 'x', 9, 32, '#4A4743']].forEach(function (w) {
      m.person(w[0], w[1], { cls: 'wk', c: w[5], at: 'data-ax="' + w[2] + '" data-len="' + w[3] + '" data-dur="' + w[4] + '"' });
    });
    m.person(-1.5, 3.3, { c: '#6F6A63', bag: C.red }); m.person(-1.05, 3.0, { c: '#A9B7BA' });
    m.person(8.3, 4.3, { c: '#8A9AA0' });
  }

  /* Мини-значки условий */
  var ICONS = {
    dogovor: function (m) {
      m.box(0, 0, 0, 1.5, 2.0, 0.06, '#FFFFFF', { sh: false, T: [[0.14, 0.12, 0.86, 0.17, C.graph, 0.8], [0.14, 0.26, 0.86, 0.3, C.graph, 0.35], [0.14, 0.36, 0.86, 0.4, C.graph, 0.35], [0.14, 0.46, 0.6, 0.5, C.graph, 0.35], [0.14, 0.72, 0.45, 0.76, C.graph, 0.7]], s: 1 });
      m.cyl(1.1, 1.55, 0.06, 0.24, 0.08, C.red, { s: 2, sh: false });
      m.box(1.9, 0.9, 0, 0.12, 1.1, 0.12, C.graph, { s: 2, sh: false });
    },
    vyezd: function (m) {
      m.box(0.35, 1.1, 0, 0.5, 0.14, 0.5, C.graph, { s: 1, sh: false }); m.box(1.9, 1.1, 0, 0.5, 0.14, 0.5, C.graph, { s: 1, sh: false });
      m.box(0, 0.2, 0.25, 1.9, 1.0, 1.05, '#FFFFFF', { s: 2, sh: false, L: [[0, 0.3, 1, 0.48, C.red, 1]] });
      m.box(1.9, 0.2, 0.25, 0.8, 1.0, 0.75, C.graph, { s: 2, sh: false, R: [[0.12, 0.42, 0.88, 0.88, C.glass, 1]], L: [[0.15, 0.42, 0.8, 0.88, C.glass, 1]] });
    },
    srok: function (m) {
      for (var i = 0; i < 4; i++) m.box(0.12 * i, 0.12 * i, 0.26 * i, 1.7 - 0.24 * i, 1.7 - 0.24 * i, 0.22, i === 3 ? C.red : (i % 2 ? C.wood : '#FFFFFF'), { s: i + 1, sh: false });
    },
    garant: function (m) {
      for (var i = 0; i < 12; i++) m.box((i % 4) * 0.56, Math.floor(i / 4) * 0.56, 0, 0.46, 0.46, 0.2 + (i === 11 ? 0.5 : 0), i === 11 ? C.red : (i % 2 ? C.wood : '#FFFFFF'), { s: 1 + Math.floor(i / 4), sh: false });
    },
    oplata: function (m) {
      m.box(0, 0.5, 0, 1.7, 1.1, 0.06, C.graph, { s: 1, sh: false, T: [[0, 0.2, 1, 0.36, C.wood, 1], [0.1, 0.6, 0.4, 0.75, '#FFFFFF', 0.8]] });
      for (var i = 0; i < 4; i++) m.cyl(2.2, 0.6, 0.1 * i, 0.36, 0.08, i === 3 ? C.red : C.wood, { s: 2, sh: false });
      for (i = 0; i < 2; i++) m.cyl(2.5, 1.5, 0.1 * i, 0.36, 0.08, C.wood, { s: 3, sh: false });
    },
    docs: function (m) {
      [['#FFFFFF', 0], [C.wood, 0.16], ['#FFFFFF', 0.32], [C.graph, 0.48]].forEach(function (q, i) {
        m.box(0.1 * (i % 2), 0.08 * (i % 2), q[1], 1.5, 2.0, 0.12, q[0], { s: i + 1, sh: false, T: i === 3 ? [[0.14, 0.14, 0.6, 0.2, '#FFFFFF', 0.9], [0.14, 0.28, 0.4, 0.32, C.red, 1]] : [] });
      });
    }
  };

  /* Заказчики: пять пятен */
  function clients(m) {
    var i, T = 1.9, pos = [];
    for (i = 0; i < 5; i++) pos.push(i % 2 ? [i * 1.5 + 1.2, -i * 1.5 + 1.2] : [i * 1.5, -i * 1.5]);
    pos.forEach(function (q, k) {
      m.flat(q[0], q[1], 0, T, T, '#FFFFFF', { a: ' fill-opacity=".75"', cls: 'cl-t', at: 'data-c="' + k + '"' });
      m.add([q[0], q[1], 0, q[0] + T, q[1] + T, 0], '<path d="M' + m.P(q[0], q[1], 0) + 'L' + m.P(q[0] + T, q[1], 0) + 'L' + m.P(q[0] + T, q[1] + T, 0) + 'L' + m.P(q[0], q[1] + T, 0) + 'Z" fill="none" stroke="#D7322B" stroke-width="2" stroke-dasharray="8 6"/>', { cls: 'cl-o', at: 'data-c="' + k + '"' });
    });
    var a = function (k, e) { var o = { s: 1, cls: 'cl', at: 'data-c="' + k + '"', sh: false }; if (e) for (var n in e) o[n] = e[n]; return o; };
    var B = function (k, x, y, z, w, d, h, c, e) { m.box(pos[k][0] + x, pos[k][1] + y, z, w, d, h, c, a(k, e)); };
    B(0, 0.3, 0.3, 0, 0.9, 0.5, 0.42, C.wood); B(0, 0.3, 0.3, 0.42, 0.9, 0.14, 0.4, C.wood);
    m.person(pos[0][0] + 1.3, pos[0][1] + 1.3, { cls: 'cl', at: 'data-c="0"', c: '#B5654B', s: 1 });
    B(1, 0.25, 0.25, 0, 1.4, 1.2, 1.3, '#FFFFFF', { L: [[0.1, 0.12, 0.9, 0.55, C.glass, 1], [0, 0.7, 1, 0.9, C.graph, 1]], R: [[0.1, 0.12, 0.9, 0.55, C.glass, 1]] });
    B(1, 0.2, 0.2, 1.3, 1.5, 1.3, 0.1, C.red);
    B(2, 0.15, 0.15, 0, 1.6, 1.5, 0.14, '#D9D3C8');
    B(2, 0.3, 0.3, 0.14, 1.3, 1.1, 1.3, '#FFFFFF', { L: [[0.08, 0, 0.16, 1, '#D9D3C8', 1], [0.3, 0, 0.38, 1, '#D9D3C8', 1], [0.62, 0, 0.7, 1, '#D9D3C8', 1], [0.84, 0, 0.92, 1, '#D9D3C8', 1]] });
    B(2, 0.2, 0.2, 1.44, 1.5, 1.3, 0.2, '#EDE8DF'); B(2, 0.9, 0.8, 1.64, 0.04, 0.04, 0.9, C.graph); B(2, 0.94, 0.8, 2.24, 0.4, 0.03, 0.26, C.red);
    for (i = 0; i < 3; i++) B(3, 0.5, 0.4, i * 0.56, 1.1, 1.1, 0.5, i === 2 ? C.wood : '#E7E2D9', { L: [[0.1, 0.2, 0.9, 0.8, '#2A2A2A', 0.25]], R: [[0.1, 0.2, 0.9, 0.8, '#2A2A2A', 0.2]] });
    B(3, 0.2, 0.2, 0, 0.1, 0.1, 2.6, C.red); B(3, 0.2, 0.2, 2.6, 1.5, 0.1, 0.1, C.red); B(3, 1.4, 0.24, 2.0, 0.02, 0.02, 0.6, C.graph);
    [[0.25, 0.3], [1.05, 0.3], [0.25, 1.1], [1.05, 1.1]].forEach(function (q, k) {
      B(4, q[0], q[1], 0, 0.62, 0.62, 0.08, C.wood2);
      B(4, q[0] + 0.03, q[1] + 0.03, 0.08, 0.56, 0.56, 0.4, C.wood);
      if (k !== 1) B(4, q[0] + 0.03, q[1] + 0.03, 0.48, 0.56, 0.56, 0.4, k === 2 ? '#FFFFFF' : C.wood);
    });
  }

  /* Объекты: пустое пятно под будущее фото объекта, без домысла о самом здании */
  function building(m) {
    m.flat(0, 0, 0, 3.4, 2.6, '#FFFFFF', { a: ' fill-opacity=".55"' });
    m.spot(0, 0, 3.4, 2.6);
  }

  /* Цех: раскрой - кромка - сборка */
  function workshop(m) {
    var D = '#191817', ST = '#8A857D', LT = '#D9D4CB';
    m.box(-0.6, -0.6, -0.14, 13.4, 5.6, 0.14, '#252423', { t: '#343230', sh: false, grid: [12, 5, '#FFFFFF', 0.05] });
    m.box(-0.76, -0.76, -0.14, 13.56, 0.16, 2.6, '#3B3936', { sh: false, L: [[0.06, 0.45, 0.2, 0.85, '#4A4743', 1], [0.26, 0.45, 0.4, 0.85, '#4A4743', 1], [0.6, 0.45, 0.74, 0.85, '#4A4743', 1], [0.8, 0.45, 0.94, 0.85, '#4A4743', 1]], t: '#4A4743' });
    m.box(-0.76, -0.6, -0.14, 0.16, 5.6, 2.6, '#3B3936', { sh: false, t: '#4A4743' });
    /* склад плит */
    for (var i = 0; i < 6; i++) m.box(0.1, 0.1, i * 0.11, 1.5, 2.3, 0.1, i % 2 ? C.wood : C.wood2, { sh: false });
    m.box(0.25, 2.8, 0, 0.14, 1.4, 1.5, C.wood, { sh: false }); m.box(0.42, 2.8, 0, 0.14, 1.4, 1.5, '#FFFFFF', { sh: false }); m.box(0.59, 2.8, 0, 0.14, 1.4, 1.5, C.wood2, { sh: false });
    /* раскрой */
    m.box(2.4, 0.7, 0, 2.4, 1.6, 0.8, LT, { sh: false, L: [[0, 0, 1, 0.3, D, 1]], R: [[0, 0, 1, 0.3, D, 1]] });
    m.box(2.5, 0.8, 0.8, 1.9, 1.3, 0.05, C.wood, { sh: false, cls: 'ws-sheet' });
    m.box(2.3, 1.36, 0.8, 2.6, 0.1, 0.5, ST, { sh: false }); m.box(3.3, 1.26, 0.86, 0.5, 0.3, 0.4, C.red, { sh: false, cls: 'ws-saw' });
    m.person(3.5, 2.75, { c: '#6A6660', head: C.red, legs: '#1F1E1D', noSh: true });
    /* конвейер и кромкооблицовка */
    m.box(5.6, 1.0, 0, 5.0, 0.7, 0.72, ST, { sh: false, L: [[0, 0, 1, 0.5, D, 1]], T: [[0, 0.1, 1, 0.9, '#55524E', 1]], grid: [22, 1, '#000000', 0.3] });
    m.box(5.9, 1.1, 0.72, 0.8, 0.5, 0.05, C.wood, { sh: false, cls: 'ws-in' });
    m.box(7.2, 0.7, 0, 1.9, 1.3, 1.5, LT, { sh: false, L: [[0.06, 0.52, 0.6, 0.9, '#55524E', 1], [0.7, 0.6, 0.92, 0.84, C.red, 1], [0, 0, 1, 0.12, D, 1]], R: [[0.15, 0.48, 0.85, 0.58, '#111111', 1]] });
    m.box(9.4, 1.1, 0.72, 0.8, 0.5, 0.05, C.wood, { sh: false, cls: 'ws-out', R: [[0, 0, 1, 1, C.graph, 1]] });
    /* сборка */
    m.box(10.2, 2.7, 0, 2.0, 0.9, 0.78, C.wood2, { sh: false, L: [[0, 0, 1, 0.82, D, 0.75]] });
    m.box(10.5, 2.85, 0.78, 0.9, 0.55, 1.0, C.wood, { sh: false, cls: 'ws-cab', L: [[0.07, 0.06, 0.93, 0.94, '#2A2A2A', 0.55], [0.07, 0.48, 0.93, 0.52, C.wood, 1]] });
    m.person(11.2, 3.95, { c: '#6A6660', head: C.red, legs: '#1F1E1D', noSh: true });
    m.box(11.2, 0.2, 0, 1.1, 0.5, 1.9, '#FFFFFF', { sh: false, L: doors(2, C.graph) }); m.box(10.0, 0.2, 0, 1.1, 0.5, 0.86, C.wood, { sh: false, L: doors(2, C.graph) });
    [[3.5, 1.6], [8.1, 1.4], [11.1, 3.2]].forEach(function (q) {
      m.glow(q[0], q[1] + 0.9, 0.003, 2.3, '#FFD98A', { k: 0.3, cls: 'ws-glow' });
      m.box(q[0] - 0.3, q[1] - 0.1, 3.0, 0.6, 0.2, 0.08, '#FFE2A0', { sh: false, l: '#FFF3D0' });
    });
  }

  var SC = { ostrovki: island, apteki: pharmacy, zavedeniya: cafe, 'shkoly-ofisy': office, stendy: expo, kvartiry: flat };
  function make(fn, o) { var m = new I.Model(o); fn(m, o || {}); return m; }
  window.ORDO_SC = { SC: SC, mall: mall, ICONS: ICONS, clients: clients, building: building, workshop: workshop, make: make, SP: SP };
})();
/* Страница: герой-сцена, сборка по прокрутке, раскрытия разделов, форма, языки */
(function () {
  'use strict';
  var SELF = document.currentScript, VER = (SELF && SELF.src.split('?v=')[1]) || '1';
  var I = window.ISO, S = window.ORDO_SC, U = I.U, CX = I.CX;
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EASE = 'cubic-bezier(.2,.7,.2,1)';
  var $ = function (q, r) { return (r || document).querySelector(q); };
  var $$ = function (q, r) { return Array.prototype.slice.call((r || document).querySelectorAll(q)); };
  var hasG = !!window.gsap;
  if (hasG) {
    gsap.registerPlugin(ScrollTrigger);
    if (window.SplitText) gsap.registerPlugin(SplitText);
    if (window.CustomEase) { /* не используется */ }
    gsap.defaults({ ease: 'power3.out', duration: 0.4 });
    ScrollTrigger.config({ ignoreMobileResize: true });
  }
  var E1 = hasG && gsap.parseEase ? gsap.parseEase('power3.out') : null;

  /* плавная прокрутка */
  var lenis = null;
  if (window.Lenis && hasG && !RM) {
    lenis = new Lenis({ lerp: 0.11, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  function goTo(el) {
    var y = el.getBoundingClientRect().top + window.pageYOffset - 76;
    if (el.id === 'top') y = 0;
    if (lenis) lenis.scrollTo(y, { duration: 1.1 }); else window.scrollTo({ top: y, behavior: RM ? 'auto' : 'smooth' });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    var el = id ? document.getElementById(id) : null;
    if (!el) return;
    e.preventDefault(); closeMenu();
    goTo(el);
  });

  /* сборка изделия в пятне: контур -> призрак -> объёмы -> свет -> человек */
  function buildTL(root) {
    var tl = gsap.timeline({ paused: true });
    var m = $('.spot-m', root), f = $('.spot-f', root), gh = $$('.gh', root), steps = {}, max = 0;
    $$('.pt[data-s]', root).forEach(function (el) { var s = +el.getAttribute('data-s'); (steps[s] = steps[s] || []).push(el); if (s > max) max = s; });
    var t = 0;
    if (m) { tl.fromTo(m, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.0, ease: 'power2.inOut' }, 0); t = 0.7; }
    if (f) tl.fromTo(f, { opacity: 0 }, { opacity: 1, duration: 0.5 }, 0.5);
    if (gh.length) { tl.fromTo(gh, { opacity: 0 }, { opacity: 1, duration: 0.5, stagger: 0.08 }, t); t += 0.9; }
    tl.addLabel('ghost', t);
    var per = max ? Math.min(0.75, 3.4 / max) : 0;
    for (var s = 1; s <= max; s++) if (steps[s]) tl.fromTo(steps[s], { opacity: 0, y: -64 }, { opacity: 1, y: 0, duration: 0.6, stagger: { each: 0.05, from: 'start' }, ease: 'power3.out' }, t + (s - 1) * per);
    var end = t + max * per + 0.2;
    if (gh.length) tl.to(gh, { opacity: 0, duration: 0.8 }, t + (max * per) * 0.45);
    var lit = $$('.lit', root), cu = $$('.cust', root);
    if (lit.length) { tl.fromTo(lit, { opacity: 0 }, { opacity: 1, duration: 0.45, stagger: 0.06, ease: 'power2.out' }, end); end += 0.5; }
    if (cu.length) { tl.fromTo(cu, { opacity: 0, x: -72, y: 42 }, { opacity: 1, x: 0, y: 0, duration: 1.0, ease: 'power2.out' }, end - 0.1); }
    return tl;
  }
  function fill(svg, model, pad) {
    svg.innerHTML = model.html();
    svg.setAttribute('viewBox', model.viewBox(pad));
  }
  function onceIn(el, fn, start) {
    if (!hasG || RM) { fn(true); return; }
    ScrollTrigger.create({ trigger: el, start: start || 'top 78%', once: true, onEnter: function () { fn(false); } });
  }
  function playBuild(svg, speed) {
    if (!hasG) return;
    var tl = buildTL(svg);
    if (RM) { tl.progress(1); return; }
    onceIn(svg, function () { tl.timeScale(speed || 2).play(); });
  }

  /* ГЕРОЙ */
  var hero = $('.hero'), scene = $('#scene'), scBg = $('#scBg'), scMain = $('#scMain');
  var CB = { cx: 25, cy: 72, w: 600, h: 530 }, heroTL = null, heroAuto = false, curSc = 'ostrovki';
  function frame() {
    var W = scene.clientWidth, H = scene.clientHeight, fx, fy, fw, fh;
    if (!W || !H) return;
    if (W >= 900) { fx = $('.hero-txt').getBoundingClientRect().right - scene.getBoundingClientRect().left + 10; fw = W - fx - Math.max(16, W * 0.015); fy = 84; fh = H - 84 - 28; if (fw > 1150) { fx += (fw - 1150) * 0.35; fw = 1150; } }
    else {
      var tb = $('.hero-txt').getBoundingClientRect().bottom - scene.getBoundingClientRect().top;
      var tt = $('.hero-tabs').getBoundingClientRect().top - scene.getBoundingClientRect().top;
      fx = 0; fw = W; fy = tb + 2; fh = Math.max(170, tt - tb + 6);
    }
    var k = W < 900 ? 0.84 : 1, s = Math.min(fw / (CB.w * k), fh / (CB.h * k)), vb = [CB.cx - (fx + fw / 2) / s, CB.cy - (fy + fh / 2) / s, W / s, H / s].map(function (n) { return Math.round(n * 10) / 10; }).join(' ');
    scBg.setAttribute('viewBox', vb); scMain.setAttribute('viewBox', vb);
  }
  function setScene(name, auto) {
    curSc = name;
    var m = S.make(S.SC[name], {});
    scMain.innerHTML = m.html();
    scene.classList.toggle('is-mall', name === 'ostrovki');
    if (!hasG) return;
    if (heroTL) heroTL.kill();
    heroTL = buildTL(scMain);
    if (RM) { heroTL.progress(1); return; }
    if (auto) { heroAuto = true; gsap.fromTo(heroTL, { time: 0 }, { time: heroTL.duration(), duration: heroTL.duration() * 0.5, ease: 'none', overwrite: true }); }
  }
  function heroInit() {
    var bg = S.make(S.mall, {});
    scBg.innerHTML = bg.html();
    setScene('ostrovki', false);
    frame();
    var lw = window.innerWidth;
    window.addEventListener('resize', function () { if (window.innerWidth !== lw || window.innerWidth >= 900) { lw = window.innerWidth; frame(); } });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(frame);
    $$('#tabs button').forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.classList.contains('on')) return;
        $$('#tabs button').forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        if (!hasG || RM) { setScene(b.getAttribute('data-sc'), true); return; }
        gsap.to(scMain, { opacity: 0, y: 14, duration: 0.2, ease: 'power2.in', onComplete: function () {
          setScene(b.getAttribute('data-sc'), true);
          gsap.fromTo(scMain, { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.4 });
        } });
      });
    });
    if (!hasG || RM) return;
    /* жизнь зала */
    var walkers = [];
    $$('.wk', scBg).forEach(function (el, i) {
      var len = +el.getAttribute('data-len'), ax = el.getAttribute('data-ax'), dur = +el.getAttribute('data-dur');
      var dx = (ax === 'x' ? 1 : -1) * len * CX * U, dy = len * 0.5 * U;
      walkers.push(gsap.fromTo(el, { x: 0, y: 0 }, { x: dx, y: dy, duration: dur, ease: 'none', repeat: -1, yoyo: true, delay: -i * 3 }));
    });
    var bar = $('#heroBar');
    var ghostT = heroTL.labels.ghost;
    if (window.innerWidth < 900) {
      /* телефон: герой в один экран, островок собирается сам после интро */
      heroAuto = true;
      gsap.timeline({ delay: 0.25 })
        .to(heroTL, { time: ghostT, duration: 1.4, ease: 'power1.inOut' })
        .to(heroTL, { time: heroTL.duration(), duration: 2.6, ease: 'power1.inOut', onUpdate: function () { bar.style.transform = 'scaleX(' + this.progress() + ')'; } });
    } else gsap.to(heroTL, { time: ghostT, duration: 1.6, ease: 'power1.inOut', delay: 0.25 });
    ScrollTrigger.create({
      trigger: hero, start: 'top top', end: function () { return window.innerWidth < 900 ? 'bottom top' : 'bottom bottom'; },
      onUpdate: function (st) {
        if (window.innerWidth < 900) return;
        var p = Math.min(1, st.progress / 0.86);
        bar.style.transform = 'scaleX(' + p + ')';
        if (heroAuto || !heroTL) return;
        var g = heroTL.labels.ghost, d = heroTL.duration();
        gsap.to(heroTL, { time: g + (d - g) * p, duration: 0.6, ease: 'power2.out', overwrite: true });
      },
      onToggle: function (st) { scene.classList.toggle('paused', !st.isActive); walkers.forEach(function (t) { st.isActive ? t.play() : t.pause(); }); }
    });
  }

  /* статичные сцены ниже героя */
  /* сцены ниже героя рисуются при подходе к экрану: меньше работы при загрузке */
  function lazy(el, fn) {
    if (!('IntersectionObserver' in window)) { fn(); return; }
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); fn(); } }, { rootMargin: '700px 0px' });
    io.observe(el);
  }
  function sections() {
    $$('.dir .iso').forEach(function (svg, i) {
      lazy(svg, function () {
        var m = S.make(S.SC[svg.getAttribute('data-sc')], { mirror: i % 2 === 1, env: true });
        fill(svg, m, 18); playBuild(svg, 2.1);
      });
    });
    $$('.ico').forEach(function (svg) {
      var m = S.make(S.ICONS[svg.getAttribute('data-ico')], {});
      fill(svg, m, 10);
    });
    if (hasG && !RM) {
      var cells = $$('.cond-grid li');
      cells.forEach(function (li) { gsap.set($$('.pt[data-s]', li), { opacity: 0, y: -30 }); });
      onceIn($('.cond-grid'), function () {
        cells.forEach(function (li, i) {
          li.classList.add('in');
          var st = {}; $$('.pt[data-s]', li).forEach(function (el) { var s = el.getAttribute('data-s'); (st[s] = st[s] || []).push(el); });
          Object.keys(st).forEach(function (s) { gsap.to(st[s], { opacity: 1, y: 0, duration: 0.5, delay: 0.25 + i * 0.12 + (+s) * 0.11, stagger: 0.03 }); });
        });
      }, 'top 80%');
    } else $$('.cond-grid li').forEach(function (li) { li.classList.add('in'); });

    var who = $('#whoSvg');
    lazy(who, function () { fill(who, S.make(S.clients, {}), 14); playBuild(who, 1.6); whoInit(); });
    function whoInit() {
    var lis = $$('#whoList li'), cur = -1, timer = null;
    function pick(k) {
      cur = k; lis.forEach(function (li, i) { li.classList.toggle('on', i === k); });
      who.setAttribute('data-on', k);
      $$('[data-c]', who).forEach(function (el) { el.classList.toggle('on', +el.getAttribute('data-c') === k); });
      if (hasG && !RM) gsap.to($$('.cl', who), { opacity: function (i, el) { return +el.getAttribute('data-c') === k ? 1 : 0.5; }, duration: 0.4, overwrite: true });
    }
    lis.forEach(function (li, i) {
      li.addEventListener('mouseenter', function () { clearInterval(timer); pick(i); });
      li.addEventListener('click', function () { clearInterval(timer); pick(i); });
    });
    onceIn(who, function (rm) { if (rm) { pick(0); return; } setTimeout(function () { pick(0); timer = setInterval(function () { pick((cur + 1) % 5); }, 2200); }, 2600); });
    }

    $$('[data-bld]').forEach(function (svg) {
      lazy(svg, function () { fill(svg, S.make(S.building, {}), 16); playBuild(svg, 1.4); });
    });

    var ws = $('#wsSvg');
    lazy(ws, wsInit);
    function wsInit() {
    fill(ws, S.make(S.workshop, {}), 30);
    if (hasG && !RM) {
      var live = [];
      live.push(gsap.fromTo($('.ws-in', ws), { x: -10, y: -6, opacity: 0 }, { keyframes: [{ x: 0, y: 0, opacity: 1, duration: 0.4 }, { x: 60, y: 34.6, opacity: 1, duration: 2.2, ease: 'none' }, { x: 78, y: 45, opacity: 0, duration: 0.5, ease: 'none' }], repeat: -1, repeatDelay: 0.6 }));
      live.push(gsap.fromTo($('.ws-out', ws), { x: -34, y: -19.6, opacity: 0 }, { keyframes: [{ x: -18, y: -10.4, opacity: 1, duration: 0.5, ease: 'none' }, { x: 40, y: 23, opacity: 1, duration: 2.2, ease: 'none' }, { x: 40, y: 23, opacity: 0, duration: 0.4 }], repeat: -1, repeatDelay: 0.6, delay: 1.6 }));
      live.push(gsap.fromTo($('.ws-saw', ws), { x: -44, y: -25.4 }, { x: 44, y: 25.4, duration: 2.4, ease: 'sine.inOut', repeat: -1, yoyo: true }));
      live.push(gsap.fromTo($$('.ws-glow', ws), { opacity: 0.7 }, { opacity: 1, duration: 1.6, ease: 'sine.inOut', repeat: -1, yoyo: true, stagger: 0.5 }));
      live.forEach(function (t) { t.pause(); });
      ScrollTrigger.create({ trigger: ws, start: 'top bottom', end: 'bottom top', onToggle: function (st) { live.forEach(function (t) { st.isActive ? t.play() : t.pause(); }); } });
      /* телефон: цех крупно, камера проезжает от раскроя к сборке */
      gsap.matchMedia().add('(max-width: 899px)', function () {
        gsap.fromTo(ws, { xPercent: -4 }, { xPercent: -46, ease: 'none', scrollTrigger: { trigger: ws.parentNode, start: 'top 85%', end: 'bottom 20%', scrub: 0.6 } });
      });
    }
    }
  }

  /* типографика и появления */
  function reveals() {
    if (!hasG || RM) { document.documentElement.classList.add('no-anim'); return; }
    if (window.SplitText) {
      $$('.head h2, .req-txt h2').forEach(function (h) {
        ScrollTrigger.create({ trigger: h, start: 'top 86%', once: true, onEnter: function () {
          var sp = new SplitText(h, { type: 'lines', mask: 'lines' });
          gsap.from(sp.lines, { yPercent: 108, duration: 0.9, stagger: 0.08, ease: 'power3.out', onComplete: function () { sp.revert(); } });
        } });
      });
    }
    $$('.head .kicker, .head .lead, .dir-txt > *, .who-list li, .who-note, .objs-grid li, .req-card, .req-txt .lead, .req-tel, .cont-main > *, .week').forEach(function (el) {
      gsap.from(el, { opacity: 0, y: 22, duration: 0.8, scrollTrigger: { trigger: el, start: 'top 90%', once: true }, clearProps: 'transform,opacity' });
    });
    $$('.dir-vis').forEach(function (el) {
      gsap.fromTo($('.iso', el), { yPercent: 3 }, { yPercent: -3, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.5 } });
    });
    /* шкала шагов */
    var tr = $('#stepsTrack'), items = $$('.steps-list li', tr);
    ScrollTrigger.create({ trigger: tr, start: 'top 72%', end: 'bottom 55%', scrub: 0.4, onUpdate: function (st) {
      tr.style.setProperty('--p', st.progress.toFixed(3));
      items.forEach(function (li, i) { li.classList.toggle('on', st.progress >= (i / (items.length - 1)) * 0.97 - 0.01); });
    } });
    onceIn($('.req-card'), function () { $('.req-card').classList.add('in'); }, 'top 75%');
    onceIn($('#week'), function () { $('#week').classList.add('in'); }, 'top 80%');
  }

  /* WhatsApp, форма */
  $$('a[data-wa]').forEach(function (a) { a.href = 'https://wa.me/77059117890?text=' + encodeURIComponent(a.getAttribute('data-wa')); });
  var form = $('#form');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var n = form.elements.name, p = form.elements.phone, bad = false;
    [n, p].forEach(function (f) { var b = !f.value.trim() || (f === p && f.value.replace(/\D/g, '').length < 10); f.classList.toggle('bad', b); f.setAttribute('aria-invalid', b ? 'true' : 'false'); if (b && !bad) { f.focus(); bad = true; } });
    if (bad) return;
    var sel = form.elements.dir, dir = sel.options[sel.selectedIndex].getAttribute('data-ru') || sel.value;
    var txt = 'Здравствуйте, нужен расчёт: ' + dir.charAt(0).toLowerCase() + dir.slice(1) + '. Имя: ' + n.value.trim() + '. Телефон: ' + p.value.trim() + '.' + (form.elements.comment.value.trim() ? ' Комментарий: ' + form.elements.comment.value.trim() + '.' : '');
    window.open('https://wa.me/77059117890?text=' + encodeURIComponent(txt), '_blank', 'noopener');
    $('#formOk').hidden = false; form.classList.add('sent');
  });
  $$('#fDir option').forEach(function (o) { o.setAttribute('data-ru', o.textContent); });

  /* шапка и меню */
  var hdr = $('#hdr'), burger = $('#burger');
  var mbar = $('#mbar'), reqS = $('#zayavka'), contS = $('#kontakty');
  function onScroll() {
    var y = window.pageYOffset, H = window.innerHeight;
    hdr.classList.toggle('scrolled', y > 12);
    var a = reqS.getBoundingClientRect().top, b = contS.getBoundingClientRect().bottom;
    mbar.classList.toggle('off', y < H * 0.55 || (a < H * 0.6 && b > H * 0.4));
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  function openMenu(o) {
    document.body.classList.toggle('menu-open', o); burger.setAttribute('aria-expanded', o ? 'true' : 'false');
    if (lenis) { if (o) lenis.stop(); else lenis.start(); }
  }
  function closeMenu() { if (document.body.classList.contains('menu-open')) openMenu(false); }
  burger.addEventListener('click', function () { openMenu(!document.body.classList.contains('menu-open')); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  $$('.nav-cta a').forEach(function (a) { a.addEventListener('click', closeMenu); });

  /* языки: казахский словарь грузится только по выбору */
  var ruStore = false, META = {};
  function keepRu() {
    if (ruStore) return; ruStore = true;
    $$('[data-i18n]').forEach(function (el) { el.setAttribute('data-ru-html', el.innerHTML); });
    $$('[data-i18n-ph]').forEach(function (el) { el.setAttribute('data-ru-ph', el.placeholder); });
    $$('[data-i18n-aria]').forEach(function (el) { el.setAttribute('data-ru-aria', el.getAttribute('aria-label')); });
  }
  function apply(lang) {
    keepRu();
    var d = lang === 'kk' ? (window.SITE_KK || {}) : null;
    $$('[data-i18n]').forEach(function (el) { var k = el.getAttribute('data-i18n'); el.innerHTML = d && d[k] != null ? d[k] : el.getAttribute('data-ru-html'); });
    $$('[data-i18n-ph]').forEach(function (el) { var k = el.getAttribute('data-i18n-ph'); el.placeholder = d && d[k] != null ? d[k] : el.getAttribute('data-ru-ph'); });
    $$('[data-i18n-aria]').forEach(function (el) { var k = el.getAttribute('data-i18n-aria'); el.setAttribute('aria-label', d && d[k] != null ? d[k] : el.getAttribute('data-ru-aria')); });
    document.documentElement.lang = lang === 'kk' ? 'kk' : 'ru';
    if (!META.t) { META.t = document.title; META.d = $('meta[name="description"]').getAttribute('content'); }
    document.title = d && d['meta.title'] ? d['meta.title'] : META.t;
    $('meta[name="description"]').setAttribute('content', d && d['meta.desc'] ? d['meta.desc'] : META.d);
    $$('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-lang') === lang ? 'true' : 'false'); });
    try { localStorage.setItem('ordo-lang', lang); } catch (e) {}
    frame(); if (hasG) ScrollTrigger.refresh();
  }
  function setLang(lang, cb) {
    if (lang !== 'kk') { if (ruStore) apply('ru'); else { try { localStorage.setItem('ordo-lang', 'ru'); } catch (e) {} } return; }
    if (window.SITE_KK) { apply('kk'); return; }
    var s = document.createElement('script'); s.src = 'assets/lang/kk.js?v=' + VER;
    s.onload = function () { apply('kk'); if (cb) cb(); }; s.onerror = function () { if (cb) cb(); };
    document.head.appendChild(s);
  }
  $$('.lang button').forEach(function (b) { b.addEventListener('click', function () { setLang(b.getAttribute('data-lang')); }); });

  heroInit();
  var start = function () {
    var q = /[?&]lang=(\w+)/.exec(location.search), sv = null;
    try { sv = localStorage.getItem('ordo-lang'); } catch (e) {}
    if ((q ? q[1] : sv) === 'kk') setLang('kk', reveals); else reveals();
  };
  setTimeout(function () {
    sections();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else start();
  }, 40);
})();
