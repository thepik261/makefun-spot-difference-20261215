'use strict';
/* Dua Lukisan Senja — game state, modes, difficulty, scoring and saving.
   Four modes share one hunt: Classic (untimed), Timed (countdown, three
   mistakes end the scene), Blitz (60 seconds, each find buys time) and
   Daily (one seeded painting per calendar day). Difficulty scales the
   click radius, the clock and the hint allowance. Progress, stars and
   best scores persist in localStorage. */

const MODES = [
  { key: 'classic', name: 'CLASSIC', icon: '☕',
    blurb: 'No clock. Sip, stare, spot all 8.',
    time: 0, hints: 3, maxMistakes: 99, hintCost: 0, findBonus: 0 },
  { key: 'timed', name: 'TIMED', icon: '⏳',
    blurb: 'Beat the countdown. 3 mistakes end it.',
    time: 150, hints: 3, maxMistakes: 3, hintCost: 10, findBonus: 0 },
  { key: 'blitz', name: 'BLITZ', icon: '⚡',
    blurb: '60 seconds. Every find buys +4s.',
    time: 60, hints: 1, maxMistakes: 99, hintCost: 5, findBonus: 4 },
  { key: 'daily', name: 'DAILY', icon: '📅',
    blurb: 'One seeded painting, fresh every day.',
    time: 180, hints: 2, maxMistakes: 5, hintCost: 10, findBonus: 0 },
];

const DIFFS = [
  { key: 'easy', name: 'EASY', radiusMul: 1.45, timeMul: 1.5, hintBonus: 2, scoreMul: 1 },
  { key: 'normal', name: 'NORMAL', radiusMul: 1.0, timeMul: 1.0, hintBonus: 0, scoreMul: 1.5 },
  { key: 'hard', name: 'HARD', radiusMul: 0.72, timeMul: 0.7, hintBonus: -1, scoreMul: 2.25 },
];

const SAVE_KEY = 'dua-lukisan-senja-v1';

const Game = {
  screen: 'menu',          // menu | play | complete | failed | champion | help
  mode: MODES[0],
  diff: DIFFS[1],
  sceneIndex: 0,
  found: new Set(),
  mistakes: 0,
  hintsLeft: 3,
  score: 0,
  streak: 0,
  bestStreak: 0,
  timeLeft: 0,
  elapsed: 0,
  paused: false,
  zoom: false,
  message: '',
  messageUntil: 0,
  lastFindAt: 0,
  hintIndex: -1,
  hintUntil: 0,
  wrongMarks: [],         // {panel, x, y, at}
  particles: [],
  crosshair: { panel: 1, x: 0.5, y: 0.5, visible: false },
  mouse: { x: -99, y: -99, panel: -1, nx: 0, ny: 0 },
  starsEarned: 0,
  finalScore: 0,
  shot: null,              // screenshot staging, set from ?shot=
  save: loadSave(),
};

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (s && Array.isArray(s.stars) && s.stars.length === 12) return s;
    }
  } catch (e) { /* private mode etc: play unsaved */ }
  return { stars: new Array(12).fill(0), unlocked: 1, best: {}, dailyDone: '' };
}

function persist() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(Game.save)); } catch (e) { /* unsaved */ }
}

function dailySceneIndex(date) {
  const d = date || new Date();
  const seed = d.getFullYear() * 372 + (d.getMonth() + 1) * 31 + d.getDate();
  return seeded(seed * 2654435761)() * SCENES.length | 0;
}

function startScene(index) {
  Game.sceneIndex = index;
  Game.found = new Set();
  Game.mistakes = 0;
  Game.score = 0;
  Game.streak = 0;
  Game.bestStreak = 0;
  Game.elapsed = 0;
  Game.paused = false;
  Game.hintIndex = -1;
  Game.wrongMarks = [];
  Game.particles = [];
  Game.hintsLeft = Math.max(0, Game.mode.hints + Game.diff.hintBonus);
  Game.timeLeft = Game.mode.time ? Math.round(Game.mode.time * Game.diff.timeMul) : 0;
  Game.screen = 'play';
  Game.message = 'Find 8 differences — click either painting!';
  Game.messageUntil = performance.now() + 4200;
  if (window.Render) Render.invalidatePanels();
}

function remaining() { return 8 - Game.found.size; }

function clickRadius(diff) { return diff.r * Game.diff.radiusMul; }

