// What Beram says.  {g} product  {p} price  {n} sum  {a} amount  {x} name
export default {
  ordered: ['{x} has ordered by phone, {n} rupees.'],
  sample: 'Sri Lakshmi Vegetables',
  price: ['{g} is {p} rupees a kilo.', '{p} rupees a kilo.'], priceEach: ['{g} is {p} rupees.'], out: ['No {g} today, I am sorry.'], counter: ['All right, {p} for you.', 'I can do {p}.'], firm: ['Not below {p}, sorry.', '{p} is my last price.'],
  deal: ['Okay, {p} rupees. How much would you like?'], dealt: ['Okay, {p} rupees.'], much: ['How much would you like?'], added: ['{a} {g}, {n} rupees. Anything else?', 'That is {n} rupees. What else?'], sofar: ['{n} rupees so far. What else?'],
  dropped: ['Okay, no {g}.'], total: ['{n} rupees in total.', 'That makes {n} rupees. Please scan the code.'], check: { cash: '{n} rupees, cash.', phone: '{n} rupees, by phone.', book: '{n} rupees, on the account of {x}.' }, sure: 'Is that right?', whose: ['Whose name shall I write?'],
  thanks: ['Thank you, come again.'], stopped: ['All right, I stopped.'], fresh: ['{g}: new here, {p} rupees. Noted.'], sacks: ['{g}: how many kilos in all?'], sacksEach: ['{g}: how many in all?'], howmuch: ['What does {g} cost?'], strange: ['We have no {x}, sorry.'],
  which: ['Which one: {x}?'], stock: ['{a} {g} came in, noted.'], tag: ['{g} is {p} from now on.'], floor: ['I will not go below {p} for {g}.'], gone: ['No more {g}, noted.'],
  undone: ['Taken back.'], person: ['{x} is in the account book.'], back: ['{x} paid {p}, {n} still open.'], clear: ['{x} owes nothing now.'], private: ['That is for the owner, on the owner\'s phone.'], owes: ['{x} owes {n} rupees.'],
  nothing: ['{x} owes nothing.'], opened: ['Welcome to {x}! Talk as you always do, and I write the bill.'], today: ['{a} bills today, {n} rupees.'], left: ['{a} {g} left.'], settled: ['{n} rupees have arrived. Thank you.'],
  waiting: ['One moment, I am looking whether it has arrived.'], late: ['{n} rupees have not arrived yet.'], other: ['{p} rupees have arrived. The bill is {n}.'], arrived: ['{n} rupees have arrived.'], roundOk: ['Okay, make it {n}.'],
  // what only the owner hears, see ask.js
  howhalf: ['How much are you paying now?'],
  onwhat: ['Tell me what you would like, then we talk about the price.'], boss: ['Go ahead, I am listening.'],
  low: ['{x}: only a little left.'], plenty: ['There is enough of everything.'], sold: ['{a} {g} sold today, {n} rupees.'], unsold: ['No {g} sold today.'], best: ['{g} sells best today: {a}, {n} rupees.'], profit: ['About {n} rupees earned today.'], nocost: ['Tell me what you paid, then I can tell the profit.'], debts: ['{n} rupees are owed in all, by {a} people. Most of it by {x}, {p} rupees.'], nodebts: ['Nobody owes anything.'], orders: ['{a} orders by phone are waiting.'], noorders: ['No orders by phone.'], cost: ['You paid {p} rupees for {g}.'], rest: ['And {a} other things.'],
  roundNo: ['Sorry, it is {n} rupees.'], and: 'or', half: { '1': 'one kilo of', '0.25': 'a quarter kilo of', '0.5': 'half a kilo of', '1.5': 'one and a half kilos of' }, units: { kg: 'kilos of', litre: 'litres of', bunch: 'bunches of', dozen: 'dozen', piece: '', packet: 'packets of' },
  one: { units: { litre: 'litre of', bunch: 'bunch of', packet: 'packet of' }, today: 'One bill today, {n} rupees.', orders: 'One order by phone is waiting.', debts: 'Only {x} owes something, {n} rupees.', rest: 'And one other thing.' }, zero: { today: 'No bill yet today.' }, // what counts one thing, or none
};
