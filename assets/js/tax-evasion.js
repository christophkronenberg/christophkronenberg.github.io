/* Allingham-Sandmo model of income tax evasion with a Yitzhaki penalty.
   Utility U(x) = ((x - c)^(1 - rho) - 1) / (1 - rho), ln(x - c) for rho = 1. */
(function () {
  "use strict";

  /* ---------- Model ---------- */

  function solve(P) {
    var base = (1 - P.t) * P.Y; // income after tax if honest
    if (base <= P.c) return { valid: false };
    var threshold = 1 / (1 + P.theta);
    var E;
    if (P.p >= threshold) {
      E = 0;
    } else {
      var k = Math.pow(P.p * P.theta / (1 - P.p), 1 / P.rho);
      var denom = P.t * (P.theta + k);
      E = denom > 0 ? (base - P.c) * (1 - k) / denom : P.Y;
      E = Math.min(Math.max(E, 0), P.Y);
    }
    var yn = base + P.t * E;
    var yc = base - P.theta * P.t * E;
    var honestRev = P.t * P.Y;
    var expRev = P.t * (P.Y - E) + P.p * (1 + P.theta) * P.t * E;
    return {
      valid: true, E: E, share: E / P.Y, yn: yn, yc: yc, base: base,
      threshold: threshold, revRatio: expRev / honestRev,
      bx: P.Y, by: base - P.theta * P.t * P.Y
    };
  }

  function U(x, P) {
    var z = x - P.c;
    if (z <= 0) return -Infinity;
    return Math.abs(P.rho - 1) < 1e-9 ? Math.log(z) : (Math.pow(z, 1 - P.rho) - 1) / (1 - P.rho);
  }

  function Uinv(u, P) {
    if (Math.abs(P.rho - 1) < 1e-9) return P.c + Math.exp(u);
    var b = 1 + (1 - P.rho) * u;
    if (b <= 0) return NaN;
    return P.c + Math.pow(b, 1 / (1 - P.rho));
  }

  /* ---------- Data ---------- */

  var LECTURE = { p: 0.35, theta: 1, t: 0.3, Y: 10, rho: 1, c: 2 };

  var PRESETS = [
    { id: "lecture", set: LECTURE,
      name: { de: "Beispiel aus der Vorlesung", en: "Lecture example" },
      note: { de: "p = 0,35, θ = 1, t = 0,3, Y = 10, ρ = 1 und Existenzminimum c = 2 (unter „Für Fortgeschrittene“): das Zahlenbeispiel aus Vorlesung 4 der Finanzwissenschaftlichen Steuerlehre mit U = ln(Y − 2). Die Person verschweigt 50 % ihres Einkommens. Mit c = 0 wären es 70 %.",
              en: "p = 0.35, θ = 1, t = 0.3, Y = 10, ρ = 1 and subsistence level c = 2 (under “Advanced”): the worked example from lecture 4 of my public economics course, with U = ln(Y − 2). The person conceals 50% of their income. With c = 0 it would be 70%." } },
    { id: "de", set: { p: 0.016, theta: 0.18 },
      name: { de: "Deutschland", en: "Germany" },
      note: { de: "p = 1,6 %: Prüfungsquote der Betriebsprüfung 2024 (Kleinstbetriebe 0,7 %). θ = 0,18: Hinterziehungszinsen von 0,5 % pro Monat bei Entdeckung nach drei Jahren. Geld- oder Freiheitsstrafe kommt hinzu, θ ist also eine Untergrenze.",
              en: "p = 1.6%: share of businesses audited in 2024 (micro businesses 0.7%). θ = 0.18: interest on evaded tax of 0.5% per month, if detected after three years. A criminal fine or prison sentence comes on top, so θ is a lower bound." } },
    { id: "us", set: { p: 0.0036, theta: 0.75 },
      name: { de: "USA", en: "United States" },
      note: { de: "p = 0,36 %: Anteil der geprüften Einkommensteuererklärungen der Steuerjahre 2015–2023. θ = 0,75: Strafe bei Betrug (bei Fahrlässigkeit 0,2).",
              en: "p = 0.36%: share of individual returns for tax years 2015–2023 that were examined. θ = 0.75: civil fraud penalty (0.2 for negligence)." } },
    { id: "in", set: { p: 0.0025, theta: 2 },
      name: { de: "Indien", en: "India" },
      note: { de: "p = 0,25 %: Anteil der Erklärungen, die 2018/19 für eine eingehende Prüfung (scrutiny) ausgewählt wurden. θ = 2: Strafe bei bewusst falschen Angaben (bei bloßer Unterdeklaration 0,5).",
              en: "p = 0.25%: share of returns selected for scrutiny in assessment year 2018-19. θ = 2: penalty for misreporting income (0.5 for under-reporting)." } },
    { id: "bd", set: { p: 0.025, theta: 0.45 },
      name: { de: "Bangladesch", en: "Bangladesh" },
      note: { de: "p ≈ 2,5 %: für das Steuerjahr 2023/24 wurden 0,5 % der Erklärungen zufällig und weitere 72.341 risikobasiert zur Prüfung ausgewählt, bei 3 bis 4 Millionen Erklärungen also 2 bis 3 %. θ = 0,45: 15 % plus 10 % je Jahr bis zur Entdeckung, hier drei Jahre.",
              en: "p ≈ 2.5%: for tax year 2023-24, 0.5% of returns were drawn at random and a further 72,341 were selected by risk, which is 2 to 3% of the 3 to 4 million returns filed. θ = 0.45: 15% plus 10% for each year until detection, here three years." } },
    { id: "pk", set: { p: 0.023, theta: 1 },
      name: { de: "Pakistan", en: "Pakistan" },
      note: { de: "p = 2,3 %: Anteil der Fälle, die 2019 per Losverfahren zur Prüfung ausgewählt wurden. θ = 1: Strafe in Höhe der hinterzogenen Steuer.",
              en: "p = 2.3%: share of cases selected for audit by ballot in 2019. θ = 1: penalty equal to the tax sought to be evaded." } }
  ];


  var T = {
    de: {
      back: "Zurück zur Lehre",
      title: "Steuerhinterziehung: das Allingham-Sandmo-Modell",
      lead: "Eine Person mit Einkommen Y entscheidet, wie viel sie dem Finanzamt verschweigt. Wird sie nicht entdeckt, spart sie die Steuer auf das verschwiegene Einkommen. Wird sie entdeckt (Wahrscheinlichkeit p), zahlt sie die Steuer nach und eine Strafe von &theta; je Euro hinterzogener Steuer. Ändern Sie die Werte und beobachten Sie, wie sich die optimale Hinterziehung verschiebt.",
      controls: "Annahmen", preset: "Werte aus Vorlesung oder Ländern", results: "Ergebnis",
      p_label: "Entdeckungswahrscheinlichkeit p",
      theta_label: "Strafsatz θ (je Euro hinterzogener Steuer)",
      t_label: "Steuersatz t", Y_label: "Einkommen Y", rho_label: "Risikoaversion ρ",
      advanced: "Für Fortgeschrittene: Existenzminimum c", c_label: "Existenzminimum c",
      c_hint: "Nutzen U(Y) = ((Y &minus; c)<sup>1&minus;&rho;</sup> &minus; 1)/(1 &minus; &rho;), bei &rho; = 1 also ln(Y &minus; c). Mit c = 0 ist die relative Risikoaversion konstant, und der hinterzogene Anteil hängt nicht von Y ab. Erst mit c &gt; 0 sinkt die relative Risikoaversion mit dem Einkommen.",
      kpi_share: "des Einkommens wird verschwiegen",
      kpi_rev: "erwartetes Steueraufkommen, in % des ehrlichen Aufkommens",
      cond_yes: "Hinterziehung lohnt sich, denn p liegt unter 1/(1 + θ)",
      cond_no: "Ehrlichkeit ist optimal, denn p liegt nicht unter 1/(1 + θ)",
      y_hint: "Bei c = 0 hängt der verschwiegene Anteil nicht von Y ab, weil die relative Risikoaversion konstant ist.",
      tasks_h: "Aufgaben", calc_h: "Rechenweg",
      tasks_intro: "Lösen Sie die Aufgaben mit dem Simulator. Laden Sie bei Bedarf die Startwerte und prüfen Sie Ihre Antwort.",
      calc_thr: "Schwelle: 1 / (1 + θ) = 1 / (1 + {theta}) = {thr}. Hier ist p = {p} {cmp} {thr}: {verdict}",
      verdict_yes: "Hinterziehung lohnt sich.", verdict_no: "Ehrlichkeit ist optimal, also E = 0.",
      calc_k: "k = (p · θ / (1 − p))<sup>1/ρ</sup> = ({p} · {theta} / {omp})<sup>1/{rho}</sup> = {k}",
      calc_e: "E = ((1 − t) · Y − c) · (1 − k) / (t · (θ + k)) = ({omt} · {Y} − {c}) · {omk} / ({t} · {thk}) = {E}",
      calc_clip: "Das ist mehr als das gesamte Einkommen; E wird auf Y = {Y} begrenzt.",
      calc_share: "Anteil = E / Y = {Ec} / {Y} = {share}",
      q_share: "Welchen Anteil ihres Einkommens verschweigt die Person?",
      pp: "Prozentpunkte",
      explain_none: "Die Person erklärt ihr gesamtes Einkommen. Schon der erste verschwiegene Euro lohnt sich nicht: Der erwartete Gewinn je Euro hinterzogener Steuer, 1 &minus; p, ist nicht größer als der erwartete Verlust p&theta;. Das Optimum liegt in A.",
      explain_inner: "Die Person verschweigt einen Teil ihres Einkommens. Im Optimum O berührt die Indifferenzkurve die Budgetgerade: Ein weiterer verschwiegener Euro brächte ohne Entdeckung genau so viel zusätzlichen Erwartungsnutzen, wie er bei Entdeckung kostet. Ändern Sie einen Wert und beobachten Sie, wie O wandert.",
      explain_full: "Bei diesen Werten verschweigt die Person (fast) alles. Tatsächlich zahlen die meisten Menschen ihre Steuern weitgehend: das <em>Rätsel der Steuerehrlichkeit</em> (Andreoni, Erard &amp; Feinstein 1998). Eine Erklärung: Wo Dritte das Einkommen melden, etwa der Arbeitgeber beim Lohn, liegt die Entdeckungswahrscheinlichkeit nahe 1, und es wird kaum hinterzogen (Kleven et al. 2011). Probieren Sie p nahe 1.",
      invalid: "Mit diesen Werten liegt das Nettoeinkommen schon bei ehrlicher Erklärung nicht über dem Existenzminimum c. Senken Sie c oder t.",
      fig1: "Einkommen mit und ohne Entdeckung",
      fig1_legend: "<b>A</b>: ehrlich, mit und ohne Entdeckung gleiches Einkommen (45&deg;-Linie). <b>B</b>: alles verschwiegen. Die Budgetgerade verbindet A und B. <b>O</b>: Optimum, wo die Indifferenzkurve die Budgetgerade berührt.",
      ax_x: "Einkommen, wenn nicht entdeckt",
      ax_y: "Einkommen, wenn entdeckt",
      line45: "45°-Linie", budget: "Budgetgerade", indiff: "Indifferenzkurve", subsist: "Existenzminimum c",
      desc1: "Diagramm: Einkommen ohne Entdeckung auf der x-Achse, bei Entdeckung auf der y-Achse. Ehrlich (A): {a}. Alles verschwiegen (B): {b}. Optimum (O): {o}.",
      model_h: "Das Modell",
      model_text: "<p>Die Person wählt das verschwiegene Einkommen E zwischen 0 und Y. Wird sie nicht entdeckt, hat sie Y<sub>n</sub> = (1 &minus; t)Y + tE; wird sie entdeckt, Y<sub>e</sub> = (1 &minus; t)Y &minus; &theta;tE. Sie maximiert ihren Erwartungsnutzen (1 &minus; p)&middot;U(Y<sub>n</sub>) + p&middot;U(Y<sub>e</sub>). Im inneren Optimum gilt</p><p class=\"formula\">(1 &minus; p)&middot;U&prime;(Y<sub>n</sub>) / [p&middot;U&prime;(Y<sub>e</sub>)] = &theta;</p><p>Links steht, was ihr ein zusätzlicher Euro ohne Entdeckung wert ist, gemessen in Euro bei Entdeckung. Rechts steht, was er sie bei Entdeckung kostet. Hinterzogen wird überhaupt nur, wenn p &lt; 1/(1 + &theta;): Der erwartete Gewinn je Euro hinterzogener Steuer, 1 &minus; p, muss den erwarteten Verlust p&theta; übersteigen.</p><p>Die Strafe bemisst sich an der hinterzogenen Steuer (Yitzhaki 1974), nicht am verschwiegenen Einkommen wie bei Allingham und Sandmo (1972). Deshalb sinkt die Hinterziehung, wenn der Steuersatz steigt. Der Nutzen hat konstante relative Risikoaversion &rho; oberhalb des Existenzminimums c; damit lässt sich das Optimum in geschlossener Form berechnen.</p><p>Die Länderwerte sind eine grobe Näherung. Eine Prüfquote ist nicht dasselbe wie eine Entdeckungswahrscheinlichkeit: Finanzämter wählen riskante Fälle gezielt aus, und nicht jede Prüfung findet jede Hinterziehung. Für die Risikoaversion ist &rho; = 1 ein üblicher Wert: Chetty (2006) schätzt im Mittel etwa 1 und zeigt, dass Werte über 2 schwer mit den Schätzungen zum Arbeitsangebot vereinbar sind.</p>",
      howto_h: "So nutzen Sie den Simulator",
      howto_text: "<ol><li>Wählen Sie unter „Annahmen“ das Beispiel aus der Vorlesung oder ein Land, oder stellen Sie die Werte selbst ein, mit dem Schieberegler oder durch Eingabe einer Zahl in das Feld daneben. Ein Land setzt nur p und &theta;; die übrigen Werte bleiben, wie sie sind. Das Existenzminimum c finden Sie unter „Für Fortgeschrittene“.</li><li>Unter „Ergebnis“ sehen Sie sofort drei Kennzahlen: den verschwiegenen Anteil des Einkommens, die Bedingung, unter der sich Hinterziehung lohnt, und das erwartete Steueraufkommen im Vergleich zu ehrlicher Erklärung. Darunter folgen eine kurze Erklärung, der Rechenweg mit Ihren aktuellen Zahlen und das Diagramm.</li><li>Im Vorhersage-Modus schätzen Sie zuerst, welchen Anteil ihres Einkommens die Person verschweigt. Das Ergebnis erscheint erst, wenn Sie auf „Auflösen“ klicken.</li><li>Die Aufgaben unter dem Simulator prüfen Ihre Antwort automatisch. „Startwerte laden“ stellt die Werte der Aufgabe ein; „Neue Zahlen“ erzeugt eine neue Variante derselben Aufgabe.</li><li>Mit „English“ neben dem Titel wechseln Sie die Sprache; Ihre Werte bleiben erhalten. Gespeichert wird nichts: Nach dem Neuladen beginnt der Simulator wieder mit dem Beispiel aus der Vorlesung.</li></ol>",
      sources_h: "Quellen der Länderwerte"
    },
    en: {
      back: "Back to teaching",
      title: "Tax evasion: the Allingham–Sandmo model",
      lead: "A person with income Y decides how much of it to conceal from the tax authority. If not detected, they save the tax on the concealed income. If detected (probability p), they pay the tax plus a penalty of &theta; per euro of evaded tax. Change the values and watch how optimal evasion responds.",
      controls: "Assumptions", preset: "Values from the lecture or a country", results: "Result",
      p_label: "Probability of detection p",
      theta_label: "Penalty rate θ (per euro of evaded tax)",
      t_label: "Tax rate t", Y_label: "Income Y", rho_label: "Risk aversion ρ",
      advanced: "Advanced: subsistence level c", c_label: "Subsistence level c",
      c_hint: "Utility U(Y) = ((Y &minus; c)<sup>1&minus;&rho;</sup> &minus; 1)/(1 &minus; &rho;), and ln(Y &minus; c) for &rho; = 1. With c = 0, relative risk aversion is constant and the share evaded does not depend on Y. Only with c &gt; 0 does relative risk aversion fall with income.",
      kpi_share: "of income is concealed",
      kpi_rev: "expected tax revenue, in % of honest revenue",
      cond_yes: "Evasion pays, because p is below 1/(1 + θ)",
      cond_no: "Honesty is optimal, because p is not below 1/(1 + θ)",
      y_hint: "With c = 0 the share concealed does not depend on Y, because relative risk aversion is constant.",
      tasks_h: "Tasks", calc_h: "Calculation",
      tasks_intro: "Solve the tasks with the simulator. Load the starting values if needed and check your answer.",
      calc_thr: "Threshold: 1 / (1 + θ) = 1 / (1 + {theta}) = {thr}. Here p = {p} {cmp} {thr}: {verdict}",
      verdict_yes: "evasion pays.", verdict_no: "honesty is optimal, so E = 0.",
      calc_k: "k = (p · θ / (1 − p))<sup>1/ρ</sup> = ({p} · {theta} / {omp})<sup>1/{rho}</sup> = {k}",
      calc_e: "E = ((1 − t) · Y − c) · (1 − k) / (t · (θ + k)) = ({omt} · {Y} − {c}) · {omk} / ({t} · {thk}) = {E}",
      calc_clip: "This exceeds total income; E is capped at Y = {Y}.",
      calc_share: "Share = E / Y = {Ec} / {Y} = {share}",
      q_share: "What share of their income does the person conceal?",
      pp: "percentage points",
      explain_none: "The person declares all of their income. Even the first concealed euro does not pay: the expected gain per euro of evaded tax, 1 &minus; p, is no larger than the expected loss, p&theta;. The optimum is at A.",
      explain_inner: "The person conceals part of their income. At the optimum O the indifference curve touches the budget line: one more concealed euro would add exactly as much expected utility if not detected as it costs if detected. Change a value and watch O move.",
      explain_full: "With these values the person conceals (almost) everything. In reality most people pay most of their taxes: the <em>tax compliance puzzle</em> (Andreoni, Erard &amp; Feinstein 1998). One explanation: where third parties report income, such as employers reporting wages, the probability of detection is close to 1, and there is almost no evasion (Kleven et al. 2011). Try p close to 1.",
      invalid: "With these values, income after tax is not above the subsistence level c even when honest. Lower c or t.",
      fig1: "Income if detected and if not detected",
      fig1_legend: "<b>A</b>: honest, same income whether detected or not (45&deg; line). <b>B</b>: everything concealed. The budget line connects A and B. <b>O</b>: optimum, where the indifference curve touches the budget line.",
      ax_x: "Income if not detected",
      ax_y: "Income if detected",
      line45: "45° line", budget: "budget line", indiff: "indifference curve", subsist: "subsistence level c",
      desc1: "Chart: income if not detected on the x axis, if detected on the y axis. Honest (A): {a}. Everything concealed (B): {b}. Optimum (O): {o}.",
      model_h: "The model",
      model_text: "<p>The person chooses concealed income E between 0 and Y. If not detected, they have Y<sub>n</sub> = (1 &minus; t)Y + tE; if detected, Y<sub>d</sub> = (1 &minus; t)Y &minus; &theta;tE. They maximize expected utility (1 &minus; p)&middot;U(Y<sub>n</sub>) + p&middot;U(Y<sub>d</sub>). At an interior optimum</p><p class=\"formula\">(1 &minus; p)&middot;U&prime;(Y<sub>n</sub>) / [p&middot;U&prime;(Y<sub>d</sub>)] = &theta;</p><p>The left side is what an extra euro if not detected is worth to them, measured in euros if detected. The right side is what it costs them if detected. There is any evasion at all only if p &lt; 1/(1 + &theta;): the expected gain per euro of evaded tax, 1 &minus; p, must exceed the expected loss, p&theta;.</p><p>The penalty is levied on evaded tax (Yitzhaki 1974), not on concealed income as in Allingham and Sandmo (1972). This is why evasion falls when the tax rate rises. Utility has constant relative risk aversion &rho; above the subsistence level c, which gives the optimum in closed form.</p><p>The country values are a rough approximation. An audit rate is not the same as a probability of detection: tax authorities target risky cases, and not every audit uncovers all evasion. For risk aversion, &rho; = 1 is a common value: Chetty (2006) estimates about 1 on average and shows that values above 2 are hard to reconcile with estimates of labor supply.</p>",
      howto_h: "How to use the simulator",
      howto_text: "<ol><li>Choose the lecture example or a country under “Assumptions”, or set the values yourself, with the slider or by typing a number into the box next to it. A country sets only p and &theta;; the other values stay as they are. The subsistence level c is under “Advanced”.</li><li>Under “Result” you see three figures straight away: the share of income concealed, the condition under which evasion pays, and expected tax revenue compared with honest reporting. Below it are a short explanation, the calculation with your current numbers and the chart.</li><li>In prediction mode you first estimate the share of income the person conceals. The result appears only when you click “Reveal”.</li><li>The tasks below the simulator check your answer automatically. “Load starting values” sets the values for the task; “New numbers” creates a new version of the same task.</li><li>Switch the language with “Deutsch” next to the title; your values stay as they are. Nothing is saved: after reloading the page the simulator starts again from the lecture example.</li></ol>",
      sources_h: "Sources for the country values"
    }
  };

  /* Sources: identical links, labels per language. */
  function sourcesHTML(lang) {
    var de = lang === "de";
    var rows = [
      [de ? "Deutschland" : "Germany",
        (de ? "Prüfungsquote: " : "Audit rate: ") + '<a href="https://www.bundesfinanzministerium.de/Monatsberichte/Ausgabe/2025/11/Inhalte/Kapitel-2-Analysen/2-4-steuerliche-betriebspruefung-der-laender-2024.html" lang="de">BMF-Monatsbericht November 2025, Ergebnisse der steuerlichen Betriebsprüfung der Länder 2024</a> ' +
        (de ? "(140.764 von 8.832.707 Betrieben geprüft; Kleinstbetriebe 0,7 %). " : "(140,764 of 8,832,707 businesses audited; micro businesses 0.7%). ") +
        (de ? "Strafe: " : "Penalty: ") + '<a href="https://www.gesetze-im-internet.de/ao_1977/__235.html" lang="de">§ 235 AO</a> ' + (de ? "und" : "and") + ' <a href="https://www.gesetze-im-internet.de/ao_1977/__238.html" lang="de">§ 238 Abs. 1 AO</a> ' +
        (de ? "(0,5 % Zinsen je Monat); Strafe nach " : "(interest of 0.5% per month); criminal penalty under ") + '<a href="https://www.gesetze-im-internet.de/ao_1977/__370.html" lang="de">§ 370 AO</a>.'],
      [de ? "USA" : "United States",
        (de ? "Prüfquote: " : "Audit rate: ") + '<a href="https://www.irs.gov/pub/irs-pdf/p55b.pdf">IRS Data Book 2025, Table 3-1</a> ' +
        (de ? "(0,36 % der Einkommensteuererklärungen der Steuerjahre 2015–2023, Stand Ende des Fiskaljahrs 2025). " : "(0.36% of individual returns for tax years 2015–2023, as of the end of fiscal year 2025). ") +
        (de ? "Strafe: " : "Penalty: ") + '<a href="https://www.law.cornell.edu/uscode/text/26/6663">26 U.S.C. § 6663</a> ' + (de ? "(Betrug, 75 %)" : "(fraud, 75%)") + "; " +
        '<a href="https://www.law.cornell.edu/uscode/text/26/6662">§ 6662</a> ' + (de ? "(Fahrlässigkeit, 20 %)." : "(negligence, 20%).")],
      [de ? "Indien" : "India",
        (de ? "Prüfquote: " : "Audit rate: ") + '<a href="https://www.business-standard.com/article/economy-policy/itr-scrutiny-fell-to-0-25-in-ay-2018-19-to-enable-better-services-finmin-120080500717_1.html">Business Standard, 5 August 2020</a> ' +
        (de ? "(Finanzministerium: 0,25 % der Erklärungen im Veranlagungsjahr 2018/19). " : "(Ministry of Finance: 0.25% of returns in assessment year 2018-19). ") +
        (de ? "Strafe: " : "Penalty: ") + '<a href="https://www.incometaxindia.gov.in/w/penalties-1">Income Tax Department, section 270A</a> ' +
        (de ? "(50 % bei Unterdeklaration, 200 % bei falschen Angaben; im Income-tax Act 2025 section 439)." : "(50% for under-reporting, 200% for misreporting; section 439 in the Income-tax Act 2025).")],
      [de ? "Bangladesch" : "Bangladesh",
        (de ? "Prüfquote: " : "Audit rate: ") + '<a href="https://en.ittefaq.com.bd/12671/nbr-to-audit-15-494-random-files-for-tax-evasion">The Daily Ittefaq</a> ' +
        (de ? "(15.494 Erklärungen, 0,5 % je Steuerkreis, zufällig), " : "(15,494 returns, 0.5% per tax circle, drawn at random), ") +
        '<a href="https://www.tbsnews.net/bangladesh/nbr-selects-72341-tax-returns-automated-audit-1424351">The Business Standard</a> ' +
        (de ? "(72.341 weitere, risikobasiert), " : "(72,341 more, selected by risk), ") +
        '<a href="https://unb.com.bd/news/tag/4688">UNB</a> ' + (de ? "(4,0 bis 4,2 Millionen Erklärungen pro Jahr). " : "(4.0 to 4.2 million returns per year). ") +
        (de ? "Strafe: " : "Penalty: ") + '<a href="https://nbr.gov.bd/uploads/acts/Income_tax_act_2023.pdf">Income Tax Act 2023, section 272</a> ' +
        (de ? "(15 % der hinterzogenen Steuer plus 10 % je Jahr bis zur Entdeckung)." : "(15% of the evaded tax plus 10% for each year until detection).")],
      ["Pakistan",
        (de ? "Prüfquote: " : "Audit rate: ") + '<a href="https://fbr.gov.pk/pr/selection-of-cases-for-audit-under-audit-poli/131987">FBR, 4 April 2019</a> ' +
        (de ? "(2,3 % der prüfbaren Fälle per Los ausgewählt). " : "(2.3% of cases available for audit selected by ballot). ") +
        (de ? "Strafe: " : "Penalty: ") + '<a href="https://fbr.gov.pk/section-182/152727">Income Tax Ordinance 2001, section 182</a> ' +
        (de ? "(Zeile 12: Betrag der hinterzogenen Steuer, mindestens 100.000 Rupien)." : "(row 12: the amount of tax sought to be evaded, at least Rs 100,000).")]
    ];
    var html = '<ul class="notes">';
    rows.forEach(function (r) { html += "<li><b>" + r[0] + ":</b> " + r[1] + "</li>"; });
    html += "</ul>";
    html += "<h3>" + (de ? "Literatur" : "References") + "</h3><ul class=\"notes\">" +
      '<li>Allingham, M. G., &amp; Sandmo, A. (1972). Income tax evasion: a theoretical analysis. <em>Journal of Public Economics</em>. <a href="https://doi.org/10.1016/0047-2727(72)90010-2">doi:10.1016/0047-2727(72)90010-2</a></li>' +
      '<li>Andreoni, J., Erard, B., &amp; Feinstein, J. (1998). Tax Compliance. <em>Journal of Economic Literature</em>, 36(2), 818&ndash;860. <a href="https://www.jstor.org/stable/2565123">jstor.org/stable/2565123</a></li>' +
      '<li>Chetty, R. (2006). A New Method of Estimating Risk Aversion. <em>American Economic Review</em>. <a href="https://doi.org/10.1257/aer.96.5.1821">doi:10.1257/aer.96.5.1821</a></li>' +
      '<li>Kleven, H. J., Knudsen, M. B., Kreiner, C. T., Pedersen, S., &amp; Saez, E. (2011). Unwilling or Unable to Cheat? Evidence From a Tax Audit Experiment in Denmark. <em>Econometrica</em>. <a href="https://doi.org/10.3982/ECTA9113">doi:10.3982/ECTA9113</a></li>' +
      '<li>Yitzhaki, S. (1974). Income tax evasion: A theoretical analysis. <em>Journal of Public Economics</em>. <a href="https://doi.org/10.1016/0047-2727(74)90037-1">doi:10.1016/0047-2727(74)90037-1</a></li>' +
      "</ul>";
    return html;
  }

  /* ---------- Tasks ---------- */

  var DOWN_UP = [
    { id: "up", de: "Er steigt.", en: "It rises." },
    { id: "down", de: "Er sinkt.", en: "It falls." },
    { id: "same", de: "Er bleibt gleich.", en: "It stays the same." }
  ];
  // Number formatting for task texts, independent of the page language at call time.
  function nn(x, L, d) {
    if (Math.abs(x) < 1e-9) x = 0;
    return new Intl.NumberFormat(L === "de" ? "de-DE" : "en-US", { maximumFractionDigits: d === undefined ? 2 : d })
      .format(x).replace("-", "−");
  }
  function both(f) { return { de: f("de"), en: f("en") }; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function lectureWith(v) { var s = {}; Object.keys(LECTURE).forEach(function (k) { s[k] = LECTURE[k]; }); Object.keys(v).forEach(function (k) { s[k] = v[k]; }); return s; }
  // Country values as in the presets: probability of detection p and penalty rate θ.
  var COUNTRIES = [
    { de: "Deutschland", en: "Germany", p: 0.016, theta: 0.18 },
    { de: "USA", en: "United States", p: 0.0036, theta: 0.75 },
    { de: "Indien", en: "India", p: 0.0025, theta: 2 },
    { de: "Bangladesch", en: "Bangladesh", p: 0.025, theta: 0.45 },
    { de: "Pakistan", en: "Pakistan", p: 0.023, theta: 1 }
  ];
  // p at which the person in the lecture example (ρ = 1) conceals the share s.
  function pForShare(s) {
    var L = LECTURE, B = (1 - L.t) * L.Y - L.c, E = s * L.Y, k = (B - E * L.t * L.theta) / (B + E * L.t);
    return k / (L.theta + k);
  }

  var TASKS = [
    { type: "number", v0: { theta: 1 },
      draw: function () { return { theta: pick([0.5, 1, 1.5, 2, 3]) }; },
      setup: function (v) { return lectureWith({ theta: v.theta }); },
      answer: function (v) { return 1 / (1 + v.theta); }, tol: 0.005,
      text: function (v) { return both(function (L) { return L === "de" ?
        (v.theta === 1 ? "Vorlesungsbeispiel mit θ = 1" : "Vorlesungsbeispiel, aber mit θ = " + nn(v.theta, L)) + ": Bei welcher Entdeckungswahrscheinlichkeit p hört die Hinterziehung <b>gerade auf</b>?" :
        (v.theta === 1 ? "Lecture example with θ = 1" : "Lecture example, but with θ = " + nn(v.theta, L)) + ": at which probability of detection p does evasion <b>just stop</b>?"; }); },
      hint: { de: "Hinterzogen wird nur, wenn der erwartete Gewinn je Euro, 1 − p, größer ist als der erwartete Verlust pθ.",
              en: "There is evasion only if the expected gain per euro, 1 − p, exceeds the expected loss pθ." },
      ok: function (v) { return both(function (L) { var h = "p = 1 / (1 + θ) = 1 / (1 + " + nn(v.theta, L) + ") = " + nn(1 / (1 + v.theta), L, 3); return L === "de" ?
        h + ". Ab hier ist der erwartete Verlust pθ so groß wie der erwartete Gewinn 1 − p." :
        h + ". From here on, the expected loss pθ is as large as the expected gain 1 − p."; }); } },
    { type: "number", v0: { c: 0 },
      draw: function () { return { c: Math.floor(Math.random() * COUNTRIES.length) }; },
      setup: function (v) { var C = COUNTRIES[v.c]; return lectureWith({ p: C.p, theta: C.theta }); },
      answer: function (v) { var p = COUNTRIES[v.c].p; return (1 - p) / p; },
      tol: function (v) { var p = COUNTRIES[v.c].p; return Math.max(0.5, 0.005 * (1 - p) / p); },
      text: function (v) { var C = COUNTRIES[v.c]; return both(function (L) { return L === "de" ?
        C.de + " (p = " + nn(100 * C.p, L) + " %): Wie hoch müsste der Strafsatz θ <b>mindestens</b> sein, damit sich Hinterziehung nicht mehr lohnt?" :
        C.en + " (p = " + nn(100 * C.p, L) + "%): how high would the penalty rate θ have to be <b>at least</b> for evasion to stop paying?"; }); },
      hint: { de: "Setzen Sie p = 1 / (1 + θ) und lösen Sie nach θ auf.",
              en: "Set p = 1 / (1 + θ) and solve for θ." },
      ok: function (v) { var C = COUNTRIES[v.c], th = (1 - C.p) / C.p; return both(function (L) {
        var h = "θ = (1 − p) / p = " + nn(1 - C.p, L, 4) + " / " + nn(C.p, L, 4) + " = " + nn(th, L, 1);
        return L === "de" ?
          h + ". Tatsächlich liegt θ bei etwa " + nn(C.theta, L) + ". Eine Strafe vom " + nn(th, L, 1) + "-Fachen der hinterzogenen Steuer gibt es nirgends. Trotzdem zahlen die meisten Menschen ihre Steuern: das Rätsel der Steuerehrlichkeit." :
          h + ". The actual θ is about " + nn(C.theta, L) + ". No country levies a penalty of " + nn(th, L, 1) + " times the evaded tax. Yet most people pay their taxes: the tax compliance puzzle."; }); } },
    { type: "choice", setup: LECTURE, options: DOWN_UP, answer: "down",
      text: { de: "Vorlesungsbeispiel: Der Steuersatz t steigt von 0,30 auf 0,45. Was passiert mit dem <b>verschwiegenen Anteil</b>? Sagen Sie es erst voraus, dann prüfen Sie es im Simulator.",
              en: "Lecture example: the tax rate t rises from 0.30 to 0.45. What happens to the <b>share concealed</b>? Predict first, then check in the simulator." },
      hint: { de: "Laden Sie die Startwerte und setzen Sie t = 0,45.",
              en: "Load the starting values and set t = 0.45." },
      ok: { de: "Er sinkt von 50 % auf rund 23 %. Gewinn und Strafe sind beide proportional zu t, das Verhältnis von Chance und Risiko bleibt also gleich. Es bleibt der Einkommenseffekt: Die Person wird ärmer und bei abnehmender absoluter Risikoaversion vorsichtiger (Yitzhaki 1974).",
            en: "It falls from 50% to about 23%. Gain and penalty are both proportional to t, so the balance of chance and risk is unchanged. What remains is the income effect: the person becomes poorer and, with decreasing absolute risk aversion, more cautious (Yitzhaki 1974)." } },
    { type: "state", v0: { s: 30 },
      draw: function () { return { s: pick([10, 20, 30, 40, 50, 60]) }; },
      setup: LECTURE,
      text: function (v) { return both(function (L) { return L === "de" ?
        "Vorlesungsbeispiel: Ändern Sie <b>nur p</b> so, dass die Person genau <b>" + v.s + " %</b> ihres Einkommens verschweigt." :
        "Lecture example: change <b>only p</b> so that the person conceals exactly <b>" + v.s + "%</b> of their income."; }); },
      check: function (S, P, v) {
        return S.valid && Math.abs(S.share - v.s / 100) <= 0.005 && Math.abs(P.theta - 1) < 1e-9 &&
          Math.abs(P.t - 0.3) < 1e-9 && Math.abs(P.rho - 1) < 1e-9 && Math.abs(P.c - LECTURE.c) < 1e-9 && P.Y === LECTURE.Y;
      },
      hint: { de: "Je höher p, desto weniger wird verschwiegen: Bei p = 0,35 sind es 50 %, ab p = 0,5 nichts mehr. Tasten Sie sich heran.",
              en: "The higher p, the less is concealed: at p = 0.35 the share is 50%, from p = 0.5 on it is zero. Work your way there." },
      ok: function (v) { var p = pForShare(v.s / 100); return both(function (L) { return L === "de" ?
        "Bei p ≈ " + nn(p, L, 3) + " sind es " + v.s + " %. Schon eine moderat höhere Entdeckungswahrscheinlichkeit senkt die Hinterziehung stark." :
        "At p ≈ " + nn(p, L, 3) + " the share is " + v.s + "%. Even a moderately higher probability of detection reduces evasion a lot."; }); } },
    { type: "choice", setup: lectureWith({ c: 0 }), options: DOWN_UP, answer: "same",
      text: { de: "Vorlesungsbeispiel mit c = 0: Das Einkommen Y verdoppelt sich. Was passiert mit dem <b>verschwiegenen Anteil</b>?",
              en: "Lecture example with c = 0: income Y doubles. What happens to the <b>share concealed</b>?" },
      hint: { de: "Laden Sie die Startwerte (mit c = 0) und setzen Sie Y = 20.",
              en: "Load the starting values (with c = 0) and set Y = 20." },
      ok: { de: "Er bleibt bei 70 %. Mit c = 0 ist die relative Risikoaversion konstant: Doppelt so reiche Personen verschweigen doppelt so viel, also denselben Anteil.",
            en: "It stays at 70%. With c = 0, relative risk aversion is constant: people twice as rich conceal twice as much, so the same share." } },
    { type: "choice", setup: LECTURE, options: DOWN_UP, answer: "down",
      text: { de: "Vorlesungsbeispiel: Die Risikoaversion ρ steigt von 1 auf 2. Was passiert mit dem <b>verschwiegenen Anteil</b>?",
              en: "Lecture example: risk aversion ρ rises from 1 to 2. What happens to the <b>share concealed</b>?" },
      hint: { de: "Laden Sie die Startwerte und setzen Sie ρ = 2.",
              en: "Load the starting values and set ρ = 2." },
      ok: { de: "Er sinkt von 50 % auf rund 26 %. Wer Risiko stärker scheut, gewichtet den Verlust bei Entdeckung stärker.",
            en: "It falls from 50% to about 26%. Someone more averse to risk puts more weight on the loss if detected." } }
  ];

  /* ---------- State and DOM ---------- */

  var root = document.getElementById("as-tool");
  if (!root) return;
  var PARAMS = ["p", "theta", "t", "Y", "rho", "c"];
  var P = {};
  Object.keys(LECTURE).forEach(function (k) { P[k] = LECTURE[k]; });
  var lang = "de";

  function qs(id) { return document.getElementById(id); }
  function fmt(x, d) {
    return new Intl.NumberFormat(lang === "de" ? "de-DE" : "en-US",
      { minimumFractionDigits: d, maximumFractionDigits: d }).format(x);
  }
  function fmtPct(x, d) { return fmt(100 * x, d) + (lang === "de" ? " %" : "%"); }
  function pDigits(p) { return p < 0.01 ? 2 : 1; }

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
      if (key === "sources_text") el.innerHTML = sourcesHTML(lang);
      else if (dict[key] !== undefined) el.innerHTML = dict[key];
    });
    root.querySelectorAll(".lang-toggle button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-lang") === lang ? "true" : "false");
    });
    var sel = qs("preset"), cur = sel.value || "lecture";
    sel.innerHTML = "";
    PRESETS.forEach(function (pr) {
      var o = document.createElement("option");
      o.value = pr.id; o.textContent = pr.name[lang]; sel.appendChild(o);
    });
    var custom = document.createElement("option");
    custom.value = "custom"; custom.textContent = lang === "de" ? "Eigene Werte" : "Custom values";
    sel.appendChild(custom);
    sel.value = cur;
    if (learn) learn.relabel();
    document.title = (lang === "de" ? "Steuerhinterziehung: Allingham-Sandmo-Simulator" : "Tax evasion simulator: the Allingham–Sandmo model") + " | Christoph Kronenberg";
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
    // Show the subsistence level whenever it is in use.
    var adv = root.querySelector("details.advanced");
    if (adv && P.c !== 0) adv.open = true;
  }

  function bindInputs() {
    PARAMS.forEach(function (k) {
      ["range", "num"].forEach(function (kind) {
        var el = qs(k + "-" + kind);
        el.addEventListener("input", function () {
          var v = parseFloat(el.value);
          if (!isFinite(v)) return;
          var lo = parseFloat(el.min), hi = parseFloat(el.max);
          v = Math.min(Math.max(v, lo), hi);
          if (k === "p") v = Math.min(v, 0.99);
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
  function niceTicks(lo, hi, n) {
    var span = hi - lo, step = Math.pow(10, Math.floor(Math.log10(span / n)));
    var err = span / n / step;
    if (err >= 7.5) step *= 10; else if (err >= 3.5) step *= 5; else if (err >= 1.5) step *= 2;
    var ticks = [], v = Math.ceil(lo / step) * step;
    for (; v <= hi + 1e-9; v += step) ticks.push(Math.round(v / step) * step);
    return { ticks: ticks, step: step };
  }
  function decimalsFor(step) { return step >= 1 ? 0 : Math.min(3, Math.ceil(-Math.log10(step))); }

  function axes(svg, box, sx, sy, xd, yd, xlab, ylab, xfmt, yfmt) {
    var g = el("g", { "class": "axes" });
    var xt = niceTicks(xd[0], xd[1], 6), yt = niceTicks(yd[0], yd[1], 5);
    yt.ticks.forEach(function (v) {
      g.appendChild(el("line", { x1: box.l, x2: box.r, y1: sy(v), y2: sy(v), "class": "grid" }));
      g.appendChild(el("text", { x: box.l - 6, y: sy(v) + 4, "text-anchor": "end", "class": "tick" }, yfmt(v, yt.step)));
    });
    xt.ticks.forEach(function (v) {
      g.appendChild(el("text", { x: sx(v), y: box.b + 16, "text-anchor": "middle", "class": "tick" }, xfmt(v, xt.step)));
    });
    g.appendChild(el("line", { x1: box.l, x2: box.r, y1: box.b, y2: box.b, "class": "axis" }));
    g.appendChild(el("line", { x1: box.l, x2: box.l, y1: box.t, y2: box.b, "class": "axis" }));
    g.appendChild(el("text", { x: (box.l + box.r) / 2, y: box.b + 36, "text-anchor": "middle", "class": "axis-label" }, xlab));
    g.appendChild(el("text", { x: 14, y: (box.t + box.b) / 2, "text-anchor": "middle", transform: "rotate(-90 14 " + ((box.t + box.b) / 2) + ")", "class": "axis-label" }, ylab));
    svg.appendChild(g);
  }

  function pathFrom(points) {
    var d = "", pen = false;
    points.forEach(function (pt) {
      if (!pt) { pen = false; return; }
      d += (pen ? "L" : "M") + pt[0].toFixed(1) + "," + pt[1].toFixed(1);
      pen = true;
    });
    return d;
  }

  /* ---------- Charts ---------- */

  function drawState(S) {
    var svg = qs("state-plot"), dict = T[lang];
    clearSvg(svg);
    var box = { l: 58, r: 505, t: 14, b: 340 };
    var xmax = P.Y * 1.08;
    var ymin = Math.min(0, S.by - 0.05 * P.Y), ymax = P.Y * 1.08;
    var sx = function (x) { return box.l + (x / xmax) * (box.r - box.l); };
    var sy = function (y) { return box.b - (y - ymin) / (ymax - ymin) * (box.b - box.t); };
    var nf = function (v, step) { return fmt(v, decimalsFor(step)); };
    axes(svg, box, sx, sy, [0, xmax], [ymin, ymax], dict.ax_x, dict.ax_y, nf, nf);

    var clip = el("clipPath", { id: "state-clip" });
    clip.appendChild(el("rect", { x: box.l, y: box.t, width: box.r - box.l, height: box.b - box.t }));
    svg.appendChild(clip);
    var g = el("g", { "clip-path": "url(#state-clip)" });
    var m = Math.min(xmax, ymax);
    g.appendChild(el("line", { x1: sx(Math.max(0, ymin)), y1: sy(Math.max(0, ymin)), x2: sx(m), y2: sy(m), "class": "line45" }));
    if (P.c > 0) g.appendChild(el("line", { x1: box.l, x2: box.r, y1: sy(P.c), y2: sy(P.c), "class": "subsist" }));
    g.appendChild(el("line", { x1: sx(S.base), y1: sy(S.base), x2: sx(S.bx), y2: sy(S.by), "class": "budget" }));

    // Indifference curve through the optimum: x as a function of y above O,
    // y as a function of x to the right of O, so steep and flat parts are both smooth.
    var eu = (1 - P.p) * U(S.yn, P) + P.p * U(S.yc, P);
    var pts = [];
    if (P.p > 0 && P.p < 1 && isFinite(eu)) {
      var ytop = ymax * 1.2, i, y, x;
      for (i = 200; i >= 0; i--) {
        y = S.yc + (ytop - S.yc) * i / 200;
        x = Uinv((eu - P.p * U(y, P)) / (1 - P.p), P);
        pts.push(isFinite(x) && x >= 0 ? [sx(x), sy(y)] : null);
      }
      for (i = 1; i <= 200; i++) {
        x = S.yn + (xmax * 1.1 - S.yn) * i / 200;
        y = Uinv((eu - (1 - P.p) * U(x, P)) / P.p, P);
        pts.push(isFinite(y) && y >= ymin - 1 ? [sx(x), sy(y)] : null);
      }
    }
    g.appendChild(el("path", { d: pathFrom(pts), "class": "indiff" }));
    svg.appendChild(g);

    var labels = el("g", { "class": "labels" });
    function point(x, y, name, cls, dx, dy) {
      labels.appendChild(el("circle", { cx: sx(x), cy: sy(y), r: cls === "opt" ? 6 : 4.5, "class": "pt " + cls }));
      labels.appendChild(el("text", { x: sx(x) + dx, y: sy(y) + dy, "class": "pt-label " + cls }, name));
    }
    point(S.base, S.base, "A", "ref", -16, -8);
    point(S.bx, S.by, "B", "ref", 8, 16);
    point(S.yn, S.yc, "O", "opt", 10, -10);
    labels.appendChild(el("text", { x: sx(m) - 4, y: sy(m) + 14, "text-anchor": "end", "class": "note-label" }, dict.line45));
    if (P.c > 0) labels.appendChild(el("text", { x: box.l + 6, y: sy(P.c) - 5, "class": "note-label" }, dict.subsist));
    svg.appendChild(labels);

    var pair = function (x, y) { return "(" + fmt(x, 2) + "; " + fmt(y, 2) + ")"; };
    qs("state-desc").textContent = dict.desc1.replace("{a}", pair(S.base, S.base)).replace("{b}", pair(S.bx, S.by)).replace("{o}", pair(S.yn, S.yc));
  }

  function render() {
    var dict = T[lang];
    var S = solve(P);
    var warn = qs("warning");
    if (!S.valid) {
      warn.textContent = dict.invalid; warn.hidden = false;
      ["kpi-share", "kpi-cond", "kpi-rev"].forEach(function (id) { qs(id).textContent = "–"; });
      qs("kpi-cond-label").textContent = "";
      qs("explain").hidden = true;
      clearSvg(qs("state-plot"));
      renderCalc(S);
      if (learn) learn.update(S, P, stateKey());
      return;
    }
    warn.hidden = true;
    qs("kpi-share").textContent = fmtPct(S.share, 1);
    var evade = P.p < S.threshold;
    qs("kpi-cond").textContent = "p = " + fmtPct(P.p, pDigits(P.p)) + (evade ? " < " : " ≥ ") + fmtPct(S.threshold, 1);
    qs("kpi-cond-label").textContent = evade ? dict.cond_yes : dict.cond_no;
    qs("kpi-rev").textContent = fmtPct(S.revRatio, 1);
    var ex = qs("explain");
    ex.innerHTML = S.E <= 0 ? dict.explain_none : (S.share >= 0.95 ? dict.explain_full : dict.explain_inner);
    ex.hidden = false;
    qs("y-hint").hidden = P.c > 0;
    drawState(S);
    renderCalc(S);
    if (learn) learn.update(S, P, stateKey());
  }

  function stateKey() { return PARAMS.map(function (k) { return P[k]; }).join("|"); }

  /* ---------- Learning features ---------- */

  function applyValues(v) {
    Object.keys(v).forEach(function (k) { P[k] = v[k]; });
    syncInputs();
    qs("preset").value = "custom";
    updatePresetNote();
    render();
  }

  function question(S) {
    if (!S.valid) return null;
    return { text: { de: T.de.q_share, en: T.en.q_share }, min: 0, max: 100, step: 1, start: 50,
             unit: { de: "%", en: "%" }, answer: 100 * S.share, tol: 5,
             show: function (v) { return fmtPct(v / 100, 1); },
             gap: function (d) { return fmt(d, 1) + " " + T[lang].pp; } };
  }

  function renderCalc(S) {
    var box = qs("calc"), dict = T[lang];
    if (!S.valid) { box.hidden = true; return; }
    box.hidden = false;
    var pd = P.p < 0.01 ? 4 : 3;
    var evade = P.p < S.threshold;
    var map = {
      theta: fmt(P.theta, 2), thr: fmt(S.threshold, 3), p: fmt(P.p, pd), cmp: evade ? "&lt;" : "≥",
      verdict: evade ? dict.verdict_yes : dict.verdict_no, rho: fmt(P.rho, 2), Y: fmt(P.Y, 2), c: fmt(P.c, 2),
      t: fmt(P.t, 2), omp: fmt(1 - P.p, pd), omt: fmt(1 - P.t, 2), share: fmtPct(S.share, 1), Ec: fmt(S.E, 2)
    };
    var lines = [dict.calc_thr];
    if (evade) {
      var k = Math.pow(P.p * P.theta / (1 - P.p), 1 / P.rho);
      var Eraw = ((1 - P.t) * P.Y - P.c) * (1 - k) / (P.t * (P.theta + k));
      map.k = fmt(k, 3); map.omk = fmt(1 - k, 3); map.thk = fmt(P.theta + k, 3); map.E = fmt(Eraw, 2);
      lines.push(dict.calc_k, dict.calc_e);
      if (Eraw > P.Y) lines.push(dict.calc_clip);
      lines.push(dict.calc_share);
    }
    qs("calc-lines").innerHTML = lines.map(function (l) { return "<p>" + fill(l, map) + "</p>"; }).join("");
  }
  function fill(s, map) { Object.keys(map).forEach(function (k) { s = s.split("{" + k + "}").join(map[k]); }); return s; }

  var learn = null;

  /* ---------- Start ---------- */
  lang = initLang();
  syncInputs();
  bindInputs();
  learn = window.ToolLearn ? window.ToolLearn({
    prefix: "as", lang: function () { return lang; },
    body: qs("as-body"), bar: qs("as-bar"), box: qs("as-box"), taskList: qs("as-tasks"),
    question: question, tasks: TASKS, apply: applyValues, rerender: function () { render(); },
    state: function () { return { S: solve(P), P: P }; }
  }) : null;
  qs("preset").value = "lecture";
  applyLang();
})();
