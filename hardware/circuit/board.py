"""Beram's own circuit board: two small boards on one panel, drawn, wired and checked by this file alone.

    python board.py [folder for the files]

Head: plugs with a pin strip straight onto the 2 x 16 socket behind the screen (Waveshare ESP32-S3-Touch-LCD-3.5). Foot: power
and printer. Eight wires join them. Only parts with legs, so that a steady hand and a simple iron are enough.
Seen from the side with the parts. Millimetres, x to the right, y up. Writes Gerber files (RS-274X), the drill file and
pictures; then reads the written files back, paints them, and follows the copper: is everything joined that belongs
together, and nothing else?
"""
import heapq
import json
import re
import sys
import zipfile
from math import atan2, cos, degrees, hypot, pi, sin
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE / 'files'
WIDE, HEAD, FOOT, SLOT = 60, 48, 26, 2.4                    # both boards are 60 wide; the slot between them has three bridges to break
LOW = -(SLOT + FOOT)                                        # the lower edge of the panel
GAP, STEP = .3, .25                                        # copper keeps this distance; the wires run on this grid
WIDTH = {'5V': 2.2, '5VB': 1.6, 'IN': 2.6, 'BAT': 1.4, 'LEDS': 1.0, 'EARS': .6}   # the others .45; ground is the whole rest
HOLE = {'pin': (1.0, 1.75), 'leg': (.9, 1.9), 'thick': (1.7, 3.2), 'diode': (1.4, 2.9), 'big': (1.0, 2.2)}


# ---------- parts and nets ----------
parts, pads, words, screws = [], [], [], []


def pad(x, y, net, kind, first=False): pads.append(dict(x=round(x, 3), y=round(y, 3), net=net, hole=HOLE[kind][0], size=HOLE[kind][1], first=first))


def strip(name, x, y, nets, labels, up=True, kind='pin', step=2.54, title=''):
    """A row of holes for wires, each with its name printed beside it."""
    for i, (n, l) in enumerate(zip(nets, labels)): pad(x + i * step, y, n, kind, i == 0); words.append((l, x + i * step, y + (HOLE[kind][1] / 2 + .55 if up else -HOLE[kind][1] / 2 - .55), .95, 90, 'l' if up else 'r'))
    parts.append(dict(name=name, what='wires', at=(x, y), n=len(nets))); 
    if title: words.append((title, x + (len(nets) - 1) * step / 2, y - 2.0 if up else y + 2.0, 1.1, 0, 'c'))


def lying(name, value, x, y, long, a, b, kind='leg', body=(6.3, 2.4), turn=0, band=False):
    """A resistor or a diode that lies flat. The ring of a diode is at b."""
    dx, dy = (long, 0) if not turn else (0, long); pad(x, y, a, kind); pad(x + dx, y + dy, b, kind); parts.append(dict(name=name, what=value, at=(x + dx / 2, y + dy / 2), body=body if not turn else body[::-1], band=band and (1 if not turn else 2)))
    words.append((f'{name} {value}', x + dx / 2, y + dy / 2 - .5, 1.0, 0 if not turn else 90, 'c'))


# the head: the socket behind the screen, seen from the front. Odd numbers outside, 1 and 2 at the bottom beside the plug BAT
PIN = {1: 'BAT', 2: '5VB', 3: 'GND', 4: 'GND', 5: 'HEARS', 7: 'LED', 9: 'KNOB', 11: 'SCK', 13: 'WS', 15: 'SD', 16: 'PRX', 18: 'PTX', 23: 'BUSY', 29: 'GND', 30: 'GND', 31: '3V3', 32: '3V3'}
bare = []                                                   # pins that lead nowhere get a hole and no copper: wires may pass there
for n in range(1, 33):
    x, y = 5.23 if n % 2 else 7.77, 3.5 + (n - 1) // 2 * 2.54
    if n in PIN: pad(x, y, PIN[n], 'pin', n == 1)
    else: bare.append((x, round(y, 3)))
