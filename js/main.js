/* 0 DAY — game controller: loop, speed, save/load, events, keyboard */
(function (ZD) {
  'use strict';
  var SAVE_KEY = 'zeroday.save.v2', SCORE_KEY = 'zeroday.scores';
  var MS_PER_DAY = [0, 850, 420, 160];

  // analytics custom events (no-op if Vercel Analytics isn't loaded, e.g. when opened as a local file)
  function track(name, data) { try { if (window.va) window.va('event', { name: name, data: data }); } catch (e) { /* ignore */ } }
  ZD.track = track;

  var Game = ZD.Game = {
    state: null, preparing: null, speed: 1, holds: 0, acc: 0, last: 0,

    prepare: function (o) { this.preparing = o; this.state = null; },
    cancelPrepare: function () { this.preparing = null; ZD.Map.invalidate(); },
    launch: function (ri) {
      var o = this.preparing; this.preparing = null;
      var s = ZD.newGame(o);
      ZD.seed(s, ri);
      this.state = s; this.holds = 0; this.acc = 0;
      track('game_start', { type: s.type, difficulty: s.diff, region: ZD.REGIONS[ri].id });
      this.setSpeed(1);
      ZD.Map.resetSites(); ZD.Map.resetView();
      ZD.UI.enterGame(s);
      ZD.Map.ping(ri, '#ff2e4d', 2600);
      ZD.Audio.play('newRegion');
      ZD.UI.news(ZD.fmtNews(ZD.NEWS.firstInfect[0], { r: ZD.REGIONS[ri].name, n: s.name }), true);
      ZD.Map.invalidate();
      this.save();
      if (!localStorage.getItem('zeroday.tutorial')) {
        localStorage.setItem('zeroday.tutorial', '1');
        ZD.UI.popup({ id: 'intro', title: 'PAYLOAD DEPLOYED',
          body: '<b>' + ZD.esc(s.name) + '</b> is live in ' + ZD.REGIONS[ri].name + '.<br><br>' +
            '▸ Your malware earns <b>BITS</b> automatically as it steals data and reaches new regions.<br>' +
            '▸ Spend BITS in the <b>EVOLVE</b> lab (bottom left) on Vectors, Payloads and Evasion.<br>' +
            '▸ Stay quiet: noise raises <span class="c-amber">Detection</span>, and once you\'re spotted researchers start building a patch.<br>' +
            '▸ Then click <span class="c-blue">blue intel packets</span> on the map to slow the patch down.<br><br>' +
            'Objective: <b>' + ZD.TYPES[s.type].goal + '</b>' });
      }
    },
    resume: function () {
      var s = this.loadSave();
      if (!s) return;
      this.state = s; this.holds = 0; this.acc = 0;
      this.setSpeed(0);
      ZD.Map.tickUpdate(s); ZD.Map.resetView();
      ZD.UI.enterGame(s);
      ZD.UI.toast('Save loaded. Paused: press <b>Space</b> to continue');
      ZD.Map.invalidate();
    },
    quit: function () {
      this.state = null; this.holds = 0;
      ZD.Map.setSelected(-1); ZD.Map.resetView(); ZD.Map.invalidate();
      ZD.UI.showTitle();
    },
    setSpeed: function (sp) { this.speed = sp; this.acc = 0; ZD.UI.setSpeedUI(sp); },
    togglePause: function () {
      if (this.speed === 0) this.setSpeed(this._lastSpeed || 1);
      else { this._lastSpeed = this.speed; this.setSpeed(0); }
    },
    hold: function () { this.holds++; },
    release: function () { this.holds = Math.max(0, this.holds - 1); this.acc = 0; },

    step: function () {
      var s = this.state;
      var ev = ZD.tick(s);
      var ended = false, incomeSfx = false;
      for (var i = 0; i < ev.length; i++) {
        var e = ev[i];
        switch (e.k) {
          case 'tx':
            ZD.Map.transmit(e.a, e.b, e.via === 'supply' ? '#ffb020' : '#ff2e4d', e.via === 'land' ? 900 : 1600);
            break;
          case 'newRegion':
            ZD.Map.ping(e.r, '#ff2e4d'); ZD.Audio.play('newRegion');
            break;
          case 'income':
            ZD.Map.popBits(e.lon, e.lat, '+' + e.val, e.kind === 'orange' ? '#ffb020' : '#ff4d68', e.kind === 'orange');
            ZD.UI.bitsBump();
            if (!incomeSfx) { incomeSfx = true; ZD.Audio.play('chime'); }
            break;
          case 'news': ZD.UI.news(e.t, e.hot); break;
          case 'popup': ZD.UI.popup(e); break;
          case 'alert':
            ZD.Map.ping(e.r, e.level >= 3 ? '#ff2e4d' : '#ffb020', 2200); ZD.Audio.play('alert');
            if (e.level >= 3) ZD.UI.toast(ZD.REGIONS[e.r].name + ': <b>' + ZD.ALERT_NAMES[e.level] + '</b>', 'bad');
            break;
          case 'infraDown':
            ZD.Map.pingSite(e.r, e.key, '#fff36b'); ZD.Audio.play('infra');
            ZD.UI.toast(ZD.REGIONS[e.r].name + ': ' + ZD.INFRA_LABEL[e.key] + ' <b>collapsed</b>', 'warn');
            break;
          case 'end': ended = true; break;
        }
      }
      ZD.Map.tickUpdate(s);
      ZD.Map.invalidate();
      ZD.UI.update(s);
      ZD.UI.refreshLab();
      if (ended) {
        this.clearSave();
        track('game_end', { type: s.type, difficulty: s.diff, result: s.result.win ? 'win' : (s.result.why || 'lose'), day: s.day });
        var self = this;
        this.setSpeed(0);
        setTimeout(function () { if (self.state === s) ZD.UI.showEnd(s); }, 1200);
      } else if (s.day % 10 === 0) this.save();
    },

    // persistence ------------------------------------------------------------
    save: function () {
      if (!this.state || this.state.over) return;
      try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.state)); } catch (e) { /* quota */ }
    },
    loadSave: function () {
      try {
        var s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
        if (s && s.v === 2 && s.regions && s.regions.length === ZD.REGIONS.length && !s.over) return s;
      } catch (e) { /* ignore */ }
      return null;
    },
    clearSave: function () { localStorage.removeItem(SAVE_KEY); },
    scores: function () { try { return JSON.parse(localStorage.getItem(SCORE_KEY) || '[]'); } catch (e) { return []; } },
    recordScore: function (score) {
      var s = this.state; if (!s || s._scored) return; s._scored = true;
      var list = this.scores();
      list.push({ name: s.name, type: s.type, diff: s.diff, win: s.result.win, day: s.day, score: score, at: Date.now() });
      list.sort(function (a, b) { return b.score - a.score; });
      localStorage.setItem(SCORE_KEY, JSON.stringify(list.slice(0, 10)));
    }
  };

  // ---------------------------------------------------------------------------
  function loop(now) {
    var dt = Math.min(250, now - (Game.last || now));
    Game.last = now;
    var s = Game.state;
    if (s && !s.over && Game.speed > 0 && Game.holds === 0) {
      Game.acc += dt;
      var ms = MS_PER_DAY[Game.speed], n = 0;
      while (Game.acc >= ms && n < 4 && !s.over) { Game.acc -= ms; Game.step(); n++; }
    }
    ZD.Map.frame(s, now);
    requestAnimationFrame(loop);
  }

  function onKey(e) {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    var s = Game.state;
    if (e.key === 'Escape') {
      if (ZD.UI.topModalClose()) return;
      if (s && !s.over && ZD.Map.getSelected() >= 0) { ZD.UI.selectRegion(-1); return; }
      if (s && !s.over) ZD.UI.openMenu();
      return;
    }
    if (!s || s.over) return;
    var modalOpen = document.querySelector('#overlay .modal-back, #overlay .screen');
    if (e.key === 'e' || e.key === 'E' || e.key === 'l' || e.key === 'L') {
      if (ZD.UI.labOpen) ZD.UI.closeLab(); else if (!modalOpen && !ZD.UI.statsOpen) ZD.UI.openLab();
      e.preventDefault(); return;
    }
    if (modalOpen || ZD.UI.labOpen || ZD.UI.statsOpen) { if (e.key === 's' || e.key === 'S') { if (ZD.UI.statsOpen) ZD.UI.topModalClose(); } return; }
    if (e.key === ' ') { Game.togglePause(); e.preventDefault(); }
    else if (e.key === '1' || e.key === '2' || e.key === '3') Game.setSpeed(+e.key);
    else if (e.key === 's' || e.key === 'S') ZD.UI.openStats();
    else if (e.key === 'm' || e.key === 'M') ZD.UI.toggleSound();
    else if (e.key === '+' || e.key === '=') ZD.Map.zoomIn();
    else if (e.key === '-' || e.key === '_') ZD.Map.zoomOut();
    else if (e.key === '0') ZD.Map.resetView();
  }

  function boot() {
    ZD.Map.init(document.getElementById('map'));
    ZD.UI.init();
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', function () { ZD.Audio.unlock(); }, { once: true });
    window.addEventListener('pagehide', function () { Game.save(); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) Game.save(); });
    ZD.UI.showTitle();
    requestAnimationFrame(loop);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})(window.ZD);
