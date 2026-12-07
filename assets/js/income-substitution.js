/* Income and substitution effects of a per-unit tax on good x, following the lecture
   (SST I, Tax efficiency, slides 4 to 8). Income I = 100, producer price of x q = 1,
   price of y = 1; supply is perfectly elastic, so the consumer price is p = q + t.
   Cobb-Douglas: U = x^a y^(1-a). Quasi-linear: U = alpha ln x + y with alpha = a I, which gives
   the same Marshallian demand x = a I / p. The decomposition uses the utility level after the tax
   (U2): C is the choice under the lump-sum tax EV that leads to U2 at the old prices. */
(function () {
  "use strict";

  var I = 100, Q = 1;

  /* ---------- Model ---------- */

  function solve(P) {
    var p = Q + P.t, a = P.a, alpha = a * I;
    var xA = a * I / Q, yA = (1 - a) * I, xB = a * I / p, yB = (1 - a) * I;
    var EV, xC, yC, M = a * I * Math.log(p / Q);
    if (P.pref === "cd") {
      EV = I * (1 - Math.pow(Q / p, a));
      xC = a * (I - EV) / Q; yC = (1 - a) * (I - EV);
    } else {
      EV = alpha * Math.log(p / Q);
      xC = alpha / Q; yC = I - EV - alpha;
    }
    var rev = P.t * xB;
    return {
      p: p, alpha: alpha, xA: xA, yA: yA, xB: xB, yB: yB, xC: xC, yC: yC, EV: EV, rev: rev,
      EB: EV - rev, MEB: M - rev, ie: xC - xA, se: xB - xC, total: xB - xA, valid: yC >= 0
    };
  }
  // Indifference curve through (x0, y0): y as a function of x.
  function icY(P, x0, y0, x) {
    if (P.pref === "cd") return y0 * Math.pow(x0 / x, P.a / (1 - P.a));
    return y0 - P.a * I * Math.log(x / x0);
  }
  // Hicksian demand for the utility level after the tax, U2.
  function hicks(P, S, price) {
    if (P.pref === "cd") return P.a * I * Math.pow(S.p, -P.a) * Math.pow(price, P.a - 1);
    return P.a * I / price;
  }

  /* ---------- Texts ---------- */

  var T = {
    de: {
      back: "Zurück zur Lehre",
      title: "Einkommens- und Substitutionseffekt einer Steuer",
      lead: "Eine Mengensteuer auf Gut x macht x teurer und die Person ärmer. Der Simulator zerlegt ihre Reaktion in Einkommens- und Substitutionseffekt und zeigt, warum nur der Substitutionseffekt eine Zusatzlast verursacht. Vergleichen Sie Cobb-Douglas- mit quasilinearen Präferenzen.",
      controls: "Annahmen", results: "Ergebnis", pref_label: "Präferenzen",
      pref_cd: "Cobb-Douglas (mit Einkommenseffekt)", pref_ql: "quasilinear (ohne Einkommenseffekt)",
      a_label: "Budgetanteil von x ohne Steuer, a", t_label: "Mengensteuer t auf x (Euro je Einheit)",
      fixed_hint: "Fest: Einkommen I = 100 Euro, Produzentenpreis von x q = 1 Euro, Preis von y = 1 Euro.",
      tasks_h: "Aufgaben", calc_h: "Rechenweg", refs_h: "Literatur",
      tasks_intro: "Lösen Sie die Aufgaben mit dem Simulator. Laden Sie bei Bedarf die Startwerte und prüfen Sie Ihre Antwort.",
      eb_label: "Zusatzlast = EV − Aufkommen = {ev} − {rev}, das sind {r} des Aufkommens",
      eb_none: "Ohne Steuer gibt es keine Zusatzlast.",
      m_label: "Dreieck unter der Marshallschen Nachfrage: überschätzt die Zusatzlast um {o}",
      m_same: "Dreieck unter der Marshallschen Nachfrage: entspricht der Zusatzlast",
      fx_label: "Änderung von x: Einkommenseffekt / Substitutionseffekt (gesamt {tot})",
      explain_none: "Ohne Steuer wählt die Person A. Erhöhen Sie die Steuer t.",
      explain_cd: "Die Steuer verschiebt die Wahl von A nach B. Davon gehen {ie} Einheiten x auf den Einkommenseffekt zurück (A → C: Die Person ist ärmer) und {se} auf den Substitutionseffekt (C → B: x ist relativ teurer). Die Zusatzlast entsteht nur durch den Substitutionseffekt. Weil die Marshallsche Nachfrage auch den Einkommenseffekt enthält, ist das Dreieck darunter größer als die Zusatzlast.",
      explain_ql: "Bei quasilinearen Präferenzen gibt es keinen Einkommenseffekt auf x: C liegt genau über A, die Pauschalsteuer senkt nur den Konsum von y. Der ganze Rückgang von x ist Substitutionseffekt. Marshallsche und Hickssche Nachfrage fallen zusammen, und das Dreieck misst die Zusatzlast exakt.",
      invalid: "Bei diesen Werten müsste die Person in C negativ viel y konsumieren. Senken Sie a oder t.",
      fig1: "Güterraum: Budgetgeraden und Indifferenzkurven",
      fig1_legend: "<b>A</b>: Wahl ohne Steuer (Nutzen U<sub>1</sub>, Indifferenzkurve gestrichelt). <b>B</b>: Wahl mit Steuer (U<sub>2</sub>). <b>C</b>: Wahl mit einer Pauschalsteuer in Höhe von EV, die ebenfalls zu U<sub>2</sub> führt. Grau gestrichelt: Budgetgerade ohne Steuer; blau: mit Steuer; dunkel gestrichelt: mit Pauschalsteuer; grau gepunktet: parallel durch B, ihr Abstand zur ursprünglichen Budgetgeraden ist das Aufkommen R. Links an der y-Achse: EV (dunkel) und R (grau); die Differenz ist die Zusatzlast.",
      fig2: "Marshallsche und Hickssche Nachfrage nach x",
      fig2_legend: "Blau: Marshallsche Nachfrage x = a · I / p. Dunkel gestrichelt: Hickssche Nachfrage für das Nutzenniveau U<sub>2</sub>; sie geht durch B und C. Dunkle Fläche: Zusatzlast EV − Aufkommen. Blaue Fläche: das Dreieck unter der Marshallschen Nachfrage; was davon über die dunkle Fläche hinausgeht, ist die Überschätzung.",
      ax_x: "Menge von x", ax_y: "Menge von y (Euro)", ax_p: "Preis von x (Euro)",
      ie_short: "Einkommenseffekt", se_short: "Substitutionseffekt", marsh: "Marshall", hicks: "Hicks (U₂)",
      desc1: "Güterraum mit x auf der x-Achse und y auf der y-Achse. A = {a}, B = {b}, C = {c}. EV = {ev}, Aufkommen = {rev}.",
      desc2: "Nachfrage nach x: Preis auf der y-Achse, Menge auf der x-Achse. Marshallsch von A nach B, Hicksch von C nach B. Zusatzlast {eb}, Marshallsches Dreieck {m}.",
      c_A: "Ohne Steuer (A): x = a · I / q = {a} · 100 / 1 = {xA}; y = (1 − a) · I = {yA}.",
      c_B: "Mit Steuer (B): p = q + t = 1 + {t} = {p}; x = a · I / p = {a} · 100 / {p} = {xB}; y = {yB}.",
      c_EV_cd: "Äquivalente Variation, die Pauschalsteuer, die bei alten Preisen auf U<sub>2</sub> führt: EV = I · (1 − (q / p)<sup>a</sup>) = 100 · (1 − (1 / {p})<sup>{a}</sup>) = {EV}.",
      c_EV_ql: "Äquivalente Variation, die Pauschalsteuer, die bei alten Preisen auf U<sub>2</sub> führt: EV = α · ln(p / q) = {al} · ln({p}) = {EV}.",
      c_C_cd: "C: x = a · (I − EV) / q = {a} · {IEV} = {xC}; y = (1 − a) · (I − EV) = {yC}.",
      c_C_ql: "C: x = α / q = {xC}, wie in A; y = I − EV − α = 100 − {EV} − {al} = {yC}.",
      c_fx: "Einkommenseffekt A → C: {xC} − {xA} = {ie}. Substitutionseffekt C → B: {xB} − {xC} = {se}. Zusammen {tot}.",
      c_eb: "Aufkommen R = t · x<sub>B</sub> = {t} · {xB} = {rev}. Zusatzlast = EV − R = {EV} − {rev} = {EB}.",
      c_m: "Dreieck unter der Marshallschen Nachfrage: a · I · ln(p / q) − R = {aI} · ln({p}) − {rev} = {M}.",
      q_se: "Welcher Anteil des Rückgangs von x geht auf den Substitutionseffekt zurück (in %)?",
      pp: "Prozentpunkte",
      model_h: "Das Modell",
      model_text: "<p>Eine Person mit Einkommen I = 100 Euro kauft zwei Güter, x und y. Der Preis von y ist 1 Euro, der Produzentenpreis von x q = 1 Euro. Eine Mengensteuer t erhöht den Konsumentenpreis auf p = q + t. Das Angebot ist vollkommen elastisch, die Steuer wird also voll überwälzt, wie im <a href=\"../tax-incidence/?lang=de\">Inzidenz-Simulator</a> mit ε<sub>S</sub> → ∞.</p><p>Die Steuer bewegt die Person von A nach B. Die Zerlegung läuft über C: den Punkt, den sie wählen würde, wenn der Staat statt der Mengensteuer eine Pauschalsteuer erhöbe, die sie auf dasselbe Nutzenniveau U<sub>2</sub> bringt. Diese Pauschalsteuer ist die äquivalente Variation EV. A → C ist der Einkommenseffekt, C → B der Substitutionseffekt.</p><p>Die Zusatzlast ist EV minus Aufkommen: was die Person über das hinaus verliert, was der Staat einnimmt. Sie entsteht allein durch den Substitutionseffekt. Im unteren Diagramm ist sie die Fläche an der Hicksschen (kompensierten) Nachfrage für U<sub>2</sub>. Die Marshallsche Nachfrage enthält zusätzlich den Einkommenseffekt; bei normalen Gütern überschätzt das Dreieck darunter die Zusatzlast. Das ist das Dreieck, das der <a href=\"../tax-incidence/?lang=de\">Inzidenz-Simulator</a> zeigt.</p><p>Zwei Nutzenfunktionen stehen zur Wahl. Cobb-Douglas, U = x<sup>a</sup> · y<sup>1−a</sup>, hat einen Einkommenseffekt. Quasilinear, U = α · ln x + y mit α = a · I, hat keinen Einkommenseffekt auf x. Beide haben bei I = 100 dieselbe Marshallsche Nachfrage x = a · I / p und damit dieselben Punkte A und B; sie unterscheiden sich nur in den Indifferenzkurven, in C und in der Hicksschen Nachfrage. Bei quasilinearem Nutzen fallen Marshallsche und Hickssche Nachfrage zusammen, und das Dreieck misst die Zusatzlast exakt. Inferiore Güter bildet der Simulator nicht ab; dort unterschätzt das Marshallsche Dreieck die Zusatzlast.</p>",
      howto_h: "So nutzen Sie den Simulator",
      howto_text: "<ol><li>Wählen Sie unter „Annahmen“ die Präferenzen und stellen Sie den Budgetanteil a und die Steuer t ein, mit dem Schieberegler oder durch Eingabe einer Zahl.</li><li>Unter „Ergebnis“ sehen Sie die Zusatzlast, wie stark das Marshallsche Dreieck sie überschätzt, und die Zerlegung der Mengenänderung in Einkommens- und Substitutionseffekt. Darunter folgen eine kurze Erklärung, der Rechenweg mit Ihren aktuellen Zahlen und die beiden Diagramme.</li><li>Im Vorhersage-Modus schätzen Sie zuerst, welcher Anteil des Rückgangs von x auf den Substitutionseffekt zurückgeht. Das Ergebnis erscheint erst, wenn Sie auf „Auflösen“ klicken.</li><li>Die Aufgaben unter dem Simulator prüfen Ihre Antwort automatisch. „Startwerte laden“ stellt die Werte der Aufgabe ein; „Neue Zahlen“ erzeugt eine neue Variante derselben Aufgabe.</li><li>Mit „English“ neben dem Titel wechseln Sie die Sprache; Ihre Werte bleiben erhalten. Gespeichert wird nichts.</li></ol>",
      refs: "<ul class=\"notes\"><li>Hines, J. R. (1999). Three Sides of Harberger Triangles. <em>Journal of Economic Perspectives</em>, 13(2), 167&ndash;188. <a href=\"https://doi.org/10.1257/jep.13.2.167\">doi:10.1257/jep.13.2.167</a></li></ul><p>Weiter mit dem Markt: der <a href=\"../tax-incidence/?lang=de\">Inzidenz-Simulator</a> zu Steuerlast, Aufkommen und Zusatzlast.</p>"
    },
    en: {
      back: "Back to teaching",
      title: "Income and substitution effects of a tax",
      lead: "A per-unit tax on good x makes x more expensive and the person poorer. The simulator splits the response into an income and a substitution effect and shows why only the substitution effect causes an excess burden. Compare Cobb-Douglas with quasi-linear preferences.",
      controls: "Assumptions", results: "Result", pref_label: "Preferences",
      pref_cd: "Cobb-Douglas (with income effect)", pref_ql: "quasi-linear (no income effect)",
      a_label: "Budget share of x without the tax, a", t_label: "Per-unit tax t on x (euros per unit)",
      fixed_hint: "Fixed: income I = 100 euros, producer price of x q = 1 euro, price of y = 1 euro.",
      tasks_h: "Tasks", calc_h: "Calculation", refs_h: "References",
      tasks_intro: "Solve the tasks with the simulator. Load the starting values if needed and check your answer.",
      eb_label: "Excess burden = EV − revenue = {ev} − {rev}, which is {r} of revenue",
      eb_none: "Without a tax there is no excess burden.",
      m_label: "Triangle under the Marshallian demand: overstates the excess burden by {o}",
      m_same: "Triangle under the Marshallian demand: equals the excess burden",
      fx_label: "Change in x: income effect / substitution effect (total {tot})",
      explain_none: "Without a tax the person chooses A. Raise the tax t.",
      explain_cd: "The tax moves the choice from A to B. Of this, {ie} units of x are due to the income effect (A → C: the person is poorer) and {se} to the substitution effect (C → B: x is relatively more expensive). Only the substitution effect causes an excess burden. Because the Marshallian demand also contains the income effect, the triangle under it is larger than the excess burden.",
      explain_ql: "With quasi-linear preferences there is no income effect on x: C lies directly above A, and the lump-sum tax only reduces consumption of y. The whole fall in x is the substitution effect. Marshallian and Hicksian demand coincide, and the triangle measures the excess burden exactly.",
      invalid: "With these values the person would need negative y at C. Lower a or t.",
      fig1: "Goods space: budget lines and indifference curves",
      fig1_legend: "<b>A</b>: choice without the tax (utility U<sub>1</sub>, indifference curve dashed). <b>B</b>: choice with the tax (U<sub>2</sub>). <b>C</b>: choice with a lump-sum tax equal to EV, which also leads to U<sub>2</sub>. Grey dashed: budget line without the tax; blue: with the tax; dark dashed: with the lump-sum tax; grey dotted: parallel through B, its distance to the original budget line is the revenue R. On the left at the y axis: EV (dark) and R (grey); the difference is the excess burden.",
      fig2: "Marshallian and Hicksian demand for x",
      fig2_legend: "Blue: Marshallian demand x = a · I / p. Dark dashed: Hicksian demand for the utility level U<sub>2</sub>; it passes through B and C. Dark area: excess burden EV − revenue. Blue area: the triangle under the Marshallian demand; the part beyond the dark area is the overstatement.",
      ax_x: "Quantity of x", ax_y: "Quantity of y (euros)", ax_p: "Price of x (euros)",
      ie_short: "income effect", se_short: "substitution effect", marsh: "Marshall", hicks: "Hicks (U₂)",
      desc1: "Goods space with x on the x axis and y on the y axis. A = {a}, B = {b}, C = {c}. EV = {ev}, revenue = {rev}.",
      desc2: "Demand for x: price on the y axis, quantity on the x axis. Marshallian from A to B, Hicksian from C to B. Excess burden {eb}, Marshallian triangle {m}.",
      c_A: "Without the tax (A): x = a · I / q = {a} · 100 / 1 = {xA}; y = (1 − a) · I = {yA}.",
      c_B: "With the tax (B): p = q + t = 1 + {t} = {p}; x = a · I / p = {a} · 100 / {p} = {xB}; y = {yB}.",
      c_EV_cd: "Equivalent variation, the lump-sum tax that leads to U<sub>2</sub> at the old prices: EV = I · (1 − (q / p)<sup>a</sup>) = 100 · (1 − (1 / {p})<sup>{a}</sup>) = {EV}.",
      c_EV_ql: "Equivalent variation, the lump-sum tax that leads to U<sub>2</sub> at the old prices: EV = α · ln(p / q) = {al} · ln({p}) = {EV}.",
      c_C_cd: "C: x = a · (I − EV) / q = {a} · {IEV} = {xC}; y = (1 − a) · (I − EV) = {yC}.",
      c_C_ql: "C: x = α / q = {xC}, as at A; y = I − EV − α = 100 − {EV} − {al} = {yC}.",
      c_fx: "Income effect A → C: {xC} − {xA} = {ie}. Substitution effect C → B: {xB} − {xC} = {se}. Together {tot}.",
      c_eb: "Revenue R = t · x<sub>B</sub> = {t} · {xB} = {rev}. Excess burden = EV − R = {EV} − {rev} = {EB}.",
      c_m: "Triangle under the Marshallian demand: a · I · ln(p / q) − R = {aI} · ln({p}) − {rev} = {M}.",
      q_se: "What share of the fall in x is due to the substitution effect (in %)?",
      pp: "percentage points",
      model_h: "The model",
      model_text: "<p>A person with income I = 100 euros buys two goods, x and y. The price of y is 1 euro and the producer price of x is q = 1 euro. A per-unit tax t raises the consumer price to p = q + t. Supply is perfectly elastic, so the tax is passed on in full, as in the <a href=\"../tax-incidence/?lang=en\">tax incidence simulator</a> with ε<sub>S</sub> → ∞.</p><p>The tax moves the person from A to B. The decomposition goes through C: the point the person would choose if the government levied, instead of the per-unit tax, a lump-sum tax that leads to the same utility level U<sub>2</sub>. This lump-sum tax is the equivalent variation EV. A → C is the income effect, C → B the substitution effect.</p><p>The excess burden is EV minus revenue: what the person loses beyond what the government collects. It arises from the substitution effect alone. In the lower chart it is the area at the Hicksian (compensated) demand for U<sub>2</sub>. The Marshallian demand also contains the income effect; for normal goods, the triangle under it overstates the excess burden. This is the triangle the <a href=\"../tax-incidence/?lang=en\">tax incidence simulator</a> shows.</p><p>There are two utility functions to choose from. Cobb-Douglas, U = x<sup>a</sup> · y<sup>1−a</sup>, has an income effect. Quasi-linear, U = α · ln x + y with α = a · I, has no income effect on x. At I = 100 both have the same Marshallian demand x = a · I / p and therefore the same points A and B; they differ only in the indifference curves, in C and in the Hicksian demand. With quasi-linear utility, Marshallian and Hicksian demand coincide, and the triangle measures the excess burden exactly. The simulator does not cover inferior goods; for them, the Marshallian triangle understates the excess burden.</p>",
      howto_h: "How to use the simulator",
      howto_text: "<ol><li>Choose the preferences under “Assumptions” and set the budget share a and the tax t, with the slider or by typing a number.</li><li>Under “Result” you see the excess burden, how much the Marshallian triangle overstates it, and the split of the change in quantity into income and substitution effect. Below it are a short explanation, the calculation with your current numbers and the two charts.</li><li>In prediction mode you first estimate what share of the fall in x is due to the substitution effect. The result appears only when you click “Reveal”.</li><li>The tasks below the simulator check your answer automatically. “Load starting values” sets the values for the task; “New numbers” creates a new version of the same task.</li><li>Switch the language with “Deutsch” next to the title; your values stay as they are. Nothing is saved.</li></ol>",
      refs: "<ul class=\"notes\"><li>Hines, J. R. (1999). Three Sides of Harberger Triangles. <em>Journal of Economic Perspectives</em>, 13(2), 167&ndash;188. <a href=\"https://doi.org/10.1257/jep.13.2.167\">doi:10.1257/jep.13.2.167</a></li></ul><p>Continue with the market: the <a href=\"../tax-incidence/?lang=en\">tax incidence simulator</a> on tax burden, revenue and excess burden.</p>"
    }
  };

  /* ---------- Tasks ---------- */

  function nn(x, L, d) {
    if (Math.abs(x) < 1e-9) x = 0;
    return new Intl.NumberFormat(L === "de" ? "de-DE" : "en-US", { maximumFractionDigits: d === undefined ? 2 : d })
      .format(x).replace("-", "−");
  }
  function both(f) { return { de: f("de"), en: f("en") }; }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function EVcd(a, t) { return I * (1 - Math.pow(1 / (1 + t), a)); }
  function EBql(a, t) { return a * I * Math.log(1 + t) - t * a * I / (1 + t); }

  var TASKS = [
    { type: "number", v0: { a: 0.3, t: 0.5 },
      draw: function () { return { a: pick([0.2, 0.25, 0.3, 0.4, 0.5]), t: pick([0.25, 0.5, 1]) }; },
      setup: function (v) { return { pref: "cd", a: v.a, t: v.t }; },
      answer: function (v) { return v.a * I * (1 - 1 / (1 + v.t)); }, tol: 0.05,
      unit: { de: "Einheiten", en: "units" },
      text: function (v) { return both(function (L) { return L === "de" ?
        "Rechnen Sie zuerst ohne Simulator: Cobb-Douglas, a = " + nn(v.a, L) + ", t = " + nn(v.t, L) + ". Um wie viele Einheiten <b>sinkt x</b> insgesamt, von A nach B?" :
        "Calculate first without the simulator: Cobb-Douglas, a = " + nn(v.a, L) + ", t = " + nn(v.t, L) + ". By how many units does <b>x fall</b> in total, from A to B?"; }); },
      hint: { de: "x = a · I / p mit I = 100, ohne Steuer p = 1, mit Steuer p = 1 + t.", en: "x = a · I / p with I = 100; without the tax p = 1, with the tax p = 1 + t." },
      ok: function (v) { var xA = v.a * I, xB = v.a * I / (1 + v.t); return both(function (L) { return L === "de" ?
        "x sinkt von " + nn(xA, L) + " auf " + nn(xB, L) + ", also um " + nn(xA - xB, L) + ". Die Simulation zeigt, wie viel davon Einkommens- und wie viel Substitutionseffekt ist." :
        "x falls from " + nn(xA, L) + " to " + nn(xB, L) + ", so by " + nn(xA - xB, L) + ". The simulation shows how much of this is the income and how much the substitution effect."; }); } },
    { type: "choice", setup: { pref: "cd", a: 0.3, t: 0.5 },
      options: [
        { id: "larger", de: "Er wird größer.", en: "It gets larger." },
        { id: "zero", de: "Er ist null.", en: "It is zero." },
        { id: "same", de: "Er bleibt gleich.", en: "It stays the same." }
      ], answer: "zero",
      text: { de: "Laden Sie die Startwerte und wechseln Sie dann zu quasilinearen Präferenzen. Was passiert mit dem <b>Einkommenseffekt auf x</b>?",
              en: "Load the starting values and then switch to quasi-linear preferences. What happens to the <b>income effect on x</b>?" },
      hint: { de: "Vergleichen Sie, wo C im Güterraum liegt.", en: "Compare where C lies in the goods space." },
      ok: { de: "Bei U = α · ln x + y hängt die Nachfrage nach x nicht vom Einkommen ab. Die Pauschalsteuer senkt nur y, C liegt genau über A, und der ganze Rückgang von x ist Substitutionseffekt.",
            en: "With U = α · ln x + y the demand for x does not depend on income. The lump-sum tax only lowers y, C lies directly above A, and the whole fall in x is the substitution effect." } },
    { type: "number", v0: { a: 0.4, t: 0.25 },
      draw: function () { return { a: pick([0.2, 0.3, 0.4, 0.5]), t: pick([0.1, 0.25, 0.5, 1]) }; },
      setup: function (v) { return { pref: "cd", a: v.a, t: v.t }; },
      answer: function (v) { return EVcd(v.a, v.t); }, tol: 0.05,
      unit: { de: "Euro", en: "euros" },
      text: function (v) { return both(function (L) { return L === "de" ?
        "Cobb-Douglas, a = " + nn(v.a, L) + ", t = " + nn(v.t, L) + ": Berechnen Sie die <b>äquivalente Variation</b> EV mit dem Taschenrechner." :
        "Cobb-Douglas, a = " + nn(v.a, L) + ", t = " + nn(v.t, L) + ": calculate the <b>equivalent variation</b> EV with a calculator."; }); },
      hint: { de: "EV = I · (1 − (q / p)<sup>a</sup>) mit I = 100, q = 1 und p = 1 + t.", en: "EV = I · (1 − (q / p)<sup>a</sup>) with I = 100, q = 1 and p = 1 + t." },
      ok: function (v) { var ev = EVcd(v.a, v.t), rev = v.t * v.a * I / (1 + v.t); return both(function (L) { return L === "de" ?
        "EV = 100 · (1 − (1 / " + nn(1 + v.t, L) + ")<sup>" + nn(v.a, L) + "</sup>) = " + nn(ev, L) + " Euro. Das Aufkommen ist nur " + nn(rev, L) + " Euro; die Differenz von " + nn(ev - rev, L) + " Euro ist die Zusatzlast." :
        "EV = 100 · (1 − (1 / " + nn(1 + v.t, L) + ")<sup>" + nn(v.a, L) + "</sup>) = " + nn(ev, L) + " euros. Revenue is only " + nn(rev, L) + " euros; the difference of " + nn(ev - rev, L) + " euros is the excess burden."; }); } },
    { type: "state", setup: { pref: "cd", a: 0.3, t: 0.5 },
      text: { de: "Cobb-Douglas, t = 0,5: Wählen Sie den Budgetanteil a so, dass das Marshallsche Dreieck die Zusatzlast um <b>weniger als 15 %</b> überschätzt.",
              en: "Cobb-Douglas, t = 0.5: choose the budget share a so that the Marshallian triangle overstates the excess burden by <b>less than 15%</b>." },
      check: function (S, P) { return P.pref === "cd" && Math.abs(P.t - 0.5) < 1e-9 && S.EB > 0 && (S.MEB - S.EB) / S.EB < 0.15; },
      hint: { de: "Der Einkommenseffekt auf x ist umso größer, je mehr des Budgets auf x entfällt.", en: "The income effect on x is larger the more of the budget is spent on x." },
      ok: { de: "Bei kleinem Budgetanteil ist der Einkommenseffekt klein, und das Marshallsche Dreieck liegt nahe an der Zusatzlast. Das ist der zweite Ansatz der Vorlesung: annehmen, dass Einkommenseffekte klein sind.",
            en: "With a small budget share the income effect is small, and the Marshallian triangle is close to the excess burden. This is the second approach in the lecture: assume that income effects are small." } },
    { type: "number", v0: { a: 0.3, t: 0.5 },
      draw: function () { return { a: pick([0.2, 0.3, 0.4, 0.5]), t: pick([0.25, 0.5, 1]) }; },
      setup: function (v) { return { pref: "ql", a: v.a, t: v.t }; },
      answer: function (v) { return EBql(v.a, v.t); }, tol: 0.05,
      unit: { de: "Euro", en: "euros" },
      text: function (v) { return both(function (L) { return L === "de" ?
        "Quasilinear, a = " + nn(v.a, L) + ", t = " + nn(v.t, L) + ": Wie groß ist die <b>Zusatzlast</b>? Rechnen Sie mit dem Taschenrechner." :
        "Quasi-linear, a = " + nn(v.a, L) + ", t = " + nn(v.t, L) + ": how large is the <b>excess burden</b>? Use a calculator."; }); },
      hint: { de: "Ohne Einkommenseffekt ist die Zusatzlast das Dreieck unter der Marshallschen Nachfrage: a · I · ln(p / q) − t · x<sub>B</sub>.",
              en: "Without an income effect the excess burden is the triangle under the Marshallian demand: a · I · ln(p / q) − t · x<sub>B</sub>." },
      ok: function (v) { return both(function (L) { return L === "de" ?
        nn(v.a * I, L) + " · ln(" + nn(1 + v.t, L) + ") − " + nn(v.t, L) + " · " + nn(v.a * I / (1 + v.t), L) + " = " + nn(EBql(v.a, v.t), L) + " Euro. Hier stimmen Marshallsches Dreieck und Zusatzlast überein." :
        nn(v.a * I, L) + " · ln(" + nn(1 + v.t, L) + ") − " + nn(v.t, L) + " · " + nn(v.a * I / (1 + v.t), L) + " = " + nn(EBql(v.a, v.t), L) + " euros. Here the Marshallian triangle and the excess burden coincide."; }); } }
  ];

  /* ---------- State and DOM ---------- */

  var root = document.getElementById("is-tool");
  if (!root) return;
  var P = { pref: "cd", a: 0.3, t: 0.5 };
  var lang = "de", learn = null;

  function qs(id) { return document.getElementById(id); }
  function fmt(x, d) {
    if (Math.abs(x) < 0.5 * Math.pow(10, -d)) x = 0;
    return new Intl.NumberFormat(lang === "de" ? "de-DE" : "en-US", { minimumFractionDigits: d, maximumFractionDigits: d }).format(x).replace("-", "−");
  }
  function fmtPct(x, d) { return fmt(100 * x, d) + (lang === "de" ? " %" : "%"); }
  function eur(x) { return lang === "de" ? fmt(x, 2) + " €" : "€" + fmt(x, 2); }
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
      if (key === "refs_text") el.innerHTML = dict.refs;
      else if (dict[key] !== undefined) el.innerHTML = dict[key];
    });
    root.querySelectorAll(".lang-toggle button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-lang") === lang ? "true" : "false");
    });
    if (learn) learn.relabel();
    document.title = (lang === "de" ? "Einkommens- und Substitutionseffekt: Simulator" : "Income and substitution effects of a tax: simulator") + " | Christoph Kronenberg";
    render();
  }

  function syncInputs() {
    ["a", "t"].forEach(function (k) { qs(k + "-range").value = P[k]; qs(k + "-num").value = P[k]; });
    root.querySelectorAll('input[name="pref"]').forEach(function (r) { r.checked = r.value === P.pref; });
  }

  function bindInputs() {
    ["a", "t"].forEach(function (k) {
      ["range", "num"].forEach(function (kind) {
        var el = qs(k + "-" + kind);
        el.addEventListener("input", function () {
          var v = parseFloat(el.value);
          if (!isFinite(v)) return;
          v = Math.min(Math.max(v, parseFloat(el.min)), parseFloat(el.max));
          P[k] = v;
          if (kind === "range") qs(k + "-num").value = v; else qs(k + "-range").value = v;
          render();
        });
      });
    });
    root.querySelectorAll('input[name="pref"]').forEach(function (r) {
      r.addEventListener("change", function () { if (r.checked) { P.pref = r.value; render(); } });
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
  function niceStep(span, n) {
    var s = Math.pow(10, Math.floor(Math.log10(span / n))), r = span / n / s;
    return s * (r >= 7.5 ? 10 : r >= 3.5 ? 5 : r >= 1.5 ? 2 : 1);
  }
  var clipN = 0;
  function frame(svg, xd, yd, xlab, ylab, b) {
    Array.prototype.slice.call(svg.childNodes).forEach(function (c) { if (c.nodeName.toLowerCase() !== "desc") svg.removeChild(c); });
    var box = { l: 58, r: 505, t: 14, b: b }, i;
    var sx = function (x) { return box.l + (x - xd[0]) / (xd[1] - xd[0]) * (box.r - box.l); };
    var sy = function (y) { return box.b - (y - yd[0]) / (yd[1] - yd[0]) * (box.b - box.t); };
    var g = el("g", { "class": "axes" });
    var ys = niceStep(yd[1] - yd[0], 5), xs = niceStep(xd[1] - xd[0], 6);
    var lab = function (v, st) { return fmt(v, st < 1 ? (st < 0.1 ? 2 : 1) : 0); };
    for (i = Math.ceil(yd[0] / ys - 1e-9); i * ys <= yd[1] + 1e-9; i++) {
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
    var id = "is-clip-" + (++clipN), cp = el("clipPath", { id: id });
    cp.appendChild(el("rect", { x: box.l, y: box.t, width: box.r - box.l, height: box.b - box.t }));
    svg.appendChild(cp);
    var plot = el("g", { "clip-path": "url(#" + id + ")" }), top = el("g", { "class": "labels" });
    svg.appendChild(plot); svg.appendChild(top);
    return { sx: sx, sy: sy, box: box, plot: plot, top: top };
  }
  function path(F, pts, cls) {
    F.plot.appendChild(el("path", { d: pts.map(function (p, i) { return (i ? "L" : "M") + F.sx(p[0]).toFixed(1) + "," + F.sy(p[1]).toFixed(1); }).join(""), "class": cls }));
  }
  function polygon(F, pts, cls) {
    F.plot.appendChild(el("polygon", { points: pts.map(function (p) { return F.sx(p[0]).toFixed(1) + "," + F.sy(p[1]).toFixed(1); }).join(" "), "class": cls }));
  }
  function point(F, x, y, name, dx, dy, anchor) {
    F.top.appendChild(el("circle", { cx: F.sx(x), cy: F.sy(y), r: 4.5, "class": "pt ref" }));
    F.top.appendChild(el("text", { x: F.sx(x) + dx, y: F.sy(y) + dy, "text-anchor": anchor || "start", "class": "pt-label" }, name));
  }
  function arrow(F, x1, x2, y, text, side) {
    if (Math.abs(x2 - x1) < 0.4) return;
    var X1 = F.sx(x1), X2 = F.sx(x2), Y = F.sy(y), h = x2 > x1 ? -6 : 6;
    F.top.appendChild(el("line", { x1: X1, x2: X2 + h, y1: Y, y2: Y, "class": "effect-arrow" }));
    F.top.appendChild(el("polygon", { points: X2 + "," + Y + " " + (X2 + h) + "," + (Y - 4) + " " + (X2 + h) + "," + (Y + 4), "class": "effect-head" }));
    // Label beside the arrow: to the right of its right end or to the left of its left end.
    var right = side === "right", xl = right ? Math.max(X1, X2) + 6 : Math.min(X1, X2) - 6;
    var lab = el("text", { x: xl, y: Y + 4, "text-anchor": right ? "start" : "end", "class": "note-label" }, text);
    F.top.appendChild(lab);
    // A label on the left that would cross the y axis moves to the right of the arrow.
    if (!right) {
      var bb = null;
      try { bb = lab.getBBox(); } catch (e) { bb = null; }
      if (!bb || bb.width === 0 || bb.x < F.box.l + 2) { lab.setAttribute("x", Math.max(X1, X2) + 6); lab.setAttribute("text-anchor", "start"); }
    }
  }

  /* ---------- Charts ---------- */

  function drawGoods(S) {
    var dict = T[lang], F = frame(qs("goods-plot"), [0, 105], [0, 105], dict.ax_x, dict.ax_y, 340);
    var i, x, pts;
    function ic(x0, y0, cls) {
      pts = [];
      for (i = 0; i <= 240; i++) {
        x = 0.5 + 104.5 * Math.pow(i / 240, 1.6);
        var y = icY(P, x0, y0, x);
        if (isFinite(y) && y > -5 && y < 140) pts.push([x, y]);
      }
      if (pts.length > 1) path(F, pts, cls);
    }
    path(F, [[0, I], [I / Q, 0]], "budget-cf");
    path(F, [[0, I - S.rev], [(I - S.rev) / Q, 0]], "rev-line");
    path(F, [[0, I - S.EV], [(I - S.EV) / Q, 0]], "lump");
    path(F, [[0, I], [I / S.p, 0]], "budget");
    ic(S.xA, S.yA, "indiff before");
    ic(S.xB, S.yB, "indiff");
    [S.xA, S.xB, S.xC].forEach(function (xv) { path(F, [[xv, 0], [xv, 100]], "marker-line"); });
    if (P.t > 0) {
      F.top.appendChild(el("line", { x1: F.sx(1.2), x2: F.sx(1.2), y1: F.sy(I), y2: F.sy(I - S.EV), "class": "bracket ev" }));
      F.top.appendChild(el("line", { x1: F.sx(3.4), x2: F.sx(3.4), y1: F.sy(I), y2: F.sy(I - S.rev), "class": "bracket rev" }));
      F.top.appendChild(el("text", { x: F.sx(1.2) + 5, y: F.sy(I - S.EV) + 13, "class": "note-label strong" }, "EV"));
      F.top.appendChild(el("text", { x: F.sx(3.4) + 5, y: F.sy(I - S.rev / 2), "class": "note-label strong" }, "R"));
      arrow(F, S.xA, S.xC, 11, dict.ie_short, "right");
      arrow(F, S.xC, S.xB, 4, dict.se_short, "left");
    }
    point(F, S.xA, S.yA, "A", 8, -8);
    if (P.t > 0) {
      point(F, S.xB, S.yB, "B", -8, -8, "end");
      point(F, S.xC, S.yC, "C", 8, 16);
    }
    var pair = function (x, y) { return "(" + fmt(x, 2) + "; " + fmt(y, 2) + ")"; };
    qs("goods-desc").textContent = fill(dict.desc1, { a: pair(S.xA, S.yA), b: pair(S.xB, S.yB), c: pair(S.xC, S.yC), ev: eur(S.EV), rev: eur(S.rev) });
  }

  function drawDemand(S) {
    var dict = T[lang], xmax = Math.max(S.xA * 1.3, 10), pmax = Math.max(2.2, S.p + 0.3);
    var F = frame(qs("demand-plot"), [0, xmax], [0, pmax], dict.ax_x, dict.ax_p, 320);
    var i, pr, mPts = [], hPts = [], n = 80;
    var pLo = 0.1;
    for (i = 0; i <= 300; i++) {
      pr = pLo + (pmax - pLo) * i / 300;
      mPts.push([P.a * I / pr, pr]); hPts.push([hicks(P, S, pr), pr]);
    }
    if (P.t > 0) {
      var mArea = [[S.xB, Q]], hArea = [[S.xB, Q]];
      for (i = 0; i <= n; i++) { pr = Q + P.t * i / n; mArea.push([P.a * I / pr, pr]); hArea.push([hicks(P, S, pr), pr]); }
      polygon(F, mArea, "marsh-area");
      polygon(F, hArea, "hicks-area");
    }
    path(F, [[0, Q], [S.xA, Q]], "price-line");
    if (P.t > 0) path(F, [[0, S.p], [S.xB, S.p]], "price-line");
    path(F, mPts, "marsh");
    path(F, hPts, "hicks");
    F.top.appendChild(el("text", { x: F.box.l + 6, y: F.sy(Q) - 5, "class": "note-label" }, "q = " + fmt(Q, 2)));
    if (P.t > 0) F.top.appendChild(el("text", { x: F.box.l + 6, y: F.sy(S.p) - 5, "class": "note-label" }, "p = " + fmt(S.p, 2)));
    var lp = Math.min(pmax - 0.12, 2.0), hp = 0.75;
    F.top.appendChild(el("text", { x: F.sx(P.a * I / lp) + 8, y: F.sy(lp), "class": "curve-label marsh-label" }, P.pref === "cd" ? dict.marsh : dict.marsh + " = " + dict.hicks));
    if (P.pref === "cd") F.top.appendChild(el("text", { x: F.sx(hicks(P, S, hp)) - 8, y: F.sy(hp) + 4, "text-anchor": "end", "class": "curve-label hicks-label" }, dict.hicks));
    point(F, S.xA, Q, "A", 8, 16);
    if (P.t > 0) {
      point(F, S.xB, S.p, "B", 8, -6);
      if (Math.abs(S.xC - S.xA) > 0.3) point(F, S.xC, Q, "C", -8, 16, "end");
    }
    qs("demand-desc").textContent = fill(dict.desc2, { eb: eur(S.EB), m: eur(S.MEB) });
  }

  /* ---------- Render ---------- */

  function render() {
    var dict = T[lang], S = solve(P), ex = qs("explain");
    if (!S.valid) {
      ex.textContent = dict.invalid; ex.hidden = false;
      ["kpi-eb", "kpi-m", "kpi-fx"].forEach(function (id) { qs(id).textContent = "–"; qs(id + "-label").textContent = ""; });
      qs("calc").hidden = true;
      if (learn) learn.update(S, P, stateKey());
      return;
    }
    if (P.t <= 0) {
      qs("kpi-eb").textContent = eur(0); qs("kpi-eb-label").textContent = dict.eb_none;
      qs("kpi-m").textContent = eur(0); qs("kpi-m-label").textContent = dict.m_same;
      qs("kpi-fx").textContent = "0 / 0"; qs("kpi-fx-label").textContent = fill(dict.fx_label, { tot: fmt(0, 2) });
      ex.textContent = dict.explain_none;
    } else {
      qs("kpi-eb").textContent = eur(S.EB);
      qs("kpi-eb-label").textContent = fill(dict.eb_label, { ev: eur(S.EV), rev: eur(S.rev), r: fmtPct(S.EB / S.rev, 1) });
      var over = (S.MEB - S.EB) / S.EB;
      qs("kpi-m").textContent = eur(S.MEB);
      qs("kpi-m-label").textContent = Math.abs(over) < 0.0005 ? dict.m_same : fill(dict.m_label, { o: fmtPct(over, 1) });
      qs("kpi-fx").textContent = fmt(S.ie, 2) + " / " + fmt(S.se, 2);
      qs("kpi-fx-label").textContent = fill(dict.fx_label, { tot: fmt(S.total, 2) });
      ex.textContent = fill(P.pref === "cd" ? dict.explain_cd : dict.explain_ql, { ie: fmt(-S.ie, 2), se: fmt(-S.se, 2) });
    }
    ex.hidden = false;
    renderCalc(S);
    drawGoods(S);
    drawDemand(S);
    if (learn) learn.update(S, P, stateKey());
  }

  function renderCalc(S) {
    var dict = T[lang], box = qs("calc");
    box.hidden = false;
    var map = {
      a: fmt(P.a, 2), t: fmt(P.t, 2), p: fmt(S.p, 2), al: fmt(S.alpha, 2), aI: fmt(P.a * I, 2),
      xA: fmt(S.xA, 2), yA: fmt(S.yA, 2), xB: fmt(S.xB, 2), yB: fmt(S.yB, 2), xC: fmt(S.xC, 2), yC: fmt(S.yC, 2),
      EV: fmt(S.EV, 2), IEV: fmt(I - S.EV, 2), ie: fmt(S.ie, 2), se: fmt(S.se, 2), tot: fmt(S.total, 2),
      rev: fmt(S.rev, 2), EB: fmt(S.EB, 2), M: fmt(S.MEB, 2)
    };
    var cd = P.pref === "cd";
    var lines = [dict.c_A, dict.c_B, cd ? dict.c_EV_cd : dict.c_EV_ql, cd ? dict.c_C_cd : dict.c_C_ql, dict.c_fx, dict.c_eb, dict.c_m];
    qs("calc-lines").innerHTML = lines.map(function (l) { return "<p>" + fill(l, map) + "</p>"; }).join("");
  }

  function stateKey() { return [P.pref, P.a, P.t].join("|"); }

  function applyValues(v) {
    Object.keys(v).forEach(function (k) { P[k] = v[k]; });
    syncInputs();
    render();
  }

  function question(S) {
    if (!S.valid || P.t <= 0 || Math.abs(S.total) < 1e-9) return null;
    return { text: { de: T.de.q_se, en: T.en.q_se }, min: 0, max: 100, step: 1, start: 50,
             unit: { de: "%", en: "%" }, answer: 100 * S.se / S.total, tol: 5,
             show: function (v) { return fmtPct(v / 100, 1); },
             gap: function (d) { return fmt(d, 1) + " " + T[lang].pp; } };
  }

  /* ---------- Start ---------- */
  lang = initLang();
  syncInputs();
  bindInputs();
  learn = window.ToolLearn ? window.ToolLearn({
    prefix: "is", lang: function () { return lang; },
    body: qs("is-body"), bar: qs("is-bar"), box: qs("is-box"), taskList: qs("is-tasks"),
    question: question, tasks: TASKS, apply: applyValues, rerender: function () { render(); },
    state: function () { return { S: solve(P), P: P }; }
  }) : null;
  applyLang();
})();
