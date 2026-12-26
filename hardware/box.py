"""The box on the counter: a thin plate with a screen, and a small foot that holds the bill printer.

    blender -b --factory-startup -P box.py -- <view> <out> [width]

Views: front, back, side, inside, apart, place and page (the layers of the web page), print (STL files, each part lying as it
should be printed, and a check of them), bed (a picture of these),
together (a film of the parts coming together, picture by picture).
Millimetres. x to the right, y to the back, z up. The plate has its own axes, turned back by LEAN.
Sizes of bought parts come from their makers' drawings; what is only assumed is marked in README.md.
"""
import json
import struct
import sys
from math import atan2, cos, degrees, hypot, pi, radians, sin
from pathlib import Path

import bmesh
import bpy
from mathutils import Matrix, Vector

HERE = Path(__file__).resolve().parent
VIEW, OUT, WIDTH = (sys.argv[sys.argv.index('--') + 1:] + ['1600'])[:3] if '--' in sys.argv else ('front', 'out.png', '1600')
LEAN = radians(18)
W, H, T, R = 86, 142, 15, 13                 # the plate: width, height, thickness, corners
FOOT, DEEP, BACK, LIP = 39, 97, 52, 23.2     # the foot: half its width, depth, height behind, height in front (the printer lies under the plate)
START = (0, 13, LIP)                         # where the lower front edge of the plate stands
WALL = 2.2
GLASS = (61, 92.44, 1.1, 6, 24)              # width, height, thickness, corners, how high it sits: Waveshare ESP32-S3-Touch-LCD-3.5
LIT = (48.96, 73.44, 33.5)                   # the part of it that shows a picture
SIGN = (56, 16, 121)                         # width, height, how high
KNOB, MUTE, LAMP, EAR = (30, 12), (-30, 11), (-30, 20.6), 34.4
HOLD = [(s * 37.2, z) for s in (-1, 1) for z in (40, 108)]          # screws from behind: back and front of the plate
STAND = [(s * 30, z) for s in (-1, 1) for z in (5.5, 30.5)]         # screws from inside the plate: its back and the foot
UNDER = [(-33.4, 42), (33.4, 42), (-20, 91), (20, 91)]              # screws from below: the floor of the foot
CELL, ROLL = (44.2, 32.6), (73.6, 27)                               # where battery and paper lie in the foot (y, z)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
root = bpy.data.objects.new('box', None); scene.collection.objects.link(root); root.scale = (.001,) * 3
foot = bpy.data.objects.new('foot', None); scene.collection.objects.link(foot); foot.parent = root
plate = bpy.data.objects.new('plate', None); scene.collection.objects.link(plate); plate.parent = root
plate.location, plate.rotation_euler = START, (-LEAN, 0, 0)
part = {}


# ---------- materials ----------
def paint(name, color, rough=.45, metal=0., grain=0., glow=0., clear=0., picture=None, coat=0.):
    m = bpy.data.materials.new(name); m.use_nodes = True; n, link = m.node_tree.nodes, m.node_tree.links.new; s = n['Principled BSDF']
    s.inputs['Base Color'].default_value = (*color, 1); s.inputs['Roughness'].default_value = rough; s.inputs['Metallic'].default_value = metal; s.inputs['Coat Weight'].default_value = coat
    if clear: s.inputs['Transmission Weight'].default_value = clear; s.inputs['IOR'].default_value = 1.12
    if glow: s.inputs['Emission Color'].default_value = (*color, 1); s.inputs['Emission Strength'].default_value = glow
    if grain:
        where, noise, bump = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeTexNoise'), n.new('ShaderNodeBump'); noise.inputs['Scale'].default_value = 1.6; noise.inputs['Detail'].default_value = 3
        bump.inputs['Strength'].default_value = grain; bump.inputs['Distance'].default_value = .0001; link(where.outputs['Object'], noise.inputs['Vector']); link(noise.outputs['Fac'], bump.inputs['Height']); link(bump.outputs['Normal'], s.inputs['Normal'])
    if picture:
        image = n.new('ShaderNodeTexImage'); image.image = bpy.data.images.load(str(HERE / 'art' / picture)); link(image.outputs['Color'], s.inputs['Base Color'])
        if glow: link(image.outputs['Color'], s.inputs['Emission Color'])
    return m


CREAM = paint('front', (.83, .77, .62), .42, grain=.25); TEAL = paint('foot', (.012, .115, .098), .5, grain=.3); DARK = paint('dark', (.012, .012, .014), .5); RUBBER = paint('rubber', (.015, .015, .016), .85)
SUN = paint('sign', (.8, .33, .004), .4, glow=.05 if VIEW == 'page' else .12); RED = paint('letters', (.3, .008, .005), .5); BRASS = paint('brass', (.72, .45, .13), .22, 1); STEEL = paint('steel', (.6, .6, .6), .3, 1); PALE = paint('pale plastic', (.8, .78, .72), .5)
BLACK = paint('glass', (.004, .004, .005), .05, coat=VIEW != 'page'); BLACK.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = .06 if VIEW == 'page' else .5; SHOWN = paint('picture', (1, 1, 1), .2, glow=1.0, picture='screen.png'); BLUE = paint('board', (.01, .06, .27), .35, coat=.4); GREEN = paint('green board', (.01, .16, .06), .35, coat=.4); CRIMSON = paint('red board', (.33, .015, .012), .35, coat=.4); VIOLET = paint('ear board', (.1, .02, .22), .35, coat=.4)
GOLD = paint('gold', (.85, .6, .2), .3, 1); PAPER = paint('paper', (.86, .85, .8), .8); BILL = paint('bill', (1, 1, 1), .75, picture='bill.png'); BATTERY = paint('cell', (.02, .3, .32), .4); LED = paint('light', (1, .62, .12), .3, glow=9 if VIEW == 'page' else 1.6); ON = paint('on', (.1, 1, .35), .3, glow=6)
WIRE = {k: paint(f'wire {k}', c, .4) for k, c in {'plus': (.75, .02, .01), 'minus': (.01, .01, .012), 'sound': (.95, .5, .02), 'ears': (.03, .2, .8), 'data': (.02, .5, .12), 'light': (.8, .7, .03), 'hand': (.42, .06, .55), 'flat': (.8, .78, .7)}.items()}


# ---------- shapes ----------
def body(name, mesh, mat, to, at=(0, 0, 0), turn=(0, 0, 0)):
    if not isinstance(mesh, bpy.types.Mesh): bm = mesh; bmesh.ops.recalc_face_normals(bm, faces=bm.faces); mesh = bpy.data.meshes.new(name); bm.to_mesh(mesh); bm.free()
    ob = bpy.data.objects.new(name, mesh); scene.collection.objects.link(ob); ob.parent = to; ob.location, ob.rotation_euler = at, turn; mesh.materials.append(mat); part[name] = ob; return ob


def extrude(points, a, b, axis):
    """A flat outline, pushed from a to b along 'x' or 'y'."""
    bm = bmesh.new(); put = (lambda p, s: (s, p[0], p[1])) if axis == 'x' else (lambda p, s: (p[0], s, p[1]))
    low, high = ([bm.verts.new(put(p, s)) for p in points] for s in (a, b)); bm.faces.new(low); bm.faces.new(high[::-1])
    for i in range(len(points)): j = (i + 1) % len(points); bm.faces.new((low[i], low[j], high[j], high[i]))
    return bm


def round_corners(w, h, r, z=0, x=0, steps=9):
    """The outline of a plate: w wide, standing on z."""
    r = min(r, w / 2 - .01, h / 2 - .01); out = []
    for cx, cz, start in ((w / 2 - r, h - r, 0), (r - w / 2, h - r, 90), (r - w / 2, r, 180), (w / 2 - r, r, 270)):
        out += [(x + cx + r * cos(radians(start + 90 * i / steps)), z + cz + r * sin(radians(start + 90 * i / steps))) for i in range(steps + 1)]
    return out


