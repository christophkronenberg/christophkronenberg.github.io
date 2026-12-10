/* Health insurance in four modules, following lectures 5 and 6 of the health economics course:
   demand for insurance, adverse selection, ex ante and ex post moral hazard.
   Utility is CRRA with coefficient rho: u(y) = (y^(1 - rho) - 1) / (1 - rho), and ln(y) for rho = 1.
   The state-space diagrams use rho = 2, that is u(y) = -1/y up to a constant, as in the lecture.
   The page text is in the HTML (one page per language); the strings below are those the charts write. */
(function () {
  "use strict";
  var root = document.getElementById("in-tool");
  if (!root) return;
  var L = root.getAttribute("lang") === "en" ? "en" : "de";
  function tx(de, en) { return L === "en" ? en : de; }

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
    return new Intl.NumberFormat(L === "en" ? "en-US" : "de-DE", { minimumFractionDigits: d, maximumFractionDigits: d }).format(x).replace("-", "−");
  }
  function f1(x) { return nf(x, 1); }
  function f2(x) { return nf(x, 2); }
  function pc(x) { return nf(100 * x, 0) + (L === "en" ? "%" : " %"); }
  var TE = tx("Tsd. €", "thousand €");
  function slider(id, cb) {
    var r = qs(id + "-range"), n = qs(id + "-num");
    function clamp(v) { return Math.min(Math.max(v, parseFloat(n.min)), parseFloat(n.max)); }
    r.addEventListener("input", function () { n.value = r.value; cb(); });
    n.addEventListener("input", function () { var v = parseFloat(n.value.replace(",", ".")); if (isFinite(v)) { r.value = clamp(v); cb(); } });
    var get = function () { var v = parseFloat(String(n.value).replace(",", ".")); return isFinite(v) ? clamp(v) : parseFloat(r.value); };
    get.set = function (v) { r.value = v; n.value = v; };
    return get;
  }
  // A group of radio buttons; returns a getter for the checked value.
  function radios(name, cb) {
    var list = root.querySelectorAll('input[name="' + name + '"]');
    Array.prototype.forEach.call(list, function (r) { r.addEventListener("change", cb); });
    var get = function () { var c = root.querySelector('input[name="' + name + '"]:checked'); return c ? c.value : null; };
    get.set = function (v) { Array.prototype.forEach.call(list, function (r) { r.checked = r.value === String(v); }); };
    return get;
  }

  /* ---------- Utility ---------- */

  function u(y, r) { return Math.abs(r - 1) < 1e-9 ? Math.log(y) : (Math.pow(y, 1 - r) - 1) / (1 - r); }
  function uinv(v, r) {
    if (Math.abs(r - 1) < 1e-9) return Math.exp(v);
    var b = v * (1 - r) + 1;
    return b > 0 ? Math.pow(b, 1 / (1 - r)) : NaN;
  }
  // Certainty equivalent of income yK if sick (probability pi) and yG if healthy.
  function ce(pi, yK, yG, r) { return uinv(pi * u(yK, r) + (1 - pi) * u(yG, r), r); }
  // Indifference curve with certainty equivalent c: Y^K as a function of Y^G.
  function icY(pi, c, yG, r) { return uinv((u(c, r) - (1 - pi) * u(yG, r)) / pi, r); }
  function bisect(f, lo, hi) {
    var flo = f(lo);
    for (var i = 0; i < 80; i++) { var m = (lo + hi) / 2, fm = f(m); if ((fm < 0) === (flo < 0)) { lo = m; flo = fm; } else hi = m; }
    return (lo + hi) / 2;
  }

  /* ---------- Charts ---------- */

  function niceStep(span, n) {
    var s = Math.pow(10, Math.floor(Math.log10(span / n))), r = span / n / s;
    return s * (r >= 7.5 ? 10 : r >= 3.5 ? 5 : r >= 1.5 ? 2 : 1);
  }
  var clipN = 0;
  function frame(svg, xd, yd, xlab, ylab, o) {
    o = o || {};
    Array.prototype.slice.call(svg.childNodes).forEach(function (c) { if (c.nodeName.toLowerCase() !== "desc") svg.removeChild(c); });
    var box = { l: 56, r: o.r || 494, t: 14, b: o.h || 300 }, i;
    var sx = function (x) { return box.l + (x - xd[0]) / (xd[1] - xd[0]) * (box.r - box.l); };
    var sy = function (y) { return box.b - (y - yd[0]) / (yd[1] - yd[0]) * (box.b - box.t); };
    var g = el("g", { "class": "axes" });
    var ys = o.ys || niceStep(yd[1] - yd[0], 5), xs = o.xs || niceStep(xd[1] - xd[0], 6);
    var lab = function (v, st) { return nf(v, st < 1 ? (st < 0.1 ? 2 : 1) : 0); };
    if (!o.noYTicks) for (i = Math.ceil(yd[0] / ys - 1e-9); i * ys <= yd[1] + 1e-9; i++) {
      g.appendChild(el("line", { x1: box.l, x2: box.r, y1: sy(i * ys), y2: sy(i * ys), "class": "grid" }));
      g.appendChild(el("text", { x: box.l - 6, y: sy(i * ys) + 4, "text-anchor": "end", "class": "tick" }, lab(i * ys, ys)));
    }
    for (i = Math.ceil(xd[0] / xs - 1e-9); i * xs <= xd[1] + 1e-9; i++)
      g.appendChild(el("text", { x: sx(i * xs), y: box.b + 16, "text-anchor": "middle", "class": "tick" }, lab(i * xs, xs)));
    g.appendChild(el("line", { x1: box.l, x2: box.r, y1: box.b, y2: box.b, "class": "axis" }));
    g.appendChild(el("line", { x1: box.l, x2: box.l, y1: box.t, y2: box.b, "class": "axis" }));
    g.appendChild(el("text", { x: (box.l + box.r) / 2, y: box.b + 36, "text-anchor": "middle", "class": "axis-label" }, xlab));
    g.appendChild(el("text", { x: 14, y: (box.t + box.b) / 2, "text-anchor": "middle", transform: "rotate(-90 14 " + (box.t + box.b) / 2 + ")", "class": "axis-label" }, ylab));
    svg.appendChild(g);
    var id = "in-clip-" + (++clipN), cp = el("clipPath", { id: id });
    cp.appendChild(el("rect", { x: box.l, y: box.t, width: box.r - box.l, height: box.b - box.t }));
    svg.appendChild(cp);
    var plot = el("g", { "clip-path": "url(#" + id + ")" }), top = el("g", { "class": "labels" });
    svg.appendChild(plot); svg.appendChild(top);
    return { sx: sx, sy: sy, box: box, plot: plot, top: top, xd: xd, yd: yd };
  }
  function d(F, pts) { return pts.map(function (p, i) { return (i ? "L" : "M") + F.sx(p[0]).toFixed(1) + "," + F.sy(p[1]).toFixed(1); }).join(""); }
  function path(F, pts, cls) { if (pts.length > 1) F.plot.appendChild(el("path", { d: d(F, pts), "class": cls })); }
  function area(F, pts, cls) { if (pts.length > 2) F.plot.appendChild(el("path", { d: d(F, pts) + "Z", "class": cls })); }
  function grid(a, b, n) { var out = []; for (var i = 0; i <= n; i++) out.push(a + (b - a) * i / n); return out; }
  function label(F, x, y, text, cls, anchor, dy) {
    F.top.appendChild(el("text", { x: F.sx(x), y: F.sy(y) + (dy || 0), "text-anchor": anchor || "start", "class": "note-label " + (cls || "") }, text));
  }
  function dot(F, x, y, cls, r) { F.top.appendChild(el("circle", { cx: F.sx(x), cy: F.sy(y), r: r || 4.5, "class": "pt " + cls })); }
  function setKpi(id, value, lab) { qs(id).textContent = value; if (lab !== undefined) qs(id + "-label").innerHTML = lab; }

  // State space: income if healthy (x) against income if sick (y), with the 45-degree line.
  function ssFrame(svg, max) {
    var F = frame(svg, [0, max], [0, max], tx("Einkommen gesund, Y", "Income if healthy, Y") + "ᴳ (" + TE + ")",
      tx("Einkommen krank, Y", "Income if sick, Y") + "ᴷ (" + TE + ")");
    path(F, [[0, 0], [max, max]], "line45");
    label(F, max * 0.97, max * 0.97, "45°", "", "end", 14);
    return F;
  }
  function icPath(F, pi, c, r, cls) {
    var pts = [], xmax = F.xd[1], top = F.yd[1] * 1.6;
    grid(1, xmax, 400).forEach(function (x) { var y = icY(pi, c, x, r); if (isFinite(y) && y > 0 && y < top) pts.push([x, y]); });
    path(F, pts, cls);
    return pts;
  }
  // Fair line through P = (Y, Y - L): (Y - pi V, Y - L + (1 - pi) V) for V from 0 to vmax.
  function fairLine(F, Y, Ls, pi, cls, vmax) {
    var v = vmax === undefined ? Ls : vmax, end = [Y - pi * v, Y - Ls + (1 - pi) * v];
    path(F, [[Y, Y - Ls], end], cls);
    return end;
  }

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
  // Calculation box under the explanation: one paragraph per line, empty lines skipped.
  function calc(p, lines) {
    var box = qs(p + "-calc");
    if (box) box.innerHTML = lines.filter(Boolean).map(function (l) { return "<p>" + l + "</p>"; }).join("");
  }

  /* ---------- Module navigation: one module at a time, chosen by the address (#m1 to #m4) ---------- */

  var mods = Array.prototype.slice.call(root.querySelectorAll(".in-mod"));
  function showModule() {
    var id = location.hash.replace("#", ""), cur = null;
    mods.forEach(function (m) { if (m.id === id) cur = m; });
    if (!cur) cur = mods[0];
    mods.forEach(function (m) { m.hidden = m !== cur; });
    Array.prototype.forEach.call(root.querySelectorAll(".in-navlist a"), function (a) {
      if (a.getAttribute("href") === "#" + cur.id) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    Array.prototype.forEach.call(root.querySelectorAll(".lang-toggle a"), function (a) {
      a.setAttribute("href", a.getAttribute("href").split("#")[0] + "#" + cur.id);
    });
    return cur;
  }
  window.addEventListener("hashchange", function () {
    var cur = showModule(), h = cur.querySelector("h2");
    if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
    var nav = qs("in-nav");
    if (nav) window.scrollTo(0, nav.getBoundingClientRect().top + window.pageYOffset - 10);
  });
  showModule();

  /* ---------- Module 1a: risk aversion and the risk premium ---------- */

  var UF = {
    lin: { u: function (y) { return y / 10; }, name: "u = Y/10" },
    sqrt: { u: function (y) { return Math.sqrt(y); }, name: "u = √Y" },
    sq: { u: function (y) { return y * y / 1000; }, name: "u = Y²/1000" },
    // 10 - 100/Y is an increasing affine transform of -1/Y (rho = 2): same preferences as in modules 1b to 3.
    inv: { u: function (y) { return 10 - 100 / y; }, name: "u = 10 − 100/Y" }
  };
  function ufInv(k, v) { return k === "lin" ? 10 * v : k === "sqrt" ? v * v : k === "inv" ? 100 / (10 - v) : Math.sqrt(1000 * v); }

  (function () {
    var g = { Y: slider("w1-Y", draw), L: slider("w1-L", draw), pi: slider("w1-pi", draw) };
    var uf = radios("w1-u", draw);
    function draw() {
      var Y = g.Y(), pi = g.pi(), k = uf() || "inv", Ls = Math.min(g.L(), k === "inv" ? Y - 1 : Y), f0 = UF[k].u;
      var yK = Y - Ls, EY = pi * yK + (1 - pi) * Y, Eu = pi * f0(yK) + (1 - pi) * f0(Y), SA = ufInv(k, Eu), RP = EY - SA, fair = pi * Ls;
      // With u = 10 - 100/Y, utility is negative below Y = 10 (down to -90 at Y = 1): extend the axis to the sick state's utility.
      var fK = f0(yK), y0 = fK >= 0 ? 0 : fK >= -10 ? 2 * Math.floor(fK / 2) : fK >= -40 ? 10 * Math.floor(fK / 10) : 20 * Math.floor(fK / 20);
      var f = function (y) { return Math.max(f0(y), y0 - 1); };
      var F = frame(qs("w1-plot"), [0, 100], [y0, 10.5], tx("Einkommen Y (", "Income Y (") + TE + ")", tx("Nutzen u(Y)", "Utility u(Y)"), { ys: y0 >= -10 ? 2 : y0 >= -40 ? 10 : 20 });
      path(F, grid(0, 100, 400).map(function (y) { return [y, f(y)]; }), "ufun");
      label(F, 99, f(99) + (k === "sq" ? -0.6 : 0.35), UF[k].name, "ufun-label", "end");
      path(F, [[yK, y0], [yK, f(yK)]], "guide"); path(F, [[Y, y0], [Y, f(Y)]], "guide");
      if (Ls > 0 && pi > 0 && pi < 1) {
        path(F, [[yK, f(yK)], [Y, f(Y)]], "chord");
        path(F, [[EY, y0], [EY, Math.max(Eu, f(EY))]], "guide");
        path(F, [[0, Eu], [Math.max(EY, SA), Eu]], "guide");
        path(F, [[SA, y0], [SA, Eu]], "guide");
        if (Math.abs(RP) > 0.05) {
          F.plot.appendChild(el("line", { x1: F.sx(Math.min(SA, EY)), x2: F.sx(Math.max(SA, EY)), y1: F.sy(y0 + 0.35), y2: F.sy(y0 + 0.35), "class": "rp-bar" }));
          label(F, (SA + EY) / 2, y0 + 0.35, tx("Risikoprämie", "Risk premium"), "rp-label", "middle", -8);
        }
        dot(F, EY, Eu, "ref", 4); dot(F, EY, f(EY), "opt", 4.5); dot(F, SA, Eu, "sa", 4.5);
        label(F, EY - 1.2, f(EY) + (k === "sq" ? -0.6 : 0.45), "u(E[Y])", "strong", "end");
        if (Math.abs(RP) > 0.05) label(F, SA - 1.2, Eu + (k === "sq" ? 0.45 : -0.6), tx("SÄ", "CE"), "rp-label", "end");
        label(F, EY + 1.2, Eu - 0.45, "E[u]", "strong");
      }
      dot(F, yK, f(yK), "ref", 4); dot(F, Y, f(Y), "ref", 4);
      label(F, yK, f(yK) + 0.4, tx("krank", "sick"), "", "middle");
      label(F, Y, f(Y) + 0.4, tx("gesund", "healthy"), "", "middle");
      setKpi("w1-EY", f2(EY)); setKpi("w1-SA", f2(SA)); setKpi("w1-RP", f2(RP));
      var att = Math.abs(RP) < 1e-9 || Ls === 0 || pi === 0 || pi === 1 ? "none" : (k === "lin" ? "neutral" : k === "sq" ? "loving" : "averse");
      var txt;
      if (Ls === 0 || pi === 0 || pi === 1) txt = tx("Ohne Risiko gibt es nichts zu versichern: Das Einkommen ist sicher, die Risikoprämie ist 0.", "Without risk there is nothing to insure: income is certain, and the risk premium is 0.");
      else if (att === "neutral") txt = tx("Lineare Nutzenfunktion: Die Sehne liegt auf der Kurve, E[u] = u(E[Y]). Die Person ist risikoneutral, Risikoprämie 0. Sie zahlt für Vollversicherung höchstens die faire Prämie " + f2(fair) + " " + TE + ".",
        "Linear utility: the chord lies on the curve, E[u] = u(E[Y]). The person is risk neutral, risk premium 0. She pays at most the fair premium of " + f2(fair) + " " + TE + " for full insurance.");
      else if (att === "averse") txt = tx("Konkave Nutzenfunktion: Die Sehne liegt unter der Kurve, E[u] < u(E[Y]). Die Person ist risikoavers: " + f2(SA) + " " + TE + " sicher sind ihr so viel wert wie die Lotterie mit Erwartungswert " + f2(EY) + ". Für Vollversicherung zahlt sie bis zu faire Prämie + Risikoprämie = " + f2(fair) + " + " + f2(RP) + " = " + f2(fair + RP) + " " + TE + ".",
        "Concave utility: the chord lies below the curve, E[u] < u(E[Y]). The person is risk averse: " + f2(SA) + " " + TE + " for sure are worth as much to her as the lottery with expected value " + f2(EY) + ". For full insurance she pays up to fair premium + risk premium = " + f2(fair) + " + " + f2(RP) + " = " + f2(fair + RP) + " " + TE + ".");
      else txt = tx("Konvexe Nutzenfunktion: Die Sehne liegt über der Kurve, E[u] > u(E[Y]). Die Person ist risikofreudig, die Risikoprämie ist negativ (" + f2(RP) + "). Sie zahlt für Vollversicherung weniger als die faire Prämie und kauft sie zu fairen Preisen nicht.",
        "Convex utility: the chord lies above the curve, E[u] > u(E[Y]). The person is risk loving, and the risk premium is negative (" + f2(RP) + "). She pays less than the fair premium for full insurance and does not buy it at a fair price.");
      qs("w1-out").textContent = txt;
      qs("w1-desc").textContent = tx("Nutzenfunktion mit den Einkommen gesund und krank, Erwartungsnutzen und Sicherheitsäquivalent. ", "Utility function with income if healthy and if sick, expected utility and certainty equivalent. ") + txt;
      var fu = function (y) { return k === "lin" ? f2(y) + "/10" : k === "sqrt" ? "√" + f2(y) : k === "inv" ? "(10 − 100/" + f2(y) + ")" : f2(y) + "²/1000"; };
      calc("w1", [
        "E[Y] = π · (Y − L) + (1 − π) · Y = " + f2(pi) + " · " + f2(yK) + " + " + f2(1 - pi) + " · " + f2(Y) + " = " + f2(EY) + ".",
        "E[u] = π · u(Y − L) + (1 − π) · u(Y) = " + f2(pi) + " · " + fu(yK) + " + " + f2(1 - pi) + " · " + fu(Y) + " = " + nf(Eu, 3) + ".",
        tx("Sicherheitsäquivalent SÄ: u(SÄ) = E[u], also SÄ = " + f2(SA) + ". Risikoprämie = E[Y] − SÄ = " + f2(EY) + " − " + f2(SA) + " = " + f2(RP) + ".",
           "Certainty equivalent CE: u(CE) = E[u], so CE = " + f2(SA) + ". Risk premium = E[Y] − CE = " + f2(EY) + " − " + f2(SA) + " = " + f2(RP) + "."),
        tx("Faire Prämie für Vollversicherung = π · L = " + f2(fair) + "; höchste Prämie = faire Prämie + Risikoprämie = " + f2(fair + RP) + " (alle Werte in " + TE + ").",
           "Fair premium for full insurance = π · L = " + f2(fair) + "; highest premium = fair premium + risk premium = " + f2(fair + RP) + " (all values in " + TE + ").")
      ]);
      done("w1", { EY: EY, SA: SA, RP: RP, fair: fair, att: att }, { Y: Y, L: Ls, pi: pi, u: k });
    }
    W.w1 = { set: function (v) { setInputs("w1", v); if ("u" in v) uf.set(v.u); draw(); }, redraw: function () { draw(); } };
    draw();
  })();

  /* ---------- Module 1b: the optimal contract in the state space ---------- */

  (function () {
    var Y = 55, Ls = 40, R = 2;
    var g = { V: slider("w2-V", draw), pi: slider("w2-pi", draw) };
    function draw() {
      var V = Math.min(g.V(), Ls), pi = g.pi();
      var C = [Y - pi * V, Y - Ls + (1 - pi) * V], S = Y - pi * Ls, ceC = ce(pi, C[1], C[0], R);
      var F = ssFrame(qs("w2-plot"), 60);
      path(F, [[0, Y - Ls], [Y, Y - Ls]], "guide"); path(F, [[Y, 0], [Y, Y - Ls]], "guide");
      icPath(F, pi, S, R, "ic");
      if (V < Ls - 0.05) icPath(F, pi, ceC, R, "ic other");
      fairLine(F, Y, Ls, pi, "budget-line", Ls);
      dot(F, Y, Y - Ls, "ref"); label(F, Y + 0.8, Y - Ls - 0.5, "P", "pt-label");
      dot(F, S, S, "ref"); label(F, S - 1.5, S - 3.5, "S", "pt-label", "end");
      if (V > 0.05 && V < Ls - 0.05) { dot(F, C[0], C[1], "opt"); label(F, C[0] - 1, C[1] - 3, tx("Vertrag", "Contract"), "pt-label opt", "end"); }
      label(F, 58, icY(pi, S, 58, R) + 1.2, "EU(S)", "ic-label", "end");
      setKpi("w2-P", f2(pi * V)); setKpi("w2-CE", f2(ceC)); setKpi("w2-S", f2(S));
      var txt = V >= Ls - 0.05 ? tx("Vollversicherung (V = L): Die Person erreicht S auf der 45°-Linie mit sicherem Einkommen " + f2(S) + ". Dort berührt die Indifferenzkurve die Budgetgerade: Das ist das Optimum.",
        "Full insurance (V = L): the person reaches S on the 45-degree line with a certain income of " + f2(S) + ". There the indifference curve touches the budget line: this is the optimum.")
        : tx("Mit Deckung V = " + f1(V) + " hat die Person " + f2(C[0]) + " gesund und " + f2(C[1]) + " krank, so viel wert wie " + f2(ceC) + " sicher. Die gestrichelte Indifferenzkurve schneidet die Budgetgerade: Mehr Deckung bringt sie auf eine höhere Kurve, bis S.",
          "With coverage V = " + f1(V) + ", the person has " + f2(C[0]) + " if healthy and " + f2(C[1]) + " if sick, worth as much as " + f2(ceC) + " for sure. The dashed indifference curve cuts the budget line: more coverage moves her to a higher curve, up to S.");
      qs("w2-out").textContent = txt;
      qs("w2-desc").textContent = tx("Zustandsraum mit fairer Budgetgerade von P nach S. ", "State space with the fair budget line from P to S. ") + txt;
      calc("w2", [
        "Y<sup>G</sup> = Y − πV = " + f2(Y) + " − " + f2(pi) + " · " + f1(V) + " = " + f2(C[0]) + "; Y<sup>K</sup> = Y − L + (1 − π)V = " + f2(Y - Ls) + " + " + f2(1 - pi) + " · " + f1(V) + " = " + f2(C[1]) + ".",
        tx("Steigung der Budgetgeraden: −(1 − π)/π = −" + f2((1 - pi) / pi) + ". Wer gesund 1 € Prämie zahlt, hat krank " + f2((1 - pi) / pi) + " € mehr.",
           "Slope of the budget line: −(1 − π)/π = −" + f2((1 - pi) / pi) + ". Paying 1 € of premium when healthy gives " + f2((1 - pi) / pi) + " € more when sick."),
        tx("Auf der 45°-Linie hat jede Indifferenzkurve die Steigung −(1 − π)/π, genau wie die Budgetgerade. Deshalb liegt das Optimum bei Vollversicherung, für jedes risikoaverse Individuum.",
           "On the 45-degree line, every indifference curve has slope −(1 − π)/π, exactly like the budget line. This is why the optimum is full insurance, for every risk-averse person.")
      ]);
      done("w2", { V: V, pi: pi, ceC: ceC, S: S, full: V >= Ls - 0.05 }, { V: V, pi: pi });
    }
    W.w2 = { set: function (v) { setInputs("w2", v); draw(); }, redraw: function () { draw(); } };
    draw();
  })();

  /* ---------- Module 2a: community rating and the death spiral ---------- */

  var AS = { Y: 55, L: 40, pi: { L: 0.2, M: 0.5, H: 0.8 } };
  function spiral(sL, rho, Fl) {
    var Y = AS.Y, Ls = AS.L, sh = { L: sL, M: (1 - sL) / 2, H: (1 - sL) / 2 };
    var types = ["H", "M", "L"].map(function (k) {
      var p = AS.pi[k];
      return { k: k, pi: p, n: sh[k], wtp: Y - ce(p, Y - Ls, Y, rho), cost: p * Ls + Fl };
    });
    var ins = { L: true, M: true, H: true }, rounds = [];
    for (var r = 0; r < 4; r++) {
      var num = 0, den = 0;
      types.forEach(function (t) { if (ins[t.k]) { num += t.n * t.pi; den += t.n; } });
      if (den === 0) { rounds.push({ prem: NaN, ins: {}, collapse: true }); break; }
      var prem = Ls * num / den + Fl, snap = { L: ins.L, M: ins.M, H: ins.H }, leave = [];
      types.forEach(function (t) { if (ins[t.k] && t.wtp < prem - 1e-9) leave.push(t.k); });
      rounds.push({ prem: prem, avgPi: num / den, ins: snap, leave: leave });
      if (!leave.length) break;
      leave.forEach(function (k) { ins[k] = false; });
    }
    return { types: types, rounds: rounds };
  }
  var PB = '<span class="ovl">π</span>';
  var GROUP = { L: tx("niedrige", "low"), M: tx("mittlere", "medium"), H: tx("hohe", "high") };
  function groupList(ks) {
    var n = ks.map(function (k) { return GROUP[k]; });
    var and = tx(" und ", " and ");
    return n.length <= 1 ? (n[0] || "") : n.slice(0, -1).join(", ") + and + n[n.length - 1];
  }

  (function () {
    var g = { sL: slider("w3-sL", draw), rho: slider("w3-rho", draw), F: slider("w3-F", draw), r: slider("w3-r", draw) };
    function draw() {
      var sL = g.sL(), rho = g.rho(), Fl = g.F(), res = spiral(sL, rho, Fl), R = res.rounds, ri = Math.min(Math.round(g.r()), R.length) - 1, rd = R[ri];
      var last = R[R.length - 1], eq = ri === R.length - 1;
      var F = frame(qs("w3-plot"), [0, 1], [0, 50], tx("Anteil der Bevölkerung, nach Zahlungsbereitschaft geordnet", "Share of the population, ordered by willingness to pay"), tx("Euro je Person (", "Euros per person (") + TE + ")", { xs: 0.2 });
      var x = 0, dem = [], mc = [], ac = [], cum = 0, cumN = 0;
      res.types.forEach(function (t) {
        var x1 = x + t.n;
        if (rd.ins && rd.ins[t.k]) F.plot.appendChild(el("rect", { x: F.sx(x), y: F.box.t, width: F.sx(x1) - F.sx(x), height: F.box.b - F.box.t, "class": "insured-area" }));
        dem.push([x, t.wtp], [x1, t.wtp]); mc.push([x, t.cost], [x1, t.cost]);
        cum += t.n * t.cost; cumN += t.n; ac.push([x, cum / cumN], [x1, cum / cumN]);
        label(F, (x + x1) / 2, 48, GROUP[t.k] + (L === "en" ? " risks" : " Risiken"), "strong", "middle");
        x = x1;
      });
      path(F, mc, "mc-line"); path(F, ac, "ac-line"); path(F, dem, "demand-line");
      if (isFinite(rd.prem)) { path(F, [[0, rd.prem], [1, rd.prem]], "prem-line"); label(F, 0.99, rd.prem + 1.2, tx("Prämie Runde ", "Premium round ") + (ri + 1), "prem-label", "end"); }
      setKpi("w3-prem", isFinite(rd.prem) ? f2(rd.prem) : "–");
      setKpi("w3-who", groupList(["H", "M", "L"].filter(function (k) { return rd.ins[k]; })) || tx("niemand", "nobody"));
      setKpi("w3-eq", isFinite(last.prem) ? f2(last.prem) : "–");
      var txt = tx("Runde " + (ri + 1) + ": Die Versicherung verlangt die Gemeinschaftsrate " + f2(rd.prem) + ", den durchschnittlichen erwarteten Schaden der Versicherten" + (Fl > 0 ? " plus F = " + f1(Fl) : "") + ". ",
        "Round " + (ri + 1) + ": the insurer charges the community rate of " + f2(rd.prem) + ", the average expected loss of those insured" + (Fl > 0 ? " plus F = " + f1(Fl) : "") + ". ");
      if (rd.leave && rd.leave.length) txt += tx("Für " + groupList(rd.leave) + " Risiken ist das mehr als ihre Zahlungsbereitschaft: Sie verlassen die Versicherung, die Prämie steigt.", "For " + groupList(rd.leave) + " risks this is more than their willingness to pay: they leave, and the premium rises.");
      else txt += tx("Alle Versicherten zahlen diese Prämie: Das ist das Gleichgewicht.", "Everyone insured pays this premium: this is the equilibrium.");
      var out = res.types.filter(function (t) { return !last.ins[t.k] && t.wtp > t.cost; }).map(function (t) { return t.k; });
      if (eq && out.length) txt += tx(" Ineffizient: Die " + groupList(out) + " Risiken wären bereit, mehr als ihre eigenen erwarteten Kosten zu zahlen, und bleiben trotzdem unversichert.", " Inefficient: the " + groupList(out) + " risks would pay more than their own expected cost, yet remain uninsured.");
      qs("w3-out").textContent = txt;
      qs("w3-desc").textContent = tx("Stufen: Zahlungsbereitschaft (blau), erwartete Kosten je Gruppe (dunkel), Durchschnittskosten (gestrichelt). ", "Steps: willingness to pay (blue), expected cost per group (dark), average cost (dashed). ") + txt;
      var tl = res.types.slice().reverse().map(function (t) {
        return "θ<sup>" + t.k + "</sup> = " + f2(t.wtp) + tx(" (fair " + f2(t.pi * AS.L) + " + Risikoprämie " + f2(t.wtp - t.pi * AS.L) + ")", " (fair " + f2(t.pi * AS.L) + " + risk premium " + f2(t.wtp - t.pi * AS.L) + ")");
      });
      calc("w3", [
        tx("Zahlungsbereitschaft für Vollversicherung: ", "Willingness to pay for full insurance: ") + tl.join("; ") + ".",
        tx("Runde " + (ri + 1) + ": θ<sup>C</sup> = " + PB + " · L + F = " + (Math.abs(rd.avgPi * 100 - Math.round(rd.avgPi * 100)) < 1e-9 ? f2(rd.avgPi) : nf(rd.avgPi, 4)) + " · " + nf(AS.L, 0) + " + " + f1(Fl) + " = " + f2(rd.prem) + ", wobei " + PB + " der mit den Gruppengrößen gewichtete Durchschnitt der Versicherten ist.",
           "Round " + (ri + 1) + ": θ<sup>C</sup> = " + PB + " · L + F = " + (Math.abs(rd.avgPi * 100 - Math.round(rd.avgPi * 100)) < 1e-9 ? f2(rd.avgPi) : nf(rd.avgPi, 4)) + " · " + nf(AS.L, 0) + " + " + f1(Fl) + " = " + f2(rd.prem) + ", where " + PB + " is the average of those insured, weighted by group size.")
      ]);
      done("w3", { rounds: R, last: last, types: res.types, ri: ri, eq: eq, out: out }, { sL: sL, rho: rho, F: Fl, r: ri + 1 });
    }
    W.w3 = { set: function (v) { setInputs("w3", v); draw(); }, redraw: function () { draw(); } };
    draw();
  })();

  /* ---------- Module 2b: Rothschild and Stiglitz ---------- */

  var RS = { Y: 55, L: 40, pL: 0.2, pH: 0.8, R: 2 };
  function onFair(pi, V) { return [RS.Y - pi * V, RS.Y - RS.L + (1 - pi) * V]; }
  var rsA = (function () {
    var S = RS.Y - RS.pH * RS.L;
    var V = bisect(function (v) { var c = onFair(RS.pL, v); return ce(RS.pH, c[1], c[0], RS.R) - S; }, 0, RS.L);
    var c = onFair(RS.pL, V);
    return { V: V, x: c[0], y: c[1], ceL: ce(RS.pL, c[1], c[0], RS.R), S: S };
  })();
  // Best contract for the low risks on the fair line of a pool with a share lam of low risks.
  function bestPool(lam) {
    var pb = lam * RS.pL + (1 - lam) * RS.pH, best = -1, bv = 0;
    for (var v = 0; v <= RS.L + 1e-9; v += 0.02) { var c = onFair(pb, v), e = ce(RS.pL, c[1], c[0], RS.R); if (e > best) { best = e; bv = v; } }
    return { pb: pb, ce: best, V: bv, hit: RS.Y - pb * RS.L };
  }
  var lamStar = bisect(function (l) { return bestPool(l).ce - rsA.ceL; }, 0.01, 0.99);

  (function () {
    var g = { lam: slider("w4-lam", draw) };
    var view = radios("w4-view", draw);
    function draw() {
      var lam = g.lam(), vw = view() || "sep", Y = RS.Y, Ls = RS.L, H = Y - RS.pL * Ls, S = Y - RS.pH * Ls, bp = bestPool(lam);
      var F = ssFrame(qs("w4-plot"), 60), txt, breaks = bp.ce > rsA.ceL + 1e-9;
      path(F, [[0, Y - Ls], [Y, Y - Ls]], "guide"); path(F, [[Y, 0], [Y, Y - Ls]], "guide");
      fairLine(F, Y, Ls, RS.pL, "budget-line"); fairLine(F, Y, Ls, RS.pH, "budget-line");
      label(F, H + 1.2, H - 4, tx("fair: niedrige Risiken", "fair: low risks"), "budget-label");
      label(F, 30, 13.2, tx("fair: hohe Risiken", "fair: high risks"), "budget-label", "middle");
      dot(F, Y, Y - Ls, "ref"); label(F, Y + 0.8, Y - Ls - 0.5, "P", "pt-label");
      dot(F, H, H, "ref"); label(F, H - 0.8, H + 1.6, "H", "pt-label", "end");
      dot(F, S, S, "ref"); label(F, S - 1.2, S + 3, "S", "pt-label", "end");
      if (vw === "obs") {
        icPath(F, RS.pL, H, RS.R, "ic"); icPath(F, RS.pH, S, RS.R, "ic flat");
        txt = tx("Der Versicherer kennt den Typ: Jeder Typ kauft auf seiner eigenen fairen Budgetgeraden. Die Indifferenzkurven berühren sie auf der 45°-Linie: Vollversicherung für beide, H für niedrige Risiken (Prämie 8), S für hohe (Prämie 32).",
          "The insurer knows each type: each type buys on its own fair budget line. The indifference curves touch it on the 45-degree line: full insurance for both, H for low risks (premium 8), S for high risks (premium 32).");
        setKpi("w4-a", "100 % / 100 %", tx("Deckung niedrige / hohe Risiken", "Coverage low / high risks"));
        setKpi("w4-b", f2(H) + " / " + f2(S), tx("Sicheres Einkommen niedrige / hohe Risiken", "Certain income low / high risks"));
        setKpi("w4-c", tx("stabil", "stable"), tx("Trennendes Gleichgewicht mit Vollversicherung", "Separating equilibrium with full insurance"));
      } else if (vw === "pool") {
        var Z = bp.hit;
        fairLine(F, Y, Ls, bp.pb, "pool-line");
        var icL = [], icH = [];
        grid(Z, Y, 120).forEach(function (x) { icL.push([x, icY(RS.pL, Z, x, RS.R)]); icH.push([x, icY(RS.pH, Z, x, RS.R)]); });
        var fairL = function (x) { return Y - Ls + (Y - x) * (1 - RS.pL) / RS.pL; };
        var lens = [];
        icH.forEach(function (p) { lens.push([p[0], Math.min(p[1], fairL(p[0]))]); });
        icL.slice().reverse().forEach(function (p) { lens.push([p[0], Math.min(p[1], fairL(p[0]))]); });
        area(F, lens, "skim-area");
        icPath(F, RS.pL, Z, RS.R, "ic"); icPath(F, RS.pH, Z, RS.R, "ic flat");
        dot(F, Z, Z, "pool"); label(F, Z - 0.8, Z + 1.6, tx("Pool", "Pool"), "pool-label", "end");
        var Wx = Z + 0.55 * (Y - Z), Wy = (icY(RS.pL, Z, Wx, RS.R) + Math.min(icY(RS.pH, Z, Wx, RS.R), fairL(Wx))) / 2;
        dot(F, Wx, Wy, "skim"); label(F, Wx + 1, Wy + 0.6, "W", "pt-label");
        txt = tx("Alle kaufen denselben Vertrag zur Pool-Prämie " + f2(bp.pb * Ls) + " und erhalten sicher " + f2(Z) + ". Ein Konkurrent bietet W an: weniger Deckung, viel günstiger. W liegt über der steilen Indifferenzkurve der niedrigen Risiken, aber unter der flachen der hohen: Nur die niedrigen Risiken wechseln, W macht Gewinn (cream skimming). Dem Pool bleiben die hohen Risiken, er macht Verlust. Ein Pooling-Gleichgewicht gibt es nicht.",
          "Everyone buys the same contract at the pool premium of " + f2(bp.pb * Ls) + " and receives " + f2(Z) + " for sure. A competitor offers W: less coverage, much cheaper. W lies above the steep indifference curve of the low risks but below the flat one of the high risks: only the low risks switch, and W makes a profit (cream skimming). The pool keeps the high risks and makes a loss. There is no pooling equilibrium.");
        setKpi("w4-a", f2(bp.pb * Ls), tx("Pool-Prämie " + PB + " · L", "Pool premium " + PB + " · L"));
        setKpi("w4-b", f2(Z), tx("Sicheres Einkommen im Pool", "Certain income in the pool"));
        setKpi("w4-c", tx("nicht stabil", "not stable"), tx("Cream skimming durch W", "Cream skimming through W"));
      } else {
        icPath(F, RS.pH, S, RS.R, "ic flat"); icPath(F, RS.pL, rsA.ceL, RS.R, "ic");
        fairLine(F, Y, Ls, bp.pb, "pool-line");
        label(F, bp.hit - 2, bp.hit + 0.5, tx("Pool, " + pc(lam) + " niedrige Risiken", "Pool, " + pc(lam) + " low risks"), "pool-label", "end");
        dot(F, rsA.x, rsA.y, "contract"); label(F, rsA.x + 1, rsA.y + 1.6, "A", "pt-label");
        if (breaks) { var B = onFair(bp.pb, bp.V); dot(F, B[0], B[1], "pool"); label(F, B[0] + 1, B[1] + 0.5, "B", "pool-label"); }
        txt = tx("Hohe Risiken bekommen S. Den niedrigen Risiken kann man nur Verträge auf ihrer Geraden anbieten, die die hohen Risiken nicht S vorziehen: höchstens A mit " + pc(rsA.V / Ls) + " Deckung. ",
          "High risks get S. Low risks can only be offered contracts on their line that the high risks do not prefer to S: at most A with " + pc(rsA.V / Ls) + " coverage. ");
        txt += breaks ? tx("Mit " + pc(lam) + " niedrigen Risiken ist der Pool günstig: Seine Gerade liegt teils über der Indifferenzkurve der niedrigen Risiken durch A. Ein Poolvertrag wie B lockt sie weg; A ist kein Gleichgewicht. Es gibt dann überhaupt kein Gleichgewicht.",
          "With " + pc(lam) + " low risks the pool is cheap: its line lies partly above the low risks' indifference curve through A. A pool contract such as B lures them away; A is not an equilibrium. There is then no equilibrium at all.")
          : tx("Mit " + pc(lam) + " niedrigen Risiken ist der Pool teuer: Seine Gerade liegt überall unter der Indifferenzkurve der niedrigen Risiken durch A. Das trennende Gleichgewicht (A, S) ist stabil.",
            "With " + pc(lam) + " low risks the pool is expensive: its line lies everywhere below the low risks' indifference curve through A. The separating equilibrium (A, S) is stable.");
        setKpi("w4-a", pc(rsA.V / Ls), tx("Deckung in A (Anteil des Schadens)", "Coverage in A (share of the loss)"));
        setKpi("w4-b", f2(rsA.ceL) + " / " + f2(bp.ce), tx("Sicherheitsäquivalent niedrige Risiken: A / bester Poolvertrag", "Certainty equivalent of low risks: A / best pool contract"));
        setKpi("w4-c", breaks ? tx("gebrochen", "broken") : tx("stabil", "stable"), tx("Trennendes Gleichgewicht (A, S)", "Separating equilibrium (A, S)"));
      }
      qs("w4-out").textContent = txt;
      qs("w4-desc").textContent = tx("Zustandsraum mit zwei Risikotypen. ", "State space with two risk types. ") + txt;
      calc("w4", [
        tx("Faire Budgetgeraden: Steigung −(1 − π)/π, also −4 für niedrige Risiken (π = 0,2) und −0,25 für hohe (π = 0,8). Faire Vollversicherung: H = 55 − 0,2 · 40 = 47, S = 55 − 0,8 · 40 = 23.",
           "Fair budget lines: slope −(1 − π)/π, so −4 for low risks (π = 0.2) and −0.25 for high risks (π = 0.8). Fair full insurance: H = 55 − 0.2 · 40 = 47, S = 55 − 0.8 · 40 = 23."),
        vw === "obs" ? "" : tx("Pool: " + PB + " = " + pc(lam) + " · 0,2 + " + pc(1 - lam) + " · 0,8 = " + nf(bp.pb, 3) + "; die Pool-Gerade trifft die 45°-Linie bei 55 − " + PB + " · 40 = " + f2(bp.hit) + ".",
          "Pool: " + PB + " = " + pc(lam) + " · 0.2 + " + pc(1 - lam) + " · 0.8 = " + nf(bp.pb, 3) + "; the pool line meets the 45-degree line at 55 − " + PB + " · 40 = " + f2(bp.hit) + "."),
        vw === "sep" ? tx("A: Deckung V = " + f2(rsA.V) + " auf der Geraden der niedrigen Risiken, bei der die hohen Risiken zwischen A und S indifferent sind; A = (" + f2(rsA.x) + " | " + f2(rsA.y) + "). Für niedrige Risiken ist A so viel wert wie " + f2(rsA.ceL) + " sicher. Der beste Poolvertrag ist ihnen " + f2(bp.ce) + " wert.",
          "A: coverage V = " + f2(rsA.V) + " on the low risks' line at which the high risks are indifferent between A and S; A = (" + f2(rsA.x) + " | " + f2(rsA.y) + "). For low risks, A is worth " + f2(rsA.ceL) + " for sure. The best pool contract is worth " + f2(bp.ce) + " to them.") : "",
        vw === "sep" ? tx("Schnelltest der Vorlesung: Trifft die Pool-Gerade die 45°-Linie oberhalb von " + f2(rsA.ceL) + " (dem Sicherheitsäquivalent von A), ist A sicher gebrochen. Das reicht aber nicht als Test für Stabilität: Schon ab " + pc(Math.ceil(lamStar * 100) / 100) + " niedrigen Risiken schlägt ein Poolvertrag mit Teildeckung A.",
          "The lecture's quick check: if the pool line meets the 45-degree line above " + f2(rsA.ceL) + " (the certainty equivalent of A), A is certainly broken. It is not enough as a test of stability, though: from " + pc(Math.ceil(lamStar * 100) / 100) + " low risks on, a pool contract with partial coverage beats A.") : ""
      ]);
      var q = Math.round(lam * 100) / 100;
      done("w4", { view: vw, breaks: breaks, lam: lam, covA: rsA.V / Ls, lamStar: lamStar }, { view: vw, lam: q });
    }
    W.w4 = { set: function (v) { setInputs("w4", v); if ("view" in v) view.set(v.view); draw(); }, redraw: function () { draw(); } };
    draw();
  })();

  /* ---------- Module 3: ex ante moral hazard ---------- */

  var MH = { Y: 55, L: 40, p0: 0.5, pa: 0.2, R: 2 };
  // Contract with coverage q priced for prevention (premium pa q): certainty equivalents with and without effort.
  function exa(q, a) {
    var P = MH.pa * q;
    var Ta = [MH.Y - a - P, MH.Y - a - P - MH.L + q], T0 = [MH.Y - P, MH.Y - P - MH.L + q];
    return { P: P, Ta: Ta, T0: T0, ceA: ce(MH.pa, Ta[1], Ta[0], MH.R), ce0: ce(MH.p0, T0[1], T0[0], MH.R) };
  }
  // Largest q with ceA >= ce0; null if no coverage level makes prevention worthwhile.
  function qMax(a) {
    var f = function (q) { var e = exa(q, a); return e.ceA - e.ce0; }, best = null;
    for (var q = 0; q <= MH.L + 1e-9; q += 0.05) if (f(q) >= 0) best = q;
    if (best === null) return null;
    if (best >= MH.L - 1e-6) return MH.L;
    return bisect(f, best, Math.min(best + 0.05, MH.L));
  }

  (function () {
    var g = { a: slider("w5-a", draw), q: slider("w5-q", draw) };
    var sit = radios("w5-sit", draw);
    function draw() {
      var a = g.a(), q = Math.min(g.q(), MH.L), s = sit() || "1", Y = MH.Y, Ls = MH.L, p0 = MH.p0, pa = MH.pa, R = MH.R;
      var A0 = Y - p0 * Ls, A1 = Y - a - pa * Ls, A2 = Y - pa * Ls, worth = (p0 - pa) * Ls > a, qm = qMax(a), e = exa(q, a);
      var F = ssFrame(qs("w5-plot"), 60), txt;
      qs("w5-q-wrap").hidden = s !== "4";
      path(F, [[0, Y - Ls], [Y, Y - Ls], [Y, 0]], "guide");
      fairLine(F, Y, Ls, p0, "budget-line" + (s === "1" ? "" : " faded"), Ls + 8);
      icPath(F, p0, A0, R, "ic" + (s === "1" ? "" : " faded"));
      dot(F, Y, Y - Ls, "ref"); label(F, Y + 0.8, Y - Ls - 0.5, "E₀", "pt-label");
      dot(F, A0, A0, "ref" + (s === "1" ? "" : " faded")); label(F, A0 - 0.8, A0 + 1.6, "A⁰", "pt-label", "end");
      if (s !== "1") {
        path(F, [[0, Y - Ls - a], [Y - a, Y - Ls - a], [Y - a, 0]], "guide");
        dot(F, Y - a, Y - Ls - a, "ref"); label(F, Y - a - 0.8, Y - Ls - a - 0.8, "Eₐ", "pt-label", "end");
      }
      var vTop = function (y0) { return (58 - y0) / (1 - pa); }, e1, e2;
      if (s !== "1") {
        e1 = fairLine(F, Y - a, Ls, pa, "budget-line", vTop(Y - a - Ls));
        label(F, e1[0] - 0.6, e1[1], "B′", "budget-label", "end");
      }
      if (s === "3" || s === "4") {
        e2 = fairLine(F, Y, Ls, pa, "budget-line", vTop(Y - Ls));
        label(F, e2[0] + 0.6, e2[1], "B″", "budget-label");
      }
      if (s === "2" || s === "3") {
        icPath(F, pa, A1, R, "ic");
        dot(F, A1, A1, s === "2" ? "opt" : "ref faded"); label(F, A1 - 0.8, A1 + 1.6, "A′", "pt-label" + (s === "2" ? " opt" : ""), "end");
      }
      if (s === "3") {
        icPath(F, p0, A2, R, "ic other");
        dot(F, A2, A2, "opt"); label(F, A2 + 1, A2 - 0.4, "A″", "pt-label opt");
      }
      if (s === "4") {
        icPath(F, pa, e.ceA, R, "ic"); icPath(F, p0, e.ce0, R, "ic other");
        path(F, [[e.Ta[0], e.Ta[1]], [e.T0[0], e.T0[1]]], "guide strong");
        dot(F, e.Ta[0], e.Ta[1], "opt"); label(F, e.Ta[0] - 0.8, e.Ta[1] - 1.4, "Tₐ", "pt-label opt", "end");
        dot(F, e.T0[0], e.T0[1], "contract"); label(F, e.T0[0] + 1, e.T0[1] - 0.4, "T₀", "pt-label");
        dot(F, e.ceA, e.ceA, "sa"); dot(F, e.ce0, e.ce0, "sa hollow");
      }
      var verdict;
      if (s === "1") {
        txt = tx("Ohne Anstrengung ist die Krankheitswahrscheinlichkeit π₀ = 0,5. Faire Vollversicherung kostet π₀L = 20: A⁰ mit sicher " + f2(A0) + ", derselbe Punkt wie S in Modul 1b. Wie dort ist Vollversicherung optimal.",
          "Without effort, the probability of illness is π₀ = 0.5. Fair full insurance costs π₀L = 20: A⁰ with " + f2(A0) + " for sure, the same point as S in module 1b. As there, full insurance is optimal.");
        setKpi("w5-x", f2(A0), tx("Sicheres Einkommen in A⁰", "Certain income in A⁰"));
        setKpi("w5-y", f2(p0 * Ls), tx("Prämie", "Premium")); verdict = "A⁰";
        setKpi("w5-z", "—", tx("Anstrengung", "Effort"));
      } else if (s === "2") {
        txt = worth ? tx("Anstrengung ist beobachtbar und kostet a = " + f1(a) + ". Sie senkt π auf 0,2 und den erwarteten Schaden um (π₀ − πₐ)L = 12 > a: Sie lohnt sich. Der Vertrag A′ schreibt sie fest: sicher Y − a − πₐL = " + f2(A1) + " statt " + f2(A0) + ".",
          "Effort is observable and costs a = " + f1(a) + ". It lowers π to 0.2 and the expected loss by (π₀ − πₐ)L = 12 > a: it pays. Contract A′ stipulates it: " + f2(A1) + " for sure instead of " + f2(A0) + ".")
          : tx("Anstrengung kostet a = " + f1(a) + ", senkt den erwarteten Schaden aber nur um (π₀ − πₐ)L = 12 < a: Sie lohnt sich nicht, A⁰ bleibt besser.", "Effort costs a = " + f1(a) + " but lowers the expected loss by only (π₀ − πₐ)L = 12 < a: it does not pay, and A⁰ remains better.");
        setKpi("w5-x", f2(A1), tx("Sicheres Einkommen in A′", "Certain income in A′"));
        setKpi("w5-y", f2(pa * Ls), tx("Prämie", "Premium"));
        setKpi("w5-z", worth ? tx("lohnt sich", "pays") : tx("lohnt sich nicht", "does not pay"), tx("Anstrengung", "Effort")); verdict = worth ? "A'" : "A0";
      } else if (s === "3") {
        txt = tx("Anstrengung ist nicht beobachtbar. Mit Vollversicherung zur günstigen Prämie πₐL = 8 hat der Versicherte keinen Grund mehr, sich anzustrengen: Krank oder gesund, er hat dasselbe. Er spart a und erreicht A″ mit sicher " + f2(A2) + ". Für den Versicherer ist der Schaden aber mit π₀ wahrscheinlich: Er verliert je Vertrag (π₀ − πₐ)L = 12. A′ gibt es deshalb nicht.",
          "Effort is not observable. With full insurance at the low premium πₐL = 8, the insured has no reason to make an effort: sick or healthy, he has the same. He saves a and reaches A″ with " + f2(A2) + " for sure. For the insurer, however, the loss occurs with probability π₀: it loses (π₀ − πₐ)L = 12 per contract. A′ therefore does not exist.");
        setKpi("w5-x", f2(A2), tx("Sicheres Einkommen in A″", "Certain income in A″"));
        setKpi("w5-y", "−" + f2((p0 - pa) * Ls), tx("Erwarteter Gewinn des Versicherers je Vertrag", "Insurer's expected profit per contract"));
        setKpi("w5-z", tx("keine", "none"), tx("Anstrengung", "Effort")); verdict = "loss";
      } else {
        var ic = e.ceA >= e.ce0 - 1e-9, better = e.ceA > A0;
        txt = tx("Teildeckung q = " + f1(q) + " (" + pc(q / Ls) + ") zur günstigen Prämie πₐq = " + f2(e.P) + ". Mit Prävention (Tₐ) ist der Vertrag " + f2(e.ceA) + " sicher wert, ohne (T₀) " + f2(e.ce0) + ". ",
          "Partial coverage q = " + f1(q) + " (" + pc(q / Ls) + ") at the low premium πₐq = " + f2(e.P) + ". With prevention (Tₐ) the contract is worth " + f2(e.ceA) + " for sure, without (T₀) " + f2(e.ce0) + ". ");
        txt += ic ? tx("Prävention lohnt sich für den Versicherten selbst: Der Vertrag ist anreizkompatibel. ", "Prevention pays for the insured himself: the contract is incentive compatible. ")
          : tx("Ohne Prävention steht er besser da: Er strengt sich nicht an, und der Versicherer macht Verlust. ", "Without prevention he is better off: he makes no effort, and the insurer makes a loss. ");
        txt += qm === null ? tx("Bei a = " + f1(a) + " lohnt sich Prävention bei keiner Deckung, auch ohne Versicherung nicht. ", "At a = " + f1(a) + ", prevention pays at no level of coverage, not even without insurance. ")
          : tx("Größte anreizkompatible Deckung: q = " + f2(qm) + " (" + pc(qm / Ls) + "). ", "Largest incentive-compatible coverage: q = " + f2(qm) + " (" + pc(qm / Ls) + "). ");
        if (ic) txt += better ? tx("Mit " + f2(e.ceA) + " > " + f2(A0) + " zieht er diesen Vertrag A⁰ vor; er bleibt unter A′ (" + f2(A1) + "): second best.", "At " + f2(e.ceA) + " > " + f2(A0) + " he prefers this contract to A⁰; it stays below A′ (" + f2(A1) + "): second best.")
          : tx("Mit " + f2(e.ceA) + " ≤ " + f2(A0) + " bleibt A⁰ besser.", "At " + f2(e.ceA) + " ≤ " + f2(A0) + ", A⁰ remains better.");
        setKpi("w5-x", f2(e.ceA) + " / " + f2(e.ce0), tx("Sicherheitsäquivalent mit / ohne Prävention", "Certainty equivalent with / without prevention"));
        setKpi("w5-y", qm === null ? "—" : f2(qm), tx("Größte anreizkompatible Deckung q", "Largest incentive-compatible coverage q"));
        setKpi("w5-z", ic ? tx("ja", "yes") : tx("nein", "no"), tx("Anreizkompatibel?", "Incentive compatible?")); verdict = ic ? "ic" : "notic";
      }
      qs("w5-out").textContent = txt;
      qs("w5-desc").textContent = tx("Zustandsraum mit Ausgangspunkten ohne und mit Anstrengung. ", "State space with starting points without and with effort. ") + txt;
      calc("w5", [
        tx("Zahlen wie in Modul 1 und 2: Y = 55, L = 40, π₀ = 0,5, πₐ = 0,2, a = " + f1(a) + ", u = −1/Y. E₀ = (55 | 15), Eₐ = (Y − a | Y − a − L) = (" + f1(Y - a) + " | " + f1(Y - a - Ls) + ").",
           "Numbers as in modules 1 and 2: Y = 55, L = 40, π₀ = 0.5, πₐ = 0.2, a = " + f1(a) + ", u = −1/Y. E₀ = (55 | 15), Eₐ = (Y − a | Y − a − L) = (" + f1(Y - a) + " | " + f1(Y - a - Ls) + ")."),
        "A⁰ = Y − π₀L = " + f2(A0) + "; A′ = Y − a − πₐL = " + f2(A1) + "; A″ = Y − πₐL = " + f2(A2) + ".",
        tx("Anstrengung lohnt sich, wenn (π₀ − πₐ)L = 12 > a = " + f1(a) + ".", "Effort pays if (π₀ − πₐ)L = 12 > a = " + f1(a) + "."),
        s === "4" ? tx("Teildeckung: Tₐ = (Y − a − P | Y − a − P − L + q) = (" + f2(e.Ta[0]) + " | " + f2(e.Ta[1]) + "), T₀ = (Y − P | Y − P − L + q) = (" + f2(e.T0[0]) + " | " + f2(e.T0[1]) + "). Anreizkompatibel, wenn πₐu(Tₐᴷ) + (1 − πₐ)u(Tₐᴳ) ≥ π₀u(T₀ᴷ) + (1 − π₀)u(T₀ᴳ).",
          "Partial coverage: Tₐ = (Y − a − P | Y − a − P − L + q) = (" + f2(e.Ta[0]) + " | " + f2(e.Ta[1]) + "), T₀ = (Y − P | Y − P − L + q) = (" + f2(e.T0[0]) + " | " + f2(e.T0[1]) + "). Incentive compatible if πₐu(Tₐᴷ) + (1 − πₐ)u(Tₐᴳ) ≥ π₀u(T₀ᴷ) + (1 − π₀)u(T₀ᴳ).") : ""
      ]);
      done("w5", { sit: s, worth: worth, qm: qm, q: q, ceA: e.ceA, ce0: e.ce0, A1: A1, verdict: verdict }, { sit: s, a: a, q: Math.round(q * 10) / 10 });
    }
    W.w5 = { set: function (v) { setInputs("w5", v); if ("sit" in v) sit.set(v.sit); draw(); }, redraw: function () { draw(); } };
    draw();
  })();

  /* ---------- Module 4: ex post moral hazard and coinsurance ---------- */

  // Demand for care when sick: price p = 1 - (g - gs) / b, through (g*, 1) with dg/dp = -b; marginal cost 1.
  // Risk cost: risk premium of paying c g out of pocket with probability pi (as in module 1), with income Y.
  var XP = { vmax: 4.2, ghat: 7, Y: 10, pi: 0.5 };
  XP.gs = XP.ghat * (1 - 1 / XP.vmax);
  XP.b0 = XP.ghat / XP.vmax;
  function xp(c, b, rho) {
    var gg = XP.gs + b * (1 - c), P = XP.pi * (1 - c) * gg, oop = c * gg;
    var EW = XP.Y - P - XP.pi * oop, cert = ce(XP.pi, XP.Y - P - oop, XP.Y - P, rho);
    var dwl = 0.5 * b * (1 - c) * (1 - c);
    return { g: gg, P: P, oop: oop, dwl: dwl, edwl: XP.pi * dwl, rp: EW - cert };
  }
  function cStar(b, rho) {
    var best = 0, bt = Infinity;
    for (var c = 0; c <= 1.00001; c += 0.001) { var r = xp(c, b, rho), t = r.edwl + r.rp; if (t < bt - 1e-12) { bt = t; best = c; } }
    return best;
  }

  (function () {
    var g = { c: slider("w6-c", draw), b: slider("w6-b", draw), rho: slider("w6-rho", draw) };
    qs("w6-organ").addEventListener("click", function () { g.b.set(0); draw(); });
    qs("w6-base").addEventListener("click", function () { g.b.set(Math.round(XP.b0 * 100) / 100); g.rho.set(2); draw(); });
    function draw() {
      // The slider shows 1.67 for the lecture's demand, b = 7/4.2 = 5/3; use the exact value so that ĝ = 7.
      var bIn = g.b(), b = Math.abs(bIn - XP.b0) < 0.005 ? XP.b0 : bIn;
      var c = g.c(), rho = g.rho(), gs = XP.gs, r = xp(c, b, rho), ghat0 = gs + b, cs = cStar(b, rho), rs = xp(cs, b, rho);
      var F = frame(qs("w6-plot"), [0, 9], [0, 4.6], tx("Menge an Medikamenten g", "Quantity of medicines g"), tx("Preis, Kosten (" + TE + " je Einheit)", "Price, cost (" + TE + " per unit)"), { ys: 1 });
      if (b > 0) {
        area(F, [[gs, 1], [ghat0, 1], [ghat0, 0], [r.g, c], [r.g, 1]], "gain-area");
        area(F, [[gs, 1], [r.g, 1], [r.g, c]], "loss-area");
      }
      var pTop = 4.6, gTop = gs + b * (1 - pTop), pts = [];
      if (b > 0) { var x0 = Math.max(0, gTop), p0 = 1 - (x0 - gs) / b; pts = [[x0, p0], [gs + b, 0]]; } else pts = [[gs, pTop], [gs, 0]];
      path(F, pts, "demand-line");
      path(F, [[0, 1], [9, 1]], "mc-line");
      if (c > 0 && c < 1) path(F, [[0, c], [9, c]], "prem-line");
      path(F, [[gs, 0], [gs, 1]], "guide");
      if (b > 0) { path(F, [[r.g, 0], [r.g, Math.max(c, 0)]], "guide"); path(F, [[ghat0, 0], [ghat0, 0.02]], "guide"); }
      var mark = function (x, t) { F.top.appendChild(el("text", { x: F.sx(x), y: F.box.b + 16, "text-anchor": "middle", "class": "tick-mark" }, t)); };
      mark(gs, "g*");
      if (b > 0 && r.g - gs > 0.3) mark(r.g, "g̃");
      if (b > 0 && ghat0 - r.g > 0.3) mark(ghat0, "ĝ");
      label(F, 8.9, 1.12, tx("Grenzkosten = 1", "Marginal cost = 1"), "mc-label", "end");
      if (c > 0 && c < 1) label(F, 0.15, c + 0.12, tx("Selbstbeteiligung c = ", "Coinsurance rate c = ") + f2(c), "prem-label");
      label(F, Math.max(0.2, (b > 0 ? Math.max(0, gTop) : gs) + 0.15), 4.3, tx("Nachfrage v′(g)", "Demand v′(g)"), "demand-label");

      var cc = grid(0, 1, 100), rows = cc.map(function (x) { return xp(x, b, rho); }), ymax = 0;
      rows.forEach(function (r0) { ymax = Math.max(ymax, r0.edwl + r0.rp); });
      var G = frame(qs("w6-trade"), [0, 1], [0, Math.max(0.2, ymax * 1.15)], tx("Selbstbeteiligung c", "Coinsurance rate c"), tx("Kosten (" + TE + ")", "Cost (" + TE + ")"), { xs: 0.2, h: 250 });
      path(G, cc.map(function (x, i) { return [x, rows[i].edwl]; }), "mh-line");
      path(G, cc.map(function (x, i) { return [x, rows[i].rp]; }), "risk-line");
      path(G, cc.map(function (x, i) { return [x, rows[i].edwl + rows[i].rp]; }), "total-line");
      path(G, [[c, 0], [c, G.yd[1]]], "guide");
      dot(G, cs, rs.edwl + rs.rp, "opt", 5);
      label(G, cs, rs.edwl + rs.rp, "c* = " + f2(cs), "strong", "middle", -12);
      label(G, 0.7, rows[70].edwl, tx("Mehrverbrauch", "Excess use"), "mh-label", "start", -8);
      label(G, 0.98, rows[100].rp, tx("Risiko", "Risk"), "risk-label", "end", -6);

      setKpi("w6-g", f2(r.g - gs)); setKpi("w6-dwl", f2(r.dwl)); setKpi("w6-cs", f2(cs));
      var txt;
      if (b === 0) txt = tx("Vollkommen unelastische Nachfrage, wie bei einer Organtransplantation: Die Menge ist g* bei jedem Preis. Es gibt keinen Mehrverbrauch und keinen Wohlfahrtsverlust; Selbstbeteiligung würde nur Risiko auf die Kranken verlagern. Optimal ist c* = 0.",
        "Perfectly inelastic demand, as for an organ transplant: the quantity is g* at any price. There is no excess use and no welfare loss; coinsurance would only shift risk to the sick. The optimum is c* = 0.");
      else txt = tx("Bei Selbstbeteiligung c = " + f2(c) + " zahlt der Kranke " + f2(c) + " je Einheit und fragt g̃ = " + f2(r.g) + " nach statt g* = " + f2(gs) + ". Der Wohlfahrtsverlust (grau) ist " + f2(r.dwl) + " je Krankheitsfall; ohne Selbstbeteiligung wären es " + f2(0.5 * b) + ". ",
        "With coinsurance rate c = " + f2(c) + ", the sick person pays " + f2(c) + " per unit and demands g̃ = " + f2(r.g) + " instead of g* = " + f2(gs) + ". The welfare loss (grey) is " + f2(r.dwl) + " per case of illness; without coinsurance it would be " + f2(0.5 * b) + ". ")
        + tx("Dafür trägt er das Risiko, " + f2(r.oop) + " selbst zu zahlen. Der Zielkonflikt: Unten sinken die Kosten des Mehrverbrauchs mit c, die Risikokosten steigen. Ihre Summe ist bei c* = " + f2(cs) + " am kleinsten, weder bei 0 noch bei 1.",
          "In exchange she bears the risk of paying " + f2(r.oop) + " herself. The trade-off: below, the cost of excess use falls with c and the cost of risk rises. Their sum is smallest at c* = " + f2(cs) + ", neither at 0 nor at 1.");
      qs("w6-out").textContent = txt;
      qs("w6-desc").textContent = tx("Nachfrage nach Medikamenten und Grenzkosten mit Wohlfahrtsverlust. ", "Demand for medicines and marginal cost with the welfare loss. ") + txt;
      qs("w6-tdesc").textContent = tx("Erwarteter Wohlfahrtsverlust und Risikokosten in Abhängigkeit von c, Minimum der Summe bei c* = ", "Expected welfare loss and cost of risk as functions of c, minimum of the sum at c* = ") + f2(cs) + ".";
      calc("w6", [
        tx("Nachfrage: p = 1 − (g − g*)/b mit g* = " + f2(gs) + " und b = " + f2(b) + " (so viele Einheiten mehr je 1 weniger Preis). Bei Preis c: g̃ = g* + b(1 − c) = " + f2(r.g) + ".",
           "Demand: p = 1 − (g − g*)/b with g* = " + f2(gs) + " and b = " + f2(b) + " (this many more units per 1 lower price). At price c: g̃ = g* + b(1 − c) = " + f2(r.g) + "."),
        tx("Wohlfahrtsverlust je Krankheitsfall: Dreieck zwischen Grenzkosten und Nachfrage von g* bis g̃ = ½ · (g̃ − g*) · (1 − c) = " + f2(r.dwl) + ". Erwartet, mit π = 0,5: " + f2(r.edwl) + ".",
           "Welfare loss per case of illness: triangle between marginal cost and demand from g* to g̃ = ½ · (g̃ − g*) · (1 − c) = " + f2(r.dwl) + ". Expected, with π = 0.5: " + f2(r.edwl) + "."),
        tx("Risikokosten: Risikoprämie wie in Modul 1 für Einkommen Y = 10, faire Prämie π(1 − c)g̃ = " + f2(r.P) + " und Selbstzahlung c · g̃ = " + f2(r.oop) + " mit Wahrscheinlichkeit 0,5; Risikoaversion ρ = " + f1(rho) + ": " + f2(r.rp) + ".",
           "Cost of risk: risk premium as in module 1 for income Y = 10, fair premium π(1 − c)g̃ = " + f2(r.P) + " and out-of-pocket payment c · g̃ = " + f2(r.oop) + " with probability 0.5; risk aversion ρ = " + f1(rho) + ": " + f2(r.rp) + ".")
      ]);
      done("w6", { g: r.g, dwl: r.dwl, cs: cs, b: b, rho: rho, c: c }, { c: c, b: b, rho: rho });
    }
    W.w6 = { set: function (v) { setInputs("w6", v); draw(); }, redraw: function () { draw(); } };
    draw();
  })();

  /* ---------- Prediction mode and tasks ---------- */

  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function same(x, y) { return Math.abs(x - y) < 1e-9; }
  var ONE = { show: f2, gap: f2 };

  var LEARN = {
    w1: {
      question: function (S, P) {
        if (P.L === 0 || P.pi === 0 || P.pi === 1) return null;
        return { text: tx("Wie hoch ist die Risikoprämie (in Tsd. €)?", "How large is the risk premium (in thousand €)?"), min: -20, max: 20, step: 0.1, start: 0, answer: S.RP, tol: 0.3, show: f2, gap: f2 };
      },
      tasks: [
        { type: "choice", setup: { Y: 55, L: 40, pi: 0.5, u: "lin" },
          options: [{ id: "neutral", de: "risikoneutral", en: "risk neutral" }, { id: "averse", de: "risikoavers", en: "risk averse" }, { id: "loving", de: "risikofreudig", en: "risk loving" }],
          answer: "neutral",
          text: tx("Wie in der Klausur: Rosa hat die Nutzenfunktion u(Y) = ½ · Y. Welche Risikoeinstellung hat sie? Laden Sie die Startwerte mit der linearen Funktion.",
                   "As in the exam: Rosa has the utility function u(Y) = ½ · Y. What is her attitude to risk? Load the starting values with the linear function."),
          hint: tx("Liegt die Sehne unter, auf oder über der Nutzenfunktion?", "Does the chord lie below, on or above the utility function?"),
          ok: tx("Risikoneutral: Bei linearem Nutzen ist E[u] = u(E[Y]), der Grenznutzen ist konstant. Rosa zahlt für Vollversicherung höchstens die faire Prämie, ihre Risikoprämie ist 0.",
                 "Risk neutral: with linear utility, E[u] = u(E[Y]), and marginal utility is constant. Rosa pays at most the fair premium for full insurance; her risk premium is 0.") },
        { type: "number", v0: { Y: 100, L: 64, pi: 0.25 },
          draw: function () { return pick([{ Y: 100, L: 64, pi: 0.25 }, { Y: 100, L: 75, pi: 0.5 }, { Y: 81, L: 45, pi: 0.5 }, { Y: 64, L: 39, pi: 0.4 }, { Y: 100, L: 51, pi: 0.3 }]); },
          setup: function (v) { return { Y: v.Y, L: v.L, pi: v.pi, u: "sqrt" }; },
          answer: function (v) { var eu = v.pi * Math.sqrt(v.Y - v.L) + (1 - v.pi) * Math.sqrt(v.Y); return v.Y - v.pi * v.L - eu * eu; }, tol: 0.05, unit: { de: "Tsd. €", en: "thousand €" },
          text: function (v) { return tx("Rechnen Sie zuerst ohne Simulator: u = √Y, Einkommen gesund " + nf(v.Y, 0) + " Tsd. €, Schaden " + nf(v.L, 0) + ", Krankheitswahrscheinlichkeit " + f2(v.pi) + ". Wie hoch ist die <b>Risikoprämie</b>?",
                                         "Calculate first without the simulator: u = √Y, income if healthy " + nf(v.Y, 0) + " thousand €, loss " + nf(v.L, 0) + ", probability of illness " + f2(v.pi) + ". How large is the <b>risk premium</b>?"); },
          hint: tx("E[Y] berechnen, dann E[u] = π√(Y − L) + (1 − π)√Y, dann SÄ = E[u]². Risikoprämie = E[Y] − SÄ.", "Compute E[Y], then E[u] = π√(Y − L) + (1 − π)√Y, then CE = E[u]². Risk premium = E[Y] − CE."),
          ok: function (v) { var eu = v.pi * Math.sqrt(v.Y - v.L) + (1 - v.pi) * Math.sqrt(v.Y), EY = v.Y - v.pi * v.L;
            return tx("E[Y] = " + f2(EY) + ", E[u] = " + f2(eu) + ", SÄ = " + f2(eu * eu) + ", Risikoprämie = " + f2(EY - eu * eu) + ". Für Vollversicherung zahlt die Person bis zu π · L + Risikoprämie = " + f2(v.pi * v.L + EY - eu * eu) + ".",
                      "E[Y] = " + f2(EY) + ", E[u] = " + f2(eu) + ", CE = " + f2(eu * eu) + ", risk premium = " + f2(EY - eu * eu) + ". For full insurance the person pays up to π · L + risk premium = " + f2(v.pi * v.L + EY - eu * eu) + "."); } },
        { type: "choice", setup: { Y: 55, L: 40, pi: 0.5, u: "inv" },
          options: [{ id: "up", de: "Sie steigt.", en: "It rises." }, { id: "down", de: "Sie sinkt.", en: "It falls." }, { id: "same", de: "Sie bleibt gleich.", en: "It stays the same." }],
          answer: "up",
          text: tx("Laden Sie die Startwerte und erhöhen Sie den Schaden L von 40 auf 45. Was passiert mit der Risikoprämie?", "Load the starting values and raise the loss L from 40 to 45. What happens to the risk premium?"),
          hint: tx("Je weiter die beiden Einkommen auseinanderliegen, desto stärker biegt sich die Kurve zwischen ihnen.", "The further apart the two incomes, the more the curve bends between them."),
          ok: tx("Sie steigt, von 11,43 auf 15,58: Bei 10 Tsd. € krank ist der Grenznutzen sehr hoch. Je größer das Risiko, desto mehr ist Sicherheit wert.", "It rises, from 11.43 to 15.58: at 10 thousand € when sick, marginal utility is very high. The larger the risk, the more certainty is worth.") },
        { type: "explain",
          text: tx("Erklären Sie in zwei oder drei Sätzen: Warum zahlt eine risikoaverse Person für Vollversicherung mehr als die faire Prämie?", "Explain in two or three sentences: why does a risk-averse person pay more than the fair premium for full insurance?"),
          ok: tx("Bei abnehmendem Grenznutzen tut ein Euro weniger im Krankheitsfall mehr weh, als ein Euro mehr im Gesundheitsfall nützt. Deshalb ist die Lotterie weniger wert als ihr Erwartungswert: Das Sicherheitsäquivalent liegt unter E[Y]. Die Differenz, die Risikoprämie, zahlt die Person zusätzlich zur fairen Prämie π · L, um das Risiko loszuwerden.",
                 "With diminishing marginal utility, one euro less when sick hurts more than one euro more when healthy helps. The lottery is therefore worth less than its expected value: the certainty equivalent lies below E[Y]. The person pays this difference, the risk premium, on top of the fair premium π · L to get rid of the risk.") }
      ]
    },
    w2: {
      question: function () {
        return { text: tx("Welche Deckung V maximiert den Erwartungsnutzen (in Tsd. €)?", "Which coverage V maximizes expected utility (in thousand €)?"), min: 0, max: 40, step: 1, start: 20, answer: 40, tol: 1, show: function (x) { return nf(x, 0); }, gap: function (x) { return nf(x, 0); } };
      },
      tasks: [
        { type: "number", v0: { pi: 0.2 },
          draw: function () { return { pi: pick([0.1, 0.2, 0.25, 0.4, 0.5, 0.8]) }; },
          setup: function (v) { return { pi: v.pi, V: 20 }; },
          answer: function (v) { return (1 - v.pi) / v.pi; }, tol: 0.01, unit: { de: "€", en: "€" },
          text: function (v) { return tx("Krankheitswahrscheinlichkeit π = " + f2(v.pi) + ", faire Prämie. Um wie viel Euro steigt das Einkommen im <b>Krankheitsfall</b>, wenn die Person gesund 1 € mehr Prämie zahlt?",
                                         "Probability of illness π = " + f2(v.pi) + ", fair premium. By how many euros does income <b>if sick</b> rise if the person pays 1 € more premium when healthy?"); },
          hint: tx("Je Euro Deckung kostet die Prämie π Euro. Krank erhält man die Deckung, hat aber die Prämie bezahlt.", "Each euro of coverage costs π euros of premium. When sick, one receives the coverage but has paid the premium."),
          ok: function (v) { return tx("(1 − π)/π = " + f2((1 - v.pi) / v.pi) + " €: 1 € Prämie kauft 1/π € Deckung, abzüglich der Prämie selbst. Das ist der Betrag der Steigung der Budgetgeraden.", "(1 − π)/π = " + f2((1 - v.pi) / v.pi) + " €: 1 € of premium buys 1/π € of coverage, minus the premium itself. This is the absolute slope of the budget line."); } },
        { type: "state", setup: { V: 10, pi: 0.5 },
          text: tx("Laden Sie die Startwerte. Stellen Sie die Deckung ein, die den Erwartungsnutzen maximiert, und beobachten Sie dabei das Sicherheitsäquivalent.", "Load the starting values. Set the coverage that maximizes expected utility, and watch the certainty equivalent as you do."),
          check: function (S) { return S.full && same(S.pi, 0.5); },
          hint: tx("Das Sicherheitsäquivalent steigt, solange die Indifferenzkurve die Budgetgerade schneidet.", "The certainty equivalent rises as long as the indifference curve cuts the budget line."),
          ok: tx("Vollversicherung, V = L = 40: S mit sicher 35. Dort berührt die Indifferenzkurve die Budgetgerade.", "Full insurance, V = L = 40: S with 35 for sure. There the indifference curve touches the budget line.") },
        { type: "choice", setup: { V: 40, pi: 0.5 },
          options: [{ id: "full", de: "Er bleibt bei Vollversicherung.", en: "Full insurance remains optimal." }, { id: "less", de: "Er wählt weniger Deckung.", en: "Less coverage." }, { id: "more", de: "Er wählt mehr Deckung.", en: "More coverage." }],
          answer: "full",
          text: tx("Die Krankheitswahrscheinlichkeit steigt von 0,5 auf 0,8, die Prämie bleibt fair. Welche Deckung wählt ein risikoaverser Versicherter jetzt?", "The probability of illness rises from 0.5 to 0.8, and the premium stays fair. Which coverage does a risk-averse person choose now?"),
          hint: tx("Wo hat die Indifferenzkurve dieselbe Steigung wie die neue Budgetgerade?", "Where does the indifference curve have the same slope as the new budget line?"),
          ok: tx("Vollversicherung: Budgetgerade und Indifferenzkurven werden gleichermaßen flacher, der Tangentialpunkt bleibt auf der 45°-Linie. Nur die Prämie steigt, von 20 auf 32.", "Full insurance: the budget line and the indifference curves become flatter alike, and the point of tangency stays on the 45-degree line. Only the premium rises, from 20 to 32.") },
        { type: "explain",
          text: tx("Erklären Sie in zwei oder drei Sätzen: Warum ist bei fairer Prämie Vollversicherung optimal?", "Explain in two or three sentences: why is full insurance optimal at a fair premium?"),
          ok: tx("Auf der Budgetgeraden kann man 1 € gesund gegen (1 − π)/π € krank tauschen. Auf der 45°-Linie ist das Einkommen in beiden Zuständen gleich, also auch der Grenznutzen; die Person tauscht dort genau im Verhältnis der Wahrscheinlichkeiten, (1 − π)/π. Indifferenzkurve und Budgetgerade haben dieselbe Steigung: Weniger Deckung würde ein Risiko lassen, das zu fairen Preisen zu versichern wäre.",
                 "On the budget line, 1 € when healthy can be traded for (1 − π)/π € when sick. On the 45-degree line, income and hence marginal utility are the same in both states, so the person is willing to trade at exactly the ratio of the probabilities, (1 − π)/π. The indifference curve and the budget line have the same slope: less coverage would leave a risk that could be insured at a fair price.") }
      ]
    },
    w3: {
      question: function (S) {
        return { text: tx("Wie hoch ist die Prämie im Gleichgewicht (in Tsd. €)?", "What is the premium in equilibrium (in thousand €)?"), min: 0, max: 50, step: 0.5, start: 20, answer: S.last.prem, tol: 0.5, show: f2, gap: f2 };
      },
      tasks: [
        { type: "number", v0: { sL: 0.5, F: 2 },
          draw: function () { return { sL: pick([0.2, 1 / 3, 0.4, 0.5, 0.6]), F: pick([0, 1, 2, 4]) }; },
          setup: function (v) { return { sL: Math.round(v.sL * 100) / 100, rho: 2, F: v.F, r: 1 }; },
          answer: function (v) { var s = v.sL, m = (1 - s) / 2; return 40 * (s * 0.2 + m * 0.5 + m * 0.8) + v.F; }, tol: 0.05, unit: { de: "Tsd. €", en: "thousand €" },
          text: function (v) { return tx("Anteil niedriger Risiken " + pc(v.sL) + ", mittlere und hohe Risiken je zur Hälfte des Rests; π = 0,2 / 0,5 / 0,8, L = 40, F = " + nf(v.F, 0) + ". Wie hoch ist die <b>Gemeinschaftsrate θ<sup>C1</sup></b>, wenn alle versichert sind?",
                                         "Share of low risks " + pc(v.sL) + ", medium and high risks each half of the rest; π = 0.2 / 0.5 / 0.8, L = 40, F = " + nf(v.F, 0) + ". What is the <b>community rate θ<sup>C1</sup></b> if everyone is insured?"); },
          hint: tx("θ<sup>C1</sup> = " + PB + " · L + F, wobei " + PB + " der mit den Anteilen gewichtete Durchschnitt von π ist.", "θ<sup>C1</sup> = " + PB + " · L + F, where " + PB + " is the average of π weighted by the shares."),
          ok: function (v) { var s = v.sL, m = (1 - s) / 2, pb = s * 0.2 + m * 1.3; return tx(PB + " = " + nf(pb, 3) + ", θ<sup>C1</sup> = " + nf(pb, 3) + " · 40 + " + nf(v.F, 0) + " = " + f2(40 * pb + v.F) + ".", PB + " = " + nf(pb, 3) + ", θ<sup>C1</sup> = " + nf(pb, 3) + " · 40 + " + nf(v.F, 0) + " = " + f2(40 * pb + v.F) + "."); } },
        { type: "choice", setup: { sL: 0.33, rho: 2, F: 0, r: 1 },
          options: [{ id: "L", de: "die niedrigen Risiken", en: "the low risks" }, { id: "M", de: "die mittleren Risiken", en: "the medium risks" }, { id: "H", de: "die hohen Risiken", en: "the high risks" }, { id: "none", de: "niemand", en: "nobody" }],
          answer: "L",
          text: tx("Laden Sie die Startwerte (Runde 1). Wer verlässt die Versicherung zuerst?", "Load the starting values (round 1). Who leaves the insurance first?"),
          hint: tx("Vergleichen Sie die Prämie mit den Stufen der Zahlungsbereitschaft.", "Compare the premium with the steps of willingness to pay."),
          ok: tx("Die niedrigen Risiken: Die Gemeinschaftsrate 20,06 liegt über ihrer Zahlungsbereitschaft 19,13. Im Pool zahlen sie für die anderen mit.", "The low risks: the community rate of 20.06 exceeds their willingness to pay of 19.13. In the pool they pay for the others.") },
        { type: "state", setup: { sL: 0.33, rho: 2, F: 0, r: 3 },
          text: tx("Laden Sie die Startwerte. Stellen Sie die Risikoaversion ρ so ein, dass im Gleichgewicht <b>alle drei Gruppen</b> versichert bleiben, und zwar mit dem kleinsten möglichen ρ (auf 0,1 genau).",
                   "Load the starting values. Set risk aversion ρ so that <b>all three groups</b> stay insured in equilibrium, with the smallest possible ρ (to 0.1)."),
          check: function (S, P) { return same(P.F, 0) && Math.abs(P.sL - 0.33) < 0.006 && S.last.ins.L && !spiral(P.sL, Math.round((P.rho - 0.1) * 10) / 10, 0).rounds.slice(-1)[0].ins.L; },
          hint: tx("Die niedrigen Risiken bleiben, wenn ihre Zahlungsbereitschaft die Gemeinschaftsrate erreicht. Erhöhen Sie ρ in Schritten von 0,1.", "The low risks stay if their willingness to pay reaches the community rate. Raise ρ in steps of 0.1."),
          ok: tx("Ab ρ = 2,2 ist den niedrigen Risiken die Versicherung die Gemeinschaftsrate wert. Je risikoaverser, desto höher die Risikoprämie und desto weniger entmischt sich der Pool.", "From ρ = 2.2 on, insurance is worth the community rate to the low risks. The more risk averse people are, the larger the risk premium and the less the pool unravels.") },
        { type: "choice", setup: { sL: 0.33, rho: 2, F: 0, r: 1 },
          options: [{ id: "up", de: "Sie steigt.", en: "It rises." }, { id: "down", de: "Sie sinkt.", en: "It falls." }, { id: "same", de: "Sie bleibt gleich.", en: "It stays the same." }],
          answer: "up",
          text: tx("Wie im aktuellen Beispiel der Vorlesung: Die Versicherung entfernt Versicherte, die keine Leistungen in Anspruch nehmen. Was passiert mit der Gemeinschaftsrate θ<sup>C</sup>?", "As in the lecture's current example: the insurer removes enrollees who use no services. What happens to the community rate θ<sup>C</sup>?"),
          hint: tx("Wie verändert sich das durchschnittliche Risiko im Pool?", "How does the average risk in the pool change?"),
          ok: tx("Sie steigt: Wer keine Leistungen nutzt, hat niedrige Kosten. Ohne sie steigt das durchschnittliche Risiko " + PB + " der Verbleibenden und damit die Prämie. Das kann weitere günstige Risiken vertreiben.", "It rises: those who use no services have low costs. Without them, the average risk " + PB + " of those remaining rises, and with it the premium. This can drive out further low risks.") },
        { type: "explain",
          text: tx("Erklären Sie in zwei oder drei Sätzen: Warum ist es ineffizient, wenn die niedrigen Risiken unversichert bleiben, obwohl jeder Versicherer null Gewinn macht?", "Explain in two or three sentences: why is it inefficient that the low risks remain uninsured, even though every insurer makes zero profit?"),
          ok: tx("Die niedrigen Risiken wären bereit, mehr als ihre eigenen erwarteten Kosten zu zahlen: Ihre Zahlungsbereitschaft enthält die Risikoprämie. Weil der Versicherer ihr Risiko nicht kennt, muss er allen die Durchschnittskosten berechnen, und die liegen über ihrer Zahlungsbereitschaft. Es geht ein Tausch verloren, der beiden Seiten nützen würde.",
                 "The low risks would pay more than their own expected cost: their willingness to pay includes the risk premium. Because the insurer cannot tell their risk, it must charge everyone the average cost, which exceeds their willingness to pay. A trade that would benefit both sides is lost.") }
      ]
    },
    w4: {
      question: function (S) {
        if (S.view !== "sep") return null;
        return { text: tx("Wie viel Prozent des Schadens deckt Vertrag A?", "What share of the loss does contract A cover (in percent)?"), min: 0, max: 100, step: 1, start: 50, answer: 100 * S.covA, tol: 3, show: function (x) { return nf(x, 0) + " %"; }, gap: function (x) { return nf(x, 0) + " %"; } };
      },
      tasks: [
        { type: "choice", setup: { view: "obs", lam: 0.85 },
          options: [{ id: "both", de: "Beide Typen sind voll versichert, zu unterschiedlichen Prämien.", en: "Both types are fully insured, at different premiums." }, { id: "pool", de: "Beide kaufen denselben Vertrag zur Durchschnittsprämie.", en: "Both buy the same contract at the average premium." }, { id: "low", de: "Nur die hohen Risiken sind voll versichert.", en: "Only the high risks are fully insured." }],
          answer: "both",
          text: tx("Laden Sie die Startwerte: Der Versicherer kennt den Risikotyp. Welche Verträge schließen die beiden Typen ab?", "Load the starting values: the insurer knows each person's type. Which contracts do the two types buy?"),
          hint: tx("Jeder Typ hat seine eigene faire Budgetgerade. Wo berührt die Indifferenzkurve sie?", "Each type has its own fair budget line. Where does the indifference curve touch it?"),
          ok: tx("Beide sind voll versichert: H für niedrige Risiken (Prämie 0,2 · 40 = 8), S für hohe (0,8 · 40 = 32). Die Budgetgeraden unterscheiden sich in der Steigung −(1 − π)/π.", "Both are fully insured: H for low risks (premium 0.2 · 40 = 8), S for high risks (0.8 · 40 = 32). The budget lines differ in their slope −(1 − π)/π.") },
        { type: "choice", setup: { view: "obs", lam: 0.85 },
          options: [{ id: "high", de: "Die hohen Risiken würden H kaufen; die Prämie 8 deckt ihren erwarteten Schaden 32 nicht.", en: "The high risks would buy H; the premium of 8 does not cover their expected loss of 32." }, { id: "low", de: "Die niedrigen Risiken würden S kaufen.", en: "The low risks would buy S." }, { id: "nothing", de: "Nichts ändert sich.", en: "Nothing changes." }],
          answer: "high",
          text: tx("Jetzt kennt der Versicherer den Typ nicht mehr. Warum kann er H nicht weiter anbieten?", "Now the insurer no longer knows the type. Why can it no longer offer H?"),
          hint: tx("Wer zieht H S vor?", "Who prefers H to S?"),
          ok: tx("Hohe Risiken ziehen H (sicher 47) S (sicher 23) vor. Kaufen alle H, zahlt der Versicherer bei hohen Risiken im Schnitt 32 und nimmt nur 8 ein.", "High risks prefer H (47 for sure) to S (23 for sure). If everyone buys H, the insurer pays 32 on average for high risks but collects only 8.") },
        { type: "number", setup: { view: "sep", lam: 0.2 },
          answer: function () { return 100 * rsA.V / RS.L; }, tol: 1, unit: { de: "%", en: "%" },
          text: tx("Laden Sie die Startwerte. Wie viel Prozent des Schadens deckt der trennende Vertrag A (auf 1 Prozentpunkt genau)?", "Load the starting values. What share of the loss does the separating contract A cover (to 1 percentage point)?"),
          hint: tx("Der Rechenweg nennt die Deckung V; teilen Sie durch L = 40.", "The calculation gives the coverage V; divide by L = 40."),
          ok: tx("Etwa 16 %: V = 6,40 von 40. Mehr Deckung zum Preis der niedrigen Risiken würde auch die hohen Risiken anlocken. Die niedrigen Risiken tragen die Kosten der Trennung.", "About 16%: V = 6.40 of 40. More coverage at the low risks' price would attract the high risks too. The low risks bear the cost of separation.") },
        { type: "state", setup: { view: "sep", lam: 0.2 },
          text: tx("Erhöhen Sie den Anteil der niedrigen Risiken. Finden Sie den <b>kleinsten</b> Anteil (auf 1 % genau), bei dem A gebrochen ist.", "Raise the share of low risks. Find the <b>smallest</b> share (to 1%) at which A is broken."),
          check: function (S, P) { return P.view === "sep" && S.breaks && P.lam - 0.01 < lamStar; },
          hint: tx("A ist gebrochen, sobald der beste Poolvertrag den niedrigen Risiken mehr wert ist als A. Achten Sie auf die mittlere Kennzahl.", "A is broken as soon as the best pool contract is worth more to the low risks than A. Watch the middle key figure."),
          ok: tx("Ab etwa 62 % niedrigen Risiken: Dann ist der Pool so günstig, dass ein Poolvertrag mit Teildeckung (B) den niedrigen Risiken mehr bringt als A. Das Paradox: Mehr gute Risiken zerstören das Gleichgewicht. Beachten Sie: Bei 62 % trifft die Pool-Gerade die 45°-Linie erst bei 37,9, unter dem Sicherheitsäquivalent von A (40,27). Der Schnelltest über die 45°-Linie erkennt den Bruch erst ab 72 %.",
                 "From about 62% low risks: the pool is then so cheap that a pool contract with partial coverage (B) gives the low risks more than A. The paradox: more good risks destroy the equilibrium. Note: at 62%, the pool line meets the 45-degree line only at 37.9, below the certainty equivalent of A (40.27). The quick check on the 45-degree line detects the break only from 72%.") },
        { type: "explain",
          text: tx("Erklären Sie in zwei oder drei Sätzen: Warum gibt es mit privater Information kein Pooling-Gleichgewicht?", "Explain in two or three sentences: why is there no pooling equilibrium with private information?"),
          ok: tx("Im Pool zahlen die niedrigen Risiken für die hohen mit. Ein Konkurrent bietet einen Vertrag mit weniger Deckung zu niedrigerer Prämie an, den nur die niedrigen Risiken vorziehen, weil sie den Schaden seltener selbst tragen müssen (ihre Indifferenzkurve ist steiler). Er gewinnt die guten Risiken mit Gewinn, und der Pool behält nur die hohen und macht Verlust (cream skimming).",
                 "In the pool, the low risks subsidize the high risks. A competitor offers a contract with less coverage at a lower premium that only the low risks prefer, because they bear the loss themselves less often (their indifference curve is steeper). It wins the good risks at a profit, and the pool keeps only the high risks and makes a loss (cream skimming).") }
      ]
    },
    w5: {
      question: function (S) {
        if (S.sit !== "4" || S.qm === null) return null;
        return { text: tx("Wie groß ist die größte Deckung q, bei der sich Prävention noch lohnt (in Tsd. €)?", "What is the largest coverage q at which prevention still pays (in thousand €)?"), min: 0, max: 40, step: 0.5, start: 20, answer: S.qm, tol: 1, show: f2, gap: f2 };
      },
      tasks: [
        { type: "number", v0: { a: 4 },
          draw: function () { return { a: pick([2, 4, 6, 10, 14]) }; },
          setup: function (v) { return { sit: "2", a: v.a }; },
          answer: function () { return 12; }, tol: 0.01, unit: { de: "Tsd. €", en: "thousand €" },
          text: function (v) { return tx("Situation 2: Anstrengung kostet a = " + nf(v.a, 0) + " und senkt π von 0,5 auf 0,2; L = 40. Um wie viel senkt sie den <b>erwarteten Schaden</b>? Lohnt sie sich?",
                                         "Situation 2: effort costs a = " + nf(v.a, 0) + " and lowers π from 0.5 to 0.2; L = 40. By how much does it lower the <b>expected loss</b>? Does it pay?"); },
          hint: tx("(π₀ − πₐ) · L", "(π₀ − πₐ) · L"),
          ok: function (v) { return tx("(0,5 − 0,2) · 40 = 12. " + (12 > v.a ? "12 > " + nf(v.a, 0) + ": Anstrengung lohnt sich, A′ liegt über A⁰." : "12 < " + nf(v.a, 0) + ": Anstrengung lohnt sich nicht."),
                                       "(0.5 − 0.2) · 40 = 12. " + (12 > v.a ? "12 > " + nf(v.a, 0) + ": effort pays, and A′ lies above A⁰." : "12 < " + nf(v.a, 0) + ": effort does not pay.")); } },
        { type: "choice", setup: { sit: "3", a: 4 },
          options: [{ id: "ins", de: "Der Versicherer: Er verliert im Schnitt 12 je Vertrag.", en: "The insurer: it loses 12 per contract on average." }, { id: "pers", de: "Der Versicherte: Er muss sich anstrengen.", en: "The insured: he has to make an effort." }, { id: "none", de: "Niemand.", en: "Nobody." }],
          answer: "ins",
          text: tx("Situation 3: Die Versicherung bietet A′ an, weil sie Anstrengung erwartet, kann sie aber nicht beobachten. Wer verliert?", "Situation 3: the insurer offers A′ because it expects effort but cannot observe it. Who loses?"),
          hint: tx("Welchen Punkt wählt der Versicherte, und mit welcher Wahrscheinlichkeit tritt der Schaden dann ein?", "Which point does the insured choose, and with what probability does the loss then occur?"),
          ok: tx("Der Versicherer: Der Versicherte spart sich a und erreicht A″. Die Prämie 8 rechnet mit π = 0,2, der Schaden tritt aber mit 0,5 ein: erwartete Zahlung 20, Verlust 12 je Vertrag.", "The insurer: the insured saves a and reaches A″. The premium of 8 assumes π = 0.2, but the loss occurs with probability 0.5: expected payout 20, a loss of 12 per contract.") },
        { type: "state", setup: { sit: "4", a: 4, q: 40 },
          text: tx("Lösung mit Teildeckung: Stellen Sie die <b>größte anreizkompatible Deckung</b> q ein (auf 0,5 genau).", "Solution with partial coverage: set the <b>largest incentive-compatible coverage</b> q (to 0.5)."),
          check: function (S, P) { return S.sit === "4" && same(P.a, 4) && Math.abs(S.q - S.qm) <= 0.5; },
          hint: tx("Senken Sie q, bis das Sicherheitsäquivalent mit Prävention so groß ist wie ohne. Auf der 45°-Linie sehen Sie beide als Punkte.", "Lower q until the certainty equivalent with prevention equals the one without. On the 45-degree line you see both as points."),
          ok: tx("q ≈ 27,34, also 68 % des Schadens, zur Prämie 5,47. Mit und ohne Prävention ist der Vertrag dann 42,28 sicher wert; bei Indifferenz wählt der Versicherte Prävention. 42,28 > 35 (A⁰), aber < 43 (A′): second best.",
                 "q ≈ 27.34, that is 68% of the loss, at a premium of 5.47. With and without prevention, the contract is then worth 42.28 for sure; when indifferent, the insured chooses prevention. 42.28 > 35 (A⁰) but < 43 (A′): second best.") },
        { type: "choice", setup: { sit: "4", a: 4, q: 27.4 },
          options: [{ id: "down", de: "Sie sinkt.", en: "It falls." }, { id: "up", de: "Sie steigt.", en: "It rises." }, { id: "same", de: "Sie bleibt gleich.", en: "It stays the same." }],
          answer: "down",
          text: tx("Die Anstrengung wird teurer: a steigt von 4 auf 6. Was passiert mit der größten anreizkompatiblen Deckung?", "Effort becomes more costly: a rises from 4 to 6. What happens to the largest incentive-compatible coverage?"),
          hint: tx("Je teurer die Prävention, desto mehr eigenes Risiko braucht es, damit sie sich lohnt.", "The more costly prevention is, the more own risk it takes for it to pay."),
          ok: tx("Sie sinkt, von 27,34 auf 20,78: Damit sich die teurere Prävention lohnt, muss der Versicherte einen größeren Teil des Schadens selbst tragen.", "It falls, from 27.34 to 20.78: for the more costly prevention to pay, the insured must bear a larger part of the loss himself.") },
        { type: "explain",
          text: tx("Erklären Sie in zwei oder drei Sätzen: Warum bietet der Versicherer nur Teildeckung an, obwohl der Versicherte Vollversicherung vorzieht?", "Explain in two or three sentences: why does the insurer offer only partial coverage, even though the insured prefers full insurance?"),
          ok: tx("Bei Vollversicherung hat der Versicherte keinen Grund zur Prävention, weil ihn ein Schaden nichts kostet; der Versicherer müsste dann die hohe Prämie verlangen (A⁰). Bei Teildeckung trägt der Versicherte einen Teil des Schadens selbst, und Prävention lohnt sich für ihn. So wird die günstige Prämie möglich. Das ist second best, weil sich der Versicherte nicht glaubhaft auf Prävention verpflichten kann.",
                 "With full insurance, the insured has no reason for prevention, because a loss costs him nothing; the insurer would then have to charge the high premium (A⁰). With partial coverage, the insured bears part of the loss himself, and prevention pays for him. This makes the low premium possible. It is second best, because the insured cannot credibly commit to prevention.") }
      ]
    },
    w6: {
      question: function (S) {
        return { text: tx("Welche Menge g̃ fragt der Kranke bei dieser Selbstbeteiligung nach?", "What quantity g̃ does the sick person demand at this coinsurance rate?"), min: 0, max: 9, step: 0.05, start: 4, answer: S.g, tol: 0.15, show: f2, gap: f2 };
      },
      tasks: [
        { type: "number", setup: { c: 0, b: 1.67, rho: 2 },
          answer: function () { return 0.5 * (XP.ghat - XP.gs); }, tol: 0.02, unit: { de: "Tsd. €", en: "thousand €" },
          text: tx("Laden Sie die Startwerte: volle Deckung, c = 0. Ohne Versicherung kauft der Kranke g* = 5,33, mit Versicherung ĝ = 7. Wie groß ist der <b>Wohlfahrtsverlust</b> je Krankheitsfall?", "Load the starting values: full coverage, c = 0. Without insurance the sick person buys g* = 5.33, with insurance ĝ = 7. How large is the <b>welfare loss</b> per case of illness?"),
          hint: tx("Dreieck zwischen Grenzkosten (1) und Nachfrage, von g* bis ĝ: ½ · Breite · Höhe.", "Triangle between marginal cost (1) and demand, from g* to ĝ: ½ · width · height."),
          ok: tx("½ · (7 − 5,33) · 1 = 0,83: Die Einheiten zwischen g* und ĝ kosten je 1, sind dem Kranken aber weniger wert. Die Versicherung preist das ein, die Prämie steigt.", "½ · (7 − 5.33) · 1 = 0.83: the units between g* and ĝ cost 1 each but are worth less than that to the sick person. The insurer prices this in, and the premium rises.") },
        { type: "number", v0: { c: 0.2 },
          draw: function () { return { c: pick([0.1, 0.2, 0.25, 0.4, 0.5]) }; },
          setup: function (v) { return { c: v.c, b: 1.67, rho: 2 }; },
          answer: function (v) { return XP.ghat * (1 - v.c / XP.vmax); }, tol: 0.02,
          text: function (v) { return tx("Nachfrage wie in der Vorlesung: v′(g) = 4,2 · (1 − g/7). Bei Selbstbeteiligung c = " + f2(v.c) + ": Welche Menge g̃ fragt der Kranke nach?", "Demand as in the lecture: v′(g) = 4.2 · (1 − g/7). At coinsurance rate c = " + f2(v.c) + ": what quantity g̃ does the sick person demand?"); },
          hint: tx("Der Kranke kauft, bis der Grenznutzen seinem Preis c entspricht: 4,2 · (1 − g/7) = c.", "The sick person buys until marginal benefit equals her price c: 4.2 · (1 − g/7) = c."),
          ok: function (v) { return tx("g̃ = 7 · (1 − " + f2(v.c) + "/4,2) = " + f2(XP.ghat * (1 - v.c / XP.vmax)) + ".", "g̃ = 7 · (1 − " + f2(v.c) + "/4.2) = " + f2(XP.ghat * (1 - v.c / XP.vmax)) + "."); } },
        { type: "state", setup: { c: 0, b: 1.67, rho: 2 },
          text: tx("Finden Sie die Selbstbeteiligung, bei der die Summe aus Kosten des Mehrverbrauchs und Risikokosten am kleinsten ist (auf 0,02 genau).", "Find the coinsurance rate at which the sum of the cost of excess use and the cost of risk is smallest (to 0.02)."),
          check: function (S) { return Math.abs(S.c - S.cs) <= 0.02 && S.b > 0; },
          hint: tx("Im unteren Diagramm: Wo liegt das Minimum der dunklen Kurve?", "In the lower chart: where is the minimum of the dark curve?"),
          ok: tx("Weder 0 noch 1: Bei c = 0 ist der Mehrverbrauch am größten, bei c = 1 trägt der Kranke das ganze Risiko. Das Optimum liegt dazwischen.", "Neither 0 nor 1: at c = 0 excess use is largest, and at c = 1 the sick person bears all the risk. The optimum lies in between.") },
        { type: "choice", setup: { c: 0.2, b: 1.67, rho: 2 },
          options: [{ id: "down", de: "c* sinkt.", en: "c* falls." }, { id: "up", de: "c* steigt.", en: "c* rises." }, { id: "same", de: "c* bleibt gleich.", en: "c* stays the same." }],
          answer: "down",
          text: tx("Laden Sie die Startwerte und erhöhen Sie unter „Weitere Einstellungen“ die Risikoaversion ρ von 2 auf 4. Was passiert mit der optimalen Selbstbeteiligung c*?", "Load the starting values and, under “More settings”, raise risk aversion ρ from 2 to 4. What happens to the optimal coinsurance rate c*?"),
          hint: tx("Welche der beiden Kostenkurven hängt von ρ ab?", "Which of the two cost curves depends on ρ?"),
          ok: tx("c* sinkt: Risiko kostet die Person jetzt mehr, also lohnt sich mehr Versicherungsschutz, auch um den Preis von mehr Mehrverbrauch.", "c* falls: risk now costs the person more, so more insurance is worth it, even at the price of more excess use.") },
        { type: "explain",
          text: tx("Erklären Sie in zwei oder drei Sätzen den Zielkonflikt bei der Selbstbeteiligung: Warum ist weder c = 0 noch c = 1 optimal?", "Explain the trade-off of coinsurance in two or three sentences: why is neither c = 0 nor c = 1 optimal?"),
          ok: tx("Mit c = 0 ist der Kranke voll gegen die Behandlungskosten versichert, fragt aber Leistungen nach, deren Kosten über ihrem Nutzen liegen; das treibt die Prämie. Mit c = 1 wählt er die effiziente Menge, trägt aber das ganze Kostenrisiko selbst und hat keine Versicherung. Ein kleines c senkt den Mehrverbrauch stark und kostet zunächst wenig Risiko; deshalb liegt das Optimum dazwischen. Bei unelastischer Nachfrage gibt es keinen Mehrverbrauch, und c* = 0.",
                 "With c = 0, the sick person is fully insured against the cost of treatment but demands care whose cost exceeds its benefit; this drives up the premium. With c = 1, she chooses the efficient quantity but bears all the cost risk herself and has no insurance. A small c cuts excess use a lot at little cost in risk at first; this is why the optimum lies in between. With inelastic demand there is no excess use, and c* = 0.") }
      ]
    }
  };
  // ToolLearn reads texts as {de, en}; tx() above already returns the page language, so wrap strings.
  function LL(x) {
    if (typeof x === "string") return { de: x, en: x };
    if (typeof x === "function") return function (v) { return LL(x(v)); };
    return x;
  }
  Object.keys(LEARN).forEach(function (p) {
    LEARN[p].tasks.forEach(function (t) { ["text", "hint", "ok", "unit"].forEach(function (k) { if (k in t) t[k] = LL(t[k]); }); });
    var q0 = LEARN[p].question;
    if (q0) LEARN[p].question = function (S, P) { var q = q0(S, P); if (q) { q.text = LL(q.text); if (q.unit) q.unit = LL(q.unit); } return q; };
  });
  if (window.ToolLearn) {
    Object.keys(LEARN).forEach(function (p) {
      var w = W[p];
      if (!w || !qs(p + "-tasks")) return;
      w.learn = window.ToolLearn({
        prefix: p, lang: function () { return L; },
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
