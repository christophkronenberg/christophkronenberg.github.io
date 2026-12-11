/**
 * Anonymous task statistics for the teaching tools on christophkronenberg.github.io.
 *
 * The tools send one event per checked answer (until the task is solved), one per model answer
 * shown and one per revealed prediction. This script appends each event to the sheet "Events"
 * and builds the sheet "Summary" with one row per task.
 *
 * Setup (once):
 *   1. Create a new Google Sheet. Extensions > Apps Script. Replace the code with this file. Save.
 *   2. Select the function "setup" and click Run. Grant the permissions it asks for.
 *   3. Deploy > New deployment > type "Web app". Execute as: Me. Who has access: Anyone.
 *      Copy the web app URL (it ends in /exec).
 *   4. Put that URL into _config.yml of the website as task_log_url.
 * After changing this code: Deploy > Manage deployments > edit > Version: New version.
 *
 * The sheet "Settings" holds an optional date range (From, To) for the summary, for example one
 * semester. The summary updates every hour and on demand via the menu "Task statistics".
 */

var TZ = "Europe/Berlin";
var EVENT_HEADER = ["Date", "Tool", "Language", "Task", "Type", "Attempt", "Correct", "Option", "Variant", "Task text"];
var KINDS = { number: 1, choice: 1, state: 1, explain: 1, predict: 1 };

/* ---------- Receiving events ---------- */

function doPost(e) {
  var ev;
  try { ev = JSON.parse(e.postData.contents); } catch (err) { return reply_("bad"); }
  var row = eventRow_(ev, Utilities.formatDate(new Date(), TZ, "yyyy-MM-dd"));
  if (!row) return reply_("bad");
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try { book_().getSheetByName("Events").appendRow(row); } finally { lock.releaseLock(); }
  return reply_("ok");
}

function doGet() { return reply_("Task statistics endpoint. It accepts POST requests only."); }

function reply_(s) { return ContentService.createTextOutput(s).setMimeType(ContentService.MimeType.TEXT); }

