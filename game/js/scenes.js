'use strict';
/* Dua Lukisan Senja — the twelve paintings.
   Every scene is drawn fresh in code (no image assets). A painter receives
   (g, w, h, m) where m(i) is true when difference i is mutated on the right
   panel; the left panel is painted with m() always false. Coordinates are
   normalised 0..1 across the panel so the same art scales to any size and
   the difference list below can point at exact spots. Scatter (stars,
   sparkles, flowers) uses a seeded generator reset on every paint, so the
   two panels are pixel-identical except for the eight deliberate changes. */

function seeded(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const P = {
  sky(g, w, h, stops) {
    const gr = g.createLinearGradient(0, 0, 0, h);
    stops.forEach(s => gr.addColorStop(s[0], s[1]));
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  },
  rect(g, w, h, x, y, rw, rh, c) { g.fillStyle = c; g.fillRect(x * w, y * h, rw * w, rh * h); },
  rr(g, w, h, x, y, rw, rh, r, c) {
    g.fillStyle = c; g.beginPath();
    g.roundRect(x * w, y * h, rw * w, rh * h, r * w); g.fill();
  },
  circ(g, w, h, x, y, r, c) {
    g.fillStyle = c; g.beginPath(); g.arc(x * w, y * h, r * w, 0, Math.PI * 2); g.fill();
  },
  ell(g, w, h, x, y, rx, ry, c) {
    g.fillStyle = c; g.beginPath();
    g.ellipse(x * w, y * h, rx * w, ry * h, 0, 0, Math.PI * 2); g.fill();
  },
  poly(g, w, h, pts, c) {
    g.fillStyle = c; g.beginPath();
    pts.forEach((p, i) => i ? g.lineTo(p[0] * w, p[1] * h) : g.moveTo(p[0] * w, p[1] * h));
    g.closePath(); g.fill();
  },
  line(g, w, h, x1, y1, x2, y2, c, lw) {
    g.strokeStyle = c; g.lineWidth = (lw || 0.004) * w; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x1 * w, y1 * h); g.lineTo(x2 * w, y2 * h); g.stroke();
  },
  text(g, w, h, str, x, y, size, c, bold) {
    g.fillStyle = c; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = (bold ? 'bold ' : '') + Math.round(size * w) + 'px Georgia, serif';
    g.fillText(str, x * w, y * h);
  },
  cloud(g, w, h, x, y, s, c) {
    P.ell(g, w, h, x, y, 0.075 * s, 0.030 * s, c);
    P.ell(g, w, h, x - 0.045 * s, y + 0.012 * s, 0.050 * s, 0.024 * s, c);
    P.ell(g, w, h, x + 0.048 * s, y + 0.010 * s, 0.055 * s, 0.026 * s, c);
    P.ell(g, w, h, x + 0.005 * s, y - 0.020 * s, 0.048 * s, 0.028 * s, c);
  },
  bird(g, w, h, x, y, s, c) {
    g.strokeStyle = c; g.lineWidth = 0.0045 * w; g.lineCap = 'round';
    g.beginPath();
    g.arc((x - 0.016 * s) * w, y * h, 0.016 * s * w, Math.PI * 1.15, Math.PI * 1.95);
    g.stroke(); g.beginPath();
    g.arc((x + 0.016 * s) * w, y * h, 0.016 * s * w, Math.PI * 1.05, Math.PI * 1.85);
    g.stroke();
  },
  star(g, w, h, x, y, r, c) {
    g.fillStyle = c; g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const rad = (i % 2 ? r * 0.45 : r) * w;
      const px = x * w + Math.cos(a) * rad, py = y * h + Math.sin(a) * rad;
      i ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    g.closePath(); g.fill();
  },
  sparkleField(g, w, h, seed, n, x0, x1, y0, y1, c, maxR) {
    const rnd = seeded(seed);
    for (let i = 0; i < n; i++) {
      const x = x0 + rnd() * (x1 - x0), y = y0 + rnd() * (y1 - y0);
      const r = 0.002 + rnd() * (maxR || 0.004);
      g.globalAlpha = 0.35 + rnd() * 0.6;
      P.ell(g, w, h, x, y, r * 2.4, r * 0.7, c);
    }
    g.globalAlpha = 1;
  },
  starField(g, w, h, seed, n, y1) {
    const rnd = seeded(seed);
    for (let i = 0; i < n; i++) {
      const x = rnd(), y = rnd() * (y1 || 0.55);
      g.globalAlpha = 0.4 + rnd() * 0.6;
      P.circ(g, w, h, x, y, 0.0016 + rnd() * 0.0022, '#fff6d8');
    }
    g.globalAlpha = 1;
  },
  flowerBed(g, w, h, seed, n, x0, x1, y0, y1, cols) {
    const rnd = seeded(seed);
    for (let i = 0; i < n; i++) {
      const x = x0 + rnd() * (x1 - x0), y = y0 + rnd() * (y1 - y0);
      P.line(g, w, h, x, y + 0.02, x, y, '#3d7a3a', 0.0025);
      P.circ(g, w, h, x, y, 0.006 + rnd() * 0.004, cols[Math.floor(rnd() * cols.length)]);
      P.circ(g, w, h, x, y, 0.0025, '#fff3b0');
    }
  },
  grass(g, w, h, seed, n, x0, x1, y0, y1, c) {
    const rnd = seeded(seed);
    g.strokeStyle = c; g.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const x = x0 + rnd() * (x1 - x0), y = y0 + rnd() * (y1 - y0);
      g.lineWidth = 0.0022 * w;
      g.beginPath(); g.moveTo(x * w, y * h);
      g.quadraticCurveTo((x + 0.004) * w, (y - 0.018) * h, (x + (rnd() - 0.3) * 0.014) * w, (y - 0.03 - rnd() * 0.02) * h);
      g.stroke();
    }
  },
  roundTree(g, w, h, x, y, s, leaf, leaf2) {
    P.rect(g, w, h, x - 0.008 * s, y - 0.10 * s, 0.016 * s, 0.11 * s, '#6b4632');
    P.circ(g, w, h, x, y - 0.17 * s, 0.062 * s, leaf);
    P.circ(g, w, h, x - 0.05 * s, y - 0.12 * s, 0.045 * s, leaf2 || leaf);
    P.circ(g, w, h, x + 0.05 * s, y - 0.12 * s, 0.048 * s, leaf);
    P.circ(g, w, h, x - 0.02 * s, y - 0.20 * s, 0.035 * s, leaf2 || leaf);
  },
  pine(g, w, h, x, y, s, c) {
    P.rect(g, w, h, x - 0.006 * s, y - 0.05 * s, 0.012 * s, 0.055 * s, '#5d3d2a');
    for (let i = 0; i < 3; i++) {
      const ty = y - 0.04 * s - i * 0.07 * s, tw = (0.055 - i * 0.013) * s;
      P.poly(g, w, h, [[x - tw, ty], [x + tw, ty], [x, ty - 0.10 * s]], c);
    }
  },
  lamp(g, w, h, x, y, s, lit, glowC) {
    if (lit) {
      const gr = g.createRadialGradient(x * w, (y - 0.16 * s) * h, 2, x * w, (y - 0.16 * s) * h, 0.09 * s * w);
      gr.addColorStop(0, glowC || 'rgba(255,214,120,0.55)');
      gr.addColorStop(1, 'rgba(255,214,120,0)');
      g.fillStyle = gr; g.beginPath();
      g.arc(x * w, (y - 0.16 * s) * h, 0.09 * s * w, 0, Math.PI * 2); g.fill();
    }
    P.rect(g, w, h, x - 0.004 * s, y - 0.15 * s, 0.008 * s, 0.15 * s, '#2e2a33');
    P.poly(g, w, h, [[x - 0.02 * s, y - 0.185 * s], [x + 0.02 * s, y - 0.185 * s], [x, y - 0.225 * s]], '#2e2a33');
    P.rr(g, w, h, x - 0.014 * s, y - 0.185 * s, 0.028 * s, 0.038 * s, 0.004, lit ? '#ffd873' : '#8d93a3');
  },
  house(g, w, h, x, y, s, wall, roof, litWin) {
    P.rect(g, w, h, x - 0.055 * s, y - 0.11 * s, 0.11 * s, 0.11 * s, wall);
    P.poly(g, w, h, [[x - 0.068 * s, y - 0.11 * s], [x + 0.068 * s, y - 0.11 * s], [x, y - 0.185 * s]], roof);
    P.rr(g, w, h, x - 0.014 * s, y - 0.065 * s, 0.028 * s, 0.065 * s, 0.004, '#5d3d2a');
    P.circ(g, w, h, x + 0.008 * s, y - 0.032 * s, 0.0035 * s, '#ffd873');
    [-0.036, 0.036].forEach(dx => {
      P.rr(g, w, h, x + dx * s - 0.013 * s, y - 0.095 * s, 0.026 * s, 0.032 * s, 0.003,
        litWin ? '#ffca6a' : '#7fa6b8');
      P.line(g, w, h, x + dx * s, y - 0.095 * s, x + dx * s, y - 0.063 * s, '#5d3d2a', 0.0025);
    });
  },
  boat(g, w, h, x, y, s, hull, sail) {
    P.poly(g, w, h, [[x - 0.055 * s, y], [x + 0.055 * s, y], [x + 0.038 * s, y + 0.032 * s], [x - 0.038 * s, y + 0.032 * s]], hull);
    P.line(g, w, h, x, y, x, y - 0.13 * s, '#4a3220', 0.004);
    P.poly(g, w, h, [[x + 0.004 * s, y - 0.125 * s], [x + 0.004 * s, y - 0.008 * s], [x + 0.048 * s, y - 0.008 * s]], sail);
    P.poly(g, w, h, [[x - 0.004 * s, y - 0.11 * s], [x - 0.004 * s, y - 0.008 * s], [x - 0.038 * s, y - 0.008 * s]], '#fdf6e3');
  },
  sign(g, w, h, x, y, s, label, board, ink) {
    P.rect(g, w, h, x - 0.005 * s, y, 0.01 * s, 0.09 * s, '#5d3d2a');
    P.rr(g, w, h, x - 0.045 * s, y - 0.055 * s, 0.09 * s, 0.058 * s, 0.006, board);
    P.text(g, w, h, label, x, y - 0.026 * s, 0.034 * s, ink, true);
  },
  fence(g, w, h, x0, x1, y, s, c, skipAt) {
    P.rect(g, w, h, x0, y - 0.035 * s, x1 - x0, 0.008 * s, c);
    P.rect(g, w, h, x0, y - 0.012 * s, x1 - x0, 0.008 * s, c);
    const n = Math.max(2, Math.round((x1 - x0) / (0.045 * s)));
    for (let i = 0; i <= n; i++) {
      if (skipAt !== undefined && i === skipAt) continue;
      const x = x0 + (x1 - x0) * i / n;
      P.poly(g, w, h, [[x - 0.007 * s, y], [x - 0.007 * s, y - 0.045 * s], [x, y - 0.056 * s],
                       [x + 0.007 * s, y - 0.045 * s], [x + 0.007 * s, y]], c);
    }
  },
  cat(g, w, h, x, y, s, c) {
    P.ell(g, w, h, x, y - 0.018 * s, 0.026 * s, 0.020 * s, c);
    P.circ(g, w, h, x + 0.024 * s, y - 0.038 * s, 0.015 * s, c);
    P.poly(g, w, h, [[x + 0.014 * s, y - 0.048 * s], [x + 0.018 * s, y - 0.062 * s], [x + 0.024 * s, y - 0.050 * s]], c);
    P.poly(g, w, h, [[x + 0.028 * s, y - 0.050 * s], [x + 0.034 * s, y - 0.062 * s], [x + 0.036 * s, y - 0.046 * s]], c);
    g.strokeStyle = c; g.lineWidth = 0.006 * s * w; g.lineCap = 'round';
    g.beginPath(); g.moveTo((x - 0.024 * s) * w, (y - 0.02 * s) * h);
    g.quadraticCurveTo((x - 0.045 * s) * w, (y - 0.045 * s) * h, (x - 0.038 * s) * w, (y - 0.07 * s) * h);
    g.stroke();
    P.circ(g, w, h, x + 0.028 * s, y - 0.040 * s, 0.0028 * s, '#1d1a24');
  },
  person(g, w, h, x, y, s, shirt, skin, hat) {
    P.line(g, w, h, x, y - 0.045 * s, x - 0.014 * s, y, '#37415c', 0.009 * s);
    P.line(g, w, h, x, y - 0.045 * s, x + 0.015 * s, y, '#37415c', 0.009 * s);
    P.rr(g, w, h, x - 0.016 * s, y - 0.095 * s, 0.032 * s, 0.055 * s, 0.008, shirt);
    P.line(g, w, h, x - 0.014 * s, y - 0.088 * s, x - 0.03 * s, y - 0.05 * s, skin, 0.007 * s);
    P.line(g, w, h, x + 0.014 * s, y - 0.088 * s, x + 0.03 * s, y - 0.055 * s, skin, 0.007 * s);
    P.circ(g, w, h, x, y - 0.112 * s, 0.016 * s, skin);
    if (hat) {
      P.ell(g, w, h, x, y - 0.122 * s, 0.03 * s, 0.008 * s, hat);
      P.ell(g, w, h, x, y - 0.128 * s, 0.017 * s, 0.012 * s, hat);
    }
  },
  hills(g, w, h, baseY, amp, c, seed) {
    const rnd = seeded(seed);
    g.fillStyle = c; g.beginPath(); g.moveTo(0, h);
    let y = baseY;
    g.lineTo(0, y * h);
    for (let x = 0; x <= 1.001; x += 0.125) {
      const ny = baseY + (rnd() - 0.5) * amp;
      g.quadraticCurveTo((x - 0.0625) * w, y * h, x * w, ny * h);
      y = ny;
    }
    g.lineTo(w, h); g.closePath(); g.fill();
  },
};

