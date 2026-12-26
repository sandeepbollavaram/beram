# The board, asked 668 questions

Written by [test.py](test.py), which reads the files for the factory. 668 answers are right, 0 wrong. This is paper: nobody has built the board yet.

## Plug behind the screen

| Question | Answer | Should be | |
|---|---|---|---|
| pin 1 is BAT | BATP | BATP | right |
| pin 1: hole at its place, 1.1 mm | yes |  | right |
| pin 2 is 5V | 5VP | 5VP | right |
| pin 2: hole at its place, 1.1 mm | yes |  | right |
| pin 3 is GND | GND | GND | right |
| pin 3: hole at its place, 1.1 mm | yes |  | right |
| pin 4 is GND | GND | GND | right |
| pin 4: hole at its place, 1.1 mm | yes |  | right |
| pin 5 is 21 | HEARS | HEARS | right |
| pin 5: hole at its place, 1.1 mm | yes |  | right |
| pin 6 is USB- | nothing | nothing | right |
| pin 6: hole at its place, 1.1 mm | yes |  | right |
| pin 7 is 38 | LED | LED | right |
| pin 7: hole at its place, 1.1 mm | yes |  | right |
| pin 8 is USB+ | nothing | nothing | right |
| pin 8: hole at its place, 1.1 mm | yes |  | right |
| pin 9 is 39 | KNOB | KNOB | right |
| pin 9: hole at its place, 1.1 mm | yes |  | right |
| pin 10 is 11 | nothing | nothing | right |
| pin 10: hole at its place, 1.1 mm | yes |  | right |
| pin 11 is 40 | SCKP | SCKP | right |
| pin 11: hole at its place, 1.1 mm | yes |  | right |
| pin 12 is 10 | nothing | nothing | right |
| pin 12: hole at its place, 1.1 mm | yes |  | right |
| pin 13 is 41 | WSP | WSP | right |
| pin 13: hole at its place, 1.1 mm | yes |  | right |
| pin 14 is 9 | nothing | nothing | right |
| pin 14: hole at its place, 1.1 mm | yes |  | right |
| pin 15 is 42 | SD | SD | right |
| pin 15: hole at its place, 1.1 mm | yes |  | right |
| pin 16 is 17 | PRXP | PRXP | right |
| pin 16: hole at its place, 1.1 mm | yes |  | right |
| pin 17 is 45 | nothing | nothing | right |
| pin 17: hole at its place, 1.1 mm | yes |  | right |
| pin 18 is 18 | PTX | PTX | right |
| pin 18: hole at its place, 1.1 mm | yes |  | right |
| pin 19 is 46 | nothing | nothing | right |
| pin 19: hole at its place, 1.1 mm | yes |  | right |
| pin 20 is BOOT | nothing | nothing | right |
| pin 20: hole at its place, 1.1 mm | yes |  | right |
| pin 21 is 47 | nothing | nothing | right |
| pin 21: hole at its place, 1.1 mm | yes |  | right |
| pin 22 is RST | nothing | nothing | right |
| pin 22: hole at its place, 1.1 mm | yes |  | right |
| pin 23 is 48 | BUSY | BUSY | right |
| pin 23: hole at its place, 1.1 mm | yes |  | right |
| pin 24 is PWR | nothing | nothing | right |
| pin 24: hole at its place, 1.1 mm | yes |  | right |
| pin 25 is 43 | nothing | nothing | right |
| pin 25: hole at its place, 1.1 mm | yes |  | right |
| pin 26 is 7 | nothing | nothing | right |
| pin 26: hole at its place, 1.1 mm | yes |  | right |
| pin 27 is 44 | nothing | nothing | right |
| pin 27: hole at its place, 1.1 mm | yes |  | right |
| pin 28 is 8 | nothing | nothing | right |
| pin 28: hole at its place, 1.1 mm | yes |  | right |
| pin 29 is GND | GND | GND | right |
| pin 29: hole at its place, 1.1 mm | yes |  | right |
| pin 30 is GND | GND | GND | right |
| pin 30: hole at its place, 1.1 mm | yes |  | right |
| pin 31 is 3V3 | 3V3 | 3V3 | right |
| pin 31: hole at its place, 1.1 mm | yes |  | right |
| pin 32 is 3V3 | 3V3 | 3V3 | right |
| pin 32: hole at its place, 1.1 mm | yes |  | right |

## Program and board

| Question | Answer | Should be | |
|---|---|---|---|
| EAR_CLOCK is GPIO 40: the wire goes there | SCKP | SCKP | right |
| GPIO 40 is free on the screen, and does not decide how the chip starts | free |  | right |
| EAR_WS is GPIO 41: the wire goes there | WSP | WSP | right |
| GPIO 41 is free on the screen, and does not decide how the chip starts | free |  | right |
| EAR_DATA is GPIO 42: the wire goes there | SD | SD | right |
| GPIO 42 is free on the screen, and does not decide how the chip starts | free |  | right |
| EARS_ON is GPIO 21: the wire goes there | HEARS | HEARS | right |
| GPIO 21 is free on the screen, and does not decide how the chip starts | free |  | right |
| KNOB is GPIO 39: the wire goes there | KNOB | KNOB | right |
| GPIO 39 is free on the screen, and does not decide how the chip starts | free |  | right |
| LIGHTS is GPIO 38: the wire goes there | LED | LED | right |
| GPIO 38 is free on the screen, and does not decide how the chip starts | free |  | right |
| PRINT_OUT is GPIO 17: the wire goes there | PRXP | PRXP | right |
| GPIO 17 is free on the screen, and does not decide how the chip starts | free |  | right |
| PRINT_IN is GPIO 18: the wire goes there | PTX | PTX | right |
| GPIO 18 is free on the screen, and does not decide how the chip starts | free |  | right |
| PRINT_BUSY is GPIO 48: the wire goes there | BUSY | BUSY | right |
| GPIO 48 is free on the screen, and does not decide how the chip starts | free |  | right |

## Copper

