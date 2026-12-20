#!/usr/bin/env node
// Checks a market file added by hand to data/inbox/ (made by the "Get KCD prices" bookmark on add-prices.html)
// and prints its time, for scripts/market-update.js --time. Exits with a message instead if the file is not
// what the bookmark makes. The bookmark keeps only the auction prices: a file with anything more may be the
// whole saved realm data, which lists player names, so it is refused rather than used.
//
//   node scripts/market-inbox.js data/inbox/market-20261220-1531Z.json
"use strict";
const fs = require("fs");
const die = m => { console.error(m); process.exit(1); };
const f = process.argv[2];
if (!f) die("Give the file to check.");
let d;
try { d = JSON.parse(fs.readFileSync(f, "utf8")); } catch (e) { die(`${f} is not valid JSON: ${e.message}`); }
const TOP = ["v", "landName", "time", "auction"], ITEM = ["item", "name", "low", "avg", "sold", "qty", "at", "order", "instant"];
const extra = Object.keys(d || {}).filter(k => !TOP.includes(k)).concat(Object.keys((d && d.auction) || {}).filter(k => k !== "items").map(k => "auction." + k));
if (extra.length) die(`${f} has more than the auction prices (${extra.slice(0, 6).join(", ")}${extra.length > 6 ? ", …" : ""}). It may be the whole saved page, which lists player names. Use the Get KCD prices bookmark instead.`);
const items = d.auction && d.auction.items;
if (!Array.isArray(items) || !items.length) die(`${f} has no auction prices.`);
const odd = items.find(x => !x || typeof x !== "object" || Object.keys(x).some(k => !ITEM.includes(k)));
if (odd) die(`${f} has a good with unexpected fields: ${JSON.stringify(odd).slice(0, 120)}`);
if (d.landName !== "Kuttenberg") die(`${f} is for ${d.landName || "an unknown land"}, but the site's prices are for Kuttenberg.`);
const t = d.time;
if (typeof t !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}Z$/.test(t)) die(`${f} has no time like 2026-12-20T15:31Z.`);
const ms = Date.parse(t.replace("Z", ":00Z")), now = Date.now();
if (ms > now + 15 * 60e3) die(`${f} is dated ${t}, which is in the future.`);
if (ms < now - 14 * 864e5) die(`${f} is dated ${t}, more than two weeks ago.`);
console.log(t);