parts.append(dict(name='J1', what='2 x 16 pins', at=(6.5, 22.55), body=(5.08, 40.64)))
strip('LEFT EAR', 12, 44.6, ['SCK', 'WS', 'EARSD', 'GND', 'EARS', 'GND'], ['SCK', 'WS', 'SD', 'L/R', 'VDD', 'GND'], up=False)
strip('LIGHTS', 29.6, 44.6, ['LEDS', 'DIN', 'GND'], ['5V', 'DIN', 'GND'], up=False)
strip('RIGHT EAR', 39.6, 44.6, ['SCK', 'WS', 'EARSD', 'EARS', 'EARS', 'GND'], ['SCK', 'WS', 'SD', 'L/R', 'VDD', 'GND'], up=False)
CABLE = ['5V', '5VB', 'GND', 'GND', 'PRX', 'PTX', 'BUSY', 'BAT']; NAMES = ['1 5V', '2 5VB', '3 GND', '4 GND', '5 PRX', '6 PTX', '7 BSY', '8 BAT']
strip('CABLE', 12, 3.4, CABLE, NAMES)
strip('SWITCH', 34.4, 3.4, ['3V3', 'EARS', 'EARSD', 'SD'], ['A IN', 'A OUT', 'B IN', 'B OUT'])
strip('GREEN', 46, 3.4, ['GREEN', 'GND'], ['+', '-']); strip('KNOB', 53, 3.4, ['KNOB', 'GND'], ['1', '2'])
lying('R1', '330', 30, 28, 10.16, 'LED', 'DIN'); lying('R2', '330', 44, 19, 10.16, 'EARS', 'GREEN'); lying('R3', '10K', 44, 23.4, 10.16, 'EARS', 'HEARS'); lying('D2', '4007', 16, 23.4, 10.16, '5V', 'LEDS', body=(5.2, 2.7), band=True)
# the foot
y = LOW
strip('CABLE', 5, y + 22.6, CABLE, NAMES, up=False); strip('PRINTER', 5, y + 3.4, ['GND', 'PRX', 'PTX5', 'BUSY5', 'GND'], ['GND', 'RX', 'TX', 'DTR', 'GND'])
strip('BATTERY', 29, y + 22.6, ['BAT', 'GND'], ['+', '-'], up=False); strip('PRINTER 5V', 24, y + 3.4, ['5V', 'GND'], ['+', '-'], kind='thick', step=5.08); strip('PLUG 5V', 49.5, y + 3.4, ['IN', 'GND'], ['+', '-'], kind='thick', step=5.08)
for name, v, dy, a, b in (('R4', '1K8', 9.4, 'PTX5', 'PTX'), ('R5', '3K3', 12.6, 'GND', 'PTX')): lying(name, v, 3.4, y + dy, 10.16, a, b)
for name, v, dy, a, b in (('R6', '1K8', 9.4, 'BUSY5', 'BUSY'), ('R7', '3K3', 12.6, 'GND', 'BUSY')): lying(name, v, 16.6, y + dy, 10.16, a, b)
lying('D1', '5822', 34.4, y + 11.6, 15.24, '5V', '5VB', kind='diode', body=(9.5, 5.3), band=True)
pad(40.4, y + 6.9, '5V', 'big'); pad(45.5, y + 6.9, 'IN', 'big'); parts.append(dict(name='F1', what='fuse', at=(42.95, y + 6.9), body=(10.4, 3.1))); words.append(('F1 3A', 42.2, y + 3.4, 1.0, 0, 'c'))
pad(37, y + 17.6, '5V', 'big'); pad(37, y + 22.6, 'GND', 'big'); parts.append(dict(name='C1', what='1000 uF', at=(49, y + 20.1), body=(20, 10), plus=True)); words += [('C1 1000UF', 48.6, y + 20.6, 1.2, 0, 'c'), ('+ SIDE: THIS ROW', 48.6, y + 17.2, .95, 0, 'c')]
screws += [(33.4, y + 7.2), (57, y + 11.6)]
words += [('HEAD V1', 40, 12.6, 1.2, 0, 'c'), ('PARTS ON THIS SIDE, TOWARDS THE SCREEN', 38, 14.8, .95, 0, 'c'), ('FOOT V1', 30.6, y + 17.0, 1.1, 0, 'c'),
          ('LEFT EAR', 18.35, 38.4, 1.1, 0, 'c'), ('LIGHTS', 32.1, 38.4, 1.1, 0, 'c'), ('RIGHT EAR', 45.95, 38.4, 1.1, 0, 'c'), ('CABLE', 20.9, 10.0, 1.1, 0, 'c'), ('SWITCH', 38.2, 10.0, 1.1, 0, 'c'), ('GREEN', 47.3, 7.4, 1.1, 0, 'c'), ('KNOB', 54.3, 7.4, 1.1, 0, 'c'),
          ('CABLE', 13.9, y + 24.6, 1.0, 0, 'c'), ('BATTERY', 30.3, y + 24.6, 1.0, 0, 'c'), ('PRINTER', 10.1, y + 1.3, 1.0, 0, 'c'), ('PRINTER 5V', 26.5, y + 1.0, .9, 0, 'c'), ('PLUG 5V', 52, y + 1.0, .9, 0, 'c'), ('1', 3.2, 3.0, 1.1, 0, 'c'), ('31', 2.6, 41.1, 1.0, 0, 'c')]