| Question | Answer | Should be | |
|---|---|---|---|
| 3V3 on the head: one piece | 1 | 1 | right |
| 3V3 on the head: touches nothing else | nothing |  | right |
| 5V on the foot: one piece | 1 | 1 | right |
| 5V on the foot: touches nothing else | nothing |  | right |
| 5V on the head: one piece | 1 | 1 | right |
| 5V on the head: touches nothing else | nothing |  | right |
| 5VB on the foot: one piece | 1 | 1 | right |
| 5VB on the foot: touches nothing else | nothing |  | right |
| 5VB on the head: one piece | 1 | 1 | right |
| 5VB on the head: touches nothing else | nothing |  | right |
| 5VP on the head: one piece | 1 | 1 | right |
| 5VP on the head: touches nothing else | nothing |  | right |
| BAT on the foot: one piece | 1 | 1 | right |
| BAT on the foot: touches nothing else | nothing |  | right |
| BAT on the head: one piece | 1 | 1 | right |
| BAT on the head: touches nothing else | nothing |  | right |
| BATP on the head: one piece | 1 | 1 | right |
| BATP on the head: touches nothing else | nothing |  | right |
| BUSY on the foot: one piece | 1 | 1 | right |
| BUSY on the foot: touches nothing else | nothing |  | right |
| BUSY on the head: one piece | 1 | 1 | right |
| BUSY on the head: touches nothing else | nothing |  | right |
| BUSY5 on the foot: one piece | 1 | 1 | right |
| BUSY5 on the foot: touches nothing else | nothing |  | right |
| CELL on the foot: one piece | 1 | 1 | right |
| CELL on the foot: touches nothing else | nothing |  | right |
| DIN on the head: one piece | 1 | 1 | right |
| DIN on the head: touches nothing else | nothing |  | right |
| EARS on the head: one piece | 1 | 1 | right |
| EARS on the head: touches nothing else | nothing |  | right |
| EARSD on the head: one piece | 1 | 1 | right |
| EARSD on the head: touches nothing else | nothing |  | right |
| GND on the foot: one piece | 1 | 1 | right |
| GND on the foot: touches nothing else | nothing |  | right |
| GND on the head: one piece | 1 | 1 | right |
| GND on the head: touches nothing else | nothing |  | right |
| GREEN on the head: one piece | 1 | 1 | right |
| GREEN on the head: touches nothing else | nothing |  | right |
| HEARS on the head: one piece | 1 | 1 | right |
| HEARS on the head: touches nothing else | nothing |  | right |
| IN on the foot: one piece | 1 | 1 | right |
| IN on the foot: touches nothing else | nothing |  | right |
| KNOB on the head: one piece | 1 | 1 | right |
| KNOB on the head: touches nothing else | nothing |  | right |
| LED on the head: one piece | 1 | 1 | right |
| LED on the head: touches nothing else | nothing |  | right |
| LEDS on the head: one piece | 1 | 1 | right |
| LEDS on the head: touches nothing else | nothing |  | right |
| PRX on the foot: one piece | 1 | 1 | right |
| PRX on the foot: touches nothing else | nothing |  | right |
| PRX on the head: one piece | 1 | 1 | right |
| PRX on the head: touches nothing else | nothing |  | right |
| PRXP on the head: one piece | 1 | 1 | right |
| PRXP on the head: touches nothing else | nothing |  | right |
| PTX on the foot: one piece | 1 | 1 | right |
| PTX on the foot: touches nothing else | nothing |  | right |
| PTX on the head: one piece | 1 | 1 | right |
| PTX on the head: touches nothing else | nothing |  | right |
| PTX5 on the foot: one piece | 1 | 1 | right |
| PTX5 on the foot: touches nothing else | nothing |  | right |
| SCK on the head: one piece | 1 | 1 | right |
| SCK on the head: touches nothing else | nothing |  | right |
| SCKP on the head: one piece | 1 | 1 | right |
| SCKP on the head: touches nothing else | nothing |  | right |
| SD on the head: one piece | 1 | 1 | right |
| SD on the head: touches nothing else | nothing |  | right |
| WS on the head: one piece | 1 | 1 | right |
| WS on the head: touches nothing else | nothing |  | right |
| WSP on the head: one piece | 1 | 1 | right |
| WSP on the head: touches nothing else | nothing |  | right |
| every pad has its hole in the middle | yes |  | right |
| every ground pin hangs on at least two bridges, both sides counted | 2 | at least 2 | right |
| every plated hole has a full ring on both sides | 0 broken | 0 broken | right |
| front: no piece that belongs to nothing | 0 | 0 | right |
| front: no copper thinner than 0.15 mm | 0 places  | 0 places | right |
| front: no copper closer than 0.15 mm | 0 places  | 0 places | right |
| front: no copper thinner than 0.2 mm | 0 places  | 0 places | right |
| front: no copper closer than 0.2 mm | 0 places  | 0 places | right |
| back: no piece that belongs to nothing | 0 | 0 | right |
| back: no copper thinner than 0.15 mm | 0 places  | 0 places | right |
| back: no copper closer than 0.15 mm | 0 places  | 0 places | right |
| back: no copper thinner than 0.2 mm | 0 places  | 0 places | right |
| back: no copper closer than 0.2 mm | 0 places  | 0 places | right |

## Factory TNTPCB

| Question | Answer | Should be | |
|---|---|---|---|
| thinnest wire | 0.45 mm | at least 0.15 mm | right |
| smallest gap (drawn) | 0.3 mm | at least 0.15 mm | right |
| smallest hole | 0.5 mm | at least 0.3 mm | right |
| largest hole | 3.2 mm | at most 6.3 mm | right |
| thinnest ring around a hole | 0.25 mm | at least 0.15 mm | right |
| copper to the edge | 0.5 mm | at least 0.3 mm | right |
| between two holes | 0.5 mm | at least 0.3 mm | right |
| hole to the edge | 1.4 mm | at least 0.3 mm | right |
| smallest side | 60 mm | at least 15 mm | right |
| largest side | 76.4 mm | at most 260 mm | right |
| height of the letters | 0.9 mm | at least 0.9 mm | right |
| line of the letters | 0.16 mm | at least 0.15 mm | right |

## Factory LionCircuits

| Question | Answer | Should be | |
|---|---|---|---|
| thinnest wire | 0.45 mm | at least 0.152 mm | right |
| smallest gap (drawn) | 0.3 mm | at least 0.152 mm | right |
| smallest hole | 0.5 mm | at least 0.35 mm | right |
| largest hole | 3.2 mm | at most 6.3 mm | right |
| thinnest ring around a hole | 0.25 mm | at least 0.152 mm | right |
| copper to the edge | 0.5 mm | at least 0.3 mm | right |
| between two holes | 0.5 mm | at least 0.3 mm | right |
| hole to the edge | 1.4 mm | at least 0.3 mm | right |
| smallest side | 60 mm | at least 3 mm | right |
| largest side | 76.4 mm | at most 400 mm | right |
| height of the letters | 0.9 mm | at least 0.5842 mm | right |
| line of the letters | 0.16 mm | at least 0.152 mm | right |

## Factory price

| Question | Answer | Should be | |
|---|---|---|---|
| one side at most 100 mm, or it costs more | 76.4 mm | at most 100 mm | right |
| TNTPCB: longer side for the small price | 76.4 mm | at most 125 mm | right |
| TNTPCB: shorter side for the small price | 60 mm | at most 86 mm | right |

## Legs and holes

