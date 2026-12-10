#!/usr/bin/env node
// Draws the site's woodcut-style pictures and writes them to assets/art.svg as one file of <symbol>s.
//
//   node scripts/make-art.js
//
// Every picture is line art in one ink colour on a "paper" panel, so it follows the light and dark themes:
// lines use currentColor (set by the CSS variable --ink) and panels use the CSS variable --paper.
// The hatching patterns are defined once at the top. site.js puts the file into each page, and the pages
// show a picture with <svg class="tart"><use href="#art-smith"></use></svg>.
//
// Pictures: art-town (the Home banner, 1200 × 230); a 240 × 160 scene for each craft (art-smith … art-carp)
// and for Farming, Loadouts, Prices, Market and the "not found" page; em-* (the 64 × 64 emblems on the
// Home cards); ic-* (24 × 24 line icons for the crafts).
"use strict";
const fs = require("fs"), path = require("path");
const OUT = path.join(__dirname, "..", "assets", "art.svg");

const INK = 'stroke="currentColor"', P = 'style="fill:var(--paper)"';
const H1 = 'fill="url(#ah1)"', H2 = 'fill="url(#ah2)"', H3 = 'fill="url(#ah3)"';

// ---------- parts of a 240 × 160 scene ----------
const frame = `<rect x="3" y="3" width="234" height="154" ${P} ${INK} stroke-width="2.5"/><rect x="8" y="8" width="224" height="144" fill="none" ${INK} stroke-width=".8"/>`;
const ground = `<path d="M8 128Q120 120 232 126V152H8Z" ${H1} ${INK} stroke-width="1.4"/>`;
// a worker standing at x, facing right; arms are drawn by each scene
function worker(x, hat = "hood") {
  const head = `<circle cx="${x + 2}" cy="40" r="8" ${P} ${INK} stroke-width="2"/>`;
  const top = hat === "cap"
    ? `<path d="M${x - 7} 37Q${x + 2} 24 ${x + 11} 37Z" fill="currentColor"/>`
    : `<path d="M${x - 6} 37Q${x + 2} 21 ${x + 12} 34Q${x + 4} 30 ${x - 6} 37Z" fill="currentColor"/>`;
  const body = `<path d="M${x - 6} 52L${x + 10} 52L${x + 14} 92L${x - 10} 92Z" ${H1} ${INK} stroke-width="2" stroke-linejoin="round"/>`;
  const belt = `<path d="M${x - 8} 71H${x + 12}" ${INK} stroke-width="2.2"/>`;
  const legs = `<path d="M${x - 4} 92L${x - 8} 126M${x + 8} 92L${x + 14} 126" ${INK} stroke-width="2.6" stroke-linecap="round" fill="none"/>`;
  return head + top + body + belt + legs;
}
const lines = (d, w = 2) => `<path d="${d}" fill="none" ${INK} stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const shape = (d, fill = P, w = 2) => `<path d="${d}" ${fill} ${INK} stroke-width="${w}" stroke-linejoin="round"/>`;
const scene = (id, label, inner) => `<symbol id="${id}" viewBox="0 0 240 160"><title>${label}</title>${frame}${inner}</symbol>`;

const S = [];
// ---------- crafts ----------
S.push(scene("art-smith", "A smith hammering iron on an anvil", ground + worker(60) +
  shape("M112 126H164L158 116H146V108H172Q172 96 158 94H118Q122 106 134 108V116H120Z", H1) +
  shape("M128 90H156V95H128Z") +
  lines("M68 58L86 40") + lines("M86 40L96 22", 3) + `<rect x="88" y="16" width="18" height="8" transform="rotate(29 97 20)" fill="currentColor"/>` +
  lines("M58 62L98 88") + lines("M98 88L128 91M98 90L128 94", 1.6) +
  lines("M146 84l6-8M156 88l9-4M140 82l-2-9M160 94l8 2", 1.4)));
S.push(scene("art-armour", "An armourer hammering a helmet on a stake", ground + worker(56, "cap") +
  shape("M138 126H162L158 116H142Z", H1) + lines("M150 116V96", 3) +
  shape("M131 96Q131 64 150 62Q169 64 169 96Z") + lines("M133 84H167", 2.4) + lines("M150 62V96", 1.2) +
  lines("M138 74q4-6 8-8", 1.2) +
  lines("M64 58L92 42") + lines("M92 42L112 34", 2.6) + `<rect x="107" y="29" width="12" height="8" transform="rotate(68 113 33)" fill="currentColor"/>` +
  lines("M54 62L94 78") + lines("M122 52l-4-8M128 56l6-6", 1.4)));
S.push(scene("art-tailor", "A tailor cutting cloth with shears", ground + worker(50) +
  shape("M96 94H214V100H96Z", H2) + lines("M104 100L98 126M206 100L212 126", 2.4) +
  shape("M108 94Q140 84 172 94L178 114Q150 108 118 116Z") + lines("M128 92L126 112M146 89L146 110M162 90L166 111", 1) +
  lines("M58 58L98 74") + lines("M98 68L120 84M98 82L120 68", 2.2) +
  `<circle cx="95" cy="66" r="3.2" fill="none" ${INK} stroke-width="1.6"/><circle cx="95" cy="84" r="3.2" fill="none" ${INK} stroke-width="1.6"/>` +
  lines("M48 62L76 80") +
  `<ellipse cx="196" cy="118" rx="14" ry="8" ${H3} ${INK} stroke-width="1.8"/><ellipse cx="208" cy="118" rx="3" ry="8" ${P} ${INK} stroke-width="1.6"/>`));
S.push(scene("art-bow", "A bowyer stringing a longbow", ground + worker(56) +
  lines("M146 22Q182 74 146 128", 3.2) + lines("M146 22L146 128", 1) +
  lines("M64 58L144 52") + lines("M54 64L146 96") +
  shape("M188 126L198 76L208 78L200 126Z", H1) + lines("M199 76L203 52M204 77L210 54M196 76L194 54", 1.4) +
  lines("M200 52l3 4 3-4M207 54l3 4 2-5M191 54l3 4 3-4", 1.2)));
S.push(scene("art-jewel", "A jeweller holding up a ring beside a balance", ground + worker(54, "cap") +
  shape("M104 100H222V126H104Z", H3) + lines("M104 100H222", 2.4) +
  lines("M178 100V60M158 60H198", 2) + `<circle cx="178" cy="58" r="2.5" fill="currentColor"/>` +
  shape("M158 60L150 78H166Z") + shape("M198 60L190 78H206Z") +
  lines("M62 58L106 48") + `<circle cx="113" cy="44" r="6" fill="none" ${INK} stroke-width="2"/>` +
  shape("M113 30l5 5-5 5-5-5z", 'fill="currentColor"', 1) +
  shape("M128 96l4 4-4 4-4-4zM140 96l3 3-3 3-3-3z", P, 1.4) +
  lines("M52 62L96 80")));
S.push(scene("art-brew", "A brewer stirring a mash tun", ground + worker(52, "cap") +
  shape("M120 126L126 80H198L204 126Z", H3) + lines("M124 96H200M122 112H202", 2.4) + lines("M126 80H198", 2.6) +
  lines("M60 58L116 62") + lines("M50 64L112 74") + lines("M104 44L158 100", 3) +
  lines("M152 74q-6-8 0-14q6-6 0-14M176 72q-5-7 0-12q5-5 0-11", 1.4)));
S.push(scene("art-alch", "An alchemist with a still on a furnace", ground + worker(52) +
  shape("M128 126V96H192V126Z", H2) + shape("M146 126V112Q160 100 174 112V126Z", 'fill="currentColor"') +
  shape("M150 126q4-10 7-3q3-9 6 0q4-8 7 3Z") +
  `<circle cx="160" cy="80" r="14" ${P} ${INK} stroke-width="2"/>` + lines("M160 66V56Q178 48 200 66", 2.2) +
  `<circle cx="206" cy="80" r="9" ${P} ${INK} stroke-width="2"/>` + lines("M200 92L198 126M212 92L214 126", 1.6) +
  lines("M60 58L94 44") + shape("M92 28h7v6l6 13h-19l6-13z") + lines("M50 64L80 82")));
S.push(scene("art-cook", "A cook stirring a pot over a fire", ground + worker(50) +
  lines("M128 126L160 46L192 126", 2.4) + lines("M160 46V70", 1.6) +
  shape("M140 70H180Q182 100 160 104Q138 100 140 70Z", H1) + lines("M138 70H182", 2.6) +
  shape("M144 126q5-16 11-6q4-13 10 0q6-11 10 6Z") + lines("M136 126L184 120M138 120L186 126", 2.2) +
  lines("M58 58L126 72") + lines("M112 48L150 84", 2.4) + `<ellipse cx="152" cy="86" rx="5" ry="3" fill="currentColor"/>` +
  lines("M48 64L100 78")));
S.push(scene("art-carp", "A carpenter sawing a plank on a trestle", ground + worker(62) +
  shape("M96 86H216V96H96Z", H2) + lines("M110 96L102 128M110 96L118 128M198 96L190 128M198 96L206 128", 2) +
  lines("M68 58L92 72L104 80") + lines("M58 60L80 78") +
  shape("M100 66L140 100L146 92L106 58Z") + lines("M108 70l3-3M114 75l3-3M120 80l3-3M126 85l3-3M132 90l3-3", 1.2) +
  lines("M98 62L90 54", 3) + lines("M150 128q6-8 14-2q6-6 12 2", 1.4)));

// ---------- pages ----------
S.push(scene("art-farm", "A sower casting seed over a ploughed field", ground +
  lines("M92 140L232 128M110 146L232 136M128 152L232 144", 1.2) + worker(56) +
  lines("M64 58L94 38") + `<ellipse cx="50" cy="80" rx="10" ry="12" ${H3} ${INK} stroke-width="1.8"/>` + lines("M44 54L52 70", 1.6) +
  `<g fill="currentColor"><circle cx="102" cy="40" r="1.6"/><circle cx="110" cy="46" r="1.6"/><circle cx="106" cy="54" r="1.6"/><circle cx="118" cy="52" r="1.6"/><circle cx="114" cy="62" r="1.6"/><circle cx="124" cy="60" r="1.6"/><circle cx="122" cy="70" r="1.6"/></g>` +
  `<circle cx="196" cy="40" r="12" ${P} ${INK} stroke-width="2"/>` + lines("M196 20v-6M196 60v6M176 40h-6M216 40h6M182 26l-4-4M210 26l4-4M182 54l-4 4M210 54l4 4", 1.6)));
S.push(scene("art-armoury", "Armour on a stand with a sword and shield", ground +
  shape("M104 126H136L130 118H110Z", H1) + lines("M120 118V44", 3) + lines("M96 60H144", 2.6) +
  shape("M100 62Q120 56 140 62L136 100Q120 106 104 100Z") + lines("M120 60V102", 1.2) + lines("M104 80Q120 84 136 80", 1.2) +
  shape("M106 46Q106 22 120 20Q134 22 134 46Z", H1) + lines("M108 38H132", 2.6) +
  shape("M168 64H206V92Q206 116 187 124Q168 116 168 92Z") + shape("M187 64V124Q206 116 206 92V64Z", H1) +
  lines("M62 126L80 32", 2.6) + lines("M66 56L88 62", 2.6) + `<circle cx="82" cy="27" r="3" fill="currentColor"/>`));
S.push(scene("art-scales", "A merchant's balance with coins and a purse", ground +
  shape("M130 126H170L164 118H136Z", H1) + lines("M150 118V44", 3) + lines("M104 50H196", 2.6) + `<circle cx="150" cy="44" r="3" fill="currentColor"/>` +
  lines("M106 50L94 84M106 50L118 84M194 50L182 84M194 50L206 84", 1.2) +
  shape("M88 84H124Q120 94 106 94Q92 94 88 84Z", H1) + shape("M176 84H212Q208 94 194 94Q180 94 176 84Z", H1) +
  `<ellipse cx="106" cy="80" rx="8" ry="3" ${P} ${INK} stroke-width="1.6"/><ellipse cx="106" cy="76" rx="8" ry="3" ${P} ${INK} stroke-width="1.6"/>` +
  `<g ${INK} stroke-width="1.6" style="fill:var(--paper)"><ellipse cx="44" cy="124" rx="12" ry="4"/><ellipse cx="44" cy="119" rx="12" ry="4"/><ellipse cx="44" cy="114" rx="12" ry="4"/><circle cx="66" cy="112" r="9"/></g><circle cx="66" cy="112" r="5.5" fill="none" ${INK} stroke-width="1"/>` +
  shape("M200 126Q186 126 188 112Q190 102 200 104Q210 102 212 112Q214 126 200 126Z", H3) + lines("M194 104L200 98L206 104", 1.8)));
S.push(scene("art-stall", "A market stall with a buyer", ground + worker(46, "cap") +
  lines("M92 126V54M214 126V54", 2.6) +
  shape("M86 54L92 36H214L220 54Z", H2) +
  shape("M86 54q8.5 10 17 0q8.5 10 17 0q8.5 10 17 0q8.5 10 17 0q8.5 10 17 0q8.5 10 17 0q8.5 10 17 0q8.5 10 17 0Z") +
  shape("M92 96H214V104H92Z", H2) +
  shape("M104 96Q104 80 118 80Q132 80 132 96Z", H3) + shape("M146 96V84Q146 78 152 78Q158 78 158 84V96Z") + lines("M152 78V72", 1.6) +
  `<g ${INK} stroke-width="1.6" style="fill:var(--paper)"><ellipse cx="186" cy="94" rx="10" ry="3"/><ellipse cx="186" cy="90" rx="10" ry="3"/><ellipse cx="186" cy="86" rx="10" ry="3"/></g>` +
  lines("M54 58L86 72") + lines("M44 62L62 82")));
S.push(scene("art-signpost", "A signpost at a crossroads", ground +
  lines("M8 146Q90 128 150 132T232 126", 1.2) +
  shape("M112 126H128L124 118H116Z", H1) + lines("M120 118V34", 3.2) +
  shape("M122 42H178L186 49L178 56H122Z") + lines("M132 49H168", 1.2) +
  shape("M118 64H64L56 71L64 78H118Z") + lines("M74 71H108", 1.2) +
  shape("M122 84H170L177 90L170 96H122Z") + lines("M132 90H162", 1.2) +
  lines("M196 44q5-4 10 0q5-4 10 0", 1.6)));

// ---------- the Home banner: Kuttenberg's mines, St Barbara's and the mint ----------
// no frame here: the page draws it, so the picture can be cropped at the sides on narrow screens
S.push(`<symbol id="art-town" viewBox="0 0 1200 230" preserveAspectRatio="xMidYMid slice"><title>Kuttenberg: the mines on the hill, St Barbara's, and the mint striking groschen</title>` +
  `<rect x="0" y="0" width="1200" height="230" ${P}/>` +
  `<path d="M0 140Q120 70 260 112T520 108T800 96T1200 118V230H0Z" ${H3} ${INK} stroke-width="1.5"/>` +
  `<path d="M0 186Q260 168 560 182T1200 176V230H0Z" ${H1} ${INK} stroke-width="2"/>` +
  lines("M150 118L190 44L230 118M162 96H218", 2.4) + `<circle cx="190" cy="44" r="17" fill="none" ${INK} stroke-width="2.4"/>` +
  lines("M190 27V61M173 44H207M178 32L202 56M202 32L178 56M207 44V124", 2.2) + `<rect x="194" y="118" width="28" height="9" fill="currentColor"/>` +
  `<circle cx="290" cy="118" r="6" ${P} ${INK} stroke-width="2.2"/>` + lines("M282 116L290 104L298 116M290 124L286 150L280 172M288 150L298 172M289 130L306 120L318 98M306 92Q320 90 330 104", 2.2) +
  shape("M283 126L297 126L294 152L284 152Z", H1, 1.6) +
  `<circle cx="430" cy="128" r="5.5" ${P} ${INK} stroke-width="2"/>` + lines("M423 126L430 115L437 126M430 133L428 156L422 176M429 156L438 176M430 140L446 150L456 142", 2) + shape("M424 135L436 135L434 158L425 158Z", H1, 1.4) +
  `<rect x="350" y="150" width="48" height="22" ${H2} ${INK} stroke-width="2"/><circle cx="360" cy="176" r="6" ${P} ${INK} stroke-width="2"/><circle cx="388" cy="176" r="6" ${P} ${INK} stroke-width="2"/>` +
  lines("M354 150Q362 138 370 146Q378 136 386 146Q392 140 396 150", 2) +
  shape("M560 120L584 62L608 120Z", H1) + shape("M596 120L624 46L652 120Z", H1) + shape("M640 120L664 62L688 120Z", H1) +
  lines("M624 46V30M618 36H630M584 62V52M664 62V52", 2) +
  shape("M556 120H692V180H556Z") + lines("M574 176V146Q582 134 590 146V176M616 176V140Q624 126 632 140V176M658 176V146Q666 134 674 146V176", 2) +
  shape("M820 178V118L866 88L912 118V178Z") + shape("M820 118L866 88L912 118Z", H2) +
  `<rect x="890" y="80" width="12" height="28" ${H2} ${INK} stroke-width="2"/>` + lines("M896 74q-8-10 2-18q10-8 0-18q-8-10 4-18", 1.6) +
  shape("M854 178V150Q866 136 878 150V178Z", 'fill="currentColor"') + lines("M832 136h12v14h-12zM888 136h12v14h-12z", 1.6) +
  shape("M988 168H1052L1046 158H1030V150H1060Q1060 140 1048 138H994Q1000 150 1012 150V158H996Z", H1, 2.2) +
  lines("M1036 92L1006 124", 3) + `<rect x="1028" y="80" width="22" height="12" transform="rotate(42 1039 86)" fill="currentColor"/>` +
  `<circle cx="1022" cy="134" r="9" ${P} ${INK} stroke-width="2.2"/><circle cx="1022" cy="134" r="5.5" fill="none" ${INK} stroke-width="1"/>` +
  lines("M1002 116l-8-6M1040 120l10-5M1022 110v-9", 1.6) +
  `<g ${INK} stroke-width="1.6" style="fill:var(--paper)"><ellipse cx="1110" cy="172" rx="16" ry="5"/><ellipse cx="1110" cy="166" rx="16" ry="5"/><ellipse cx="1110" cy="160" rx="16" ry="5"/><ellipse cx="1140" cy="174" rx="16" ry="5"/><ellipse cx="1140" cy="168" rx="16" ry="5"/></g>` +
  `</symbol>`);