/* ---------------- Scene 1: Harbor at dusk ---------------- */
function paintHarbor(g, w, h, m) {
  P.sky(g, w, h, [[0, '#3b2a63'], [0.38, '#9c4a6e'], [0.58, '#e8804f'], [0.66, '#f7b267']]);
  // sun (difference 0: smaller and paler on the right)
  const sunR = m(0) ? 0.045 : 0.068;
  const glow = g.createRadialGradient(0.70 * w, 0.55 * h, 4, 0.70 * w, 0.55 * h, 0.30 * w);
  glow.addColorStop(0, 'rgba(255,190,110,0.75)'); glow.addColorStop(1, 'rgba(255,190,110,0)');
  g.fillStyle = glow; g.fillRect(0, 0, w, h);
  P.circ(g, w, h, 0.70, 0.55, sunR, m(0) ? '#f2c48d' : '#ffd98a');
  P.cloud(g, w, h, 0.18, 0.14, 1.15, 'rgba(255,183,165,0.85)');
  if (!m(1)) P.cloud(g, w, h, 0.52, 0.10, 0.9, 'rgba(255,205,180,0.8)'); // diff 1: cloud gone
  P.cloud(g, w, h, 0.88, 0.20, 1.0, 'rgba(240,150,150,0.75)');
  P.bird(g, w, h, 0.30, 0.24, 1, '#33224d');
  P.bird(g, w, h, 0.40, 0.19, 0.8, '#33224d');
  if (m(2)) P.bird(g, w, h, 0.82, 0.33, 1.1, '#33224d'); // diff 2: extra bird
  P.hills(g, w, h, 0.60, 0.05, '#5d3a63', 11);
  // lighthouse on the left point
  P.poly(g, w, h, [[0.02, 0.68], [0.20, 0.68], [0.15, 0.58], [0.06, 0.58]], '#4a2f52');
  P.poly(g, w, h, [[0.088, 0.60], [0.122, 0.60], [0.116, 0.40], [0.094, 0.40]], '#f4ead8');
  P.poly(g, w, h, [[0.092, 0.52], [0.118, 0.52], [0.116, 0.46], [0.094, 0.46]], '#c94f4f');
  P.rect(g, w, h, 0.092, 0.375, 0.026, 0.028, '#ffd873');
  P.poly(g, w, h, [[0.088, 0.375], [0.122, 0.375], [0.105, 0.345]], '#33224d');
  // sea
  P.sky(g, w, h, [[0.66, 'rgba(0,0,0,0)'], [0.665, '#7a4a72'], [1, '#33224d']]);
  P.sparkleField(g, w, h, 21, 90, 0.02, 0.98, 0.68, 0.98, '#ffb37a', 0.004);
  P.sparkleField(g, w, h, 22, 40, 0.58, 0.82, 0.68, 0.97, '#ffe3a3', 0.005);
  // boats (diff 3: big sail changes colour)
  P.boat(g, w, h, 0.34, 0.78, 1.25, '#7a3b2e', m(3) ? '#3f8f7a' : '#e4572e');
  P.boat(g, w, h, 0.86, 0.72, 0.8, '#4a3220', '#f2d492');
  P.boat(g, w, h, 0.58, 0.88, 0.95, '#5d3a63', '#fdf6e3');
  // pier with lamp (diff 4: lamp unlit), crates (diff 5: one crate gone), sign (diff 6: number)
  P.rect(g, w, h, 0, 0.90, 0.42, 0.035, '#4a3220');
  for (let i = 0; i < 6; i++) P.rect(g, w, h, 0.02 + i * 0.07, 0.935, 0.014, 0.065, '#3a2818');
  P.lamp(g, w, h, 0.075, 0.905, 1.0, !m(4));
  P.rr(g, w, h, 0.155, 0.845, 0.055, 0.055, 0.004, '#a9713f');
  P.line(g, w, h, 0.155, 0.845, 0.21, 0.90, '#7d5228', 0.004);
  P.line(g, w, h, 0.21, 0.845, 0.155, 0.90, '#7d5228', 0.004);
  if (!m(5)) {
    P.rr(g, w, h, 0.168, 0.795, 0.042, 0.042, 0.004, '#c08a4e');
    P.line(g, w, h, 0.168, 0.795, 0.21, 0.837, '#8a5f30', 0.0035);
  }
  P.sign(g, w, h, 0.30, 0.86, 1.0, m(6) ? '9' : '7', '#f4ead8', '#7a3b2e');
  // buoy (diff 7: buoy missing)
  if (!m(7)) {
    P.poly(g, w, h, [[0.94, 0.90], [0.975, 0.90], [0.967, 0.855], [0.948, 0.855]], '#e4572e');
    P.rect(g, w, h, 0.945, 0.872, 0.026, 0.010, '#fdf6e3');
    P.circ(g, w, h, 0.957, 0.848, 0.007, '#ffd873');
  }
  P.ell(g, w, h, 0.957, 0.905, 0.035, 0.008, 'rgba(255,220,170,0.35)');
}

/* ---------------- Scene 2: Morning market street ---------------- */
function paintMarket(g, w, h, m) {
  P.sky(g, w, h, [[0, '#8ec9e8'], [0.5, '#cfe8d8'], [0.72, '#f7e3b0']]);
  P.circ(g, w, h, 0.90, 0.12, 0.045, '#fff3b0');
  P.cloud(g, w, h, 0.16, 0.10, 1.0, 'rgba(255,255,255,0.92)');
  P.cloud(g, w, h, 0.55, 0.07, 0.8, 'rgba(255,255,255,0.85)');
  // shop houses
  const shops = [
    { x: 0.02, wall: '#f2d492', roof: '#b5542f' },
    { x: 0.27, wall: '#f6e3c5', roof: '#8a4a63' },
    { x: 0.52, wall: '#e8b4a0', roof: '#a63d40' },
    { x: 0.77, wall: '#d9e6c3', roof: '#5d7a4a' },
  ];
  shops.forEach((s, i) => {
    P.rect(g, w, h, s.x, 0.30, 0.21, 0.44, s.wall);
    P.poly(g, w, h, [[s.x - 0.015, 0.30], [s.x + 0.225, 0.30], [s.x + 0.105, 0.185]], s.roof);
    P.rr(g, w, h, s.x + 0.025, 0.35, 0.05, 0.07, 0.004, '#7fa6b8');
    P.rr(g, w, h, s.x + 0.135, 0.35, 0.05, 0.07, 0.004, i === 2 && m(7) ? '#ffd873' : '#7fa6b8'); // diff 7 window lit
    P.rr(g, w, h, s.x + 0.08, 0.60, 0.05, 0.14, 0.004, '#5d3d2a');
  });
  // awnings (diff 0: first awning colour)
  const awn = [m(0) ? '#3f8f7a' : '#e4572e', '#3f8f7a', '#e9b44c', '#8a4a63'];
  shops.forEach((s, i) => {
    for (let k = 0; k < 6; k++) {
      P.poly(g, w, h, [[s.x + 0.01 + k * 0.032, 0.50], [s.x + 0.042 + k * 0.032, 0.50],
                       [s.x + 0.048 + k * 0.032, 0.555], [s.x + 0.016 + k * 0.032, 0.555]],
             k % 2 ? '#fdf6e3' : awn[i]);
    }
  });
  // bunting + lanterns (diff 1: middle lantern missing)
  P.line(g, w, h, 0.02, 0.24, 0.98, 0.20, '#5d3d2a', 0.003);
  const bunt = ['#e4572e', '#e9b44c', '#3f8f7a', '#8a4a63', '#4a7ab5'];
  for (let i = 0; i < 14; i++) {
    const x = 0.05 + i * 0.068, y = 0.238 - i * 0.0028;
    P.poly(g, w, h, [[x, y], [x + 0.032, y - 0.002], [x + 0.016, y + 0.038]], bunt[i % 5]);
  }
  [0.20, 0.50, 0.80].forEach((x, i) => {
    if (i === 1 && m(1)) return;
    P.line(g, w, h, x, 0.225, x, 0.27, '#5d3d2a', 0.003);
    P.ell(g, w, h, x, 0.30, 0.022, 0.032, ['#e4572e', '#e9b44c', '#c94f7a'][i]);
    P.line(g, w, h, x - 0.014, 0.272, x - 0.014, 0.328, 'rgba(0,0,0,0.18)', 0.0025);
    P.line(g, w, h, x + 0.014, 0.272, x + 0.014, 0.328, 'rgba(0,0,0,0.18)', 0.0025);
  });
  // street
  P.rect(g, w, h, 0, 0.74, 1, 0.26, '#c9a37a');
  P.sparkleField(g, w, h, 31, 60, 0.01, 0.99, 0.76, 0.99, '#a97f52', 0.004);
  // fruit stalls (diff 2: orange pile becomes green apples)
  function stall(x, fruit) {
    P.rect(g, w, h, x, 0.80, 0.17, 0.045, '#7d5228');
    P.rect(g, w, h, x + 0.012, 0.845, 0.014, 0.09, '#5d3d2a');
    P.rect(g, w, h, x + 0.144, 0.845, 0.014, 0.09, '#5d3d2a');
    const rnd = seeded(Math.round(x * 1000));
    for (let i = 0; i < 16; i++) {
      const fx = x + 0.018 + (i % 8) * 0.019, fy = 0.782 - Math.floor(i / 8) * 0.026 + rnd() * 0.004;
      P.circ(g, w, h, fx, fy, 0.0115, fruit[i % fruit.length]);
    }
  }
  stall(0.05, m(2) ? ['#7ab648', '#93c75e', '#5d9440'] : ['#f08c2e', '#f7a83c', '#e4572e']);
  stall(0.42, ['#c94f4f', '#e06a6a', '#a63d40']);
  stall(0.78, ['#e9d44c', '#f2e07a', '#d9b83c']);
  // price sign (diff 3), basket (diff 4), cat (diff 5 extra), bicycle wheel detail (diff 6)
  P.sign(g, w, h, 0.315, 0.83, 0.95, m(3) ? '15' : '12', '#fdf6e3', '#a63d40');
  if (!m(4)) {
    P.poly(g, w, h, [[0.645, 0.90], [0.705, 0.90], [0.695, 0.955], [0.655, 0.955]], '#b5824a');
    P.line(g, w, h, 0.648, 0.918, 0.702, 0.918, '#8a5f30', 0.0035);
    P.circ(g, w, h, 0.662, 0.892, 0.012, '#7ab648');
    P.circ(g, w, h, 0.688, 0.892, 0.012, '#93c75e');
  }
  if (m(5)) P.cat(g, w, h, 0.255, 0.965, 1.0, '#4a4a55');
  P.person(g, w, h, 0.36, 0.97, 1.05, '#3f8f7a', '#c98a5e', '#e9d44c');
  P.person(g, w, h, 0.72, 0.96, 0.95, '#c94f7a', '#a9713f', null);
  // bicycle leaning right
  g.strokeStyle = '#37415c'; g.lineWidth = 0.004 * w;
  [0.915, 0.975].forEach(x => { g.beginPath(); g.arc(x * w, 0.945 * h, 0.026 * w, 0, Math.PI * 2); g.stroke(); });
  P.line(g, w, h, 0.915, 0.945, 0.945, 0.885, '#a63d40', 0.0045);
  P.line(g, w, h, 0.945, 0.885, 0.975, 0.945, '#a63d40', 0.0045);
  P.line(g, w, h, 0.945, 0.885, 0.938, 0.868, '#37415c', 0.004);
  if (!m(6)) P.circ(g, w, h, 0.945, 0.862, 0.010, '#e9b44c'); // diff 6: bell gone
}