| Question | Answer | Should be | |
|---|---|---|---|
| R1 (quarter watt resistor): hole for its thickest leg | 0.9 mm | at least 0.81 mm | right |
| R1: room to bend both legs | 1.68 mm | at least 1.2 mm | right |
| R1: its longest body fits the printed box | yes |  | right |
| R2 (quarter watt resistor): hole for its thickest leg | 0.9 mm | at least 0.81 mm | right |
| R2: room to bend both legs | 1.68 mm | at least 1.2 mm | right |
| R2: its longest body fits the printed box | yes |  | right |
| R3 (quarter watt resistor): hole for its thickest leg | 0.9 mm | at least 0.81 mm | right |
| R3: room to bend both legs | 1.68 mm | at least 1.2 mm | right |
| R3: its longest body fits the printed box | yes |  | right |
| D2 (1N4007): hole for its thickest leg | 1.1 mm | at least 1.01 mm | right |
| D2: room to bend both legs | 2.48 mm | at least 1.2 mm | right |
| D2: its longest body fits the printed box | yes |  | right |
| R8 (quarter watt resistor): hole for its thickest leg | 0.9 mm | at least 0.81 mm | right |
| R8: room to bend both legs | 1.68 mm | at least 1.2 mm | right |
| R8: its longest body fits the printed box | yes |  | right |
| R9 (quarter watt resistor): hole for its thickest leg | 0.9 mm | at least 0.81 mm | right |
| R9: room to bend both legs | 1.68 mm | at least 1.2 mm | right |
| R9: its longest body fits the printed box | yes |  | right |
| R10 (quarter watt resistor): hole for its thickest leg | 0.9 mm | at least 0.81 mm | right |
| R10: room to bend both legs | 1.68 mm | at least 1.2 mm | right |
| R10: its longest body fits the printed box | yes |  | right |
| D4 (1N5822): hole for its thickest leg | 1.6 mm | at least 1.47 mm | right |
| D4: room to bend both legs | 2.87 mm | at least 1.2 mm | right |
| D4: its longest body fits the printed box | yes |  | right |
| L1 (a bridge of wire): hole for its thickest leg | 1.1 mm | at least 0.81 mm | right |
| L2 (a bridge of wire): hole for its thickest leg | 1.1 mm | at least 0.81 mm | right |
| R4 (quarter watt resistor): hole for its thickest leg | 0.9 mm | at least 0.81 mm | right |
| R4: room to bend both legs | 1.68 mm | at least 1.2 mm | right |
| R4: its longest body fits the printed box | yes |  | right |
| R5 (quarter watt resistor): hole for its thickest leg | 0.9 mm | at least 0.81 mm | right |
| R5: room to bend both legs | 1.68 mm | at least 1.2 mm | right |
| R5: its longest body fits the printed box | yes |  | right |
| R6 (quarter watt resistor): hole for its thickest leg | 0.9 mm | at least 0.81 mm | right |
| R6: room to bend both legs | 1.68 mm | at least 1.2 mm | right |
| R6: its longest body fits the printed box | yes |  | right |
| R7 (quarter watt resistor): hole for its thickest leg | 0.9 mm | at least 0.81 mm | right |
| R7: room to bend both legs | 1.68 mm | at least 1.2 mm | right |
| R7: its longest body fits the printed box | yes |  | right |
| D1 (1N5822): hole for its thickest leg | 1.6 mm | at least 1.47 mm | right |
| D1: room to bend both legs | 2.87 mm | at least 1.2 mm | right |
| D1: its longest body fits the printed box | yes |  | right |
| F2 (RUEF110): hole for its thickest leg | 1.2 mm | at least 1.05 mm | right |
| F2: distance of the legs, 5.0 to 5.1 by the maker | 5.10 mm |  | right |
| D3 (1N5342B): hole for its thickest leg | 1.35 mm | at least 1.22 mm | right |
| D3: room to bend both legs | 1.9 mm | at least 1.2 mm | right |
| D3: its longest body fits the printed box | yes |  | right |
| F1 (RUEF300): hole for its thickest leg | 1.2 mm | at least 1.05 mm | right |
| F1: distance of the legs, 5.0 to 5.1 by the maker | 5.10 mm |  | right |
| C1 (1000 uF): hole for its thickest leg | 1 mm | at least 0.95 mm | right |
| C1: distance of the legs, 5.0 to 5.1 by the maker | 5.00 mm |  | right |
| thin wire 22 AWG (0.65) through its hole | 1.1 mm | at least 0.85 mm | right |
| thick wire 18 AWG, tinned (about 1.3) through its hole | 1.8 mm | at least 1.5 mm | right |
| two thin wires (insulation 1.6) beside each other | 2.54 mm | at least 1.7 mm | right |
| two thick wires (insulation 2.3) beside each other | 5.08 mm | at least 2.4 mm | right |
| room without solder between the two closest pads that do not belong together | 0.74 mm | at least 0.4 mm | right |

## Parts beside each other

| Question | Answer | Should be | |
|---|---|---|---|
| J1 stands on no other part | free |  | right |
| J1 covers no foreign hole | free |  | right |
| R1 stands on no other part | free |  | right |
| R1 covers no foreign hole | free |  | right |
| R2 stands on no other part | free |  | right |
| R2 covers no foreign hole | free |  | right |
| R3 stands on no other part | free |  | right |
| R3 covers no foreign hole | free |  | right |
| D2 stands on no other part | free |  | right |
| D2 covers no foreign hole | free |  | right |
| R8 stands on no other part | free |  | right |
| R8 covers no foreign hole | free |  | right |
| R9 stands on no other part | free |  | right |
| R9 covers no foreign hole | free |  | right |
| R10 stands on no other part | free |  | right |
| R10 covers no foreign hole | free |  | right |
| D4 stands on no other part | free |  | right |
| D4 covers no foreign hole | free |  | right |
| L1 stands on no other part | free |  | right |
| L1 covers no foreign hole | free |  | right |
| L2 stands on no other part | free |  | right |
| L2 covers no foreign hole | free |  | right |
| R4 stands on no other part | free |  | right |
| R4 covers no foreign hole | free |  | right |
| R5 stands on no other part | free |  | right |
| R5 covers no foreign hole | free |  | right |
| R6 stands on no other part | free |  | right |
| R6 covers no foreign hole | free |  | right |
| R7 stands on no other part | free |  | right |
| R7 covers no foreign hole | free |  | right |
| D1 stands on no other part | free |  | right |
| D1 covers no foreign hole | free |  | right |
| F2 stands on no other part | free |  | right |
| F2 covers no foreign hole | free |  | right |
| D3 stands on no other part | free |  | right |
| D3 covers no foreign hole | free |  | right |
| F1 stands on no other part | free |  | right |
| F1 covers no foreign hole | free |  | right |
| C1 stands on no other part | free |  | right |
| C1 covers no foreign hole | free |  | right |

