// Written down by hand first: this is how people spell these words in Latin letters.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { upi } from '../core/bill.js';
import { roman } from '../core/roman.js';

const HOW = { te: { 'చొక్కాలు': 'Chokkalu', 'గొడుగులు': 'Godugulu', 'ఛత్రి': 'Chhatri', 'జీలకర్ర': 'Jilakarra', 'శ్రీ లక్ష్మి': 'Sri Lakshmi', 'ఉల్లిపాయ': 'Ullipaya', 'రమేష్ కిరాణా': 'Ramesh Kirana', 'బియ్యం': 'Biyyam' }, hi: { 'शर्ट': 'Shart', 'छाते': 'Chhate', 'चम्मच': 'Chammach', 'अगरबत्ती': 'Agarbatti', 'ज़ीरा': 'Zira', 'पत्ता गोभी': 'Patta Gobhi', 'लक्ष्मी किराना': 'Lakshmi Kirana', 'रमेश': 'Ramesh', 'प्याज़': 'Pyaz' },
  ta: { 'சட்டைகள்': 'Sattaigal', 'குடைகள்': 'Kudaigal', 'பேனா': 'Pena', 'தக்காளி': 'Thakkali', 'முருகன்': 'Murugan', 'வெங்காயம்': 'Vengayam', 'பச்சை': 'Pacchai' }, kn: { 'ಛತ್ರಿ': 'Chhatri', 'ಶರ್ಟ್': 'Shart', 'ಅಂಗಡಿ': 'Angadi', 'ಮಂಜುನಾಥ': 'Manjunatha' }, ml: { 'കുട': 'Kuda', 'ഷർട്ട്': 'Shart', 'തോർത്ത്': 'Thorth', 'തക്കാളി': 'Thakkali', 'സുരേഷ്': 'Suresh', 'നാരങ്ങ': 'Naranga', 'കാരറ്റ്': 'Karat', 'പരിപ്പ്': 'Parippu' },
  mr: { 'छत्र्या': 'Chhatrya', 'कांदा': 'Kanda' }, gu: { 'છત્રી': 'Chhatri', 'ટુવાલ': 'Tuval', 'રમેશ': 'Ramesh' }, bn: { 'ছাতা': 'Chhata', 'শার্ট': 'Shart', 'গামছা': 'Gamchha', 'রহিম': 'Rahim', 'ক্যারট': 'Kyarat' }, pa: { 'ਛਤਰੀਆਂ': 'Chhatrian', 'ਕਮੀਜ਼ਾਂ': 'Kamizan', 'ਗੁਰਪ੍ਰੀਤ': 'Gurprit', 'ਪੱਤਾ': 'Patta' }, od: { 'ଛତା': 'Chhata', 'ସାର୍ଟ': 'Sart', 'ଗାମୁଛା': 'Gamuchha' }, en: { "Ravi's Shop & Co": 'Ravis Shop & Co', 'Test shop': 'Test Shop' } };
for (const [l, all] of Object.entries(HOW)) test(`${l}: as people write it`, () => { for (const [own, latin] of Object.entries(all)) assert.equal(roman(own), latin, own); });
test('every product of every shop has a name that a printer can print', () => { const root = new URL('../shops/', import.meta.url); for (const f of readdirSync(root).filter((x) => x.endsWith('.json'))) for (const g of JSON.parse(readFileSync(new URL(f, root), 'utf8')).goods ?? []) for (const [l, n] of Object.entries(g.names)) assert.match(roman(n), /^[A-Z][A-Za-z0-9 .&-]+$/, `${l} ${n} ${roman(n)}`); });
test('the payment code carries the readable name', () => { assert.match(upi({ to: 'a@b', name: 'రమేష్ కిరాణా', rupees: 1, note: 'x' }), /&pn=Ramesh%20Kirana&/); });
