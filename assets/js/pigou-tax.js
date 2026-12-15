/* Pigouvian tax and the double dividend, with the numbers of the lecture.
   Marginal profit Pi'(x) = 12 - s x, marginal damage D'(x) = b x (lecture: s = 1, b = 0.5).
   With a tax t per unit the firm chooses x(t) = (12 - t) / s. Revenue T(t) = t x(t).
   Cutting other distortionary taxes with the revenue is worth L(T) = lambda T, so welfare is
   W(t) = Pi(x) - D(x) + lambda T and the optimal tax is 12 (b + lambda s) / (s + b + 2 lambda s).
   At the Pigouvian rate the elasticity of x with respect to t is -b / s. */
(function () {
  "use strict";

  var A = 12;

  /* ---------- Model ---------- */

  function xOf(P, t) { return Math.max(0, (A - t) / P.s); }
  function W(P, t) {
    var x = xOf(P, t);
    return A * x - P.s * x * x / 2 - P.b * x * x / 2 + P.lam * t * x;
  }
  function solve(P) {
    var xs = A / (P.s + P.b), ts = P.b * xs;
    var tt = A * (P.b + P.lam * P.s) / (P.s + P.b + 2 * P.lam * P.s);
    var x = xOf(P, P.t);
    return {
      xbar: A / P.s, xs: xs, ts: ts, tt: tt, x: x, rev: P.t * x,
      eps: x > 0 ? -P.t / (A - P.t) : null, epsStar: -P.b / P.s,
      loss: Math.max(0, W(P, tt) - W(P, P.t)),
      ext: 0.5 * (P.s + P.b) * (x - xs) * (x - xs)
    };
  }

  /* ---------- Data ---------- */

  var BASE = { b: 2, s: 1, t: 8, lam: 0.2 };
  var PRESETS = [
    { id: "dd2", set: BASE,
      name: { de: "Doppelte Dividende, Fall 2", en: "Double dividend, case 2" },
      note: { de: "D'(x) = 2x: t* = 8 liegt im fallenden Ast der Laffer-Kurve. Jeder Euro Aufkommen senkt die Zusatzlast anderer Steuern um 0,20 Euro (λ = 0,2), trotzdem liegt die optimale Ökosteuer t̃ = 7,76 unter t*. Stellen Sie b = 0,5 ein: Jetzt liegt t̃ über t*.",
              en: "D'(x) = 2x: t* = 8 lies on the falling part of the Laffer curve. Each euro of revenue reduces the excess burden of other taxes by 0.20 euros (λ = 0.2), yet the optimal environmental tax t̃ = 7.76 lies below t*. Set b = 0.5: now t̃ lies above t*." } },
    { id: "lecture", set: { b: 0.5, s: 1, t: 0, lam: 0 },
      name: { de: "Vorlesungsbeispiel (Fall 1)", en: "Lecture example (case 1)" },
      note: { de: "D'(x) = x/2 wie in der Vorlesung: x̄ = 12, x* = 8, t* = 4. Erhöhen Sie t schrittweise bis 4 und darüber hinaus.",
              en: "D'(x) = x/2 as in the lecture: x̄ = 12, x* = 8, t* = 4. Raise t step by step to 4 and beyond." } },
    { id: "edge", set: { b: 1, s: 1, t: 6, lam: 0.2 },
      name: { de: "Grenzfall: t* im Maximum", en: "Borderline: t* at the maximum" },
      note: { de: "b = s: t* = 6 liegt genau im Maximum der Laffer-Kurve. Eine kleine Änderung von t ändert das Aufkommen nicht, deshalb ist t̃ = t*, auch mit λ &gt; 0.",
              en: "b = s: t* = 6 lies exactly at the maximum of the Laffer curve. A small change in t does not change revenue, so t̃ = t*, even with λ &gt; 0." } },
    { id: "fuel_de", group: "emp", set: { b: 0.26, s: 1, t: 2.5, lam: 0.85 },
      name: { de: "Benzin in Deutschland: CO₂-Preis (Überschlag)", en: "Petrol in Germany: carbon price (rough estimate)" },
      note: { de: "Kalibriert sind nur zwei Größen: die Elastizität ε am Pigou-Satz (b/s) und λ. Mengen und Euro-Beträge im Tool sind nicht kalibriert. <b>ε:</b> Bei 65 € je Tonne CO₂ macht der CO₂-Preis rund 18,6 Cent je Liter Benzin aus (mit Mehrwertsteuer, ADAC); E10 kostete im April 2026 im Schnitt 2,10 € je Liter. Läge der CO₂-Preis bei den Klimakosten des Umweltbundesamts von 350 € je Tonne (2026, 1 % reine Zeitpräferenz), wären es rund 1,00 € je Liter, gut ein Drittel des dann höheren Literpreises (rund 2,92 €). Mit der langfristigen Preiselastizität der Benzinnachfrage von −0,77 (Labandeira et al. 2017, Tab. 6) ergibt sich ε ≈ −0,77 · 0,34 ≈ −0,26 bezüglich des CO₂-Preises: Fall 1. Andersson (2019) findet für Schweden, dass die Nachfrage auf die CO₂-Steuer gut dreimal so stark reagiert wie auf gleich große Preisänderungen (Steuerelastizität −1,57, Preiselastizität −0,51). Damit wären es −1,57 · 0,34 ≈ −0,53; bei den UBA-Klimakosten von 1.000 € je Tonne (0 % Zeitpräferenz) läge der CO₂-Anteil bei 0,60, also −1,57 · 0,60 ≈ −0,94: noch Fall 1, aber knapp. <b>λ:</b> Kleven und Kreiner (2006, Tab. 3) schätzen die Grenzkosten öffentlicher Mittel (MCF) für Deutschland je nach Arbeitsangebotsszenario auf 0,90 bis 2,55; hier λ = MCF − 1 = 0,85 aus ihrem Basisszenario (Stunden- und Erwerbsentscheidung, MCF = 1,85). Nur mit Stundenanpassung wäre λ = 0,23. Grobe Rechnung: volle Überwälzung, konstante Elastizität, ohne Rückwirkung auf Energie- und Mehrwertsteuer. Und t̃ &gt; t* ist hier nur das Aufkommensargument; der Steuerinteraktionseffekt wirkt in die Gegenrichtung.",
              en: "Only two quantities are calibrated: the elasticity ε at the Pigouvian rate (b/s) and λ. Quantities and euro amounts in the tool are not calibrated. <b>ε:</b> at 65 euros per tonne of CO₂, the carbon price adds about 18.6 cents per litre of petrol (including VAT, ADAC); E10 cost 2.10 euros per litre on average in April 2026. If the carbon price equalled the German Environment Agency's (UBA) climate cost of 350 euros per tonne (2026, 1% pure rate of time preference), it would add about 1.00 euro per litre, a good third of the then higher price (about 2.92 euros). With a long-run price elasticity of petrol demand of −0.77 (Labandeira et al. 2017, Table 6), ε ≈ −0.77 · 0.34 ≈ −0.26 with respect to the carbon price: case 1. Andersson (2019) finds for Sweden that demand responds a good three times as strongly to the carbon tax as to equal price changes (tax elasticity −1.57, price elasticity −0.51). That would give −1.57 · 0.34 ≈ −0.53; at the UBA climate cost of 1,000 euros per tonne (0% time preference) the carbon share would be 0.60, so −1.57 · 0.60 ≈ −0.94: still case 1, but only just. <b>λ:</b> Kleven and Kreiner (2006, Table 3) estimate the marginal cost of public funds (MCF) for Germany at 0.90 to 2.55, depending on the labor supply scenario; here λ = MCF − 1 = 0.85 from their baseline scenario (hours and participation, MCF = 1.85). With hours of work only, λ would be 0.23. A rough calculation: full pass-through, constant elasticity, no effect on energy tax and VAT revenue. And t̃ &gt; t* here is only the revenue argument; the tax-interaction effect works in the opposite direction." } }
  ];

  var T = {
    de: {
      custom: "Eigene Werte", group_illus: "Zahlenbeispiele", group_emp: "Empirisches Beispiel",
      x_label: "Menge x(t) = (12 − t) / s; ohne Steuer x̄ = {xbar}, sozial optimal x* = {xs}",
      x_label_zero: "Bei t ≥ 12 setzt das Unternehmen nichts mehr ein.",
      rev_label: "Aufkommen T = t · x; Elastizität ε = {eps}",
      rev_label_zero: "Aufkommen T = t · x",
      loss_label: "Wohlfahrtsverlust gegenüber der besten Steuer t* = {ts}",
      loss_label_dd: "Wohlfahrtsverlust gegenüber der besten Steuer t̃ = {tt} (t* = {ts})",
      ex_none: "Ohne Steuer setzt das Unternehmen x̄ = {xbar} ein, wo der Grenzgewinn null ist. Den Schaden bei Dritten berücksichtigt es nicht: Jede Einheit zwischen x* = {xs} und x̄ schadet mehr, als sie bringt.",
      ex_low: "Bei t = {t} setzt das Unternehmen x = {x} ein statt x* = {xs}. Die Steuer ist kleiner als der Grenzschaden im Optimum, ein Teil des Schadens bleibt unberücksichtigt.",
      ex_exact: "Pigou-Steuer: t = D'(x*) = {ts}. Die um t verschobene Grenzgewinnkurve schneidet die Achse genau bei x* = {xs}: Das Unternehmen wählt freiwillig das Optimum.",
      ex_high: "Bei t = {t} ist die Steuer höher als der Grenzschaden im Optimum: Das Unternehmen setzt x = {x} ein, weniger als x* = {xs}. Jetzt geht Gewinn verloren, der den vermiedenen Schaden übersteigt.",
      ex_zero: "Die Steuer ist so hoch, dass das Unternehmen nichts mehr einsetzt. Das Aufkommen ist null.",
      ex_case1: "Am Pigou-Satz ist ε = −b/s = {es}, also |ε| &lt; 1: t* liegt im steigenden Ast der Laffer-Kurve (Fall 1). Eine etwas höhere Steuer brächte mehr Aufkommen.",
      ex_case2: "Am Pigou-Satz ist ε = −b/s = {es}, also |ε| &gt; 1: t* liegt im fallenden Ast der Laffer-Kurve (Fall 2). Eine höhere Steuer brächte weniger Aufkommen.",
      ex_edge: "Am Pigou-Satz ist ε = −1: t* liegt genau im Maximum der Laffer-Kurve.",
      ex_lam0: "Mit λ = 0 zählt das Aufkommen nicht, die beste Steuer ist t*.",
      ex_lam_up: "Mit λ = {lam} lohnt sich mehr Aufkommen: Die optimale Ökosteuer t̃ = {tt} liegt über t*.",
      ex_lam_down: "Mit λ = {lam} kostet ein höherer Satz Aufkommen: Die optimale Ökosteuer t̃ = {tt} liegt unter t*.",
      ex_lam_eq: "Auch mit λ = {lam} bleibt t̃ = t*.",
      ex_bdm: "<b>Vorsicht:</b> Das ist nur das Aufkommensargument. Eine Ökosteuer ist eine schmale Steuerbasis: Sie verteuert schmutzige Güter, senkt so den Reallohn, und weil die Basis erodiert, kann die Lohnsteuer das nicht voll ausgleichen. Bovenberg und de Mooij (1994) zeigen in einem Modell mit Lohnsteuer: Ist die unkompensierte Arbeitsangebotselastizität positiv, liegt die optimale Ökosteuer unter dem Grenzschaden, auch wenn das Aufkommen die Lohnsteuer senkt. Das Tool bildet diesen Steuerinteraktionseffekt nicht ab.",
      c_xs: "Optimum: Π'(x) = D'(x) ⇒ 12 − {s} · x = {b} · x ⇒ x* = 12 / ({s} + {b}) = {xs}",
      c_ts: "Pigou-Steuer: t* = D'(x*) = {b} · {xs} = {ts}",
      c_x: "Mit Steuer: 12 − {s} · x − t = 0 ⇒ x(t) = (12 − {t}) / {s} = {x}; Aufkommen T = {t} · {x} = {rev}",
      c_eps: "Elastizität: ε = (t / x) · ∂x/∂t = −t / (12 − t) = −{t} / {xs12} = {eps}; am Pigou-Satz ε = −b/s = {es}",
      c_loss: "Wohlfahrtsverlust = ½ (s + b)(x − x*)² = ½ · {sb} · ({x} − {xs})² = {loss}",
      c_tt: "Optimale Ökosteuer: t̃ = 12 (b + λs) / (s + b + 2λs) = 12 · {bl} / {den} = {tt}",
      chart_note_low: "x(t) > x*: zu viel",
      chart_note_exact: "x(t) = x*",
      chart_note_high: "x(t) < x*: zu wenig",
      rising: "steigender Ast", falling: "fallender Ast",
      ax_x: "Input x", ax_y: "Euro je Einheit", ax_t: "Steuer t", ax_T: "Aufkommen T", ax_W: "W(t) − W(t̃)",
      q0: "Bei welcher Steuer t bleibt kein Wohlfahrtsverlust?",
      q1: "Bei welcher Steuer t ist die Wohlfahrt am größten?",
      desc_mc: "Diagramm: Input x auf der x-Achse, Euro je Einheit auf der y-Achse. Grenzgewinn 12 − {s} · x, Grenzschaden {b} · x, soziales Optimum x* = {xs} bei t* = {ts}; gewählte Steuer t = {t}, Menge x = {x}.",
      desc_lw: "Diagramm: Steuer t auf der x-Achse. Oben das Aufkommen mit Maximum bei t = 6, unten die Wohlfahrt relativ zu ihrem Maximum bei t̃ = {tt}."
    },
    en: {
      custom: "Custom values", group_illus: "Numerical examples", group_emp: "Empirical example",
      x_label: "Quantity x(t) = (12 − t) / s; without tax x̄ = {xbar}, social optimum x* = {xs}",
      x_label_zero: "At t ≥ 12 the firm no longer uses the input.",
      rev_label: "Revenue T = t · x; elasticity ε = {eps}",
      rev_label_zero: "Revenue T = t · x",
      loss_label: "Welfare loss relative to the best tax t* = {ts}",
      loss_label_dd: "Welfare loss relative to the best tax t̃ = {tt} (t* = {ts})",
      ex_none: "Without a tax the firm uses x̄ = {xbar}, where marginal profit is zero. It ignores the damage to third parties: each unit between x* = {xs} and x̄ does more harm than it brings.",
      ex_low: "At t = {t} the firm uses x = {x} instead of x* = {xs}. The tax is smaller than marginal damage at the optimum, so part of the damage is still ignored.",
      ex_exact: "Pigouvian tax: t = D'(x*) = {ts}. Marginal profit shifted down by t crosses the axis exactly at x* = {xs}: the firm chooses the optimum of its own accord.",
      ex_high: "At t = {t} the tax exceeds marginal damage at the optimum: the firm uses x = {x}, less than x* = {xs}. Now profit is lost that exceeds the damage avoided.",
      ex_zero: "The tax is so high that the firm no longer uses the input. Revenue is zero.",
      ex_case1: "At the Pigouvian rate ε = −b/s = {es}, so |ε| &lt; 1: t* lies on the rising part of the Laffer curve (case 1). A slightly higher tax would raise more revenue.",
      ex_case2: "At the Pigouvian rate ε = −b/s = {es}, so |ε| &gt; 1: t* lies on the falling part of the Laffer curve (case 2). A higher tax would raise less revenue.",
      ex_edge: "At the Pigouvian rate ε = −1: t* lies exactly at the maximum of the Laffer curve.",
      ex_lam0: "With λ = 0 revenue does not count, so the best tax is t*.",
      ex_lam_up: "With λ = {lam} more revenue is worth having: the optimal environmental tax t̃ = {tt} lies above t*.",
      ex_lam_down: "With λ = {lam} a higher rate costs revenue: the optimal environmental tax t̃ = {tt} lies below t*.",
      ex_lam_eq: "Even with λ = {lam}, t̃ = t*.",
      ex_bdm: "<b>Caution:</b> this is only the revenue argument. An environmental tax has a narrow base: it makes dirty goods more expensive and so lowers the real wage, and because the base erodes, the cut in the labor tax cannot fully offset this. Bovenberg and de Mooij (1994) show in a model with a labor tax: if the uncompensated wage elasticity of labor supply is positive, the optimal environmental tax lies below marginal damage, even when the revenue is used to cut the labor tax. The tool does not model this tax-interaction effect.",
      c_xs: "Optimum: Π'(x) = D'(x) ⇒ 12 − {s} · x = {b} · x ⇒ x* = 12 / ({s} + {b}) = {xs}",
      c_ts: "Pigouvian tax: t* = D'(x*) = {b} · {xs} = {ts}",
      c_x: "With the tax: 12 − {s} · x − t = 0 ⇒ x(t) = (12 − {t}) / {s} = {x}; revenue T = {t} · {x} = {rev}",
      c_eps: "Elasticity: ε = (t / x) · ∂x/∂t = −t / (12 − t) = −{t} / {xs12} = {eps}; at the Pigouvian rate ε = −b/s = {es}",
      c_loss: "Welfare loss = ½ (s + b)(x − x*)² = ½ · {sb} · ({x} − {xs})² = {loss}",
      c_tt: "Optimal environmental tax: t̃ = 12 (b + λs) / (s + b + 2λs) = 12 · {bl} / {den} = {tt}",
      chart_note_low: "x(t) > x*: too much",
      chart_note_exact: "x(t) = x*",
      chart_note_high: "x(t) < x*: too little",
      rising: "rising part", falling: "falling part",
      ax_x: "Input x", ax_y: "Euros per unit", ax_t: "Tax t", ax_T: "Revenue T", ax_W: "W(t) − W(t̃)",
      q0: "At which tax t does no welfare loss remain?",
      q1: "At which tax t is welfare highest?",
      desc_mc: "Chart: input x on the x axis, euros per unit on the y axis. Marginal profit 12 − {s} · x, marginal damage {b} · x, social optimum x* = {xs} at t* = {ts}; chosen tax t = {t}, quantity x = {x}.",
      desc_lw: "Chart: tax t on the x axis. Top: revenue with its maximum at t = 6; bottom: welfare relative to its maximum at t̃ = {tt}."
    }
  };

  function refsHTML() {
    return '<ul class="notes">' +
      '<li>Andersson, J. J. (2019). Carbon Taxes and CO2 Emissions: Sweden as a Case Study. <em>American Economic Journal: Economic Policy</em>, 11(4), 1&ndash;30. <a href="https://doi.org/10.1257/pol.20170144">doi:10.1257/pol.20170144</a>. ' +
        (lang === "de" ? "Elastizitäten aus Tab. 3, Spalte 4 (S. 22 f.); wegen jährlicher Daten und eines statischen Modells „mittelfristige“ Elastizitäten." : "Elasticities from Table 3, column 4 (pp. 22–23); with yearly data and a static model they are “intermediate” elasticities.") + '</li>' +
      '<li>Bovenberg, A. L., &amp; de Mooij, R. A. (1994). Environmental Levies and Distortionary Taxation. <em>American Economic Review</em>, 84(4), 1085&ndash;1089. <a href="https://www.jstor.org/stable/2118046">jstor.org/stable/2118046</a></li>' +
      '<li>Goulder, L. H. (1995). Environmental taxation and the double dividend: A reader&#39;s guide. <em>International Tax and Public Finance</em>, 2(2), 157&ndash;183. <a href="https://doi.org/10.1007/BF00877495">doi:10.1007/BF00877495</a></li>' +
      '<li>Kleven, H. J., &amp; Kreiner, C. T. (2006). The marginal cost of public funds: Hours of work versus labor force participation. <em>Journal of Public Economics</em>, 90(10&ndash;11), 1955&ndash;1973. <a href="https://doi.org/10.1016/j.jpubeco.2006.03.006">doi:10.1016/j.jpubeco.2006.03.006</a></li>' +
      '<li>Labandeira, X., Labeaga, J. M., &amp; López-Otero, X. (2017). A meta-analysis on the price elasticity of energy demand. <em>Energy Policy</em>, 102, 549&ndash;568. <a href="https://doi.org/10.1016/j.enpol.2017.01.002">doi:10.1016/j.enpol.2017.01.002</a></li>' +
      '<li>Pigou, A. C. (1920). <em>The Economics of Welfare</em>. London: Macmillan.</li>' +
      '<li>Umweltbundesamt (2026). <a href="https://www.umweltbundesamt.de/system/files/medien/384/bilder/dateien/6_Tab_UBA-Empfehlung-Klimakosten_2026-07-06.pdf">UBA-Empfehlung zu den Klimakosten</a>, Methodenkonvention 4.0.</li>' +
      '<li>ADAC, ' + (lang === "de" ? "nach" : "as reported by") + ' <a href="https://web.de/magazine/auto/spritpreise-co2-kosten-diesel-benzin-co2-preis-rechnung-dreht-42955842">web.de</a>: ' +
        (lang === "de" ? "CO₂-Kostenanteil 2026 und Kraftstoffpreise April 2026." : "carbon cost share 2026 and fuel prices in April 2026.") + '</li>' +
      '</ul>';
  }

  /* ---------- Tasks ---------- */

  function nn(x, L, d) {
    if (Math.abs(x) < 1e-9) x = 0;
    return new Intl.NumberFormat(L === "de" ? "de-DE" : "en-US", { maximumFractionDigits: d === undefined ? 2 : d })
      .format(x).replace("-", "−");
  }
  function both(f) { return { de: f("de"), en: f("en") }; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function tStar(b) { return A * b / (1 + b); }

  var TASKS = [
    { type: "number", v0: { b: 0.5 },
      draw: function () { return { b: pick([0.25, 0.5, 1, 2, 3]) }; },
      setup: function (v) { return { b: v.b, s: 1, t: 0, lam: 0 }; },
      answer: function (v) { return tStar(v.b); }, tol: 0.01,
      text: function (v) { return both(function (L) { return L === "de" ?
        "Rechnen Sie zuerst ohne Tool: Π'(x) = 12 − x und D'(x) = " + nn(v.b, L) + " · x. Wie hoch ist die <b>Pigou-Steuer t*</b>? Prüfen Sie danach im Tool." :
        "Calculate first without the tool: Π'(x) = 12 − x and D'(x) = " + nn(v.b, L) + " · x. How high is the <b>Pigouvian tax t*</b>? Then check in the tool."; }); },
      hint: { de: "Setzen Sie Π'(x) = D'(x), lösen Sie nach x* auf und setzen Sie x* in D'(x) ein.",
              en: "Set Π'(x) = D'(x), solve for x* and insert x* into D'(x)." },
      ok: function (v) { var xs = A / (1 + v.b); return both(function (L) {
        return "x* = 12 / (1 + " + nn(v.b, L) + ") = " + nn(xs, L) + ", t* = " + nn(v.b, L) + " · " + nn(xs, L) + " = " + nn(tStar(v.b), L) + "."; }); } },
    { type: "state",
      setup: { b: 0.5, s: 1, t: 0, lam: 0 },
      text: { de: "Laden Sie die Startwerte (Vorlesungsbeispiel, keine Steuer). Finden Sie eine Steuer <b>t &gt; t*</b>, bei der der Wohlfahrtsverlust <b>genauso groß</b> ist wie ganz ohne Steuer.",
              en: "Load the starting values (lecture example, no tax). Find a tax <b>t &gt; t*</b> at which the welfare loss is <b>just as large</b> as with no tax at all." },
      check: function (S, P) { return P.lam === 0 && Math.abs(P.b - 0.5) < 1e-9 && Math.abs(P.s - 1) < 1e-9 && Math.abs(P.t - 2 * S.ts) <= 0.06; },
      hint: { de: "Der Wohlfahrtsverlust hängt nur vom Abstand zwischen x und x* ab. Wie weit liegt x̄ über x*?",
              en: "The welfare loss depends only on the distance between x and x*. How far above x* is x̄?" },
      ok: { de: "t = 8 = 2t*: Dann ist x = 4, genauso weit unter x* = 8 wie x̄ = 12 darüber. Eine zu hohe Steuer kann so viel kosten wie gar keine.",
            en: "t = 8 = 2t*: then x = 4, as far below x* = 8 as x̄ = 12 is above it. A tax that is too high can cost as much as no tax at all." } },
    { type: "state",
      text: { de: "Stellen Sie b, s und t so ein, dass die <b>Pigou-Steuer genau im Maximum der Laffer-Kurve</b> liegt und t = t* gilt (λ = 0).",
              en: "Set b, s and t so that the <b>Pigouvian tax lies exactly at the maximum of the Laffer curve</b> and t = t* (λ = 0)." },
      check: function (S, P) { return P.lam === 0 && Math.abs(P.b / P.s - 1) <= 0.02 && Math.abs(P.t - S.ts) <= 0.06; },
      hint: { de: "Das Aufkommen ist bei t = 6 am größten. Für welches Verhältnis b/s ist t* = 12b / (s + b) = 6?",
              en: "Revenue is highest at t = 6. For which ratio b/s is t* = 12b / (s + b) = 6?" },
      ok: { de: "b = s, dann ist t* = 6. Am Pigou-Satz gilt ε = −b/s = −1: Eine etwas höhere Steuer bringt weder mehr noch weniger Aufkommen.",
            en: "b = s, so t* = 6. At the Pigouvian rate ε = −b/s = −1: a slightly higher tax raises neither more nor less revenue." } },
    { type: "choice",
      setup: { b: 0.5, s: 1, t: 4, lam: 0 },
      text: { de: "Laden Sie die Startwerte (b = 0,5, s = 1, t = t* = 4) und <b>verdoppeln Sie b und s</b> gleichzeitig. Was passiert?",
              en: "Load the starting values (b = 0.5, s = 1, t = t* = 4) and <b>double b and s</b> at the same time. What happens?" },
      options: [
        { id: "a", de: "t* verdoppelt sich und rückt in den fallenden Ast der Laffer-Kurve.", en: "t* doubles and moves to the falling part of the Laffer curve." },
        { id: "b", de: "x* halbiert sich; t* und die Lage auf der Laffer-Kurve bleiben gleich.", en: "x* halves; t* and its position on the Laffer curve stay the same." },
        { id: "c", de: "Es ändert sich nichts.", en: "Nothing changes." }
      ],
      answer: "b",
      hint: { de: "x* = 12 / (s + b) und t* = 12b / (s + b). Was hängt nur vom Verhältnis b/s ab?",
              en: "x* = 12 / (s + b) and t* = 12b / (s + b). What depends only on the ratio b/s?" },
      ok: { de: "x* halbiert sich, t* bleibt 4. Ob t* im steigenden oder im fallenden Ast liegt, hängt nur von b/s ab, denn am Pigou-Satz ist ε = −b/s.",
            en: "x* halves, t* stays at 4. Whether t* lies on the rising or the falling part depends only on b/s, because ε = −b/s at the Pigouvian rate." } },
    { type: "choice",
      text: { de: "D'(x) = 2x, s = 1, und das Aufkommen senkt andere verzerrende Steuern (λ &gt; 0). Wo liegt die <b>optimale Ökosteuer t̃</b>?",
              en: "D'(x) = 2x, s = 1, and revenue reduces other distortionary taxes (λ &gt; 0). Where does the <b>optimal environmental tax t̃</b> lie?" },
      options: [
        { id: "above", de: "über t*", en: "above t*" },
        { id: "equal", de: "genau bei t*", en: "exactly at t*" },
        { id: "below", de: "unter t*", en: "below t*" }
      ],
      answer: "below",
      hint: { de: "Berechnen Sie t* und prüfen Sie, ob t* im steigenden oder im fallenden Ast der Laffer-Kurve liegt.",
              en: "Compute t* and check whether it lies on the rising or the falling part of the Laffer curve." },
      ok: { de: "t* = 8 liegt im fallenden Ast (ε = −2). Eine höhere Steuer senkt das Aufkommen und damit die Entlastung bei anderen Steuern; deshalb ist t̃ &lt; t*.",
            en: "t* = 8 lies on the falling part (ε = −2). A higher tax lowers revenue and with it the relief on other taxes; so t̃ &lt; t*." } },
    { type: "choice",
      text: { de: "Erhöhen Sie λ von 0 auf 0,3, einmal bei b = 0,5 und einmal bei b = 2 (jeweils s = 1). Wie ändert sich t̃?",
              en: "Raise λ from 0 to 0.3, once with b = 0.5 and once with b = 2 (s = 1 in both cases). How does t̃ change?" },
      options: [
        { id: "up", de: "t̃ steigt in beiden Fällen.", en: "t̃ rises in both cases." },
        { id: "mixed", de: "t̃ steigt bei b = 0,5 und sinkt bei b = 2.", en: "t̃ rises with b = 0.5 and falls with b = 2." },
        { id: "down", de: "t̃ sinkt in beiden Fällen.", en: "t̃ falls in both cases." }
      ],
      answer: "mixed",
      hint: { de: "Ein höheres λ macht Aufkommen wertvoller. Bringt eine höhere Steuer am Pigou-Satz mehr oder weniger Aufkommen?",
              en: "A higher λ makes revenue more valuable. Does a higher tax at the Pigouvian rate raise more or less revenue?" },
      ok: { de: "Bei b = 0,5 steigt t̃ von 4 auf 4,57, bei b = 2 sinkt es von 8 auf 7,67. Je wertvoller das Aufkommen, desto weiter rückt t̃ in Richtung des Laffer-Maximums t = 6.",
            en: "With b = 0.5, t̃ rises from 4 to 4.57; with b = 2 it falls from 8 to 7.67. The more valuable revenue is, the further t̃ moves towards the Laffer maximum at t = 6." } },
    { type: "choice",
      text: { de: "Ein Ministerium argumentiert: „Weil das Aufkommen die Lohnsteuer senkt, sollte der CO₂-Preis über dem Grenzschaden liegen.“ Was ist die beste Antwort?",
              en: "A ministry argues: “Because the revenue lowers the income tax, the carbon price should exceed marginal damage.” What is the best answer?" },
      options: [
        { id: "yes", de: "Richtig: Die doppelte Dividende spricht immer für einen Satz über dem Grenzschaden.", en: "Correct: the double dividend always argues for a rate above marginal damage." },
        { id: "depends", de: "Nur halb richtig: Im Modell gilt das nur bei |ε| &lt; 1. Berücksichtigt man, dass der CO₂-Preis selbst den Arbeitsmarkt verzerrt, liegt der optimale Satz typischerweise darunter.", en: "Only half right: in the model this holds only if |ε| &lt; 1. Once one accounts for the carbon price itself distorting the labor market, the optimal rate typically lies below." },
        { id: "no", de: "Falsch: Das Aufkommen spielt für die optimale Ökosteuer keine Rolle.", en: "Wrong: revenue plays no role for the optimal environmental tax." }
      ],
      answer: "depends",
      hint: { de: "Lesen Sie den Absatz „Vorsicht“ in der Erklärung, wenn t̃ &gt; t*.",
              en: "Read the “Caution” paragraph in the explanation when t̃ &gt; t*." },
      ok: { de: "Das Aufkommensargument (schwache doppelte Dividende) spricht bei |ε| &lt; 1 für t̃ &gt; t*. Der CO₂-Preis verteuert aber Güter, senkt den Reallohn und verstärkt so die Verzerrung durch die Lohnsteuer. Bovenberg und de Mooij (1994) zeigen, dass die optimale Ökosteuer deshalb unter dem Grenzschaden liegt, sofern das Arbeitsangebot mit dem Reallohn steigt.",
            en: "The revenue argument (the weak double dividend) argues for t̃ &gt; t* when |ε| &lt; 1. But the carbon price makes goods more expensive, lowers the real wage and so worsens the distortion from the income tax. Bovenberg and de Mooij (1994) show that the optimal environmental tax therefore lies below marginal damage, provided labor supply rises with the real wage." } },
    { type: "explain",
      text: { de: "Erklären Sie in zwei oder drei Sätzen: Warum spricht eine <b>starke Lenkungswirkung</b> (|ε| &gt; 1 am Pigou-Satz) für eine Ökosteuer unter dem Pigou-Satz, obwohl das Aufkommen andere Steuern senken kann?",
        en: "Explain in two or three sentences: why does a <b>strong corrective effect</b> (|ε| &gt; 1 at the Pigouvian rate) argue for an environmental tax below the Pigouvian rate, even though revenue can reduce other taxes?" },
      ok: { de: "Am Pigou-Satz ist der Nettowert einer weiteren Einheit x null: Der Grenzgewinn entspricht dem Grenzschaden. Eine kleine Änderung von t wirkt dort nur über das Aufkommen. Reagiert x stark (|ε| &gt; 1), sinkt das Aufkommen, wenn t steigt, weil der Rückgang der Menge den höheren Satz überwiegt. Dann stehen weniger Mittel bereit, um andere verzerrende Steuern zu senken, und eine Senkung von t unter t* erhöht die Wohlfahrt.",
        en: "At the Pigouvian rate the net value of one more unit of x is zero: marginal profit equals marginal damage. A small change in t therefore works only through revenue. If x responds strongly (|ε| &gt; 1), revenue falls when t rises, because the fall in quantity outweighs the higher rate. Less money is then available to cut other distortionary taxes, and lowering t below t* raises welfare." } }
  ];

  /* ---------- State and DOM ---------- */

  var root = document.getElementById("pd-tool");
  if (!root) return;
  var PARAMS = ["b", "s", "t", "lam"];
  var P = {};
  Object.keys(BASE).forEach(function (k) { P[k] = BASE[k]; });
  var lang = "de", learn = null;

  function qs(id) { return document.getElementById(id); }
  function fmt(x, d) {
    if (Math.abs(x) < 0.5 * Math.pow(10, -d)) x = 0;
    return new Intl.NumberFormat(lang === "de" ? "de-DE" : "en-US",
      { minimumFractionDigits: d, maximumFractionDigits: d }).format(x).replace("-", "−");
  }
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
    root.querySelectorAll(".lang-toggle button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-lang") === lang ? "true" : "false");
    });
    var sel = qs("preset"), cur = sel.value || "dd2";
    sel.innerHTML = "";
    var groups = { illus: document.createElement("optgroup"), emp: document.createElement("optgroup") };
    groups.illus.label = dict.group_illus; groups.emp.label = dict.group_emp;
    PRESETS.forEach(function (pr) {
      var o = document.createElement("option");
      o.value = pr.id; o.textContent = pr.name[lang]; groups[pr.group || "illus"].appendChild(o);
    });
    sel.appendChild(groups.illus); sel.appendChild(groups.emp);
    var c = document.createElement("option");
    c.value = "custom"; c.textContent = dict.custom; sel.appendChild(c);
    sel.value = cur;
    qs("pd-refs").innerHTML = refsHTML();
    if (learn) learn.relabel();
    document.title = (lang === "de" ? "Pigou-Steuer und doppelte Dividende" : "Pigouvian tax and the double dividend") + " | Christoph Kronenberg";
    updatePresetNote();
    render();
  }

  function updatePresetNote() {
    var pr = PRESETS.filter(function (x) { return x.id === qs("preset").value; })[0];
    qs("preset-note").innerHTML = pr ? pr.note[lang] : "";
  }

  function syncInputs() {
    PARAMS.forEach(function (k) { qs(k + "-range").value = P[k]; qs(k + "-num").value = P[k]; });
  }

  function bindInputs() {
    PARAMS.forEach(function (k) {
      ["range", "num"].forEach(function (kind) {
        var el = qs(k + "-" + kind);
        el.addEventListener("input", function () {
          var v = parseFloat(String(el.value).replace(",", "."));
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
  function frame(svg, box, xmax, ymin, ymax, xstep, ystep, xlab, ylab, clipId) {
    var sx = function (x) { return box.l + x / xmax * (box.r - box.l); };
    var sy = function (y) { return box.b - (y - ymin) / (ymax - ymin) * (box.b - box.t); };
    var g0 = el("g", { "class": "axes" });
    for (var yv = Math.ceil(ymin / ystep - 1e-9) * ystep; yv <= ymax + 1e-9; yv += ystep) {
      g0.appendChild(el("line", { x1: box.l, x2: box.r, y1: sy(yv), y2: sy(yv), "class": "grid" }));
      g0.appendChild(el("text", { x: box.l - 6, y: sy(yv) + 4, "text-anchor": "end", "class": "tick" }, fmt(yv, 0)));
    }
    for (var xv = 0; xv <= xmax + 1e-9; xv += xstep) {
      g0.appendChild(el("text", { x: sx(xv), y: box.b + 15, "text-anchor": "middle", "class": "tick" }, fmt(xv, 0)));
    }
    g0.appendChild(el("line", { x1: box.l, x2: box.r, y1: box.b, y2: box.b, "class": "axis" }));
    g0.appendChild(el("line", { x1: box.l, x2: box.l, y1: box.t, y2: box.b, "class": "axis" }));
    if (xlab) g0.appendChild(el("text", { x: (box.l + box.r) / 2, y: box.b + 33, "text-anchor": "middle", "class": "axis-label" }, xlab));
    var my = (box.t + box.b) / 2;
    g0.appendChild(el("text", { x: 14, y: my, "text-anchor": "middle", transform: "rotate(-90 14 " + my + ")", "class": "axis-label" }, ylab));
    svg.appendChild(g0);
    var clip = el("clipPath", { id: clipId });
    clip.appendChild(el("rect", { x: box.l, y: box.t, width: box.r - box.l, height: box.b - box.t }));
    svg.appendChild(clip);
    return { sx: sx, sy: sy, g: el("g", { "clip-path": "url(#" + clipId + ")" }) };
  }
  function poly(g, F, pts, cls) {
    g.appendChild(el("polygon", { points: pts.map(function (p) { return F.sx(p[0]).toFixed(1) + "," + F.sy(p[1]).toFixed(1); }).join(" "), "class": cls }));
  }
  function path(g, F, f, x0, x1, cls) {
    var d = "";
    for (var i = 0; i <= 120; i++) {
      var x = x0 + (x1 - x0) * i / 120;
      d += (i ? "L" : "M") + F.sx(x).toFixed(1) + "," + F.sy(f(x)).toFixed(1);
    }
    g.appendChild(el("path", { d: d, "class": cls, fill: "none" }));
  }
  function label(g, x, y, text, cls, anchor) {
    g.appendChild(el("text", { x: x, y: y, "text-anchor": anchor || "start", "class": cls }, text));
  }
  function niceStep(range, n) {
    var raw = range / n, p = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), f = raw / p;
    return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p;
  }

  /* ---------- Charts ---------- */

  function drawMC(S) {
    var svg = qs("mc-plot"), dict = T[lang];
    clearSvg(svg);
    var box = { l: 52, r: 505, t: 12, b: 325 };
    var xmax = Math.max(14, Math.ceil(S.xbar * 1.15 / 2) * 2), xstep = xmax > 16 ? 4 : 2;
    var F = frame(svg, box, xmax, 0, 14, xstep, 2, dict.ax_x, dict.ax_y, "mc-clip"), g = F.g;
    var piP = function (x) { return A - P.s * x; }, dP = function (x) { return P.b * x; };

    // Welfare loss relative to x*, between marginal profit and marginal damage.
    if (Math.abs(S.x - S.xs) > 1e-6) poly(g, F, [[S.x, piP(S.x)], [S.x, dP(S.x)], [S.xs, dP(S.xs)]], "loss");
    g.appendChild(el("line", { x1: F.sx(0), y1: F.sy(A), x2: F.sx(xmax), y2: F.sy(A - P.s * xmax), "class": "demand" }));
    if (P.t > 0) g.appendChild(el("line", { x1: F.sx(0), y1: F.sy(A - P.t), x2: F.sx(xmax), y2: F.sy(A - P.t - P.s * xmax), "class": "demand shifted" }));
    g.appendChild(el("line", { x1: F.sx(0), y1: F.sy(0), x2: F.sx(xmax), y2: F.sy(xmax * P.b), "class": "supply" }));
    g.appendChild(el("line", { x1: F.sx(S.xs), x2: F.sx(S.xs), y1: F.sy(S.ts), y2: F.sy(0), "class": "price-line" }));
    g.appendChild(el("line", { x1: F.sx(0), x2: F.sx(S.xs), y1: F.sy(S.ts), y2: F.sy(S.ts), "class": "price-line" }));
    svg.appendChild(g);

    var L = el("g", { "class": "labels" });
    var defs = el("defs");
    var m = el("marker", { id: "pd-arrow", viewBox: "0 0 10 10", refX: "5", refY: "5", markerWidth: "6", markerHeight: "6", orient: "auto-start-reverse" });
    m.appendChild(el("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: "#8a9099" }));
    defs.appendChild(m);
    svg.appendChild(defs);
    // Tax arrow: the vertical distance t between marginal profit and marginal profit after tax.
    var xa = 0.22 * S.xbar;
    if (P.t > 0.4 && P.t < piP(xa) - 0.3) {
      L.appendChild(el("line", { x1: F.sx(xa), x2: F.sx(xa), y1: F.sy(piP(xa)) + 3, y2: F.sy(piP(xa) - P.t) - 6, "class": "axis", "marker-end": "url(#pd-arrow)" }));
      label(L, F.sx(xa) + 6, (F.sy(piP(xa)) + F.sy(piP(xa) - P.t)) / 2 + 4, "t", "curve-label demand");
    }
    label(L, F.sx(0.07 * S.xbar), F.sy(piP(0.07 * S.xbar)) - 8, "Π'", "curve-label demand");
    if (P.t > 0.4 && A - P.t > 2) {
      var xl = (A - P.t) / P.s * 0.55 + 0.2;
      label(L, F.sx(xl) - 6, F.sy(A - P.t - P.s * xl) + 22, "Π' − t", "curve-label demand", "end");
    }
    var xd = Math.min(xmax * 0.94, 10.5 / P.b);
    label(L, F.sx(xd) - 4, F.sy(P.b * xd) - 8, "D'", "curve-label supply", "end");
    L.appendChild(el("circle", { cx: F.sx(S.xs), cy: F.sy(S.ts), r: 4.5, "class": "pt ref" }));
    label(L, F.sx(S.xs), F.sy(S.ts) - 10, "E", "pt-label", "middle");
    label(L, F.sx(0) + 4, F.sy(S.ts) + 14, "t*", "note-label strong");
    label(L, F.sx(S.xs) - 9, box.b - 6, "x*", "note-label strong", "end");
    L.appendChild(el("circle", { cx: F.sx(S.xbar), cy: F.sy(0), r: 4, "class": "pt ref" }));
    label(L, F.sx(S.xbar) + 6, box.b - 6, "x̄", "pt-label");
    if (P.t > 0 && S.x > 0) {
      L.appendChild(el("circle", { cx: F.sx(S.x), cy: F.sy(0), r: 7, "class": "pt cur" }));
      var note = Math.abs(P.t - S.ts) <= 0.05 ? dict.chart_note_exact : (P.t < S.ts ? dict.chart_note_low : dict.chart_note_high);
      label(L, F.sx(0) + 8, box.t + 14, note, "note-label strong");
    }
    svg.appendChild(L);
    qs("mc-desc").textContent = fill(dict.desc_mc, { s: fmt(P.s, 2), b: fmt(P.b, 2), xs: fmt(S.xs, 2), ts: fmt(S.ts, 2), t: fmt(P.t, 2), x: fmt(S.x, 2) });
  }

  function drawLW(S) {
    var svg = qs("lw-plot"), dict = T[lang];
    clearSvg(svg);
    // Top panel: revenue, a Laffer curve with its maximum at t = 6 whatever s is.
    var Tf = function (t) { return t * xOf(P, t); };
    var tmax = 36 / P.s, ytop = Math.ceil(tmax * 1.15 / 10) * 10;
    var top = frame(svg, { l: 52, r: 505, t: 12, b: 180 }, 12, 0, ytop, 2, ytop > 60 ? 20 : 10, "", dict.ax_T, "lw-clip1");
    var tg = top.g;
    tg.appendChild(el("line", { x1: top.sx(6), x2: top.sx(6), y1: top.sy(0), y2: top.sy(tmax), "class": "price-line" }));
    path(tg, top, Tf, 0, 12, "budget");
    svg.appendChild(tg);
    var lt = el("g", { "class": "labels" });
    label(lt, top.sx(6), top.sy(tmax) - 6, "tᵐᵃˣ = 6", "note-label", "middle");
    label(lt, top.sx(1.0), top.sy(tmax * 0.8), dict.rising, "note-label");
    label(lt, top.sx(11.0), top.sy(tmax * 0.8), dict.falling, "note-label", "end");
    function mark(F, g, t, y, cls, name, dy) {
      g.appendChild(el("circle", { cx: F.sx(t), cy: F.sy(y), r: cls === "pt cur" ? 7 : 4.5, "class": cls }));
      if (name) label(g, F.sx(t), F.sy(y) + dy, name, "note-label strong", "middle");
    }
    var showTT = P.lam > 0 && Math.abs(S.tt - S.ts) > 0.02;
    mark(top, lt, S.ts, Tf(S.ts), "pt ref", "t*", -9);
    if (showTT) mark(top, lt, S.tt, Tf(S.tt), "pt opt", "t̃", 17);
    mark(top, lt, P.t, Tf(P.t), "pt cur", "", 0);
    svg.appendChild(lt);

    // Bottom panel: welfare relative to its maximum at t-tilde, so the top of the curve is 0.
    var best = W(P, S.tt), wmin = 0;
    for (var i = 0; i <= 120; i++) wmin = Math.min(wmin, W(P, 12 * i / 120) - best);
    var step = niceStep(-wmin, 4), lo = Math.floor(wmin * 1.05 / step) * step, hi = step * 0.6;
    var bot = frame(svg, { l: 52, r: 505, t: 222, b: 390 }, 12, lo, hi, 2, step, dict.ax_t, dict.ax_W, "lw-clip2");
    var bg = bot.g;
    bg.appendChild(el("line", { x1: bot.sx(0), x2: bot.sx(12), y1: bot.sy(0), y2: bot.sy(0), "class": "axis" }));
    bg.appendChild(el("line", { x1: bot.sx(S.ts), x2: bot.sx(S.ts), y1: bot.sy(lo), y2: bot.sy(hi), "class": "price-line" }));
    path(bg, bot, function (t) { return W(P, t) - best; }, 0, 12, "budget");
    svg.appendChild(bg);
    var lb = el("g", { "class": "labels" });
    mark(bot, lb, S.ts, W(P, S.ts) - best, "pt ref", "t*", -9);
    if (showTT) mark(bot, lb, S.tt, 0, "pt opt", "t̃", 17);
    mark(bot, lb, P.t, W(P, P.t) - best, "pt cur", "", 0);
    svg.appendChild(lb);
    qs("lw-desc").textContent = fill(dict.desc_lw, { tt: fmt(S.tt, 2) });
  }

  /* ---------- Render ---------- */

  function render() {
    var dict = T[lang], S = solve(P);
    var map = {
      xbar: fmt(S.xbar, 2), xs: fmt(S.xs, 2), ts: fmt(S.ts, 2), tt: fmt(S.tt, 2), t: fmt(P.t, 2), x: fmt(S.x, 2),
      rev: fmt(S.rev, 2), eps: S.eps === null ? "–" : fmt(S.eps, 2), es: fmt(S.epsStar, 2), xs12: fmt(A - P.t, 2),
      b: fmt(P.b, 2), s: fmt(P.s, 2), sb: fmt(P.s + P.b, 2), lam: fmt(P.lam, 2), loss: fmt(S.ext, 2),
      bl: "(" + fmt(P.b, 2) + " + " + fmt(P.lam, 2) + " · " + fmt(P.s, 2) + ")",
      den: "(" + fmt(P.s, 2) + " + " + fmt(P.b, 2) + " + 2 · " + fmt(P.lam, 2) + " · " + fmt(P.s, 2) + ")"
    };
    qs("kpi-x").textContent = fmt(S.x, 2);
    qs("kpi-x-label").textContent = S.x > 0 ? fill(dict.x_label, map) : dict.x_label_zero;
    qs("kpi-rev").textContent = fmt(S.rev, 2);
    qs("kpi-rev-label").textContent = S.x > 0 && P.t > 0 ? fill(dict.rev_label, map) : dict.rev_label_zero;
    qs("kpi-loss").textContent = fmt(S.loss, 2);
    qs("kpi-loss-label").textContent = fill(P.lam > 0 ? dict.loss_label_dd : dict.loss_label, map);

    var first;
    if (S.x <= 0) first = dict.ex_zero;
    else if (P.t <= 0) first = dict.ex_none;
    else if (Math.abs(P.t - S.ts) <= 0.05) first = dict.ex_exact;
    else first = P.t < S.ts ? dict.ex_low : dict.ex_high;
    var r = P.b / P.s;
    var second = Math.abs(r - 1) < 0.005 ? dict.ex_edge : (r < 1 ? dict.ex_case1 : dict.ex_case2);
    var up = P.lam > 0 && S.tt - S.ts > 0.005;
    var third = P.lam <= 0 ? dict.ex_lam0 : (Math.abs(S.tt - S.ts) <= 0.005 ? dict.ex_lam_eq : (up ? dict.ex_lam_up : dict.ex_lam_down));
    qs("explain").innerHTML = fill(first + " " + second + " " + third, map) + (up ? "<br><br>" + dict.ex_bdm : "");

    var lines = [dict.c_xs, dict.c_ts];
    if (P.t > 0 && S.x > 0) lines.push(dict.c_x, dict.c_eps);
    if (P.lam > 0) lines.push(dict.c_tt); else lines.push(dict.c_loss);
    qs("calc-lines").innerHTML = lines.map(function (l) { return "<p>" + fill(l, map) + "</p>"; }).join("");

    drawMC(S);
    drawLW(S);
    if (learn) learn.update(S, P, [P.b, P.s, P.t, P.lam].join("|"));
  }

  /* ---------- Learning features ---------- */

  function applyValues(v) {
    Object.keys(v).forEach(function (k) { P[k] = v[k]; });
    syncInputs();
    qs("preset").value = "custom";
    updatePresetNote();
    render();
  }

  function question(S) {
    var lam = P.lam > 0;
    return { text: { de: lam ? T.de.q1 : T.de.q0, en: lam ? T.en.q1 : T.en.q0 },
             min: 0, max: 12, step: 0.05, start: 6, answer: lam ? S.tt : S.ts, tol: 0.25,
             show: function (v) { return fmt(v, 2); }, gap: function (d) { return fmt(d, 2); } };
  }

  /* ---------- Start ---------- */
  lang = initLang();
  syncInputs();
  bindInputs();
  learn = window.ToolLearn ? window.ToolLearn({
    prefix: "pd", lang: function () { return lang; },
    body: qs("pd-body"), bar: qs("pd-bar"), box: qs("pd-box"), taskList: qs("pd-tasks"),
    question: question, tasks: TASKS, apply: applyValues, rerender: function () { render(); },
    state: function () { return { S: solve(P), P: P }; }
  }) : null;
  qs("preset").value = "dd2";
  applyLang();
})();
