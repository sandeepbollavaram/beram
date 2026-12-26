"""The box as it is built: our own circuit board behind the screen, and a foot around a printer that can be bought one at
a time and is sent by post: a Rongta RP203, 58 mm, with its own door for the paper.

    blender -b --factory-startup -P foot.py -- <view> <out> [width]

All screws are the same: twelve M3 x 10 with countersunk heads, they cut their own way into the plastic.

Views: front, back, apart, bed, print; see box.py, which draws the plate. The printer's sizes are the maker's: a face of
76.8 x 77.4 mm, an opening of 72.8 x 73.3 mm, 48 mm deep, paper rolls up to 40 mm. How it is held and where its plugs sit
is not in any drawing we could find: test-foot.stl, a thin frame, shows whether it fits before 100 g of foot are printed.
"""
import sys
from math import cos, radians, sin
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import box as b
from box import DARK, OUT, T, TEAL, VIEW, W, WALL, H, R, brick, cone, extrude, inset, join, minus, part, plate, rod, sheet, smooth, soft
from box import foot as stand

b.FOOT, b.DEEP, b.BACK, b.LIP = FOOT, DEEP, BACK, LIP = 43, 90, 117, 86  # as wide as the plate; the printer stands in front, the plate above it
b.START = (0, 9, LIP); b.plate.location = b.START
FACE, BODY, MIDDLE = (76.8, 77.4, 2), (72.8, 73.3, 48), 40.6             # the printer, and how high its middle sits
b.UNDER = UNDER = [(s * 34.5, y) for s in (-1, 1) for y in (54, 80)]      # screws from below, all behind the printer
JACK = (14, 12.4, 5.6)                                                    # a round 5 V socket: x, z, half the hole
HUMP, ROOM = (66, 79.6, 40, 22.8), (62, 75.6, 42, 20.8)                   # behind the screen: outside and inside (width, height, how high, how deep)
BOARD = (60, 27.4, 59.2, 24)                                                  # our board in the foot: width, depth, where it begins, how high it lies
POSTS = [(33.4 - 30, BOARD[2] + 7.2), (57 - 30, BOARD[2] + 11.6)]                     # and its two screws, see circuit/board.py
old_case = b.plate_case


def plate_case():
    """The back gets a flat hump: there our board stands, plugged into the socket of the screen."""
    old_case(); back = part['back']; w, h, z, y = HUMP; hump = soft(sheet('hump', w, h, T - 1.2, y, 6, TEAL, plate, z), 1.6, 4, 60); join(back, 'UNION', hump); w, h, z, y = ROOM; minus(back, sheet('hump room', w, h, T - 6, y, 4, DARK, plate, z)); smooth(back)


def floor_shape(name, gap, z0, z1, mat):
    """The way into the foot from below. The two front corners stay on the case: there it stands on its pads."""
    e = 3 + gap; a = brick(name, (e - FOOT, FOOT - e), (16 + gap, DEEP - e), (z0, z1), mat, stand); return join(a, 'UNION', brick(name + ' front', (e + 13 - FOOT, FOOT - e - 13), (e, 17 + gap), (z0, z1), mat, stand))


