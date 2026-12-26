# The box

![The box on a table: a cream plate that leans back, with the payment code on its screen and the sign on top, on a green foot. The bill comes out in front, below the screen](pictures/front.webp)

One plug and Wi-Fi. No keys, no computer next to it. The plate holds the screen, two ears, five lights and a speaker. The foot holds a small bill printer that can be bought one at a time, with its own door for the paper.

![All parts, pulled apart: sign, front, screen, lights and speaker, back, foot, printer, battery, socket, floor](pictures/apart.webp)

## Parts

| Part | What we take | Seen for, 26 December 2026 |
|---|---|---|
| Screen and computer | [Waveshare ESP32-S3-Touch-LCD-3.5](https://docs.waveshare.com/ESP32-S3-Touch-LCD-3.5): 3.5 inch, Wi-Fi, sound chip, charger for the battery | [₹3,409](https://robu.in/product/waveshare-esp32-s3-3-5inch-capacitive-touch-display-development-board-320x480-pixels-ips-panel-262k-color-onboard-camera-interface-supports-wi-fi-and-bluetooth-5-without-case/) |
| Bill printer | [QR204](https://probots.co.in/qr204-58mm-embedded-thermal-receipt-printer-mini-ttl-usb-panel-mount-black.html): 58 mm, 5 V 2 A, serial line, paper rolls up to 30 mm | ₹2,427 |
| Two ears | INMP441, one behind each group of holes | ₹117 each |
| Lights | five WS2812B, 10 mm apart, behind the sign | ₹179 for ten |
| Battery | 3.7 V, 2000 mAh, flat, 60 × 50 × 4 mm | ₹448 |
| Power | 5 V 3 A with a round plug (5.5 × 2.1 mm, plus inside), a socket for it, a fuse, a capacitor for the moments when the printer pulls hard | ₹289, ₹14, ₹13, ₹25 |
| Ear switch | a slide switch with two sides (6 pins) | ₹14 |
| Case | seven printed parts, about 160 g, twelve screws M3 × 10 | – |

## Wires

![The circuit: battery, button, lights and ears on the left, the 32 pins of the screen in the middle, socket, printer and ear switch on the right](pictures/circuit.webp)

Pins and plugs are checked against the makers' own drawings. Why it is drawn this way:

- **The ears are not on the pins of the memory card.** Those have resistors to 3.3 V on the board, and would feed the ears through the back door.
- **The ear switch cuts two things**, the current of the ears and their sound line; the green light hangs on the current. The board also has a small microphone of its own, and that one has to come off. Only then is it true that nothing can listen while the light is off, whatever a program says.
- **The printer has its own 5 V**, never through the board. What it says back goes through two resistors, because it speaks with 5 V and the board listens with 3.3 V.
- **The diode in front of the board** keeps a laptop on the USB socket from feeding the printer. Pull the plug before you connect one anyway.

## Print

![The seven printed parts, each lying as it should be printed](pictures/print.webp)

The files are in [print/](print/). Every part already lies the right way round. **Begin with `test-front.stl`**, the first three millimetres of the front: screen, sign, knob and switch have to fit into it before the rest is printed.

| File | Colour | Size, mm | Grams | Support |
|---|---|---|---|---|
| `front.stl` | cream | 86 × 142 × 13 | 28 | a little, under the edge of the screen |
| `back.stl` | green | 86 × 142 × 2 | 28 | none |
| `foot-case.stl` | green | 86 × 82 × 100 | 87 | yes, from the bed |
| `floor-plate.stl` | black | 79 × 75 × 2 | 16 | none |
| `sign.stl` | amber, red from 2.1 mm on | 56 × 16 × 3 | 2 | none |
| `knob.stl` | brass | 16 × 16 × 9 | 1 | a little, under the rim |
| `mute.stl` | black | 9 × 8 × 4 | 1 | none |

PLA or PETG, layers of 0.2 mm, three walls, 20 % filling. The sign changes its colour where the letters begin; its amber should let light through.

## Together

1. The back onto the foot: four screws, from the side that will be inside.
2. Sign, lights, ears, speaker, knob and switch into the front. The screen comes from outside, on a frame of tape.
3. Socket and battery into the foot, the wires through the window between foot and plate. Plug in the printer and push it in from the front; its own two clamps hold it from the inside.
4. Close the plate with four screws from behind and the floor with four from below.

## Draw it

[box.py](box.py) draws the plate, [foot.py](foot.py) the foot around the printer, for Blender 5.

```
blender -b --factory-startup -P foot.py -- front front.png 1400    # or back, apart, bed
blender -b --factory-startup -P foot.py -- print stl               # checks the box, then writes the STL files
```

The check is strict: every printed part must be closed, and no part may stand where another one is.

## Honest

- **Nobody has built it yet.** The check knows shapes, not forces, heat or the tolerance of a printer.
- The web page and the first film still show the first drawing. Its foot was smaller, around a bare printer mechanism that is sold only in lots of twenty.
- The program for the board does not exist yet. Until then a phone or a laptop with [Beram's page](../README.md) is the box: it speaks the same language with the server as the board will ([server/line.js](../server/line.js)).
