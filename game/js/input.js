'use strict';
/* Dua Lukisan Senja — mouse and keyboard. Clicking either painting marks
   a spot; buttons hit-test against what render.js just drew; arrows move
   a golden crosshair for keyboard-only play (Enter/Space marks, Tab
   switches painting). Shortcuts: H hint, Z zoom lens, P pause, M mute,
   1-4 modes on the menu, Esc back to the gallery. */

const Input = (() => {
  function toView(canvas, ev) {
    const r = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - r.left) * VIEW.w / r.width,
      y: (ev.clientY - r.top) * VIEW.h / r.height,
    };
  }

  function panelAt(x, y) {
    for (let side = 0; side < 2; side++) {
      const p = PANELS[side];
      if (x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h)
        return { side, nx: (x - p.x) / p.w, ny: (y - p.y) / p.h };
    }
    return null;
  }

  function press(id) {
    Sound.click();
    if (id.startsWith('mode:')) { Game.mode = MODES[Number(id.slice(5))]; return; }
    if (id.startsWith('diff:')) { Game.diff = DIFFS[Number(id.slice(5))]; return; }
    if (id.startsWith('scene:')) {
      const i = Number(id.slice(6));
      if (Game.mode.key === 'daily' && i !== dailySceneIndex()) {
        Game.mode = MODES[0]; // browsing the gallery leaves daily mode
      }
      startScene(i);
      return;
    }
    switch (id) {
      case 'daily-play': startScene(dailySceneIndex()); break;
      case 'hint': useHint(); break;
      case 'zoom': Game.zoom = !Game.zoom; break;
      case 'pause': if (Game.screen === 'play') Game.paused = true; break;
      case 'resume': Game.paused = false; break;
      case 'restart': case 'replay': startScene(Game.sceneIndex); break;
      case 'next': startScene(Math.min(11, Game.sceneIndex + 1)); break;
      case 'menu': Game.screen = 'menu'; Game.paused = false; break;
      case 'help': Game.helpFrom = Game.screen; Game.screen = 'help'; break;
      case 'close-help': Game.screen = Game.helpFrom === 'menu' ? 'menu' : 'play'; break;
      case 'mute': Sound.setMuted(!Sound.muted); break;
      case 'pad': Sound.togglePad(); break;
    }
  }

  function attach(canvas) {
    canvas.addEventListener('mousemove', ev => {
      const v = toView(canvas, ev);
      Game.mouse.x = v.x; Game.mouse.y = v.y;
      const hit = panelAt(v.x, v.y);
      Game.mouse.panel = hit ? hit.side : -1;
      if (hit) { Game.mouse.nx = hit.nx; Game.mouse.ny = hit.ny; }
    });
    canvas.addEventListener('mouseleave', () => {
      Game.mouse.x = -99; Game.mouse.y = -99; Game.mouse.panel = -1;
    });
    canvas.addEventListener('click', ev => {
      const v = toView(canvas, ev);
      const btn = Render.buttons.find(b =>
        v.x >= b.x && v.x <= b.x + b.w && v.y >= b.y && v.y <= b.y + b.h);
      if (btn) { press(btn.id); return; }
      if (Game.screen !== 'play' || Game.paused) return;
      const hit = panelAt(v.x, v.y);
      if (hit) {
        Game.crosshair.visible = false;
        tryMark(hit.nx, hit.ny, hit.side);
      }
    });
    window.addEventListener('keydown', ev => {
      const key = ev.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) ev.preventDefault();
      if (key === 'm') { Sound.setMuted(!Sound.muted); return; }
      if (Game.screen === 'menu') {
        if (key >= '1' && key <= '4') Game.mode = MODES[Number(key) - 1];
        if (key === 'enter') startScene(Game.mode.key === 'daily' ? dailySceneIndex() : 0);
        return;
      }
      if (Game.screen === 'help') {
        if (key === 'escape' || key === 'enter') press('close-help');
        return;
      }
      if (Game.screen === 'complete' || Game.screen === 'champion') {
        if (key === 'enter' && Game.sceneIndex < 11 && Game.mode.key !== 'daily')
          startScene(Game.sceneIndex + 1);
        if (key === 'escape') { Game.screen = 'menu'; }
        return;
      }
      if (Game.screen === 'failed') {
        if (key === 'enter') startScene(Game.sceneIndex);
        if (key === 'escape') Game.screen = 'menu';
        return;
      }
      // play screen
      if (key === 'escape') {
        if (Game.paused) Game.paused = false;
        else { Game.screen = 'menu'; }
        return;
      }
      if (key === 'p') { Game.paused = !Game.paused; return; }
      if (Game.paused) return;
      if (key === 'h') useHint();
      else if (key === 'z') Game.zoom = !Game.zoom;
      else if (key === 'tab') {
        ev.preventDefault();
        Game.crosshair.panel = 1 - Game.crosshair.panel;
        Game.crosshair.visible = true;
      } else if (key.startsWith('arrow')) {
        const c = Game.crosshair;
        c.visible = true;
        const step = ev.shiftKey ? 0.012 : 0.045;
        if (key === 'arrowleft') c.x = Math.max(0.01, c.x - step);
        if (key === 'arrowright') c.x = Math.min(0.99, c.x + step);
        if (key === 'arrowup') c.y = Math.max(0.01, c.y - step);
        if (key === 'arrowdown') c.y = Math.min(0.99, c.y + step);
        // keep the lens following the crosshair too
        const p = PANELS[c.panel];
        Game.mouse.panel = c.panel; Game.mouse.nx = c.x; Game.mouse.ny = c.y;
        Game.mouse.x = p.x + c.x * p.w; Game.mouse.y = p.y + c.y * p.h;
      } else if (key === 'enter' || key === ' ') {
        const c = Game.crosshair;
        if (c.visible) tryMark(c.x, c.y, c.panel);
      }
    });
  }

  return { attach, press };
})();