bridges = (10, 30, 50); bites = [(b + dx, yy) for b in bridges for dx in (-1.6, -.8, 0, .8, 1.6) for yy in (-.15, -SLOT + .15)]


# ---------- letters: one line each, made for this board ----------
FONT = {k: [[tuple(map(float, p.split(','))) for p in s.split()] for s in v.split('|')] for k, v in {
    'A': '0,0 2,6 4,0|.8,2.2 3.2,2.2', 'B': '0,0 0,6 2.8,6 3.6,5.2 3.6,3.9 2.8,3.2 0,3.2|2.8,3.2 4,2.4 4,.9 3,0 0,0', 'C': '4,5 3,6 1,6 0,5 0,1 1,0 3,0 4,1', 'D': '0,0 0,6 2.4,6 4,4.6 4,1.4 2.4,0 0,0', 'E': '4,0 0,0 0,6 4,6|0,3.2 3,3.2', 'F': '0,0 0,6 4,6|0,3.2 3,3.2', 'G': '4,5 3,6 1,6 0,5 0,1 1,0 3,0 4,1 4,2.8 2.4,2.8',
    'H': '0,0 0,6|4,0 4,6|0,3.1 4,3.1', 'I': '2,0 2,6|1,0 3,0|1,6 3,6', 'K': '0,0 0,6|4,6 0,2.4|1.4,3.6 4,0', 'L': '0,6 0,0 4,0', 'M': '0,0 0,6 2,3 4,6 4,0', 'N': '0,0 0,6 4,0 4,6', 'O': '1,0 0,1 0,5 1,6 3,6 4,5 4,1 3,0 1,0', 'P': '0,0 0,6 3,6 4,5.1 4,3.7 3,2.8 0,2.8', 'R': '0,0 0,6 3,6 4,5.1 4,3.8 3,2.9 0,2.9|2,2.9 4,0', 'S': '4,5.1 3,6 1,6 0,5.1 0,4 1,3.2 3,2.8 4,2 4,.9 3,0 1,0 0,.9',
    'T': '2,0 2,6|0,6 4,6', 'U': '0,6 0,1 1,0 3,0 4,1 4,6', 'V': '0,6 2,0 4,6', 'W': '0,6 1,0 2,4 3,0 4,6', 'X': '0,0 4,6|0,6 4,0', 'Y': '0,6 2,3 4,6|2,3 2,0', '0': '1,0 0,1 0,5 1,6 3,6 4,5 4,1 3,0 1,0|.7,1 3.3,5', '1': '.8,4.8 2.2,6 2.2,0|.8,0 3.6,0', '2': '0,5 1,6 3,6 4,5 4,3.8 0,0 4,0', '3': '0,5.2 1,6 3,6 4,5.1 4,4 3,3.2 1.6,3.2|3,3.2 4,2.3 4,.9 3,0 1,0 0,.8', '4': '3,0 3,6 0,1.8 4,1.8',
    '5': '4,6 .4,6 0,3.2 1,3.7 3,3.7 4,2.8 4,1 3,0 1,0 0,.8', '6': '3.6,5.6 2.8,6 1.2,6 0,4.4 0,1 1,0 3,0 4,1 4,2.5 3,3.4 1,3.4 0,2.4', '7': '0,6 4,6 1.4,0', '8': '1,3.2 .2,4 .2,5.2 1,6 3,6 3.8,5.2 3.8,4 3,3.2 1,3.2 0,2.3 0,.9 1,0 3,0 4,.9 4,2.3 3,3.2', '9': '.4,.4 1.2,0 2.8,0 4,1.6 4,5 3,6 1,6 0,5 0,3.5 1,2.6 3,2.6 4,3.6', '+': '0,3 4,3|2,1 2,5', '-': '.4,3 3.6,3', '/': '0,0 4,6', ':': '2,1 2,1.2|2,4 2,4.2', ',': '2,.4 1.4,-.9', ' ': ''}.items()}


def writing(text, x, y, high, turn, side):
    """-> lines. side: l starts here, r ends here, c is in the middle."""
    k, out, long = high / 6, [], (len(text) * 5.6 - 1.6) * high / 6; start = {'l': 0, 'r': -long, 'c': -long / 2}[side]; a = turn * pi / 180; drop = 0 if not turn or side == 'c' else -high / 2 * -1
    for i, c in enumerate(text):
        for s in FONT[c]:
            line = [(start + (i * 5.6 + px) * k, py * k - (0 if not turn else high / 2)) for px, py in s]
            if len(line) > 1: out.append([(x + px * cos(a) - py * sin(a), y + px * sin(a) + py * cos(a)) for px, py in line])
    return out


