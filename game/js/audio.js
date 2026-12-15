'use strict';
/* Dua Lukisan Senja — all sound is synthesized with WebAudio: a soft
   gamelan-ish chime arpeggio when a difference is found, a low buzz for a
   wrong tap, paper clicks for buttons, a small fanfare on completion and
   an optional slow ambient pad. No audio files, no network. */

const Sound = (() => {
  let ctx = null;
  let master = null;
  let padNodes = null;
  let muted = false;
  let padOn = false;

  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);
    return true;
  }

  function tone(freq, dur, type, vol, when, slideTo) {
    if (!ensure()) return;
    const t0 = ctx.currentTime + (when || 0);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol || 0.2, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(master);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }

  // Pelog-flavoured scale so finds climb like a little gamelan run.
  const SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

  function found(streak) {
    const base = SCALE[Math.min(streak || 0, SCALE.length - 1)];
    tone(base, 0.55, 'sine', 0.30, 0);
    tone(base * 2, 0.35, 'sine', 0.10, 0.01);
    tone(base * 1.5, 0.5, 'triangle', 0.16, 0.07);
    tone(base * 2.02, 0.7, 'sine', 0.07, 0.13);
  }

  function wrong() {
    tone(146.83, 0.28, 'sawtooth', 0.10, 0, 110);
    tone(110, 0.32, 'square', 0.05, 0.02, 82.4);
  }

  function click() { tone(880, 0.07, 'triangle', 0.10, 0, 660); }
  function hint() { tone(1567.98, 0.4, 'sine', 0.14, 0); tone(2093, 0.5, 'sine', 0.10, 0.12); }
  function tick() { tone(1174.66, 0.06, 'square', 0.05, 0); }

  function fanfare() {
    [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.51].forEach((f, i) => {
      tone(f, 0.65, 'triangle', 0.20, i * 0.13);
      tone(f / 2, 0.65, 'sine', 0.10, i * 0.13);
    });
  }

  function fail() {
    [392, 349.23, 311.13, 261.63].forEach((f, i) => tone(f, 0.5, 'triangle', 0.16, i * 0.18));
  }

  function togglePad() {
    if (!ensure()) return false;
    if (padOn) {
      padNodes.forEach(n => { try { n.stop(); } catch (e) { /* already stopped */ } });
      padNodes = null; padOn = false;
      return false;
    }
    const g = ctx.createGain();
    g.gain.value = 0.035;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = 720;
    g.connect(filter); filter.connect(master);
    padNodes = [130.81, 196.0, 261.63, 329.63].map((f, i) => {
      const o = ctx.createOscillator();
      o.type = i % 2 ? 'triangle' : 'sine';
      o.frequency.value = f;
      const lfo = ctx.createOscillator();
      const lg = ctx.createGain();
      lfo.frequency.value = 0.07 + i * 0.031;
      lg.gain.value = 0.012;
      lfo.connect(lg); lg.connect(g.gain);
      o.connect(g); o.start(); lfo.start();
      return { stop() { o.stop(); lfo.stop(); } };
    });
    padOn = true;
    return true;
  }

  function setMuted(v) {
    muted = !!v;
    if (master) master.gain.value = muted ? 0 : 0.5;
    return muted;
  }

  return { found, wrong, click, hint, tick, fanfare, fail, togglePad, setMuted,
           get muted() { return muted; }, get padOn() { return padOn; } };
})();
