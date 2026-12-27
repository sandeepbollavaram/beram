// The account book speaks eleven languages without a language model. And whoever stands at the counter of a real shop wipes out no debt.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { split } from '../core/hear.js';
import { ledger, personIn } from '../core/ledger.js';
import { openShop, strict } from '../core/shop.js';
import { counters } from '../server/counter.js';
import { shops } from '../server/shops.js';

const who = (text, ...people) => personIn(split(text).words, people), kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8'));
test('a name is found in every script and with every ending', () => {
  for (const text of ['సీతకి', 'सीता ने', 'सीताची', 'সীতার', 'સીતાએ', 'ਸੀਤਾ ਦਾ', 'ସୀତାର', 'சீதாவுக்கு', 'ಸೀತಾ', 'സീതയുടെ', "Sita's"]) assert.equal(who(text, 'సీత', 'రాములమ్మ'), 'సీత', text);
  for (const text of ['రమేష్‌కి', 'रमेशने', 'রমেশের', 'રમેશના', 'ਰਮੇਸ਼ ਨੇ', 'രമേശിന്റെ', 'Ramesh']) assert.equal(who(text, 'रमेश', 'సీత'), 'रमेश', text);
});
test('a name that only begins alike is somebody else, and between two of the same name nobody guesses', () => {
  for (const [text, name] of [['Ramesh paid', 'Ram'], ['Raman paid', 'Ram'], ['సీతారాం', 'సీత'], ['Ramu paid', 'Ram'], ['सुनीता', 'सुनील']]) assert.equal(who(text, name), null, text);
  assert.equal(who('Sita has paid', 'Sita', 'సీత'), null); assert.equal(who('సీత రాములమ్మ', 'సీత', 'రాములమ్మ'), null);
});
test('no fact without a name, a number and a payment', () => {
  const read = (text, more) => ledger(text, { people: ['సీత'], buying: false, index: [], ...more });
  assert.deepEqual(read('Sita has paid sixty'), { do: 'back', name: 'సీత', rupees: 60 }); for (const text of ['Sita has to pay sixty', 'did Sita pay sixty?', 'Sita paid sixty and forty', 'Gopal has paid sixty', 'has paid sixty']) assert.notEqual(read(text)?.do, 'back', text); assert.equal(read('Sita has paid sixty', { buying: true }), null, 'that may be this bill');
});
async function shop(sample, settings = {}) { const rooms = shops({ store: null }), desk = counters({ rooms }), { id } = await rooms.create({ ...kind, name: 'Real', language: 'en', upi: 'me@okaxis', sample, settings, book: { Sita: 60 } }); await desk.press(id, [{ do: 'person', name: 'Sita' }], { by: 'owner' }); return { id, rooms, desk, say: (text, more) => desk.sentence(id, text, { shop: rooms.look(id), ...more }) }; }
test('at the counter of a real shop nobody wipes out a debt, asks for the debts of others or for the sales', async () => {
  const it = await shop(false), book = () => it.rooms.look(it.id).book.Sita; it.rooms.look(it.id).book.Sita = 60;
  for (const text of ['Sita has paid sixty', 'how much does Sita owe?', 'what is the total today?']) { const r = await it.say(text); assert.match(r.text, /for the owner/, text); assert.equal(book(), 60, text); }
  const r = await it.say('Sita has paid twenty', { by: 'owner' }); assert.equal(book(), 40); assert.doesNotMatch(r.text, /for the owner/);
});
test('the sample shop may try everything, and where the owner sells, the owner is there', () => {
  const facts = [{ do: 'back', name: 'Sita', rupees: 60 }]; for (const [sample, answers, stays] of [[true, 'always', true], [false, 'always', false], [false, 'never', true]]) assert.equal(strict(openShop({ ...kind, name: 'S', language: 'en', upi: '', date: '2026-12-27', sample, settings: { answers } }), facts)[0].do === 'back', stays, `${sample} ${answers}`);
});
test('two thoughts in one sentence: each is read for itself, and the sixty of Sita never becomes the price of tomatoes', async () => {
  const { understand } = await import('../core/shop.js'), shop = { ...openShop({ ...kind, name: 'S', language: 'en', upi: '', date: '2026-12-27' }), book: { Sita: 60, 'రాములమ్మ': 300 } }, facts = (text) => understand(shop, text).facts.map((f) => Object.values(f).join(' '));
  assert.deepEqual(facts('Sita has paid sixty, how much does Ramulamma owe?'), ['back Sita 60', 'tell book రాములమ్మ']); assert.deepEqual(facts('Sita paid thirty and Ramulamma paid a hundred'), ['back Sita 30', 'back రాములమ్మ 100']); assert.deepEqual(facts('సీత అరవై ఇచ్చింది, టమాటా నలభై ఐదు చేయండి'), ['back Sita 60', 'tag tomato 45']);
  assert.equal(facts('two kilos of tomatoes and a kilo of onions').length, 2); for (const [text, name] of [['रामुलम्माची', 'రాములమ్మ'], ['રામુલમ્માએ', 'రాములమ్మ']]) assert.equal(who(text, name, 'Sita'), name, text);
});
test('two thoughts get two answers, one after the other; the same answer is said once', async () => {
  const rooms = shops({ store: null }), desk = counters({ rooms }), { id } = await rooms.create({ ...kind, name: 'S', language: 'en', upi: '', sample: true }); const say = async (text, more) => (await desk.sentence(id, text, { shop: rooms.look(id), ...more })).text;
  await desk.press(id, [{ do: 'person', name: 'Fatima' }, { do: 'person', name: 'Sita' }], { by: 'owner' }); Object.assign(rooms.look(id).book, { Fatima: 80, Sita: 60 });
  assert.equal(await say('Fatima has paid fifty, tomatoes are sold out'), 'Fatima paid 50, 30 still open. No more tomato, noted.'); assert.equal(await say('Sita has paid sixty, how much does Fatima owe?'), 'Sita owes nothing now. Fatima owes 30 rupees.');
  const real = await rooms.create({ ...kind, name: 'R', language: 'en', upi: '', sample: false }); await desk.press(real.id, [{ do: 'person', name: 'Sita' }], { by: 'owner' }); const r = await desk.sentence(real.id, 'Sita has paid sixty, tomatoes are sold out', { shop: rooms.look(real.id) }); assert.equal(r.text, "That is for the owner, on the owner's phone.");
});