/* ---------------- Scene 3: Rice terraces ---------------- */
function paintTerraces(g, w, h, m) {
  P.sky(g, w, h, [[0, '#7ec8e3'], [0.45, '#cdeac0'], [0.6, '#f7e8b0']]);
  P.circ(g, w, h, 0.14, 0.13, 0.042, '#fff3b0');
  P.cloud(g, w, h, 0.42, 0.10, 1.0, 'rgba(255,255,255,0.92)');
  P.cloud(g, w, h, 0.80, 0.15, 0.85, 'rgba(255,255,255,0.85)');
  P.bird(g, w, h, 0.62, 0.20, 0.9, '#2e4a3a');
  P.hills(g, w, h, 0.34, 0.06, '#5d9440', 41);
  P.hills(g, w, h, 0.42, 0.05, '#4a7d38', 42);
  // stepped terraces with water sheen
  const tiers = [
    { y: 0.46, c: '#8fc95e', water: '#bfe3d8' }, { y: 0.55, c: '#7ab648', water: '#a8d8c8' },
    { y: 0.65, c: '#93c75e', water: '#c4e6da' }, { y: 0.76, c: '#6da844', water: '#9fd0c0' },
    { y: 0.88, c: '#84bd52', water: '#b5ddce' },
  ];
  tiers.forEach((t, i) => {
    const off = (i % 2) * 0.05;
    P.poly(g, w, h, [[-0.02, t.y + 0.10], [0.30 + off, t.y + 0.055], [0.62 - off, t.y + 0.085],
                     [1.02, t.y + 0.045], [1.02, 1.02], [-0.02, 1.02]], t.c);
    P.poly(g, w, h, [[-0.02, t.y + 0.045], [0.30 + off, t.y + 0.012], [0.62 - off, t.y + 0.04],
                     [1.02, t.y + 0.005], [1.02, t.y + 0.045], [0.62 - off, t.y + 0.085],
                     [0.30 + off, t.y + 0.055], [-0.02, t.y + 0.10]], t.water);
    P.grass(g, w, h, 50 + i, 46, 0.01, 0.99, t.y + 0.075, t.y + 0.115, '#4a7d38');
  });
  // hut (diff 0: window light), palm (diff 1: palm missing)
  P.rect(g, w, h, 0.735, 0.475, 0.095, 0.075, '#a9713f');
  P.poly(g, w, h, [[0.72, 0.475], [0.845, 0.475], [0.782, 0.405]], '#7d5228');
  P.rr(g, w, h, 0.752, 0.495, 0.026, 0.032, 0.003, m(0) ? '#5d6a72' : '#ffd873');
  P.rr(g, w, h, 0.792, 0.50, 0.024, 0.05, 0.003, '#5d3d2a');
  if (!m(1)) {
    g.strokeStyle = '#7d5a36'; g.lineWidth = 0.009 * w; g.lineCap = 'round';
    g.beginPath(); g.moveTo(0.135 * w, 0.60 * h);
    g.quadraticCurveTo(0.125 * w, 0.47 * h, 0.155 * w, 0.38 * h); g.stroke();
    for (let i = 0; i < 7; i++) {
      const a = -0.25 - i * 0.42;
      g.strokeStyle = '#3d8a4a'; g.lineWidth = 0.005 * w;
      g.beginPath(); g.moveTo(0.155 * w, 0.38 * h);
      g.quadraticCurveTo((0.155 + Math.cos(a) * 0.07) * w, (0.38 + Math.sin(a) * 0.05 - 0.03) * h,
                         (0.155 + Math.cos(a) * 0.115) * w, (0.38 + Math.sin(a) * 0.075 + 0.015) * h);
      g.stroke();
    }
    P.circ(g, w, h, 0.148, 0.395, 0.011, '#8a5f30');
    P.circ(g, w, h, 0.166, 0.398, 0.010, '#7d5228');
  }
  // scarecrow (diff 2: hat colour)
  P.line(g, w, h, 0.45, 0.80, 0.45, 0.655, '#7d5228', 0.006);
  P.line(g, w, h, 0.405, 0.695, 0.495, 0.685, '#7d5228', 0.005);
  P.poly(g, w, h, [[0.428, 0.675], [0.472, 0.675], [0.480, 0.755], [0.420, 0.755]], '#4a7ab5');
  P.circ(g, w, h, 0.45, 0.655, 0.017, '#e8c98a');
  P.ell(g, w, h, 0.45, 0.642, 0.034, 0.009, m(2) ? '#c94f4f' : '#e9d44c');
  P.ell(g, w, h, 0.45, 0.635, 0.018, 0.013, m(2) ? '#a63d40' : '#d9b83c');
  // buffalo (diff 3: extra buffalo on right tier)
  function buffalo(x, y, s) {
    P.ell(g, w, h, x, y - 0.035 * s, 0.052 * s, 0.030 * s, '#5a4a42');
    P.ell(g, w, h, x + 0.058 * s, y - 0.045 * s, 0.024 * s, 0.020 * s, '#4a3d36');
    g.strokeStyle = '#e8dcc0'; g.lineWidth = 0.005 * s * w; g.lineCap = 'round';
    g.beginPath(); g.arc((x + 0.055 * s) * w, (y - 0.062 * s) * h, 0.020 * s * w, Math.PI * 0.9, Math.PI * 1.9); g.stroke();
    [-0.035, -0.018, 0.028, 0.042].forEach(dx =>
      P.line(g, w, h, x + dx * s, y - 0.018 * s, x + dx * s, y + 0.012 * s, '#4a3d36', 0.008 * s));
    P.line(g, w, h, x - 0.052 * s, y - 0.04 * s, x - 0.062 * s, y + 0.005 * s, '#4a3d36', 0.004 * s);
  }
  buffalo(0.24, 0.735, 1.0);
  if (m(3)) buffalo(0.66, 0.845, 0.9);
  // ducks (diff 4: one duck missing), fence (diff 5: missing post), flag (diff 6), farmer basket (diff 7)
  function duck(x, y, s) {
    P.ell(g, w, h, x, y, 0.020 * s, 0.013 * s, '#fdf6e3');
    P.circ(g, w, h, x + 0.018 * s, y - 0.013 * s, 0.009 * s, '#fdf6e3');
    P.poly(g, w, h, [[x + 0.025 * s, y - 0.014 * s], [x + 0.036 * s, y - 0.010 * s], [x + 0.025 * s, y - 0.007 * s]], '#f08c2e');
  }
  duck(0.56, 0.615, 1); duck(0.605, 0.628, 0.85);
  if (!m(4)) duck(0.515, 0.63, 0.9);
  P.fence(g, w, h, 0.03, 0.30, 0.955, 1.0, '#8a5f30', m(5) ? 3 : undefined);
  P.line(g, w, h, 0.905, 0.72, 0.905, 0.60, '#5d3d2a', 0.004);
  P.poly(g, w, h, [[0.905, 0.60], [0.955, 0.615], [0.905, 0.632]], m(6) ? '#3f8f7a' : '#e4572e');
  P.person(g, w, h, 0.845, 0.955, 1.05, '#e4572e', '#a9713f', '#e9d44c');
  if (!m(7)) {
    P.poly(g, w, h, [[0.878, 0.905], [0.918, 0.905], [0.910, 0.945], [0.886, 0.945]], '#b5824a');
    P.circ(g, w, h, 0.898, 0.898, 0.014, '#93c75e');
  }
}

/* ---------------- Scene 4: Temple garden ---------------- */
function paintTemple(g, w, h, m) {
  P.sky(g, w, h, [[0, '#f7c8a0'], [0.5, '#f9dfae'], [0.75, '#e8e0b8']]);
  P.circ(g, w, h, 0.85, 0.13, 0.04, '#fff0c0');
  P.cloud(g, w, h, 0.20, 0.09, 0.9, 'rgba(255,240,220,0.9)');
  P.hills(g, w, h, 0.40, 0.05, '#7a9a6a', 61);
  // tiered temple roof silhouette centre-back
  [0, 1, 2].forEach(i => {
    const y = 0.42 - i * 0.085, rw = 0.34 - i * 0.085;
    P.rect(g, w, h, 0.5 - rw / 2 + 0.03, y - 0.055, rw - 0.06, 0.055, '#8a5a4a');
    P.poly(g, w, h, [[0.5 - rw / 2, y], [0.5 + rw / 2, y], [0.5 + rw / 2 - 0.05, y - 0.045],
                     [0.5 - rw / 2 + 0.05, y - 0.045]], '#4a3a4a');
    P.poly(g, w, h, [[0.5 - rw / 2, y], [0.5 - rw / 2 + 0.018, y - 0.035], [0.5 - rw / 2 + 0.045, y]], '#4a3a4a');
    P.poly(g, w, h, [[0.5 + rw / 2, y], [0.5 + rw / 2 - 0.018, y - 0.035], [0.5 + rw / 2 - 0.045, y]], '#4a3a4a');
  });
  P.rect(g, w, h, 0.472, 0.42, 0.056, 0.10, '#6b4632');
  // gate banner (diff 0: banner colour)
  P.rr(g, w, h, 0.462, 0.425, 0.076, 0.045, 0.004, m(0) ? '#3f8f7a' : '#c94f4f');
  P.text(g, w, h, '✿', 0.5, 0.448, 0.032, '#fdf6e3', true);
  // garden ground + pond
  P.rect(g, w, h, 0, 0.52, 1, 0.48, '#6da85e');
  P.grass(g, w, h, 62, 90, 0.01, 0.99, 0.56, 0.99, '#4a7d38');
  P.ell(g, w, h, 0.50, 0.82, 0.34, 0.155, '#7ab8c9');
  P.ell(g, w, h, 0.50, 0.815, 0.315, 0.14, '#93c9d8');
  P.sparkleField(g, w, h, 63, 36, 0.22, 0.78, 0.72, 0.93, '#e8f6fa', 0.0035);
  // koi (diff 1: orange koi turns white)
  function koi(x, y, c, flip) {
    P.ell(g, w, h, x, y, 0.032, 0.013, c);
    P.poly(g, w, h, [[x - 0.03 * flip, y], [x - 0.052 * flip, y - 0.016], [x - 0.052 * flip, y + 0.016]], c);
    P.circ(g, w, h, x + 0.02 * flip, y - 0.003, 0.0035, '#2e2a33');
  }
  koi(0.40, 0.80, m(1) ? '#fdf6e3' : '#f08c2e', 1);
  koi(0.60, 0.88, '#e4572e', -1);
  koi(0.55, 0.75, '#fdf6e3', 1);
  // lily pads + lotus (diff 2: lotus missing)
  [[0.30, 0.88], [0.68, 0.78], [0.46, 0.92]].forEach(p => {
    P.ell(g, w, h, p[0], p[1], 0.035, 0.016, '#4a9a5e');
    P.poly(g, w, h, [[p[0], p[1]], [p[0] + 0.034, p[1] - 0.008], [p[0] + 0.03, p[1] + 0.01]], '#93c9d8');
  });
  if (!m(2)) {
    [0, 1, 2].forEach(i => P.ell(g, w, h, 0.30 + (i - 1) * 0.013, 0.862 - (i === 1 ? 0.008 : 0), 0.009, 0.016, '#f2a7c3'));
    P.circ(g, w, h, 0.30, 0.866, 0.006, '#ffd873');
  }
  // stone lanterns (diff 3: left flame out)
  function stoneLantern(x, y, s, lit) {
    P.rect(g, w, h, x - 0.012 * s, y - 0.07 * s, 0.024 * s, 0.07 * s, '#8d93a3');
    P.rr(g, w, h, x - 0.026 * s, y - 0.115 * s, 0.052 * s, 0.045 * s, 0.004, '#9aa0ae');
    P.rr(g, w, h, x - 0.014 * s, y - 0.106 * s, 0.028 * s, 0.028 * s, 0.003, lit ? '#ffd873' : '#5d6470');
    P.poly(g, w, h, [[x - 0.038 * s, y - 0.115 * s], [x + 0.038 * s, y - 0.115 * s], [x, y - 0.16 * s]], '#7a8090');
    P.circ(g, w, h, x, y - 0.168 * s, 0.009 * s, '#7a8090');
  }
  stoneLantern(0.135, 0.80, 1.15, !m(3));
  stoneLantern(0.875, 0.80, 1.15, true);
  // blossom tree (diff 4: extra blossom cluster), pine, stepping stones (diff 5: one gone)
  P.line(g, w, h, 0.10, 0.62, 0.13, 0.42, '#5d3d2a', 0.012);
  P.line(g, w, h, 0.125, 0.47, 0.20, 0.38, '#5d3d2a', 0.008);
  [[0.10, 0.36, 0.062], [0.17, 0.32, 0.055], [0.045, 0.42, 0.048], [0.20, 0.42, 0.045]].forEach(c => {
    P.circ(g, w, h, c[0], c[1], c[2], '#f2b8c6');
    P.circ(g, w, h, c[0] - 0.02, c[1] - 0.015, c[2] * 0.55, '#f7cdd8');
  });
  if (m(4)) { P.circ(g, w, h, 0.265, 0.50, 0.042, '#f2b8c6'); P.circ(g, w, h, 0.25, 0.485, 0.024, '#f7cdd8'); }
  P.pine(g, w, h, 0.915, 0.66, 1.5, '#2e6b4a');
  P.pine(g, w, h, 0.845, 0.60, 1.05, '#357a54');
  [[0.42, 0.985], [0.485, 0.955], [0.55, 0.985]].forEach((p, i) => {
    if (i === 1 && m(5)) return;
    P.ell(g, w, h, p[0], p[1], 0.038, 0.016, '#a8adb8');
    P.ell(g, w, h, p[0], p[1] - 0.004, 0.032, 0.012, '#bcc1cc');
  });
  // turtle (diff 6: missing), bell (diff 7: bell gone from frame)
  if (!m(6)) {
    P.ell(g, w, h, 0.735, 0.925, 0.034, 0.020, '#4a7d4a');
    P.ell(g, w, h, 0.735, 0.918, 0.026, 0.015, '#6da85e');
    P.circ(g, w, h, 0.772, 0.918, 0.010, '#7ab648');
    P.line(g, w, h, 0.72, 0.905, 0.75, 0.932, '#4a7d4a', 0.003);
    P.line(g, w, h, 0.75, 0.905, 0.72, 0.932, '#4a7d4a', 0.003);
  }
  P.rect(g, w, h, 0.205, 0.60, 0.012, 0.14, '#6b4632');
  P.rect(g, w, h, 0.285, 0.60, 0.012, 0.14, '#6b4632');
  P.rect(g, w, h, 0.19, 0.585, 0.122, 0.018, '#5d3d2a');
  if (!m(7)) {
    P.poly(g, w, h, [[0.228, 0.655], [0.274, 0.655], [0.266, 0.605], [0.236, 0.605]], '#c9a227');
    P.ell(g, w, h, 0.251, 0.658, 0.024, 0.007, '#a8841c');
    P.circ(g, w, h, 0.251, 0.672, 0.007, '#8a6d14');
  }
  P.flowerBed(g, w, h, 64, 26, 0.03, 0.97, 0.58, 0.70, ['#f2a7c3', '#ffd873', '#fdf6e3']);
}

