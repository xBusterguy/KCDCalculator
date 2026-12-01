#!/usr/bin/env node
// Adds one week of auction house prices to the site.
//
//   node scripts/add-market-week.js <realm.json | pasted-table.txt> <YYYY-MM-DD>
//
// The input is either
//   - realm.json: the server's realm data, https://account.kcdroleplay.com/api/ucp/realm?world=voice&land=kutnohorsko
//     (only auction.items is used: low = cheapest now, avg = 7-day average, sold, qty = on sale,
//     at = houses, order = wanted at, instant = instant sale), or
//   - the "Prices" table copied from the Auction houses page of the KCDRoleplay account site
//     (tab separated: Good, Cheapest now, Sold 7 days, On sale, Wanted at, Instant sale).
// The daily GitHub job (.github/workflows/market-sync.yml) downloads realm.json and runs this with --daily.
//
// Options:
//   --daily        refresh the suggested prices every time, but only add a week to the history when
//                  the date is 7 or more days after the latest week there (the Market page compares
//                  whole weeks, so the history stays one entry per week)
//   --prices-only  refresh the suggested prices and leave the history alone
// It does three things:
//   0. keeps the day's whole table in assets/market-days.js (the last 28 days; the Market page's
//      "Today" view and daily lines read it). Running it again for the same date replaces that day.
//   1. stores the whole week in assets/market-history.js (the Market page's data). Running it
//      again for the same date replaces that week.
//   2. refreshes the suggested prices in assets/market.js from that week's 7-day averages, for the
//      materials already listed there (and adds raw materials that now have sales), but only when
//      the date is the newest one.
// Then it prints what changed so the numbers can be checked before committing.
"use strict";
const fs = require("fs"), path = require("path"), root = path.join(__dirname, "..");
const ARGS = process.argv.slice(2), FLAGS = new Set(ARGS.filter(a => a.startsWith("--"))), [file, date] = ARGS.filter(a => !a.startsWith("--"));
if (!file || !/^\d{4}-\d{2}-\d{2}$/.test(date || "")) {
  console.error("Usage: node scripts/add-market-week.js <realm.json | pasted-table.txt> <YYYY-MM-DD> [--daily | --prices-only]");
  process.exit(1);
}
const HIST = path.join(root, "assets/market-history.js"), MKT = path.join(root, "assets/market.js"), DAYS = path.join(root, "assets/market-days.js"), KEEP_DAYS = 28;
const readObj = (f, name) => { const s = fs.readFileSync(f, "utf8"), i = s.indexOf("const " + name + "="), j = s.lastIndexOf(";"); return { head: s.slice(0, i), obj: JSON.parse(s.slice(i + name.length + 7, j)) }; };

