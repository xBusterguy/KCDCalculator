#!/usr/bin/env node
// Checks that the pages and the offline list agree, so a renamed or forgotten file is caught before it reaches the site.
//   1. every file the service worker saves for offline use (FILES in sw.js) exists, and so does every
//      font the stylesheet uses, and every market data file data/market/index.json names
//   2. every local script and stylesheet a page loads is in that list
//   3. the link preview picture each page names exists
//   4. changelog.json is valid and newest-first
// Run: node scripts/check-site.js
const fs = require("fs"), path = require("path"), root = path.join(__dirname, "..");
const read = f => fs.readFileSync(path.join(root, f), "utf8");
const errors = [];
const m = read("sw.js").match(/const FILES = (\[[\s\S]*?\]);/);
if (!m) errors.push("sw.js: could not find the FILES list");
const files = m ? JSON.parse(m[1]) : [];
for (const f of files) if (f !== "./" && !fs.existsSync(path.join(root, f))) errors.push(`sw.js lists "${f}" but that file does not exist`);
const pages = fs.readdirSync(root).filter(f => f.endsWith(".html"));
for (const p of pages) {
  if (!files.includes(p)) errors.push(`${p} is not in the FILES list in sw.js, so it will not work offline`);
  const html = read(p), re = /<(?:script[^>]*\ssrc|link[^>]*rel="stylesheet"[^>]*\shref)="([^"]+)"/g;
  let r;
  while ((r = re.exec(html))) {
    const u = r[1];
    if (/^(https?:)?\/\//.test(u)) { errors.push(`${p} loads "${u}" from another site; keep everything local`); continue; }
    if (!fs.existsSync(path.join(root, u))) errors.push(`${p} loads "${u}" but that file does not exist`);
    else if (!files.includes(u)) errors.push(`${p} loads "${u}" but it is not in the FILES list in sw.js`);
  }
  // the link preview picture (og:image and twitter:image) must be a file in this repository
  for (const t of html.matchAll(/<meta (?:property="og:image"|name="twitter:image") content="([^"]+)"/g)) {
    const f = t[1].replace(/^https:\/\/xbusterguy\.github\.io\/KCDCalculator\//, "");
    if (/^(https?:)?\/\//.test(f) || !fs.existsSync(path.join(root, f))) errors.push(`${p}: the link preview picture "${t[1]}" is not a file in this repository`);
  }
}
// fonts and images the stylesheet points to must exist and be saved for offline use too
{
  const css = read("assets/site.css"), re = /url\(\s*["']?([^"')]+)["']?\s*\)/g;
  let r;
  while ((r = re.exec(css))) {
    const u = r[1];
    if (/^(data:|#)/.test(u)) continue;
    if (/^(https?:)?\/\//.test(u)) { errors.push(`assets/site.css loads "${u}" from another site; keep everything local`); continue; }
    const f = path.posix.join("assets", u);
    if (!fs.existsSync(path.join(root, f))) errors.push(`assets/site.css uses "${u}" but ${f} does not exist`);
    else if (!files.includes(f)) errors.push(`assets/site.css uses "${u}" but ${f} is not in the FILES list in sw.js`);
  }
}
// market data (data/market/, written by scripts/market-update.js): every file the index names exists and reads
{
  const D = "data/market/", J = f => JSON.parse(read(D + f));
  let ix = null;
  try { ix = J("index.json"); } catch (x) { errors.push("data/market/index.json is missing or not valid JSON"); }
  if (ix) {
    const need = ["latest.json", "weekly.json"].concat(fs.existsSync(path.join(root, D, "recent.json")) ? ["recent.json"] : []).concat((ix.months || []).map(m => m + ".json"), (ix.years || []).map(y => "daily-" + y + ".json"));
    for (const f of need) {
      let o; try { o = J(f); } catch (x) { errors.push(`data/market/${f} is missing or not valid JSON`); continue; }
      if (!Array.isArray(o.goods) || !Array.isArray(o.snaps) || o.snaps.some(s => !s.t || !Array.isArray(s.v) || s.v.length !== o.goods.length)) errors.push(`data/market/${f}: every snapshot needs a time and one row per good`);
    }
    if (!ix.latest || !(ix.weeks || []).length) errors.push("data/market/index.json: needs the newest time and at least one weekly report");
  }
}
try {
  const c = JSON.parse(read("changelog.json")), e = c.entries;
  if (!Array.isArray(e) || !e.length) errors.push("changelog.json: no entries");
  else e.forEach((x, i) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(x.date) || !x.title || !Array.isArray(x.changes)) errors.push(`changelog.json: entry ${i + 1} needs a date (YYYY-MM-DD), a title and a list of changes`);
    if (i && x.date > e[i - 1].date) errors.push(`changelog.json: entry ${i + 1} (${x.date}) is newer than the one above it; newest goes first`);
  });
} catch (x) { errors.push("changelog.json is not valid JSON: " + x.message); }
if (errors.length) { console.error(errors.map(e => "✗ " + e).join("\n")); process.exit(1); }
console.log(`✓ ${pages.length} pages and ${files.length} offline files agree; changelog is valid.`);
