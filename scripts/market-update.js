#!/usr/bin/env node
// The market data store. Each run adds one snapshot of the Kuttenberg auction houses to the archive and
// rebuilds the small files the site reads.
//
//   node scripts/market-update.js <realm.json | pasted-table.txt> [--time 2026-12-04T12:17Z]
//   node scripts/market-update.js --rebuild          rebuild every derived file from the archive
//
// The input is the server's realm data (https://account.kcdroleplay.com/api/ucp/realm?world=voice&land=kutnohorsko,
// only auction.items is read) or the "Prices" table copied from the Auction houses page of the account site.
// --time is when the snapshot was taken (UTC, to the minute); it defaults to now.
//
// Files, all in data/market/ unless noted. Every table file has the same shape:
//   {"v":1,"land":…,"cols":["low","avg","sold","qty","at","order","instant"],"goods":[names…],"snaps":[{"t":…,"v":[row per good]}]}
// where each row is [cheapest now, 7-day average, sold in 7 days, on sale, auction houses, best buy order, instant sale]
// (null when unknown, or the whole row null when the good was not listed), in the order of "goods".
//   YYYY-MM.json      the archive: every snapshot taken that month (UTC). Never deleted.
//   latest.json       the newest snapshot
//   daily-YYYY.json   one snapshot per day of that year: the last one taken that day
//   recent.json       the same, for the last 60 days only: the Market page opens with this small file
//   weekly.json       one snapshot per weekly report (the dates are in index.json "weeks"; a new week
//                     starts on the first snapshot 7 or more days after the previous one)
//   index.json        what exists (months, years, weeks, first and newest time, how many snapshots)
//                     and the name fixes: "alias" (odd names on the auction page), "items" (game item ids
//                     seen since this list was made, and the name each one is kept under) and "ids"
//                     (names that do not match a site material by name alone)
//
// Names: the auction page sometimes shows a good in another player's language ("железная руда" for iron ore).
// Every good in the realm data also has a fixed game id ("good:ore"), so goods are filed under the English
// name for their id (ITEM below, then index.json "items"). Names already in the archive in other languages
// are mapped back by NAMES below, and any archive file that still holds one is rewritten under the English name.
//   assets/market.js        suggested prices for the calculators: the 7-day averages of the newest snapshot
//   assets/market-trend.js  the weekly averages per material for the small trend lines (the last 8 weeks
//                           and the newest snapshot)
"use strict";
const fs = require("fs"), path = require("path"), root = path.join(__dirname, "..");
const DIR = path.join(root, "data/market"), MKT = path.join(root, "assets/market.js"), TREND = path.join(root, "assets/market-trend.js");
const COLS = ["low", "avg", "sold", "qty", "at", "order", "instant"], A = 1;
const ARGS = process.argv.slice(2), FLAGS = new Set(ARGS.filter(a => a.startsWith("--"))), plain = ARGS.filter((a, i) => !a.startsWith("--") && ARGS[i - 1] !== "--time");
const ti = ARGS.indexOf("--time"), TIME = ti >= 0 ? ARGS[ti + 1] : null;
// game item id -> the name the good is kept under (from the realm data of 1 Dec 2026, when all names were English)
const ITEM = {
  "good:charcoal":"charcoal", "good:cobweb":"cobwebs", "good:logs":"logs", "good:feather":"owl feathers",
  "good:resin":"pine resin", "good:coal":"coal", "good:copperore":"copper ore", "good:gold":"gold ore",
  "good:ore":"iron ore", "good:nitre":"saltpetre", "good:silver":"silver ore", "good:sulphur":"sulphur",
  "good:belladonna":"belladonna", "good:chamomile":"chamomile", "good:elderberry":"elderberry leaves",
  "good:ginger":"ginger", "good:madder":"madder", "good:mandrake":"mandrake root", "good:nettle":"nettles",
  "good:sage":"sage", "good:weld":"weld", "good:woad":"woad", "good:carp":"carp", "good:eel":"eel", "good:pike":"pike",
  "good:roach":"roach", "good:antler":"antlers", "good:boarmeat":"boar meat", "good:tusk":"boar tusks",
  "good:hare":"hare", "good:hide":"hides", "good:venison":"venison", "good:pelt":"wolf pelts",
  "good:malt":"barley malt", "good:beeswax":"beeswax", "good:grapes":"grapes", "good:honey":"honey",
  "good:hops":"hops", "good:plums":"plums", "good:barley":"barley", "good:seedbarley":"barley seed",
  "81c21fdc-3d62-4d1f-854f-eb364db1bcff":"Beef", "good:cabbage":"cabbage",
  "8d6964b1-b645-4aa1-adcc-db22646f3722":"Cabbage", "good:seedcabbage":"cabbage seed",
  "b7ee311c-736b-4f7c-987b-8431ce3b5600":"Carrot", "good:seedcarrot":"carrot seed", "good:carrot":"carrots",
  "good:seedchamomile":"chamomile seed", "18ff9093-2cc4-4ab3-9f34-7cb0dd7cd30a":"Chicken",
  "7ae2e77b-bdae-46cb-b6ac-f532cf225748":"Egg", "good:flax":"flax", "good:seedflax":"flax seed", "good:hay":"hay",
  "good:seedhay":"hay seed", "good:hempfibre":"hemp fibre", "good:seedhemp":"hemp seed",
  "good:seedhops":"hop cuttings", "good:seedmadder":"madder seed", "51555071-7c55-4da1-9b61-ee3c14fde18b":"Milk",
  "4a6fa310-067a-404d-9813-bd1761d1c70d":"Onion", "good:seedonion":"onion seed", "good:onion":"onions",
  "good:seedplums":"plum saplings", "4446bc26-efff-4117-b4f5-19ee9045847d":"Pork", "good:seedsage":"sage seed",
  "good:seedgrapes":"vine cuttings", "good:seedweld":"weld seed", "good:seedwoad":"woad seed", "good:wool":"wool",
  "bsmt_acidumChloridum":"Acidum chloridum", "good:boot":"an old boot", "good:fat":"animal fat",
  "good:bowstring":"bowstrings", "good:relicaxe":"Broken axe", "good:brokenrod":"broken crankshafts",
  "good:relicdurandal":"Broken Durandal", "good:relicexcalibur":"Broken Excalibur",
  "good:relicguildsword":"Broken guild longsword", "good:charcoalwater":"charcoal water",
  "good:memorialcoin":"commemorative coins", "good:relicclaw":"Dragon claw", "good:ergot":"ergot rye",
  "good:fieldkit":"field kits", "good:finesilver":"fine silver", "good:flyagaric":"fly agaric",
  "good:foundhorseshoe":"found horseshoes", "good:ghosthorseshoe":"ghostly horseshoes", "good:haft":"hafts",
  "good:noose":"hanged man's nooses", "good:hemp":"hemp", "good:henbane":"henbane", "good:holynail":"holy nails",
  "good:poultice":"knitbone poultices", "good:leather":"leather", "good:linen":"linen",
  "good:linenstrip":"linen strips", "good:lute":"lutes", "good:relicmagdalena":"Magdalena's broken axe",
  "good:opium":"opium poppy", "good:padding":"padding", "good:pavise":"pavises",
  "good:medsatchel":"physician's satchels", "good:revivekit":"restorative kits", "good:splint":"splints",
  "good:steel":"steel", "good:suturekit":"suture kits", "good:toad":"toads", "good:relicstub":"Weapon stub",
  "good:wolfsbane":"wolfsbane", "good:amber":"amber", "good:oldmandrake":"ancient mandrake",
  "good:ancientseed":"ancient seeds", "good:yewstave":"ancient yew staves", "good:meteoric":"meteoric iron",
  "good:heartwood":"oak heartwood", "good:silvernugget":"pure silver nuggets", "good:riverpearl":"river pearls",
  "good:crystal":"rock crystals", "good:royalantler":"royal antlers", "good:whitepelt":"white wolf pelts"
};
// names in other languages found in the archive before goods were filed by id (checked: each one only ever
// appears in snapshots where the English name is missing, at the same price)
const NAMES = {
  "Gerstensamen":"barley seed", "Kiefernharz":"pine resin", "Kohl":"cabbage", "Kohle":"coal",
  "altın cevheri":"gold ore", "baykuş tüyü":"owl feathers", "bursztyn":"amber", "dziczyzna":"venison",
  "eau au charbon":"charcoal water", "güherçile":"saltpetre", "herraduras recuperadas":"found horseshoes",
  "karp":"carp", "keten şerit":"linen strips", "kütük":"logs", "meşe özü":"oak heartwood",
  "nasiona cebuli":"onion seed", "płoć":"roach", "ruda złota":"gold ore", "saletra":"saltpetre", "saplar":"hafts",
  "węgiel":"coal", "węgorz":"eel", "yaban domuzu dişi":"boar tusks", "çam reçinesi":"pine resin",
  "kły dzika":"boar tusks", "виноград":"grapes", "древки":"hafts", "железная руда":"iron ore", "ромашка":"chamomile",
  "самородки чистого серебра":"pure silver nuggets", "сосновая смола":"pine resin", "хмель":"hops", "шкуры":"hides"
};
const die = (msg, code = 1) => { console.error(msg); process.exit(code); };
const say = (...a) => console.log(...a);
if (!FLAGS.has("--rebuild") && !plain[0]) die("Usage: node scripts/market-update.js <realm.json | pasted-table.txt> [--time YYYY-MM-DDTHH:MMZ]\n       node scripts/market-update.js --rebuild");