def sheet(name, w, h, y0, y1, r, mat, to, z=0, x=0): return body(name, extrude(round_corners(w, h, r, z, x), y0, y1, 'y'), mat, to)
def brick(name, x, y, z, mat, to): return body(name, extrude([(x[0], z[0]), (x[1], z[0]), (x[1], z[1]), (x[0], z[1])], y[0], y[1], 'y'), mat, to)


def rod(name, radius, a, b, mat, to, sides=40, inner=0):
    """A round bar from point a to point b; with `inner` it is a tube."""
    a, b = Vector(a), Vector(b); bm = bmesh.new(); turn = (b - a).to_track_quat('Z', 'Y').to_matrix(); long = (b - a).length
    ring = lambda r, z: [bm.verts.new(a + turn @ Vector((r * cos(2 * pi * i / sides), r * sin(2 * pi * i / sides), z))) for i in range(sides)]
    o0, o1 = ring(radius, 0), ring(radius, long); i0, i1 = (ring(inner, 0), ring(inner, long)) if inner else (None, None)
    for i in range(sides):
        j = (i + 1) % sides; bm.faces.new((o0[i], o0[j], o1[j], o1[i]))
        if inner: bm.faces.new((i0[j], i0[i], i1[i], i1[j])); bm.faces.new((o0[j], o0[i], i0[i], i0[j])); bm.faces.new((o1[i], o1[j], i1[j], i1[i]))
    if not inner: bm.faces.new(o0[::-1]); bm.faces.new(o1)
    ob = body(name, bm, mat, to); smooth(ob); return ob


def cone(name, r0, r1, a, b, to=None):
    """The room for the head of a screw."""
    a, b = Vector(a), Vector(b); bm = bmesh.new(); turn = (b - a).to_track_quat('Z', 'Y').to_matrix(); rings = [[bm.verts.new(p + turn @ Vector((r * cos(2 * pi * i / 24), r * sin(2 * pi * i / 24), 0))) for i in range(24)] for p, r in ((a, r0), (b, r1))]
    for i in range(24): j = (i + 1) % 24; bm.faces.new((rings[0][i], rings[0][j], rings[1][j], rings[1][i]))
    bm.faces.new(rings[0][::-1]); bm.faces.new(rings[1]); return body(name, bm, DARK, to or plate)


def smooth(ob, limit=32):
    for p in ob.data.polygons: p.use_smooth = True
    if not any(m.type == 'EDGE_SPLIT' for m in ob.modifiers): m = ob.modifiers.new('sharp', 'EDGE_SPLIT'); m.split_angle = radians(limit)


def bake(ob):
    bpy.context.view_layer.update(); mesh = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get())); ob.modifiers.clear(); ob.data = mesh; return ob


def soft(ob, r, steps=4, limit=38):
    m = ob.modifiers.new('soft', 'BEVEL'); m.width, m.segments, m.limit_method, m.angle_limit, m.use_clamp_overlap = r, steps, 'ANGLE', radians(limit), True; return bake(ob)


def join(ob, how, *tools):
    for t in tools: m = ob.modifiers.new('join', 'BOOLEAN'); m.operation, m.solver, m.object = how, 'EXACT', t
    bake(ob)
    for t in tools: part.pop(t.name, None); bpy.data.objects.remove(t)
    return ob


def minus(ob, *tools): return join(ob, 'DIFFERENCE', *tools)


def inset(points, d):
    """The same outline, d further in."""
    n, lines = len(points), []
    for i in range(n):
        (ax, ay), (bx, by) = points[i], points[(i + 1) % n]; l = hypot(bx - ax, by - ay); nx, ny = -(by - ay) / l, (bx - ax) / l; lines.append(((ax + nx * d, ay + ny * d), (bx - ax, by - ay)))
    out = []
    for i in range(n):
        ((px, py), (dx, dy)), ((qx, qy), (ex, ey)) = lines[i - 1], lines[i]; c = dx * ey - dy * ex
        out.append((qx, qy) if abs(c) < 1e-6 else (px + dx * ((qx - px) * ey - (qy - py) * ex) / c, py + dy * ((qx - px) * ey - (qy - py) * ex) / c))
    return out


# ---------- the case ----------
def in_foot(x, y, z):
    """A point of the plate, seen from the foot."""
    return (x, START[1] + y * cos(LEAN) + z * sin(LEAN), START[2] - y * sin(LEAN) + z * cos(LEAN))


def side():
    """The foot from the side (y, z), against the clock."""
    arc = lambda cy, cz, r, a, b, n: [(cy + r * cos(radians(a + (b - a) * i / n)), cz + r * sin(radians(a + (b - a) * i / n))) for i in range(n + 1)]
    _, y0, z0 = in_foot(0, T + .2, 0); y1 = y0 + (BACK - z0) * sin(LEAN) / cos(LEAN)
    return [(0, 0)] + arc(DEEP - 4, 4, 4, -90, 0, 5) + arc(DEEP - 24, BACK - 24, 24, 0, 90, 14) + [(y1, BACK), (y0, z0), (START[1], LIP)] + arc(4.5, LIP - 4.5, 4.5, 90, 180, 6)


def case(): plate_case(); foot_case()


def plate_case():
    front = soft(sheet('front', W, H, 0, T - 2.05, R, CREAM, plate), 1.9)
    slots = [sheet(f'slot{i}', 1.7, 10, -5, 5, .84, DARK, plate, 7, x) for i, x in enumerate(range(-12, 13, 4))]
    ears = [rod(f'hole{s}{i}', .7, (s * EAR + x, -3, 129 + z), (s * EAR + x, 6, 129 + z), DARK, plate, 14) for s in (-1, 1) for i, (x, z) in enumerate(((-2, 0), (0, 0), (2, 0), (-1, 1.8), (1, 1.8), (-1, -1.8), (1, -1.8)))]
    minus(front, sheet('room', W - 2 * WALL, H - 2 * WALL, WALL, 30, R - WALL, DARK, plate, WALL), sheet('bed', GLASS[0] + .5, GLASS[1] + .5, -3, 1.3, GLASS[3] + .2, DARK, plate, GLASS[4] - .25), brick('way', (-28.4, 28.4), (-3, 9), (26.6, 113.8), DARK, plate),
          sheet('window', SIGN[0], SIGN[1], -3, 9, 4, DARK, plate, SIGN[2]), rod('hand hole', 6.9, (KNOB[0], -3, KNOB[1]), (KNOB[0], 9, KNOB[1]), DARK, plate), sheet('mute hole', 7.4, 13.4, -3, 9, 3.6, DARK, plate, MUTE[1] - 6.7, MUTE[0]), rod('lamp hole', 1.65, (LAMP[0], -3, LAMP[1]), (LAMP[0], 9, LAMP[1]), DARK, plate, 20), *slots, *ears)
    join(front, 'UNION', *[rod(f'hold{i}', 3.1, (x, 1, z), (x, T - 2.1, z), CREAM, plate, 28) for i, (x, z) in enumerate(HOLD)]); minus(front, *[rod(f'thread{i}', 1.25, (x, 4, z), (x, T, z), DARK, plate, 16) for i, (x, z) in enumerate(HOLD)]); smooth(front)
    back = soft(sheet('back', W, H, T - 2, T, R, TEAL, plate), .8, 3)
    minus(back, brick('neck', (-22, 22), (T - 5, T + 3), (9, 28), DARK, plate), *[rod(f'way{i}', 1.65, (x, T - 5, z), (x, T + 3, z), DARK, plate, 20) for i, (x, z) in enumerate(HOLD)], *[cone(f'sink{i}', 1.65, 3.15, (x, T - 1.5, z), (x, T + .1, z)) for i, (x, z) in enumerate(HOLD)],
          *[rod(f'foot way{i}', 1.65, (x, T - 5, z), (x, T + 3, z), DARK, plate, 20) for i, (x, z) in enumerate(STAND)], *[cone(f'foot sink{i}', 3.2, 1.65, (x, T - 2.1, z), (x, T - .5, z)) for i, (x, z) in enumerate(STAND)]); smooth(back)


