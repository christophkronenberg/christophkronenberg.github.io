/* Shared learning features for the teaching tools: a prediction mode that hides
   the result until students commit to a guess, and short tasks with automatic checks.
   Each tool creates one instance with ToolLearn(options) and calls update() at the
   end of every render. */
(function () {
  "use strict";

  var UI = {
    de: {
      toggle: "Vorhersage-Modus",
      toggle_hint: "Erst schätzen, dann das Ergebnis sehen.",
      reveal: "Auflösen",
      your: "Ihre Vorhersage", result: "Ergebnis", off: "Abweichung",
      good: "Gut geschätzt.", miss: "Daneben.",
      again: "Ändern Sie einen Wert und sagen Sie erneut voraus.",
      no_question: "Für diese Werte gibt es keine Vorhersagefrage.",
      load: "Startwerte laden", loaded: "Startwerte geladen.",
      check: "Prüfen", right: "Richtig.", wrong: "Noch nicht.", tip: "Tipp:",
      need_number: "Bitte geben Sie eine Zahl ein.", need_choice: "Bitte wählen Sie eine Antwort.",
      answer: "Ihre Antwort", solved: "gelöst", solved_n: "{n}-mal gelöst",
      redraw: "Neue Zahlen", redrawn: "Neue Zahlen gezogen.",
      explain: "Ihre Erklärung", show_model: "Musterantwort zeigen", model: "Musterantwort:",
      compare: "Vergleichen Sie: Nennt Ihre Antwort denselben Mechanismus?"
    },
    en: {
      toggle: "Prediction mode",
      toggle_hint: "Guess first, then see the result.",
      reveal: "Reveal",
      your: "Your prediction", result: "Result", off: "Difference",
      good: "Good estimate.", miss: "Off target.",
      again: "Change a value and predict again.",
      no_question: "There is no prediction question for these values.",
      load: "Load starting values", loaded: "Starting values loaded.",
      check: "Check", right: "Correct.", wrong: "Not yet.", tip: "Hint:",
      need_number: "Please enter a number.", need_choice: "Please choose an answer.",
      answer: "Your answer", solved: "solved", solved_n: "solved {n} times",
      redraw: "New numbers", redrawn: "New numbers drawn.",
      explain: "Your explanation", show_model: "Show model answer", model: "Model answer:",
      compare: "Compare: does your answer name the same mechanism?"
    }
  };

  function mk(tag, attrs, text) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function parseNum(s) {
    var v = parseFloat(String(s).trim().replace(/\s/g, "").replace(",", "."));
    return isFinite(v) ? v : NaN;
  }

  /* Anonymous task statistics, off unless the site sets window.TOOL_LOG_URL (task_log_url in _config.yml).
     Events: each checked answer until the task is solved (task, type, attempt, right or wrong, chosen option),
     each model answer shown once, each revealed prediction. No typed answers, no identifiers.
     The notice is on the teaching page; the receiving Google Apps Script is in _task-stats/Code.gs. */
  var LOG = window.TOOL_LOG_URL || "";
  function send(ev) {
    if (!LOG) return;
    var m = location.pathname.match(/\/tools\/([^\/]+)/);
    ev.tool = m ? m[1].toLowerCase() : "unknown";
    try { fetch(LOG, { method: "POST", mode: "no-cors", keepalive: true, headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(ev) }); } catch (e) { /* statistics are optional */ }
  }
  function plain(html) { var d = document.createElement("div"); d.innerHTML = html; return d.textContent.replace(/\s+/g, " ").trim().slice(0, 120); }

  /* One explanation task per tool, appended to the task list given by "tool id:prefix".
     Students write a short answer and compare it with the model answer; nothing is graded. */
  var EXPLAIN = {
    "ti-tool:ti": { type: "explain",
      text: { de: "Erklären Sie in zwei oder drei Sätzen: Warum trägt die <b>unelastischere Marktseite</b> den größeren Teil der Steuer?",
        en: "Explain in two or three sentences: why does the <b>less elastic side of the market</b> bear more of the tax?" },
      ok: { de: "Die Steuer treibt einen Keil zwischen den Preis, den die Konsumenten zahlen, und den Preis, den die Produzenten erhalten. Der Markt passt sich an, bis Angebot und Nachfrage wieder gleich sind. Die elastischere Seite hat gute Alternativen: Ändert sich ihr Preis zu ihren Ungunsten, kauft oder verkauft sie deutlich weniger, deshalb muss sich ihr Preis nur wenig ändern. Die unelastischere Seite hat kaum Alternativen und handelt auch bei einer großen Preisänderung weiter, deshalb fällt der größte Teil des Keils auf ihren Preis.",
        en: "The tax drives a wedge between the price consumers pay and the price producers receive. The market adjusts until supply and demand are equal again. The more elastic side has good alternatives: if its price moves against it, it buys or sells much less, so its price only needs to change a little. The less elastic side has few alternatives and keeps trading even when its price changes a lot, so most of the wedge falls on its price." } },
    "is-tool:is": { type: "explain",
      text: { de: "Erklären Sie in zwei oder drei Sätzen: Warum verursacht eine Steuer auf x eine <b>Zusatzlast</b>, eine Pauschalsteuer mit demselben Aufkommen aber nicht?",
        en: "Explain in two or three sentences: why does a tax on x cause an <b>excess burden</b>, while a lump-sum tax raising the same revenue does not?" },
      ok: { de: "Die Steuer auf x macht x im Verhältnis zu y teurer, also weicht die Person von x auf y aus. Dieses Ausweichen senkt den Nutzen, bringt aber kein Aufkommen: Um die Steuer zu vermeiden, würde die Person mehr Einkommen abgeben (die äquivalente Variation), als die Steuer einbringt; die Differenz ist die Zusatzlast. Eine Pauschalsteuer lässt die relativen Preise unverändert. Sie hat einen Einkommens-, aber keinen Substitutionseffekt und kostet die Person genau so viel, wie sie einbringt. Deshalb misst man die Zusatzlast mit der Hicksschen (kompensierten) Nachfrage, die nur den Substitutionseffekt enthält.",
        en: "The tax on x makes x more expensive relative to y, so the person substitutes away from x. This substitution lowers utility but raises no revenue: to avoid the tax, the person would give up more income (the equivalent variation) than the tax raises; the difference is the excess burden. A lump-sum tax leaves relative prices unchanged. It has an income effect but no substitution effect, and it costs the person exactly what it raises. This is why the excess burden is measured with the Hicksian (compensated) demand, which contains only the substitution effect." } },
    "as-tool:as": { type: "explain",
      text: { de: "Mit tatsächlichen Prüfquoten und Strafen sagt das Modell weit mehr Hinterziehung voraus, als wir beobachten. Nennen Sie <b>zwei Gründe</b>, warum Menschen ehrlicher sind, und sagen Sie jeweils, welche Annahme des Modells dadurch nicht zutrifft.",
        en: "With actual audit rates and penalties, the model predicts far more evasion than we observe. Give <b>two reasons</b> why people are more honest, and say for each which assumption of the model does not hold." },
      ok: { de: "Zwei davon genügen. (1) Meldungen Dritter: Arbeitgeber und Banken melden Löhne und Zinsen an das Finanzamt. Für dieses Einkommen liegt die Entdeckungswahrscheinlichkeit nahe 1, nicht bei der durchschnittlichen Prüfquote; das Modell nimmt ein einziges p für alles Einkommen an. (2) Steuermoral: Viele Menschen empfinden Schuld oder fürchten soziale Missbilligung, wenn sie hinterziehen; im Modell zählt für den Nutzen nur das Einkommen mit und ohne Entdeckung. (3) Wahrgenommene Wahrscheinlichkeiten: Menschen können die Entdeckungswahrscheinlichkeit überschätzen oder kleine Wahrscheinlichkeiten zu stark gewichten; im Modell rechnen sie mit dem wahren p.",
        en: "Any two of these. (1) Third-party reporting: employers and banks report wages and interest to the tax authority. For this income the probability of detection is close to 1, not the average audit rate; the model assumes a single p for all income. (2) Tax morale: many people feel guilt or fear social disapproval when they evade; in the model, utility depends only on income with and without detection. (3) Perceived probabilities: people may overestimate the probability of detection or overweight small probabilities; in the model they use the true p." } },
    "bu-tool:w3": { type: "explain",
      text: { en: "Explain in two or three sentences: why is the elasticity computed from observed bunching smaller than the true e when some taxpayers cannot adjust, and what does this mean for a policymaker who sees little bunching?" },
      ok: { en: "Taxpayers who cannot adjust stay where they are, so fewer of those between k and k + dz move to k. The formula attributes the smaller number of bunchers to a smaller response and so understates the e of those who can adjust. Little bunching can therefore mean small responses or large frictions. Frictions such as fixed hours or not knowing the threshold may fade over time, so the response to a lasting tax change can be larger than the bunching estimate (Chetty et al. 2011)." } },
    "ra-tool:w4": { type: "explain",
      text: { de: "Erklären Sie in zwei oder drei Sätzen: Die Schritte 1 bis 3 sähen für einen kurzsichtigen Raucher genauso aus. Warum, und welches Verhalten unterscheidet <b>rationale Sucht</b> von bloßer Gewohnheit?",
        en: "Explain in two or three sentences: steps 1 to 3 would look the same for a myopic smoker. Why, and which behavior distinguishes <b>rational addiction</b> from mere habit?" },
      ok: { de: "Die Schritte 1 bis 3 nutzen nur, dass vergangener Konsum Suchtkapital aufbaut, das heutigen Konsum attraktiver macht. Das gilt auch für kurzsichtige Menschen mit Gewohnheiten. Rationale Sucht ergänzt Vorausschau: Man berücksichtigt, dass heutiger Konsum den künftigen Konsum und dessen Kosten erhöht. Das zeigt sich erst bei angekündigten Preisen: Vorausschauende senken ihren Konsum, sobald eine Steuererhöhung angekündigt ist, Kurzsichtige erst, wenn sie gilt. Becker, Grossman und Murphy (1994) prüfen deshalb, ob der heutige Zigarettenkonsum vom künftigen Konsum abhängt.",
        en: "Steps 1 to 3 only use the fact that past consumption builds up addiction capital, which makes current consumption more attractive. This also holds for myopic people with habits. Rational addiction adds foresight: people take into account that consuming today raises future consumption and its cost. This only shows in the response to announced prices: forward-looking people cut consumption as soon as a tax increase is announced, myopic people only once it applies. Becker, Grossman and Murphy (1994) therefore test whether current cigarette consumption depends on future consumption." } }
  };

  /* options: prefix (id prefix), lang(), body (element hidden until reveal), bar, box,
     taskList, question(S, P) -> null or { text, min, max, step, start, answer, tol, show(v), gap(d) },
     tasks [{ text, setup, type: "state"|"number"|"choice"|"explain", check(S, P, v), answer, tol, unit, options, hint, ok }],
     An "explain" task has a text box and shows its model answer (ok) on request; nothing is graded.
     apply(values), state() -> { S, P }, rerender().
     A task with v0 and draw() has variable numbers: text, setup, answer, tol, hint and ok may then be
     functions of the current values v. v0 is the fixed first version, so a whole class sees the same task;
     draw() returns new values when a student asks for new numbers. */
  window.ToolLearn = function (o) {
    var mode = false, revealed = false, key = null, builtLang = null, guess = null;
    var root = o.taskList.closest(".tool"), extra = root && EXPLAIN[root.id + ":" + o.prefix];
    var tasks = extra ? o.tasks.concat([extra]) : o.tasks;

    var toggle = mk("button", { type: "button", "class": "btn btn-toggle", "aria-pressed": "false", id: o.prefix + "-predict-toggle" });
    var toggleHint = mk("span", { "class": "hint" });
    o.bar.appendChild(toggle); o.bar.appendChild(toggleHint);
    toggle.addEventListener("click", function () {
      mode = !mode; key = null; revealed = false;
      toggle.setAttribute("aria-pressed", mode ? "true" : "false");
      o.rerender();
    });

    function t() { return UI[o.lang()]; }

    function buildQuestion(q) {
      var L = o.lang();
      o.box.innerHTML = "";
      o.box.appendChild(mk("p", { "class": "predict-q", id: o.prefix + "-pq" }, q.text[L]));
      var row = mk("div", { "class": "slider-row" });
      var r = mk("input", { type: "range", min: q.min, max: q.max, step: q.step, "aria-labelledby": o.prefix + "-pq" });
      var n = mk("input", { type: "number", min: q.min, max: q.max, step: q.step, "aria-label": t().your });
      var v = guess === null ? q.start : guess;
      r.value = v; n.value = v; guess = v;
      r.addEventListener("input", function () { guess = parseFloat(r.value); n.value = r.value; });
      n.addEventListener("input", function () { var x = parseNum(n.value); if (isFinite(x)) { guess = x; r.value = x; } });
      row.appendChild(r); row.appendChild(n);
      if (q.unit) row.appendChild(mk("span", { "class": "unit" }, q.unit[L]));
      o.box.appendChild(row);
      var b = mk("button", { type: "button", "class": "btn" }, t().reveal);
      b.addEventListener("click", function () {
        send({ lang: L, task: o.prefix + "-predict", kind: "predict", attempt: 1, ok: Math.abs(guess - q.answer) <= q.tol, label: plain(q.text[L]) });
        revealed = true; o.rerender();
      });
      o.box.appendChild(b);
    }

    function buildFeedback(q) {
      var L = o.lang();
      o.box.innerHTML = "";
      var d = Math.abs(guess - q.answer);
      var p = mk("p", { "class": "feedback " + (d <= q.tol ? "ok" : "no"), role: "status" });
      p.textContent = (d <= q.tol ? t().good : t().miss) + " " + t().your + ": " + q.show(guess) + ". " +
        t().result + ": " + q.show(q.answer) + ". " + t().off + ": " + q.gap(d) + ".";
      o.box.appendChild(mk("p", { "class": "predict-q" }, q.text[L]));
      o.box.appendChild(p);
      o.box.appendChild(mk("p", { "class": "hint" }, t().again));
    }

    /* On narrow screens the first chart moves above the controls and stays on screen
       (position: sticky), so students see the chart while they move a slider. Its legend
       stays where the chart was. */
    var pin = null, fig = o.body.querySelector("figure.plot"), grid = o.body.closest(".tool-grid");
    var mark = null, legendCopy = null;
    function placeChart(narrow) {
      if (!fig || !grid) return;
      if (narrow && !pin) {
        mark = document.createComment("chart");
        fig.parentNode.insertBefore(mark, fig);
        legendCopy = mk("div", { "class": "pinned-legend" });
        fig.querySelectorAll("figcaption, .legend").forEach(function (n) {
          var c = n.cloneNode(true);
          var p = mk("p", { "class": n.tagName.toLowerCase() === "figcaption" ? "pinned-caption" : "legend" });
          Array.prototype.forEach.call(c.attributes, function (a) { if (a.name !== "class") p.setAttribute(a.name, a.value); });
          p.innerHTML = c.innerHTML;
          legendCopy.appendChild(p);
        });
        mark.parentNode.insertBefore(legendCopy, mark);
        pin = mk("div", { "class": "plot-pin" });
        pin.appendChild(fig);
        grid.insertBefore(pin, grid.firstChild);
        pin.hidden = o.body.hidden;
      } else if (!narrow && pin) {
        mark.parentNode.insertBefore(fig, mark);
        mark.parentNode.removeChild(mark);
        legendCopy.parentNode.removeChild(legendCopy);
        pin.parentNode.removeChild(pin);
        pin = null; mark = null; legendCopy = null;
      }
    }
    if (window.matchMedia) {
      var mq = window.matchMedia("(max-width: 820px)");
      placeChart(mq.matches);
      var onChange = function (e) { placeChart(e.matches); if (o.rerender) o.rerender(); };
      if (mq.addEventListener) mq.addEventListener("change", onChange); else if (mq.addListener) mq.addListener(onChange);
    }

    function update(S, P, newKey) {
      updateInner(S, P, newKey);
      if (pin) pin.hidden = o.body.hidden;
    }

    function updateInner(S, P, newKey) {
      toggle.textContent = t().toggle;
      toggleHint.textContent = t().toggle_hint;
      if (!mode) { o.body.hidden = false; o.box.hidden = true; return; }
      var q = o.question(S, P);
      if (!q) {
        o.body.hidden = false; o.box.hidden = false;
        o.box.innerHTML = ""; o.box.appendChild(mk("p", { "class": "hint" }, t().no_question));
        key = newKey; return;
      }
      if (newKey !== key) { key = newKey; revealed = false; guess = null; builtLang = null; }
      o.box.hidden = false;
      if (!revealed) {
        o.body.hidden = true;
        if (builtLang !== o.lang()) { buildQuestion(q); builtLang = o.lang(); }
      } else {
        o.body.hidden = false;
        buildFeedback(q); builtLang = null;
      }
    }

    var inst = {}, solvedKeys = {}, drafts = {}, shown = {}, tries = {}, logged = {};
    function R(x, v) { return typeof x === "function" ? x(v) : x; }
    function current(i) {
      var task = tasks[i];
      if (!(i in inst)) inst[i] = task.v0 || null;
      return inst[i];
    }
    function doneLabel(i) {
      var n = Object.keys(solvedKeys[i] || {}).length;
      if (!n) return "";
      return ' <span class="task-done">✓ ' + (n === 1 ? t().solved : t().solved_n.replace("{n}", n)) + "</span>";
    }

    function buildTask(i) {
      var L = o.lang(), task = tasks[i], v = current(i), key = JSON.stringify(v);
      var li = mk("li", { "class": "task" + (solvedKeys[i] ? " solved" : "") });
      var txt = mk("p", { "class": "task-text" });
      txt.innerHTML = R(task.text, v)[L] + doneLabel(i);
      li.appendChild(txt);
      var ctrl = mk("div", { "class": "task-controls" });
      var fb = mk("p", { "class": "feedback", role: "status", hidden: "" });
      var setup = R(task.setup, v);
      if (setup) {
        var lb = mk("button", { type: "button", "class": "btn btn-secondary" }, t().load);
        lb.addEventListener("click", function () {
          o.apply(setup);
          fb.hidden = false; fb.className = "feedback"; fb.textContent = t().loaded;
        });
        ctrl.appendChild(lb);
      }
      if (task.type === "explain") {
        var ta = mk("textarea", { "class": "task-text-input", rows: "4", "aria-label": t().explain });
        ta.value = drafts[i] || "";
        ta.addEventListener("input", function () { drafts[i] = ta.value; });
        var sb = mk("button", { type: "button", "class": "btn" }, t().show_model);
        var showModel = function () {
          fb.hidden = false; fb.className = "feedback model";
          fb.innerHTML = "<b>" + t().model + "</b> " + R(task.ok, v)[L] + ' <span class="hint">' + t().compare + "</span>";
        };
        sb.addEventListener("click", function () {
          if (!shown[i]) send({ lang: L, task: o.prefix + "-" + (i + 1), kind: "explain", attempt: 1, label: plain(R(task.text, v)[L]) });
          shown[i] = true; showModel();
        });
        li.appendChild(ta);
        ctrl.appendChild(sb);
        li.appendChild(ctrl);
        li.appendChild(fb);
        if (shown[i]) showModel();
        return li;
      }
      var input = null, name = o.prefix + "-task-" + i;
      if (task.type === "number") {
        input = mk("input", { type: "text", inputmode: "decimal", "class": "task-input", "aria-label": t().answer });
        ctrl.appendChild(input);
        if (task.unit) ctrl.appendChild(mk("span", { "class": "unit" }, task.unit[L]));
      } else if (task.type === "choice") {
        var fs = mk("fieldset", { "class": "choice" });
        fs.appendChild(mk("legend", { "class": "visually-hidden" }, t().answer));
        task.options.forEach(function (opt) {
          var lab = mk("label");
          lab.appendChild(mk("input", { type: "radio", name: name, value: opt.id }));
          lab.appendChild(document.createTextNode(" " + opt[L]));
          fs.appendChild(lab);
        });
        ctrl.appendChild(fs);
      }
      var cb = mk("button", { type: "button", "class": "btn" }, t().check);
      cb.addEventListener("click", function () {
        var st = o.state(), ok;
        if (task.type === "number") {
          var x = parseNum(input.value);
          if (!isFinite(x)) { fb.hidden = false; fb.className = "feedback no"; fb.textContent = t().need_number; return; }
          ok = Math.abs(x - R(task.answer, v)) <= R(task.tol, v);
        } else if (task.type === "choice") {
          var sel = li.querySelector('input[name="' + name + '"]:checked');
          if (!sel) { fb.hidden = false; fb.className = "feedback no"; fb.textContent = t().need_choice; return; }
          ok = sel.value === task.answer;
        } else {
          ok = !!task.check(st.S, st.P, v);
        }
        var tk = i + "|" + key;
        if (!logged[tk]) {
          tries[tk] = (tries[tk] || 0) + 1;
          send({ lang: L, task: o.prefix + "-" + (i + 1), kind: task.type, attempt: tries[tk], ok: ok,
            option: task.type === "choice" ? sel.value : "", variant: task.v0 && key !== JSON.stringify(task.v0) ? "new" : "v0",
            label: plain(R(task.text, v)[L]) });
          if (ok) logged[tk] = true;
        }
        fb.hidden = false;
        fb.className = "feedback " + (ok ? "ok" : "no");
        fb.innerHTML = ok ? t().right + " " + R(task.ok, v)[L] : t().wrong + " " + t().tip + " " + R(task.hint, v)[L];
        if (ok) {
          solvedKeys[i] = solvedKeys[i] || {};
          solvedKeys[i][key] = true;
          li.classList.add("solved");
          txt.innerHTML = R(task.text, v)[L] + doneLabel(i);
        }
      });
      ctrl.appendChild(cb);
      if (task.draw) {
        var nb = mk("button", { type: "button", "class": "btn btn-secondary btn-redraw" }, t().redraw);
        nb.addEventListener("click", function () {
          var nv = task.draw(), tries = 0;
          while (JSON.stringify(nv) === key && tries++ < 20) nv = task.draw();
          inst[i] = nv;
          var fresh = buildTask(i);
          o.taskList.replaceChild(fresh, li);
          var ffb = fresh.querySelector(".feedback");
          ffb.hidden = false; ffb.className = "feedback"; ffb.textContent = t().redrawn;
          fresh.querySelector(".btn-redraw").focus();
        });
        ctrl.appendChild(nb);
      }
      li.appendChild(ctrl);
      li.appendChild(fb);
      return li;
    }

    function renderTasks() {
      o.taskList.innerHTML = "";
      tasks.forEach(function (task, i) { o.taskList.appendChild(buildTask(i)); });
    }

    return { update: update, relabel: function () { renderTasks(); builtLang = null; } };
  };
})();