# ---------- wires: the shortest way, on two sides, around everything else ----------
NX, NY = int(WIDE / STEP) + 1, int((HEAD - LOW) / STEP) + 1; cell = lambda x, y: (round(x / STEP), round((y - LOW) / STEP)); point = lambda i, j: (i * STEP, j * STEP + LOW)
tracks, vias = [], []; width = lambda net: WIDTH.get(net, .45)
inside = lambda x, y, d: d <= x <= WIDE - d and (d <= y <= HEAD - d or LOW + d <= y <= -SLOT - d)


def blocked(net, w):
    """Where a wire of this width may not run, on either side."""
    no = [bytearray(NX * NY) for _ in (0, 1)]; hole = bytearray(NX * NY); r = w / 2 + GAP
    def disc(where, x, y, d):
        i0, j0 = cell(x, y); n = int(d / STEP) + 1
        for i in range(max(0, i0 - n), min(NX, i0 + n + 1)):
            for j in range(max(0, j0 - n), min(NY, j0 + n + 1)):
                px, py = point(i, j)
                if hypot(px - x, py - y) < d: where[j * NX + i] = 1
    for j in range(NY):
        for i in range(NX):
            if not inside(*point(i, j), w / 2 + .45): no[0][j * NX + i] = no[1][j * NX + i] = 1
    for p in pads:
        if p['net'] != net:
            for s in (0, 1): disc(no[s], p['x'], p['y'], p['size'] / 2 + r)
        disc(hole, p['x'], p['y'], p['size'] / 2 + .8)
    for x, y in screws: [disc(no[s], x, y, 1.6 + w / 2 + .6) for s in (0, 1)]
    for x, y in bare: [disc(no[s], x, y, .5 + r) for s in (0, 1)]
    for n, s, line, tw in tracks:
        if n == net: continue
        for (ax, ay), (bx, by) in zip(line, line[1:]):
            k = max(1, int(hypot(bx - ax, by - ay) / STEP * 1.5))
            for q in range(k + 1): disc(no[s], ax + (bx - ax) * q / k, ay + (by - ay) * q / k, tw / 2 + r)
    for n, x, y in vias:
        if n != net: [disc(no[s], x, y, .5 + r) for s in (0, 1)]
    return no, hole


def route(net):
    mine = [p for p in pads if p['net'] == net]; w = width(net)
    for y0, y1 in ((0, HEAD), (LOW, -SLOT)):                   # each board by itself: the cable joins them
        here = [p for p in mine if y0 <= p['y'] <= y1]
        if len(here) < 2: continue
        no, near = blocked(net, w); wide = blocked(net, max(w, 1))[0]; done = {(*cell(here[0]['x'], here[0]['y']), s) for s in (0, 1)}; rest = sorted(here[1:], key=lambda p: hypot(p['x'] - here[0]['x'], p['y'] - here[0]['y']))
        while rest:
            goals = {(*cell(p['x'], p['y']), s): p for p in rest for s in (0, 1)}; cost, came, heap = {q: 0 for q in done}, {}, [(0, q) for q in done]; heapq.heapify(heap); end = None
            while heap:
                c, q = heapq.heappop(heap)
                if c > cost[q]: continue
                if q in goals: end = q; break
                i, j, s = q
                for di, dj in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (1, -1), (-1, 1), (-1, -1)):
                    a, b = i + di, j + dj
                    if not (0 <= a < NX and 0 <= b < NY) or no[s][b * NX + a]: continue
                    old = came.get(q); n = c + hypot(di, dj) + (.6 if old and old[2] == s and (i - old[0], j - old[1]) != (di, dj) else 0) + (.15 if (s == 0) == (abs(di) > abs(dj)) else 0)
                    if n < cost.get((a, b, s), 1e9): cost[(a, b, s)] = n; came[(a, b, s)] = q; heapq.heappush(heap, (n, (a, b, s)))
                o = (i, j, 1 - s)
                if not wide[0][j * NX + i] and not wide[1][j * NX + i] and not near[j * NX + i] and c + 14 < cost.get(o, 1e9): cost[o] = c + 14; came[o] = q; heapq.heappush(heap, (c + 14, o))
            if end is None: return False
            way = [end]
            while way[-1] in came and way[-1] not in done: way.append(came[way[-1]])
            line, side = [point(*way[0][:2])], way[0][2]
            for a, b in zip(way, way[1:]):
                if a[2] != b[2]: tracks.append((net, side, tidy(line), w)); vias.append((net, *point(*a[:2]))); line, side = [point(*b[:2])], b[2]
                else: line.append(point(*b[:2]))
            tracks.append((net, side, tidy(line), w)); done |= set(way); p = goals[end]; done |= {(*cell(p['x'], p['y']), s) for s in (0, 1)}; rest.remove(p); snap(p)
        snap(here[0])
    return True


