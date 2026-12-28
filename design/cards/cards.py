"""Renders the objects on the "You'll know the price" cards: a phone taking a photo, and a toolbox with a price tag.

Run from the project root:
  blender --background --factory-startup --python design/cards/cards.py -- --out public/cards [--width 1100] [--samples 40] [--only phone]
"""
import argparse, math, sys
from pathlib import Path
import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from blender_kit import *  # noqa: E402,F403

parser = argparse.ArgumentParser()
parser.add_argument('--out', required=True)
parser.add_argument('--width', type=int, default=1100)
parser.add_argument('--samples', type=int, default=40)
parser.add_argument('--only', default='phone,toolbox')
args = parser.parse_args(sys.argv[sys.argv.index('--') + 1:])


def slab(x, y, z, w, h, depth, radius, mat, bevel=0.03, turn=(0, 0, 0)):
    """A flat piece with rounded corners, facing the camera. x, y and z are its centre."""
    outline = []
    for cx, cz, start in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        for step in range(13):
            angle = math.radians(start + step * 7.5)
            outline.append((cx * (w / 2 - radius) + math.cos(angle) * radius, cz * (h / 2 - radius) + math.sin(angle) * radius))
    count = len(outline)
    verts = [(a, -depth / 2, b) for a, b in outline] + [(a, depth / 2, b) for a, b in outline]
    faces = [tuple(range(count)), tuple(reversed(range(count, count * 2)))]
    faces += [(i + count, (i + 1) % count + count, (i + 1) % count, i) for i in range(count)]
    mesh = bpy.data.meshes.new('slab')
    mesh.from_pydata(verts, [], faces)
    thing = bpy.data.objects.new('slab', mesh)
    thing.location, thing.rotation_euler = (x, y, z), turn
    scene.collection.objects.link(thing)
    return finish(thing, mat, min(bevel, depth * 0.45))


