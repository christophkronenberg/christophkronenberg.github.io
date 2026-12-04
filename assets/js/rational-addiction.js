/* Rational addiction after Becker and Murphy (1988), in the graphical form of the lecture
   (after J. Smith, A Simplified Rational Addiction Model): addiction capital s follows
   s(t+1) = (1 - delta) s(t) + c(t), and consumption depends on s through c(s) = A (1 - exp(-k (s - s0)))
   above the threshold s0. Step 4 uses a linear version as in Becker, Grossman and Murphy (1994). */
(function () {
  "use strict";
  if (!document.getElementById("ra-tool")) return;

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
    return new Intl.NumberFormat("de-DE", { minimumFractionDigits: d, maximumFractionDigits: d }).format(x).replace("-", "−");
  }
  function slider(id, cb) {
    var r = qs(id + "-range"), n = qs(id + "-num");
    function clamp(v) { return Math.min(Math.max(v, parseFloat(n.min)), parseFloat(n.max)); }
    r.addEventListener("input", function () { n.value = r.value; cb(); });
    n.addEventListener("input", function () { var v = parseFloat(n.value); if (isFinite(v)) { r.value = clamp(v); cb(); } });
    var get = function () { var v = parseFloat(n.value); return isFinite(v) ? clamp(v) : parseFloat(r.value); };
    get.set = function (v) { r.value = v; n.value = v; };
    return get;
  }

  /* ---------- Charts ---------- */

  function niceStep(span, n) {
    var s = Math.pow(10, Math.floor(Math.log10(span / n))), r = span / n / s;
    return s * (r >= 7.5 ? 10 : r >= 3.5 ? 5 : r >= 1.5 ? 2 : 1);
  }
  var clipN = 0;
  function frame(svg, xd, yd, xlab, ylab, h) {
    Array.prototype.slice.call(svg.childNodes).forEach(function (c) { if (c.nodeName.toLowerCase() !== "desc") svg.removeChild(c); });
    var box = { l: 56, r: 494, t: 12, b: h || 300 }, i;
    var sx = function (x) { return box.l + (x - xd[0]) / (xd[1] - xd[0]) * (box.r - box.l); };
    var sy = function (y) { return box.b - (y - yd[0]) / (yd[1] - yd[0]) * (box.b - box.t); };
    var g = el("g", { "class": "axes" });
    var ys = niceStep(yd[1] - yd[0], 5), xs = niceStep(xd[1] - xd[0], 6);
    var lab = function (v, st) { return nf(v, st < 1 ? (st < 0.1 ? 2 : 1) : 0); };
    for (i = Math.ceil(yd[0] / ys - 1e-9); i * ys <= yd[1] + 1e-9; i++) {
      g.appendChild(el("line", { x1: box.l, x2: box.r, y1: sy(i * ys), y2: sy(i * ys), "class": "grid" }));
      g.appendChild(el("text", { x: box.l - 6, y: sy(i * ys) + 4, "text-anchor": "end", "class": "tick" }, lab(i * ys, ys)));
    }
    for (i = Math.ceil(xd[0] / xs - 1e-9); i * xs <= xd[1] + 1e-9; i++)
      g.appendChild(el("text", { x: sx(i * xs), y: box.b + 16, "text-anchor": "middle", "class": "tick" }, lab(i * xs, xs)));
    var y0 = yd[0] < 0 && yd[1] > 0 ? sy(0) : box.b;
    g.appendChild(el("line", { x1: box.l, x2: box.r, y1: y0, y2: y0, "class": "axis" }));
    g.appendChild(el("line", { x1: box.l, x2: box.l, y1: box.t, y2: box.b, "class": "axis" }));
    g.appendChild(el("text", { x: (box.l + box.r) / 2, y: box.b + 36, "text-anchor": "middle", "class": "axis-label" }, xlab));
    g.appendChild(el("text", { x: 14, y: (box.t + box.b) / 2, "text-anchor": "middle", transform: "rotate(-90 14 " + (box.t + box.b) / 2 + ")", "class": "axis-label" }, ylab));
    svg.appendChild(g);
    var id = "ra-clip-" + (++clipN), cp = el("clipPath", { id: id });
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
  function label(F, x, y, text, cls, anchor) {
    F.top.appendChild(el("text", { x: F.sx(x), y: F.sy(y), "text-anchor": anchor || "start", "class": "note-label " + (cls || "") }, text));
  }
  function dot(F, x, y, cls, r) { F.top.appendChild(el("circle", { cx: F.sx(x), cy: F.sy(y), r: r || 4.5, "class": "pt " + cls })); }
  function setKpi(id, value, lab) { qs(id).textContent = value; if (lab !== undefined) qs(id + "-label").innerHTML = lab; }

  /* ---------- Model of the lecture ---------- */

  var A0 = 3.4, KK = 0.8, S0 = 0.6, D0 = 0.75;   // values of the lecture's diagrams
  function cOf(s, A) { return s <= S0 ? 0 : A * (1 - Math.exp(-KK * (s - S0))); }
  // Rest points above 0: where inflow c(s) equals outflow delta s. Returns {K, S} or null.
  function rest(A, d) {
    var f = function (s) { return cOf(s, A) - d * s; }, out = [], st = 0.005, a = 0.001, fa = f(a);
    for (var b = st; b <= 20; b += st) {
      var fb = f(b);
      if ((fa < 0) !== (fb < 0)) {
        var lo = a, hi = b;
        for (var i = 0; i < 50; i++) { var m = (lo + hi) / 2; if ((f(lo) < 0) === (f(m) < 0)) lo = m; else hi = m; }
        out.push((lo + hi) / 2);
      }
      a = b; fa = fb;
    }
    return out.length >= 2 ? { K: out[0], S: out[1] } : null;
  }
  function phaseBase(F, A, d, cls) {
    path(F, [[0, 0], [8, 8 * d]], "outflow" + (cls || ""));
    path(F, [[0, 0], [S0, 0]].concat(grid(S0, 8, 120).map(function (s) { return [s, cOf(s, A)]; })), "inflow" + (cls || ""));
  }
  function phaseFrame(svg, h) { return frame(svg, [0, 6.6], [0, 5], "Suchtkapital s", "Konsum c", h); }

  /* ---------- Step 1: bathtub ---------- */

  (function () {
    var g = { c: slider("w1-c", draw), d: slider("w1-d", draw), s: slider("w1-s", draw), T: slider("w1-T", draw) };
    var stop = qs("w1-stop"); stop.addEventListener("change", draw);
    function draw() {
      var c = g.c(), d = g.d(), s0 = g.s(), T = Math.round(g.T()), N = 20, s = [s0], t;
      for (t = 0; t < N; t++) s.push((1 - d) * s[t] + (stop.checked && t >= T ? 0 : c));
      var rp = c / d, ymax = Math.max(4.6, rp * 1.15, s0 * 1.1);
      var F = frame(qs("w1-plot"), [-0.5, N + 0.5], [0, ymax], "Periode t", "Suchtkapital s");
      if (stop.checked && T <= N) {
        F.plot.appendChild(el("rect", { x: F.sx(T), y: F.box.t, width: F.sx(N + 0.5) - F.sx(T), height: F.box.b - F.box.t, "class": "stop-area" }));
        label(F, (T + N) / 2, ymax * 0.55, "kein Konsum mehr", "", "middle");
      }
      path(F, [[-0.5, rp], [N + 0.5, rp]], "rest-line");
      label(F, N, rp + ymax * 0.03, "Ruhepunkt c / δ = " + nf(rp, 2), "", "end");
      path(F, s.map(function (v, i) { return [i, v]; }), "path-line");
      s.forEach(function (v, i) { dot(F, i, v, "ref", 3); });
      setKpi("w1-rp", nf(rp, 2));
      var inflow = c, outflow = d * s0;
      setKpi("w1-flow", nf(inflow, 2) + " / " + nf(outflow, 2));
      var verdict = Math.abs(inflow - outflow) < 1e-9 ? "Zufluss = Abfluss: s bleibt, wo es ist." :
        (inflow > outflow ? "Zufluss > Abfluss: s steigt in Richtung " + nf(rp, 2) + "." : "Zufluss < Abfluss: s sinkt in Richtung " + nf(rp, 2) + ".");
      qs("w1-out").textContent = "Am Anfang: Zufluss " + nf(inflow, 2) + ", Abfluss δ · s = " + nf(d, 2) + " · " + nf(s0, 2) + " = " + nf(outflow, 2) + ". " + verdict +
        (stop.checked && T <= N ? " Ab Periode " + T + " raucht Ben nicht mehr: Jede Periode fließt der Anteil δ ab." : "");
      qs("w1-desc").textContent = "Suchtkapital über 20 Perioden bei Konsum " + nf(c, 2) + " und Abbaurate " + nf(d, 2) + ". " + qs("w1-out").textContent;
    }
    draw();
  })();

  /* ---------- Step 2: tipping point ---------- */

  (function () {
    var g = { e: slider("w2-e", draw), T: slider("w2-T", draw) };
    qs("w2-anna").addEventListener("click", function () { g.e.set(0.5); g.T.set(2); draw(); });
    qs("w2-ben").addEventListener("click", function () { g.e.set(1); g.T.set(3); draw(); });
    var R = rest(A0, D0);
    function draw() {
      var e = g.e(), T = Math.round(g.T()), N = 25, s = [0], t;
      for (t = 0; t < N; t++) s.push((1 - D0) * s[t] + cOf(s[t], A0) + (t < T ? e : 0));
      var sEnd = s[T], up = sEnd > R.K;
      var F = phaseFrame(qs("w2-phase"));
      phaseBase(F, A0, D0);
      label(F, 1.7, 0.75, "Abfluss δ · s", "outflow-label");
      label(F, 2.3, cOf(2.3, A0) + 0.3, "Zufluss c(s)", "inflow-label", "middle");
      dot(F, 0, 0, "stable"); dot(F, R.K, cOf(R.K, A0), "tip"); dot(F, R.S, cOf(R.S, A0), "stable");
      label(F, R.K + 0.12, cOf(R.K, A0) - 0.3, "K", "tip-label");
      label(F, R.S + 0.1, cOf(R.S, A0) - 0.3, "S", "strong");
      if (T > 0) {
        path(F, [[sEnd, 0], [sEnd, 4.6]], "marker-line");
        label(F, sEnd + (sEnd > 4.5 ? -0.08 : 0.08), 4.7, "nach dem Anstoß", "strong", sEnd > 4.5 ? "end" : "start");
        var tgt = up ? R.S : 0;
        if (Math.abs(sEnd - tgt) > 0.3) {
          var x1 = F.sx(sEnd), x2 = F.sx(tgt), y = F.sy(0.35), h = tgt > sEnd ? -7 : 7;
          F.top.appendChild(el("line", { x1: x1, x2: x2 + h, y1: y, y2: y, "class": "move-arrow" }));
          F.top.appendChild(el("polygon", { points: x2 + "," + y + " " + (x2 + h) + "," + (y - 4) + " " + (x2 + h) + "," + (y + 4), "class": "move-head" }));
        }
      }
      var G = frame(qs("w2-time"), [-0.5, N + 0.5], [0, 5], "Periode t", "Suchtkapital s", 230);
      if (T > 0) G.plot.appendChild(el("rect", { x: G.sx(0), y: G.box.t, width: G.sx(T) - G.sx(0), height: G.box.b - G.box.t, "class": "push-area" }));
      path(G, [[-0.5, R.K], [N + 0.5, R.K]], "k-line"); path(G, [[-0.5, R.S], [N + 0.5, R.S]], "rest-line");
      label(G, N + 0.3, R.K + 0.12, "K", "tip-label", "end"); label(G, N + 0.3, R.S + 0.12, "S", "strong", "end");
      path(G, s.map(function (v, i) { return [i, v]; }), "path-line");
      s.forEach(function (v, i) { dot(G, i, v, "ref", 2.6); });
      var txt = T === 0 ? "Ohne Anstoß bleibt das Suchtkapital bei 0: Unter der Schwelle wird nicht geraucht." :
        "Nach " + T + (T === 1 ? " Periode" : " Perioden") + " Anstoß liegt das Suchtkapital bei " + nf(sEnd, 2) + ". " +
        (up ? "Das ist über dem Kipppunkt K = " + nf(R.K, 2) + ": Zufluss > Abfluss, das Suchtkapital wächst von selbst bis S = " + nf(R.S, 2) + "."
            : "Das ist unter dem Kipppunkt K = " + nf(R.K, 2) + ": Zufluss < Abfluss, das Suchtkapital fällt zurück auf 0.");
      qs("w2-out").textContent = txt;
      qs("w2-desc").textContent = "Phasendiagramm mit Zufluss-Kurve und Abfluss-Gerade, Ruhepunkte 0, K und S. " + txt;
      qs("w2-tdesc").textContent = "Suchtkapital über 25 Perioden. " + txt;
    }
    draw();
  })();

  /* ---------- Step 3: comparative statics ---------- */

  (function () {
    var g = { A: slider("w3-A", draw), d: slider("w3-d", draw) };
    var SC = { base: [A0, D0], tax: [2.9, D0], dep: [A0, 0.95], inc: [3.9, D0] };
    Object.keys(SC).forEach(function (k) { qs("w3-" + k).addEventListener("click", function () { g.A.set(SC[k][0]); g.d.set(SC[k][1]); draw(); }); });
    var R0 = rest(A0, D0);
    function draw() {
      var A = g.A(), d = g.d(), R = rest(A, d);
      var F = phaseFrame(qs("w3-plot"));
      phaseBase(F, A0, D0, " faded");
      phaseBase(F, A, d);
      dot(F, R0.K, cOf(R0.K, A0), "tip faded", 3.5); dot(F, R0.S, cOf(R0.S, A0), "stable faded", 3.5);
      dot(F, 0, 0, "stable");
      if (R) {
        dot(F, R.K, cOf(R.K, A), "tip"); dot(F, R.S, cOf(R.S, A), "stable");
        label(F, R.K + 0.12, cOf(R.K, A) - 0.3, "K", "tip-label"); label(F, R.S + 0.1, cOf(R.S, A) - 0.3, "S", "strong");
        setKpi("w3-K", nf(R0.K, 2) + " → " + nf(R.K, 2));
        setKpi("w3-S", nf(R0.S, 2) + " → " + nf(R.S, 2));
        setKpi("w3-c", nf(cOf(R0.S, A0), 2) + " → " + nf(cOf(R.S, A), 2));
      } else {
        setKpi("w3-K", nf(R0.K, 2) + " → –"); setKpi("w3-S", nf(R0.S, 2) + " → –"); setKpi("w3-c", nf(cOf(R0.S, A0), 2) + " → 0");
      }
      var txt;
      if (!R) txt = "Die Zufluss-Kurve liegt überall unter der Abfluss-Geraden: Es gibt weder K noch S, nur Abstinenz.";
      else {
        var dK = R.K - R0.K, dS = R.S - R0.S;
        if (Math.abs(dK) < 0.005 && Math.abs(dS) < 0.005) txt = "Ausgangslage: K = " + nf(R.K, 2) + ", S = " + nf(R.S, 2) + ".";
        else txt = "K " + (dK > 0 ? "steigt" : "sinkt") + " auf " + nf(R.K, 2) + ": Man wird " + (dK > 0 ? "seltener" : "leichter") + " abhängig. S " +
          (dS > 0 ? "steigt" : "sinkt") + " auf " + nf(R.S, 2) + ": Abhängige rauchen " + (dS > 0 ? "mehr" : "weniger") + ". " +
          (dK > 0 && dS < 0 ? "K und S rücken zusammen." : (dK < 0 && dS > 0 ? "K und S rücken auseinander." : ""));
      }
      qs("w3-out").textContent = txt;
      qs("w3-desc").textContent = "Phasendiagramm, blass die Ausgangslage. " + txt;
    }
    draw();
  })();

  /* ---------- Step 4: foresight, short and long run ---------- */

  (function () {
    var beta = 0.9, gamma = 1, tMin = -4, tMax = 12, H = 60;
    var g = { th: slider("w4-th", draw), a: slider("w4-a", draw) };
    // Forward-looking: c_t = th c_{t-1} + beta th c_{t+1} - gamma p_t, solved for t = -a..H with c_{-a-1} = 0, c_{H+1} = long run.
    function rational(th, a) {
      var LR = -gamma / (1 - th - beta * th), n = H + a + 1, sub = -th, sup = -beta * th, cp = [], dp = [], c = [], i;
      for (i = 0; i < n; i++) {
        var t = i - a, d = t >= 0 ? -gamma : 0;
        if (i === n - 1) d -= sup * LR;
        var den = 1 - (i > 0 ? sub * cp[i - 1] : 0);
        cp.push(sup / den); dp.push((d - (i > 0 ? sub * dp[i - 1] : 0)) / den);
      }
      for (i = n - 1; i >= 0; i--) c[i] = dp[i] - (i < n - 1 ? cp[i] * c[i + 1] : 0);
      return { at: function (t) { return t < -a ? 0 : c[t + a]; }, LR: LR };
    }
    // Myopic comparison with the same long-run response: m_t = th (1 + beta) m_{t-1} - gamma p_t.
    function myopic(th) { var m = {}, prev = 0; for (var t = 0; t <= tMax; t++) { prev = th * (1 + beta) * prev - gamma; m[t] = prev; } return function (t) { return t < 0 ? 0 : m[t]; }; }
    function draw() {
      var th = g.th(), a = Math.round(g.a()), r = rational(th, a), m = myopic(th), t, rp = [], mp = [];
      for (t = tMin; t <= tMax; t++) { rp.push([t, r.at(t)]); mp.push([t, m(t)]); }
      var ymin = Math.min(r.LR, -1) * 1.12;
      var F = frame(qs("w4-plot"), [tMin - 0.5, tMax + 0.5], [ymin, 0.3], "Periode (Steuer gilt ab 0)", "Änderung des Konsums");
      if (a > 0) { path(F, [[-a, ymin], [-a, 0.3]], "marker-line"); label(F, -a - 0.1, 0.12, "angekündigt", "", "end"); }
      path(F, [[0, ymin], [0, 0.3]], "marker-line"); label(F, 0.1, 0.12, "Steuer gilt");
      path(F, [[tMin - 0.5, r.LR], [tMax + 0.5, r.LR]], "rest-line");
      label(F, tMax + 0.3, r.LR - (0.3 - ymin) * 0.05, "langfristig", "", "end");
      path(F, mp, "myopic-line"); path(F, rp, "path-line");
      rp.forEach(function (p) { dot(F, p[0], p[1], "ref", 2.8); });
      label(F, 3.2, m(3) + (0.3 - ymin) * 0.07, "kurzsichtig", "myopic-label");
      label(F, 0.7, r.at(1), "vorausschauend", "strong", "end");
      setKpi("w4-ann", a > 0 ? nf(r.at(-1), 2) : "–", a > 0 ? "Vorausschauend, in der Periode vor der Steuer (kurzsichtig: 0)" : "Ohne Ankündigung reagiert niemand vorher");
      setKpi("w4-sr", nf(r.at(0), 2) + " / " + nf(m(0), 2));
      setKpi("w4-lr", nf(r.LR, 2));
      qs("w4-desc").textContent = "Änderung des Konsums vor und nach einer Steuererhöhung in Periode 0, angekündigt " + a + (a === 1 ? " Periode" : " Perioden") + " vorher. Vorausschauend: " +
        nf(r.at(-1), 2) + " in der Periode davor, " + nf(r.at(0), 2) + " im ersten Jahr, langfristig " + nf(r.LR, 2) + ".";
    }
    draw();
  })();
})();
