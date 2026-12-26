// The one screen that the box has to know by itself: how to get into its Wi-Fi. Writes beram/pictures.h
//   node hardware/program/pictures.mjs
import { writeFileSync } from 'node:fs';
import { qr } from '../../core/qr.js';
import { INK, Picture, RED, WHITE } from '../../server/picture.js';
import { set } from '../../server/screen.js';
import FIGURES from '../../server/type/latin.js';

const to = new Picture(320, 480), middle = (p, y, c) => to.put(p, Math.round((320 - p.w) / 2), y, c), rows = qr('WIFI:T:nopass;S:Beram;;'), n = rows.length + 6, dot = Math.floor(190 / n), wide = n * dot, x0 = Math.round((320 - wide) / 2);
to.fill(x0, 14, wide, wide, WHITE, 10); rows.forEach((r, y) => r.forEach((on, x) => { if (on) to.fill(x0 + (x + 3) * dot, 14 + (y + 3) * dot, dot, dot, INK + 2); }));
middle(set('1   Wi-Fi: Beram'), 214, INK); middle(set('2   192.168.4.1'), 254, INK); middle(set('3'), 300, INK); const codeY = 338, codeX = Math.round((320 - 4 * Picture.read(FIGURES.big['0']).w) / 2); middle(set('Beram', 'small'), 444, RED);
const bytes = (p) => { const b = p.bytes(); return `{${Array.from(b).join(',')}}`; }, digits = [...'0123456789'].map((d) => { const p = Picture.read(FIGURES.big[d]), w = Picture.read(FIGURES.big['0']).w, own = new Picture(w, p.h).put(p, Math.round((w - p.w) / 2), 0, INK); return own; });
writeFileSync(new URL('./beram/pictures.h', import.meta.url), `// Drawn by hardware/program/pictures.mjs. Do not change it by hand.\n#pragma once\n#include <Arduino.h>\n\nconstexpr int SETUP_CODE_X = ${codeX}, SETUP_CODE_Y = ${codeY};\nconst uint8_t SETUP[] = ${bytes(to)};\nstruct Digit { const uint8_t *runs; size_t size; int w, h; };\n${digits.map((p, i) => `const uint8_t D${i}[] = ${bytes(p)};`).join('\n')}\nconst Digit DIGITS[] = {${digits.map((p, i) => `{D${i}, sizeof D${i}, ${p.w}, ${p.h}}`).join(', ')}};\n`);
export default to;
