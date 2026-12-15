'use strict';
/* Dua Lukisan Senja — boot, main loop, responsive scaling and the
   deterministic ?shot= staging used for the entry screenshots:
     ?shot=cover    harbor mid-hunt, 4 rings up, 4 still hidden
     ?shot=play     reef hunt with the magnifier lens and a hint pulse
     ?shot=select   the gallery: 4 modes, difficulty, 12 painted scenes
     ?shot=complete scene-complete stars over a fully ringed painting
   Shot states freeze the clock so screenshots are reproducible. */

(function boot() {
  const canvas = document.getElementById('game');
  const g = canvas.getContext('2d');

  function fit() {
    const scale = Math.min(window.innerWidth / VIEW.w, window.innerHeight / VIEW.h);
    canvas.style.width = Math.floor(VIEW.w * scale) + 'px';
    canvas.style.height = Math.floor(VIEW.h * scale) + 'px';
  }
  window.addEventListener('resize', fit);
  fit();
  Input.attach(canvas);

  function stageShot(kind) {
    Game.shot = kind;
    if (kind === 'select') {
      Game.screen = 'menu';
      Game.mode = MODES[1];
      Game.save.stars = [3, 2, 3, 1, 0, 0, 0, 0, 0, 0, 0, 0];
      Game.save.unlocked = 6;
      return;
    }
    if (kind === 'cover') {
      Game.mode = MODES[1];           // Timed, for the countdown in frame
      startScene(0);                  // Harbor at Dusk
      [0, 3, 4, 6].forEach(i => Game.found.add(i));
      Game.score = 640; Game.streak = 2; Game.bestStreak = 3;
      Game.timeLeft = 96; Game.elapsed = 54; Game.hintsLeft = 2;
      Game.message = '✓ The pier lamp went out  (+175)  —  4 to go';
      Game.messageUntil = performance.now() + 60000;
      return;
    }
    if (kind === 'play') {
      Game.mode = MODES[2];           // Blitz
      startScene(7);                  // Coral Reef
      [0, 2, 5].forEach(i => Game.found.add(i));
      Game.score = 520; Game.streak = 3; Game.bestStreak = 3;
      Game.timeLeft = 41; Game.elapsed = 31; Game.hintsLeft = 1;
      Game.zoom = true;
      const turtle = SCENES[7].diffs[3];
      const p = PANELS[0]; // lens over the original: turtle magnified, gone on the right
      Game.mouse.panel = 0; Game.mouse.nx = turtle.x; Game.mouse.ny = turtle.y;
      Game.mouse.x = p.x + turtle.x * p.w; Game.mouse.y = p.y + turtle.y * p.h;
      Game.hintIndex = 4;             // seahorse, pulsing
      Game.hintUntil = performance.now() + 60000;
      Game.message = '💡 Hint: watch the pulsing ring  ·  🔍 lens on';
      Game.messageUntil = performance.now() + 60000;
      return;
    }
    if (kind === 'complete') {
      Game.mode = MODES[0];
      startScene(3);                  // Temple Garden
      SCENES[3].diffs.forEach((d, i) => Game.found.add(i));
      Game.score = 1450; Game.finalScore = 1700;
      Game.elapsed = 83; Game.mistakes = 1; Game.bestStreak = 5;
      Game.starsEarned = 2;
      Game.save.stars[0] = 3; Game.save.stars[1] = 2; Game.save.stars[2] = 3; Game.save.stars[3] = 2;
      Game.screen = 'complete';
      return;
    }
  }

  const shot = new URLSearchParams(location.search).get('shot');
  if (shot) stageShot(shot);

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!Game.shot) tickState(dt);
    else { // keep particles/wrong marks tidy even when frozen
      Game.particles = Game.particles.filter(p => (p.life -= dt * p.decay) > 0);
      Game.particles.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; });
    }
    Render.draw(g, now);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