// ---------- Home card emblems (64 × 64, in a silver ring) ----------
const ring = `<circle cx="32" cy="32" r="30" fill="none" style="stroke:var(--coin)" stroke-width="2"/>`;
const em = (id, inner) => `<symbol id="${id}" viewBox="0 0 64 64">${ring}${inner}</symbol>`;
S.push(em("em-craft", shape("M14 44H50L46 38H38V34H52Q52 28 44 27H18Q22 34 28 34V38H18Z", H1, 1.8) + lines("M40 12L28 24", 2.6) + `<rect x="36" y="7" width="12" height="7" transform="rotate(45 42 10)" fill="currentColor"/>`));
S.push(em("em-farm", lines("M32 52V22M26 52L30 26M38 52L34 26M22 50L28 28M42 50L36 28", 1.8) + lines("M24 40Q32 44 40 40", 2.4) + lines("M32 22q-3-5 0-10q3 5 0 10M28 26q-5-3-4-9q4 3 4 9M36 26q5-3 4-9q-4 3-4 9", 1.6)));
S.push(em("em-armour", shape("M18 40Q18 16 32 14Q46 16 46 40L42 46H22Z", H2, 1.8) + lines("M22 30H42", 3) + lines("M32 14V46", 1.4)));
S.push(em("em-scales", lines("M32 14V48M24 48H40M16 22H48", 1.8) + shape("M16 22L10 36H22ZM48 22L42 36H54Z", P, 1.8) + `<circle cx="32" cy="13" r="2.5" fill="currentColor"/>`));
S.push(em("em-coins", `<g ${INK} stroke-width="1.8" style="fill:var(--paper)"><ellipse cx="26" cy="44" rx="10" ry="4"/><ellipse cx="26" cy="39" rx="10" ry="4"/><ellipse cx="26" cy="34" rx="10" ry="4"/><circle cx="42" cy="28" r="9"/></g><circle cx="42" cy="28" r="5.5" fill="none" ${INK} stroke-width="1"/>`));