## Plus and minus

| Question | Answer | Should be | |
|---|---|---|---|
| D1: from the plug to the computer, never back | 5V > 5VB | 5V > 5VB | right |
| D1: the printed ring is on the right side | yes |  | right |
| D2: the lights get a little less than 5 V, so that 3.3 V counts as on | 5V > LEDS | 5V > LEDS | right |
| D2: the printed ring is on the right side | yes |  | right |
| D3: ring to plus: blocks at 5 V, takes everything above and everything reversed | GND > 5V | GND > 5V | right |
| D3: the printed ring is on the right side | yes |  | right |
| D4: ring to plus: blocks as long as the battery is the right way round | GND > BAT | GND > BAT | right |
| D4: the printed ring is on the right side | yes |  | right |
| C1: plus is the hole beside the words | 5V | 5V | right |
| F1 sits between plug and everything | 5V > IN |  | right |
| F2 sits between battery and everything | BAT > CELL |  | right |
| R1 joins the right two | LED - DIN | LED - DIN | right |
| R2 joins the right two | EARS - GREEN | EARS - GREEN | right |
| R3 joins the right two | EARS - HEARS | EARS - HEARS | right |
| R4 joins the right two | PTX5 - PTX | PTX5 - PTX | right |
| R5 joins the right two | GND - PTX | GND - PTX | right |
| R6 joins the right two | BUSY5 - BUSY | BUSY5 - BUSY | right |
| R7 joins the right two | GND - BUSY | GND - BUSY | right |
| R8 joins the right two | PRXP - PRX | PRXP - PRX | right |
| R9 joins the right two | SCKP - SCK | SCKP - SCK | right |
| R10 joins the right two | WSP - WS | WSP - WS | right |
| L1 joins the right two | 5VP - 5VB | 5VP - 5VB | right |
| L2 joins the right two | BATP - BAT | BATP - BAT | right |
| cable wire 1: the same at both ends | BAT - BAT |  | right |
| cable wire 2: the same at both ends | GND - GND |  | right |
| cable wire 3: the same at both ends | 5VB - 5VB |  | right |
| cable wire 4: the same at both ends | 5V - 5V |  | right |
| cable wire 5: the same at both ends | GND - GND |  | right |
| cable wire 6: the same at both ends | PRX - PRX |  | right |
| cable wire 7: the same at both ends | PTX - PTX |  | right |
| cable wire 8: the same at both ends | BUSY - BUSY |  | right |
| left ear: L/R to minus, so it speaks in the left half | GND | GND | right |
| right ear: L/R to plus, so it speaks in the right half | EARS | EARS | right |

## Electricity

| Question | Answer | Should be | |
|---|---|---|---|
| IN: wire of 2.6 mm warms up by less than 10 degrees (IPC-2221), carries | 3 A | at most 4.78132 A | right |
| 5V: wire of 2.2 mm warms up by less than 10 degrees (IPC-2221), carries | 3 A | at most 4.23593 A | right |
| 5VB: wire of 1.6 mm warms up by less than 10 degrees (IPC-2221), carries | 1 A | at most 3.36263 A | right |
| 5VP: wire of 1.6 mm warms up by less than 10 degrees (IPC-2221), carries | 1 A | at most 3.36263 A | right |
| CELL: wire of 1.4 mm warms up by less than 10 degrees (IPC-2221), carries | 1.1 A | at most 3.05236 A | right |
| BAT: wire of 1.4 mm warms up by less than 10 degrees (IPC-2221), carries | 1.1 A | at most 3.05236 A | right |
| BATP: wire of 1.4 mm warms up by less than 10 degrees (IPC-2221), carries | 1.1 A | at most 3.05236 A | right |
| LEDS: wire of 1.0 mm warms up by less than 10 degrees (IPC-2221), carries | 0.3 A | at most 2.39162 A | right |
| EARS: wire of 0.6 mm warms up by less than 10 degrees (IPC-2221), carries | 0.02 A | at most 1.6514 A | right |
| from the plug to the fuse: lost at 3 A, calculated through the real copper | 2.16 mV | at most 25 mV | right |
| from the plug to the fuse: narrowest squeeze, at 1.5 A for a long time | 0.756 A/mm | at most 2.9 A/mm | right |
| plus of the printer, from the fuse: lost at 3 A, calculated through the real copper | 12.8 mV | at most 25 mV | right |
| plus of the printer, from the fuse: narrowest squeeze, at 1.5 A for a long time | 2.15 A/mm | at most 2.9 A/mm | right |
| minus of the printer, back to the plug: lost at 3 A, calculated through the real copper | 3.82 mV | at most 25 mV | right |
| minus of the printer, back to the plug: narrowest squeeze, at 1.5 A for a long time | 0.736 A/mm | at most 2.9 A/mm | right |
| D1 to the cable: lost at 1 A, calculated through the real copper | 13.3 mV | at most 25 mV | right |
| D1 to the cable: narrowest squeeze, at 1 A for a long time | 1.13 A/mm | at most 2.9 A/mm | right |
| cable to L1: lost at 1 A, calculated through the real copper | 3.32 mV | at most 25 mV | right |
| cable to L1: narrowest squeeze, at 1 A for a long time | 1.12 A/mm | at most 2.9 A/mm | right |
| L1 to the screen: lost at 1 A, calculated through the real copper | 3.77 mV | at most 25 mV | right |
| L1 to the screen: narrowest squeeze, at 1 A for a long time | 1.07 A/mm | at most 2.9 A/mm | right |
| minus of the screen, to the cable: lost at 1 A, calculated through the real copper | 9.21 mV | at most 25 mV | right |
| minus of the screen, to the cable: narrowest squeeze, at 1 A for a long time | 1.69 A/mm | at most 2.9 A/mm | right |
| minus from the cable to the plug: lost at 1 A, calculated through the real copper | 2.61 mV | at most 25 mV | right |
| minus from the cable to the plug: narrowest squeeze, at 1 A for a long time | 0.832 A/mm | at most 2.9 A/mm | right |
| battery fuse to the cable: lost at 1.1 A, calculated through the real copper | 13.6 mV | at most 25 mV | right |
| battery fuse to the cable: narrowest squeeze, at 0.6 A for a long time | 0.841 A/mm | at most 2.9 A/mm | right |
| cable to L2: lost at 1.1 A, calculated through the real copper | 6.75 mV | at most 25 mV | right |
| cable to L2: narrowest squeeze, at 0.6 A for a long time | 0.833 A/mm | at most 2.9 A/mm | right |
| L2 to the screen: lost at 1.1 A, calculated through the real copper | 8.66 mV | at most 25 mV | right |
| L2 to the screen: narrowest squeeze, at 0.6 A for a long time | 0.833 A/mm | at most 2.9 A/mm | right |
| the lights: lost at 0.3 A, calculated through the real copper | 3.04 mV | at most 25 mV | right |
| the lights: narrowest squeeze, at 0.3 A for a long time | 0.474 A/mm | at most 2.9 A/mm | right |
| what the printer says, at 5.25 V and with bad resistors: the pin gets | 3.51 V | at most 3.6 V | right |
| the same at 4.4 V: still counts as on (3/4 of 3.3) | 2.85 V | at least 2.475 V | right |
| busy wire of the printer at 5.25 V: the pin gets | 3.51 V | at most 3.6 V | right |
| lights: 3.3 V counts as on (0.7 of their own supply) | 3.18 V | at most 3.3 V | right |
| lights: enough supply when the plug is weak (they want 3.5 V) | 3.75 V | at least 3.5 V | right |
| printer at its peak: volts that arrive (it takes 3.5 to 9 by the shop, 5 to 9 by its other page) | 4.6 V | at least 4.5 V | right |
| computer at the same moment, behind D1 (its charger wants 3.9) | 4.15 V | at least 3.9 V | right |
| all together while nothing is printed | 1.3 A | at most 2.1 A | right |
| F1 holds that in a warm foot (3 A at 20 degrees, about 2.1 at 60: a guess from the kind) | 1.3 A | below 2.1 A | right |
| printing on average, with all the rest | 2.8 A | at most 3 A | right |
| D1 warms up with | 20.2 degrees | at most 40 degrees | right |
| D2 warms up with | 12.8 degrees | at most 40 degrees | right |
| heat in R1 to R10, the worst of them | 5.4 mW | at most 125 mW | right |
| green light: bright, but no burden | 3.9 mA | 1 to 10 mA | right |
| ear switch on: the program sees it (3K3 against at least 30K inside the chip) | 2.97 V | at least 2.475 V | right |
| clock of the ears through 330 ohms and 100 pF: edge, of 488 ns | 72.6 ns | at most 98 ns | right |
| clock of the ears (the maker wants 0.5 to 3.2 MHz) | 1.024 MHz |  | right |
| data line of the lights through 330 ohms and 50 pF | 36.3 ns | at most 60 ns | right |
| printer line through 1K and 200 pF: edge, of 8680 ns at 115200 | 440 ns | at most 870 ns | right |
| printer sees our 3.3 V as on (at 5 V most want 2.0 to 2.4) | 3.3 V | at least 2.4 V | right |
| printer sees our 0 V as off, even with 10K to 5 V inside | 0.477 V | at most 0.8 V | right |

