"""The place where the box stands: a lime-washed wall, a counter of red oxide, and the morning light through a barred window.

blender -b --factory-startup -P counter.py -- out.png [width]
"""
import sys
from math import radians
import bpy

out, width = (sys.argv[sys.argv.index('--') + 1:] + ['2400'])[:2]
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def material(name, color, rough, bump, scale, spots):
    """Painted by hand: the colour changes a little from place to place, and the surface is not flat."""
    m = bpy.data.materials.new(name); m.use_nodes = True
    n, link = m.node_tree.nodes, m.node_tree.links.new
    shader = n['Principled BSDF']; shader.inputs['Roughness'].default_value = rough
    where = n.new('ShaderNodeTexCoord'); big, small = n.new('ShaderNodeTexNoise'), n.new('ShaderNodeTexNoise')
    big.inputs['Scale'].default_value, big.inputs['Detail'].default_value = scale, 8
    small.inputs['Scale'].default_value, small.inputs['Detail'].default_value = scale * 14, 6
    ramp = n.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[1].position = .32, .72
    ramp.color_ramp.elements[0].color = (*[c * (1 - spots) for c in color], 1); ramp.color_ramp.elements[1].color = (*[min(1, c * (1 + spots)) for c in color], 1)
    lift = n.new('ShaderNodeBump'); lift.inputs['Strength'].default_value = bump
    for noise in (big, small): link(where.outputs['Object'], noise.inputs['Vector'])
    link(big.outputs['Fac'], ramp.inputs['Fac']); link(ramp.outputs['Color'], shader.inputs['Base Color'])
    link(small.outputs['Fac'], lift.inputs['Height']); link(lift.outputs['Normal'], shader.inputs['Normal'])
    return m


def plane(name, corners, mat):
    mesh = bpy.data.meshes.new(name); mesh.from_pydata(corners, [], [(0, 1, 2, 3)]); mesh.materials.append(mat)
    ob = bpy.data.objects.new(name, mesh); scene.collection.objects.link(ob); return ob


# metres; the camera looks along +y, the wall stands at y = 0.5
plane('wall', [(-4, .5, -.2), (4, .5, -.2), (4, .5, 4), (-4, .5, 4)], material('lime wash', (.055, .22, .19), .92, .8, 5, .3))
plane('counter', [(-4, -2, 0), (4, -2, 0), (4, .5, 0), (-4, .5, 0)], material('red oxide', (.36, .055, .03), .42, .2, 5.5, .34))

# the window: bars between the sun and the wall, behind the camera
bars = material('bars', (.02, .02, .02), 1, 0, 1, 0)
def bar(x0, x1, z0, z1): plane('bar', [(x0, -3.4, z0), (x1, -3.4, z0), (x1, -3.4, z1), (x0, -3.4, z1)], bars)
left, right, low, high = -3.95, -2.75, 2.5, 3.72
for box in ((-9, left, -1, 7), (right, 9, -1, 7), (left, right, high, 7), (left, right, -1, low)): bar(*box)
for i in range(1, 6): x = left + (right - left) * i / 6; bar(x - .034, x + .034, low, high)
for i in range(1, 3): z = low + (high - low) * i / 3; bar(left, right, z - .03, z + .03)

sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sun.data.energy, sun.data.angle, sun.data.color = 2.7, radians(.6), (1, .88, .7)
sun.rotation_euler = (radians(66), 0, radians(-37)); scene.collection.objects.link(sun)
sky = bpy.data.objects.new('sky', bpy.data.lights.new('sky', 'AREA')); sky.data.energy, sky.data.size, sky.data.color = 60, 4, (.8, .92, 1)
sky.location, sky.rotation_euler = (1.5, -2.2, 3), (radians(48), 0, radians(20)); scene.collection.objects.link(sky)
world = bpy.data.worlds.new('room'); scene.world = world; world.use_nodes = True; world.node_tree.nodes['Background'].inputs[0].default_value = (.5, .62, .66, 1); world.node_tree.nodes['Background'].inputs[1].default_value = .6

eye = bpy.data.objects.new('eye', bpy.data.cameras.new('eye')); scene.collection.objects.link(eye); scene.camera = eye
eye.location, eye.rotation_euler, eye.data.lens = (0, -3.1, .62), (radians(87.5), 0, 0), 62
scene.render.engine = 'CYCLES'; scene.cycles.samples = 96; scene.cycles.use_denoising = True; scene.view_settings.view_transform = 'AgX'; scene.view_settings.exposure = .35
try:
    cards = bpy.context.preferences.addons['cycles'].preferences; cards.compute_device_type = 'OPTIX'; cards.get_devices(); [setattr(d, 'use', True) for d in cards.devices]; scene.cycles.device = 'GPU'
except Exception as e: print('on the processor:', e)
scene.render.resolution_x, scene.render.resolution_y = int(width), int(int(width) * .72); scene.render.filepath = out
bpy.ops.render.render(write_still=True); print('done', out)
