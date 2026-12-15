'use strict';
/* Dua Lukisan Senja — rendering. The two paintings are pre-rendered to
   offscreen canvases at 2x when a scene starts (the right one with all
   eight mutations applied), then each frame composites panels, found
   rings on BOTH paintings, the remaining counter, particles, the
   magnifier lens, hint pulse and overlays. Buttons are registered here
   so input.js can hit-test exactly what was drawn. */

const VIEW = { w: 1280, h: 720 };
const PANELS = [
  { x: 26, y: 112, w: 592, h: 496, label: 'ORIGINAL' },
  { x: 662, y: 112, w: 592, h: 496, label: 'SPOT THE CHANGES' },
];
const INK = '#fdf6e3';
const GOLD = '#ffd873';
const ROSE = '#ff3860';

const Render = (() => {
  let panelCache = [null, null];
  let cachedScene = -1;
  const thumbCache = new Map();
  const buttons = [];

  function invalidatePanels() { cachedScene = -1; }

  function panelImage(side) {
    if (cachedScene !== Game.sceneIndex) {
      cachedScene = Game.sceneIndex;
      const scene = SCENES[Game.sceneIndex];
      panelCache = [0, 1].map(s => {
        const c = document.createElement('canvas');
        c.width = PANELS[0].w * 2; c.height = PANELS[0].h * 2;
        const g = c.getContext('2d');
        scene.paint(g, c.width, c.height, i => s === 1);
        return c;
      });
    }
    return panelCache[side];
  }

  function thumb(index) {
    if (!thumbCache.has(index)) {
      const c = document.createElement('canvas');
      c.width = 360; c.height = 300;
      SCENES[index].paint(c.getContext('2d'), 360, 300, () => false);
      thumbCache.set(index, c);
    }
    return thumbCache.get(index);
  }

  function rr(g, x, y, w, h, r) {
    g.beginPath(); g.roundRect(x, y, w, h, r);
  }
  function text(g, str, x, y, size, color, align, weight, font) {
    g.fillStyle = color; g.textAlign = align || 'center'; g.textBaseline = 'middle';
    g.font = (weight || 'bold') + ' ' + size + 'px ' + (font || "'Trebuchet MS', Verdana, sans-serif");
    g.fillText(str, x, y);
  }
  function button(g, id, x, y, w, h, label, opts) {
    opts = opts || {};
    const hover = Game.mouse.x >= x && Game.mouse.x <= x + w &&
                  Game.mouse.y >= y && Game.mouse.y <= y + h;
    g.save();
    if (opts.disabled) g.globalAlpha = 0.45;
    rr(g, x, y, w, h, 12);
    g.fillStyle = opts.active ? '#e4572e' : hover ? '#4a3566' : '#37254e';
    g.fill();
    g.lineWidth = 2; g.strokeStyle = opts.active ? GOLD : 'rgba(255,216,115,0.55)';
    g.stroke();
    text(g, label, x + w / 2, y + h / 2 + 1, opts.size || 19, opts.active ? '#fff' : INK);
    g.restore();
    if (!opts.disabled) buttons.push({ id, x, y, w, h });
  }

  function backdrop(g, t) {
    const gr = g.createLinearGradient(0, 0, 0, VIEW.h);
    gr.addColorStop(0, '#241631'); gr.addColorStop(0.6, '#2e1c40'); gr.addColorStop(1, '#1a1026');
    g.fillStyle = gr; g.fillRect(0, 0, VIEW.w, VIEW.h);
    // faint gallery stars / dust
    const rnd = seeded(7);
    for (let i = 0; i < 90; i++) {
      g.globalAlpha = 0.10 + 0.14 * Math.abs(Math.sin(t / 1600 + i));
      g.fillStyle = '#ffd873';
      g.beginPath(); g.arc(rnd() * VIEW.w, rnd() * VIEW.h, 1.4, 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 1;
  }

  function drawHUD(g, t) {
    const scene = SCENES[Game.sceneIndex];
    text(g, 'DUA LUKISAN SENJA', 26, 30, 25, GOLD, 'left', 'bold', 'Georgia, serif');
    text(g, 'Scene ' + (Game.sceneIndex + 1) + '/12 · ' + scene.name + ' · ' + scene.id,
         26, 60, 18, 'rgba(253,246,227,0.85)', 'left', 'normal');
    text(g, Game.mode.icon + ' ' + Game.mode.name + ' · ' + Game.diff.name,
         26, 84, 15, 'rgba(253,246,227,0.6)', 'left', 'bold');
    // the big remaining counter, centre stage
    const left = remaining();
    rr(g, 470, 12, 340, 76, 18);
    g.fillStyle = left === 0 ? '#1e7a4a' : '#e4572e'; g.fill();
    g.lineWidth = 3; g.strokeStyle = GOLD; g.stroke();
    text(g, 'FOUND ' + Game.found.size + ' / 8', 640, 34, 21, '#ffe9c9');
    text(g, left === 0 ? 'ALL FOUND! 🎉' : left + (left === 1 ? ' LEFT' : ' LEFT'),
         640, 66, 34, '#ffffff');
    // score / timer / mistakes right
    text(g, 'SCORE ' + Game.score, 1254, 30, 24, INK, 'right');
    if (Game.mode.time) {
      const secs = Math.max(0, Math.ceil(Game.timeLeft));
      const mm = Math.floor(secs / 60), ss = String(secs % 60).padStart(2, '0');
      const danger = Game.timeLeft <= 15;
      if (danger && Math.floor(t / 300) % 2 === 0) {
        rr(g, 1110, 44, 144, 40, 10); g.fillStyle = 'rgba(255,56,96,0.35)'; g.fill();
      }
      text(g, '⏳ ' + mm + ':' + ss, 1254, 65, 27, danger ? '#ff8fab' : GOLD, 'right');
    } else {
      const mm = Math.floor(Game.elapsed / 60), ss = String(Math.floor(Game.elapsed % 60)).padStart(2, '0');
      text(g, '🕐 ' + mm + ':' + ss, 1254, 65, 24, 'rgba(253,246,227,0.85)', 'right');
    }
    const hearts = Game.mode.maxMistakes < 90
      ? '✗'.repeat(Game.mistakes) + '·'.repeat(Math.max(0, Game.mode.maxMistakes - Game.mistakes))
      : '✗ ' + Game.mistakes;
    text(g, 'mistakes ' + hearts + (Game.streak >= 2 ? '   🔥×' + Game.streak : ''),
         1254, 92, 16, 'rgba(253,246,227,0.75)', 'right');
  }

  function drawPanels(g, t) {
    PANELS.forEach((p, side) => {
      // frame
      rr(g, p.x - 7, p.y - 7, p.w + 14, p.h + 14, 14);
      g.fillStyle = '#17101f'; g.fill();
      g.lineWidth = 3; g.strokeStyle = side ? ROSE : GOLD; g.stroke();
      g.save();
      rr(g, p.x, p.y, p.w, p.h, 8); g.clip();
      g.drawImage(panelImage(side), p.x, p.y, p.w, p.h);
      drawMarkers(g, p, side, t);
      drawParticles(g, p, side);
      g.restore();
      // label tab
      const tw = side ? 218 : 138;
      rr(g, p.x + 12, p.y + 10, tw, 32, 9);
      g.fillStyle = side ? 'rgba(255,56,96,0.92)' : 'rgba(23,16,31,0.85)'; g.fill();
      text(g, p.label, p.x + 12 + tw / 2, p.y + 27, 17, '#fff');
    });
    // centre divider badge
    g.beginPath(); g.arc(640, 360, 27, 0, Math.PI * 2);
    g.fillStyle = '#e4572e'; g.fill();
    g.lineWidth = 3; g.strokeStyle = GOLD; g.stroke();
    text(g, '≠', 640, 362, 30, '#fff');
    drawLens(g);
    drawCrosshair(g);
  }

  function markerRing(g, cx, cy, r, pulse) {
    g.beginPath(); g.arc(cx, cy, r + pulse, 0, Math.PI * 2);
    g.lineWidth = 9; g.strokeStyle = 'rgba(255,255,255,0.95)'; g.stroke();
    g.beginPath(); g.arc(cx, cy, r + pulse, 0, Math.PI * 2);
    g.lineWidth = 5; g.strokeStyle = ROSE; g.stroke();
  }

  function drawMarkers(g, p, side, t) {
    const scene = SCENES[Game.sceneIndex];
    scene.diffs.forEach((d, i) => {
      const cx = p.x + d.x * p.w, cy = p.y + d.y * p.h;
      const r = Math.max(24, d.r * p.w * 0.62);
      if (Game.found.has(i)) {
        const age = performance.now() - Game.lastFindAt;
        const pulse = age < 450 ? Math.sin(age / 450 * Math.PI) * 7 : 0;
        markerRing(g, cx, cy, r, pulse);
        g.beginPath(); g.arc(cx + r * 0.78, cy - r * 0.78, 13, 0, Math.PI * 2);
        g.fillStyle = '#22b573'; g.fill();
        g.lineWidth = 2.5; g.strokeStyle = '#fff'; g.stroke();
        text(g, '✓', cx + r * 0.78, cy - r * 0.78 + 1, 16, '#fff');
      } else if (Game.hintIndex === i && performance.now() < Game.hintUntil) {
        const pr = r + 16 + Math.sin(t / 160) * 9;
        g.beginPath(); g.arc(cx, cy, pr, 0, Math.PI * 2);
        g.lineWidth = 5; g.strokeStyle = GOLD;
        g.setLineDash([12, 9]); g.stroke(); g.setLineDash([]);
        text(g, '💡', cx, cy - pr - 14, 24, GOLD);
      }
    });
    Game.wrongMarks.filter(mk => mk.panel === side).forEach(mk => {
      const cx = p.x + mk.x * p.w, cy = p.y + mk.y * p.h;
      const age = (performance.now() - mk.at) / 900;
      g.globalAlpha = 1 - age;
      g.lineWidth = 7; g.strokeStyle = '#ff2222'; g.lineCap = 'round';
      const s = 17;
      g.beginPath();
      g.moveTo(cx - s, cy - s); g.lineTo(cx + s, cy + s);
      g.moveTo(cx + s, cy - s); g.lineTo(cx - s, cy + s);
      g.stroke();
      g.globalAlpha = 1;
    });
  }

  function drawParticles(g, p, side) {
    Game.particles.filter(pt => pt.panel === side).forEach(pt => {
      g.globalAlpha = Math.max(0, pt.life);
      g.fillStyle = pt.c;
      g.beginPath();
      g.arc(p.x + pt.x * p.w, p.y + pt.y * p.h, pt.r, 0, Math.PI * 2);
      g.fill();
    });
    g.globalAlpha = 1;
  }

  function drawLens(g) {
    if (!Game.zoom || Game.screen !== 'play' || Game.paused) return;
    const m = Game.mouse;
    if (m.panel < 0) return;
    const p = PANELS[m.panel];
    const R = 96, zoom = 2.1;
    g.save();
    g.beginPath(); g.arc(m.x, m.y, R, 0, Math.PI * 2); g.clip();
    const srcW = (R * 2 / zoom) * 2, srcH = (R * 2 / zoom) * 2;
    g.drawImage(panelImage(m.panel),
      m.nx * p.w * 2 - srcW / 2, m.ny * p.h * 2 - srcH / 2, srcW, srcH,
      m.x - R, m.y - R, R * 2, R * 2);
    // found rings inside the lens, transformed
    SCENES[Game.sceneIndex].diffs.forEach((d, i) => {
      if (!Game.found.has(i)) return;
      const cx = m.x + (d.x - m.nx) * p.w * zoom;
      const cy = m.y + (d.y - m.ny) * p.h * zoom;
      if (Math.hypot(cx - m.x, cy - m.y) < R + 40)
        markerRing(g, cx, cy, Math.max(24, d.r * p.w * 0.62) * zoom, 0);
    });
    g.restore();
    g.beginPath(); g.arc(m.x, m.y, R, 0, Math.PI * 2);
    g.lineWidth = 5; g.strokeStyle = GOLD; g.stroke();
    g.beginPath(); g.arc(m.x, m.y, R + 4, 0, Math.PI * 2);
    g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,0.7)'; g.stroke();
    text(g, '🔍 2.1×', m.x, m.y + R + 20, 16, GOLD);
  }

  function drawCrosshair(g) {
    const c = Game.crosshair;
    if (!c.visible || Game.screen !== 'play' || Game.paused) return;
    const p = PANELS[c.panel];
    const cx = p.x + c.x * p.w, cy = p.y + c.y * p.h;
    g.strokeStyle = GOLD; g.lineWidth = 3; g.lineCap = 'round';
    g.beginPath();
    g.moveTo(cx - 24, cy); g.lineTo(cx - 8, cy);
    g.moveTo(cx + 8, cy); g.lineTo(cx + 24, cy);
    g.moveTo(cx, cy - 24); g.lineTo(cx, cy - 8);
    g.moveTo(cx, cy + 8); g.lineTo(cx, cy + 24);
    g.stroke();
    g.beginPath(); g.arc(cx, cy, 15, 0, Math.PI * 2);
    g.lineWidth = 2.5; g.stroke();
  }

  function drawBottom(g, t) {
    // progress dots
    for (let i = 0; i < 8; i++) {
      const x = 52 + i * 44, y = 652;
      g.beginPath(); g.arc(x, y, 16, 0, Math.PI * 2);
      g.fillStyle = Game.found.has(i) ? '#22b573' : '#37254e'; g.fill();
      g.lineWidth = 2.5; g.strokeStyle = Game.found.has(i) ? '#fff' : 'rgba(255,216,115,0.6)';
      g.stroke();
      text(g, Game.found.has(i) ? '✓' : '?', x, y + 1, 17,
           Game.found.has(i) ? '#fff' : 'rgba(253,246,227,0.65)');
    }
    text(g, Game.found.size + ' of 8 found', 52, 692, 16, 'rgba(253,246,227,0.75)', 'left');
    // message line
    if (performance.now() < Game.messageUntil && Game.message) {
      text(g, Game.message, 640, 650, 21, GOLD);
    } else {
      text(g, 'Click either painting · H hint · Z zoom · arrows + Enter · P pause · M mute',
           640, 650, 16, 'rgba(253,246,227,0.55)', 'center', 'normal');
    }
    text(g, '12 scenes · 96 differences · 4 modes', 640, 682, 15,
         'rgba(253,246,227,0.45)', 'center', 'normal', 'Georgia, serif');
    button(g, 'hint', 880, 630, 118, 46, '💡 Hint ×' + Game.hintsLeft,
           { disabled: Game.hintsLeft <= 0, size: 18 });
    button(g, 'zoom', 1008, 630, 104, 46, Game.zoom ? '🔍 ON' : '🔍 Zoom',
           { active: Game.zoom, size: 18 });
    button(g, 'pause', 1122, 630, 62, 46, '⏸', { size: 19 });
    button(g, 'menu', 1192, 630, 62, 46, '☰', { size: 20 });
  }

  function starsRow(g, cx, y, earned, size) {
    for (let i = 0; i < 3; i++) {
      const x = cx + (i - 1) * (size * 1.35);
      g.save();
      g.translate(x, y);
      g.beginPath();
      for (let k = 0; k < 10; k++) {
        const a = -Math.PI / 2 + k * Math.PI / 5;
        const rad = k % 2 ? size * 0.45 : size;
        k ? g.lineTo(Math.cos(a) * rad, Math.sin(a) * rad)
          : g.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      g.closePath();
      g.fillStyle = i < earned ? GOLD : 'rgba(253,246,227,0.18)';
      g.fill();
      g.lineWidth = 2; g.strokeStyle = i < earned ? '#e9a83c' : 'rgba(253,246,227,0.35)';
      g.stroke();
      g.restore();
    }
  }

  function drawMenu(g, t) {
    text(g, '🌇  DUA LUKISAN SENJA', 640, 52, 46, GOLD, 'center', 'bold', 'Georgia, serif');
    text(g, 'Two paintings of dusk. Eight quiet changes. Can you spot them all?',
         640, 92, 20, 'rgba(253,246,227,0.9)', 'center', 'normal', 'Georgia, serif');
    text(g, '12 SCENES  ·  96 DIFFERENCES  ·  4 MODES  ·  ★ ' + totalStars() + '/36',
         640, 122, 18, '#f2a7c3');
    // mode cards
    MODES.forEach((mode, i) => {
      const x = 66 + i * 296, y = 142, w = 276, h = 92;
      const active = Game.mode === mode;
      rr(g, x, y, w, h, 14);
      g.fillStyle = active ? '#e4572e' : '#37254e'; g.fill();
      g.lineWidth = active ? 3.5 : 2;
      g.strokeStyle = active ? GOLD : 'rgba(255,216,115,0.45)'; g.stroke();
      text(g, mode.icon + '  ' + mode.name, x + w / 2, y + 28, 24, '#fff');
      text(g, mode.blurb, x + w / 2, y + 60, 15.5, 'rgba(255,255,255,0.88)', 'center', 'normal');
      buttons.push({ id: 'mode:' + i, x, y, w, h });
    });
    // difficulty pills + help/mute
    text(g, 'Difficulty:', 66, 266, 18, INK, 'left');
    DIFFS.forEach((d, i) => {
      button(g, 'diff:' + i, 172 + i * 150, 246, 138, 40, d.name,
             { active: Game.diff === d, size: 17 });
    });
    button(g, 'help', 1008, 246, 118, 40, '❓ How to', { size: 17 });
    button(g, 'mute', 1136, 246, 118, 40, Sound.muted ? '🔇 Muted' : '🔊 Sound', { size: 17 });
    if (Game.mode.key === 'daily') {
      const idx = dailySceneIndex();
      text(g, '📅 Today\'s painting: Scene ' + (idx + 1) + ' · ' + SCENES[idx].name +
           (Game.save.dailyDone === new Date().toDateString() ? '  (already solved — replay freely)' : ''),
           640, 306, 19, GOLD);
      button(g, 'daily-play', 490, 326, 300, 56, '▶  PLAY TODAY\'S PAINTING', { active: true, size: 20 });
    }
    // scene grid 6 x 2 with painted thumbnails (compact under the daily banner)
    const daily = Game.mode.key === 'daily';
    const gy = daily ? 396 : 306;
    const rowStep = daily ? 150 : 196, cardH = daily ? 140 : 182, thumbH = daily ? 72 : 108;
    SCENES.forEach((scene, i) => {
      const col = i % 6, row = Math.floor(i / 6);
      const x = 46 + col * 202, y = gy + row * rowStep, w = 186, h = cardH;
      const locked = i >= Game.save.unlocked && Game.mode.key !== 'daily';
      const isDaily = Game.mode.key === 'daily' && i === dailySceneIndex();
      rr(g, x, y, w, h, 12);
      g.fillStyle = '#2b1d42'; g.fill();
      g.lineWidth = isDaily ? 3.5 : 2;
      g.strokeStyle = isDaily ? GOLD : 'rgba(255,216,115,0.4)'; g.stroke();
      g.save();
      rr(g, x + 7, y + 7, w - 14, thumbH, 8); g.clip();
      g.drawImage(thumb(i), x + 7, y + 7, w - 14, thumbH);
      if (locked) { g.fillStyle = 'rgba(23,16,31,0.72)'; g.fillRect(x + 7, y + 7, w - 14, thumbH); }
      g.restore();
      if (locked) text(g, '🔒', x + w / 2, y + 7 + thumbH / 2, 30, '#fff');
      text(g, (i + 1) + '. ' + scene.name, x + w / 2, y + thumbH + 24, 16.5, INK);
      starsRow(g, x + w / 2, y + thumbH + 50, Game.save.stars[i], 11);
      if (!locked) buttons.push({ id: 'scene:' + i, x, y, w, h });
    });
    text(g, 'Click a painting to start · keys 1–4 switch mode · every scene hides 8 differences',
         640, 706, 15, 'rgba(253,246,227,0.55)', 'center', 'normal');
  }

  function overlayPanel(g, w, h) {
    g.fillStyle = 'rgba(18,11,28,0.72)';
    g.fillRect(0, 0, VIEW.w, VIEW.h);
    const x = (VIEW.w - w) / 2, y = (VIEW.h - h) / 2;
    rr(g, x, y, w, h, 22);
    const gr = g.createLinearGradient(0, y, 0, y + h);
    gr.addColorStop(0, '#3a2654'); gr.addColorStop(1, '#2b1d42');
    g.fillStyle = gr; g.fill();
    g.lineWidth = 3; g.strokeStyle = GOLD; g.stroke();
    return { x, y };
  }

  function drawComplete(g, t) {
    const champion = Game.screen === 'champion';
    const p = overlayPanel(g, 620, 440);
    const cx = 640;
    text(g, champion ? '🏆 GALLERY CHAMPION!' : '🎉 SCENE COMPLETE!',
         cx, p.y + 58, 38, GOLD, 'center', 'bold', 'Georgia, serif');
    text(g, SCENES[Game.sceneIndex].name + ' — all 8 differences found',
         cx, p.y + 98, 20, INK, 'center', 'normal');
    const pop = 1 + Math.sin(Math.min(1, (t % 2400) / 600) * Math.PI) * 0.08;
    starsRow(g, cx, p.y + 152, Game.starsEarned, 34 * pop);
    const mm = Math.floor(Game.elapsed / 60), ss = String(Math.floor(Game.elapsed % 60)).padStart(2, '0');
    text(g, 'Score  ' + Game.finalScore + '      Time  ' + mm + ':' + ss +
         '      Mistakes  ' + Game.mistakes + '      Best streak  🔥×' + Game.bestStreak,
         cx, p.y + 208, 19, 'rgba(253,246,227,0.92)');
    text(g, '★ ' + totalStars() + '/36 across the gallery', cx, p.y + 242, 18, '#f2a7c3');
    const hasNext = Game.sceneIndex < 11 && Game.mode.key !== 'daily';
    if (hasNext) button(g, 'next', cx - 250, p.y + 282, 240, 58, '▶  NEXT SCENE', { active: true, size: 20 });
    button(g, 'replay', hasNext ? cx + 10 : cx - 250, p.y + 282, 240, 58, '↻  REPLAY', { size: 20 });
    button(g, 'menu', cx - 120, p.y + 356, 240, 52, '☰  GALLERY', { size: 19 });
  }

  function drawFailed(g) {
    const p = overlayPanel(g, 600, 380);
    const cx = 640;
    text(g, '🌆 THE LIGHT FADES…', cx, p.y + 62, 36, '#ff8fab', 'center', 'bold', 'Georgia, serif');
    text(g, Game.failReason || 'Out of time.', cx, p.y + 112, 21, INK, 'center', 'normal');
    text(g, 'You found ' + Game.found.size + ' of 8 · ' + remaining() + ' stayed hidden',
         cx, p.y + 152, 20, GOLD);
    text(g, 'Score  ' + Game.finalScore, cx, p.y + 192, 20, 'rgba(253,246,227,0.9)');
    button(g, 'replay', cx - 250, p.y + 238, 240, 58, '↻  TRY AGAIN', { active: true, size: 20 });
    button(g, 'menu', cx + 10, p.y + 238, 240, 58, '☰  GALLERY', { size: 20 });
  }

  function drawPause(g) {
    const p = overlayPanel(g, 520, 400);
    const cx = 640;
    text(g, '⏸  PAUSED', cx, p.y + 60, 38, GOLD, 'center', 'bold', 'Georgia, serif');
    text(g, SCENES[Game.sceneIndex].name + ' · ' + Game.found.size + '/8 found · ' +
         remaining() + ' left', cx, p.y + 104, 19, INK, 'center', 'normal');
    button(g, 'resume', cx - 140, p.y + 140, 280, 54, '▶  RESUME', { active: true, size: 20 });
    button(g, 'restart', cx - 140, p.y + 206, 280, 54, '↻  RESTART SCENE', { size: 19 });
    button(g, 'mute', cx - 140, p.y + 272, 134, 50, Sound.muted ? '🔇 Muted' : '🔊 Sound', { size: 17 });
    button(g, 'pad', cx + 6, p.y + 272, 134, 50, Sound.padOn ? '🎵 Pad on' : '🎵 Pad', { size: 17 });
    button(g, 'menu', cx - 140, p.y + 332, 280, 50, '☰  GALLERY', { size: 18 });
  }

  function drawHelp(g) {
    const p = overlayPanel(g, 760, 560);
    const cx = 640;
    text(g, '❓ HOW TO PLAY', cx, p.y + 52, 34, GOLD, 'center', 'bold', 'Georgia, serif');
    const lines = [
      'Two paintings hang side by side. The right one hides 8 changes:',
      'things missing, recoloured, added, or quietly renumbered.',
      '',
      '🖱  Click EITHER painting on a change — a ring marks both sides.',
      '⌨  Arrows move the golden crosshair, Enter/Space marks it.',
      '💡  H or the Hint button pulses a ring around one unfound change.',
      '🔍  Z toggles the magnifier lens — move the mouse to inspect.',
      '🔥  Quick finds in a row build a streak bonus. Wrong taps cost 40.',
      '',
      'CLASSIC untimed · TIMED countdown, 3 mistakes end it ·',
      'BLITZ 60s, each find +4s · DAILY one seeded painting a day.',
      'Earn ★★★ with no mistakes and no hints. 12 scenes, 96 differences!',
    ];
    lines.forEach((ln, i) =>
      text(g, ln, cx, p.y + 104 + i * 31, 19, 'rgba(253,246,227,0.94)', 'center', 'normal'));
    button(g, 'close-help', cx - 110, p.y + 482, 220, 54, '✓  GOT IT', { active: true, size: 20 });
  }

  function draw(g, t) {
    buttons.length = 0;
    backdrop(g, t);
    if (Game.screen === 'menu' || (Game.screen === 'help' && Game.helpFrom === 'menu')) {
      drawMenu(g, t);
      if (Game.screen === 'help') drawHelp(g);
    } else {
      drawHUD(g, t);
      drawPanels(g, t);
      drawBottom(g, t);
      if (Game.screen === 'complete' || Game.screen === 'champion') drawComplete(g, t);
      else if (Game.screen === 'failed') drawFailed(g);
      else if (Game.screen === 'help') drawHelp(g);
      else if (Game.paused) drawPause(g);
    }
  }

  return { draw, buttons, invalidatePanels };
})();