def snap(p):
    """The grid does not meet every pad in its middle: a short piece joins them."""
    x, y = point(*cell(p['x'], p['y']))
    if hypot(x - p['x'], y - p['y']) > .01:
        for s in (0, 1):
            if any(n == p['net'] and side == s and any(hypot(a - x, b - y) < .01 for a, b in (l[0], l[-1])) for n, side, l, _ in tracks): tracks.append((p['net'], s, [(x, y), (p['x'], p['y'])], width(p['net'])))


def tidy(line):
    out = line[:1]
    for a, b, c in zip(line, line[1:], line[2:]):
        if abs((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])) > 1e-9: out.append(b)
    return out + line[-1:] if len(line) > 1 else line


# ---------- the files ----------
num = lambda v: f'{round(v * 1e6):d}'
at = lambda x, y: f'X{num(x)}Y{num(y - LOW)}'                 # the files begin at the lower left corner


class Gerber:
    def __init__(self, what): self.lines, self.tools, self.now = [f'%TF.FileFunction,{what}*%', '%TF.Part,Single*%', '%FSLAX46Y46*%', '%MOMM*%', '%LPD*%', 'G01*'], {}, None
    def tool(self, d):
        d = round(d, 4)
        if d not in self.tools: self.tools[d] = 10 + len(self.tools)
        if self.now != d: self.lines.append(f'D{self.tools[d]}*'); self.now = d
    def dot(self, x, y, d): self.tool(d); self.lines.append(f'{at(x, y)}D03*')
    def line(self, pts, d): self.tool(d); self.lines += [f'{at(*pts[0])}D02*'] + [f'{at(*p)}D01*' for p in pts[1:]]
    def area(self, pts): self.lines += ['G36*', f'{at(*pts[0])}D02*'] + [f'{at(*p)}D01*' for p in [*pts[1:], pts[0]]] + ['G37*']
    def clear(self, on): self.lines.append('%LPC*%' if on else '%LPD*%')
    def text(self): return '\n'.join(self.lines[:5] + [f'%ADD{n}C,{d:.4f}*%' for d, n in self.tools.items()] + self.lines[5:] + ['M02*']) + '\n'


def corners(x0, y0, x1, y1, r, n=6): return [(cx + r * cos((a + 90 * i / n) * pi / 180), cy + r * sin((a + 90 * i / n) * pi / 180)) for cx, cy, a in ((x1 - r, y1 - r, 0), (x0 + r, y1 - r, 90), (x0 + r, y0 + r, 180), (x1 - r, y0 + r, 270)) for i in range(n + 1)]


def outline():
    """The edge of the panel: both boards, and three bridges between them."""
    r, lines = 2.5, []; top = corners(0, 0, WIDE, HEAD, r); foot = corners(0, LOW, WIDE, -SLOT, r)
    cut = [0] + [v for b in bridges for v in (b - 2.4, b + 2.4)] + [WIDE]
    head_low = [p for p in top if p[1] >= r - 1e-6]; foot_low = [p for p in foot if p[1] <= -SLOT - r + 1e-6]
    lines.append([(cut[1], 0), (r, 0), *[(r + r * cos(a * pi / 180), r + r * sin(a * pi / 180)) for a in range(270, 179, -15)], *reversed([p for p in top if p[1] >= HEAD - r - 1e-6]), *[(WIDE - r + r * cos(a * pi / 180), r + r * sin(a * pi / 180)) for a in range(360, 269, -15)], (cut[-2], 0)])
    lines.append([(cut[1], -SLOT), (r, -SLOT), *[(r + r * cos(a * pi / 180), -SLOT - r + r * sin(a * pi / 180)) for a in range(90, 181, 15)], (0, LOW + r), *[(r + r * cos(a * pi / 180), LOW + r + r * sin(a * pi / 180)) for a in range(180, 271, 15)], *[(WIDE - r + r * cos(a * pi / 180), LOW + r + r * sin(a * pi / 180)) for a in range(270, 361, 15)], *[(WIDE - r + r * cos(a * pi / 180), -SLOT - r + r * sin(a * pi / 180)) for a in range(0, 91, 15)], (cut[-2], -SLOT)])
    for a, b in zip(cut[2:-2:2], cut[3:-1:2]): lines += [[(a, 0), (b, 0), (b, -SLOT), (a, -SLOT), (a, 0)]]
    lines += [[(cut[1], 0), (cut[1], -SLOT)], [(cut[-2], 0), (cut[-2], -SLOT)]]; return lines


