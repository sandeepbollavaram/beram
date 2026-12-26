# Beram బేరం

**A box on the shop counter. It hears the bargaining and writes the bill.**

![A customer asks for tomatoes in Telugu and offers 35. The box says 38. While the customer still speaks, two kilos appear on the bill. At the end the payment code stands on the screen, and the printed bill comes out in front and hangs over the edge of the counter. With English subtitles](docs/talk.webp)

**Watch the film: [three minutes, in eleven languages](https://beram.bollavaramsandeep.workers.dev/film).** Change the language while it plays: the picture goes on, and the next word is spoken in yours. **New: [the phone rings](https://beram.bollavaramsandeep.workers.dev/film#en.ring)**, why the box exists, a real call that becomes an order on its screen, and the box that is being built. [Only the call, 47 seconds](https://beram.bollavaramsandeep.workers.dev/film/call.mp4).

[![A shop counter with tomatoes on a hanging scale, limes, a slate, and the box](film/poster.jpg)](https://beram.bollavaramsandeep.workers.dev/film)

**Try it: [beram.bollavaramsandeep.workers.dev](https://beram.bollavaramsandeep.workers.dev).** Touch the box and bargain, or type. It understands and speaks eleven languages: Telugu, Hindi, Tamil, Kannada, Malayalam, Marathi, Gujarati, Bengali, Punjabi, Odia and English.

[The same with sound, 36 seconds](https://beram.bollavaramsandeep.workers.dev/talk.mp4), filmed on the public page. The voices of the customer and the owner are computer voices.

Small shops sell loose goods at a price that is talked over. Billing software wants that price typed in. Beram listens to both people, follows the price until they agree, shows the payment code and prints the bill. When nobody is at the counter it sells by itself, and never below the lowest price the owner allows. Nobody touches a key.

Being built during the Sarvam Year-End Hackathon, 25 to 30 December 2026.

## Start

Node 22 or newer. There is nothing to install.

```
cp .env.example .env      # put your Sarvam key in it
npm start
```

Open http://localhost:4830, touch the box and talk. Without a key you can type. For a phone in the same Wi-Fi start it with `HOST=0.0.0.0 npm start`.

At Cloudflare, on the free plan, for as many shops as you like:

```
npx wrangler secret put SARVAM_API_KEY
npx wrangler deploy
```

## How it is made

![The way of a sentence. Somebody says "give me two kilos". Saaras writes it down word by word, the rules make "tomato, 2 kg" of it, the journal gets a new line, Bulbul answers 0.8 seconds after the last word. The owner's phone reports the money, and the bill comes out. In orange: what steps in when a part fails](docs/how.webp)

- **Everything is live.** The bill changes while somebody is still speaking, in pencil. When the sentence is over it turns to ink.
- **It talks like a shopkeeper, and knows when to be quiet.** "Good morning", "what goes into a sambar?" get an answer, in the language of the question; a mother who calls her child does not. Sarvam Prism judges in a tenth of a second to whom something was said, and only then Sarvam-105B is asked for an answer. 60 sentences in five languages: 57 right, and not one time it talked into somebody else's talk ([sim/chat.js](sim/chat.js)). A chat can never touch the bill, and an answer with a number, a price or goods that are not on the shelf is thrown away ([server/chat.js](server/chat.js)).
- **A photo fills the shelf.** The owner takes a picture of the supplier's bill, Document AI reads it, and Beram finds its own goods in it: "ఉల్లిగడ్డ, 1 bag (50 kg)" are fifty kilos of onions. The owner sees every row and says yes; the price on that paper is what the owner has paid, so it never becomes the price of the shop ([server/paper.js](server/paper.js)).
- **"What should I buy tomorrow?"** An agent in Sarvam Cowork gets the numbers of the day, looks up on the web whether tomorrow is a festival, and proposes the list for the wholesale market: "நாளை போகி, நாளை மறுநாள் பொங்கல்", so ten dozen bananas instead of five. For the same shop it says Lohri in Punjabi, Holi in Marathi, and nothing on an ordinary day. Beram checks every line, no customer's name leaves the shop, and the owner decides. Ten seconds, about ₹0.40 ([server/plan.js](server/plan.js), [cowork/agents.js](cowork/agents.js)).
- **Tomorrow's market list is spoken.** "Two bags of onions, tomatoes thirty, no, forty kilos." Dictate writes the list as it was meant, with forty.
- **The phone answers itself.** A voice agent takes the order in the caller's language, and passes on the caller's own words. It knows no price: the rules of the shop read the words, as they do at the counter, and the agent reads out what comes back. Beram writes nothing down at a price that the caller has not heard. The order waits on the screen of the box: whose it is and what it comes to. One tap, or "I am Ramesh, I ordered by phone", makes it the bill ([server/order.js](server/order.js)). Customers go on calling the owner's number; when nobody can pick up there, the call goes on to Beram ([how to connect a number](phone/agent.md#a-real-number)). [Lift the receiver](https://beram.bollavaramsandeep.workers.dev/call): whoever has no number to call talks to the same agent in the browser ([server/call.js](server/call.js), [box/call.js](box/call.js)). It needs a key of Voice Agents in `VOICE_AGENTS_KEY`; without one, or when the calls of the day are used up, the phone says that it is resting.
- **Two opinions on every new name.** When the owner says "ten kilos of beetroot came", Sarvam-105B names it in all languages and Sarvam Translate checks it: the English word has to lead back to what the owner said (బీరకాయ is a ridge gourd, no cucumber), and every other name has to be confirmed. Of 54 names 4 were wrong before; now none is, and 11 are left out: there Beram writes the owner's own word in the other letters.
- **Eleven languages, and one ear for those that mix.** Telugu, Hindi, Tamil, Kannada and English are heard together, mixed as people mix them. The alphabets of India were built alike, and an ear that listens in Telugu writes Hindi words in Telugu letters. So a word gets one key, whatever letters it is written in ([core/letters.js](core/letters.js)). Malayalam, Gujarati, Bengali, Punjabi and Odia each stand behind their own letters: নুন is salt in Bengali and must never touch నూనె, the Telugu oil. Marathi and Hindi share theirs, so the shop's own language is asked first. A language is four files: what is heard, what is said, what stands on the box, and invented people who test it. Beram answers in the language it was spoken to.
- **Everything is a line in a journal.** What was said, and what it did. The bill is what the journal adds up to ([core/shop.js](core/shop.js)). So "undo" crosses out a line, and every line of a bill knows the sentences it came from.
- **A model never makes a number.** The rules read every sentence first ([core/hear.js](core/hear.js)). What they do not know every word of goes to a language model, and every number, name and product in its answer must have been said ([server/mind.js](server/mind.js)).
- **"He gave the money"** closes the bill after three seconds in which anybody can say no. **"I have paid"** waits until the owner's phone has reported the sum ([docs/payments.md](docs/payments.md)).
- **It listens to the people at the counter.** The ear learns how loud they are, and lets the neighbours talk ([box/mic.js](box/mic.js)). Silence, a fan or a mixer never leave the shop. And it looks back: "all right, …" at the beginning is not lost, not even when it is said into Beram's answer.
- **Every shop has a room of its own.** At Cloudflare a shop is a small program with its own database ([cloud/worker.js](cloud/worker.js)). It sleeps while nobody speaks, with all lines open, and the next word wakes it up. "That is 76 rupees. What else?" is spoken by Bulbul once and then kept for all shops; what has a customer's name in it stays at home.
- **The owner can bring anything.** "Kashmiri apple, ten kilos came." Beram asks what it costs, and a moment later a customer can ask for कश्मीरी सेब.

| Sarvam | does |
|---|---|
| **Saaras** | writes down what is said, word by word, while it is being said |
| **Sarvam-105B** | understands what people mean when they do not talk in commands |
| **Bulbul** | speaks, and starts before its sentence is finished |
| **Sarvam Translate** (Mayura is its spare) | checks what a new product is called in the other languages, so that no wrong name gets onto a bill |
| **Sarvam Prism** | judges whether something was said to the shop, to the family or into a phone |
| **Document AI** | reads the photo of a supplier's bill, for the stock |
| **Dictate** | writes the owner's market list, as it was meant |
| **Cowork** | two agents ([cowork/agents.js](cowork/agents.js)): one plans tomorrow's market with the festivals, one writes the exams that Beram is tested with ([sim/exam.js](sim/exam.js)) |
| **Voice Agents** | answer the shop's phone and leave the order on the counter ([phone/agent.md](phone/agent.md)); in the browser over their live line ([box/call.js](box/call.js)) |
| **Content Studio** | its dubbing speaks the film of a purchase in Kannada, Malayalam, Marathi, Gujarati and Bengali ([film/dub.mjs](film/dub.mjs)) |
| **Token Factory** | Gemma, the second mind when the first one is slow or has overlooked something |

```
core/     the shop: words, sentences, bills. Plain functions, no network
server/   the live line of each device, Sarvam, the journals on disk
box/      the page: microphone, screen, paper
hardware/ the box itself: its 3D model, circuit board, parts and program
phone/    the voice agent that answers the shop's phone
cowork/   two agents in Sarvam Cowork: the market planner and the examiner
sim/      invented people who know how the day must end, loud shops, and a storm
cloud/    a room for every shop at Cloudflare, with a memory of its own
film/     the films: one picture, eleven voices, and what is said
```

## The owner's side

![Three phones. The day as bills on a wire, longer bills for larger sums, and the goods as price slates. One bill, with the bargaining it came from under every line. The red account book, and the settings on the back of the box](docs/owner.webp)

Hold the brass knob for a second, scan the code with your phone, and the shop is in your pocket. Whatever can be tapped there can also be said: "tomato 45", "ten kilos of onions came", "how much does Ramesh owe?" Under every line of a bill stands the bargaining it came from. Nobody has to believe the machine.

**What was paid becomes a price.** "I got twenty kilos of tomatoes worth 25 rupees": twenty kilos are on the shelf, a margin comes on top, and tomatoes cost 33 from now on. It works for shirts and phones as well, in eleven languages. If a sack came, Beram asks how many kilos are in it. The buying price is never said aloud, customers have ears; and at the box itself a shop only takes such words if its owner allows it. A customer who wants "some tomatoes" gets a question back, not a kilo ([core/intake.js](core/intake.js), [sim/vague.js](sim/vague.js)).

![A phone in front of a new box. On the phone is a closed shutter under an empty yellow board. A name is painted on the board, the shutter rolls up, the shop with its price slates stands behind it, and the box prints a slip with the number of the shop](docs/claim.webp)

**A box finds its owner.** A new box belongs to nobody. Read the code on its screen with your phone: there is a closed shutter with an empty board above it. Paint the name of your shop on the board, say what you sell and where the money goes, press *Open*, and the shutter rolls up. From then on the box works for you, and for nobody else: the counter and the owner have different keys, a second phone has to knock, and the first slip that the box prints is the way back in when the phone is lost ([test/claim.test.js](test/claim.test.js)).

**Helpers get a key of their own.** When a second phone knocks, the owner lets it in as a helper or as an owner. A helper's phone is the counter in a pocket: it sells, and shows the goods with their prices. The sales of the day, the account book and what the owner has paid are not hidden on it, they are never sent to it. The owner decides whether helpers may change prices, and takes all their keys back with one touch ([test/helper.test.js](test/helper.test.js)).

**Nobody turns the money aside.** Where the money goes changes only with four digits that the owner has chosen, or with the number from the first slip. Five wrong ones, and it is locked for an hour. Every phone of the owner hears of a change and sees the UPI ID from before. And every shop has an ID that people can read to each other on the phone, "BR K7MQ 4T2X", which opens nothing ([test/pin.test.js](test/pin.test.js)).

## It takes care of itself

A shop cannot wait for somebody who understands computers. So every part has a spare that steps in without being asked:

| When this fails | this happens |
|---|---|
| the Wi-Fi | whatever is said, typed or pressed is kept, for ten minutes if it must be, sent again in its order, and counted once |
| Saaras answers nothing | the sentence goes as an ordinary request, then to an older model. If nobody can write it down, Beram asks to say it once more |
| Sarvam-105B is slow or busy | a second model answers after 0.6 seconds; without both the rules go on alone |
| Bulbul is silent | an older voice, then what Beram has said before, then the voice of the device, then the screen |
| the disk is full, or the power goes while a line is written | the shop goes on from memory and writes later; half a line is left out and comes again from the device |
| the server falls over or hangs | a second process starts it again; a bill that was about to close still closes |
| a call takes the microphone | the ear comes back by itself |

`node sim/storm.js` breaks all of it at the same time. The worst run so far, on 25 December 2026: 300 mornings at 300 counters within 75 seconds, the server killed 34 times, the Wi-Fi cut or frozen 2,126 times, 9,720 requests to a pretend Sarvam failed. At the end the disk was read: every one of 4,538 sentences was there once and in its order, and all 300 mornings had the right bills, prices, stock and debts.

The same afternoon the storm ran next to a film that was being rendered, and on the slow computer it found what a fast one had hidden: a sentence that was counted twice, because the device asked to say it again while the server was still writing it down. Now the device asks the server first, and a sentence belongs to the newest line it came on. Since then 1,290 mornings in a row were right, with the line cut or frozen about 5,000 times, up to four storms at once.

## The box

[![All parts of the box, pulled apart: front, screen, two ears, lights, speaker, foot, bill printer, paper, battery](hardware/pictures/apart.webp)](hardware/README.md)

A plate with a screen, a foot with the printer in it, one plug, and a circuit board of our own. It is drawn, checked for its fit and ready to print; its program is written and compiled, and the server draws every screen for it in eleven scripts. [Nobody has built it yet](hardware/README.md).

## Is it right?

Every number from 1 to 199 in Telugu, Hindi and English, and to 99 in the other eight languages, with everything that can hang on it ("for thirty-eight", "ముప్పై ఎనిమిదికి ఇస్తారా?"), is read in each test run.

`node sim/play.js 1000` plays invented mornings: customers who bargain, take three things in one breath and change their minds, and an owner in between. Whoever invents a story knows its end, so every bill, price, stock and debt can be checked. On 25 December 2026: 10,000 mornings, 151,000 sentences, no mistake, with the rules alone. That only shows that the arithmetic of a talk is right. The sentences are ours, put together by chance; real people will find others.

`node sim/talk.js` asks for sentences as people really say them ("then I might as well close the shop" is a no). Each list was written before anybody looked how Beram would do. Only the first try is an honest number; afterwards the mistakes were repaired in principle, never sentence by sentence. The fifth list taught Beram to hear part by part: "drop the onions, make the tomatoes three kilos and tell me the total" are three wishes, and each finds the shop as the one before has left it. The sixth list is the most important one: a sentence that is missed gets said again, but a bag that turns into a kilo of onions costs somebody money. The bill only moves when somebody has said what for.

| list | sentences | right at the first try | now |
|---|---|---|---|
| 1 | 64 | 39 (61 %) | 63 |
| 2 | 40 | 27 (68 %) | 40 |
| 3 | 64 | 47 (73 %) | 64 |
| 4 | 48 | 38 (79 %) | 47 |
| 5, two or three wishes in one breath | 40 | 25 (63 %) | 40 |
| 6, nothing is sold: a bag, change, a phone call, last month's price | 48 | 33 (69 %) | 48 |
| 7, the same with new sentences, to see whether the repair was real | 24 | 23 (96 %) | 24 |
| 8, "that's all, how much?", and what only sounds like it (rules alone) | 22 | 9 (41 %) | 22 |
| 9, the same with new sentences (rules alone) | 16 | 15 (94 %) | 15 |
| Kannada, begun on 26 December (rules alone) | 24 | 19 (79 %) | 24 |
| Malayalam, Gujarati | 24 each | 19 each (79 %) | 24 |
| Bengali, Punjabi | 24 each | 21 each (88 %) | 24 |
| Odia, Marathi | 24 each | 22 and 23 (94 %) | 24 |
| 10, the seven youngest languages: nothing is sold ("I took two kilos yesterday, half were bad") | 49 | 35 (71 %) | 49 |
| 11, the same thoughts in new words, in all eleven languages | 33 | 32 (97 %) | 33 |
| 12, five rupees less, a loss at that price, "forty a kilo?!", in all eleven languages (rules alone) | 55 | 14 (25 %) | 55 |
| 13, the same thoughts in new words, in all eleven languages (rules alone) | 33 | 21 (64 %) | 33 |
| 14, "one more kilo", and traps where और, ఇంకా, ଆଉ only mean "and" (rules alone) | 38 | 27 (71 %) | 38 |
| 15, the same thoughts in new words (rules alone) | 26 | 25 (96 %) | 26 |
| 16, goods that come in sacks and crates, in all eleven languages (rules alone) | 33 | 12 (36 %) | 33 |
| 17, the same in new words, and customers who want a whole sack (rules alone) | 14 | 12 (86 %) | 14 |
| 18, Beram asks "how many kilos in all?" and gets an answer: all of it, the weight of one sack, or something else (rules alone) | 36 | 10 (28 %) | 36 |
| 19, the same in new words (rules alone) | 27 | 21 (78 %) | 27 |
| `sim/vague.js`: "some tomatoes", a wish without an amount. Put together by a program, each one a small talk: the wish, Beram's question, "okay", a real amount | 11,000 of 70,590 | 48 % (of the first 2,750) | 11,000 |
| `sim/intake.js`: goods come in, any goods, with what was paid; Beram finds amount, cost and margin and makes the price | 3,300 | 92 % | 3,300 |
| 20, sacks with a price, a rate behind, a total (rules alone) | 30 | 12 (40 %) | 30 |
| hundreds and thousands as people say them, in all eleven languages | 202 | 125 (62 %) | 202 |
| 21, goods that come in, big numbers, "some": spoken by computer voices in shop noise, written down by Saaras (rules alone, four languages) | 40 | 36 (90 %) | 37 |

`node sim/strict.js` sends hard customers: "I need it only for fifteen rupees", "fifteen, final", "okay, fifteen", for a kilo that costs forty, in eleven languages and nine kinds of talk. The first run, on 26 December, was a shock: in 412 of 891 talks the box gave in, mostly because a bare "fifteen rupees" was taken for the word of the shop. Now only the owner and Beram name a price for the shop, an "okay" agrees to the shop's last word and never to one's own, and less than half of the price moves nobody: 891 of 891, and none of the 2,112 talks made from all the other lists goes below the owner's limit.

`node sim/exam.js bn` lets a stranger write the exam: an agent in Sarvam Cowork invents sentences and their meaning, and has never seen the rules. The first one, in Telugu and Hindi on 26 December, was humbling: with the rules alone 45 of 80 as the examiner meant it. That is where the next mistakes come from.

The six youngest lists were also spoken by Bulbul and written down by Saaras: 140 of 144 sentences keep their meaning on the way through voice and ear.

The third list was also spoken, by forty computer voices in shops with echo, traffic, mixers and neighbours: 48 of 64 right at the first try, the whole way from sound to meaning, and 62 now ([sim/spoken.js](sim/spoken.js)). When a Telugu shop hears the Hindi, Tamil and English ones, its ear writes them down as they sound ("థైలీ దే దోగి క్యా"): 25 of 33 at first, 30 now.

`node sim/loud.js real` goes the whole way: many voices of Bulbul speak in Telugu and Hindi, in shops with a fan, a street, a mixer or a crowd behind them, with echo, and with neighbours who talk about vegetables too. The sound goes through the ear of the page and the real Sarvam to the bill, in real time.

| | sentences | right |
|---|---|---|
| first shops, first try | 96 | 74 |
| harder shops, new sentences | 120 | 79 |
| harder shops, new sentences again, after what we had learned | 120 | 101 |

The last line is the honest one: nobody had heard these sentences before. The bill is right 0 to 0.14 seconds after the last word (median). What we learned on the way: a list of product names as a hint makes the recognizer invent products when only noise arrives; it writes noise down as "yes"; and sound that arrives in one big piece loses its first syllable.

## Honest

- In the film the shop is drawn and the narrators are computer voices (Bulbul, one for each language). What the screen of the box and the owner's phone show there was filmed on the real page.
- A private trial version was built on 23 and 24 December 2026, to learn how live speech recognition behaves at a counter. It is not public. All code here is written new from 25 December on.
- The box on the page is a picture of our 3D model with a living screen in it. There is no device yet.
- Nobody has sold anything with it yet. No real shop, no real payment, and the loud shops were made by a computer: all of that is still to come this week.
- Seven of the eleven languages began on 26 December. Their words were written without a native speaker at the table, checked by voices, translations and invented customers. If something sounds odd in yours, please tell us.
- The sample shop, its name and its prices are made up.