// ---------- craft icons (24 × 24 lines) ----------
const ICONS = {
  fav: "M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6L3.4 9.3l6-.7z",
  smith: "M3 17h14l-2-3h-3v-2h6q0-3-3-3H5q1 3 4 3v2H5zM15 3l-5 5",
  armour: "M5 15Q5 4 12 3q7 1 7 12l-2 4H7zM6 10h12M12 3v16",
  tailor: "M5 19L18 6M16 4a2 2 0 1 1 4 4M5 19q-2-6 4-8t4-7",
  bow: "M6 3q12 9 0 18M6 3v18M3 12h16M16 10l3 2-3 2",
  jewel: "M12 21a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM9 9l3-5 3 5",
  brew: "M6 4h12l1 8-1 8H6l-1-8zM5.5 8h13M5.5 16h13",
  alch: "M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7 15h10",
  cook: "M4 10h16v3a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6zM2 10h20M9 6q0-2 1-3M14 6q0-2 1-3",
  carp: "M3 15l10-10 6 6-10 10zM7 11l2 2M10 8l2 2M13 5l2 2",
};
for (const [k, d] of Object.entries(ICONS)) S.push(`<symbol id="ic-${k}" viewBox="0 0 24 24"><path d="${d}" fill="none" ${INK} stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></symbol>`);

const defs = `<defs>` +
  `<pattern id="ah1" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="5" stroke="currentColor" stroke-width="1.1"/></pattern>` +
  `<pattern id="ah2" width="4" height="4" patternUnits="userSpaceOnUse"><line x1="0" y1="2" x2="4" y2="2" stroke="currentColor" stroke-width=".8"/></pattern>` +
  `<pattern id="ah3" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)"><line x1="0" y1="0" x2="0" y2="7" stroke="currentColor" stroke-width=".7"/></pattern>` +
  `</defs>`;
const svg = `<svg xmlns="http://www.w3.org/2000/svg">\n<!-- Woodcut-style pictures for KCD Tools. Written by scripts/make-art.js; change that script, not this file. -->\n${defs}\n${S.join("\n")}\n</svg>\n`;
fs.writeFileSync(OUT, svg);
console.log(`Wrote ${path.relative(process.cwd(), OUT)}: ${S.length} pictures, ${(svg.length / 1024).toFixed(1)} KB.`);