def files():
    out = {}
    for side, name in ((0, 'F_Cu.gtl'), (1, 'B_Cu.gbl')):
        g = Gerber(f'Copper,L{side + 1},{"Top" if not side else "Bot"}')
        for box in ((.5, .5, WIDE - .5, HEAD - .5), (.5, LOW + .5, WIDE - .5, -SLOT - .5)): g.area(corners(*box, 2))
        ground = [p for p in pads if p['net'] == 'GND']; g.clear(True) # ground pins hang on four small bridges, or the iron would not get them hot
        for p in ground: g.dot(p['x'], p['y'], p['size'] + 2 * GAP + .1)
        g.clear(False)
        for p in ground: r = p['size'] / 2 + GAP + .4; w = 1.4 if p['size'] > 3 else .7; [g.line([(p['x'] - dx * r, p['y'] - dy * r), (p['x'] + dx * r, p['y'] + dy * r)], w) for dx, dy in ((1, 0), (0, 1))]
        g.clear(True)                                         # and everything else cuts its own room afterwards
        for net, s, line, w in tracks:
            if s == side: g.line(line, w + 2 * GAP)
        for net, x, yy in vias: g.dot(x, yy, 1 + 2 * GAP)
        for p in pads:
            if p['net'] != 'GND': g.dot(p['x'], p['y'], p['size'] + 2 * GAP)
        for x, yy in screws: g.dot(x, yy, 6.4)
        for x, yy in bare: g.dot(x, yy, 1.6)
        for x, yy in bites: g.dot(x, yy, 1.5)
        g.clear(False)
        for net, s, line, w in tracks:
            if s == side: g.line(line, w)
        for net, x, yy in vias: g.dot(x, yy, 1)
        for p in pads: g.dot(p['x'], p['y'], p['size'])
        out[name] = g.text()
    for side, name in ((0, 'F_Mask.gts'), (1, 'B_Mask.gbs')):
        g = Gerber(f'Soldermask,{"Top" if not side else "Bot"}'); [g.dot(p['x'], p['y'], p['size'] + .1) for p in pads]; [g.dot(x, yy, 3.6) for x, yy in screws]; out[name] = g.text()
    g = Gerber('Legend,Top')
    for p in parts:
        if 'body' in p:
            (x, yy), (w, h) = p['at'], p['body']; g.line([(x - w / 2, yy - h / 2), (x + w / 2, yy - h / 2), (x + w / 2, yy + h / 2), (x - w / 2, yy + h / 2), (x - w / 2, yy - h / 2)], .15)
            if p.get('band'): g.line([(x + w / 2 - .9, yy - h / 2), (x + w / 2 - .9, yy + h / 2)], .5)
    for t in words: [g.line(l, .16) for l in writing(*t)]
    for x, yy in logo(): g.area(list(zip(x, yy)))
    out['F_Silkscreen.gto'] = g.text(); g = Gerber('Legend,Bot'); out['B_Silkscreen.gbo'] = g.text()
    g = Gerber('Profile,NP'); [g.line(l, .1) for l in outline()]; out['Edge_Cuts.gm1'] = g.text()
    sizes = sorted({p['hole'] for p in pads} | {.5}); body = ['M48', '; plated holes', 'FMAT,2', 'METRIC,TZ'] + [f'T{i + 1}C{d:.3f}' for i, d in enumerate(sizes)] + ['%', 'G90', 'G05']
    for i, d in enumerate(sizes): body += [f'T{i + 1}'] + [f'X{x:.3f}Y{yy - LOW:.3f}' for x, yy, h in [(p['x'], p['y'], p['hole']) for p in pads] + [(x, yy, .5) for _, x, yy in vias] if h == d]
    out['PTH.drl'] = '\n'.join(body + ['M30']) + '\n'
    out['NPTH.drl'] = '\n'.join(['M48', '; holes without copper', 'FMAT,2', 'METRIC,TZ', 'T1C0.500', 'T2C1.000', 'T3C3.200', '%', 'G90', 'G05', 'T1'] + [f'X{x:.3f}Y{yy - LOW:.3f}' for x, yy in bites] + ['T2'] + [f'X{x:.3f}Y{yy - LOW:.3f}' for x, yy in bare] + ['T3'] + [f'X{x:.3f}Y{yy - LOW:.3f}' for x, yy in screws] + ['M30']) + '\n'
    return out


