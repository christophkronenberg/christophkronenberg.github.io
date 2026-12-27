/* Research page: the buttons under each paper open its abstract and its BibTeX entry. */
(function () {
  "use strict";

  document.querySelectorAll(".paper-links button").forEach(function (button) {
    var panel = document.getElementById(button.getAttribute("aria-controls"));
    function show(open) {
      button.setAttribute("aria-expanded", String(open));
      /* "until-found" keeps the text searchable with the browser's find function. */
      if (open) panel.removeAttribute("hidden"); else panel.setAttribute("hidden", "until-found");
    }
    button.addEventListener("click", function () { show(button.getAttribute("aria-expanded") !== "true"); });
    panel.addEventListener("beforematch", function () { show(true); });
    show(false);
    panel.setAttribute("data-ready", "");
  });

  document.querySelectorAll(".paper-cite .copy").forEach(function (button) {
    var pre = button.parentNode.querySelector("pre"), label = button.textContent, timer;
    function say(text) {
      button.textContent = text;
      clearTimeout(timer);
      timer = setTimeout(function () { button.textContent = label; }, 2500);
    }
    function select() {
      var range = document.createRange(), selection = window.getSelection();
      range.selectNodeContents(pre);
      selection.removeAllRanges();
      selection.addRange(range);
      say("Selected, copy it now");
    }
    button.addEventListener("click", function () {
      if (!navigator.clipboard) { select(); return; }
      navigator.clipboard.writeText(pre.textContent).then(function () { say("Copied"); }, select);
    });
  });
})();