// ---------- reading and writing table files ----------
const P = f => path.join(DIR, f);
const readJSON = (f, d) => { try { return JSON.parse(fs.readFileSync(P(f), "utf8")); } catch (e) { if (e.code === "ENOENT") return d; throw new Error(f + ": " + e.message); } };
// the English name for a name on the auction page; when two names meet in one snapshot, the busier row is kept
const canon = n => NAMES[n] || index.alias[n] || n;
const keep = (g, n, row) => { if (!g[n] || (g[n][2] || 0) < (row[2] || 0)) g[n] = row; };
const unpack = o => (o && o.snaps || []).map(s => { const g = {}; o.goods.forEach((n, i) => { if (s.v[i]) keep(g, canon(n), s.v[i]); }); return { t: s.t, g }; });
// one snapshot per line keeps the files easy to read and git's differences small
function pack(snaps, land) {
  const goods = [];
  for (const s of snaps) for (const n of Object.keys(s.g)) if (!goods.includes(n)) goods.push(n);
  const head = JSON.stringify({ v: 1, land, cols: COLS, goods });
  const lines = snaps.map(s => JSON.stringify({ t: s.t, v: goods.map(n => s.g[n] || null) }));
  return head.slice(0, -1) + ',"snaps":[\n' + lines.join(",\n") + "\n]}\n";
}
const write = (f, text) => { const p = P(f), old = fs.existsSync(p) ? fs.readFileSync(p, "utf8") : null; if (old !== text) fs.writeFileSync(p, text); return old !== text; };
fs.mkdirSync(DIR, { recursive: true });
const index = readJSON("index.json", { v: 1, land: "Kuttenberg", alias: {}, ids: {}, weeks: [] });
index.alias = index.alias || {}; index.items = index.items || {}; index.ids = index.ids || {};
const LAND = index.land;

