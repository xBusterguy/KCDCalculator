/* Quick search: Ctrl K (⌘K on a Mac), "/" on pages without their own search box, or the search button in the top bar.
   Finds any page, crafted piece or material and jumps to it. Pieces open on Crafting with their detail panel;
   materials open on the Prices page. Recent picks are remembered in "kcd-recent". */
(function () {
  "use strict";
  var d = document, wrap, inp, list, res = [], sel = 0, opener = null, idx = null;
  var PAGES = [["Home", "index.html", "Start page"], ["Crafting", "crafting.html", "Costs, profit and orders"], ["Farming", "farming.html", "Crops and what a load is worth"],
    ["Loadouts", "loadouts.html", "Kits and what they cost"], ["Prices", "prices.html", "Your material prices"], ["Market", "market.html", "Auction house prices and trends"]];
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  function recent() { try { var r = JSON.parse(localStorage.getItem("kcd-recent") || "[]"); return Array.isArray(r) ? r.filter(function (x) { return x && typeof x.n == "string" && typeof x.u == "string" && /^[a-z]+\.html(\?|$)/.test(x.u); }).slice(0, 5) : []; } catch (e) { return []; } }
  function remember(it) { var r = recent().filter(function (x) { return x.u !== it.u; }); r.unshift({ n: it.n, m: it.m, u: it.u, t: it.t }); try { localStorage.setItem("kcd-recent", JSON.stringify(r.slice(0, 5))); } catch (e) {} }
  // recipes.js is on every page but the 404 page; load it there when the search first opens
  function need(cb) { if (typeof DATA !== "undefined") { cb(); return; } var s = d.createElement("script"); s.src = "assets/recipes.js"; s.onload = s.onerror = function () { cb(); }; d.head.appendChild(s); }
  function build() {
    if (idx) return idx;
    idx = PAGES.map(function (p) { return { t: "Pages", n: p[0], m: p[2], u: p[1] }; });
    if (typeof DATA === "undefined") return idx;
    var seen = {};
    DATA.split("\n").concat(typeof CONTRA === "string" ? CONTRA.split("\n") : []).forEach(function (l) {
      var p = l.split("|"); if (p.length < 5) return; var c = CR[p[0]];
      p[2].split(";").forEach(function (n) { var k = c + "|" + n; if (seen[k]) return; seen[k] = 1; idx.push({ t: "Pieces", n: n, m: c + " · level " + p[1], u: "crafting.html?q=" + encodeURIComponent(n) + "&open=1" }); });
    });
    Object.keys(RAW).forEach(function (k) { idx.push({ t: "Materials", n: RAW[k], m: "Set its price", u: "prices.html?q=" + encodeURIComponent(RAW[k]) }); });
    Object.keys(INT).forEach(function (k) { idx.push({ t: "Materials", n: INT[k][0], m: "Part · set its price", u: "prices.html?q=" + encodeURIComponent(INT[k][0]) }); });
    idx.forEach(function (it) { it.l = it.n.toLowerCase(); });
    return idx;
  }
  var CAP = { Pages: 3, Pieces: 8, Materials: 6 };
  function find(q) {
    q = q.trim().toLowerCase();
    if (!q) return recent().map(function (x) { return { t: "Recent", n: x.n, m: x.m || "", u: x.u }; }).concat(build().filter(function (x) { return x.t == "Pages"; }));
    var words = q.split(/\s+/), out = { Pages: [], Pieces: [], Materials: [] };
    build().forEach(function (it) {
      if (!words.every(function (w) { return it.l.indexOf(w) >= 0; })) return;
      var s = it.l === q ? 0 : it.l.indexOf(q) === 0 ? 1 : (" " + it.l).indexOf(" " + words[0]) >= 0 ? 2 : 3;
      out[it.t].push({ it: it, s: s + it.l.length / 1000 });
    });
    // groups keep their usual order, except that a group with an exact or starts-with match moves ahead of one without
    var r = [], G = ["Pages", "Pieces", "Materials"];
    G.forEach(function (g) { out[g].sort(function (a, b) { return a.s - b.s; }); });
    var best = function (g) { return out[g].length ? Math.floor(out[g][0].s) : 9; };
    G.slice().sort(function (a, b) { return Math.min(best(a), 2) - Math.min(best(b), 2) || G.indexOf(a) - G.indexOf(b); })
      .forEach(function (g) { out[g].slice(0, CAP[g]).forEach(function (x) { r.push(x.it); }); });
    return r;
  }
  function draw() {
    res = find(inp.value); sel = Math.min(sel, Math.max(0, res.length - 1));
    if (!res.length) { list.innerHTML = '<li class="qe" role="presentation">Nothing found. Try part of a name, like “sword” or “hides”.</li>'; inp.removeAttribute("aria-activedescendant"); return; }
    var h = "", g = "";
    res.forEach(function (it, i) {
      if (it.t !== g) { g = it.t; h += '<li class="qh" role="presentation">' + esc(g) + "</li>"; }
      h += '<li role="option" id="qso' + i + '" data-i="' + i + '" aria-selected="' + (i === sel) + '"><span>' + esc(it.n) + '</span><span class="qm">' + esc(it.m) + "</span></li>";
    });
    list.innerHTML = h; inp.setAttribute("aria-activedescendant", "qso" + sel);
  }
  function move(n) { if (!res.length) return; sel = (sel + n + res.length) % res.length; [].forEach.call(list.querySelectorAll("[role=option]"), function (o) { o.setAttribute("aria-selected", +o.dataset.i === sel); });
    var o = d.getElementById("qso" + sel); if (o) { o.scrollIntoView({ block: "nearest" }); inp.setAttribute("aria-activedescendant", o.id); } }
  function go(i) { var it = res[i]; if (!it) return; remember(it); close(true); location.href = it.u; }
  function make() {
    wrap = d.createElement("div"); wrap.id = "qs"; wrap.hidden = true; wrap.setAttribute("role", "dialog"); wrap.setAttribute("aria-modal", "true"); wrap.setAttribute("aria-label", "Search");
    wrap.innerHTML = '<div class="qbox"><div class="qin"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>' +
      '<input id="qsi" type="text" role="combobox" aria-expanded="true" aria-controls="qsl" aria-autocomplete="list" autocomplete="off" spellcheck="false" placeholder="Search pieces, materials and pages" aria-label="Search pieces, materials and pages">' +
      '<button type="button" class="qx">Close</button></div><ul id="qsl" role="listbox" aria-label="Results"></ul>' +
      '<div class="qf"><span><kbd>↑</kbd> <kbd>↓</kbd> move</span><span><kbd>Enter</kbd> open</span><span><kbd>Esc</kbd> close</span></div></div>';
    d.body.appendChild(wrap); inp = d.getElementById("qsi"); list = d.getElementById("qsl");
    inp.addEventListener("input", function () { sel = 0; draw(); });
    inp.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); move(1); } else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
      else if (e.key === "Enter") { e.preventDefault(); go(sel); } else if (e.key === "Escape") { e.preventDefault(); close(); }
      else if (e.key === "Tab") e.preventDefault();
    });
    list.addEventListener("click", function (e) { var o = e.target.closest("[role=option]"); if (o) go(+o.dataset.i); });
    list.addEventListener("mousemove", function (e) { var o = e.target.closest("[role=option]"); if (o && +o.dataset.i !== sel) move(+o.dataset.i - sel); });
    wrap.addEventListener("click", function (e) { if (e.target === wrap) close(); });
    wrap.querySelector(".qx").addEventListener("click", function () { close(); });
  }
  function open() {
    if (wrap && !wrap.hidden) return;
    opener = d.activeElement; if (!wrap) make();
    need(function () { wrap.hidden = false; d.documentElement.style.overflow = "hidden"; inp.value = ""; sel = 0; draw(); inp.focus(); });
  }
  function close(leaving) { if (!wrap || wrap.hidden) return; wrap.hidden = true; d.documentElement.style.overflow = ""; if (!leaving && opener && opener.focus) opener.focus(); }
  window.kcdSearch = open;
  d.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("nav.site .srch"); if (b) { e.preventDefault(); open(); } });
  addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && !e.altKey && (e.key === "k" || e.key === "K")) { e.preventDefault(); if (wrap && !wrap.hidden) close(); else open(); return; }
    if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey) { var a = d.activeElement; if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) return; if (!d.querySelector("main input[type=search]")) { e.preventDefault(); open(); } }
  });
})();
