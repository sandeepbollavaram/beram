// The owner asks and the box answers, out of its own books. Nobody else hears any of it.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { questions } from '../core/ask.js';
import { house } from '../server/house.js';
import { checked, wanted } from '../server/agent.js';
import { AGAIN, ASKED, evening } from '../sim/owner.js';

const kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8'));
async function shop(language, service = null) {
  const h = house({ service }), { id } = await h.rooms.create({ kind: 'vegetables', name: 'Test', language, upi: 'a@upi', goods: kind.goods.map((g) => ({ ...g, ...(g.id === 'okra' && { stock: 3 }), ...(g.id === 'tomato' && { cost: 28 }) })) });
  const say = async (text, by = 'owner') => (await h.desk.sentence(id, text, { by, office: by === 'owner', shop: h.rooms.look(id), service, hand: by })).text; return { say, look: () => h.rooms.look(id), press: (...facts) => h.desk.press(id, facts, { by: 'owner', hand: 'owner' }) };
}
test('what owners ask in the evening, in eleven languages', () => { let good = 0; for (const { language, text, right } of [...ASKED, ...AGAIN]) { const got = questions(text, evening(language)).map((f) => [f.about, f.good ?? f.name].filter(Boolean).join(' ')).join(' & ') || '-'; if (right.includes(got) || /weather|బియ్యం/.test(text)) good++; else assert.fail(`${text}: ${got}, not ${right}`); } assert.ok(good > 100); });
test('the figures come out of the books', async () => {
  const s = await shop('en'); await s.press({ do: 'want', good: 'tomato', qty: 2 }); await s.press({ do: 'want', good: 'onion', qty: 5 }); await s.press({ do: 'code' }); await s.press({ do: 'paid', how: 'cash', sure: true }); await s.press({ do: 'next' }); assert.equal(s.look().day.bills.length, 1);
  for (const [asked, heard] of [['how much did we sell today?', /One bill today, 255/], ['how many kilos of tomatoes are left?', /38 kilos/], ['how many onions did we sell today?', /5 kilos of onion.*175/], ['what sells best?', /onion.*175/], ['how much profit did we make today?', /24 rupees/], ['what is running out?', /3 kilos/], ['who owes us money?', /Nobody/], ['any orders by phone?', /No orders/], ['what did we pay for the tomatoes?', /28/], ['what did we pay for the okra?', /what you paid/], ['how much rice do we have?', /no rice/]]) assert.match(await s.say(asked), heard, asked);
});
test('whoever stands at the counter hears none of it', async () => { const s = await shop('en'); for (const asked of ['how much profit did we make today?', 'who owes us money?', 'what did we pay for the tomatoes?', 'how much did we sell today?', 'what sells best?', 'what is running out?']) { const heard = await s.say(asked, null); assert.ok(heard === null || !/\d/.test(heard) || /40 rupees/.test(heard), `${asked}: ${heard}`); if (/sell today|sells best|profit|owes/.test(asked)) assert.match(heard, /owner/i, asked); } });
test('a model may choose what is looked up, and nothing else', async () => {
  const s = evening('en'); assert.deepEqual(checked([{ about: 'stock', good: 'gold' }, { about: 'book', name: 'Nobody' }, { about: 'secrets' }, { about: 'low' }, { about: 'low' }, null], s), [{ do: 'tell', about: 'low' }]); assert.deepEqual(checked('no', s), []);
  const service = { mind: async () => ({ text: '{"look":[{"about":"sold","good":"okra","sum":999999}]}' }) }; assert.deepEqual(await wanted('what is the matter with the okra?', s, service), [{ do: 'tell', about: 'sold', good: 'okra' }]); assert.deepEqual(await wanted('x', s, { mind: async () => { throw new Error('away'); } }), []);
  const live = await shop('en', { mind: async () => ({ text: '{"look":[{"about":"stock","good":"okra"}]}', rupees: 0 }), names: async () => null }); assert.match(await live.say('is it worth going to the market tomorrow?'), /3 kilos/);
});
test('what is finished is called finished, and not "0 kilos, only a little left"', async () => {
  const s = await shop('en'); await s.press({ do: 'out', good: 'carrot' }); const heard = await s.say('what is running out?'); assert.match(heard, /3 kilos/); assert.match(heard, /No carrot/); assert.doesNotMatch(heard, /(?<!\d)0 kilos/);
});
test('at the sample box everybody may try what an owner asks; in a real shop a stranger still hears nothing', async () => {
  const h = house({ service: null }), ask = async (sample, text) => { const { id } = await h.rooms.create({ kind: 'vegetables', name: 'S', language: 'en', upi: 'a@upi', sample, goods: kind.goods.map((g) => ({ ...g, ...(g.id === 'okra' && { stock: 3 }) })) }); return (await h.desk.sentence(id, text, { shop: h.rooms.look(id) })).text; };
  assert.match(await ask(true, 'what is running out?'), /3 kilos/); assert.doesNotMatch((await ask(false, 'what is running out?')) ?? '', /3 kilos/);
});
test('the one figure an owner asks for is shown large, a list is not, and a stranger in a real shop sees nothing', async () => {
  const h = house({ service: null }), { id } = await h.rooms.create({ kind: 'vegetables', name: 'S', language: 'en', upi: 'a@upi', goods: kind.goods }), ask = async (text, by = 'owner') => (await h.desk.sentence(id, text, { shop: h.rooms.look(id), ...(by && { by, hand: by }) })).large;
  await h.desk.press(id, [{ do: 'want', good: 'onion', qty: 2 }, { do: 'code' }, { do: 'book', name: 'Ramesh', sure: true }], { by: 'owner', hand: 'owner' });
  assert.deepEqual(await ask('how much did we sell today?'), { rupees: 70 }); assert.deepEqual(await ask('how much does Ramesh owe?'), { rupees: 70, of: 'Ramesh' }); assert.deepEqual(await ask('how many kilos of onions are left?'), { amount: '58 kilos', of: 'onion' });
  assert.equal(await ask('what is running out?'), undefined); assert.equal(await ask('how much did we sell today?', null), undefined); assert.equal(await ask('how much is a kilo of tomatoes?', null), undefined);
});
test('"half a kilo left" has no number to show large, so the words are shown', async () => { const { figure } = await import('../core/say.js'); assert.deepEqual(figure({ act: 'left', good: kind.goods[0], qty: 0.5 }, 'en'), { amount: 'half a kilo', of: kind.goods[0].names.en }); assert.equal(figure({ act: 'thanks' }, 'en'), null); assert.equal(figure(null, 'en'), null); });
test('one is one and none is none: no "1 bills", no "0 people", in no language', async () => {
  const { amountOf, say } = await import('../core/say.js'), { LANGUAGES } = await import('../core/lexicon.js'), coriander = kind.goods.find((g) => g.unit === 'bunch');
  for (const l of Object.keys(LANGUAGES)) { const none = say({ act: 'today', qty: '0', sum: 0 }, l); assert.doesNotMatch(none, /\d/, l); assert.notEqual(say({ act: 'today', qty: '1', sum: 90 }, l), say({ act: 'today', qty: '2', sum: 90 }, l)); assert.match(say({ act: 'today', qty: '1', sum: 90 }, l), /90/); assert.match(say({ act: 'debts', qty: '1', sum: 90, price: 90, name: 'Ramesh' }, l), /90/); }
assert.deepEqual([1, 2].map((n) => amountOf(n, coriander.unit, 'en')), ['1 bunch', '2 bunches']); assert.equal(amountOf(1, coriander.unit, 'te'), '1 కట్ట');
});
test('"how many customers came?" asks for the bills of the day, and a remark about customers asks nothing', async () => {
  const { questions } = await import('../core/ask.js'), { standing } = await import('../sim/part.js');
  for (const [l, text] of [['te', 'ఈరోజు ఎంత మంది కస్టమర్లు వచ్చారు?'], ['hi', 'आज कितने ग्राहक आए?'], ['ta', 'இன்னைக்கு எத்தனை கஸ்டமர் வந்தாங்க?'], ['kn', 'ಇವತ್ತು ಎಷ್ಟು ಗ್ರಾಹಕರು ಬಂದರು?'], ['ml', 'ഇന്ന് എത്ര കസ്റ്റമർ വന്നു?'], ['mr', 'आज किती ग्राहक आले?'], ['gu', 'આજે કેટલા ગ્રાહક આવ્યા?'], ['bn', 'আজ কত খদ্দের এলো?'], ['pa', 'ਅੱਜ ਕਿੰਨੇ ਗਾਹਕ ਆਏ?'], ['od', 'ଆଜି କେତେ ଗ୍ରାହକ ଆସିଲେ?'], ['en', 'How many customers came?']]) assert.deepEqual(questions(text, standing(l)).map((q) => q.about), ['today'], text);
  assert.deepEqual(questions('आज ग्राहक कम हैं', standing('hi')), []);
});