def logo():
    """The name in Telugu, from the sign of the box."""
    word = json.loads((HERE.parent / 'art' / 'word.json').read_text()); k = 5.2
    return [([x * k + 21 for x, _ in o['points']], [z * k + 31.4 for _, z in o['points']]) for o in word['outlines'] if not o.get('hole')]


# ---------- the check: only what stands in the files counts ----------
def paint(text, dots):
    """A Gerber file as a picture. -> rows of 0 and 1 (numpy)"""
    from PIL import Image, ImageDraw
    import numpy as np
    high = HEAD - LOW; img = Image.new('L', (int(WIDE * dots), int(high * dots))); d = ImageDraw.Draw(img); tools, tool, x, y, dark, area = {}, None, 0, 0, 1, None; P = lambda x, y: (x * dots, (high - y) * dots)
    def disc(x, y, r): a, b = P(x, y); r *= dots; d.ellipse((a - r, b - r, a + r, b + r), fill=dark)
    for l in text.split('\n'):
        if m := re.match(r'%ADD(\d+)C,([\d.]+)\*%', l): tools[int(m[1])] = float(m[2])
        elif l.startswith('%LP'): dark = int(l[3] == 'D')
        elif l == 'G36*': area = []
        elif l == 'G37*': d.polygon([P(*p) for p in area], fill=dark); area = None
        elif m := re.match(r'X(-?\d+)Y(-?\d+)D0([123])\*', l):
            a, b = int(m[1]) / 1e6, int(m[2]) / 1e6
            if area is not None: area.append((a, b))
            elif m[3] == '3': disc(a, b, tool / 2)
            elif m[3] == '1': d.line([P(x, y), P(a, b)], fill=dark, width=max(1, round(tool * dots))); disc(x, y, tool / 2); disc(a, b, tool / 2)
            x, y = a, b
        elif m := re.match(r'D(\d+)\*$', l): tool = tools[int(m[1])]
    return np.array(img, dtype=np.uint8)


def drills(text):
    sizes, now, out = {}, 0, []
    for l in text.split('\n'):
        if m := re.match(r'T(\d+)C([\d.]+)', l): sizes[m[1]] = float(m[2])
        elif m := re.match(r'T(\d+)$', l): now = sizes[m[1]]
        elif m := re.match(r'X(-?[\d.]+)Y(-?[\d.]+)', l): out.append((float(m[1]), float(m[2]), now))
    return out


def check(got, dots=20):
    import numpy as np
    from collections import deque
    sides = [paint(got[n], dots) for n in ('F_Cu.gtl', 'B_Cu.gbl')]; H, W = sides[0].shape; name = [np.zeros((H, W), dtype=np.int32) for _ in sides]; count = 0; high = HEAD - LOW; px = lambda x, y: (min(H - 1, int((high - y) * dots)), min(W - 1, int(x * dots)))
    for s, m in enumerate(sides):
        for r in range(H):
            for c in np.flatnonzero((m[r] == 1) & (name[s][r] == 0)):
                if name[s][r, c]: continue
                count += 1; q = deque([(r, int(c))]); name[s][r, c] = count
                while q:
                    a, b = q.popleft()
                    for u, v in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)):
                        if 0 <= u < H and 0 <= v < W and m[u, v] and not name[s][u, v]: name[s][u, v] = count; q.append((u, v))
    up = list(range(count + 1)); find = lambda a: a if up[a] == a else find(up[a]); bad = []; ring = lambda x, y, r: [px(x + r * cos(t * pi / 8), y + r * sin(t * pi / 8)) for t in range(16)]
    for x, y, h in drills(got['PTH.drl']):
        ids = [{int(name[s][q]) for q in ring(x, y, h / 2 + .12)} for s in (0, 1)]
        if any(len(i) != 1 or 0 in i for i in ids): bad.append(f'hole at {x:.2f} {y:.2f} has no full ring'); continue
        a, b = (find(next(iter(i))) for i in ids); up[a] = b
    nets = {}
    for p in pads:
        k = p['net'] + (' (head)' if p['y'] >= 0 else ' (foot)'); nets.setdefault(k, set()).add(find(int(name[0][px(p['x'] + p['hole'] / 2 + .12, p['y'] - LOW)])))
    bad += [f'{n} falls into {len(i)} pieces' for n, i in nets.items() if len(i) > 1]; owner = {}
    for n, i in nets.items():
        for k in i:
            if k in owner: bad.append(f'{n} touches {owner[k]}')
            owner[k] = n
    for s, m in enumerate(sides): # is there room between different copper? Grow by a little less than the gap and look whether two meet
        near = int((GAP - .06) * dots); ids = name[s]
        for d in range(1, near + 1):
            for a, b in ((ids[d:], ids[:-d]), (ids[:, d:], ids[:, :-d])):
                hit = (a != b) & (a > 0) & (b > 0)
                if hit.any() and d < near: r, c = np.argwhere(hit)[0]; bad.append(f'side {s}: only {d / dots:.2f} mm at {c / dots:.1f} {high - r / dots:.1f}'); break
    print(f'{len(pads)} pads, {len(nets)} nets, {len(tracks)} pieces of wire, {len(vias)} holes between the sides'); print('check: every net is whole, and none touches another' if not bad else '\n'.join(['check failed:'] + sorted(set(bad), key=str.lower)[:30])); return not bad



