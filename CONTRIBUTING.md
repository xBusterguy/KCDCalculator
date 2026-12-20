# Contributing

Thanks for helping keep the recipes and tools accurate. You do not need to be a programmer to fix a recipe.

## Quickest way: tell me

- Open a **[Wrong or missing recipe](../../issues/new/choose)** issue, or
- Message **Busterguy** on Discord.

## Fixing a recipe yourself

All recipes live in one file: [`assets/recipes.js`](assets/recipes.js). The crafting page and the loadout builder both read it, so you only ever edit it in one place.

Each recipe is one line inside the `DATA` block:

```
Craft|Level|Pieces|Yield|Ingredients|Bench fee
A|7|Open bascinet|1|K2s23H10C19p3|59
```

| Field | Meaning |
| --- | --- |
| Craft | One-letter craft code (table below) |
| Level | 1 to 10 |
| Pieces | The piece name. Pieces with an identical recipe can share a line, separated by `;` |
| Yield | How many one craft makes (10 for arrows, bolts and potions that make several) |
| Ingredients | Material code followed by the amount, run together. `K2s23H10C19p3` is 2 copper ore, 23 steel, 10 hides, 19 coal and 3 padding |
| Bench fee | The "+ N gr." on the wiki, as a whole number (0 if there is none) |

Materials with a single-letter code are written as letter plus amount (`C19`). Materials with a longer id are written in braces (`{sage}2`).

After editing:

