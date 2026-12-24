# Beram బేరం

**A box on the shop counter. It hears the bargaining and writes the bill.**

![A customer asks for tomatoes in Telugu and offers 35. The box says 38. While the customer still speaks, two kilos appear on the bill. At the end the payment code stands on the screen and the printed bill comes out of the roof](docs/talk.webp)

[The same with sound](docs/talk.mp4). The page and the services are real, the voices of the customer and the owner are computer voices.

Small shops sell loose goods at a price that is talked over. Billing software wants that price typed in. Beram listens to both people, follows the price until they agree, shows the payment code and prints the bill. When nobody is at the counter it sells by itself, and never below the lowest price the owner allows. Nobody touches a key.

Being built during the Sarvam Year-End Hackathon, 25 to 30 December 2026.

## Start

Node 22 or newer. There is nothing to install.

```
cp .env.example .env      # put your Sarvam key in it
npm start
```

Open http://localhost:4830, touch the box and talk. Without a key you can type.

## How it is made

- **Everything is live.** The bill changes while somebody is still speaking, in pencil. When the sentence is over it turns to ink.
- **One ear for four languages.** Telugu, Hindi, Tamil and English, mixed as people mix them. The alphabets of India were built alike, and an ear that listens in Telugu writes Hindi words in Telugu letters. So a word gets one key, whatever letters it is written in ([core/letters.js](core/letters.js)). Beram answers in the language it was spoken to.
- **Everything is a line in a journal.** What was said, and what it did. The bill is what the journal adds up to ([core/shop.js](core/shop.js)). So "undo" crosses out a line, and every line of a bill knows the sentences it came from.
- **A model never makes a number.** The rules read every sentence first ([core/hear.js](core/hear.js)). What they do not know every word of goes to a language model, and every number, name and product in its answer must have been said ([server/mind.js](server/mind.js)).
- **"He gave the money"** closes the bill after three seconds in which anybody can say no.
- **The owner can bring anything.** "Kashmiri apple, ten kilos came." Beram asks what it costs, and a moment later a customer can ask for कश्मीरी सेब.
- **Nothing gets lost.** When a connection breaks in the middle of a sentence, the sentence is sent again, and it is never counted twice.

| Sarvam | does |
|---|---|
| **Saaras** | writes down what is said, word by word, while it is being said |
| **Sarvam-105B** | understands what people mean when they do not talk in commands |
| **Bulbul** | speaks, and starts before its sentence is finished |

```
core/     the shop: words, sentences, bills. Plain functions, no network
server/   the live line of each device, Sarvam, the journals on disk
box/      the page: microphone, screen, paper
sim/      invented people who know how the day must end, and loud shops
api/      the same line for a host like Vercel
```

## Is it right?

`node sim/play.js 1000` plays invented mornings: customers who bargain, take three things in one breath and change their minds, and an owner in between. Whoever invents a story knows its end, so every bill, price, stock and debt can be checked. On 25 December 2026: 10,000 mornings, 151,000 sentences, no mistake, with the rules alone. That only shows that the arithmetic of a talk is right. The sentences are ours, put together by chance; real people will find others.

`node sim/loud.js real` goes the whole way: seven voices of Bulbul speak 48 sentences in Telugu and Hindi, each in two shops with a fan, a street, a mixer or a crowd behind it, and the sound goes through the ear of the page and the real Sarvam to the bill, in real time.

| behind the voice | first try | now |
|---|---|---|
| nothing | 5 of 7 | 6 of 7 |
| a fan | 20 of 22 | 21 of 22 |
| a mixer | 23 of 23 | 23 of 23 |
| a street | 16 of 22 | 20 of 22 |
| a crowd | 10 of 22 | 19 of 22 |

Where a sentence changed the bill, the screen was right before the last word had ended in 22 of 45 cases, and within half a second in 40. Both runs used the same sentences, and the first one showed what to repair, so new sentences will do a little worse. What we learned on the way: a list of product names as a hint makes the recognizer invent products when only noise arrives, and it writes noise down as "yes".

## Honest

- A private trial version was built on 23 and 24 December 2026, to learn how live speech recognition behaves at a counter. It is not public. All code here is written new from 25 December on. The 3D model of the box was drawn on the 24th.
- The box is a picture of a 3D model with a living screen in it. There is no device yet.
- Nobody has sold anything with it yet. No real shop, no real payment, and the loud shops were made by a computer: all of that is still to come this week.
- The sample shop, its name and its prices are made up.
