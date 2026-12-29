# Beram బేరం

**A box on the shop counter. It hears the bargaining and writes the bill.**

![A customer asks for tomatoes in Telugu and offers 35. The box says 38. While the customer still speaks, two kilos appear on the bill. At the end the payment code stands on the screen, and the printed bill comes out in front and hangs over the edge of the counter. With English subtitles](docs/talk.webp)

## Try it in one minute

**[beram.bollavaramsandeep.workers.dev](https://beram.bollavaramsandeep.workers.dev)** opens on any phone or laptop. No login, no key. Say the yellow line, or just touch it:

1. "How much is a kilo of tomatoes?" *40 rupees a kilo.*
2. "Give it for 35." *All right, 38 for you.*
3. "Okay, two kilos." *That is 76 rupees. What else?*
4. "That is all." The payment code appears. (Or: "Sixty by UPI, the rest on Ramesh's account." Then the code asks for 60, and the book remembers the rest. "Sixty in cash, the rest by GPay" works as well.) Touch *Pretend to pay*, and the printed slip comes out. (This is a sample shop. Open your own under *My shop*, and the code carries your UPI ID.)
5. *Now be the owner*: your bill is there, with every sentence it came from. "I got 20 kilos of tomatoes worth 25 rupees": the stock grows, and the price becomes 33. Then touch *Talk to the box* and ask the box itself: "How much did we sell today?" "How many kilos of onions are left?"

Then change the language (there are eleven), or [call the shop](https://beram.bollavaramsandeep.workers.dev/call): a voice agent picks up, and your order appears on the box. Rather watch? [The film, three minutes](https://beram.bollavaramsandeep.workers.dev/film), or [one real call, 47 seconds](https://beram.bollavaramsandeep.workers.dev/film/call.mp4).

## Why

In a small Indian shop a price is not printed, it is talked over. "45." "40?" "Okay." The bag goes over the counter, and nobody has written anything down. The account book gets lost, the calculator forgets, and a billing app wants typing while the next customer is waiting. India has 7.92 crore small businesses, and six of ten work without the internet ([government survey, 2025](https://www.mospi.gov.in/uploads/latestReleases/latest_release_1774347321466_c16ddf22-bfff-4097-88a7-b3134e464d51_Press_Note_ASUSE_2025_English.pdf)).

With Beram the shopkeeper talks as always, in their own language, with both hands free. The bill, the stock, the credit book and the day's sales write themselves. When nobody can pick up the phone, Beram takes the order.

## What is new

Voice billing exists. The apps that we found, like [Bol-Billing](https://github.com/AnanthulaSriharshitha/Bol-Billing) or [KiranaVaani](https://github.com/sivasaiboggu/kirana-vaani), take commands: press, say "tomato, two kilos, 40", next. **Beram follows a bargain between two people.** 45, 40, "my neighbour sells for 30", "okay, 38": it knows whose price is whose, waits until they agree, and only then writes. It bargains itself when nobody is at the counter, and never goes below what the owner allows. And **no model ever makes a number**: AI understands the words, our own rules decide every price.

## The first day in a real shop

On 27 December 2026 Beram stood in a vegetable shop, on a laptop, and a customer bought vegetables with it. The shopkeeper called it a good idea, but did not see at first what it was for. About half of it worked. We went through the recording second by second:

| what went wrong | what it does now |
|---|---|
| it talked into the shopping list, and was deaf while it talked | it waits until the list is over, and keeps listening |
| bitter gourd, ginger and eight others were strangers to it | ten more vegetables, in eleven languages |
| a sleeping box tells nobody what it is for | after four quiet seconds it plays a small purchase by itself |
| "ten kilos came" and only then "thirty a kilo": the price was lost | both sentences count as one delivery |
| both hands are full, and nobody opens a page with figures | the owner asks, and the box answers aloud |

![The owner asks the box in Telugu: how much did we sell today, what is running out, how much does Ramesh owe, how much did we earn. The box answers each question out of its own books. With English subtitles](docs/ask.webp)

[The same with sound, 26 seconds](https://beram.bollavaramsandeep.workers.dev/ask.mp4)

## Sarvam is its ear, its mind and its voice

| | what it does | see it |
|---|---|---|
| **Saaras** | writes down the talk, word by word, while it is spoken | touch the box and speak |
| **Bulbul** | answers, 0.8 seconds after the last word | every answer |
| **Sarvam-105B** | understands people who do not talk in commands | "then I might as well close the shop" |
| **Sarvam Prism** | was that said to the shop, or to a child? | call somebody's name: it stays quiet |
| **Voice Agents** | pick up the shop's phone and take the order | [/call](https://beram.bollavaramsandeep.workers.dev/call) |
| **Document AI** | reads the photo of a supplier's bill into the stock | owner's page, *Photo of a supplier's bill* |
| **Dictate** | writes the market list as it was meant | owner's page, *Market list* |
| **Sarvam Translate** (Mayura is its spare) | checks the name of every new product in all languages | say "ten kilos of mushrooms came" |
| **Cowork** | four agents: one plans tomorrow's market with the festivals, three help to build Beram ([cowork/agents.js](cowork/agents.js)) | *What should I buy tomorrow?* |
| **Content Studio** | dubs the film | [/film](https://beram.bollavaramsandeep.workers.dev/film) |
| **Token Factory** | Gemma, the second mind when the first is slow | [server/sarvam.js](server/sarvam.js) |

## Start

Node 22 or newer. There is nothing to install.

```
cp .env.example .env      # put your Sarvam key in it
npm start
```

Open http://localhost:4830, touch the box and talk. Without a key you can type. For a phone in the same Wi-Fi start it with `HOST=0.0.0.0 npm start`. At Cloudflare, on the free plan, for as many shops as you like:

```
npx wrangler secret put SARVAM_API_KEY
npx wrangler deploy
```

## How it works

![The way of a sentence. Somebody says "give me two kilos". Saaras writes it down word by word, the rules make "tomato, 2 kg" of it, the journal gets a new line, Bulbul answers 0.8 seconds after the last word. The owner's phone reports the money, and the bill comes out. In orange: what steps in when a part fails](docs/how.webp)

- **Rules first, then the model.** What the rules do not know every word of goes to Sarvam-105B, and every number, name and product in its answer must have been said ([server/mind.js](server/mind.js)).
- **Everything is a line in a journal.** The bill is what the journal adds up to, so "undo" crosses out a line, and every line knows the sentences it came from ([core/shop.js](core/shop.js)).
- **Every shop has a room of its own**, with its own database ([cloud/worker.js](cloud/worker.js)), a readable shop ID and different keys for the counter, the owner and the helpers. A helper never gets the sales or the buying prices, and the UPI ID changes only with a PIN. A customer's "I have paid" closes no bill, only the shop's word or one touch on the owner's phone does; an owner who wants it strict lets nothing but the touch count. Whoever stands at the counter wipes out no debt, takes back no paid bill and no price of the owner, brings in no goods, and hears neither the debts of others nor the sales of the day ([test/stranger.test.js](test/stranger.test.js), [test/ledger.test.js](test/ledger.test.js)). The owner sees every price and stock-in of the day, with the time and whose phone it came from ([test/paid.test.js](test/paid.test.js), [test/edits.test.js](test/edits.test.js), [test/helper.test.js](test/helper.test.js), [test/pin.test.js](test/pin.test.js)).
- **The owner needs no page.** Whoever does not read scans the box, puts a finger on the phone, and asks: what is left, what is running out, what sold best, what was earned, who owes. Every figure comes out of the books, never out of a model ([core/ask.js](core/ask.js), [server/finger.js](server/finger.js)). A stranger hears that this is private.
- **Every part has a spare.** Without Wi-Fi the words wait and count once. Without the model the rules go on. Without a voice the screen is enough.

[The long version, with the owner's side and what happens when something fails](docs/how.md).

## Is it right?

**321 automatic tests, all pass.** Beyond them:

- Invented customers bargain through thousands of mornings, and every bill, price and debt has to be right at the end. The last 10,000 were.
- 1,835 sentences as people really say them, in all eleven languages: 1,827 are understood. They were written down before anybody looked, so [the first tries](docs/tests.md) are kept too, also the bad ones.
- Hard customers ("fifteen rupees, final!") tried 891 talks to press the price below the owner's limit. None gets through.
- A storm cuts the lines and stops the server while 100 shops are selling. No bill is lost or counted twice.

[All lists and numbers](docs/tests.md).

## The box

[![All parts of the box, pulled apart: front, screen, two ears, lights, speaker, foot, bill printer, paper, battery](hardware/pictures/apart.webp)](hardware/README.md)

A plate with a screen, a foot with the printer in it, one plug, and a circuit board of our own. It is drawn, checked for its fit and ready to print; its program is written and compiled, and the server draws every screen for it in eleven scripts. [Nobody has built it yet](hardware/README.md).

## Honest

- In the film the shop is drawn and the narrators are computer voices (Bulbul, one for each language). What the screen of the box and the owner's phone show there was filmed on the real page.
- A private trial version was built on 23 and 24 December 2026, to learn how live speech recognition behaves at a counter. It is not public. All code here is written new from 25 December on.
- The box on the page is a picture of our 3D model with a living screen in it. There is no device yet.
- It was in a real shop once. The second visit, with the repairs, is still to come. Nobody has paid a real rupee through it yet.
- In the short film above the questions come from a computer voice and the shop's day is invented. The page, the ear, the books and the answers are the real ones.
- Seven of the eleven languages began on 26 December. Their words were written without a native speaker at the table, checked by voices, translations and invented customers. If something sounds odd in yours, please tell us.
- The sample shop, its name and its prices are made up.
