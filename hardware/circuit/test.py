"""Everything that could go wrong with the board, one question at a time. Reads the files that go to the factory, not the drawing.

    python test.py            # needs numpy, Pillow, scipy; writes checks.md

Where the numbers come from is written beside them. A guess is called a guess.
"""
import math
import re
import sys
import zipfile
from collections import Counter, defaultdict
from math import hypot
from pathlib import Path

import numpy as np
from scipy import ndimage as nd

import board as b
import narrow
from flow import flow

HERE = Path(__file__).resolve().parent; HARD = HERE.parent; DOTS = 40; results = []
got = {n: (b.OUT / f'beram-{n}').read_text() for n in ('F_Cu.gtl', 'B_Cu.gbl', 'F_Mask.gts', 'B_Mask.gbs', 'F_Silkscreen.gto', 'B_Silkscreen.gbo', 'Edge_Cuts.gm1', 'PTH.drl', 'NPTH.drl')}


def ask(group, question, value, ok, limit=''): results.append((group, question, value if isinstance(value, str) else f'{value:.3g}', limit, bool(ok)))
def least(group, question, value, limit, unit=''): ask(group, question, f'{value:.3g}{unit}', value >= limit - 1e-9, f'at least {limit:g}{unit}')
def most(group, question, value, limit, unit=''): ask(group, question, f'{value:.3g}{unit}', value <= limit + 1e-9, f'at most {limit:g}{unit}')


# ---------- the copper as the factory will see it ----------
high = b.HEAD - b.LOW; cu = [b.paint(got[n], DOTS) == 1 for n in ('F_Cu.gtl', 'B_Cu.gbl')]; H, W = cu[0].shape; low = lambda y: y - b.LOW
at = lambda x, y: (min(H - 1, max(0, int((high - y) * DOTS))), min(W - 1, max(0, int(x * DOTS))))   # x, y from the lower left corner of the panel
ids = [nd.label(m)[0] for m in cu]; plated, bare = b.drills(got['PTH.drl']), b.drills(got['NPTH.drl']); up = {}
def find(k):
    while up.setdefault(k, k) != k: k = up[k]
    return k
def ring(x, y, r): return [at(x + r * math.cos(t * math.pi / 12), y + r * math.sin(t * math.pi / 12)) for t in range(24)]
def around(x, y, h): return [{int(ids[s][q]) for q in ring(x, y, h / 2 + .1)} for s in (0, 1)]
broken = []
for x, y, h in plated:
    one, two = around(x, y, h)
    if len(one) == len(two) == 1 and 0 not in one | two: up[find((0, *one))] = find((1, *two))
    else: broken.append((round(x, 2), round(y, 2)))
def net(x, y, h=1.0): return find((0, next(iter(around(x, y, h)[0]))))
hole = {(round(x, 2), round(y, 2)): h for x, y, h in plated}; pads = [dict(p, py=low(p['y']), group=net(p['x'], low(p['y']), p['hole']), half='head' if p['y'] >= 0 else 'foot') for p in b.pads]; name = {}
for p in pads: name.setdefault((p['net'], p['half']), []).append(p['group'])


