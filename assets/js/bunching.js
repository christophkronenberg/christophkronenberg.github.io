/* Bunching at a kink in the income tax schedule: four small simulations.
   Preferences are quasi-linear and isoelastic as in Saez (2010): a taxpayer with
   ability n chooses taxable income z = n (1 - tau)^e on a linear budget line,
   where e is the elasticity of taxable income. */
(function () {
  "use strict";
  if (!document.getElementById("bu-tool")) return;

  var NS = "http://www.w3.org/2000/svg";
  function qs(id) { return document.getElementById(id); }
  function el(name, attrs, text) {
    var e = document.createElementNS(NS, name);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function nf(x, d) {
    if (!isFinite(x)) return "–";
    if (Math.abs(x) < 0.5 * Math.pow(10, -d)) x = 0;
    return new Intl.NumberFormat("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }).format(x).replace("-", "−");
  }
  function fx(v) { return nf(v, 0); }

  // A range slider and a number box that stay in sync; returns a getter for the value.
  function slider(id, cb) {
    var r = qs(id + "-range"), n = qs(id + "-num");
    function clamp(v) { return Math.min(Math.max(v, parseFloat(n.min)), parseFloat(n.max)); }
    r.addEventListener("input", function () { n.value = r.value; cb(); });
    n.addEventListener("input", function () { var v = parseFloat(n.value); if (isFinite(v)) { r.value = clamp(v); cb(); } });
    return function () { var v = parseFloat(n.value); return isFinite(v) ? clamp(v) : parseFloat(r.value); };
  }

  /* ---------- Model ---------- */

  // Income response of the marginal buncher: (k + dz) / k = ((1 - t1) / (1 - t2))^e.
  function dzOf(k, t1, t2, e) { return k * (Math.pow((1 - t1) / (1 - t2), e) - 1); }
  // Lecture formula: e = (dz / k) / log((1 - t1) / (1 - t2)).
  function eFromDz(dz, k, t1, t2) { var L = Math.log((1 - t1) / (1 - t2)); return L > 1e-12 ? dz / k / L : NaN; }

  // Frictions as in the simulations of Bosch, Dekker and Strohmaier (2020): a buncher ends up at
  // k + s k (mu - 0.8) with mu ~ Beta(5, 2), so more bunchers land just below k.
  var KERNEL = (function () {
    var out = [], tot = 0, M = 40, i, mu, w;
    for (i = 0; i < M; i++) { mu = (i + 0.5) / M; w = 30 * Math.pow(mu, 4) * (1 - mu); out.push({ mu: mu, w: w }); tot += w; }
    out.forEach(function (o) { o.w /= tot; });
    return out;
  })();

  // Expected number of taxpayers per income bin after the kink is introduced.
  // o: k, t1, t2, e, s (friction size as a share of k), a (share who do not adjust), h0, lo, w, nb.
  function masses(o) {
    var m = [], j, hi = o.lo + o.nb * o.w, st = 5;
    for (j = 0; j < o.nb; j++) m.push(0);
    function add(z, x) { var i = Math.floor((z - o.lo) / o.w); if (i >= 0 && i < o.nb) m[i] += x; }
    var dz = dzOf(o.k, o.t1, o.t2, o.e), r = Math.pow((1 - o.t2) / (1 - o.t1), o.e), B = 0;
    for (var z0 = o.lo + st / 2; z0 < hi / r + o.w; z0 += st) {
      var x = o.h0(z0) * st;
      add(z0, x * o.a);                       // cannot adjust: stays where it is
      x *= 1 - o.a;
      if (z0 <= o.k) add(z0, x);              // below k: unaffected
      else if (z0 <= o.k + dz) B += x;        // between k and k + dz: bunches
      else add(z0 * r, x);                    // above: earns a little less
    }
    if (o.s > 0) KERNEL.forEach(function (c) { add(o.k + o.s * o.k * (c.mu - 0.8), B * c.w); });
    else add(o.k, B);
    return { m: m, B: B, dz: dz };
  }

  /* ---------- Charts ---------- */

  function niceStep(span, n) {
    var s = Math.pow(10, Math.floor(Math.log10(span / n))), r = span / n / s;
    return s * (r >= 7.5 ? 10 : r >= 3.5 ? 5 : r >= 1.5 ? 2 : 1);
  }
  var clipN = 0;
  function frame(svg, xd, yd, xlab, ylab, xf, yf) {
    Array.prototype.slice.call(svg.childNodes).forEach(function (c) { if (c.nodeName.toLowerCase() !== "desc") svg.removeChild(c); });
    var box = { l: 62, r: 494, t: 12, b: 300 }, i;
    var sx = function (x) { return box.l + (x - xd[0]) / (xd[1] - xd[0]) * (box.r - box.l); };
    var sy = function (y) { return box.b - (y - yd[0]) / (yd[1] - yd[0]) * (box.b - box.t); };
    var g = el("g", { "class": "axes" });
    var ys = niceStep(yd[1] - yd[0], 5), xs = niceStep(xd[1] - xd[0], 5);
    for (i = Math.ceil(yd[0] / ys - 1e-9); i * ys <= yd[1] + 1e-9; i++) {
      g.appendChild(el("line", { x1: box.l, x2: box.r, y1: sy(i * ys), y2: sy(i * ys), "class": "grid" }));
      g.appendChild(el("text", { x: box.l - 6, y: sy(i * ys) + 4, "text-anchor": "end", "class": "tick" }, yf(i * ys, ys)));
    }
    for (i = Math.ceil(xd[0] / xs - 1e-9); i * xs <= xd[1] + 1e-9; i++)
      g.appendChild(el("text", { x: sx(i * xs), y: box.b + 16, "text-anchor": "middle", "class": "tick" }, xf(i * xs, xs)));
    g.appendChild(el("line", { x1: box.l, x2: box.r, y1: box.b, y2: box.b, "class": "axis" }));
    g.appendChild(el("line", { x1: box.l, x2: box.l, y1: box.t, y2: box.b, "class": "axis" }));
    g.appendChild(el("text", { x: (box.l + box.r) / 2, y: box.b + 36, "text-anchor": "middle", "class": "axis-label" }, xlab));
    g.appendChild(el("text", { x: 14, y: (box.t + box.b) / 2, "text-anchor": "middle", transform: "rotate(-90 14 " + (box.t + box.b) / 2 + ")", "class": "axis-label" }, ylab));
    svg.appendChild(g);
    var id = "bu-clip-" + (++clipN), cp = el("clipPath", { id: id });
    cp.appendChild(el("rect", { x: box.l, y: box.t, width: box.r - box.l, height: box.b - box.t }));
    svg.appendChild(cp);
    var plot = el("g", { "clip-path": "url(#" + id + ")" }), top = el("g", { "class": "labels" });
    svg.appendChild(plot); svg.appendChild(top);
    return { sx: sx, sy: sy, box: box, plot: plot, top: top };
  }
  function path(F, pts, cls) {
    F.plot.appendChild(el("path", { d: pts.map(function (p, i) { return (i ? "L" : "M") + F.sx(p[0]).toFixed(1) + "," + F.sy(p[1]).toFixed(1); }).join(""), "class": cls }));
  }
  function grid(a, b, n) { var out = []; for (var i = 0; i <= n; i++) out.push(a + (b - a) * i / n); return out; }
  function kMarker(F, x, label, row) {
    F.plot.appendChild(el("line", { x1: F.sx(x), x2: F.sx(x), y1: F.box.t, y2: F.box.b, "class": "kline" }));
    F.top.appendChild(el("text", { x: F.sx(x) + 4, y: F.box.t + 12 + 14 * (row || 0), "class": "note-label strong" }, label));
  }
  function setKpi(id, value, label) { qs(id).textContent = value; if (label !== undefined) qs(id + "-label").innerHTML = label; }

  // Per step: the current values P, the results S of the last draw, set(values) and redraw(),
  // used by the prediction mode and the tasks at the end of this file.
  var W = {};
  function done(p, S, P) { var w = W[p]; w.S = S; w.P = P; if (w.learn) w.learn.update(S, P, JSON.stringify(P)); }
  function setInputs(p, v) {
    Object.keys(v).forEach(function (k) {
      var n = qs(p + "-" + k + "-num"), r = qs(p + "-" + k + "-range");
      if (n) { n.value = v[k]; r.value = v[k]; }
    });
  }

  /* ---------- Step 1: one taxpayer ---------- */

  (function () {
    var k = 50000, t1 = 0.42;
    var g = { z0: slider("w1-z0", draw), t2: slider("w1-t2", draw), e: slider("w1-e", draw) };
    function draw() {
      var z0 = g.z0(), t2 = g.t2(), e = g.e();
      var n = z0 / Math.pow(1 - t1, e), dz = dzOf(k, t1, t2, e);
      var z1 = z0 <= k ? z0 : (z0 <= k + dz ? k : n * Math.pow(1 - t2, e));
      var cL = function (z) { return (1 - t1) * z; };
      var cK = function (z) { return z <= k ? cL(z) : cL(k) + (1 - t2) * (z - k); };
      var v = function (z) { return n / (1 + 1 / e) * Math.pow(z / n, 1 + 1 / e); };
      var xd = [k - 10000, k + 10000], yd = [cL(xd[0]) - 1500, cL(xd[1]) + 1500];
      var F = frame(qs("w1-plot"), xd, yd, "Taxable income z (euros)", "Consumption c (euros)", fx, fx);
      path(F, [[k, cL(k)], [xd[1], cL(xd[1])]], "budget-cf");
      path(F, [[xd[0], cL(xd[0])], [k, cL(k)], [xd[1], cK(xd[1])]], "budget");
      function ic(zp, cp, cls) { path(F, grid(xd[0], xd[1], 200).map(function (z) { return [z, cp + v(z) - v(zp)]; }), cls); }
      var moved = Math.abs(z1 - z0) > 0.5;
      if (moved) ic(z0, cL(z0), "indiff before");
      ic(z1, cK(z1), "indiff");
      kMarker(F, k, "k", 0);
      if (dz > 1) kMarker(F, k + dz, "k + dz", 1);
      if (moved) F.top.appendChild(el("circle", { cx: F.sx(z0), cy: F.sy(cL(z0)), r: 5, "class": "pt opt open" }));
      F.top.appendChild(el("circle", { cx: F.sx(z1), cy: F.sy(cK(z1)), r: 5.5, "class": "pt opt" }));
      var txt;
      if (z0 <= k) txt = "Without the kink this taxpayer earns " + fx(z0) + " euros, below k. The kink changes nothing: the taxpayer stays at " + fx(z0) + " euros, like taxpayer L in the lecture.";
      else if (z0 <= k + dz) txt = "Without the kink: " + fx(z0) + " euros. With the kink, the taxpayer reduces taxable income to k = " + fx(k) + " euros and bunches. Everyone between k and k + dz = " + fx(k + dz) + " euros does the same.";
      else txt = "Without the kink: " + fx(z0) + " euros. With the kink: " + fx(z1) + " euros. The taxpayer earns less but stays above k, because " + fx(z0) + " euros is above k + dz = " + fx(k + dz) + " euros.";
      qs("w1-out").textContent = txt;
      qs("w1-desc").textContent = "Budget set with a kink at k = " + fx(k) + " euros. " + txt;
      var r = Math.pow((1 - t1) / (1 - t2), e);
      qs("w1-calc").textContent = "dz = k · (((1 − τ₁) / (1 − τ₂))^e − 1) = " + fx(k) + " · ((" + nf(1 - t1, 2) + " / " + nf(1 - t2, 2) + ")^" + nf(e, 2) +
        " − 1) = " + fx(k) + " · (" + nf(r, 4) + " − 1) = " + fx(dz) + " euros, so the marginal buncher earns k + dz = " + fx(k + dz) + " euros without the kink. " +
        (z0 <= k ? "z₀ = " + fx(z0) + " ≤ k: the choice stays at z₀." :
         z0 <= k + dz ? "k < z₀ = " + fx(z0) + " ≤ k + dz: the taxpayer chooses k." :
         "z₀ = " + fx(z0) + " > k + dz: z = z₀ · ((1 − τ₂) / (1 − τ₁))^e = " + fx(z0) + " · " + nf(1 / r, 4) + " = " + fx(z1) + " euros.");
      done("w1", { z0: z0, t2: t2, e: e, dz: dz, z1: z1 }, { z0: z0, t2: t2, e: e });
    }
    W.w1 = { set: function (v) { setInputs("w1", v); draw(); }, redraw: function () { draw(); } };
    draw();
  })();

  /* ---------- Steps 2 and 3: the income distribution ---------- */

  function densityWidget(p, frictions) {
    var k = 50000, t1 = 0.42, w = 500, Zm = 20, nb = 2 * Zm + 1, lo = k - (Zm + 0.5) * w;
    var h0 = function (z) { return 2 * Math.exp(-(z - k) / 20000); };
    var g = { e: slider(p + "-e", draw), t2: slider(p + "-t2", draw) };
    if (frictions) { g.s = slider(p + "-s", draw); g.a = slider(p + "-a", draw); }
    function draw() {
      var e = g.e(), t2 = g.t2(), s = frictions ? g.s() / 100 : 0, a = frictions ? g.a() / 100 : 0;
      var R = masses({ k: k, t1: t1, t2: t2, e: e, s: s, a: a, h0: h0, lo: lo, w: w, nb: nb });
      var xd = [lo, lo + nb * w], ymax = h0(xd[0]);
      R.m.forEach(function (x) { ymax = Math.max(ymax, x / w); });
      var F = frame(qs(p + "-plot"), xd, [0, ymax * 1.08], "Taxable income z (euros)", "Taxpayers per euro", fx,
        function (v, st) { return nf(v, st < 1 ? 1 : 0); });
      R.m.forEach(function (x, j) {
        var x0 = F.sx(lo + j * w), x1 = F.sx(lo + (j + 1) * w);
        F.plot.appendChild(el("rect", { x: x0 + 0.5, y: F.sy(x / w), width: Math.max(0, x1 - x0 - 1), height: F.sy(0) - F.sy(x / w), "class": "bar" }));
      });
      if (R.dz > 0) path(F, [[k, 0]].concat(grid(k, k + R.dz, 30).map(function (z) { return [z, h0(z)]; }), [[k + R.dz, 0]]), "grey-area");
      path(F, grid(xd[0], xd[1], 120).map(function (z) { return [z, h0(z)]; }), "h0");
      kMarker(F, k, "k", 0);
      F.top.appendChild(el("text", { x: F.sx(xd[1]) - 6, y: F.sy(h0(xd[1])) - 8, "text-anchor": "end", "class": "note-label strong" }, "h₀(z)"));
      var Bobs = R.B, dzhat = Bobs / h0(k), ehat = eFromDz(dzhat, k, t1, t2);
      var calc = "dz ≈ B / h₀(k) = " + fx(Bobs) + " / 2 = " + fx(dzhat) + " euros. e = (dz / k) / log((1 − τ₁) / (1 − τ₂)) = (" +
        fx(dzhat) + " / " + fx(k) + ") / log(" + nf(1 - t1, 2) + " / " + nf(1 - t2, 2) + ") = " + nf(ehat, 3) + ".";
      if (!frictions) {
        setKpi(p + "-dz", fx(R.dz) + " €");
        setKpi(p + "-B", fx(R.B));
        setKpi(p + "-e", nf(ehat, 3));
      } else {
        setKpi(p + "-B", fx(Bobs));
        setKpi(p + "-e", nf(ehat, 3));
        setKpi(p + "-true", nf(e, 3));
      }
      qs(p + "-calc").textContent = (frictions ? "From the observed bunchers: " : "") + calc;
      qs(p + "-desc").textContent = "Income distribution with a kink at k = " + fx(k) + " euros: " + fx(Bobs) + " taxpayers bunch around k.";
      var P = { e: e, t2: t2 };
      if (frictions) { P.s = g.s(); P.a = g.a(); }
      done(p, { e: e, t2: t2, s: s, a: a, dz: R.dz, B: Bobs, ehat: ehat }, P);
    }
    W[p] = { set: function (v) { setInputs(p, v); draw(); }, redraw: function () { draw(); } };
    draw();
  }
  densityWidget("w2", false);
  densityWidget("w3", true);

  /* ---------- Step 4: estimation ---------- */

  function rng(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function gauss(r) { return Math.sqrt(-2 * Math.log(r() || 1e-12)) * Math.cos(2 * Math.PI * r()); }
  function invert(A) {
    var n = A.length, M = A.map(function (row, i) { return row.concat(row.map(function (_, j) { return i === j ? 1 : 0; })); }), c, r, i;
    for (c = 0; c < n; c++) {
      var piv = c;
      for (r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[piv][c])) piv = r;
      var tmp = M[c]; M[c] = M[piv]; M[piv] = tmp;
      var d = M[c][c];
      for (i = 0; i < 2 * n; i++) M[c][i] /= d;
      for (r = 0; r < n; r++) if (r !== c) { var f = M[r][c]; for (i = 0; i < 2 * n; i++) M[r][i] -= f * M[c][i]; }
    }
    return M.map(function (row) { return row.slice(n); });
  }

  (function () {
    var k = 54163, t1 = 0.42, t2 = 0.52, w = 138, Zm = 36, nb = 2 * Zm + 1, lo = k - (Zm + 0.5) * w;
    var L = Math.log((1 - t1) / (1 - t2));
    var h0 = function (z) { return 1500 / w * Math.exp(-(z - k) / 10000); };
    var g = { e: slider("w4-e", draw), s: slider("w4-s", draw), a: slider("w4-a", draw),
              l: slider("w4-l", draw), u: slider("w4-u", draw), q: slider("w4-q", draw) };
    var seed = 1, band = qs("w4-band");
    qs("w4-new").addEventListener("click", function () { seed++; draw(); });
    band.addEventListener("change", draw);

    function sample(m, sd) { var r = rng(sd); return m.map(function (x) { return Math.max(0, Math.round(x + Math.sqrt(x) * gauss(r))); }); }
    // Polynomial of order q in Z_j through the bins outside the window [l, u]; prediction and its standard error for every bin.
    function estimate(N, l, u, q) {
      var p = q + 1, X = [], XtX = [], Xty = [], i, j, c, n = 0;
      for (j = 0; j < nb; j++) { var z = (j - Zm) / Zm, row = []; for (i = 0; i < p; i++) row.push(Math.pow(z, i)); X.push(row); }
      for (i = 0; i < p; i++) { Xty.push(0); XtX.push([]); for (c = 0; c < p; c++) XtX[i].push(0); }
      for (j = 0; j < nb; j++) {
        var Z = j - Zm;
        if (Z >= l && Z <= u) continue;
        n++;
        for (i = 0; i < p; i++) { Xty[i] += X[j][i] * N[j]; for (c = 0; c < p; c++) XtX[i][c] += X[j][i] * X[j][c]; }
      }
      var inv = invert(XtX), beta = inv.map(function (row) { return row.reduce(function (s, x, c) { return s + x * Xty[c]; }, 0); });
      var pred = X.map(function (row) { return row.reduce(function (s, x, c) { return s + x * beta[c]; }, 0); });
      var rss = 0;
      for (j = 0; j < nb; j++) if (j - Zm < l || j - Zm > u) rss += Math.pow(N[j] - pred[j], 2);
      var s2 = rss / Math.max(1, n - p);
      var se = X.map(function (row) {
        var v = 0; for (i = 0; i < p; i++) for (c = 0; c < p; c++) v += row[i] * inv[i][c] * row[c];
        return Math.sqrt(Math.max(0, s2 * v));
      });
      var B = 0, avg = 0;
      for (j = Zm + l; j <= Zm + u; j++) { B += N[j] - pred[j]; avg += pred[j]; }
      avg /= u - l + 1;
      var b = B / avg;
      return { pred: pred, se: se, B: B, avg: avg, b: b, e: b * w / (k * L) };
    }

    function draw() {
      var e = g.e(), s = g.s() / 100, a = g.a() / 100, l = Math.round(g.l()), u = Math.round(g.u()), q = Math.round(g.q());
      var R = masses({ k: k, t1: t1, t2: t2, e: e, s: s, a: a, h0: h0, lo: lo, w: w, nb: nb });
      var N = sample(R.m, seed), est = estimate(N, l, u, q), i, j;

      var es = [];
      for (i = 0; i < 200; i++) es.push(estimate(sample(R.m, 10000 + i), l, u, q).e);
      var mean = es.reduce(function (s, x) { return s + x; }, 0) / es.length;
      var sd = Math.sqrt(es.reduce(function (s, x) { return s + (x - mean) * (x - mean); }, 0) / (es.length - 1));

      var hl = {}, sugg = null;
      if (band.checked) {
        var up = est.pred.map(function (x, j) { return x + 1.96 * est.se[j]; });
        if (N[Zm] > up[Zm]) {
          var lj = Zm, uj = Zm;
          while (lj - 1 >= 0 && N[lj - 1] > up[lj - 1]) lj--;
          while (uj + 1 < nb && N[uj + 1] > up[uj + 1]) uj++;
          for (j = lj; j <= uj; j++) hl[j] = true;
          sugg = [lj - Zm, uj - Zm];
        }
      }

      var ymax = 0; N.forEach(function (x) { ymax = Math.max(ymax, x); });
      var F = frame(qs("w4-plot"), [-Zm - 0.5, Zm + 0.5], [0, ymax * 1.08], "Distance to k in bins of 138 euros (Zⱼ)", "Taxpayers per bin (Nⱼ)",
        function (v) { return nf(v, 0); }, function (v) { return nf(v, 0); });
      F.plot.appendChild(el("rect", { x: F.sx(l - 0.5), y: F.box.t, width: F.sx(u + 0.5) - F.sx(l - 0.5), height: F.box.b - F.box.t, "class": "window" }));
      if (band.checked) {
        var top = [], bot = [];
        for (j = 0; j < nb; j++) { top.push([j - Zm, est.pred[j] + 1.96 * est.se[j]]); bot.unshift([j - Zm, est.pred[j] - 1.96 * est.se[j]]); }
        path(F, top.concat(bot), "band");
      }
      path(F, est.pred.map(function (x, j) { return [j - Zm, x]; }), "fit");
      N.forEach(function (x, j) { F.top.appendChild(el("circle", { cx: F.sx(j - Zm), cy: F.sy(x), r: 2.6, "class": "dot" + (hl[j] ? " hl" : "") })); });
      F.top.appendChild(el("text", { x: F.sx(0), y: F.box.t + 12, "text-anchor": "middle", "class": "note-label strong" }, "k"));

      setKpi("w4-B", fx(est.B));
      setKpi("w4-b", nf(est.b, 2));
      setKpi("w4-e", nf(est.e, 4), "ê in this sample; the true e is " + nf(e, 3));
      var denom = k * L;
      qs("w4-calc").textContent = "b̂ = B̂ / average N̂ⱼ in the window = " + fx(est.B) + " / " + fx(est.avg) + " = " + nf(est.b, 2) +
        ". ê = b̂ · 138 / (k · log(0.58 / 0.48)) = " + nf(est.b, 2) + " · 138 / " + fx(denom) + " = " + nf(est.e, 4) + ".";
      qs("w4-rep").textContent = "Across 200 simulated samples with these settings: mean ê = " + nf(mean, 4) + ", standard deviation " + nf(sd, 4) + ". True e = " + nf(e, 3) + ".";
      qs("w4-sugg").textContent = !band.checked ? "" : (sugg ? "Bins next to k above the band: from " + nf(sugg[0], 0) + " to " + nf(sugg[1], 0) + ". Together they suggest the bunching window." :
        "The bin at k is not above the band, so the band suggests no bunching window for this sample.");
      qs("w4-desc").textContent = "Simulated taxpayers per bin around k = " + fx(k) + " euros with a fitted polynomial of order " + q + " and a bunching window from " + l + " to " + u + " bins. Estimated elasticity " + nf(est.e, 4) + ".";
      done("w4", { e: e, l: l, u: u, q: q, B: est.B, b: est.b, ehat: est.e, mean: mean, sd: sd, sugg: sugg, band: band.checked },
        { l: l, u: u, q: q, e: e, s: g.s(), a: g.a(), band: band.checked, seed: seed });
    }
    W.w4 = { set: function (v) {
      setInputs("w4", v);
      if ("band" in v) band.checked = !!v.band;
      if ("seed" in v) seed = v.seed;
      draw();
    }, redraw: function () { draw(); } };
    draw();
  })();

  /* ---------- Prediction mode and tasks for each step ---------- */

  function en(x) { return { en: x }; }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function dz1(t2, e) { return dzOf(50000, 0.42, t2, e); }
  // The same model as steps 2 and 3: bunchers B and the elasticity computed from them.
  function density(e, t2, s, a) {
    var k = 50000, w = 500, Zm = 20, nb = 2 * Zm + 1, lo = k - (Zm + 0.5) * w;
    var h0 = function (z) { return 2 * Math.exp(-(z - k) / 20000); };
    var R = masses({ k: k, t1: 0.42, t2: t2, e: e, s: s, a: a, h0: h0, lo: lo, w: w, nb: nb });
    return { B: R.B, e: eFromDz(R.B / h0(k), k, 0.42, t2) };
  }
  function same(x, y) { return Math.abs(x - y) < 1e-9; }
  function euros(x) { return fx(x) + " euros"; }
  var LEARN = {
    w1: {
      question: function (S) {
        return { text: en("Where does this taxpayer end up with the kink (taxable income in euros)?"), min: 41000, max: 59000, step: 100, start: S.z0,
                 unit: en("euros"), answer: S.z1, tol: 150, show: euros, gap: euros };
      },
      tasks: [
        { type: "number", v0: { t2: 0.52, e: 0.2 },
          draw: function () { return { t2: pick([0.5, 0.52, 0.55, 0.6, 0.7]), e: pick([0.1, 0.2, 0.3, 0.5]) }; },
          setup: function (v) { return { z0: 51000, t2: v.t2, e: v.e }; },
          answer: function (v) { return dz1(v.t2, v.e); }, tol: 10, unit: en("euros"),
          text: function (v) { return en("Calculate first with a calculator: τ₂ = " + nf(v.t2, 2) + " and e = " + nf(v.e, 2) + ". How large is <b>dz</b>, the income response of the marginal buncher?"); },
          hint: en("dz = k · (((1 − τ₁) / (1 − τ₂))^e − 1) with k = 50,000 and τ₁ = 0.42."),
          ok: function (v) { var d = dz1(v.t2, v.e); return en("dz = 50,000 · ((0.58 / " + nf(1 - v.t2, 2) + ")^" + nf(v.e, 2) + " − 1) = " + euros(d) + ". Everyone who would earn between 50,000 and " + fx(50000 + d) + " euros without the kink bunches at k."); } },
        { type: "state", setup: { z0: 51000, t2: 0.52, e: 0.2 },
          text: en("τ₂ = 0.52 and e = 0.2: set z₀ to the <b>marginal buncher</b>, the highest income without the kink at which the taxpayer still ends up at k (to within 100 euros)."),
          check: function (S, P) { return same(P.t2, 0.52) && same(P.e, 0.2) && Math.abs(P.z0 - (50000 + S.dz)) <= 100; },
          hint: en("Raise z₀ step by step and watch when the filled circle leaves the kink. The calculation box gives k + dz."),
          ok: en("The marginal buncher earns k + dz ≈ " + fx(50000 + dz1(0.52, 0.2)) + " euros without the kink. This is taxpayer H in the lecture: the income response dz is what bunching measures.") }
      ]
    },
    w2: {
      question: function (S) {
        return { text: en("How many taxpayers bunch at k, B?"), min: 0, max: 12000, step: 50, start: 2000,
                 unit: en("taxpayers"), answer: S.B, tol: Math.max(100, 0.1 * S.B), show: fx, gap: fx };
      },
      tasks: [
        { type: "number", v0: { e: 0.2, t2: 0.52 },
          draw: function () { return { e: pick([0.1, 0.2, 0.3, 0.4]), t2: pick([0.52, 0.55, 0.6]) }; },
          setup: function (v) { return { e: v.e, t2: v.t2 }; },
          answer: function (v) { return 2 * dz1(v.t2, v.e); }, tol: function (v) { return 0.02 * 2 * dz1(v.t2, v.e); }, unit: en("taxpayers"),
          text: function (v) { return en("e = " + nf(v.e, 2) + ", τ₂ = " + nf(v.t2, 2) + ", h₀(k) = 2 taxpayers per euro: use the lecture's approximation <b>B ≈ h₀(k) · dz</b>. How many taxpayers bunch?"); },
          hint: en("First dz = k · (((1 − τ₁) / (1 − τ₂))^e − 1), then multiply by 2."),
          ok: function (v) { var d = dz1(v.t2, v.e), b = density(v.e, v.t2, 0, 0).B; return en("B ≈ 2 · " + fx(d) + " = " + fx(2 * d) + ". The simulation counts " + fx(b) + ": slightly fewer, because the density falls above k, so the grey area is a little smaller than the rectangle h₀(k) · dz."); } },
        { type: "choice", setup: { e: 0.2, t2: 0.52 },
          options: [{ id: "double", en: "It roughly doubles." }, { id: "quad", en: "It roughly quadruples." }, { id: "same", en: "It stays the same." }],
          answer: "double",
          text: en("Load the starting values and double e from 0.2 to 0.4. What happens to the number of bunchers <b>B</b>?"),
          hint: en("dz is roughly proportional to e, and B ≈ h₀(k) · dz."),
          ok: en("For small kinks dz ≈ k · e · log((1 − τ₁) / (1 − τ₂)) is proportional to e, so B roughly doubles. That is why B reveals e.") }
      ]
    },
    w3: {
      question: function (S) {
        return { text: en("Which elasticity does the lecture formula give from the observed bunchers? (The taxpayers who can adjust have e = " + nf(S.e, 2) + ".)"),
                 min: 0, max: 1, step: 0.01, start: 0.1, answer: S.ehat, tol: 0.02, show: function (x) { return nf(x, 3); }, gap: function (x) { return nf(x, 3); } };
      },
      tasks: [
        { type: "choice", setup: { e: 0.2, t2: 0.52, s: 0, a: 0 },
          options: [{ id: "same", en: "It stays the same." }, { id: "down", en: "It falls." }, { id: "up", en: "It rises." }],
          answer: "same",
          text: en("Load the starting values (no frictions) and raise the imprecision from 0 to 8 %. What happens to the <b>number of bunchers observed around k</b>?"),
          hint: en("Imprecision moves bunchers near k, but does it stop anyone from bunching?"),
          ok: en("The bunchers are only spread out, so their number stays the same. To count them all, the bunching window has to be wide enough to hold the hump.") },
        { type: "number", v0: { a: 40 },
          draw: function () { return { a: pick([20, 30, 40, 50, 60]) }; },
          setup: function (v) { return { e: 0.2, t2: 0.52, s: 5, a: v.a }; },
          answer: function (v) { return density(0.2, 0.52, 0.05, v.a / 100).e; }, tol: 0.005,
          text: function (v) { return en("e = 0.2 and τ₂ = 0.52, but " + v.a + " % of taxpayers cannot adjust. Predict first, then load the values: which <b>elasticity</b> does the lecture formula give from the observed bunchers (to three decimals)?"); },
          hint: function (v) { return en("Only " + (100 - v.a) + " % of the would-be bunchers move to k. Without frictions the formula gives about " + nf(density(0.2, 0.52, 0.05, 0).e, 3) + "."); },
          ok: function (v) { var e0 = density(0.2, 0.52, 0.05, 0).e; return en("About (1 − " + nf(v.a / 100, 2) + ") · " + nf(e0, 3) + " = " + nf(density(0.2, 0.52, 0.05, v.a / 100).e, 3) + ". Observed bunching measures the response reduced by frictions, not the e of those who can adjust (Chetty et al. 2011)."); } }
      ]
    },
    w4: {
      question: function (S) {
        return { text: en("Which ê does this sample give? (The true e is " + nf(S.e, 3) + ".)"), min: 0, max: 0.1, step: 0.001, start: 0.02,
                 answer: S.ehat, tol: 0.003, show: function (x) { return nf(x, 4); }, gap: function (x) { return nf(x, 4); } };
      },
      tasks: [
        { type: "choice", setup: { l: -4, u: 2, q: 3, e: 0.023, s: 1, a: 0, band: false, seed: 1 },
          options: [{ id: "small", en: "Too small" }, { id: "right", en: "About right" }, { id: "large", en: "Too large" }],
          answer: "small",
          text: en("Load the starting values and shrink the window to l = u = 0. Is ê now too small, about right or too large compared with the true e = 0.023?"),
          hint: en("Bunchers in bins next to k now lie outside the window. What do they do to the fitted curve, and are they counted?"),
          ok: en("Too small: the bunchers next to k are not counted, and they pull the fitted curve up, which shrinks the gap inside the window.") },
        { type: "state", setup: { l: -4, u: 2, q: 3, e: 0.023, s: 3, a: 0, band: false, seed: 1 },
          text: en("Load the starting values: the true e is 0.023, but the imprecision is now 3 %, so the hump is wider. Choose l, u and q so that the <b>mean of ê across the 200 samples</b> lies within 0.001 of 0.023 <b>and</b> its standard deviation stays below 0.004."),
          check: function (S, P) { return same(P.e, 0.023) && same(P.s, 3) && same(P.a, 0) && Math.abs(S.mean - 0.023) <= 0.001 && S.sd < 0.004; },
          hint: en("The window must hold the whole hump, but every extra bin makes the curve bridge a wider gap. A straight line (q = 1) cannot follow the curved density."),
          ok: en("A window just wide enough for the hump and a polynomial flexible enough for the density give an estimate that is right on average and not too noisy. This trade-off is why Bosch, Dekker and Strohmaier (2020) choose the window from the data.") },
        { type: "state", setup: { l: -4, u: 2, q: 3, e: 0.023, s: 1, a: 0, band: true, seed: 1 },
          text: en("Load the starting values with the 95 % band switched on. Set the window to the bins the band suggests for this sample."),
          check: function (S, P) { return S.band && S.sugg !== null && P.l === S.sugg[0] && P.u === S.sugg[1]; },
          hint: en("The text below the estimate lists the bins next to k that lie above the band. The fit changes with the window, so check the suggestion again after each change."),
          ok: en("Done. Bosch, Dekker and Strohmaier (2020) repeat this for many hidden regions and use the most frequent bounds, so the window comes from the data rather than from eyeballing.") },
        { type: "choice",
          options: [{ id: "small", en: "Too small" }, { id: "right", en: "About right" }, { id: "large", en: "Too large" }],
          answer: "large",
          text: en("Suppose a social insurance contribution also starts at k, so income above k is taxed more heavily than the tax kink alone implies. You compute ê from the tax rates only. Compared with the true response to the tax, is ê too small, about right or too large?"),
          hint: en("The bunchers respond to everything that changes at k. Which change in the marginal rate does the formula for ê use?"),
          ok: en("Too large: the bunchers respond to the tax and the contribution together, but the formula attributes all of them to the smaller change in the tax rate. This is why bunching studies check that no other rule changes at k.") }
      ]
    }
  };
  if (window.ToolLearn) {
    Object.keys(LEARN).forEach(function (p) {
      var w = W[p];
      if (!w || !qs(p + "-tasks")) return;
      w.learn = window.ToolLearn({
        prefix: p, lang: function () { return "en"; },
        body: qs(p + "-body"), bar: qs(p + "-bar"), box: qs(p + "-box"), taskList: qs(p + "-tasks"),
        question: LEARN[p].question, tasks: LEARN[p].tasks,
        apply: function (v) { w.set(v); }, rerender: function () { w.redraw(); },
        state: function () { return { S: w.S, P: w.P }; }
      });
      w.learn.relabel();
      w.redraw();
    });
  }
})();
