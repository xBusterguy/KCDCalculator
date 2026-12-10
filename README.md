# KCD Tools

[![Check recipes](https://github.com/xBusterguy/KCDCalculator/actions/workflows/check-recipes.yml/badge.svg)](https://github.com/xBusterguy/KCDCalculator/actions/workflows/check-recipes.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Calculators for **KCD Roleplay** (Kingdom Come: Deliverance II): work out what things cost to craft, which crops earn the most, and what a full set of armour costs to make.

### 👉 [Open the site](https://xbusterguy.github.io/KCDCalculator/)

Everything runs in your browser. There is no account and nothing is sent anywhere. Your prices and settings are saved on your own device. The look is taken from Kuttenberg's silver mint: limewash and ink by day, slate by night, with a light and a dark mode in the settings menu (top right).

![KCD Tools home page](docs/screenshots/home.png)

## Crafting cost calculator

![Crafting cost calculator](docs/screenshots/crafting.png)

- All nine crafts: Smithing, Armouring, Tailoring, Bowyery, Jewelling, Alchemy, Brewing, Cooking and Carpentry (1,211 pieces).
- See each piece's cost, bench fee, selling price and profit at your markup, using the prices from the Prices page.
- Intermediate parts such as steel, leather and padding are worked out from raw materials, or use your own price.
- Filter by level and by type within each craft (for example Swords, Helmets, Furniture or Lighting), sort by any column, star favourites, and search across every craft.
- Click any piece for its details: what it is made of, what you really buy once the parts are broken down to raw materials, the bench fees at every step, and a small four-week trend line from the auction house for each material.
- Build an order with the − and + buttons and get a combined shopping list. While you have an order, a bar along the bottom keeps the totals in view, and **Copy link** makes a link that opens the same order on someone else's screen.

## Farming efficiency

![Farming efficiency](docs/screenshots/farming.png)

- Compare every crop by value per hour, value per harvest and value in a time window.
- Set your trade level, whether strips are weeded and watered and how many strips you have. Worth per load uses the same prices as everything else.
- Quick-setup buttons, a top 3 chart, and a note on how every number is worked out.

## Loadout builder

![Loadout builder](docs/screenshots/loadouts.png)

- Set up several loadouts at different crafting levels: 12 armour sections plus a weapon and a shield.
- The fill buttons pick the highest-tier pieces and prefer armour, using clothing only where a slot has no armour.
- Find a piece by name, compare loadouts side by side, and undo clears, deletes and fills.
- See what each costs to make and get a shopping list of materials.
- Copy a loadout as text or as a link, or save it as a picture.

## Prices

![Prices page](docs/screenshots/prices.png)

- One page for every material price the calculators use (124 materials, plus hemp fibre for Farming), grouped as ores, timber, hunt, herbs, farm and food, fish, rare finds and parts you can craft.
- Type your own price, or leave it empty to use the auction house average (`assets/market.js`). Each row shows which one the calculators use and how many pieces need it.
- Show only the prices you set, the ones still missing, or what your current order needs.
- Save named price sets (for example one per town), and share or bring in price lists as plain text.

## Market

![Market page](docs/screenshots/market.png)

- Prices are collected every 6 hours and every snapshot is kept. Reports can be read **by day** (each day compared with the day before, with a date picker for any earlier day) or **by week**, and a note by the title says when the prices were last updated.
- Each good has a full-history chart in the style of EVE Market Browser: a dot per day for the day's price with its low–high range, 5- and 20-day moving averages, a 5-day Donchian channel and sold-per-day bars. Drag the navigator underneath (or use 7 days, 30 days, 90 days, 1 year, All) to pick the time range, hover or tap a day for its numbers, and click a legend item to hide or show it (`assets/market-chart.js`).
- Reports by day or by week from the Kuttenberg auction houses, with prices collected every 6 hours and a chart of each good's full history: pieces sold and value traded, the biggest risers and fallers, bargains, goods running low, and observations written from the numbers (including how prices changed recipe costs).
- Every good on the market below it: search, filter by group or by signal, sort, and click a good for its price over the weeks and what is happening to it.
- A GitHub Action (`.github/workflows/market-sync.yml`) collects the data from the server's public realm data; how it is stored is in [CONTRIBUTING.md](CONTRIBUTING.md#market-data).

## Everywhere

![The guided tour highlighting a feature](docs/screenshots/tour.png)


- **Quick search**: press Ctrl K (⌘K on a Mac), or use the search button in the top bar, on any page to jump to a piece, a material or a page.
- On phones the page links sit in a bar along the bottom of the screen, and long tables turn into one line per row.
- **Roomier tables** in the settings menu, for anyone who prefers more space between rows.
- Back up and restore all your prices, orders, favourites and loadouts from the settings menu.
- Press `/` to jump to the page's own search box, Enter moves to the next price box, and there is a skip-to-content link.
- After the first visit the site is kept in your browser, so it opens instantly and works without a connection. A new version appears on the visit after it is published (`sw.js`).
- The **What's new** button in the top bar lists recent changes from `changelog.json`; a small dot shows when there is something you have not seen.
- A guided tour of every page is offered on a first visit and can be replayed any time with the **Tour** button next to Settings.
- Pages show a loading message while they build and a thin progress bar when you move to another page.

![What's new panel](docs/screenshots/whatsnew.png)

On a phone the tables become cards and the top bar fits on one row:

<img src="docs/screenshots/phone.png" alt="Crafting calculator on a phone" width="300">

## Recipes update themselves

A GitHub Action (`.github/workflows/wiki-sync.yml`) reads the [recipes page on the wiki](https://wiki.kcdroleplay.com/recipes/) every day and compares it with `assets/recipes.js`. If anything differs it opens a pull request called **Update recipes from the wiki** that lists every new, removed and changed piece. Check the list, press **Merge**, and the site updates itself.

- To check right now: open the **Actions** tab, choose **Check wiki for recipe changes**, press **Run workflow**.
- One-time setting: **Settings → Actions → General → Workflow permissions**, tick **Allow GitHub Actions to create and approve pull requests**.
- If the Action cannot read the wiki, or a change needs a person (for example a brand new material name), it opens an issue instead and explains what to do.
- You can run the same check on your own computer with `node scripts/wiki-sync.js`. Add `--apply` to rewrite `assets/recipes.js`.

## Found a mistake?

- [Report a wrong recipe or a bug](../../issues/new/choose)
- Or message **Busterguy** on Discord.

Want to fix a recipe yourself? See [CONTRIBUTING.md](CONTRIBUTING.md). All recipes are in one file, `assets/recipes.js`, and an automatic check catches typos.

## Project layout

```
index.html          home page
crafting.html       crafting cost calculator
farming.html        farming efficiency
loadouts.html       loadout builder
prices.html         the Prices page: every material price in one place
market.html         the Market page: daily and weekly reports, price charts, and every good on the auction houses
404.html            page not found
assets/site.css     the look shared by every page: colours, fonts, top bar, left rail, tables (edit styles here)
assets/fonts/       Alegreya Sans and Grenze Gotisch, hosted here so they work offline; licence in LICENSE.txt
assets/art.svg      the woodcut-style pictures (made by scripts/make-art.js; edit that, not this file)
assets/search.js    quick search (Ctrl K) on every page
assets/site.js      shared behaviour: light/dark, backup and restore, loading feedback, offline copy and updates
assets/recipes.js   every crafting recipe (edit recipes here only)
assets/market.js   suggested material prices from the auction houses (dated snapshot)
assets/market-trend.js    recent weekly averages per material for the trend lines on Crafting and Prices
assets/market-chart.js    the Market page's price chart
data/market/        the market archive (one file per month, every 6-hourly snapshot) and the daily and weekly reports
assets/pricing.js  shared price logic: groups, your price vs market, worked-out parts, trend lines (used by Prices, Crafting, Farming and the price line)
assets/categories.js   how the crafting page groups pieces into types (Swords, Helmets, Furniture...)
assets/tour.js         the guided tour (one list of steps, edit the text there)
changelog.json     the list shown by the What's new button (add new entries at the top)
sw.js               saves the site in the browser for fast repeat visits and offline use
assets/social-*.png the picture shown when a link is shared in Discord or chat (made from docs/social/card.html)
robots.txt, sitemap.xml   help search engines find the pages
scripts/            recipe checker, site checker, wiki sync and market-update
docs/screenshots/   images used in this README
docs/social/        the page the link preview picture is made from, and how to remake it
.github/            workflows, issue forms and pull request template
CONTRIBUTING.md     how to fix a recipe
LICENSE             MIT licence
```

It is a static site with no build step. To run it locally, download the repository and open `index.html`, or run `python3 -m http.server` in the folder and visit `http://localhost:8000`.

## Credits and licence

Made by **Busterguy**. Released under the [MIT licence](LICENSE). The fonts in `assets/fonts` are under the SIL Open Font License (see `assets/fonts/LICENSE.txt`).

Recipe and crop data comes from the [KCD Roleplay wiki](https://wiki.kcdroleplay.com/). This is an unofficial fan project and is not affiliated with the wiki, Warhorse Studios or Deep Silver.