## What if

| Question | Answer | Should be | |
|---|---|---|---|
| plus and minus of the plug are changed: D3 lies across, F1 gets hot; the computer sees | 0 V | 0 V, D1 blocks | right |
| a plug with 12 V: D3 holds the line at about 8.5 V (6.8 V, 5 %, 1 ohm, 1.3 A), the charger of the screen (12 V at most) sees | 8.04 V | at most 12 V | right |
| and the printer (9 V at most) sees | 8.44 V | at most 9 V | right |
| D3 stays out of the way at 5.25 V: its lowest voltage | 6.46 V | at least 5.75 V | right |
| battery soldered the wrong way: F2 and D4 take it, before the links | yes |  | right |
| and the screen sees, if the links were already closed | 0.6 V below zero | at most 0.7 V below zero | right |
| the two pins 1 and 2 are the other way round on version 2: nothing flows before somebody measures | links open |  | right |
| laptop on the USB socket, no plug: it does not feed the printer | D1 blocks |  | right |
| laptop and plug together: our side is lower than the laptop, so nothing flows back | 4.7 V | at most 4.75 V | right |
| power cut: the computer lives on the battery and speaks to a dead printer with | 2.7 mA | at most 4 mA | right |
| power cut: and to dead lights with | 8.18 mA | at most 10 mA | right |
| ears switched off while the clock still runs, for a moment | 8.18 mA | at most 10 mA | right |
| the printer speaks RS232 (12 V) instead of 5 V: into the pin go | 3.32 mA | at most 5 mA | right |
| the same with minus 12 V | 6.15 mA | at most 8 mA | right |

## A drop of solder between two neighbours

| Question | Answer | Should be | |
|---|---|---|---|
| 5VP and BATP | measure between L1 and L2 before closing them |  | right |
| BATP and GND | fuse or nothing |  | right |
| 5VP and GND | fuse or nothing |  | right |
| GND and HEARS | fuse or nothing |  | right |
| HEARS and LED | fuse or nothing |  | right |
| KNOB and LED | fuse or nothing |  | right |
| KNOB and SCKP | fuse or nothing |  | right |
| SCKP and WSP | fuse or nothing |  | right |
| SD and WSP | fuse or nothing |  | right |
| PRXP and SD | fuse or nothing |  | right |
| PRXP and PTX | fuse or nothing |  | right |
| 3V3 and GND | fuse or nothing |  | right |
| SCK and WS | fuse or nothing |  | right |
| EARSD and WS | fuse or nothing |  | right |
| EARSD and GND | fuse or nothing |  | right |
| EARS and GND | fuse or nothing |  | right |
| DIN and LEDS | fuse or nothing |  | right |
| DIN and GND | fuse or nothing |  | right |
| EARS and EARSD | fuse or nothing |  | right |
| BAT and GND | fuse or nothing |  | right |
| 5VB and GND | fuse or nothing |  | right |
| 5V and 5VB | fuse or nothing |  | right |
| 5V and GND | fuse or nothing |  | right |
| GND and PRX | fuse or nothing |  | right |
| PRX and PTX | fuse or nothing |  | right |
| BUSY and PTX | fuse or nothing |  | right |
| 3V3 and EARS | fuse or nothing |  | right |
| EARSD and SD | fuse or nothing |  | right |
| GND and GREEN | fuse or nothing |  | right |
| GND and KNOB | fuse or nothing |  | right |
| 5VB and 5VP | fuse or nothing |  | right |
| BAT and BATP | fuse or nothing |  | right |
| PRX and PTX5 | fuse or nothing |  | right |
| BUSY5 and PTX5 | fuse or nothing |  | right |
| BUSY5 and GND | fuse or nothing |  | right |
| CELL and GND | fuse or nothing |  | right |

## Letters

