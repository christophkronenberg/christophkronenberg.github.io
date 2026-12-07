/* Tax incidence, excess burden and Pigouvian taxes with linear supply and demand.
   Notation follows the lectures: demand D(p) at consumer price p, supply S(q) at
   producer price q, p = q + t. Both curves pass through the no-tax equilibrium A
   (x0*, p0*) and have the chosen price elasticities there. The demand elasticity
   is shown with its negative sign but stored as an absolute value (P.ed).
   m is a constant external damage per unit. */
(function () {
  "use strict";

  var P0 = 10, Q0 = 100;

  /* ---------- Model ---------- */

  function solve(P) {
    var b = P.ed * Q0 / P0;          // demand: x = x0* - b (p - p0*)
    var d = P.es * Q0 / P0;          // supply: x = x0* + d (q - p0*)
    if (b + d === 0) return { valid: false, reason: "both_zero" };
    var k = b * d / (b + d);         // -dx*/dt
    var buyerShare = d / (b + d);    // dp/dt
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
    // Net social surplus W(x) = integral of demand price minus supply price minus m.
    function W(x) { return k > 0 ? (Q0 / k - P.m) * x - x * x / (2 * k) : 0; }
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
      note: { de: "ε<sub>D</sub> = −0,5, ε<sub>S</sub> = 1,5, t = 2 Euro: Die Nachfrage reagiert schwächer auf den Preis als das Angebot. Die Zahlenbeispiele dienen der Veranschaulichung; die empirischen Beispiele stützen sich auf Studien.",
              en: "ε<sub>D</sub> = −0.5, ε<sub>S</sub> = 1.5, t = 2 euros: demand responds less to the price than supply. The numerical examples are for illustration; the empirical examples draw on studies." } },
    { id: "equal", set: { ed: 1, es: 1, t: 2, m: 0 },
      name: { de: "Gleich elastisch", en: "Equal elasticities" },
      note: { de: "ε<sub>D</sub> = −1, ε<sub>S</sub> = 1: Beide Marktseiten reagieren gleich stark und tragen je die Hälfte.",
              en: "ε<sub>D</sub> = −1, ε<sub>S</sub> = 1: both sides of the market respond equally and bear half each." } },
    { id: "inelD", set: { ed: 0.1, es: 1.5, t: 2, m: 0 },
      name: { de: "Sehr unelastische Nachfrage", en: "Very inelastic demand" },
      note: { de: "Die Konsumenten können kaum ausweichen und tragen fast die ganze Steuer. Die Menge sinkt kaum, die Zusatzlast ist klein.",
              en: "Consumers can hardly avoid the tax and bear almost all of it. Quantity barely falls, so the excess burden is small." } },
    { id: "inelS", set: { ed: 1, es: 0.1, t: 2, m: 0 },
      name: { de: "Sehr unelastisches Angebot", en: "Very inelastic supply" },
      note: { de: "Das Angebot ist fast fest, wie bei Boden. Die Produzenten tragen fast die ganze Steuer.",
              en: "Supply is almost fixed, as with land. Producers bear almost all of the tax." } },
    { id: "pigou", set: { ed: 0.5, es: 1.5, t: 0, m: 3 },
      name: { de: "Externer Schaden (Lenkungssteuer)", en: "External damage (corrective tax)" },
      note: { de: "Jede Einheit verursacht einen Schaden von 3 Euro bei Dritten. Erhöhen Sie t schrittweise bis 3 und darüber hinaus.",
              en: "Each unit causes damage of 3 euros to third parties. Raise t step by step to 3 and beyond." } },
    { id: "us_gas", group: "emp", set: { ed: 0.15, es: 0.35, t: 0.4, m: 0 },
      name: { de: "USA: Benzin, Aussetzung der Sales Tax 2000", en: "US: gasoline sales tax suspension 2000" },
      note: { de: "Indiana und Illinois setzten im Juli 2000 die Sales Tax auf Benzin aus. Doyle und Samphantharak (2008) finden, dass rund 70 % der Steuersenkung bei den Konsumenten ankamen; bei der Wiedereinführung in Indiana waren es 100 %. Sie verweisen auf Schätzungen der Nachfrageelastizität für Benzin zwischen −0,05 und −0,25; hier ε<sub>D</sub> = −0,15. ε<sub>S</sub> ist so gewählt, dass die Konsumenten 70 % tragen. t = 0,4 entspricht 4 % des Preises; bei voller Weitergabe hätten sich die Preise in Indiana um 4,0 % ändern müssen. Eine Steuersenkung wirkt im Modell spiegelbildlich.",
              en: "Indiana and Illinois suspended the sales tax on gasoline in July 2000. Doyle and Samphantharak (2008) find that about 70% of the tax cut reached consumers; when Indiana reinstated the tax, 100% was passed through. They point to estimates of the demand elasticity for gasoline between −0.05 and −0.25; here ε<sub>D</sub> = −0.15. ε<sub>S</sub> is set so that consumers bear 70%. t = 0.4 is 4% of the price; with full pass-through, prices in Indiana would have changed by 4.0%. In the model, a tax cut is the mirror image of a tax increase." } },
    { id: "us_cig", group: "emp", set: { ed: 0.4, es: 20, t: 2, m: 0 },
      name: { de: "USA: Zigarettensteuern der Bundesstaaten", en: "US: state cigarette taxes" },
      note: { de: "Evans, Ringel und Stech (1999) finden für die US-Bundesstaaten, dass Zigarettensteuern zu 100 % an die Konsumenten weitergegeben werden: Ein Dollar Steuer erhöhte den Preis um 1,01 Dollar (real 0,92 Dollar). Sie schätzen eine Nachfrageelastizität von −0,30 bis −0,50; hier ε<sub>D</sub> = −0,4. Volle Weitergabe bedeutet im Modell ε<sub>S</sub> → ∞; hier ε<sub>S</sub> = 20, das ergibt 98 %. Ein so elastisches Angebot ist innerhalb eines Bundesstaats plausibel, weil Anbieter in andere Staaten ausweichen können, auf Bundesebene weniger.",
              en: "Evans, Ringel and Stech (1999) find for US states that cigarette taxes are passed through 100% to consumers: a $1 tax raised the price by $1.01 ($0.92 in real terms). They estimate a demand elasticity of −0.30 to −0.50; here ε<sub>D</sub> = −0.4. Full pass-through means ε<sub>S</sub> → ∞ in the model; here ε<sub>S</sub> = 20, which gives 98%. Such elastic supply is plausible within a state, because suppliers can sell in other states, but less so at the federal level." } },
    { id: "de_fuel", group: "emp", set: { ed: 0.3, es: 1.4, t: 0.8, m: 0 },
      name: { de: "Deutschland: Tankrabatt 2026 (Diesel)", en: "Germany: fuel tax cut 2026 (diesel)" },
      note: { de: "Seit dem 1. Oktober 2026 ist die Energiesteuer auf Kraftstoffe gesenkt, mit Mehrwertsteuer um rund 17 Cent je Liter. Nach dem ifo-Tankrabatt-Tracker kamen bei Diesel im Oktober rund 14 der 17 Cent bei den Konsumenten an (82 %), bei Super E5 zuletzt die vollen 17 Cent. Die Elastizitäten sind so gewählt, dass die Konsumenten 82 % tragen; ihre Höhe ist nicht geschätzt. t = 0,8 entspricht etwa 17 Cent bei einem Literpreis von gut 2 Euro. Zur Diskussion: Liegt die unvollständige Weitergabe an einem elastischen Angebot oder an Marktmacht der Tankstellen?",
              en: "Since 1 October 2026, Germany has cut the energy tax on motor fuels, by about 17 cents per litre including VAT. According to the ifo fuel discount tracker, about 14 of the 17 cents reached diesel consumers in October (82%), and the full 17 cents reached buyers of E5 petrol in the latest week. The elasticities are set so that consumers bear 82%; their levels are not estimates. t = 0.8 corresponds to about 17 cents at a price of just over 2 euros per litre. For discussion: is incomplete pass-through due to elastic supply or to the market power of petrol stations?" } },
    { id: "bd_cig", group: "emp", set: { ed: 0.17, es: 3, t: 2, m: 0 },
      name: { de: "Bangladesch: günstige Zigaretten", en: "Bangladesh: low-price cigarettes" },
      note: { de: "ε<sub>D</sub> = −0,17 ist die geschätzte Gesamtelastizität des Konsums günstiger Zigaretten in Bangladesch (Shimul, Hussain &amp; Nargis 2024, ITC-Befragungen 2009–2015). Für das Angebot gibt es keine Schätzung; es ist hier elastisch angenommen (ε<sub>S</sub> = 3), wie in Simulationen, die volle Überwälzung unterstellen. Weil die Nachfrage so unelastisch ist, tragen die Konsumenten fast die ganze Steuer, und die Zusatzlast bleibt klein. In Bangladesch hängt der Steuersatz von der Preisstufe ab; bei teuren Marken lagen die Marktpreise über den behördlich empfohlenen Preisen, günstige Marken blieben relativ billig (Nargis et al. 2020). Das kann ein Modell mit einem einzigen Markt nicht abbilden.",
              en: "ε<sub>D</sub> = −0.17 is the estimated total elasticity of consumption of low-price cigarettes in Bangladesh (Shimul, Hussain &amp; Nargis 2024, ITC surveys 2009–2015). There is no estimate for supply; it is assumed elastic here (ε<sub>S</sub> = 3), as in simulations that assume full pass-through. Because demand is so inelastic, consumers bear almost the whole tax and the excess burden stays small. In Bangladesh the tax rate depends on the price tier; for high-price brands, market prices were above the government's recommended prices, while low-price brands stayed relatively cheap (Nargis et al. 2020). A model with a single market cannot capture this." } },
    { id: "za_ssb", group: "emp", set: { ed: 1, es: 2.1, t: 1, m: 0 },
      name: { de: "Südafrika: Zuckerabgabe auf Softdrinks", en: "South Africa: sugar levy on soft drinks" },
      note: { de: "Seit April 2018 erhebt Südafrika die Health Promotion Levy: 0,021 Rand je Gramm Zucker oberhalb von 4 g je 100 ml. Stacey et al. (2019) schätzen, dass bei zuckerreichen kohlensäurehaltigen Getränken rund 68 % der Abgabe an die Konsumenten weitergegeben wurden, bei Gebinden unter 400 ml etwa 100 %, bei größeren nur 51 bis 56 %. Die Elastizitäten sind so gewählt, dass die Konsumenten 68 % tragen; ihre Höhe ist nicht geschätzt, und t ist zur Veranschaulichung gesetzt. Frage: Welche Elastizitäten passen zu den kleinen Gebinden?",
              en: "Since April 2018, South Africa has levied the Health Promotion Levy: 0.021 rand per gram of sugar above 4 g per 100 ml. Stacey et al. (2019) estimate that about 68% of the levy on high-sugar carbonated drinks was passed on to consumers: about 100% for containers under 400 ml, but only 51 to 56% for larger ones. The elasticities are set so that consumers bear 68%; their levels are not estimates, and t is set for illustration. Question: which elasticities fit the small containers?" } }
  ];

  var T = {
    de: {
      back: "Zurück zur Lehre",
      title: "Steuerinzidenz und Zusatzlast",
      lead: "Der Staat erhebt eine Mengensteuer von t Euro je Einheit. Wer trägt die Steuerlast, wie viel Aufkommen entsteht, und wie groß ist die Zusatzlast? Ändern Sie die Elastizitäten, den Steuersatz und die statutorische Inzidenz. Mit einem externen Schaden m wird die Steuer zur Lenkungssteuer.",
      controls: "Annahmen", preset: "Fallbeispiele", results: "Ergebnis", custom: "Eigene Werte",
      group_illus: "Zahlenbeispiele", group_emp: "Empirische Beispiele",
      tasks_h: "Aufgaben", calc_h: "Rechenweg",
      tasks_intro: "Lösen Sie die Aufgaben mit dem Simulator. Laden Sie bei Bedarf die Startwerte und prüfen Sie Ihre Antwort.",
      ed_label: "Preiselastizität der Nachfrage ε<sub>D</sub>",
      es_label: "Preiselastizität des Angebots ε<sub>S</sub>",
      t_label: "Mengensteuer t (Euro je Einheit)",
      who_label: "Wer ist gesetzlich zur Zahlung verpflichtet (statutorische Inzidenz)?",
      who_consumers: "Konsumenten", who_producers: "Produzenten",
      m_label: "Externer Schaden m (Euro je Einheit)",
      m_hint: "Bei m = 0 gibt es keinen externen Effekt. Mit m > 0 schadet jede gehandelte Einheit Dritten, etwa durch Emissionen.",
      share_label: "der Steuerlast tragen die Konsumenten (dp/dt = {dp}). Der Konsumentenpreis steigt um {db}, der Produzentenpreis sinkt um {ds}.",
      share_label_nt: "Kein Handel: Die Verteilung der Steuerlast lässt sich nicht angeben.",
      rev_label: "Steueraufkommen t · x₁* (x₁* = {q}; ohne Steuer x₀* = {q0})",
      dwl_label: "Zusatzlast (Dreieck ABC), das sind {r} des Aufkommens",
      dwl_label_nt: "Zusatzlast: Die gesamte Konsumenten- und Produzentenrente geht verloren",
      gain_label: "Wohlfahrtsänderung durch die Steuer, einschließlich des vermiedenen externen Schadens",
      both_zero: "Wenn ε<sub>D</sub> und ε<sub>S</sub> beide 0 sind, ist die Verteilung der Steuerlast nicht bestimmt. Setzen Sie mindestens eine Elastizität ungleich 0.",
      explain_none: "Ohne Steuer liegt das Gleichgewicht in A: p₀* = q₀* = {p0}, x₀* = {q0}. Erhöhen Sie die Steuer t.",
      explain_inc: "Die Konsumenten tragen {sb}, die Produzenten {ss} der Steuerlast: Die unelastischere Marktseite trägt den größeren Teil. Wer gesetzlich zur Zahlung verpflichtet ist, spielt keine Rolle. Wechseln Sie oben die statutorische Inzidenz: x₁*, p₁* und q₁* bleiben gleich. Die Zusatzlast ABC (grau) entsteht, weil die Menge von x₀* auf x₁* sinkt. Sie steigt mit dem Quadrat des Steuersatzes: Bei doppeltem t vervierfacht sie sich.",
      explain_fixed: "Eine Marktseite reagiert nicht auf den Preis (Elastizität 0). Sie trägt die ganze Steuer, die Menge ändert sich nicht, und es entsteht keine Zusatzlast.",
      explain_fixed_m: "Eine Marktseite reagiert nicht auf den Preis (Elastizität 0). Die Steuer ändert die Menge nicht und kann den externen Schaden daher nicht verringern; sie bringt nur Aufkommen.",
      explain_notrade: "Die Steuer ist so hoch, dass kein Handel mehr stattfindet. Das Aufkommen ist null, und die gesamte Konsumenten- und Produzentenrente geht verloren.",
      explain_low: "Konsumenten und Produzenten berücksichtigen den Schaden m nicht. Ohne Steuer wird x₀* = {q0} gehandelt statt der sozial optimalen Menge x<sup>opt</sup> = {qs}. Bei t = {t} ist die Menge noch zu hoch; die graue Fläche ist der verbleibende Wohlfahrtsverlust. Setzen Sie t = m: Das ist die Pigou-Steuer.",
      explain_exact: "Pigou-Steuer: t entspricht dem externen Schaden. Konsumenten und Produzenten tragen jetzt die vollen sozialen Kosten, die Menge ist sozial optimal, und es bleibt kein Wohlfahrtsverlust. Die Steuer erhöht die Wohlfahrt um {g} und bringt dazu Aufkommen.",
      explain_high: "Die Steuer ist höher als der externe Schaden. Jetzt wird weniger gehandelt als sozial optimal, und es entsteht wieder ein Wohlfahrtsverlust (grau).",
      fig1: "Marktgleichgewicht mit Steuer",
      fig1_legend: "<b>D</b>: Nachfrage, <b>S</b>: Angebot; gestrichelt die um t verschobene Kurve der Marktseite, die die Steuer zahlt. <b>A</b>: Gleichgewicht ohne Steuer; <b>B</b> und <b>C</b>: Produzenten- und Konsumentenpreis mit Steuer. Blau: Steuerlast der Konsumenten, (p₁* − p₀*) · x₁*; orange: Steuerlast der Produzenten, (q₀* − q₁*) · x₁*; zusammen das Steueraufkommen t · x₁*. Grau: Zusatzlast ABC bzw. Wohlfahrtsverlust. Dunkelgrau gepunktet: soziale Grenzkosten S + m.",
      ax_x: "Menge x", ax_y: "Preis (Euro)",
      lD: "D", lS: "S", lDt: "D − t", lSt: "S + t", lSm: "S + m",
      pb: "p₁* = {v}", ps: "q₁* = {v}", qopt: "x",
      desc: "Diagramm: Menge auf der x-Achse, Preis auf der y-Achse. Ohne Steuer p₀* = {p0} und x₀* = {q0}. Mit Steuer Konsumentenpreis p₁* = {pb}, Produzentenpreis q₁* = {ps}, Menge x₁* = {q}.",
      calc_dp: "dp/dt = ε<sub>S</sub> / (ε<sub>S</sub> − ε<sub>D</sub>) = {es} / ({es} − ({ed})) = {dp}; dq/dt = ε<sub>D</sub> / (ε<sub>S</sub> − ε<sub>D</sub>) = {dq}",
      calc_prices: "p₁* = p₀* + dp/dt · t = {p0} + {dp} · {t} = {pb}; q₁* = p₁* − t = {pb} − {t} = {ps}",
      calc_rev: "Steueraufkommen = t · x₁* = {t} · {q} = {rev}",
      calc_dx: "dx*/dt = (x*/p) · ε<sub>D</sub> ε<sub>S</sub> / (ε<sub>S</sub> − ε<sub>D</sub>) = (100/10) · ({ed} · {es}) / ({es} − ({ed})) = {dxdt}",
      calc_dwl: "Zusatzlast ABC = −½ · dx*/dt · t² = −½ · ({dxdt}) · {t2}² = {dwl}",
      calc_loss: "Wohlfahrtsverlust = ½ · |t − m| · |x₁* − x<sup>opt</sup>| = ½ · {tm} · {dqs} = {loss}",
      q_share: "Welchen Anteil der Steuerlast tragen die Konsumenten (dp/dt in %)?",
      q_pigou: "Bei welcher Steuer t bleibt kein Wohlfahrtsverlust?",
      pp: "Prozentpunkte",
      model_h: "Das Modell",
      model_text: "<p>Die Konsumenten fragen D(p) nach, die Produzenten bieten S(q) an; p ist der Konsumentenpreis, q der Produzentenpreis. Mit einer Mengensteuer t gilt p = q + t, und das Gleichgewicht ist durch S(q) = D(q + t) bestimmt. Im Simulator sind beide Kurven Geraden durch das Gleichgewicht ohne Steuer A (p₀* = q₀* = 10 Euro, x₀* = 100) und haben dort die Elastizitäten ε<sub>D</sub> &lt; 0 und ε<sub>S</sub> &gt; 0. Die Inzidenz folgt aus</p><p class=\"formula\">dp/dt = ε<sub>S</sub> / (ε<sub>S</sub> − ε<sub>D</sub>) &nbsp;&nbsp; und &nbsp;&nbsp; dq/dt = ε<sub>D</sub> / (ε<sub>S</sub> − ε<sub>D</sub>)</p><p>Die unelastischere Marktseite trägt den größeren Teil der Steuerlast. Die Formeln sind dieselben, wenn die Produzenten gesetzlich zur Zahlung verpflichtet sind: Die ökonomische Inzidenz hängt nicht von der statutorischen Inzidenz ab. Die Zusatzlast ist das Dreieck ABC, EB = −½ · (dx*/dt) · t² mit dx*/dt = (x*/p) · ε<sub>D</sub> ε<sub>S</sub> / (ε<sub>S</sub> − ε<sub>D</sub>). Bei linearen Kurven ist dx*/dt konstant, die Formeln gelten hier also für jedes t exakt.</p><p>Mit einem externen Schaden m je Einheit liegen die sozialen Grenzkosten um m über der Angebotskurve. Ohne Eingriff wird mehr gehandelt als sozial optimal. Eine Steuer t = m (Pigou-Steuer) lässt Konsumenten und Produzenten die vollen Kosten tragen und führt zur optimalen Menge.</p><p>Annahmen wie in der Vorlesung: partielles Gleichgewicht und vollkommener Wettbewerb. Bei Marktmacht kann eine Steuer zu mehr als 100 % überwälzt werden (Overshifting), und Mengen- und Wertsteuer sind nicht mehr gleichwertig; das bildet der Simulator nicht ab.</p>",
      howto_h: "So nutzen Sie den Simulator",
      howto_text: "<ol><li>Wählen Sie unter „Annahmen“ ein Fallbeispiel oder stellen Sie die Werte selbst ein, mit dem Schieberegler oder durch Eingabe einer Zahl in das Feld daneben. Im Feld sind auch Werte außerhalb des Reglerbereichs möglich, etwa ε<sub>S</sub> = 20 für ein fast vollkommen elastisches Angebot.</li><li>Unter „Ergebnis“ sehen Sie sofort: den Anteil der Steuerlast, den die Konsumenten tragen, das Steueraufkommen und die Zusatzlast. Darunter folgen eine kurze Erklärung, der Rechenweg mit Ihren aktuellen Zahlen und das Diagramm.</li><li>Im Vorhersage-Modus schätzen Sie zuerst das Ergebnis: den Anteil der Steuerlast, den die Konsumenten tragen, oder bei einem externen Schaden die optimale Steuer. Das Ergebnis erscheint erst, wenn Sie auf „Auflösen“ klicken.</li><li>Die Aufgaben unter dem Simulator prüfen Ihre Antwort automatisch. „Startwerte laden“ stellt die Werte der Aufgabe ein; „Neue Zahlen“ erzeugt eine neue Variante derselben Aufgabe.</li><li>Mit „English“ neben dem Titel wechseln Sie die Sprache; Ihre Werte bleiben erhalten. Gespeichert wird nichts: Nach dem Neuladen beginnt der Simulator wieder mit dem Ausgangsfall.</li></ol>",
      refs_h: "Literatur"
    },
    en: {
      back: "Back to teaching",
      title: "Tax incidence and excess burden",
      lead: "The government levies an excise tax of t euros per unit. Who bears the burden of the tax, how much revenue does it raise, and how large is the excess burden? Change the elasticities, the tax and the statutory incidence. With an external damage m, the tax becomes a corrective tax.",
      controls: "Assumptions", preset: "Cases", results: "Result", custom: "Custom values",
      group_illus: "Numerical examples", group_emp: "Empirical examples",
      tasks_h: "Tasks", calc_h: "Calculation",
      tasks_intro: "Solve the tasks with the simulator. Load the starting values if needed and check your answer.",
      ed_label: "Price elasticity of demand ε<sub>D</sub>",
      es_label: "Price elasticity of supply ε<sub>S</sub>",
      t_label: "Excise tax t (euros per unit)",
      who_label: "Who is legally obliged to pay the tax (statutory incidence)?",
      who_consumers: "Consumers", who_producers: "Producers",
      m_label: "External damage m (euros per unit)",
      m_hint: "With m = 0 there is no externality. With m > 0, each unit traded harms third parties, for example through emissions.",
      share_label: "of the tax burden is borne by consumers (dp/dt = {dp}). The consumer price rises by {db}, the producer price falls by {ds}.",
      share_label_nt: "No trade: the split of the tax burden is not defined.",
      rev_label: "Tax revenue t · x₁* (x₁* = {q}; without tax x₀* = {q0})",
      dwl_label: "Excess burden (triangle ABC), which is {r} of revenue",
      dwl_label_nt: "Excess burden: all consumer and producer surplus is lost",
      gain_label: "Change in welfare from the tax, including the external damage avoided",
      both_zero: "If ε<sub>D</sub> and ε<sub>S</sub> are both 0, the split of the tax burden is not determined. Set at least one elasticity different from 0.",
      explain_none: "Without a tax the market is in equilibrium at A: p₀* = q₀* = {p0}, x₀* = {q0}. Raise the tax t.",
      explain_inc: "Consumers bear {sb} of the tax burden, producers {ss}: the less elastic side of the market bears the larger part. Who is legally obliged to pay does not matter. Switch the statutory incidence above: x₁*, p₁* and q₁* stay the same. The excess burden ABC (grey) arises because quantity falls from x₀* to x₁*. It rises with the square of the tax: doubling t quadruples it.",
      explain_fixed: "One side of the market does not respond to the price (elasticity 0). It bears the whole tax, quantity does not change, and there is no excess burden.",
      explain_fixed_m: "One side of the market does not respond to the price (elasticity 0). The tax does not change quantity and therefore cannot reduce the external damage; it only raises revenue.",
      explain_notrade: "The tax is so high that trade stops. Revenue is zero, and all consumer and producer surplus is lost.",
      explain_low: "Consumers and producers ignore the damage m. Without a tax, x₀* = {q0} is traded instead of the socially optimal quantity x<sup>opt</sup> = {qs}. At t = {t}, quantity is still too high; the grey area is the remaining welfare loss. Set t = m: this is the Pigouvian tax.",
      explain_exact: "Pigouvian tax: t equals the external damage. Consumers and producers now face the full social cost, quantity is socially optimal, and no welfare loss remains. The tax raises welfare by {g} and also raises revenue.",
      explain_high: "The tax exceeds the external damage. Now less is traded than is socially optimal, and a welfare loss (grey) appears again.",
      fig1: "Market equilibrium with a tax",
      fig1_legend: "<b>D</b>: demand, <b>S</b>: supply; dashed, the curve of the side of the market that pays the tax, shifted by t. <b>A</b>: equilibrium without tax; <b>B</b> and <b>C</b>: producer and consumer price with tax. Blue: tax burden of consumers, (p₁* − p₀*) · x₁*; orange: tax burden of producers, (q₀* − q₁*) · x₁*; together the tax revenue t · x₁*. Grey: excess burden ABC or welfare loss. Dark grey dotted: social marginal cost S + m.",
      ax_x: "Quantity x", ax_y: "Price (euros)",
      lD: "D", lS: "S", lDt: "D − t", lSt: "S + t", lSm: "S + m",
      pb: "p₁* = {v}", ps: "q₁* = {v}", qopt: "x",
      desc: "Chart: quantity on the x axis, price on the y axis. Without the tax p₀* = {p0} and x₀* = {q0}. With the tax, consumer price p₁* = {pb}, producer price q₁* = {ps}, quantity x₁* = {q}.",
      calc_dp: "dp/dt = ε<sub>S</sub> / (ε<sub>S</sub> − ε<sub>D</sub>) = {es} / ({es} − ({ed})) = {dp}; dq/dt = ε<sub>D</sub> / (ε<sub>S</sub> − ε<sub>D</sub>) = {dq}",
      calc_prices: "p₁* = p₀* + dp/dt · t = {p0} + {dp} · {t} = {pb}; q₁* = p₁* − t = {pb} − {t} = {ps}",
      calc_rev: "Tax revenue = t · x₁* = {t} · {q} = {rev}",
      calc_dx: "dx*/dt = (x*/p) · ε<sub>D</sub> ε<sub>S</sub> / (ε<sub>S</sub> − ε<sub>D</sub>) = (100/10) · ({ed} · {es}) / ({es} − ({ed})) = {dxdt}",
      calc_dwl: "Excess burden ABC = −½ · dx*/dt · t² = −½ · ({dxdt}) · {t2}² = {dwl}",
      calc_loss: "Welfare loss = ½ · |t − m| · |x₁* − x<sup>opt</sup>| = ½ · {tm} · {dqs} = {loss}",
      q_share: "What share of the tax burden do consumers bear (dp/dt in %)?",
      q_pigou: "At which tax t does no welfare loss remain?",
      pp: "percentage points",
      model_h: "The model",
      model_text: "<p>Consumers demand D(p) and producers supply S(q); p is the consumer price and q the producer price. With an excise tax t, p = q + t, and the equilibrium is given by S(q) = D(q + t). In the simulator both curves are straight lines through the equilibrium without tax A (p₀* = q₀* = 10 euros, x₀* = 100) and have the elasticities ε<sub>D</sub> &lt; 0 and ε<sub>S</sub> &gt; 0 there. Incidence follows from</p><p class=\"formula\">dp/dt = ε<sub>S</sub> / (ε<sub>S</sub> − ε<sub>D</sub>) &nbsp;&nbsp; and &nbsp;&nbsp; dq/dt = ε<sub>D</sub> / (ε<sub>S</sub> − ε<sub>D</sub>)</p><p>The less elastic side of the market bears the larger part of the tax burden. The formulas are the same if producers are legally obliged to pay: economic incidence does not depend on statutory incidence. The excess burden is the triangle ABC, EB = −½ · (dx*/dt) · t² with dx*/dt = (x*/p) · ε<sub>D</sub> ε<sub>S</sub> / (ε<sub>S</sub> − ε<sub>D</sub>). With straight lines dx*/dt is constant, so the formulas hold exactly for every t here.</p><p>With an external damage m per unit, social marginal cost lies m above the supply curve. Without intervention, more is traded than is socially optimal. A tax t = m (the Pigouvian tax) makes consumers and producers bear the full cost and leads to the optimal quantity.</p><p>Assumptions as in the lecture: partial equilibrium and perfect competition. With market power a tax can be passed on by more than 100% (overshifting), and excise and ad valorem taxes are no longer equivalent; the simulator does not show this.</p>",
      howto_h: "How to use the simulator",
      howto_text: "<ol><li>Choose a case under “Assumptions” or set the values yourself, with the slider or by typing a number into the box next to it. The box also accepts values beyond the slider's range, such as ε<sub>S</sub> = 20 for almost perfectly elastic supply.</li><li>Under “Result” you see straight away: the share of the tax burden borne by consumers, tax revenue and the excess burden. Below it are a short explanation, the calculation with your current numbers and the chart.</li><li>In prediction mode you first estimate the result: the share of the tax burden borne by consumers or, with an external damage, the optimal tax. The result appears only when you click “Reveal”.</li><li>The tasks below the simulator check your answer automatically. “Load starting values” sets the values for the task; “New numbers” creates a new version of the same task.</li><li>Switch the language with “Deutsch” next to the title; your values stay as they are. Nothing is saved: after reloading the page the simulator starts again from the baseline.</li></ol>",
      refs_h: "References"
    }
  };

  function refsHTML(lang) {
    var de = lang === "de";
    return '<ul class="notes">' +
    '<li>Fullerton, D., &amp; Metcalf, G. E. (2002). Tax incidence. In A. J. Auerbach &amp; M. Feldstein (Eds.), <em>Handbook of Public Economics</em>, Vol. 4, 1787&ndash;1872. <a href="https://doi.org/10.1016/S1573-4420(02)80005-2">doi:10.1016/S1573-4420(02)80005-2</a></li>' +
    '<li>Hines, J. R. (1999). Three Sides of Harberger Triangles. <em>Journal of Economic Perspectives</em>, 13(2), 167&ndash;188. <a href="https://doi.org/10.1257/jep.13.2.167">doi:10.1257/jep.13.2.167</a></li>' +
    '<li>Pigou, A. C. (1920). <em>The Economics of Welfare</em>. London: Macmillan.</li>' +
    '</ul><h3>' + (de ? "Quellen der empirischen Beispiele" : "Sources for the empirical examples") + '</h3><ul class="notes">' +
    '<li>Doyle, J. J., &amp; Samphantharak, K. (2008). $2.00 Gas! Studying the effects of a gas tax moratorium. <em>Journal of Public Economics</em>, 92(3&ndash;4), 869&ndash;884. <a href="https://doi.org/10.1016/j.jpubeco.2007.05.011">doi:10.1016/j.jpubeco.2007.05.011</a></li>' +
    '<li>Evans, W. N., Ringel, J. S., &amp; Stech, D. (1999). Tobacco Taxes and Public Policy to Discourage Smoking. <em>Tax Policy and the Economy</em>, 13, 1&ndash;55. <a href="https://doi.org/10.1086/tpe.13.20061866">doi:10.1086/tpe.13.20061866</a></li>' +
    '<li>ifo Institut (2026). <a href="https://www.ifo.de/en/fuel-discount-tracker">ifo Fuel Discount Tracker</a>; ' +
    '<a href="https://www.ifo.de/en/press-release/2026-10-22/fuel-discount-passed-germany-gasoline-only-partly-diesel">Fuel Discount Passed On in Germany for Gasoline, but Only Partly for Diesel</a>, ' + (de ? "Pressemitteilung vom 22. Oktober 2026." : "press release, 22 October 2026.") + '</li>' +
    '<li>Nargis, N., Hussain, A. K. M. G., Goodchild, M., Quah, A. C. K., &amp; Fong, G. T. (2020). Tobacco industry pricing undermines tobacco tax policy: A tale from Bangladesh. <em>Preventive Medicine</em>, 132, 105991. <a href="https://doi.org/10.1016/j.ypmed.2020.105991">doi:10.1016/j.ypmed.2020.105991</a></li>' +
    '<li>Shimul, S. N., Hussain, A. K. M. G., &amp; Nargis, N. (2024). Estimating own-price and cross-price elasticity of cigarette consumption by price tiers in Bangladesh. <em>Tobacco Control</em>, 33(Suppl 2), s44&ndash;s50. <a href="https://doi.org/10.1136/tc-2022-057679">doi:10.1136/tc-2022-057679</a></li>' +
    '<li>Stacey, N., Mudara, C., Ng, S. W., van Walbeek, C., Hofman, K., &amp; Edoka, I. (2019). Sugar-based beverage taxes and beverage prices: Evidence from South Africa\'s Health Promotion Levy. <em>Social Science &amp; Medicine</em>, 238, 112465. <a href="https://doi.org/10.1016/j.socscimed.2019.112465">doi:10.1016/j.socscimed.2019.112465</a></li>' +
    '</ul>';
  }

  /* ---------- Tasks ---------- */

  // Number formatting for task texts, independent of the page language at call time.
  function nn(x, L, d) {
    if (Math.abs(x) < 1e-9) x = 0;
    return new Intl.NumberFormat(L === "de" ? "de-DE" : "en-US", { maximumFractionDigits: d === undefined ? 2 : d })
      .format(x).replace("-", "−");
  }
  function both(f) { return { de: f("de"), en: f("en") }; }
  // English amount with the right noun: "1 euro", "1.50 euros".
  function eu(x, L, d) { var t = nn(x, L, d); return t + (t === "1" ? " euro" : " euros"); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function elas(v, L) { return "ε<sub>D</sub> = " + nn(-v.ed, L) + ", ε<sub>S</sub> = " + nn(v.es, L); }
  // Grids for new numbers: values that keep answers readable and trade positive.
  var ED = [0.25, 0.5, 1, 2], ES = [0.5, 1, 1.5, 2, 3];
  var LAFFER = [[1, 2], [2, 1], [2, 2], [1.5, 3], [3, 1.5], [1, 1], [2, 3], [1, 3]];

  var TASKS = [
    { type: "number", v0: { ed: 0.5, es: 1.5, t: 2 },
      draw: function () { return { ed: pick(ED), es: pick(ES), t: pick([1, 2, 3, 4]) }; },
      setup: function (v) { return { ed: v.ed, es: v.es, t: v.t, m: 0 }; },
      answer: function (v) { return v.es / (v.es + v.ed) * v.t; }, tol: 0.01,
      unit: { de: "Euro", en: "euros" },
      text: function (v) { return both(function (L) { return L === "de" ?
        "Rechnen Sie zuerst ohne Simulator: " + elas(v, L) + ", t = " + nn(v.t, L) + " Euro. Um wie viel Euro <b>steigt der Konsumentenpreis</b>? Prüfen Sie Ihr Ergebnis danach im Simulator." :
        "Calculate first without the simulator: " + elas(v, L) + ", t = " + eu(v.t, L) + ". By how many euros does the <b>consumer price rise</b>? Then check your result in the simulator."; }); },
      hint: { de: "dp/dt = ε<sub>S</sub> / (ε<sub>S</sub> − ε<sub>D</sub>); die Preisänderung ist dp/dt · t.",
              en: "dp/dt = ε<sub>S</sub> / (ε<sub>S</sub> − ε<sub>D</sub>); the price change is dp/dt · t." },
      ok: function (v) {
        var s = v.es / (v.es + v.ed);
        return both(function (L) {
          var head = "dp/dt = " + nn(v.es, L) + " / (" + nn(v.es, L) + " − (" + nn(-v.ed, L) + ")) = " + nn(s, L, 3);
          return L === "de" ?
            head + ", also steigt p um " + nn(s, L, 3) + " · " + nn(v.t, L) + " = " + nn(s * v.t, L) + " Euro, und q sinkt um " + nn((1 - s) * v.t, L) + " Euro." :
            head + ", so p rises by " + nn(s, L, 3) + " · " + nn(v.t, L) + " = " + eu(s * v.t, L) + ", and q falls by " + eu((1 - s) * v.t, L) + ".";
        });
      } },
    { type: "state", v0: { x: 80 },
      draw: function () { return { x: pick([60, 70, 75, 80, 90]) }; },
      text: function (v) { return both(function (L) { return L === "de" ?
        "Wählen Sie ε<sub>D</sub> und ε<sub>S</sub> so, dass die <b>Produzenten " + v.x + " %</b> der Steuerlast tragen, also dq/dt = " + nn(-v.x / 100, L) + " (t &gt; 0, m = 0)." :
        "Choose ε<sub>D</sub> and ε<sub>S</sub> so that <b>producers bear " + v.x + "%</b> of the tax burden, i.e. dq/dt = " + nn(-v.x / 100, L) + " (t &gt; 0, m = 0)."; }); },
      check: function (S, P, v) { return S.valid && !S.noTrade && P.t > 0 && P.m === 0 && Math.abs(1 - S.buyerShare - v.x / 100) <= 0.005; },
      hint: function (v) { var r = v.x / (100 - v.x); return both(function (L) { return L === "de" ?
        "dq/dt = ε<sub>D</sub> / (ε<sub>S</sub> − ε<sub>D</sub>). Die Nachfrage muss dem Betrag nach " + nn(r, L) + "-mal so elastisch sein wie das Angebot." :
        "dq/dt = ε<sub>D</sub> / (ε<sub>S</sub> − ε<sub>D</sub>). Demand must be " + nn(r, L) + " times as elastic as supply in absolute terms."; }); },
      ok: function (v) { var r = v.x / (100 - v.x); return both(function (L) { return L === "de" ?
        "|ε<sub>D</sub>| = " + nn(r, L) + " · ε<sub>S</sub>: Die Produzenten sind die unelastischere Marktseite und tragen " + v.x + " %." :
        "|ε<sub>D</sub>| = " + nn(r, L) + " · ε<sub>S</sub>: producers are the less elastic side of the market and bear " + v.x + "%."; }); } },
    { type: "number", v0: { ed: 0.5, es: 1.5, t: 2 },
      draw: function () { return { ed: pick(ED), es: pick(ES), t: pick([1, 2]) }; },
      setup: function (v) { return { ed: v.ed, es: v.es, t: v.t, m: 0 }; },
      answer: 4, tol: 0.05,
      text: function (v) { return both(function (L) { return L === "de" ?
        elas(v, L) + ": Verdoppeln Sie t von " + nn(v.t, L) + " auf " + nn(2 * v.t, L) + ". Um welchen <b>Faktor</b> steigt die Zusatzlast?" :
        elas(v, L) + ": double t from " + nn(v.t, L) + " to " + nn(2 * v.t, L) + ". By what <b>factor</b> does the excess burden rise?"; }); },
      hint: { de: "Lesen Sie die Zusatzlast vor und nach dem Verdoppeln ab und teilen Sie.",
              en: "Read off the excess burden before and after doubling and divide." },
      ok: { de: "Faktor 4, denn EB = −½ · dx*/dt · t²: Die Zusatzlast steigt mit dem Quadrat des Steuersatzes, unabhängig von den Elastizitäten.",
            en: "A factor of 4, because EB = −½ · dx*/dt · t²: the excess burden rises with the square of the tax, whatever the elasticities." } },
    { type: "number", v0: { ed: 0.5, es: 1.5, t: 2 },
      draw: function () { return { ed: pick(ED), es: pick(ES), t: pick([1, 2, 3, 4]) }; },
      setup: function (v) { return { ed: v.ed, es: v.es, t: v.t, m: 0 }; },
      answer: 0, tol: 0.005,
      unit: { de: "Euro", en: "euros" },
      text: function (v) { return both(function (L) { return L === "de" ?
        elas(v, L) + ", t = " + nn(v.t, L) + " Euro: Wechseln Sie die statutorische Inzidenz von den Konsumenten zu den Produzenten. Um wie viel Euro ändert sich der <b>Konsumentenpreis p₁*</b>?" :
        elas(v, L) + ", t = " + eu(v.t, L) + ": switch the statutory incidence from consumers to producers. By how many euros does the <b>consumer price p₁*</b> change?"; }); },
      hint: { de: "Vergleichen Sie p₁* im Diagramm vor und nach dem Wechsel.",
              en: "Compare p₁* in the chart before and after the switch." },
      ok: { de: "0 Euro. Statt der Nachfragekurve verschiebt sich die Angebotskurve, aber x₁*, p₁* und q₁* bleiben gleich: Die ökonomische Inzidenz hängt nicht davon ab, wer gesetzlich zahlt.",
            en: "0 euros. The supply curve shifts instead of the demand curve, but x₁*, p₁* and q₁* stay the same: economic incidence does not depend on who is legally obliged to pay." } },
    { type: "state",
      text: { de: "Wählen Sie Werte, bei denen trotz einer Steuer t &gt; 0 <b>keine Zusatzlast</b> entsteht (m = 0).",
              en: "Choose values at which a tax t &gt; 0 causes <b>no excess burden</b> (m = 0)." },
      check: function (S, P) { return S.valid && !S.noTrade && P.t > 0 && P.m === 0 && S.k === 0; },
      hint: { de: "Die Zusatzlast entsteht durch die Ausweichreaktion, also weil die Menge sinkt. Wann sinkt sie nicht?",
              en: "The excess burden comes from the behavioral response, i.e. because quantity falls. When does it not fall?" },
      ok: { de: "Ist eine Marktseite vollkommen unelastisch, etwa das Angebot, ändert sich die Menge nicht, und es gibt keine Zusatzlast. Diese Seite trägt die ganze Steuer.",
            en: "If one side of the market is perfectly inelastic, for example supply, quantity does not change and there is no excess burden. That side bears the whole tax." } },
    { type: "number", v0: { ed: 1, es: 2 },
      draw: function () { var p = pick(LAFFER); return { ed: p[0], es: p[1] }; },
      setup: function (v) { return { ed: v.ed, es: v.es, t: 2, m: 0 }; },
      // Revenue t (x0* - k t) peaks at t* = x0* / (2k) with k = 10 |ε_D| ε_S / (|ε_D| + ε_S).
      answer: function (v) { return 5 * (1 / v.ed + 1 / v.es); }, tol: 0.1,
      unit: { de: "Euro je Einheit", en: "euros per unit" },
      text: function (v) { return both(function (L) { return L === "de" ?
        elas(v, L) + ": Bei welcher Steuer t ist das <b>Steueraufkommen am größten</b>?" :
        elas(v, L) + ": at which tax t is <b>tax revenue highest</b>?"; }); },
      hint: { de: "Probieren Sie verschiedene t und beobachten Sie das Aufkommen t · x₁*. Ein höheres t bringt mehr je Einheit, aber x₁* sinkt.",
              en: "Try different values of t and watch revenue t · x₁*. A higher t raises more per unit, but x₁* falls." },
      ok: function (v) { var ts = 5 * (1 / v.ed + 1 / v.es); return both(function (L) { return L === "de" ?
        "t = " + nn(ts, L) + " Euro. Darüber sinkt das Aufkommen wieder (Laffer-Kurve), während die Zusatzlast weiter steigt." :
        "t = " + eu(ts, L) + ". Beyond that, revenue falls again (the Laffer curve), while the excess burden keeps rising."; }); } },
    { type: "state", v0: { ed: 0.5, es: 1.5, m: 3 },
      draw: function () { return { ed: pick(ED), es: pick(ES), m: pick([1, 2, 3, 4, 5]) }; },
      setup: function (v) { return { ed: v.ed, es: v.es, t: 0, m: v.m }; },
      text: function (v) { return both(function (L) { return L === "de" ?
        "Externer Schaden: Laden Sie die Startwerte (m = " + nn(v.m, L) + ") und wählen Sie t so, dass <b>kein Wohlfahrtsverlust</b> bleibt." :
        "External damage: load the starting values (m = " + nn(v.m, L) + ") and choose t so that <b>no welfare loss</b> remains."; }); },
      check: function (S, P) { return S.valid && P.m > 0 && S.k > 0 && Math.abs(P.t - P.m) < 0.05; },
      hint: { de: "Der Markt soll die sozialen Grenzkosten S + m berücksichtigen. Wie hoch muss die Steuer dafür sein?",
              en: "The market should account for social marginal cost S + m. How high must the tax be for that?" },
      ok: { de: "Die Pigou-Steuer t = m. Konsumenten und Produzenten tragen jetzt die vollen sozialen Kosten, und die Menge ist sozial optimal.",
            en: "The Pigouvian tax t = m. Consumers and producers now face the full social cost, and quantity is socially optimal." } }
  ];

  /* ---------- State and DOM ---------- */

  var root = document.getElementById("ti-tool");
  if (!root) return;
  var PARAMS = ["ed", "es", "t", "m"];
  var P = { who: "consumers" };
  Object.keys(BASE).forEach(function (k) { P[k] = BASE[k]; });
  var lang = "de";

  function qs(id) { return document.getElementById(id); }
  function fmt(x, d) {
    if (Math.abs(x) < 0.5 * Math.pow(10, -d)) x = 0;
    return new Intl.NumberFormat(lang === "de" ? "de-DE" : "en-US",
      { minimumFractionDigits: d, maximumFractionDigits: d }).format(x).replace("-", "−");
  }
  function fmtPct(x, d) { return fmt(100 * x, d) + (lang === "de" ? " %" : "%"); }
  function eur(x) { return lang === "de" ? fmt(x, 2) + " €" : "€" + fmt(x, 2); }
  function eurSigned(x) { var s = x > 0.005 ? "+" : (x < -0.005 ? "−" : ""); return s + eur(Math.abs(x)); }
  function fill(s, map) { Object.keys(map).forEach(function (k) { s = s.split("{" + k + "}").join(map[k]); }); return s; }
  // The demand elasticity is entered with its sign (≤ 0) and stored as |ε_D|.
  function shown(k) { return k === "ed" ? (P.ed === 0 ? 0 : -P.ed) : P[k]; }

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
      if (key === "refs_text") el.innerHTML = refsHTML(lang);
      else if (dict[key] !== undefined) el.innerHTML = dict[key];
    });
    root.querySelectorAll(".lang-toggle button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-lang") === lang ? "true" : "false");
    });
    var sel = qs("preset"), cur = sel.value || "base";
    sel.innerHTML = "";
    var groups = { illus: document.createElement("optgroup"), emp: document.createElement("optgroup") };
    groups.illus.label = dict.group_illus; groups.emp.label = dict.group_emp;
    PRESETS.forEach(function (pr) {
      var o = document.createElement("option");
      o.value = pr.id; o.textContent = pr.name[lang]; groups[pr.group || "illus"].appendChild(o);
    });
    sel.appendChild(groups.illus); sel.appendChild(groups.emp);
    var custom = document.createElement("option");
    custom.value = "custom"; custom.textContent = dict.custom;
    sel.appendChild(custom);
    sel.value = cur;
    if (learn) learn.relabel();
    document.title = (lang === "de" ? "Steuerinzidenz und Zusatzlast: Simulator" : "Tax incidence and excess burden simulator") + " | Christoph Kronenberg";
    updatePresetNote();
    render();
  }

  function updatePresetNote() {
    var id = qs("preset").value;
    var pr = PRESETS.filter(function (x) { return x.id === id; })[0];
    qs("preset-note").innerHTML = pr ? pr.note[lang] : "";
  }

  function syncInputs() {
    PARAMS.forEach(function (k) {
      qs(k + "-range").value = shown(k);
      qs(k + "-num").value = shown(k);
    });
    root.querySelectorAll('input[name="who"]').forEach(function (r) { r.checked = r.value === P.who; });
  }

  function bindInputs() {
    PARAMS.forEach(function (k) {
      ["range", "num"].forEach(function (kind) {
        var el = qs(k + "-" + kind);
        el.addEventListener("input", function () {
          var v = parseFloat(el.value);
          if (!isFinite(v)) return;
          v = Math.min(Math.max(v, parseFloat(el.min)), parseFloat(el.max));
          P[k] = k === "ed" ? Math.abs(v) : v;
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

    // Tax revenue t · x1*, split at p0* into the consumers' and the producers' burden.
    if (P.t > 0 && S.q > 0) {
      polygon([[0, P0], [S.q, P0], [S.q, S.pb], [0, S.pb]], "rev-buyers");
      polygon([[0, S.ps], [S.q, S.ps], [S.q, P0], [0, P0]], "rev-sellers");
    }

    // Welfare loss relative to the social optimum: between demand and social marginal cost from x1* to x_opt.
    if (S.k > 0 && Math.abs(S.q - S.qOpt) > 1e-6) {
      var qa = S.q, qb = S.qOpt;
      polygon([[qa, demandP(qa)], [qa, supplyP(qa, P.m)], [qb, supplyP(qb, P.m)], [qb, demandP(qb)]], "loss");
    }

    curve("D", 0, "demand");
    curve("S", 0, "supply");
    if (P.m > 0) curve("S", P.m, "smc");
    if (P.t > 0) {
      if (P.who === "producers") curve("S", P.t, "supply shifted");
      else curve("D", P.t, "demand shifted");
    }

    // Price lines for p1* and q1*.
    if (P.t > 0 && S.q > 0) {
      g.appendChild(el("line", { x1: sx(0), x2: sx(S.q), y1: sy(S.pb), y2: sy(S.pb), "class": "price-line" }));
      g.appendChild(el("line", { x1: sx(0), x2: sx(S.q), y1: sy(S.ps), y2: sy(S.ps), "class": "price-line" }));
      g.appendChild(el("line", { x1: sx(S.q), x2: sx(S.q), y1: sy(S.pb), y2: sy(0), "class": "price-line" }));
    }
    svg.appendChild(g);

    var labels = el("g", { "class": "labels" });
    // Label position per curve: x where the label sits and the side of the line it goes on.
    // Each side is chosen so that the line moves away from its label.
    function curveLabel(kind, shift, text, cls, x0, right, below) {
      var vertical = kind === "D" ? S.b === 0 : S.d === 0;
      var x, y;
      if (vertical) { x = Q0; y = kind === "D" ? 1 : ymax - 1; right = true; below = false; }
      else {
        x = x0;
        var f = kind === "D" ? demandP : supplyP;
        y = f(x, shift);
        // Keep the label inside the plot: move along the curve if it leaves the frame.
        for (var i = 0; i < 60 && (y < 0.8 || y > ymax - 0.8); i++) { x -= 2; y = f(x, shift); }
      }
      labels.appendChild(el("text", { x: sx(x) + (right ? 6 : -6), y: sy(y) + (below ? 17 : -7), "text-anchor": right ? "start" : "end", "class": "curve-label " + cls }, text));
    }
    curveLabel("D", 0, dict.lD, "demand", 128, true, false);
    curveLabel("S", 0, dict.lS, "supply", 128, true, true);
    if (P.t > 0) {
      if (P.who === "producers") curveLabel("S", P.t, dict.lSt, "supply", 108, true, true);
      else curveLabel("D", P.t, dict.lDt, "demand", 114, false, true);
    }
    if (P.m > 0) curveLabel("S", P.m, dict.lSm, "smc", 128, false, false);

    function point(x, y, name, dx, dy, anchor) {
      labels.appendChild(el("circle", { cx: sx(x), cy: sy(y), r: 4.5, "class": "pt ref" }));
      labels.appendChild(el("text", { x: sx(x) + dx, y: sy(y) + dy, "text-anchor": anchor || "start", "class": "pt-label" }, name));
    }
    point(Q0, P0, "A", 9, 5);
    if (P.t > 0 && S.q > 0) {
      point(S.q, S.ps, "B", -7, 15, "end");
      point(S.q, S.pb, "C", -7, -7, "end");
      labels.appendChild(el("text", { x: box.l + 6, y: sy(S.pb) - 5, "class": "note-label" }, fill(dict.pb, { v: eur(S.pb) })));
      labels.appendChild(el("text", { x: box.l + 6, y: sy(S.ps) + 14, "class": "note-label" }, fill(dict.ps, { v: eur(S.ps) })));
    }
    if (P.m > 0 && S.k > 0) {
      labels.appendChild(el("line", { x1: sx(S.qOpt), x2: sx(S.qOpt), y1: sy(0), y2: sy(0) + 6, "class": "axis" }));
      var lab = el("text", { x: sx(S.qOpt), y: box.b - 6, "text-anchor": "middle", "class": "note-label strong" }, dict.qopt);
      var sup = el("tspan", { "baseline-shift": "super", "font-size": "75%" }, "opt");
      lab.appendChild(sup);
      labels.appendChild(lab);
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
      warn.innerHTML = dict.both_zero; warn.hidden = false;
      ["kpi-share", "kpi-rev", "kpi-dwl"].forEach(function (id) { qs(id).textContent = "–"; });
      ["kpi-share-label", "kpi-rev-label", "kpi-dwl-label"].forEach(function (id) { qs(id).textContent = ""; });
      ex.hidden = true;
      clearSvg(qs("market-plot"));
      renderCalc(S);
      if (learn) learn.update(S, P, stateKey());
      return;
    }
    warn.hidden = true;

    if (S.noTrade) {
      qs("kpi-share").textContent = "–";
      qs("kpi-share-label").textContent = dict.share_label_nt;
    } else {
      qs("kpi-share").textContent = fmtPct(S.buyerShare, 1);
      qs("kpi-share-label").textContent = fill(dict.share_label, { dp: fmt(S.buyerShare, 2), db: eur(S.pb - P0), ds: eur(P0 - S.ps) });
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
    renderCalc(S);
    if (learn) learn.update(S, P, stateKey());
  }

  function stateKey() { return [P.ed, P.es, P.t, P.m, P.who].join("|"); }

  /* ---------- Learning features ---------- */

  function applyValues(v) {
    Object.keys(v).forEach(function (k) { P[k] = v[k]; });
    syncInputs();
    qs("preset").value = "custom";
    updatePresetNote();
    render();
  }

  function question(S) {
    var dict = T[lang];
    if (!S.valid || S.noTrade) return null;
    if (P.m > 0 && S.k > 0) {
      return { text: { de: T.de.q_pigou, en: T.en.q_pigou }, min: 0, max: 10, step: 0.1, start: 0,
               unit: { de: "€", en: "€" }, answer: P.m, tol: 0.1,
               show: function (v) { return eur(v); }, gap: function (d) { return eur(d); } };
    }
    if (P.t <= 0) return null;
    return { text: { de: T.de.q_share, en: T.en.q_share }, min: 0, max: 100, step: 1, start: 50,
             unit: { de: "%", en: "%" }, answer: 100 * S.buyerShare, tol: 5,
             show: function (v) { return fmtPct(v / 100, 1); },
             gap: function (d) { return fmt(d, 1) + " " + dict.pp; } };
  }

  function renderCalc(S) {
    var box = qs("calc"), dict = T[lang];
    if (!S.valid || S.noTrade || P.t <= 0) { box.hidden = true; return; }
    box.hidden = false;
    var map = {
      es: fmt(P.es, 2), ed: fmt(-P.ed, 2), dp: fmt(S.buyerShare, 2), dq: fmt(S.buyerShare - 1, 2),
      p0: eur(P0), t: eur(P.t), t2: fmt(P.t, 2), pb: eur(S.pb), ps: eur(S.ps), q: fmt(S.q, 2), rev: eur(S.rev),
      dxdt: fmt(-S.k, 2), dwl: eur(S.loss),
      tm: eur(Math.abs(P.t - P.m)), dqs: fmt(Math.abs(S.q - S.qOpt), 2), loss: eur(S.loss)
    };
    var lines = [dict.calc_dp, dict.calc_prices, dict.calc_rev, dict.calc_dx, P.m > 0 ? dict.calc_loss : dict.calc_dwl];
    qs("calc-lines").innerHTML = lines.map(function (l) { return "<p>" + fill(l, map) + "</p>"; }).join("");
  }

  var learn = null;

  /* ---------- Start ---------- */
  lang = initLang();
  syncInputs();
  bindInputs();
  learn = window.ToolLearn ? window.ToolLearn({
    prefix: "ti", lang: function () { return lang; },
    body: qs("ti-body"), bar: qs("ti-bar"), box: qs("ti-box"), taskList: qs("ti-tasks"),
    question: question, tasks: TASKS, apply: applyValues, rerender: function () { render(); },
    state: function () { return { S: solve(P), P: P }; }
  }) : null;
  qs("preset").value = "base";
  applyLang();
})();