def picture(got, path, dots=24):
    """Both sides as the factory makes them, painted from the files."""
    from PIL import Image
    import numpy as np
    def side(cu, mask, silk, flip):
        c, m, s = (paint(got[n], dots) for n in (cu, mask, silk)); edge = np.zeros_like(c); H, W = c.shape; img = np.zeros((H, W, 3), np.uint8); img[:] = (13, 74, 58); img[c == 1] = (20, 98, 76); img[(m == 1) & (c == 1)] = (214, 178, 96); img[(m == 1) & (c == 0)] = (176, 160, 120); img[(s == 1) & (m == 0)] = (244, 240, 226)
        high = HEAD - LOW; yy, xx = np.mgrid[0:H, 0:W]
        for x, y, h in drills(got['PTH.drl']) + drills(got['NPTH.drl']):
            r = int((h / 2 + .2) * dots); a, b = int((high - y) * dots), int(x * dots); part = (slice(max(0, a - r), a + r), slice(max(0, b - r), b + r)); img[part][np.hypot(yy[part] - a, xx[part] - b) < h / 2 * dots] = (238, 232, 216)
        slot = (yy > HEAD * dots) & (yy < (HEAD + SLOT) * dots)
        for b in bridges: slot &= ~((xx > (b - 2.4) * dots) & (xx < (b + 2.4) * dots))
        img[slot] = (238, 232, 216); r = 2.5 * dots
        for y0, y1 in ((0, HEAD * dots), ((HEAD + SLOT) * dots, H)):
            for cy, cx, sy, sx in ((y0 + r, r, -1, -1), (y0 + r, W - r, -1, 1), (y1 - r, r, 1, -1), (y1 - r, W - r, 1, 1)): img[((yy - cy) * sy > 0) & ((xx - cx) * sx > 0) & (np.hypot(yy - cy, xx - cx) > r) & (yy >= y0) & (yy < y1)] = (238, 232, 216)
        return img[:, ::-1] if flip else img
    a, b = side('F_Cu.gtl', 'F_Mask.gts', 'F_Silkscreen.gto', False), side('B_Cu.gbl', 'B_Mask.gbs', 'B_Silkscreen.gbo', True); m = 3 * dots; H, W, _ = a.shape
    page = np.zeros((H + 2 * m, 2 * W + 3 * m, 3), np.uint8); page[:] = (238, 232, 216); page[m:m + H, m:m + W] = a; page[m:m + H, 2 * m + W:2 * m + 2 * W] = b; Image.fromarray(page).resize((page.shape[1] // 2, page.shape[0] // 2), Image.LANCZOS).save(path, quality=88)


if __name__ == '__main__':
    order = ['IN', '5V', '5VB', 'BAT', 'LEDS', 'EARS', '3V3', 'EARSD', 'SCK', 'WS', 'SD', 'LED', 'DIN', 'KNOB', 'GREEN', 'HEARS', 'PRX', 'PTX', 'BUSY', 'PTX5', 'BUSY5']
    for again in range(40):                                  # whoever finds no way goes first the next time
        tracks.clear(); vias.clear(); stuck = next((n for n in order if not route(n)), None)
        if not stuck: break
        order.remove(stuck); order.insert(0, stuck)
    if stuck: raise SystemExit(f'no way for {stuck}')
    got = files(); OUT.mkdir(parents=True, exist_ok=True)
    for n, t in got.items(): (OUT / f'beram-{n}').write_text(t, newline='\n')
    ok = check({n: (OUT / f'beram-{n}').read_text() for n in got})
    picture(got, HERE.parent / 'pictures' / 'board.webp')
    with zipfile.ZipFile(OUT / 'beram-board.zip', 'w', zipfile.ZIP_DEFLATED) as z:
        for n in sorted(got): z.writestr(zipfile.ZipInfo(f'beram-{n}', (2026, 12, 26, 0, 0, 0)), got[n])
    sys.exit(not ok)