def foot_case():
    hull = side(); shell = soft(body('foot case', extrude(hull, -FOOT, FOOT, 'x'), TEAL, foot), 2.6, 4, 50)
    minus(shell, sheet('room for the plate', W + .4, H + .4, -.2, T + .2, R, DARK, plate, -.15), body('space', extrude(inset(hull, WALL), WALL - FOOT, FOOT - WALL, 'x'), DARK, foot), brick('mouth', (-30, 30), (-3, 7), (10.4, 12.8), DARK, foot), brick('floor', (3 - FOOT, FOOT - 3), (3, DEEP - 3), (-1, WALL + .1), DARK, foot),
          brick('neck 2', (-22, 22), (T - 6, T + 9), (9, 28), DARK, plate), sheet('socket', 9.4, 3.6, DEEP - 6, DEEP + 3, 1.7, DARK, foot, 8, -30.5))
    join(shell, 'UNION', *[rod(f'boss{i}', 3.4, (x, T + .7, z), (x, T + 6, z), TEAL, plate, 28) for i, (x, z) in enumerate(STAND)], *[rod(f'leg{i}', 3, (x, y, WALL + .2), (x, y, 11.4), TEAL, foot, 28) for i, (x, y) in enumerate(UNDER)])
    ribs = [((min(x, s * (FOOT - 1)), max(x, s * (FOOT - 1))), (y - 1, y + 1)) if abs(x) > 30 else ((x - 1, x + 1), (y, DEEP - 1)) for x, y in UNDER for s in [1 if x > 0 else -1]]
    join(shell, 'UNION', *[brick(f'rib{i}', x, y, (WALL + .2, 10), TEAL, foot) for i, (x, y) in enumerate(ribs)])
    minus(shell, brick('room for the printer', (-35.7, 35.7), (4.2, 38), (1, 18.4), DARK, foot), *[rod(f'insert{i}', 2, (x, T - 1, z), (x, T + 5.4, z), DARK, plate, 20) for i, (x, z) in enumerate(STAND)], *[rod(f'leg way{i}', 1.25, (x, y, 0), (x, y, 10), DARK, foot, 16) for i, (x, y) in enumerate(UNDER)])
    lid = bpy.data.objects.new('lid', shell.data.copy()); scene.collection.objects.link(lid); lid.parent = foot; part['lid'] = lid
    minus(shell, brick('lid room', (-60, 60), (54, 120), (15, 80), DARK, foot)); join(lid, 'INTERSECT', brick('lid cut', (-60, 60), (54.25, 120), (15.25, 80), DARK, foot))
    ring = lambda name, d: body(name, extrude(inset(hull, WALL + d), WALL + d - FOOT, FOOT - WALL - d, 'x'), TEAL, foot) # a lip inside the lid: it holds, and no light gets through
    lip = join(ring('lip', .15), 'INTERSECT', brick('lip cut', (-60, 60), (51.4, 57), (17, 80), DARK, foot)); minus(lip, ring('lip room', 1.35)); join(lid, 'UNION', lip); smooth(shell); smooth(lid)
    floor = brick('floor plate', (3.3 - FOOT, FOOT - 3.3), (3.3, DEEP - 3.3), (0, WALL), DARK, foot); soft(floor, .5, 2); minus(floor, *[rod(f'floor way{i}', 1.65, (x, y, -1), (x, y, 4), DARK, foot, 20) for i, (x, y) in enumerate(UNDER)], *[cone(f'floor sink{i}', 3.2, 1.65, (x, y, -.1), (x, y, 1.5), foot) for i, (x, y) in enumerate(UNDER)])
    for i, (x, y) in enumerate(((-29, 11), (29, 11), (-29, 86), (29, 86))): soft(rod(f'pad{i}', 6, (x, y, -1.8), (x, y, 0), RUBBER, foot), .6, 2)
    steel = sheet('tear', 60, 3, -1.1, -.3, .3, STEEL, foot, 13.2)


def sign():
    sheet('sign', SIGN[0] - .5, SIGN[1] - .5, .5, 2.6, 3.8, SUN, plate, SIGN[2] + .25)
    word = json.loads((HERE / 'art' / 'word.json').read_text()); high, bm = 10.6, bmesh.new(); curve = bpy.data.curves.new('word', 'CURVE'); curve.dimensions, curve.fill_mode, curve.extrude = '2D', 'BOTH', .55
    for o in word['outlines']:
        s = curve.splines.new('POLY'); s.points.add(len(o['points']) - 1); s.use_cyclic_u = True
        for p, (x, z) in zip(s.points, o['points']): p.co = (x * high, z * high, 0, 1)
    ob = bpy.data.objects.new('word', curve); scene.collection.objects.link(ob); ob.parent = plate; ob.location, ob.rotation_euler = (0, .2, SIGN[2] + SIGN[1] / 2), (pi / 2, 0, 0); curve.materials.append(RED); part['word'] = ob; bm.free()


# ---------- what is inside ----------
def board():
    """Screen, computer, sound and charging on one plate: Waveshare ESP32-S3-Touch-LCD-3.5, standing on its USB socket."""
    w, h, t, r, z = GLASS; soft(sheet('glass', w, h, 0, t, r, BLACK, plate, z), .25, 2)
    bm = bmesh.new(); x, z0, z1 = LIT[0] / 2, LIT[2], LIT[2] + LIT[1]; vs = [bm.verts.new(p) for p in ((-x, -.06, z0), (x, -.06, z0), (x, -.06, z1), (-x, -.06, z1))]; f = bm.faces.new(vs); uv = bm.loops.layers.uv.new()
    for loop, at in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))): loop[uv].uv = at
    body('lit', bm, SHOWN, plate); part['lit'].data.materials[0] = SHOWN
    brick('panel', (-28, 28), (t, 4.4), (z + 3, z + h - 3), STEEL, plate); brick('board', (-27.5, 27.5), (5.9, 7.5), (30.6, 110.4), BLUE, plate)
    for i, (x, zz) in enumerate(((-24.25, 34.2), (24.25, 34.2), (-24.25, 106.2), (24.25, 106.2))): rod(f'post{i}', 2.3, (x, 7.5, zz), (x, 11.5, zz), GOLD, plate, 24, 1)
    brick('usb', (-4.5, 4.5), (7.5, 10.7), (29.8, 37.2), STEEL, plate); brick('header', (-26, -21), (7.5, 16 - 4.4), (46, 87), DARK, plate)
    for i in range(16):
        for j in (-24.8, -22.2): brick(f'pin{i}{j}', (j - .5, j + .5), (11.55, 11.68), (47 + i * 2.54, 48 + i * 2.54), GOLD, plate)
    for n, x, y, zz, mat in (('chip', (-6, 1.2), (7.5, 8.4), (91, 98), DARK), ('flash', (2.6, 7.9), (7.5, 9.2), (92, 97), DARK), ('card', (9, 23.5), (7.5, 9.4), (89, 103.5), STEEL), ('power chip', (11, 16), (7.5, 8.4), (41, 46), DARK), ('codec', (-10, -6.5), (7.5, 8.3), (39, 42.5), DARK),
                         ('flex 1', (2, 20), (7.5, 9.3), (52, 57), PALE), ('flex 2', (-13, 3), (7.5, 9.3), (80, 85), PALE), ('flex 3', (-13, -5), (7.5, 9.3), (55, 59), PALE), ('plug sound', (20.5, 26), (7.5, 11.4), (64, 71), PALE), ('plug cell', (-26, -20.5), (7.5, 11.4), (37, 43.5), PALE),
                         ('key 1', (24.5, 28.2), (7.5, 9.5), (44, 48.5), STEEL), ('key 2', (24.5, 28.2), (7.5, 9.5), (52, 56.5), STEEL), ('key 3', (24.5, 28.2), (7.5, 9.5), (58.5, 63), STEEL), ('coil', (15, 18.5), (7.5, 9.6), (47.5, 50.8), DARK)): brick(n, x, y, zz, mat, plate)