// ---------- a new snapshot ----------
let added = null;
if (!FLAGS.has("--rebuild")) {
  const t = TIME || new Date().toISOString().slice(0, 16) + "Z";
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}Z$/.test(t)) die("--time must look like 2026-12-04T12:17Z (UTC, to the minute).");
  const text = fs.readFileSync(plain[0], "utf8"), g = {};
  // the same good can appear under two names (for example a German one): keep the busier row
  const put = (n, row) => keep(g, canon(n), row);
  if (/^\s*\{/.test(text)) {
    let d; try { d = JSON.parse(text); } catch (e) { die("The file starts like JSON but could not be read: " + e.message); }
    const items = d && d.auction && d.auction.items;
    if (!Array.isArray(items)) die("No auction.items in this file. Is it the realm data from /api/ucp/realm?");
    if (d.landName && d.landName !== LAND) die(`This is ${d.landName}, but the site's data is for ${LAND}. Use land=kutnohorsko.`);
    const v = x => (typeof x === "number" && isFinite(x) ? x : null);
    // an instant sale of 0 means "none offered" (the page shows "-")
    for (const it of items) {
      if (!it || typeof it.name !== "string" || !it.name.trim()) continue;
      const shown = it.name.trim(), id = typeof it.item === "string" ? it.item : "";
      // file the good under the name for its game id; a new id keeps the name it first appears with
      let n = id && (ITEM[id] || index.items[id]);
      if (!n) { n = canon(shown); if (id) { index.items[id] = n; say(`New good on the market: ${n} (${id}).`); } }
      if (shown !== n && canon(shown) !== n) say(`"${shown}" is ${n} (${id}).`);
      keep(g, n, [v(it.low), v(it.avg), v(it.sold) || 0, v(it.qty) || 0, v(it.at) || 0, v(it.order), v(it.instant) || null]);
    }
  } else {
    const num = x => { x = String(x || "").replace(/gr\.?/g, "").replace(/,/g, "").trim(); if (!x || x === "-") return null; const n = parseFloat(x); return isNaN(n) ? null : n; };
    for (const line of text.split(/\r?\n/)) {
      const c = line.split("\t").map(s => s.trim());
      if (c.length < 6 || /^good$/i.test(c[0]) || !c[0]) continue;
      const [avg, sold] = c[2] === "-" ? [null, 0] : c[2].split("·").map(num);
      const [qty, at] = c[3] === "-" ? [0, 0] : [num(c[3].split("·")[0]), num((c[3].split("·")[1] || "").replace(/houses?/, ""))];
      put(c[0], [num(c[1]), avg, sold || 0, qty || 0, at || 0, num(c[4]), num(c[5])]);
    }
  }
  // a safety net for the automatic job: refuse a snapshot that looks broken rather than publish it
  const traded = Object.values(g).filter(r => r[A] != null && r[2] > 0).length;
  if (Object.keys(g).length < 60 || traded < 30) die(`Only ${Object.keys(g).length} goods (${traded} with sales) in this data, which looks wrong. Nothing was changed.`, 3);
  const mf = t.slice(0, 7) + ".json", month = unpack(readJSON(mf, null)).filter(s => s.t !== t);
  month.push({ t, g }); month.sort((a, b) => a.t.localeCompare(b.t));
  write(mf, pack(month, LAND));
  added = t;
  say(`Added the snapshot of ${t} (${Object.keys(g).length} goods) to data/market/${mf}.`);
}

