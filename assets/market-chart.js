/* The Market page's price chart, in the style of EVE Market Browser:
   - a dot per day: the day's price (the median of that day's 7-day averages, one every 6 hours)
   - a whisker per day: the lowest and highest price seen that day (cheapest listing and average)
   - 5-day and 20-day moving averages of the day price, and a 5-day Donchian channel (the band
     between the lowest low and the highest high of the last 5 days)
   - bars along the bottom: sold per day (the server reports sales over 7 days, so this is that ÷ 7)
   - a navigator underneath to pick the time range by dragging, plus quick range buttons
   - hover (or tap) a day for its numbers; click a legend item to hide or show that series
   KCDChart.draw(box, {label, points: [{t: ms, a: 7-day average, c: cheapest listing, s: sold in 7 days}]}) */
window.KCDChart = (function () {
  "use strict";
  const DAY = 864e5, esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const fmt = n => n == null || !isFinite(n) ? "–" : (Math.round(n * 10) / 10).toLocaleString("en-GB", { maximumFractionDigits: 1 });
  const short = n => n >= 1e6 ? fmt(n / 1e6) + "m" : n >= 1e4 ? fmt(n / 1e3) + "k" : fmt(n);
  const dlab = (t, o) => new Date(t).toLocaleDateString("en-GB", o || { day: "numeric", month: "short" });
  const SERIES = [["dot", "Day price"], ["mm", "Low–high"], ["ma5", "Moving avg. (5d)"], ["ma20", "Moving avg. (20d)"], ["dc", "Donchian channel"], ["vol", "Sold per day"]];
  const hidden = new Set(); // shared by every chart on the page, so a choice sticks while you browse goods
  const RANGES = [["7", "7 days", 7], ["30", "30 days", 30], ["90", "90 days", 90], ["365", "1 year", 365], ["all", "All", 0]];

  // one entry per day that has data, in UTC days
  function byDay(points) {
    const m = new Map();
    for (const p of points) { const k = Math.floor(p.t / DAY); (m.get(k) || m.set(k, []).get(k)).push(p); }
    const med = v => { v = v.slice().sort((a, b) => a - b); const h = v.length >> 1; return v.length % 2 ? v[h] : (v[h - 1] + v[h]) / 2; };
    const out = [];
    for (const [k, ps] of [...m.entries()].sort((a, b) => a[0] - b[0])) {
      const av = ps.map(p => p.a).filter(x => x != null), all = ps.flatMap(p => [p.a, p.c]).filter(x => x != null), sv = ps.map(p => p.s).filter(x => x != null);
      if (!all.length) continue;
      out.push({ k, t: k * DAY + DAY / 2, p: av.length ? med(av) : null, lo: Math.min(...all), hi: Math.max(...all), v: sv.length ? sv.reduce((a, b) => a + b, 0) / sv.length / 7 : null, n: ps.length });
    }
    // moving averages and the channel over calendar days, so gaps in the data do not stretch them
    for (let i = 0; i < out.length; i++) {
      const w = n => out.slice(0, i + 1).filter(d => d.k > out[i].k - n);
      const p5 = w(5).map(d => d.p).filter(x => x != null), p20 = w(20).map(d => d.p).filter(x => x != null), c5 = w(5);
      out[i].ma5 = p5.length ? p5.reduce((a, b) => a + b, 0) / p5.length : null;
      out[i].ma20 = p20.length ? p20.reduce((a, b) => a + b, 0) / p20.length : null;
      out[i].dlo = Math.min(...c5.map(d => d.lo)); out[i].dhi = Math.max(...c5.map(d => d.hi));
    }
    return out;
  }
  // round tick values: 1, 2, 2.5 or 5 times a power of ten
  function ticks(lo, hi, want) {
    if (hi <= lo) { hi = lo + 1; lo = Math.max(0, lo - 1); }
    const raw = (hi - lo) / want, p = Math.pow(10, Math.floor(Math.log10(raw))), step = [1, 2, 2.5, 5, 10].map(m => m * p).find(s => s >= raw);
    const t = []; for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) t.push(+v.toFixed(6));
    return { t, lo: Math.min(lo, t[0]), hi: Math.max(hi, t[t.length - 1]) };
  }

  function draw(box, data) {
    const D = byDay(data.points || []);
    if (!D.length) { box.innerHTML = '<p class="s">No sales recorded yet.</p>'; return; }
    const first = D[0].t - DAY / 2, last = D[D.length - 1].t + DAY / 2;
    const st = { v0: Math.max(first, last - 90 * DAY), v1: last, hover: null, r: "90" };
    box.innerHTML = `<div class="mc-top"><div class="mc-leg" role="group" aria-label="Show or hide lines">${SERIES.map(([id, n]) => `<button type="button" class="mc-li ${id}${hidden.has(id) ? " off" : ""}" data-s="${id}" aria-pressed="${!hidden.has(id)}"><i aria-hidden="true"></i>${n}</button>`).join("")}</div>` +
      `<div class="mc-rng" role="group" aria-label="Time range">${RANGES.map(r => `<button type="button" class="chip" data-r="${r[0]}">${r[1]}</button>`).join("")}</div></div>` +
      `<div class="mc-main"><svg class="mc-svg" role="img"></svg><div class="mc-tip" hidden></div></div><svg class="mc-nav" aria-hidden="true"></svg>` +
      `<p class="mc-note">${D.length} day${D.length == 1 ? "" : "s"} of data from ${esc(dlab(first + DAY / 2, { day: "numeric", month: "short", year: "numeric" }))}. Each day is built from that day’s updates (every 6 hours); prices in groschen.</p>`;
    const svg = box.querySelector(".mc-svg"), nav = box.querySelector(".mc-nav"), tip = box.querySelector(".mc-tip"), main = box.querySelector(".mc-main");

    function render() {
      const W = Math.max(280, main.clientWidth), H = W < 520 ? 250 : 330, L = W < 520 ? 44 : 56, R = 10, T = 24, B = 8;
      const vis = D.filter(d => d.t >= st.v0 && d.t <= st.v1), pw = W - L - R, ph = H - T - B;
      const X = t => L + (t - st.v0) / (st.v1 - st.v0) * pw, dw = pw / Math.max(1, (st.v1 - st.v0) / DAY);
      const show = id => !hidden.has(id);
      const ys = vis.flatMap(d => [show("mm") || show("dc") ? d.lo : d.p, show("mm") || show("dc") ? d.hi : d.p, show("dc") ? d.dlo : null, show("dc") ? d.dhi : null, show("ma5") ? d.ma5 : null, show("ma20") ? d.ma20 : null, d.p]).filter(x => x != null && isFinite(x));
      const tk = ticks(ys.length ? Math.min(...ys) : 0, ys.length ? Math.max(...ys) : 1, H < 300 ? 4 : 6);
      const priceTop = T + 6, priceBot = T + ph * (show("vol") ? .74 : .96), Y = y => priceBot - (y - tk.lo) / (tk.hi - tk.lo) * (priceBot - priceTop);
      const vmax = Math.max(1, ...vis.map(d => d.v || 0)), volTop = T + ph * .78, VY = v => T + ph - (v / vmax) * (T + ph - volTop);
      let s = "";
      // grid: price ticks across, and time ticks down with labels along the top
      s += tk.t.map(v => `<line x1="${L}" x2="${W - R}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" class="mc-grid"/><text x="${L - 6}" y="${(Y(v) + 4).toFixed(1)}" class="mc-ax" text-anchor="end">${esc(short(v))}</text>`).join("");
      const span = (st.v1 - st.v0) / DAY, tt = [];
      if (span > 75) { const d = new Date(st.v0); d.setUTCDate(1); d.setUTCHours(0, 0, 0, 0); for (d.setUTCMonth(d.getUTCMonth() + 1); d.getTime() <= st.v1; d.setUTCMonth(d.getUTCMonth() + 1)) tt.push([d.getTime(), dlab(d.getTime(), d.getUTCMonth() ? { month: "short" } : { month: "short", year: "numeric" })]); }
      else { const step = [1, 2, 7, 14].find(n => pw / (span / n) >= 58) || 14, d0 = Math.ceil(st.v0 / DAY); for (let k = d0; k * DAY <= st.v1; k++) if ((k - d0) % step == 0) tt.push([k * DAY, dlab(k * DAY + DAY / 2)]); }
      s += tt.map(([t, n]) => `<line x1="${X(t).toFixed(1)}" x2="${X(t).toFixed(1)}" y1="${T - 4}" y2="${T + ph}" class="mc-grid"/><text x="${X(t).toFixed(1)}" y="${T - 9}" class="mc-ax" text-anchor="middle">${esc(n)}</text>`).join("");
      // Donchian channel: one band per stretch of consecutive days
      if (show("dc") && vis.length) {
        const runs = []; let run = [];
        vis.forEach((d, i) => { if (i && d.k - vis[i - 1].k > 3) { runs.push(run); run = []; } run.push(d); }); runs.push(run);
        for (const r of runs) {
          const up = r.map((d, i) => `${i ? "L" : "M"}${(X(d.t) - (i ? 0 : dw / 2)).toFixed(1)},${Y(d.dhi).toFixed(1)}`).join("") + `L${(X(r[r.length - 1].t) + dw / 2).toFixed(1)},${Y(r[r.length - 1].dhi).toFixed(1)}`;
          const dn = `L${(X(r[r.length - 1].t) + dw / 2).toFixed(1)},${Y(r[r.length - 1].dlo).toFixed(1)}` + r.slice().reverse().map(d => `L${X(d.t).toFixed(1)},${Y(d.dlo).toFixed(1)}`).join("") + `L${(X(r[0].t) - dw / 2).toFixed(1)},${Y(r[0].dlo).toFixed(1)}Z`;
          s += `<path d="${up + dn}" class="mc-dc"/>`;
        }
      }
      // sold per day
      if (show("vol")) { const bw = Math.max(1.5, Math.min(16, dw * .72)); s += vis.filter(d => d.v).map(d => `<rect x="${(X(d.t) - bw / 2).toFixed(1)}" y="${VY(d.v).toFixed(1)}" width="${bw.toFixed(1)}" height="${(T + ph - VY(d.v)).toFixed(1)}" class="mc-vol"/>`).join(""); }
      // low-high whiskers
      if (show("mm")) s += vis.map(d => `<line x1="${X(d.t).toFixed(1)}" x2="${X(d.t).toFixed(1)}" y1="${Y(d.lo).toFixed(1)}" y2="${Y(d.hi).toFixed(1)}" class="mc-mm"/>`).join("");
      // moving averages: a line through the days, broken where the data has a gap of more than 3 days
      const path = k => { let p = "", prev = null; for (const d of vis) { if (d[k] == null) { prev = null; continue; } p += (prev && d.k - prev.k <= 3 ? "L" : "M") + X(d.t).toFixed(1) + "," + Y(d[k]).toFixed(1); prev = d; } return p; };
      if (show("ma20")) s += `<path d="${path("ma20")}" class="mc-ma20"/>`;
      if (show("ma5")) s += `<path d="${path("ma5")}" class="mc-ma5"/>`;
      if (show("dot")) { const r = Math.max(2, Math.min(3.6, dw * .3)); s += vis.filter(d => d.p != null).map(d => `<circle cx="${X(d.t).toFixed(1)}" cy="${Y(d.p).toFixed(1)}" r="${r.toFixed(1)}" class="mc-dot"/>`).join(""); }
      // hover
      const h = st.hover != null ? vis.find(d => d.k === st.hover) : null;
      if (h) s += `<line x1="${X(h.t).toFixed(1)}" x2="${X(h.t).toFixed(1)}" y1="${T}" y2="${T + ph}" class="mc-cross"/>` + (h.p != null ? `<circle cx="${X(h.t).toFixed(1)}" cy="${Y(h.p).toFixed(1)}" r="5" class="mc-hdot"/>` : "");
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.setAttribute("width", W); svg.setAttribute("height", H);
      const fv = vis.find(d => d.p != null), lv = vis.slice().reverse().find(d => d.p != null);
      svg.setAttribute("aria-label", `${data.label}: price by day from ${dlab(st.v0 + DAY / 2)} to ${dlab(st.v1 - DAY / 2)}, ${vis.length} days. ` + (fv && lv ? `Day price went from ${fmt(fv.p)} to ${fmt(lv.p)}; low ${fmt(Math.min(...vis.map(d => d.lo)))}, high ${fmt(Math.max(...vis.map(d => d.hi)))}.` : ""));
      svg.innerHTML = s;
      // tooltip
      if (h) {
        tip.innerHTML = `<b>${esc(dlab(h.t, { weekday: "short", day: "numeric", month: "short", year: "numeric" }))}</b><span>Day price <b>${fmt(h.p)}</b></span><span>Low–high ${fmt(h.lo)} – ${fmt(h.hi)}</span><span>Avg. 5d ${fmt(h.ma5)} · 20d ${fmt(h.ma20)}</span><span>Channel ${fmt(h.dlo)} – ${fmt(h.dhi)}</span><span>Sold per day ≈ ${h.v == null ? "–" : Math.round(h.v).toLocaleString("en-GB")}</span><small>${h.n} update${h.n == 1 ? "" : "s"} that day</small>`;
        tip.hidden = false; const x = X(h.t), tw = tip.offsetWidth; tip.style.left = Math.max(0, Math.min(W - tw, x < W / 2 ? x + 12 : x - tw - 12)) + "px";
      } else tip.hidden = true;
      // range buttons: mark the one that matches the view
      // only one button is marked: the shortest range that shows exactly this view
      const fits = r => st.v1 >= last - 1 && (r[2] ? Math.abs((st.v1 - st.v0) - Math.min(r[2] * DAY, last - first)) < .6 * DAY : st.v0 <= first + 1), mine = RANGES.find(r => r[0] == st.r), act = mine && fits(mine) ? mine : RANGES.find(fits);
      box.querySelectorAll(".mc-rng .chip").forEach(b => { const on = !!act && act[0] == b.dataset.r; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
      renderNav(W, L, R);
    }
    // the navigator: every day, with the visible window marked
    function renderNav(W, L, R) {
      const NH = 46, pw = W - L - R, X = t => L + (t - first) / (last - first) * pw, ps = D.filter(d => d.p != null);
      const lo = Math.min(...ps.map(d => d.p)), hi = Math.max(...ps.map(d => d.p)), Y = y => hi == lo ? NH / 2 : 6 + (hi - y) / (hi - lo) * (NH - 12);
      const line = ps.map((d, i) => (i ? "L" : "M") + X(d.t).toFixed(1) + "," + Y(d.p).toFixed(1)).join("");
      const a = X(st.v0), b = X(st.v1);
      nav.setAttribute("viewBox", `0 0 ${W} ${NH}`); nav.setAttribute("width", W); nav.setAttribute("height", NH);
      nav.innerHTML = `<rect x="${L}" y="0" width="${pw}" height="${NH}" class="mc-nbg"/>` + (ps.length > 1 ? `<path d="${line}L${X(ps[ps.length - 1].t).toFixed(1)},${NH}L${X(ps[0].t).toFixed(1)},${NH}Z" class="mc-narea"/><path d="${line}" class="mc-nline"/>` : "") +
        `<rect x="${a.toFixed(1)}" y="1" width="${Math.max(4, b - a).toFixed(1)}" height="${NH - 2}" class="mc-win"/><rect x="${(a - 3).toFixed(1)}" y="${NH / 2 - 9}" width="6" height="18" rx="2" class="mc-hdl"/><rect x="${(b - 3).toFixed(1)}" y="${NH / 2 - 9}" width="6" height="18" rx="2" class="mc-hdl"/>`;
      nav._map = { L, pw };
    }
    const clamp = () => { const w = Math.max(3 * DAY, Math.min(last - first, st.v1 - st.v0)); if (st.v0 < first) { st.v0 = first; st.v1 = first + w; } if (st.v1 > last) { st.v1 = last; st.v0 = last - w; } st.v0 = Math.max(first, st.v0); };
    // navigator: drag the window to move it, its edges to resize it, or click elsewhere to centre it there
    let drag = null;
    const tOf = e => { const r = nav.getBoundingClientRect(), m = nav._map, x = (e.clientX - r.left) * (nav.viewBox.baseVal.width / r.width); return first + (x - m.L) / m.pw * (last - first); };
    nav.addEventListener("pointerdown", e => {
      const t = tOf(e), px = (last - first) / nav._map.pw * 8;
      drag = Math.abs(t - st.v0) < px ? { m: "l" } : Math.abs(t - st.v1) < px ? { m: "r" } : t > st.v0 && t < st.v1 ? { m: "move", off: t - st.v0, w: st.v1 - st.v0 } : null;
      if (!drag) { const w = st.v1 - st.v0; st.v0 = t - w / 2; st.v1 = t + w / 2; clamp(); render(); drag = { m: "move", off: w / 2, w }; }
      nav.setPointerCapture(e.pointerId); e.preventDefault();
    });
    nav.addEventListener("pointermove", e => {
      if (!drag) return; const t = tOf(e);
      if (drag.m == "move") { st.v0 = t - drag.off; st.v1 = st.v0 + drag.w; clamp(); }
      else if (drag.m == "l") st.v0 = Math.max(first, Math.min(t, st.v1 - 3 * DAY));
      else st.v1 = Math.min(last, Math.max(t, st.v0 + 3 * DAY));
      render();
    });
    const end = () => { drag = null; }; nav.addEventListener("pointerup", end); nav.addEventListener("pointercancel", end);
    // hover or tap a day for its numbers
    const near = e => { const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) * (svg.viewBox.baseVal.width / r.width), W = svg.viewBox.baseVal.width, L = W < 520 ? 44 : 56, t = st.v0 + (x - L) / (W - L - 10) * (st.v1 - st.v0);
      let best = null; for (const d of D) if (d.t >= st.v0 && d.t <= st.v1 && (!best || Math.abs(d.t - t) < Math.abs(best.t - t))) best = d; return best; };
    svg.addEventListener("pointermove", e => { const d = near(e); if (d && d.k !== st.hover) { st.hover = d.k; render(); } });
    svg.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") { st.hover = null; render(); } });
    svg.addEventListener("pointerdown", e => { const d = near(e); st.hover = d ? d.k : null; render(); });
    box.querySelector(".mc-leg").addEventListener("click", e => { const b = e.target.closest("[data-s]"); if (!b) return; const id = b.dataset.s; hidden.has(id) ? hidden.delete(id) : hidden.add(id); b.classList.toggle("off", hidden.has(id)); b.setAttribute("aria-pressed", !hidden.has(id)); render(); });
    box.querySelector(".mc-rng").addEventListener("click", e => { const b = e.target.closest("[data-r]"); if (!b) return; const r = RANGES.find(x => x[0] == b.dataset.r); st.r = r[0]; st.v1 = last; st.v0 = r[2] ? Math.max(first, last - r[2] * DAY) : first; st.hover = null; render(); });
    if (window.ResizeObserver) { let w = 0; new ResizeObserver(() => { if (box.isConnected && main.clientWidth !== w) { w = main.clientWidth; render(); } }).observe(main); }
    render();
  }
  return { draw };
})();