/* ---------------- Scene 5: Night train station ---------------- */
function paintStation(g, w, h, m) {
  P.sky(g, w, h, [[0, '#141b38'], [0.55, '#2a3358'], [0.75, '#4a4470']]);
  P.starField(g, w, h, 71, 110, 0.5);
  // moon (diff 0: crescent becomes full)
  P.circ(g, w, h, 0.88, 0.13, 0.038, '#f7ecc8');
  if (!m(0)) P.circ(g, w, h, 0.865, 0.118, 0.033, '#1b2347');
  P.cloud(g, w, h, 0.22, 0.11, 0.9, 'rgba(90,100,150,0.55)');
  // station building + clock (diff 1: clock hands move)
  P.rect(g, w, h, 0.06, 0.34, 0.42, 0.34, '#6b4a52');
  P.poly(g, w, h, [[0.03, 0.34], [0.51, 0.34], [0.43, 0.245], [0.11, 0.245]], '#33224d');
  P.circ(g, w, h, 0.27, 0.415, 0.052, '#fdf6e3');
  g.strokeStyle = '#33224d'; g.lineWidth = 0.005 * w;
  g.beginPath(); g.arc(0.27 * w, 0.415 * h, 0.052 * w, 0, Math.PI * 2); g.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    P.circ(g, w, h, 0.27 + Math.sin(a) * 0.043, 0.415 - Math.cos(a) * 0.043 * (w / h) * 0.72, 0.003, '#33224d');
  }
  const hourA = m(1) ? 2.6 : 5.8, minA = m(1) ? 0.4 : 3.4;
  P.line(g, w, h, 0.27, 0.415, 0.27 + Math.sin(hourA) * 0.026, 0.415 - Math.cos(hourA) * 0.026, '#33224d', 0.006);
  P.line(g, w, h, 0.27, 0.415, 0.27 + Math.sin(minA) * 0.040, 0.415 - Math.cos(minA) * 0.040, '#c94f4f', 0.004);
  P.text(g, w, h, 'SENJA', 0.27, 0.545, 0.036, '#ffd873', true);
  [0.12, 0.20, 0.34, 0.42].forEach((x, i) => {
    P.rr(g, w, h, x - 0.026, 0.585, 0.052, 0.085, 0.005, i === 1 && m(2) ? '#3a4468' : '#ffca6a'); // diff 2 window dark
    P.line(g, w, h, x, 0.585, x, 0.67, '#5d3d2a', 0.003);
  });
  // train right (diff 3: passenger silhouette gone, diff 4: carriage stripe colour)
  P.rr(g, w, h, 0.545, 0.42, 0.435, 0.20, 0.018, '#2e6b7a');
  P.rect(g, w, h, 0.545, 0.545, 0.435, 0.028, m(4) ? '#e9b44c' : '#e4572e');
  P.rr(g, w, h, 0.56, 0.395, 0.40, 0.035, 0.012, '#24525e');
  for (let i = 0; i < 5; i++) {
    const x = 0.575 + i * 0.082;
    P.rr(g, w, h, x, 0.45, 0.062, 0.075, 0.006, '#ffe3a3');
    if (i === 2 && !m(3)) {
      P.circ(g, w, h, x + 0.031, 0.482, 0.014, '#4a3220');
      P.ell(g, w, h, x + 0.031, 0.518, 0.02, 0.016, '#4a3220');
    }
    if (i === 4) { P.circ(g, w, h, x + 0.031, 0.485, 0.013, '#6b4632'); }
  }
  [0.62, 0.75, 0.88].forEach(x => {
    P.circ(g, w, h, x, 0.645, 0.026, '#1d1a24');
    P.circ(g, w, h, x, 0.645, 0.011, '#8d93a3');
  });
  // platform, lamps (diff 5: right lamp colour), bench + book (diff 6), suitcase (diff 7)
  P.rect(g, w, h, 0, 0.68, 1, 0.32, '#4a4258');
  P.rect(g, w, h, 0, 0.68, 1, 0.018, '#ffd873');
  P.sparkleField(g, w, h, 72, 50, 0.01, 0.99, 0.72, 0.99, '#655c78', 0.004);
  P.lamp(g, w, h, 0.07, 0.92, 1.25, true);
  P.lamp(g, w, h, 0.50, 0.92, 1.25, true, m(5) ? 'rgba(150,220,255,0.55)' : undefined);
  if (m(5)) P.circ(g, w, h, 0.50, 0.72, 0.0175, '#a8e0ff');
  P.rect(g, w, h, 0.16, 0.845, 0.20, 0.022, '#7d5228');
  P.rect(g, w, h, 0.16, 0.795, 0.20, 0.018, '#8a5f30');
  P.rect(g, w, h, 0.175, 0.867, 0.016, 0.07, '#4a3220');
  P.rect(g, w, h, 0.33, 0.867, 0.016, 0.07, '#4a3220');
  if (!m(6)) {
    P.rr(g, w, h, 0.245, 0.818, 0.045, 0.028, 0.003, '#c94f4f');
    P.rect(g, w, h, 0.266, 0.818, 0.004, 0.028, '#fdf6e3');
  }
  P.person(g, w, h, 0.415, 0.945, 1.1, '#e9b44c', '#c98a5e', '#37415c');
  if (!m(7)) {
    P.rr(g, w, h, 0.445, 0.875, 0.062, 0.07, 0.006, '#8a4a63');
    P.line(g, w, h, 0.445, 0.91, 0.507, 0.91, '#6b3750', 0.004);
    P.rr(g, w, h, 0.462, 0.858, 0.028, 0.018, 0.005, '#5d3d2a');
  }
  // signal light bottom right
  P.rect(g, w, h, 0.938, 0.76, 0.010, 0.18, '#2e2a33');
  P.rr(g, w, h, 0.922, 0.70, 0.042, 0.075, 0.006, '#1d1a24');
  P.circ(g, w, h, 0.943, 0.72, 0.011, '#e4572e');
  P.circ(g, w, h, 0.943, 0.752, 0.011, '#3ddc84');
}

/* ---------------- Scene 6: Beach of kites ---------------- */
function paintBeach(g, w, h, m) {
  P.sky(g, w, h, [[0, '#5db8e8'], [0.45, '#a8dcf2'], [0.58, '#d8f2e8']]);
  P.circ(g, w, h, 0.08, 0.11, 0.04, '#fff3b0');
  P.cloud(g, w, h, 0.35, 0.09, 0.95, 'rgba(255,255,255,0.95)');
  P.cloud(g, w, h, 0.78, 0.14, 0.8, 'rgba(255,255,255,0.9)');
  // kites (diff 0: diamond kite colour, diff 1: small kite missing)
  function kite(x, y, s, c1, c2) {
    P.poly(g, w, h, [[x, y - 0.055 * s], [x + 0.04 * s, y], [x, y + 0.065 * s], [x - 0.04 * s, y]], c1);
    P.poly(g, w, h, [[x, y - 0.055 * s], [x + 0.04 * s, y], [x, y]], c2);
    P.poly(g, w, h, [[x, y + 0.065 * s], [x - 0.04 * s, y], [x, y]], c2);
    g.strokeStyle = 'rgba(60,60,80,0.6)'; g.lineWidth = 0.0022 * w;
    g.beginPath(); g.moveTo(x * w, (y + 0.065 * s) * h);
    g.quadraticCurveTo((x + 0.05 * s) * w, (y + 0.16 * s) * h, (x - 0.02 * s) * w, (y + 0.26 * s) * h);
    g.stroke();
    for (let i = 1; i <= 3; i++) {
      const tx = x + Math.sin(i * 1.7) * 0.028 * s, ty = y + (0.065 + i * 0.055) * s;
      P.poly(g, w, h, [[tx - 0.012 * s, ty], [tx + 0.012 * s, ty], [tx, ty + 0.018 * s]], i % 2 ? c2 : c1);
    }
  }
  kite(0.24, 0.20, 1.15, m(0) ? '#3f8f7a' : '#e4572e', '#ffd873');
  kite(0.58, 0.13, 0.9, '#8a4a63', '#f2a7c3');
  if (!m(1)) kite(0.86, 0.26, 0.75, '#4a7ab5', '#fdf6e3');
  P.bird(g, w, h, 0.45, 0.26, 0.85, '#2e4a5e');
  P.bird(g, w, h, 0.70, 0.32, 0.7, '#2e4a5e');
  // sea (diff 2: sailboat missing)
  P.rect(g, w, h, 0, 0.52, 1, 0.24, '#2e9ab8');
  P.sparkleField(g, w, h, 81, 70, 0.01, 0.99, 0.54, 0.74, '#bfeef8', 0.004);
  if (!m(2)) P.boat(g, w, h, 0.68, 0.60, 0.85, '#a63d40', '#fdf6e3');
  P.boat(g, w, h, 0.16, 0.565, 0.55, '#5d3a63', '#f2d492');
  // sand
  P.poly(g, w, h, [[0, 0.76], [0.35, 0.735], [0.7, 0.76], [1, 0.74], [1, 1], [0, 1]], '#f7dfae');
  P.poly(g, w, h, [[0, 0.76], [0.35, 0.735], [0.7, 0.76], [1, 0.74], [1, 0.775], [0.7, 0.795], [0.35, 0.77], [0, 0.795]], '#fdf3d0');
  P.sparkleField(g, w, h, 82, 60, 0.01, 0.99, 0.80, 0.99, '#e0bd7e', 0.0035);
  // umbrella (diff 3: stripes colour), towel, bucket (diff 4), crab (diff 5 extra),
  // starfish (diff 6), sandcastle flag (diff 7)
  P.line(g, w, h, 0.30, 0.93, 0.335, 0.78, '#8a5f30', 0.006);
  for (let i = 0; i < 6; i++) {
    const a1 = Math.PI + i * Math.PI / 6, a2 = Math.PI + (i + 1) * Math.PI / 6;
    P.poly(g, w, h, [[0.335, 0.78],
      [0.335 + Math.cos(a1) * 0.115, 0.78 + Math.sin(a1) * 0.075],
      [0.335 + Math.cos(a2) * 0.115, 0.78 + Math.sin(a2) * 0.075]],
      i % 2 ? '#fdf6e3' : (m(3) ? '#4a7ab5' : '#e4572e'));
  }
  P.poly(g, w, h, [[0.36, 0.93], [0.50, 0.915], [0.52, 0.97], [0.38, 0.985]], '#3f8f7a');
  P.poly(g, w, h, [[0.395, 0.927], [0.43, 0.923], [0.445, 0.978], [0.41, 0.982]], '#fdf6e3');
  if (!m(4)) {
    P.poly(g, w, h, [[0.545, 0.905], [0.59, 0.905], [0.583, 0.955], [0.552, 0.955]], '#e9b44c');
    g.strokeStyle = '#a8841c'; g.lineWidth = 0.0035 * w;
    g.beginPath(); g.arc(0.5675 * w, 0.905 * h, 0.02 * w, Math.PI, 0); g.stroke();
  }
  if (m(5)) {
    P.ell(g, w, h, 0.80, 0.885, 0.026, 0.016, '#e4572e');
    P.circ(g, w, h, 0.766, 0.862, 0.011, '#e4572e');
    P.circ(g, w, h, 0.834, 0.862, 0.011, '#e4572e');
    P.circ(g, w, h, 0.792, 0.872, 0.0035, '#1d1a24');
    P.circ(g, w, h, 0.808, 0.872, 0.0035, '#1d1a24');
    [-1, 1].forEach(s => [0, 1, 2].forEach(i =>
      P.line(g, w, h, 0.80 + s * 0.022, 0.892 + i * 0.006, 0.80 + s * 0.045, 0.90 + i * 0.009, '#c94f2e', 0.0035)));
  }
  if (!m(6)) P.star(g, w, h, 0.115, 0.915, 0.026, '#f08c2e');
  P.star(g, w, h, 0.66, 0.965, 0.018, '#f2a7c3');
  // sandcastle
  P.rect(g, w, h, 0.875, 0.885, 0.085, 0.075, '#eec98e');
  P.rect(g, w, h, 0.86, 0.845, 0.034, 0.115, '#f2d49c');
  P.rect(g, w, h, 0.94, 0.845, 0.034, 0.115, '#f2d49c');
  [0.86, 0.94].forEach(x => [0, 1, 2].forEach(i =>
    P.rect(g, w, h, x + i * 0.0125, 0.828, 0.008, 0.02, '#f2d49c')));
  P.poly(g, w, h, [[0.905, 0.96], [0.905, 0.915], [0.917, 0.90], [0.93, 0.915], [0.93, 0.96]], '#c9a35e');
  P.line(g, w, h, 0.917, 0.885, 0.917, 0.80, '#8a5f30', 0.0035);
  P.poly(g, w, h, [[0.917, 0.80], [0.955, 0.812], [0.917, 0.826]], m(7) ? '#8a4a63' : '#3f8f7a');
  P.person(g, w, h, 0.155, 0.86, 0.95, '#e9b44c', '#a9713f', '#e4572e');
}

