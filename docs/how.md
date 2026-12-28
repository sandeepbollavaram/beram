# How Beram is made

The long version of what the [README](../README.md) says in a few lines.

## How it is made

![The way of a sentence. Somebody says "give me two kilos". Saaras writes it down word by word, the rules make "tomato, 2 kg" of it, the journal gets a new line, Bulbul answers 0.8 seconds after the last word. The owner's phone reports the money, and the bill comes out. In orange: what steps in when a part fails](how.webp)

- **Everything is live.** The bill changes while somebody is still speaking, in pencil. When the sentence is over it turns to ink.
- **It talks like a shopkeeper, and knows when to be quiet.** "Good morning", "what goes into a sambar?" get an answer, in the language of the question; a mother who calls her child does not. Sarvam Prism judges in a tenth of a second to whom something was said, and only then Sarvam-105B is asked for an answer. 60 sentences in five languages: 57 right, and not one time it talked into somebody else's talk ([sim/chat.js](../sim/chat.js)). A chat can never touch the bill, and an answer with a number, a price or goods that are not on the shelf is thrown away ([server/chat.js](../server/chat.js)).
- **A photo fills the shelf.** The owner takes a picture of the supplier's bill, Document AI reads it, and Beram finds its own goods in it: "ఉల్లిగడ్డ, 1 bag (50 kg)" are fifty kilos of onions. The owner sees every row and says yes; the price on that paper is what the owner has paid, so it never becomes the price of the shop ([server/paper.js](../server/paper.js)).
- **"What should I buy tomorrow?"** An agent in Sarvam Cowork gets the numbers of the day, looks up on the web whether tomorrow is a festival, and proposes the list for the wholesale market: "நாளை போகி, நாளை மறுநாள் பொங்கல்", so ten dozen bananas instead of five. For the same shop it says Lohri in Punjabi, Holi in Marathi, and nothing on an ordinary day. Beram checks every line, no customer's name leaves the shop, and the owner decides. Ten seconds, about ₹0.40 ([server/plan.js](../server/plan.js), [cowork/agents.js](../cowork/agents.js)).
- **Tomorrow's market list is spoken.** "Two bags of onions, tomatoes thirty, no, forty kilos." Dictate writes the list as it was meant, with forty.
- **The phone answers itself.** A voice agent takes the order in the caller's language, and passes on the caller's own words. It knows no price: the rules of the shop read the words, as they do at the counter, and the agent reads out what comes back. Beram writes nothing down at a price that the caller has not heard. The order waits on the screen of the box: whose it is and what it comes to. One tap, or "I am Ramesh, I ordered by phone", makes it the bill ([server/order.js](../server/order.js)). Customers go on calling the owner's number; when nobody can pick up there, the call goes on to Beram ([how to connect a number](../phone/agent.md#a-real-number)). [Lift the receiver](https://beram.bollavaramsandeep.workers.dev/call): whoever has no number to call talks to the same agent in the browser ([server/call.js](../server/call.js), [box/call.js](../box/call.js)). It needs a key of Voice Agents in `VOICE_AGENTS_KEY`; without one, or when the calls of the day are used up, the phone says that it is resting.
- **Two opinions on every new name.** When the owner says "ten kilos of mushrooms came", Sarvam-105B names it in all languages and Sarvam Translate checks it: the English word has to lead back to what the owner said (బీరకాయ is a ridge gourd, no cucumber), and every other name has to be confirmed. Of 54 names 4 were wrong before; now none is, and 11 are left out: there Beram writes the owner's own word in the other letters.
- **Eleven languages, and one ear for those that mix.** Telugu, Hindi, Tamil, Kannada and English are heard together, mixed as people mix them. The alphabets of India were built alike, and an ear that listens in Telugu writes Hindi words in Telugu letters. So a word gets one key, whatever letters it is written in ([core/letters.js](../core/letters.js)). Malayalam, Gujarati, Bengali, Punjabi and Odia each stand behind their own letters: নুন is salt in Bengali and must never touch నూనె, the Telugu oil. Marathi and Hindi share theirs, so the shop's own language is asked first. A language is four files: what is heard, what is said, what stands on the box, and invented people who test it. Beram answers in the language it was spoken to.
- **Everything is a line in a journal.** What was said, and what it did. The bill is what the journal adds up to ([core/shop.js](../core/shop.js)). So "undo" crosses out a line, and every line of a bill knows the sentences it came from.
- **A model never makes a number.** The rules read every sentence first ([core/hear.js](../core/hear.js)). What they do not know every word of goes to a language model, and every number, name and product in its answer must have been said ([server/mind.js](../server/mind.js)).
- **"He gave the money"** closes the bill after three seconds in which anybody can say no. **"I have paid"** waits until the owner's phone has reported the sum ([docs/payments.md](payments.md)).
- **It listens to the people at the counter.** The ear learns how loud they are, and lets the neighbours talk ([box/mic.js](../box/mic.js)). Silence, a fan or a mixer never leave the shop. And it looks back: "all right, …" at the beginning is not lost, not even when it is said into Beram's answer.
- **Every shop has a room of its own.** At Cloudflare a shop is a small program with its own database ([cloud/worker.js](../cloud/worker.js)). It sleeps while nobody speaks, with all lines open, and the next word wakes it up. "That is 76 rupees. What else?" is spoken by Bulbul once and then kept for all shops; what has a customer's name in it stays at home.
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
| **Cowork** | two agents ([cowork/agents.js](../cowork/agents.js)): one plans tomorrow's market with the festivals, one writes the exams that Beram is tested with ([sim/exam.js](../sim/exam.js)) |
| **Voice Agents** | answer the shop's phone and leave the order on the counter ([phone/agent.md](../phone/agent.md)); in the browser over their live line ([box/call.js](../box/call.js)) |
| **Content Studio** | its dubbing speaks the film of a purchase in Kannada, Malayalam, Marathi, Gujarati and Bengali ([film/dub.mjs](../film/dub.mjs)) |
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

![Three phones. The day as bills on a wire, longer bills for larger sums, and the goods as price slates. One bill, with the bargaining it came from under every line. The red account book, and the settings on the back of the box](owner.webp)

Hold the brass knob for a second, scan the code with your phone, and the shop is in your pocket. Whatever can be tapped there can also be said: "tomato 45", "ten kilos of onions came", "how much does Ramesh owe?" Under every line of a bill stands the bargaining it came from. Nobody has to believe the machine.

**One bill, two halves.** "Sixty by UPI, the rest on Ramesh's account": the code asks for 60, the bill waits until these 60 have come, and the book gets the rest. If nobody says whose book, Beram asks; and if the noise of the shop has swallowed the number, it asks how much, and never writes the whole bill into the book. "Sixty in cash, the rest by GPay" goes into no book: the code asks for what the notes leave over. "Here is five hundred, give me the rest" is change and touches no book ([core/part.js](../core/part.js)). The idea came from trying [Tinkili](https://tinkili.web.app/shopkeeper), another project of this hackathon.

**What was paid becomes a price.** "I got twenty kilos of tomatoes worth 25 rupees": twenty kilos are on the shelf, a margin comes on top, and tomatoes cost 33 from now on. It works for shirts and phones as well, in eleven languages, and in two breaths too: "ten kilos of onions came", "thirty a kilo". If a sack came, Beram asks how many kilos are in it. The buying price is never said aloud, customers have ears; and at the box itself a shop only takes such words if its owner allows it. A customer who wants "some tomatoes" gets a question back, not a kilo ([core/intake.js](../core/intake.js), [sim/vague.js](../sim/vague.js)).

![A phone in front of a new box. On the phone is a closed shutter under an empty yellow board. A name is painted on the board, the shutter rolls up, the shop with its price slates stands behind it, and the box prints a slip with the number of the shop](claim.webp)

**A box finds its owner.** A new box belongs to nobody. Read the code on its screen with your phone: there is a closed shutter with an empty board above it. Paint the name of your shop on the board, say what you sell and where the money goes, press *Open*, and the shutter rolls up. From then on the box works for you, and for nobody else: the counter and the owner have different keys, a second phone has to knock, and the first slip that the box prints is the way back in when the phone is lost ([test/claim.test.js](../test/claim.test.js)).

**The box answers its owner.** Many shopkeepers do not read, so a page with figures is no help to them. They hold the knob for a second, scan the box with their phone and put a finger on it, and the box says "tell me". For a minute and a half it is theirs, and every question gives it another minute: "How many kilos of tomatoes are left?" "What is running out?" "What did we earn?" "Who owes us money?" A red bar shows how long, and the knob ends it. The finger never leaves the phone: the phone signs a number that the server has just made up, and the server keeps only the public key (WebAuthn, [server/finger.js](../server/finger.js)). Up to three people can be owners. The rules read the question; if they do not know its words, a model may choose which facts to look up, but it never sees a figure and never says one ([server/agent.js](../server/agent.js)). Without the finger the box says that this is for the owner.

**Helpers get a key of their own.** When a second phone knocks, the owner lets it in as a helper or as an owner. A helper's phone is the counter in a pocket: it sells, and shows the goods with their prices. The sales of the day, the account book and what the owner has paid are not hidden on it, they are never sent to it. The owner decides whether helpers may change prices, and takes all their keys back with one touch ([test/helper.test.js](../test/helper.test.js)).

**Nobody turns the money aside.** Where the money goes changes only with four digits that the owner has chosen, or with the number from the first slip. Five wrong ones, and it is locked for an hour. Every phone of the owner hears of a change and sees the UPI ID from before. And every shop has an ID that people can read to each other on the phone, "BR K7MQ 4T2X", which opens nothing ([test/pin.test.js](../test/pin.test.js)).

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
