/* Rational addiction after Becker and Murphy (1988), in the graphical form of the lecture
   (after J. Smith, A Simplified Rational Addiction Model): addiction capital s follows
   s(t+1) = (1 - delta) s(t) + c(t), and consumption depends on s through c(s) = A (1 - exp(-k (s - s0)))
   above the threshold s0. Step 4 uses a linear version as in Becker, Grossman and Murphy (1994).
   The page text is in the HTML (one page per language); the strings below are those the charts write. */
(function () {
  "use strict";
  var root = document.getElementById("ra-tool");
  if (!root) return;
  var L = root.getAttribute("lang") === "en" ? "en" : "de";

  var T = {
    de: {
      period: "Periode t", stock: "Suchtkapital s", cons: "Konsum c", noCons: "kein Konsum mehr", rest: "Ruhepunkt c / δ = ",
      same: "Zufluss = Abfluss: s bleibt, wo es ist.", rises: "Zufluss > Abfluss: s steigt in Richtung ", falls: "Zufluss < Abfluss: s sinkt in Richtung ",
      start: function (c, d, s, o) { return "Am Anfang: Zufluss " + c + ", Abfluss δ · s = " + d + " · " + s + " = " + o + ". "; },
      stops: function (t) { return " Ab Periode " + t + " raucht Ben nicht mehr: Jede Periode fließt der Anteil δ ab."; },
      d1: function (c, d) { return "Suchtkapital über 20 Perioden bei Konsum " + c + " und Abbaurate " + d + ". "; },
      outflow: "Abfluss δ · s", inflow: "Zufluss c(s)", after: "nach dem Anstoß",
      none: "Ohne Anstoß bleibt das Suchtkapital bei 0: Unter der Schwelle wird nicht geraucht.",
      afterN: function (T, s) { return "Nach " + T + (T === 1 ? " Periode" : " Perioden") + " Anstoß liegt das Suchtkapital bei " + s + ". "; },
      above: function (K, S) { return "Das ist über dem Kipppunkt K = " + K + ": Zufluss > Abfluss, das Suchtkapital wächst von selbst bis S = " + S + "."; },
      aboveS: function (S) { return "Das ist über dem Sucht-Gleichgewicht S = " + S + ": Zufluss < Abfluss, das Suchtkapital sinkt zurück auf S."; },
      below: function (K) { return "Das ist unter dem Kipppunkt K = " + K + ": Zufluss < Abfluss, das Suchtkapital fällt zurück auf 0."; },
      d2: "Phasendiagramm mit Zufluss-Kurve und Abfluss-Gerade, Ruhepunkte 0, K und S. ", d2t: "Suchtkapital über 25 Perioden. ",
      gone: "Die Zufluss-Kurve liegt überall unter der Abfluss-Geraden: Es gibt weder K noch S, nur Abstinenz.",
      baseTxt: function (K, S) { return "Ausgangslage: K = " + K + ", S = " + S + "."; },
      cs: function (dK, K, dS, S) {
        return "K " + (dK > 0 ? "steigt" : "sinkt") + " auf " + K + ": Man wird " + (dK > 0 ? "seltener" : "leichter") + " abhängig. S " +
          (dS > 0 ? "steigt" : "sinkt") + " auf " + S + ": Abhängige rauchen " + (dS > 0 ? "mehr" : "weniger") + ". " +
          (dK > 0 && dS < 0 ? "K und S rücken zusammen." : (dK < 0 && dS > 0 ? "K und S rücken auseinander." : ""));
      },
      d3: "Phasendiagramm, blass die Ausgangslage. ",
      x4: "Periode (Steuer gilt ab 0)", y4: "Änderung des Konsums", ann: "angekündigt", inForce: "Steuer gilt", lr: "langfristig",
      myo: "kurzsichtig", fwd: "vorausschauend",
      annYes: "Vorausschauend, in der Periode vor der Steuer (kurzsichtig: 0)", annNo: "Ohne Ankündigung reagiert niemand vorher",
      d4: function (a, b, c, l) { return "Änderung des Konsums vor und nach einer Steuererhöhung in Periode 0, angekündigt " + a + (a === 1 ? " Periode" : " Perioden") +
        " vorher. Vorausschauend: " + b + " in der Periode davor, " + c + " im ersten Jahr, langfristig " + l + "."; },
      calcH: "Rechenweg",
      c1rp: function (c, d, rp) { return "Ruhepunkt: Aus s* = (1 − δ) · s* + c folgt δ · s* = c, also s* = c / δ = " + c + " / " + d + " = " + rp + "."; },
      c1s1: function (d, s0, c, s1) { return "Erste Periode: s<sub>1</sub> = (1 − δ) · s<sub>0</sub> + c = (1 − " + d + ") · " + s0 + " + " + c + " = " + s1 + "."; },
      c1flow: function (c, d, s0, x, sign) { return "Zufluss − Abfluss am Anfang: c − δ · s<sub>0</sub> = " + c + " − " + d + " · " + s0 + " = " + x +
        (sign > 0 ? " &gt; 0, also steigt s." : sign < 0 ? " &lt; 0, also sinkt s." : ", also bleibt s gleich."); },
      c1stop: function (Ts, n, omd, sTs, sN) { return "Ab Periode " + Ts + " ist c = 0, also s<sub>t+1</sub> = (1 − δ) · s<sub>t</sub>. Nach " + n + (n === 1 ? " Periode" : " Perioden") +
        ": s<sub>20</sub> = (1 − δ)<sup>" + n + "</sup> · s<sub>" + Ts + "</sub> = " + omd + "<sup>" + n + "</sup> · " + sTs + " = " + sN + "."; },
      cModel: function (A, k, s0, d) { return "Zufluss: c(s) = " + A + " · (1 − e<sup>−" + k + " · (s − " + s0 + ")</sup>) für s &gt; " + s0 + ", sonst 0. Abfluss: δ · s mit δ = " + d + "."; },
      c2rest: function (K, S, cK, dK, cS, dS) { return "K und S lösen c(s) = δ · s. Diese Gleichung hat keine geschlossene Lösung; der Simulator bestimmt K = " + K + " und S = " + S +
        " numerisch. Probe: c(K) = " + cK + " und δ · K = " + dK + "; c(S) = " + cS + " und δ · S = " + dS + "."; },
      c2push: function (e, d, s1) { return "Während des Anstoßes kommen " + e + " pro Periode hinzu: s<sub>t+1</sub> = (1 − δ) · s<sub>t</sub> + c(s<sub>t</sub>) + " + e +
        ". Erste Periode: s<sub>1</sub> = (1 − " + d + ") · 0 + c(0) + " + e + " = " + s1 + "."; },
      c2none: function (s0) { return "Ohne Anstoß ist s = 0 &lt; " + s0 + ", also c(0) = 0: Das Suchtkapital bleibt bei 0."; },
      c2after: function (Tp, sE, cE, d, oE, where) { return "Nach dem Anstoß ist s<sub>" + Tp + "</sub> = " + sE + ". Zufluss: c(" + sE + ") = " + cE + ". Abfluss: δ · s = " + d + " · " + sE + " = " + oE + ". " +
        (where === "up" ? "Zufluss &gt; Abfluss: s wächst von selbst weiter bis S." : where === "downS" ? "Zufluss &lt; Abfluss: s sinkt zurück auf S." : "Zufluss &lt; Abfluss: s fällt zurück auf 0."); },
      c3rest: function (K, S) { return "K und S lösen c(s) = δ · s; der Simulator bestimmt sie numerisch: K = " + K + ", S = " + S + "."; },
      c3cons: function (d, S, cS) { return "Konsum im Sucht-Gleichgewicht: Im Ruhepunkt ist Zufluss = Abfluss, also c(S) = δ · S = " + d + " · " + S + " = " + cS + "."; },
      c3none: "Die Zufluss-Kurve liegt für alle s &gt; 0 unter der Abfluss-Geraden, c(s) &lt; δ · s: Es gibt nur den Ruhepunkt 0.",
      c4lr: function (th, LR) { return "Ab Periode 0 ist p<sub>t</sub> = 1. Langfristig ist c<sub>t−1</sub> = c<sub>t</sub> = c<sub>t+1</sub> = c, also c = θ · c + β · θ · c − γ und c = −γ / (1 − θ · (1 + β)) = −1 / (1 − " + th + " · 1,9) = " + LR + "."; },
      c4myo: function (th, m1) { return "Kurzsichtig: c<sub>t</sub> = θ · (1 + β) · c<sub>t−1</sub> − γ · p<sub>t</sub>. Erste Periode der Steuer: c<sub>0</sub> = θ · 1,9 · 0 − 1 = −1; danach c<sub>1</sub> = " + th + " · 1,9 · (−1) − 1 = " + m1 + "."; },
      c4fwd: function (th, cm1, c1, c0) { return "Vorausschauend hängt c<sub>t</sub> auch von c<sub>t+1</sub> ab; der Simulator löst deshalb alle Perioden gemeinsam. Probe für die erste Periode der Steuer: c<sub>0</sub> = θ · c<sub>−1</sub> + β · θ · c<sub>1</sub> − γ = " +
        th + " · (" + cm1 + ") + 0,9 · " + th + " · (" + c1 + ") − 1 = " + c0 + "."; },
      c4ann: function (th, cm2, c0, cm1) { return "In der Periode davor ist p = 0: c<sub>−1</sub> = θ · c<sub>−2</sub> + β · θ · c<sub>0</sub> = " + th + " · (" + cm2 + ") + 0,9 · " + th + " · (" + c0 + ") = " + cm1 +
        ". Weil c<sub>0</sub> sinkt, sinkt schon c<sub>−1</sub>."; }
    },
    en: {
      period: "Period t", stock: "Addiction capital s", cons: "Consumption c", noCons: "no more consumption", rest: "steady state c / δ = ",
      same: "Inflow = outflow: s stays where it is.", rises: "Inflow > outflow: s rises toward ", falls: "Inflow < outflow: s falls toward ",
      start: function (c, d, s, o) { return "At the start: inflow " + c + ", outflow δ · s = " + d + " · " + s + " = " + o + ". "; },
      stops: function (t) { return " From period " + t + " on, Ben no longer smokes: each period the share δ drains away."; },
      d1: function (c, d) { return "Addiction capital over 20 periods with consumption " + c + " and depreciation rate " + d + ". "; },
      outflow: "Outflow δ · s", inflow: "Inflow c(s)", after: "after the push",
      none: "Without a push, addiction capital stays at 0: below the threshold, nobody smokes.",
      afterN: function (T, s) { return "After " + T + (T === 1 ? " period" : " periods") + " of the push, addiction capital is " + s + ". "; },
      above: function (K, S) { return "This is above the tipping point K = " + K + ": inflow > outflow, and addiction capital grows by itself up to S = " + S + "."; },
      aboveS: function (S) { return "This is above the addiction steady state S = " + S + ": inflow < outflow, and addiction capital falls back to S."; },
      below: function (K) { return "This is below the tipping point K = " + K + ": inflow < outflow, and addiction capital falls back to 0."; },
      d2: "Phase diagram with the inflow curve, the outflow line and the steady states 0, K and S. ", d2t: "Addiction capital over 25 periods. ",
      gone: "The inflow curve lies below the outflow line everywhere: there is neither K nor S, only abstinence.",
      baseTxt: function (K, S) { return "Baseline: K = " + K + ", S = " + S + "."; },
      cs: function (dK, K, dS, S) {
        return "K " + (dK > 0 ? "rises" : "falls") + " to " + K + ": people become addicted " + (dK > 0 ? "less" : "more") + " easily. S " +
          (dS > 0 ? "rises" : "falls") + " to " + S + ": addicts smoke " + (dS > 0 ? "more" : "less") + ". " +
          (dK > 0 && dS < 0 ? "K and S move closer together." : (dK < 0 && dS > 0 ? "K and S move apart." : ""));
      },
      d3: "Phase diagram, the baseline faded. ",
      x4: "Period (tax applies from 0)", y4: "Change in consumption", ann: "announced", inForce: "tax applies", lr: "long run",
      myo: "myopic", fwd: "forward-looking",
      annYes: "Forward-looking, in the period before the tax (myopic: 0)", annNo: "Without an announcement, nobody responds early",
      d4: function (a, b, c, l) { return "Change in consumption before and after a tax increase in period 0, announced " + a + (a === 1 ? " period" : " periods") +
        " earlier. Forward-looking: " + b + " in the period before, " + c + " in the first year, " + l + " in the long run."; },
      calcH: "Calculation",
      c1rp: function (c, d, rp) { return "Steady state: s* = (1 − δ) · s* + c gives δ · s* = c, so s* = c / δ = " + c + " / " + d + " = " + rp + "."; },
      c1s1: function (d, s0, c, s1) { return "First period: s<sub>1</sub> = (1 − δ) · s<sub>0</sub> + c = (1 − " + d + ") · " + s0 + " + " + c + " = " + s1 + "."; },
      c1flow: function (c, d, s0, x, sign) { return "Inflow − outflow at the start: c − δ · s<sub>0</sub> = " + c + " − " + d + " · " + s0 + " = " + x +
        (sign > 0 ? " &gt; 0, so s rises." : sign < 0 ? " &lt; 0, so s falls." : ", so s stays the same."); },
      c1stop: function (Ts, n, omd, sTs, sN) { return "From period " + Ts + " on, c = 0, so s<sub>t+1</sub> = (1 − δ) · s<sub>t</sub>. After " + n + (n === 1 ? " period" : " periods") +
        ": s<sub>20</sub> = (1 − δ)<sup>" + n + "</sup> · s<sub>" + Ts + "</sub> = " + omd + "<sup>" + n + "</sup> · " + sTs + " = " + sN + "."; },
      cModel: function (A, k, s0, d) { return "Inflow: c(s) = " + A + " · (1 − e<sup>−" + k + " · (s − " + s0 + ")</sup>) for s &gt; " + s0 + ", otherwise 0. Outflow: δ · s with δ = " + d + "."; },
      c2rest: function (K, S, cK, dK, cS, dS) { return "K and S solve c(s) = δ · s. This equation has no closed-form solution; the simulator finds K = " + K + " and S = " + S +
        " numerically. Check: c(K) = " + cK + " and δ · K = " + dK + "; c(S) = " + cS + " and δ · S = " + dS + "."; },
      c2push: function (e, d, s1) { return "During the push, " + e + " is added each period: s<sub>t+1</sub> = (1 − δ) · s<sub>t</sub> + c(s<sub>t</sub>) + " + e +
        ". First period: s<sub>1</sub> = (1 − " + d + ") · 0 + c(0) + " + e + " = " + s1 + "."; },
      c2none: function (s0) { return "Without a push, s = 0 &lt; " + s0 + ", so c(0) = 0: addiction capital stays at 0."; },
      c2after: function (Tp, sE, cE, d, oE, where) { return "After the push, s<sub>" + Tp + "</sub> = " + sE + ". Inflow: c(" + sE + ") = " + cE + ". Outflow: δ · s = " + d + " · " + sE + " = " + oE + ". " +
        (where === "up" ? "Inflow &gt; outflow: s keeps growing by itself up to S." : where === "downS" ? "Inflow &lt; outflow: s falls back to S." : "Inflow &lt; outflow: s falls back to 0."); },
      c3rest: function (K, S) { return "K and S solve c(s) = δ · s; the simulator finds them numerically: K = " + K + ", S = " + S + "."; },
      c3cons: function (d, S, cS) { return "Consumption in the addiction steady state: at a steady state, inflow = outflow, so c(S) = δ · S = " + d + " · " + S + " = " + cS + "."; },
      c3none: "The inflow curve lies below the outflow line for all s &gt; 0, c(s) &lt; δ · s: the only steady state is 0.",
      c4lr: function (th, LR) { return "From period 0 on, p<sub>t</sub> = 1. In the long run, c<sub>t−1</sub> = c<sub>t</sub> = c<sub>t+1</sub> = c, so c = θ · c + β · θ · c − γ and c = −γ / (1 − θ · (1 + β)) = −1 / (1 − " + th + " · 1.9) = " + LR + "."; },
      c4myo: function (th, m1) { return "Myopic: c<sub>t</sub> = θ · (1 + β) · c<sub>t−1</sub> − γ · p<sub>t</sub>. First period of the tax: c<sub>0</sub> = θ · 1.9 · 0 − 1 = −1; then c<sub>1</sub> = " + th + " · 1.9 · (−1) − 1 = " + m1 + "."; },
      c4fwd: function (th, cm1, c1, c0) { return "Forward-looking: c<sub>t</sub> also depends on c<sub>t+1</sub>, so the simulator solves all periods together. Check for the first period of the tax: c<sub>0</sub> = θ · c<sub>−1</sub> + β · θ · c<sub>1</sub> − γ = " +
        th + " · (" + cm1 + ") + 0.9 · " + th + " · (" + c1 + ") − 1 = " + c0 + "."; },
      c4ann: function (th, cm2, c0, cm1) { return "In the period before, p = 0: c<sub>−1</sub> = θ · c<sub>−2</sub> + β · θ · c<sub>0</sub> = " + th + " · (" + cm2 + ") + 0.9 · " + th + " · (" + c0 + ") = " + cm1 +
        ". Because c<sub>0</sub> falls, c<sub>−1</sub> already falls."; }
    }
  }[L];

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
  // Calculation box under the explanation (step 4: under the key figures); one paragraph per line, empty lines skipped.
  function calc(p, lines) {
    var box = qs(p + "-calc-lines");
    if (!box) {
      var wrap = document.createElement("div"), h = document.createElement("h3"), anchor = qs(p + "-out") || qs(p + "-lr").closest(".kpis");
      wrap.className = "calc"; h.textContent = T.calcH; box = document.createElement("div"); box.id = p + "-calc-lines";
      wrap.appendChild(h); wrap.appendChild(box); anchor.insertAdjacentElement("afterend", wrap);
    }
    box.innerHTML = lines.filter(Boolean).map(function (l) { return "<p>" + l + "</p>"; }).join("");
  }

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
  function phaseFrame(svg, h) { return frame(svg, [0, 6.6], [0, 5], T.stock, T.cons, h); }

  /* ---------- Step 1: bathtub ---------- */

  (function () {
    var g = { c: slider("w1-c", draw), d: slider("w1-d", draw), s: slider("w1-s", draw), T: slider("w1-T", draw) };
    var stop = qs("w1-stop"); stop.addEventListener("change", draw);
    function draw() {
      var c = g.c(), d = g.d(), s0 = g.s(), Ts = Math.round(g.T()), N = 20, s = [s0], t;
      for (t = 0; t < N; t++) s.push((1 - d) * s[t] + (stop.checked && t >= Ts ? 0 : c));
      var rp = c / d, ymax = Math.max(4.6, rp * 1.15, s0 * 1.1);
      var F = frame(qs("w1-plot"), [-0.5, N + 0.5], [0, ymax], T.period, T.stock);
      if (stop.checked && Ts <= N) {
        F.plot.appendChild(el("rect", { x: F.sx(Ts), y: F.box.t, width: F.sx(N + 0.5) - F.sx(Ts), height: F.box.b - F.box.t, "class": "stop-area" }));
        label(F, (Ts + N) / 2, ymax * 0.55, T.noCons, "", "middle");
      }
      path(F, [[-0.5, rp], [N + 0.5, rp]], "rest-line");
      label(F, N, rp + ymax * 0.03, T.rest + nf(rp, 2), "", "end");
      path(F, s.map(function (v, i) { return [i, v]; }), "path-line");
      s.forEach(function (v, i) { dot(F, i, v, "ref", 3); });
      setKpi("w1-rp", nf(rp, 2));
      var inflow = c, outflow = d * s0;
      setKpi("w1-flow", nf(inflow, 2) + " / " + nf(outflow, 2));
      var verdict = Math.abs(inflow - outflow) < 1e-9 ? T.same : (inflow > outflow ? T.rises : T.falls) + nf(rp, 2) + ".";
      qs("w1-out").textContent = T.start(nf(inflow, 2), nf(d, 2), nf(s0, 2), nf(outflow, 2)) + verdict + (stop.checked && Ts <= N ? T.stops(Ts) : "");
      qs("w1-desc").textContent = T.d1(nf(c, 2), nf(d, 2)) + qs("w1-out").textContent;
      var x0 = inflow - outflow, n = N - Ts;
      calc("w1", [
        T.c1rp(nf(c, 2), nf(d, 2), nf(rp, 2)),
        T.c1s1(nf(d, 2), nf(s0, 2), nf(c, 2), nf(s[1], 2)),
        T.c1flow(nf(c, 2), nf(d, 2), nf(s0, 2), nf(x0, 2), Math.abs(x0) < 1e-9 ? 0 : x0),
        stop.checked && Ts <= N ? T.c1stop(Ts, n, nf(1 - d, 2), nf(s[Ts], 2), nf(s[N], s[N] > 0 && s[N] < 0.01 ? 4 : 2)) : ""
      ]);
      done("w1", { c: c, d: d, s0: s0, rp: rp, path: s }, { c: c, d: d, s: s0, T: Ts, stop: stop.checked });
    }
    W.w1 = { set: function (v) { setInputs("w1", v); if ("stop" in v) stop.checked = !!v.stop; draw(); }, redraw: function () { draw(); } };
    draw();
  })();

  /* ---------- Step 2: tipping point ---------- */

  (function () {
    var g = { e: slider("w2-e", draw), T: slider("w2-T", draw) };
    qs("w2-anna").addEventListener("click", function () { g.e.set(0.5); g.T.set(2); draw(); });
    qs("w2-ben").addEventListener("click", function () { g.e.set(1); g.T.set(3); draw(); });
    var R = rest(A0, D0);
    function draw() {
      var e = g.e(), Tp = Math.round(g.T()), N = 25, s = [0], t;
      for (t = 0; t < N; t++) s.push((1 - D0) * s[t] + cOf(s[t], A0) + (t < Tp ? e : 0));
      var sEnd = s[Tp], up = sEnd > R.K;
      var F = phaseFrame(qs("w2-phase"));
      phaseBase(F, A0, D0);
      label(F, 1.7, 0.75, T.outflow, "outflow-label");
      label(F, 2.3, cOf(2.3, A0) + 0.3, T.inflow, "inflow-label", "middle");
      dot(F, 0, 0, "stable"); dot(F, R.K, cOf(R.K, A0), "tip"); dot(F, R.S, cOf(R.S, A0), "stable");
      label(F, R.K + 0.12, cOf(R.K, A0) - 0.3, "K", "tip-label");
      label(F, R.S + 0.1, cOf(R.S, A0) - 0.3, "S", "strong");
      if (Tp > 0) {
        path(F, [[sEnd, 0], [sEnd, 4.6]], "marker-line");
        label(F, sEnd + (sEnd > 4.5 ? -0.08 : 0.08), 4.7, T.after, "strong", sEnd > 4.5 ? "end" : "start");
        var tgt = up ? R.S : 0;
        if (Math.abs(sEnd - tgt) > 0.3) {
          var x1 = F.sx(sEnd), x2 = F.sx(tgt), y = F.sy(0.35), h = tgt > sEnd ? -7 : 7;
          F.top.appendChild(el("line", { x1: x1, x2: x2 + h, y1: y, y2: y, "class": "move-arrow" }));
          F.top.appendChild(el("polygon", { points: x2 + "," + y + " " + (x2 + h) + "," + (y - 4) + " " + (x2 + h) + "," + (y + 4), "class": "move-head" }));
        }
      }
      var G = frame(qs("w2-time"), [-0.5, N + 0.5], [0, 5], T.period, T.stock, 230);
      if (Tp > 0) G.plot.appendChild(el("rect", { x: G.sx(0), y: G.box.t, width: G.sx(Tp) - G.sx(0), height: G.box.b - G.box.t, "class": "push-area" }));
      path(G, [[-0.5, R.K], [N + 0.5, R.K]], "k-line"); path(G, [[-0.5, R.S], [N + 0.5, R.S]], "rest-line");
      label(G, N + 0.3, R.K + 0.12, "K", "tip-label", "end"); label(G, N + 0.3, R.S + 0.12, "S", "strong", "end");
      path(G, s.map(function (v, i) { return [i, v]; }), "path-line");
      s.forEach(function (v, i) { dot(G, i, v, "ref", 2.6); });
      var where = !up ? "down0" : (sEnd > R.S ? "downS" : "up");
      var txt = Tp === 0 ? T.none : T.afterN(Tp, nf(sEnd, 2)) + (where === "up" ? T.above(nf(R.K, 2), nf(R.S, 2)) : where === "downS" ? T.aboveS(nf(R.S, 2)) : T.below(nf(R.K, 2)));
      calc("w2", [
        T.cModel(nf(A0, 1), nf(KK, 1), nf(S0, 1), nf(D0, 2)),
        T.c2rest(nf(R.K, 2), nf(R.S, 2), nf(cOf(R.K, A0), 2), nf(D0 * R.K, 2), nf(cOf(R.S, A0), 2), nf(D0 * R.S, 2)),
        Tp > 0 ? T.c2push(nf(e, 2), nf(D0, 2), nf(s[1], 2)) : T.c2none(nf(S0, 1)),
        Tp > 0 ? T.c2after(Tp, nf(sEnd, 2), nf(cOf(sEnd, A0), 2), nf(D0, 2), nf(D0 * sEnd, 2), where) : ""
      ]);
      qs("w2-out").textContent = txt;
      qs("w2-desc").textContent = T.d2 + txt;
      qs("w2-tdesc").textContent = T.d2t + txt;
      done("w2", { e: e, Tp: Tp, sEnd: sEnd, sN: s[N], up: up, K: R.K, S: R.S }, { e: e, T: Tp });
    }
    W.w2 = { set: function (v) { setInputs("w2", v); draw(); }, redraw: function () { draw(); } };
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
      if (!R) txt = T.gone;
      else {
        var dK = R.K - R0.K, dS = R.S - R0.S;
        txt = Math.abs(dK) < 0.005 && Math.abs(dS) < 0.005 ? T.baseTxt(nf(R.K, 2), nf(R.S, 2)) : T.cs(dK, nf(R.K, 2), dS, nf(R.S, 2));
      }
      qs("w3-out").textContent = txt;
      qs("w3-desc").textContent = T.d3 + txt;
      calc("w3", [
        T.cModel(nf(A, 2), nf(KK, 1), nf(S0, 1), nf(d, 2)),
        R ? T.c3rest(nf(R.K, 2), nf(R.S, 2)) : T.c3none,
        R ? T.c3cons(nf(d, 2), nf(R.S, 2), nf(d * R.S, 2)) : ""
      ]);
      done("w3", { A: A, d: d, R: R, cS: R ? d * R.S : 0 }, { A: A, d: d });
    }
    W.w3 = { set: function (v) { setInputs("w3", v); draw(); }, redraw: function () { draw(); } };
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
      var F = frame(qs("w4-plot"), [tMin - 0.5, tMax + 0.5], [ymin, 0.3], T.x4, T.y4);
      if (a > 0) { path(F, [[-a, ymin], [-a, 0.3]], "marker-line"); label(F, -a - 0.1, 0.12, T.ann, "", "end"); }
      path(F, [[0, ymin], [0, 0.3]], "marker-line"); label(F, 0.1, 0.12, T.inForce);
      path(F, [[tMin - 0.5, r.LR], [tMax + 0.5, r.LR]], "rest-line");
      label(F, tMax + 0.3, r.LR - (0.3 - ymin) * 0.05, T.lr, "", "end");
      path(F, mp, "myopic-line"); path(F, rp, "path-line");
      rp.forEach(function (p) { dot(F, p[0], p[1], "ref", 2.8); });
      label(F, 3.2, m(3) + (0.3 - ymin) * 0.07, T.myo, "myopic-label");
      label(F, 0.7, r.at(1), T.fwd, "strong", "end");
      setKpi("w4-ann", a > 0 ? nf(r.at(-1), 2) : "–", a > 0 ? T.annYes : T.annNo);
      setKpi("w4-sr", nf(r.at(0), 2) + " / " + nf(m(0), 2));
      setKpi("w4-lr", nf(r.LR, 2));
      qs("w4-desc").textContent = T.d4(a, nf(r.at(-1), 2), nf(r.at(0), 2), nf(r.LR, 2));
      var f3 = function (v) { return nf(v, 3); };
      calc("w4", [
        T.c4lr(nf(th, 2), f3(r.LR)),
        T.c4myo(nf(th, 2), f3(m(1))),
        T.c4fwd(nf(th, 2), f3(r.at(-1)), f3(r.at(1)), f3(r.at(0))),
        a > 0 ? T.c4ann(nf(th, 2), f3(r.at(-2)), f3(r.at(0)), f3(r.at(-1))) : ""
      ]);
      done("w4", { th: th, a: a, cm1: r.at(-1), c0: r.at(0), LR: r.LR }, { th: th, a: a });
    }
    W.w4 = { set: function (v) { setInputs("w4", v); draw(); }, redraw: function () { draw(); } };
    draw();
  })();

  /* ---------- Prediction mode and tasks for each step ---------- */

  function tx(de, en) { return { de: de, en: en }; }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function same(x, y) { return Math.abs(x - y) < 1e-9; }
  function f2(x) { return nf(x, 2); }
  var R0 = rest(A0, D0);
  // Addiction capital in period Tp after a push of e per period during the first Tp periods (step 2).
  function pushEnd(e, Tp) { var s = 0; for (var t = 0; t < Tp; t++) s = (1 - D0) * s + cOf(s, A0) + e; return s; }
  function addicted(e, Tp) { return pushEnd(e, Tp) > R0.K; }
  function minPush(Tp) { for (var i = 0; i <= 40; i++) if (addicted(i * 0.05, Tp)) return i * 0.05; return NaN; }
  function longRun(th) { return -1 / (1 - th - 0.9 * th); }
  var UPDOWN = [{ id: "up", de: "Er steigt.", en: "It rises." }, { id: "down", de: "Er sinkt.", en: "It falls." }, { id: "same", de: "Er bleibt gleich.", en: "It stays the same." }];
  // The same for a neuter noun (das Sucht-Gleichgewicht, das Verhältnis).
  var UPDOWN_N = [{ id: "up", de: "Es steigt.", en: "It rises." }, { id: "down", de: "Es sinkt.", en: "It falls." }, { id: "same", de: "Es bleibt gleich.", en: "It stays the same." }];

  var LEARN = {
    w1: {
      question: function (S) {
        return { text: tx("Bei welchem Wert kommt das Suchtkapital zur Ruhe, wenn Ben dauerhaft c konsumiert?", "At which level does addiction capital come to rest if Ben keeps consuming c?"),
                 min: 0, max: 40, step: 0.1, start: 0, answer: S.rp, tol: 0.1, show: f2, gap: f2 };
      },
      tasks: [
        { type: "number", v0: { c: 2, d: 0.5 },
          draw: function () { return { c: pick([1, 1.5, 2, 3]), d: pick([0.25, 0.4, 0.5, 0.75]) }; },
          setup: function (v) { return { c: v.c, d: v.d, s: 0, stop: false }; },
          answer: function (v) { return v.c / v.d; }, tol: 0.01,
          text: function (v) { return tx("Rechnen Sie zuerst ohne Simulator: Ben konsumiert jede Periode c = " + f2(v.c) + ", die Abbaurate ist δ = " + f2(v.d) + ". Bei welchem Wert kommt das <b>Suchtkapital zur Ruhe</b>?",
                                         "Calculate first without the simulator: Ben consumes c = " + f2(v.c) + " every period, and the depreciation rate is δ = " + f2(v.d) + ". At which level does <b>addiction capital come to rest</b>?"); },
          hint: tx("Im Ruhepunkt fließt genauso viel zu wie ab: c = δ · s.", "At rest, inflow equals outflow: c = δ · s."),
          ok: function (v) { return tx("s* = c / δ = " + f2(v.c) + " / " + f2(v.d) + " = " + f2(v.c / v.d) + ".", "s* = c / δ = " + f2(v.c) + " / " + f2(v.d) + " = " + f2(v.c / v.d) + "."); } },
        { type: "number", v0: { c: 2, d: 0.5 },
          draw: function () { return { c: pick([1, 1.5, 2, 3]), d: pick([0.25, 0.4, 0.5, 0.75]) }; },
          setup: function (v) { return { c: v.c, d: v.d, s: 0, stop: false }; },
          answer: function (v) { return (1 - v.d) * v.c + v.c; }, tol: 0.01,
          text: function (v) { return tx("Ben beginnt mit s<sub>0</sub> = 0 und konsumiert c = " + f2(v.c) + " bei δ = " + f2(v.d) + ". Wie groß ist das Suchtkapital <b>nach zwei Perioden</b>, s<sub>2</sub>?",
                                         "Ben starts with s<sub>0</sub> = 0 and consumes c = " + f2(v.c) + " with δ = " + f2(v.d) + ". How large is addiction capital <b>after two periods</b>, s<sub>2</sub>?"); },
          hint: tx("s<sub>1</sub> = (1 − δ) · s<sub>0</sub> + c, dann s<sub>2</sub> = (1 − δ) · s<sub>1</sub> + c.", "s<sub>1</sub> = (1 − δ) · s<sub>0</sub> + c, then s<sub>2</sub> = (1 − δ) · s<sub>1</sub> + c."),
          ok: function (v) { var s2 = (1 - v.d) * v.c + v.c, h = "s<sub>1</sub> = " + f2(v.c) + ", s<sub>2</sub> = (1 − " + f2(v.d) + ") · " + f2(v.c) + " + " + f2(v.c) + " = " + f2(s2) + ".";
            return tx(h + " Der Ruhepunkt " + f2(v.c / v.d) + " ist noch nicht erreicht.", h + " The steady state " + f2(v.c / v.d) + " is not reached yet."); } },
        { type: "choice", setup: { c: 2, d: 0.5, s: 0, T: 6, stop: true },
          options: [{ id: "fast", de: "Schneller.", en: "Faster." }, { id: "slow", de: "Langsamer.", en: "More slowly." }, { id: "same", de: "Gleich schnell.", en: "At the same speed." }],
          answer: "fast",
          text: tx("Laden Sie die Startwerte: Ben hört ab Periode 6 auf. Erhöhen Sie δ von 0,5 auf 0,9. Wie baut sich das Suchtkapital nach dem Aufhören ab?",
                   "Load the starting values: Ben stops from period 6. Raise δ from 0.5 to 0.9. How does addiction capital drain after he stops?"),
          hint: tx("Ohne Konsum gilt s<sub>t+1</sub> = (1 − δ) · s<sub>t</sub>.", "Without consumption, s<sub>t+1</sub> = (1 − δ) · s<sub>t</sub>."),
          ok: tx("Schneller: Nach n Perioden ohne Konsum ist noch der Anteil (1 − δ)<sup>n</sup> übrig. Nach zwei Perioden sind das bei δ = 0,9 nur 1 %, bei δ = 0,5 noch 25 %.",
                 "Faster: after n periods without consumption, the share (1 − δ)<sup>n</sup> is left. After two periods that is only 1% with δ = 0.9, but 25% with δ = 0.5.") }
      ]
    },
    w2: {
      question: function (S) {
        return { text: tx("Wie hoch ist Bens Suchtkapital nach 25 Perioden?", "How large is Ben's addiction capital after 25 periods?"),
                 min: 0, max: 6, step: 0.05, start: 0, answer: S.sN, tol: 0.2, show: f2, gap: f2 };
      },
      tasks: [
        { type: "state", setup: { e: 0.5, T: 2 },
          text: tx("Der Anstoß dauert 2 Perioden. Finden Sie die <b>kleinste</b> zusätzliche Konsummenge e (auf 0,05 genau), bei der Ben süchtig wird.",
                   "The push lasts 2 periods. Find the <b>smallest</b> extra consumption e (to 0.05) at which Ben becomes addicted."),
          check: function (S, P) { return P.T === 2 && addicted(P.e, 2) && !addicted(P.e - 0.05, 2); },
          hint: tx("Ben wird süchtig, wenn das Suchtkapital am Ende des Anstoßes über dem Kipppunkt K liegt. Erhöhen Sie e in Schritten von 0,05.",
                   "Ben becomes addicted if addiction capital is above the tipping point K at the end of the push. Raise e in steps of 0.05."),
          ok: function () { var m = minPush(2); return tx("Bei 2 Perioden reicht e = " + f2(m) + ": Danach liegt s über K = " + f2(R0.K) + ", und das Suchtkapital wächst von selbst bis S = " + f2(R0.S) + ". Ob jemand süchtig wird, hängt von Stärke und Dauer des Anstoßes ab, nicht nur von den Präferenzen.",
                                                         "With 2 periods, e = " + f2(m) + " is enough: afterwards s is above K = " + f2(R0.K) + ", and addiction capital grows by itself up to S = " + f2(R0.S) + ". Whether someone becomes addicted depends on the size and length of the push, not only on preferences."); } },
        { type: "choice",
          options: [{ id: "anna", de: "Nur Anna", en: "Only Anna" }, { id: "ben", de: "Nur Ben", en: "Only Ben" }, { id: "both", de: "Beide", en: "Both" }, { id: "none", de: "Keiner", en: "Neither" }],
          answer: "ben",
          text: tx("Vergleichen Sie mit den beiden Knöpfen Anna (0,5 für 2 Perioden) und Ben (1 für 3 Perioden). Wer wird süchtig?",
                   "Use the two buttons to compare Anna (0.5 for 2 periods) and Ben (1 for 3 periods). Who becomes addicted?"),
          hint: tx("Achten Sie darauf, ob das Suchtkapital am Ende des Anstoßes über K liegt.", "Check whether addiction capital is above K at the end of the push."),
          ok: tx("Nur Ben: Sein Anstoß hebt das Suchtkapital über den Kipppunkt K. Annas Suchtkapital fällt danach auf 0 zurück, obwohl sie dieselben Präferenzen hat.",
                 "Only Ben: his push lifts addiction capital above the tipping point K. Anna's falls back to 0 afterwards, although she has the same preferences.") },
        { type: "choice", setup: { e: 2, T: 4 },
          options: [{ id: "grow", de: "Es wächst weiter.", en: "It keeps growing." }, { id: "S", de: "Es sinkt zurück auf S.", en: "It falls back to S." }, { id: "zero", de: "Es sinkt zurück auf 0.", en: "It falls back to 0." }],
          answer: "S",
          text: tx("Laden Sie die Startwerte: Der Anstoß hebt das Suchtkapital über das Sucht-Gleichgewicht S. Was passiert danach?",
                   "Load the starting values: the push lifts addiction capital above the addiction steady state S. What happens afterwards?"),
          hint: tx("Vergleichen Sie rechts von S die Zuflusskurve mit der Abflussgeraden.", "To the right of S, compare the inflow curve with the outflow line."),
          ok: tx("Rechts von S fließt mehr ab als zu, also sinkt das Suchtkapital zurück auf S. S ist stabil, K nicht.",
                 "To the right of S, outflow exceeds inflow, so addiction capital falls back to S. S is stable; K is not.") }
      ]
    },
    w3: {
      question: function (S) {
        return { text: tx("Wie hoch ist der Konsum im Sucht-Gleichgewicht S mit diesen Werten?", "What is consumption in the addiction steady state S with these values?"),
                 min: 0, max: 5, step: 0.05, start: 0, answer: S.cS, tol: 0.1, show: f2, gap: f2 };
      },
      tasks: [
        { type: "choice", setup: { A: 2.9, d: 0.75 }, options: UPDOWN, answer: "up",
          text: tx("Laden Sie die Startwerte: Eine Tabaksteuer senkt die Zuflusskurve (A von 3,4 auf 2,9). Was passiert mit dem <b>Kipppunkt K</b>?",
                   "Load the starting values: a tobacco tax lowers the inflow curve (A from 3.4 to 2.9). What happens to the <b>tipping point K</b>?"),
          hint: tx("Vergleichen Sie die blasse Ausgangslage mit der neuen Zuflusskurve.", "Compare the faded baseline with the new inflow curve."),
          ok: function () { var R = rest(2.9, D0); return tx("K steigt von " + f2(R0.K) + " auf " + f2(R.K) + ": Es braucht einen stärkeren Anstoß, um süchtig zu werden. S sinkt von " + f2(R0.S) + " auf " + f2(R.S) + ".",
                                                            "K rises from " + f2(R0.K) + " to " + f2(R.K) + ": it takes a stronger push to become addicted. S falls from " + f2(R0.S) + " to " + f2(R.S) + "."); } },
        { type: "choice", setup: { A: 3.4, d: 0.95 }, options: UPDOWN_N, answer: "down",
          text: tx("Laden Sie die Startwerte: Suchtkapital baut sich schneller ab (δ = 0,95). Was passiert mit dem <b>Sucht-Gleichgewicht S</b>?",
                   "Load the starting values: addiction capital depreciates faster (δ = 0.95). What happens to the <b>addiction steady state S</b>?"),
          hint: tx("Die Abflussgerade δ · s wird steiler.", "The outflow line δ · s gets steeper."),
          ok: function () { var R = rest(A0, 0.95); return tx("S sinkt von " + f2(R0.S) + " auf " + f2(R.S) + ", und K steigt auf " + f2(R.K) + ".",
                                                             "S falls from " + f2(R0.S) + " to " + f2(R.S) + ", and K rises to " + f2(R.K) + "."); } },
        { type: "state", setup: { A: 3.4, d: 0.75 },
          text: tx("Lassen Sie δ = 0,75 und senken Sie A, bis es kein Sucht-Gleichgewicht mehr gibt. Finden Sie das <b>größte</b> A (auf 0,05 genau), bei dem K und S verschwinden.",
                   "Keep δ = 0.75 and lower A until there is no addiction steady state. Find the <b>largest</b> A (to 0.05) at which K and S disappear."),
          check: function (S, P) { return same(P.d, 0.75) && !rest(P.A, 0.75) && !!rest(P.A + 0.05, 0.75); },
          hint: tx("Senken Sie A in Schritten von 0,05 und beobachten Sie, wann die Zuflusskurve die Abflussgerade nicht mehr schneidet.",
                   "Lower A in steps of 0.05 and watch when the inflow curve no longer crosses the outflow line."),
          ok: tx("Darunter liegt die Zuflusskurve überall unter der Abflussgeraden. Ohne Ruhepunkt über 0 fällt jedes Suchtkapital auf 0 zurück: Eine Steuer, die A so weit senkt, verhindert Sucht ganz.",
                 "Below this, the inflow curve lies below the outflow line everywhere. Without a rest point above 0, any addiction capital falls back to 0: a tax that lowers A this far prevents addiction altogether.") }
      ]
    },
    w4: {
      question: function (S) {
        return { text: tx("Um wie viel ändert sich der Konsum vorausschauender Personen in der ersten Periode der Steuer (c₀)?", "By how much does forward-looking consumption change in the first period of the tax (c₀)?"),
                 min: -5, max: 0, step: 0.05, start: 0, answer: S.c0, tol: 0.1, show: f2, gap: f2 };
      },
      tasks: [
        { type: "number", v0: { th: 0.35 },
          draw: function () { return { th: pick([0.2, 0.25, 0.3, 0.35, 0.4]) }; },
          setup: function (v) { return { th: v.th, a: 1 }; },
          answer: function (v) { return longRun(v.th); }, tol: 0.01,
          text: function (v) { return tx("θ = " + f2(v.th) + ", β = 0,9, γ = 1: Um wie viel ändert sich der Konsum <b>langfristig</b>? Rechnen Sie mit dem Taschenrechner.",
                                         "θ = " + f2(v.th) + ", β = 0.9, γ = 1: by how much does consumption change <b>in the long run</b>? Use a calculator."); },
          hint: tx("Langfristig ist c<sub>t−1</sub> = c<sub>t</sub> = c<sub>t+1</sub> = c. Setzen Sie das in c = θ · c + β · θ · c − γ · p mit p = 1 ein.",
                   "In the long run, c<sub>t−1</sub> = c<sub>t</sub> = c<sub>t+1</sub> = c. Substitute this into c = θ · c + β · θ · c − γ · p with p = 1."),
          ok: function (v) { var h = "c = −γ / (1 − θ − β · θ) = −1 / (1 − " + f2(v.th) + " − " + nf(0.9 * v.th, 3) + ") = " + f2(longRun(v.th)) + ".";
            return tx(h + " Kurzfristig ist die Reaktion kleiner: Das Suchtkapital passt sich erst nach und nach an.", h + " The short-run response is smaller: addiction capital adjusts only gradually."); } },
        { type: "choice", setup: { th: 0.35, a: 1 },
          options: [{ id: "down", de: "Ja, er sinkt schon vorher.", en: "Yes, it already falls." }, { id: "no", de: "Nein, erst ab Periode 0.", en: "No, only from period 0." }, { id: "up", de: "Ja, er steigt vorher.", en: "Yes, it rises beforehand." }],
          answer: "down",
          text: tx("Laden Sie die Startwerte: Die Steuer wird eine Periode vorher angekündigt. Ändert sich der Konsum vorausschauender Personen schon <b>vor</b> der Steuer?",
                   "Load the starting values: the tax is announced one period ahead. Does forward-looking consumption change <b>before</b> the tax applies?"),
          hint: tx("Vorausschauende Personen berücksichtigen, dass heutiger Konsum künftigen Konsum attraktiver macht.", "Forward-looking people take into account that consuming today makes future consumption more attractive."),
          ok: tx("Ja: Wer vorausschauend ist, weiß, dass künftiger Konsum teurer wird, und baut schon vorher weniger Suchtkapital auf. Kurzsichtige reagieren erst ab Periode 0. Das ist ein Test auf rationale Sucht (Becker, Grossman und Murphy 1994).",
                 "Yes: forward-looking people know that future consumption will cost more and build up less addiction capital beforehand. Myopic people respond only from period 0. This is a test of rational addiction (Becker, Grossman and Murphy 1994).") },
        { type: "choice", setup: { th: 0.2, a: 1 }, options: UPDOWN_N, answer: "up",
          text: tx("Laden Sie die Startwerte und erhöhen Sie θ (stärkere Sucht) von 0,2 auf 0,4. Was passiert mit dem Verhältnis von langfristiger zu kurzfristiger Reaktion (Periode 0)?",
                   "Load the starting values and raise θ (stronger addiction) from 0.2 to 0.4. What happens to the ratio of the long-run to the short-run response (period 0)?"),
          hint: tx("Vergleichen Sie die beiden Werte in den Kennzahlen bei θ = 0,2 und θ = 0,4.", "Compare the two values in the results at θ = 0.2 and θ = 0.4."),
          ok: tx("Es steigt, von etwa 1,2 auf 1,6: Je stärker die Sucht, desto mehr wächst die Reaktion über die Zeit. Kurzfristige Schätzungen unterschätzen dann die langfristige Wirkung einer Steuer.",
                 "It rises, from about 1.2 to 1.6: the stronger the addiction, the more the response grows over time. Short-run estimates then understate the long-run effect of a tax.") }
      ]
    }
  };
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
