// Keeps the site's own files in the browser so later visits open instantly and still work offline.
// Opening a page answers from the saved copy straight away. At the same time the worker asks the
// server whether any site file changed (a cheap "not modified" check when nothing did). If something
// changed it saves the new copies and tells the open page, which reloads itself (or offers a
// Refresh button if you are in the middle of typing). Nothing here touches localStorage, so saved
// prices, loadouts, favourites, orders and settings are never cleared by an update.
const CACHE = "kcd-tools-v23";
const FILES = ["./", "index.html", "crafting.html", "farming.html", "loadouts.html", "prices.html", "market.html", "add-prices.html", "404.html",
  "assets/site.css", "assets/site.js", "assets/recipes.js", "assets/market.js", "assets/pricing.js", "assets/market-trend.js", "assets/market-chart.js", "assets/categories.js", "assets/tour.js", "assets/changelog.js", "assets/search.js", "changelog.json",
  "assets/fonts/alegreya-sans-400.woff", "assets/fonts/alegreya-sans-500.woff", "assets/fonts/alegreya-sans-700.woff", "assets/fonts/grenze-gotisch.woff", "assets/art.svg"];
// Files the market job rewrites every 6 hours. They are kept for offline use but never count as a site update
// (that made every page reload itself once after each market update); they are served from the saved copy at
// once and refreshed in the background, so the next page you open has the new prices.
const LIVE = ["assets/market.js", "assets/market-trend.js"];
const fresh = f => new Request(f, { cache: "no-cache" }); // always ask the server, never the browser's own cache

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" }))).then(() => saveMarketData(c))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  // drop every older copy of the site (old cache names), keep only the current one
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// The small market data files the Market page opens with, so it works offline even if it was never visited.
// (The daily files for whole years are saved once the page has needed them, like the monthly archive.)
// The monthly archive files are saved only once a chart has loaded them. Best effort: never blocks the install.
async function saveMarketData(c) {
  try {
    const base = new URL("data/market/", self.registration.scope).href, files = ["index.json", "latest.json", "weekly.json", "recent.json"];
    await Promise.all(files.map(async f => { const res = await fetch(base + f, { cache: "no-cache" }); if (res.ok) await c.put(base + f, res); }));
  } catch (x) {}
}

let last = 0, running = null;
// Fetch every site file again; resolves true when at least one differs from the saved copy.
function refreshAll() {
  if (running) return running;
  running = (async () => {
    const c = await caches.open(CACHE);
    let changed = false;
    const got = await Promise.all(FILES.filter(f => !LIVE.includes(f)).map(async f => {
      try {
        const res = await fetch(fresh(f));
        if (!res.ok || res.type !== "basic") return null;
        const old = await c.match(f), a = await res.clone().text(), b = old ? await old.text() : null;
        if (b !== null && a !== b) changed = true;
        return [f, res];
      } catch (x) { return null }
    }));
    // only save once every file arrived, so a half-finished update never mixes old and new files
    if (got.every(Boolean)) { await Promise.all(got.map(([f, res]) => c.put(f, res))); return changed }
    return false;
  })().catch(() => false).finally(() => { running = null; last = Date.now() });
  return running;
}

// Ask the network for key and save a good answer (kept alive until saved); also look up the saved copy.
function netAndSaved(e, key) {
  const c = caches.open(CACHE), net = fetch(key, { cache: "no-cache" });
  e.waitUntil(net.then(async res => { if (res.ok && res.type === "basic") await (await c).put(key, res.clone()); }).catch(() => {}));
  return { net, saved: c.then(cc => cc.match(key)) };
}

self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;
  // market data (data/…) changes every few hours: ask the network first; use the saved copy offline, or when the
  // network has not answered within 3 seconds (a slow phone connection), while the fresh copy is still saved for next time
  if (/\/data\//.test(u.pathname)) {
    const key = u.origin + u.pathname, { net, saved } = netAndSaved(e, key);
    e.respondWith(saved.then(old => !old ? net.catch(() => Response.error())
      : Promise.race([net.then(res => (res.ok ? res : old)).catch(() => old), new Promise(ok => setTimeout(() => ok(old), 3000))])));
    return;
  }
  // the market job's two script files: the saved copy now, a fresh one saved for the next page
  const live = LIVE.find(f => u.pathname.endsWith("/" + f));
  if (live) {
    const { net, saved } = netAndSaved(e, new URL(live, self.registration.scope).href);
    e.respondWith(saved.then(old => old || net.catch(() => Response.error())));
    return;
  }
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(r, { ignoreSearch: true });
    if (r.mode === "navigate" && Date.now() - last > 30000) {
      e.waitUntil(refreshAll().then(async changed => {
        if (!changed) return;
        for (const cl of await self.clients.matchAll()) cl.postMessage({ kcd: "updated" });
      }));
    }
    if (hit) return hit;
    // not saved yet: fetch it, and keep a copy; offline, an unknown page gets the saved "not found" page
    return fetch(r).then(res => { if (res.ok && res.type === "basic") c.put(r.url.split("#")[0].split("?")[0], res.clone()); return res })
      .catch(async () => (r.mode === "navigate" && await c.match("404.html")) || Response.error());
  }));
});