| Question | Answer | Should be | |
|---|---|---|---|
| on the back, "L1 5V": room to the next hole or solder | 1.09 mm | at least 0.1 mm | right |
| on the back, "L1 5V": can be read from behind, and is on the board | yes |  | right |
| on the back, "L2 BAT": room to the next hole or solder | 1.06 mm | at least 0.1 mm | right |
| on the back, "L2 BAT": can be read from behind, and is on the board | yes |  | right |
| on the back, "PIN 1": room to the next hole or solder | 0.72 mm | at least 0.1 mm | right |
| on the back, "PIN 1": can be read from behind, and is on the board | yes |  | right |
| "SCK" (1 of 2): room to the next hole or solder | 0.496 mm | at least 0.1 mm | right |
| "SCK" (1 of 2): on no other word, and on the board | free |  | right |
| "WS" (1 of 2): room to the next hole or solder | 0.429 mm | at least 0.1 mm | right |
| "WS" (1 of 2): on no other word, and on the board | free |  | right |
| "SD" (1 of 2): room to the next hole or solder | 0.42 mm | at least 0.1 mm | right |
| "SD" (1 of 2): on no other word, and on the board | free |  | right |
| "L/R" (1 of 2): room to the next hole or solder | 0.426 mm | at least 0.1 mm | right |
| "L/R" (1 of 2): on no other word, and on the board | free |  | right |
| "VDD" (1 of 2): room to the next hole or solder | 0.42 mm | at least 0.1 mm | right |
| "VDD" (1 of 2): on no other word, and on the board | free |  | right |
| "GND" (1 of 5): room to the next hole or solder | 0.42 mm | at least 0.1 mm | right |
| "GND" (1 of 5): on no other word, and on the board | free |  | right |
| "5V": room to the next hole or solder | 0.496 mm | at least 0.1 mm | right |
| "5V": on no other word, and on the board | free |  | right |
| "DIN": room to the next hole or solder | 0.42 mm | at least 0.1 mm | right |
| "DIN": on no other word, and on the board | free |  | right |
| "GND" (2 of 5): room to the next hole or solder | 0.387 mm | at least 0.1 mm | right |
| "GND" (2 of 5): on no other word, and on the board | free |  | right |
| "SCK" (2 of 2): room to the next hole or solder | 0.496 mm | at least 0.1 mm | right |
| "SCK" (2 of 2): on no other word, and on the board | free |  | right |
| "WS" (2 of 2): room to the next hole or solder | 0.429 mm | at least 0.1 mm | right |
| "WS" (2 of 2): on no other word, and on the board | free |  | right |
| "SD" (2 of 2): room to the next hole or solder | 0.42 mm | at least 0.1 mm | right |
| "SD" (2 of 2): on no other word, and on the board | free |  | right |
| "L/R" (2 of 2): room to the next hole or solder | 0.426 mm | at least 0.1 mm | right |
| "L/R" (2 of 2): on no other word, and on the board | free |  | right |
| "VDD" (2 of 2): room to the next hole or solder | 0.42 mm | at least 0.1 mm | right |
| "VDD" (2 of 2): on no other word, and on the board | free |  | right |
| "GND" (3 of 5): room to the next hole or solder | 0.42 mm | at least 0.1 mm | right |
| "GND" (3 of 5): on no other word, and on the board | free |  | right |
| "1 BAT" (1 of 2): room to the next hole or solder | 0.572 mm | at least 0.1 mm | right |
| "1 BAT" (1 of 2): on no other word, and on the board | free |  | right |
| "2 GND" (1 of 2): room to the next hole or solder | 0.454 mm | at least 0.1 mm | right |
| "2 GND" (1 of 2): on no other word, and on the board | free |  | right |
| "3 5VB" (1 of 2): room to the next hole or solder | 0.461 mm | at least 0.1 mm | right |
| "3 5VB" (1 of 2): on no other word, and on the board | free |  | right |
| "4 5V" (1 of 2): room to the next hole or solder | 0.432 mm | at least 0.1 mm | right |
| "4 5V" (1 of 2): on no other word, and on the board | free |  | right |
| "5 GND" (1 of 2): room to the next hole or solder | 0.42 mm | at least 0.1 mm | right |
| "5 GND" (1 of 2): on no other word, and on the board | free |  | right |
| "6 PRX" (1 of 2): room to the next hole or solder | 0.42 mm | at least 0.1 mm | right |
| "6 PRX" (1 of 2): on no other word, and on the board | free |  | right |
| "7 PTX" (1 of 2): room to the next hole or solder | 0.496 mm | at least 0.1 mm | right |
| "7 PTX" (1 of 2): on no other word, and on the board | free |  | right |
| "8 BSY" (1 of 2): room to the next hole or solder | 0.424 mm | at least 0.1 mm | right |
| "8 BSY" (1 of 2): on no other word, and on the board | free |  | right |
| "A IN": room to the next hole or solder | 0.261 mm | at least 0.1 mm | right |
| "A IN": on no other word, and on the board | free |  | right |
| "A OUT": room to the next hole or solder | 0.496 mm | at least 0.1 mm | right |
| "A OUT": on no other word, and on the board | free |  | right |
| "B IN": room to the next hole or solder | 0.381 mm | at least 0.1 mm | right |
| "B IN": on no other word, and on the board | free |  | right |
| "B OUT": room to the next hole or solder | 0.42 mm | at least 0.1 mm | right |
| "B OUT": on no other word, and on the board | free |  | right |
| "+" (1 of 4): room to the next hole or solder | 0.42 mm | at least 0.1 mm | right |
| "+" (1 of 4): on no other word, and on the board | free |  | right |
| "-" (1 of 4): room to the next hole or solder | 0.483 mm | at least 0.1 mm | right |
| "-" (1 of 4): on no other word, and on the board | free |  | right |
| "1" (1 of 2): room to the next hole or solder | 0.572 mm | at least 0.1 mm | right |
| "1" (1 of 2): on no other word, and on the board | free |  | right |
| "2": room to the next hole or solder | 0.454 mm | at least 0.1 mm | right |
| "2": on no other word, and on the board | free |  | right |
| "R1 330": room to the next hole or solder | 1.05 mm | at least 0.1 mm | right |
| "R1 330": on no other word, and on the board | free |  | right |
| "R2 330": room to the next hole or solder | 1.33 mm | at least 0.1 mm | right |
| "R2 330": on no other word, and on the board | free |  | right |
| "R3 3K3": room to the next hole or solder | 1.33 mm | at least 0.1 mm | right |
| "R3 3K3": on no other word, and on the board | free |  | right |
| "D2": room to the next hole or solder | 2.65 mm | at least 0.1 mm | right |
| "D2": on no other word, and on the board | free |  | right |
| "4007": room to the next hole or solder | 0.522 mm | at least 0.1 mm | right |
| "4007": on no other word, and on the board | free |  | right |
| "R8 1K": room to the next hole or solder | 1.8 mm | at least 0.1 mm | right |
| "R8 1K": on no other word, and on the board | free |  | right |
| "R9 330": room to the next hole or solder | 1.33 mm | at least 0.1 mm | right |
| "R9 330": on no other word, and on the board | free |  | right |
| "R10 330": room to the next hole or solder | 0.867 mm | at least 0.1 mm | right |
| "R10 330": on no other word, and on the board | free |  | right |
| "D4 5822": room to the next hole or solder | 1.29 mm | at least 0.1 mm | right |
| "D4 5822": on no other word, and on the board | free |  | right |
| "L1 5V": room to the next hole or solder | 0.83 mm | at least 0.1 mm | right |
| "L1 5V": on no other word, and on the board | free |  | right |
| "L2 BAT": room to the next hole or solder | 0.83 mm | at least 0.1 mm | right |
| "L2 BAT": on no other word, and on the board | free |  | right |
| "1 BAT" (2 of 2): room to the next hole or solder | 0.496 mm | at least 0.1 mm | right |
| "1 BAT" (2 of 2): on no other word, and on the board | free |  | right |
| "2 GND" (2 of 2): room to the next hole or solder | 0.42 mm | at least 0.1 mm | right |
| "2 GND" (2 of 2): on no other word, and on the board | free |  | right |
| "3 5VB" (2 of 2): room to the next hole or solder | 0.423 mm | at least 0.1 mm | right |
| "3 5VB" (2 of 2): on no other word, and on the board | free |  | right |
| "4 5V" (2 of 2): room to the next hole or solder | 0.496 mm | at least 0.1 mm | right |
| "4 5V" (2 of 2): on no other word, and on the board | free |  | right |
| "5 GND" (2 of 2): room to the next hole or solder | 0.42 mm | at least 0.1 mm | right |
| "5 GND" (2 of 2): on no other word, and on the board | free |  | right |
| "6 PRX" (2 of 2): room to the next hole or solder | 0.261 mm | at least 0.1 mm | right |
| "6 PRX" (2 of 2): on no other word, and on the board | free |  | right |
| "7 PTX" (2 of 2): room to the next hole or solder | 0.496 mm | at least 0.1 mm | right |
| "7 PTX" (2 of 2): on no other word, and on the board | free |  | right |
| "8 BSY" (2 of 2): room to the next hole or solder | 0.496 mm | at least 0.1 mm | right |
| "8 BSY" (2 of 2): on no other word, and on the board | free |  | right |
| "GND" (4 of 5): room to the next hole or solder | 0.42 mm | at least 0.1 mm | right |
| "GND" (4 of 5): on no other word, and on the board | free |  | right |
| "RX": room to the next hole or solder | 0.42 mm | at least 0.1 mm | right |
| "RX": on no other word, and on the board | free |  | right |
| "TX": room to the next hole or solder | 0.496 mm | at least 0.1 mm | right |
| "TX": on no other word, and on the board | free |  | right |
| "DTR": room to the next hole or solder | 0.42 mm | at least 0.1 mm | right |
| "DTR": on no other word, and on the board | free |  | right |
| "GND" (5 of 5): room to the next hole or solder | 0.42 mm | at least 0.1 mm | right |
| "GND" (5 of 5): on no other word, and on the board | free |  | right |
| "+" (2 of 4): room to the next hole or solder | 0.42 mm | at least 0.1 mm | right |
| "+" (2 of 4): on no other word, and on the board | free |  | right |
| "-" (2 of 4): room to the next hole or solder | 0.483 mm | at least 0.1 mm | right |
| "-" (2 of 4): on no other word, and on the board | free |  | right |
| "+" (3 of 4): room to the next hole or solder | 0.42 mm | at least 0.1 mm | right |
| "+" (3 of 4): on no other word, and on the board | free |  | right |
| "-" (3 of 4): room to the next hole or solder | 0.483 mm | at least 0.1 mm | right |
| "-" (3 of 4): on no other word, and on the board | free |  | right |
| "+" (4 of 4): room to the next hole or solder | 0.42 mm | at least 0.1 mm | right |
| "+" (4 of 4): on no other word, and on the board | free |  | right |
| "-" (4 of 4): room to the next hole or solder | 0.483 mm | at least 0.1 mm | right |
| "-" (4 of 4): on no other word, and on the board | free |  | right |
| "R4 1K8": room to the next hole or solder | 1.33 mm | at least 0.1 mm | right |
| "R4 1K8": on no other word, and on the board | free |  | right |
| "R5 3K3": room to the next hole or solder | 1.33 mm | at least 0.1 mm | right |
| "R5 3K3": on no other word, and on the board | free |  | right |
| "R6 1K8": room to the next hole or solder | 1.33 mm | at least 0.1 mm | right |
| "R6 1K8": on no other word, and on the board | free |  | right |
| "R7 3K3": room to the next hole or solder | 1.33 mm | at least 0.1 mm | right |
| "R7 3K3": on no other word, and on the board | free |  | right |
| "D1 5822": room to the next hole or solder | 2.36 mm | at least 0.1 mm | right |
| "D1 5822": on no other word, and on the board | free |  | right |
| "F2 1.1A": room to the next hole or solder | 0.722 mm | at least 0.1 mm | right |
| "F2 1.1A": on no other word, and on the board | free |  | right |
| "D3 5342": room to the next hole or solder | 1.44 mm | at least 0.1 mm | right |
| "D3 5342": on no other word, and on the board | free |  | right |
| "F1 3A": room to the next hole or solder | 1.67 mm | at least 0.1 mm | right |
| "F1 3A": on no other word, and on the board | free |  | right |
| "C1 1000UF": room to the next hole or solder | 5.02 mm | at least 0.1 mm | right |
| "C1 1000UF": on no other word, and on the board | free |  | right |
| "+ SIDE: THIS ROW": room to the next hole or solder | 3.4 mm | at least 0.1 mm | right |
| "+ SIDE: THIS ROW": on no other word, and on the board | free |  | right |
| "HEAD V2": room to the next hole or solder | 3.23 mm | at least 0.1 mm | right |
| "HEAD V2": on no other word, and on the board | free |  | right |
| "PARTS ON THIS SIDE, TOWARDS THE SCREEN": room to the next hole or solder | 0.872 mm | at least 0.1 mm | right |
| "PARTS ON THIS SIDE, TOWARDS THE SCREEN": on no other word, and on the board | free |  | right |
| "FOOT V2": room to the next hole or solder | 1.22 mm | at least 0.1 mm | right |
| "FOOT V2": on no other word, and on the board | free |  | right |
| "LEFT EAR": room to the next hole or solder | 0.259 mm | at least 0.1 mm | right |
| "LEFT EAR": on no other word, and on the board | free |  | right |
| "LIGHTS": room to the next hole or solder | 0.514 mm | at least 0.1 mm | right |
| "LIGHTS": on no other word, and on the board | free |  | right |
| "RIGHT EAR": room to the next hole or solder | 3.37 mm | at least 0.1 mm | right |
| "RIGHT EAR": on no other word, and on the board | free |  | right |
| "CABLE" (1 of 2): room to the next hole or solder | 3.94 mm | at least 0.1 mm | right |
| "CABLE" (1 of 2): on no other word, and on the board | free |  | right |
| "SWITCH": room to the next hole or solder | 1.07 mm | at least 0.1 mm | right |
| "SWITCH": on no other word, and on the board | free |  | right |
| "GREEN": room to the next hole or solder | 2.97 mm | at least 0.1 mm | right |
| "GREEN": on no other word, and on the board | free |  | right |
| "KNOB": room to the next hole or solder | 2.97 mm | at least 0.1 mm | right |
| "KNOB": on no other word, and on the board | free |  | right |
| "CABLE" (2 of 2): room to the next hole or solder | 0.97 mm | at least 0.1 mm | right |
| "CABLE" (2 of 2): on no other word, and on the board | free |  | right |
| "BATTERY": room to the next hole or solder | 0.278 mm | at least 0.1 mm | right |
| "BATTERY": on no other word, and on the board | free |  | right |
| "PRINTER": room to the next hole or solder | 0.22 mm | at least 0.1 mm | right |
| "PRINTER": on no other word, and on the board | free |  | right |
| "PRINTER 5V": room to the next hole or solder | 0.154 mm | at least 0.1 mm | right |
| "PRINTER 5V": on no other word, and on the board | free |  | right |
| "PLUG 5V": room to the next hole or solder | 0.15 mm | at least 0.1 mm | right |
| "PLUG 5V": on no other word, and on the board | free |  | right |
| "1" (2 of 2): room to the next hole or solder | 1.26 mm | at least 0.1 mm | right |
| "1" (2 of 2): on no other word, and on the board | free |  | right |
| "31": room to the next hole or solder | 1.13 mm | at least 0.1 mm | right |
| "31": on no other word, and on the board | free |  | right |

