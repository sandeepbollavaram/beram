# The box

![The box on a table: a thin cream plate that leans back, with the payment code on its screen and the sign on top, and a small green foot. The bill comes out in front](pictures/front.webp)

One plug and Wi-Fi. No keys, no computer next to it. The plate is 15 mm thin, and the small foot behind it holds the printer, the paper and the battery.

![From the side: 158 mm high, 97 mm deep, the plate 15 mm thick, the foot 52 mm high](pictures/side.webp)

## Parts

![All parts, pulled apart](pictures/apart.webp)

| Part | What we take | Seen for |
|---|---|---|
| Screen and computer | [Waveshare ESP32-S3-Touch-LCD-3.5](https://www.waveshare.com/esp32-s3-touch-lcd-3.5.htm): 3.5 inch, Wi-Fi, sound chip, charger for the battery | [₹2,969](https://zbotic.in/?p=577466) |
| Two ears | INMP441, one behind each group of holes | [₹139](https://zbotic.in/?p=17903) each |
| Bill printer | a 58 mm mechanism, 69.7 × 32.7 × 15.5 mm ([PT486](https://www.directindustry.com/prod/xiamen-prt-technology-co-ltd/product-223334-2283718.html) or alike) | [₹600](https://m.indiamart.com/fortuneelectronics/thermal-printer-mechanism.html) |
| Printer board | drives the mechanism, listens to a serial line | – |
| Battery | 18650, 2600 mAh | [₹224](https://hubtronics.in/18650-2600mAh?tag=India) |
| Power | USB-C, 5 V 3 A, a fuse and a capacitor for the moments when the printer pulls hard | – |
| Speaker, five lights, push button, switch, paper 57 × 40 mm | from any shop for such things | – |
| Case | eight printed parts, 106 cm³ of plastic, see [Print](#print) | – |

Prices from 25 December 2026. "–": not looked up yet.

## Wires

![The box as if its case were glass, seen from behind: every wire from the board to the ears, the lights, the speaker, the buttons, the printer, the battery and the power](pictures/inside.webp)

| From the board | Pins | To |
|---|---|---|
| Sound in | 40, 41, 42 (SCK, WS, SD) | both ears on the same three wires: left with L/R to ground, right with L/R to 3.3 V |
| Lights | 38 | the first of five WS2812B behind the sign |
| Next customer | 39 | the brass knob, to ground |
| Ear off | 21 | the switch |
| Bill | 17 out, 18 in through two resistors (5 V to 3.3 V) | the printer board, at 9600 or 115200 baud |
| Voice | its speaker socket | the speaker |
| Battery | its battery socket | the cell |
| 5 V | 5V, GND | the power board, which feeds the printer as well |

**The switch takes the current from the ears, and the green light hangs on the same wire.** The switch has to cut the sound line as well, and the small microphone on the board itself has to come off. Only then is it true that nothing can listen while the light is off, whatever a program says.

When the power goes, the battery keeps ears, screen and code alive, for about eight hours by calculation (0.3 A). The printer waits for the plug.

## Together

1. The back onto the foot: four screws, from the side that will be inside.
2. Printer, its board and the power from below into the foot, then the floor: four screws.
3. Sign, lights, ears, speaker, knob and switch into the front. The screen comes last, from outside, on a frame of tape.
4. Plug the wires in through the window between plate and foot, close the plate with four screws from behind.
5. Battery and paper from above. The lid clicks on.

## Print

![The eight printed parts, each lying as it should be printed](pictures/print.webp)

The files are in [print/](print/). Every part already lies the right way round, and the largest is 142 mm long. **Begin with `test-front.stl`**, the first three millimetres of the front: screen, sign, knob and switch have to fit into it before the rest is printed.

| File | Colour | Size, mm | Grams | Support |
|---|---|---|---|---|
| `front.stl` | cream | 86 × 142 × 13 | 28 | a little, under the edge of the screen |
| `back.stl` | green | 86 × 142 × 2 | 28 | none |
| `foot-case.stl` | green | 78 × 97 × 52 | 34 | yes, from the bed |
| `lid.stl` | green | 78 × 46 × 37 | 23 | a little |
| `floor-plate.stl` | black | 71 × 90 × 2 | 18 | none |
| `sign.stl` | amber, red from 2.1 mm on | 56 × 16 × 3 | 2 | none |
| `knob.stl` | brass | 16 × 16 × 9 | 1 | a little, under the rim |
| `mute.stl` | black | 9 × 8 × 4 | 1 | none |

PLA or PETG, layers of 0.2 mm, three walls, 20 % filling. The sign changes its colour where the letters begin; its amber should let light through.

Screws, all with countersunk heads: 4 × M2.5 × 10 (back to front), 4 × M3 × 6 with 4 brass inserts for a 4 mm hole (plate to foot), 4 × M3 × 8 (floor).

**The foot, the lid and the floor will change:** the bare printer mechanism is sold in lots of twenty only, so the foot will be drawn again around a complete small printer. Print the other parts first.

Nobody has printed this box yet. The program that draws it checks that every part is closed and that no two are in the same place; what a real printer makes of the gaps of 0.15 to 0.25 mm, the test piece will show.

## Draw it

The whole box is one file, [box.py](box.py), for Blender 5.

```
blender -b --factory-startup -P box.py -- front front.png 1600     # or side, back, inside, apart
blender -b --factory-startup -P box.py -- print stl                # checks the box, then writes the STL files
```

The check is strict: every printed part must be closed, and no part may stand where another one is. The first drawing had 24 such places. Now there are none.

## Honest

- **Nobody has built it yet.** The check knows shapes, not forces, heat or the tolerance of a printer.
- The measures of the screen and the mechanism are their makers'. The printer board, the power board and the inside of the switches are drawn as we expect them, and have to be measured once they are on the table.
- The program for the board does not exist yet. Until then a phone or a laptop with [Beram's page](../README.md) is the box: it speaks the same language with the server as the board will ([server/line.js](../server/line.js)).
