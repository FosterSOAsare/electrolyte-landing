"""Renders one object per service, turned through a set of angles. The site steps through them, so the object really turns.

Run from the project root:
  blender --background --factory-startup --python design/services/services.py -- --out public/services [--size 480] [--samples 14] [--frames 11] [--only lighting]

It writes one strip per object, <name>.webp, with the angles side by side from left to right,
and prints the SIZE of one angle for src/features/services/data/services.ts.
"""
import argparse, math, sys, tempfile
from pathlib import Path
import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from blender_kit import *  # noqa: E402,F403

parser = argparse.ArgumentParser()
parser.add_argument('--out', required=True)
parser.add_argument('--size', type=int, default=480)
parser.add_argument('--samples', type=int, default=14)
parser.add_argument('--frames', type=int, default=11)
parser.add_argument('--only', default='lighting,fuse-board,rewiring,ev-charger,outdoor')
args = parser.parse_args(sys.argv[sys.argv.index('--') + 1:])

SWING = 38  # degrees to each side
FACE = (math.pi / 2, 0, 0)


def lathe(profile, mat, place=(0, 0, 0)):
    """Spins a list of (radius, height) around the upright axis."""
    steps, verts, faces = 64, [], []
    for r, h in profile:
        verts += [(place[0] + math.cos(a) * r, place[1] + math.sin(a) * r, place[2] + h) for a in (2 * math.pi * i / steps for i in range(steps))]
    for ring in range(len(profile) - 1):
        for i in range(steps):
            j = (i + 1) % steps
            faces.append((ring * steps + i, ring * steps + j, (ring + 1) * steps + j, (ring + 1) * steps + i))
    mesh = bpy.data.meshes.new('lathe')
    mesh.from_pydata(verts, [], faces)
    thing = bpy.data.objects.new('lathe', mesh)
    scene.collection.objects.link(thing)
    finish(thing, mat)
    mod = thing.modifiers.new('soft', 'SUBSURF')
    mod.levels = mod.render_levels = 2
    return thing


def lamp_light(place, power, size=0.15):
    data = bpy.data.lights.new('lamp', 'POINT')
    data.color, data.energy, data.shadow_soft_size = rgb('#ffb870')[:3], power, size
    thing = bpy.data.objects.new('lamp', data)
    thing.visible_camera = thing.visible_transmission = False
    thing.location = place
    scene.collection.objects.link(thing)


def lighting():
    """Three pendants at different depths, hanging from one bar."""
    warm = lit('bulb', '#ffd9a8', 2.4)
    box(0, 0, 1.62, 2.9, 0.34, 0.14, BRASS, 0.05)
    for x, y, drop, size, shade in ((-0.98, 0.42, 0.62, 0.8, CREAM), (0.02, -0.5, -0.32, 1.0, CORAL), (1.02, 0.3, 0.2, 0.86, MUSTARD)):
        wire([(x * 0.95, 0, 1.64), (x, y * 0.7, 1.3), (x, y, drop + 0.66 * size)], 0.028, CREAM)
        outer = [(0.06, 0.62), (0.13, 0.6), (0.17, 0.42), (0.3, 0.32), (0.56, 0.08), (0.66, -0.26), (0.68, -0.32)]
        inner = [(0.63, -0.31), (0.6, -0.24), (0.5, 0.05), (0.26, 0.26), (0.02, 0.3)]
        lathe([(r * size, h * size) for r, h in outer + inner], shade, (x, y, drop))
        tube(x, y, drop + 0.55 * size, 0.09 * size, 0.14 * size, BRASS, bevel=0.02)
        ball(x, y, drop - 0.24 * size, 0.25 * size, warm)
        lamp_light((x, y, drop - 0.62 * size), 9)


def fuse_board():
    """An open board with one switch down."""
    box(0, 0.1, -1.2, 2.9, 0.55, 2.4, WHITE, 0.12)
    slab(0, -0.2, 0, 2.56, 2.06, 0.06, 0.1, material('well', '#d8c8da', 0.45), 0.01)
    for row, z in enumerate((0.5, -0.48)):
        slab(0, -0.25, z, 2.36, 0.82, 0.12, 0.07, PLUM, 0.02)
        for i in range(5):
            x, down = -0.9 + i * 0.45, row == 0 and i == 3
            slab(x, -0.36, z, 0.4, 0.72, 0.16, 0.05, CREAM, 0.025)
            slab(x, -0.45, z, 0.2, 0.42, 0.04, 0.04, PLUM, 0.008)
            slab(x, -0.54, z + (-0.09 if down else 0.09), 0.16, 0.2, 0.2, 0.035, CORAL if down else (MUSTARD if row else WHITE), 0.035)
    # the door swings open to the left
    door = [slab(-0.72, 0, 0, 1.42, 2.36, 0.09, 0.12, WHITE, 0.03), slab(-0.72, -0.05, 0, 0.94, 1.8, 0.03, 0.08, material('window', '#b795bf', 0.15, coat=1), 0.008), box(-1.3, -0.1, -0.16, 0.08, 0.12, 0.32, CORAL, 0.03)]
    group(door, (-1.42, -0.2, 0), (0, 0, math.radians(38)))