/* ---------------- Scene 7: Mountain village ---------------- */
function paintVillage(g, w, h, m) {
  P.sky(g, w, h, [[0, '#a8d4f0'], [0.5, '#dcefd8'], [0.7, '#f7e8c0']]);
  P.circ(g, w, h, 0.88, 0.12, 0.04, '#fff3b0');
  P.cloud(g, w, h, 0.20, 0.09, 0.9, 'rgba(255,255,255,0.92)');
  // peaks (diff 0: snow cap missing on big peak)
  P.poly(g, w, h, [[-0.05, 0.55], [0.22, 0.16], [0.48, 0.55]], '#7a8aa8');
  P.poly(g, w, h, [[0.30, 0.55], [0.62, 0.10], [0.95, 0.55]], '#66779c');
  if (!m(0)) P.poly(g, w, h, [[0.545, 0.205], [0.62, 0.10], [0.695, 0.205], [0.655, 0.185], [0.62, 0.215], [0.585, 0.185]], '#fdf6e3');
  P.poly(g, w, h, [[0.165, 0.245], [0.22, 0.16], [0.275, 0.245], [0.245, 0.228], [0.22, 0.252], [0.195, 0.228]], '#fdf6e3');
  P.hills(g, w, h, 0.55, 0.05, '#5d9440', 91);
  P.rect(g, w, h, 0, 0.62, 1, 0.38, '#6da85e');
  P.grass(g, w, h, 92, 80, 0.01, 0.99, 0.66, 0.99, '#4a7d38');
  P.flowerBed(g, w, h, 93, 30, 0.02, 0.98, 0.80, 0.98, ['#f2a7c3', '#ffd873', '#fdf6e3', '#c94f7a']);
  // winding path
  P.poly(g, w, h, [[0.44, 1], [0.50, 0.80], [0.47, 0.68], [0.52, 0.68], [0.55, 0.80], [0.58, 1]], '#e0c9a0');
  // houses (diff 1: middle roof colour, diff 2: chimney smoke gone)
  P.house(g, w, h, 0.16, 0.78, 1.35, '#f6e3c5', '#a63d40', false);
  P.house(g, w, h, 0.50, 0.70, 1.15, '#f2d492', m(1) ? '#3f8f7a' : '#8a4a63', true);
  P.house(g, w, h, 0.83, 0.80, 1.45, '#e8d8f0', '#5d4a7a', false);
  P.rect(g, w, h, 0.545, 0.475, 0.022, 0.05, '#8d6a5a');
  if (!m(2)) {
    P.circ(g, w, h, 0.556, 0.45, 0.016, 'rgba(255,255,255,0.85)');
    P.circ(g, w, h, 0.572, 0.415, 0.021, 'rgba(255,255,255,0.75)');
    P.circ(g, w, h, 0.595, 0.375, 0.027, 'rgba(255,255,255,0.6)');
  }
  // pines (diff 3: one pine missing), round trees
  P.pine(g, w, h, 0.045, 0.72, 1.4, '#2e6b4a');
  if (!m(3)) P.pine(g, w, h, 0.335, 0.66, 1.15, '#357a54');
  P.pine(g, w, h, 0.955, 0.70, 1.3, '#2e6b4a');
  P.roundTree(g, w, h, 0.68, 0.72, 1.1, '#4a9a5e', '#6db87a');
  P.roundTree(g, w, h, 0.28, 0.90, 0.95, '#e08a3c', '#f0a85e');
  // goat (diff 4 extra), fence (diff 5 missing post), sign (diff 6), well bucket (diff 7)
  if (m(4)) {
    P.ell(g, w, h, 0.735, 0.895, 0.038, 0.024, '#f4ead8');
    P.ell(g, w, h, 0.778, 0.868, 0.016, 0.014, '#f4ead8');
    g.strokeStyle = '#c9b896'; g.lineWidth = 0.004 * w; g.lineCap = 'round';
    g.beginPath(); g.arc(0.772 * w, 0.852 * h, 0.013 * w, Math.PI * 0.8, Math.PI * 1.9); g.stroke();
    [-0.026, -0.012, 0.018, 0.03].forEach(dx =>
      P.line(g, w, h, 0.735 + dx, 0.912, 0.735 + dx, 0.945, '#e0d4bc', 0.006));
    P.circ(g, w, h, 0.782, 0.866, 0.003, '#1d1a24');
  }
  P.fence(g, w, h, 0.60, 0.92, 0.985, 0.95, '#a9713f', m(5) ? 4 : undefined);
  P.sign(g, w, h, 0.395, 0.90, 0.95, m(6) ? 'KM 8' : 'KM 3', '#7d5228', '#fdf6e3');
  // well
  P.ell(g, w, h, 0.105, 0.945, 0.045, 0.018, '#8d93a3');
  P.rect(g, w, h, 0.062, 0.945, 0.086, 0.04, '#9aa0ae');
  P.rect(g, w, h, 0.068, 0.855, 0.010, 0.095, '#6b4632');
  P.rect(g, w, h, 0.132, 0.855, 0.010, 0.095, '#6b4632');
  P.poly(g, w, h, [[0.052, 0.858], [0.158, 0.858], [0.105, 0.812]], '#a63d40');
  P.line(g, w, h, 0.105, 0.858, 0.105, 0.90, '#5d3d2a', 0.003);
  if (!m(7)) P.poly(g, w, h, [[0.092, 0.90], [0.118, 0.90], [0.114, 0.93], [0.096, 0.93]], '#7a4a2e');
  P.bird(g, w, h, 0.40, 0.18, 0.85, '#37415c');
  P.bird(g, w, h, 0.48, 0.14, 0.7, '#37415c');
}

/* ---------------- Scene 8: Coral reef ---------------- */
function paintReef(g, w, h, m) {
  P.sky(g, w, h, [[0, '#1a6a9a'], [0.55, '#1f8ab0'], [1, '#14607e']]);
  // god rays
  g.globalAlpha = 0.13; g.fillStyle = '#cfeef8';
  [[0.10, 0.20], [0.34, 0.46], [0.62, 0.76]].forEach(r => {
    g.beginPath();
    g.moveTo(r[0] * w, 0); g.lineTo(r[1] * w, 0);
    g.lineTo((r[1] + 0.14) * w, h); g.lineTo((r[0] + 0.14) * w, h);
    g.closePath(); g.fill();
  });
  g.globalAlpha = 1;
  P.sparkleField(g, w, h, 101, 70, 0.01, 0.99, 0.03, 0.9, '#a8dcf2', 0.003);
  // sandy floor + rocks
  P.poly(g, w, h, [[0, 0.86], [0.3, 0.82], [0.65, 0.87], [1, 0.83], [1, 1], [0, 1]], '#e8d8a8');
  P.ell(g, w, h, 0.12, 0.88, 0.11, 0.055, '#6a7a8a');
  P.ell(g, w, h, 0.88, 0.89, 0.12, 0.06, '#5d6e80');
  P.ell(g, w, h, 0.50, 0.93, 0.09, 0.04, '#7a8a9a');
  // corals (diff 0: staghorn colour), anemone (diff 1: missing)
  function branchCoral(x, y, s, c) {
    g.strokeStyle = c; g.lineCap = 'round';
    function branch(bx, by, ang, len, lw, depth) {
      const ex = bx + Math.cos(ang) * len, ey = by + Math.sin(ang) * len;
      g.lineWidth = lw * w;
      g.beginPath(); g.moveTo(bx * w, by * h); g.lineTo(ex * w, ey * h); g.stroke();
      P.circ(g, w, h, ex, ey, lw * 0.75, c);
      if (depth <= 0) return;
      branch(ex, ey, ang - 0.45, len * 0.72, lw * 0.75, depth - 1);
      branch(ex, ey, ang + 0.4, len * 0.68, lw * 0.75, depth - 1);
    }
    branch(x, y, -Math.PI / 2, 0.07 * s, 0.009 * s, 3);
  }
  branchCoral(0.14, 0.87, 1.15, m(0) ? '#8a6ad8' : '#f2784b');
  branchCoral(0.86, 0.88, 1.0, '#f2a7c3');
  branchCoral(0.66, 0.92, 0.75, '#e4572e');
  if (!m(1)) {
    for (let i = 0; i < 9; i++) {
      const a = Math.PI + i * Math.PI / 8;
      P.line(g, w, h, 0.335, 0.905, 0.335 + Math.cos(a) * 0.035, 0.905 + Math.sin(a) * 0.045, '#b57ed8', 0.005);
      P.circ(g, w, h, 0.335 + Math.cos(a) * 0.035, 0.905 + Math.sin(a) * 0.045, 0.005, '#d8aef2');
    }
  }
  // seaweed
  [0.05, 0.26, 0.75, 0.95].forEach((x, k) => {
    g.strokeStyle = k % 2 ? '#2e9a6a' : '#3db87e'; g.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      g.lineWidth = 0.007 * w;
      g.beginPath(); g.moveTo((x + i * 0.018) * w, 0.95 * h);
      g.bezierCurveTo((x + i * 0.018 - 0.03) * w, 0.82 * h, (x + i * 0.018 + 0.035) * w, 0.72 * h,
                      (x + i * 0.018 + (i - 1) * 0.02) * w, (0.60 - i * 0.03) * h);
      g.stroke();
    }
  });
  // fish school (diff 2: lead fish colour), turtle (diff 3 missing), seahorse (diff 4 missing)
  function fish(x, y, s, c, flip) {
    P.ell(g, w, h, x, y, 0.030 * s, 0.016 * s, c);
    P.poly(g, w, h, [[x - 0.028 * s * flip, y], [x - 0.052 * s * flip, y - 0.02 * s], [x - 0.052 * s * flip, y + 0.02 * s]], c);
    P.poly(g, w, h, [[x - 0.005 * s, y - 0.014 * s], [x + 0.012 * s, y - 0.014 * s], [x + 0.003 * s, y - 0.028 * s]], c);
    P.circ(g, w, h, x + 0.018 * s * flip, y - 0.004 * s, 0.0035 * s, '#12303e');
    P.line(g, w, h, x + 0.002 * s, y - 0.014 * s, x + 0.002 * s, y + 0.014 * s, 'rgba(255,255,255,0.55)', 0.004 * s);
  }
  fish(0.30, 0.30, 1.15, m(2) ? '#f2d44c' : '#f2784b', 1);
  fish(0.20, 0.38, 0.9, '#4ab8d8', 1);
  fish(0.42, 0.40, 0.85, '#f2a7c3', 1);
  fish(0.72, 0.24, 1.0, '#3ddc84', -1);
  fish(0.84, 0.36, 0.8, '#f2d44c', -1);
  fish(0.55, 0.55, 0.7, '#b57ed8', 1);
  if (!m(3)) {
    P.ell(g, w, h, 0.62, 0.66, 0.055, 0.034, '#4a9a6a');
    P.ell(g, w, h, 0.62, 0.652, 0.044, 0.026, '#6db87e');
    P.circ(g, w, h, 0.682, 0.65, 0.016, '#7ab648');
    P.ell(g, w, h, 0.585, 0.70, 0.024, 0.010, '#4a9a6a');
    P.ell(g, w, h, 0.655, 0.70, 0.024, 0.010, '#4a9a6a');
    P.circ(g, w, h, 0.688, 0.645, 0.0035, '#12303e');
  }
  if (!m(4)) {
    g.strokeStyle = '#e9b44c'; g.lineWidth = 0.010 * w; g.lineCap = 'round';
    g.beginPath(); g.moveTo(0.165 * w, 0.60 * h);
    g.bezierCurveTo(0.13 * w, 0.65 * h, 0.19 * w, 0.70 * h, 0.155 * w, 0.745 * h);
    g.stroke();
    P.circ(g, w, h, 0.168, 0.592, 0.014, '#e9b44c');
    P.poly(g, w, h, [[0.178, 0.588], [0.202, 0.596], [0.178, 0.602]], '#d9a83c');
    P.circ(g, w, h, 0.170, 0.588, 0.003, '#12303e');
    P.poly(g, w, h, [[0.150, 0.66], [0.122, 0.645], [0.128, 0.678]], '#f2d492');
  }
  // treasure chest (diff 5: lid open), starfish (diff 6), bubbles (diff 7 extra column)
  P.rr(g, w, h, 0.435, 0.885, 0.11, 0.065, 0.006, '#7d5228');
  P.rect(g, w, h, 0.435, 0.912, 0.11, 0.008, '#c9a227');
  if (m(5)) {
    P.poly(g, w, h, [[0.435, 0.885], [0.425, 0.825], [0.535, 0.815], [0.545, 0.885]], '#8a5f30');
    P.ell(g, w, h, 0.49, 0.882, 0.045, 0.016, '#ffd873');
    P.circ(g, w, h, 0.465, 0.868, 0.010, '#ffe9a3');
    P.circ(g, w, h, 0.515, 0.870, 0.009, '#ffe9a3');
  } else {
    P.poly(g, w, h, [[0.435, 0.885], [0.445, 0.845], [0.535, 0.845], [0.545, 0.885]], '#8a5f30');
  }
  P.rr(g, w, h, 0.478, 0.895, 0.024, 0.03, 0.004, '#c9a227');
  if (!m(6)) P.star(g, w, h, 0.255, 0.955, 0.024, '#f2784b');
  P.star(g, w, h, 0.78, 0.96, 0.018, '#f2a7c3');
  function bubbles(x, y0, n, seed) {
    const rnd = seeded(seed);
    for (let i = 0; i < n; i++) {
      const bx = x + (rnd() - 0.5) * 0.03, by = y0 - i * 0.055;
      g.strokeStyle = 'rgba(220,245,255,0.8)'; g.lineWidth = 0.0022 * w;
      g.beginPath(); g.arc(bx * w, by * h, (0.006 + rnd() * 0.007) * w, 0, Math.PI * 2); g.stroke();
      P.circ(g, w, h, bx - 0.004, by - 0.005, 0.0022, 'rgba(255,255,255,0.9)');
    }
  }
  bubbles(0.36, 0.24, 4, 102);
  if (m(7)) bubbles(0.90, 0.30, 5, 103);
}

