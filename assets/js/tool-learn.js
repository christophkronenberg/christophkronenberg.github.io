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
      redraw: "Neue Zahlen", redrawn: "Neue Zahlen gezogen."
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
      redraw: "New numbers", redrawn: "New numbers drawn."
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

  /* options: prefix (id prefix), lang(), body (element hidden until reveal), bar, box,
     taskList, question(S, P) -> null or { text, min, max, step, start, answer, tol, show(v), gap(d) },
     tasks [{ text, setup, type: "state"|"number"|"choice", check(S, P, v), answer, tol, unit, options, hint, ok }],
     apply(values), state() -> { S, P }, rerender().
     A task with v0 and draw() has variable numbers: text, setup, answer, tol, hint and ok may then be
     functions of the current values v. v0 is the fixed first version, so a whole class sees the same task;
     draw() returns new values when a student asks for new numbers. */
  window.ToolLearn = function (o) {
    var mode = false, revealed = false, key = null, builtLang = null, guess = null;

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
      b.addEventListener("click", function () { revealed = true; o.rerender(); });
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

    var inst = {}, solvedKeys = {};
    function R(x, v) { return typeof x === "function" ? x(v) : x; }
    function current(i) {
      var task = o.tasks[i];
      if (!(i in inst)) inst[i] = task.v0 || null;
      return inst[i];
    }
    function doneLabel(i) {
      var n = Object.keys(solvedKeys[i] || {}).length;
      if (!n) return "";
      return ' <span class="task-done">✓ ' + (n === 1 ? t().solved : t().solved_n.replace("{n}", n)) + "</span>";
    }

    function buildTask(i) {
      var L = o.lang(), task = o.tasks[i], v = current(i), key = JSON.stringify(v);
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
      o.tasks.forEach(function (task, i) { o.taskList.appendChild(buildTask(i)); });
    }

    return { update: update, relabel: function () { renderTasks(); builtLang = null; } };
  };
})();
