# Beram బేరం

**A box on the shop counter. It hears the bargaining and writes the bill.**

Small shops sell loose goods at a price that is talked over. Billing software wants that price typed in. Beram listens to both people, follows the price until they agree, shows the payment code and prints the bill. Nobody touches a key.

Being built during the Sarvam Year-End Hackathon, 25 to 30 December 2026.

## How it is made

- **Everything is live.** The bill changes while somebody is still speaking, in pencil. When the sentence is over it turns to ink.
- **One ear for four languages.** Telugu, Hindi, Tamil and English, mixed in one sentence. The alphabets of India were built alike, so a word gets one key whatever letters it is written in (`core/letters.js`).
- **Everything is a line in a journal.** What was said, and what it did. The bill is what the journal adds up to. So "undo" crosses out a line, and every rupee can be traced back to a sentence.
- **A model never makes a number.** The rules read every sentence first. What they do not understand goes to a model, and what the model answers must have been said.

## Honest

A private trial version was built on 23 and 24 December 2026, to learn how live speech recognition behaves at a counter. It is not public. All code here is written new from 25 December on. The 3D model of the box was drawn on the 24th.