# ---------- 1. the plug behind the screen, pin by pin. From the maker's picture of the pins (docs.waveshare.com) and both circuit plans ----------
MAKER = 'BAT 5V GND GND 21 USB- 38 USB+ 39 11 40 10 41 9 42 17 45 18 46 BOOT 47 RST 48 PWR 43 7 44 8 GND GND 3V3 3V3'.split()
MAY = {'BAT': 'BATP', '5V': '5VP', 'GND': 'GND', '3V3': '3V3', '21': 'HEARS', '38': 'LED', '39': 'KNOB', '40': 'SCKP', '41': 'WSP', '42': 'SD', '17': 'PRXP', '18': 'PTX', '48': 'BUSY'}
for n, signal in enumerate(MAKER, 1):
    x, y = (5.23 if n % 2 else 7.77), low(3.5 + (n - 1) // 2 * 2.54); here = [p for p in pads if hypot(p['x'] - x, p['py'] - y) < .02]; want = MAY.get(signal, 'nothing')   # the picture shows the plug from behind with 1 on top; we look from the front and upside down, so 1 is below and the odd ones stay outside
    ask('Plug behind the screen', f'pin {n} is {signal}', here[0]['net'] if here else 'nothing', (here[0]['net'] if here else 'nothing') == want, want)
    where = plated if want != 'nothing' else bare; ask('Plug behind the screen', f'pin {n}: hole at its place, 1.1 mm', 'yes', any(hypot(a - x, c - y) < .02 and abs(h - 1.1) < .001 for a, c, h in where))

# ---------- 2. the program and the board mean the same pins ----------
pins = {k: int(v) for k, v in re.findall(r'(\w+) = (\d+)[,;]', (HARD / 'program/beram/pins.h').read_text())}; TAKEN = {0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 19, 20, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 43, 44, 45, 46}   # used on the screen's own board, or they decide how the chip starts
for word, n in (('EAR_CLOCK', 'SCKP'), ('EAR_WS', 'WSP'), ('EAR_DATA', 'SD'), ('EARS_ON', 'HEARS'), ('KNOB', 'KNOB'), ('LIGHTS', 'LED'), ('PRINT_OUT', 'PRXP'), ('PRINT_IN', 'PTX'), ('PRINT_BUSY', 'BUSY')):
    g = pins[word]; ask('Program and board', f'{word} is GPIO {g}: the wire goes there', MAY.get(str(g), '?'), MAY.get(str(g)) == n, n); ask('Program and board', f'GPIO {g} is free on the screen, and does not decide how the chip starts', 'free' if g not in TAKEN else 'taken', g not in TAKEN)

# ---------- 3. copper ----------
def arms(p, s): return sum(all(cu[s][at(p['x'] + dx * r, p['py'] + dy * r)] for r in np.arange(p['size'] / 2, p['size'] / 2 + b.GAP + .4, .05)) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
for (n, half), groups in sorted(name.items()):
    ask('Copper', f'{n} on the {half}: one piece', f'{len(set(groups))}', len(set(groups)) == 1, '1'); others = {m for (m, h2), g in name.items() if set(g) & set(groups) and (m, h2) != (n, half)}; ask('Copper', f'{n} on the {half}: touches nothing else', ', '.join(others) or 'nothing', not others)
ask('Copper', 'every pad has its hole in the middle', 'yes', all((round(p['x'], 2), round(p['py'], 2)) in hole for p in pads)); least('Copper', 'every ground pin hangs on at least two bridges, both sides counted', min(arms(p, 0) + arms(p, 1) for p in pads if p['net'] == 'GND'), 2); ask('Copper', 'every plated hole has a full ring on both sides', f'{len(broken)} broken', not broken, '0 broken')
known = {g for gs in name.values() for g in gs}
for s, side in enumerate(('front', 'back')):
    loose = [k for k in range(1, ids[s].max() + 1) if find((s, k)) not in known]; ask('Copper', f'{side}: no piece that belongs to nothing', f'{len(loose)}', not loose, '0')
    for least_ in (.15, .2):
        for what, shape in (('thinner', cu[s]), ('closer', ~cu[s])): found = narrow.places(shape, DOTS, least_); ask('Copper', f'{side}: no copper {what} than {least_} mm', f'{len(found)} places ' + ' '.join(f'({c / DOTS:.1f} {high - r / DOTS:.1f}: {w})' for r, c, w in found[:3]), not found, '0 places')

# ---------- 4. factories: tntpcb.com/capabilities (24 hours) and lioncircuits.com/pcb-manufacturing-capabilities (made in India), read on 26 December 2026 ----------
tracks = {float(m) for f in ('F_Cu.gtl', 'B_Cu.gbl') for m in re.findall(r'%ADD\d+C,([\d.]+)\*%', got[f])}; rings = [(p['size'] - hole.get((round(p['x'], 2), round(p['py'], 2)), 99)) / 2 for p in pads] + [(1 - h) / 2 for x, y, h in plated if not any(hypot(p['x'] - x, p['py'] - y) < .05 for p in pads)]
gap = min(np.nan if not m.any() else 1e9 for m in cu); edge = min(min(np.argwhere(m).min(0).tolist() + (np.array([H - 1, W - 1]) - np.argwhere(m).max(0)).tolist()) for m in cu) / DOTS; every = [(x, y, h) for x, y, h in plated + bare]
between = min(hypot(a[0] - c[0], a[1] - c[1]) - a[2] / 2 - c[2] / 2 for i, a in enumerate(every) for c in every[:i]); rim = min(min(x, y, b.WIDE - x, high - y) - h / 2 for x, y, h in every); tall = min(t[3] for t in b.words)
for who, wire, drill, annular, rand, biggest, size, letter, stroke in (('TNTPCB', .15, .3, .15, .3, 6.3, (15, 260), 1.0, .15), ('LionCircuits', .152, .35, .152, .3, 6.3, (3, 400), .5842, .152)):
    G = f'Factory {who}'; least(G, 'thinnest wire', min(tracks), wire, ' mm'); least(G, 'smallest gap (drawn)', b.GAP, wire, ' mm'); least(G, 'smallest hole', min(h for *_, h in every), drill, ' mm'); most(G, 'largest hole', max(h for *_, h in every), biggest, ' mm'); least(G, 'thinnest ring around a hole', min(rings), annular, ' mm')
    least(G, 'copper to the edge', edge, rand, ' mm'); least(G, 'between two holes', between, .3, ' mm'); least(G, 'hole to the edge', rim, .3, ' mm'); least(G, 'smallest side', min(b.WIDE, high), size[0], ' mm'); most(G, 'largest side', max(b.WIDE, high), size[1], ' mm'); least(G, 'height of the letters', tall, min(letter, .9), ' mm'); least(G, 'line of the letters', .16, stroke, ' mm')
most('Factory price', 'one side at most 100 mm, or it costs more', max(b.WIDE, high), 100, ' mm'); most('Factory price', 'TNTPCB: longer side for the small price', max(b.WIDE, high), 125, ' mm'); most('Factory price', 'TNTPCB: shorter side for the small price', min(b.WIDE, high), 86, ' mm')

# ---------- 5. legs and holes. Thickest leg from the makers' drawings (Vishay 88526 and 88503, Littelfuse RUEF at distributors, 1N5342B: case 017AA); pitch and body likewise ----------
LEGS = {'J1': (.905, 'a square pin of 0.64, corner to corner'), 'R': (.66, 'quarter watt resistor'), 'D2': (.86, '1N4007'), 'D1': (1.32, '1N5822'), 'D4': (1.32, '1N5822'), 'D3': (1.07, '1N5342B'), 'F1': (.9, 'RUEF300'), 'F2': (.9, 'RUEF110'), 'C1': (.8, '1000 uF'), 'L': (.66, 'a bridge of wire')}
BODY = {'R': (6.8, 2.5), 'D2': (5.2, 2.7), 'D1': (9.5, 5.3), 'D4': (9.5, 5.3), 'D3': (8.9, 3.7)}; owner = {}
for part in b.parts:
    n = part['name']; (x, y) = part['at']; key = n if n in LEGS else n[0] if n[0] in 'RL' and n[1:].isdigit() else None; half = (part['body'][0] / 2 + 5.3, part['body'][1] / 2 + 3) if 'body' in part else None
    if n == 'J1' or key is None: continue
    legs = [p for p in pads if (abs(p['x'] - x) < half[0] and abs(p['y'] - y) < .3)] if n != 'C1' else [p for p in pads if p['x'] == 37]; legs = sorted(legs, key=lambda p: hypot(p['x'] - x, p['y'] - y))[:2]; owner[n] = legs
    least('Legs and holes', f'{n} ({LEGS[key][1]}): hole for its thickest leg', min(p['hole'] for p in legs), LEGS[key][0] + .15, ' mm'); pitch = hypot(legs[0]['x'] - legs[1]['x'], legs[0]['y'] - legs[1]['y'])
    if key in BODY: least('Legs and holes', f'{n}: room to bend both legs', (pitch - BODY[key][0]) / 2, 1.2, ' mm'); ask('Legs and holes', f'{n}: its longest body fits the printed box', 'yes', part['body'][0] >= BODY[key][0] - .01 and part['body'][1] >= BODY[key][1] - .11)
    elif n in ('F1', 'F2', 'C1'): ask('Legs and holes', f'{n}: distance of the legs, 5.0 to 5.1 by the maker', f'{pitch:.2f} mm', 4.95 <= pitch <= 5.15)
least('Legs and holes', 'thin wire 22 AWG (0.65) through its hole', min(p['hole'] for p in pads if p['y'] in (44.6, 3.4) and p['x'] > 11), .85, ' mm'); least('Legs and holes', 'thick wire 18 AWG, tinned (about 1.3) through its hole', min(p['hole'] for p in pads if p['size'] == 3.2), 1.5, ' mm')
for kind, wide, name_ in ((1.1, 1.6, 'thin wires (insulation 1.6)'), (1.8, 2.3, 'thick wires (insulation 2.3)')):
    row = [(p['x'], p['y']) for p in pads if p['hole'] == kind and not any(p in l for l in owner.values())]; least('Legs and holes', f'two {name_} beside each other', min(hypot(a[0] - c[0], a[1] - c[1]) for i, a in enumerate(row) for c in row[:i]), wide + .1, ' mm')
least('Legs and holes', 'room without solder between the two closest pads that do not belong together', min(hypot(p['x'] - q['x'], p['y'] - q['y']) - p['size'] / 2 - q['size'] / 2 for i, p in enumerate(pads) for q in pads[:i] if p['net'] != q['net']), .4, ' mm')
bodies = [(p['name'], p['at'], p['body']) for p in b.parts if 'body' in p]
for i, (n, (x, y), (w, h)) in enumerate(bodies):
    hit = [m for m, (u, v), (ww, hh) in bodies if m != n and abs(x - u) < (w + ww) / 2 - .01 and abs(y - v) < (h + hh) / 2 - .01]; ask('Parts beside each other', f'{n} stands on no other part', ', '.join(hit) or 'free', not hit); reach = [p for p in pads if p not in owner.get(n, []) and n != 'J1' and abs(p['x'] - x) < w / 2 + p['size'] / 2 - .01 and abs(p['y'] - y) < h / 2 + p['size'] / 2 - .01]; ask('Parts beside each other', f'{n} covers no foreign hole', 'free' if not reach else reach[0]['net'], not reach)

# ---------- 6. plus, minus and the rings of the diodes ----------
leg = lambda n: [p['net'] for p in sorted(owner[n], key=lambda p: (p['x'], p['y']))]
for n, left, right, why in (('D1', '5V', '5VB', 'from the plug to the computer, never back'), ('D2', '5V', 'LEDS', 'the lights get a little less than 5 V, so that 3.3 V counts as on'), ('D3', 'GND', '5V', 'ring to plus: blocks at 5 V, takes everything above and everything reversed'), ('D4', 'GND', 'BAT', 'ring to plus: blocks as long as the battery is the right way round')): ask('Plus and minus', f'{n}: {why}', ' > '.join(leg(n)), leg(n) == [left, right], f'{left} > {right}'); ask('Plus and minus', f'{n}: the printed ring is on the right side', 'yes', next(p for p in b.parts if p['name'] == n)['band'] == 1)
ask('Plus and minus', 'C1: plus is the hole beside the words', leg('C1')[0], leg('C1') == ['5V', 'GND'], '5V'); ask('Plus and minus', 'F1 sits between plug and everything', ' > '.join(sorted(leg('F1'))), sorted(leg('F1')) == ['5V', 'IN']); ask('Plus and minus', 'F2 sits between battery and everything', ' > '.join(sorted(leg('F2'))), sorted(leg('F2')) == ['BAT', 'CELL'])
for n, nets in (('R1', ['LED', 'DIN']), ('R2', ['EARS', 'GREEN']), ('R3', ['EARS', 'HEARS']), ('R4', ['PTX5', 'PTX']), ('R5', ['GND', 'PTX']), ('R6', ['BUSY5', 'BUSY']), ('R7', ['GND', 'BUSY']), ('R8', ['PRXP', 'PRX']), ('R9', ['SCKP', 'SCK']), ('R10', ['WSP', 'WS']), ('L1', ['5VP', '5VB']), ('L2', ['BATP', 'BAT'])): ask('Plus and minus', f'{n} joins the right two', ' - '.join(leg(n)), leg(n) == nets, ' - '.join(nets))
order = lambda half: [p['net'] for p in sorted((p for p in pads if p['half'] == half and abs(p['y'] - (3.4 if half == 'head' else b.LOW + 22.6)) < .01 and (12 <= p['x'] < 31 if half == 'head' else p['x'] < 23)), key=lambda p: p['x'])]
for i, (one, two) in enumerate(zip(order('head'), order('foot')), 1): ask('Plus and minus', f'cable wire {i}: the same at both ends', f'{one} - {two}', one == two)
ears = lambda x: [p['net'] for p in sorted((p for p in pads if p['y'] == 44.6 and x <= p['x'] < x + 15), key=lambda p: p['x'])]
ask('Plus and minus', 'left ear: L/R to minus, so it speaks in the left half', ears(12)[3], ears(12) == ['SCK', 'WS', 'EARSD', 'GND', 'EARS', 'GND'], 'GND'); ask('Plus and minus', 'right ear: L/R to plus, so it speaks in the right half', ears(39.6)[3], ears(39.6) == ['SCK', 'WS', 'EARSD', 'EARS', 'EARS', 'GND'], 'EARS')

# ---------- 7. electricity. Currents: printer 1.5 A on average and 3 A at its peak (IoTcart), screen with Wi-Fi 0.6 A (a guess on the safe side), charging 0.3 A (set by our program), five lights 0.3 A at full white ----------
NEED = {'IN': 3.0, '5V': 3.0, '5VB': 1.0, '5VP': 1.0, 'CELL': 1.1, 'BAT': 1.1, 'BATP': 1.1, 'LEDS': .3, 'EARS': .02}
for n, amps in NEED.items():
    w = b.width(n); most('Electricity', f'{n}: wire of {w} mm warms up by less than 10 degrees (IPC-2221), carries', amps, .048 * 10 ** .44 * (w / .0254 * 1.378) ** .725, ' A')
joints = [(x, high - y, next((p['size'] for p in pads if hypot(p['x'] - x, p['py'] - y) < .05), 1.0)) for x, y, _ in plated]; spot = lambda n, *xs, half=None, below=99: [(p['x'], high - p['py'], p['size']) for p in pads if p['net'] == n and any(abs(p['x'] - x) < .01 for x in xs) and half in (None, p['half']) and p['y'] < below]
for what, n, into, out, peak, long in (('from the plug to the fuse', 'IN', spot('IN', 49.5), spot('IN', 45.5), 3, 1.5), ('plus of the printer, from the fuse', '5V', spot('5V', 40.4), spot('5V', 24), 3, 1.5), ('minus of the printer, back to the plug', 'GND', spot('GND', 29.08), spot('GND', 54.58), 3, 1.5), ('D1 to the cable', '5VB', spot('5VB', 49.64), spot('5VB', 10.08), 1, 1), ('cable to L1', '5VB', spot('5VB', 17.08), spot('5VB', 15.14), 1, 1), ('L1 to the screen', '5VP', spot('5VP', 12.6), spot('5VP', 7.77), 1, 1), ('minus of the screen, to the cable', 'GND', spot('GND', 5.23, 7.77), spot('GND', 14.54, 22.16, half='head', below=5), 1, 1), ('minus from the cable to the plug', 'GND', spot('GND', 7.54), spot('GND', 54.58), 1, 1),
        ('battery fuse to the cable', 'BAT', spot('BAT', 32.5), spot('BAT', 5.0), 1.1, .6), ('cable to L2', 'BAT', spot('BAT', 12.0), spot('BAT', 15.14), 1.1, .6), ('L2 to the screen', 'BATP', spot('BATP', 12.6), spot('BATP', 5.23), 1.1, .6), ('the lights', 'LEDS', spot('LEDS', 23.16), spot('LEDS', 29.6), .3, .3)):
    volts, dense, *where = flow(cu, DOTS, joints, into, out, peak, 5); most('Electricity', f'{what}: lost at {peak} A, calculated through the real copper', volts * 1000, 25, ' mV'); most('Electricity', f'{what}: narrowest squeeze, at {long} A for a long time', dense * long / peak, 2.9, ' A/mm')
hi, tol = 5.25, 1.05; worst = lambda a, c, v: v * c * tol / (c * tol + a / tol)
most('Electricity', 'what the printer says, at 5.25 V and with bad resistors: the pin gets', worst(1800, 3300, hi), 3.6, ' V'); least('Electricity', 'the same at 4.4 V: still counts as on (3/4 of 3.3)', 4.4 * 3300 / 5100, 2.475, ' V'); most('Electricity', 'busy wire of the printer at 5.25 V: the pin gets', worst(1800, 3300, hi), 3.6, ' V')
fall = .85; lamp = 5.25 - .7; most('Electricity', 'lights: 3.3 V counts as on (0.7 of their own supply)', .7 * lamp, 3.3, ' V'); least('Electricity', 'lights: enough supply when the plug is weak (they want 3.5 V)', 4.6 - fall, 3.5, ' V')
drop = 3 * .08 + 3 * .02; least('Electricity', 'printer at its peak: volts that arrive (it takes 3.5 to 9 by the shop, 5 to 9 by its other page)', 4.9 - drop, 4.5, ' V'); least('Electricity', 'computer at the same moment, behind D1 (its charger wants 3.9)', 4.9 - drop - .45, 3.9, ' V')
most('Electricity', 'all together while nothing is printed', 1.0 + .3, 2.1, ' A'); ask('Electricity', 'F1 holds that in a warm foot (3 A at 20 degrees, about 2.1 at 60: a guess from the kind)', '1.3 A', 1.3 < 2.1, 'below 2.1 A'); most('Electricity', 'printing on average, with all the rest', 1.5 + 1.3, 3.0, ' A')
most('Electricity', 'D1 warms up with', 1.0 * .45 * 45, 40, ' degrees'); most('Electricity', 'D2 warms up with', .3 * .85 * 50, 40, ' degrees'); most('Electricity', 'heat in R1 to R10, the worst of them', 5.25 ** 2 / 5100 * 1000, 125, ' mW')
for n, ma in (('green light', (3.3 - 2.0) / 330 * 1000), ): ask('Electricity', f'{n}: bright, but no burden', f'{ma:.1f} mA', 1 <= ma <= 10, '1 to 10 mA')
least('Electricity', 'ear switch on: the program sees it (3K3 against at least 30K inside the chip)', 3.3 * 30 / 33.3, 2.475, ' V')
most('Electricity', 'clock of the ears through 330 ohms and 100 pF: edge, of 488 ns', 2.2 * 330 * 100e-12 * 1e9, 98, ' ns'); clock = 16000 * 64 / 1e6; ask('Electricity', 'clock of the ears (the maker wants 0.5 to 3.2 MHz)', f'{clock:.3f} MHz', .5 <= clock <= 3.2); most('Electricity', 'data line of the lights through 330 ohms and 50 pF', 2.2 * 330 * 50e-12 * 1e9, 60, ' ns'); most('Electricity', 'printer line through 1K and 200 pF: edge, of 8680 ns at 115200', 2.2 * 1000 * 200e-12 * 1e9, 870, ' ns')
least('Electricity', 'printer sees our 3.3 V as on (at 5 V most want 2.0 to 2.4)', 3.3, 2.4, ' V'); most('Electricity', 'printer sees our 0 V as off, even with 10K to 5 V inside', 5.25 * 1000 / 11000, .8, ' V')

# ---------- 8. what if ----------
G = 'What if'
ask(G, 'plus and minus of the plug are changed: D3 lies across, F1 gets hot; the computer sees', '0 V', leg('D3') == ['GND', '5V'] and leg('D1') == ['5V', '5VB'], '0 V, D1 blocks'); most(G, 'a plug with 12 V: D3 holds the line at about 8.5 V (6.8 V, 5 %, 1 ohm, 1.3 A), the charger of the screen (12 V at most) sees', 6.8 * 1.05 + 1.3 - .4, 12, ' V'); most(G, 'and the printer (9 V at most) sees', 6.8 * 1.05 + 1.3, 9, ' V'); least(G, 'D3 stays out of the way at 5.25 V: its lowest voltage', 6.8 * .95, 5.25 + .5, ' V')
ask(G, 'battery soldered the wrong way: F2 and D4 take it, before the links', 'yes', leg('D4') == ['GND', 'BAT'] and sorted(leg('F2')) == ['BAT', 'CELL']); most(G, 'and the screen sees, if the links were already closed', .6, .7, ' V below zero'); ask(G, 'the two pins 1 and 2 are the other way round on version 2: nothing flows before somebody measures', 'links open', leg('L1') == ['5VP', '5VB'] and leg('L2') == ['BATP', 'BAT'])
ask(G, 'laptop on the USB socket, no plug: it does not feed the printer', 'D1 blocks', leg('D1') == ['5V', '5VB']); most(G, 'laptop and plug together: our side is lower than the laptop, so nothing flows back', 5.0 - .3, 4.75, ' V')
most(G, 'power cut: the computer lives on the battery and speaks to a dead printer with', (3.3 - .6) / 1000 * 1000, 4, ' mA'); most(G, 'power cut: and to dead lights with', (3.3 - .6) / 330 * 1000, 10, ' mA'); most(G, 'ears switched off while the clock still runs, for a moment', (3.3 - .6) / 330 * 1000, 10, ' mA')
most(G, 'the printer speaks RS232 (12 V) instead of 5 V: into the pin go', (12 * .647 - 3.9) / 1165 * 1000, 5, ' mA'); most(G, 'the same with minus 12 V', (12 * .647 - .6) / 1165 * 1000, 8, ' mA')
VOLT = {'GND': 0, 'IN': 5, '5V': 5, '5VB': 4.6, '5VP': 4.6, 'CELL': 4.2, 'BAT': 4.2, 'BATP': 4.2, 'LEDS': 4.3, 'PTX5': 5, 'BUSY5': 5}; DIRECT = {'HEARS', 'LED', 'KNOB', 'SCKP', 'WSP', 'SD', 'PRXP', 'PTX', 'BUSY', '3V3', 'EARS', 'EARSD', 'SCK', 'WS'}   # these hang on the chip or the ears without a resistor of 1K
seen = set()
for i, p in enumerate(pads):
    for q in pads[:i]:
        k = tuple(sorted((p['net'], q['net']))); near = hypot(p['x'] - q['x'], p['y'] - q['y']) - p['size'] / 2 - q['size'] / 2
        if p['net'] == q['net'] or near > 1.0 or k in seen: continue
        seen.add(k); a, c = k; strong = [n for n in k if VOLT.get(n, 3.3) > 3.6]; soft = [n for n in k if n in DIRECT]; bad = strong and soft and not (set(strong) <= {'PTX5', 'BUSY5'}); lith = {'5VP', '5VB', '5V', 'IN'} & set(k) and {'BATP', 'BAT', 'CELL'} & set(k)
        ask('A drop of solder between two neighbours', f'{a} and {c}', 'measure between L1 and L2 before closing them' if lith and 'BATP' in k else 'would hurt' if bad or lith else 'fuse or nothing', not bad and (not lith or ('BATP' in k and '5VP' in k)))

# ---------- 9. letters ----------
def far(px, py, seg): (ax, ay), (bx, by) = seg; d = (bx - ax) ** 2 + (by - ay) ** 2; t = max(0, min(1, ((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / d)) if d else 0; return hypot(px - ax - t * (bx - ax), py - ay - t * (by - ay))
silk = [(t[0], [((x0, low(y0)), (x1, low(y1))) for l in b.writing(*t) for (x0, y0), (x1, y1) in zip(l, l[1:])], t) for t in b.words]
for t in b.behind: segs = [((x0, low(y0)), (x1, low(y1))) for l in b.backwards(t) for (x0, y0), (x1, y1) in zip(l, l[1:])]; least('Letters', f'on the back, "{t[0]}": room to the next hole or solder', min([far(p['x'], p['py'], s) - p['size'] / 2 - .05 for p in pads for s in segs] + [far(x, y, s) - h / 2 for x, y, h in plated + bare for s in segs]) - .08, .1, ' mm'); ask('Letters', f'on the back, "{t[0]}": can be read from behind, and is on the board', 'yes', segs[0][0][0] > segs[-1][-1][0] - .01 and all(.3 < v < b.WIDE for s in segs for v, _ in s))
boxes = [(min(p[0] for s in segs for p in s) - .08, min(p[1] for s in segs for p in s) - .08, max(p[0] for s in segs for p in s) + .08, max(p[1] for s in segs for p in s) + .08) for _, segs, _ in silk]; count = Counter(t[0] for t in b.words); nth = defaultdict(int)
for i, (text, segs, t) in enumerate(silk):
    nth[text] += 1; tag = f'"{text}"' + (f' ({nth[text]} of {count[text]})' if count[text] > 1 else ''); clear = min([far(p['x'], p['py'], s) - p['size'] / 2 - .05 for p in pads for s in segs] + [far(x, y, s) - h / 2 for x, y, h in every for s in segs]) - .08; x0, y0, x1, y1 = boxes[i]; over = [silk[j][0] for j, q in enumerate(boxes) if j != i and q[0] < x1 and q[2] > x0 and q[1] < y1 and q[3] > y0]
    least('Letters', f'{tag}: room to the next hole or solder', clear, .1, ' mm'); ask('Letters', f'{tag}: on no other word, and on the board', ', '.join(over) or 'free', not over and x0 > .3 and y0 > .3 and x1 < b.WIDE - .3 and y1 < high - .3)

# ---------- 10. the files ----------
G = 'Files'; box = [i.filename for i in zipfile.ZipFile(b.OUT / 'beram-board.zip').infolist()]; ask(G, 'nine files in the parcel', f'{len(box)}', len(box) == 9, '9'); ask(G, 'the parcel holds the same as the folder', 'yes', all(zipfile.ZipFile(b.OUT / 'beram-board.zip').read(f'beram-{n}').decode() == t for n, t in got.items()))
for n, t in got.items():
    if n.endswith('.drl'): hits = b.drills(t); ask(G, f'{n}: millimetres, a head and an end', 'yes', t.startswith('M48') and 'METRIC' in t and t.rstrip().endswith('M30')); ask(G, f'{n}: every hole on the board, none twice', f'{len(hits)} holes', all(0 < x < b.WIDE and 0 < y < high for x, y, _ in hits) and len({(x, y) for x, y, _ in hits}) == len(hits)); continue
    ask(G, f'{n}: millimetres, a head and an end', 'yes', '%MOMM*%' in t and '%FSLAX46Y46*%' in t and t.rstrip().endswith('M02*')); used, made = set(re.findall(r'^D(\d+)\*$', t, re.M)), set(re.findall(r'%ADD(\d+)C', t)); xy = [(int(x) / 1e6, int(y) / 1e6) for x, y in re.findall(r'X(-?\d+)Y(-?\d+)D0', t)]
    ask(G, f'{n}: every tool is described, nothing outside the board', 'yes', used <= made and all(-.01 <= x <= b.WIDE + .01 and -.01 <= y <= high + .01 for x, y in xy))
edge_ = re.findall(r'X(\d+)Y(\d+)D0[12]', got['Edge_Cuts.gm1']); ask(G, 'the edge is one closed line', 'closed', edge_[0] == edge_[-1] and got['Edge_Cuts.gm1'].count('D02*') == 1); masks = [b.paint(got[n], DOTS) == 1 for n in ('F_Mask.gts', 'B_Mask.gbs')]
for s, side in enumerate(('front', 'back')): ask(G, f'{side}: every pad is free of lacquer', 'yes', all(masks[s][at(p['x'] + p['size'] / 2 - .05, p['py'])] for p in pads)); ask(G, f'{side}: the small holes between the sides are covered', 'yes', not any(masks[s][at(x + .35, y)] for x, y, h in plated if h == .5)); thin = narrow.places(~masks[s], DOTS, .152); ask(G, f'{side}: no thread of lacquer thinner than 0.15 mm', f'{len(thin)}', not thin, '0')
ask(G, 'no hole both with and without copper', 'none', not {(x, y) for x, y, _ in plated} & {(x, y) for x, y, _ in bare})
line = [(x, y) for x, y, h in bare if abs(y - low(b.SNAP)) < .01]; web = sorted(x for x, _ in line); stays = 1 - (len(line) * 1.0) / b.WIDE; ask(G, 'line to break: strong enough for the post, weak enough for hands', f'{stays:.0%} of the board stays', .25 <= stays <= .5, '25 to 50 %')

# ---------- 11. the board in the box ----------
G = 'In the box'; foot = (HARD / 'foot.py').read_text(); tup = lambda k: tuple(float(v) for v in re.search(rf'^{k} = \(([^)]*)\)', foot, re.M)[1].split(',')); wide, deep, y0, z0 = tup('BOARD'); room = [float(v) for v in re.search(r'ROOM = \([^)]*\), \(([^)]*)\)', foot)[1].split(',')]; low_part = -b.SLOT - b.SNAP - .5; top_part = b.HEAD - b.SNAP - .5
least(G, 'foot: width kept free', wide, b.WIDE, ' mm'); least(G, 'foot: depth kept free, with the rough edge of the break', deep, b.FOOT + b.SLOT + b.SNAP - .5 + .5, ' mm'); least(G, 'behind the screen: width of the hump', room[0], b.WIDE + 1, ' mm'); least(G, 'behind the screen: from pin 1 upwards', room[1], 45, ' mm'); least(G, 'printer 48 mm deep, then its plug: free before our board', y0 - 48, 10, ' mm')
for i, (x, y) in enumerate(b.screws, 1): ask(G, f'foot screw {i}: 3.2 mm, without copper', '3.2 mm', any(hypot(a - x, c - low(y)) < .01 and abs(h - 3.2) < .001 for a, c, h in bare)); least(G, f'foot screw {i}: its head (5.6) stays away from copper', min(hypot(p['x'] - x, p['y'] - y) - p['size'] / 2 for p in pads) - 2.8, .2, ' mm'); most(G, f'foot screw {i}: stands where the post is', abs(float(re.search(r'POSTS = \[\(([\d.]+) - 30, BOARD\[2\] \+ ([\d.]+)\), \(([\d.]+) - 30, BOARD\[2\] \+ ([\d.]+)', foot)[2 * i - 1]) - x), .01, ' mm')
most(G, 'tallest part behind the screen (D4) under a socket of 8.5 mm and a strip of 2.5', 5.6, 11 - 4.5, ' mm'); most(G, 'tallest part in the foot (F1) below the battery at 42 mm', z0 + 1.6 + 17.5, 45, ' mm')

# ---------- 12. everything that is on the board is on the list ----------
readme = (HARD / 'README.md').read_text(encoding='utf8')
for n, word in (('F1', 'RUEF300'), ('F2', 'RUEF110'), ('D1 and D4', '1N5822'), ('D2', '1N4007'), ('D3', '1N5342B'), ('C1', '1000'), ('R1, R2, R9, R10', '330'), ('R3, R5, R7', '3.3 k'), ('R4, R6', '1.8 k'), ('R8', '1 k'), ('J1', '2 × 16')): ask('Shopping list', f'{n}: {word}', 'there' if word in readme else 'missing', word in readme)
# ---------- 13. the program does its part ----------
code = {n: (HARD / f'program/beram/{n}').read_text(encoding='utf8') for n in ('sound.h', 'paper.h', 'beram.ino', 'pins.h', 'screen.h')}; all_ = '\n'.join(code.values())
for q, pattern in (('stops the clock when the ears have no power', r'i2s\.end\(\)'), ('hears that the ears are off by itself: only zeros come', r'nothing >= 5\) \{ stop'), ('holds the data line of the ears down between two words', r'gpio_pulldown_en|gpio_set_pull_mode'), ('switches the current of the sound chip on', r'0x90'), ('switches the loudspeaker on: pin 7 of the expander is an output, and high', r'more\(0x03, 0x7d\)[\s\S]*0xff : 0xfd'), ('charges with at most 300 mA', r'0x62, 0x09'), ('charges to 4.1 V, so that the battery lives longer', r'0x64, 0x02'), ('tries the usual speeds of such printers', r'9600u.*19200u'), ('does not wait for a busy wire that is not there', r'PRINT_BUSY, INPUT_PULLDOWN')): ask('Program', q, 'yes' if re.search(pattern, all_) else 'no', re.search(pattern, all_))

bad = [r for r in results if not r[4]]; groups = Counter(r[0] for r in results)
print(f'{len(results)} checks, {len(results) - len(bad)} right, {len(bad)} wrong'); print(*[f'  {g}: {n}' for g, n in groups.items()], sep='\n')
for g, q, v, l, _ in bad: print(f'WRONG  {g}: {q}: {v}' + (f' (should be {l})' if l else ''))
page = [f'# The board, asked {len(results)} questions', '', f'Written by [test.py](test.py), which reads the files for the factory. {len(results) - len(bad)} answers are right, {len(bad)} wrong. This is paper: nobody has built the board yet.']
for g in groups: page += ['', f'## {g}', '', '| Question | Answer | Should be | |', '|---|---|---|---|'] + [f'| {q} | {v} | {l} | {"right" if ok else "**wrong**"} |' for gg, q, v, l, ok in results if gg == g]
(HERE / 'checks.md').write_text('\n'.join(page) + '\n', encoding='utf8', newline='\n'); sys.exit(bool(bad))
