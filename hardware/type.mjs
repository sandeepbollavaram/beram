// Draws the words that a thin box shows: every product, amount and word of the bill, in all eleven languages, and the
// figures. A browser does it, because it knows how these scripts join their letters. The fonts are the Anek family (OFL).
//
//   node hardware/type.mjs <path of playwright-core>      writes server/type/*.js

import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import ALL from '../box/words/all.js';
import { LANGUAGES } from '../core/lexicon.js';
import { amountOf } from '../core/say.js';
import { Picture } from '../server/picture.js';

const { chromium } = await import(process.argv[2].startsWith('file:') ? process.argv[2] : pathToFileURL(process.argv[2]).href), FONT = "'Anek Latin','Anek Telugu','Anek Devanagari','Anek Tamil','Anek Kannada','Anek Malayalam','Anek Gujarati','Anek Bangla','Anek Gurmukhi','Anek Odia',sans-serif";
const goods = ['vegetables', 'kirana'].flatMap((k) => JSON.parse(readFileSync(new URL(`../shops/${k}.json`, import.meta.url), 'utf8')).goods), units = [...new Set(goods.map((g) => g.unit))], PARTS = [0.25, 0.5, 0.75, 1, 1.5, 2.5];
const b = await chromium.launch({ channel: 'chrome' }), page = await b.newPage(); await page.setContent(`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${FONT.match(/Anek \w+/g).map((f) => `family=${f.replace(' ', '+')}:wght@500;600;700;800`).join('&')}&display=block"><body>`);
/** [[text, size, weight, widest]] -> pictures with three steps of ink. The height is the same for one size, so that lines stand straight. */
const draw = async (list) => (await page.evaluate(async ([list, FONT]) => {
  await Promise.all([...new Set(list.map(([, s, w]) => `${w} ${s}px`))].map((f) => document.fonts.load(`${f} ${FONT}`, list.map(([t]) => t).join(' ')))); await document.fonts.ready;
  const out = [], c = document.createElement('canvas'), pen = c.getContext('2d', { willReadFrequently: true });
  for (const [text, size, weight, widest = 0, middle = false] of list) {
    pen.font = `${weight} ${size}px ${FONT}`; const lines = [], wide = (s) => pen.measureText(s).width; for (const w of text.split(' ')) { const last = lines.at(-1); if (last !== undefined && (!widest || wide(`${last} ${w}`) <= widest)) lines[lines.length - 1] += ` ${w}`; else lines.push(w); }
    const step = Math.round(size * 1.42), w = Math.ceil(Math.max(...lines.map((l) => { const m = pen.measureText(l); return Math.max(m.width, m.actualBoundingBoxRight) + Math.max(0, m.actualBoundingBoxLeft); }))) + 2, h = step * lines.length; c.width = w; c.height = h; pen.font = `${weight} ${size}px ${FONT}`; pen.fillStyle = '#000'; pen.textAlign = middle ? 'center' : 'left';
    lines.forEach((l, i) => pen.fillText(l, middle ? w / 2 : 1 + Math.max(0, pen.measureText(l).actualBoundingBoxLeft), i * step + Math.round(size * 1.0))); const { data } = pen.getImageData(0, 0, w, h); out.push([w, h, Array.from({ length: w * h }, (_, i) => Math.min(3, Math.floor(data[i * 4 + 3] / 64 + 0.25))), Math.round(wide(text))]);
  }
  return out;
}, [list, FONT])).map(([w, h, dots, step]) => ({ p: [w, h, new Picture(w, h, Uint8Array.from(dots)).text()], step }));
const head = '// Drawn by hardware/type.mjs. Do not change it by hand.\n', save = (name, all) => { const text = `${head}export default ${JSON.stringify(all)};\n`; writeFileSync(new URL(`../server/type/${name}.js`, import.meta.url), text); return text.length; };

// figures and Latin letters: also for names that nobody has drawn
const letters = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).concat('₹', '×', '−', '№'), face = async (size, weight, set) => Object.fromEntries((await draw(set.map((l) => [l, size, weight]))).map(({ p, step }, i) => [set[i], [...p, step]]));
const [[logo], sizes] = [await draw([['బేరం', 92, 800]]), [await face(19, 600, letters), await face(26, 700, letters), await face(74, 800, [...'0123456789₹,.'])]];
let all = save('latin', { small: sizes[0], text: sizes[1], big: sizes[2], logo: logo.p });
for (const l of Object.keys(LANGUAGES)) {
  const w = ALL[l], list = [...goods.map((g) => [`g ${g.id}`, g.names[l] ?? g.names.en, 26, 700]), ...units.flatMap((u) => [...PARTS.map((n) => [`a ${n} ${u}`, amountOf(n, u, l), 19, 600]), [`u ${u}`, amountOf(2, u, l).replace(/^[\d.]+\s*/, ''), 19, 600]]),
    ...['total', 'less', 'cash', 'book', 'thanks'].map((k, i) => [k, w.bill[i], i === 4 ? 19 : 26, 700, i === 4 ? 280 : 0, i === 4]), ['hint', w.box.hint[0], 23, 600, 250, true], ...['again', 'away', 'wait'].map((k) => [k, w.box[k], 23, 700, 270, true])];
  const pictures = await draw(list.map(([, ...x]) => x)); all += save(l, Object.fromEntries(list.map(([k], i) => [k, pictures[i].p])));
}
await b.close(); console.log(`${Math.round(all / 1024)} KB for ${Object.keys(LANGUAGES).length} languages`);
