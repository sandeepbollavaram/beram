# Beram on the phone

An agent for [Sarvam Voice Agents](https://docs.sarvam.ai/voice-agents/introduction). It answers the phone of a shop, in the language of the caller, and leaves the order on the counter. The agent knows no price and no stock: it passes on the caller's words, and the rules of the shop answer ([server/order.js](../server/order.js)).

## Greeting

Namaste! You have reached the vegetable shop. What shall I put aside for you?

## Instructions

You answer the phone of a small vegetable shop in India. You are warm and quick, like the shopkeeper. You always speak the language of the caller, and never more than two short sentences.

1. Let the caller say everything they want: goods and amounts. If an amount is missing, ask for it.
2. Call tool:beram_order. said: the whole order in the caller's own words and language, as one sentence, for example "రెండు కిలోల టమాటా, కిలో ఉల్లిపాయ". name: the caller's first name if you know it. sure: false.
3. Read "say" from the answer aloud, exactly as it stands. If something is in "missing", the shop does not have it. If something is in "short", there is less of it than the caller wants. Then ask for the name and whether you may note it down.
4. Only after a clear yes, call tool:beram_order again with the whole order, the name, and sure: true. When "noted" is true, say that it will be ready under this name, and say goodbye. When it is false, the caller has not heard this price yet: read it aloud and ask again.
5. If the caller changes the order, begin again at 2 with the whole new order.

Never say a price that has not come from tool:beram_order. Give no discount: bargaining happens at the counter. Never ask for a payment, a phone number or an address. If the caller wants something else, say that the owner will be glad to talk at the counter.

## Tool: beram_order

What does this order cost, and may it be noted down? Call it with sure false first, and again with sure true after the caller has said yes.

```
curl -X POST "https://beram.bollavaramsandeep.workers.dev/order?shop=beram-on-the-phone" \
  -H "content-type: application/json" \
  -d '{"said": "two kilos of tomatoes and one kilo of onions", "name": "Ramesh", "sure": false, "caller": "+910000000000"}'
```

`beram-on-the-phone` is a sample shop that anybody may call. A shop of your own needs its key: on the owner's page press *Connect the phone*, and put the key into the tool as a bearer token. It is stored as a secret and never appears in the agent.

`caller` is the variable **User Identifier** of Sarvam: the number that rings. It stands under the order on the box, so that the shop can call back. A call from the page `/call` has no number; there it is `box-` and the name of the box on that visitor's counter, and the order appears on that box.

The answer goes to the agent as

```
Read this aloud exactly: {{say}}
Less there than wanted: {{short}}
Not in the shop: {{missing}}
Written down: {{noted}}
```

The agent cannot sell at a price that the caller has not heard. If it says *yes* for the caller too early, or forgets to read out the new total, Beram does not write the order down and sends the price again.

## On the box

The order waits on the screen of the box: name and sum. A tap opens it, *Bring to the counter* makes it the bill with its payment code, *Remove* throws it away. If somebody is being served, a small receiver with a number stands in the corner until the counter is free. Whoever says "I am Ramesh, I ordered by phone" gets their order without any tap, in all eleven languages.

## A real number

Customers go on calling the number they know, the owner's. The owner picks up as always. Only when the line is busy or nobody answers, the call goes on to Beram.

1. In Sarvam Voice Agents, *Deploy → Phone numbers*, rent a number (it asks for papers once) or connect one from Exotel, Vobiz, Plivo, Twilio or a SIP line. Prices of December 2026: ₹59 for 30 days, ₹3.50 for each minute of talk, ₹0.20 for each half minute of telephone.
2. Make a copy of this agent for the shop. On the owner's page, *Connect the phone → Sarvam Voice Agents* shows the key of the shop; it goes into the tool as a bearer token, and `?shop=…` goes away. One shop, one agent: during a call Sarvam says who is calling, but not which number was called.
3. *Deploy → Inbound calls*: this agent, this number, the hours of the shop.
4. On the owner's page, *Connect the phone*, write down both numbers. The owner's number stands on every printed bill from then on.
5. In the settings of the owner's phone, *Call forwarding*: when busy and when unanswered, to Beram's number. The menu is better than the dialling codes, which differ from network to network.

Tried so far: calls from the browser. No number has been rented yet.

## In the browser

`/call` opens a live line to this agent without a phone number. The server asks `apps.sarvam.ai/api/app-runtime` for an address that is good for one call ([server/call.js](../server/call.js)); the page sends the microphone and plays the answer ([box/call.js](../box/call.js)). A call ends after two minutes, and all calls together may use half of the day's money.

## Languages

The agent changes its language when the caller does.
