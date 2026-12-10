# Link preview picture

When someone posts a link to the site in Discord, Facebook, X or a chat app, the app shows the picture named in each page's `og:image` tag. That picture is made from `card.html` in this folder. It uses the site's own fonts, colours, recipes and market prices, so its numbers are real on the day it's made.

## Remaking it

1. In the repository folder, start a local server: `python3 -m http.server 8123`
2. Open <http://localhost:8123/docs/social/card.html> in Chrome and set the window, or the device toolbar in DevTools, to exactly 1200 × 630.
3. Take a screenshot of the page. In DevTools, open the command menu (Ctrl+Shift+P, or ⌘⇧P on a Mac) and choose "Capture screenshot".
4. Save it as `assets/social-YYYY-MM.png` with today's year and month. **Use a new name each time.** Discord and other apps save the picture under its address, so they only fetch a new picture when the address changes.
5. Update the `og:image` and `twitter:image` addresses in the six pages: index, crafting, farming, loadouts, prices and market. Then delete the old picture.

Apps also save the preview for each page address. Links posted before the change keep the old picture, and a new post may take a few hours to show the new one.