// ---------- everything else is rebuilt from the archive ----------
const months = fs.readdirSync(DIR).filter(f => /^\d{4}-\d{2}\.json$/.test(f)).sort();
const all = months.flatMap(f => {
  const o = readJSON(f), snaps = unpack(o);
  // an archive file that still holds a name in another language is rewritten under the English names
  if (o.goods.some(n => canon(n) !== n) && write(f, pack(snaps, LAND))) say(`Filed the goods in data/market/${f} under their English names.`);
  return snaps;
}).sort((a, b) => a.t.localeCompare(b.t));
if (!all.length) die("The archive is empty.");
const newest = all[all.length - 1], isNewest = !added || added === newest.t;
// the last snapshot of each day
const byDay = new Map(); for (const s of all) byDay.set(s.t.slice(0, 10), s);
const days = [...byDay.values()];
const years = [...new Set(days.map(s => s.t.slice(0, 4)))];
for (const y of years) write(`daily-${y}.json`, pack(days.filter(s => s.t.startsWith(y)), LAND));
// the last 60 days, so the Market page does not have to download a whole year of days to open
const RECENT = 60, cut = new Date(Date.parse(days[days.length - 1].t.slice(0, 10) + "T00:00:00Z") - RECENT * 864e5).toISOString().slice(0, 10);
write("recent.json", pack(days.filter(s => s.t.slice(0, 10) > cut), LAND));
// weekly reports: the dates are kept in index.json; a new one starts 7 days after the previous
const weeks = (index.weeks || []).filter(d => byDay.has(d));
if (!weeks.length) weeks.push(days[0].t.slice(0, 10));
const dnum = d => Date.parse(d + "T00:00:00Z") / 864e5, today = newest.t.slice(0, 10);
if (dnum(today) - dnum(weeks[weeks.length - 1]) >= 7) { weeks.push(today); say(`A new weekly report starts on ${today}.`); }
else say(`Weekly report: the latest is ${weeks[weeks.length - 1]}; the next one starts on ${new Date((dnum(weeks[weeks.length - 1]) + 7) * 864e5).toISOString().slice(0, 10)}.`);
write("weekly.json", pack(weeks.map(d => byDay.get(d)), LAND));
write("latest.json", pack([newest], LAND));
Object.assign(index, { v: 1, land: LAND, cols: COLS, months: months.map(f => f.slice(0, 7)), years, weeks, first: all[0].t, latest: newest.t, count: all.length });
write("index.json", JSON.stringify(index, null, 1) + "\n");
say(`Archive: ${all.length} snapshots in ${months.length} month file${months.length > 1 ? "s" : ""}, ${days.length} days, ${weeks.length} weekly reports. Newest: ${newest.t}.`);

