/* Tax incidence, excess burden and Pigouvian taxes with linear supply and demand.
   Both curves pass through the no-tax equilibrium (Q0, P0) and have the chosen
   price elasticities there. A per-unit tax t drives a wedge between the price
   buyers pay and the price sellers receive; m is a constant external damage per unit. */
(function () {
  "use strict";

  var P0 = 10, Q0 = 100;

  /* ---------- Model ---------- */

  function solve(P) {
    var b = P.ed * Q0 / P0;          // demand: Q = Q0 - b (p - P0)
    var d = P.es * Q0 / P0;          // supply: Q = Q0 + d (p - P0)
    if (b + d === 0) return { valid: false, reason: "both_zero" };
    var k = b * d / (b + d);         // quantity response per euro of wedge
    var buyerShare = d / (b + d);
    var q = Q0 - k * P.t;
    var noTrade = false, pb, ps;
    if (q <= 0) {
      noTrade = true; q = 0;
      pb = P0 + Q0 / b; ps = P0 - Q0 / d;
    } else {
      pb = P0 + buyerShare * P.t;
      ps = pb - P.t;
    }
    var qOpt = Math.max(0, Q0 - k * P.m);
    // Net social surplus W(Q) = integral of demand price minus supply price minus m.
    function W(Q) { return k > 0 ? (Q0 / k - P.m) * Q - Q * Q / (2 * k) : 0; }
    var loss = k > 0 ? W(qOpt) - W(q) : 0;
    var lossNoTax = k > 0 ? W(qOpt) - W(Q0) : 0;
    return {
      valid: true, b: b, d: d, k: k, buyerShare: buyerShare, q: q, pb: pb, ps: ps,
      noTrade: noTrade, rev: P.t * q, qOpt: qOpt, loss: loss, gain: lossNoTax - loss
    };
  }

  /* ---------- Data ---------- */

  var BASE = { ed: 0.5, es: 1.5, t: 2, m: 0 };

  var PRESETS = [
    { id: "base", set: BASE,
      name: { de: "Ausgangsfall", en: "Baseline" },
      note: { de: "Die Nachfrage reagiert schwächer auf den Preis als das Angebot. Alle Fälle sind Zahlenbeispiele zur Veranschaulichung, keine Schätzwerte.",
              en: "Demand responds less to the price than supply. All cases are numerical examples for illustration, not estimates." } },
    { id: "equal", set: { ed: 1, es: 1, t: 2, m: 0 },
      name: { de: "Gleich elastisch", en: "Equal elasticities" },
      note: { de: "Beide Seiten reagieren gleich stark: Käufer und Verkäufer tragen je die Hälfte.",
              en: "Both sides respond equally: buyers and sellers bear half each." } },
    { id: "inelD", set: { ed: 0.1, es: 1.5, t: 2, m: 0 },
      name: { de: "Sehr unelastische Nachfrage", en: "Very inelastic demand" },
      note: { de: "Die Käufer können kaum ausweichen und tragen fast die ganze Steuer. Die Menge sinkt kaum, die Zusatzlast ist klein.",
              en: "Buyers can hardly avoid the tax and bear almost all of it. Quantity barely falls, so the excess burden is small." } },
    { id: "inelS", set: { ed: 1, es: 0.1, t: 2, m: 0 },
      name: { de: "Sehr unelastisches Angebot", en: "Very inelastic supply" },
      note: { de: "Das Angebot ist fast fest, wie bei Boden. Die Verkäufer tragen fast die ganze Steuer.",
              en: "Supply is almost fixed, as with land. Sellers bear almost all of the tax." } },
    { id: "pigou", set: { ed: 0.5, es: 1.5, t: 0, m: 3 },
      name: { de: "Externer Schaden (Lenkungssteuer)", en: "External damage (corrective tax)" },
      note: { de: "Jede Einheit verursacht einen Schaden von 3 Euro bei Dritten. Erhöhen Sie t schrittweise bis 3 und darüber hinaus.",
              en: "Each unit causes damage of 3 euros to third parties. Raise t step by step to 3 and beyond." } }
  ];

  var T = {
    de: {
      back: "Zurück zur Lehre",
      title: "Steuerinzidenz und Zusatzlast",
      lead: "Auf einem Markt wird eine Mengensteuer von t Euro je Einheit erhoben. Wer trägt sie, wie viel Aufkommen bringt sie, und was geht dabei verloren? Ändern Sie die Elastizitäten und den Steuersatz. Mit einem externen Schaden m wird die Steuer zur Lenkungssteuer.",
      controls: "Annahmen", preset: "Fallbeispiele", results: "Ergebnis", custom: "Eigene Werte",
      ed_label: "Preiselastizität der Nachfrage (Betrag)",
      es_label: "Preiselastizität des Angebots",
      t_label: "Steuer t (Euro je Einheit)",
      who_label: "Wer führt die Steuer an das Finanzamt ab?",
      who_sellers: "Verkäufer", who_buyers: "Käufer",
      m_label: "Externer Schaden m (Euro je Einheit)",
      m_hint: "Bei m = 0 gibt es keinen externen Effekt. Mit m > 0 schadet jede gehandelte Einheit Dritten, etwa durch Emissionen.",
      share_label: "der Steuer tragen die Käufer. Sie zahlen {db} mehr, die Verkäufer erhalten {ds} weniger.",
      share_label_nt: "Kein Handel: Die Verteilung der Last lässt sich nicht angeben.",
      rev_label: "Steueraufkommen: t mal Menge {q} (ohne Steuer {q0})",
      dwl_label: "Zusatzlast, das sind {r} des Aufkommens",
      dwl_label_nt: "Zusatzlast: Der gesamte Überschuss des Marktes geht verloren",
      gain_label: "Wohlfahrtsänderung durch die Steuer, einschließlich des vermiedenen Schadens",
      both_zero: "Wenn beide Elastizitäten 0 sind, ist die Verteilung der Steuerlast nicht bestimmt. Setzen Sie mindestens eine Elastizität über 0.",
      explain_none: "Ohne Steuer liegt das Gleichgewicht in E<sub>0</sub>: Preis {p0}, Menge {q0}. Erhöhen Sie die Steuer t.",
      explain_inc: "Die Käufer tragen {sb}, die Verkäufer {ss} der Steuer. Entscheidend ist, wer weniger elastisch reagiert, nicht wer die Steuer abführt: Wechseln Sie oben zwischen Verkäufern und Käufern, Preise und Mengen bleiben gleich. Die Zusatzlast (orange) entsteht, weil Käufe unterbleiben, die beiden Seiten genützt hätten. Sie wächst mit dem Quadrat der Steuer: Bei doppeltem t vervierfacht sie sich.",
      explain_fixed: "Eine Seite reagiert gar nicht auf den Preis (Elastizität 0). Diese Seite trägt die ganze Steuer, die Menge bleibt gleich, und es entsteht keine Zusatzlast.",
      explain_fixed_m: "Eine Seite reagiert gar nicht auf den Preis (Elastizität 0). Die Steuer ändert die Menge nicht und kann den externen Schaden daher nicht verringern; sie bringt nur Aufkommen.",
      explain_notrade: "Die Steuer ist so hoch, dass kein Handel mehr stattfindet. Das Aufkommen ist null, und der gesamte Überschuss des Marktes geht verloren.",
      explain_low: "Käufer und Verkäufer berücksichtigen den Schaden m nicht. Ohne Steuer wird {q0} gehandelt statt der sozial optimalen Menge Q* = {qs}. Bei t = {t} ist die Menge noch zu hoch; der orange Bereich ist der verbleibende Wohlfahrtsverlust. Setzen Sie t = m: Das ist die Pigou-Steuer.",
      explain_exact: "Pigou-Steuer: t entspricht dem externen Schaden. Käufer und Verkäufer tragen jetzt die vollen sozialen Kosten, die Menge ist sozial optimal, und es bleibt kein Wohlfahrtsverlust. Die Steuer erhöht die Wohlfahrt um {g} und bringt dazu Aufkommen.",
      explain_high: "Die Steuer ist höher als der externe Schaden. Jetzt wird weniger gehandelt als sozial optimal, und es entsteht wieder ein Wohlfahrtsverlust (orange).",
      fig1: "Angebot und Nachfrage mit Steuer",
      fig1_legend: "<b>N</b>: Nachfrage, <b>A</b>: Angebot, gestrichelt die um t verschobene Kurve der Seite, die die Steuer abführt. Blau und grün: Steueraufkommen, getragen von Käufern (blau) und Verkäufern (grün). Orange: Zusatzlast bzw. Wohlfahrtsverlust. Rot gepunktet: soziale Grenzkosten A + m.",
      ax_x: "Menge", ax_y: "Preis (Euro)",
      lD: "N", lS: "A", lDt: "N − t", lSt: "A + t", lSm: "A + m",
      pb: "Käufer zahlen {v}", ps: "Verkäufer erhalten {v}", e0: "E₀", qstar: "Q*",
      desc: "Diagramm: Menge auf der x-Achse, Preis auf der y-Achse. Ohne Steuer Preis {p0} und Menge {q0}. Mit Steuer zahlen Käufer {pb}, Verkäufer erhalten {ps}, Menge {q}.",
      model_h: "Das Modell",
      model_text: "<p>Nachfrage und Angebot sind Geraden durch das Gleichgewicht ohne Steuer, Preis 10 Euro und Menge 100. Dort haben sie die gewählten Preiselastizitäten &epsilon;<sub>N</sub> und &epsilon;<sub>A</sub>. Die Steuer t treibt einen Keil zwischen den Preis, den die Käufer zahlen, und den Preis, den die Verkäufer erhalten. Der Anteil der Käufer an der Steuerlast ist</p><p class=\"formula\">&epsilon;<sub>A</sub> / (&epsilon;<sub>A</sub> + &epsilon;<sub>N</sub>)</p><p>Es trägt also die Seite mehr, die weniger elastisch reagiert. Ob die Verkäufer oder die Käufer die Steuer abführen, ändert daran nichts. Die Zusatzlast ist das Dreieck zwischen den Kurven von der neuen bis zur alten Menge (Harberger-Dreieck). Bei linearen Kurven ist sie proportional zu t<sup>2</sup>.</p><p>Mit einem externen Schaden m je Einheit liegen die sozialen Grenzkosten um m über der Angebotskurve. Ohne Eingriff wird mehr gehandelt als sozial optimal. Eine Steuer t = m (Pigou-Steuer) lässt Käufer und Verkäufer die vollen Kosten tragen und führt zur optimalen Menge. Gerade Linien sind eine Vereinfachung; bei großen Steuern hängt das Ergebnis von der Form der Kurven ab.</p>",
      refs_h: "Literatur"
    },
    en: {
      back: "Back to teaching",
      title: "Tax incidence and excess burden",
      lead: "A market is subject to a per-unit tax of t euros. Who bears it, how much revenue does it raise, and what is lost? Change the elasticities and the tax. With an external damage m, the tax becomes a corrective tax.",
      controls: "Assumptions", preset: "Cases", results: "Result", custom: "Custom values",
      ed_label: "Price elasticity of demand (absolute value)",
      es_label: "Price elasticity of supply",
      t_label: "Tax t (euros per unit)",
      who_label: "Who remits the tax to the tax authority?",
      who_sellers: "Sellers", who_buyers: "Buyers",
      m_label: "External damage m (euros per unit)",
      m_hint: "With m = 0 there is no externality. With m > 0, each unit traded harms third parties, for example through emissions.",
      share_label: "of the tax is borne by buyers. They pay {db} more, sellers receive {ds} less.",
      share_label_nt: "No trade: the split of the burden is not defined.",
      rev_label: "Tax revenue: t times quantity {q} (without tax {q0})",
      dwl_label: "Excess burden, which is {r} of revenue",
      dwl_label_nt: "Excess burden: the market's entire surplus is lost",
      gain_label: "Change in welfare from the tax, including the damage avoided",
      both_zero: "If both elasticities are 0, the split of the tax burden is not determined. Set at least one elasticity above 0.",
      explain_none: "Without a tax the market is in equilibrium at E<sub>0</sub>: price {p0}, quantity {q0}. Raise the tax t.",
      explain_inc: "Buyers bear {sb} of the tax, sellers {ss}. What matters is who responds less, not who remits the tax: switch between sellers and buyers above, and prices and quantities stay the same. The excess burden (orange) arises because purchases that would have benefited both sides no longer take place. It grows with the square of the tax: doubling t quadruples it.",
      explain_fixed: "One side does not respond to the price at all (elasticity 0). That side bears the whole tax, quantity does not change, and there is no excess burden.",
      explain_fixed_m: "One side does not respond to the price at all (elasticity 0). The tax does not change quantity and therefore cannot reduce the external damage; it only raises revenue.",
      explain_notrade: "The tax is so high that trade stops. Revenue is zero, and the market's entire surplus is lost.",
      explain_low: "Buyers and sellers ignore the damage m. Without a tax, {q0} is traded instead of the socially optimal quantity Q* = {qs}. At t = {t}, quantity is still too high; the orange area is the remaining welfare loss. Set t = m: this is the Pigouvian tax.",
      explain_exact: "Pigouvian tax: t equals the external damage. Buyers and sellers now face the full social cost, quantity is socially optimal, and no welfare loss remains. The tax raises welfare by {g} and also raises revenue.",
      explain_high: "The tax exceeds the external damage. Now less is traded than is socially optimal, and a welfare loss (orange) appears again.",
      fig1: "Supply and demand with a tax",
      fig1_legend: "<b>D</b>: demand, <b>S</b>: supply; dashed, the curve of the side that remits the tax, shifted by t. Blue and green: tax revenue, borne by buyers (blue) and sellers (green). Orange: excess burden or welfare loss. Red dotted: social marginal cost S + m.",
      ax_x: "Quantity", ax_y: "Price (euros)",
      lD: "D", lS: "S", lDt: "D − t", lSt: "S + t", lSm: "S + m",
      pb: "Buyers pay {v}", ps: "Sellers receive {v}", e0: "E₀", qstar: "Q*",
      desc: "Chart: quantity on the x axis, price on the y axis. Without the tax, price {p0} and quantity {q0}. With the tax, buyers pay {pb}, sellers receive {ps}, quantity {q}.",
      model_h: "The model",
      model_text: "<p>Demand and supply are straight lines through the no-tax equilibrium, a price of 10 euros and a quantity of 100. There they have the chosen price elasticities &epsilon;<sub>D</sub> and &epsilon;<sub>S</sub>. The tax t drives a wedge between the price buyers pay and the price sellers receive. Buyers' share of the burden is</p><p class=\"formula\">&epsilon;<sub>S</sub> / (&epsilon;<sub>S</sub> + &epsilon;<sub>D</sub>)</p><p>So the side that responds less bears more. Whether sellers or buyers remit the tax makes no difference. The excess burden is the triangle between the curves from the new to the old quantity (the Harberger triangle). With straight lines it is proportional to t<sup>2</sup>.</p><p>With an external damage m per unit, social marginal cost lies m above the supply curve. Without intervention, more is traded than is socially optimal. A tax t = m (the Pigouvian tax) makes buyers and sellers bear the full cost and leads to the optimal quantity. Straight lines are a simplification; for large taxes the result depends on the shape of the curves.</p>",
      refs_h: "References"
    }
  };

  var REFS = '<ul class="notes">' +
    '<li>Fullerton, D., &amp; Metcalf, G. E. (2002). Tax incidence. In A. J. Auerbach &amp; M. Feldstein (Eds.), <em>Handbook of Public Economics</em>, Vol. 4, 1787&ndash;1872. <a href="https://doi.org/10.1016/S1573-4420(02)80005-2">doi:10.1016/S1573-4420(02)80005-2</a></li>' +
    '<li>Hines, J. R. (1999). Three Sides of Harberger Triangles. <em>Journal of Economic Perspectives</em>, 13(2), 167&ndash;188. <a href="https://doi.org/10.1257/jep.13.2.167">doi:10.1257/jep.13.2.167</a></li>' +
    '<li>Pigou, A. C. (1920). <em>The Economics of Welfare</em>. London: Macmillan.</li>' +
    '</ul>';

  /* ---------- State and DOM ---------- */

  var root = document.getElementById("ti-tool");
  if (!root) return;
  var PARAMS = ["ed", "es", "t", "m"];
  var P = { who: "sellers" };
  Object.keys(BASE).forEach(function (k) { P[k] = BASE[k]; });
  var lang = "de";

  function qs(id) { return document.getElementById(id); }
  function fmt(x, d) {
    return new Intl.NumberFormat(lang === "de" ? "de-DE" : "en-US",
      { minimumFractionDigits: d, maximumFractionDigits: d }).format(x);
  }
  function fmtPct(x, d) { return fmt(100 * x, d) + (lang === "de" ? " %" : "%"); }
  function eur(x) { return lang === "de" ? fmt(x, 2) + " €" : "€" + fmt(x, 2); }
  function eurSigned(x) { var s = x > 0.005 ? "+" : (x < -0.005 ? "−" : ""); return s + eur(Math.abs(x)); }
  function fill(s, map) { Object.keys(map).forEach(function (k) { s = s.split("{" + k + "}").join(map[k]); }); return s; }

  function initLang() {
    var param = null;
    try { param = new URLSearchParams(window.location.search).get("lang"); } catch (e) { param = null; }
    if (param === "de" || param === "en") return param;
    var nav = (navigator.language || "en").toLowerCase();
    return nav.indexOf("de") === 0 ? "de" : "en";
  }

  function applyLang() {
    var dict = T[lang];
    root.setAttribute("lang", lang);
    root.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (dict[key] !== undefined) el.textContent = dict[key];
    });
    root.querySelectorAll("[data-i18n-html]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-html");
      if (key === "refs_text") el.innerHTML = REFS;
      else if (dict[key] !== undefined) el.innerHTML = dict[key];
    });
    root.querySelectorAll(".lang-toggle button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-lang") === lang ? "true" : "false");
    });
    var sel = qs("preset"), cur = sel.value || "base";
    sel.innerHTML = "";
    PRESETS.forEach(function (pr) {
      var o = document.createElement("option");
      o.value = pr.id; o.textContent = pr.name[lang]; sel.appendChild(o);
    });
    var custom = document.createElement("option");
    custom.value = "custom"; custom.textContent = dict.custom;
    sel.appendChild(custom);
    sel.value = cur;
    document.title = (lang === "de" ? "Steuerinzidenz und Zusatzlast: Simulator" : "Tax incidence and excess burden simulator") + " | Christoph Kronenberg";
    updatePresetNote();
    render();
  }

  function updatePresetNote() {
    var id = qs("preset").value;
    var pr = PRESETS.filter(function (x) { return x.id === id; })[0];
    qs("preset-note").textContent = pr ? pr.note[lang] : "";
  }

  function syncInputs() {
    PARAMS.forEach(function (k) {
      qs(k + "-range").value = P[k];
      qs(k + "-num").value = P[k];
    });
  }

  function bindInputs() {
    PARAMS.forEach(function (k) {
      ["range", "num"].forEach(function (kind) {
        var el = qs(k + "-" + kind);
        el.addEventListener("input", function () {
          var v = parseFloat(el.value);
          if (!isFinite(v)) return;
          v = Math.min(Math.max(v, parseFloat(el.min)), parseFloat(el.max));
          P[k] = v;
          if (kind === "range") qs(k + "-num").value = v; else qs(k + "-range").value = v;
          qs("preset").value = "custom";
          updatePresetNote();
          render();
        });
      });
    });
    root.querySelectorAll('input[name="who"]').forEach(function (r) {
      r.addEventListener("change", function () { if (r.checked) { P.who = r.value; render(); } });
    });
    qs("preset").addEventListener("change", function () {
      var pr = PRESETS.filter(function (x) { return x.id === qs("preset").value; })[0];
      if (pr) { Object.keys(pr.set).forEach(function (k) { P[k] = pr.set[k]; }); syncInputs(); }
      updatePresetNote();
      render();
    });
    root.querySelectorAll(".lang-toggle button").forEach(function (b) {
      b.addEventListener("click", function () {
        lang = b.getAttribute("data-lang");
        try {
          var url = new URL(window.location.href);
          url.searchParams.set("lang", lang);
          window.history.replaceState(null, "", url.toString());
        } catch (e) { /* URL API unavailable: keep the page as is */ }
        applyLang();
      });
    });
  }

  /* ---------- SVG helpers ---------- */

  var NS = "http://www.w3.org/2000/svg";
  function el(name, attrs, text) {
    var e = document.createElementNS(NS, name);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function clearSvg(svg) {
    Array.prototype.slice.call(svg.childNodes).forEach(function (n) {
      if (n.nodeName.toLowerCase() !== "desc") svg.removeChild(n);
    });
  }

  /* ---------- Chart ---------- */

  function drawMarket(S) {
    var svg = qs("market-plot"), dict = T[lang];
    clearSvg(svg);
    var box = { l: 58, r: 505, t: 14, b: 340 };
    var xmax = 140, ymax = 22;
    var sx = function (x) { return box.l + x / xmax * (box.r - box.l); };
    var sy = function (y) { return box.b - y / ymax * (box.b - box.t); };

    var g0 = el("g", { "class": "axes" });
    for (var yv = 0; yv <= 20; yv += 5) {
      g0.appendChild(el("line", { x1: box.l, x2: box.r, y1: sy(yv), y2: sy(yv), "class": "grid" }));
      g0.appendChild(el("text", { x: box.l - 6, y: sy(yv) + 4, "text-anchor": "end", "class": "tick" }, fmt(yv, 0)));
    }
    for (var xv = 0; xv <= 140; xv += 20) {
      g0.appendChild(el("text", { x: sx(xv), y: box.b + 16, "text-anchor": "middle", "class": "tick" }, fmt(xv, 0)));
    }
    g0.appendChild(el("line", { x1: box.l, x2: box.r, y1: box.b, y2: box.b, "class": "axis" }));
    g0.appendChild(el("line", { x1: box.l, x2: box.l, y1: box.t, y2: box.b, "class": "axis" }));
    g0.appendChild(el("text", { x: (box.l + box.r) / 2, y: box.b + 36, "text-anchor": "middle", "class": "axis-label" }, dict.ax_x));
    g0.appendChild(el("text", { x: 14, y: (box.t + box.b) / 2, "text-anchor": "middle", transform: "rotate(-90 14 " + ((box.t + box.b) / 2) + ")", "class": "axis-label" }, dict.ax_y));
    svg.appendChild(g0);

    var clip = el("clipPath", { id: "market-clip" });
    clip.appendChild(el("rect", { x: box.l, y: box.t, width: box.r - box.l, height: box.b - box.t }));
    svg.appendChild(clip);
    var g = el("g", { "clip-path": "url(#market-clip)" });

    // Inverse curves: price as a function of quantity, with a vertical line when the slope is infinite.
    function demandP(Q, shift) { return P0 + (Q0 - Q) / S.b - (shift || 0); }
    function supplyP(Q, shift) { return P0 + (Q - Q0) / S.d + (shift || 0); }
    function curve(kind, shift, cls) {
      var vertical = kind === "D" ? S.b === 0 : S.d === 0;
      if (vertical) {
        g.appendChild(el("line", { x1: sx(Q0), x2: sx(Q0), y1: sy(-5), y2: sy(ymax + 5), "class": cls }));
        return;
      }
      var f = kind === "D" ? demandP : supplyP;
      g.appendChild(el("line", { x1: sx(0), y1: sy(f(0, shift)), x2: sx(xmax), y2: sy(f(xmax, shift)), "class": cls }));
    }
    function polygon(points, cls) {
      g.appendChild(el("polygon", { points: points.map(function (p) { return sx(p[0]).toFixed(1) + "," + sy(p[1]).toFixed(1); }).join(" "), "class": cls }));
    }

    // Revenue rectangle, split at the no-tax price into the buyers' and the sellers' part.
    if (P.t > 0 && S.q > 0) {
      polygon([[0, P0], [S.q, P0], [S.q, S.pb], [0, S.pb]], "rev-buyers");
      polygon([[0, S.ps], [S.q, S.ps], [S.q, P0], [0, P0]], "rev-sellers");
    }

    // Welfare loss relative to the social optimum: between demand and social marginal cost from Q to Q*.
    if (S.k > 0 && Math.abs(S.q - S.qOpt) > 1e-6) {
      var qa = S.q, qb = S.qOpt;
      polygon([[qa, demandP(qa)], [qa, supplyP(qa, P.m)], [qb, supplyP(qb, P.m)], [qb, demandP(qb)]], "loss");
    }

    curve("D", 0, "demand");
    curve("S", 0, "supply");
    if (P.m > 0) curve("S", P.m, "smc");
    if (P.t > 0) {
      if (P.who === "sellers") curve("S", P.t, "supply shifted");
      else curve("D", P.t, "demand shifted");
    }

    // Price lines.
    if (P.t > 0 && S.q > 0) {
      g.appendChild(el("line", { x1: sx(0), x2: sx(S.q), y1: sy(S.pb), y2: sy(S.pb), "class": "price-line" }));
      g.appendChild(el("line", { x1: sx(0), x2: sx(S.q), y1: sy(S.ps), y2: sy(S.ps), "class": "price-line" }));
      g.appendChild(el("line", { x1: sx(S.q), x2: sx(S.q), y1: sy(S.pb), y2: sy(0), "class": "price-line" }));
    }
    svg.appendChild(g);

    var labels = el("g", { "class": "labels" });
    function curveLabel(kind, shift, text, cls, below) {
      var vertical = kind === "D" ? S.b === 0 : S.d === 0;
      var x, y;
      if (vertical) { x = Q0; y = kind === "D" ? 1 : ymax - 1; }
      else {
        x = 128;
        y = kind === "D" ? demandP(x, shift) : supplyP(x, shift);
        // Keep the label inside the plot: move along the curve if it leaves the frame.
        var f = kind === "D" ? demandP : supplyP;
        for (var i = 0; i < 60 && (y < 0.8 || y > ymax - 0.8); i++) { x -= 2; y = f(x, shift); }
      }
      // Demand falls to the right, supply rises: put the label on the side where the line moves away from it.
      // The shifted demand curve lies below demand, so its label goes below the line, to the left.
      var right = (kind === "D" || vertical) && !below;
      labels.appendChild(el("text", { x: sx(x) + (right ? 6 : -6), y: sy(y) + (below ? 17 : -7), "text-anchor": right ? "start" : "end", "class": "curve-label " + cls }, text));
    }
    curveLabel("D", 0, dict.lD, "demand");
    curveLabel("S", 0, dict.lS, "supply");
    if (P.t > 0) {
      if (P.who === "sellers") curveLabel("S", P.t, dict.lSt, "supply");
      else curveLabel("D", P.t, dict.lDt, "demand", true);
    }
    if (P.m > 0) curveLabel("S", P.m, dict.lSm, "smc");

    labels.appendChild(el("circle", { cx: sx(Q0), cy: sy(P0), r: 4.5, "class": "pt ref" }));
    labels.appendChild(el("text", { x: sx(Q0) + 8, y: sy(P0) + 4, "class": "pt-label" }, dict.e0));
    if (P.t > 0 && S.q > 0) {
      labels.appendChild(el("text", { x: box.l + 6, y: sy(S.pb) - 5, "class": "note-label" }, fill(dict.pb, { v: eur(S.pb) })));
      labels.appendChild(el("text", { x: box.l + 6, y: sy(S.ps) + 14, "class": "note-label" }, fill(dict.ps, { v: eur(S.ps) })));
    }
    if (P.m > 0 && S.k > 0) {
      labels.appendChild(el("line", { x1: sx(S.qOpt), x2: sx(S.qOpt), y1: sy(0), y2: sy(0) + 6, "class": "axis" }));
      labels.appendChild(el("text", { x: sx(S.qOpt), y: box.b - 6, "text-anchor": "middle", "class": "note-label strong" }, dict.qstar));
    }
    svg.appendChild(labels);

    qs("market-desc").textContent = fill(dict.desc, {
      p0: eur(P0), q0: fmt(Q0, 0), pb: eur(S.pb), ps: eur(S.ps), q: fmt(S.q, 1)
    });
  }

  function render() {
    var dict = T[lang];
    var S = solve(P);
    var warn = qs("warning"), ex = qs("explain");
    if (!S.valid) {
      warn.textContent = dict.both_zero; warn.hidden = false;
      ["kpi-share", "kpi-rev", "kpi-dwl"].forEach(function (id) { qs(id).textContent = "–"; });
      ["kpi-share-label", "kpi-rev-label", "kpi-dwl-label"].forEach(function (id) { qs(id).textContent = ""; });
      ex.hidden = true;
      clearSvg(qs("market-plot"));
      return;
    }
    warn.hidden = true;

    if (S.noTrade) {
      qs("kpi-share").textContent = "–";
      qs("kpi-share-label").textContent = dict.share_label_nt;
    } else {
      qs("kpi-share").textContent = fmtPct(S.buyerShare, 1);
      qs("kpi-share-label").textContent = fill(dict.share_label, { db: eur(S.pb - P0), ds: eur(P0 - S.ps) });
    }
    qs("kpi-rev").textContent = eur(S.rev);
    qs("kpi-rev-label").textContent = fill(dict.rev_label, { q: fmt(S.q, 1), q0: fmt(Q0, 0) });
    if (P.m > 0) {
      qs("kpi-dwl").textContent = eurSigned(S.gain);
      qs("kpi-dwl-label").textContent = dict.gain_label;
    } else {
      qs("kpi-dwl").textContent = eur(S.loss);
      qs("kpi-dwl-label").textContent = S.noTrade ? dict.dwl_label_nt :
        fill(dict.dwl_label, { r: S.rev > 0 ? fmtPct(S.loss / S.rev, 1) : "–" });
    }

    var text;
    var map = { p0: eur(P0), q0: fmt(Q0, 0), sb: fmtPct(S.buyerShare, 0), ss: fmtPct(1 - S.buyerShare, 0),
                qs: fmt(S.qOpt, 1), t: fmt(P.t, 1), g: eur(S.gain) };
    if (S.noTrade) text = dict.explain_notrade;
    else if (P.m > 0) {
      if (S.k === 0) text = dict.explain_fixed_m;
      else if (Math.abs(P.t - P.m) < 0.05) text = dict.explain_exact;
      else if (P.t < P.m) text = dict.explain_low;
      else text = dict.explain_high;
    } else if (P.t <= 0) text = dict.explain_none;
    else if (S.k === 0) text = dict.explain_fixed;
    else text = dict.explain_inc;
    ex.innerHTML = fill(text, map);
    ex.hidden = false;
    drawMarket(S);
  }

  /* ---------- Start ---------- */
  lang = initLang();
  syncInputs();
  bindInputs();
  qs("preset").value = "base";
  applyLang();
})();