def rewiring():
    """A drum of cable with a loose end, stripped to three wires."""
    wood, side = material('drum', '#e0a043', 0.45, coat=0.2), (0, math.pi / 2, 0)
    for x in (-0.82, 0.82):
        tube(x, 0, -0.08, 1.32, 0.16, wood, turn=side, bevel=0.05, sides=96).location.z = 0
        tube(x * 1.13, 0, 0, 0.36, 0.06, PLUM, turn=side, bevel=0.02, sides=64).location.z = 0
        for i in range(6):
            a = math.pi * i / 3
            tube(x * 1.12, math.cos(a) * 0.95, 0, 0.09, 0.05, BRASS, turn=side, bevel=0.015).location.z = math.sin(a) * 0.95
    tube(0, 0, 0, 0.6, 1.5, wood, turn=side).location.z = 0
    cable = material('cable', '#ff6f59', 0.35, coat=0.4)
    for radius, count in ((0.78, 8), (0.95, 7)):
        width = 1.32 * (count - 1) / 7
        turns = [(-width / 2 + width * i / (count * 14), math.cos(i * math.pi / 7) * radius, math.sin(i * math.pi / 7) * radius) for i in range(count * 14 + 1)]
        wire(turns, 0.095, cable)
    wire([(0.3, -0.1, 0.95), (0.32, -0.7, 0.72), (0.35, -1.05, -0.1), (0.42, -1.4, -0.95), (0.8, -1.75, -1.16), (1.35, -1.7, -1.1), (1.72, -1.4, -0.72)], 0.095, cable)
    for i, colour in enumerate(('#fbf6f9', '#7a4a8a', '#e0a043')):
        off = (i - 1) * 0.15
        wire([(1.7, -1.42, -0.75), (1.82 + off * 0.4, -1.3, -0.52), (1.9 + off * 1.5, -1.24, -0.24)], 0.04, material(f'core {i}', colour, 0.4, coat=0.3))
        wire([(1.9 + off * 1.5, -1.24, -0.25), (1.91 + off * 1.75, -1.23, -0.08)], 0.026, COPPER)


def ev_charger():
    """A wall charger with its cable looped over a hook."""
    slab(0, 0.05, 0.42, 1.62, 2.3, 0.5, 0.36, PLUM, 0.1)
    slab(0, -0.24, 0.42, 1.36, 2.04, 0.12, 0.28, CORAL, 0.05)
    slab(0, -0.32, 0.98, 0.9, 0.44, 0.06, 0.1, PLUM, 0.015)
    for i in range(4):
        slab(-0.27 + i * 0.18, -0.36, 0.98, 0.11, 0.2, 0.03, 0.03, lit('bar on', '#ffd3a1', 1.6) if i < 3 else material('bar off', '#6b4a72', 0.5), 0.006)
    tube(0, -0.34, 0.24, 0.32, 0.16, PLUM, turn=FACE, bevel=0.04, sides=64)
    # cable: out of the bottom, three loops, then up to the plug
    cable, loops = material('cable', '#7a4a8a', 0.4, coat=0.3), []
    for i in range(37):
        a = -math.pi / 2 + i * math.pi / 6
        loops.append((0.05 + math.cos(a) * (0.72 + 0.03 * math.sin(i)), -0.42 - 0.006 * i, -0.62 + math.sin(a) * 0.72))
    wire([(-0.5, 0, -0.7), (-0.52, -0.05, -1.0), (-0.3, -0.3, -1.3), *loops[1:-3], (-0.05, -0.68, -0.2), (0.0, -0.66, 0.0)], 0.07, cable)
    grip = [tube(0, 0, -0.42, 0.13, 0.46, PLUM, 0.16, bevel=0.04), slab(0, 0, 0.2, 0.42, 0.46, 0.34, 0.14, WHITE, 0.06), tube(0, -0.24, 0.12, 0.15, 0.2, PLUM, turn=FACE, bevel=0.03)]
    group(grip, (0.0, -0.62, 0.28), (0, 0, 0))


