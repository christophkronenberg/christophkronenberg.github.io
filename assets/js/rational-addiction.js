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
    }
    draw();
  })();
})();
