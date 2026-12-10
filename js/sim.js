/* 0 DAY — simulation engine (pure logic, no DOM) */
(function (ZD) {
  'use strict';
  var R = ZD.REGIONS, N = R.length, INFRA = ZD.INFRA;
  var TOTAL_DEV = R.reduce(function (a, r) { return a + r.dev; }, 0);
  ZD.TOTAL_DEV = TOTAL_DEV;
  var rnd = Math.random;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(arr) { return arr[Math.floor(rnd() * arr.length)]; }
  function fmt(t, s) {
    return t.replace(/\{r\}/g, s.r || '').replace(/\{n\}/g, s.n || '').replace(/\{x\}/g, s.x != null ? s.x : '');
  }
  ZD.fmtNews = fmt;

  // research capacity weights (wealthier + more secure regions fund the patch)
  var CAP0 = 0;
  var CAPW = R.map(function (r) { var w = r.wealth * (0.3 + r.sec) * Math.sqrt(r.dev); CAP0 += w; return w; });

  var LINKS_C = ZD.CABLES.map(function (p) { return [ZD.REGION_INDEX[p[0]], ZD.REGION_INDEX[p[1]]]; });
  var LINKS_L = ZD.LAND.map(function (p) { return [ZD.REGION_INDEX[p[0]], ZD.REGION_INDEX[p[1]]]; });
  ZD.LINKS_C = LINKS_C;

  // ---------------------------------------------------------------------------
  function newGame(o) {
    var T = ZD.TYPES[o.type], Df = ZD.DIFFS[o.diff];
    var s = {
      v: 2, name: o.name, type: o.type, diff: o.diff, day: 0, bits: Df.bits,
      owned: {}, order: [], heat: 0, noticed: false, noticeDay: null, cve: Math.floor(10000 + rnd() * 89999),
      priority: 0.15, patch: 0, deployed: false, deployDay: null,
      ransom: 0, exfil: 0, mineAcc: 0, ms: { inf: 0, off: 0, ransom: 0, exfil: 0, patch: 0, deploy: 0, world: 0 },
      regions: R.map(function () {
        return { I: 0, O: 0, P: 0, alert: 0, first: null, news: {},
          infra: { power: 100, finance: 100, telecom: 100, health: 100, transport: 100, water: 100 } };
      }),
      packets: [], pid: 1, killFired: false, killUntil: -1, focus: null,
      history: [], log: [], peakInf: 0, started: false, over: false, result: null, zero: null,
      mutations: 0, headlines: []
    };
    T.start.forEach(function (id) { s.owned[id] = true; s.order.push(id); });
    return s;
  }

  function seed(s, ri) {
    var st = s.regions[ri];
    st.I = 0.002 + R[ri].dev * 0.000004;
    st.first = 0;
    s.zero = ri;
    s.started = true;
    addLog(s, 'Payload deployed in ' + R[ri].name + '. Patient zero is online.', 'good');
  }

  // ---------------------------------------------------------------------------
  function emptyE() {
    return { inf: 0, cable: 0, land: 0, global: 0, aff: { digital: 0, lowsec: 0, mobile: 0, wealth: 0 },
      heat: 0, dmg: 0, sec: 0, research: 0, clean: 0, heatMul: 0, ransom: 0, exfil: 0, mine: 0,
      infra: { power: 0, finance: 0, telecom: 0, health: 0, transport: 0, water: 0 },
      ddos: 0, airgap: 0, killswitch: false, lockMut: false };
  }
  function addFx(E, fx) {
    for (var k in fx) {
      var v = fx[k];
      if (typeof v === 'object') { for (var j in v) E[k][j] += v[j]; }
      else if (typeof v === 'boolean') E[k] = E[k] || v;
      else E[k] += v;
    }
  }
  function effects(s) {
    var E = emptyE(), T = ZD.TYPES[s.type];
    addFx(E, T.base);
    for (var i = 0; i < s.order.length; i++) addFx(E, ZD.UP[s.order[i]].fx);
    E.research = Math.min(0.5, E.research);
    E.clean = Math.min(0.85, E.clean);
    E.heatMul = Math.min(0.7, E.heatMul);
    E.airgap = Math.min(1.1, E.airgap);
    return E;
  }
  ZD.effects = effects;

  // ---------------------------------------------------------------------------
  // Shop
  function isLoud(u) { return (u.fx.heat || 0) >= 2; }
  function cost(s, id) {
    var u = ZD.UP[id], T = ZD.TYPES[s.type], m = 1;
    if (T.costMul[u.tree]) m *= T.costMul[u.tree];
    (u.tags || []).forEach(function (t) { if (T.costMul[t]) m *= T.costMul[t]; });
    if (T.costMul.iot && (id === 'iot1' || id === 'iot2')) m *= T.costMul.iot;
    if (T.costMul.loud && u.tree === 'pay' && isLoud(u)) m *= T.costMul.loud;
    var infl = 1 + 0.025 * s.order.length;
    return Math.max(1, Math.round(u.cost * m * infl));
  }
  function reqMet(s, id) {
    var u = ZD.UP[id];
    if (!u.req) return true;
    for (var i = 0; i < u.req.length; i++) if (s.owned[u.req[i]]) return true;
    return false;
  }
  function canBuy(s, id) { return !s.owned[id] && reqMet(s, id) && s.bits >= cost(s, id); }
  function buy(s, id) {
    if (!canBuy(s, id)) return false;
    s.bits -= cost(s, id);
    s.owned[id] = true; s.order.push(id);
    if (id === 'killsw') s.killUntil = -1;
    addLog(s, 'Evolved: ' + ZD.UP[id].name, 'good');
    return true;
  }
  var UNINSTALL_COST = 2;
  function canUninstall(s, id) {
    var u = ZD.UP[id];
    if (!s.owned[id] || u.tree !== 'pay' || s.bits < UNINSTALL_COST) return false;
    if (ZD.TYPES[s.type].start.indexOf(id) >= 0) return false;
    // blocked if an owned upgrade depends solely on this one
    for (var i = 0; i < s.order.length; i++) {
      var d = ZD.UP[s.order[i]];
      if (!d.req || d.req.indexOf(id) < 0) continue;
      var other = d.req.some(function (r) { return r !== id && s.owned[r]; });
      if (!other) return false;
    }
    return true;
  }
  function uninstall(s, id) {
    if (!canUninstall(s, id)) return false;
    s.bits -= UNINSTALL_COST;
    delete s.owned[id];
    s.order.splice(s.order.indexOf(id), 1);
    addLog(s, 'Uninstalled: ' + ZD.UP[id].name, 'warn');
    return true;
  }
  ZD.cost = cost; ZD.canBuy = canBuy; ZD.buy = buy; ZD.reqMet = reqMet;
  ZD.canUninstall = canUninstall; ZD.uninstall = uninstall; ZD.UNINSTALL_COST = UNINSTALL_COST;

  // ---------------------------------------------------------------------------
  function addLog(s, text, kind) {
    s.log.unshift({ d: s.day, t: text, k: kind || 'info' });
    if (s.log.length > 60) s.log.length = 60;
  }
  ZD.addLog = addLog;

  // headline helper: major/hot stories also go to the persistent "breaking news" feed
  function news(s, ev, text, cat, hot, major, r) {
    ev.push({ k: 'news', t: text, hot: !!hot, cat: cat, r: r });
    if (hot || major) {
      if (!s.headlines) s.headlines = [];
      s.headlines.unshift({ d: s.day, t: text, c: cat || 'world', r: r == null ? null : r });
      if (s.headlines.length > 40) s.headlines.length = 40;
    }
  }

  function totals(s) {
    var I = 0, O = 0, P = 0;
    for (var i = 0; i < N; i++) { var r = s.regions[i]; I += r.I; O += r.O; P += r.P; }
    return { I: I, O: O, P: P, S: TOTAL_DEV - I - O - P, D: TOTAL_DEV };
  }
  ZD.totals = totals;

  function alertSec(a) { return a >= 1 ? 0.04 + 0.02 * a : 0; }

  function effSecurity(s, i, E) {
    var st = s.regions[i];
    return clamp(R[i].sec + alertSec(st.alert) - E.sec, 0.03, 0.95);
  }

  // red (data) and orange (new region) packets are banked automatically and only shown as a
  // floating "+N" on the map; blue intel packets stay on the map until the player clicks them
  function spawnPacket(s, kind, ri, val, ev) {
    var h = R[ri].hub;
    var lon = h[0] + (rnd() - 0.5) * 12, lat = h[1] + (rnd() - 0.5) * 8;
    if (kind !== 'blue') {
      s.bits += val;
      if (ev) ev.push({ k: 'income', kind: kind, r: ri, val: val, lon: lon, lat: lat });
      return;
    }
    s.packets.push({ id: s.pid++, kind: kind, r: ri, born: s.day, life: 16, val: val, lon: lon, lat: lat });
  }

  function collect(s, id) {
    for (var i = 0; i < s.packets.length; i++) {
      var p = s.packets[i];
      if (p.id !== id) continue;
      s.packets.splice(i, 1);
      s.bits += p.val;
      if (p.kind === 'blue') s.patch = Math.max(0, s.patch - 1.5);
      return p;
    }
    return null;
  }
  ZD.collect = collect;

  function infect(s, dst, src, via, ev) {
    var st = s.regions[dst], D = R[dst].dev;
    var S = D - st.I - st.O - st.P;
    if (S <= 0) return;
    var amt = Math.min(S, 0.0006 * D + 0.0015);
    st.I += amt;
    ev.push({ k: 'tx', a: src, b: dst, via: via });
    if (st.first === null) {
      st.first = s.day;
      s.bits += 1;
      spawnPacket(s, 'orange', dst, 3, ev);
      ev.push({ k: 'newRegion', r: dst });
      var msg = fmt(pick(ZD.NEWS.firstInfect), { r: R[dst].name, n: s.name });
      news(s, ev, msg, 'outbreak', true, true, dst);
      addLog(s, 'New region infected: ' + R[dst].name + (via === 'cable' ? ' (via fibre)' : via === 'land' ? ' (over the border)' : ' (via supply chain)'), 'good');
    }
  }

  // ---------------------------------------------------------------------------
  // One simulated day
  function tick(s) {
    var ev = [];
    if (s.over || !s.started) return ev;
    var E = effects(s), T = ZD.TYPES[s.type], Df = ZD.DIFFS[s.diff];
    s.day++;
    var prev = totals(s);
    var worldShare = prev.I / TOTAL_DEV;
    var killF = s.day < s.killUntil ? 0.25 : 1;
    var ddosGlobal = E.ddos * worldShare * 4.5;
    var shares = new Array(N);

    // --- local dynamics
    for (var i = 0; i < N; i++) {
      var st = s.regions[i], rg = R[i], D = rg.dev;
      var S = Math.max(0, D - st.I - st.O - st.P);
      var alive = Math.max(1e-9, D - st.O);
      var inf = st.infra;
      var effSec = effSecurity(s, i, E);

      if (st.I > 0) {
        var aff = 1 + E.aff.digital * rg.dig + E.aff.lowsec * (1 - rg.sec) + E.aff.mobile * rg.mob + E.aff.wealth * rg.wealth;
        var powerF = 0.35 + 0.65 * inf.power / 100;
        var shutF = st.alert >= 4 ? 0.35 : 1;
        var beta = (0.046 + 0.08 * E.inf) * aff * Math.pow(1 - effSec, 1.25) * powerF * shutF * killF * T.mul.infect * (0.7 + 0.5 * rg.dig);
        var newI = st.I * beta * (S / alive) * (0.85 + 0.3 * rnd());
        newI = Math.min(newI, S);
        st.I += newI; S -= newI;

        // permanent damage (bricking)
        var off = st.I * E.dmg * T.mul.dmg * (0.8 + 0.4 * rnd());
        st.I -= off; st.O += off;

        // antivirus cleanup once the world knows
        if (s.noticed) {
          var cr = (0.0015 + 0.0065 * rg.sec * (1 + st.alert * 0.5)) * (1 - E.clean) * Df.clean;
          var c = st.I * cr;
          st.I -= c; S += c;
        }
      }
      // patch deployment
      if (s.deployed) {
        var telF = 0.25 + 0.75 * inf.telecom / 100;
        var ramp = Math.min(12, 1 + (s.day - s.deployDay) / 40);
        var f = (0.015 + 0.045 * rg.sec) * ramp * telF * (st.alert >= 4 ? 0.5 : 1) * Df.deploy;
        var pI = st.I * f * 1.3 * (1 - E.clean * 0.6);
        var pS = S * f;
        st.I -= pI; S -= pS; st.P += pI + pS;
      }
      if (st.I < 1e-6) st.I = 0;
      st.I = Math.max(0, st.I);
      var share = st.I / D;
      shares[i] = share;

      // --- infrastructure
      var access = Math.min(1, 0.08 + E.airgap);
      var dmgK = 3 * share;
      inf.power -= E.infra.power * dmgK * access;
      inf.water -= E.infra.water * dmgK * access;
      inf.finance -= E.infra.finance * dmgK;
      inf.health -= E.infra.health * dmgK;
      inf.transport -= E.infra.transport * dmgK;
      inf.telecom -= E.infra.telecom * dmgK + ddosGlobal * (s.focus === i ? 3 : 1) * (1 - rg.sec * 0.4);
      var regen = 0.22 * (1 - Math.min(1, share * 1.5)) * (s.deployed ? 2.2 : 1);
      for (var k = 0; k < INFRA.length; k++) {
        var key = INFRA[k];
        inf[key] = clamp(inf[key] + regen, 0, 100);
        if (inf[key] < 50 && !st.news[key + '50']) {
          st.news[key + '50'] = 1;
          news(s, ev, fmt(ZD.NEWS.infra50[key], { r: rg.name }), 'infra', true, true, i);
          addLog(s, rg.name + ': ' + ZD.INFRA_LABEL[key] + ' failing', 'warn');
        }
        if (inf[key] < 10 && !st.news[key + '10']) {
          st.news[key + '10'] = 1;
          news(s, ev, fmt(ZD.NEWS.infra10[key], { r: rg.name }), 'infra', true, true, i);
          ev.push({ k: 'infraDown', r: i, key: key });
          addLog(s, rg.name + ': ' + ZD.INFRA_LABEL[key] + ' COLLAPSED', 'bad');
        }
        if (inf[key] > 60 && st.news[key + '50']) { st.news[key + '50'] = 0; }
        if (inf[key] > 25 && st.news[key + '10']) { st.news[key + '10'] = 0; }
      }
    }

    // --- spread between regions
    function crossF(i) {
      var st = s.regions[i], inf = st.infra;
      return (0.25 + 0.75 * inf.telecom / 100) * (0.6 + 0.4 * inf.transport / 100) * (st.alert >= 3 ? 0.12 : 1) * (st.alert >= 4 ? 0.4 : 1);
    }
    function canSeed(dst) {
      var st = s.regions[dst];
      return st.I < 0.0004 * R[dst].dev && (R[dst].dev - st.I - st.O - st.P) > 0.01;
    }
    function tryLink(a, b, base, bonus, mult, via) {
      var sa = shares[a];
      if (sa <= 0 || !canSeed(b)) return;
      var secB = effSecurity(s, b, E);
      var p = base * (1 + bonus) * Math.min(1, sa * mult) * crossF(a) * crossF(b) * (1 - secB * 0.4) * killF;
      if (rnd() < p) infect(s, b, a, via, ev);
    }
    for (var c = 0; c < LINKS_C.length; c++) {
      var L = LINKS_C[c];
      tryLink(L[0], L[1], 0.045, E.cable * 1.2, 15, 'cable');
      tryLink(L[1], L[0], 0.045, E.cable * 1.2, 15, 'cable');
    }
    for (var l = 0; l < LINKS_L.length; l++) {
      var LL = LINKS_L[l];
      tryLink(LL[0], LL[1], 0.035, E.land * 1.5, 10, 'land');
      tryLink(LL[1], LL[0], 0.035, E.land * 1.5, 10, 'land');
    }
    if (E.global > 0 && rnd() < E.global * 0.05 * Math.min(1, worldShare * 12) * killF) {
      var cands = [], wsum = 0;
      for (var g = 0; g < N; g++) if (canSeed(g)) { cands.push(g); wsum += R[g].wealth; }
      if (cands.length) {
        var x = rnd() * wsum, tgt = cands[0];
        for (var h = 0; h < cands.length; h++) { x -= R[cands[h]].wealth; if (x <= 0) { tgt = cands[h]; break; } }
        var srcs = []; for (var q = 0; q < N; q++) if (shares[q] > 0) srcs.push(q);
        infect(s, tgt, srcs.length ? pick(srcs) : tgt, 'supply', ev);
      }
    }

    // --- global measures
    var tot = totals(s);
    worldShare = tot.I / TOTAL_DEV;
    var offShare = tot.O / TOTAL_DEV;
    s.peakInf = Math.max(s.peakInf, worldShare);

    // infrastructure stress
    var stress = 0, healthStress = 0;
    for (var m = 0; m < N; m++) {
      var ii = s.regions[m].infra, sum = 0;
      for (var kk = 0; kk < INFRA.length; kk++) sum += 100 - ii[INFRA[kk]];
      stress += sum / 600;
      healthStress += (100 - ii.health) / 100;
    }
    stress /= N; healthStress /= N;

    // heat (visibility)
    var heatGain = (0.012 + 0.035 * E.heat) * (0.1 + 3 * worldShare + 2 * offShare) * (1 - E.heatMul) * T.mul.heat * Df.heat + stress * 0.5;
    s.heat = clamp(s.heat + heatGain, 0, 100);

    // detection
    if (!s.noticed && s.day > 8) {
      var hs = 0;
      for (var z = 0; z < N; z++) hs += shares[z] * Math.pow(R[z].sec, 3);
      var pNotice = (0.0004 + worldShare * 1.5 + hs * 2) * (1 - E.heatMul);
      if (s.heat >= 8 || rnd() < pNotice * Df.heat) {
        s.noticed = true; s.noticeDay = s.day;
        var nt = fmt(pick(ZD.NEWS.noticed), { n: s.name, x: s.cve });
        news(s, ev, nt, 'cyber', true, true);
        ev.push({ k: 'popup', id: 'noticed', title: 'YOU\'VE BEEN SPOTTED',
          body: 'Security researchers have identified <b>' + esc(s.name) + '</b> and assigned it <b>CVE-2027-' + s.cve + '</b>.<br><br>Work on a global patch has begun. Click the <span class="c-blue">blue intel packets</span> that appear over research hubs to slow it down, and invest in Evasion.' });
        addLog(s, 'DETECTED: researchers assigned CVE-2027-' + s.cve, 'bad');
      }
    }

    // research
    var patchReq = 100 + 0.6 * s.order.length;
    s.patchReq = patchReq;
    if (s.noticed && !s.deployed) {
      s.priority = Math.min(1, s.priority + 0.004 + s.heat / 100 * 0.012 + worldShare * 0.01 + offShare * 0.03 + healthStress * 0.03);
      var cap = 0;
      for (var y = 0; y < N; y++) {
        var ry = s.regions[y], iy = ry.infra;
        var w = CAPW[y] * (0.3 + 0.7 * iy.finance / 100) * (0.4 + 0.6 * iy.power / 100) * (0.6 + 0.4 * iy.water / 100)
          * (0.5 + 0.5 * iy.telecom / 100) * (1 - ry.O / R[y].dev) * (ry.alert >= 4 ? 0.7 : 1) * (1 + (100 - iy.health) / 250);
        cap += w;
      }
      var capFrac = Math.max(0.2, cap / CAP0); // even a broken world keeps a few researchers working
      var rate = 2.6 * s.priority * capFrac * Df.research * T.mul.research * (1 - E.research) * (0.6 + s.heat / 100 * 0.8);
      s.patch += rate;
      s.patchRate = rate;
      [25, 50, 75].forEach(function (pct) {
        if (s.patch / patchReq * 100 >= pct && s.ms.patch < pct) {
          s.ms.patch = pct;
          news(s, ev, fmt(ZD.NEWS.patch[pct], { n: s.name }), 'patch', true, true);
          addLog(s, 'Patch research ' + pct + '% complete', 'bad');
        }
      });
      if (s.patch >= patchReq) {
        s.deployed = true; s.deployDay = s.day; s.patch = patchReq;
        news(s, ev, ZD.NEWS.patch[100], 'patch', true, true);
        ev.push({ k: 'popup', id: 'deployed', title: 'PATCH DEPLOYED',
          body: 'A fix for <b>' + esc(s.name) + '</b> is rolling out worldwide. Infected devices are being cleaned and healthy ones are being immunised.<br><br>Finish your objective before the rollout reaches everyone, or knock out <b>Telecom</b> to slow it down.' });
        addLog(s, 'GLOBAL PATCH DEPLOYED', 'bad');
      }
    }

    // regional alert escalation
    if (s.noticed) {
      for (var a = 0; a < N; a++) {
        var sa = s.regions[a];
        if (sa.alert >= 4) continue;
        var ia = sa.infra, dmg = 0;
        for (var kb = 0; kb < INFRA.length; kb++) dmg += (100 - ia[INFRA[kb]]) / 600;
        var score = 0.4 * s.heat / 100 + 1.2 * ((sa.I + sa.O) / R[a].dev) + dmg * 0.8 + (100 - ia.health) / 200;
        var th = [0.05, 0.2, 0.38, 0.62][sa.alert] * (1.45 - R[a].sec) * Df.alert;
        if ((sa.I > 0 || s.heat > 40) && score > th && rnd() < 0.07) {
          sa.alert++;
          news(s, ev, fmt(ZD.NEWS.alert[sa.alert], { r: R[a].name }), 'gov', true, true, a);
          ev.push({ k: 'alert', r: a, level: sa.alert });
          addLog(s, R[a].name + ' → ' + ZD.ALERT_NAMES[sa.alert], sa.alert >= 3 ? 'bad' : 'warn');
        }
      }
    }

    // kill switch
    if (s.noticed && !E.killswitch && !s.killFired && worldShare > 0.002 && rnd() < 0.012) {
      s.killFired = true; s.killUntil = s.day + 25;
      for (var kz = 0; kz < N; kz++) s.regions[kz].I *= 0.75;
      news(s, ev, fmt(ZD.NEWS.killswitch, { n: s.name }), 'cyber', true, true);
      ev.push({ k: 'popup', id: 'killswitch', title: 'KILL SWITCH TRIGGERED',
        body: 'A researcher found the kill-switch domain you hard-coded and registered it for $10.69.<br><br>25% of infections went dormant and spread is crippled for 25 days. Evolve <b>Delete Kill Switch</b> (Evasion) to recover immediately.' });
      addLog(s, 'Kill switch triggered!', 'bad');
    }

    // random self-modification
    if (!E.lockMut && s.day > 20 && rnd() < 0.005 * Math.min(1, worldShare * 4)) {
      var pool = ZD.UPGRADES.filter(function (u) { return u.tree === 'pay' && !s.owned[u.id] && reqMet(s, u.id) && u.cost <= 12; });
      if (pool.length) {
        var mu = pick(pool);
        s.owned[mu.id] = true; s.order.push(mu.id); s.mutations++;
        ev.push({ k: 'popup', id: 'mutation', title: 'SELF-MODIFICATION',
          body: 'Your code rewrote itself in the wild and gained <b>' + mu.name + '</b>.<br><br>' + mu.desc + '<br><br>You can uninstall payloads in the Lab. Evolve <b>Deterministic Build</b> to stop this happening.' });
        addLog(s, 'Mutation: gained ' + mu.name, 'warn');
        news(s, ev, fmt(ZD.NEWS.mutation, { n: s.name, x: mu.name }), 'cyber', false, true);
      }
    }

    // --- income
    var ransomDay = 0, exfilDay = 0;
    for (var b = 0; b < N; b++) {
      var sb = s.regions[b];
      if (sb.I <= 0) continue;
      ransomDay += sb.I * E.ransom * R[b].wealth * (0.4 + 0.6 * sb.infra.finance / 100);
      exfilDay += sb.I * E.exfil * R[b].dig * (0.3 + 0.7 * sb.infra.telecom / 100);
    }
    ransomDay *= 0.00013 * T.mul.ransom * (s.deployed ? 0.6 : 1);
    exfilDay *= 0.0003 * (T.mul.exfil || 1);
    s.ransom += ransomDay; s.exfil += exfilDay;
    s.ransomDay = ransomDay; s.exfilDay = exfilDay;
    var rStep = s.type === 'ransomware' ? 5 : 10;
    while (s.ransom >= (s.ms.ransom + 1) * rStep) {
      s.ms.ransom++; s.bits += s.type === 'ransomware' ? 1 : 2;
      if (s.ms.ransom % 2 === 0) news(s, ev, fmt(ZD.NEWS.ransom, { x: Math.floor(s.ransom) }), 'markets', false, true);
    }
    while (s.exfil >= (s.ms.exfil + 1) * 40) {
      s.ms.exfil++; s.bits += 2;
      if (s.ms.exfil % 3 === 0) news(s, ev, fmt(ZD.NEWS.exfil, { x: Math.floor(s.exfil) }), 'markets', false, true);
    }
    s.mineAcc += E.mine * worldShare * 0.6;
    while (s.mineAcc >= 1) { s.mineAcc -= 1; s.bits += 1; }
    // milestones
    var infPct = Math.floor((tot.I + tot.O) / TOTAL_DEV * 50);
    if (infPct > s.ms.inf) { s.bits += infPct - s.ms.inf; s.ms.inf = infPct; }
    var offPct = Math.floor(offShare * 50);
    if (offPct > s.ms.off) { s.bits += offPct - s.ms.off; s.ms.off = offPct; }

    // --- packets
    s.packets = s.packets.filter(function (p) {
      if (p.kind !== 'blue') { s.bits += p.val; return false; } // legacy saves: bank old red/orange packets
      return s.day - p.born < p.life;
    });
    var infectedRegions = [];
    for (var pr = 0; pr < N; pr++) if (s.regions[pr].I > 0.001) infectedRegions.push(pr);
    if (infectedRegions.length) {
      var pRed = Math.min(0.55, 0.16 + 0.02 * infectedRegions.length);
      if (rnd() < pRed) spawnPacket(s, 'red', pick(infectedRegions), rnd() < 0.3 ? 3 : 2, ev);
      if (s.noticed && !s.deployed && s.packets.length < 4 && rnd() < 0.07) {
        var labs = []; for (var lb = 0; lb < N; lb++) if (R[lb].sec > 0.55) labs.push(lb);
        spawnPacket(s, 'blue', pick(labs), 1);
      }
    }

    // --- news filler
    if (rnd() < 0.05) {
      if (infectedRegions.length && rnd() < 0.5) {
        ev.push({ k: 'news', t: fmt(pick(ZD.NEWS.spread), { r: R[pick(infectedRegions)].name, n: s.name }) });
      } else ev.push({ k: 'news', t: pick(ZD.NEWS.filler) });
    }
    if (s.deployed) {
      var pp = Math.floor(tot.P / TOTAL_DEV * 10) * 10;
      if (pp > s.ms.deploy && pp > 0) { s.ms.deploy = pp; news(s, ev, fmt(ZD.NEWS.deployProgress, { x: pp }), 'patch', false, true); }
    }

    // --- world milestones
    var WM = [1, 10, 25, 50, 75];
    for (var wm = 0; wm < WM.length; wm++) {
      var th2 = WM[wm];
      if (worldShare * 100 >= th2 && (s.ms.world || 0) < th2) {
        s.ms.world = th2;
        news(s, ev, fmt(ZD.NEWS.world[th2], { n: s.name }), 'outbreak', true, true);
      }
    }
    if (offShare >= 0.1 && !s.ms.off10) { s.ms.off10 = 1; news(s, ev, fmt(ZD.NEWS.bricked, { n: s.name }), 'outbreak', true, true); }

    // --- history
    s.history.push([s.day, tot.I / TOTAL_DEV, tot.O / TOTAL_DEV, tot.P / TOTAL_DEV, s.deployed ? 1 : s.noticed ? s.patch / patchReq : 0]);
    if (s.history.length > 2000) s.history.splice(0, s.history.length - 2000);

    // --- end conditions
    var res = checkEnd(s, tot);
    if (res) {
      s.over = true; s.result = res;
      ev.push({ k: 'end', win: res.win });
    }
    return ev;
  }
  ZD.tick = tick;

  function goalProgress(s, tot) {
    tot = tot || totals(s);
    var t = s.type, i, worst;
    if (t === 'worm') { var vul = Math.max(1e-9, TOTAL_DEV - tot.P); return { v: tot.I / vul / 0.9, label: (tot.I / vul * 100).toFixed(1) + '% / 90% of unpatched devices' }; }
    if (t === 'ransomware') return { v: s.ransom / 120, label: '$' + s.ransom.toFixed(1) + 'B / $120B' };
    if (t === 'spyware') return { v: s.exfil / 600, label: Math.floor(s.exfil) + ' / 600 PB' };
    if (t === 'wiper') return { v: tot.O / TOTAL_DEV / 0.85, label: (tot.O / TOTAL_DEV * 100).toFixed(1) + '% / 85% bricked' };
    if (t === 'botnet' || t === 'blackout') {
      var key = t === 'botnet' ? 'telecom' : 'power', down = 0; worst = 0;
      for (i = 0; i < N; i++) { var v = s.regions[i].infra[key]; if (v < 10) down++; worst = Math.max(worst, v); }
      return { v: down / N, label: down + ' / ' + N + ' regions dark', worst: worst };
    }
    return { v: 0, label: '' };
  }
  ZD.goalProgress = goalProgress;

  function checkEnd(s, tot) {
    var g = goalProgress(s, tot);
    if (g.v >= 1) return { win: true, day: s.day };
    // goal mathematically out of reach (devices bricked or immunised can never be infected again)
    if (s.type === 'worm' && tot.O / TOTAL_DEV > 0.1) return { win: false, day: s.day, why: 'burnout' };
    if (s.type === 'wiper' && tot.P / TOTAL_DEV > 0.15) return { win: false, day: s.day, why: 'immune' };
    if (s.day > 5 && (tot.I <= 0.0005 || (s.deployed && s.day - s.deployDay > 30 && tot.I / TOTAL_DEV < 0.003))) return { win: false, day: s.day, why: s.deployed ? 'patched' : 'eradicated' };
    return null;
  }

  function score(s) {
    if (!s.result) return 0;
    var Df = ZD.DIFFS[s.diff], T = ZD.TYPES[s.type];
    var tot = totals(s);
    if (s.result.win) {
      return Math.round((4000 + Math.max(0, 1500 - s.day) * 6 + tot.P / TOTAL_DEV * -1000 + (s.noticed ? 0 : 1500)) * Df.score * (0.8 + T.diff * 0.2));
    }
    return Math.round((goalProgress(s, tot).v * 2500 + s.peakInf * 500) * Df.score * 0.5);
  }
  ZD.score = score;

  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  ZD.esc = esc;

  ZD.newGame = newGame; ZD.seed = seed;
})(window.ZD);