def dome(ob, at, y, r, high):
    """The flat end of a knob becomes a little round."""
    bm = bmesh.new(); bm.from_mesh(ob.data); tip = bm.verts.new((at[0], y - high, at[1])); rings = [[bm.verts.new((at[0] + r * s * cos(2 * pi * i / 48), y - high * (1 - s * s) + (.06 if s == 1 else -.01), at[1] + r * s * sin(2 * pi * i / 48))) for i in range(48)] for s in (.25, .5, .75, 1)]
    for i in range(48):
        j = (i + 1) % 48; bm.faces.new((tip, rings[0][j], rings[0][i]))
        for a, b in zip(rings, rings[1:]): bm.faces.new((a[i], a[j], b[j], b[i]))
    bm.faces.new(rings[-1]) # closed, so that it can be printed
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(ob.data); bm.free(); smooth(ob)


def insides(): in_the_plate(); in_the_foot()


def in_the_plate():
    soft(brick('speaker', (-20, 20), (3, 12), (2.6, 22.4), DARK, plate), 1.6, 3); rod('cone', 7.6, (0, 2.6, 12.4), (0, 3.05, 12.4), RUBBER, plate); rod('cap', 3, (0, 2.3, 12.4), (0, 2.9, 12.4), RUBBER, plate, 28)
    for s in (-1, 1): rod(f'ear{s}', 6.3, (s * EAR, 3.6, 129), (s * EAR, 5.2, 129), VIOLET, plate); brick(f'ear can{s}', (s * EAR - 2.4, s * EAR + 2.4), (2.5, 3.6), (127, 131), GOLD, plate)
    brick('strip', (-25, 25), (8.6, 9.4), (124, 134), PALE, plate)
    for i in range(5): brick(f'led{i}', (i * 10 - 22.5, i * 10 - 17.5), (7.1, 8.6), (126.5, 131.5), LED, plate)
    knob = soft(rod('knob', 6.4, (KNOB[0], -4.2, KNOB[1]), (KNOB[0], 3, KNOB[1]), BRASS, plate, 64), 1.1, 4); smooth(knob); dome(knob, KNOB, -4.2, 5.1, .9); smooth(join(knob, 'UNION', rod('rim', 7.9, (KNOB[0], WALL + .25, KNOB[1]), (KNOB[0], 3.45, KNOB[1]), BRASS, plate, 64))); rod('knob ring', 8, (KNOB[0], -.9, KNOB[1]), (KNOB[0], .3, KNOB[1]), BRASS, plate, 64, 6.7); brick('knob switch', (KNOB[0] - 6, KNOB[0] + 6), (4, 10), (KNOB[1] - 6, KNOB[1] + 6), DARK, plate)
    join(soft(sheet('mute', 8.8, 7.6, -2.4, -.15, 2.4, DARK, plate, MUTE[1] - .6, MUTE[0]), .7, 3), 'UNION', brick('mute stem', (MUTE[0] - 2.5, MUTE[0] + 2.5), (-1, 1.4), (MUTE[1] + .7, MUTE[1] + 5.7), DARK, plate)); brick('mute mark', (MUTE[0] - 3.9, MUTE[0] + 3.9), (2.25, 2.7), (MUTE[1], MUTE[1] + 7), paint('off', (.6, .03, .015), .5), plate); brick('mute mark on', (MUTE[0] - 3.9, MUTE[0] + 3.9), (2.25, 2.7), (MUTE[1] - 7, MUTE[1]), paint('listens', (.03, .38, .1), .5), plate); brick('mute switch', (MUTE[0] - 4.5, MUTE[0] + 4.5), (4, 11), (MUTE[1] - 7, MUTE[1] + 7), STEEL, plate)
    rod('lamp', 1.5, (LAMP[0], -.35, LAMP[1]), (LAMP[0], 4, LAMP[1]), ON, plate, 24)


def in_the_foot():
    y, z = CELL; rod('cell', 9.2, (-32.5, y, z), (31, y, z), BATTERY, foot, 64); rod('cell end', 9.0, (31, y, z), (32.4, y, z), STEEL, foot, 48); rod('cell tip', 3, (32.4, y, z), (33.6, y, z), STEEL, foot, 24)
    brick('head', (-28, 28), (13, 17), (3.2, 16.6), STEEL, foot); brick('head frame', (-34.8, -29.5), (4.8, 37.4), (2.5, 18), DARK, foot); brick('head gears', (29.5, 34.8), (4.8, 37.4), (2.5, 18), DARK, foot); brick('head floor', (-29.5, 29.5), (17, 37.4), (2.5, 5.9), DARK, foot)
    rod('roller', 4.3, (-28.6, 8.8, 7.6), (28.6, 8.8, 7.6), RUBBER, foot); rod('motor', 5.4, (12, 29, 11.9), (28.6, 29, 11.9), STEEL, foot)
    for i, (y, z, r) in enumerate(((9, 8, 5), (17.5, 9.4, 3.6), (25.4, 11, 4.2))): rod(f'gear{i}', r, (34.8, y, z), (36.2, y, z), PALE, foot, 22)
    y, z = ROLL; rod('roll', 20, (-28.7, y, z), (28.7, y, z), PAPER, foot, 96, 6)
    brick('driver', (33.6, 35), (54, 94), (5, 31), GREEN, foot)
    for n, y, z, mat in (('driver chip', (62, 69), (14, 21), DARK), ('driver plug 1', (55, 59), (9, 19), PALE), ('driver plug 2', (78, 88), (24, 28.5), PALE), ('driver plug 3', (76, 84), (7, 11.5), PALE)): brick(n, (31, 33.6), y, z, mat, foot)
    brick('power', (-36, -34.6), (62, 94), (4.4, 26), CRIMSON, foot); brick('power usb', (-34.6, -26.4), (87.4, 94.7), (8.2, 11.4), STEEL, foot); brick('fuse', (-34.6, -32.4), (76, 82), (6, 10), GOLD, foot); rod('store', 3.9, (-24, 46.5, 6.8), (-7, 46.5, 6.8), DARK, foot, 32); brick('power plug', (-34.6, -31), (64, 70), (20, 25), PALE, foot)


def ribbon(name, path, wide, mat, to):
    """Paper along a path of (y, z). A bill comes out foot first, so that it can be read while it hangs."""
    bm = bmesh.new(); uv = bm.loops.layers.uv.new(); long = [0]
    for a, b in zip(path, path[1:]): long.append(long[-1] + hypot(b[0] - a[0], b[1] - a[1]))
    rows = [[bm.verts.new((s * wide / 2, y, z)) for s in (-1, 1)] for y, z in path]
    for i in range(len(rows) - 1):
        f = bm.faces.new((rows[i][0], rows[i][1], rows[i + 1][1], rows[i + 1][0]))
        for loop, (u, k) in zip(f.loops, ((0, i), (1, i), (1, i + 1), (0, i + 1))): loop[uv].uv = (u, .012 + (long[-1] - long[k]) / (wide * 427 / 384))
    ob = body(name, bm, mat, to); [setattr(p, 'use_smooth', True) for p in ob.data.polygons]; return ob


def curve(points, n=14):
    """A smooth line through the points."""
    p = [Vector(q) for q in points]; p = [2 * p[0] - p[1]] + p + [2 * p[-1] - p[-2]]; out = []
    for i in range(1, len(p) - 2):
        a, b, c, d = p[i - 1:i + 3]
        for k in range(n): t = k / n; out.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return out + [p[-2]]


def paper():
    ribbon('way of the paper', [(y, z) for y, z, _ in curve([(61, 11.6, 0), (48, 11.8, 0), (30, 12.4, 0), (12, 12.1, 0), (0, 11.6, 0)])], 57.4, PAPER, foot)


def bill(points): ribbon('bill', [(y, z) for y, z, _ in curve([(*p, 0) for p in points], 10)], 57.4, BILL, foot)


ON_TABLE = [(-.5, 11.6), (-9, 10.4), (-22, 5), (-34, .4), (-46, -1.2), (-55, .6), (-61, 5)]
OVER_EDGE = [(-.5, 11.6), (-8, 10.6), (-18, 5.6), (-24, .6), (-29.6, -6), (-30.6, -20), (-29.4, -42), (-28, -58)] # the counter ends at -26


