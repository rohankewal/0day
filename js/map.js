/* 0 DAY — dot-matrix world map renderer (canvas) with pan/zoom + infrastructure sites */
(function (ZD) {
  'use strict';
  var R = ZD.REGIONS, N = R.length, INFRA = ZD.INFRA;
  var LON0 = -169, LON1 = 181, LAT0 = 84, LAT1 = -57;
  var STEP = 1.35;
  var ZMIN = 1, ZMAX = 9;

  var cv, ctx, dpr = 1, W = 0, H = 0, scale = 1, ox = 0, oy = 0;
  var view = { z: 1, tx: 0, ty: 0 }, tween = null;
  var dots = [], regionDots = [], bbox = [], sites = [];
  var layer, lctx, dirty = true;
  var hover = -1, selected = -1, deployMode = false;
  var transit = [], pings = [], ambient = [], pops = [];
  var packetHits = [], siteHits = [];
  var lastAmbient = 0;
  var infraLayer = 'auto';  // 'auto' | 'all' | 'off' | <infra key>
  var insets = { top: 58, bottom: 92, left: 0, right: 0 };
  var dragMoved = false, lastInteract = -1e9;
  var FONT = 'monospace';

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  function pip(lon, lat, poly) {
    var inside = false;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
      if (((yi > lat) !== (yj > lat)) && (lon < (xj - xi) * (lat - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  function buildDots() {
    R.forEach(function (r, i) {
      var b = [999, 999, -999, -999];
      r.poly.forEach(function (p) { p.forEach(function (pt) {
        b[0] = Math.min(b[0], pt[0]); b[1] = Math.min(b[1], pt[1]); b[2] = Math.max(b[2], pt[0]); b[3] = Math.max(b[3], pt[1]);
      }); });
      bbox[i] = b; regionDots[i] = [];
    });
    var k = 0;
    for (var lat = LAT0 - STEP / 2; lat > LAT1; lat -= STEP) {
      for (var lon = LON0 + STEP / 2; lon < LON1; lon += STEP) {
        var L = lon > 180 ? lon - 360 : lon;
        for (var i = 0; i < N; i++) {
          var b = bbox[i];
          if (L < b[0] || L > b[2] || lat < b[1] || lat > b[3]) continue;
          var hit = false;
          for (var p = 0; p < R[i].poly.length && !hit; p++) hit = pip(L, lat, R[i].poly[p]);
          if (hit) { var d = { lon: lon, lat: lat, r: i, t: hash(k), f: hash(k + 7777) }; dots.push(d); regionDots[i].push(d); break; }
        }
        k++;
      }
    }
    buildSites();
  }

  // one site per infrastructure type per region, spread across the region's land
  function buildSites() {
    for (var i = 0; i < N; i++) {
      var rd = regionDots[i];
      if (!rd.length) continue;
      var minD = Math.max(STEP * 1.5, Math.sqrt(rd.length) * STEP * 0.42);
      var hub = R[i].hub, chosen = [];
      var order = rd.map(function (d, j) { return { d: d, h: hash(i * 997 + j * 13) }; }).sort(function (a, b) { return a.h - b.h; });
      for (var k = 0; k < INFRA.length; k++) {
        var pickd = null;
        for (var tries = 0; tries < 3 && !pickd; tries++) {
          var md = minD * (1 - tries * 0.35);
          for (var j = 0; j < order.length; j++) {
            var c = order[j].d, ok = true;
            if (Math.hypot(c.lon - hub[0], c.lat - hub[1]) < md * 0.6 && rd.length > 30) continue; // keep hub clear for packets
            for (var q = 0; q < chosen.length; q++) if (Math.hypot(c.lon - chosen[q].lon, c.lat - chosen[q].lat) < md) { ok = false; break; }
            if (ok) { pickd = c; break; }
          }
        }
        if (!pickd) pickd = order[k % order.length].d;
        chosen.push(pickd);
        sites.push({ r: i, k: INFRA[k], lon: pickd.lon, lat: pickd.lat, prev: 100, trend: 0 });
      }
    }
  }

  // projection: base fit (scale/ox/oy) then view zoom/pan
  function proj(lon, lat) {
    return [(ox + (lon - LON0) * scale) * view.z + view.tx, (oy + (LAT0 - lat) * scale) * view.z + view.ty];
  }
  function unproj(x, y) {
    var bx = (x - view.tx) / view.z, by = (y - view.ty) / view.z;
    return [(bx - ox) / scale + LON0, LAT0 - (by - oy) / scale];
  }
  function clampView() {
    if (view.z <= 1.001) { view.z = 1; view.tx = 0; view.ty = 0; return; }
    var x0 = ox, x1 = ox + (LON1 - LON0) * scale, y0 = oy, y1 = oy + (LAT0 - LAT1) * scale, m = 140;
    view.tx = clamp(view.tx, W - m - x1 * view.z, m - x0 * view.z);
    view.ty = clamp(view.ty, H - insets.bottom - m - y1 * view.z, insets.top + m - y0 * view.z);
  }
  function zoomAt(x, y, factor) {
    var nz = clamp(view.z * factor, ZMIN, ZMAX);
    view.tx = x - (x - view.tx) * (nz / view.z);
    view.ty = y - (y - view.ty) * (nz / view.z);
    view.z = nz; clampView(); dirty = true; tween = null;
  }
  function panBy(dx, dy) { view.tx += dx; view.ty += dy; clampView(); dirty = true; tween = null; }
  function animateTo(z, tx, ty) {
    tween = { from: { z: view.z, tx: view.tx, ty: view.ty }, to: { z: z, tx: tx, ty: ty }, t0: performance.now(), dur: 450 };
  }
  function focusRegion(i) {
    var b = bbox[i], span = Math.max(b[2] - b[0], (b[3] - b[1]) * 1.6);
    var z = clamp(150 / Math.max(10, span), 1.5, 5);
    var h = R[i].hub, bx = ox + (h[0] - LON0) * scale, by = oy + (LAT0 - h[1]) * scale;
    var cx = W / 2, cy = insets.top + (H - insets.top - insets.bottom) / 2;
    var save = { z: view.z, tx: view.tx, ty: view.ty };
    view.z = z; view.tx = cx - bx * z; view.ty = cy - by * z; clampView();
    var target = { z: view.z, tx: view.tx, ty: view.ty };
    view.z = save.z; view.tx = save.tx; view.ty = save.ty;
    animateTo(target.z, target.tx, target.ty);
  }

  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    layer.width = cv.width; layer.height = cv.height;
    var availH = H - insets.top - insets.bottom - 10, availW = W - insets.left - insets.right;
    scale = Math.min(availW / (LON1 - LON0), availH / (LAT0 - LAT1));
    ox = insets.left + (availW - (LON1 - LON0) * scale) / 2;
    oy = insets.top + 5 + (availH - (LAT0 - LAT1) * scale) / 2;
    clampView();
    dirty = true;
  }

  function hubLL(i) { var h = R[i].hub; return [h[0] < LON0 ? h[0] + 360 : h[0], h[1]]; }

  function curvePts(a, b) {
    var A = hubLL(a), B = hubLL(b);
    var dx = B[0] - A[0];
    var segs = [];
    if (Math.abs(dx) > 180) {
      segs.push([A, [B[0] - Math.sign(dx) * 360, B[1]]], [[A[0] + Math.sign(dx) * 360, A[1]], B]);
    } else segs.push([A, B]);
    return segs.map(function (s) {
      var p0 = proj(s[0][0], s[0][1]), p2 = proj(s[1][0], s[1][1]);
      var mx = (p0[0] + p2[0]) / 2, my = (p0[1] + p2[1]) / 2;
      var d = Math.hypot(p2[0] - p0[0], p2[1] - p0[1]);
      return [p0, [mx, my - d * 0.22], p2];
    });
  }
  function bez(c, t) {
    var u = 1 - t;
    return [u * u * c[0][0] + 2 * u * t * c[1][0] + t * t * c[2][0], u * u * c[0][1] + 2 * u * t * c[1][1] + t * t * c[2][1]];
  }

  // ---------------------------------------------------------------------------
  function renderLayer(s) {
    var c = lctx;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, W, H);

    c.strokeStyle = 'rgba(57,255,136,0.045)'; c.lineWidth = 1;
    c.beginPath();
    for (var lo = -150; lo <= 180; lo += 30) { var p = proj(lo, LAT0); c.moveTo(p[0], p[1]); p = proj(lo, LAT1); c.lineTo(p[0], p[1]); }
    for (var la = -30; la <= 60; la += 30) { var q = proj(LON0, la); c.moveTo(q[0], q[1]); q = proj(LON1, la); c.lineTo(q[0], q[1]); }
    c.stroke();
    c.strokeStyle = 'rgba(57,255,136,0.08)'; c.setLineDash([2, 6]);
    c.beginPath(); var e0 = proj(LON0, 0), e1 = proj(LON1, 0); c.moveTo(e0[0], e0[1]); c.lineTo(e1[0], e1[1]); c.stroke();
    c.setLineDash([]);

    ZD.LINKS_C.forEach(function (L) {
      var cut = s && (s.regions[L[0]].alert >= 3 || s.regions[L[1]].alert >= 3);
      c.strokeStyle = cut ? 'rgba(255,46,77,0.28)' : 'rgba(52,214,255,0.10)';
      c.lineWidth = 1;
      if (cut) c.setLineDash([3, 5]);
      curvePts(L[0], L[1]).forEach(function (cp) {
        c.beginPath(); c.moveTo(cp[0][0], cp[0][1]); c.quadraticCurveTo(cp[1][0], cp[1][1], cp[2][0], cp[2][1]); c.stroke();
      });
      c.setLineDash([]);
    });

    var rad = Math.max(0.9, scale * STEP * 0.34 * view.z);
    var shares = [];
    for (var i = 0; i < N; i++) {
      if (!s) { shares.push(null); continue; }
      var st = s.regions[i], D = R[i].dev;
      shares.push({ i: st.I / D, o: st.O / D, p: st.P / D, pw: st.infra.power });
    }
    var hl = deployMode ? hover : -1;
    var pad = rad + 2;
    for (var d = 0; d < dots.length; d++) {
      var dt = dots[d], sh = shares[dt.r];
      var pt = proj(dt.lon, dt.lat);
      if (pt[0] < -pad || pt[0] > W + pad || pt[1] < -pad || pt[1] > H + pad) continue;
      var col, alpha = 1;
      var isHover = dt.r === hover, isSel = dt.r === selected;
      if (!sh) col = '#1d5a44';
      else {
        var t = dt.t;
        var iv = sh.i > 0 ? Math.max(sh.i, 0.012) : 0;
        if (t < sh.o) col = '#3a3236';
        else if (t < sh.o + iv) col = '#ff2e4d';
        else if (t < sh.o + iv + sh.p) col = '#2fb6ff';
        else col = isSel ? '#3bc488' : isHover ? '#2f9a6c' : '#1d5a44';
        if (sh.pw < 45) {
          var dark = sh.pw / 45;
          alpha = 0.25 + 0.75 * dark * (0.6 + 0.4 * Math.random());
          if (dt.f > dark + 0.15) alpha *= 0.35;
        }
      }
      if (hl >= 0 && dt.r === hl) col = '#7dffb8';
      c.globalAlpha = alpha;
      c.fillStyle = col;
      c.beginPath(); c.arc(pt[0], pt[1], rad, 0, 6.2832); c.fill();
    }
    c.globalAlpha = 1;

    if (s) {
      for (var a = 0; a < N; a++) {
        var al = s.regions[a].alert;
        if (al < 3) continue;
        c.strokeStyle = al >= 4 ? 'rgba(255,46,77,0.55)' : 'rgba(255,176,32,0.4)';
        c.setLineDash(al >= 4 ? [] : [4, 4]);
        c.lineWidth = 1;
        strokeRegion(c, a);
      }
      c.setLineDash([]);
    }
    dirty = false;
  }

  function strokeRegion(c, i) {
    R[i].poly.forEach(function (poly) {
      c.beginPath();
      poly.forEach(function (pt, k) {
        var lon = pt[0] < LON0 ? pt[0] + 360 : pt[0];
        var p = proj(lon, pt[1]);
        if (k === 0) c.moveTo(p[0], p[1]); else c.lineTo(p[0], p[1]);
      });
      c.closePath(); c.stroke();
    });
  }

  // ---------------------------------------------------------------------------
  // infrastructure icons (vector, so nothing renders as emoji)
  function drawGlyph(c, k, x, y, sz, col) {
    c.strokeStyle = col; c.fillStyle = col; c.lineWidth = Math.max(1, sz * 0.16);
    var u = sz;
    c.beginPath();
    if (k === 'power') {
      c.moveTo(x + 0.15 * u, y - 0.6 * u); c.lineTo(x - 0.35 * u, y + 0.08 * u); c.lineTo(x - 0.02 * u, y + 0.08 * u);
      c.lineTo(x - 0.15 * u, y + 0.6 * u); c.lineTo(x + 0.35 * u, y - 0.1 * u); c.lineTo(x + 0.03 * u, y - 0.1 * u); c.closePath(); c.fill();
    } else if (k === 'finance') {
      c.font = 'bold ' + Math.round(u * 1.15) + 'px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('$', x, y + u * 0.05);
    } else if (k === 'telecom') {
      c.arc(x, y + 0.2 * u, 0.13 * u, 0, 6.28); c.fill();
      c.beginPath(); c.arc(x, y + 0.2 * u, 0.38 * u, -2.5, -0.64); c.stroke();
      c.beginPath(); c.arc(x, y + 0.2 * u, 0.62 * u, -2.4, -0.74); c.stroke();
    } else if (k === 'health') {
      var a = 0.17 * u, b2 = 0.55 * u;
      c.fillRect(x - a, y - b2, a * 2, b2 * 2); c.fillRect(x - b2, y - a, b2 * 2, a * 2);
    } else if (k === 'transport') {
      c.moveTo(x - 0.5 * u, y - 0.2 * u); c.lineTo(x + 0.45 * u, y - 0.2 * u); c.moveTo(x + 0.2 * u, y - 0.42 * u); c.lineTo(x + 0.48 * u, y - 0.2 * u);
      c.moveTo(x + 0.5 * u, y + 0.22 * u); c.lineTo(x - 0.45 * u, y + 0.22 * u); c.moveTo(x - 0.2 * u, y + 0.44 * u); c.lineTo(x - 0.48 * u, y + 0.22 * u);
      c.stroke();
    } else if (k === 'water') {
      for (var w = -1; w <= 1; w++) {
        var yy = y + w * 0.3 * u;
        c.moveTo(x - 0.5 * u, yy); c.quadraticCurveTo(x - 0.25 * u, yy - 0.2 * u, x, yy); c.quadraticCurveTo(x + 0.25 * u, yy + 0.2 * u, x + 0.5 * u, yy);
      }
      c.stroke();
    }
  }

  function siteVisible(s, st, v) {
    if (infraLayer === 'off') return false;
    if (infraLayer === 'all') return true;
    if (infraLayer !== 'auto') return st.k === infraLayer;
    return v < 70 || st.trend < -0.05 || view.z >= 2.4 || st.r === selected;
  }

  function drawSites(s, now) {
    siteHits = [];
    if (!s) return;
    var sz = clamp(5.5 * Math.sqrt(view.z), 5.5, 11);
    for (var i = 0; i < sites.length; i++) {
      var st = sites[i], v = s.regions[st.r].infra[st.k];
      if (!siteVisible(s, st, v)) continue;
      var lon = st.lon < LON0 ? st.lon + 360 : st.lon, p = proj(lon, st.lat);
      if (p[0] < -20 || p[0] > W + 20 || p[1] < -20 || p[1] > H + 20) continue;
      var col = v >= 70 ? '#39ff88' : v >= 35 ? '#ffb020' : v >= 10 ? '#ff2e4d' : '#8a7f84';
      var down = v < 10;
      var x = p[0], y = p[1], r = sz + 3;
      ctx.save();
      // under attack: pulsing ring
      if (st.trend < -0.05 && !down) {
        var ph = (now / 700 + i * 0.37) % 1;
        ctx.strokeStyle = col; ctx.globalAlpha = (1 - ph) * 0.8; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(x, y, r + ph * 12, 0, 6.2832); ctx.stroke();
        ctx.globalAlpha = 1;
      }
      // badge
      ctx.fillStyle = down ? 'rgba(30,10,14,0.95)' : 'rgba(4,10,10,0.9)';
      ctx.strokeStyle = down ? (Math.sin(now / 180 + i) > 0 ? '#ff2e4d' : '#5a1020') : col;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (var h = 0; h < 6; h++) { var ang = Math.PI / 6 + h * Math.PI / 3; ctx.lineTo(x + r * Math.cos(ang), y + r * Math.sin(ang)); }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      if (v >= 70) { ctx.shadowColor = col; ctx.shadowBlur = 6; }
      drawGlyph(ctx, st.k, x, y, sz, col);
      if (down) {
        ctx.shadowBlur = 0; ctx.strokeStyle = '#ff2e4d'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(x - r * 0.6, y - r * 0.6); ctx.lineTo(x + r * 0.6, y + r * 0.6); ctx.moveTo(x + r * 0.6, y - r * 0.6); ctx.lineTo(x - r * 0.6, y + r * 0.6); ctx.stroke();
      }
      ctx.restore();
      siteHits.push({ i: i, x: x, y: y, r: r + 2 });
    }
  }

  // ---------------------------------------------------------------------------
  function frame(s, now) {
    if (tween) {
      var t = Math.min(1, (now - tween.t0) / tween.dur), e = 1 - Math.pow(1 - t, 3);
      view.z = tween.from.z + (tween.to.z - tween.from.z) * e;
      view.tx = tween.from.tx + (tween.to.tx - tween.from.tx) * e;
      view.ty = tween.from.ty + (tween.to.ty - tween.from.ty) * e;
      dirty = true;
      if (t >= 1) { tween = null; clampView(); }
    }
    if (dirty) renderLayer(s);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.drawImage(layer, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (selected >= 0) {
      ctx.save(); ctx.strokeStyle = 'rgba(57,255,136,0.85)'; ctx.lineWidth = 1.5;
      ctx.shadowColor = '#39ff88'; ctx.shadowBlur = 12; strokeRegion(ctx, selected); ctx.restore();
    }
    if (hover >= 0 && hover !== selected) {
      ctx.save(); ctx.strokeStyle = deployMode ? 'rgba(255,46,77,0.9)' : 'rgba(57,255,136,0.35)'; ctx.lineWidth = deployMode ? 1.6 : 1;
      if (deployMode) { ctx.shadowColor = '#ff2e4d'; ctx.shadowBlur = 14; }
      strokeRegion(ctx, hover); ctx.restore();
    }

    if (now - lastAmbient > 140 && ambient.length < 26) {
      lastAmbient = now;
      var L = ZD.LINKS_C[Math.floor(Math.random() * ZD.LINKS_C.length)];
      var cut = s && (s.regions[L[0]].alert >= 3 || s.regions[L[1]].alert >= 3);
      if (!cut) {
        var flip = Math.random() < 0.5;
        ambient.push({ a: flip ? L[0] : L[1], b: flip ? L[1] : L[0], t0: now, dur: 2200 + Math.random() * 2000 });
      }
    }
    drawMovers(ambient, now, function (p, t) {
      ctx.fillStyle = 'rgba(52,214,255,' + (0.55 * Math.sin(t * Math.PI)) + ')';
      ctx.fillRect(p[0] - 1, p[1] - 1, 2, 2);
    });

    drawSites(s, now);

    drawMovers(transit, now, function (p, t, m) {
      var tail = m.tail || (m.tail = []);
      tail.push(p); if (tail.length > 14) tail.shift();
      ctx.strokeStyle = m.color; ctx.lineWidth = 2; ctx.globalAlpha = 0.6;
      ctx.beginPath(); tail.forEach(function (q, k) { if (k === 0 || Math.abs(q[0] - tail[k - 1][0]) > 100) ctx.moveTo(q[0], q[1]); else ctx.lineTo(q[0], q[1]); }); ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.save(); ctx.shadowColor = m.color; ctx.shadowBlur = 12; ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(p[0], p[1], 2.6, 0, 6.2832); ctx.fill(); ctx.restore();
    });

    pings = pings.filter(function (pg) { return now - pg.t0 < pg.dur; });
    pings.forEach(function (pg) {
      var t = (now - pg.t0) / pg.dur, p = proj(pg.lon, pg.lat);
      for (var k = 0; k < 2; k++) {
        var tt = (t + k * 0.35) % 1;
        ctx.strokeStyle = pg.color; ctx.globalAlpha = (1 - tt) * 0.9; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(p[0], p[1], 6 + tt * 46, 0, 6.2832); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    });

    if (s && s.focus != null) {
      var fh = hubLL(s.focus), fp = proj(fh[0], fh[1]), rr = 20, ang = now / 900;
      ctx.save(); ctx.translate(fp[0], fp[1]); ctx.rotate(ang);
      ctx.strokeStyle = '#34d6ff'; ctx.lineWidth = 1.5; ctx.shadowColor = '#34d6ff'; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.arc(0, 0, rr, 0, 6.2832); ctx.stroke();
      for (var q2 = 0; q2 < 4; q2++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(rr - 6, 0); ctx.lineTo(rr + 8, 0); ctx.stroke(); }
      ctx.restore();
    }

    // auto-banked income: "+N" rising from the region
    pops = pops.filter(function (pp) { return now - pp.t0 < pp.dur; });
    pops.forEach(function (pp) {
      var t = (now - pp.t0) / pp.dur, p = proj(pp.lon, pp.lat), y = p[1] - 8 - t * 34;
      ctx.save();
      ctx.globalAlpha = t < 0.15 ? t / 0.15 : 1 - Math.max(0, (t - 0.55) / 0.45);
      ctx.font = 'bold ' + (pp.big ? 15 : 13) + 'px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.shadowColor = pp.color; ctx.shadowBlur = 12; ctx.fillStyle = pp.color;
      // small diamond + amount
      var dx = p[0] - (pp.big ? 22 : 18);
      ctx.beginPath(); ctx.moveTo(dx, y - 5); ctx.lineTo(dx + 5, y); ctx.lineTo(dx, y + 5); ctx.lineTo(dx - 5, y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.shadowBlur = 8; ctx.fillText(pp.text, p[0] + 4, y);
      ctx.restore();
    });

    packetHits = [];
    if (s) {
      s.packets.forEach(function (pk) {
        var lon = pk.lon < LON0 ? pk.lon + 360 : pk.lon;
        var p = proj(lon, pk.lat);
        var bob = Math.sin(now / 300 + pk.id) * 3;
        var x = p[0], y = p[1] - 16 + bob;
        var age = (s.day - pk.born) / pk.life;
        var color = pk.kind === 'red' ? '#ff2e4d' : pk.kind === 'blue' ? '#34d6ff' : '#ffb020';
        var sz = 11;
        ctx.save();
        ctx.globalAlpha = age > 0.75 ? 0.4 + 0.6 * Math.abs(Math.sin(now / 120)) : 1;
        ctx.shadowColor = color; ctx.shadowBlur = 16;
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.moveTo(x, y - sz); ctx.lineTo(x + sz, y); ctx.lineTo(x, y + sz); ctx.lineTo(x - sz, y); ctx.closePath(); ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(x, y - sz - 4); ctx.lineTo(x + sz + 4, y); ctx.lineTo(x, y + sz + 4); ctx.lineTo(x - sz - 4, y); ctx.closePath();
        ctx.globalAlpha *= 0.35 + 0.3 * Math.sin(now / 200 + pk.id); ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#05080a'; ctx.font = 'bold 10px ' + FONT;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(pk.kind === 'blue' ? 'i' : '+' + pk.val, x, y + 0.5);
        ctx.restore();
        packetHits.push({ id: pk.id, x: x, y: y, r: sz + 8 });
      });
    }
  }

  function drawMovers(list, now, fn) {
    for (var i = list.length - 1; i >= 0; i--) {
      var m = list[i], t = (now - m.t0) / m.dur;
      if (t >= 1) { list.splice(i, 1); continue; }
      var segs = curvePts(m.a, m.b); // recomputed so movers follow pan/zoom
      var p = segs.length === 1 ? bez(segs[0], t) : (t < 0.5 ? bez(segs[0], t) : bez(segs[1], t));
      fn(p, t, m);
    }
  }

  // ---------------------------------------------------------------------------
  function regionAt(x, y) {
    var ll = unproj(x, y);
    var best = -1, bd = (STEP * 1.2) * (STEP * 1.2);
    for (var i = 0; i < dots.length; i++) {
      var d = dots[i], dx = d.lon - ll[0], dy = d.lat - ll[1], dd = dx * dx + dy * dy;
      if (dd < bd) { bd = dd; best = d.r; }
    }
    return best;
  }
  function hitList(list, x, y) {
    for (var i = list.length - 1; i >= 0; i--) { var h = list[i]; if (Math.hypot(x - h.x, y - h.y) <= h.r) return h; }
    return null;
  }

  // ---------------------------------------------------------------------------
  // pointer: drag to pan, wheel / pinch / double-click to zoom
  function bindInput() {
    var pointers = {}, start = null, pinch = null;
    cv.style.touchAction = 'none';
    cv.addEventListener('pointerdown', function (e) {
      pointers[e.pointerId] = { x: e.offsetX, y: e.offsetY };
      var ids = Object.keys(pointers);
      if (ids.length === 1) { start = { x: e.offsetX, y: e.offsetY }; dragMoved = false; }
      if (ids.length === 2) {
        var a = pointers[ids[0]], b = pointers[ids[1]];
        pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) }; dragMoved = true;
      }
      try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    });
    cv.addEventListener('pointermove', function (e) {
      var prev = pointers[e.pointerId];
      if (!prev) return;
      var ids = Object.keys(pointers);
      if (ids.length >= 2 && pinch) {
        pointers[e.pointerId] = { x: e.offsetX, y: e.offsetY };
        var a = pointers[ids[0]], b = pointers[ids[1]];
        var d = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinch.d > 0) zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, d / pinch.d);
        pinch.d = d;
        return;
      }
      if (start && !dragMoved && Math.hypot(e.offsetX - start.x, e.offsetY - start.y) > 5) { dragMoved = true; cv.classList.add('dragging'); }
      if (dragMoved) panBy(e.offsetX - prev.x, e.offsetY - prev.y);
      pointers[e.pointerId] = { x: e.offsetX, y: e.offsetY };
    });
    function up(e) {
      delete pointers[e.pointerId];
      if (Object.keys(pointers).length < 2) pinch = null;
      if (!Object.keys(pointers).length) { start = null; cv.classList.remove('dragging'); }
    }
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', function (e) {
      e.preventDefault();
      var dy = e.deltaMode === 1 ? e.deltaY * 30 : e.deltaY;
      zoomAt(e.offsetX, e.offsetY, Math.exp(-dy * 0.0016));
    }, { passive: false });
    cv.addEventListener('dblclick', function (e) {
      // rapid clicks on packets/markers shouldn't zoom the map
      if (deployMode || performance.now() - lastInteract < 450 || hitList(packetHits, e.offsetX, e.offsetY)) return;
      zoomAt(e.offsetX, e.offsetY, 1.9);
    });
  }

  ZD.Map = {
    init: function (canvas) {
      cv = canvas; ctx = cv.getContext('2d');
      FONT = getComputedStyle(document.body).fontFamily || 'monospace';
      layer = document.createElement('canvas'); lctx = layer.getContext('2d');
      buildDots(); resize(); bindInput();
      window.addEventListener('resize', resize);
    },
    setInsets: function (o) { for (var k in o) insets[k] = o[k]; resize(); },
    resize: resize,
    frame: frame,
    invalidate: function () { dirty = true; },
    regionAt: regionAt,
    packetAt: function (x, y) { var h = hitList(packetHits, x, y); return h ? h.id : null; },
    popBits: function (lon, lat, text, color, big) {
      if (pops.length > 20) pops.shift();
      pops.push({ lon: lon < LON0 ? lon + 360 : lon, lat: lat, text: text, color: color, big: !!big, t0: performance.now(), dur: big ? 2000 : 1500 });
    },
    dropPacket: function (id) { packetHits = packetHits.filter(function (h) { return h.id !== id; }); },
    siteAt: function (x, y) { var h = hitList(siteHits, x, y); return h ? sites[h.i] : null; },
    setHover: function (i) { if (i !== hover) { hover = i; dirty = true; } },
    setSelected: function (i) { if (i !== selected) { selected = i; dirty = true; } },
    getSelected: function () { return selected; },
    setDeployMode: function (b) { deployMode = b; dirty = true; },
    noteInteract: function () { lastInteract = performance.now(); },
    consumeDrag: function () { var d = dragMoved; dragMoved = false; return d; },
    transmit: function (a, b, color, dur) {
      if (transit.length > 40) return;
      transit.push({ a: a, b: b, t0: performance.now(), dur: dur || 1500, color: color || '#ff2e4d' });
    },
    ping: function (r, color, dur) { var h = hubLL(r); pings.push({ lon: h[0], lat: h[1], color: color || '#ff2e4d', t0: performance.now(), dur: dur || 1800 }); },
    pingSite: function (r, k, color) {
      for (var i = 0; i < sites.length; i++) if (sites[i].r === r && sites[i].k === k) {
        var st = sites[i]; pings.push({ lon: st.lon < LON0 ? st.lon + 360 : st.lon, lat: st.lat, color: color || '#fff36b', t0: performance.now(), dur: 2200 });
      }
    },
    // called once per simulated day: tracks which sites are being damaged
    tickUpdate: function (s) {
      for (var i = 0; i < sites.length; i++) {
        var st = sites[i], v = s.regions[st.r].infra[st.k];
        st.trend = v - st.prev; st.prev = v;
      }
    },
    resetSites: function () { sites.forEach(function (st) { st.prev = 100; st.trend = 0; }); },
    zoomIn: function () { zoomAt(W / 2, insets.top + (H - insets.top - insets.bottom) / 2, 1.5); },
    zoomOut: function () { zoomAt(W / 2, insets.top + (H - insets.top - insets.bottom) / 2, 1 / 1.5); },
    resetView: function () { animateTo(1, 0, 0); },
    focusRegion: focusRegion,
    get zoom() { return view.z; },
    setInfraLayer: function (m) { infraLayer = m; },
    get infraLayer() { return infraLayer; },
    hubScreen: function (i) { var h = hubLL(i); return proj(h[0], h[1]); },
    project: function (lon, lat) { return proj(lon < LON0 ? lon + 360 : lon, lat); },
    debugSites: function () { return sites; }
  };
})(window.ZD);
