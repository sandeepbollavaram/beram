// Which language was that? The letters do not tell: an ear that listens in Telugu writes everything in Telugu letters.
// So the words are asked.

import { alphabet } from './letters.js';
import { apart, LANGUAGES, meanings } from './lexicon.js';
import { pieces, split } from './hear.js';
import { loose, sound } from './letters.js';

/** -> 'te', 'hi', … or null if the words belong to several languages or to none. */
export function tongue(text, shelf) {
  const { words } = split(text), score = Object.fromEntries(Object.keys(LANGUAGES).map((l) => [l, 0])), letters = alphabet(text);
  if (!words.length || !letters) return null; if (LANGUAGES[letters] && apart(text)) return letters; // nobody else writes in these
  for (const { text: word } of words) {
    if (/^\d/.test(word)) continue;
    const found = new Set(meanings(word, shelf.index.at).filter((m) => m.k !== 'fill' || word.length > 2).map((m) => m.language));
    for (const l of found) score[l] += 1 / found.size;
  }
  for (const p of pieces(words, shelf.index)) {
    if (p.k !== 'good') continue;
    const said = loose(sound(words[p.at].text)), names = shelf.goods.get(p.ids[0]).names;
    for (const l of Object.keys(score)) if (names[l] && loose(sound(names[l].split(' ')[0])).slice(0, 4) === said.slice(0, 4)) score[l] += 1;
  }
  if (letters === 'hi' || letters === 'ta' || letters === 'kn') score[letters] += 2; // nobody writes Telugu in these
  if (letters === 'en') score.en += 0.5;
  const [[best, most], [, second]] = Object.entries(score).sort((a, b) => b[1] - a[1]);
  if (letters === 'hi' && (best === 'hi' || best === 'mr')) { // the same letters: whose words are they?
    const sure = (l, at) => words.filter(({ text: w }) => meanings(w, at).some((m) => !m.guess && m.language === l)).length, hindi = sure('hi', null), marathi = sure('mr', 'mr'); return hindi === marathi ? (shelf.index.at === 'mr' ? 'mr' : 'hi') : hindi > marathi ? 'hi' : 'mr';
  }
  return most >= 1 && most >= second + 0.5 ? best : null;
}

/** The same, with what the model believes. It hears Telugu in "நீங்க யாரு?" now and then; so it may only overrule the words with a word that is really in its language. */
export function spoken(text, shelf, model = null) {
  const words = tongue(text, shelf); if (!model || !words || model === words) return model ?? words;
  return split(text).words.some(({ text: w }) => { const own = new Set(meanings(w, shelf.index.at).filter((m) => !m.guess).map((m) => m.language)); return own.has(model) && !own.has(words); }) ? model : words;
}
