// Messages in the manner of Indian banks and payment apps, with made-up names and numbers.
import test from 'node:test';
import assert from 'node:assert/strict';
import { arrived } from '../core/notice.js';

test('money that has arrived', () => {
  for (const text of [
    'Dear UPI user A/C X1234 credited by Rs129.0 on date 26Dec26 trf from RAMESH KUMAR Refno 612345678901. If not u? call 1800000000. -SBI',
    'Credit Alert! Rs.129.00 credited to HDFC Bank A/c XX1234 on 26-12-26 from VPA ramesh@ybl (UPI 612345678901)',
    'Dear Customer, Acct XX123 is credited with Rs 129.00 on 26-Dec-26 from RAMESH KUMAR. UPI:612345678901-ICICI Bank.',
    'INR 129.00 credited to A/c no. XX1234 on 26-12-26 at 10:21:30 IST. Info - UPI/P2M/612345678901/RAMESH',
    'A/c *1234 Credited for Rs:129.00 on 26-12-2026 10:21:30 by Mob Bk ref no 612345678901 Avl Bal Rs:5,432.10.Never Share OTP/PIN/CVV-Union Bank of India',
    'An amount of INR 129.00 has been CREDITED to XXXX1234 on 26/12/2026 towards UPI. Ref 612345678901. Total Avail.bal INR 5,432.10',
    'Received Rs.129.00 in your Kotak Bank AC X1234 from ramesh@ybl on 26-12-26.UPI Ref:612345678901.',
  ]) assert.deepEqual(arrived(text), { rupees: 129, ref: '612345678901' }, text);
  for (const text of ['Ramesh Kumar paid you ₹129.00', 'You received ₹129 from Ramesh', 'Money received! Ramesh has sent ₹129 to your bank account', 'Payment of ₹129 received', '₹ 129 received through BharatPe QR', 'రమేష్ నుండి ₹129 అందుకున్నారు', 'रमेश से ₹129 प्राप्त हुए', 'आपको 129 रुपये मिले', '₹129 பெறப்பட்டது', 'మీ ఖాతాలో రూ.129 జమ అయ్యాయి']) assert.deepEqual(arrived(text), { rupees: 129, ref: null }, text);
  assert.equal(arrived('Rs.1,24,500.50 credited to A/c XX1234').rupees, 124500.5);
});
test('everything else is no payment', () => {
  for (const text of [
    'Rs.129.00 debited from A/c XX1234 on 26-12-26 to VPA shop@upi (UPI 612345678901). Not you? Call 1800000000',
    'ICICI Bank Acct XX123 debited for Rs 129.00 on 26-Dec-26; RAMESH credited. UPI:612345678901.', 'You paid ₹129 to Sri Lakshmi', 'Ramesh has requested ₹129 from you', 'Payment of ₹129 failed. Any amount debited will be credited back',
    '₹129 payment from Ramesh is pending', 'Congratulations! Cashback of ₹129 credited to your wallet', 'Pre-approved loan of Rs 50,000 credited in 2 minutes. Apply now', 'You have got a reward worth ₹129', '129453 is your OTP for a payment of Rs 129', 'Rs 129 will be credited tomorrow',
    'Refund of Rs.129 credited to your A/c', 'Avl Bal Rs:5,432.10 credited', 'Ramesh: are you coming today?', '', 'మీ చెల్లింపు ₹129 విఫలమైంది',
  ]) assert.equal(arrived(text), null, text);
});
