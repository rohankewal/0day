/* 0 DAY — tiny WebAudio synth for SFX + ambient drone (no assets) */
(function (ZD) {
  'use strict';
  var ctx = null, master = null, drone = null;
  var muted = localStorage.getItem('zeroday.muted') === '1';

  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);
    return true;
  }

  function tone(freq, dur, type, vol, when, slideTo) {
    if (!ctx || muted) return;
    var t = ctx.currentTime + (when || 0);
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'square';
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.08, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, vol, when, hp) {
    if (!ctx || muted) return;
    var t = ctx.currentTime + (when || 0);
    var len = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = ctx.createBufferSource(); src.buffer = buf;
    var f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp || 1200;
    var g = ctx.createGain(); g.gain.value = vol || 0.05;
    src.connect(f); f.connect(g); g.connect(master); src.start(t);
  }

  var SFX = {
    click: function () { tone(1400, 0.04, 'square', 0.04); },
    hover: function () { tone(2200, 0.02, 'sine', 0.015); },
    chime: function () { tone(1320, 0.05, 'sine', 0.025); tone(1760, 0.08, 'sine', 0.02, 0.04); },
    collect: function () { tone(880, 0.06, 'square', 0.05); tone(1320, 0.06, 'square', 0.05, 0.05); tone(1760, 0.09, 'square', 0.05, 0.1); },
    intel: function () { tone(660, 0.08, 'triangle', 0.07); tone(440, 0.12, 'triangle', 0.06, 0.07); },
    evolve: function () { tone(220, 0.35, 'sawtooth', 0.06, 0, 880); tone(440, 0.3, 'square', 0.03, 0.05, 1760); noise(0.2, 0.03, 0.05, 3000); },
    deny: function () { tone(140, 0.15, 'square', 0.06); tone(110, 0.2, 'square', 0.06, 0.08); },
    newRegion: function () { tone(110, 0.35, 'sine', 0.14, 0, 55); noise(0.18, 0.04, 0, 600); tone(990, 0.05, 'square', 0.03, 0.05); },
    alert: function () { tone(740, 0.14, 'square', 0.06); tone(520, 0.14, 'square', 0.06, 0.16); },
    big: function () { tone(160, 0.6, 'sawtooth', 0.08, 0, 80); tone(320, 0.5, 'square', 0.04, 0.02, 120); noise(0.5, 0.05, 0, 400); },
    deploy: function () { tone(523, 0.12, 'square', 0.06); tone(659, 0.12, 'square', 0.06, 0.13); tone(784, 0.3, 'square', 0.06, 0.26); },
    infra: function () { noise(0.4, 0.07, 0, 200); tone(70, 0.5, 'sine', 0.15, 0, 40); },
    win: function () { [262, 330, 392, 523, 659, 784].forEach(function (f, i) { tone(f, 0.25, 'square', 0.05, i * 0.11); }); tone(131, 1.2, 'sawtooth', 0.06, 0.6, 65); },
    lose: function () { [523, 466, 415, 349, 262].forEach(function (f, i) { tone(f, 0.3, 'triangle', 0.07, i * 0.18); }); },
    type: function () { tone(1800 + Math.random() * 600, 0.015, 'square', 0.012); }
  };

  function startDrone() {
    if (!ctx || drone) return;
    var g = ctx.createGain(); g.gain.value = 0.0;
    var o1 = ctx.createOscillator(), o2 = ctx.createOscillator();
    o1.type = 'sawtooth'; o1.frequency.value = 55;
    o2.type = 'sawtooth'; o2.frequency.value = 55.4;
    var f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 220; f.Q.value = 6;
    var lfo = ctx.createOscillator(), lg = ctx.createGain();
    lfo.frequency.value = 0.07; lg.gain.value = 120;
    lfo.connect(lg); lg.connect(f.frequency);
    o1.connect(f); o2.connect(f); f.connect(g); g.connect(master);
    o1.start(); o2.start(); lfo.start();
    g.gain.linearRampToValueAtTime(0.05, ctx.currentTime + 3);
    drone = { g: g };
  }
  function setTension(x) { // 0..1 raises drone intensity
    if (!drone || !ctx) return;
    drone.g.gain.setTargetAtTime(0.04 + 0.05 * x, ctx.currentTime, 1.5);
  }

  ZD.Audio = {
    unlock: function () { if (ensure()) startDrone(); },
    play: function (name) { if (ensure() && SFX[name]) SFX[name](); },
    get muted() { return muted; },
    toggle: function () {
      muted = !muted;
      localStorage.setItem('zeroday.muted', muted ? '1' : '0');
      if (ensure()) master.gain.setTargetAtTime(muted ? 0 : 0.5, ctx.currentTime, 0.05);
      return muted;
    },
    tension: setTension
  };
})(window.ZD);
