// What stands on the box, on the owner's page and on the paper.
export default {
  name: 'English', letter: 'En',
  box: {
    rule: ['How much did we sell today?', 'What is running out?', 'What sells best?'], try: ['Say it or tap it', 'How much is a kilo of tomatoes?', 'Give it for {n}', 'Okay, two kilos', 'That is all', 'Now be the owner'],
    mic: ['Allow the microphone, up by the address', 'Then touch the box again', 'I find no microphone. Type below.'], hint: ['Touch the box and talk as you always do', 'or type here'], enough: 'Listening is used up for today. Typing still works, below.', later: 'I listen again after midnight.', to: 'Sarvam AI writes down what you say, and may keep it', deaf: 'I cannot listen here yet. Please type below.',
    pay: 'Pretend to pay', again: 'Please say that once more', away: 'Waiting for the internet…', mine: 'My shop',
    film: 'The film', owner: 'Scan with the owner\'s phone', wait: 'One moment…',
  },
  call: { say: 'Two kilos of onions and a kilo of tomatoes.', ring: 'Call the shop', end: 'Hang up', rest: 'The phone is resting. Please come to the counter.' },
  owner: {
    near: 'Talk to the box', finger: 'Put your finger here', once: 'Next time only your finger', anything: 'Now ask the box anything', enough: 'Enough', fingers: 'Fingers', away: 'The box is not open yet. Open it with this code.',
    try: 'I got 20 kilos of tomatoes worth 25 rupees',
    plan: 'What should I buy tomorrow?', thinking: 'Looking at today\'s sales and tomorrow\'s calendar…', plenty: 'There is enough of everything for tomorrow.', onto: 'Put it on the list',
    orders: 'Phone orders', fetch: 'Bring to the counter',
    tel: 'Your phone number', line: 'Beram\'s number', divert: 'Open call forwarding in the settings of your phone app. At “busy” and “no answer” put in Beram\'s number.',
    paper: 'Photo of a supplier\'s bill', market: 'Market list', reading: 'Reading…', unread: 'I could not read that. Please go a little closer.', tell: 'Speak', share: 'Send', into: 'Put into stock',
    trial: 'This is still a trial. Please keep your own accounts as well.', paint: 'Name of your shop', kinds: ['Vegetables', 'Kirana', 'Something else'], scan: 'Scan your QR code', keep: 'The number of your shop', lost: 'If the phone is lost, this is the key. The box has printed it for you as well.', knock: 'Another phone wants to come in',
    no: 'No', ask: 'Please say yes on the owner\'s phone', phone_lost: 'Is that phone lost? Type the number of the shop', wrong: 'Not this number', shut: 'This phone has no key. Hold the knob of the box for a second and scan the code.', look: 'Look at a sample shop', day: 'Today', goods: 'Goods',
    book: 'Account book', back: 'Back of the box', cash: 'cash', phone: 'phone', owed: 'account', given: 'Given away in bargaining', price: 'Price', stock: 'Stock',
    cost: 'Bought at', margin: 'Margin %', intake: 'Stock-in at the box', floor: 'Never below', paid: 'Paid back', remind: 'Remind', gone: 'Remove', fresh: 'Something new', name: 'Name of the shop', speaks: 'Speaks', bargains: 'Bargains by itself',
    chats: 'Chats with customers', touch: 'Only my phone closes a bill', waits: 'Waits 3 seconds before a bill', tie: 'Connect the phone', counter: 'Put it on the counter', own: 'Open your own shop', open: 'Open', save: 'Done', hint: 'Say "tomato 45"',
    id: 'Shop ID', pin: 'PIN', choose: 'Choose 4 digits. Only with them can the UPI ID be changed.', prove: 'Your PIN, or the number from the first slip', changed: 'The UPI ID has been changed', before: 'Before', simple: 'Please take other digits',
    helper: 'As a helper', boss: 'As an owner', helps: 'A helper sells and sees the goods. Not the sales, and not what you have paid.', helpers: 'Helpers', dismiss: 'Take back their keys', edits: 'Changed today', hands: ['at the box', 'owner', 'helper'], trust: 'Helpers may change prices',
    parts: ['Ear', 'Mind', 'Voice', 'Memory'], letter: (n, shop, sum) => `Dear ${n}, your account at ${shop} stands at ₹${sum}. Please pay when you can. Thank you.`,
  },
  bill: ['Total', 'Less', 'Cash', 'Account', 'Thank you, come again'],
  number: ['The number of your shop', 'If the phone is lost, this is the key.', 'Keep it.'],
};