/* ---------------- Scene 9: Autumn park ---------------- */
function paintPark(g, w, h, m) {
  P.sky(g, w, h, [[0, '#f2b880'], [0.5, '#f9dcae'], [0.72, '#f2e3b8']]);
  P.circ(g, w, h, 0.12, 0.12, 0.04, '#fff0c0');
  P.cloud(g, w, h, 0.55, 0.09, 0.9, 'rgba(255,240,220,0.9)');
  P.hills(g, w, h, 0.48, 0.04, '#b87a4a', 111);
  P.rect(g, w, h, 0, 0.55, 1, 0.45, '#c98a4a');
  P.grass(g, w, h, 112, 70, 0.01, 0.99, 0.60, 0.99, '#a86a34');
  // fallen leaves carpet
  const rnd = seeded(113);
  const leafCols = ['#e4572e', '#f08c2e', '#e9b44c', '#c94f4f', '#d97a3c'];
  for (let i = 0; i < 110; i++) {
    const x = rnd(), y = 0.58 + rnd() * 0.41;
    g.save(); g.translate(x * w, y * h); g.rotate(rnd() * Math.PI);
    g.fillStyle = leafCols[Math.floor(rnd() * leafCols.length)];
    g.beginPath(); g.ellipse(0, 0, 0.008 * w, 0.004 * h, 0, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  // path + pond
  P.poly(g, w, h, [[0.40, 1], [0.47, 0.72], [0.52, 0.72], [0.60, 1]], '#e8d0a8');
  P.ell(g, w, h, 0.82, 0.84, 0.155, 0.095, '#7ab8c9');
  P.ell(g, w, h, 0.82, 0.835, 0.14, 0.083, '#93c9d8');
  P.sparkleField(g, w, h, 114, 24, 0.70, 0.94, 0.78, 0.90, '#e8f6fa', 0.003);
  // trees (diff 0: middle tree turns green, diff 1: extra red cluster right)
  P.roundTree(g, w, h, 0.13, 0.72, 1.7, '#e08a3c', '#f0a85e');
  P.roundTree(g, w, h, 0.38, 0.66, 1.35, m(0) ? '#4a9a5e' : '#c94f4f', m(0) ? '#6db87a' : '#e06a6a');
  P.roundTree(g, w, h, 0.66, 0.70, 1.5, '#e9b44c', '#f2c94c');
  P.roundTree(g, w, h, 0.92, 0.64, 1.25, '#d97a3c', '#e89a4c');
  if (m(1)) { P.circ(g, w, h, 0.755, 0.52, 0.045, '#c94f4f'); P.circ(g, w, h, 0.74, 0.505, 0.026, '#e06a6a'); }
  // bench + book (diff 2: book gone), lamp (diff 3: lamp lit in daytime)
  P.rect(g, w, h, 0.17, 0.845, 0.19, 0.02, '#7d5228');
  P.rect(g, w, h, 0.17, 0.795, 0.19, 0.017, '#8a5f30');
  P.rect(g, w, h, 0.185, 0.865, 0.015, 0.065, '#4a3220');
  P.rect(g, w, h, 0.33, 0.865, 0.015, 0.065, '#4a3220');
  if (!m(2)) {
    P.rr(g, w, h, 0.255, 0.818, 0.042, 0.027, 0.003, '#3f8f7a');
    P.rect(g, w, h, 0.274, 0.818, 0.004, 0.027, '#fdf6e3');
  }
  P.lamp(g, w, h, 0.575, 0.93, 1.2, m(3));
  // duck on pond (diff 4 missing), squirrel (diff 5 extra), pumpkins (diff 6: one gone), sign (diff 7)
  if (!m(4)) {
    P.ell(g, w, h, 0.80, 0.845, 0.026, 0.016, '#fdf6e3');
    P.circ(g, w, h, 0.824, 0.828, 0.011, '#fdf6e3');
    P.poly(g, w, h, [[0.833, 0.826], [0.848, 0.831], [0.833, 0.836]], '#f08c2e');
    P.ell(g, w, h, 0.80, 0.862, 0.04, 0.007, 'rgba(255,255,255,0.4)');
  }
  if (m(5)) {
    P.ell(g, w, h, 0.475, 0.905, 0.020, 0.024, '#a86a34');
    P.circ(g, w, h, 0.475, 0.872, 0.013, '#b87a4a');
    g.strokeStyle = '#8a5228'; g.lineWidth = 0.009 * w; g.lineCap = 'round';
    g.beginPath(); g.moveTo(0.462 * w, 0.915 * h);
    g.quadraticCurveTo(0.435 * w, 0.875 * h, 0.448 * w, 0.835 * h); g.stroke();
    P.circ(g, w, h, 0.479, 0.870, 0.003, '#1d1a24');
  }
  function pumpkin(x, y, s) {
    P.ell(g, w, h, x, y, 0.030 * s, 0.024 * s, '#f08c2e');
    P.ell(g, w, h, x, y, 0.016 * s, 0.024 * s, '#e07a22');
    P.rect(g, w, h, x - 0.004 * s, y - 0.032 * s, 0.008 * s, 0.012 * s, '#4a7d38');
  }
  pumpkin(0.075, 0.945, 1.0);
  if (!m(6)) pumpkin(0.135, 0.955, 0.8);
  pumpkin(0.655, 0.955, 0.9);
  P.sign(g, w, h, 0.315, 0.70, 0.9, m(7) ? '↖' : '↗', '#7d5228', '#fdf6e3');
  P.bird(g, w, h, 0.30, 0.20, 0.85, '#6b4632');
  P.bird(g, w, h, 0.72, 0.16, 0.75, '#6b4632');
}

/* ---------------- Scene 10: Desert oasis ---------------- */
function paintOasis(g, w, h, m) {
  P.sky(g, w, h, [[0, '#f7a83c'], [0.45, '#f9c86a'], [0.68, '#fbe3ae']]);
  // sun (diff 0: sun gains a ring / grows)
  if (m(0)) { g.strokeStyle = 'rgba(255,240,200,0.85)'; g.lineWidth = 0.006 * w;
    g.beginPath(); g.arc(0.82 * w, 0.16 * h, 0.068 * w, 0, Math.PI * 2); g.stroke(); }
  P.circ(g, w, h, 0.82, 0.16, 0.048, '#fff0c0');
  P.cloud(g, w, h, 0.22, 0.10, 0.85, 'rgba(255,235,205,0.85)');
  // dunes
  P.poly(g, w, h, [[0, 0.52], [0.30, 0.40], [0.62, 0.52], [1, 0.44], [1, 1], [0, 1]], '#eebd7e');
  P.poly(g, w, h, [[0, 0.66], [0.38, 0.54], [0.72, 0.66], [1, 0.58], [1, 1], [0, 1]], '#f2cf92');
  P.poly(g, w, h, [[0, 1], [0, 0.84], [0.45, 0.74], [1, 0.86], [1, 1]], '#f7dfae');
  P.sparkleField(g, w, h, 121, 55, 0.01, 0.99, 0.62, 0.99, '#dfae62', 0.0035);
  // oasis pool
  P.ell(g, w, h, 0.30, 0.83, 0.21, 0.095, '#3fa8b8');
  P.ell(g, w, h, 0.30, 0.825, 0.19, 0.082, '#5dbfd0');
  P.sparkleField(g, w, h, 122, 26, 0.14, 0.46, 0.78, 0.89, '#dff6fa', 0.0032);
  P.grass(g, w, h, 123, 40, 0.08, 0.52, 0.76, 0.93, '#3d8a4a');
  // palms (diff 1: date cluster missing)
  function palm(x, y, s, lean, dates) {
    g.strokeStyle = '#8a6238'; g.lineWidth = 0.010 * s * w; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x * w, y * h);
    g.quadraticCurveTo((x + lean * 0.02) * w, (y - 0.14 * s) * h, (x + lean * 0.055) * w, (y - 0.25 * s) * h);
    g.stroke();
    const tx = x + lean * 0.055, ty = y - 0.25 * s;
    for (let i = 0; i < 7; i++) {
      const a = -0.2 - i * 0.44;
      g.strokeStyle = '#2e8a4a'; g.lineWidth = 0.0055 * s * w;
      g.beginPath(); g.moveTo(tx * w, ty * h);
      g.quadraticCurveTo((tx + Math.cos(a) * 0.075 * s) * w, (ty + Math.sin(a) * 0.055 * s - 0.035 * s) * h,
                         (tx + Math.cos(a) * 0.125 * s) * w, (ty + Math.sin(a) * 0.08 * s + 0.02 * s) * h);
      g.stroke();
    }
    if (dates) {
      for (let i = 0; i < 7; i++) {
        const dx = tx - 0.012 + (i % 3) * 0.012, dy = ty + 0.022 + Math.floor(i / 3) * 0.016;
        P.circ(g, w, h, dx, dy, 0.0075, '#e4572e');
      }
    }
  }
  palm(0.13, 0.80, 1.25, 1, !m(1));
  palm(0.48, 0.78, 1.05, -1, true);
  palm(0.90, 0.72, 0.9, -1, true);
  // tent (diff 2: flag colour), carpet (diff 3: pattern stripe), jar (diff 4 missing)
  P.poly(g, w, h, [[0.60, 0.88], [0.86, 0.88], [0.73, 0.66]], '#c94f4f');
  P.poly(g, w, h, [[0.73, 0.66], [0.86, 0.88], [0.795, 0.88]], '#a63d40');
  P.poly(g, w, h, [[0.705, 0.88], [0.73, 0.76], [0.755, 0.88]], '#4a2a2e');
  P.line(g, w, h, 0.73, 0.66, 0.73, 0.585, '#5d3d2a', 0.0035);
  P.poly(g, w, h, [[0.73, 0.585], [0.775, 0.598], [0.73, 0.612]], m(2) ? '#3f8f7a' : '#e9b44c');
  P.poly(g, w, h, [[0.62, 0.93], [0.80, 0.915], [0.83, 0.965], [0.65, 0.98]], '#8a4a63');
  P.poly(g, w, h, [[0.655, 0.928], [0.70, 0.924], [0.72, 0.972], [0.675, 0.976]], m(3) ? '#3f8f7a' : '#e9b44c');
  if (!m(4)) {
    P.ell(g, w, h, 0.565, 0.915, 0.020, 0.030, '#b56a3c');
    P.rect(g, w, h, 0.556, 0.872, 0.018, 0.016, '#a35a30');
    P.line(g, w, h, 0.547, 0.905, 0.583, 0.905, '#8a4a26', 0.0035);
  }
  // camel (diff 5: saddle colour), cactus flower (diff 6), bird (diff 7 extra)
  P.ell(g, w, h, 0.205, 0.635, 0.052, 0.030, '#c98a4e');
  P.circ(g, w, h, 0.19, 0.60, 0.024, '#c98a4e');
  P.circ(g, w, h, 0.225, 0.60, 0.024, '#c98a4e');
  g.strokeStyle = '#c98a4e'; g.lineWidth = 0.016 * w; g.lineCap = 'round';
  g.beginPath(); g.moveTo(0.252 * w, 0.62 * h);
  g.quadraticCurveTo(0.285 * w, 0.56 * h, 0.292 * w, 0.525 * h); g.stroke();
  P.ell(g, w, h, 0.30, 0.518, 0.020, 0.013, '#c98a4e');
  P.circ(g, w, h, 0.302, 0.514, 0.0032, '#1d1a24');
  [-0.038, -0.020, 0.030, 0.045].forEach(dx =>
    P.line(g, w, h, 0.205 + dx, 0.655, 0.205 + dx, 0.725, '#b57a42', 0.009));
  P.rr(g, w, h, 0.182, 0.572, 0.05, 0.028, 0.005, m(5) ? '#3f8f7a' : '#c94f7a');
  P.line(g, w, h, 0.155, 0.62, 0.142, 0.685, '#b57a42', 0.005);
  // cactus
  P.rr(g, w, h, 0.935, 0.80, 0.026, 0.13, 0.012, '#3d8a5e');
  P.rr(g, w, h, 0.905, 0.845, 0.018, 0.055, 0.009, '#3d8a5e');
  P.rr(g, w, h, 0.905, 0.888, 0.034, 0.016, 0.008, '#3d8a5e');
  if (!m(6)) {
    [0, 1, 2, 3, 4].forEach(i => {
      const a = i * Math.PI * 2 / 5;
      P.circ(g, w, h, 0.948 + Math.cos(a) * 0.011, 0.792 + Math.sin(a) * 0.011, 0.0075, '#f2a7c3');
    });
    P.circ(g, w, h, 0.948, 0.792, 0.005, '#ffd873');
  }
  P.bird(g, w, h, 0.42, 0.20, 0.85, '#8a5a2e');
  if (m(7)) P.bird(g, w, h, 0.60, 0.30, 1.0, '#8a5a2e');
}

/* ---------------- Scene 11: Snowy cabin ---------------- */
function paintCabin(g, w, h, m) {
  P.sky(g, w, h, [[0, '#2a3a68'], [0.55, '#5a6ea8'], [0.78, '#a8bde0']]);
  P.starField(g, w, h, 131, 80, 0.45);
  // moon + star (diff 0: bright star appears)
  P.circ(g, w, h, 0.10, 0.13, 0.036, '#f7ecc8');
  P.circ(g, w, h, 0.088, 0.12, 0.030, '#33437a');
  if (m(0)) P.star(g, w, h, 0.30, 0.14, 0.022, '#ffe9a3');
  P.hills(g, w, h, 0.52, 0.05, '#c8d8ee', 132);
  P.rect(g, w, h, 0, 0.62, 1, 0.38, '#e8f0fa');
  P.sparkleField(g, w, h, 133, 60, 0.01, 0.99, 0.66, 0.99, '#ffffff', 0.0032);
  // pines with snow (diff 1: one pine missing)
  function snowyPine(x, y, s) {
    P.pine(g, w, h, x, y, s, '#2e5a4a');
    P.poly(g, w, h, [[x - 0.02 * s, y - 0.205 * s], [x + 0.02 * s, y - 0.205 * s], [x, y - 0.245 * s]], '#f4f8ff');
    P.ell(g, w, h, x - 0.03 * s, y - 0.115 * s, 0.026 * s, 0.009 * s, '#e8f0fa');
    P.ell(g, w, h, x + 0.028 * s, y - 0.055 * s, 0.03 * s, 0.009 * s, '#e8f0fa');
  }
  snowyPine(0.06, 0.74, 1.5);
  if (!m(1)) snowyPine(0.20, 0.68, 1.1);
  snowyPine(0.90, 0.72, 1.45);
  snowyPine(0.985, 0.80, 1.15);
  // cabin (diff 2: window colour, diff 3: wreath missing, diff 4: smoke gone)
  P.rect(g, w, h, 0.36, 0.56, 0.30, 0.27, '#7a4a32');
  for (let i = 0; i < 5; i++) P.line(g, w, h, 0.36, 0.605 + i * 0.045, 0.66, 0.605 + i * 0.045, '#65402a', 0.004);
  P.poly(g, w, h, [[0.325, 0.56], [0.695, 0.56], [0.60, 0.41], [0.42, 0.41]], '#5d3d2a');
  P.poly(g, w, h, [[0.325, 0.56], [0.695, 0.56], [0.665, 0.515], [0.355, 0.515]], '#f4f8ff');
  P.poly(g, w, h, [[0.42, 0.41], [0.60, 0.41], [0.575, 0.385], [0.445, 0.385]], '#f4f8ff');
  P.rect(g, w, h, 0.575, 0.375, 0.04, 0.07, '#8d6a5a');
  if (!m(4)) {
    P.circ(g, w, h, 0.595, 0.345, 0.017, 'rgba(255,255,255,0.9)');
    P.circ(g, w, h, 0.615, 0.305, 0.023, 'rgba(255,255,255,0.8)');
    P.circ(g, w, h, 0.642, 0.26, 0.030, 'rgba(255,255,255,0.65)');
  }
  P.rr(g, w, h, 0.475, 0.665, 0.07, 0.165, 0.006, '#5d3d2a');
  P.circ(g, w, h, 0.532, 0.75, 0.006, '#ffd873');
  if (!m(3)) {
    g.strokeStyle = '#2e7a4a'; g.lineWidth = 0.013 * w;
    g.beginPath(); g.arc(0.51 * w, 0.70 * h, 0.026 * w, 0, Math.PI * 2); g.stroke();
    [0.3, 1.6, 2.9, 4.2, 5.5].forEach(a =>
      P.circ(g, w, h, 0.51 + Math.cos(a) * 0.026, 0.70 + Math.sin(a) * 0.026 * 0.85, 0.0055, '#e4572e'));
  }
  [0.415, 0.605].forEach((x, i) => {
    P.rr(g, w, h, x - 0.032, 0.615, 0.064, 0.075, 0.005, i === 0 && m(2) ? '#a8e0ff' : '#ffca6a');
    P.line(g, w, h, x, 0.615, x, 0.69, '#5d3d2a', 0.004);
    P.line(g, w, h, x - 0.032, 0.652, x + 0.032, 0.652, '#5d3d2a', 0.004);
    P.rect(g, w, h, x - 0.038, 0.69, 0.076, 0.012, '#f4f8ff');
  });
  // string lights along roof edge
  const bulbCols = ['#e4572e', '#ffd873', '#3ddc84', '#4ab8d8', '#f2a7c3'];
  for (let i = 0; i <= 10; i++) {
    const x = 0.345 + i * 0.033, y = 0.562 + Math.sin(i * 1.4) * 0.006;
    P.circ(g, w, h, x, y + 0.014, 0.006, bulbCols[i % 5]);
  }
  // snowman (diff 5: scarf colour, diff 6: carrot nose gone)
  P.circ(g, w, h, 0.795, 0.885, 0.052, '#fdfdff');
  P.circ(g, w, h, 0.795, 0.79, 0.037, '#fdfdff');
  P.circ(g, w, h, 0.795, 0.718, 0.026, '#fdfdff');
  P.circ(g, w, h, 0.787, 0.712, 0.0035, '#1d1a24');
  P.circ(g, w, h, 0.803, 0.712, 0.0035, '#1d1a24');
  if (!m(6)) P.poly(g, w, h, [[0.795, 0.72], [0.84, 0.728], [0.795, 0.733]], '#f08c2e');
  P.ell(g, w, h, 0.795, 0.748, 0.030, 0.010, m(5) ? '#3f8f7a' : '#c94f4f');
  P.rect(g, w, h, 0.812, 0.748, 0.016, 0.05, m(5) ? '#357a68' : '#a63d40');
  P.circ(g, w, h, 0.795, 0.782, 0.005, '#1d1a24');
  P.circ(g, w, h, 0.795, 0.805, 0.005, '#1d1a24');
  P.line(g, w, h, 0.762, 0.78, 0.715, 0.735, '#6b4632', 0.005);
  P.line(g, w, h, 0.828, 0.78, 0.875, 0.74, '#6b4632', 0.005);
  P.rect(g, w, h, 0.768, 0.678, 0.054, 0.010, '#2e2a33');
  P.rect(g, w, h, 0.778, 0.64, 0.034, 0.04, '#2e2a33');
  // sled (diff 7: sled colour), footprints
  P.poly(g, w, h, [[0.16, 0.915], [0.27, 0.915], [0.295, 0.895], [0.27, 0.888], [0.165, 0.895]], m(7) ? '#3f8f7a' : '#c94f4f');
  P.line(g, w, h, 0.155, 0.932, 0.29, 0.932, '#8d93a3', 0.005);
  P.line(g, w, h, 0.185, 0.915, 0.185, 0.932, '#6b4632', 0.004);
  P.line(g, w, h, 0.25, 0.915, 0.25, 0.932, '#6b4632', 0.004);
  const frnd = seeded(134);
  for (let i = 0; i < 8; i++) {
    P.ell(g, w, h, 0.40 + i * 0.016, 0.87 + (i % 2) * 0.02 + frnd() * 0.01, 0.009, 0.005, '#c8d8ee');
  }
  // falling snow
  const srnd = seeded(135);
  for (let i = 0; i < 70; i++) {
    g.globalAlpha = 0.5 + srnd() * 0.5;
    P.circ(g, w, h, srnd(), srnd() * 0.95, 0.002 + srnd() * 0.003, '#ffffff');
  }
  g.globalAlpha = 1;
}

/* ---------------- Scene 12: City rooftop at dusk ---------------- */
function paintRooftop(g, w, h, m) {
  P.sky(g, w, h, [[0, '#3b2a63'], [0.45, '#8a4a72'], [0.68, '#e8804f']]);
  P.circ(g, w, h, 0.16, 0.52, 0.05, '#ffd98a');
  P.starField(g, w, h, 141, 40, 0.3);
  P.cloud(g, w, h, 0.55, 0.10, 0.9, 'rgba(255,183,165,0.7)');
  P.cloud(g, w, h, 0.88, 0.18, 0.8, 'rgba(240,150,150,0.65)');
  // skyline silhouette with lit windows (diff 0: one window block changes)
  const towers = [
    { x: 0.0, wdt: 0.13, top: 0.34 }, { x: 0.14, wdt: 0.10, top: 0.24 },
    { x: 0.25, wdt: 0.12, top: 0.40 }, { x: 0.58, wdt: 0.11, top: 0.28 },
    { x: 0.70, wdt: 0.09, top: 0.38 }, { x: 0.88, wdt: 0.12, top: 0.30 },
  ];
  towers.forEach((t, ti) => {
    P.rect(g, w, h, t.x, t.top, t.wdt, 0.72 - t.top, '#33224d');
    const rnd = seeded(150 + ti);
    for (let cx = 0; cx < 3; cx++) for (let cy = 0; cy < 7; cy++) {
      const wx = t.x + 0.018 + cx * (t.wdt - 0.03) / 2.4;
      const wy = t.top + 0.035 + cy * 0.045;
      if (wy > 0.68) continue;
      let lit = rnd() > 0.45;
      if (ti === 3 && cx === 1 && cy === 2) lit = !m(0) ? true : false;
      P.rect(g, w, h, wx, wy, 0.016, 0.024, lit ? '#ffd873' : '#4a3a63');
    }
  });
  // billboard (diff 1: number changes)
  P.rect(g, w, h, 0.40, 0.30, 0.012, 0.30, '#2e2a33');
  P.rect(g, w, h, 0.52, 0.30, 0.012, 0.30, '#2e2a33');
  P.rr(g, w, h, 0.375, 0.155, 0.185, 0.145, 0.008, '#fdf6e3');
  P.rr(g, w, h, 0.385, 0.165, 0.165, 0.125, 0.006, '#e4572e');
  P.text(g, w, h, 'SENJA', 0.4675, 0.205, 0.042, '#fdf6e3', true);
  P.text(g, w, h, m(1) ? 'FM 108' : 'FM 101', 0.4675, 0.262, 0.038, '#ffd873', true);
  // our rooftop
  P.rect(g, w, h, 0, 0.72, 1, 0.28, '#5a4258');
  P.rect(g, w, h, 0, 0.72, 1, 0.016, '#7a5a72');
  P.sparkleField(g, w, h, 142, 40, 0.01, 0.99, 0.76, 0.99, '#6b5068', 0.0035);
  // water tower (diff 2: tank colour), antenna light (diff 3: light off)
  P.line(g, w, h, 0.10, 0.92, 0.125, 0.72, '#4a3220', 0.007);
  P.line(g, w, h, 0.20, 0.92, 0.175, 0.72, '#4a3220', 0.007);
  P.line(g, w, h, 0.108, 0.84, 0.192, 0.84, '#4a3220', 0.005);
  P.poly(g, w, h, [[0.085, 0.72], [0.215, 0.72], [0.20, 0.575], [0.10, 0.575]], m(2) ? '#3f8f7a' : '#a9713f');
  P.poly(g, w, h, [[0.08, 0.575], [0.22, 0.575], [0.15, 0.505]], '#6b4632');
  P.line(g, w, h, 0.088, 0.66, 0.212, 0.66, 'rgba(0,0,0,0.22)', 0.005);
  P.line(g, w, h, 0.092, 0.615, 0.208, 0.615, 'rgba(0,0,0,0.22)', 0.005);
  P.line(g, w, h, 0.955, 0.72, 0.955, 0.42, '#2e2a33', 0.005);
  P.line(g, w, h, 0.925, 0.48, 0.985, 0.48, '#2e2a33', 0.004);
  P.line(g, w, h, 0.932, 0.54, 0.978, 0.54, '#2e2a33', 0.004);
  if (!m(3)) {
    const gr = g.createRadialGradient(0.955 * w, 0.41 * h, 2, 0.955 * w, 0.41 * h, 0.045 * w);
    gr.addColorStop(0, 'rgba(255,90,90,0.8)'); gr.addColorStop(1, 'rgba(255,90,90,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(0.955 * w, 0.41 * h, 0.045 * w, 0, Math.PI * 2); g.fill();
    P.circ(g, w, h, 0.955, 0.41, 0.009, '#ff5a5a');
  } else {
    P.circ(g, w, h, 0.955, 0.41, 0.009, '#6b4a52');
  }
  // clothesline (diff 4: shirt colour), plants (diff 5: one pot missing),
  // pigeons (diff 6: one pigeon missing), cat (diff 7 extra)
  P.line(g, w, h, 0.30, 0.60, 0.68, 0.56, 'rgba(253,246,227,0.75)', 0.0028);
  P.rect(g, w, h, 0.298, 0.60, 0.008, 0.16, '#4a3220');
  P.rect(g, w, h, 0.676, 0.56, 0.008, 0.20, '#4a3220');
  function shirt(x, y, c) {
    P.poly(g, w, h, [[x, y], [x + 0.045, y - 0.004], [x + 0.062, y + 0.022], [x + 0.045, y + 0.032],
                     [x + 0.045, y + 0.085], [x, y + 0.085], [x, y + 0.032], [x - 0.017, y + 0.022]], c);
  }
  shirt(0.345, 0.592, m(4) ? '#3f8f7a' : '#f2a7c3');
  shirt(0.455, 0.580, '#fdf6e3');
  P.rect(g, w, h, 0.565, 0.568, 0.055, 0.075, '#4a7ab5');
  P.line(g, w, h, 0.565, 0.60, 0.62, 0.60, '#fdf6e3', 0.004);
  function potPlant(x, y, s) {
    P.poly(g, w, h, [[x - 0.026 * s, y], [x + 0.026 * s, y], [x + 0.019 * s, y + 0.045 * s], [x - 0.019 * s, y + 0.045 * s]], '#b56a3c');
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + (i - 2.5) * 0.38;
      P.line(g, w, h, x, y, x + Math.cos(a) * 0.045 * s, y + Math.sin(a) * 0.055 * s, '#3d8a4a', 0.005 * s);
      P.circ(g, w, h, x + Math.cos(a) * 0.045 * s, y + Math.sin(a) * 0.055 * s, 0.008 * s, '#4a9a5e');
    }
  }
  potPlant(0.33, 0.905, 1.0);
  if (!m(5)) potPlant(0.42, 0.915, 0.85);
  potPlant(0.78, 0.90, 1.1);
  function pigeon(x, y, s) {
    P.ell(g, w, h, x, y - 0.016 * s, 0.024 * s, 0.016 * s, '#8d93a8');
    P.circ(g, w, h, x + 0.022 * s, y - 0.032 * s, 0.011 * s, '#6a7a9a');
    P.poly(g, w, h, [[x - 0.022 * s, y - 0.02 * s], [x - 0.045 * s, y - 0.032 * s], [x - 0.042 * s, y - 0.008 * s]], '#7a8098');
    P.circ(g, w, h, x + 0.025 * s, y - 0.034 * s, 0.0028 * s, '#1d1a24');
    P.line(g, w, h, x - 0.006 * s, y - 0.002 * s, x - 0.006 * s, y + 0.008 * s, '#e4572e', 0.003 * s);
    P.line(g, w, h, x + 0.008 * s, y - 0.002 * s, x + 0.008 * s, y + 0.008 * s, '#e4572e', 0.003 * s);
  }
  pigeon(0.565, 0.955, 1.0);
  if (!m(6)) pigeon(0.645, 0.945, 0.9);
  pigeon(0.875, 0.96, 1.05);
  if (m(7)) P.cat(g, w, h, 0.235, 0.965, 1.05, '#2e2a33');
  // string lights across rooftop
  P.line(g, w, h, 0.02, 0.66, 0.98, 0.62, 'rgba(40,30,50,0.7)', 0.0025);
  const bulbCols = ['#ffd873', '#f2a7c3', '#3ddc84', '#4ab8d8'];
  for (let i = 0; i <= 14; i++) {
    const x = 0.04 + i * 0.066, y = 0.657 - i * 0.0026 + Math.sin(i * 1.1) * 0.005;
    P.circ(g, w, h, x, y + 0.013, 0.0055, bulbCols[i % 4]);
  }
}

/* The catalogue: 12 scenes x 8 differences = 96 hunts. x/y are normalised
   panel coordinates of each change; r is the generous click radius. */
const SCENES = [
  { name: 'Harbor at Dusk', id: 'Pelabuhan Senja', paint: paintHarbor, diffs: [
    { x: 0.70, y: 0.55, r: 0.085, what: 'The sun shrank' },
    { x: 0.52, y: 0.10, r: 0.085, what: 'A cloud vanished' },
    { x: 0.82, y: 0.33, r: 0.055, what: 'An extra bird' },
    { x: 0.365, y: 0.715, r: 0.065, what: 'The big sail changed colour' },
    { x: 0.075, y: 0.745, r: 0.055, what: 'The pier lamp went out' },
    { x: 0.189, y: 0.816, r: 0.055, what: 'A crate is missing' },
    { x: 0.30, y: 0.834, r: 0.060, what: 'Pier 7 became pier 9' },
    { x: 0.957, y: 0.878, r: 0.055, what: 'The buoy is gone' } ] },
  { name: 'Morning Market', id: 'Pasar Pagi', paint: paintMarket, diffs: [
    { x: 0.125, y: 0.527, r: 0.085, what: 'The first awning changed colour' },
    { x: 0.50, y: 0.30, r: 0.060, what: 'The middle lantern is missing' },
    { x: 0.135, y: 0.77, r: 0.085, what: 'Oranges became green apples' },
    { x: 0.315, y: 0.805, r: 0.060, what: 'The price rose from 12 to 15' },
    { x: 0.675, y: 0.925, r: 0.060, what: 'The basket vanished' },
    { x: 0.265, y: 0.93, r: 0.060, what: 'A cat appeared' },
    { x: 0.945, y: 0.862, r: 0.050, what: 'The bicycle bell is gone' },
    { x: 0.68, y: 0.385, r: 0.055, what: 'A window lit up' } ] },
  { name: 'Rice Terraces', id: 'Sawah Bertingkat', paint: paintTerraces, diffs: [
    { x: 0.765, y: 0.511, r: 0.050, what: 'The hut window went dark' },
    { x: 0.155, y: 0.42, r: 0.095, what: 'The palm tree vanished' },
    { x: 0.45, y: 0.64, r: 0.055, what: 'The scarecrow got a red hat' },
    { x: 0.66, y: 0.81, r: 0.085, what: 'A second buffalo wandered in' },
    { x: 0.515, y: 0.63, r: 0.055, what: 'One duck is missing' },
    { x: 0.165, y: 0.928, r: 0.055, what: 'A fence post is gone' },
    { x: 0.93, y: 0.616, r: 0.055, what: 'The flag changed colour' },
    { x: 0.898, y: 0.92, r: 0.055, what: 'The harvest basket vanished' } ] },
  { name: 'Temple Garden', id: 'Taman Pura', paint: paintTemple, diffs: [
    { x: 0.50, y: 0.447, r: 0.060, what: 'The gate banner changed colour' },
    { x: 0.40, y: 0.80, r: 0.065, what: 'The orange koi turned white' },
    { x: 0.30, y: 0.862, r: 0.055, what: 'The lotus flower is gone' },
    { x: 0.135, y: 0.678, r: 0.055, what: 'The stone lantern went out' },
    { x: 0.265, y: 0.50, r: 0.065, what: 'Extra blossom bloomed' },
    { x: 0.485, y: 0.955, r: 0.060, what: 'A stepping stone is missing' },
    { x: 0.735, y: 0.92, r: 0.060, what: 'The turtle wandered off' },
    { x: 0.251, y: 0.63, r: 0.060, what: 'The garden bell vanished' } ] },
  { name: 'Night Train Station', id: 'Stasiun Malam', paint: paintStation, diffs: [
    { x: 0.88, y: 0.13, r: 0.065, what: 'The crescent moon became full' },
    { x: 0.27, y: 0.415, r: 0.075, what: 'The station clock jumped' },
    { x: 0.20, y: 0.627, r: 0.055, what: 'A station window went dark' },
    { x: 0.77, y: 0.49, r: 0.060, what: 'The passenger vanished' },
    { x: 0.76, y: 0.559, r: 0.085, what: 'The train stripe changed colour' },
    { x: 0.50, y: 0.72, r: 0.055, what: 'The platform lamp turned blue' },
    { x: 0.267, y: 0.832, r: 0.055, what: 'The book on the bench is gone' },
    { x: 0.476, y: 0.91, r: 0.060, what: 'The suitcase vanished' } ] },
  { name: 'Beach of Kites', id: 'Pantai Layangan', paint: paintBeach, diffs: [
    { x: 0.24, y: 0.20, r: 0.075, what: 'The big kite changed colour' },
    { x: 0.86, y: 0.26, r: 0.070, what: 'The small kite is missing' },
    { x: 0.68, y: 0.56, r: 0.075, what: 'The sailboat sailed away' },
    { x: 0.335, y: 0.745, r: 0.095, what: 'The umbrella changed colour' },
    { x: 0.567, y: 0.93, r: 0.055, what: 'The sand bucket vanished' },
    { x: 0.80, y: 0.88, r: 0.065, what: 'A crab appeared' },
    { x: 0.115, y: 0.915, r: 0.055, what: 'The starfish is gone' },
    { x: 0.936, y: 0.813, r: 0.050, what: 'The castle flag changed colour' } ] },
  { name: 'Mountain Village', id: 'Desa Gunung', paint: paintVillage, diffs: [
    { x: 0.62, y: 0.16, r: 0.080, what: 'The snow cap melted' },
    { x: 0.50, y: 0.565, r: 0.080, what: 'The middle roof changed colour' },
    { x: 0.58, y: 0.40, r: 0.070, what: 'The chimney smoke stopped' },
    { x: 0.335, y: 0.58, r: 0.075, what: 'A pine tree vanished' },
    { x: 0.74, y: 0.90, r: 0.070, what: 'A goat wandered in' },
    { x: 0.748, y: 0.955, r: 0.055, what: 'A fence post is gone' },
    { x: 0.395, y: 0.875, r: 0.060, what: 'The sign now says KM 8' },
    { x: 0.105, y: 0.915, r: 0.050, what: 'The well bucket vanished' } ] },
  { name: 'Coral Reef', id: 'Terumbu Karang', paint: paintReef, diffs: [
    { x: 0.14, y: 0.76, r: 0.085, what: 'The staghorn coral turned purple' },
    { x: 0.335, y: 0.88, r: 0.060, what: 'The anemone closed up' },
    { x: 0.30, y: 0.30, r: 0.070, what: 'The lead fish changed colour' },
    { x: 0.62, y: 0.66, r: 0.085, what: 'The sea turtle swam away' },
    { x: 0.16, y: 0.66, r: 0.065, what: 'The seahorse is missing' },
    { x: 0.49, y: 0.86, r: 0.075, what: 'The treasure chest opened' },
    { x: 0.255, y: 0.955, r: 0.050, what: 'The starfish vanished' },
    { x: 0.90, y: 0.20, r: 0.065, what: 'Extra bubbles rose up' } ] },
  { name: 'Autumn Park', id: 'Taman Gugur', paint: paintPark, diffs: [
    { x: 0.38, y: 0.50, r: 0.085, what: 'The red tree turned green' },
    { x: 0.755, y: 0.52, r: 0.065, what: 'Extra red leaves appeared' },
    { x: 0.276, y: 0.831, r: 0.055, what: 'The book on the bench is gone' },
    { x: 0.575, y: 0.738, r: 0.055, what: 'The park lamp lit up early' },
    { x: 0.81, y: 0.84, r: 0.060, what: 'The pond duck vanished' },
    { x: 0.465, y: 0.88, r: 0.060, what: 'A squirrel appeared' },
    { x: 0.135, y: 0.955, r: 0.055, what: 'A pumpkin is missing' },
    { x: 0.315, y: 0.677, r: 0.055, what: 'The path sign flipped' } ] },
  { name: 'Desert Oasis', id: 'Oasis Gurun', paint: paintOasis, diffs: [
    { x: 0.82, y: 0.16, r: 0.080, what: 'The sun gained a halo ring' },
    { x: 0.19, y: 0.52, r: 0.065, what: 'The dates vanished from the palm' },
    { x: 0.752, y: 0.598, r: 0.050, what: 'The tent flag changed colour' },
    { x: 0.687, y: 0.948, r: 0.060, what: 'The carpet stripe changed colour' },
    { x: 0.565, y: 0.905, r: 0.055, what: 'The water jar vanished' },
    { x: 0.207, y: 0.586, r: 0.060, what: 'The camel saddle changed colour' },
    { x: 0.948, y: 0.792, r: 0.050, what: 'The cactus flower bloomed away' },
    { x: 0.60, y: 0.30, r: 0.055, what: 'An extra bird crossed the sky' } ] },
  { name: 'Snowy Cabin', id: 'Pondok Salju', paint: paintCabin, diffs: [
    { x: 0.30, y: 0.14, r: 0.055, what: 'A bright star appeared' },
    { x: 0.20, y: 0.58, r: 0.075, what: 'A snowy pine vanished' },
    { x: 0.415, y: 0.652, r: 0.055, what: 'A cabin window turned icy blue' },
    { x: 0.51, y: 0.70, r: 0.055, what: 'The door wreath is gone' },
    { x: 0.61, y: 0.31, r: 0.070, what: 'The chimney smoke stopped' },
    { x: 0.80, y: 0.76, r: 0.055, what: 'The snowman scarf changed colour' },
    { x: 0.815, y: 0.726, r: 0.050, what: 'The carrot nose fell off' },
    { x: 0.22, y: 0.905, r: 0.070, what: 'The sled changed colour' } ] },
  { name: 'City Rooftop', id: 'Atap Kota', paint: paintRooftop, diffs: [
    { x: 0.635, y: 0.44, r: 0.050, what: 'A tower window went dark' },
    { x: 0.4675, y: 0.262, r: 0.065, what: 'The billboard station changed' },
    { x: 0.15, y: 0.645, r: 0.085, what: 'The water tank changed colour' },
    { x: 0.955, y: 0.41, r: 0.050, what: 'The antenna light went out' },
    { x: 0.367, y: 0.63, r: 0.065, what: 'The hanging shirt changed colour' },
    { x: 0.42, y: 0.89, r: 0.060, what: 'A potted plant vanished' },
    { x: 0.645, y: 0.925, r: 0.055, what: 'A pigeon flew away' },
    { x: 0.245, y: 0.93, r: 0.060, what: 'A rooftop cat appeared' } ] },
];
