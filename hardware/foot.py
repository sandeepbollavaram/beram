"""The box with a foot around a printer that can be bought one at a time: a QR204, 58 mm, with its own door for the paper.

    blender -b --factory-startup -P foot.py -- <view> <out> [width]

All screws are the same: twelve M3 x 10 with countersunk heads, they cut their own way into the plastic.

Views: front, back, apart, bed, print; see box.py, which draws the plate. The printer's sizes come from the drawing on its page:
a face of 82.1 x 58.1 x 2 mm, a body of 77.2 x 53.2 mm that goes 42.1 mm deep, plugs behind it, paper rolls up to 30 mm.
"""
import sys
from math import cos, radians, sin
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import box as b
from box import DARK, OUT, T, TEAL, VIEW, W, WALL, H, R, brick, cone, extrude, inset, join, minus, part, plate, rod, sheet, smooth, soft
from box import foot as stand

b.FOOT, b.DEEP, b.BACK, b.LIP = FOOT, DEEP, BACK, LIP = 43, 82, 100, 66  # as wide as the plate; the printer stands in front, the plate above it
b.START = (0, 9, LIP); b.plate.location = b.START
FACE, BODY, MIDDLE = (82.1, 58.1, 2), (77.2, 53.2, 42.1), 30.4           # the printer, and how high its middle sits
b.UNDER = UNDER = [(s * 34.5, y) for s in (-1, 1) for y in (49, 72)]      # screws from below, all behind the printer
JACK = (-27, 15, 5.6)                                                     # a round 5 V socket: x, z, half the hole


def floor_shape(name, gap, z0, z1, mat):
    """The way into the foot from below. The two front corners stay on the case: there it stands on its pads."""
    e = 3 + gap; a = brick(name, (e - FOOT, FOOT - e), (16 + gap, DEEP - e), (z0, z1), mat, stand); return join(a, 'UNION', brick(name + ' front', (e + 13 - FOOT, FOOT - e - 13), (e, 17 + gap), (z0, z1), mat, stand))


def foot_case():
    hull = b.side(); shell = soft(b.body('foot case', extrude(hull, -FOOT, FOOT, 'x'), TEAL, stand), 2.4, 4, 50); half = (BODY[0] / 2 + .3, BODY[1] / 2 + .3)
    minus(shell, sheet('room for the plate', W + .4, H + .4, -.2, T + .2, R, DARK, plate, -.15), b.body('space', extrude(inset(hull, WALL), WALL - FOOT, FOOT - WALL, 'x'), DARK, stand), floor_shape('floor', 0, -1, WALL + .1, DARK),
          brick('printer hole', (-half[0], half[0]), (-3, 9), (MIDDLE - half[1], MIDDLE + half[1]), DARK, stand), brick('neck 2', (-22, 22), (T - 6, T + 9), (9, 28), DARK, plate), rod('jack hole', JACK[2], (JACK[0], DEEP - 5, JACK[1]), (JACK[0], DEEP + 3, JACK[1]), DARK, stand, 40))
    join(shell, 'UNION', *[rod(f'boss{i}', 3.4, (x, T + .7, z), (x, T + 9, z), TEAL, plate, 28) for i, (x, z) in enumerate(b.STAND)], *[rod(f'leg{i}', 3, (x, y, WALL + .2), (x, y, 13), TEAL, stand, 28) for i, (x, y) in enumerate(UNDER)])
    join(shell, 'UNION', *[brick(f'rib{i}', (min(x, (1 if x > 0 else -1) * (FOOT - 1)), max(x, (1 if x > 0 else -1) * (FOOT - 1))), (y - 1, y + 1), (WALL + .2, 10), TEAL, stand) for i, (x, y) in enumerate(UNDER)])
    minus(shell, *[rod(f'insert{i}', 1.25, (x, T - 1, z), (x, T + 8.6, z), DARK, plate, 20) for i, (x, z) in enumerate(b.STAND)], *[rod(f'leg way{i}', 1.25, (x, y, 0), (x, y, 11.4), DARK, stand, 16) for i, (x, y) in enumerate(UNDER)]); smooth(shell)
    floor = floor_shape('floor plate', .3, 0, WALL, DARK); minus(floor, *[rod(f'floor way{i}', 1.65, (x, y, -1), (x, y, 4), DARK, stand, 20) for i, (x, y) in enumerate(UNDER)], *[cone(f'floor sink{i}', 3.2, 1.65, (x, y, -.1), (x, y, 1.5), stand) for i, (x, y) in enumerate(UNDER)])
    for i, (x, y) in enumerate(((-35, 9), (35, 9), (-30, 60), (30, 60))): soft(rod(f'pad{i}', 5, (x, y, -1.8), (x, y, 0), b.RUBBER, stand), .6, 2)