def lit(name, colour, strength=0.35):
    """A colour on a screen: it shines a little by itself."""
    made = material(name, colour, 0.35)
    shader = next(n for n in made.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    shader.inputs['Emission Color'].default_value = rgb(colour)
    shader.inputs['Emission Strength'].default_value = strength
    return made


def light(place, power, colour, size):
    data = bpy.data.lights.new('light', 'AREA')
    data.color, data.size, data.energy = rgb(colour)[:3], size, power
    thing = bpy.data.objects.new('light', data)
    thing.location = place
    thing.rotation_euler = (-Vector(place)).to_track_quat('-Z', 'Y').to_euler()
    scene.collection.objects.link(thing)


def group(things, place, turn):
    """Moves and turns several objects as one."""
    holder = bpy.data.objects.new('holder', None)
    scene.collection.objects.link(holder)
    for thing in things:
        thing.parent = holder
    holder.location, holder.rotation_euler = place, turn


def phone():
    body = material('phone body', '#2a122d', 0.25, coat=0.7)
    edge = material('phone edge', '#8a6a90', 0.25, 0.9)
    slab(0, 0.05, 0, 4.3, 2.2, 0.2, 0.34, edge, 0.06)
    slab(0, -0.05, 0, 4.2, 2.1, 0.16, 0.3, body, 0.05)
    slab(0, -0.14, 0, 3.94, 1.86, 0.03, 0.2, lit('photo', '#c9a9cf', 0.25), 0.008)
    # the fuse board in the picture stands out of the screen
    white, dark = lit('board', '#fbf6f9', 0.15), material('slot', '#2a122d', 0.4)
    slab(-0.32, -0.24, 0, 2.7, 1.36, 0.18, 0.13, white, 0.04)
    for i in range(5):
        x, tripped = -1.36 + i * 0.52, i == 3
        slab(x, -0.36, 0, 0.42, 1.04, 0.09, 0.06, material('breaker', '#e6d9e6', 0.35), 0.02)
        slab(x, -0.41, 0.02, 0.22, 0.6, 0.05, 0.04, dark, 0.01)
        slab(x, -0.5, -0.13 if tripped else 0.17, 0.17, 0.27, 0.2, 0.04, material('tripped', '#ff5236', 0.3, coat=0.5) if tripped else white, 0.035)
    # shutter button
    face = (math.pi / 2, 0, 0)
    tube(1.5, -0.2, -0.05, 0.27, 0.1, white, turn=face, bevel=0.03, sides=64)
    tube(1.5, -0.27, -0.05, 0.2, 0.12, material('shutter', '#ff5236', 0.3, coat=0.5), turn=face, bevel=0.04, sides=64)


def screwdriver(x, y, z, colour, lean):
    grip = material(f'grip {colour}', colour, 0.35, coat=0.4)
    parts = [tube(0, 0, 0, 0.045, 0.95, STEEL), tube(0, 0, 0.9, 0.11, 0.12, grip, bevel=0.03), tube(0, 0, 1.0, 0.17, 0.62, grip, 0.15, bevel=0.06), ball(0, 0, 1.62, 0.15, grip, (1, 1, 0.6))]
    group(parts, (x, y, z), (0.05, lean, 0))


def toolbox():
    coral, inside = material('box', '#ff6f59', 0.35, coat=0.4), material('box end', '#f4583f', 0.4, coat=0.3)
    cream, plum = material('cream', '#f7ead9', 0.4, coat=0.2), material('deep plum', '#2a122d', 0.35, coat=0.4)
    white = material('white', '#fbf6f9', 0.3, coat=0.5)
    for y in (-0.62, 0.62):
        box(0, y, -0.9, 3.5, 0.1, 0.95, coral, 0.04)
    box(0, 0, -0.9, 3.4, 1.2, 0.1, inside, 0.03)
    for x in (-1.72, 1.72):
        box(x, 0, -0.9, 0.12, 1.3, 1.15, inside, 0.05)
        box(x, 0, 0.1, 0.1, 0.42, 1.25, inside, 0.04)
    tube(0, 0, 1.15 - 1.8, 0.09, 3.6, material('bar', '#e0a043', 0.35, coat=0.3), turn=(0, math.pi / 2, 0)).location.z = 1.16
    for x, colour, lean in ((-1.35, '#e0a043', -0.13), (-1.02, '#f7ead9', 0.1)):
        screwdriver(x, 0.32, -0.6, colour, lean)
    # meter with a dial
    face = (math.pi / 2, 0, 0)
    parts = [slab(0, 0, 0, 0.82, 1.45, 0.3, 0.14, material('meter', '#e0a043', 0.4, coat=0.3), 0.06), slab(0, -0.16, 0.42, 0.6, 0.36, 0.04, 0.05, plum, 0.01), slab(0.06, -0.19, 0.42, 0.34, 0.08, 0.02, 0.03, lit('reading', '#ffd3a1', 1.2), 0.004), tube(0, -0.18, -0.13, 0.2, 0.09, plum, turn=face, bevel=0.03), box(0, -0.24, -0.09, 0.05, 0.05, 0.16, cream, 0.01)]
    group(parts, (-0.4, -0.3, 0.32), (-0.1, 0.1, 0))
    # a new socket
    parts = [slab(0, 0, 0, 0.98, 0.98, 0.12, 0.13, white, 0.04), tube(0, -0.06, -0.02, 0.38, 0.04, material('well', '#d9cbd9', 0.4), turn=face, bevel=0.01, sides=64)]
    parts += [tube(x, -0.1, -0.02, 0.06, 0.04, plum, turn=face, bevel=0.005) for x in (-0.16, 0.16)]
    group(parts, (0.5, 0.15, 0.36), (-0.08, -0.14, 0))
    # cable, coiled on the right
    loops = [(1.12 + math.cos(a) * (0.5 + 0.02 * math.sin(a * 3)), -0.12 + 0.07 * math.sin(a * 0.41), 0.12 + math.sin(a) * 0.5) for a in (i * math.pi / 5 for i in range(44))]
    wire(loops, 0.06, material('cable', '#b48bbd', 0.4, coat=0.3))
    # price tag, hanging off the bar over the front
    tag = [slab(0, 0, 0, 1.0, 1.3, 0.08, 0.16, cream, 0.03), tube(0, -0.03, 0.46, 0.1, 0.05, BRASS, turn=face, bevel=0.01), tube(0, -0.05, 0.46, 0.055, 0.05, plum, turn=face, bevel=0.004)]
    text = bpy.data.curves.new('pound', 'FONT')
    text.body, text.size, text.align_x, text.align_y, text.extrude, text.offset, text.bevel_depth = '\u00a3', 0.88, 'CENTER', 'CENTER', 0.03, 0.022, 0.008
    text.materials.append(material('pound', '#ff5236', 0.35, coat=0.4))
    sign = bpy.data.objects.new('pound', text)
    sign.location, sign.rotation_euler = (0, -0.07, -0.14), face
    scene.collection.objects.link(sign)
    group(tag + [sign], (0.62, -0.84, -0.42), (0.06, 0.16, 0))
    wire([(0.68, -0.86, 0.04), (0.6, -0.72, 0.5), (0.58, -0.12, 1.12), (0.6, 0.02, 1.27), (0.64, 0.12, 1.1), (0.7, -0.5, 0.5), (0.7, -0.84, 0.04)], 0.022, cream)


BRASS, STEEL = material('brass', '#d9a441', 0.22, 1), material('steel', '#c9c4cd', 0.25, 1)

scene.world = scene.world or bpy.data.worlds.new('studio')
scene.world.use_nodes = True
sky = next(n for n in scene.world.node_tree.nodes if n.type == 'BACKGROUND')
sky.inputs['Color'].default_value = rgb('#d9c8e4')
sky.inputs['Strength'].default_value = 0.4

view = bpy.data.cameras.new('camera')
view.sensor_width = 36
camera = bpy.data.objects.new('camera', view)
scene.collection.objects.link(camera)
scene.camera = camera
scene.render.engine = 'CYCLES'
scene.cycles.device = 'CPU'
scene.cycles.samples = args.samples
scene.cycles.use_denoising = True
scene.cycles.sample_clamp_indirect = 4
scene.render.threads_mode, scene.render.threads = 'FIXED', 6
scene.render.film_transparent = True
scene.render.resolution_x, scene.render.resolution_y = args.width, round(args.width * 0.68)
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'WEBP'
scene.render.image_settings.color_mode = 'RGBA'
scene.render.image_settings.quality = 88
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Punchy'
scene.view_settings.exposure = 0.6

# name: (build, lens, camera position, point it looks at)
objects = {
    'phone': (phone, 83, (4.4, -9.6, 3.0), (0, 0, 0)),
    'toolbox': (toolbox, 80, (-4.4, -10.2, 3.9), (0, 0, 0.16)),
}
out = Path(args.out).resolve()
out.mkdir(parents=True, exist_ok=True)
for name in args.only.split(','):
    for item in [o for o in bpy.data.objects if o.name != camera.name]:
        bpy.data.objects.remove(item, do_unlink=True)
    build, view.lens, place, aim = objects[name]
    build()
    light((-4, -5, 6), 640, '#fff1e2', 3)
    light((5, -4, 1), 160, '#ffb7a6', 4)
    light((3, 5, 5), 420, '#c9a4ff', 3)
    camera.location = place
    camera.rotation_euler = (Vector(aim) - Vector(place)).to_track_quat('-Z', 'Y').to_euler()
    scene.render.filepath = str(out / f'{name}.webp')
    bpy.ops.render.render(write_still=True)
    print('RENDERED', name, flush=True)
