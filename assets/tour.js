/* Guided tour of the whole site. Loaded by the four main pages.
   - A "Tour" button is added to the navigation, next to Settings, and can be used at any time.
   - New visitors are offered the tour once. Progress while touring lives in sessionStorage only.
   - Each step is one entry in STEPS: the page it belongs to, the element to highlight (a CSS selector,
     or none for a centred card), a title and some text. Steps whose element is missing are skipped. */
(function () {
  "use strict";
  var PAGES = ["index.html", "crafting.html", "farming.html", "loadouts.html", "prices.html", "market.html"];
  var NAMES = { "index.html": "Home", "crafting.html": "Crafting", "farming.html": "Farming", "loadouts.html": "Loadouts", "prices.html": "Prices", "market.html": "Market" };
  var here = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  if (PAGES.indexOf(here) < 0) return;

  var STEPS = [
    { p: "index.html", t: "Welcome to KCD Tools", x: "A quick tour of the whole site, about two minutes. It visits each page in turn. You can leave at any time with Esc or Skip, and start it again from the Tour button at the top right." },
    { p: "index.html", s: "#hf", t: "Find any piece", x: "Type part of a name, such as cuirass or ale, and pick a result to open it in Crafting with its cost and profit." },
    { p: "index.html", s: "nav.site .srch", t: "Search from anywhere", x: "Press Ctrl K (⌘K on a Mac), or tap the magnifying glass, on any page to find a piece, a material or a page and jump straight to it." },
    { p: "index.html", s: ".tools", t: "Five tools", x: "Crafting works out what things cost to make and what to sell them for. Farming ranks crops by how much they earn. Loadouts builds full sets of armour and a weapon and prices them. Prices is where you set what materials cost you, and Market reports on the auction houses each week. Some show a short summary of your numbers once you have used them." },
    { p: "index.html", s: "#menu > summary", t: "Settings and backup", x: "Switch between light and dark here, and make a backup file of everything you have entered. You can restore it later or on another device. Everything is kept in this browser only, nothing is sent anywhere." },

    { p: "crafting.html", s: "#fsum", t: "Crafting: choose what to show", x: "Tap this bar to pick a craft, a type and a level, then tap Show pieces." },
    { p: "crafting.html", s: "#tabs", t: "Crafting: pick a craft", x: "Smithing, Armouring, Tailoring and the rest. The number is how many pieces each has. The star tab collects your favourites." },
    { p: "crafting.html", s: "#lvs", t: "Filter by level", x: "Show just one crafting level, or All." },
    { p: "crafting.html", s: "#cats", t: "Filter by type", x: "Each craft splits into types that suit it, such as Swords and Helmets, or Furniture and Lighting.", tryit: "Try it: tap one of the types.", ev: "click" },
    { p: "crafting.html", s: "#q", t: "Search every craft", x: "Type two or more letters to search all crafts at once. Press / anywhere on the page to jump to this box.", tryit: "Try it: type “sword”.", ev: "input" },
    { p: "crafting.html", s: "#pline", t: "Prices", x: "Costs use the material prices from the Prices page: your own, with market averages filling the gaps. This line shows how many of each, with a link to change them." },
    { p: "crafting.html", s: "#ban", t: "Why costs show dashes", x: "Until you enter at least one price, Sell at and Profit show a dash and Total cost is only the bench fee, so nothing looks like a real result." },
    { p: "crafting.html", s: "#mk", t: "Markup", x: "Sell at is the cost plus this percentage, rounded up to a whole groschen." },
    { p: "crafting.html", s: "#th", t: "Reading the table", x: "Bench fee and Total cost are per piece. Click a column heading to sort by it. The headings stay at the top as you scroll." },
    { p: "crafting.html", s: "#rows tr.r", t: "Pieces", x: "Click a piece to open its details: what it is made of, what you really buy, and how those prices have moved at the auction house. Use the star to keep a piece in your favourites, and the − and + buttons to add it to an order." },
    { p: "crafting.html", s: "#ordc", t: "Order and shopping list", x: "Everything you order is combined here into a list of materials to buy, with the total cost. While you have an order, a bar along the bottom of the screen keeps the total in view and can copy a link that opens the same order for someone else." },
    { p: "crafting.html", s: "section > .card:last-child", t: "Custom recipes", x: "Missing something, or want to try a house recipe? Add your own piece here and it joins the table." },

    { p: "farming.html", s: "main .card", t: "Farming: your setup", x: "Set your trade level, whether strips are weeded and watered, how many strips you have and the time window you care about. The quick setup buttons fill these in for common cases." },
    { p: "farming.html", s: "#stats", t: "The best choices", x: "The headline results: best value per hour, per harvest and within your time window, and which crop is fastest." },
    { p: "farming.html", s: "table.ft", t: "Every crop", x: "All crops side by side. Click a heading to sort. Worth per load comes from the Prices page, so a price you set there or here is used everywhere." },

    { p: "loadouts.html", s: "main .card", t: "Loadouts: start one", x: "Choose a crafting level and add a loadout. You can keep several and compare them." },
    { p: "loadouts.html", s: "#fq", t: "Find a piece", x: "Search for any armour or weapon and put it straight into one of your loadouts. Press / to jump here." },
    { p: "loadouts.html", s: "#los .card table", t: "Pick a piece for each slot", x: "Head, body, hands, legs and weapon. Each slot lists what you can craft at your level, and the cost appears on the right." },
    { p: "loadouts.html", s: "#los .card .btns", t: "Fill buttons", x: "Fill every slot with the best pieces for your level, the priciest or the cheapest, then change anything you like." },
    { p: "loadouts.html", s: "#los .card .btns + .btns", t: "Share a loadout", x: "Copy it as text, with or without the materials, copy a link that opens the same loadout, or save it as a picture for a chat." },
    { p: "loadouts.html", s: "#cmpd", t: "Compare side by side", x: "Open this to see all your loadouts in one table and which costs most." },
    { p: "prices.html", s: "#prail", t: "Prices: one place for every price", x: "Every material the calculators use, in groups. Pick a group, or show only the prices you set, the ones still missing, or what your current order needs." },
    { p: "prices.html", s: "#pt", t: "Your price, or the market’s", x: "Type what you pay in Your price. Leave it empty and the market average is used instead. Calculators use shows which one applies, and Used in shows how many pieces need it. Press Enter to move to the next box." },
    { p: "prices.html", s: ".ptools .acts", t: "Sets and sharing", x: "Save your prices as a named set, for a town perhaps, copy them to share in a chat, or clear them. Each change can be undone straight away." },
    { p: "market.html", s: "#summary", t: "Market: today and each week", x: "Prices are updated every morning. Today shows the last 7 days of sales compared with the latest weekly report, and the earlier weekly reports are in the left column. Each report shows how much sold, the biggest risers and fallers, and a few plain-English observations about what is going on." },
    { p: "market.html", s: "#quick", t: "Bargains and shortages", x: "Goods listed well under their usual price, and goods that are close to selling out. Handy before you go shopping." },
    { p: "market.html", s: "#explore", t: "Every good on the market", x: "Search or filter the whole market. Click any good to see its price over the weeks and what is happening to it." },
    { p: "prices.html", t: "That is the tour", x: "You can replay it whenever you like from the Tour button, or from Settings on a phone. Happy crafting!", last: true }
  ];

  var SEEN = "kcd-tour-seen", POS = "kcd-tour";
  var idx = -1, active = false, hl, blockers = [], card, raf = 0, curEl = null, off = null;

  var css = document.createElement("style");
  css.textContent =
    ".tour-hl{position:fixed;z-index:1000;pointer-events:none;border-radius:10px;box-shadow:0 0 0 9999px rgba(20,12,4,.62),0 0 0 3px var(--ac)}" +
    ".tour-bk{position:fixed;z-index:1000;background:transparent}" +
    ".tour-card{position:fixed;z-index:1002;width:min(360px,calc(100vw - 24px));box-sizing:border-box;background:var(--card);color:var(--tx);border:1px solid var(--bd);border-radius:12px;padding:16px 18px;box-shadow:var(--shadow);font-size:.95rem;line-height:1.5}" +
    ".tour-card h2{margin:0 0 6px;font-size:1.25rem;color:var(--tx)}" +
    ".tour-card p{margin:0 0 8px}.tour-card .try{color:var(--ac);font-weight:500}" +
    ".tour-card .row{display:flex;align-items:center;gap:8px;margin-top:10px;flex-wrap:wrap}.tour-card .row .grow{flex:1}" +
    ".tour-card .cnt{font-size:.8rem;color:var(--mut)}.tour-card button{font:inherit;padding:5px 12px;border:1px solid var(--bd);border-radius:8px;background:var(--card);color:var(--tx);cursor:pointer}" +
    ".tour-card button:hover{background:var(--card2)}" +
    ".tour-card button.pri{background:var(--ac);color:var(--on);border-color:var(--ac);font-weight:600}.tour-card button.pri:hover{background:var(--ac2);border-color:var(--ac2)}" +
    ".tour-card button.lnk{border:0;background:none;padding:5px 4px;text-decoration:underline;color:var(--mut)}" +
    ".tour-card .bar{height:4px;background:var(--bd);border-radius:2px;margin:10px 0 0;overflow:hidden}.tour-card .bar i{display:block;height:100%;background:var(--ac)}" +
    ".tour-offer{right:14px;bottom:14px;left:auto}" +
    "@media (max-width:600px){.tour-card.dock{left:8px!important;right:8px;bottom:8px;top:auto!important;width:auto}.tour-offer{left:8px;right:8px;width:auto}}";
  document.head.appendChild(css);

  function el(tag, attrs, html) { var e = document.createElement(tag); for (var k in attrs || {}) e.setAttribute(k, attrs[k]); if (html != null) e.innerHTML = html; return e; }
  function safe(fn) { try { return fn() } catch (e) { return null } }
  function visible(e) { if (!e) return false; var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }

  // ---------- navigation button ----------
  function addButton() {
    var nav = document.querySelector("nav.site"), menu = nav && nav.querySelector("details.menu");
    if (!nav) return;
    var pop = nav.querySelector(".pop");   // on phones the Tour button is hidden and this menu entry is used instead
    if (pop && !pop.querySelector(".tourpop")) { var tp = el("button", { type: "button", class: "tourpop" }, "Take the tour"); tp.onclick = function () { var m = nav.querySelector("details.menu"); if (m) m.open = false; start(0); }; var cp = pop.querySelector(".clpop"); pop.insertBefore(tp, cp ? cp.nextSibling : pop.firstChild); }
    var had = nav.querySelector(".tourbtn"); if (had) { had.onclick = function () { start(0); }; return; }   // the button is normally already in the page
    var b = el("button", { type: "button", class: "tourbtn", title: "Take a guided tour of the site", "aria-label": "Take the guided tour" },
      '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9.6 9.3a2.5 2.5 0 1 1 3.6 2.2c-.8.4-1.2.9-1.2 1.7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="16.6" r="1.1" fill="currentColor"/></svg><span class="tl">Tour</span>');
    b.onclick = function () { start(0); };
    nav.insertBefore(b, menu || null);
  }

  // ---------- running a tour ----------
  function pageOf(i) { return STEPS[i].p; }
  function start(i) {
    safe(function () { localStorage.setItem(SEEN, "1") });
    closeOffer();
    if (pageOf(i) !== here) { safe(function () { sessionStorage.setItem(POS, String(i)) }); location.href = pageOf(i); return; }
    begin(i);
  }
  function begin(i) {
    stopListening();
    if (!active) {
      active = true;
      hl = el("div", { class: "tour-hl", "aria-hidden": "true" });
      document.body.appendChild(hl);
      for (var k = 0; k < 4; k++) { var b = el("div", { class: "tour-bk", "aria-hidden": "true" }); document.body.appendChild(b); blockers.push(b); }
      card = el("div", { class: "tour-card", role: "dialog", "aria-modal": "false", "aria-label": "Site tour" });
      document.body.appendChild(card);
      addEventListener("keydown", keys, true);
      addEventListener("resize", place);
      addEventListener("scroll", place, true);
    }
    show(i, 1);
  }
  function show(i, dir) {
    // find the next step that belongs to this page and whose element exists
    while (i >= 0 && i < STEPS.length) {
      var s = STEPS[i];
      if (s.p !== here) { // the next step is on another page: go there
        safe(function () { sessionStorage.setItem(POS, String(i)) });
        end(true); location.href = s.p; return;
      }
      if (!s.s) break;
      var t = document.querySelector(s.s);
      if (s.open && t && t.tagName === "DETAILS") t.open = true;
      if (visible(t)) break;
      i += dir;
    }
    if (i < 0) i = 0;
    if (i >= STEPS.length) { end(); return; }
    idx = i; var st = STEPS[i];
    safe(function () { sessionStorage.setItem(POS, String(i)) });
    curEl = st.s ? document.querySelector(st.s) : null;
    if (curEl && st.s) safe(function () { var tall = curEl.getBoundingClientRect().height > innerHeight * 0.4; curEl.scrollIntoView({ block: innerWidth <= 600 && tall ? "start" : "center", behavior: "auto" }) });
    stopListening();
    var total = STEPS.length, last = i === total - 1;
    card.innerHTML = "<h2>" + st.t + "</h2><p>" + st.x + "</p>" + (st.tryit ? '<p class="try">' + st.tryit + "</p>" : "") +
      '<div class="bar"><i style="width:' + Math.round((i + 1) / total * 100) + '%"></i></div>' +
      '<div class="row"><span class="cnt" aria-live="polite">' + NAMES[st.p] + " · " + (i + 1) + " of " + total + '</span><span class="grow"></span>' +
      (i > 0 ? '<button type="button" data-a="back">Back</button>' : "") +
      '<button type="button" class="pri" data-a="next">' + (last ? "Finish" : i === 0 ? "Start" : "Next") + "</button></div>" +
      (last ? "" : '<div class="row" style="margin-top:4px"><button type="button" class="lnk" data-a="skip">Skip the tour</button></div>');
    card.onclick = function (e) { var b = e.target.closest("button"); if (!b) return; var a = b.getAttribute("data-a"); if (a === "next") (last ? end() : show(idx + 1, 1)); else if (a === "back") show(idx - 1, -1); else if (a === "skip") end(); };
    if (st.ev && curEl) { var h = function () { setTimeout(function () { if (active && STEPS[idx] === st) show(idx + 1, 1); }, 700); }; curEl.addEventListener(st.ev, h, { once: true, capture: true }); off = function () { curEl.removeEventListener(st.ev, h, true); }; }
    place();
    var nb = card.querySelector('[data-a="next"]'); if (nb) nb.focus({ preventScroll: true });
    setTimeout(place, 120);
  }
  function stopListening() { if (off) { off(); off = null; } }
  function place() {
    if (!active) return;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(function () {
      if (!active) return;
      var vw = innerWidth, vh = innerHeight, st = STEPS[idx], m = 6;
      var r = curEl && visible(curEl) ? curEl.getBoundingClientRect() : null;
      var narrow = vw <= 600;
      card.classList.toggle("dock", narrow);
      if (!r) {
        hl.style.cssText = "left:" + vw / 2 + "px;top:" + vh / 2 + "px;width:0;height:0";
        setBlock({ left: 0, top: 0, right: vw, bottom: vh });
        if (!narrow) { card.style.left = Math.max(8, (vw - card.offsetWidth) / 2) + "px"; card.style.top = Math.max(8, (vh - card.offsetHeight) / 2) + "px"; }
        else { card.style.top = "auto"; }
        return;
      }
      var L = Math.max(0, r.left - m), T = Math.max(0, r.top - m), R = Math.min(vw, r.right + m), B = Math.min(vh, r.bottom + m);
      hl.style.cssText = "left:" + L + "px;top:" + T + "px;width:" + (R - L) + "px;height:" + (B - T) + "px";
      setBlock({ left: L, top: T, right: R, bottom: B });
      if (narrow) { card.style.top = "auto"; return; }
      var cw = card.offsetWidth, ch = card.offsetHeight, x = Math.min(Math.max(8, L), vw - cw - 8), y;
      if (B + ch + 12 < vh) y = B + 12;           // below
      else if (T - ch - 12 > 0) y = T - ch - 12;   // above
      else { y = Math.max(8, vh - ch - 12); x = L + (R - L) / 2 > vw / 2 ? 12 : vw - cw - 12; } // large element: dock at a side
      card.style.left = x + "px"; card.style.top = y + "px";
    });
  }
  function setBlock(b) {
    var vw = innerWidth, vh = innerHeight, rects = [
      [0, 0, vw, b.top], [0, b.bottom, vw, vh - b.bottom], [0, b.top, b.left, b.bottom - b.top], [b.right, b.top, vw - b.right, b.bottom - b.top]];
    blockers.forEach(function (d, i) { var r = rects[i]; d.style.cssText = "left:" + r[0] + "px;top:" + r[1] + "px;width:" + Math.max(0, r[2]) + "px;height:" + Math.max(0, r[3]) + "px"; });
  }
  function keys(e) {
    if (!active) return;
    var tag = (e.target && e.target.tagName) || "";
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); end(); }
    else if (!/INPUT|TEXTAREA|SELECT/.test(tag) && (e.key === "ArrowRight")) { e.preventDefault(); show(idx + 1, 1); }
    else if (!/INPUT|TEXTAREA|SELECT/.test(tag) && e.key === "ArrowLeft") { e.preventDefault(); show(idx - 1, -1); }
  }
  function end(moving) {
    stopListening();
    if (!moving) safe(function () { sessionStorage.removeItem(POS) });
    active = false; cancelAnimationFrame(raf);
    [hl, card].concat(blockers).forEach(function (n) { if (n && n.parentNode) n.parentNode.removeChild(n); });
    blockers = []; hl = card = null;
    removeEventListener("keydown", keys, true); removeEventListener("resize", place); removeEventListener("scroll", place, true);
    var b = document.querySelector(".tourbtn"); if (b && !moving) b.focus({ preventScroll: true });
  }

  // ---------- first-visit offer ----------
  var offer = null;
  function closeOffer() { if (offer && offer.parentNode) offer.parentNode.removeChild(offer); offer = null; }
  function showOffer() {
    offer = el("div", { class: "tour-card tour-offer", role: "dialog", "aria-label": "Take the tour?" },
      "<h2>New here?</h2><p>Take a two-minute tour of every page and what each feature does. You can start it again any time from the Tour button at the top right.</p>" +
      '<div class="row"><span class="grow"></span><button type="button" data-a="no">No thanks</button><button type="button" class="pri" data-a="go">Start the tour</button></div>');
    offer.onclick = function (e) { var b = e.target.closest("button"); if (!b) return; safe(function () { localStorage.setItem(SEEN, "1") }); if (b.getAttribute("data-a") === "go") start(0); else closeOffer(); };
    document.body.appendChild(offer);
  }

  // ---------- boot ----------
  function boot() {
    addButton();
    var pos = safe(function () { return sessionStorage.getItem(POS) });
    if (pos != null && pos !== "") {
      var i = parseInt(pos, 10);
      if (i >= 0 && i < STEPS.length && STEPS[i].p === here) { setTimeout(function () { begin(i); }, 350); return; }
      safe(function () { sessionStorage.removeItem(POS) });
    }
    if (!safe(function () { return localStorage.getItem(SEEN) }) && !/[?&]notour\b/.test(location.search)) setTimeout(showOffer, 900);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