def in_the_foot():
    w, h, t = FACE; half = BODY[0] / 2, BODY[1] / 2; soft(brick('printer face', (-w / 2, w / 2), (-t, 0), (MIDDLE - h / 2, MIDDLE + h / 2), DARK, stand), .7, 3); brick('printer body', (-half[0], half[0]), (0, BODY[2]), (MIDDLE - half[1], MIDDLE + half[1]), b.RUBBER, stand)
    soft(brick('printer door', (-36.6, 36.6), (-t - .5, -t), (MIDDLE - 26, MIDDLE + 17.4), b.RUBBER, stand), .2, 2); brick('printer tear', (-30, 30), (-t - .9, -t), (MIDDLE + 17.9, MIDDLE + 19), b.STEEL, stand); rod('printer button', 2.2, (34, -t - .6, MIDDLE + 21.8), (34, -t, MIDDLE + 21.8), b.STEEL, stand, 28)
    brick('plug printer', (17, 30), (BODY[2], BODY[2] + 9), (32, 39), b.PALE, stand); brick('plug printer power', (-32, -25), (BODY[2], BODY[2] + 9), (33, 41), b.PALE, stand)
    brick('battery', (-30, 30), (73.5, 77.5), (24, 74), b.BATTERY, stand); brick('small board', (2, 32), (55, 71), (13, 14.6), b.GREEN, stand); rod('store', 5, (10, 62, 14.6), (10, 62, 27), DARK, stand, 32); brick('fuse', (20, 27), (58, 60), (14.6, 22), b.GOLD, stand)
    rod('jack', 5.2, (JACK[0], DEEP - 14, JACK[1]), (JACK[0], DEEP + .4, JACK[1]), DARK, stand, 32); rod('jack ring', 7, (JACK[0], DEEP, JACK[1]), (JACK[0], DEEP + 2, JACK[1]), b.STEEL, stand, 6, 5.3)


OUT_OF_IT = [(-2.4, MIDDLE + 18), (-10, 48.6), (-21, 43), (-29, 31), (-33, 17), (-38, 5), (-46, -1), (-56, -1.4), (-64, .6)]  # the way of a bill
b.foot_case, b.in_the_foot, b.paper = foot_case, in_the_foot, lambda: b.ribbon('way of the paper', [(-2.4, MIDDLE + 18), (0, MIDDLE + 17.6)], 57.4, b.PAPER, stand)
b.PRINTED = ('front', 'back', 'foot case', 'floor plate', 'sign', 'knob', 'mute')
b.TOUCH |= {('foot case', 'printer face'), ('foot case', 'jack ring'), ('printer face', 'printer door'), ('printer face', 'printer body'), ('small board', 'store'), ('small board', 'fuse'), ('foot case', 'pad'), ('jack', 'jack ring')}
b.BED = {'front': (-92, 26, 0), 'back': (0, 26, 0), 'foot case': (98, 0, 0), 'floor plate': (-92, -107, 90), 'sign': (-10, -72, 0), 'knob': (-26, -102, 0), 'mute': (8, -102, 0)}
b.APART = [a for a in b.APART if not {'foot case', 'head', 'tear', 'cell', 'roll', 'lid', 'store', 'driver', 'power', 'floor plate'} & set(a[0])] + [(('foot case',), (0, 0, 0)), (('printer',), (0, -120, 0)), (('plug printer',), (0, -120, 0)), (('floor plate', 'pad'), (0, 0, -46)), (('battery',), (0, 78, 0)), (('jack',), (-40, 58, 0)), (('small board', 'store', 'fuse'), (96, 30, 0))]

if __name__ == '__main__':
    if VIEW == 'back': b.JACK = JACK
    b.build(); w = int(b.WIDTH)
    if VIEW == 'front': b.studio(); b.bill(OUT_OF_IT); b.eye((330, -520, 250), (2, 14, 94), 62); b.render(OUT, w, w * .8)
    elif VIEW == 'back': b.studio(turn=-146); b.eye((-330, 500, 280), (0, 36, 92), 64); b.render(OUT, w, w * .8)
    elif VIEW == 'apart': b.apart(); b.studio((.86, .78, .62), -52, -52); b.eye((-900, -640, 470), (-6, -10, 108), 72); b.render(OUT, w, w * .8); b.marks([n for n in part if n != 'ground'], OUT, w, w * .8)
    elif VIEW == 'bed': b.bed(); b.studio((.86, .78, .62), 0); b.eye((0, -470, 560), (0, -18, 0), 62); b.render(OUT, w, w * .72); b.marks([f'printed {n}' for n in b.PRINTED], OUT, w, w * .72)
    elif VIEW == 'print': b.check(); b.stl(OUT)