def foot_case():
    hull = b.side(); shell = soft(b.body('foot case', extrude(hull, -FOOT, FOOT, 'x'), TEAL, stand), 2.4, 4, 50); half = (BODY[0] / 2 + .3, BODY[1] / 2 + .3)
    minus(shell, sheet('room for the plate', W + .4, H + .4, -.2, T + .2, R, DARK, plate, -.15), b.body('space', extrude(inset(hull, WALL), WALL - FOOT, FOOT - WALL, 'x'), DARK, stand), floor_shape('floor', 0, -1, WALL + .1, DARK),
          brick('printer hole', (-half[0], half[0]), (-3, 9), (MIDDLE - half[1], MIDDLE + half[1]), DARK, stand), brick('neck 2', (-22, 22), (T - 6, T + 9), (9, 28), DARK, plate), rod('jack hole', JACK[2], (JACK[0], DEEP - 5, JACK[1]), (JACK[0], DEEP + 3, JACK[1]), DARK, stand, 40))
    join(shell, 'UNION', *[rod(f'boss{i}', 3.4, (x, T + .7, z), (x, T + 9, z), TEAL, plate, 28) for i, (x, z) in enumerate(b.STAND)], *[rod(f'leg{i}', 3, (x, y, WALL + .2), (x, y, 13), TEAL, stand, 28) for i, (x, y) in enumerate(UNDER)])
    join(shell, 'UNION', *[brick(f'rib{i}', (min(x, (1 if x > 0 else -1) * (FOOT - 1)), max(x, (1 if x > 0 else -1) * (FOOT - 1))), (y - 1.1, y + 1.1), (WALL + .55, 10.3), TEAL, stand) for i, (x, y) in enumerate(UNDER)])
    minus(shell, *[rod(f'insert{i}', 1.25, (x, T - 1, z), (x, T + 8.6, z), DARK, plate, 20) for i, (x, z) in enumerate(b.STAND)], *[rod(f'leg way{i}', 1.25, (x, y, 0), (x, y, 11.4), DARK, stand, 16) for i, (x, y) in enumerate(UNDER)]); smooth(shell)
    floor = floor_shape('floor plate', .3, 0, WALL, DARK); high = BOARD[3]; join(floor, 'UNION', *[rod(f'post b{i}', 3.4, (x, y, WALL - .3), (x, y, high), DARK, stand, 28) for i, (x, y) in enumerate(POSTS)], rod('post rest', 2.6, (-27.5, 77, WALL - .3), (-27.5, 77, high), DARK, stand, 24))
    minus(floor, *[rod(f'post way{i}', 1.25, (x, y, high - 9), (x, y, high + 1), DARK, stand, 16) for i, (x, y) in enumerate(POSTS)], *[rod(f'floor way{i}', 1.65, (x, y, -1), (x, y, 4), DARK, stand, 20) for i, (x, y) in enumerate(UNDER)], *[cone(f'floor sink{i}', 3.2, 1.65, (x, y, -.1), (x, y, 1.5), stand) for i, (x, y) in enumerate(UNDER)])
    for i, (x, y) in enumerate(((-35, 9), (35, 9), (-22, 62), (22, 62))): soft(rod(f'pad{i}', 5, (x, y, -1.8), (x, y, 0), b.RUBBER, stand), .6, 2)


def in_the_foot():
    w, h, t = FACE; half = BODY[0] / 2, BODY[1] / 2; soft(brick('printer face', (-w / 2, w / 2), (-t, 0), (MIDDLE - h / 2, MIDDLE + h / 2), DARK, stand), .7, 3); brick('printer body', (-half[0], half[0]), (0, BODY[2]), (MIDDLE - half[1], MIDDLE + half[1]), b.RUBBER, stand)
    soft(brick('printer door', (-34, 34), (-t - 6, -t), (MIDDLE - 32, MIDDLE + 24), b.RUBBER, stand), 4.5, 5); brick('printer tear', (-30, 30), (-t - 1.1, -t), (MIDDLE + 25.4, MIDDLE + 26.6), b.STEEL, stand); rod('printer button', 2.2, (32, -t - .6, MIDDLE + 32), (32, -t, MIDDLE + 32), b.STEEL, stand, 28)
    wide, deep, y0, z0 = BOARD; X, Y = (lambda x: x - wide / 2), (lambda y: y0 + y); brick('foot board', (X(0), X(wide)), (y0, y0 + deep), (z0, z0 + 1.6), b.GREEN, stand); top = z0 + 1.6
    rod('store', 5, (X(39), Y(20.1), top + 5.2), (X(59), Y(20.1), top + 5.2), DARK, stand, 32); rod('store valve', 2.65, (X(37.4), Y(11.6), top + 2.8), (X(46.6), Y(11.6), top + 2.8), DARK, stand, 24); brick('fuse', (X(37.25), X(48.65)), (Y(5.4), Y(8.4)), (top, top + 17.5), b.GOLD, stand); brick('battery fuse', (X(26.25), X(33.65)), (Y(14.9), Y(17.9)), (top, top + 15), b.GOLD, stand); rod('guard', 1.8, (X(37.2), Y(2.9), top + 2), (X(44.8), Y(2.9), top + 2), DARK, stand, 24)
    for i, (x, y) in enumerate(((3.4, 9.4), (3.4, 12.6), (16.6, 9.4), (16.6, 12.6))): rod(f'foot resistor{i}', 1.2, (X(x + 2), Y(y), top + 1.3), (X(x + 8.2), Y(y), top + 1.3), b.PALE, stand, 18)
    brick('battery', (-30, 30), (DEEP - WALL - 4.4, DEEP - WALL - .4), (42, 92), b.BATTERY, stand)
    rod('jack', 5.2, (JACK[0], DEEP - 14, JACK[1]), (JACK[0], DEEP + .4, JACK[1]), DARK, stand, 32); rod('jack ring', 7, (JACK[0], DEEP, JACK[1]), (JACK[0], DEEP + 2, JACK[1]), b.STEEL, stand, 6, 5.3)