// Checks one event and turns it into a row; returns null for anything malformed.
function eventRow_(ev, date) {
  if (!ev || typeof ev !== "object") return null;
  var id = /^[a-z0-9][a-z0-9-]{0,39}$/;
  if (!id.test(String(ev.tool)) || !id.test(String(ev.task))) return null;
  if (ev.lang !== "de" && ev.lang !== "en") return null;
  if (!KINDS[ev.kind]) return null;
  var att = Number(ev.attempt);
  if (!(att >= 1 && att <= 99 && Math.floor(att) === att)) return null;
  var ok = ev.ok === true ? 1 : ev.ok === false ? 0 : "";
  if (ev.kind !== "explain" && ok === "") return null;
  var opt = ev.option == null ? "" : String(ev.option);
  if (!/^[A-Za-z0-9_'-]{0,30}$/.test(opt)) return null;
  var variant = ev.variant === "new" ? "new" : "v0";
  var label = String(ev.label == null ? "" : ev.label).replace(/\s+/g, " ").trim().slice(0, 120);
  if (/^[=+\-@]/.test(label)) label = "'" + label;  // keep the sheet from reading text as a formula
  return [date, ev.tool, ev.lang, ev.task, ev.kind, att, ok, opt, variant, label];
}

/* ---------- Summary ---------- */

var SUMMARY_HEADER = ["Tool", "Task", "Type", "Task text",
  "Started", "Answers checked", "Correct, all answers", "Correct on first try", "Mean attempts to success",
  "Not solved in that visit", "Most chosen wrong option", "Share of wrong answers",
  "Model answer shown", "Predictions", "Predictions on target"];

// rows: event rows as written by eventRow_; from, to: "yyyy-MM-dd" or "" for no limit.
// Returns the summary table, hardest tasks (lowest first-try share) first.
function summarize(rows, from, to) {
  var g = {}, order = [];
  rows.forEach(function (r) {
    var date = String(r[0]).slice(0, 10);
    if ((from && date < from) || (to && date > to)) return;
    var key = r[1] + "|" + r[3];
    if (!g[key]) { g[key] = { tool: r[1], task: r[3], kinds: {}, labels: {}, started: 0, checked: 0, correct: 0, first: 0, sumAtt: 0, wrong: 0, opts: {}, shown: 0, pn: 0, pok: 0 }; order.push(key); }
    var s = g[key], kind = r[4], att = Number(r[5]), ok = r[6] === 1 || r[6] === "1" || r[6] === true;
    s.kinds[kind] = true;
    if (r[9]) s.labels[r[9]] = (s.labels[r[9]] || 0) + 1;
    if (kind === "explain") { s.shown++; return; }
    if (kind === "predict") { s.pn++; if (ok) s.pok++; return; }
    s.checked++;
    if (att === 1) s.started++;
    if (ok) { s.correct++; s.sumAtt += att; if (att === 1) s.first++; }
    else { s.wrong++; if (r[7]) s.opts[r[7]] = (s.opts[r[7]] || 0) + 1; }
  });
  var out = order.map(function (k) {
    var s = g[k], top = "", topN = 0;
    Object.keys(s.opts).forEach(function (o) { if (s.opts[o] > topN) { top = o; topN = s.opts[o]; } });
    var label = "", ln = 0;
    Object.keys(s.labels).forEach(function (l) { if (s.labels[l] > ln) { label = l; ln = s.labels[l]; } });
    var frac = function (a, b) { return b > 0 ? a / b : ""; };
    return [s.tool, s.task, Object.keys(s.kinds).join(", "), label,
      s.started, s.checked, frac(s.correct, s.checked), frac(s.first, s.started), frac(s.sumAtt, s.correct),
      s.started > 0 ? Math.max(0, s.started - s.correct) / s.started : "",
      top, topN && s.wrong ? topN / s.wrong : "",
      s.shown, s.pn, frac(s.pok, s.pn)];
  });
  out.sort(function (a, b) {
    var x = a[7] === "" ? 2 : a[7], y = b[7] === "" ? 2 : b[7];
    return x - y || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0) || (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0);
  });
  return [SUMMARY_HEADER].concat(out);
}

function buildSummary() {
  var ss = book_(), ev = ss.getSheetByName("Events"), set = ss.getSheetByName("Settings");
  var n = ev.getLastRow(), rows = n > 1 ? ev.getRange(2, 1, n - 1, EVENT_HEADER.length).getValues() : [];
  rows.forEach(function (r) { if (r[0] instanceof Date) r[0] = Utilities.formatDate(r[0], TZ, "yyyy-MM-dd"); });
  var day = function (v) { return v instanceof Date ? Utilities.formatDate(v, TZ, "yyyy-MM-dd") : String(v || "").trim(); };
  var table = summarize(rows, day(set.getRange("B1").getValue()), day(set.getRange("B2").getValue()));
  var sh = ss.getSheetByName("Summary");
  sh.clearContents();
  sh.getRange(1, 1, table.length, table[0].length).setValues(table);
  sh.getRange(1, 1, 1, table[0].length).setFontWeight("bold").setWrap(true);
  sh.setFrozenRows(1);
  if (table.length > 1) {
    var m = table.length - 1;
    [7, 8, 10, 12, 15].forEach(function (c) { sh.getRange(2, c, m, 1).setNumberFormat("0%"); });
    sh.getRange(2, 9, m, 1).setNumberFormat("0.0");
  }
  set.getRange("A4").setValue("Summary updated");
  set.getRange("B4").setValue(Utilities.formatDate(new Date(), TZ, "yyyy-MM-dd HH:mm"));
}

/* ---------- Setup ---------- */

function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  PropertiesService.getScriptProperties().setProperty("SHEET_ID", ss.getId());
  var ev = ss.getSheetByName("Events") || ss.insertSheet("Events");
  if (ev.getLastRow() === 0) { ev.appendRow(EVENT_HEADER); ev.setFrozenRows(1); }
  if (!ss.getSheetByName("Summary")) ss.insertSheet("Summary");
  var set = ss.getSheetByName("Settings") || ss.insertSheet("Settings");
  if (set.getLastRow() === 0) {
    set.getRange("A1:A2").setValues([["From (yyyy-mm-dd, empty = all)"], ["To (yyyy-mm-dd, empty = all)"]]);
  }
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === "buildSummary") ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger("buildSummary").timeBased().everyHours(1).create();
  buildSummary();
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Task statistics").addItem("Update summary", "buildSummary").addToUi();
}

function book_() { return SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty("SHEET_ID")); }