## Files

| Question | Answer | Should be | |
|---|---|---|---|
| nine files in the parcel | 9 | 9 | right |
| the parcel holds the same as the folder | yes |  | right |
| F_Cu.gtl: millimetres, a head and an end | yes |  | right |
| F_Cu.gtl: every tool is described, nothing outside the board | yes |  | right |
| B_Cu.gbl: millimetres, a head and an end | yes |  | right |
| B_Cu.gbl: every tool is described, nothing outside the board | yes |  | right |
| F_Mask.gts: millimetres, a head and an end | yes |  | right |
| F_Mask.gts: every tool is described, nothing outside the board | yes |  | right |
| B_Mask.gbs: millimetres, a head and an end | yes |  | right |
| B_Mask.gbs: every tool is described, nothing outside the board | yes |  | right |
| F_Silkscreen.gto: millimetres, a head and an end | yes |  | right |
| F_Silkscreen.gto: every tool is described, nothing outside the board | yes |  | right |
| B_Silkscreen.gbo: millimetres, a head and an end | yes |  | right |
| B_Silkscreen.gbo: every tool is described, nothing outside the board | yes |  | right |
| Edge_Cuts.gm1: millimetres, a head and an end | yes |  | right |
| Edge_Cuts.gm1: every tool is described, nothing outside the board | yes |  | right |
| PTH.drl: millimetres, a head and an end | yes |  | right |
| PTH.drl: every hole on the board, none twice | 131 holes |  | right |
| NPTH.drl: millimetres, a head and an end | yes |  | right |
| NPTH.drl: every hole on the board, none twice | 55 holes |  | right |
| the edge is one closed line | closed |  | right |
| front: every pad is free of lacquer | yes |  | right |
| front: the small holes between the sides are covered | yes |  | right |
| front: no thread of lacquer thinner than 0.15 mm | 0 | 0 | right |
| back: every pad is free of lacquer | yes |  | right |
| back: the small holes between the sides are covered | yes |  | right |
| back: no thread of lacquer thinner than 0.15 mm | 0 | 0 | right |
| no hole both with and without copper | none |  | right |
| line to break: strong enough for the post, weak enough for hands | 37% of the board stays | 25 to 50 % | right |