def our_board():
    """The other half stands behind the screen, its parts look at it."""
    old_board(); y = 16.2; X, Z = (lambda x: x - 30), (lambda v: v + 44); sheet('head board', 60, 49, y, y + 1.6, 2.5, b.GREEN, plate, 43); brick('head strip', (-26, -21), (13.6, y), (46, 87), DARK, plate)
    for i, (x, z) in enumerate(((30, 28), (44, 19), (44, 23.4))): rod(f'head resistor{i}', 1.2, (X(x + 2), y - 1.3, Z(z)), (X(x + 8.2), y - 1.3, Z(z)), b.PALE, plate, 18)
    rod('head valve', 1.35, (X(18.5), y - 1.5, Z(23.4)), (X(23.7), y - 1.5, Z(23.4)), DARK, plate, 18)


OUT_OF_IT = [(-3.2, MIDDLE + 26), (-14, MIDDLE + 23), (-27, 52), (-34, 34), (-38, 17), (-43, 5), (-51, -1), (-61, -1.4), (-69, .6)]  # the way of a bill
old_board, b.plate_case, b.board = b.board, plate_case, our_board
b.foot_case, b.in_the_foot, b.paper = foot_case, in_the_foot, lambda: b.ribbon('way of the paper', [(-3.2, MIDDLE + 26), (0, MIDDLE + 25.6)], 57.4, b.PAPER, stand)
b.PRINTED = ('front', 'back', 'foot case', 'floor plate', 'sign', 'knob', 'mute')
b.TOUCH |= {('foot case', 'printer face'), ('foot case', 'jack ring'), ('printer face', 'printer door'), ('printer face', 'printer body'), ('foot board', 'store'), ('foot board', 'fuse'), ('floor plate', 'foot board'), ('head board', 'head strip'), ('header', 'head strip'), ('foot case', 'pad'), ('jack', 'jack ring')}
b.BED = {'front': (-92, 26, 0), 'back': (0, 26, 0), 'foot case': (98, 0, 0), 'floor plate': (-92, -107, 90), 'sign': (-10, -72, 0), 'knob': (-26, -102, 0), 'mute': (8, -102, 0)}
b.APART = [a for a in b.APART if not {'foot case', 'head', 'tear', 'cell', 'roll', 'lid', 'store', 'driver', 'power', 'floor plate'} & set(a[0])] + [(('foot case',), (0, 0, 0)), (('printer',), (0, -120, 0)), (('plug printer',), (0, -120, 0)), (('floor plate', 'pad'), (0, 0, -46)), (('battery',), (0, 84, 0)), (('jack',), (-46, 62, 0)), (('foot board', 'store', 'fuse', 'foot resistor'), (0, 30, 92)), (('head board', 'head strip', 'head resistor', 'head valve'), (0, -30, 0))]

def test(folder):
    """The first three millimetres of the foot, lying on their face: does the printer go through?"""
    bm = b.mesh_of('foot case'); m = b.bmesh.ops; m.bisect_plane(bm, geom=[*bm.verts, *bm.edges, *bm.faces], plane_co=(0, 3, 0), plane_no=(0, 1, 0), clear_outer=True); m.holes_fill(bm, edges=[e for e in bm.edges if len(e.link_faces) == 1])
    bm.transform(b.Matrix.Translation((0, 0, 0)) @ b.Matrix.Rotation(radians(90), 4, 'X')); m.triangulate(bm, faces=bm.faces); m.recalc_face_normals(bm, faces=bm.faces); bm.normal_update(); low = min(v.co.z for v in bm.verts); bm.transform(b.Matrix.Translation((0, 0, -low)))
    print('test-foot: open edges', sum(len(e.link_faces) != 2 for e in bm.edges), 'x'.join(f'{max(v.co[i] for v in bm.verts) - min(v.co[i] for v in bm.verts):.1f}' for i in range(3))); b.write(Path(folder) / 'test-foot.stl', bm)


if __name__ == '__main__':
    if VIEW == 'back': b.JACK = JACK
    b.build(); w = int(b.WIDTH)
    if VIEW == 'front': b.studio(); b.bill(OUT_OF_IT); b.eye((330, -520, 250), (2, 14, 94), 62); b.render(OUT, w, w * .8)
    elif VIEW == 'back': b.studio(turn=-146); b.eye((-330, 500, 300), (0, 36, 108), 58); b.render(OUT, w, w * .8)
    elif VIEW == 'apart': b.apart(); b.studio((.86, .78, .62), -52, -52); b.eye((-900, -640, 490), (-6, -10, 134), 66); b.render(OUT, w, w * .8); b.marks([n for n in part if n != 'ground'], OUT, w, w * .8)
    elif VIEW == 'bed': b.bed(); b.studio((.86, .78, .62), 0); b.eye((0, -470, 560), (0, -18, 0), 62); b.render(OUT, w, w * .72); b.marks([f'printed {n}' for n in b.PRINTED], OUT, w, w * .72)
    elif VIEW == 'print': b.check(); b.stl(OUT); test(OUT)