const H = readObj(HIST, "MARKET_HISTORY"), hist = H.obj;
const num = x => { x = String(x || "").replace(/gr\.?/g, "").replace(/,/g, "").trim(); if (!x || x === "-") return null; const v = parseFloat(x); return isNaN(v) ? null : v; };
const g = {}; let n = 0;
// the same good can appear under two names (for example a German one): keep the busier row
const put = (name0, row) => { const name = hist.alias[name0] || name0; if (!g[name] || (g[name][2] || 0) < row[2]) g[name] = row; n++; };
const text = fs.readFileSync(file, "utf8");
if (/^\s*\{/.test(text)) {
  // realm.json from the server
  let d; try { d = JSON.parse(text); } catch (e) { console.error("The file starts like JSON but could not be read: " + e.message); process.exit(1); }
  const items = d && d.auction && d.auction.items;
  if (!Array.isArray(items)) { console.error("No auction.items in this file. Is it the realm data from /api/ucp/realm?"); process.exit(1); }
  if (d.landName && hist.land && d.landName !== hist.land) { console.error(`This is ${d.landName}, but the site's history is for ${hist.land}. Use land=kutnohorsko.`); process.exit(1); }
  const v = x => (typeof x === "number" && isFinite(x) ? x : null);
  for (const it of items) {
    if (!it || typeof it.name !== "string" || !it.name.trim()) continue;
    // an instant sale of 0 means "none offered" (the page shows "-")
    put(it.name.trim(), [v(it.low), v(it.avg), v(it.sold) || 0, v(it.qty) || 0, v(it.at) || 0, v(it.order), v(it.instant) || null]);
  }
} else for (const line of text.split(/\r?\n/)) {
  const c = line.split("\t").map(s => s.trim());
  if (c.length < 6 || /^good$/i.test(c[0]) || !c[0]) continue;
  const name = c[0];
  const [avg, sold] = c[2] === "-" ? [null, 0] : c[2].split("·").map(num);
  const [onSale, houses] = c[3] === "-" ? [0, 0] : [num(c[3].split("·")[0]), num((c[3].split("·")[1] || "").replace(/houses?/, ""))];
  put(name, [num(c[1]), avg, sold || 0, onSale || 0, houses || 0, num(c[4]), num(c[5])]);
}
if (!n) { console.error("No rows found. Use realm.json, or copy the whole Prices table from the Auction houses page into the file."); process.exit(1); }
// a safety net for the automatic job: refuse a week that looks broken rather than publish it
const traded = Object.values(g).filter(r => r[1] != null && r[2] > 0).length;
if (Object.keys(g).length < 60 || traded < 30) { console.error(`Only ${Object.keys(g).length} goods (${traded} with sales) in this data, which looks wrong. Nothing was changed.`); process.exit(3); }

// the day's snapshot, for the Market page's "Today" view (a rolling window of the last KEEP_DAYS days)
{
  const D = fs.existsSync(DAYS) ? readObj(DAYS, "MARKET_DAYS") : { head: "// Daily snapshots of the auction house table, newest last: the last " + KEEP_DAYS + " days only.\n// Written by scripts/add-market-week.js. Rows are [cheapest, average, sold, on sale, houses, wanted at, instant sale]\n// for the newest day, and [cheapest, average, sold, on sale] for the days before it.\n// The weekly history (one entry per week) is in market-history.js.\n", obj: { land: hist.land, days: [] } };
  const days = D.obj.days.filter(x => x.date !== date).concat([{ date, g }]).sort((a, b) => a.date.localeCompare(b.date)).slice(-KEEP_DAYS);
  if (days.some(x => x.date === date)) {
    // only the newest day needs every column; older days keep [cheapest, average, sold, on sale] for the daily lines
    days.forEach((x, k) => { if (k < days.length - 1) for (const n in x.g) x.g[n] = x.g[n].slice(0, 4); });
    D.obj.days = days;
    fs.writeFileSync(DAYS, D.head + "const MARKET_DAYS=" + JSON.stringify(D.obj) + ";\n");
    console.log(`Kept ${date} as a daily snapshot (${days.length} day${days.length === 1 ? "" : "s"} in assets/market-days.js).`);
  }
}
const last = hist.weeks.length ? hist.weeks[hist.weeks.length - 1].date : null;
const days = last ? Math.round((Date.parse(date) - Date.parse(last)) / 864e5) : Infinity;
if (FLAGS.has("--daily") && days < 0) { console.log(`The history already has a later week (${last}), so nothing was changed.`); process.exit(0); }
const pricesOnly = FLAGS.has("--prices-only") || (FLAGS.has("--daily") && days < 7);
if (pricesOnly) {
  console.log(`Prices only: the latest week in the history is ${last}${FLAGS.has("--daily") ? `, ${days} day${days === 1 ? "" : "s"} ago; the next week is added from ${new Date(Date.parse(last) + 7 * 864e5).toISOString().slice(0, 10)}` : ""}.`);
  if (days < 0) { console.log("This date is older than the latest week, so assets/market.js was left alone."); process.exit(0); }
} else {
  hist.weeks = hist.weeks.filter(w => w.date !== date).concat([{ date, g }]).sort((a, b) => a.date.localeCompare(b.date));
  fs.writeFileSync(HIST, H.head + "const MARKET_HISTORY=" + JSON.stringify(hist) + ";\n");
  console.log(`Stored ${Object.keys(g).length} goods for ${date} (${hist.weeks.length} weeks in the history).`);
}

// Refresh suggested prices from the newest week
if (!pricesOnly && hist.weeks[hist.weeks.length - 1].date !== date) { console.log("Not the newest week, so assets/market.js was left alone."); process.exit(0); }
const ctx = {}; new Function("ctx", fs.readFileSync(path.join(root, "assets/recipes.js"), "utf8") + ";ctx.RAW=RAW;ctx.INT=INT")(ctx);
const byName = {}; for (const k in ctx.RAW) byName[ctx.RAW[k].toLowerCase()] = k;
for (const k in ctx.INT) byName[ctx.INT[k][0].toLowerCase()] = byName[ctx.INT[k][0].toLowerCase()] || k;
const idOf = nm => hist.ids[nm] || ((nm === nm.toLowerCase() || !g[nm.toLowerCase()]) ? byName[nm.toLowerCase()] : null);
const fromWeek = {}; for (const nm in g) { const id = idOf(nm); if (id && g[nm][1] != null) fromWeek[id] = g[nm][1]; }
// In game, missing wool is taken as hides one for one, so wool is never worth more than hides.
// Its auction average is thin and swings (58 gr. on 30 Nov against hides at 11), so use the hides price.
if (fromWeek.wool != null && fromWeek.H != null && fromWeek.wool > fromWeek.H) { console.log(`Wool sold for ${fromWeek.wool} on average; using the hides price, ${fromWeek.H}.`); fromWeek.wool = fromWeek.H; }
const ms = fs.readFileSync(MKT, "utf8"), i = ms.indexOf("const MARKET=");
const old = {}; new Function("o", ms.slice(i) + ";o.M=MARKET")(old);
const p = {}, changes = [], missing = [], added = [];
for (const id of Object.keys(old.M.p)) {
  if (fromWeek[id] != null) { p[id] = fromWeek[id]; if (fromWeek[id] !== old.M.p[id]) changes.push(`${id}: ${old.M.p[id]} → ${fromWeek[id]}`); }
  else { p[id] = old.M.p[id]; missing.push(id); }
}
// raw materials the recipes use that the market now sells (parts made at a bench are left to the calculators)
for (const id of Object.keys(ctx.RAW)) if (p[id] == null && fromWeek[id] != null) { p[id] = fromWeek[id]; added.push(`${id} (${ctx.RAW[id]}): ${fromWeek[id]}`); }
const body = "const MARKET={date:" + JSON.stringify(date) + ",src:" + JSON.stringify(old.M.src) + ",p:{\n" +
  Object.entries(p).map(([k, v]) => (/^[A-Za-z_]\w*$/.test(k) ? k : JSON.stringify(k)) + ":" + v).join(",").replace(/(.{1,110}(,|$))/g, "$1\n").trim() + "}};\n";
fs.writeFileSync(MKT, ms.slice(0, i) + body);
console.log(`Suggested prices: ${changes.length} changed${changes.length ? ":\n  " + changes.join("\n  ") : "."}`);
if (added.length) console.log("New suggested prices:\n  " + added.join("\n  "));
if (missing.length) console.log("Kept last week's price (no sales listed this week): " + missing.join(", "));
