// One bill, paid in two halves: some of it now, the rest into the account book.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { counter } from '../core/shop.js';
import { house } from '../server/house.js';
import { AGAIN, BOTH, both, MORE, NOW, now, PART, parts, standing } from '../sim/part.js';

const kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8'));
async function shop({ sample = false, settings = {} } = {}) {
  const h = house({ service: null }), { id } = await h.rooms.create({ kind: 'vegetables', name: 'Test', language: 'en', upi: 'a@upi', goods: kind.goods, sample, settings }), look = () => h.rooms.look(id);
  const say = async (text, by = null) => (await h.desk.sentence(id, text, { shop: look(), ...(by && { by, hand: by }) })).text, press = (...facts) => h.desk.press(id, facts, { by: 'owner', hand: 'owner' });
  await say('two kilos of tomatoes and one kilo of onions'); await say('that is all'); return { h, id, look, say, press, view: () => counter(look()) }; // 115
}
test('some now, the rest on credit, in eleven languages; change, vegetables for tomorrow and questions are no part payment', async () => { for (const list of [PART, AGAIN]) assert.deepEqual((await parts(list)).filter((x) => x.wrong), []); });
test('the book gets the rest, never the whole bill, and the day counts the bill once', async () => {
  const s = await shop(), heard = await s.say("a hundred in cash, the rest on Ramesh's account"); assert.match(heard, /100 rupees, cash/); assert.match(heard, /15 rupees, on the account of Ramesh/);
  await s.press({ do: 'confirm' }); const { book, day, bill } = s.look(); assert.deepEqual(book, { Ramesh: 15 }); assert.equal(day.bills.length, 1); assert.equal(day.bills[0].total, 115); assert.deepEqual(day.bills[0].part, { rupees: 100, how: 'cash' }); assert.equal(bill.status, 'paid');
  await s.press({ do: 'person', name: 'Suresh' }); assert.deepEqual(s.look().book, { Suresh: 15 }); // the right name, a moment later
});
test('nobody has said whose book: Beram asks, and remembers the first half', async () => {
  const s = await shop(); assert.match(await s.say('a hundred in cash, the rest on credit'), /whose name/i); assert.match(await s.say('Ramesh'), /15 rupees, on the account of Ramesh/); await s.press({ do: 'confirm' }); assert.deepEqual(s.look().book, { Ramesh: 15 });
  const t = await shop(); await t.say('a hundred in cash, the rest on credit'); await t.say('one kilo of potatoes'); await t.say('put it on the account of Ramesh'); await t.press({ do: 'confirm' }); assert.deepEqual(t.look().book, { Ramesh: 145 }); // something else came in between: the half is forgotten, and nobody is charged twice
});
test('the first half by phone: the code asks for sixty only, and the bill waits for these sixty', async () => {
  const s = await shop(); await s.say("sixty by UPI, the rest on Ramesh's account"); assert.match(s.view().bill.upi, /am=60(?:\.00)?(?:&|$)/); assert.equal(s.look().bill.status, 'paying'); assert.deepEqual(s.look().book, {});
  await s.h.desk.money(s.id, { rupees: 115 }); assert.equal(s.look().bill.status, 'paying'); await s.h.desk.money(s.id, { rupees: 60 }); assert.deepEqual(s.look().book, { Ramesh: 55 }); assert.equal(s.look().day.bills[0].seen, true);
});
test('taken back, it is as if nothing had been paid', async () => { const s = await shop(); await s.say("a hundred in cash, the rest on Ramesh's account"); await s.press({ do: 'confirm' }); await s.press({ do: 'undo' }); await s.press({ do: 'undo' }); assert.deepEqual(s.look().book, {}); assert.equal(s.look().day.bills.length, 0); });
test('both halves at once, notes and phone, in eleven languages', async () => { for (const list of [BOTH, MORE]) assert.deepEqual((await both(list)).filter((x) => x.wrong), []); });
test('sixty in cash, the rest by GPay: the code asks for 55, these 55 close the bill, and nobody owes anything', async () => {
  const s = await shop(), heard = await s.say('sixty in cash, the rest by GPay'); assert.match(heard, /60 rupees, cash.*55 rupees, by phone/); assert.match(s.view().bill.upi, /am=55/); assert.equal(s.look().bill.status, 'paying');
  await s.h.desk.money(s.id, { rupees: 55 }); const { book, day } = s.look(); assert.deepEqual(book, {}); assert.equal(day.bills[0].total, 115); assert.equal(day.bills[0].how, 'phone'); assert.deepEqual(day.bills[0].part, { rupees: 60, how: 'cash' });
});
test('something is added after the notes: the notes stay, the code grows', async () => {
  const s = await shop(); await s.say('I will PhonePe sixty and give the rest in cash'); assert.match(s.view().bill.upi, /am=60/); await s.say('one kilo of potatoes'); await s.say('that is all'); assert.match(s.view().bill.upi, /am=90/); await s.h.desk.money(s.id, { rupees: 90 }); assert.equal(s.look().day.bills[0].total, 145);
});
test('whoever pays the whole bill in one way after all, has paid the whole bill in one way', async () => {
  const s = await shop(); await s.say('sixty in cash, the rest by GPay'); await s.h.desk.money(s.id, { rupees: 115 }); assert.equal(s.look().day.bills[0].part, undefined); assert.equal(s.look().day.bills[0].how, 'phone');
  const t = await shop(); await t.say('sixty in cash, the rest by GPay'); await t.press({ do: 'paid', how: 'cash', sure: true }); assert.equal(t.look().day.bills[0].part, undefined); assert.equal(t.look().day.bills[0].how, 'cash');
});
test('the noise has swallowed the number: Beram asks, and never writes the whole bill into the book', async () => {
  const s = await shop(); assert.match(await s.say("something by PhonePe, the rest on Ramesh's account"), /how much are you paying now/i); assert.deepEqual(s.look().book, {}); assert.match(await s.say('sixty'), /looking whether it has arrived/); await s.h.desk.money(s.id, { rupees: 60 }); assert.deepEqual(s.look().book, { Ramesh: 55 });
  const t = await shop(); assert.match(await t.say('three in cash, the rest on credit'), /how much are you paying now/i); assert.match(await t.say('a hundred'), /whose name/i); assert.match(await t.say('Ramesh'), /100 rupees, cash.*15 rupees, on the account of Ramesh/);
  const u = await shop(); assert.match(await u.say('seven in cash, the rest by GPay'), /how much are you paying now/i); await u.say('sixty'); assert.match(u.view().bill.upi, /am=55/); const v = await shop(); await v.say('five in cash, the rest on credit'); await v.say('five'); await v.say('Ramesh'); await v.press({ do: 'confirm' }); assert.deepEqual(v.look().book, { Ramesh: 110 });
});
test('while Beram waits for the amount, goods are goods, and "all of it on the account" is all of it', async () => {
  const s = await shop(); await s.say('some in cash, the rest on credit'); await s.say('one kilo of potatoes'); assert.equal(s.look().bill.lines.length, 3); const t = await shop(); await t.say('some in cash, the rest on credit'); await t.say("put it on Ramesh's account"); await t.press({ do: 'confirm' }); assert.deepEqual(t.look().book, { Ramesh: 115 });
});
test('a debt that is written down is the whole bill, in the languages where "the rest" and "debt" are one word', async () => {
  const { think } = await import('../server/mind.js'); for (const [l, text] of [['te', 'బాకీ రమేష్ ఖాతాలో రాసుకో'], ['hi', 'बाकी रमेश के खाते में लिखो'], ['kn', 'ಬಾಕಿ ರಮೇಶ್ ಖಾತೆಗೆ ಬರೆದುಕೊಳ್ಳಿ']]) { const { facts } = await think(text, standing(l)); assert.equal(facts[0]?.do, 'book', text); }
});
test('"How much are you paying now?" is answered in many ways: sixty, half, nothing, all of it on the account', async () => { assert.equal(NOW.length, 24); assert.deepEqual((await now()).filter((x) => x.wrong), []); });
test('half in cash, in eleven languages', async () => {
  const { think } = await import('../server/mind.js'), { apply } = await import('../core/shop.js');
  for (const [l, text] of [['ta', 'பாதி கேஷ், மீதி ஜிபே'], ['te', 'సగం క్యాష్, మిగతాది జీపే'], ['hi', 'आधा कैश, बाकी जीपे'], ['kn', 'ಅರ್ಧ ಕ್ಯಾಶ್, ಉಳಿದಿದ್ದು ಜಿಪೇ'], ['ml', 'പകുതി ക്യാഷ്, ബാക്കി ജിപേ'], ['mr', 'अर्धे रोख, बाकी जीपे'], ['gu', 'અડધા રોકડા, બાકી જીપે'], ['bn', 'অর্ধেক ক্যাশ, বাকিটা জিপে'], ['pa', 'ਅੱਧੇ ਕੈਸ਼, ਬਾਕੀ ਜੀਪੇ'], ['od', 'ଅଧା କ୍ୟାସ, ବାକି ଜିପେ'], ['en', 'half in cash, the rest by GPay']]) { const s = standing(l), { facts } = await think(text, s); assert.equal(apply(s, { n: 9, at: 9, facts }).bill.cash, 58, text); }
});
