"""Turns the layers that box.py has drawn (views `place` and `page`) into the pictures of Beram's page.

    python pictures.py <folder with the layers> ../box/pictures

The whole box is one picture. On top of it lie an upper strip with the sign (while it hears, while it speaks) and a lower
strip with the switch (while the ear is open). A phone shows only the strips, with a longer screen between them.
"""
import json
import sys
from pathlib import Path

from PIL import Image

HIGH, TOP, LOW, GLASS = 142, 117, 23.4, (61, 24, 92.44)  # millimetres of the plate, see box.py
layers, out = (Path(p) for p in sys.argv[1:3])
at = json.loads((layers / 'box.json').read_text()); s = at['plate']['h'] / HIGH
y = lambda mm: at['plate']['y'] + (HIGH - mm) * s


def rect(x0, y0, x1, y1): return {'x': round(x0), 'y': round(y0), 'w': round(x1) - round(x0), 'h': round(y1) - round(y0)}


left, right, middle = at['plate']['x'] - 2, at['plate']['x'] + at['plate']['w'] + 2, at['width'] / 2
at['top'] = rect(left, at['plate']['y'] - 3, right, y(TOP)); at['low'] = rect(left, y(LOW), right, at['height'])
at['glass'] = rect(middle - GLASS[0] / 2 * s, y(GLASS[1] + GLASS[2]), middle + GLASS[0] / 2 * s, y(GLASS[1])); at['mm'] = round(s, 4)


def save(name, image, quality=86): image.save(out / f'{name}.webp', quality=quality, method=6); print(f'{name:6} {image.width} x {image.height}  {(out / f"{name}.webp").stat().st_size // 1024} KB')
def part(image, r): return image.crop((r['x'], r['y'], r['x'] + r['w'], r['y'] + r['h']))


box, lit, talk = (Image.open(layers / f'{n}.png').convert('RGBA') for n in ('box', 'lit', 'talk'))
save('place', Image.open(layers / 'place.png').convert('RGB'), 74); save('box', box); save('hears', part(lit, at['top'])); save('says', part(talk, at['top'])); save('open', part(lit, at['low']))
save('top', part(box, at['top'])); save('low', part(box, at['low'])); save('side', part(box, {**at['top'], 'y': round(y(70)), 'h': 4}), 95)
(out / 'box.json').write_text(json.dumps({k: at[k] for k in ('width', 'height', 'mm', 'glass', 'screen', 'top', 'low', 'slot', 'led', 'mute', 'knob')}, indent=1) + '\n', newline='\n')
