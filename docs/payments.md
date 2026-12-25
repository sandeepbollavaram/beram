# How Beram knows that the money has come

A code on a screen says nothing about whether somebody has paid. There are three ways, and Beram uses two of them.

| Way | Who knows it | What it needs |
|---|---|---|
| Somebody says it | "He gave the money", "it has arrived" | nothing |
| The owner's phone reports it | the message of the bank or of the payment app | a small app on the phone that passes messages on |
| The payment company reports it | a webhook, for example [Razorpay's](https://razorpay.com/docs/webhooks/qr-codes/) | a business account; not built in |

**"I have paid" and "it has arrived" are not the same.** With the owner's phone connected, Beram takes the first one only as an announcement: it says "one moment", and closes the bill when the phone reports the same sum. After 30 seconds without a message it says that nothing has come. A photo of an old payment does not help anybody.

## Connect the owner's phone

1. Start Beram so that the phone can reach it: `HOST=0.0.0.0 npm start`, phone and computer in the same Wi-Fi.
2. Get a key: on the owner's page (hold the brass knob, scan the code), back of the box, "Connect the phone".
3. On the phone, take an app that can send a notification to an address (for example MacroDroid, or the open [NotificationForwarder](https://github.com/ItsAzni/NotificationForwarder)). Let it watch only the bank and the payment app.
4. Address: `http://<computer>:4830/money`, method POST, header `Authorization: Bearer <key>`, body: title and text of the message.

Try it without a phone:

```
curl -X POST http://localhost:4830/money -H "Authorization: Bearer <key>" -d "₹129 received from Ramesh"
```

The answer is the sum Beram has read, or `null` if it is no payment.

## What is kept

The sum, the time and the number of the payment. Not the text, not who paid. Messages about money that went out, requests, offers and one-time passwords are thrown away ([core/notice.js](../core/notice.js)). The same payment reported twice counts once.

## Not tried yet

The messages in the tests are written in the manner of Indian banks and apps. No real payment has gone through this yet.
