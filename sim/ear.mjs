// The ear of the box is written in C++, and no board is here yet. So its very text is turned into JavaScript and listens to
// the same loud shops as the ear of the web page. Both must find the same sentences.
//   VOICES=two node sim/ear.mjs [24]
import { readFileSync } from 'node:fs';

/** hardware/program/beram/finder.h, as JavaScript. It only holds plain arithmetic, see there. */
export function translated() {
  const text = readFileSync(new URL('../hardware/program/beram/finder.h', import.meta.url), 'utf8').replace(/^#.*$/gm, ''), body = /struct Finder \{([\s\S]*?)\n\};/.exec(text)[1].replace(/\/\/.*$/gm, '');
  const fields = [...body.matchAll(/(?:float|int) (\w+)(?:\[([^\]]+)\])?(?: = ([^;]+))?;/g)].map(([, n, size, v]) => `${n}: ${size ? `new Float64Array(${size})` : v ?? 0}`);
  const js = text.replace(/struct Finder \{[\s\S]*?\n\};/, `const born = () => ({ ${fields.join(', ')} });`).replace(/constexpr (?:int|float) /g, 'const ').replace(/inline (?:void|int|float) (\w+)\(([^)]*)\)/g, (_, n, p) => `function ${n}(${p.split(',').map((x) => x.trim().split(/[\s*&]+/).at(-1)).join(', ')})`)
    .replace(/\b(?:const )?float (\w+)\[(\d+)\];/g, 'const $1 = new Float64Array($2);').replace(/\bconst (?:float|int) /g, 'const ').replace(/\b(?:float|int) (\w+ =)/g, 'let $1').replace(/\bint\(/g, 'Math.trunc(').replace(/\b(sqrt|log10|cos|sin|fmax|fmin)f\(/g, (_, n) => `Math.${n.replace(/^f/, '')}(`).replace(/(\d(?:\.\d+)?(?:e-?\d+)?)f\b/g, '$1');
  return new Function(`${js}\nreturn { born, ready, step, meant, KEEP, FRAME, NOTHING, BEGINS, GOES_ON, ENDS, WAS_NOISE };`)();
}
/** As find() in noise.js, with the ear of the box. */
export function finds(ear, sound, near = null) {
  const f = ear.born(), found = []; ear.ready(f); if (near !== null) { f.near_ = near; f.knows = 1; } let turn = null;
  for (let i = 0; i + ear.FRAME <= sound.length; i += ear.FRAME) { const what = ear.step(f, sound.subarray(i, i + ear.FRAME)), now = (i + ear.FRAME) / 16_000; if (what === ear.BEGINS) turn = { from: now - f.frames * ear.FRAME / 16_000 }; else if (what === ear.ENDS || what === ear.WAS_NOISE) { found.push({ ...turn, to: now, ...(what === ear.WAS_NOISE && { nothing: true }) }); turn = null; } }
  if (turn) found.push({ ...turn, to: sound.length / 16_000, open: true }); return { found, f };
}
if (process.argv[1]?.endsWith('ear.mjs')) {
  const { find, HARD, KINDS, nameOf, scene, usual, voices } = await import('./noise.js'), ear = translated(), near = usual(), many = Number(process.argv[2] ?? 24); let all = 0, same = 0;
  for (const kind of [...KINDS, ...HARD]) { let equal = 0; const good = [0, 0]; for (let i = 0; i < many; i++) { const s = scene(voices[(i * 7) % voices.length], 9000 + i * 13, kind), a = find(s.sound, {}, near), b = finds(ear, s.sound, near).found, whole = (l) => { const h = l.filter((x) => !x.nothing && Math.min(x.to, s.to) - Math.max(x.from, s.from) > 0.1); return h.length === 1 && Math.min(h[0].to, s.to) - Math.max(h[0].from, s.from) > 0.8 * (s.to - s.from); };
    if (a.length === b.length && a.every((x, k) => Boolean(x.nothing) === Boolean(b[k].nothing) && Math.abs(x.from - b[k].from) < 0.06 && Math.abs(x.to - b[k].to) < 0.06)) equal++; good[0] += whole(a); good[1] += whole(b); } all += many; same += equal; console.log(nameOf(kind).padEnd(52), `same ${equal}/${many}   whole sentences: page ${good[0]}, box ${good[1]}`); }
  console.log(`the two ears agree in ${same} of ${all} shops`);
}