def outdoor():
    """A lantern on a wall bracket."""
    metal, glass = material('lantern', '#ff6f59', 0.35, coat=0.4), material('glass', '#ffe9cf', 0.05)
    shader = next(n for n in glass.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    shader.inputs['Transmission Weight'].default_value = 1
    shader.inputs['IOR'].default_value = 1.05
    slab(0, 1.0, 0.72, 0.7, 1.5, 0.14, 0.2, CREAM, 0.04)
    wire([(0, 0.95, 0.9), (0, 0.7, 1.45), (0, 0.25, 1.62), (0, 0, 1.45), (0, 0, 1.18)], 0.065, metal)
    ball(0, 0.9, 0.5, 0.1, BRASS)
    tube(0, 0, 0.6, 0.86, 0.5, metal, 0.18, bevel=0.04, sides=6)
    tube(0, 0, 0.5, 0.9, 0.12, metal, bevel=0.03, sides=6)
    tube(0, 0, 1.08, 0.13, 0.14, BRASS, bevel=0.03)
    tube(0, 0, -0.92, 0.44, 1.44, glass, 0.68, bevel=0.01, sides=6)
    for i in range(6):
        a = math.pi * i / 3
        c, s = math.cos(a), math.sin(a)
        wire([(c * 0.46, s * 0.46, -0.94), (c * 0.71, s * 0.71, 0.54)], 0.045, metal)
    tube(0, 0, -1.08, 0.42, 0.18, metal, 0.54, bevel=0.03, sides=6)
    ball(0, 0, -1.14, 0.12, BRASS)
    tube(0, 0, -0.9, 0.14, 0.28, CREAM, bevel=0.03)
    ball(0, 0, -0.34, 0.27, lit('flame', '#ffc27a', 5), (1, 1, 1.25))
    lamp_light((0, 0, 0.12), 14)


CORAL, CREAM = material('coral', '#ff6f59', 0.32, coat=0.5), material('cream', '#f4e4da', 0.4, coat=0.2)
MUSTARD, PLUM = material('mustard', '#e0a043', 0.35, coat=0.4), material('plum', '#2f1433', 0.35, coat=0.5)
WHITE, BRASS, COPPER = material('white', '#fbf6f9', 0.3, coat=0.5), material('brass', '#d9a441', 0.22, 1), material('copper', '#c9713f', 0.25, 1)

# name: (build, lens, camera position, point it looks at)
objects = {
    'lighting': (lighting, 96, (0, -11.6, -0.6), (0, 0, 0.5)),
    'fuse-board': (fuse_board, 66, (-0.6, -11.4, 3.0), (-0.6, 0, 0)),
    'rewiring': (rewiring, 80, (0.1, -11.4, 3.6), (0.1, 0, -0.05)),
    'ev-charger': (ev_charger, 106, (0, -11.6, 2.2), (0, 0, 0.12)),
    'outdoor': (outdoor, 108, (0, -11.6, 0.9), (0, 0, 0.22)),
}
def join(files, target):
    """Trims the empty margins that all the pictures share, then puts them side by side in one file."""
    parts = []
    for file in files:
        picture = bpy.data.images.load(str(file))
        parts.append(np.array(picture.pixels[:], dtype=np.float32).reshape(args.size, args.size, 4))
        bpy.data.images.remove(picture)
    solid = np.max([part[:, :, 3] for part in parts], axis=0) > 0.05
    rows, columns = np.where(solid.any(axis=1))[0], np.where(solid.any(axis=0))[0]
    parts = [part[rows[0]:rows[-1] + 1, columns[0]:columns[-1] + 1] for part in parts]
    height, width = parts[0].shape[:2]
    print('SIZE', target.stem, width, height, flush=True)
    strip = bpy.data.images.new('strip', width * len(parts), height, alpha=True)
    strip.pixels.foreach_set(np.concatenate(parts, axis=1).ravel())
    strip.file_format = 'WEBP'
    strip.save(filepath=str(target), quality=82)
    bpy.data.images.remove(strip)


camera = studio(args.size, args.size, args.samples)
out = Path(args.out).resolve()
out.mkdir(parents=True, exist_ok=True)
workspace = Path(tempfile.mkdtemp())
for name in args.only.split(','):
    clear(camera)
    build, *shot = objects[name]
    build()
    turntable = bpy.data.objects.new('turntable', None)
    scene.collection.objects.link(turntable)
    for item in [o for o in bpy.data.objects if o.parent is None and o not in (camera, turntable)]:
        item.parent = turntable
    three_lights()
    point(camera, *shot)
    files = [workspace / f'{name}-{frame:02d}.png' for frame in range(args.frames)]
    scene.render.image_settings.file_format = 'PNG'
    for frame, file in enumerate(files):
        turntable.rotation_euler.z = math.radians(-SWING + 2 * SWING * frame / max(1, args.frames - 1))
        scene.render.filepath = str(file)
        bpy.ops.render.render(write_still=True)
        print('RENDERED', name, frame, flush=True)
    join(files, out / f'{name}.webp')