def wire(name, kind, points, thick=.75, to=None):
    c = bpy.data.curves.new(name, 'CURVE'); c.dimensions, c.bevel_depth, c.bevel_resolution, c.use_fill_caps = '3D', thick, 3, True; s = c.splines.new('POLY'); way = curve(points, 10); s.points.add(len(way) - 1)
    for p, q in zip(s.points, way): p.co = (*q, 1)
    ob = bpy.data.objects.new(name, c); scene.collection.objects.link(ob); ob.parent = to or foot; c.materials.append(WIRE[kind]); part[name] = ob; return ob


def screws():
    for i, (x, z) in enumerate(HOLD): rod(f'screw{i}', 2.5, (x, T - .7, z), (x, T + .02, z), STEEL, plate, 28); rod(f'screw slot{i}', .95, (x, T - .02, z), (x, T + .06, z), DARK, plate, 6)


def wires():
    P = in_foot
    for i, (k, d) in enumerate((('plus', 0), ('minus', 1.8))): wire(f'to cell {k}', k, [P(-23.2 - d * .8, 11, 38), P(-24 - d, 15, 33), (-29 - d * .6, 38, 40 + d), (-33.4, 42 + d * 3, 34 + d)])
    for i, (k, d) in enumerate((('sound', 0), ('minus', 1.8))): wire(f'to speaker {k}', k, [P(23, 11, 66 + d), P(28 + d, 12.4, 58), P(30 + d, 12.4, 34), P(24, 12.4, 25 - d), P(18.5, 11, 18 - d)])
    for s in (-1, 1):
        for i, k in enumerate(('plus', 'minus', 'ears', 'data', 'light')): d = i * 1.5; wire(f'to ear {s}{k}', k, [P(-23.5, 11.4, 50 + d * 1.7), P(-30 - d * .45, 12, 58 + d), P(-34 + d * .6, 12, 100), P(s * 8 + d, 11.4 + d * .1, 117.5 + d * .35), P(s * (EAR - 4) + d - 3, 8, 122 + abs(d - 3) * .3), P(s * EAR + d - 3, 5.4, 126)] if s > 0 else [P(-23.5, 11.4, 50 + d * 1.7), P(-30 - d * .45, 12, 58 + d), P(-35 + d * .5, 12, 104), P(-EAR + d - 3, 8, 119), P(-EAR + d - 3, 5.4, 126)], .55)
    for i, k in enumerate(('plus', 'minus', 'light')): d = i * 1.7; wire(f'to lights {k}', k, [P(-23.5, 11.4, 66 + d * 1.6), P(-31.5 + d * .3, 13, 74 + d), P(-29 + d, 13, 112), P(-20 + d, 10.6, 124)], .6)
    for i, k in enumerate(('hand', 'minus')): d = i * 1.8; wire(f'to knob {k}', k, [P(-23.5, 11.4, 76 + d), P(-16, 14, 60), P(6, 14.2, 30 + d), P(KNOB[0] - 4 + d, 12.4, 20), P(KNOB[0] - 2 + d * 1.6, 10, 13)], .6)
    for i, k in enumerate(('hand', 'plus')): d = i * 1.8; wire(f'to mute {k}', k, [P(-23.5, 11.4, 81 + d), P(-32 - d * .4, 14, 70), P(-34 + d * .3, 14, 30), P(MUTE[0] - 1 + d, 11, 14)], .6)
    for i, k in enumerate(('data', 'hand', 'minus')): d = i * 1.8; wire(f'to printer {k}', k, [P(-23.5, 11.4, 56 + d * 1.5), P(-12, 15, 44), P(12 + d, 19, 24), (26 + d * .7, 48 + d * .3, 44.5), (31.6, 54 + d, 38), (31.6, 55.2 + d * .6, 19)], .6)
    for i, k in enumerate(('plus', 'minus')): d = i * 2.4; wire(f'power to printer {k}', k, [(-32, 66 + d, 24), (-31.5, 55 + d * .4, 24 - d), (-24, 51.2, 7 + d * .5), (10, 50.6, 5.6 + d * .4), (28, 52, 6 + d), (31.4, 74, 7 + d * .3), (31.6, 78 + d, 8.4)], 1.05)
    for i, k in enumerate(('plus', 'minus')): d = i * 1.9; wire(f'power to board {k}', k, [(-32, 64.8 + d, 23), (-33.4, 57 + d, 33), (-33, 48, 45.6 - d * .3), P(-24 + d, 18.5, 30), P(-23.6 + d * .4, 11.4, 47 - d * .3)], .85)
    wire('flat cable', 'flat', [(31.4, 82, 26), (30.6, 70, 40), (29, 56, 30), (26, 40, 21.5), (14, 34, 19.4)], 1.2)


# ---------- light, place and camera ----------
def lamp(name, kind, power, at, to, size=1., color=(1, 1, 1)):
    l = bpy.data.lights.new(name, kind); l.energy, l.color = power, color
    if kind == 'AREA': l.size = size
    ob = bpy.data.objects.new(name, l); scene.collection.objects.link(ob); ob.location = at; ob.rotation_euler = (Vector(to) - Vector(at)).to_track_quat('-Z', 'Y').to_euler(); return ob


def eye(at, to, lens):
    c = bpy.data.objects.new('eye', bpy.data.cameras.new('eye')); scene.collection.objects.link(c); scene.camera = c; c.location = [v * .001 for v in at]; c.rotation_euler = (Vector(to) - Vector(at)).to_track_quat('-Z', 'Y').to_euler(); c.data.lens, c.data.clip_start = lens, .01; return c


K = .27                                      # the wall is made smaller than it would be, so that the window fits into the picture


def place():
    """The counter of the web page: a lime-washed wall, red oxide, and the morning light through a barred window. Metres."""
    def painted(name, color, rough, bump, scale, spots):
        m = bpy.data.materials.new(name); m.use_nodes = True; n, link = m.node_tree.nodes, m.node_tree.links.new; s = n['Principled BSDF']; s.inputs['Roughness'].default_value = rough
        where, big, small, ramp, lift = (n.new(f'ShaderNode{t}') for t in ('TexCoord', 'TexNoise', 'TexNoise', 'ValToRGB', 'Bump')); big.inputs['Scale'].default_value, big.inputs['Detail'].default_value = scale / K, 8; small.inputs['Scale'].default_value, small.inputs['Detail'].default_value = scale * 14 / K, 6
        a, b = ramp.color_ramp.elements; a.position, b.position = .32, .72; a.color = (*[c * (1 - spots) for c in color], 1); b.color = (*[min(1, c * (1 + spots)) for c in color], 1); lift.inputs['Strength'].default_value = bump; lift.inputs['Distance'].default_value = .0016
        for t in (big, small): link(where.outputs['Object'], t.inputs['Vector'])
        link(big.outputs['Fac'], ramp.inputs['Fac']); link(ramp.outputs['Color'], s.inputs['Base Color']); link(small.outputs['Fac'], lift.inputs['Height']); link(lift.outputs['Normal'], s.inputs['Normal']); return m
    def flat(name, corners, mat): bm = bmesh.new(); bm.faces.new([bm.verts.new(c) for c in corners]); return body(name, bm, mat, None)
    wall = .135; flat('wall', [(-2, wall, -.2), (2, wall, -.2), (2, wall, 2), (-2, wall, 2)], painted('lime wash', (.075, .3, .255), .92, .35, 5, .3)); red = painted('red oxide', (.4, .06, .03), .42, .12, 5.5, .34)
    r = .006; edge = [(wall, 0), (-.026 + r, 0)] + [(-.026 + r - r * sin(radians(a)), -r + r * cos(radians(a))) for a in range(10, 91, 10)] + [(-.026, -.03), (-.022, -.033)]; rows = []; bm = bmesh.new()
    for y, z in edge: rows.append([bm.verts.new((s * 2, y, z - .0018)) for s in (-1, 1)])
    for a, b in zip(rows, rows[1:]): bm.faces.new((a[0], a[1], b[1], b[0]))
    top = body('counter', bm, red, None); [setattr(p, 'use_smooth', True) for p in top.data.polygons]; flat('panel below', [(-2, -.018, -.034), (2, -.018, -.034), (2, -.018, -1), (-2, -.018, -1)], painted('panel', (.05, .2, .17), .85, .3, 6, .3))
    bars = paint('bars', (.02, .02, .02), 1); left, right, low, high, far = .17 - 3.95 * K, .17 - 2.75 * K, 2.5 * K, 3.72 * K, wall - 3.9 * K
    def bar(x0, x1, z0, z1): flat('bar', [(x0, far, z0), (x1, far, z0), (x1, far, z1), (x0, far, z1)], bars).visible_camera = False
    for b in ((-3, left, -1, 3), (right, 3, -1, 3), (left, right, high, 3), (left, right, -1, low)): bar(*b)
    for i in range(1, 6): x = left + (right - left) * i / 6; bar(x - .034 * K, x + .034 * K, low, high)
    for i in range(1, 3): z = low + (high - low) * i / 3; bar(left, right, z - .03 * K, z + .03 * K)
    sun = lamp('sun', 'SUN', 2.7, (0, 0, 1), (0, 0, 0), color=(1, .88, .7)); sun.data.angle = radians(.6); sun.rotation_euler = (radians(66), 0, radians(-37))
    lamp('sky', 'AREA', 75 * K * K, (1.5 * K, -2.2 * K, 3 * K), (.9 * K, 0, 0), 4 * K, (.8, .92, 1)); room((.5, .62, .66), .75)


