// Nobody pays with words. In a real shop a customer's "I have sent it" opens nothing; the shop's "it has come" does, or one touch on the owner's phone.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { counters } from '../server/counter.js';
import { shops } from '../server/shops.js';

const kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8')), wait = (ms) => new Promise((r) => { setTimeout(r, ms); });
async function shop(language = 'en', settings = {}) { const rooms = shops({ store: null }), desk = counters({ rooms }), { id } = await rooms.create({ ...kind, name: 'Real', language, upi: 'me@okaxis', sample: false, settings }), it = { id, desk, say: (text) => desk.sentence(id, text, { shop: rooms.look(id) }), view: () => desk.view(rooms.look(id)) }; await desk.press(id, [{ do: 'want', good: 'lemon', qty: 1 }, { do: 'code' }]); return it; }
test('one rupee is a bill like any other, and its code says so', async () => {
  const it = await shop(); await it.desk.press(it.id, [{ do: 'next' }, { do: 'tag', good: 'lemon', rupees: 1 }]); await it.desk.press(it.id, [{ do: 'want', good: 'lemon', qty: 1 }]); await it.desk.press(it.id, [{ do: 'code' }]); const { bill } = it.view(); assert.equal(bill.total, 1); assert.match(bill.upi, /^upi:\/\/pay\?pa=me@okaxis&pn=Real&am=1\.00&cu=INR&/);
});
test('"I have sent it" closes nothing, not even after a while; "it has come" does', async () => {
  for (const [l, sent, came] of [['en', ['I have paid', 'sent it', 'okay done'], 'the money has come'], ['te', ['పంపించాను', 'పే చేశాను', 'కట్టేశాను'], 'వచ్చేసింది'], ['hi', ['भेज दिया', 'पेमेंट कर दिया', 'कर दिया है'], 'आ गया'], ['ta', ['அனுப்பிட்டேன்', 'பே பண்ணிட்டேன்'], 'வந்துடுச்சு']]) {
    const it = await shop(l); for (const s of sent) { await it.say(s); assert.equal(it.view().closing?.until, 'money', s); assert.equal(it.view().closing.wait, null); }
  }
  const it = await shop(); await it.say('sent it'); await wait(3400); assert.equal(it.view().bill.status, 'paying', 'three seconds later the bill is still open'); await it.say('it has not come yet'); assert.equal(it.view().closing, null); await it.say('sent it'); await it.say('the money has come'); assert.equal(it.view().closing.wait, 3000); await wait(3400); assert.equal(it.view().bill.status, 'paid');
});
test('one touch of the owner counts at once; a shop whose owner stands there keeps its three seconds', async () => {
  const it = await shop(); await it.say('sent it'); await it.desk.press(it.id, [{ do: 'paid', how: 'phone', sure: true }], { by: 'owner' }); assert.equal(it.view().bill.status, 'paid'); assert.equal(it.view().bill.how, 'phone');
  const own = await shop('en', { answers: 'never' }); await own.say('sent it'); assert.equal(own.view().closing.wait, 3000);
});
test('a son, the bus and the rain come too', async () => { const it = await shop(); for (const s of ['my son has come', 'the bus has come', 'it is done?', 'the power has come back']) { await it.say(s); assert.equal(it.view().closing, null, s); } });
