// "That's all, how much?" asks for the sum, "how much?" alone asks for a price.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { apply, openShop, understand } from '../core/shop.js';

const kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8'));
const said = (text, ...facts) => { let shop = openShop({ ...kind, name: 'S', language: 'te', upi: 's@upi', date: '2026-12-25' }); facts.forEach((f, i) => { shop = apply(shop, { n: i + 1, at: i, facts: [f] }); }); return understand(shop, text).facts.map((f) => f.do); };
const BILL = [{ do: 'want', good: 'tomato', qty: 2 }, { do: 'want', good: 'onion', qty: 1 }], ASKED = [{ do: 'ask', good: 'tomato' }, { do: 'price', good: 'tomato', rupees: 40, by: 'shop' }];

test('nothing more, how much: the sum', () => { for (const text of ["That's all, how much?", 'What do I owe you?', 'అంతే అన్నా, ఎంత?', 'और कुछ नहीं, कितना?', 'அவ்வளவுதான், எவ்வளவு?']) assert.deepEqual(said(text, ...BILL), ['code'], text); });
test('how much, and nothing else: a price', () => { assert.deepEqual(said('How much?', ...ASKED), ['ask']); assert.deepEqual(said('How much are the carrots?', ...BILL), ['ask']); });
test('a number of people is no price', () => assert.deepEqual(said('Is that enough for four people?', ...BILL), []));
test('a number of minutes is no amount, and "I am coming" is no eight', () => { for (const text of ['ಒಂದು ನಿಮಿಷ ಇರಿ, ಫೋನ್ ಬರ್ತಿದೆ', 'हाँ बोलो, दुकान पर हूँ, बीस मिनट में आता हूँ', 'one minute please']) assert.ok(!said(text, ...BILL).includes('want'), text); });
