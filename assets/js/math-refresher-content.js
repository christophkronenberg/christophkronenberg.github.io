/* Math refresher: expression parser and the ten modules (text, worked examples,
   typical mistakes and practice generators) in English and German. No page code here;
   math-refresher.js builds the page. MRC.build(lang) returns the modules in one language. */
(function (root) {
  "use strict";

  var DOT = " · ";
  var LANG = "en";

  /* ---------- Helpers ---------- */

  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  // Numbers as shown to students: up to d decimals, trailing zeros dropped, true minus sign,
  // decimal comma in German.
  function nf(x, d) {
    if (d === undefined) d = 3;
    if (!isFinite(x)) return "–";
    var s = (Math.round(x * Math.pow(10, d)) / Math.pow(10, d)).toFixed(d);
    if (s.indexOf(".") >= 0) s = s.replace(/0+$/, "").replace(/\.$/, "");
    if (s === "-0") s = "0";
    if (LANG === "de") s = s.replace(".", ",");
    return s.replace("-", "−");
  }
  // Numbers inside "one way to type it": plain minus sign.
  function tn(x) { return nf(x, 6).replace("−", "-"); }
  function fr(n, d) { return '<span class="fr"><span>' + n + '</span><span class="visually-hidden"> / </span><span>' + d + "</span></span>"; }
  function sup(s) { return "<sup>" + s + "</sup>"; }
  function v(s) { return "<var>" + s + "</var>"; }
  // A signed term: sgn(3, "x", true) -> "3x", sgn(-1, "x") -> " − x", sgn(5, "") -> " + 5".
  function sgn(c, body, first) {
    if (c === 0) return "";
    var a = Math.abs(c), s = (a === 1 && body) ? "" : nf(a);
    if (first) return (c < 0 ? "−" : "") + s + body;
    return (c < 0 ? " − " : " + ") + s + body;
  }
  function poly(terms) {
    var out = "", first = true;
    terms.forEach(function (t) { if (t[0] !== 0) { out += sgn(t[0], t[1], first); first = false; } });
    return out || "0";
  }
  function co(b, s) { return (b === 1 ? "" : b) + s; } // coefficient, 1 omitted

  /* ---------- Expression parser ----------
     Reads what students type: 6x-5, 2/sqrt(x) - 2/x^2, 6x/(3x^2+1), (c-(1-t)Y)/t, ln(x), e^(2x).
     Implicit multiplication, a comma as decimal point and the symbols − · × √ ² ³ are accepted.
     Single letters are variables when the item declares them; e is Euler's number otherwise.
     log is the natural logarithm, as in economics. */

  var FNS = ["sqrt", "wurzel", "exp", "ln", "log"];

  function ParseError(kind, detail) { this.kind = kind; this.detail = detail; }

  function tokenize(src, vars) {
    var s = String(src).replace(/[−–]/g, "-").replace(/[·×]/g, "*").replace(/÷/g, "/")
      .replace(/√/g, "sqrt").replace(/²/g, "^2").replace(/³/g, "^3").replace(/\*\*/g, "^")
      .replace(/[\[{]/g, "(").replace(/[\]}]/g, ")").replace(/(\d),(\d)/g, "$1.$2").replace(/\s+/g, "");
    var out = [], i = 0, m;
    while (i < s.length) {
      var ch = s[i];
      if (/[0-9.]/.test(ch)) {
        m = s.slice(i).match(/^(\d+\.?\d*|\.\d+)/);
        if (!m) throw new ParseError("syntax");
        out.push({ t: "num", v: parseFloat(m[0]) }); i += m[0].length; continue;
      }
      if (/[A-Za-z]/.test(ch)) {
        var word = s.slice(i).match(/^[A-Za-z]+/)[0], j = 0;
        while (j < word.length) {
          var rest = word.slice(j).toLowerCase(), fn = null;
          FNS.forEach(function (f) { if (!fn && rest.indexOf(f) === 0) fn = f; });
          if (fn) { out.push({ t: "fn", v: fn === "wurzel" ? "sqrt" : fn === "log" ? "ln" : fn }); j += fn.length; continue; }
          var c = word[j];
          if (vars.indexOf(c) >= 0) out.push({ t: "var", v: c });
          else if (c === "e") out.push({ t: "num", v: Math.E, e: true });
          else throw new ParseError("letter", c);
          j++;
        }
        i += word.length; continue;
      }
      if ("+-*/^()".indexOf(ch) >= 0) { out.push({ t: "op", v: ch }); i++; continue; }
      throw new ParseError("symbol", ch);
    }
    return out;
  }

  function parse(src, vars) {
    var tk = tokenize(src, vars), pos = 0;
    if (!tk.length) throw new ParseError("empty");
    function isOp(o) { var t = tk[pos]; return t && t.t === "op" && t.v === o; }
    function expect(o) { if (!isOp(o)) throw new ParseError("syntax"); pos++; }
    function startsAtom() { var t = tk[pos]; return t && (t.t !== "op" || t.v === "("); }
    function expr() {
      var n = term();
      while (isOp("+") || isOp("-")) { var o = tk[pos++].v; n = { op: o, a: n, b: term() }; }
      return n;
    }
    function term() {
      var n = unary();
      for (;;) {
        if (isOp("*") || isOp("/")) { var o = tk[pos++].v; n = { op: o, a: n, b: unary() }; }
        else if (startsAtom()) n = { op: "*", a: n, b: power() };
        else return n;
      }
    }
    function unary() {
      if (isOp("-")) { pos++; return { op: "neg", a: unary() }; }
      if (isOp("+")) { pos++; return unary(); }
      return power();
    }
    function power() {
      var b = atom();
      if (isOp("^")) { pos++; return { op: "^", a: b, b: unary() }; }
      return b;
    }
    function atom() {
      var t = tk[pos++];
      if (!t) throw new ParseError("syntax");
      if (t.t === "num") return { num: t.v, e: t.e };
      if (t.t === "var") return { v: t.v };
      if (t.t === "fn") {
        var a;
        if (isOp("(")) { pos++; a = expr(); expect(")"); } else a = power();
        return { fn: t.v, a: a };
      }
      if (t.t === "op" && t.v === "(") { var n = expr(); expect(")"); return n; }
      throw new ParseError("syntax");
    }
    var tree = expr();
    if (pos < tk.length) throw new ParseError("syntax");
    return tree;
  }

  function evaluate(n, env) {
    if ("num" in n) return n.num;
    if ("v" in n) return env[n.v];
    if ("fn" in n) {
      var a = evaluate(n.a, env);
      return n.fn === "sqrt" ? Math.sqrt(a) : n.fn === "exp" ? Math.exp(a) : Math.log(a);
    }
    var x = evaluate(n.a, env);
    if (n.op === "neg") return -x;
    var y = evaluate(n.b, env);
    switch (n.op) {
      case "+": return x + y;
      case "-": return x - y;
      case "*": return x * y;
      case "/": return x / y;
      default: return Math.pow(x, y);
    }
  }

  function usesVar(n, name) {
    if ("v" in n) return n.v === name;
    if ("num" in n) return false;
    return (n.a ? usesVar(n.a, name) : false) || (n.b ? usesVar(n.b, name) : false);
  }
  function isPlain(n) { return "num" in n ? !n.e : (n.op === "neg" || n.op === "/") ? isPlain(n.a) && (!n.b || isPlain(n.b)) : false; }

  // How the parser read the input, in ordinary notation, so students can catch typos.
  var PREC = { "+": 1, "-": 1, "*": 2, "/": 2, neg: 3, "^": 4 };
  function show(n, outer) {
    outer = outer || 0;
    var s, p;
    if ("num" in n) return n.e ? "e" : nf(n.num, 6);
    if ("v" in n) return v(n.v);
    if ("fn" in n) return (n.fn === "sqrt" ? "√" : n.fn) + "(" + show(n.a) + ")";
    p = PREC[n.op];
    if (n.op === "neg") s = "−" + show(n.a, 3);
    else if (n.op === "^") s = show(n.a, 5) + sup(show(n.b));
    else if (n.op === "/") { s = fr(show(n.a), show(n.b)); p = 5; }
    else if (n.op === "*") {
      var a = show(n.a, 2), b = show(n.b, 2.5);
      s = ("num" in n.a && !("num" in n.b)) ? a + b : a + DOT + b;
    } else s = show(n.a, 1) + (n.op === "+" ? " + " : " − ") + show(n.b, 1.5);
    return p < outer ? "(" + s + ")" : s;
  }

  // Compare two functions at random points of the domain.
  function sameFn(f, g, dom, vars) {
    var hits = 0;
    for (var k = 0; k < 40 && hits < 6; k++) {
      var env = {};
      vars.forEach(function (name) { var r = dom[name] || [0.5, 3]; env[name] = r[0] + Math.random() * (r[1] - r[0]); });
      var a = f(env), b = g(env);
      if (!isFinite(a) || !isFinite(b)) continue;
      if (Math.abs(a - b) > 1e-6 * Math.max(1, Math.abs(a), Math.abs(b))) return false;
      hits++;
    }
    return hits >= 3;
  }

  /* ---------- Modules ---------- */

  function build(L) {
    LANG = L;
    var de = L === "de";
    function tr(en, dd) { return de ? dd : en; }
    var X = v("x"), P = v("p"), Q = v("q"), t_ = v("t"), T_ = v("T"), c_ = v("c"), Y_ = v("Y"), E_ = v("E"), R_ = v("R");
    var f_ = v("f"), u_ = v("u"), w_ = v("v");
    var EUR = tr("euros", "Euro"), PCT = tr("percent", "Prozent");
    var M = [];

    /* 1. Rearranging equations */
    M.push({
      id: "m1", title: tr("Rearranging equations", "Gleichungen umstellen"), short: tr("Rearranging", "Umstellen"),
      idea: tr(
        "<p>An equation stays true if you do the same to both sides. To solve for " + P + ", collect all terms with " + P + " on one side and everything else on the other, then divide by the number in front of " + P + ". A term that moves across the equals sign changes its sign, because you subtract it from both sides.</p>" +
        "<p>Inverting a function is the same skill. Demand " + X + " = 100 − 2" + P + " gives the quantity for each price. Inverse demand " + P + "(" + X + ") gives the price for each quantity. The answer is a formula in " + X + ", not a number.</p>",
        "<p>Eine Gleichung bleibt richtig, wenn Sie auf beiden Seiten dasselbe tun. Um nach " + P + " aufzulösen, bringen Sie alle Terme mit " + P + " auf eine Seite und alles andere auf die andere Seite. Dann teilen Sie durch die Zahl vor " + P + ". Ein Term, der die Seite wechselt, wechselt sein Vorzeichen, weil Sie ihn auf beiden Seiten abziehen.</p>" +
        "<p>Eine Funktion umkehren ist dieselbe Fertigkeit. Die Nachfrage " + X + " = 100 − 2" + P + " gibt die Menge zu jedem Preis an. Die inverse Nachfrage " + P + "(" + X + ") gibt den Preis zu jeder Menge an. Die Antwort ist eine Formel in " + X + ", keine Zahl.</p>"),
      example: {
        task: tr("Write the price " + P + " as a function of the quantity " + X + " when " + X + " = 100 − 2" + P + ".",
          "Schreiben Sie den Preis " + P + " als Funktion der Menge " + X + ", wenn " + X + " = 100 − 2" + P + "."),
        steps: [
          [X + " = 100 − 2" + P, tr("Start.", "Ausgangsgleichung.")],
          [X + " + 2" + P + " = 100", tr("Add 2" + P + " to both sides.", "Auf beiden Seiten 2" + P + " addieren.")],
          ["2" + P + " = 100 − " + X, tr("Subtract " + X + " from both sides.", "Auf beiden Seiten " + X + " abziehen.")],
          [P + " = 50 − " + fr(X, "2"), tr("Divide both sides by 2. Every term on the right is divided.", "Beide Seiten durch 2 teilen. Jeder Term rechts wird geteilt.")],
          [tr("Check: ", "Probe: ") + X + " = 80 " + tr("gives", "ergibt") + " " + P + " = 50 − 40 = 10, " + tr("and", "und") + " " + X + "(10) = 100 − 20 = 80.", tr("Plug a number back in to test the formula.", "Setzen Sie eine Zahl ein, um die Formel zu prüfen.")]
        ]
      },
      errors: [
        { task: tr("Write " + P + " as a function of " + X + " for " + X + " = 100 − 2" + P + ".", "Schreiben Sie " + P + " als Funktion von " + X + " für " + X + " = 100 − 2" + P + "."),
          lines: [X + " = 100 − 2" + P, tr("Take ", "Setze ") + P + " = 10: " + X + " = 100 − 2" + DOT + "10", X + " = 80"], wrong: 1,
          why: tr("The task asks for a formula that works for every " + X + ". Plugging in " + P + " = 10 gives one point on the demand curve, not the inverse function. Keep " + X + " as a letter and isolate " + P + ".",
            "Gefragt ist eine Formel, die für jedes " + X + " gilt. Wer " + P + " = 10 einsetzt, erhält einen Punkt auf der Nachfragekurve, nicht die Umkehrfunktion. Lassen Sie " + X + " als Buchstaben stehen und isolieren Sie " + P + ".") },
        { task: tr("Solve 120 − 4" + P + " = 20 + 6" + P + " for " + P + ".", "Lösen Sie 120 − 4" + P + " = 20 + 6" + P + " nach " + P + " auf."),
          lines: ["120 − 4" + P + " = 20 + 6" + P, "120 + 20 = 6" + P + " + 4" + P, "140 = 10" + P, P + " = 14"], wrong: 1,
          why: tr("The 20 moved to the left without changing its sign. Subtracting 20 from both sides gives 120 − 20 = 100, so " + P + " = 10.",
            "Die 20 hat die Seite gewechselt, aber ihr Vorzeichen behalten. Wer auf beiden Seiten 20 abzieht, erhält 120 − 20 = 100, also " + P + " = 10.") }
      ],
      practice: [
        function () {
          var p0 = ri(2, 15), b = ri(1, 9), d = ri(1, 9), c = ri(5, 40), a = c + (b + d) * p0;
          return {
            q: tr("Solve for " + P + ": ", "Lösen Sie nach " + P + " auf: ") + a + " − " + co(b, P) + " = " + c + " + " + co(d, P),
            kind: "num", ans: p0, tol: 1e-6,
            mis: [
              { v: (a + c) / (b + d), m: tr("The " + c + " changed sides but kept its sign. Moving a term across the equals sign flips its sign.", "Die " + c + " hat die Seite gewechselt, aber ihr Vorzeichen behalten. Beim Seitenwechsel dreht sich das Vorzeichen.") },
              { v: d !== b ? (a - c) / (d - b) : NaN, m: tr("Check the signs of the " + P + " terms: you need " + (b + d) + P + " on one side.", "Prüfen Sie die Vorzeichen der " + P + "-Terme: Auf einer Seite muss " + (b + d) + P + " stehen.") },
              { v: a - b * p0, m: tr("That is the value of each side of the equation at the solution. The question asks for " + P + " itself.", "Das ist der Wert beider Seiten der Gleichung an der Lösung. Gefragt ist " + P + " selbst.") }
            ],
            hint: tr("Bring all " + P + " terms to the right and all numbers to the left. What is " + a + " − " + c + "?", "Bringen Sie alle " + P + "-Terme nach rechts und alle Zahlen nach links. Was ist " + a + " − " + c + "?"),
            sol: [a + " − " + c + " = " + d + P + " + " + b + P, (a - c) + " = " + (b + d) + P, P + " = " + fr(a - c, b + d) + " = " + p0]
          };
        },
        function () {
          var B = pick([2, 4, 5]), A = B * ri(10, 40);
          return {
            q: tr("Demand is " + X + " = " + A + " − " + B + P + ". Write the price " + P + " as a function of " + X + ".",
              "Die Nachfrage ist " + X + " = " + A + " − " + B + P + ". Schreiben Sie den Preis " + P + " als Funktion von " + X + "."),
            kind: "expr", vars: ["x"], dom: { x: [1, A / 2] },
            ans: function (e) { return (A - e.x) / B; }, typed: (A / B) + " - x/" + B,
            need: { x: tr("Your answer contains no " + X + ". The task asks for a formula in " + X + ": keep " + X + " as a letter and isolate " + P + ".", "Ihre Antwort enthält kein " + X + ". Gefragt ist eine Formel in " + X + ": Lassen Sie " + X + " als Buchstaben stehen und isolieren Sie " + P + ".") },
            mis: [
              { f: function (e) { return A - e.x / B; }, m: tr("Divide every term by " + B + ", including " + A + ".", "Teilen Sie jeden Term durch " + B + ", auch " + A + ".") },
              { f: function (e) { return (e.x - A) / B; }, m: tr("Check the sign: " + B + P + " = " + A + " − " + X + ".", "Prüfen Sie das Vorzeichen: " + B + P + " = " + A + " − " + X + ".") },
              { f: function (e) { return A - B * e.x; }, m: tr("You swapped the letters instead of solving. Isolate " + P + " step by step.", "Sie haben die Buchstaben vertauscht, statt aufzulösen. Isolieren Sie " + P + " Schritt für Schritt.") },
              { f: function (e) { return A / B - B * e.x; }, m: tr("Dividing " + X + " by " + B + " gives " + fr(X, B) + ", not " + B + X + ".", X + " durch " + B + " ergibt " + fr(X, B) + ", nicht " + B + X + ".") }
            ],
            hint: tr("Add " + B + P + " to both sides, subtract " + X + ", then divide everything by " + B + ".", "Addieren Sie " + B + P + " auf beiden Seiten, ziehen Sie " + X + " ab und teilen Sie alles durch " + B + "."),
            sol: [B + P + " = " + A + " − " + X, P + " = " + fr(A + " − " + X, B) + " = " + (A / B) + " − " + fr(X, B)]
          };
        },
        function () {
          var D = pick([2, 3, 4, 5]), C = ri(5, 30);
          return {
            q: tr("Supply is " + X + " = " + C + " + " + D + Q + ". Write the price " + Q + " as a function of " + X + " (inverse supply).",
              "Das Angebot ist " + X + " = " + C + " + " + D + Q + ". Schreiben Sie den Preis " + Q + " als Funktion von " + X + " (inverses Angebot)."),
            kind: "expr", vars: ["x"], dom: { x: [C, C + 50] },
            ans: function (e) { return (e.x - C) / D; }, typed: "(x - " + C + ")/" + D,
            need: { x: tr("Your answer contains no " + X + ". Keep " + X + " as a letter.", "Ihre Antwort enthält kein " + X + ". Lassen Sie " + X + " als Buchstaben stehen.") },
            mis: [
              { f: function (e) { return (e.x + C) / D; }, m: tr("Moving " + C + " to the other side flips its sign.", "Wenn " + C + " die Seite wechselt, dreht sich das Vorzeichen.") },
              { f: function (e) { return e.x / D - C; }, m: tr("Divide the whole side by " + D + ", including " + C + ".", "Teilen Sie die ganze Seite durch " + D + ", auch " + C + ".") },
              { f: function (e) { return (C - e.x) / D; }, m: tr("Check the sign: " + D + Q + " = " + X + " − " + C + ".", "Prüfen Sie das Vorzeichen: " + D + Q + " = " + X + " − " + C + ".") }
            ],
            hint: tr("Subtract " + C + " from both sides, then divide by " + D + ".", "Ziehen Sie auf beiden Seiten " + C + " ab und teilen Sie dann durch " + D + "."),
            sol: [D + Q + " = " + X + " − " + C, Q + " = " + fr(X + " − " + C, D)]
          };
        }
      ],
      course: tr("<p>Inverse demand and supply are how the market diagrams in the lecture are drawn: price on the vertical axis. The <a href=\"../tax-incidence/?lang=en\">tax incidence simulator</a> uses them.</p>",
        "<p>Mit inverser Nachfrage und inversem Angebot werden die Marktdiagramme der Vorlesung gezeichnet: der Preis auf der senkrechten Achse. Der <a href=\"../tax-incidence/?lang=de\">Simulator zur Steuerinzidenz</a> nutzt sie.</p>")
    });

    /* 2. Solving with letters */
    M.push({
      id: "m2", title: tr("Solving for a variable with letters", "Nach einer Variablen auflösen"), short: tr("Letters", "Buchstaben"),
      idea: tr(
        "<p>The rules are the same as with numbers. Letters such as " + t_ + ", " + Y_ + " or " + c_ + " are numbers you have not been told. Three steps cause most errors:</p>" +
        "<ul><li>Brackets with a minus or a product: (1 − " + t_ + ")" + Y_ + " = " + Y_ + " − " + t_ + Y_ + ", and −(" + v("a") + " − " + v("b") + ") = −" + v("a") + " + " + v("b") + ".</li>" +
        "<li>Dividing: divide the whole side, every term, or put the whole side in brackets.</li>" +
        "<li>Never drop a letter or replace it by 0. If an answer looks too simple, test it with numbers.</li></ul>",
        "<p>Es gelten dieselben Regeln wie mit Zahlen. Buchstaben wie " + t_ + ", " + Y_ + " oder " + c_ + " sind Zahlen, die Sie nicht kennen. Drei Schritte verursachen die meisten Fehler:</p>" +
        "<ul><li>Klammern mit Minus oder Produkt: (1 − " + t_ + ")" + Y_ + " = " + Y_ + " − " + t_ + Y_ + " und −(" + v("a") + " − " + v("b") + ") = −" + v("a") + " + " + v("b") + ".</li>" +
        "<li>Teilen: Teilen Sie die ganze Seite, also jeden Term, oder setzen Sie die ganze Seite in Klammern.</li>" +
        "<li>Lassen Sie nie einen Buchstaben weg und ersetzen Sie ihn nicht durch 0. Wenn eine Antwort zu einfach aussieht, prüfen Sie sie mit Zahlen.</li></ul>"),
      example: {
        task: tr("Solve " + c_ + " = (1 − " + t_ + ")" + Y_ + " + " + t_ + E_ + " for " + E_ + ".", "Lösen Sie " + c_ + " = (1 − " + t_ + ")" + Y_ + " + " + t_ + E_ + " nach " + E_ + " auf."),
        steps: [
          [t_ + E_ + " = " + c_ + " − (1 − " + t_ + ")" + Y_, tr("Subtract (1 − " + t_ + ")" + Y_ + " from both sides. Keep the bracket.", "Auf beiden Seiten (1 − " + t_ + ")" + Y_ + " abziehen. Die Klammer bleibt stehen.")],
          [E_ + " = " + fr(c_ + " − (1 − " + t_ + ")" + Y_, t_), tr("Divide the whole right side by " + t_ + ".", "Die ganze rechte Seite durch " + t_ + " teilen.")],
          [tr("Check: ", "Probe: ") + t_ + " = " + nf(0.5) + ", " + Y_ + " = 10, " + E_ + " = 20 " + tr("give", "ergeben") + " " + c_ + " = 5 + 10 = 15. " + tr("The formula returns ", "Die Formel liefert ") + fr("15 − 5", nf(0.5)) + " = 20.", tr("Test with numbers you choose yourself.", "Prüfen Sie mit selbst gewählten Zahlen.")]
        ]
      },
      errors: [
        { task: tr("Solve " + c_ + " = (1 − " + t_ + ")" + Y_ + " + " + t_ + E_ + " for " + E_ + ".", "Lösen Sie " + c_ + " = (1 − " + t_ + ")" + Y_ + " + " + t_ + E_ + " nach " + E_ + " auf."),
          lines: [c_ + " = (1 − " + t_ + ")" + Y_ + " + " + t_ + E_, c_ + " = " + Y_ + " + " + t_ + Y_ + " + " + t_ + E_, t_ + E_ + " = " + c_ + " − " + Y_ + " − " + t_ + Y_], wrong: 1,
          why: tr("(1 − " + t_ + ")" + Y_ + " = " + Y_ + " − " + t_ + Y_ + ": the minus sign belongs to " + t_ + Y_ + ".", "(1 − " + t_ + ")" + Y_ + " = " + Y_ + " − " + t_ + Y_ + ": Das Minus gehört zu " + t_ + Y_ + ".") },
        { task: tr("Solve " + t_ + E_ + " = " + c_ + " − (1 − " + t_ + ")" + Y_ + " for " + E_ + ".", "Lösen Sie " + t_ + E_ + " = " + c_ + " − (1 − " + t_ + ")" + Y_ + " nach " + E_ + " auf."),
          lines: [t_ + E_ + " = " + c_ + " − (1 − " + t_ + ")" + Y_, E_ + " = " + c_ + " − " + fr("(1 − " + t_ + ")" + Y_, t_)], wrong: 1,
          why: tr("Only the second term was divided by " + t_ + ". Divide the whole right side: ", "Nur der zweite Term wurde durch " + t_ + " geteilt. Teilen Sie die ganze rechte Seite: ") + E_ + " = " + fr(c_ + " − (1 − " + t_ + ")" + Y_, t_) + "." }
      ],
      practice: [
        function () {
          var tt = pick([0.2, 0.25, 0.3, 0.4, 0.5]), Y = pick([100, 200, 400]), E = ri(2, 9) * 10;
          var c = (1 - tt) * Y + tt * E;
          return {
            q: tr("Numbers first: solve ", "Erst mit Zahlen: Lösen Sie ") + nf(c) + " = (1 − " + nf(tt) + ")" + DOT + Y + " + " + nf(tt) + E_ + tr(" for " + E_ + ".", " nach " + E_ + " auf."),
            kind: "num", ans: E, tol: 0.01,
            mis: [
              { v: (c - (1 + tt) * Y) / tt, m: "(1 − " + nf(tt) + ")" + DOT + Y + tr(" is ", " ist ") + nf((1 - tt) * Y) + tr(", not ", ", nicht ") + nf((1 + tt) * Y) + "." },
              { v: c - (1 - tt) * Y / tt, m: tr("Divide the whole right side by " + nf(tt) + ", not just one term.", "Teilen Sie die ganze rechte Seite durch " + nf(tt) + ", nicht nur einen Term.") },
              { v: (c - Y) / tt, m: tr("You dropped the " + nf(tt) + DOT + Y + " part of (1 − " + nf(tt) + ")" + DOT + Y + ".", "Der Teil " + nf(tt) + DOT + Y + " von (1 − " + nf(tt) + ")" + DOT + Y + " fehlt.") }
            ],
            hint: tr("Compute (1 − " + nf(tt) + ")" + DOT + Y + ", subtract it from " + nf(c) + ", then divide by " + nf(tt) + ".", "Berechnen Sie (1 − " + nf(tt) + ")" + DOT + Y + ", ziehen Sie das von " + nf(c) + " ab und teilen Sie durch " + nf(tt) + "."),
            sol: [nf(tt) + E_ + " = " + nf(c) + " − " + nf((1 - tt) * Y) + " = " + nf(tt * E), E_ + " = " + fr(nf(tt * E), nf(tt)) + " = " + E]
          };
        },
        function () {
          return {
            q: tr("Solve " + c_ + " = (1 − " + t_ + ")" + Y_ + " + " + t_ + E_ + " for " + E_ + ".", "Lösen Sie " + c_ + " = (1 − " + t_ + ")" + Y_ + " + " + t_ + E_ + " nach " + E_ + " auf."),
            kind: "expr", vars: ["c", "t", "Y"], dom: { c: [1, 10], t: [0.1, 0.9], Y: [1, 10] },
            ans: function (e) { return (e.c - (1 - e.t) * e.Y) / e.t; }, typed: "(c - (1-t)Y)/t",
            mis: [
              { f: function (e) { return (e.c - (1 + e.t) * e.Y) / e.t; }, m: tr("Sign error: (1 − t)Y = Y − tY.", "Vorzeichenfehler: (1 − t)Y = Y − tY.") },
              { f: function (e) { return e.c - (1 - e.t) * e.Y / e.t; }, m: tr("Only one term was divided by t. Divide the whole side: put it in brackets.", "Nur ein Term wurde durch t geteilt. Teilen Sie die ganze Seite: Setzen Sie sie in Klammern.") },
              { f: function (e) { return e.c / e.t - (1 - e.t) * e.Y; }, m: tr("Only c was divided by t. Divide the whole side.", "Nur c wurde durch t geteilt. Teilen Sie die ganze Seite.") },
              { f: function (e) { return (e.c - e.Y) / e.t; }, m: tr("The tY part of (1 − t)Y went missing.", "Der Teil tY von (1 − t)Y fehlt.") },
              { f: function (e) { return (e.t * e.Y - e.Y) / e.t; }, m: tr("c disappeared. Never replace a letter by 0.", "c ist verschwunden. Ersetzen Sie nie einen Buchstaben durch 0.") }
            ],
            hint: tr("Move (1 − t)Y to the left as a whole, then divide everything by t. Type it as (c-(1-t)Y)/t.", "Bringen Sie (1 − t)Y als Ganzes nach links und teilen Sie dann alles durch t. Tippen Sie es als (c-(1-t)Y)/t."),
            sol: [t_ + E_ + " = " + c_ + " − (1 − " + t_ + ")" + Y_, E_ + " = " + fr(c_ + " − (1 − " + t_ + ")" + Y_, t_)]
          };
        },
        function () {
          var k = ri(1, 3);
          if (k === 1) return {
            q: tr("A project must earn the return " + v("i") + " after a profit tax at rate " + t_ + ". Its return before tax is " + v("r") + ", so (1 − " + t_ + ")" + v("r") + " = " + v("i") + ". Solve for " + v("r") + ".",
              "Ein Projekt soll nach einer Gewinnsteuer mit Satz " + t_ + " die Rendite " + v("i") + " erzielen. Seine Rendite vor Steuern ist " + v("r") + ", also (1 − " + t_ + ")" + v("r") + " = " + v("i") + ". Lösen Sie nach " + v("r") + " auf."),
            kind: "expr", vars: ["i", "t"], dom: { i: [0.01, 0.1], t: [0.1, 0.6] },
            ans: function (e) { return e.i / (1 - e.t); }, typed: "i/(1-t)",
            mis: [
              { f: function (e) { return e.i * (1 - e.t); }, m: tr("To undo a multiplication by (1 − t), divide by it.", "Eine Multiplikation mit (1 − t) machen Sie rückgängig, indem Sie durch (1 − t) teilen.") },
              { f: function (e) { return e.i / (1 + e.t); }, m: tr("Keep the bracket as it is: divide by (1 − t).", "Lassen Sie die Klammer, wie sie ist: Teilen Sie durch (1 − t).") },
              { f: function (e) { return e.i / e.t; }, m: tr("Divide by the whole bracket (1 − t), not by t.", "Teilen Sie durch die ganze Klammer (1 − t), nicht durch t.") }
            ],
            hint: tr("Divide both sides by (1 − t).", "Teilen Sie beide Seiten durch (1 − t)."),
            sol: [v("r") + " = " + fr(v("i"), "1 − " + t_) + tr(". The tax scales up the required return.", ". Die Steuer skaliert die nötige Rendite nach oben.")]
          };
          if (k === 2) return {
            q: tr("Tax due is " + T_ + " = " + t_ + "(" + Y_ + " − " + v("D") + "), with income " + Y_ + ", deductions " + v("D") + " and tax rate " + t_ + ". Solve for " + Y_ + ".",
              "Die Steuerschuld ist " + T_ + " = " + t_ + "(" + Y_ + " − " + v("D") + ") mit Einkommen " + Y_ + ", Abzügen " + v("D") + " und Steuersatz " + t_ + ". Lösen Sie nach " + Y_ + " auf."),
            kind: "expr", vars: ["T", "t", "D"], dom: { T: [1, 10], t: [0.1, 0.6], D: [1, 10] },
            ans: function (e) { return e.T / e.t + e.D; }, typed: "T/t + D",
            mis: [
              { f: function (e) { return e.T / e.t - e.D; }, m: tr("D moves to the other side: it changes sign.", "D wechselt die Seite und damit das Vorzeichen.") },
              { f: function (e) { return (e.T + e.D) / e.t; }, m: tr("First divide by t, then add D. Only T is divided by t.", "Erst durch t teilen, dann D addieren. Nur T wird durch t geteilt.") },
              { f: function (e) { return e.T * e.t + e.D; }, m: tr("To undo a multiplication by t, divide by t.", "Eine Multiplikation mit t machen Sie rückgängig, indem Sie durch t teilen.") }
            ],
            hint: tr("Divide both sides by t, then add D. Capital and small letters differ: T and t.", "Teilen Sie beide Seiten durch t und addieren Sie dann D. Groß- und Kleinbuchstaben sind verschieden: T und t."),
            sol: [fr(T_, t_) + " = " + Y_ + " − " + v("D"), Y_ + " = " + fr(T_, t_) + " + " + v("D")]
          };
          return {
            q: tr("Solve " + v("y") + " = " + v("a") + " + " + v("b") + X + " for " + X + ".", "Lösen Sie " + v("y") + " = " + v("a") + " + " + v("b") + X + " nach " + X + " auf."),
            kind: "expr", vars: ["y", "a", "b"], dom: { y: [1, 10], a: [1, 10], b: [0.5, 5] },
            ans: function (e) { return (e.y - e.a) / e.b; }, typed: "(y - a)/b",
            mis: [
              { f: function (e) { return (e.y + e.a) / e.b; }, m: tr("a changes sign when it moves.", "a wechselt beim Seitenwechsel das Vorzeichen.") },
              { f: function (e) { return e.y / e.b - e.a; }, m: tr("Divide the whole side by b, including a.", "Teilen Sie die ganze Seite durch b, auch a.") },
              { f: function (e) { return (e.y - e.a) * e.b; }, m: tr("To undo a multiplication by b, divide by b.", "Eine Multiplikation mit b machen Sie rückgängig, indem Sie durch b teilen.") }
            ],
            hint: tr("Subtract a, then divide the whole side by b.", "Ziehen Sie a ab und teilen Sie dann die ganze Seite durch b."),
            sol: [v("b") + X + " = " + v("y") + " − " + v("a"), X + " = " + fr(v("y") + " − " + v("a"), v("b"))]
          };
        }
      ],
      course: tr("<p>Most results in the lecture come from solving for one letter: the return a project needs before tax, the concealed income in the Allingham–Sandmo model, the condition under which nobody evades. See the <a href=\"../tax-evasion/?lang=en\">tax evasion simulator</a>.</p>",
        "<p>Die meisten Ergebnisse der Vorlesung entstehen durch Auflösen nach einem Buchstaben: die Rendite, die ein Projekt vor Steuern braucht, das verschwiegene Einkommen im Allingham-Sandmo-Modell, die Bedingung, unter der niemand hinterzieht. Siehe den <a href=\"../tax-evasion/?lang=de\">Simulator zur Steuerhinterziehung</a>.</p>")
    });

    /* 3. Equilibrium with a tax */
    function taxItem(what) {
      var B = ri(1, 4), D = ri(1, 4), q0 = ri(8, 25), Tx = ri(2, 8), C = ri(0, 30);
      var A = C + D * q0 + B * (q0 + Tx), p1 = q0 + Tx, x1 = C + D * q0, p0 = (A - C) / (B + D);
      var setup = tr("Demand ", "Nachfrage ") + X + " = " + A + " − " + co(B, P) + tr(", supply ", ", Angebot ") + X + " = " + (C ? C + " + " : "") + co(D, Q) +
        tr(", and a tax of " + Tx + " euros per unit, so ", " und eine Mengensteuer von " + Tx + " Euro je Einheit, also ") + P + " = " + Q + " + " + Tx + ". ";
      var solve = [A + " − " + B + "(" + Q + " + " + Tx + ") = " + (C ? C + " + " : "") + D + Q,
        (A - B * Tx - C) + " = " + (B + D) + Q + tr(", so ", ", also ") + Q + " = " + q0 + ", " + P + " = " + p1 + ", " + X + " = " + x1,
        tr("Without the tax: ", "Ohne Steuer: ") + A + " − " + B + P + " = " + (C ? C + " + " : "") + D + P + tr(", so ", ", also ") + P + " = " + nf(p0)];
      if (what === "q") return {
        q: setup + tr("Find the producer price " + Q + ".", "Bestimmen Sie den Produzentenpreis " + Q + "."), kind: "num", ans: q0, tol: 0.01,
        mis: [
          { v: (A - C + B * Tx) / (B + D), m: tr("Sign error when expanding: ", "Vorzeichenfehler beim Ausmultiplizieren: ") + "−" + B + "(" + Q + " + " + Tx + ") = −" + B + Q + " − " + (B * Tx) + "." },
          { v: p0, m: tr("That is the price without the tax. Replace " + P + " by " + Q + " + " + Tx + " first.", "Das ist der Preis ohne Steuer. Ersetzen Sie zuerst " + P + " durch " + Q + " + " + Tx + ".") },
          { v: p1, m: tr("That is the consumer price " + P + ". The question asks for " + Q + ".", "Das ist der Konsumentenpreis " + P + ". Gefragt ist " + Q + ".") }
        ],
        hint: tr("Replace " + P + " by " + Q + " + " + Tx + " in demand, set it equal to supply and solve for " + Q + ".", "Ersetzen Sie " + P + " in der Nachfrage durch " + Q + " + " + Tx + ", setzen Sie Nachfrage gleich Angebot und lösen Sie nach " + Q + " auf."),
        sol: solve.slice(0, 2)
      };
      if (what === "rise") return {
        q: setup + tr("By how many euros does the tax raise the consumer price?", "Um wie viel Euro erhöht die Steuer den Konsumentenpreis?"), kind: "num", ans: p1 - p0, tol: 0.01, unit: EUR,
        mis: [
          { v: Tx, m: tr("That assumes consumers bear the whole tax. Compute both equilibria and compare.", "Das unterstellt, dass die Konsumenten die ganze Steuer tragen. Berechnen Sie beide Gleichgewichte und vergleichen Sie.") },
          { v: Tx - (p1 - p0), m: tr("That is how much the producer price falls.", "So stark sinkt der Produzentenpreis.") },
          { v: p1, m: tr("That is the new price level. The question asks for the change.", "Das ist der neue Preis. Gefragt ist die Änderung.") }
        ],
        hint: tr("Find " + P + " with the tax and " + P + " without the tax, then take the difference.", "Bestimmen Sie " + P + " mit und ohne Steuer und bilden Sie die Differenz."),
        sol: solve.concat([tr("Rise: ", "Anstieg: ") + p1 + " − " + nf(p0) + " = " + nf(p1 - p0)])
      };
      return {
        q: setup + tr("What share of the tax do consumers bear, in percent?", "Welchen Anteil der Steuer tragen die Konsumenten, in Prozent?"), kind: "num", ans: 100 * D / (B + D), tol: 0.6, unit: PCT,
        mis: [
          { v: 100 * B / (B + D), m: tr("That is the producers' share.", "Das ist der Anteil der Produzenten.") },
          { v: 100, m: tr("Consumers bear the whole tax only if supply is perfectly elastic.", "Die Konsumenten tragen die ganze Steuer nur bei vollkommen elastischem Angebot.") },
          { v: D / (B + D), m: tr("Give the share in percent: multiply by 100.", "Geben Sie den Anteil in Prozent an: mal 100.") }
        ],
        hint: tr("Share = rise in the consumer price divided by the tax.", "Anteil = Anstieg des Konsumentenpreises geteilt durch die Steuer."),
        sol: solve.concat([tr("Share: ", "Anteil: ") + fr(nf(p1 - p0), Tx) + " = " + nf(100 * D / (B + D), 1) + " " + PCT])
      };
    }
    M.push({
      id: "m3", title: tr("Market equilibrium with a tax", "Marktgleichgewicht mit Steuer"), short: tr("Tax equilibrium", "Gleichgewicht"),
      idea: tr(
        "<p>Demand depends on the price consumers pay, " + P + ". Supply depends on the price producers receive, " + Q + ". A tax of " + t_ + " euros per unit drives a wedge between them: " + P + " = " + Q + " + " + t_ + ".</p>" +
        "<ol><li>Replace " + P + " by " + Q + " + " + t_ + " in the demand function, so both sides use the same price.</li><li>Set demand equal to supply and solve for " + Q + ".</li><li>Then " + P + " = " + Q + " + " + t_ + ", and the quantity follows from either curve.</li></ol>" +
        "<p>Compare with the equilibrium without the tax. Usually the consumer price rises by less than the tax, and producers bear the rest.</p>",
        "<p>Die Nachfrage hängt vom Preis ab, den die Konsumenten zahlen, " + P + ". Das Angebot hängt vom Preis ab, den die Produzenten erhalten, " + Q + ". Eine Mengensteuer von " + t_ + " Euro je Einheit treibt einen Keil zwischen beide: " + P + " = " + Q + " + " + t_ + ".</p>" +
        "<ol><li>Ersetzen Sie " + P + " in der Nachfrage durch " + Q + " + " + t_ + ", damit beide Seiten denselben Preis verwenden.</li><li>Setzen Sie Nachfrage gleich Angebot und lösen Sie nach " + Q + " auf.</li><li>Dann ist " + P + " = " + Q + " + " + t_ + ", und die Menge folgt aus einer der beiden Kurven.</li></ol>" +
        "<p>Vergleichen Sie mit dem Gleichgewicht ohne Steuer. Meist steigt der Konsumentenpreis um weniger als die Steuer, den Rest tragen die Produzenten.</p>"),
      example: {
        task: tr("Demand " + X + " = 100 − 2" + P + ", supply " + X + " = 20 + 3" + Q + ", tax of 5 euros: " + P + " = " + Q + " + 5.",
          "Nachfrage " + X + " = 100 − 2" + P + ", Angebot " + X + " = 20 + 3" + Q + ", Mengensteuer von 5 Euro: " + P + " = " + Q + " + 5."),
        steps: [
          ["100 − 2(" + Q + " + 5) = 20 + 3" + Q, tr("Demand equals supply, with " + P + " = " + Q + " + 5.", "Nachfrage gleich Angebot, mit " + P + " = " + Q + " + 5.")],
          ["100 − 2" + Q + " − 10 = 20 + 3" + Q, tr("Expand: −2 multiplies both terms in the bracket, so −2" + DOT + "5 = −10.", "Ausmultiplizieren: −2 multipliziert beide Terme der Klammer, also −2" + DOT + "5 = −10.")],
          ["70 = 5" + Q, tr("Collect terms: 100 − 10 − 20 = 3" + Q + " + 2" + Q + ".", "Zusammenfassen: 100 − 10 − 20 = 3" + Q + " + 2" + Q + ".")],
          [Q + " = 14, " + P + " = 19, " + X + " = 20 + 3" + DOT + "14 = 62", tr("Producer price, consumer price, quantity.", "Produzentenpreis, Konsumentenpreis, Menge.")],
          [tr("Without the tax: ", "Ohne Steuer: ") + "100 − 2" + P + " = 20 + 3" + P + tr(", so ", ", also ") + P + " = 16.", tr("The consumer price rises by 3, the producer price falls by 2. Consumers bear 3 of the 5 euros.", "Der Konsumentenpreis steigt um 3, der Produzentenpreis sinkt um 2. Die Konsumenten tragen 3 der 5 Euro.")]
        ]
      },
      errors: [
        { task: tr("Solve ", "Lösen Sie ") + "100 − 2(" + Q + " + 5) = 20 + 3" + Q + tr(" for " + Q + ".", " nach " + Q + " auf."),
          lines: ["100 − 2(" + Q + " + 5) = 20 + 3" + Q, "100 − 2" + Q + " + 10 = 20 + 3" + Q, "90 = 5" + Q, Q + " = 18"], wrong: 1,
          why: "−2(" + Q + " + 5) = −2" + Q + " − 10. " + tr("The minus sign multiplies the 5 as well.", "Das Minus multipliziert auch die 5.") },
        { task: tr("Without the tax the price is 16. Find the consumer price with a tax of 5 euros.", "Ohne Steuer ist der Preis 16. Bestimmen Sie den Konsumentenpreis mit einer Steuer von 5 Euro."),
          lines: [tr("The tax is 5 euros per unit.", "Die Steuer beträgt 5 Euro je Einheit."), tr("Consumers pay the tax, so ", "Die Konsumenten zahlen die Steuer, also ") + P + " = 16 + 5 = 21."], wrong: 1,
          why: tr("Who hands the tax to the tax office does not decide who bears it. The new equilibrium decides: here " + P + " = 19, so consumers bear 3 euros and producers 2.",
            "Wer die Steuer an das Finanzamt abführt, entscheidet nicht darüber, wer sie trägt. Das entscheidet das neue Gleichgewicht: hier " + P + " = 19, die Konsumenten tragen also 3 Euro und die Produzenten 2.") }
      ],
      practice: [function () { return taxItem("q"); }, function () { return taxItem("rise"); }, function () { return taxItem("share"); }],
      course: tr("<p>This is tax incidence. With straight-line curves, the consumers' share of the tax is the slope of supply divided by the sum of both slopes, with slopes measured as the change in quantity per euro. In elasticities it is ε<sub>S</sub>/(ε<sub>S</sub> − ε<sub>D</sub>). Try it in the <a href=\"../tax-incidence/?lang=en\">tax incidence simulator</a>.</p>",
        "<p>Das ist Steuerinzidenz. Bei linearen Kurven ist der Anteil der Konsumenten die Steigung des Angebots geteilt durch die Summe beider Steigungen, gemessen als Mengenänderung je Euro. In Elastizitäten ist es ε<sub>S</sub>/(ε<sub>S</sub> − ε<sub>D</sub>). Probieren Sie es im <a href=\"../tax-incidence/?lang=de\">Simulator zur Steuerinzidenz</a> aus.</p>")
    });

    /* 4. Power rule */
    M.push({
      id: "m4", title: tr("Derivatives: the power rule", "Ableitungen: die Potenzregel"), short: tr("Power rule", "Potenzregel"),
      idea: tr(
        "<p>The derivative of " + v("a") + X + sup(v("n")) + " is " + v("a") + DOT + v("n") + DOT + X + sup(v("n") + " − 1") + ": bring the exponent down, then reduce it by one. A constant disappears, and " + v("a") + X + " becomes " + v("a") + ". Sums are differentiated term by term.</p>" +
        "<p>" + f_ + "′(2) means: first find the function " + f_ + "′(" + X + "), then put in " + X + " = 2. The value " + f_ + "(2) is the height of the function, not its slope.</p>",
        "<p>Die Ableitung von " + v("a") + X + sup(v("n")) + " ist " + v("a") + DOT + v("n") + DOT + X + sup(v("n") + " − 1") + ": Exponent nach vorn, dann um eins verringern. Eine Konstante fällt weg, und aus " + v("a") + X + " wird " + v("a") + ". Summen werden Term für Term abgeleitet.</p>" +
        "<p>" + f_ + "′(2) heißt: zuerst die Funktion " + f_ + "′(" + X + ") bestimmen, dann " + X + " = 2 einsetzen. Der Wert " + f_ + "(2) ist die Höhe der Funktion, nicht ihre Steigung.</p>"),
      example: {
        task: tr("Find " + f_ + "′(" + X + ") and " + f_ + "′(2) for ", "Bestimmen Sie " + f_ + "′(" + X + ") und " + f_ + "′(2) für ") + f_ + "(" + X + ") = 3" + X + sup(2) + " − 5" + X + " + 7.",
        steps: [
          [f_ + "′(" + X + ") = 3" + DOT + "2" + X + sup(1) + " − 5" + DOT + "1 + 0", tr("Power rule for each term; the constant 7 disappears.", "Potenzregel für jeden Term; die Konstante 7 fällt weg.")],
          [f_ + "′(" + X + ") = 6" + X + " − 5", tr("Simplify.", "Vereinfachen.")],
          [f_ + "′(2) = 6" + DOT + "2 − 5 = 7", tr("Now put in " + X + " = 2.", "Jetzt " + X + " = 2 einsetzen.")],
          [tr("Compare: ", "Zum Vergleich: ") + f_ + "(2) = 12 − 10 + 7 = 9.", tr("That is the height at " + X + " = 2, not the slope.", "Das ist die Höhe bei " + X + " = 2, nicht die Steigung.")]
        ]
      },
      errors: [
        { task: tr("Find " + f_ + "′(2) for ", "Bestimmen Sie " + f_ + "′(2) für ") + f_ + "(" + X + ") = 3" + X + sup(2) + " − 5" + X + " + 7.",
          lines: [f_ + "′(2) = 3" + DOT + "2" + sup(2) + " − 5" + DOT + "2 + 7", "= 12 − 10 + 7 = 9"], wrong: 0,
          why: tr("The 2 went into " + f_ + ", not into " + f_ + "′. Differentiate first: ", "Die 2 wurde in " + f_ + " eingesetzt, nicht in " + f_ + "′. Erst ableiten: ") + f_ + "′(" + X + ") = 6" + X + " − 5, " + tr("so", "also") + " " + f_ + "′(2) = 7." },
        { task: tr("Find " + f_ + "′(2) for ", "Bestimmen Sie " + f_ + "′(2) für ") + f_ + "(" + X + ") = 3" + X + sup(2) + " − 5" + X + " + 7.",
          lines: [f_ + "′(" + X + ") = 6" + X + " − 5", f_ + "′(2) = 6"], wrong: 1,
          why: tr("6 is the derivative of 6" + X + " − 5, that is " + f_ + "″. To get " + f_ + "′(2), put 2 into 6" + X + " − 5: 12 − 5 = 7.", "6 ist die Ableitung von 6" + X + " − 5, also " + f_ + "″. Für " + f_ + "′(2) setzen Sie 2 in 6" + X + " − 5 ein: 12 − 5 = 7.") }
      ],
      practice: [
        function () {
          var a = pick([1, 2, -2, 3, 4]), b = pick([-5, -3, -1, 2, 4, 6]), c = pick([-7, -4, 3, 5, 9]), d = ri(1, 12);
          return {
            q: tr("Find " + f_ + "′(" + X + ") for ", "Bestimmen Sie " + f_ + "′(" + X + ") für ") + f_ + "(" + X + ") = " + poly([[a, X + sup(3)], [b, X + sup(2)], [c, X], [d, ""]]) + ".",
            kind: "expr", vars: ["x"], dom: { x: [-3, 3] },
            ans: function (e) { return 3 * a * e.x * e.x + 2 * b * e.x + c; },
            orig: function (e) { return a * Math.pow(e.x, 3) + b * e.x * e.x + c * e.x + d; },
            typed: (3 * a) + "x^2 + " + (2 * b) + "x + " + c,
            need: { x: tr("The derivative still depends on " + X + ".", "Die Ableitung hängt noch von " + X + " ab.") },
            mis: [
              { f: function (e) { return 3 * a * Math.pow(e.x, 3) + 2 * b * e.x * e.x + c * e.x; }, m: tr("Bring the exponent down and reduce it by one: " + X + sup(3) + " becomes 3" + X + sup(2) + ".", "Exponent nach vorn und um eins verringern: Aus " + X + sup(3) + " wird 3" + X + sup(2) + ".") },
              { f: function (e) { return 3 * a * e.x * e.x + 2 * b * e.x + c + d; }, m: tr("The constant " + d + " disappears when you differentiate.", "Die Konstante " + d + " fällt beim Ableiten weg.") },
              { f: function (e) { return a * e.x * e.x + b * e.x + c; }, m: tr("Bring the exponent down as a factor: 3" + DOT + a + " for the first term.", "Der Exponent kommt als Faktor nach vorn: 3" + DOT + a + " beim ersten Term.") }
            ],
            hint: tr("Term by term: ", "Term für Term: ") + v("a") + X + sup(v("n")) + tr(" becomes ", " wird zu ") + v("a") + v("n") + X + sup(v("n") + "−1") + tr(". Type powers with ^, as in 6x^2.", ". Potenzen tippen Sie mit ^, etwa 6x^2."),
            sol: [f_ + "′(" + X + ") = " + poly([[3 * a, X + sup(2)], [2 * b, X], [c, ""]])]
          };
        },
        function () {
          var a = ri(1, 5), b = pick([-7, -5, -3, 2, 4]), c = ri(1, 9), x0 = ri(1, 5);
          var fp = 2 * a * x0 + b, f0 = a * x0 * x0 + b * x0 + c;
          return {
            q: tr("Find " + f_ + "′(" + x0 + ") for ", "Bestimmen Sie " + f_ + "′(" + x0 + ") für ") + f_ + "(" + X + ") = " + poly([[a, X + sup(2)], [b, X], [c, ""]]) + ".",
            kind: "num", ans: fp, tol: 1e-6,
            mis: [
              { v: f0, m: tr("That is " + f_ + "(" + x0 + "), the height. Differentiate first, then put in " + X + " = " + x0 + ".", "Das ist " + f_ + "(" + x0 + "), die Höhe. Erst ableiten, dann " + X + " = " + x0 + " einsetzen.") },
              { v: 2 * a, m: tr("That is " + f_ + "″, the derivative of " + f_ + "′. Put " + x0 + " into " + f_ + "′(" + X + ") instead.", "Das ist " + f_ + "″, die Ableitung von " + f_ + "′. Setzen Sie stattdessen " + x0 + " in " + f_ + "′(" + X + ") ein.") },
              { v: b, m: tr("That is " + f_ + "′(0). Put in " + X + " = " + x0 + ".", "Das ist " + f_ + "′(0). Setzen Sie " + X + " = " + x0 + " ein.") }
            ],
            hint: tr("First " + f_ + "′(" + X + "), then " + X + " = " + x0 + ".", "Erst " + f_ + "′(" + X + "), dann " + X + " = " + x0 + "."),
            sol: [f_ + "′(" + X + ") = " + poly([[2 * a, X], [b, ""]]), f_ + "′(" + x0 + ") = " + (2 * a) + DOT + x0 + (b < 0 ? " − " + (-b) : " + " + b) + " = " + fp]
          };
        },
        function () {
          var a = pick([0.002, 0.003, 0.004]), b = pick([0.1, 0.12, 0.15]), Y0 = pick([20, 30, 40, 50]);
          var mtr = 2 * a * Y0 + b, atr = a * Y0 + b;
          return {
            q: tr("Tax due is ", "Die Steuerschuld ist ") + T_ + "(" + Y_ + ") = " + nf(a) + Y_ + sup(2) + " + " + nf(b) + Y_ + tr(", with income " + Y_ + " and tax " + T_ + " in thousand euros. What is the marginal tax rate ", " mit Einkommen " + Y_ + " und Steuer " + T_ + " in Tausend Euro. Wie hoch ist der Grenzsteuersatz ") + T_ + "′(" + Y_ + ") " + tr("at", "bei") + " " + Y_ + " = " + Y0 + "? " + tr("Give a decimal, such as 0.25.", "Geben Sie eine Dezimalzahl an, etwa 0,25."),
            kind: "num", ans: mtr, tol: 0.0005,
            mis: [
              { v: atr, m: tr("That is the average tax rate " + T_ + "/" + Y_ + ". The marginal rate is the derivative " + T_ + "′(" + Y_ + ").", "Das ist der Durchschnittssteuersatz " + T_ + "/" + Y_ + ". Der Grenzsteuersatz ist die Ableitung " + T_ + "′(" + Y_ + ").") },
              { v: a * Y0 * Y0 + b * Y0, m: tr("That is the tax due. The marginal rate is the slope " + T_ + "′(" + Y_ + ").", "Das ist die Steuerschuld. Der Grenzsteuersatz ist die Steigung " + T_ + "′(" + Y_ + ").") },
              { v: 100 * mtr, m: tr("Give the rate as a decimal, not in percent.", "Geben Sie den Satz als Dezimalzahl an, nicht in Prozent.") }
            ],
            hint: T_ + "′(" + Y_ + ") = 2" + DOT + nf(a) + Y_ + " + " + nf(b) + ".",
            sol: [T_ + "′(" + Y_ + ") = " + nf(2 * a) + Y_ + " + " + nf(b), T_ + "′(" + Y0 + ") = " + nf(mtr) + tr(": each extra euro is taxed at " + nf(100 * mtr) + " percent; the average rate is " + nf(100 * atr) + " percent.", ": Jeder zusätzliche Euro wird mit " + nf(100 * mtr) + " Prozent besteuert; der Durchschnittssteuersatz beträgt " + nf(100 * atr) + " Prozent.")]
          };
        }
      ],
      course: tr("<p>Marginal tax rates, marginal utility and marginal cost are derivatives. The difference between " + f_ + " and " + f_ + "′ is the difference between the average and the marginal tax rate.</p>",
        "<p>Grenzsteuersätze, Grenznutzen und Grenzkosten sind Ableitungen. Der Unterschied zwischen " + f_ + " und " + f_ + "′ ist der Unterschied zwischen Durchschnitts- und Grenzsteuersatz.</p>")
    });

    /* 5. Roots and fractions */
    M.push({
      id: "m5", title: tr("Roots and fractions as powers", "Wurzeln und Brüche als Potenzen"), short: tr("Roots, fractions", "Wurzeln, Brüche"),
      idea: tr("<p>Rewrite roots and fractions as powers before you differentiate:</p>", "<p>Schreiben Sie Wurzeln und Brüche vor dem Ableiten als Potenzen:</p>") +
        "<p class=\"mr-math\">√" + X + " = " + X + sup("1/2") + " &nbsp;&nbsp; " + fr("1", X) + " = " + X + sup("−1") + " &nbsp;&nbsp; " + fr("3", X + sup(2)) + " = 3" + X + sup("−2") + " &nbsp;&nbsp; " + fr("1", "√" + X) + " = " + X + sup("−1/2") + "</p>" +
        tr("<p>Then use the power rule. With a negative exponent, subtracting one makes it more negative: " + X + sup("−1") + " becomes −1" + DOT + X + sup("−2") + ". So the derivative of " + fr("2", X) + " is −" + fr("2", X + sup(2)) + ", with a minus sign.</p>" +
          "<p>Evaluating: 4" + sup("−1/2") + " = " + fr("1", "√4") + " = " + fr("1", "2") + ". A negative exponent means one over, not a negative number.</p>",
          "<p>Dann gilt die Potenzregel. Bei einem negativen Exponenten macht das Abziehen von eins ihn noch negativer: Aus " + X + sup("−1") + " wird −1" + DOT + X + sup("−2") + ". Die Ableitung von " + fr("2", X) + " ist also −" + fr("2", X + sup(2)) + ", mit Minus.</p>" +
          "<p>Einsetzen: 4" + sup("−1/2") + " = " + fr("1", "√4") + " = " + fr("1", "2") + ". Ein negativer Exponent bedeutet „eins durch“, keine negative Zahl.</p>"),
      example: {
        task: tr("Find " + f_ + "′(" + X + ") and " + f_ + "′(4) for ", "Bestimmen Sie " + f_ + "′(" + X + ") und " + f_ + "′(4) für ") + f_ + "(" + X + ") = 4√" + X + " + " + fr("2", X) + ".",
        steps: [
          [f_ + "(" + X + ") = 4" + X + sup("1/2") + " + 2" + X + sup("−1"), tr("Rewrite as powers.", "Als Potenzen schreiben.")],
          [f_ + "′(" + X + ") = 4" + DOT + "½" + X + sup("−1/2") + " + 2" + DOT + "(−1)" + X + sup("−2"), tr("Power rule: exponent down, then minus one.", "Potenzregel: Exponent nach vorn, dann minus eins.")],
          [f_ + "′(" + X + ") = " + fr("2", "√" + X) + " − " + fr("2", X + sup(2)), tr("Rewrite back.", "Zurückschreiben.")],
          [f_ + "′(4) = " + fr("2", "2") + " − " + fr("2", "16") + " = 1 − " + fr("1", "8") + " = " + fr("7", "8"), tr("Put in " + X + " = 4.", X + " = 4 einsetzen.")]
        ]
      },
      errors: [
        { task: tr("Find " + f_ + "′(" + X + ") for ", "Bestimmen Sie " + f_ + "′(" + X + ") für ") + f_ + "(" + X + ") = 4√" + X + " + " + fr("2", X) + ".",
          lines: [f_ + "(" + X + ") = 4" + X + sup("1/2") + " + " + fr("2", X), f_ + "′(" + X + ") = 2" + X + sup("−1/2") + " + " + fr("2", X)], wrong: 1,
          why: tr("The second term was not differentiated. Write " + fr("2", X) + " = 2" + X + sup("−1") + "; its derivative is −2" + X + sup("−2") + " = −" + fr("2", X + sup(2)) + ".",
            "Der zweite Term wurde nicht abgeleitet. Schreiben Sie " + fr("2", X) + " = 2" + X + sup("−1") + "; die Ableitung ist −2" + X + sup("−2") + " = −" + fr("2", X + sup(2)) + ".") },
        { task: tr("Evaluate ", "Berechnen Sie ") + "2" + DOT + "4" + sup("−1/2") + ".",
          lines: ["2" + DOT + "4" + sup("−1/2"), "= −2" + DOT + "√4 = −4"], wrong: 1,
          why: tr("A negative exponent means one over: 4" + sup("−1/2") + " = " + fr("1", "√4") + " = ½. So 2" + DOT + "4" + sup("−1/2") + " = 1.",
            "Ein negativer Exponent bedeutet „eins durch“: 4" + sup("−1/2") + " = " + fr("1", "√4") + " = ½. Also 2" + DOT + "4" + sup("−1/2") + " = 1.") },
        { task: tr("Find the derivative of ", "Bestimmen Sie die Ableitung von ") + fr("2", X) + ".",
          lines: [fr("2", X) + " = 2" + X + sup("−1"), tr("derivative: ", "Ableitung: ") + "2" + DOT + X + sup("−2") + " = " + fr("2", X + sup(2))], wrong: 1,
          why: tr("The exponent −1 comes down as a factor: 2" + DOT + "(−1)" + X + sup("−2") + " = −" + fr("2", X + sup(2)) + ". The function falls, so its slope is negative.",
            "Der Exponent −1 kommt als Faktor nach vorn: 2" + DOT + "(−1)" + X + sup("−2") + " = −" + fr("2", X + sup(2)) + ". Die Funktion fällt, ihre Steigung ist also negativ.") }
      ],
      practice: [
        function () {
          var one = tr("One over means a negative exponent.", "„Eins durch“ bedeutet einen negativen Exponenten.");
          var it = pick([
            ["√" + X, 0.5, [[2, tr("√" + X + " is " + X + sup("1/2") + ", not " + X + sup(2) + ".", "√" + X + " ist " + X + sup("1/2") + ", nicht " + X + sup(2) + ".")]]],
            [fr("1", X), -1, [[1, one]]],
            [fr("1", X + sup(2)), -2, [[2, one]]],
            [fr("1", "√" + X), -0.5, [[0.5, one], [-2, tr("√ is the exponent ½.", "√ ist der Exponent ½.")]]],
            [X + "√" + X, 1.5, [[0.5, tr("Multiply " + X + sup(1) + DOT + X + sup("1/2") + ": add the exponents.", "Multiplizieren Sie " + X + sup(1) + DOT + X + sup("1/2") + ": Die Exponenten werden addiert.")]]],
            [fr("√" + X, X), -0.5, [[0.5, tr("Dividing by " + X + " subtracts 1 from the exponent.", "Teilen durch " + X + " zieht 1 vom Exponenten ab.")]]],
            ["∛" + X, 1 / 3, [[3, tr("The third root is the exponent ⅓.", "Die dritte Wurzel ist der Exponent ⅓.")]]]
          ]);
          return {
            q: tr("Write " + it[0] + " as " + X + sup(v("k")) + ". What is " + v("k") + "? (Fractions such as 1/3 are fine.)", "Schreiben Sie " + it[0] + " als " + X + sup(v("k")) + ". Wie groß ist " + v("k") + "? (Brüche wie 1/3 sind erlaubt.)"),
            kind: "num", ans: it[1], tol: 0.005, plain: true,
            mis: it[2].map(function (m) { return { v: m[0], m: m[1] }; }),
            hint: tr("√ is the power ½; one over is a minus sign in the exponent; when you multiply powers, add the exponents.", "√ ist die Potenz ½; „eins durch“ ist ein Minus im Exponenten; beim Multiplizieren von Potenzen werden die Exponenten addiert."),
            sol: [it[0] + " = " + X + sup(it[1] === 1 / 3 ? "1/3" : nf(it[1]))]
          };
        },
        function () {
          var a = pick([2, 4, 6, 8]), b = ri(1, 6);
          return {
            q: tr("Find " + f_ + "′(" + X + ") for ", "Bestimmen Sie " + f_ + "′(" + X + ") für ") + f_ + "(" + X + ") = " + a + "√" + X + " + " + fr(b, X) + tr(". Type a root as sqrt(x).", ". Eine Wurzel tippen Sie als sqrt(x)."),
            kind: "expr", vars: ["x"], dom: { x: [0.5, 5] },
            ans: function (e) { return a / 2 / Math.sqrt(e.x) - b / (e.x * e.x); },
            orig: function (e) { return a * Math.sqrt(e.x) + b / e.x; },
            typed: (a / 2) + "/sqrt(x) - " + b + "/x^2",
            need: { x: tr("The derivative still depends on " + X + ".", "Die Ableitung hängt noch von " + X + " ab.") },
            mis: [
              { f: function (e) { return a / 2 / Math.sqrt(e.x) + b / (e.x * e.x); }, m: tr("Sign: the derivative of " + X + sup("−1") + " is −" + X + sup("−2") + ".", "Vorzeichen: Die Ableitung von " + X + sup("−1") + " ist −" + X + sup("−2") + ".") },
              { f: function (e) { return a / 2 / Math.sqrt(e.x) + b / e.x; }, m: tr("The fraction " + fr(b, X) + " was not differentiated. Write it as " + b + X + sup("−1") + " first.", "Der Bruch " + fr(b, X) + " wurde nicht abgeleitet. Schreiben Sie ihn zuerst als " + b + X + sup("−1") + ".") },
              { f: function (e) { return a / Math.sqrt(e.x) - b / (e.x * e.x); }, m: tr("The ½ from the exponent of √" + X + " is missing.", "Das ½ aus dem Exponenten von √" + X + " fehlt.") },
              { f: function (e) { return a / 2 * Math.sqrt(e.x) - b / (e.x * e.x); }, m: tr("The exponent ½ minus one is −½: the root ends up in the denominator.", "Der Exponent ½ minus eins ist −½: Die Wurzel steht danach im Nenner.") }
            ],
            hint: tr("Rewrite as ", "Schreiben Sie um zu ") + a + X + sup("1/2") + " + " + b + X + sup("−1") + tr(", then use the power rule on each term.", " und wenden Sie auf jeden Term die Potenzregel an."),
            sol: [f_ + "(" + X + ") = " + a + X + sup("1/2") + " + " + b + X + sup("−1"), f_ + "′(" + X + ") = " + (a / 2) + X + sup("−1/2") + " − " + b + X + sup("−2") + " = " + fr(a / 2, "√" + X) + " − " + fr(b, X + sup(2))]
          };
        },
        function () {
          var a = pick([2, 4, 6, 8]), b = ri(1, 6), r = pick([1, 2, 3, 4]), x0 = r * r;
          var ans = a / 2 / r - b / (x0 * x0);
          return {
            q: tr("Find " + f_ + "′(" + x0 + ") for ", "Bestimmen Sie " + f_ + "′(" + x0 + ") für ") + f_ + "(" + X + ") = " + a + "√" + X + " + " + fr(b, X) + tr(". Give three decimals or a fraction such as 7/8.", ". Geben Sie drei Nachkommastellen oder einen Bruch wie 7/8 an."),
            kind: "num", ans: ans, tol: 0.0006,
            mis: [
              { v: a * r + b / x0, m: tr("That is " + f_ + "(" + x0 + "). Differentiate first.", "Das ist " + f_ + "(" + x0 + "). Erst ableiten.") },
              { v: a / 2 / r + b / (x0 * x0), m: tr("Sign: the derivative of " + fr(b, X) + " is −" + fr(b, X + sup(2)) + ".", "Vorzeichen: Die Ableitung von " + fr(b, X) + " ist −" + fr(b, X + sup(2)) + ".") },
              { v: a / 2 / r + b / x0, m: tr("The fraction " + fr(b, X) + " was not differentiated.", "Der Bruch " + fr(b, X) + " wurde nicht abgeleitet.") }
            ],
            hint: f_ + "′(" + X + ") = " + fr(a / 2, "√" + X) + " − " + fr(b, X + sup(2)) + tr("; now put in " + X + " = " + x0 + ".", "; jetzt " + X + " = " + x0 + " einsetzen."),
            sol: [f_ + "′(" + X + ") = " + fr(a / 2, "√" + X) + " − " + fr(b, X + sup(2)), f_ + "′(" + x0 + ") = " + fr(a / 2, r) + " − " + fr(b, x0 * x0) + " = " + nf(ans, 4)]
          };
        }
      ],
      course: tr("<p>Roots appear in utility functions such as " + v("u") + "(" + v("C") + ") = √" + v("C") + ". Marginal utility " + fr("1", "2√" + v("C")) + " falls as consumption rises, which describes risk aversion. That is why taxpayers in the Allingham–Sandmo model dislike risk.</p>",
        "<p>Wurzeln stehen in Nutzenfunktionen wie " + v("u") + "(" + v("C") + ") = √" + v("C") + ". Der Grenznutzen " + fr("1", "2√" + v("C")) + " sinkt mit steigendem Konsum; das beschreibt Risikoaversion. Deshalb scheuen Steuerpflichtige im Allingham-Sandmo-Modell das Risiko.</p>")
    });

    /* 6. Product rule */
    M.push({
      id: "m6", title: tr("Product rule and finding a maximum", "Produktregel und Maximum"), short: tr("Product rule", "Produktregel"),
      idea: tr(
        "<p>For a product " + u_ + DOT + w_ + ": (" + u_ + w_ + ")′ = " + u_ + "′" + w_ + " + " + u_ + w_ + "′. It is not " + u_ + "′" + DOT + w_ + "′. Alternatively, multiply out first and use the power rule. Both routes give the same answer, which is a good check.</p>" +
        "<p>A smooth function has its maximum where the derivative is zero. Set " + f_ + "′ = 0, solve, and check that " + f_ + "″ &lt; 0.</p>",
        "<p>Für ein Produkt " + u_ + DOT + w_ + " gilt: (" + u_ + w_ + ")′ = " + u_ + "′" + w_ + " + " + u_ + w_ + "′. Es ist nicht " + u_ + "′" + DOT + w_ + "′. Alternativ multiplizieren Sie zuerst aus und nutzen die Potenzregel. Beide Wege führen zum selben Ergebnis; das ist eine gute Probe.</p>" +
        "<p>Eine glatte Funktion hat ihr Maximum dort, wo die Ableitung null ist. Setzen Sie " + f_ + "′ = 0, lösen Sie auf und prüfen Sie, dass " + f_ + "″ &lt; 0.</p>"),
      example: {
        task: tr("Tax revenue is " + R_ + "(" + t_ + ") = " + t_ + DOT + X + "(" + t_ + ") with " + X + "(" + t_ + ") = 100 − 5" + t_ + ", where " + t_ + " is the tax per unit. Find " + R_ + "′(" + t_ + ") and the revenue-maximizing " + t_ + ".",
          "Das Steueraufkommen ist " + R_ + "(" + t_ + ") = " + t_ + DOT + X + "(" + t_ + ") mit " + X + "(" + t_ + ") = 100 − 5" + t_ + ", wobei " + t_ + " die Steuer je Einheit ist. Bestimmen Sie " + R_ + "′(" + t_ + ") und das aufkommensmaximierende " + t_ + "."),
        steps: [
          [u_ + " = " + t_ + ", " + u_ + "′ = 1; " + w_ + " = 100 − 5" + t_ + ", " + w_ + "′ = −5", tr("Name the two factors and differentiate each.", "Die beiden Faktoren benennen und jeden ableiten.")],
          [R_ + "′(" + t_ + ") = 1" + DOT + "(100 − 5" + t_ + ") + " + t_ + DOT + "(−5) = 100 − 10" + t_, tr("Product rule.", "Produktregel.")],
          [tr("Check: ", "Probe: ") + R_ + " = 100" + t_ + " − 5" + t_ + sup(2) + ", " + tr("so", "also") + " " + R_ + "′ = 100 − 10" + t_ + ".", tr("Multiplying out gives the same.", "Ausmultiplizieren ergibt dasselbe.")],
          ["100 − 10" + t_ + " = 0, " + tr("so", "also") + " " + t_ + " = 10 " + tr("and", "und") + " " + R_ + " = 10" + DOT + "50 = 500", R_ + "″ = −10 &lt; 0: " + tr("a maximum.", "ein Maximum.")]
        ]
      },
      errors: [
        { task: tr("Find " + R_ + "′(" + t_ + ") for ", "Bestimmen Sie " + R_ + "′(" + t_ + ") für ") + R_ + "(" + t_ + ") = " + t_ + DOT + "(100 − 5" + t_ + ").",
          lines: [u_ + " = " + t_ + ", " + w_ + " = 100 − 5" + t_, R_ + "′ = " + u_ + "′" + DOT + w_ + "′ = 1" + DOT + "(−5) = −5"], wrong: 1,
          why: tr("The derivative of a product is not the product of the derivatives. Use ", "Die Ableitung eines Produkts ist nicht das Produkt der Ableitungen. Nutzen Sie ") + u_ + "′" + w_ + " + " + u_ + w_ + "′ = 100 − 10" + t_ + "." },
        { task: tr("Multiply out ", "Multiplizieren Sie ") + R_ + "(" + t_ + ") = " + t_ + DOT + "(100 − 5" + t_ + ")" + tr(".", " aus."),
          lines: [R_ + "(" + t_ + ") = " + t_ + DOT + "(100 − 5" + t_ + ")", R_ + "(" + t_ + ") = 100" + t_ + " − 5" + t_], wrong: 1,
          why: tr(t_ + " multiplies the whole bracket: ", t_ + " multipliziert die ganze Klammer: ") + t_ + DOT + "(100 − 5" + t_ + ") = 100" + t_ + " − 5" + t_ + sup(2) + "." }
      ],
      practice: [
        function () {
          var A = pick([60, 80, 100, 120]), B = pick([2, 4, 5]);
          return {
            q: tr("Revenue is ", "Das Aufkommen ist ") + R_ + "(" + t_ + ") = " + t_ + DOT + "(" + A + " − " + B + t_ + "). " + tr("Find ", "Bestimmen Sie ") + R_ + "′(" + t_ + ").",
            kind: "expr", vars: ["t"], dom: { t: [0, 10] },
            ans: function (e) { return A - 2 * B * e.t; }, orig: function (e) { return e.t * (A - B * e.t); }, typed: A + " - " + (2 * B) + "t",
            need: { t: tr("The derivative still depends on " + t_ + ".", "Die Ableitung hängt noch von " + t_ + " ab.") },
            mis: [
              { f: function () { return -B; }, m: tr("That is " + u_ + "′" + DOT + w_ + "′. The product rule is " + u_ + "′" + w_ + " + " + u_ + w_ + "′.", "Das ist " + u_ + "′" + DOT + w_ + "′. Die Produktregel lautet " + u_ + "′" + w_ + " + " + u_ + w_ + "′.") },
              { f: function (e) { return A - B * e.t; }, m: tr("The term " + u_ + w_ + "′ = " + t_ + DOT + "(−" + B + ") is missing.", "Der Term " + u_ + w_ + "′ = " + t_ + DOT + "(−" + B + ") fehlt.") },
              { f: function () { return A - B; }, m: tr("Multiply out first: ", "Multiplizieren Sie zuerst aus: ") + t_ + DOT + "(" + A + " − " + B + t_ + ") = " + A + t_ + " − " + B + t_ + sup(2) + "." }
            ],
            hint: u_ + " = " + t_ + tr(" and ", " und ") + w_ + " = " + A + " − " + B + t_ + tr(". Or multiply out first.", ". Oder zuerst ausmultiplizieren."),
            sol: [R_ + "′(" + t_ + ") = 1" + DOT + "(" + A + " − " + B + t_ + ") + " + t_ + DOT + "(−" + B + ") = " + A + " − " + (2 * B) + t_]
          };
        },
        function () {
          var A = pick([60, 80, 100, 120]), B = pick([2, 4, 5]), ts = A / (2 * B);
          return {
            q: tr("Revenue is ", "Das Aufkommen ist ") + R_ + "(" + t_ + ") = " + t_ + DOT + "(" + A + " − " + B + t_ + "). " + tr("At which " + t_ + " is revenue highest?", "Bei welchem " + t_ + " ist das Aufkommen am höchsten?"),
            kind: "num", ans: ts, tol: 0.01,
            mis: [
              { v: A / B, m: tr("There revenue is zero, because the tax base has vanished. The maximum is where " + R_ + "′ = 0.", "Dort ist das Aufkommen null, weil die Bemessungsgrundlage verschwunden ist. Das Maximum liegt dort, wo " + R_ + "′ = 0.") },
              { v: ts * (A - B * ts), m: tr("That is the maximal revenue. The question asks for " + t_ + ".", "Das ist das maximale Aufkommen. Gefragt ist " + t_ + ".") }
            ],
            hint: tr("Set ", "Setzen Sie ") + R_ + "′(" + t_ + ") = " + A + " − " + (2 * B) + t_ + tr(" equal to zero.", " gleich null."),
            sol: [R_ + "′(" + t_ + ") = " + A + " − " + (2 * B) + t_ + " = 0", t_ + " = " + fr(A, 2 * B) + " = " + nf(ts)]
          };
        },
        function () {
          var a = ri(1, 4), b = ri(1, 6), c = ri(1, 3), d = ri(1, 9);
          return {
            q: tr("Find " + f_ + "′(" + X + ") for ", "Bestimmen Sie " + f_ + "′(" + X + ") für ") + f_ + "(" + X + ") = (" + poly([[a, X], [b, ""]]) + ")(" + poly([[c, X + sup(2)], [d, ""]]) + ")" + tr(" with the product rule.", " mit der Produktregel."),
            kind: "expr", vars: ["x"], dom: { x: [-3, 3] },
            ans: function (e) { return a * (c * e.x * e.x + d) + (a * e.x + b) * 2 * c * e.x; },
            orig: function (e) { return (a * e.x + b) * (c * e.x * e.x + d); },
            typed: a + "(" + c + "x^2 + " + d + ") + (" + a + "x + " + b + ")*" + (2 * c) + "x",
            need: { x: tr("The derivative still depends on " + X + ".", "Die Ableitung hängt noch von " + X + " ab.") },
            mis: [
              { f: function (e) { return a * 2 * c * e.x; }, m: tr("That is " + u_ + "′" + DOT + w_ + "′. Use ", "Das ist " + u_ + "′" + DOT + w_ + "′. Nutzen Sie ") + u_ + "′" + w_ + " + " + u_ + w_ + "′." },
              { f: function (e) { return a * (c * e.x * e.x + d); }, m: tr("The term " + u_ + w_ + "′ is missing.", "Der Term " + u_ + w_ + "′ fehlt.") },
              { f: function (e) { return (a * e.x + b) * 2 * c * e.x; }, m: tr("The term " + u_ + "′" + w_ + " is missing.", "Der Term " + u_ + "′" + w_ + " fehlt.") }
            ],
            hint: u_ + " = " + poly([[a, X], [b, ""]]) + ", " + w_ + " = " + poly([[c, X + sup(2)], [d, ""]]) + tr(". You may type the unsimplified sum.", ". Sie dürfen die unvereinfachte Summe tippen."),
            sol: [u_ + "′ = " + a + ", " + w_ + "′ = " + (2 * c) + X, f_ + "′(" + X + ") = " + a + "(" + poly([[c, X + sup(2)], [d, ""]]) + ") + (" + poly([[a, X], [b, ""]]) + ")" + DOT + (2 * c) + X + " = " + poly([[3 * a * c, X + sup(2)], [2 * b * c, X], [a * d, ""]])]
          };
        }
      ],
      course: tr("<p>Revenue is the tax times the tax base, and the base shrinks when the tax rises: that is the Laffer curve. The same product appears whenever a tax changes behavior.</p>",
        "<p>Das Aufkommen ist Steuer mal Bemessungsgrundlage, und die Grundlage schrumpft, wenn die Steuer steigt: Das ist die Laffer-Kurve. Dasselbe Produkt taucht immer auf, wenn eine Steuer das Verhalten ändert.</p>")
    });

    /* 7. Chain rule */
    var gx = v("g") + "(" + X + ")";
    M.push({
      id: "m7", title: tr("Chain rule", "Kettenregel"), short: tr("Chain rule", "Kettenregel"),
      idea: tr("<p>For a function inside a function, " + f_ + "(" + gx + "), take the derivative of the outer function at the inner function, times the derivative of the inner function.</p>",
        "<p>Für eine verkettete Funktion " + f_ + "(" + gx + ") gilt: Ableitung der äußeren Funktion an der Stelle der inneren Funktion, mal Ableitung der inneren Funktion.</p>") +
        "<p class=\"mr-math\">[" + f_ + "(" + gx + ")]′ = " + f_ + "′(" + gx + ")" + DOT + v("g") + "′(" + X + ")</p>" +
        tr("<p>The case you need most: the derivative of ln(" + gx + ") is " + fr(v("g") + "′(" + X + ")", gx) + ". There is no rule for the logarithm of a sum: ln(3" + X + sup(2) + " + 1) cannot be split.</p>",
          "<p>Der wichtigste Fall: Die Ableitung von ln(" + gx + ") ist " + fr(v("g") + "′(" + X + ")", gx) + ". Für den Logarithmus einer Summe gibt es keine Regel: ln(3" + X + sup(2) + " + 1) lässt sich nicht aufteilen.</p>"),
      example: {
        task: tr("Find " + f_ + "′(" + X + ") and " + f_ + "′(1) for ", "Bestimmen Sie " + f_ + "′(" + X + ") und " + f_ + "′(1) für ") + f_ + "(" + X + ") = ln(3" + X + sup(2) + " + 1).",
        steps: [
          [tr("outer: ", "außen: ") + "ln(" + u_ + "), " + tr("derivative ", "Ableitung ") + fr("1", u_) + tr("; inner: ", "; innen: ") + u_ + " = 3" + X + sup(2) + " + 1, " + tr("derivative ", "Ableitung ") + "6" + X, tr("Split into outer and inner function.", "In äußere und innere Funktion zerlegen.")],
          [f_ + "′(" + X + ") = " + fr("1", "3" + X + sup(2) + " + 1") + DOT + "6" + X + " = " + fr("6" + X, "3" + X + sup(2) + " + 1"), tr("Outer derivative at the inner function, times the inner derivative.", "Äußere Ableitung an der inneren Funktion, mal innere Ableitung.")],
          [f_ + "′(1) = " + fr("6", "4") + " = " + nf(1.5), tr("Put in " + X + " = 1.", X + " = 1 einsetzen.")]
        ]
      },
      errors: [
        { task: tr("Find the derivative of ", "Bestimmen Sie die Ableitung von ") + "ln(3" + X + sup(2) + " + 1).",
          lines: ["ln(3" + X + sup(2) + " + 1) = ln(3" + X + sup(2) + ") + ln(1)", tr("derivative: ", "Ableitung: ") + fr("2", X) + " + 0"], wrong: 0,
          why: tr("The rule ln(" + v("a") + v("b") + ") = ln " + v("a") + " + ln " + v("b") + " is for products. There is no rule for ln of a sum. Use the chain rule: ", "Die Regel ln(" + v("a") + v("b") + ") = ln " + v("a") + " + ln " + v("b") + " gilt für Produkte. Für ln einer Summe gibt es keine Regel. Nutzen Sie die Kettenregel: ") + fr("6" + X, "3" + X + sup(2) + " + 1") + "." },
        { task: tr("Find the derivative of ", "Bestimmen Sie die Ableitung von ") + "ln(3" + X + sup(2) + " + 1).",
          lines: [tr("inner derivative ", "innere Ableitung ") + "6" + X, f_ + "′(" + X + ") = " + fr("6" + X, "(3" + X + sup(2) + " + 1)" + sup(2))], wrong: 1,
          why: tr("The derivative of ln(" + u_ + ") is " + fr("1", u_) + ", not " + fr("1", u_ + sup(2)) + ". The square belongs to the quotient rule, which is not needed here.", "Die Ableitung von ln(" + u_ + ") ist " + fr("1", u_) + ", nicht " + fr("1", u_ + sup(2)) + ". Das Quadrat gehört zur Quotientenregel, die hier nicht gebraucht wird.") },
        { task: tr("Find the derivative of ", "Bestimmen Sie die Ableitung von ") + "ln(3" + X + sup(2) + " + 1).",
          lines: [tr("outer: ", "außen: ") + "ln(" + u_ + ") → " + fr("1", u_) + tr("; inner: ", "; innen: ") + u_ + " = 3" + X + sup(2) + " + 1", f_ + "′(" + X + ") = " + fr("1", "3" + X + sup(2) + " + 1")], wrong: 1,
          why: tr("The inner derivative 6" + X + " is missing.", "Die innere Ableitung 6" + X + " fehlt.") }
      ],
      practice: [
        function () {
          var a = ri(1, 5), b = ri(1, 9), inner = poly([[a, X + sup(2)], [b, ""]]);
          return {
            q: tr("Find " + f_ + "′(" + X + ") for ", "Bestimmen Sie " + f_ + "′(" + X + ") für ") + f_ + "(" + X + ") = ln(" + inner + ").",
            kind: "expr", vars: ["x"], dom: { x: [0.3, 4] },
            ans: function (e) { return 2 * a * e.x / (a * e.x * e.x + b); }, orig: function (e) { return Math.log(a * e.x * e.x + b); },
            typed: (2 * a) + "x/(" + a + "x^2 + " + b + ")",
            need: { x: tr("The derivative still depends on " + X + ".", "Die Ableitung hängt noch von " + X + " ab.") },
            mis: [
              { f: function (e) { return 1 / (a * e.x * e.x + b); }, m: tr("The inner derivative " + (2 * a) + X + " is missing.", "Die innere Ableitung " + (2 * a) + X + " fehlt.") },
              { f: function (e) { return 2 * a * e.x / Math.pow(a * e.x * e.x + b, 2); }, m: tr("The derivative of ln(" + u_ + ") is 1/" + u_ + ", without a square.", "Die Ableitung von ln(" + u_ + ") ist 1/" + u_ + ", ohne Quadrat.") },
              { f: function (e) { return 2 / e.x; }, m: tr("ln of a sum cannot be split into ln(" + co(a, X + sup(2)) + ") + ln(" + b + "). Use the chain rule.", "ln einer Summe lässt sich nicht in ln(" + co(a, X + sup(2)) + ") + ln(" + b + ") aufteilen. Nutzen Sie die Kettenregel.") },
              { f: function (e) { return 2 * a * e.x; }, m: tr("That is only the inner derivative. Multiply by the outer derivative 1/" + u_ + ".", "Das ist nur die innere Ableitung. Multiplizieren Sie mit der äußeren Ableitung 1/" + u_ + ".") }
            ],
            hint: tr("Outer: ", "Außen: ") + "ln(" + u_ + ") → 1/" + u_ + tr(". Inner: ", ". Innen: ") + u_ + " = " + inner + tr(". Type a fraction with brackets, e.g. 6x/(3x^2+1).", ". Tippen Sie einen Bruch mit Klammern, etwa 6x/(3x^2+1)."),
            sol: [f_ + "′(" + X + ") = " + fr("1", inner) + DOT + (2 * a) + X + " = " + fr((2 * a) + X, inner)]
          };
        },
        function () {
          var a = ri(2, 5), b = ri(1, 6), n = ri(2, 5), inner = poly([[a, X], [b, ""]]);
          return {
            q: tr("Find " + f_ + "′(" + X + ") for ", "Bestimmen Sie " + f_ + "′(" + X + ") für ") + f_ + "(" + X + ") = (" + inner + ")" + sup(n) + ".",
            kind: "expr", vars: ["x"], dom: { x: [-2, 2] },
            ans: function (e) { return n * a * Math.pow(a * e.x + b, n - 1); }, orig: function (e) { return Math.pow(a * e.x + b, n); },
            typed: (n * a) + "(" + a + "x + " + b + ")^" + (n - 1),
            need: { x: tr("The derivative still depends on " + X + ".", "Die Ableitung hängt noch von " + X + " ab.") },
            mis: [
              { f: function (e) { return n * Math.pow(a * e.x + b, n - 1); }, m: tr("The inner derivative " + a + " is missing.", "Die innere Ableitung " + a + " fehlt.") },
              { f: function (e) { return n * a * Math.pow(e.x, n - 1); }, m: tr("The outer derivative is taken at the inner function: keep the bracket.", "Die äußere Ableitung wird an der inneren Funktion genommen: Die Klammer bleibt.") },
              { f: function (e) { return a * Math.pow(a * e.x + b, n - 1); }, m: tr("Bring the exponent " + n + " down as a factor.", "Der Exponent " + n + " kommt als Faktor nach vorn.") }
            ],
            hint: tr("Outer: ", "Außen: ") + u_ + sup(n) + " → " + n + u_ + sup(n - 1) + tr(". Inner: ", ". Innen: ") + u_ + " = " + inner + tr(", derivative ", ", Ableitung ") + a + ".",
            sol: [f_ + "′(" + X + ") = " + n + "(" + inner + ")" + (n - 1 > 1 ? sup(n - 1) : "") + DOT + a + " = " + (n * a) + "(" + inner + ")" + (n - 1 > 1 ? sup(n - 1) : "")]
          };
        },
        function () {
          var k = pick([2, 3, -1, -2, 0.5]), kx = k === -1 ? "−" + X : nf(k) + X;
          return {
            q: tr("Find " + f_ + "′(" + X + ") for ", "Bestimmen Sie " + f_ + "′(" + X + ") für ") + f_ + "(" + X + ") = e" + sup(kx) + tr(". Type e^(2x) for e", ". Tippen Sie e^(2x) für e") + sup("2" + X) + ".",
            kind: "expr", vars: ["x"], dom: { x: [-1, 1.5] },
            ans: function (e) { return k * Math.exp(k * e.x); }, orig: function (e) { return Math.exp(k * e.x); },
            typed: tn(k) + "e^(" + tn(k) + "x)",
            need: { x: tr("The derivative still depends on " + X + ".", "Die Ableitung hängt noch von " + X + " ab.") },
            mis: [
              { f: function (e) { return Math.exp(k * e.x); }, m: tr("The inner derivative " + nf(k) + " is missing.", "Die innere Ableitung " + nf(k) + " fehlt.") },
              { f: function (e) { return k * e.x * Math.exp(k * e.x - 1); }, m: tr("e" + sup(u_) + " is not a power of " + X + "; its derivative is e" + sup(u_) + " itself, times " + u_ + "′.", "e" + sup(u_) + " ist keine Potenz von " + X + "; die Ableitung ist e" + sup(u_) + " selbst, mal " + u_ + "′.") }
            ],
            hint: tr("Outer: ", "Außen: ") + "e" + sup(u_) + " → e" + sup(u_) + tr(". Inner: ", ". Innen: ") + u_ + " = " + kx + ".",
            sol: [f_ + "′(" + X + ") = e" + sup(kx) + DOT + "(" + nf(k) + ")"]
          };
        },
        function () {
          var a = ri(1, 5), b = ri(1, 9), x0 = pick([1, 2]), inner = poly([[a, X + sup(2)], [b, ""]]);
          var ans = 2 * a * x0 / (a * x0 * x0 + b);
          return {
            q: tr("Find " + f_ + "′(" + x0 + ") for ", "Bestimmen Sie " + f_ + "′(" + x0 + ") für ") + f_ + "(" + X + ") = ln(" + inner + ")" + tr(". Give three decimals or a fraction.", ". Geben Sie drei Nachkommastellen oder einen Bruch an."),
            kind: "num", ans: ans, tol: 0.0006,
            mis: [
              { v: 1 / (a * x0 * x0 + b), m: tr("The inner derivative is missing.", "Die innere Ableitung fehlt.") },
              { v: Math.log(a * x0 * x0 + b), m: tr("That is " + f_ + "(" + x0 + "). Differentiate first.", "Das ist " + f_ + "(" + x0 + "). Erst ableiten.") },
              { v: 2 / x0, m: tr("ln of a sum cannot be split.", "ln einer Summe lässt sich nicht aufteilen.") },
              { v: 2 * a * x0 / Math.pow(a * x0 * x0 + b, 2), m: tr("No square in the denominator: the derivative of ln(" + u_ + ") is 1/" + u_ + ".", "Kein Quadrat im Nenner: Die Ableitung von ln(" + u_ + ") ist 1/" + u_ + ".") }
            ],
            hint: f_ + "′(" + X + ") = " + fr((2 * a) + X, inner) + ".",
            sol: [f_ + "′(" + x0 + ") = " + fr(2 * a * x0, a * x0 * x0 + b) + " = " + nf(ans, 4)]
          };
        }
      ],
      course: tr("<p>With log utility " + v("U") + " = ln(" + v("W") + "), marginal utility is 1/" + v("W") + ". In the Allingham–Sandmo model, wealth depends on concealed income, so every first-order condition uses the chain rule.</p>",
        "<p>Bei logarithmischem Nutzen " + v("U") + " = ln(" + v("W") + ") ist der Grenznutzen 1/" + v("W") + ". Im Allingham-Sandmo-Modell hängt das Vermögen vom verschwiegenen Einkommen ab; jede Bedingung erster Ordnung nutzt daher die Kettenregel.</p>")
    });

    /* 8. Log rules */
    M.push({
      id: "m8", title: tr("Rules for logarithms", "Logarithmusregeln"), short: tr("Log rules", "Logarithmen"),
      idea: tr("<p>ln is the inverse of e" + sup(X) + ": ln(e" + sup(v("a")) + ") = " + v("a") + " and e" + sup("ln " + v("a")) + " = " + v("a") + ". Three rules:</p>",
        "<p>ln ist die Umkehrfunktion von e" + sup(X) + ": ln(e" + sup(v("a")) + ") = " + v("a") + " und e" + sup("ln " + v("a")) + " = " + v("a") + ". Drei Regeln:</p>") +
        "<p class=\"mr-math\">ln(" + v("a") + v("b") + ") = ln " + v("a") + " + ln " + v("b") + " &nbsp;&nbsp; ln(" + fr(v("a"), v("b")) + ") = ln " + v("a") + " − ln " + v("b") + " &nbsp;&nbsp; ln(" + v("a") + sup(v("k")) + ") = " + v("k") + " ln " + v("a") + "</p>" +
        tr("<p>There is no rule for ln(" + v("a") + " + " + v("b") + "). Simplifying is not differentiating: nothing is differentiated here.</p>",
          "<p>Für ln(" + v("a") + " + " + v("b") + ") gibt es keine Regel. Vereinfachen ist nicht Ableiten: Hier wird nichts abgeleitet.</p>"),
      example: {
        task: tr("Simplify ", "Vereinfachen Sie ") + "ln(e" + sup(4) + "), ln 2 + ln 5 " + tr("and", "und") + " ln(" + X + sup(3) + ") − ln " + X + ".",
        steps: [
          ["ln(e" + sup(4) + ") = 4", tr("ln undoes e.", "ln hebt e auf.")],
          ["ln 2 + ln 5 = ln(2" + DOT + "5) = ln 10", tr("A sum of logs is the log of the product.", "Eine Summe von Logarithmen ist der Logarithmus des Produkts.")],
          ["ln(" + X + sup(3) + ") − ln " + X + " = 3 ln " + X + " − ln " + X + " = 2 ln " + X, tr("Exponent rule, then collect. Or: ", "Exponentenregel, dann zusammenfassen. Oder: ") + "ln(" + X + sup(3) + "/" + X + ") = ln(" + X + sup(2) + ") = 2 ln " + X + "."]
        ]
      },
      errors: [
        { task: tr("Simplify ", "Vereinfachen Sie ") + "ln 2 + ln 5.",
          lines: ["ln 2 + ln 5", "= ln 2" + DOT + "ln 5"], wrong: 1,
          why: tr("A sum of logs is the log of the product: ln 2 + ln 5 = ln 10. The product of two logs has no simpler form.", "Eine Summe von Logarithmen ist der Logarithmus des Produkts: ln 2 + ln 5 = ln 10. Das Produkt zweier Logarithmen lässt sich nicht vereinfachen.") },
        { task: tr("Simplify ", "Vereinfachen Sie ") + "ln(" + X + sup(3) + ") − ln(" + X + ").",
          lines: ["ln(" + X + sup(3) + ") − ln(" + X + ") = " + fr("ln " + X + sup(3), "ln " + X), "= 3"], wrong: 0,
          why: tr("A difference of logs is the log of the quotient, not a quotient of logs: ", "Eine Differenz von Logarithmen ist der Logarithmus des Quotienten, kein Quotient von Logarithmen: ") + "ln(" + X + sup(3) + "/" + X + ") = ln(" + X + sup(2) + ") = 2 ln " + X + "." },
        { task: tr("Simplify ", "Vereinfachen Sie ") + "ln(e" + sup(4) + ") + ln 2.",
          lines: [tr("derivative of ", "Ableitung von ") + "ln(e" + sup(4) + ") = 0, " + tr("derivative of ", "Ableitung von ") + "ln 2 = 0", "= 0"], wrong: 0,
          why: tr("Simplify means rewrite, not differentiate. ln(e" + sup(4) + ") = 4, so the result is 4 + ln 2.", "Vereinfachen heißt umschreiben, nicht ableiten. ln(e" + sup(4) + ") = 4, das Ergebnis ist also 4 + ln 2.") }
      ],
      practice: [
        function () {
          var k = pick([2, 3, 4, 5, 7, -1, -2, 0.5]);
          return {
            q: tr("Simplify ", "Vereinfachen Sie ") + "ln(e" + sup(nf(k)) + ").", kind: "num", ans: k, tol: 1e-6, plain: true,
            mis: [{ v: 0, m: tr("Simplify, do not differentiate. ln undoes e.", "Vereinfachen, nicht ableiten. ln hebt e auf.") }, { v: Math.exp(k), m: tr("That is e" + sup(nf(k)) + " itself. ln undoes e.", "Das ist e" + sup(nf(k)) + " selbst. ln hebt e auf.") }],
            hint: "ln(e" + sup(v("a")) + ") = " + v("a") + ".",
            sol: ["ln(e" + sup(nf(k)) + ") = " + nf(k)]
          };
        },
        function () {
          var a = pick([2, 3, 4, 5]), b = pick([3, 5, 6, 7]);
          return {
            q: "ln " + a + " + ln " + b + " = ln(?). " + tr("Enter the number in the brackets.", "Geben Sie die Zahl in der Klammer ein."), kind: "num", ans: a * b, tol: 1e-6, plain: true,
            mis: [{ v: a + b, m: tr("The sum of logs is the log of the product, not of the sum.", "Die Summe von Logarithmen ist der Logarithmus des Produkts, nicht der Summe.") }],
            hint: "ln " + v("a") + " + ln " + v("b") + " = ln(" + v("a") + v("b") + ").",
            sol: ["ln " + a + " + ln " + b + " = ln " + (a * b)]
          };
        },
        function () {
          var b = pick([2, 3, 4, 5]), k = pick([3, 4, 5, 6]), a = b * k;
          return {
            q: "ln " + a + " − ln " + b + " = ln(?). " + tr("Enter the number in the brackets.", "Geben Sie die Zahl in der Klammer ein."), kind: "num", ans: k, tol: 1e-6, plain: true,
            mis: [{ v: a - b, m: tr("A difference of logs is the log of the quotient.", "Eine Differenz von Logarithmen ist der Logarithmus des Quotienten.") }],
            hint: "ln " + v("a") + " − ln " + v("b") + " = ln(" + v("a") + "/" + v("b") + ").",
            sol: ["ln " + a + " − ln " + b + " = ln(" + a + "/" + b + ") = ln " + k]
          };
        },
        function () {
          var n = ri(3, 8), m = ri(1, n - 1);
          return {
            q: "ln(" + X + sup(n) + ") − ln(" + X + (m > 1 ? sup(m) : "") + ") = " + v("k") + DOT + "ln " + X + ". " + tr("What is " + v("k") + "?", "Wie groß ist " + v("k") + "?"), kind: "num", ans: n - m, tol: 1e-6, plain: true,
            mis: [
              { v: n / m, m: tr("A difference of logs is not a quotient of logs: ln " + v("a") + " − ln " + v("b") + " = ln(" + v("a") + "/" + v("b") + ").", "Eine Differenz von Logarithmen ist kein Quotient von Logarithmen: ln " + v("a") + " − ln " + v("b") + " = ln(" + v("a") + "/" + v("b") + ").") },
              { v: n * m, m: tr("Subtract the exponents: ", "Die Exponenten werden subtrahiert: ") + X + sup(n) + "/" + X + sup(m) + " = " + X + sup(n - m) + "." }
            ],
            hint: "ln(" + X + sup(n) + ") = " + n + " ln " + X + ".",
            sol: [n + " ln " + X + " − " + (m > 1 ? m + " " : "") + "ln " + X + " = " + (n - m) + " ln " + X]
          };
        },
        function () {
          var a_ = v("a"), b_ = v("b");
          return {
            q: tr("Which statement is true for all positive " + a_ + " and " + b_ + "?", "Welche Aussage gilt für alle positiven " + a_ + " und " + b_ + "?"), kind: "choice",
            opts: [
              { id: "a", html: "ln(" + a_ + " + " + b_ + ") = ln " + a_ + " + ln " + b_ },
              { id: "b", html: "ln(" + a_ + b_ + ") = ln " + a_ + DOT + "ln " + b_ },
              { id: "c", html: "ln(" + a_ + sup(3) + ") = 3 ln " + a_ },
              { id: "d", html: "ln(" + a_ + "/" + b_ + ") = ln " + a_ + " / ln " + b_ }
            ],
            ans: "c",
            mis: [
              { id: "a", m: tr("Try " + a_ + " = " + b_ + " = 1: ln 2 ≈ " + nf(0.69) + ", but ln 1 + ln 1 = 0.", "Probieren Sie " + a_ + " = " + b_ + " = 1: ln 2 ≈ " + nf(0.69) + ", aber ln 1 + ln 1 = 0.") },
              { id: "b", m: tr("The log of a product is a sum: ln " + a_ + " + ln " + b_ + ".", "Der Logarithmus eines Produkts ist eine Summe: ln " + a_ + " + ln " + b_ + ".") },
              { id: "d", m: tr("The log of a quotient is a difference: ln " + a_ + " − ln " + b_ + ".", "Der Logarithmus eines Quotienten ist eine Differenz: ln " + a_ + " − ln " + b_ + ".") }
            ],
            hint: tr("Test each statement with " + a_ + " = " + b_ + " = 1, or with " + a_ + " = e.", "Prüfen Sie jede Aussage mit " + a_ + " = " + b_ + " = 1 oder mit " + a_ + " = e."),
            sol: ["ln(" + a_ + sup(3) + ") = ln(" + a_ + a_ + a_ + ") = 3 ln " + a_ + "."]
          };
        }
      ],
      course: tr("<p>Empirical tax papers work with logs. A change in ln " + X + " of " + nf(0.05) + " is approximately a 5 percent change in " + X + ", and the slope of ln " + X + " on ln " + P + " is an elasticity.</p>",
        "<p>Empirische Steuerstudien arbeiten mit Logarithmen. Eine Änderung von ln " + X + " um " + nf(0.05) + " entspricht ungefähr einer Änderung von " + X + " um 5 Prozent, und die Steigung von ln " + X + " in ln " + P + " ist eine Elastizität.</p>")
    });

    /* 9. Exponential equations */
    M.push({
      id: "m9", title: tr("Exponential equations", "Exponentialgleichungen"), short: tr("Exponentials", "Exponentialgleichungen"),
      idea: tr("<p>Here the unknown sits in the exponent. If both sides can be written with the same base, compare exponents: 2" + sup(X) + " = 32 = 2" + sup(5) + ", so " + X + " = 5.</p>" +
          "<p>Otherwise, first isolate the power (divide by the factor in front), then take ln of both sides and use ln(" + v("a") + sup(X) + ") = " + X + " ln " + v("a") + ":</p>",
        "<p>Hier steht die Unbekannte im Exponenten. Lassen sich beide Seiten mit derselben Basis schreiben, vergleichen Sie die Exponenten: 2" + sup(X) + " = 32 = 2" + sup(5) + ", also " + X + " = 5.</p>" +
          "<p>Sonst isolieren Sie zuerst die Potenz (durch den Faktor davor teilen), logarithmieren dann beide Seiten und nutzen ln(" + v("a") + sup(X) + ") = " + X + " ln " + v("a") + ":</p>") +
        "<p class=\"mr-math\">" + v("a") + sup(X) + " = " + v("b") + " &nbsp;⇒&nbsp; " + X + " = " + fr("ln " + v("b"), "ln " + v("a")) + "</p>" +
        tr("<p>You may use a calculator: ln 2 ≈ " + nf(0.693) + " and ln " + nf(1.05) + " ≈ " + nf(0.0488, 4) + ".</p>", "<p>Der Taschenrechner ist erlaubt: ln 2 ≈ " + nf(0.693) + " und ln " + nf(1.05) + " ≈ " + nf(0.0488, 4) + ".</p>"),
      example: {
        task: tr("Solve ", "Lösen Sie die Gleichung ") + "100" + DOT + nf(1.05) + sup(X) + " = 200.",
        steps: [
          [nf(1.05) + sup(X) + " = 2", tr("Divide by 100 to isolate the power.", "Durch 100 teilen, um die Potenz zu isolieren.")],
          [X + DOT + "ln " + nf(1.05) + " = ln 2", tr("Take ln of both sides; the exponent comes down.", "Beide Seiten logarithmieren; der Exponent kommt nach vorn.")],
          [X + " = " + fr("ln 2", "ln " + nf(1.05)) + " = " + fr(nf(0.693), nf(0.0488, 4)) + " ≈ " + nf(14.2, 1), tr("Divide by ln " + nf(1.05) + ".", "Durch ln " + nf(1.05) + " teilen.")],
          [tr("At 5 percent growth, a value doubles in about 14 years.", "Bei 5 Prozent Wachstum verdoppelt sich ein Wert in etwa 14 Jahren."), tr("Rule of thumb: 70 / 5 = 14.", "Faustregel: 70 / 5 = 14.")]
        ]
      },
      errors: [
        { task: tr("Solve ", "Lösen Sie die Gleichung ") + "2" + sup(X) + " = 32.",
          lines: [X + " = " + fr("32", "2"), X + " = 16"], wrong: 0,
          why: tr(X + " is an exponent, not a factor: 2" + sup(16) + " is 65,536. Write 32 = 2" + sup(5) + ", so " + X + " = 5.", X + " ist ein Exponent, kein Faktor: 2" + sup(16) + " ist 65.536. Schreiben Sie 32 = 2" + sup(5) + ", also " + X + " = 5.") },
        { task: tr("Solve ", "Lösen Sie die Gleichung ") + nf(1.05) + sup(X) + " = 2.",
          lines: [nf(1.05) + sup(X) + " = 2", X + " = " + fr("2", nf(1.05)) + " ≈ " + nf(1.9, 1)], wrong: 1,
          why: tr("Dividing by " + nf(1.05) + " undoes a multiplication, not a power. Take ln: ", "Teilen durch " + nf(1.05) + " macht eine Multiplikation rückgängig, keine Potenz. Logarithmieren Sie: ") + X + " = ln 2 / ln " + nf(1.05) + " ≈ " + nf(14.2, 1) + "." }
      ],
      practice: [
        function () {
          var a = pick([2, 3, 5, 10]), n = a === 10 ? ri(2, 5) : a === 5 ? ri(2, 4) : ri(3, 6), N = Math.pow(a, n);
          return {
            q: tr("Solve ", "Lösen Sie die Gleichung ") + a + sup(X) + " = " + N + ".", kind: "num", ans: n, tol: 1e-6,
            mis: [{ v: N / a, m: tr(X + " is an exponent, not a factor. How many times do you multiply " + a + " by itself to get " + N + "?", X + " ist ein Exponent, kein Faktor. Wie oft müssen Sie " + a + " mit sich selbst multiplizieren, um " + N + " zu erhalten?") }],
            hint: tr("Write " + N + " as a power of " + a + ".", "Schreiben Sie " + N + " als Potenz von " + a + "."),
            sol: [N + " = " + a + sup(n) + tr(", so ", ", also ") + X + " = " + n]
          };
        },
        function () {
          var Pp = pick([100, 200, 500, 1000]), k = pick([2, 3, 1.5]), r = pick([0.02, 0.03, 0.04, 0.05, 0.07, 0.1]);
          var Qv = Pp * k, ans = Math.log(k) / Math.log(1 + r);
          return {
            q: tr("Solve ", "Lösen Sie die Gleichung ") + Pp + DOT + nf(1 + r) + sup(X) + " = " + Qv + tr(". Round to one decimal.", ". Runden Sie auf eine Nachkommastelle."), kind: "num", ans: ans, tol: 0.06,
            mis: [
              { v: k / (1 + r), m: tr("Dividing by " + nf(1 + r) + " does not undo a power. Take ln of both sides.", "Teilen durch " + nf(1 + r) + " macht keine Potenz rückgängig. Logarithmieren Sie beide Seiten.") },
              { v: Math.log(Qv) / Math.log(1 + r), m: tr("Isolate the power first: divide both sides by " + Pp + ".", "Isolieren Sie zuerst die Potenz: Teilen Sie beide Seiten durch " + Pp + ".") },
              { v: (k - 1) / r, m: tr("That would be growth without compounding. Take ln: ", "Das wäre Wachstum ohne Zinseszins. Logarithmieren Sie: ") + X + " = ln " + nf(k) + " / ln " + nf(1 + r) + "." },
              { v: Math.log(k) / r, m: tr("ln(1 + r) ≈ r is only an approximation. Use ln " + nf(1 + r) + " = " + nf(Math.log(1 + r), 4) + ".", "ln(1 + r) ≈ r ist nur eine Näherung. Nutzen Sie ln " + nf(1 + r) + " = " + nf(Math.log(1 + r), 4) + ".") }
            ],
            hint: tr("Divide by " + Pp + ", then take ln of both sides.", "Teilen Sie durch " + Pp + " und logarithmieren Sie dann beide Seiten."),
            sol: [nf(1 + r) + sup(X) + " = " + nf(k), X + " = " + fr("ln " + nf(k), "ln " + nf(1 + r)) + " = " + fr(nf(Math.log(k), 4), nf(Math.log(1 + r), 4)) + " ≈ " + nf(ans, 1)]
          };
        },
        function () {
          var k = pick([0.02, 0.05, 0.1, 0.5, 2]), Mv = pick([2, 3, 5, 10]), ans = Math.log(Mv) / k;
          return {
            q: tr("Solve ", "Lösen Sie die Gleichung ") + "e" + sup(nf(k) + X) + " = " + Mv + tr(". Round to two decimals.", ". Runden Sie auf zwei Nachkommastellen."), kind: "num", ans: ans, tol: 0.011,
            mis: [{ v: Mv / k, m: tr("Take ln of both sides first: ", "Logarithmieren Sie zuerst beide Seiten: ") + "ln(e" + sup(nf(k) + X) + ") = " + nf(k) + X + "." }, { v: Math.log(Mv) * k, m: tr("Divide by " + nf(k) + ", do not multiply.", "Teilen Sie durch " + nf(k) + ", nicht multiplizieren.") }],
            hint: "ln(e" + sup(u_) + ") = " + u_ + ".",
            sol: [nf(k) + X + " = ln " + Mv, X + " = " + fr("ln " + Mv, nf(k)) + " ≈ " + nf(ans, 2)]
          };
        }
      ],
      course: tr("<p>Compounding appears in the cost of capital, in present values of tax savings and in the growth of the tax base over time.</p>",
        "<p>Zinseszins steckt in den Kapitalkosten, in Barwerten von Steuerersparnissen und im Wachstum der Bemessungsgrundlage über die Zeit.</p>")
    });

    /* 10. Elasticity */
    var dxdp = fr("d" + X, "d" + P);
    M.push({
      id: "m10", title: tr("Elasticity", "Elastizität"), short: tr("Elasticity", "Elastizität"),
      idea: "<p class=\"mr-math\">ε = " + dxdp + DOT + fr(P, X) + "</p>" +
        tr("<p>ε is the percent change in quantity for a one percent change in price. You need two ingredients: the slope d" + X + "/d" + P + " from the demand function, and the point " + P + "/" + X + ". Use d" + X + "/d" + P + " (how quantity reacts to price), not d" + P + "/d" + X + ".</p>" +
          "<p>ε = −0.25 means: a 1 percent price increase lowers the quantity by 0.25 percent. If |ε| &lt; 1, demand is inelastic; if |ε| &gt; 1, elastic. Along a straight demand curve the elasticity changes from point to point.</p>",
          "<p>ε ist die prozentuale Mengenänderung bei einer Preisänderung um ein Prozent. Sie brauchen zwei Zutaten: die Steigung d" + X + "/d" + P + " aus der Nachfragefunktion und den Punkt " + P + "/" + X + ". Nutzen Sie d" + X + "/d" + P + " (wie die Menge auf den Preis reagiert), nicht d" + P + "/d" + X + ".</p>" +
          "<p>ε = −0,25 heißt: Eine Preiserhöhung um 1 Prozent senkt die Menge um 0,25 Prozent. Ist |ε| &lt; 1, ist die Nachfrage unelastisch; ist |ε| &gt; 1, elastisch. Entlang einer linearen Nachfragekurve ändert sich die Elastizität von Punkt zu Punkt.</p>"),
      example: {
        task: tr("Demand is " + X + " = 100 − 2" + P + ". Find ε at " + P + " = 10 and interpret it.", "Die Nachfrage ist " + X + " = 100 − 2" + P + ". Bestimmen Sie ε bei " + P + " = 10 und interpretieren Sie den Wert."),
        steps: [
          [X + " = 100 − 2" + DOT + "10 = 80", tr("Quantity at the point.", "Menge im Punkt.")],
          [dxdp + " = −2", tr("Slope of demand.", "Steigung der Nachfrage.")],
          ["ε = −2" + DOT + fr("10", "80") + " = " + nf(-0.25), tr("Slope times " + P + "/" + X + ".", "Steigung mal " + P + "/" + X + ".")],
          [tr("A 1 percent price increase lowers the quantity by 0.25 percent: inelastic.", "Eine Preiserhöhung um 1 Prozent senkt die Menge um 0,25 Prozent: unelastisch."), tr("Interpretation, in percent.", "Interpretation, in Prozent.")]
        ]
      },
      errors: [
        { task: tr("Find ε at " + P + " = 10 for " + X + " = 100 − 2" + P + ".", "Bestimmen Sie ε bei " + P + " = 10 für " + X + " = 100 − 2" + P + "."),
          lines: [X + " = 80", "ε = " + fr("1", "−2") + DOT + fr("10", "80") + " = " + nf(-0.0625, 4)], wrong: 1,
          why: tr(fr("1", "−2") + " is d" + P + "/d" + X + ". The formula needs d" + X + "/d" + P + " = −2, so ε = −0.25.", fr("1", "−2") + " ist d" + P + "/d" + X + ". Die Formel braucht d" + X + "/d" + P + " = −2, also ε = −0,25.") },
        { task: tr("Interpret ε = −0.25.", "Interpretieren Sie ε = −0,25."),
          lines: ["ε = " + nf(-0.25), tr("A 1 percent price increase lowers demand by 25 percent.", "Eine Preiserhöhung um 1 Prozent senkt die Nachfrage um 25 Prozent.")], wrong: 1,
          why: tr("ε is already in percent per percent: the quantity falls by 0.25 percent, not by 25 percent.", "ε ist bereits Prozent je Prozent: Die Menge sinkt um 0,25 Prozent, nicht um 25 Prozent.") },
        { task: tr("Find ε at " + P + " = 10 for " + X + " = 100 − 2" + P + ".", "Bestimmen Sie ε bei " + P + " = 10 für " + X + " = 100 − 2" + P + "."),
          lines: [X + " = 80", "ε = " + fr("10", "80") + " = " + nf(0.125)], wrong: 1,
          why: tr("The slope d" + X + "/d" + P + " = −2 is missing. Without it the elasticity has the wrong size and sign.", "Die Steigung d" + X + "/d" + P + " = −2 fehlt. Ohne sie stimmen Größe und Vorzeichen der Elastizität nicht.") }
      ],
      practice: [
        function () {
          var B = pick([1, 2, 3, 4, 5]), A = pick([60, 80, 100, 120, 150, 200]), p0 = ri(2, Math.floor(0.8 * A / B)), x0 = A - B * p0;
          var ans = -B * p0 / x0;
          return {
            q: tr("Demand is ", "Die Nachfrage ist ") + X + " = " + A + " − " + co(B, P) + ". " + tr("Find the price elasticity ε at " + P + " = " + p0 + ". Give three decimals.", "Bestimmen Sie die Preiselastizität ε bei " + P + " = " + p0 + ". Geben Sie drei Nachkommastellen an."),
            kind: "num", ans: ans, tol: 0.0006,
            mis: [
              { v: -p0 / (B * x0), m: tr("You used d" + P + "/d" + X + " = −1/" + B + ". The formula needs d" + X + "/d" + P + " = −" + B + ".", "Sie haben d" + P + "/d" + X + " = −1/" + B + " verwendet. Die Formel braucht d" + X + "/d" + P + " = −" + B + ".") },
              { v: B * p0 / x0, m: tr("Check the sign: demand falls when the price rises, so ε &lt; 0.", "Prüfen Sie das Vorzeichen: Die Nachfrage sinkt, wenn der Preis steigt, also ε &lt; 0.") },
              { v: p0 / x0, m: tr("The slope d" + X + "/d" + P + " = −" + B + " is missing.", "Die Steigung d" + X + "/d" + P + " = −" + B + " fehlt.") },
              { v: -B * x0 / p0, m: tr("The second factor is " + P + "/" + X + ", not " + X + "/" + P + ".", "Der zweite Faktor ist " + P + "/" + X + ", nicht " + X + "/" + P + ".") }
            ],
            hint: tr("First " + X + " at " + P + " = " + p0 + ", then ε = (−" + B + ")" + DOT + P + "/" + X + ".", "Erst " + X + " bei " + P + " = " + p0 + ", dann ε = (−" + B + ")" + DOT + P + "/" + X + "."),
            sol: [X + " = " + A + " − " + B + DOT + p0 + " = " + x0, "ε = −" + B + DOT + fr(p0, x0) + " = " + nf(ans, 3)]
          };
        },
        function () {
          var e = pick([-0.25, -0.5, -0.8, -1.5, -2]), a = nf(Math.abs(e));
          return {
            q: tr("The price elasticity of demand is ε = " + nf(e) + ". What does this mean?", "Die Preiselastizität der Nachfrage ist ε = " + nf(e) + ". Was bedeutet das?"), kind: "choice",
            opts: [
              { id: "a", html: tr("A 1 percent price increase lowers the quantity by " + a + " percent.", "Eine Preiserhöhung um 1 Prozent senkt die Menge um " + a + " Prozent.") },
              { id: "b", html: tr("A 1 percent price increase lowers the quantity by " + nf(100 * Math.abs(e)) + " percent.", "Eine Preiserhöhung um 1 Prozent senkt die Menge um " + nf(100 * Math.abs(e)) + " Prozent.") },
              { id: "c", html: tr("A 1 euro price increase lowers the quantity by " + a + " units.", "Eine Preiserhöhung um 1 Euro senkt die Menge um " + a + " Einheiten.") },
              { id: "d", html: tr("A 1 euro price increase lowers the quantity by " + a + " percent.", "Eine Preiserhöhung um 1 Euro senkt die Menge um " + a + " Prozent.") }
            ],
            ans: "a",
            mis: [
              { id: "b", m: tr("ε is already measured in percent per percent. Do not multiply by 100.", "ε ist bereits Prozent je Prozent. Nicht mit 100 multiplizieren.") },
              { id: "c", m: tr("That would be the slope d" + X + "/d" + P + ". An elasticity compares percent changes.", "Das wäre die Steigung d" + X + "/d" + P + ". Eine Elastizität vergleicht prozentuale Änderungen.") },
              { id: "d", m: tr("An elasticity relates a percent change to a percent change, not to a euro.", "Eine Elastizität setzt eine prozentuale Änderung ins Verhältnis zu einer prozentualen Änderung, nicht zu einem Euro.") }
            ],
            hint: tr("ε = (percent change in quantity) / (percent change in price).", "ε = (prozentuale Mengenänderung) / (prozentuale Preisänderung)."),
            sol: [tr("Quantity falls by " + a + " percent per percent of price: " + (Math.abs(e) < 1 ? "inelastic." : "elastic."), "Die Menge sinkt um " + a + " Prozent je Prozent Preisanstieg: " + (Math.abs(e) < 1 ? "unelastisch." : "elastisch."))]
          };
        },
        function () {
          var B = pick([1, 2, 4, 5]), A = pick([60, 80, 100, 120]), p0 = pick([0.2, 0.4, 0.5, 0.6, 0.8]) * A / B, x0 = A - B * p0, e = -B * p0 / x0;
          var c = Math.abs(Math.abs(e) - 1) < 1e-9 ? "u" : Math.abs(e) < 1 ? "i" : "e";
          return {
            q: tr("Demand is ", "Die Nachfrage ist ") + X + " = " + A + " − " + co(B, P) + ". " + tr("At " + P + " = " + nf(p0) + ", is demand elastic, inelastic or unit elastic?", "Ist die Nachfrage bei " + P + " = " + nf(p0) + " elastisch, unelastisch oder einheitselastisch?"), kind: "choice", shuffle: false,
            opts: [{ id: "e", html: tr("elastic", "elastisch") + " (|ε| &gt; 1)" }, { id: "i", html: tr("inelastic", "unelastisch") + " (|ε| &lt; 1)" }, { id: "u", html: tr("unit elastic", "einheitselastisch") + " (|ε| = 1)" }],
            ans: c, mis: [],
            hint: tr("Compute ε = −" + B + DOT + P + "/" + X + " at the point first.", "Berechnen Sie zuerst ε = −" + B + DOT + P + "/" + X + " im Punkt."),
            sol: [X + " = " + nf(x0) + ", ε = −" + B + DOT + fr(nf(p0), nf(x0)) + " = " + nf(e, 3)]
          };
        },
        function () {
          var B = pick([1, 2, 4, 5]), A = pick([60, 80, 100, 120, 200]);
          return {
            q: tr("Demand is ", "Die Nachfrage ist ") + X + " = " + A + " − " + co(B, P) + ". " + tr("At which price is demand unit elastic (ε = −1)?", "Bei welchem Preis ist die Nachfrage einheitselastisch (ε = −1)?"), kind: "num", ans: A / (2 * B), tol: 0.01,
            mis: [{ v: A / B, m: tr("There the quantity is zero. Set ", "Dort ist die Menge null. Setzen Sie ") + "−" + B + P + "/(" + A + " − " + B + P + ") = −1." }],
            hint: tr("Solve ", "Lösen Sie ") + B + P + " = " + A + " − " + B + P + tr(" for " + P + ".", " nach " + P + " auf."),
            sol: [B + P + " = " + A + " − " + B + P, P + " = " + fr(A, 2 * B) + " = " + nf(A / (2 * B))]
          };
        }
      ],
      course: tr("<p>Elasticities decide who bears a tax (ε<sub>S</sub>/(ε<sub>S</sub> − ε<sub>D</sub>)), how large the excess burden is, and how much revenue a tax raises. The elasticity of taxable income is the central number in income tax design.</p>",
        "<p>Elastizitäten entscheiden, wer eine Steuer trägt (ε<sub>S</sub>/(ε<sub>S</sub> − ε<sub>D</sub>)), wie groß die Zusatzlast ist und wie viel Aufkommen eine Steuer bringt. Die Elastizität des zu versteuernden Einkommens ist die zentrale Größe für die Gestaltung der Einkommensteuer.</p>")
    });

    return M;
  }

  root.MRC = {
    build: build, parse: parse, evaluate: evaluate, usesVar: usesVar, isPlain: isPlain, show: show, sameFn: sameFn,
    ParseError: ParseError, setLang: function (l) { LANG = l; }
  };
})(typeof window !== "undefined" ? window : this);