// ---------- names on the auction page -> site materials ----------
const ctx = {}; new Function("ctx", fs.readFileSync(path.join(root, "assets/recipes.js"), "utf8") + ";ctx.RAW=RAW;ctx.INT=INT")(ctx);
const byName = {}; for (const k in ctx.RAW) byName[ctx.RAW[k].toLowerCase()] = k;
for (const k in ctx.INT) byName[ctx.INT[k][0].toLowerCase()] = byName[ctx.INT[k][0].toLowerCase()] || k;
// a capitalised twin of a lower-case good (Cabbage next to cabbage) is a different item
const idOf = (nm, g) => index.ids[nm] || ((nm === nm.toLowerCase() || !g[nm.toLowerCase()]) ? byName[nm.toLowerCase()] : null);
const avgs = s => { const o = {}; for (const nm in s.g) { const id = idOf(nm, s.g); if (id && s.g[nm][A] != null) o[id] = s.g[nm][A]; } return o; };

// ---------- trend lines for Crafting and Prices ----------
{
  const pts = weeks.slice(-8).map(d => byDay.get(d)); if (pts[pts.length - 1] !== newest) pts.push(newest);
  const per = pts.map(avgs), p = {};
  for (const id of new Set(per.flatMap(Object.keys))) p[id] = per.map(o => (o[id] == null ? null : o[id]));
  const txt = "// Weekly 7-day averages per material, oldest first, for the small trend lines on Crafting and Prices.\n// The last point is the newest snapshot. Written by scripts/market-update.js; do not edit by hand.\n" +
    "const MARKET_TREND=" + JSON.stringify({ dates: pts.map(s => s.t), p }) + ";\n";
  if (fs.readFileSync(TREND, { encoding: "utf8", flag: "a+" }) !== txt) fs.writeFileSync(TREND, txt);
}

// ---------- suggested prices: the newest snapshot's 7-day averages ----------
if (!isNewest) { say(`${added} is older than the newest snapshot, so the suggested prices were left alone.`); process.exit(0); }
const fromNow = avgs(newest);
// In game, missing wool is taken as hides one for one, so wool is never worth more than hides.
if (fromNow.wool != null && fromNow.H != null && fromNow.wool > fromNow.H) { say(`Wool sold for ${fromNow.wool} on average; using the hides price, ${fromNow.H}.`); fromNow.wool = fromNow.H; }
const ms = fs.readFileSync(MKT, "utf8"), mi = ms.indexOf("const MARKET=");
const old = {}; new Function("o", ms.slice(mi) + ";o.M=MARKET")(old);
const p = {}, changes = [], kept = [], fresh = [];
for (const id of Object.keys(old.M.p)) {
  if (fromNow[id] != null) { p[id] = fromNow[id]; if (fromNow[id] !== old.M.p[id]) changes.push(`${id}: ${old.M.p[id]} → ${fromNow[id]}`); }
  else { p[id] = old.M.p[id]; kept.push(id); }
}
// raw materials the recipes use that the market now sells (parts made at a bench are left to the calculators)
for (const id of Object.keys(ctx.RAW)) if (p[id] == null && fromNow[id] != null) { p[id] = fromNow[id]; fresh.push(`${id} (${ctx.RAW[id]}): ${fromNow[id]}`); }
const date = newest.t.slice(0, 10);
const body = "const MARKET={date:" + JSON.stringify(date) + ",time:" + JSON.stringify(newest.t) + ",src:" + JSON.stringify(old.M.src) + ",p:{\n" +
  Object.entries(p).map(([k, v]) => (/^[A-Za-z_]\w*$/.test(k) ? k : JSON.stringify(k)) + ":" + v).join(",").replace(/(.{1,110}(,|$))/g, "$1\n").trim() + "}};\n";
fs.writeFileSync(MKT, ms.slice(0, mi) + body);
say(`Suggested prices: ${changes.length} changed${changes.length ? ":\n  " + changes.join("\n  ") : "."}`);
if (fresh.length) say("New suggested prices:\n  " + fresh.join("\n  "));
if (kept.length) say("Kept the previous price (no sales in this snapshot): " + kept.join(", "));
