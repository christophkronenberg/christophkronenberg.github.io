/* Math refresher: page code. Content and parser are in math-refresher-content.js.
   Learning design: an entry check routes students to modules; each module has the idea,
   a worked example revealed step by step, typical mistakes to spot, and practice with
   new numbers and feedback that names the specific mistake. Mixed practice interleaves
   topics and draws more often from topics a student gets wrong. */
(function () {
  "use strict";
  var app = document.getElementById("mr-tool");
  if (!app || !window.MRC) return;
  var C = window.MRC, MODS = [];
  var nav = document.getElementById("mr-nav"), main = document.getElementById("mr-main");

  /* ---------- Interface text ---------- */

  var UI = {
    en: {
      title: "Math refresher for economists", start: "Start", check: "Entry check", mixed: "Mixed practice",
      done_title: "Three correct in a row", tried_title: "Started",
      checkBtn: "Check", newNum: "New numbers", showSol: "Show the solution", solution: "Solution", typeIt: "One way to type it:",
      readAs: "Read as:", cannotRead: "Cannot read this yet. Use * or brackets if in doubt.",
      unknownLetter: "The letter {l} does not appear in this task. Use the letters of the task: {v}. Capital and small letters differ.",
      needAnswer: "Please enter an answer.", needChoice: "Please choose an answer.", needLine: "Please choose a line.",
      bad: "Cannot read this. Type numbers like 0.25 or 7/8, powers with ^, roots as sqrt( ), and use brackets.",
      plainOnly: "Please enter the number itself, not a calculation with ln or e.",
      correct: "Correct.", notYet: "Not yet.", notCorrect: "Not correct.", hint: "Hint:", topic: "Topic:",
      formula: "formula",
      nextStep: "Show next step", allSteps: "Show all steps", stepPrompt: "Before each click, say what the next step will do. Then compare.",
      task: "Task:", spotLegend: "A student wrote the lines below. Which is the first wrong line?", line: "Line",
      spotRight: "Correct. ", spotAgain: "Not this line. Check each step once more and choose again.", spotReveal: "Not this line either: the first wrong line is line {n}. ",
      idea: "The idea", worked: "Worked example", spot: "Spot the mistake", practice: "Practice", course: "Where it shows up in the course",
      practiceHint: "Each item has new numbers on request. Aim for three correct in a row at the first attempt.",
      howTitle: "How to use this refresher",
      how: "<p>Ten short modules cover the math used in the tax lectures. Each module has the idea in a few lines, a worked example you reveal step by step, typical mistakes to spot, and practice items. Practice items draw new numbers as often as you like, and the feedback names the specific mistake when it recognizes one.</p>" +
        "<ol><li>Take the <a href=\"#check\">entry check</a>: ten questions, about 15 minutes, calculator allowed. It tells you which modules to start with.</li>" +
        "<li>Work through those modules. Try each practice item before you look at the solution. A module is marked ✓ once you solve three items in a row at the first attempt.</li>" +
        "<li>Finish with <a href=\"#mixed\">mixed practice</a>. It mixes topics, as an exam does, and returns more often to topics you got wrong.</li></ol>" +
        "<p>Short sessions on several days help more than one long session.</p>",
      fiveTitle: "Five mistakes worth avoiding",
      five: "<li><strong>Plugging in a number when a formula is asked for.</strong> “Write <var>p</var> as a function of <var>x</var>” asks for a formula in <var>x</var>. <a href=\"#m1\">Module 1</a></li>" +
        "<li><strong>Signs and brackets.</strong> (1 − <var>t</var>)<var>Y</var> = <var>Y</var> − <var>tY</var>, and −2(<var>q</var> + 5) = −2<var>q</var> − 10. <a href=\"#m2\">Module 2</a>, <a href=\"#m3\">Module 3</a></li>" +
        "<li><strong><var>f</var>(2) instead of <var>f</var>′(2).</strong> Differentiate first, then put in the number. <a href=\"#m4\">Module 4</a></li>" +
        "<li><strong>Splitting ln of a sum.</strong> ln(3<var>x</var><sup>2</sup> + 1) cannot be split; use the chain rule. <a href=\"#m7\">Module 7</a>, <a href=\"#m8\">Module 8</a></li>" +
        "<li><strong>d<var>p</var>/d<var>x</var> instead of d<var>x</var>/d<var>p</var> in an elasticity.</strong> <a href=\"#m10\">Module 10</a></li>",
      typingTitle: "Typing answers",
      typing: "<p>Numbers: 0.25, −3, 7/8, or a calculation such as ln(2)/ln(1.05). Formulas: use ^ for powers, sqrt( ) for roots and brackets for fractions and exponents, for example <code>x^(-1/2)</code>, <code>2/sqrt(x) - 2/x^2</code> or <code>6x/(3x^2+1)</code>. log means the natural logarithm ln. Below each formula box you see how your input was read.</p>" +
        "<p>The check tests whether your formula is right, not whether it is simplified: (48 − <var>x</var>)/4 and 12 − <var>x</var>/4 both count. Compare your answer with the solution shown afterwards, and simplify where you can.</p>",
      progTitle: "Your progress", progNone: "No progress yet. Progress is saved in this browser only.",
      progSome: "Progress is saved in this browser only.", reset: "Reset my progress",
      checkLead: "<p>Ten questions, one per module, with one attempt each. A calculator is allowed. After each answer you see the solution. At the end you get a list of modules to start with.</p>",
      answered: "{n} of {m} answered.", result: "Your result: {k} of {m}",
      allRight: "<p>Well done. Go to <a href=\"#mixed\">mixed practice</a> to keep it fresh.</p>",
      startWith: "<p>Start with these modules, in this order:</p>", returnMore: "<p>Mixed practice will return more often to these topics.</p>",
      mixedLead: "<p>Questions from all modules, in random order. The topic is shown only after you answer, because recognizing which tool a problem needs is part of the skill. Topics you get wrong come back more often.</p>",
      mixedStart: "Answer, then go to the next question.", mixedCount: "{k} of {n} correct at the first attempt.", nextQ: "Next question",
      navLabel: "Modules"
    },
    de: {
      title: "Mathe-Auffrischung für Ökonominnen und Ökonomen", start: "Start", check: "Eingangstest", mixed: "Gemischtes Üben",
      done_title: "Dreimal in Folge richtig", tried_title: "Begonnen",
      checkBtn: "Prüfen", newNum: "Neue Zahlen", showSol: "Lösung zeigen", solution: "Lösung", typeIt: "So können Sie es tippen:",
      readAs: "Gelesen als:", cannotRead: "Noch nicht lesbar. Setzen Sie im Zweifel * oder Klammern.",
      unknownLetter: "Der Buchstabe {l} kommt in dieser Aufgabe nicht vor. Nutzen Sie die Buchstaben der Aufgabe: {v}. Groß- und Kleinschreibung zählt.",
      needAnswer: "Bitte geben Sie eine Antwort ein.", needChoice: "Bitte wählen Sie eine Antwort.", needLine: "Bitte wählen Sie eine Zeile.",
      bad: "Nicht lesbar. Tippen Sie Zahlen wie 0,25 oder 7/8, Potenzen mit ^, Wurzeln als sqrt( ) und setzen Sie Klammern.",
      plainOnly: "Bitte geben Sie die Zahl selbst ein, keine Rechnung mit ln oder e.",
      correct: "Richtig.", notYet: "Noch nicht.", notCorrect: "Nicht richtig.", hint: "Tipp:", topic: "Thema:",
      formula: "Formel",
      nextStep: "Nächster Schritt", allSteps: "Alle Schritte", stepPrompt: "Überlegen Sie vor jedem Klick, was der nächste Schritt tut. Dann vergleichen Sie.",
      task: "Aufgabe:", spotLegend: "Jemand hat die folgenden Zeilen geschrieben. Welche Zeile ist als erste falsch?", line: "Zeile",
      spotRight: "Richtig. ", spotAgain: "Nicht diese Zeile. Prüfen Sie jeden Schritt noch einmal und wählen Sie erneut.", spotReveal: "Auch nicht diese Zeile: Die erste falsche Zeile ist Zeile {n}. ",
      idea: "Die Idee", worked: "Vorgerechnetes Beispiel", spot: "Finden Sie den Fehler", practice: "Üben", course: "Wo es in der Vorlesung vorkommt",
      practiceHint: "Jede Aufgabe gibt es auf Wunsch mit neuen Zahlen. Ziel: dreimal in Folge beim ersten Versuch richtig.",
      howTitle: "So nutzen Sie die Auffrischung",
      how: "<p>Zehn kurze Module decken die Mathematik der Steuervorlesungen ab. Jedes Modul hat die Idee in wenigen Zeilen, ein vorgerechnetes Beispiel, das Sie Schritt für Schritt aufdecken, typische Fehler zum Finden und Übungsaufgaben. Übungsaufgaben gibt es mit beliebig vielen neuen Zahlen, und die Rückmeldung benennt den konkreten Fehler, wenn sie ihn erkennt.</p>" +
        "<ol><li>Machen Sie den <a href=\"#check\">Eingangstest</a>: zehn Fragen, etwa 15 Minuten, Taschenrechner erlaubt. Er zeigt, mit welchen Modulen Sie beginnen sollten.</li>" +
        "<li>Arbeiten Sie diese Module durch. Versuchen Sie jede Übungsaufgabe, bevor Sie die Lösung ansehen. Ein Modul erhält ein ✓, sobald Sie drei Aufgaben in Folge beim ersten Versuch lösen.</li>" +
        "<li>Schließen Sie mit dem <a href=\"#mixed\">gemischten Üben</a> ab. Es mischt die Themen wie eine Klausur und kommt häufiger auf Themen zurück, bei denen Sie Fehler gemacht haben.</li></ol>" +
        "<p>Kurze Einheiten an mehreren Tagen helfen mehr als eine lange Sitzung.</p>",
      fiveTitle: "Fünf Fehler, die sich vermeiden lassen",
      five: "<li><strong>Eine Zahl einsetzen, wo eine Formel gefragt ist.</strong> „Schreiben Sie <var>p</var> als Funktion von <var>x</var>“ verlangt eine Formel in <var>x</var>. <a href=\"#m1\">Modul 1</a></li>" +
        "<li><strong>Vorzeichen und Klammern.</strong> (1 − <var>t</var>)<var>Y</var> = <var>Y</var> − <var>tY</var> und −2(<var>q</var> + 5) = −2<var>q</var> − 10. <a href=\"#m2\">Modul 2</a>, <a href=\"#m3\">Modul 3</a></li>" +
        "<li><strong><var>f</var>(2) statt <var>f</var>′(2).</strong> Erst ableiten, dann die Zahl einsetzen. <a href=\"#m4\">Modul 4</a></li>" +
        "<li><strong>ln einer Summe aufteilen.</strong> ln(3<var>x</var><sup>2</sup> + 1) lässt sich nicht aufteilen; nutzen Sie die Kettenregel. <a href=\"#m7\">Modul 7</a>, <a href=\"#m8\">Modul 8</a></li>" +
        "<li><strong>d<var>p</var>/d<var>x</var> statt d<var>x</var>/d<var>p</var> in einer Elastizität.</strong> <a href=\"#m10\">Modul 10</a></li>",
      typingTitle: "Antworten tippen",
      typing: "<p>Zahlen: 0,25, −3, 7/8 oder eine Rechnung wie ln(2)/ln(1,05). Formeln: ^ für Potenzen, sqrt( ) für Wurzeln und Klammern für Brüche und Exponenten, zum Beispiel <code>x^(-1/2)</code>, <code>2/sqrt(x) - 2/x^2</code> oder <code>6x/(3x^2+1)</code>. log bedeutet den natürlichen Logarithmus ln. Unter jedem Formelfeld sehen Sie, wie Ihre Eingabe gelesen wurde.</p>" +
        "<p>Geprüft wird, ob Ihre Formel stimmt, nicht, ob sie vereinfacht ist: (48 − <var>x</var>)/4 und 12 − <var>x</var>/4 zählen beide. Vergleichen Sie Ihre Antwort mit der Lösung, die danach erscheint, und vereinfachen Sie, wo es geht.</p>",
      progTitle: "Ihr Fortschritt", progNone: "Noch kein Fortschritt. Der Fortschritt wird nur in diesem Browser gespeichert.",
      progSome: "Der Fortschritt wird nur in diesem Browser gespeichert.", reset: "Fortschritt zurücksetzen",
      checkLead: "<p>Zehn Fragen, eine je Modul, mit je einem Versuch. Der Taschenrechner ist erlaubt. Nach jeder Antwort sehen Sie die Lösung. Am Ende erhalten Sie eine Liste der Module, mit denen Sie beginnen sollten.</p>",
      answered: "{n} von {m} beantwortet.", result: "Ihr Ergebnis: {k} von {m}",
      allRight: "<p>Gut gemacht. Mit dem <a href=\"#mixed\">gemischten Üben</a> halten Sie es frisch.</p>",
      startWith: "<p>Beginnen Sie mit diesen Modulen, in dieser Reihenfolge:</p>", returnMore: "<p>Das gemischte Üben kommt häufiger auf diese Themen zurück.</p>",
      mixedLead: "<p>Fragen aus allen Modulen in zufälliger Reihenfolge. Das Thema erscheint erst nach Ihrer Antwort, denn zu erkennen, welches Werkzeug eine Aufgabe braucht, gehört dazu. Themen, bei denen Sie Fehler machen, kommen häufiger.</p>",
      mixedStart: "Antworten Sie, dann geht es zur nächsten Frage.", mixedCount: "{k} von {n} beim ersten Versuch richtig.", nextQ: "Nächste Frage",
      navLabel: "Module"
    }
  };
  var lang = "en";
  function t(k) { return UI[lang][k]; }
  function fill(s, map) { Object.keys(map).forEach(function (k) { s = s.split("{" + k + "}").join(map[k]); }); return s; }

  /* ---------- Progress (kept in this browser only) ---------- */

  var KEY = "mr-progress-v1", prog = {};
  try { prog = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { prog = {}; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) { /* storage unavailable */ } }
  function rec(id) { if (!prog[id]) prog[id] = { n: 0, c: 0, s: 0, w: 0, m: false }; return prog[id]; }
  function record(id, firstTry) {
    var r = rec(id);
    r.n++;
    if (firstTry) { r.c++; r.s++; if (r.s >= 3) r.m = true; } else { r.s = 0; r.w++; }
    save(); renderNav();
  }

  /* ---------- Anonymous task statistics (same events as tool-learn.js; off unless the site sets window.TOOL_LOG_URL) ----------
     Practice items are identified by module and item type (numbers are random), e.g. m3-p2; entry check items as m3-check;
     "spot the mistake" examples as m3-spot1. For wrong answers the code of a recognised typical mistake is sent, never the answer. */

  function send(ev) {
    var url = window.TOOL_LOG_URL;
    if (!url) return;
    ev.tool = "math-refresher"; ev.lang = lang;
    try { fetch(url, { method: "POST", mode: "no-cors", keepalive: true, headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(ev) }); } catch (e) { /* statistics are optional */ }
  }
  function plain(html) { var d = document.createElement("div"); d.innerHTML = html; return d.textContent.replace(/\s+/g, " ").trim().slice(0, 120); }

  /* ---------- Small DOM helpers ---------- */

  function mk(tag, attrs, html) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (html !== undefined) e.innerHTML = html;
    return e;
  }
  function btn(label, cls, fn) {
    var b = mk("button", { type: "button", "class": "btn" + (cls ? " " + cls : "") }, label);
    b.addEventListener("click", fn);
    return b;
  }
  var uid = 0;
  function nid(p) { uid++; return p + "-" + uid; }
  function section(title) {
    var id = nid("h"), s = mk("section", { "class": "mr-sec", "aria-labelledby": id });
    s.appendChild(mk("h3", { id: id }, title));
    return s;
  }

  /* ---------- Navigation ---------- */

  function renderNav() {
    var cur = location.hash.replace("#", "") || "start";
    nav.innerHTML = "";
    nav.setAttribute("aria-label", t("navLabel"));
    var ul = mk("ul", { "class": "mr-navlist" });
    function item(href, label, extra) {
      var li = mk("li");
      var a = mk("a", { href: "#" + href }, label + (extra || ""));
      if (cur === href) a.setAttribute("aria-current", "page");
      li.appendChild(a); ul.appendChild(li);
    }
    item("start", t("start"));
    item("check", t("check"));
    MODS.forEach(function (m, i) {
      var r = prog[m.id], mark = "";
      if (r && r.m) mark = ' <span class="mr-done" title="' + t("done_title") + '">✓</span>';
      else if (r && r.n) mark = ' <span class="mr-tried" title="' + t("tried_title") + '">·</span>';
      item(m.id, (i + 1) + ". " + m.short, mark);
    });
    item("mixed", t("mixed"));
    nav.appendChild(ul);
  }

  /* ---------- Answer checking ---------- */

  function parseErr(e, vars) {
    if (e instanceof C.ParseError && e.kind === "letter") return fill(t("unknownLetter"), { l: "<var>" + e.detail + "</var>", v: vars.length ? vars.map(function (x) { return "<var>" + x + "</var>"; }).join(", ") : "–" });
    return t("bad");
  }

  // Returns { ok } or { ok: false, msg, known } or { none } or { bad: message }.
  function judge(item, input) {
    var i, m;
    if (item.kind === "choice") {
      if (!input) return { none: true };
      if (input === item.ans) return { ok: true };
      for (i = 0; i < item.mis.length; i++) if (item.mis[i].id === input) return { ok: false, msg: item.mis[i].m, known: true, code: input };
      return { ok: false, code: input };
    }
    if (!String(input).trim()) return { none: true };
    if (item.kind === "num") {
      var tree, x;
      try { tree = C.parse(input, []); } catch (e) { return { bad: parseErr(e, []) }; }
      if (item.plain && !C.isPlain(tree)) return { bad: t("plainOnly") };
      x = C.evaluate(tree, {});
      if (!isFinite(x)) return { bad: t("bad") };
      if (Math.abs(x - item.ans) <= item.tol) return { ok: true };
      for (i = 0; i < item.mis.length; i++) {
        m = item.mis[i];
        if (isFinite(m.v) && Math.abs(m.v - item.ans) > item.tol && Math.abs(x - m.v) <= Math.max(item.tol, 1e-9)) return { ok: false, msg: m.m, known: true, code: "mis" + (i + 1) };
      }
      return { ok: false };
    }
    var tr;
    try { tr = C.parse(input, item.vars); } catch (e) { return { bad: parseErr(e, item.vars) }; }
    var f = function (env) { return C.evaluate(tr, env); };
    if (C.sameFn(f, item.ans, item.dom, item.vars)) return { ok: true };
    if (item.need) for (var k in item.need) if (!C.usesVar(tr, k)) return { ok: false, msg: item.need[k], known: true, code: "need" };
    for (i = 0; i < item.mis.length; i++) {
      if (C.sameFn(f, item.mis[i].f, item.dom, item.vars)) return { ok: false, msg: item.mis[i].m, known: true, code: "mis" + (i + 1) };
    }
    return { ok: false };
  }

  /* ---------- One practice item ----------
     opts: mid (module id), gen (generator), once (entry check: one attempt), onDone(ok, firstTry), topic (shown after answering) */

  function practice(opts) {
    var box = mk("div", { "class": "mr-item" }), item, tries, recorded, logDone, solLogged;
    var gi = mod(opts.mid).practice.indexOf(opts.gen), taskId = opts.mid + (opts.once ? "-check" : "-p" + (gi + 1));

    function build() {
      item = opts.gen(); tries = 0; recorded = false; logDone = false; solLogged = false;
      box.innerHTML = "";
      var qid = nid("q");
      box.appendChild(mk("p", { "class": "mr-q", id: qid }, item.q));
      var ctrl = mk("div", { "class": "task-controls" }), input = null, preview = null, name = nid("c");
      if (item.kind === "choice") {
        var fs = mk("fieldset", { "class": "choice mr-choice", "aria-labelledby": qid });
        var choices = item.opts.slice();
        if (item.shuffle !== false) for (var k = choices.length - 1; k > 0; k--) { var j = Math.floor(Math.random() * (k + 1)), tmp = choices[k]; choices[k] = choices[j]; choices[j] = tmp; }
        choices.forEach(function (o) {
          var lab = mk("label");
          lab.appendChild(mk("input", { type: "radio", name: name, value: o.id }));
          lab.appendChild(mk("span", {}, o.html));
          fs.appendChild(lab);
        });
        box.appendChild(fs);
      } else {
        input = mk("input", { type: "text", "class": "task-input" + (item.kind === "expr" ? " mr-expr" : ""), "aria-labelledby": qid, autocomplete: "off", autocapitalize: "off", spellcheck: "false" });
        if (item.kind === "expr") input.setAttribute("placeholder", t("formula"));
        ctrl.appendChild(input);
        if (item.unit) ctrl.appendChild(mk("span", { "class": "unit" }, item.unit));
        input.addEventListener("keydown", function (e) { if (e.key === "Enter") check(); });
        if (item.kind === "expr") {
          preview = mk("p", { "class": "mr-preview", "aria-live": "polite" });
          input.addEventListener("input", function () {
            if (!input.value.trim()) { preview.innerHTML = ""; return; }
            try { preview.innerHTML = t("readAs") + " " + C.show(C.parse(input.value, item.vars)); }
            catch (e) { preview.innerHTML = e instanceof C.ParseError && e.kind === "letter" ? parseErr(e, item.vars) : t("cannotRead"); }
          });
        }
      }
      var cb = btn(t("checkBtn"), "", check);
      ctrl.appendChild(cb);
      if (!opts.once) ctrl.appendChild(btn(t("newNum"), "btn-secondary", function () { build(); var f = box.querySelector("input"); if (f) f.focus(); }));
      box.appendChild(ctrl);
      if (preview) box.appendChild(preview);
      var fb = mk("p", { "class": "feedback", role: "status", hidden: "" });
      box.appendChild(fb);
      var solWrap = mk("div", { "class": "mr-sol", hidden: "" });
      box.appendChild(solWrap);
      var showSol = null;

      function solution() {
        solWrap.hidden = false;
        solWrap.innerHTML = "";
        var ol = mk("ol");
        item.sol.forEach(function (s) { ol.appendChild(mk("li", {}, s)); });
        solWrap.appendChild(mk("p", { "class": "mr-sol-h" }, t("solution")));
        solWrap.appendChild(ol);
        if (item.typed) solWrap.appendChild(mk("p", { "class": "mr-typed" }, t("typeIt") + " <code>" + item.typed.replace(/</g, "&lt;") + "</code>"));
      }
      function lock() {
        cb.disabled = true; if (input) input.disabled = true;
        box.querySelectorAll('input[type="radio"]').forEach(function (x) { x.disabled = true; });
      }

      function check() {
        var val = item.kind === "choice" ? (box.querySelector('input[name="' + name + '"]:checked') || {}).value : input.value;
        var r = judge(item, val);
        fb.hidden = false;
        if (r.none) { fb.className = "feedback no"; fb.textContent = item.kind === "choice" ? t("needChoice") : t("needAnswer"); return; }
        if (r.bad) { fb.className = "feedback no"; fb.innerHTML = r.bad; return; }
        var first = tries === 0;
        tries++;
        if (!logDone) {
          send({ task: taskId, kind: item.kind === "choice" ? "choice" : "number", attempt: tries, ok: !!r.ok, option: r.ok ? "" : (r.code || ""), variant: "new", label: plain(item.q) });
          if (r.ok || opts.once) logDone = true;
        }
        if (!recorded) { recorded = true; record(opts.mid, r.ok && first); if (opts.onDone) opts.onDone(r.ok, first); }
        var topic = opts.topic ? " " + t("topic") + " " + opts.topic + "." : "";
        if (r.ok) {
          fb.className = "feedback ok";
          fb.innerHTML = t("correct") + topic;
          solution();
          if (opts.once) lock();
          return;
        }
        fb.className = "feedback no";
        if (opts.once) {
          fb.innerHTML = t("notCorrect") + (r.known ? " " + r.msg : "") + topic;
          lock(); solution();
          return;
        }
        fb.innerHTML = t("notYet") + " " + (r.known ? r.msg : t("hint") + " " + item.hint) + topic;
        if (tries >= 2 && !showSol) {
          showSol = btn(t("showSol"), "btn-secondary", function () {
            if (!solLogged) { solLogged = true; send({ task: taskId, kind: "explain", attempt: 1, label: plain(item.q) }); }
            solution(); showSol.disabled = true;
          });
          ctrl.appendChild(showSol);
        }
      }
    }
    build();
    return box;
  }

  /* ---------- Worked example, one step at a time ---------- */

  function worked(ex) {
    var w = mk("div", { "class": "mr-worked" });
    w.appendChild(mk("p", { "class": "mr-q" }, ex.task));
    var ol = mk("ol", { "class": "mr-steps", "aria-live": "polite" });
    w.appendChild(ol);
    var shown = 0;
    var bar = mk("div", { "class": "task-controls" });
    var next = btn(t("nextStep"), "", step);
    var all = btn(t("allSteps"), "btn-secondary", function () { while (shown < ex.steps.length) step(); });
    bar.appendChild(next); bar.appendChild(all);
    w.appendChild(bar);
    w.appendChild(mk("p", { "class": "hint" }, t("stepPrompt")));
    function step() {
      if (shown >= ex.steps.length) return;
      var s = ex.steps[shown++];
      var li = mk("li");
      li.appendChild(mk("span", { "class": "mr-step-math" }, s[0]));
      li.appendChild(mk("span", { "class": "mr-step-note" }, s[1]));
      ol.appendChild(li);
      if (shown >= ex.steps.length) { next.disabled = true; all.disabled = true; }
    }
    step();
    return w;
  }

  /* ---------- Spot the mistake: two attempts, then the answer ---------- */

  function spot(err, taskId) {
    var w = mk("div", { "class": "mr-spot" }), name = nid("s"), tries = 0, done = false;
    w.appendChild(mk("p", { "class": "mr-q" }, t("task") + " " + err.task));
    var fs = mk("fieldset", { "class": "choice mr-lines" });
    fs.appendChild(mk("legend", {}, t("spotLegend")));
    err.lines.forEach(function (l, i) {
      var lab = mk("label");
      lab.appendChild(mk("input", { type: "radio", name: name, value: String(i) }));
      lab.appendChild(mk("span", { "class": "mr-lnum" }, t("line") + " " + (i + 1)));
      lab.appendChild(mk("span", { "class": "mr-line" }, l));
      fs.appendChild(lab);
    });
    w.appendChild(fs);
    var fb = mk("p", { "class": "feedback", role: "status", hidden: "" });
    var b = btn(t("checkBtn"), "", function () {
      if (done) return;
      var sel = w.querySelector('input[name="' + name + '"]:checked');
      fb.hidden = false;
      if (!sel) { fb.className = "feedback no"; fb.textContent = t("needLine"); return; }
      tries++;
      var ok = Number(sel.value) === err.wrong;
      send({ task: taskId, kind: "choice", attempt: tries, ok: ok, option: ok ? "" : "line" + (Number(sel.value) + 1), variant: "v0", label: plain(err.task) });
      if (ok) { fb.className = "feedback ok"; fb.innerHTML = t("spotRight") + err.why; done = true; b.disabled = true; return; }
      fb.className = "feedback no";
      if (tries < 2) { fb.textContent = t("spotAgain"); return; }
      fb.innerHTML = fill(t("spotReveal"), { n: err.wrong + 1 }) + err.why;
      done = true; b.disabled = true;
    });
    var row = mk("div", { "class": "task-controls" });
    row.appendChild(b);
    w.appendChild(row);
    w.appendChild(fb);
    return w;
  }

  /* ---------- Pages ---------- */

  function head(title, lead) {
    main.appendChild(mk("h2", { "class": "mr-h2", tabindex: "-1" }, title));
    if (lead) main.appendChild(mk("div", { "class": "mr-lead" }, lead));
  }
  function mod(id) { for (var i = 0; i < MODS.length; i++) if (MODS[i].id === id) return MODS[i]; return null; }

  function pageStart() {
    head(t("howTitle"), t("how"));
    var s = section(t("fiveTitle"));
    s.appendChild(mk("ul", { "class": "mr-five" }, t("five")));
    main.appendChild(s);
    var s2 = section(t("typingTitle"));
    s2.appendChild(mk("div", {}, t("typing")));
    main.appendChild(s2);
    var s3 = section(t("progTitle"));
    var any = MODS.some(function (m) { return prog[m.id] && prog[m.id].n; });
    s3.appendChild(mk("p", {}, any ? t("progSome") : t("progNone")));
    if (any) s3.appendChild(btn(t("reset"), "btn-secondary", function () { prog = {}; save(); route(); }));
    main.appendChild(s3);
  }

  // Entry check: one item per module, in the order of the modules.
  var CHECK = [["m1", 1], ["m2", 1], ["m3", 1], ["m4", 1], ["m5", 2], ["m6", 1], ["m7", 0], ["m8", 1], ["m9", 1], ["m10", 0]];

  function pageCheck() {
    head(t("check"), t("checkLead"));
    var results = {}, list = mk("ol", { "class": "mr-checklist" }), out = mk("div", { "class": "mr-result", "aria-live": "polite" });
    CHECK.forEach(function (c) {
      var m = mod(c[0]), li = mk("li");
      li.appendChild(practice({ mid: m.id, gen: m.practice[c[1]], once: true, onDone: function (ok) { results[m.id] = ok; summary(); } }));
      list.appendChild(li);
    });
    main.appendChild(list);
    main.appendChild(out);
    function summary() {
      var n = Object.keys(results).length;
      if (n < CHECK.length) { out.innerHTML = "<p class=\"hint\">" + fill(t("answered"), { n: n, m: CHECK.length }) + "</p>"; return; }
      var wrong = CHECK.filter(function (c) { return !results[c[0]]; }).map(function (c) { return mod(c[0]); });
      prog.check = {}; CHECK.forEach(function (c) { prog.check[c[0]] = results[c[0]]; }); save();
      var html = "<h3>" + fill(t("result"), { k: CHECK.length - wrong.length, m: CHECK.length }) + "</h3>";
      if (!wrong.length) html += t("allRight");
      else html += t("startWith") + "<ol>" + wrong.map(function (m) { return "<li><a href=\"#" + m.id + "\">" + m.title + "</a></li>"; }).join("") + "</ol>" + t("returnMore");
      out.innerHTML = html;
    }
    summary();
  }

  function pageModule(m) {
    var i = MODS.indexOf(m);
    head((i + 1) + ". " + m.title);
    var s1 = section(t("idea")); s1.appendChild(mk("div", {}, m.idea)); main.appendChild(s1);
    var s2 = section(t("worked")); s2.appendChild(worked(m.example)); main.appendChild(s2);
    var s3 = section(t("spot"));
    m.errors.forEach(function (e, k) { s3.appendChild(spot(e, m.id + "-spot" + (k + 1))); });
    main.appendChild(s3);
    var s4 = section(t("practice"));
    s4.appendChild(mk("p", { "class": "hint" }, t("practiceHint")));
    var ol = mk("ol", { "class": "mr-practice" });
    m.practice.forEach(function (g) { var li = mk("li"); li.appendChild(practice({ mid: m.id, gen: g })); ol.appendChild(li); });
    s4.appendChild(ol);
    main.appendChild(s4);
    var s5 = section(t("course")); s5.appendChild(mk("div", {}, m.course)); main.appendChild(s5);
    var pn = mk("p", { "class": "mr-pn" });
    if (i > 0) pn.appendChild(mk("a", { href: "#" + MODS[i - 1].id }, "← " + MODS[i - 1].title));
    pn.appendChild(mk("a", { href: i < MODS.length - 1 ? "#" + MODS[i + 1].id : "#mixed" }, (i < MODS.length - 1 ? MODS[i + 1].title : t("mixed")) + " →"));
    main.appendChild(pn);
  }

  // Weights for mixed practice: harder topics count more, and a student's own mistakes
  // and entry-check results shift the draw further (capped, so no topic takes over).
  var BASE = { m1: 1.5, m2: 2, m3: 1.5, m4: 1, m5: 2, m6: 1.5, m7: 2, m8: 2, m9: 2, m10: 2 };
  function drawModule(last) {
    var w = MODS.map(function (m) {
      var r = prog[m.id] || { w: 0, s: 0 }, x = BASE[m.id] * (1 + Math.min(r.w, 3)) / (1 + Math.min(r.s, 3));
      if (prog.check && prog.check[m.id] === false) x *= 2;
      if (m.id === last) x *= 0.2;
      return x;
    });
    var tot = w.reduce(function (a, b) { return a + b; }, 0), u = Math.random() * tot;
    for (var i = 0; i < MODS.length; i++) { u -= w[i]; if (u <= 0) return MODS[i]; }
    return MODS[MODS.length - 1];
  }

  function pageMixed() {
    head(t("mixed"), t("mixedLead"));
    var holder = mk("div"), count = mk("p", { "class": "hint", "aria-live": "polite" }), n = 0, right = 0, last = null;
    main.appendChild(count); main.appendChild(holder);
    function next() {
      var m = drawModule(last); last = m.id;
      holder.innerHTML = "";
      holder.appendChild(practice({ mid: m.id, gen: m.practice[Math.floor(Math.random() * m.practice.length)], topic: "<a href=\"#" + m.id + "\">" + m.title + "</a>",
        onDone: function (ok, first) { n++; if (ok && first) right++; count.textContent = fill(t("mixedCount"), { k: right, n: n }); } }));
      var row = mk("div", { "class": "task-controls mr-next" });
      row.appendChild(btn(t("nextQ"), "", function () { next(); var f = holder.querySelector("input"); if (f) f.focus(); }));
      holder.appendChild(row);
    }
    count.textContent = t("mixedStart");
    next();
  }

  function route() {
    var h = location.hash.replace("#", "") || "start";
    main.innerHTML = "";
    var m = mod(h);
    if (m) pageModule(m);
    else if (h === "check") pageCheck();
    else if (h === "mixed") pageMixed();
    else pageStart();
    renderNav();
  }

  /* ---------- Language ---------- */

  function initLang() {
    var param = null;
    try { param = new URLSearchParams(window.location.search).get("lang"); } catch (e) { param = null; }
    if (param === "de" || param === "en") return param;
    var nv = (navigator.language || "en").toLowerCase();
    return nv.indexOf("de") === 0 ? "de" : "en";
  }
  function applyLang() {
    app.setAttribute("lang", lang);
    MODS = C.build(lang);
    app.querySelectorAll(".lang-toggle button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-lang") === lang ? "true" : "false");
    });
    document.title = t("title") + " | Christoph Kronenberg";
    route();
  }
  app.querySelectorAll(".lang-toggle button").forEach(function (b) {
    b.addEventListener("click", function () {
      if (b.getAttribute("data-lang") === lang) return;
      lang = b.getAttribute("data-lang");
      try {
        var url = new URL(window.location.href);
        url.searchParams.set("lang", lang);
        window.history.replaceState(null, "", url.toString());
      } catch (e) { /* URL API unavailable: keep the address as it is */ }
      applyLang();
    });
  });

  window.addEventListener("hashchange", function () {
    route();
    var h2 = main.querySelector("h2");
    if (h2) { app.scrollIntoView({ block: "start" }); h2.focus({ preventScroll: true }); }
  });
  lang = initLang();
  applyLang();
})();