def room(color, power): world = bpy.data.worlds.new('room'); scene.world = world; world.use_nodes = True; b = world.node_tree.nodes['Background']; b.inputs[0].default_value = (*color, 1); b.inputs[1].default_value = power


def straight(x0, x1, y0, y1):
    """A camera without perspective that looks at the plate at a right angle. Its picture shows x0…x1 and y0…y1, in millimetres of the plate."""
    c = eye((0, 0, 0), (0, 1, 0), 50); up, ahead = Vector((0, sin(LEAN), cos(LEAN))), Vector((0, cos(LEAN), -sin(LEAN))); at = Vector(((x0 + x1) / 2, 0, 0)) + up * ((y0 + y1) / 2) - ahead * 1500
    c.location = at * .001; c.rotation_euler = ahead.to_track_quat('-Z', 'Y').to_euler(); c.data.type = 'ORTHO'; c.data.ortho_scale = max(x1 - x0, y1 - y0) * .001
    return lambda p: (p[0] - x0, y1 - (p[1] * sin(LEAN) + p[2] * cos(LEAN)))


def page(folder, width):
    """The layers of the web page. `place`: the counter, with the shadow of a box that is not there. `page`: the box with its ear off, the same while it hears and while it speaks, and where things are."""
    folder = Path(folder); folder.mkdir(parents=True, exist_ok=True); place(); own = [o for o in scene.objects if o.type in ('MESH', 'CURVE') and o.parent]; around = [o for o in scene.objects if o.type == 'MESH' and not o.parent]; part['lit'].hide_render = True
    if VIEW == 'place':
        for o in own: o.visible_camera = False
        straight(-460, 300, -150, 262); scene.view_settings.exposure = .5; render(folder / 'place.png', width, width * 412 / 760, 96); return
    for o in around: o.visible_camera, o.hide_render = False, not o.name.startswith(('wall', 'counter')) # their colours still shine on the box
    for o in list(scene.objects):
        if o.type == 'LIGHT': bpy.data.objects.remove(o)
    lamp('window', 'AREA', 4.6, (-.5, -.5, .62), (0, .02, .07), .3, (1, .94, .85)); lamp('door', 'AREA', 1.5, (.62, -.5, .3), (0, .02, .07), .4, (.85, .94, 1)); lamp('shine', 'AREA', 1.1, (-.16, -1.05, .72), (.03, 0, .03), .34, (1, .95, .85)); lamp('soft', 'AREA', 1.1, (.04, -1.15, .5), (0, .02, .08), .95, (1, .96, .9)); room((.75, .76, .72), .34)
    x0, x1, y0, y1 = -62, 62, -16, 172; to = straight(x0, x1, y0, y1); high = width * (y1 - y0) / (x1 - x0); scene.view_settings.exposure = -.06
    (glow, light), slide = (m.node_tree.nodes['Principled BSDF'].inputs for m in (SUN, ON)), part['mute']; bright = light['Emission Strength'].default_value
    light['Emission Strength'].default_value = 0; light['Base Color'].default_value = (.01, .07, .025, 1); slide.location.z -= 6.4; render(folder / 'box.png', width, high, 192, True)
    light['Emission Strength'].default_value = bright; slide.location.z += 6.4; glow['Emission Color'].default_value = (1, .47, .01, 1); glow['Emission Strength'].default_value = .62; render(folder / 'lit.png', width, high, 192, True)
    glow['Emission Color'].default_value = (1, .12, .01, 1); glow['Base Color'].default_value = (.7, .1, .01, 1); glow['Emission Strength'].default_value = .5; render(folder / 'talk.png', width, high, 192, True)
    s = width / (x1 - x0); P = in_foot
    def spot(a, b): (l, t), (r, d) = to(P(a[0], 0, b[1])), to(P(b[0], 0, a[1])); return {'x': round(l * s, 1), 'y': round(t * s, 1), 'w': round((r - l) * s, 1), 'h': round((d - t) * s, 1)}
    ring = lambda at, r: spot((at[0] - r, at[1] - r), (at[0] + r, at[1] + r)); x, y = to((-28.7, 0, 11.6))
    where = {'width': width, 'height': round(high), 'tall': y1 - y0, 'foot': round(-y0 * s, 1), 'plate': spot((-W / 2, 0), (W / 2, H)), 'sign': spot((-W / 2, 117), (W / 2, H)), 'switch': spot((MUTE[0] - 5.5, MUTE[1] - 8), (MUTE[0] + 5.5, LAMP[1] + 3)),
             'screen': spot((-LIT[0] / 2, LIT[2]), (LIT[0] / 2, LIT[2] + LIT[1])), 'slot': {'x': round(x * s, 1), 'y': round(y * s, 1), 'w': round(57.4 * s, 1), 'h': 0}, 'knob': ring(KNOB, 8), 'led': ring(LAMP, 1.6), 'mute': spot((MUTE[0] - 7, MUTE[1] - 9), (MUTE[0] + 7, MUTE[1] + 9))}
    (folder / 'box.json').write_text(json.dumps(where, indent=1))


def studio(back=(.62, .52, .36), turn=0, low=-1.8):
    """A plain round background."""
    bm = bmesh.new(); arc = [(-900, 0), (300, 0)] + [(300 + 260 * sin(radians(a)), 260 - 260 * cos(radians(a))) for a in range(8, 91, 8)] + [(560, 1600)]; rows = [[bm.verts.new((s * 1800, y, z + low)) for s in (-1, 1)] for y, z in arc]
    for a, b in zip(rows, rows[1:]): bm.faces.new((a[0], a[1], b[1], b[0]))
    ob = body('ground', bm, paint('ground', back, .8), foot); ob.rotation_euler = (0, 0, radians(turn)); [setattr(p, 'use_smooth', True) for p in ob.data.polygons]
    lamp('key', 'AREA', 5.2, (-.42, -.5, .62), (0, .03, .07), .4, (1, .95, .88)); lamp('fill', 'AREA', 1.9, (.6, -.35, .35), (0, .03, .07), .5, (.85, .93, 1)); lamp('rim', 'AREA', 3.4, (.25, .55, .5), (0, .05, .08), .3)
    room((.8, .82, .85), .35); scene.view_settings.exposure = -.42


