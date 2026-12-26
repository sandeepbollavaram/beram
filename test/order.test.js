// Somebody orders by phone, and later stands at the counter.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { house } from '../server/house.js';

async function shop() {
  const home = house({ service: null }), { id } = await home.rooms.create({ kind: 'vegetables', name: 'Test', language: 'en', upi: 'a@upi', goods: (await import('../shops/vegetables.json', { with: { type: 'json' } })).default.goods }), key = await home.rooms.pair(id);
  return { home, id, look: () => home.rooms.look(id), ask: async (body, k = key) => home.order(`Bearer ${k}`, typeof body === 'string' ? body : JSON.stringify(body)) };
}
test('the caller hears the prices of the shop, and nothing is written down before "yes"', async () => {
  const s = await shop(), r = await s.ask({ said: 'two kilos of tomatoes and one kilo of onions', name: 'Ramesh' });
  assert.equal(r.total, 115); assert.deepEqual(r.lines.map((l) => l.rupees), [80, 35]); assert.match(r.say, /115 rupees/); assert.equal(r.noted, false); assert.equal(s.look().orders.length, 0); assert.equal(s.look().bill.lines.length, 0);
});
test('an order waits for its customer, and becomes the bill at the price that was named', async () => {
  const s = await shop(); await s.ask({ said: 'two kilos of tomatoes' }); const r = await s.ask({ said: 'two kilos of tomatoes', name: 'Ramesh', sure: true }); assert.ok(r.noted); const [o] = s.look().orders; assert.equal(o.name, 'Ramesh');
  await s.home.desk.press(s.id, [{ do: 'tag', good: 'tomato', rupees: 60 }]); await s.home.desk.press(s.id, [{ do: 'fetch', n: o.n }]);
  assert.deepEqual(s.look().bill.lines.map((l) => [l.good, l.qty, l.price]), [['tomato', 2, 40]]); assert.equal(s.look().orders.length, 0);
});
test('a customer at the counter is not pushed aside by an order', async () => {
  const s = await shop(); await s.home.desk.press(s.id, [{ do: 'want', good: 'onion', qty: 1 }]); await s.ask({ said: 'two kilos of tomatoes' }); await s.ask({ said: 'two kilos of tomatoes', name: 'Ramesh', sure: 'true' }); const [o] = s.look().orders;
  await s.home.desk.press(s.id, [{ do: 'fetch', n: o.n }]); assert.deepEqual(s.look().bill.lines.map((l) => l.good), ['onion']); assert.equal(s.look().orders.length, 1);
});
test('more than there is, and what the shop does not have, is said openly', async () => { const s = await shop(), r = await s.ask({ said: 'fifty kilos of brinjal' }); assert.deepEqual(r.short, ['brinjal']); const none = await s.ask({ said: 'hello, is anybody there?' }); assert.equal(none.total, 0); assert.equal(none.noted, false); });
test('only with the key of the shop', async () => { const s = await shop(); assert.equal(await s.ask({ said: 'two kilos of tomatoes' }, 'nobody.nothing'), null); assert.equal(await s.home.order('', '{}'), null); assert.ok((await s.ask('no json')).trouble); });
test('anybody may call a sample shop, but no other one, without a key', async () => {
  const s = await shop(), said = JSON.stringify({ said: 'two kilos of tomatoes' }); assert.equal(await s.home.order(null, said, s.id), null); assert.equal((await s.home.order(null, said, 'beram-on-the-phone')).total, 80); assert.equal(await s.home.order(null, said, '../x'), null);
});
test('nothing is written down at a price that the caller has not heard', async () => {
  const s = await shop(); await s.ask({ said: 'two kilos of tomatoes' }); const more = { said: 'two kilos of tomatoes and one kilo of onions', name: 'Ramesh', sure: true };
  const first = await s.ask(more); assert.equal(first.noted, false); assert.equal(first.total, 115); assert.equal(s.look().orders.length, 0); // onions have come to it: the new total has to be read out first
  assert.ok((await s.ask(more)).noted); assert.equal(s.look().orders.length, 1); assert.equal((await s.ask(more)).noted, false); assert.equal(s.look().orders.length, 1); // and it is not written down twice
  await s.ask({ said: 'two kilos of brinjal' }); await s.home.desk.press(s.id, [{ do: 'tag', good: 'brinjal', rupees: 70 }]); assert.equal((await s.ask({ said: 'two kilos of brinjal', sure: true })).noted, false); // the price has changed in between
});
test('the shop falls asleep between two sentences of a call and still knows the price; and "undo" at the counter does not lose an order', async () => {
  const s = await shop(); await s.home.desk.press(s.id, [{ do: 'want', good: 'onion', qty: 1 }]); await s.ask({ said: 'two kilos of tomatoes' }); assert.equal(s.look().quotes.length, 1); assert.deepEqual(s.look().bill.lines.map((l) => l.good), ['onion']);
  assert.ok((await s.ask({ said: 'two kilos of tomatoes', name: 'Ramesh', sure: true })).noted); assert.equal(s.look().quotes.length, 0); await s.home.desk.press(s.id, [{ do: 'undo' }]); assert.equal(s.look().bill.lines.length, 0); assert.equal(s.look().orders.length, 1);
});
test('the box on the counter shows who has ordered and what it comes to, and a finger on it brings the order to the counter', async () => {
  const s = await shop(), said = 'two kilos of tomatoes', seen = () => s.home.desk.view(s.look()); await s.ask({ said, caller: '+919800000001' }); await s.ask({ said, name: 'Ramesh', sure: true, caller: '+919800000001' });
  const [o] = seen().orders; assert.deepEqual([o.name, o.tel, o.sum, o.lines[0].names.en, o.lines[0].qty], ['Ramesh', '+919800000001', 80, 'tomato', 2]);
  await s.home.desk.press(s.id, [{ do: 'fetch', n: o.n }]); assert.equal(seen().bill.total, 80); assert.match(seen().bill.upi, /am=80/); assert.equal(seen().orders.length, 0);
  await s.home.desk.press(s.id, [{ do: 'undo' }]); assert.equal(seen().orders.length, 1); await s.home.desk.press(s.id, [{ do: 'unorder', n: o.n }]); assert.equal(seen().orders.length, 0);
});
const COMES = { te: ['రమేష్', 'నేను రమేష్‌ని, ఫోన్‌లో ఆర్డర్ ఇచ్చాను'], hi: ['रमेश', 'मैं रमेश, फ़ोन पर ऑर्डर दिया था'], ta: ['ரமேஷ்', 'நான் ரமேஷ், ஃபோனில் ஆர்டர் கொடுத்தேன்'], kn: ['ರಮೇಶ್', 'ನಾನು ರಮೇಶ್, ಫೋನಲ್ಲಿ ಆರ್ಡರ್ ಕೊಟ್ಟಿದ್ದೆ'], ml: ['രമേഷ്', 'ഞാൻ രമേഷ്, ഫോണിൽ ഓർഡർ കൊടുത്തിരുന്നു'], gu: ['રમેશ', 'હું રમેશ, ફોન પર ઓર્ડર આપ્યો હતો'], bn: ['রমেশ', 'আমি রমেশ, ফোনে অর্ডার দিয়েছিলাম'], pa: ['ਰਮੇਸ਼', 'ਮੈਂ ਰਮੇਸ਼, ਫ਼ੋਨ ਤੇ ਆਰਡਰ ਦਿੱਤਾ ਸੀ'], od: ['ରମେଶ', 'ମୁଁ ରମେଶ, ଫୋନରେ ଅର୍ଡର ଦେଇଥିଲି'], mr: ['रमेश', 'मी रमेश, फोनवर ऑर्डर दिली होती'], en: ['Ramesh', 'I am Ramesh, I ordered by phone'] };
test('whoever stands at the counter and says "I am Ramesh, I ordered by phone" gets that bill, in eleven languages', async () => {
  for (const [language, [name, words]] of Object.entries(COMES)) {
    const s = await shop(); await s.home.desk.press(s.id, [{ do: 'settings', value: { language } }]); for (const [said, who] of [['two kilos of tomatoes', name], ['one kilo of onions', 'Sujatha']]) { await s.ask({ said }); assert.ok((await s.ask({ said, name: who, sure: true })).noted); }
    await s.home.desk.sentence(s.id, 'two kilos of okra please', { shop: s.look() }); assert.equal(s.look().orders.length, 2); await s.home.desk.press(s.id, [{ do: 'undo' }]);
    await s.home.desk.sentence(s.id, words, { shop: s.look() }); assert.deepEqual(s.look().bill.lines.map((l) => [l.good, l.qty]), [['tomato', 2]], language); assert.deepEqual(s.look().orders.map((o) => o.name), ['Sujatha'], language);
  }
});
test('two of the same name, or no name: a finger has to say which order it is', async () => {
  const s = await shop(); for (const said of ['two kilos of tomatoes', 'one kilo of onions']) { await s.ask({ said }); await s.ask({ said, name: 'Ramesh', sure: true }); }
  for (const said of ['Ramesh, I ordered by phone', 'my order please']) { await s.home.desk.sentence(s.id, said, { shop: s.look() }); assert.equal(s.look().orders.length, 2); assert.equal(s.look().bill.lines.length, 0); }
});
test('who calls from a page finds the order on the box they came from', async () => {
  const s = await shop(), sample = await s.home.rooms.create({ kind: 'vegetables', name: 'Sample', language: 'en', upi: 'beram@sample', sample: true, goods: s.look().goods }), body = (more) => JSON.stringify({ said: 'two kilos of tomatoes', caller: `box-${sample.id}`, ...more });
  await s.home.order(null, body(), 'beram-on-the-phone'); assert.ok((await s.home.order(null, body({ name: 'Ramesh', sure: true }), 'beram-on-the-phone')).noted); const [o] = s.home.rooms.look(sample.id).orders; assert.deepEqual([o.name, o.tel], ['Ramesh', undefined]);
  assert.equal(await s.home.order(null, JSON.stringify({ said: 'two kilos of tomatoes', caller: `box-${s.id}` }), 'beram-on-the-phone'), null); assert.equal(await s.home.order(null, JSON.stringify({ said: 'x', caller: 'box-nobody-here' }), 'beram-on-the-phone'), null); // a real shop only with its key
});
test('the number of the owner is a real number, stands on the bill, and is no customer', async () => {
  const { telOf } = await import('../core/bill.js'); assert.deepEqual(['98000 00001', '098000-00001', '919800000001', '+91 98000 00001', '080 4000 0001', '12', 'abc', ''].map(telOf), [...Array(4).fill('+919800000001'), '+918040000001', null, null, null]);
  const { tidy } = await import('../core/shop.js'); assert.equal(tidy({ do: 'settings', value: { tel: '98000' } }), null); const s = await shop(); await s.home.desk.press(s.id, [tidy({ do: 'settings', value: { tel: '+919800000001', line: '+918040000001' } })]); assert.equal(s.home.desk.view(s.look()).tel, '+919800000001');
  const said = 'two kilos of tomatoes'; await s.ask({ said }); await s.ask({ said, name: 'Me', sure: true, caller: '+919800000001' }); assert.equal(s.look().orders[0].tel, undefined);
});