## In the box

| Question | Answer | Should be | |
|---|---|---|---|
| foot: width kept free | 60 mm | at least 60 mm | right |
| foot: depth kept free, with the rough edge of the break | 27.4 mm | at least 27.4 mm | right |
| behind the screen: width of the hump | 62 mm | at least 61 mm | right |
| behind the screen: from pin 1 upwards | 75.6 mm | at least 45 mm | right |
| printer 48 mm deep, then its plug: free before our board | 11.2 mm | at least 10 mm | right |
| foot screw 1: 3.2 mm, without copper | 3.2 mm |  | right |
| foot screw 1: its head (5.6) stays away from copper | 0.212 mm | at least 0.2 mm | right |
| foot screw 1: stands where the post is | 0 mm | at most 0.01 mm | right |
| foot screw 2: 3.2 mm, without copper | 3.2 mm |  | right |
| foot screw 2: its head (5.6) stays away from copper | 3.06 mm | at least 0.2 mm | right |
| foot screw 2: stands where the post is | 0 mm | at most 0.01 mm | right |
| tallest part behind the screen (D4) under a socket of 8.5 mm and a strip of 2.5 | 5.6 mm | at most 6.5 mm | right |
| tallest part in the foot (F1) below the battery at 42 mm | 43.1 mm | at most 45 mm | right |

## Shopping list

| Question | Answer | Should be | |
|---|---|---|---|
| F1: RUEF300 | there |  | right |
| F2: RUEF110 | there |  | right |
| D1 and D4: 1N5822 | there |  | right |
| D2: 1N4007 | there |  | right |
| D3: 1N5342B | there |  | right |
| C1: 1000 | there |  | right |
| R1, R2, R9, R10: 330 | there |  | right |
| R3, R5, R7: 3.3 k | there |  | right |
| R4, R6: 1.8 k | there |  | right |
| R8: 1 k | there |  | right |
| J1: 2 × 16 | there |  | right |

## Program

| Question | Answer | Should be | |
|---|---|---|---|
| stops the clock when the ears have no power | yes |  | right |
| hears that the ears are off by itself: only zeros come | yes |  | right |
| holds the data line of the ears down between two words | yes |  | right |
| switches the current of the sound chip on | yes |  | right |
| switches the loudspeaker on: pin 7 of the expander is an output, and high | yes |  | right |
| charges with at most 300 mA | yes |  | right |
| charges to 4.1 V, so that the battery lives longer | yes |  | right |
| tries the usual speeds of such printers | yes |  | right |
| does not wait for a busy wire that is not there | yes |  | right |
