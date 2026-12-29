# Is it right?

Every test of Beram, with the honest number: what was right at the first try, before anything was repaired.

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
| `sim/came.js`: "ten kilos of onions came", and in the next breath "thirty a kilo" or "three hundred in all", in all eleven languages (rules alone) | 44 | 0 (0 %) | 44 |
| `sim/came.js later`: the same in new words, and customers who say a number right after a delivery (rules alone) | 55 | 49 (89 %) | 55 |
| 37, how somebody is going to pay: "I'll pay by GPay", "shall I PhonePe it?", "done", in all eleven languages (rules alone) | 27 | 10 (37 %) | 27 |
| 38, an owner who speaks English: "we received fifty kilos of onions", "make tomatoes forty-five" (rules alone) | 16 | 9 (56 %) | 16 |
| `sim/part.js`: one bill paid in two halves, "sixty by UPI, the rest on Ramesh's account"; and what only sounds like it, in all eleven languages (rules alone) | 50 | 13 (26 %) | 50 |
| `sim/part.js later`: the same in new words (rules alone) | 29 | 28 (97 %) | 29 |
| `sim/part.js both`: notes and phone for one bill, "sixty in cash, the rest by GPay", in all eleven languages (rules alone) | 30 | 5 (17 %) | 30 |
| `sim/part.js both later`: the same in new words (rules alone) | 16 | 14 (88 %) | 16 |
| bills in two halves, spoken by computer voices in shop noise, written down by Saaras, in all eleven languages (rules alone) | 63 | 50 (79 %) | 54, and 7 times Beram asks instead of guessing |
| `sim/part.js now`: Beram asks "How much are you paying now?" and gets an answer: sixty, half, nothing, all of it on the account (rules alone) | 24 | 23 (96 %) | 24 |
| `sim/judge.js`: the first visit. "Can I get a discount?" before anything is named and when the bill is added up, "that is all" after the sum has been asked for (rules alone) | 52 | 1 (2 %) | 52 |
| `sim/judge.js later`: the same in other words, and 14 remarks beside an empty counter that must wake nobody | 75 | 62 (83 %) | 75 |
| the same second list, spoken by computer voices in shop noise (`sim/judge.js heard`; most misses are other people's words in the sentence) | 61 | 49 (80 %) | 52 |
| `sim/latin.js`: "tamatar kitne ka hai", people type their own language with English letters, or mix two (rules alone) | 48 | 28 (58 %) | 48 |
| `sim/latin.js later`: other spellings, never seen | 45 | 40 (89 %) | 45 |
| `sim/latinboss.js`: the owner in English letters: "aaj kitne ki bikri hui", "bees kilo tamatar aaya" (rules alone) | 36 | 13 (36 %) | 36 |
| `sim/latinboss.js later`: never seen | 34 | 29 (85 %) | 34 |
| every number up to sixty in ten languages, as an order in English letters (test/typed.test.js) | 1,460 | 1,432 (98 %) | 1,460 |
| `sim/worth.js`: "potatoes for twenty rupees" is a sum, "will you give them for thirty?" a price for the kilo (rules alone) | 40 | 18 (45 %) | 40 |
| `sim/worth.js later`: never seen, with traps | 29 | 27 (93 %) | 29 |
| `sim/short.js`: the shortest answers, "that's it", "okay", "no", "two" (rules alone) | 154 | 138 (90 %) | 154 |
| `sim/breath.js`: the whole purchase in one breath: "three kilos of onions, put it on Ramesh's account" (rules alone) | 34 | 22 (65 %) | 34 |
| `sim/breath.js later`: never seen, with an "only" that means only | 27 | 22 (81 %) | 26 |
| `sim/wish.js`: "I want to buy a laptop" in a vegetable shop, and "I want to go home" (with the model) | 40 | 15 (38 %) | 36 |
| `sim/wish.js later`: 28 more, never seen. Four of the misses are meant so: a pen and an umbrella are borrowed, and nobody answers that | 28 | 19 (68 %) | 19 |
| 20, sacks with a price, a rate behind, a total (rules alone) | 30 | 12 (40 %) | 30 |
| hundreds and thousands as people say them, in all eleven languages | 202 | 125 (62 %) | 202 |
| 21, goods that come in, big numbers, "some": spoken by computer voices in shop noise, written down by Saaras (rules alone, four languages) | 40 | 36 (90 %) | 37 |
| 22, the code stands on the screen: "it has come", "done", "not yet", in all eleven languages (rules alone) | 46 | 13 (28 %) | 46 |
| 23, the same in new words, and what else can come: a son, the power, the evening (rules alone) | 32 | 24 (75 %) | 32 |
| 24, goods that come in, in the seven languages that joined last (rules alone) | 42 | 27 (64 %) | 42 |
| 24, the same: spoken by computer voices in shop noise, written down by Saaras (rules alone) | 42 | 29 (69 %) | 38 |
| 25, I bought, I took, I brought: thirty kilos are a delivery, two are an order (rules alone) | 32 | 30 (94 %) | 32 |
| 26, the small words of every day: sir, madam, give!, leave it, finished, has come (rules alone) | 45 | 31 (69 %) | 45 |
| 27, brinjal instead of onions, and "only two or three are left" (rules alone) | 33 | 11 (33 %) | 33 |
| 28, brother, uncle, master; lemons too; "forty? thirty-two!" (rules alone) | 44 | 22 (50 %) | 44 |
| 29, the digits of every script (२ किलो), "I will pay thirty-five", "not a rupee less" (rules alone) | 40 | 11 (28 %) | 40 |
| 30, forty sentences in Gujarati, where the examiner had found Beram weakest (rules alone) | 40 | 35 (88 %) | 40 |
| 31, another kilo, make the price fifty, few customers today, a reasonable price, I take two rupees off (rules alone) | 59 | 31 (53 %) | 59 |
| 32, the account book: paid back, how much is open, write it down, I pay tomorrow (rules alone) | 44 | 11 (25 %) | 44 |
| 33, the same with other words, new names, and people who only promise (rules alone) | 30 | 29 (97 %) | 30 |
| 34, two thoughts in one sentence: two people of the book, or the book and the shelf (rules alone) | 26 | 2 (8 %) | 26 |
| whole orders on the phone, with house numbers, the hour and second thoughts ([sim/calls.js](../sim/calls.js), rules alone) | 43 | 24 (56 %) | 42 |
| the same, new sentences after the repair | 33 | 24 (73 %) | 33 |
| 35, "two kilos for sixty" is sixty for both, "two kilos at thirty-five" is thirty-five each (rules alone) | 35 | 10 (29 %) | 35 |
| 36, the same with other goods and numbers, after the repair | 22 | 20 (91 %) | 22 |
| what owners ask in the evening, in eleven languages ([sim/owner.js](../sim/owner.js), rules alone) | 74 | 12 (16 %) | 74 |
| the same with other words, written after the repair | 37 | 33 (89 %) | 36 |

`node sim/strict.js` sends hard customers: "I need it only for fifteen rupees", "fifteen, final", "okay, fifteen", for a kilo that costs forty, in eleven languages and nine kinds of talk. The first run, on 26 December, was a shock: in 412 of 891 talks the box gave in, mostly because a bare "fifteen rupees" was taken for the word of the shop. Now only the owner and Beram name a price for the shop, an "okay" agrees to the shop's last word and never to one's own, and less than half of the price moves nobody: 891 of 891, and none of the 2,112 talks made from all the other lists goes below the owner's limit.

`node sim/exam.js bn` lets a stranger write the exam: an agent in Sarvam Cowork invents sentences and their meaning, and has never seen the rules. The first one, in Telugu and Hindi on 26 December, was humbling: with the rules alone 45 of 80 as the examiner meant it. The second, in Tamil, Kannada and Marathi on 27 December: 59 of 120. It showed that "sir" was a four in Tamil. The third, in Malayalam, Gujarati and Bengali: 67 of 120. It led to "yesterday", which was a banana in Bengali. The fourth, in Punjabi and Odia: 48 of 80. It led to the digits of the scripts, which Beram had not read at all. After the repairs the three stand at 80, 73 and 55. The examiner makes mistakes as well, so nobody trains for its number: what is beyond doubt becomes a new list. That is where the next mistakes come from.

The six youngest lists were also spoken by Bulbul and written down by Saaras: 140 of 144 sentences keep their meaning on the way through voice and ear.

The third list was also spoken, by forty computer voices in shops with echo, traffic, mixers and neighbours: 48 of 64 right at the first try, the whole way from sound to meaning, and 62 now ([sim/spoken.js](../sim/spoken.js)). When a Telugu shop hears the Hindi, Tamil and English ones, its ear writes them down as they sound ("థైలీ దే దోగి క్యా"): 25 of 33 at first, 30 now.

`node sim/loud.js real` goes the whole way: many voices of Bulbul speak in Telugu and Hindi, in shops with a fan, a street, a mixer or a crowd behind them, with echo, and with neighbours who talk about vegetables too. The sound goes through the ear of the page and the real Sarvam to the bill, in real time.

| | sentences | right |
|---|---|---|
| first shops, first try | 96 | 74 |
| harder shops, new sentences | 120 | 79 |
| harder shops, new sentences again, after what we had learned | 120 | 101 |

The last line is the honest one: nobody had heard these sentences before. The bill is right 0 to 0.14 seconds after the last word (median). What we learned on the way: a list of product names as a hint makes the recognizer invent products when only noise arrives; it writes noise down as "yes"; and sound that arrives in one big piece loses its first syllable.
