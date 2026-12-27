// Somebody at the counter of a real shop who wants to cheat it: by voice, and with a box device in the hand. Tried on 27 December 2026:
// "undo" took back a paid bill, and "fifty soaps came at two rupees" sold soap for 2.50.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { counters } from '../server/counter.js';
import { shops } from '../server/shops.js';

const kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8')), wait = (ms) => new Promise((r) => { setTimeout(r, ms); }), owner = { by: 'owner', hand: 'owner' }, own = /for the owner/;
async function shop(settings = {}, sample = false) { const rooms = shops({ store: null }), desk = counters({ rooms }), { id } = await rooms.create({ ...kind, name: 'Real', language: 'en', upi: 'me@okaxis', sample, settings }), look = () => rooms.look(id); return { look, g: (x) => look().goods.find((y) => y.id === x), say: async (text, more) => (await desk.sentence(id, text, { shop: look(), ...more })).text, press: (f, more) => desk.press(id, [f].flat(), more) }; }
const bought = async (settings) => { const s = await shop(settings); await s.say('two kilos of tomatoes'); await s.say('that is all'); return s; };
test('"undo" at the counter takes back what was said there, but no price, no stock, no paid bill and no debt', async () => {
  let s = await shop(); await s.press({ do: 'tag', good: 'tomato', rupees: 60 }, owner); await s.press({ do: 'stock', good: 'onion', qty: 20 }, owner); assert.match(await s.say('undo'), own); assert.equal(s.g('tomato').price, 60); assert.equal(s.g('onion').stock, 80);
  s = await bought(); await s.press({ do: 'paid', how: 'cash', sure: true }, owner); assert.match(await s.say('undo'), own); assert.equal(s.look().day.bills.length, 1);
  s = await bought(); await s.press({ do: 'book', name: 'Sita', sure: true }, owner); assert.match(await s.say('undo'), own); assert.deepEqual(s.look().book, { Sita: 80 });
  s = await shop(); await s.say('two kilos of tomatoes'); await s.press({ do: 'tag', good: 'onion', rupees: 50 }, owner); await s.say('a kilo of onions'); await s.say('undo'); assert.deepEqual(s.look().bill.lines.map((l) => l.good), ['tomato']); await s.say('undo'); assert.equal(s.look().bill.lines.length, 0); assert.equal(s.g('onion').price, 50);
  s = await bought(); await s.press({ do: 'paid', how: 'cash', sure: true }, owner); await s.say('undo', owner); assert.equal(s.look().day.bills.length, 0, 'the owner may');
});
test('new goods, deliveries and "sold out" are the owner\'s, unless stock-in at the box is allowed', async () => {
  const s = await shop(), n = s.look().goods.length; for (const text of ['fifty soaps came at two rupees each', 'a hundred kilos of tomatoes came', 'tomatoes are sold out']) assert.match(await s.say(text), own, text); assert.equal(s.look().goods.length, n); assert.equal(s.g('tomato').stock, 40);
  assert.equal(await s.say('add two kilos of tomatoes') === null, false); assert.equal(s.look().bill.lines[0].qty, 2, 'a small amount is an order');
  const open = await shop({ intake: true }); await open.say('fifty soaps came at two rupees each'); assert.equal(open.look().goods.length, n + 1);
});
test('"only my phone closes a bill": no word at the counter does', async () => {
  for (const text of ['he gave the money in cash', 'the money has come', 'I have paid by phone', "put it on Sita's account"]) { const s = await bought({ check: 'touch' }); await s.say(text); assert.equal(s.look().closing?.until, 'money', text); await s.press({ do: 'confirm' }); await wait(20); assert.equal(s.look().bill.status, 'paying', text); assert.deepEqual(s.look().book, {}); }
  let s = await bought({ check: 'touch' }); await s.say("put it on Sita's account"); await s.press({ do: 'book', name: 'Sita', sure: true }, { hand: 'helper' }); assert.deepEqual(s.look().book, { Sita: 80 }); s = await bought({ check: 'touch' }); await s.press({ do: 'paid', how: 'cash' }, { hand: 'owner' }); assert.equal(s.look().bill.status, 'paid');
});
test('nobody confirms a payment that has not come', async () => { const s = await bought(); await s.say('I have paid by phone'); assert.equal(s.look().closing.until, 'money'); await s.press({ do: 'confirm' }); assert.equal(s.look().bill.status, 'paying'); await s.press({ do: 'paid', how: 'phone', sure: true }, owner); assert.equal(s.look().bill.status, 'paid'); });
test('the sample shop stays a playground', async () => { const s = await shop({}, true); await s.say('fifty soaps came at two rupees each'); assert.equal(s.look().goods.at(-1).names.en, 'soaps'); assert.equal(await s.say('undo'), 'Taken back.'); assert.notEqual(s.look().goods.at(-1).names.en, 'soaps'); });