/* Try to mark normalised point (nx, ny). Returns 'found' | 'again' | 'wrong'. */
function tryMark(nx, ny, panel) {
  const scene = SCENES[Game.sceneIndex];
  for (let i = 0; i < scene.diffs.length; i++) {
    const d = scene.diffs[i];
    const dist = Math.hypot(nx - d.x, (ny - d.y) * 1.19);
    if (dist <= clickRadius(d)) {
      if (Game.found.has(i)) return 'again';
      Game.found.add(i);
      Game.streak += 1;
      Game.bestStreak = Math.max(Game.bestStreak, Game.streak);
      const now = performance.now();
      const quick = now - Game.lastFindAt < 6000 && Game.lastFindAt > 0;
      const gained = Math.round((100 + (Game.streak - 1) * 25 + (quick ? 50 : 0)) * Game.diff.scoreMul);
      Game.score += gained;
      Game.lastFindAt = now;
      if (Game.mode.findBonus) Game.timeLeft += Game.mode.findBonus;
      if (Game.hintIndex === i) Game.hintIndex = -1;
      Game.message = '✓ ' + d.what + '  (+' + gained + ')' +
        (remaining() ? '  —  ' + remaining() + ' to go' : '');
      Game.messageUntil = now + 3600;
      burst(panel, d.x, d.y);
      Sound.found(Game.streak - 1);
      if (remaining() === 0) finishScene(true);
      return 'found';
    }
  }
  Game.mistakes += 1;
  Game.streak = 0;
  Game.score = Math.max(0, Game.score - 40);
  if (Game.mode.key === 'timed') Game.timeLeft = Math.max(0, Game.timeLeft - 5);
  Game.wrongMarks.push({ panel, x: nx, y: ny, at: performance.now() });
  Game.message = '✗ Nothing there' +
    (Game.mode.maxMistakes < 90 ? '  —  mistake ' + Game.mistakes + ' of ' + Game.mode.maxMistakes : '  (−40)');
  Game.messageUntil = performance.now() + 2400;
  Sound.wrong();
  if (Game.mistakes >= Game.mode.maxMistakes) finishScene(false, 'Too many wrong taps.');
  return 'wrong';
}

function useHint() {
  if (Game.screen !== 'play' || Game.paused) return false;
  if (Game.hintsLeft <= 0) {
    Game.message = 'No hints left — trust your eyes!';
    Game.messageUntil = performance.now() + 2200;
    return false;
  }
  const left = SCENES[Game.sceneIndex].diffs
    .map((d, i) => i).filter(i => !Game.found.has(i));
  if (!left.length) return false;
  Game.hintsLeft -= 1;
  Game.hintIndex = left[Math.floor(Math.random() * left.length)];
  Game.hintUntil = performance.now() + 3200;
  if (Game.mode.hintCost) Game.timeLeft = Math.max(0, Game.timeLeft - Game.mode.hintCost);
  Game.score = Math.max(0, Game.score - 60);
  Game.message = '💡 Hint: watch the pulsing ring' +
    (Game.mode.hintCost ? ' (−' + Game.mode.hintCost + 's)' : ' (−60)');
  Game.messageUntil = performance.now() + 3000;
  Sound.hint();
  return true;
}

function burst(panel, nx, ny) {
  const cols = ['#ffd873', '#f2a7c3', '#3ddc84', '#fdf6e3', '#f08c2e'];
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * Math.PI * 2, sp = 0.02 + Math.random() * 0.09;
    Game.particles.push({
      panel, x: nx, y: ny,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 0.03,
      life: 1, decay: 0.9 + Math.random() * 0.8,
      r: 2 + Math.random() * 3.5, c: cols[i % cols.length],
    });
  }
}

function starsFor() {
  if (Game.mistakes === 0 && Game.hintsLeft >= Game.mode.hints) return 3;
  if (Game.mistakes <= 2) return 2;
  return 1;
}

function finishScene(won, reason) {
  if (won) {
    const timeBonus = Game.mode.time ? Math.round(Game.timeLeft * 5) : 0;
    Game.finalScore = Game.score + timeBonus + 250;
    Game.starsEarned = starsFor();
    const idx = Game.sceneIndex;
    if (Game.mode.key !== 'daily') {
      Game.save.stars[idx] = Math.max(Game.save.stars[idx], Game.starsEarned);
      Game.save.unlocked = Math.max(Game.save.unlocked, Math.min(12, idx + 2));
    } else {
      Game.save.dailyDone = new Date().toDateString();
    }
    const bk = Game.mode.key + ':' + idx;
    Game.save.best[bk] = Math.max(Game.save.best[bk] || 0, Game.finalScore);
    persist();
    Game.screen = Game.save.stars.every(s => s > 0) && Game.mode.key !== 'daily'
      ? 'champion' : 'complete';
    Sound.fanfare();
  } else {
    Game.finalScore = Game.score;
    Game.failReason = reason || 'Out of time.';
    Game.screen = 'failed';
    Sound.fail();
  }
}

function tickState(dt) {
  if (Game.screen !== 'play' || Game.paused) return;
  Game.elapsed += dt;
  if (Game.mode.time) {
    const before = Math.ceil(Game.timeLeft);
    Game.timeLeft -= dt;
    if (Game.timeLeft <= 10.5 && Math.ceil(Game.timeLeft) !== before && Game.timeLeft > 0) Sound.tick();
    if (Game.timeLeft <= 0) {
      Game.timeLeft = 0;
      finishScene(false, 'The clock ran out with ' + remaining() + ' still hidden.');
    }
  }
  const now = performance.now();
  Game.wrongMarks = Game.wrongMarks.filter(mk => now - mk.at < 900);
  Game.particles = Game.particles.filter(p => (p.life -= dt * p.decay) > 0);
  Game.particles.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 0.10 * dt; });
}

function totalStars() { return Game.save.stars.reduce((a, b) => a + b, 0); }