def render(out, width, high, samples=128, clear=False):
    r = scene.render; r.engine = 'CYCLES'; c = scene.cycles; c.samples, c.use_denoising, c.max_bounces = samples, True, 8; scene.view_settings.view_transform, scene.view_settings.look = ('AgX', 'AgX - Medium High Contrast') if VIEW == 'place' else ('Standard', 'None'); r.film_transparent = clear
    try: cards = bpy.context.preferences.addons['cycles'].preferences; cards.compute_device_type = 'OPTIX'; cards.get_devices(); [setattr(d, 'use', True) for d in cards.devices]; c.device = 'GPU'
    except Exception as e: print('on the processor:', e)
    r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA' if clear else 'RGB'; r.resolution_x, r.resolution_y, r.filepath = int(width), int(high), str(out); bpy.ops.render.render(write_still=True); print('done', out)


def points(places, out, width, high):
    """Where points of the box are in the picture, for the lines of the measures."""
    from bpy_extras.object_utils import world_to_camera_view as seen
    bpy.context.view_layer.update(); at = {k: seen(scene, scene.camera, Vector(p) * .001) for k, p in places.items()}; Path(str(out).replace('.png', '.json')).write_text(json.dumps({k: [round(p.x * width), round((1 - p.y) * high)] for k, p in at.items()}, indent=1))


def marks(names, out, width, high):
    """Where the parts are in the picture, for the lines of the labels."""
    from bpy_extras.object_utils import world_to_camera_view as seen
    bpy.context.view_layer.update(); at = {}
    for name in names:
        ob = part[name]; middle = sum((ob.matrix_world @ Vector(c) for c in ob.bound_box), Vector()) / 8; p = seen(scene, scene.camera, middle); at[name] = [round(p.x * width), round((1 - p.y) * high)]
    Path(str(out).replace('.png', '.json')).write_text(json.dumps(at, indent=1))


APART = [ # what moves together, and where to: on the plate (x, y, z of the plate) or in the foot
    (('sign', 'word'), (0, -190, 0)), (('knob', 'knob ring', 'mute', 'mute mark'), (0, -190, 0)), (('front',), (0, -150, 0)), (('glass', 'lit', 'panel', 'board', 'post', 'usb', 'header', 'pin', 'chip', 'flash', 'card', 'power chip', 'codec', 'flex', 'plug', 'key', 'coil'), (0, -72, 0)),
    (('speaker', 'cone', 'cap', 'ear', 'strip', 'led', 'knob switch', 'mute switch', 'lamp'), (0, -34, 0)), (('back', 'screw'), (0, 14, 0)),
    (('head', 'roller', 'motor', 'gear'), (0, -112, 0)), (('tear',), (0, -60, 0)), (('foot case',), (0, 0, 0)), (('floor plate', 'pad'), (0, 0, -46)), (('cell',), (0, 62, 0)), (('roll',), (0, 92, 0)), (('lid',), (0, 176, 0)), (('store',), (-92, 14, 0)), (('driver',), (34, -196, 0)), (('power', 'power usb', 'fuse', 'power plug'), (-62, 40, 0))]


def apart():
    for name, ob in part.items():
        fits = [(len(key), move) for keys, move in APART for key in keys if name.startswith(key)]
        if fits: ob.location = Vector(ob.location) + Vector(max(fits, key=lambda f: f[0])[1])
    part['way of the paper'].hide_render = True; plate.location = Vector(START) + Vector((0, 0, 74))


def together(folder, w, frames, some=''):
    """The parts come together, a film in single pictures. frames: how many; some: '0:60' draws only these."""
    folder = Path(folder); folder.mkdir(parents=True, exist_ok=True); home = {n: ob.location.copy() for n, ob in part.items()}; far = {}
    for n in part: fits = [(len(key), move) for keys, move in APART for key in keys if n.startswith(key)]; far[n] = Vector(max(fits, key=lambda f: f[0])[1]) if fits else Vector()
    part['way of the paper'].hide_render = True; studio((.86, .78, .62), -52, -52); c = eye((-900, -640, 470), (-6, -10, 88), 80); a, b = Vector((-900, -640, 470)), Vector((-520, -760, 300)); la, lb = Vector((-6, -10, 112)), Vector((0, 20, 76)); step = lambda x: (lambda q: q * q * q * (q * (6 * q - 15) + 10))(max(0, min(1, x)))
    order = sorted({round(v.length) for v in far.values()}, reverse=True)
    scene.render.use_persistent_data = True; a0, b0 = (int(x) for x in some.split(':')) if ':' in some else (0, frames)
    for f in range(a0, b0):
        t = f / (frames - 1)
        for n in home: late = .28 * order.index(round(far[n].length)) / len(order); part[n].location = home[n] + far[n] * (1 - step((t - .06 - late) / .62))
        plate.location = Vector(START) + Vector((0, 0, 74 * (1 - step((t - .3) / .62)))); k = step(t); at, to = a.lerp(b, k), la.lerp(lb, k); c.location = at * .001; c.rotation_euler = (to - at).to_track_quat('-Z', 'Y').to_euler(); c.data.lens = 58 + 36 * k
        render(folder / f'{f:04d}.png', w, w * 9 / 16, 40)


def build(): case(); sign(); board(); insides(); paper(); screws()


PRINTED = ('front', 'back', 'foot case', 'lid', 'floor plate', 'sign', 'knob', 'mute')
TOUCH = {('sign', 'word'), ('knob', 'knob switch'), ('knob', 'knob ring'), ('mute', 'mute switch'), ('mute', 'mute mark'), ('front', 'knob ring'), ('front', 'mute mark'), ('back', 'screw'), ('front', 'screw'), ('sign', 'strip'), ('head', 'roller'), ('head', 'motor'), ('head', 'gear'), ('gear', 'gear'), ('floor plate', 'pad'), ('speaker', 'cone'), ('cone', 'cap')}  # these belong together


def mesh_of(name):
    """A part in the axes of the whole box, in millimetres."""
    bpy.context.view_layer.update(); ob = part[name]; bm = bmesh.new(); bm.from_mesh(ob.data if ob.type == 'MESH' else bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))); bm.transform(root.matrix_world.inverted() @ ob.matrix_world)
    return tidy(bm) if name in PRINTED else bm


def tidy(bm): bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.003); bmesh.ops.dissolve_degenerate(bm, dist=.003, edges=bm.edges); bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if len(e.link_faces) == 1], sides=8); return bm


def check():
    """Does everything fit? Every printed part must be closed, and no two parts may be in the same place."""
    names = [n for n in part if n not in ('lit', 'way of the paper', 'word') and not n.startswith(('pin', 'to ', 'power to'))]; boxes, solids, bad = {}, {}, 0
    for n in names:
        bm = mesh_of(n); vs = [v.co for v in bm.verts]; boxes[n] = [(min(v[i] for v in vs), max(v[i] for v in vs)) for i in range(3)]
        if n in PRINTED: loose = sum(len(e.link_faces) != 2 for e in bm.edges); bad += loose > 0; print(f"check {n:12} {' x '.join(f'{b - a:.1f}' for a, b in boxes[n])} mm, {bm.calc_volume() / 1000:.1f} cm3{', open edges: ' + str(loose) if loose else ''}")
        mesh = bpy.data.meshes.new('solid ' + n); bmesh.ops.triangulate(bm, faces=bm.faces); bm.to_mesh(mesh); bm.free(); ob = bpy.data.objects.new('solid ' + n, mesh); scene.collection.objects.link(ob); solids[n] = ob
    for i, a in enumerate(names):
        for b in names[i + 1:]:
            if any(min(p[1], q[1]) - max(p[0], q[0]) < .05 for p, q in zip(boxes[a], boxes[b])) or any({a.rstrip('0123456789- '), b.rstrip('0123456789- ')} == {x, y} for x, y in TOUCH): continue
            m = solids[a].modifiers.new('cut', 'BOOLEAN'); m.operation, m.solver, m.object = 'INTERSECT', 'EXACT', solids[b]; bpy.context.view_layer.update(); both = bmesh.new(); both.from_mesh(bpy.data.meshes.new_from_object(solids[a].evaluated_get(bpy.context.evaluated_depsgraph_get()))); solids[a].modifiers.clear()
            if both.verts:
                size = [max(v.co[k] for v in both.verts) - min(v.co[k] for v in both.verts) for k in range(3)]; v = abs(both.calc_volume())
                if v > 1: bad += 1; print(f"cut {a} / {b}: {v:.0f} mm3, {' x '.join(f'{s:.1f}' for s in size)} at {' '.join(f'{sum(v.co[k] for v in both.verts) / len(both.verts):.0f}' for k in range(3))}")
            both.free()
    print('check: everything fits' if not bad else f'check: {bad} things to repair'); return not bad


