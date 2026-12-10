/* 0 DAY — UI: screens, HUD, lab, stats, popups, ticker */
(function (ZD) {
  'use strict';
  var R = ZD.REGIONS, N = R.length, esc = ZD.esc;
  var $ = function (id) { return document.getElementById(id); };
  var overlay, el = {};
  var G = function () { return ZD.Game; };

  // ---------------------------------------------------------------------------
  // helpers
  function fmtDev(m) {
    if (m >= 1000) return (m / 1000).toFixed(m >= 10000 ? 1 : 2) + 'B';
    if (m >= 1) return m.toFixed(m >= 100 ? 0 : 1) + 'M';
    if (m >= 0.001) return (m * 1000).toFixed(0) + 'K';
    if (m > 0) return String(Math.max(1, Math.round(m * 1e6)));
    return '0';
  }
  function pct(x, d) { return (x * 100).toFixed(d == null ? 1 : d) + '%'; }
  var BASE_DATE = Date.UTC(2027, 0, 1);
  var MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  function dateStr(day) {
    var d = new Date(BASE_DATE + day * 86400000);
    return ('0' + d.getUTCDate()).slice(-2) + ' ' + MONTHS[d.getUTCMonth()] + ' ' + d.getUTCFullYear();
  }
  function pips(v, n) { var s = ''; for (var i = 0; i < 5; i++) s += i < n ? '▮' : '▯'; return s; }
  function rating(v) { return pips(0, Math.max(1, Math.round(v * 5))); }
  function h(html) { var d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; }
  function clearOverlay() {
    overlay.innerHTML = '';
    labEl = null; statsEl = null; popQ = []; popOpen = false; // their DOM is gone; reset so they can reopen
  }
  function sfx(n) { ZD.Audio.play(n); }

  ZD.fmtDev = fmtDev;

  // ---------------------------------------------------------------------------
  // Ticker
  var tq = [], tAnim = null;
  function news(text, hot) {
    var item = { text: text, hot: !!hot };
    if (hot) { var idx = 0; while (idx < tq.length && tq[idx].hot) idx++; tq.splice(idx, 0, item); }
    else tq.push(item);
    if (tq.length > 10) tq.splice(10);
    if (!tAnim) nextTicker();
  }
  function nextTicker() {
    var item = tq.shift() || { text: ZD.NEWS.filler[Math.floor(Math.random() * ZD.NEWS.filler.length)], hot: false };
    var t = el.tickerText, track = el.tickerTrack;
    t.textContent = (item.hot ? '▲ ' : '') + item.text;
    t.classList.toggle('hot', item.hot);
    var tw = track.clientWidth || 600, w = t.scrollWidth || 400;
    var speed = tq.length > 3 ? 150 : 95;
    tAnim = t.animate([{ transform: 'translate(' + tw + 'px,-50%)' }, { transform: 'translate(' + (-w) + 'px,-50%)' }],
      { duration: (tw + w) / speed * 1000, easing: 'linear' });
    tAnim.onfinish = function () { tAnim = null; nextTicker(); };
  }

  // ---------------------------------------------------------------------------
  // Toasts & floaters
  function toast(text, kind) {
    var t = h('<div class="toast ' + (kind || '') + '">' + text + '</div>');
    el.toasts.appendChild(t);
    setTimeout(function () { t.remove(); }, 3100);
    while (el.toasts.children.length > 4) el.toasts.firstChild.remove();
  }
  function floater(x, y, text, color) {
    var f = h('<div class="floater" style="left:' + x + 'px;top:' + y + 'px;color:' + color + '">' + text + '</div>');
    document.getElementById('app').appendChild(f);
    setTimeout(function () { f.remove(); }, 1000);
  }

  // ---------------------------------------------------------------------------
  // Modal helpers
  function modal(opts) {
    var back = h('<div class="modal-back"><div class="modal ' + (opts.kind || '') + '"><div class="glitchbar"></div>' +
      '<h2>' + opts.title + '</h2><div class="body">' + opts.body + '</div><div class="actions"></div></div></div>');
    var act = back.querySelector('.actions');
    (opts.buttons || [{ label: 'CONTINUE', primary: true }]).forEach(function (b) {
      var btn = h('<button class="btn ' + (b.primary ? 'primary' : '') + (b.danger ? ' danger' : '') + '">' + b.label + '</button>');
      btn.onclick = function () { sfx('click'); close(); if (b.fn) b.fn(); };
      act.appendChild(btn);
    });
    function close() { back.remove(); if (opts.hold) G().release(); if (opts.onClose) opts.onClose(); }
    if (opts.hold) G().hold();
    overlay.appendChild(back);
    var first = act.querySelector('.btn.primary') || act.querySelector('.btn');
    if (first) setTimeout(function () { first.focus(); }, 30);
    back._close = close;
    return back;
  }
  function topModalClose() {
    var m = overlay.querySelectorAll('.modal-back, .lab, .stats');
    if (!m.length) return false;
    var last = m[m.length - 1];
    if (last._close) last._close(); else last.remove();
    return true;
  }

  // Popup queue (game events that pause)
  var popQ = [], popOpen = false;
  function popup(p) { popQ.push(p); if (!popOpen) nextPopup(); }
  function nextPopup() {
    var p = popQ.shift();
    if (!p) { popOpen = false; return; }
    popOpen = true;
    sfx(p.id === 'deployed' || p.id === 'killswitch' ? 'big' : 'alert');
    modal({ title: p.title, body: p.body, kind: (p.id === 'mutation' ? 'warn' : 'bad'), hold: true,
      buttons: [{ label: 'CONTINUE', primary: true }], onClose: function () { setTimeout(nextPopup, 120); } });
  }

  // ---------------------------------------------------------------------------
  // SCREENS
  function showTitle() {
    clearOverlay();
    el.hud.classList.add('hidden');
    ZD.Map.setInsets({ top: 20, bottom: 20 });
    var hasSave = !!ZD.Game.loadSave();
    var scr = h('<section class="screen clear"><div class="title-wrap">' +
      '<div class="logo" data-text="0DAY">0<span class="d">DAY</span></div>' +
      '<div class="tagline">A malware outbreak simulator</div>' +
      '<div class="subtag">design it · release it · watch the world reboot<span class="cursor"></span></div>' +
      '<div class="menu-col">' +
      (hasSave ? '<button class="btn primary" data-a="continue">▶ Continue infection</button>' : '') +
      '<button class="btn ' + (hasSave ? '' : 'primary') + '" data-a="new">New infection</button>' +
      '<button class="btn" data-a="how">How to play</button>' +
      '<button class="btn" data-a="scores">Hall of infamy</button>' +
      '</div>' +
      '<div class="title-foot">A WORK OF SATIRE. ALL MALWARE IS FICTIONAL. PLEASE UPDATE YOUR ROUTER.</div>' +
      '</div></section>');
    scr.addEventListener('click', function (e) {
      var a = e.target.closest('[data-a]'); if (!a) return;
      ZD.Audio.unlock(); sfx('click');
      var act = a.dataset.a;
      if (act === 'continue') ZD.Game.resume();
      if (act === 'new') showTypeSelect();
      if (act === 'how') showHowTo(showTitle);
      if (act === 'scores') showScores();
    });
    overlay.appendChild(scr);
  }

  var setup = { type: 'worm', diff: 'normal', name: '' };

  function showTypeSelect() {
    clearOverlay();
    var cards = ZD.TYPE_ORDER.map(function (id) {
      var T = ZD.TYPES[id];
      var stars = ''; for (var i = 1; i <= 3; i++) stars += i <= T.diff ? '★' : '<i>★</i>';
      return '<button class="tcard' + (setup.type === id ? ' sel' : '') + '" data-t="' + id + '" style="--tc:' + T.color + '">' +
        '<span class="stars" title="Complexity">' + stars + '</span>' +
        '<div class="tg">' + T.glyph + '</div><div class="tn">' + T.name.toUpperCase() + '</div>' +
        '<div class="tl">' + T.tagline + '</div><div class="goal">GOAL: ' + T.goal + '</div>' +
        '<ul>' + T.traits.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul></button>';
    }).join('');
    var scr = h('<section class="screen"><div class="select-wrap">' +
      '<div class="select-head"><h1>CHOOSE YOUR MALWARE</h1><span class="step">STEP 1 / 3</span></div>' +
      '<div class="types">' + cards + '</div>' +
      '<div class="select-foot"><button class="btn" data-a="back">← Back</button><button class="btn primary" data-a="next">Next →</button></div>' +
      '</div></section>');
    scr.addEventListener('click', function (e) {
      var c = e.target.closest('.tcard');
      if (c) {
        sfx('click'); setup.type = c.dataset.t;
        scr.querySelectorAll('.tcard').forEach(function (x) { x.classList.toggle('sel', x === c); });
        return;
      }
      var a = e.target.closest('[data-a]'); if (!a) return; sfx('click');
      if (a.dataset.a === 'back') showTitle();
      if (a.dataset.a === 'next') showSetup();
    });
    scr.addEventListener('dblclick', function (e) { if (e.target.closest('.tcard')) showSetup(); });
    overlay.appendChild(scr);
  }

  function randomName() {
    var a = ZD.NAME_A[Math.floor(Math.random() * ZD.NAME_A.length)], b = ZD.NAME_B[Math.floor(Math.random() * ZD.NAME_B.length)];
    return a + b;
  }

  function showSetup() {
    clearOverlay();
    if (!setup.name) setup.name = randomName();
    var T = ZD.TYPES[setup.type];
    var diffs = ['easy', 'normal', 'hard'].map(function (id) {
      var D = ZD.DIFFS[id];
      return '<button class="dcard' + (setup.diff === id ? ' sel' : '') + '" data-d="' + id + '"><div class="dn">' + D.name + '</div><div class="ds">' + D.sub.toUpperCase() + '</div><p>' + D.desc + '</p></button>';
    }).join('');
    var scr = h('<section class="screen"><div class="setup">' +
      '<div class="select-head"><h1>CONFIGURE BUILD</h1><span class="step">STEP 2 / 3</span></div>' +
      '<label class="field-label" for="nameIn">NAME YOUR ' + T.name.toUpperCase() + '</label>' +
      '<div class="name-row"><input id="nameIn" maxlength="22" autocomplete="off" spellcheck="false" value="' + esc(setup.name) + '"><button class="btn" data-a="rand" title="Random name">⟳</button></div>' +
      '<label class="field-label">DEFENDER DIFFICULTY</label><div class="diffs">' + diffs + '</div>' +
      '<div class="summary">&gt; build target: <b style="color:' + T.color + '">' + T.name + '</b><br>&gt; objective: ' + T.goal + '<br>&gt; next: choose a region to release patient zero</div>' +
      '<div class="select-foot"><button class="btn" data-a="back">← Back</button><button class="btn primary" data-a="go">Compile &amp; deploy →</button></div>' +
      '</div></section>');
    var input = scr.querySelector('#nameIn');
    input.addEventListener('input', function () { setup.name = input.value; sfx('type'); });
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); e.stopPropagation(); });
    function go() {
      setup.name = (input.value || '').trim() || randomName();
      sfx('click'); startDeploy();
    }
    scr.addEventListener('click', function (e) {
      var d = e.target.closest('.dcard');
      if (d) { sfx('click'); setup.diff = d.dataset.d; scr.querySelectorAll('.dcard').forEach(function (x) { x.classList.toggle('sel', x === d); }); return; }
      var a = e.target.closest('[data-a]'); if (!a) return;
      if (a.dataset.a === 'rand') { sfx('click'); setup.name = randomName(); input.value = setup.name; }
      if (a.dataset.a === 'back') { sfx('click'); showTypeSelect(); }
      if (a.dataset.a === 'go') go();
    });
    overlay.appendChild(scr);
    setTimeout(function () { input.focus(); input.select(); }, 50);
  }

  function startDeploy() {
    clearOverlay();
    ZD.Game.prepare({ type: setup.type, diff: setup.diff, name: setup.name });
    el.deployHint.className = 'panel';
    el.deployHint.innerHTML = '<div class="dh-title">SELECT PATIENT ZERO</div><div class="dh-sub">STEP 3 / 3 — click a region to release <b>' + esc(setup.name) + '</b>.<br>Poor, low-security regions spread fast at first. Rich ones are well connected.</div><button class="btn small" id="dhBack">← Back</button>';
    $('dhBack').onclick = function () { sfx('click'); el.deployHint.className = 'hidden'; ZD.Game.cancelPrepare(); showSetup(); };
    ZD.Map.setDeployMode(true);
  }
  function endDeploy() { el.deployHint.className = 'hidden'; ZD.Map.setDeployMode(false); }

  function showHowTo(back) {
    clearOverlay();
    var scr = h('<section class="screen"><div class="howto">' +
      '<h1>HOW TO PLAY</h1><p>You are the author of a brand-new piece of malware. Release it, evolve it, and complete your malware\'s objective before the world ships a patch.</p>' +
      '<h3>01 · RELEASE</h3><p>Choose a malware type, name it, and click a region to infect patient zero. Infections spread locally, over <b>land borders</b> and along <b>undersea fibre cables</b> (the faint arcs on the map).</p>' +
      '<h3>02 · EARN BITS</h3><div class="legend-grid">' +
      '<div><span class="pk red">+</span> Stolen data: BITS banked automatically</div>' +
      '<div><span class="pk orange">+</span> New region infected: bonus BITS, automatic</div>' +
      '<div><span class="pk blue">i</span> Blue intel: <b>click it</b> to steal research and slow the patch</div>' +
      '<div><span class="pk red" style="background:#4b4247"></span> Milestones, ransom, data and crypto mining pay out too</div></div>' +
      '<h3>03 · EVOLVE</h3><ul><li><b>Vectors</b> control how fast and how far it spreads. Some suit poor, mobile-first regions; others suit wealthy, high-tech ones.</li>' +
      '<li><b>Payloads</b> do the damage: ransom, data theft, bricking, and attacks on power, banks, telecom, hospitals, transport and water. They also make you <b>loud</b>.</li>' +
      '<li><b>Evasion</b> keeps you hidden, slows patch research and resists cleanup. Air-Gap Jumping unlocks the critical infrastructure (power and water).</li></ul>' +
      '<h3>04 · THE DEFENDERS</h3><ul><li><b>Detection</b> rises with noise and infection. Once you\'re spotted, researchers start building a patch.</li>' +
      '<li>Regions escalate: <span class="c-amber">Advisory → Emergency Patching → Cables Cut → Internet Shutdown</span>. Rich, secure regions react fastest.</li>' +
      '<li>When the patch deploys, infected devices are cleaned and healthy ones are immunised. Damaging <b>Finance</b>, <b>Power</b> and <b>Telecom</b> slows the defenders.</li>' +
      '<li>Beware the <b>kill switch</b> you forgot to remove. It\'s in the Evasion tree.</li></ul>' +
      '<h3>05 · INFRASTRUCTURE</h3><p>Hexagon markers on the map are power grids, banks, telecom hubs, hospitals, transport networks and water/industrial plants. They turn <span class="c-amber">amber</span> when degraded and <span class="c-red">red</span> when critical, pulse while under attack, and show an ✕ when collapsed. Use the <b>INFRA</b> buttons (bottom left of the map) to show one type or all of them. Hover a marker to see what its failure does.</p>' +
      '<h3>06 · CONTROLS</h3><p>Drag to pan · scroll, pinch or double-click to zoom · <kbd>+</kbd><kbd>−</kbd><kbd>0</kbd> zoom / reset · <kbd>Space</kbd> pause · <kbd>1</kbd><kbd>2</kbd><kbd>3</kbd> speed · <kbd>E</kbd> lab · <kbd>S</kbd> stats · <kbd>M</kbd> mute · <kbd>Esc</kbd> menu / close · click a region for details.</p>' +
      '<div class="select-foot"><span></span><button class="btn primary" data-a="back">Got it</button></div></div></section>');
    scr.querySelector('[data-a=back]').onclick = function () { sfx('click'); back(); };
    overlay.appendChild(scr);
  }

  function showScores() {
    clearOverlay();
    var list = ZD.Game.scores();
    var rows = list.length ? list.map(function (s, i) {
      return '<tr><td>' + (i + 1) + '</td><td>' + esc(s.name) + '</td><td>' + ZD.TYPES[s.type].name + '</td><td>' + ZD.DIFFS[s.diff].name + '</td><td class="' + (s.win ? 'bad' : 'ok') + '">' + (s.win ? 'WORLD OWNED' : 'PATCHED') + '</td><td class="num">' + s.day + '</td><td class="num" style="color:var(--yellow)">' + s.score + '</td></tr>';
    }).join('') : '<tr><td colspan="7" style="color:var(--muted);padding:20px 8px">No runs yet. The world is suspiciously safe.</td></tr>';
    var scr = h('<section class="screen"><div class="howto"><h1>HALL OF INFAMY</h1><p>Your top 10 outbreaks (stored on this device).</p>' +
      '<table class="rt"><thead><tr><th>#</th><th>NAME</th><th>TYPE</th><th>DIFFICULTY</th><th>RESULT</th><th class="num">DAYS</th><th class="num">SCORE</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<div class="select-foot"><span></span><button class="btn primary" data-a="back">Back</button></div></div></section>');
    scr.querySelector('[data-a=back]').onclick = function () { sfx('click'); showTitle(); };
    overlay.appendChild(scr);
  }

  // ---------------------------------------------------------------------------
  // Breaking news sidebar
  var CAT_LABEL = { outbreak: 'OUTBREAK', infra: 'INFRASTRUCTURE', gov: 'GOVERNMENT', patch: 'PATCH WATCH', cyber: 'CYBER DESK', markets: 'MARKETS', world: 'WORLD' };
  var newsKey = '';
  function renderNews(s, force) {
    var list = s.headlines || [];
    var key = list.length + ':' + (list[0] ? list[0].d + list[0].t : '');
    if (!force && key === newsKey) return;
    var isNew = newsKey !== '' && key !== newsKey && list.length > 0;
    newsKey = key;
    el.newsCount.textContent = list.length ? list.length + (list.length >= 40 ? '+' : '') + ' stories' : '';
    if (!list.length) { el.newsList.innerHTML = '<div class="news-empty">No major stories yet. The world is blissfully unaware.</div>'; return; }
    el.newsList.innerHTML = list.slice(0, 30).map(function (n, i) {
      return '<div class="nitem cat-' + n.c + (i === 0 ? ' lead' : '') + (i === 0 && isNew ? ' fresh' : '') + '"' + (n.r != null ? ' data-r="' + n.r + '" title="Show ' + esc(R[n.r].name) + '"' : '') + '>' +
        '<div class="nmeta"><span class="ntag">' + (CAT_LABEL[n.c] || 'WORLD') + (n.r != null ? ' · ' + esc(R[n.r].name.toUpperCase()) : '') + '</span><span>D' + n.d + ' · ' + dateStr(n.d).slice(0, 6) + '</span></div>' +
        '<div class="nt">' + esc(n.t) + '</div></div>';
    }).join('');
    if (isNew) {
      el.newsList.scrollTop = 0;
      el.newsHead.classList.remove('flash'); void el.newsHead.offsetWidth; el.newsHead.classList.add('flash');
    }
  }

  // ---------------------------------------------------------------------------
  // HUD
  function enterGame(s) {
    clearOverlay(); endDeploy();
    el.hud.classList.remove('hidden');
    newsKey = ''; targetArmed = false;
    ZD.Map.setInsets({ top: el.top.offsetHeight || 58, bottom: el.bottom.offsetHeight || 92 });
    var T = ZD.TYPES[s.type];
    el.strainGlyph.textContent = T.glyph;
    el.strainGlyph.style.color = T.color;
    el.strainName.textContent = s.name;
    el.strainType.textContent = T.name + ' · ' + ZD.DIFFS[s.diff].name;
    el.goalText.textContent = T.goal;
    el.btnTarget.classList.toggle('hidden', T.ability !== 'target');
    el.btnTarget.classList.remove('armed');
    selectRegion(-1);
    update(s, true);
    renderNews(s, true);
  }

  var lastPanelKey = '';
  function update(s, force) {
    if (!s) return;
    var tot = ZD.totals(s), D = tot.D;
    el.dayNum.textContent = 'DAY ' + ('00' + s.day).slice(-3);
    el.dateStr.textContent = dateStr(s.day);
    el.bitsNum.textContent = s.bits;
    var any = ZD.UPGRADES.some(function (u) { return ZD.canBuy(s, u.id); });
    el.btnLab.classList.toggle('can', any);
    el.segInf.style.width = (tot.I / D * 100) + '%';
    el.segOff.style.width = (tot.O / D * 100) + '%';
    el.segPat.style.width = (tot.P / D * 100) + '%';
    el.nInf.textContent = fmtDev(tot.I);
    el.nOff.textContent = fmtDev(tot.O);
    el.nPat.textContent = fmtDev(tot.P);
    el.nCln.textContent = fmtDev(Math.max(0, tot.S));

    var def = el.defense;
    if (!s.noticed) {
      def.className = 'defense';
      el.defLabel.textContent = 'DETECTION';
      el.defVal.textContent = Math.floor(s.heat / 8 * 100 > 100 ? 100 : s.heat / 8 * 100) + '%';
      el.defBar.style.width = Math.min(100, s.heat / 8 * 100) + '%';
      el.defSub.textContent = s.heat < 2 ? 'Nobody has noticed… yet.' : s.heat < 5 ? 'Some sysadmins are squinting at logs.' : 'Researchers are asking questions.';
    } else if (!s.deployed) {
      def.className = 'defense patch';
      var pp = s.patch / (s.patchReq || 100);
      el.defLabel.textContent = 'PATCH RESEARCH';
      el.defVal.textContent = pct(pp, 1);
      el.defBar.style.width = (pp * 100) + '%';
      var days = s.patchRate > 0 ? Math.ceil(((s.patchReq || 100) - s.patch) / s.patchRate) : '∞';
      el.defSub.textContent = 'CVE-2027-' + s.cve + ' · ETA ~' + days + ' days · heat ' + Math.floor(s.heat) + '%';
    } else {
      def.className = 'defense deployed';
      var pr = tot.P / D;
      el.defLabel.textContent = 'PATCH ROLLOUT';
      el.defVal.textContent = pct(pr, 1);
      el.defBar.style.width = (pr * 100) + '%';
      el.defSub.textContent = 'Devices immunised. Hurry!';
    }

    var g = ZD.goalProgress(s, tot);
    el.goalBar.style.width = Math.min(100, g.v * 100) + '%';
    el.goalLabel.textContent = g.label;
    el.goalBar.style.background = ZD.TYPES[s.type].color;
    el.goalBar.style.boxShadow = '0 0 10px ' + ZD.TYPES[s.type].color;

    // feed
    var feedKey = s.log.length + ':' + (s.log[0] ? s.log[0].d + s.log[0].t : '');
    if (force || feedKey !== el.feed._k) {
      el.feed._k = feedKey;
      el.feed.innerHTML = s.log.slice(0, 40).map(function (l) {
        return '<div class="ln ' + l.k + '"><span class="d">D' + l.d + '</span>' + esc(l.t) + '</div>';
      }).join('');
    }
    renderPanel(s);
    renderNews(s);
    ZD.Audio.tension(Math.min(1, s.heat / 100 + (s.deployed ? 0.4 : 0)));
  }

  function renderPanel(s) {
    var sel = ZD.Map.getSelected();
    var html;
    if (sel < 0) html = worldPanel(s);
    else html = regionPanel(s, sel);
    if (html !== lastPanelKey) { el.panelBody.innerHTML = html; lastPanelKey = html; }
  }

  function worldPanel(s) {
    var tot = ZD.totals(s);
    var reached = s.regions.filter(function (r) { return r.first !== null; }).length;
    var top = s.regions.map(function (r, i) { return { i: i, v: (r.I + r.O) / R[i].dev }; })
      .filter(function (x) { return x.v > 0; }).sort(function (a, b) { return b.v - a.v; }).slice(0, 7);
    var extra = '';
    if (s.ransom > 0 || s.type === 'ransomware') extra += '<span>Ransom collected</span><span style="color:var(--amber)">$' + s.ransom.toFixed(2) + 'B</span>';
    if (s.exfil > 0 || s.type === 'spyware') extra += '<span>Data exfiltrated</span><span style="color:var(--violet)">' + s.exfil.toFixed(1) + ' PB</span>';
    return '<div class="sec-head">WORLD STATUS</div>' +
      '<div class="kv"><span>Devices online</span><span>' + fmtDev(tot.D - tot.O) + '</span>' +
      '<span>Regions reached</span><span>' + reached + ' / ' + N + '</span>' +
      '<span>Infected</span><span style="color:var(--red)">' + pct(tot.I / tot.D, 2) + '</span>' +
      '<span>Heat</span><span style="color:var(--amber)">' + Math.floor(s.heat) + '%</span>' + extra + '</div>' +
      '<div class="sec-head" style="margin-top:12px">HOTSPOTS</div><div class="toplist">' +
      (top.length ? top.map(function (x) {
        return '<div class="tl" data-r="' + x.i + '"><span>' + esc(R[x.i].name) + '</span><div class="mini"><div style="width:' + (x.v * 100) + '%"></div></div><span>' + pct(x.v, 0) + '</span></div>';
      }).join('') : '<div style="color:var(--muted)">—</div>') + '</div>' +
      '<div style="margin-top:10px;color:var(--muted);font-size:10.5px">Click any region on the map for details.</div>';
  }

  function regionPanel(s, i) {
    var r = R[i], st = s.regions[i], D = r.dev;
    var S = Math.max(0, D - st.I - st.O - st.P);
    var infra = ZD.INFRA.map(function (k) {
      var v = st.infra[k], cls = v < 25 ? 'bad' : v < 60 ? 'warn' : '';
      return '<div class="infra-row"><span class="ic">' + ZD.INFRA_ICON[k] + '</span><div class="lbl"><small>' + ZD.INFRA_LABEL[k] + '</small><div class="bar"><div class="bar-fill ' + cls + '" style="width:' + v + '%"></div></div></div><span class="v">' + Math.round(v) + '%</span></div>';
    }).join('');
    var focusBtn = ZD.TYPES[s.type].ability === 'target'
      ? '<button class="btn small" data-focus="' + i + '" style="margin-top:12px;width:100%;border-color:var(--cyan);color:var(--cyan)">' + (s.focus === i ? '⌖ TARGETED · CLICK TO CLEAR' : '⌖ AIM BOTNET HERE') + '</button>' : '';
    return '<div class="rg-title"><div><div class="rg-name">' + esc(r.name) + '</div>' +
      '<div class="rg-sub">' + fmtDev(D) + ' devices</div></div><button class="rg-close" data-close="1" title="Close">×</button></div>' +
      '<span class="alert-badge l' + st.alert + '">' + ZD.ALERT_NAMES[st.alert] + '</span>' +
      '<div class="stack"><div style="width:' + (st.I / D * 100) + '%;background:var(--red)"></div><div style="width:' + (st.O / D * 100) + '%;background:var(--off)"></div><div style="width:' + (st.P / D * 100) + '%;background:var(--cyan)"></div></div>' +
      '<div class="kv"><span>Infected</span><span style="color:var(--red)">' + fmtDev(st.I) + ' · ' + pct(st.I / D) + '</span>' +
      '<span>Bricked</span><span>' + fmtDev(st.O) + '</span><span>Patched</span><span style="color:var(--cyan)">' + fmtDev(st.P) + '</span>' +
      '<span>Clean</span><span>' + fmtDev(S) + '</span>' +
      '<span>Security</span><span>' + rating(r.sec) + '</span><span>Tech level</span><span>' + rating(r.dig) + '</span>' +
      '<span>Mobile-first</span><span>' + rating(r.mob) + '</span>' +
      '<span>First infected</span><span>' + (st.first === null ? '—' : 'Day ' + st.first) + '</span></div>' +
      '<div class="sec-head" style="margin-top:12px">INFRASTRUCTURE</div><div class="infra">' + infra + '</div>' + focusBtn;
  }

  function selectRegion(i) {
    ZD.Map.setSelected(i);
    el.side.classList.toggle('open', i >= 0);
    lastPanelKey = '';
    if (G().state) renderPanel(G().state);
  }

  // ---------------------------------------------------------------------------
  // LAB
  var labTab = 'vec', labSel = null, labEl = null;
  var MAX_E = null;
  function maxE() {
    if (MAX_E) return MAX_E;
    var fake = { type: 'worm', order: ZD.UPGRADES.map(function (u) { return u.id; }) };
    MAX_E = ZD.effects(fake);
    return MAX_E;
  }
  function meters(E) {
    var M = maxE();
    var spread = (E.inf + E.cable * 0.6 + E.land * 0.5 + E.global * 0.6 + (E.aff.digital + E.aff.lowsec + E.aff.mobile + E.aff.wealth) * 0.3);
    var spreadMax = (M.inf + M.cable * 0.6 + M.land * 0.5 + M.global * 0.6 + (M.aff.digital + M.aff.lowsec + M.aff.mobile + M.aff.wealth) * 0.3);
    var infraSum = function (x) { var s = 0; ZD.INFRA.forEach(function (k) { s += x.infra[k]; }); return s; };
    var dmg = E.dmg * 20 + infraSum(E) * 0.4 + E.ddos * 0.5;
    var dmgMax = M.dmg * 20 + infraSum(M) * 0.4 + M.ddos * 0.5;
    return { spread: Math.min(1, spread / spreadMax), noise: Math.min(1, E.heat / (M.heat * 0.7)), damage: Math.min(1, dmg / dmgMax) };
  }

  var FX = [
    ['inf', 'Infectivity', 0.15], ['cable', 'Spread via fibre cables', 0.2], ['land', 'Spread over borders', 0.2], ['global', 'Supply-chain jumps (any region)', 0.2],
    ['aff.digital', 'Bonus in high-tech regions', 0.12], ['aff.lowsec', 'Bonus in low-security regions', 0.12], ['aff.mobile', 'Bonus in mobile-first regions', 0.12], ['aff.wealth', 'Bonus in wealthy regions', 0.12],
    ['sec', 'Bypasses security', 0.03], ['research', 'Slows patch research', 0.04], ['clean', 'Resists cleanup', 0.06], ['heatMul', 'Reduces noise', 0.04],
    ['ransom', 'Ransom income', 0.3], ['exfil', 'Data exfiltration', 0.4], ['mine', 'Mines BITS over time', 0.3], ['ddos', 'Botnet DDoS power', 0.2], ['airgap', 'Reaches air-gapped systems', 0.2],
    ['dmg', 'Bricks infected devices', 0.008, 'dmg'],
    ['infra.power', 'Attacks Power Grid', 0.3, 'dmg'], ['infra.finance', 'Attacks Banks & Finance', 0.3, 'dmg'], ['infra.telecom', 'Attacks Telecom', 0.2, 'dmg'],
    ['infra.health', 'Attacks Hospitals', 0.3, 'dmg'], ['infra.transport', 'Attacks Transport', 0.3, 'dmg'], ['infra.water', 'Attacks Water & Industry', 0.3, 'dmg'],
    ['heat', 'Noise (visibility)', 0.8, 'neg']
  ];
  function fxGet(fx, path) { var p = path.split('.'); return p.length > 1 ? (fx[p[0]] || {})[p[1]] : fx[p[0]]; }
  function fxLines(u) {
    var out = FX.map(function (f) {
      var v = fxGet(u.fx, f[0]);
      if (!v) return '';
      var n = Math.min(5, Math.max(1, Math.ceil(v / f[2])));
      return '<div class="' + (f[3] || '') + '"><span>' + f[1] + '</span><span>' + pips(0, n) + '</span></div>';
    }).join('');
    if (u.fx.killswitch) out += '<div><span>Removes the kill switch</span><span>✓</span></div>';
    if (u.fx.lockMut) out += '<div><span>Stops random mutations</span><span>✓</span></div>';
    if ((u.fx.infra && (u.fx.infra.power || u.fx.infra.water))) out += '<div class="neg"><span>Needs Air-Gap Jumping for full effect</span><span>!</span></div>';
    return out;
  }

  function openLab() {
    var s = G().state; if (!s || s.over) return;
    if (labEl) return;
    G().hold();
    sfx('click');
    labEl = h('<div class="lab" role="dialog" aria-label="Lab"></div>');
    labEl._close = closeLab;
    overlay.appendChild(labEl);
    renderLab();
  }
  function closeLab() { if (!labEl) return; labEl.remove(); labEl = null; G().release(); update(G().state, true); }

  function renderLab() {
    var s = G().state; if (!labEl || !s) return;
    var E = ZD.effects(s), m = meters(E);
    var tabs = ZD.TREES.map(function (t) {
      var owned = ZD.UPGRADES.filter(function (u) { return u.tree === t.id && s.owned[u.id]; }).length;
      var total = ZD.UPGRADES.filter(function (u) { return u.tree === t.id; }).length;
      return '<button class="tab' + (labTab === t.id ? ' on' : '') + '" data-tab="' + t.id + '">' + t.name + ' <span style="opacity:.6">' + owned + '/' + total + '</span><small>' + t.sub + '</small></button>';
    }).join('');
    var ups = ZD.UPGRADES.filter(function (u) { return u.tree === labTab; });
    var maxC = 0, maxR = 0;
    ups.forEach(function (u) { maxC = Math.max(maxC, u.pos[0]); maxR = Math.max(maxR, u.pos[1]); });
    var narrow = window.innerWidth <= 860;
    var availW = window.innerWidth - (narrow ? 0 : 28 + 340) - 60, availH = window.innerHeight - (narrow ? window.innerHeight * 0.42 : 28) - 200;
    var CW = Math.max(104, Math.min(220, (availW - 74) / Math.max(1, maxC)));
    var RH = Math.max(92, Math.min(124, (availH - 74) / Math.max(1, maxR)));
    var w = (maxC + 1) * CW, hgt = (maxR + 1) * RH;
    var lines = '';
    ups.forEach(function (u) {
      (u.req || []).forEach(function (rid) {
        var r = ZD.UP[rid]; if (!r || r.tree !== labTab) return;
        var x1 = r.pos[0] * CW + 37, y1 = r.pos[1] * RH + 37, x2 = u.pos[0] * CW + 37, y2 = u.pos[1] * RH + 37;
        var on = s.owned[rid], both = on && s.owned[u.id];
        var mx = (x1 + x2) / 2;
        lines += '<path d="M' + x1 + ' ' + y1 + ' C' + mx + ' ' + y1 + ' ' + mx + ' ' + y2 + ' ' + x2 + ' ' + y2 + '" fill="none" stroke="' + (both ? '#ff2e4d' : on ? '#39ff88' : '#1f4a3c') + '" stroke-width="' + (both ? 2.5 : 1.5) + '"' + (on ? '' : ' stroke-dasharray="4 4"') + ' opacity="' + (on ? 0.9 : 0.6) + '"/>';
      });
    });
    var nodes = ups.map(function (u) {
      var owned = s.owned[u.id], avail = !owned && ZD.reqMet(s, u.id), afford = avail && ZD.canBuy(s, u.id);
      var cls = owned ? 'owned' : afford ? 'afford avail' : avail ? 'avail' : 'locked';
      if (labSel === u.id) cls += ' sel';
      var cost = owned ? 'OWNED' : ZD.cost(s, u.id) + ' ¤';
      var cross = (u.req || []).filter(function (rid) { return ZD.UP[rid].tree !== labTab; });
      return '<button class="node ' + cls + '" data-u="' + u.id + '" style="left:' + (u.pos[0] * CW) + 'px;top:' + (u.pos[1] * RH) + 'px" title="' + esc(u.name) + '">' +
        '<span class="hex"></span><span class="g">' + u.glyph + '</span><span class="c">' + cost + (cross.length ? ' ⇆' : '') + '</span></button>';
    }).join('');

    labEl.innerHTML =
      '<div class="lab-top"><h2>LAB</h2><span class="nm">// ' + esc(s.name) + '.' + ZD.TYPES[s.type].name.toLowerCase() + ' · build ' + s.order.length + '</span><span class="spacer"></span>' +
      '<div class="lab-bitsbox"><b>' + s.bits + '</b>BITS</div><button class="lab-close" title="Close (Esc)">✕</button></div>' +
      '<div class="lab-meters"><div class="tabs">' + tabs + '</div>' +
      '<div class="meter spread"><div class="mh"><span>SPREAD</span><span>' + Math.round(m.spread * 100) + '</span></div><div class="bar"><div class="bar-fill" style="width:' + m.spread * 100 + '%"></div></div></div>' +
      '<div class="meter noise"><div class="mh"><span>NOISE</span><span>' + Math.round(m.noise * 100) + '</span></div><div class="bar"><div class="bar-fill" style="width:' + m.noise * 100 + '%"></div></div></div>' +
      '<div class="meter damage"><div class="mh"><span>DAMAGE</span><span>' + Math.round(m.damage * 100) + '</span></div><div class="bar"><div class="bar-fill" style="width:' + m.damage * 100 + '%"></div></div></div></div>' +
      '<div class="lab-body"><div class="tree-wrap"><div class="tree" style="width:' + w + 'px;height:' + (hgt + 10) + 'px"><svg width="' + w + '" height="' + hgt + '">' + lines + '</svg>' + nodes + '</div></div>' +
      '<div class="detail">' + detailHtml(s) + '</div></div>';

    labEl.querySelector('.lab-close').onclick = function () { sfx('click'); closeLab(); };
    labEl.querySelectorAll('.tab').forEach(function (t) { t.onclick = function () { sfx('click'); labTab = t.dataset.tab; labSel = null; renderLab(); }; });
    labEl.querySelectorAll('.node').forEach(function (n) {
      n.onclick = function () { sfx('hover'); labSel = n.dataset.u; renderLab(); };
      n.ondblclick = function () { tryBuy(n.dataset.u); };
    });
    var bb = labEl.querySelector('[data-buy]'); if (bb) bb.onclick = function () { tryBuy(bb.dataset.buy); };
    var ub = labEl.querySelector('[data-un]'); if (ub) ub.onclick = function () {
      if (ZD.uninstall(s, ub.dataset.un)) { sfx('deny'); renderLab(); update(s, true); }
    };
  }
  function tryBuy(id) {
    var s = G().state;
    if (ZD.buy(s, id)) {
      sfx('evolve'); toast('Evolved <b>' + esc(ZD.UP[id].name) + '</b>');
      labSel = id; renderLab(); update(s, true); ZD.Game.save();
    } else sfx('deny');
  }
  function detailHtml(s) {
    if (!labSel) {
      var T = ZD.TYPES[s.type];
      return '<div class="dg" style="color:' + T.color + '">' + T.glyph + '</div><h3>' + esc(s.name) + '</h3><div class="st">' + T.name.toUpperCase() + ' · ' + ZD.DIFFS[s.diff].name.toUpperCase() + '</div>' +
        '<div class="ds">' + T.goal + '</div><div class="empty">Select a node to inspect it. Double-click to evolve.<br><br>' +
        '<span class="c-green">■</span> available &nbsp; <span class="c-red">■</span> evolved &nbsp; <span style="color:#3f6b57">■</span> locked<br>⇆ = requires an upgrade from another tree.<br><br>Each evolution raises the cost of future ones slightly and adds work to the patch.</div>';
    }
    var u = ZD.UP[labSel], owned = s.owned[u.id], avail = ZD.reqMet(s, u.id);
    var status = owned ? '<div class="st owned">EVOLVED</div>' : avail ? '<div class="st avail">AVAILABLE</div>' : '<div class="st">LOCKED</div>';
    var req = u.req ? '<div class="req">Requires any of: ' + u.req.map(function (r) {
      return '<span style="color:' + (s.owned[r] ? 'var(--green)' : 'var(--muted)') + '">' + esc(ZD.UP[r].name) + '</span>';
    }).join(', ') + '</div>' : '';
    var act = '';
    if (!owned) {
      var c = ZD.cost(s, u.id), can = ZD.canBuy(s, u.id);
      act = '<button class="btn primary" data-buy="' + u.id + '"' + (can ? '' : ' disabled') + '>EVOLVE · ' + c + ' BITS</button>' +
        (!avail ? '<div class="req">Unlock a prerequisite first.</div>' : s.bits < c ? '<div class="req">Need ' + (c - s.bits) + ' more BITS.</div>' : '');
    } else if (u.tree === 'pay') {
      var cu = ZD.canUninstall(s, u.id);
      act = '<button class="btn danger" data-un="' + u.id + '"' + (cu ? '' : ' disabled') + '>UNINSTALL · ' + ZD.UNINSTALL_COST + ' BITS</button>' +
        (cu ? '<div class="req">Removing loud payloads lowers your noise.</div>' : '<div class="req">Can\'t uninstall: it\'s a starting trait, other payloads depend on it, or you\'re short of BITS.</div>');
    }
    return '<div class="dg' + (owned ? ' owned' : '') + '">' + u.glyph + '</div><h3>' + esc(u.name) + '</h3>' + status +
      '<div class="ds">' + esc(u.desc) + '</div><div class="fx">' + fxLines(u) + '</div>' + req + '<div class="act">' + act + '</div>';
  }

  // ---------------------------------------------------------------------------
  // STATS
  var statsEl = null, statsSort = 'inf';
  function openStats() {
    var s = G().state; if (!s || statsEl) return;
    G().hold(); sfx('click');
    statsEl = h('<div class="stats" role="dialog" aria-label="World statistics"></div>');
    statsEl._close = function () { statsEl.remove(); statsEl = null; G().release(); };
    overlay.appendChild(statsEl);
    renderStats();
  }
  function renderStats() {
    var s = G().state;
    var rows = s.regions.map(function (st, i) {
      var D = R[i].dev, avg = 0; ZD.INFRA.forEach(function (k) { avg += st.infra[k]; }); avg /= 6;
      return { i: i, name: R[i].name, dev: D, inf: st.I / D, off: st.O / D, pat: st.P / D, alert: st.alert, infra: avg, sec: R[i].sec };
    });
    rows.sort(function (a, b) { return statsSort === 'name' ? a.name.localeCompare(b.name) : (b[statsSort] - a[statsSort]); });
    var th = function (k, l, num) { return '<th data-s="' + k + '"' + (num ? ' class="num"' : '') + '>' + l + (statsSort === k ? ' ▾' : '') + '</th>'; };
    statsEl.innerHTML = '<div class="lab-top"><h2>WORLD STATS</h2><span class="nm">// day ' + s.day + '</span><span class="spacer"></span><button class="lab-close" title="Close (Esc)">✕</button></div>' +
      '<div class="chart-box"><canvas id="chart"></canvas><div class="chart-legend"><span><i class="dot d-inf"></i>Infected</span><span><i class="dot d-off"></i>Bricked</span><span><i class="dot d-pat"></i>Patched</span><span><i class="dot" style="background:var(--yellow)"></i>Patch research</span></div></div>' +
      '<div class="table-wrap"><table class="rt"><thead><tr>' + th('name', 'REGION') + th('dev', 'DEVICES', 1) + th('sec', 'SECURITY', 1) + th('inf', 'INFECTED', 1) + th('off', 'BRICKED', 1) + th('pat', 'PATCHED', 1) + th('infra', 'INFRA', 1) + th('alert', 'STATUS') + '</tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr data-r="' + r.i + '" style="cursor:pointer"><td>' + esc(r.name) + '</td><td class="num">' + fmtDev(r.dev) + '</td><td class="num">' + rating(r.sec) + '</td><td class="num bad">' + pct(r.inf) + '</td><td class="num">' + pct(r.off) + '</td><td class="num" style="color:var(--cyan)">' + pct(r.pat) + '</td><td class="num ' + (r.infra < 30 ? 'bad' : r.infra < 70 ? 'warn' : 'ok') + '">' + Math.round(r.infra) + '%</td><td class="' + (r.alert >= 3 ? 'bad' : r.alert ? 'warn' : 'ok') + '">' + ZD.ALERT_NAMES[r.alert] + '</td></tr>';
      }).join('') + '</tbody></table></div>';
    statsEl.querySelector('.lab-close').onclick = function () { sfx('click'); statsEl._close(); };
    statsEl.querySelectorAll('th').forEach(function (t) { t.onclick = function () { statsSort = t.dataset.s; renderStats(); }; });
    statsEl.querySelectorAll('tr[data-r]').forEach(function (tr) { tr.onclick = function () { statsEl._close(); selectRegion(+tr.dataset.r); }; });
    drawChart(statsEl.querySelector('#chart'), s);
  }
  function drawChart(cv, s) {
    var dpr = Math.min(2, window.devicePixelRatio || 1), w = cv.clientWidth, hh = cv.clientHeight;
    cv.width = w * dpr; cv.height = hh * dpr;
    var c = cv.getContext('2d'); c.scale(dpr, dpr);
    var pad = { l: 40, r: 10, t: 10, b: 22 }, gw = w - pad.l - pad.r, gh = hh - pad.t - pad.b;
    c.font = '10px ' + getComputedStyle(document.body).fontFamily; c.fillStyle = '#5f8d78';
    c.strokeStyle = 'rgba(57,255,136,0.08)';
    for (var y = 0; y <= 4; y++) {
      var yy = pad.t + gh * (1 - y / 4);
      c.beginPath(); c.moveTo(pad.l, yy); c.lineTo(pad.l + gw, yy); c.stroke();
      c.fillText(y * 25 + '%', 4, yy + 3);
    }
    var H = s.history; if (H.length < 2) return;
    var d0 = H[0][0], d1 = H[H.length - 1][0];
    c.fillText('Day ' + d0, pad.l, hh - 6); c.textAlign = 'right'; c.fillText('Day ' + d1, pad.l + gw, hh - 6); c.textAlign = 'left';
    function line(idx, color, dash) {
      c.strokeStyle = color; c.lineWidth = 2; c.setLineDash(dash || []);
      c.beginPath();
      H.forEach(function (p, k) {
        var x = pad.l + (p[0] - d0) / Math.max(1, d1 - d0) * gw, yv = pad.t + gh * (1 - Math.min(1, p[idx]));
        if (k === 0) c.moveTo(x, yv); else c.lineTo(x, yv);
      });
      c.stroke(); c.setLineDash([]);
    }
    line(2, '#7a6d73'); line(3, '#34d6ff'); line(4, '#fff36b', [4, 4]); line(1, '#ff2e4d');
  }

  // ---------------------------------------------------------------------------
  // MENU & END
  function openMenu() {
    var s = G().state;
    modal({ title: 'PAUSED', hold: true, body: '<p>Day ' + s.day + ' · ' + esc(s.name) + '</p>', buttons: [
      { label: 'Resume', primary: true },
      { label: 'How to play', fn: function () { G().hold(); showHowTo(function () { clearOverlay(); G().release(); }); } },
      { label: (ZD.Audio.muted ? 'Unmute' : 'Mute') + ' sound', fn: function () { toggleSound(); } },
      { label: 'Save & quit', fn: function () { ZD.Game.save(); ZD.Game.quit(); } },
      { label: 'Abandon run', danger: true, fn: function () {
        modal({ title: 'ABANDON?', kind: 'bad', hold: true, body: '<p>This deletes the current save.</p>', buttons: [
          { label: 'Cancel' }, { label: 'Abandon', danger: true, fn: function () { ZD.Game.clearSave(); ZD.Game.quit(); } }] });
      } }
    ] });
  }

  function toggleSound() {
    var m = ZD.Audio.toggle();
    el.btnSound.classList.toggle('off', m);
    toast(m ? 'Sound off' : 'Sound on');
  }

  var END_LINES = {
    worm: ['WORLD.EXE HAS STOPPED RESPONDING', 'Nine in ten vulnerable devices on Earth now answer to {n}. The rest are mostly calculators.'],
    ransomware: ['PAYMENT RECEIVED', '{n} extorted ${x}B. Somewhere a CFO is explaining to the board what "Bitcoin" is.'],
    botnet: ['THE INTERNET IS DOWN', '{n} DDoSed every telecom network into silence. People are writing letters again.'],
    wiper: ['NO SIGNAL', '{n} turned {x} of the world\'s devices into paperweights. Typewriter stocks are up 9,000%.'],
    spyware: ['WE KNOW EVERYTHING', '{n} exfiltrated {x} PB. Mostly memes, but also everyone\'s passwords.'],
    blackout: ['LIGHTS OUT', '{n} took every power grid on Earth offline. The stars have never looked better.']
  };
  function showEnd(s) {
    clearOverlay(); el.toasts.innerHTML = '';
    var win = s.result.win, tot = ZD.totals(s), T = ZD.TYPES[s.type];
    var score = ZD.score(s);
    ZD.Game.recordScore(score);
    var x = s.type === 'ransomware' ? s.ransom.toFixed(1) : s.type === 'spyware' ? Math.floor(s.exfil) : pct(tot.O / tot.D, 0);
    var title, sub;
    if (win) { title = END_LINES[s.type][0]; sub = END_LINES[s.type][1].replace('{n}', '<b>' + esc(s.name) + '</b>').replace('{x}', x); }
    else {
      var why = s.result.why;
      title = why === 'patched' || why === 'immune' ? 'PATCHED.' : why === 'burnout' ? 'BURNED OUT.' : 'ERADICATED.';
      sub = why === 'burnout'
        ? 'You bricked over 10% of the world\'s devices. Bricked machines can\'t host <b>' + esc(s.name) + '</b>, so it can never reach its target. A worm needs hosts. Go easy on the destructive payloads.'
        : why === 'immune'
        ? 'Over 15% of the world\'s devices are patched and can never be bricked. <b>' + esc(s.name) + '</b> can\'t finish the job.'
        : why === 'patched'
        ? 'The world installed the update. For once, people actually clicked <b>Restart Now</b>.<br>' + esc(s.name) + ' is now a footnote in a security conference talk.'
        : 'Every copy of <b>' + esc(s.name) + '</b> was cleaned up. Antivirus vendors will be quoting this case study for years.';
    }
    var reached = s.regions.filter(function (r) { return r.first !== null; }).length;
    var scr = h('<section class="screen"><div class="end-wrap">' +
      '<h1 class="end-title ' + (win ? 'win' : 'lose') + '">' + title + '</h1><div class="end-sub">' + sub + '</div>' +
      '<div class="end-grid"><div><small>DAYS</small><b>' + s.day + '</b></div><div><small>PEAK INFECTED</small><b>' + pct(s.peakInf, 1) + '</b></div><div><small>REGIONS REACHED</small><b>' + reached + '/' + N + '</b></div>' +
      '<div><small>BRICKED</small><b>' + fmtDev(tot.O) + '</b></div><div><small>RANSOM / DATA</small><b>$' + s.ransom.toFixed(1) + 'B · ' + Math.floor(s.exfil) + 'PB</b></div><div><small>DETECTED</small><b>' + (s.noticed ? 'Day ' + s.noticeDay : 'NEVER') + '</b></div></div>' +
      '<div class="score">SCORE<b>' + score.toLocaleString() + '</b></div>' +
      '<div class="menu-col" style="flex-direction:row;justify-content:center;flex-wrap:wrap"><button class="btn primary" data-a="again">Play again</button><button class="btn" data-a="stats">View stats</button><button class="btn" data-a="title">Title screen</button></div>' +
      '</div></section>');
    scr.addEventListener('click', function (e) {
      var a = e.target.closest('[data-a]'); if (!a) return; sfx('click');
      if (a.dataset.a === 'again') { ZD.Game.state = null; ZD.Map.setSelected(-1); ZD.Map.resetView(); el.hud.classList.add('hidden'); showTypeSelect(); }
      if (a.dataset.a === 'title') ZD.Game.quit();
      if (a.dataset.a === 'stats') { scr.style.display = 'none'; openStatsEnd(scr); }
    });
    overlay.appendChild(scr);
    sfx(win ? 'win' : 'lose');
  }
  function openStatsEnd(scr) {
    statsEl = h('<div class="stats"></div>');
    statsEl._close = function () { statsEl.remove(); statsEl = null; scr.style.display = ''; };
    overlay.appendChild(statsEl);
    renderStats();
  }

  // ---------------------------------------------------------------------------
  // Map interactions
  var targetArmed = false;
  function bindMap(cv) {
    cv.addEventListener('mousemove', function (e) {
      if (e.buttons) { el.tooltip.classList.add('hidden'); return; }
      var r = ZD.Map.regionAt(e.offsetX, e.offsetY);
      ZD.Map.setHover(r);
      var s = G().state;
      var pk = s && ZD.Map.packetAt(e.offsetX, e.offsetY);
      var site = s && !pk && ZD.Map.siteAt(e.offsetX, e.offsetY);
      cv.style.cursor = pk ? 'pointer' : r >= 0 ? 'pointer' : 'grab';
      if (pk) showPacketTip(e.clientX, e.clientY);
      else if (site) showSiteTip(site, e.clientX, e.clientY);
      else showTooltip(r, e.clientX, e.clientY);
    });
    cv.addEventListener('mouseleave', function () { ZD.Map.setHover(-1); el.tooltip.classList.add('hidden'); });
    cv.addEventListener('click', function (e) {
      ZD.Audio.unlock();
      if (ZD.Map.consumeDrag()) return;
      var s = G().state;
      if (G().preparing) {
        var r0 = ZD.Map.regionAt(e.offsetX, e.offsetY);
        if (r0 >= 0) { endDeploy(); el.tooltip.classList.add('hidden'); G().launch(r0); }
        return;
      }
      if (!s) return;
      var pid = ZD.Map.packetAt(e.offsetX, e.offsetY);
      if (pid != null) {
        var p = ZD.collect(s, pid);
        ZD.Map.noteInteract();
        ZD.Map.dropPacket(pid);
        if (p) {
          sfx('intel');
          floater(e.clientX, e.clientY - 20, 'INTEL STOLEN · PATCH −1.5% · +1 BIT', '#34d6ff');
          bitsBump();
          update(s);
        }
        return;
      }
      var r = ZD.Map.regionAt(e.offsetX, e.offsetY);
      if (targetArmed && r >= 0) { setFocus(r); return; }
      if (r === ZD.Map.getSelected()) return;
      sfx('click');
      selectRegion(r);
    });
    // touch: tap = click (handled by click), plus no hover
  }
  function setFocus(r) {
    var s = G().state;
    s.focus = s.focus === r ? null : r;
    targetArmed = false; el.btnTarget.classList.remove('armed');
    sfx('alert');
    toast(s.focus == null ? 'Botnet target cleared' : 'Botnet aimed at <b>' + esc(R[r].name) + '</b> (×3 telecom damage)', 'warn');
    if (s.focus != null) ZD.Map.ping(r, '#34d6ff');
    lastPanelKey = ''; renderPanel(s);
  }
  var SITE_FX = {
    power: 'Outage darkens the region and slows spread and research',
    finance: 'Collapse cuts patch-research funding',
    telecom: 'Outage slows patch rollout and cross-border spread',
    health: 'Attacks enrage governments: faster escalation',
    transport: 'Outage slows travel-borne spread and the economy',
    water: 'Damage disrupts research labs and industry'
  };
  function placeTip(t, x, y) {
    t.classList.remove('hidden');
    var tw = t.offsetWidth, th = t.offsetHeight, px = x + 16, py = y + 16;
    if (px + tw > window.innerWidth - 8) px = x - tw - 16;
    if (py + th > window.innerHeight - 8) py = y - th - 16;
    t.style.left = px + 'px'; t.style.top = py + 'px';
  }
  function showPacketTip(x, y) {
    el.tooltip.innerHTML = '<div class="tt-name" style="color:var(--cyan)">◆ RESEARCH INTEL</div><div style="color:var(--muted);max-width:220px;white-space:normal">Click to steal a defender\'s research notes: patch progress −1.5% and +1 BIT. Expires if ignored.</div>';
    placeTip(el.tooltip, x, y);
  }
  function showSiteTip(site, x, y) {
    var s = G().state, v = s.regions[site.r].infra[site.k];
    var status = v < 10 ? '<b style="color:var(--red)">COLLAPSED</b>' : v < 35 ? '<b style="color:var(--red)">CRITICAL</b>' : v < 70 ? '<b style="color:var(--amber)">DEGRADED</b>' : '<b style="color:var(--green)">OPERATIONAL</b>';
    el.tooltip.innerHTML = '<div class="tt-name">' + ZD.INFRA_ICON[site.k] + ' ' + ZD.INFRA_LABEL[site.k] + '</div>' +
      '<div class="tt-row">Region <b>' + esc(R[site.r].name) + '</b></div><div class="tt-row">Integrity <b>' + Math.round(v) + '%</b></div>' +
      '<div class="tt-row">Status ' + status + '</div>' + (site.trend < -0.05 ? '<div style="color:var(--red);margin-top:4px">▼ UNDER ATTACK</div>' : '') +
      '<div style="color:var(--muted);margin-top:6px;max-width:220px;white-space:normal">' + SITE_FX[site.k] + '</div>';
    placeTip(el.tooltip, x, y);
  }
  function showTooltip(r, x, y) {
    var t = el.tooltip;
    if (r < 0) { t.classList.add('hidden'); return; }
    var s = G().state, rg = R[r], html = '<div class="tt-name">' + esc(rg.name) + '</div>';
    if (s && !G().preparing) {
      var st = s.regions[r];
      html += '<div class="tt-row">Infected <b style="color:var(--red)">' + pct(st.I / rg.dev) + '</b></div>' +
        (st.O > 0 ? '<div class="tt-row">Bricked <b>' + pct(st.O / rg.dev) + '</b></div>' : '') +
        (st.P > 0 ? '<div class="tt-row">Patched <b style="color:var(--cyan)">' + pct(st.P / rg.dev) + '</b></div>' : '') +
        '<div class="tt-row">Status <b>' + ZD.ALERT_NAMES[st.alert] + '</b></div>';
    } else {
      html += '<div class="tt-row">Devices <b>' + fmtDev(rg.dev) + '</b></div><div class="tt-row">Security <b>' + rating(rg.sec) + '</b></div>' +
        '<div class="tt-row">Tech level <b>' + rating(rg.dig) + '</b></div><div class="tt-row">Mobile-first <b>' + rating(rg.mob) + '</b></div>' +
        (G().preparing ? '<div style="margin-top:6px;color:var(--red)">▶ CLICK TO DEPLOY</div>' : '');
    }
    t.innerHTML = html;
    placeTip(t, x, y);
  }

  // ---------------------------------------------------------------------------
  function init() {
    overlay = $('overlay');
    ['hud', 'top', 'bottom', 'strainGlyph', 'strainName', 'strainType', 'tickerText', 'tickerTrack', 'dayNum', 'dateStr', 'panelBody', 'feed', 'goalText', 'goalBar', 'goalLabel',
      'btnTarget', 'btnLab', 'bitsNum', 'segInf', 'segOff', 'segPat', 'nInf', 'nOff', 'nPat', 'nCln', 'defense', 'defLabel', 'defVal', 'defBar', 'defSub',
      'btnStats', 'btnSound', 'btnMenu', 'deployHint', 'tooltip', 'toasts', 'side', 'newsList', 'newsHead', 'newsCount'].forEach(function (id) { el[id] = $(id); });
    el.btnLab.onclick = openLab;
    el.btnStats.onclick = openStats;
    el.btnMenu.onclick = function () { sfx('click'); openMenu(); };
    el.btnSound.onclick = toggleSound;
    el.btnSound.classList.toggle('off', ZD.Audio.muted);
    el.btnTarget.onclick = function () {
      targetArmed = !targetArmed; el.btnTarget.classList.toggle('armed', targetArmed); sfx('click');
      if (targetArmed) toast('Click a region to aim the botnet', 'warn');
    };
    el.panelBody.addEventListener('click', function (e) {
      var c = e.target.closest('[data-close]'); if (c) { sfx('click'); selectRegion(-1); return; }
      var r = e.target.closest('[data-r]'); if (r) { sfx('click'); selectRegion(+r.dataset.r); ZD.Map.focusRegion(+r.dataset.r); return; }
      var f = e.target.closest('[data-focus]'); if (f) setFocus(+f.dataset.focus);
    });
    el.newsList.addEventListener('click', function (e) {
      var r = e.target.closest('[data-r]'); if (!r) return;
      sfx('click'); selectRegion(+r.dataset.r); ZD.Map.focusRegion(+r.dataset.r);
    });
    document.querySelectorAll('#mapCtl [data-z]').forEach(function (b) {
      b.onclick = function () {
        sfx('click');
        if (b.dataset.z === 'in') ZD.Map.zoomIn(); else if (b.dataset.z === 'out') ZD.Map.zoomOut(); else ZD.Map.resetView();
      };
    });
    document.querySelectorAll('#mapCtl [data-l]').forEach(function (b) {
      b.onclick = function () { sfx('click'); setInfraLayer(b.dataset.l); };
    });
    document.querySelectorAll('.speed button').forEach(function (b) {
      b.onclick = function () { sfx('click'); G().setSpeed(+b.dataset.speed); };
    });
    bindMap($('map'));
    window.addEventListener('resize', function () {
      if (!el.hud.classList.contains('hidden')) ZD.Map.setInsets({ top: el.top.offsetHeight, bottom: el.bottom.offsetHeight });
      if (labEl) renderLab();
    });
    nextTicker();
  }

  function bitsBump() {
    var b = el.btnLab.querySelector('.lab-bits');
    b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
  }

  function setInfraLayer(m) {
    ZD.Map.setInfraLayer(m);
    document.querySelectorAll('#mapCtl [data-l]').forEach(function (x) { x.classList.toggle('on', x.dataset.l === m); });
  }

  function setSpeedUI(sp) {
    document.querySelectorAll('.speed button').forEach(function (b) { b.classList.toggle('on', +b.dataset.speed === sp); });
  }

  ZD.UI = {
    init: init, showTitle: showTitle, enterGame: enterGame, update: update, news: news, toast: toast, popup: popup,
    showEnd: showEnd, openLab: openLab, closeLab: closeLab, openStats: openStats, openMenu: openMenu, topModalClose: topModalClose,
    setSpeedUI: setSpeedUI, toggleSound: toggleSound, setInfraLayer: setInfraLayer, bitsBump: bitsBump, selectRegion: selectRegion, modal: modal,
    get labOpen() { return !!labEl; }, get statsOpen() { return !!statsEl; },
    refreshLab: function () { if (labEl) renderLab(); }
  };
})(window.ZD);
