# The box

![The box on a table: a cream plate that leans back, with the payment code on its screen and the sign on top, on a green foot. The bill comes out in front, below the screen](pictures/front.webp)

One plug and Wi-Fi. No keys, no computer next to it. The plate holds the screen, two ears, five lights and a speaker. The foot holds a small bill printer that can be bought one at a time, with its own door for the paper. Behind the screen stands a circuit board of our own.

![All parts, pulled apart: sign, front, screen, lights and speaker, back, foot, printer, battery, socket, floor](pictures/apart.webp)

## Parts

| Part | What we take | Seen for, 26 December 2026 |
|---|---|---|
| Screen and computer | [Waveshare ESP32-S3-Touch-LCD-3.5](https://docs.waveshare.com/ESP32-S3-Touch-LCD-3.5): 3.5 inch, Wi-Fi, sound chip, charger for the battery | [₹3,409](https://robu.in/product/waveshare-esp32-s3-3-5inch-capacitive-touch-display-development-board-320x480-pixels-ips-panel-262k-color-onboard-camera-interface-supports-wi-fi-and-bluetooth-5-without-case/) |
| Bill printer | [Rongta RP203](https://iotcart.in/product/rp203-58mm-panel-thermal-printer): 58 mm, 5 V, up to 3 A, serial line, paper rolls up to 40 mm | ₹2,061 |
| Circuit board | [our own](circuit/), two boards on one panel of 60 × 76 mm | not ordered yet |
| Two ears | INMP441, one behind each group of holes | ₹117 each |
| Lights | five WS2812B, 10 mm apart, behind the sign | ₹179 for ten |
| Battery | 3.7 V, 2000 mAh, flat, 60 × 50 × 4 mm | ₹448 |
| Power | 5 V 3 A with a round plug (5.5 × 2.1 mm, plus inside), a socket for it, a fuse, a capacitor for the moments when the printer pulls hard | ₹289, ₹14, ₹13, ₹25 |
| Ear switch | a slide switch with two sides (6 pins) | ₹14 |
| Case | seven printed parts, about 190 g, fourteen screws M3 × 10 | – |

## Our own board

![Both sides of the panel: the head board with the sockets for ears, lights, switch and knob, and below it the foot board for power and printer](pictures/board.webp)

The computer is bought: an ESP32-S3 with Wi-Fi sits on the screen already. What was missing is everything around it, and that is our board. The upper half plugs straight onto the socket behind the screen; the lower half sits in the foot, so that the big current of the printer never comes near the computer. Eight thin wires join them. Every hole has its name printed beside it, and there are only parts with legs: a steady hand and a simple iron are enough.

[circuit/board.py](circuit/board.py) is the whole drawing: parts, connections, and a small program that finds the way for every wire. It writes the files for the factory, then reads them back, paints them and follows the copper: 35 connections, each one whole, none touching another.

```
python circuit/board.py        # needs numpy, Pillow, scipy and shapely
```

Every one of these was asked, one at a time, with the finished files in front of it: [circuit/checks.md](circuit/checks.md), written by [circuit/test.py](circuit/test.py). The questions come from the makers' plans, from the rules of two factories, and from what went wrong for other people.

| On the board | What | Why |
|---|---|---|
| F1 | RUEF300, a fuse of 3 A that heals itself | between the plug and everything |
| F2 | RUEF110, the same for 1.1 A | a battery without a fuse can burn |
| D1, D4 | 1N5822 | D1 keeps a laptop from feeding the printer; D4 takes the blow when the battery is soldered the wrong way round |
| D2 | 1N4007 | the lights get 4.3 V, so that 3.3 V counts as "on" |
| D3 | 1N5342B, 6.8 V 5 W | a plug with 12 V, or with plus and minus changed, meets this one first. It gives its life for the screen and the printer; the lights may go with it |
| C1 | 1000 µF, 25 V | for the moments when the printer pulls hard |
| R1, R2, R9, R10 | 330 Ω | lights, green light, clock of the ears |
| R3, R5, R7 | 3.3 k | ear switch, printer |
| R4, R6 | 1.8 k | printer |
| R8 | 1 k | the computer must not feed a printer that has no current |
| L1, L2 | two bridges of wire, **left open at first** | the maker numbers pins 1 and 2 differently in version 1 and version 2 of the screen. Measure, then close |
| J1 | pin strip 2 × 16 | onto the socket of the screen |

**Measure before you close L1 and L2.** Plug the head board onto the screen, connect only the USB cable. You see its back now; L1 and L2 are printed there too. Of each pair take the hole nearer to the pin strip: L1 must have 5 V against GND, L2 less than 4.3 V. If it is the other way round, take the board off and close nothing. **Measure the printer too**, at the hole TX while it rests: 5 V is right; with 3.3 V leave out R5 and R7; below zero it is set to RS232 and must not be connected.

To order: send [circuit/files/beram-board.zip](circuit/files/beram-board.zip) to any board factory. Two layers, 1.6 mm, copper 35 µm, 60 × 76.4 mm, the thinnest wire 0.45 mm, the smallest gap 0.3 mm, the smallest hole 0.5 mm. It is one plain rectangle; a line of holes lets the two halves break apart by hand.

## Wires

This is the first drawing, by hand on a small board with holes. It works the same, but without the guards of our board: put a fuse of 1.1 A (RUEF110) into the plus wire of the battery at least.

![The circuit: battery, button, lights and ears on the left, the 32 pins of the screen in the middle, socket, printer and ear switch on the right](pictures/circuit.webp)

Pins and plugs are checked against the makers' own drawings. Why it is drawn this way:

- **The ears are not on the pins of the memory card.** Those have resistors to 3.3 V on the board, and would feed the ears through the back door.
- **The ear switch cuts two things**, the current of the ears and their sound line; the green light hangs on the current. The board also has a small microphone of its own, and that one has to come off. Only then is it true that nothing can listen while the light is off, whatever a program says.
- **The printer has its own 5 V**, never through the board. What it says back goes through two resistors, because it speaks with 5 V and the board listens with 3.3 V.
- **The diode in front of the board** keeps a laptop on the USB socket from feeding the printer. Pull the plug before you connect one anyway.

## The program

![What the box shows: asleep, a price that is talked over, the bill, the payment code, paid; and the printed bill](pictures/screens.webp)

[program/beram](program/beram) is small, because the box is *thin*: it listens, speaks, shows, prints, and says where a finger was. It knows no prices, no letters and no rules. [server/screen.js](../server/screen.js) draws every screen and every bill as a picture of runs, so all eleven scripts look right on a board that has no fonts, and the box in a shop gets better without anybody touching it.

- **The ear is the one of the web page**, in C++: [finder.h](program/beram/finder.h). A test turns that very text into JavaScript and lets both ears listen to the same shops: they found the same sentences in 252 of 252.
- **A sentence stays in the box until the server has written it down.** If the Wi-Fi goes in the middle of a word, it is sent again on the next line; the server knows its number and counts nothing twice.
- **The certificate of the server is checked**, and nothing is sent before somebody speaks.
- **It looks for the speed of the bill printer by itself**: printers of the same kind come with different ones.

To put it onto the board, connect the board by USB (without the 5 V plug) and write [program/beram.bin](program/beram.bin) to address 0 with Espressif's esptool:

```
esptool --chip esp32s3 write-flash 0 beram.bin
```

Then the box opens a Wi-Fi of its own, "Beram", and shows how to get in. The page asks for the Wi-Fi of the shop, the language, the link of the shop ("My shop", then "Put it on the counter") and the number on the screen. To come back there later, hold the knob while the plug goes in.

[program/build.py](program/build.py) builds it again from four packages of Espressif, without the Arduino IDE. `node sim/box.mjs <address>` is a stand-in for the box, for everybody who has no board either.

## Print

![The seven printed parts, each lying as it should be printed](pictures/print.webp)

The files are in [print/](print/). Every part already lies the right way round. **Begin with `test-front.stl`**, the first three millimetres of the front: screen, sign, knob and switch have to fit into it before the rest is printed. Then `test-foot.stl`, the same for the printer.

| File | Colour | Size, mm | Grams | Support |
|---|---|---|---|---|
| `front.stl` | cream | 86 × 142 × 13 | 28 | a little, under the edge of the screen |
| `back.stl` | green | 86 × 142 × 10 | 33 | yes, inside the hump |
| `foot-case.stl` | green | 86 × 90 × 117 | 106 | yes, from the bed |
| `floor-plate.stl` | black | 79 × 83 × 24 | 20 | none |
| `sign.stl` | amber, red from 2.1 mm on | 56 × 16 × 3 | 2 | none |
| `knob.stl` | brass | 16 × 16 × 9 | 1 | a little, under the rim |
| `mute.stl` | black | 9 × 8 × 4 | 1 | none |

PLA or PETG, layers of 0.2 mm, three walls, 20 % filling. The sign changes its colour where the letters begin; its amber should let light through.

## Together

1. The back onto the foot: four screws, from the side that will be inside.
2. Sign, lights, ears, speaker, knob and switch into the front. The screen comes from outside, on a frame of tape. Then the head board onto its socket.
3. Socket and battery into the foot, the foot board onto the three posts of the floor with two screws, the cable through the window between foot and plate. Plug in the printer and push it in from the front.
4. Close the plate with four screws from behind and the floor with four from below.

## Draw it

[box.py](box.py) draws the plate, [foot.py](foot.py) the foot around the printer and our board inside, for Blender 5.

```
blender -b --factory-startup -P foot.py -- front front.png 1400    # or back, apart, bed
blender -b --factory-startup -P foot.py -- print stl               # checks the box, then writes the STL files
```

The check is strict: every printed part must be closed, and no part may stand where another one is.

## Honest

- **Nobody has built it yet**, neither the case nor the board. The checks know shapes and copper, not forces, heat, noise or the tolerance of a printer.
- **How the RP203 is held** and in which order its plugs are wired is in no drawing we could find. Thin tape under the edge of its face holds it until we have one in our hands; for the wires the names printed on it count.
- The web page and the first film still show the first drawing. Its foot was smaller, around a bare printer mechanism that is sold only in lots of twenty. The film about the phone shows a foot around a printer that nobody sends by post at the moment.
- **The program has never run on a board.** It compiles without a warning, its ear and its messages are tested, and a stand-in in Node has sold vegetables over the same line. The wires, the picture, the sound chip and the printer wait for the real thing.