SIDES = {'face down': (radians(90), 0, 0), 'face up': (radians(-90), 0, 0), 'upright': (0, 0, 0), 'upside down': (pi, 0, 0), 'left side down': (0, radians(-90), 0), 'right side down': (0, radians(90), 0)}


def lay(name):
    """A part as it lies on the bed of the printer, in the middle of it: the side that needs the least support (counted down to the bed, in cm3). The sign has its letters on top, for a second colour."""
    bm = mesh_of(name)
    if name == 'sign':
        a, b = (bpy.data.objects.new(n, bpy.data.meshes.new(n)) for n in ('sign alone', 'letters')); bm.to_mesh(a.data); bm.free(); w = mesh_of('word'); bmesh.ops.remove_doubles(w, verts=w.verts, dist=.003); bmesh.ops.recalc_face_normals(w, faces=w.faces); w.to_mesh(b.data); w.free()
        for o in (a, b): scene.collection.objects.link(o)
        m = a.modifiers.new('letters', 'BOOLEAN'); m.operation, m.solver, m.object = 'UNION', 'EXACT', b; bpy.context.view_layer.update(); bm = bmesh.new(); bm.from_mesh(bpy.data.meshes.new_from_object(a.evaluated_get(bpy.context.evaluated_depsgraph_get()))); tidy(bm); [bpy.data.objects.remove(o) for o in (a, b)]
    if part[name].parent == plate: bm.transform(Matrix.Rotation(LEAN, 4, 'X') @ Matrix.Translation(-Vector(START))) # the plate stands straight again
    bmesh.ops.triangulate(bm, faces=bm.faces); found = []
    for side, turn in SIDES.items():
        if name == 'sign' and side != 'face up': continue
        m = Matrix.Rotation(turn[0], 4, 'X') @ Matrix.Rotation(turn[1], 4, 'Y'); low = min((m @ v.co).z for v in bm.verts); hangs = flat = 0; n3 = m.to_3x3()
        for f in bm.faces:
            down, z = (n3 @ f.normal).z, (m @ f.calc_center_median()).z - low
            if down < -.72 and z > .3: hangs += f.calc_area() * -down * z / 1000
            elif down < -.99: flat += f.calc_area()
        found.append((hangs - .01 * flat, hangs, flat, side, m))
    _, hangs, flat, side, m = min(found, key=lambda f: f[0]); bm.transform(m); box = [(min(v.co[i] for v in bm.verts), max(v.co[i] for v in bm.verts)) for i in range(3)]
    bm.transform(Matrix.Translation((-(box[0][0] + box[0][1]) / 2, -(box[1][0] + box[1][1]) / 2, -box[2][0]))); bm.normal_update(); return bm, side, hangs, flat


def write(path, bm):
    out = bytearray(80) + struct.pack('<I', len(bm.faces))
    for f in bm.faces: out += struct.pack('<12fH', *f.normal, *(c for v in f.verts for c in v.co), 0)
    path.write_bytes(out)


def stl(folder):
    """What has to be printed, each part by itself. And the first three millimetres of the front: do screen, sign, knob and switch fit?"""
    folder = Path(folder); folder.mkdir(parents=True, exist_ok=True)
    for n in PRINTED:
        bm, side, hangs, flat = lay(n); size = [max(v.co[i] for v in bm.verts) - min(v.co[i] for v in bm.verts) for i in range(3)]; loose = sum(len(e.link_faces) != 2 for e in bm.edges)
        print(f"print {n:12} {side:12} {' x '.join(f'{s:.1f}' for s in size)} mm, {bm.calc_volume() * .00127:.0f} g, on the bed {flat / 100:.1f} cm2, support {hangs:.0f} cm3{f', open edges: {loose}' if loose else ''}"); write(folder / f"{n.replace(' ', '-')}.stl", bm)
        if n == 'front': bmesh.ops.bisect_plane(bm, geom=[*bm.verts, *bm.edges, *bm.faces], plane_co=(0, 0, 3), plane_no=(0, 0, 1), clear_outer=True); bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if len(e.link_faces) == 1]); bmesh.ops.triangulate(bm, faces=bm.faces); bm.normal_update(); print('test-front: open edges', sum(len(e.link_faces) != 2 for e in bm.edges)); write(folder / 'test-front.stl', bm)


BED = {'front': (-92, 26, 0), 'back': (0, 26, 0), 'foot case': (91, 48, 0), 'lid': (91, -30, 0), 'floor plate': (-99, -98, 90), 'sign': (-10, -72, 0), 'knob': (-26, -102, 0), 'mute': (8, -102, 0)}


def bed():
    """All that is printed, lying as it is printed. The letters of the sign get their own colour."""
    paints = {'front': CREAM, 'sign': SUN, 'knob': BRASS, 'mute': DARK, 'floor plate': DARK}; laid = {n: lay(n)[0] for n in PRINTED}
    for ob in part.values(): ob.hide_render = True
    for n, (x, y, turn) in BED.items():
        bm = laid[n]; ob = body(f'printed {n}', bpy.data.meshes.new(n), paints.get(n, TEAL), root, (x, y, 0), (0, 0, radians(turn))); bm.to_mesh(ob.data); bm.free()
        if n == 'sign': ob.data.materials.append(RED); [setattr(p, 'material_index', 1) for p in ob.data.polygons if p.center.z > 2.2]
        smooth(ob, 30)


if __name__ == '__main__':
    build(); w = int(WIDTH)
    if VIEW == 'front': studio(); bill(ON_TABLE); eye((330, -470, 235), (4, 22, 66), 74); render(OUT, w, w * .75)
    elif VIEW == 'side': studio(turn=90); c = eye((500, 48, 142), (0, 48, 77), 50); c.data.type, c.data.ortho_scale = 'ORTHO', .3; render(OUT, w, w * .75); points({'top': in_foot(W / 2, 0, H), 'front': (FOOT, 0, 0), 'behind': (FOOT, DEEP, 0), 'foot top': (FOOT, DEEP, BACK), 'plate a': in_foot(W / 2, 0, 90), 'plate b': in_foot(W / 2, T, 90)}, OUT, w, w * .75)
    elif VIEW == 'back': studio(turn=-146); eye((-330, 480, 260), (0, 40, 66), 78); render(OUT, w, w * .75)
    elif VIEW == 'inside':
        wires(); studio((.86, .78, .62), -146)
        for n in ('front', 'back', 'foot case', 'lid'): part[n].hide_render = n in ('back', 'lid'); part[n].data.materials[0] = paint('clear', (.8, .9, .9), .1, clear=1)
        eye((-300, 440, 330), (0, 44, 74), 78); render(OUT, w, w * .8); marks([n for n in part if n != 'ground'], OUT, w, w * .8)
    elif VIEW == 'apart': apart(); studio((.86, .78, .62), -52, -52); eye((-900, -640, 470), (-6, -10, 88), 80); render(OUT, w, w * .8); marks([n for n in part if n != 'ground'], OUT, w, w * .8)
    elif VIEW == 'together': together(OUT, w, 120, sys.argv[-1])
    elif VIEW in ('place', 'page'): page(OUT, w)
    elif VIEW == 'print': check(); stl(OUT)
    elif VIEW == 'bed': bed(); studio((.86, .78, .62), 0); eye((0, -470, 560), (0, -18, 0), 62); render(OUT, w, w * .72); marks([f'printed {n}' for n in PRINTED], OUT, w, w * .72)