1. Change `RECIPES_UPDATED` at the top of the file to today's date.
2. Run `node scripts/check-recipes.js` (needs [Node.js](https://nodejs.org)). It catches typos such as an unknown material, a bad level or a duplicate piece. GitHub runs the same check automatically on every change.

### Craft codes

| Code | Craft |
| --- | --- |
| `S` | Smithing |
| `A` | Armouring |
| `T` | Tailoring |
| `B` | Bowyery |
| `J` | Jewelling |
| `Y` | Alchemy |
| `W` | Brewing |
| `K` | Cooking |
| `P` | Carpentry |

### Raw materials with a one-letter code

| Code | Material |
| --- | --- |
| `O` | Iron ore |
| `C` | Coal |
| `K` | Copper ore |
| `A` | Silver ore |
| `G` | Gold ore |
| `L` | Logs |
| `H` | Hides |
| `N` | Nettles |
| `R` | Pine resin |
| `W` | Owl feathers |
| `F` | Wolf pelts |
| `V` | White wolf pelts |
| `P` | River pearls |
| `U` | Pure silver nuggets |
| `M` | Meteoric iron |
| `D` | Sulphur |
| `E` | Saltpetre |
| `T` | Antlers |
| `X` | Exotic wood |
| `Z` | Tincal |
| `Q` | Dogfish skin |
| `J` | Jasper |
| `u` | Dragon claw |
| `v` | Weapon stub |

### Raw materials with a word id

| Write as | Material |
| --- | --- |
| `{tusks}` | Boar tusks |
| `{yew}` | Ancient yew staves |
| `{rantlers}` | Royal antlers |
| `{rcrystal}` | Rock crystals |
| `{barley}` | Barley |
| `{hops}` | Hops |
| `{grapes}` | Grapes |
| `{honey}` | Honey |
| `{amber}` | Amber |
| `{oak}` | Oak heartwood |
| `{aseeds}` | Ancient seeds |
| `{plums}` | Plums |
| `{mint}` | Mint |
| `{wormwood}` | Wormwood |
| `{chamomile}` | Chamomile |
| `{sage}` | Sage |
| `{thistle}` | Thistle |
| `{dandelion}` | Dandelion |
| `{belladonna}` | Belladonna |
| `{valerian}` | Valerian |
| `{wort}` | St John’s wort |
| `{eyebright}` | Eyebright |
| `{poppy}` | Poppy |
| `{ginger}` | Ginger |
| `{marigold}` | Marigold |
| `{comfrey}` | Comfrey |
| `{cobwebs}` | Cobwebs |
| `{feverfew}` | Feverfew |
| `{elder}` | Elderberry leaves |
| `{mandrake}` | Mandrake root |
| `{amandrake}` | Ancient mandrake |
| `{charcoal}` | Charcoal |
| `{flax}` | Flax |
| `{hay}` | Hay |
| `{apple}` | Apples |
| `{boletus}` | Boletus edulis |
| `{lepiota}` | Lepiota |
| `{pear}` | Pears |
| `{beet}` | Beets |
| `{carrots}` | Carrots |
| `{egg}` | Eggs |
| `{roach}` | Roach |
| `{onions}` | Onions |
| `{cabbage}` | Cabbage |
| `{hare}` | Hare meat |
| `{garlic}` | Garlic |
| `{pork}` | Pork |
| `{milk}` | Milk |
| `{horseradish}` | Horseradish |
| `{chicken}` | Chicken |
| `{mutton}` | Mutton |
| `{venison}` | Venison |
| `{beef}` | Beef |
| `{carp}` | Carp |
| `{eel}` | Eel |
| `{pike}` | Pike |
| `{boar}` | Boar meat |
| `{wmeat}` | Wolf meat |
| `{ptender}` | Pork tenderloin |
| `{btender}` | Beef tenderloin |
| `{bkidney}` | Beef kidneys |
| `{btongue}` | Beef tongue |
| `{pliver}` | Pork liver |
| `{sstomach}` | Sheep stomach |
| `{wheart}` | Wolf heart |

### Intermediate parts (worked out from raw materials unless you enter a price)

| Write as | Part | Makes | Recipe |
| --- | --- | --- | --- |
| `x` | Scrap metal | 3 | 1 iron ore, 1 coal |
| `i` | Iron | 3 | 2 iron ore, 1 coal + 1 gr. |
| `s` | Steel | 2 | 3 iron ore, 2 coal |
| `l` | Leather | 2 | 1 hides |
| `p` | Padding | 2 | 3 nettles, 1 leather |
| `b` | Bowstrings | 3 | 1 hides, 1 pine resin |
| `h` | Hafts | 2 | 2 logs, 1 pine resin |
| `c` | Copper | 1 | 2 copper ore, 1 coal |
| `f` | Frankfurt steel | 2 | 2 steel, 2 coal, 1 logs |
| `t` | Toledo steel | 2 | 2 frankfurt steel, 1 silver ore, 2 coal |
| `z` | Fastening material | 5 | 1 iron, 1 coal |
| `q` | Pig skin | 1 | 1 hides |
| `w` | Cow skin | 1 | 2 hides |
| `d` | Deer skin | 1 | 2 hides, 1 pine resin |
| `y` | Coin sword pommel | 2 | 1 iron |
| `g` | Sword guard (ordinary/straight) | 1 | 1 iron, 1 scrap metal |
| `j` | Horned sword guard | 2 | 1 steel, 1 iron |
| `e` | Reinforced sword guard | 2 | 1 steel, 1 iron |
| `m` | Pear sword pommel | 2 | 1 iron, 1 copper |
| `n` | Eight-sided sword pommel | 2 | 1 iron, 1 copper |
| `a` | Antler shards | 2 | 1 antlers |
| `o` | Decorated sword pommel | 2 | 1 copper, 2 fine silver |
| `k` | Sheet steel | 2 | 2 toledo steel, 3 coal |
| `S` | Fine silver | 2 | 1 silver ore, 1 coal |
| `r` | Rock pitch | 1 | 3 pine resin, 2 coal |
| `B` | Enamel powder | 3 | 1 copper, 1 pine resin, 1 coal |
| `I` | Acidum chloridum | 1 | 2 nettles, 1 belladonna, 1 coal |
| `Y` | Coloured gold | 2 | 1 gold ore, 1 copper, 1 fine silver |
| `{linen}` | Linen | 1 | 2 flax |
| `{malt}` | Barley malt | 3 | 1 barley |
| `{lcoal}` | Leached coal | 1 | 2 charcoal, 1 nettles |
| `{salami}` | Salami | 2 | 1 pork, 1 beef |
| `{cheese}` | Cheese | 1 | 1 milk |

### Adding a new material

- A new raw material goes in the `RAW2` list as `id:"Name"`.
- A new crafted part goes in the `INT` list as `id:["Name", yield, {ingredients}, fee]`.

Then use its id in recipes as described above.

## Other changes

The pages are plain HTML, CSS and JavaScript with no build step. Open `index.html` in a browser to try a change. Keep the `assets` folder next to the pages.

Every page shares one stylesheet and one script: `assets/site.css` (colours, top bar, title bar, the rail down the left, cards and tables) and `assets/site.js` (light/dark, backup, loading feedback, offline copy). Change the look there and all pages follow. Each page keeps only its own extra styles in a small `<style>` block.

Every page uses the same skeleton: a title bar (`<div class="tbar">`), then `<div class="layout">` holding an optional rail (`class="card rail"`) and the working area (`<div class="mc">`). On a phone the rail becomes a normal card above the content.

### Contraband

The contraband recipes come from the wiki's separate [contraband page](https://wiki.kcdroleplay.com/contraband/), not the recipes page, so they live in their own list, `CONTRA` in `assets/recipes.js`, one recipe per line: `Craft|Level|Piece|Yield|Ingredients|Coin fee|Where it's made|Habit`. The weekly wiki check doesn't read that page, so it never adds, changes or removes contraband: update `CONTRA` by hand when the page changes. `scripts/check-recipes.js` checks the list. Crafting shows contraband at the end of its craft with no selling price, because merchants don't buy it.

### The pictures

The woodcut-style pictures (the Home banner, a scene for each craft and each page, the Home card emblems and the craft icons) are drawn in code by `scripts/make-art.js`, which writes them all to `assets/art.svg`. To change one, edit the script and run `node scripts/make-art.js`. `site.js` puts that file into every page, and a page shows a picture with `<svg class="tart" aria-hidden="true"><use href="#art-smith"></use></svg>` (the names are listed at the top of the script). Lines are drawn in `currentColor` and panels in `var(--paper)`, so the colours come from `--ink` and `--paper` in `site.css` and follow the light and dark themes. The pictures are decoration: keep them `aria-hidden` and keep the words on the page doing the work.

If you add, rename or remove a file the pages load, update the `FILES` list in `sw.js` too. Run `node scripts/check-site.js` to confirm the pages, the offline list and `changelog.json` agree. GitHub runs it automatically.

## Automatic wiki check

`scripts/wiki-sync.js` compares `assets/recipes.js` with the wiki and (with `--apply`) edits only the lines that changed. The daily workflow `.github/workflows/wiki-sync.yml` runs it and opens a pull request. You can still edit `assets/recipes.js` by hand at any time; the check will simply report anything that no longer matches the wiki.

## The "What's new" list

The button in the top bar reads `changelog.json`. Add a new object at the top of `entries` (newest first) with a `date` (`YYYY-MM-DD`), a short `title` and a `changes` list in plain language. Do it in the same pull request as the change. The small dot on the button appears for visitors whenever the top entry is new to them.

## Market data

**Since 18 Dec 2026 the server's realm data needs a login**, so the 6-hourly job below can't download it (issue #69) and prices are added by hand instead; see "Adding prices with the bookmark". The job is kept for when a public address or a key comes back.

### Adding prices with the bookmark

[add-prices.html](https://xbusterguy.github.io/KCDCalculator/add-prices.html) (not linked from the menu) has a **Get KCD prices** bookmark. Drag it to the bookmarks bar once. Then, each time:

1. Sign in at account.kcdroleplay.com and click the bookmark. It fetches the Kuttenberg realm data with your login and keeps only `auction.items` (the price fields) and the time.
2. Click **Copy and open GitHub**, paste into the new file it opens in `data/inbox/`, and commit straight to `main`.
3. **Market prices added by hand** (`.github/workflows/market-inbox.yml`) checks the file (`scripts/market-inbox.js`), adds it with `scripts/market-update.js`, checks the site, removes the file from the inbox and publishes, all within a couple of minutes. A file it can't use is removed without publishing anything, and the issue "Market prices need a look" says why.

Never commit the whole saved realm data (what Ctrl+S on the API page gives you): it lists player and account names, and anything committed stays in the repository's history even after the file is removed. The inbox check refuses such a file, but by then it has been committed.

While prices are added by hand, `PAUSED` in `assets/pricing.js` holds the notice the pages show ("added by hand"). Set it to `""` when the automatic updates work again.

### Every 6 hours (while the data needed no login)

A GitHub Action, **Market prices every 6 hours** (`.github/workflows/market-sync.yml`), keeps the market data up to date. Every 6 hours (started by the outside timer below at 00:12, 06:12, 12:12 and 18:12 UTC, with GitHub's own schedule at :17 as a backup) it downloads the server's realm data from `https://account.kcdroleplay.com/api/ucp/realm?world=voice&land=kutnohorsko` (no login needed) and runs `scripts/market-update.js`, then checks the site and publishes the change. If the download fails or the data looks wrong (fewer than 60 goods, for example), it publishes nothing and opens an issue called "Market prices need a look".

- The schedule only runs while the repository variable `MARKET_SYNC` is `on` (Settings → Secrets and variables → Actions → Variables). The site's robots.txt asks bots to stay out of `/api/`, so keep the KCD Roleplay team informed of how often it reads it.
- **Run workflow** on the Actions tab runs it at any time. Tick the box to get a pull request to review instead of publishing straight away.
- GitHub starts scheduled runs late, or skips them, when it is busy, so an outside timer starts the workflow on time (below). The GitHub schedule stays on as a backup: when it runs, it skips if that 6-hour slot already has a snapshot. Turning `MARKET_SYNC` off pauses both.

### The outside timer

[cron-job.org](https://cron-job.org) (free) asks GitHub to run the workflow at 00:12, 06:12, 12:12 and 18:12 UTC, a few minutes before the backup schedule. It needs a token that can only start workflows in this repository. Only the repository owner should set this up, and the token is never put in the repository.

1. **Make the token.** On GitHub: Settings → Developer settings → Personal access tokens → **Fine-grained tokens** → Generate new token.
   - Name: `KCD Tools market timer`. Expiration: the longest offered; note the date.
   - Repository access: **Only select repositories** → `xBusterguy/KCDCalculator`.
   - Permissions → Repository permissions → **Actions: Read and write**. Leave everything else as it is.
   - Generate it and copy it. GitHub shows it only once.
2. **Make the cron job.** On cron-job.org, sign up, then Create cronjob:
   - Title: `KCD Tools market prices`
   - URL: `https://api.github.com/repos/xBusterguy/KCDCalculator/actions/workflows/market-sync.yml/dispatches`
   - Schedule: Custom, minute **12**, hours **0, 6, 12, 18**, time zone **UTC**.
   - Advanced → Request method: **POST**
   - Advanced → Headers:

     | Key | Value |
     |---|---|
     | `Accept` | `application/vnd.github+json` |
     | `Authorization` | `Bearer ` followed by the token |
     | `X-GitHub-Api-Version` | `2022-11-28` |
     | `Content-Type` | `application/json` |

   - Advanced → Request body: `{"ref":"main","inputs":{"by":"timer"}}`
   - Notifications: on, for failed runs.
3. **Test it.** Use **Test run** on cron-job.org. GitHub answers `204` (no content) when it worked, and a run of "Market prices every 6 hours" appears on the Actions tab within a minute. `401` means the token is wrong or has expired; `403` or `404` means it lacks the Actions permission or this repository; `422` means the body is wrong.

When the token expires, make a new one the same way and paste it into the `Authorization` header. Until then, the backup schedule keeps running. On the Actions tab the runs are named "Market prices (timer)", "(backup schedule)" or "(started by hand)". A timer run is skipped when the newest snapshot is less than 30 minutes old, so a retry never adds a duplicate.

### How the data is stored

Everything is in `data/market/`, as plain JSON. Every table file has the same shape: the list of goods once, then one line per snapshot with its time and one row per good, `[cheapest now, 7-day average, sold in 7 days, on sale, auction houses, best buy order, instant sale]` (`null` when unknown, or the whole row `null` when the good was not listed). Sold and the average always cover the 7 days before the snapshot.

| File | What it holds | Who reads it |
|---|---|---|
| `YYYY-MM.json` | **The archive**: every snapshot taken that month (UTC). Never deleted, never rewritten except to add. | Market page charts, loaded month by month when a chart opens |
| `latest.json` | The newest snapshot | anything that wants the current prices |
| `daily-YYYY.json` | One snapshot per day of that year (the last one taken that day) | Market page, only when you pick a day older than `recent.json` holds |
| `recent.json` | The same daily snapshots for the last 60 days | Market page: what it opens with |
| `weekly.json` | One snapshot per weekly report (a new week starts 7 days after the previous one) | Market page, "By week" reports |
| `index.json` | What exists, the newest time, the weekly report dates, and the name fixes `alias`, `items` and `ids` | Market page, `market-update.js` |

Two small files outside it are rebuilt on every run too: `assets/market.js` (the suggested prices the calculators use: the newest 7-day averages) and `assets/market-trend.js` (the weekly averages per material for the trend lines on Crafting and Prices). Every file except the archive can be rebuilt from the archive with `node scripts/market-update.js --rebuild`.

A month of 6-hourly snapshots is about 350 KB (about 50 KB as downloaded, since GitHub Pages compresses it), so the archive grows by roughly 4 MB a year in the repository. The pages never load all of it: the Market page reads the index, the weekly reports and the last 60 days (`recent.json`) when it opens, a year of daily reports only when you pick an older day, and a chart loads the month files only when you open it. The offline copy keeps the data files you have viewed, and always fetches fresh ones when online.

### Adding a snapshot by hand

Save the realm data (open the address above in a browser and save the page as `realm.json`), or copy the whole **Prices** table from the Auction houses page of the account site into a text file, then run:

```
node scripts/market-update.js realm.json
node scripts/market-update.js week.txt --time 2026-12-04T09:30Z
```

`--time` is when the data was taken (UTC); without it the script uses the current time. Running it again with the same time replaces that snapshot, and an older time is filed in the right month without touching the suggested prices. It prints every suggested price that changed.

Only `auction.items` is read from the realm data: `low` is the cheapest listing now, `avg` the 7-day average sale price, `sold` the number sold, `qty` the number on sale, `at` the number of auction houses, `order` the best buy order ("wanted at") and `instant` the instant sale price. Nothing else in that file (player names and so on) is stored.

The auction page sometimes shows a good in another player's language (`железная руда` for iron ore). The realm data also gives every good a fixed game id (`good:ore`), so `market-update.js` files each good under the English name for its id: the `ITEM` list at the top of the script, then the `items` list in `data/market/index.json` for goods that appeared later. Names in other languages already in the archive are mapped back by the script's `NAMES` list, and any archive file that still holds one is rewritten under the English name on the next run. Odd names from pasted tables are fixed in the `alias` list in `index.json`; names that do not match a site material by name alone go in its `ids` list. Prices a visitor types on the Prices page always override the suggestions, and a tick box there turns them off.
