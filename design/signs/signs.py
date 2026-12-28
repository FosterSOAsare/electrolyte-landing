"""Renders the four warning signs, each as a calm image and one with the fault showing.

Run from the project root:
  blender --background --factory-startup --python design/signs/signs.py -- --out public/signs [--size 640] [--samples 40] [--only bulb]
"""
import argparse, math, random, sys
from pathlib import Path
import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from blender_kit import *  # noqa: E402,F403

parser = argparse.ArgumentParser()
parser.add_argument('--out', required=True)
parser.add_argument('--size', type=int, default=640)
parser.add_argument('--samples', type=int, default=40)
parser.add_argument('--only', default='bulb,socket,leads,switch')
args = parser.parse_args(sys.argv[sys.argv.index('--') + 1:])

faults = []  # (node input, calm value, fault value)


def shader_of(mat):
    return next(n for n in mat.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')


def glowing(name, colour, light, strength, rough=0.4):
    """Plain while calm, shining while the fault shows."""
    made = material(name, colour, rough, coat=0.3)
    shader = shader_of(made)
    shader.inputs['Emission Color'].default_value = rgb(light)
    shader.inputs['Emission Strength'].default_value = 0
    faults.append((shader.inputs['Emission Strength'], 0, strength))
    return made


def near(mat, centre, inner, outer, ragged=0.35):
    """1 close to a point, fading to 0, with a ragged edge. Off while calm."""
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    where, away = nodes.new('ShaderNodeNewGeometry'), nodes.new('ShaderNodeVectorMath')
    away.operation = 'DISTANCE'
    away.inputs[1].default_value = centre
    links.new(where.outputs['Position'], away.inputs[0])
    noise = nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value = 3.2
    noise.inputs['Detail'].default_value = 6
    links.new(where.outputs['Position'], noise.inputs['Vector'])
    wobble = nodes.new('ShaderNodeMath')
    wobble.operation = 'MULTIPLY_ADD'
    links.new(noise.outputs[0], wobble.inputs[0])
    wobble.inputs[1].default_value = ragged * 2
    links.new(away.outputs['Value'], wobble.inputs[2])
    fall = nodes.new('ShaderNodeMapRange')
    fall.interpolation_type = 'SMOOTHSTEP'
    links.new(wobble.outputs[0], fall.inputs['Value'])
    for key, value in (('From Min', inner + ragged), ('From Max', outer + ragged), ('To Min', 1), ('To Max', 0)):
        fall.inputs[key].default_value = value
    gate = nodes.new('ShaderNodeMath')
    gate.operation = 'MULTIPLY'
    links.new(fall.outputs[0], gate.inputs[0])
    gate.inputs[1].default_value = 0
    faults.append((gate.inputs[1], 0, 1))
    return gate.outputs[0]


def scorch(mat, centre):
    """Burns brown, then black, around a point."""
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    shader = shader_of(mat)
    clean = tuple(shader.inputs['Base Color'].default_value)
    previous = None
    for colour, inner, outer in (('#7a4a2c', 0.35, 1.0), ('#150c10', 0.12, 0.6)):
        mix = nodes.new('ShaderNodeMixRGB')
        links.new(near(mat, centre, inner, outer), mix.inputs[0])
        if previous:
            links.new(previous, mix.inputs[1])
        else:
            mix.inputs[1].default_value = clean
        mix.inputs[2].default_value = rgb(colour)
        previous = mix.outputs[0]
    links.new(previous, shader.inputs['Base Color'])


def heat(mat, centre, inner, outer, strength, colour='#ff2a06'):
    """Glows hot around a point."""
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    shader = shader_of(mat)
    power = nodes.new('ShaderNodeMath')
    power.operation = 'MULTIPLY'
    links.new(near(mat, centre, inner, outer, 0.1), power.inputs[0])
    power.inputs[1].default_value = strength
    shader.inputs['Emission Color'].default_value = rgb(colour)
    links.new(power.outputs[0], shader.inputs['Emission Strength'])


def light(kind, place, power, colour='#ffffff', size=2.0, faulty=False):
    data = bpy.data.lights.new('light', kind)
    data.color = rgb(colour)[:3]
    if kind == 'AREA':
        data.size = size
    else:
        data.shadow_soft_size = size
    data.energy = 0 if faulty else power
    thing = bpy.data.objects.new('light', data)
    thing.location = place
    thing.rotation_euler = (Vector((0, 0, 0)) - Vector(place)).to_track_quat('-Z', 'Y').to_euler()
    thing.visible_camera = False
    scene.collection.objects.link(thing)
    if faulty:
        faults.append((data, 0, power))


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


def carve(thing, tool):
    cut = thing.modifiers.new('carve', 'BOOLEAN')
    cut.operation, cut.object, cut.solver = 'DIFFERENCE', tool, 'EXACT'
    tool.hide_render = True


FRONT = (math.pi / 2, 0, 0)


def disc(x, y, z, radius, depth, mat, bevel=0.02):
    """A cylinder facing the camera, centred on x, y and z."""
    return tube(x, y, z - depth / 2, radius, depth, mat, turn=FRONT, bevel=bevel, sides=72)


def bulb():
    lathe([(0.001, -1.32), (0.3, -1.29), (0.62, -1.08), (0.76, -0.72), (0.7, -0.36), (0.48, -0.02), (0.31, 0.24), (0.29, 0.42)], glowing('opal glass', '#f6e9dc', '#ffab57', 1.9, 0.12))
    for i in range(4):
        tube(0, 0, 0.36 + i * 0.075, 0.315, 0.06, BRASS, bevel=0.028)
    lathe([(0.34, 0.6), (0.43, 0.66), (0.45, 0.92), (0.4, 1.14), (0.2, 1.3), (0.08, 1.38), (0.001, 1.39)], CORAL)
    tube(0, 0, 0.6, 0.43, 0.08, BRASS, bevel=0.03)
    wire([(0, 0, 1.3), (0, 0, 2.2), (0, 0, 4)], 0.045, CREAM)
    light('POINT', (0, -0.9, -0.6), 26, '#ffb870', 0.5, faulty=True)


def socket():
    plate_mat = material('socket plate', '#f8f2f5', 0.28, coat=0.5)
    spot = (0.36, -0.2, 0.05)
    plate = box(0, 0, -1.2, 2.4, 0.3, 2.4, plate_mat, 0.13)
    carve(plate, disc(0, -0.2, 0, 0.86, 0.46, WHITE, 0))
    well_mat = material('socket well', '#e9dfe6', 0.35)
    disc(0, 0.09, 0, 0.88, 0.1, well_mat)
    ring = disc(0, -0.14, 0, 0.93, 0.08, plate_mat, 0.03)
    carve(ring, disc(0, -0.14, 0, 0.84, 0.3, WHITE, 0))
    hole = material('hole', '#120a14', 0.6)
    for x in (-0.36, 0.36):
        disc(x, 0.03, 0, 0.115, 0.04, hole, 0.004)
        rim = disc(x, 0.035, 0, 0.16, 0.03, BRASS, 0.01)
        rim.location.y += 0.006
    for z in (-0.76, 0.76):
        box(0, -0.02, z - 0.06, 0.26, 0.16, 0.12, STEEL, 0.02)
    scorch(plate_mat, spot)
    scorch(well_mat, spot)
    disc(0.36, 0.012, 0, 0.07, 0.02, glowing('ember', '#120a14', '#ff5a1f', 14), 0.004)
    light('POINT', (0.36, -0.28, 0.02), 2.2, '#ff6a2a', 0.08, faulty=True)


def plug(x, mat, hot=None, tail=()):
    body = box(x, 0, 0.36, 0.52, 0.56, 0.62, mat, 0.11)
    box(x, 0, 0.94, 0.34, 0.36, 0.16, mat, 0.06)
    wire([(x, 0, 1.02), *tail], 0.065, mat)
    if hot:
        heat(mat, hot, 0.1, 0.62, 0.9)
    return body


def leads():
    strip_mat = material('strip', '#f8f2f5', 0.3, coat=0.4)
    box(0, 0, -0.1, 3.5, 0.86, 0.46, strip_mat, 0.13)
    box(0, 0, -0.2, 3.36, 0.74, 0.14, PLUM_DEEP, 0.04)
    centre = (-0.05, -0.3, 0.42)
    heat(strip_mat, centre, 0.1, 0.95, 1.3)
    coral, cream, brass = material('coral plug', '#ff6f59', 0.35, coat=0.4), material('cream plug', '#f4dcc8', 0.4, coat=0.3), material('mustard plug', '#e0a043', 0.4, coat=0.3)
    plug(-1.12, coral, tail=[(-1.2, 0.05, 1.5), (-1.9, 0.5, 1.75), (-2.1, 0.9, 0.9), (-1.2, 1.0, -0.1)])
    plug(0.55, brass, (0.2, -0.2, 0.42), [(0.62, 0.1, 1.5), (1.1, 0.6, 1.95), (1.9, 0.9, 1.3), (1.6, 1.0, -0.1)])
    # an adapter with two more plugs in it
    adapter = material('adapter', '#fbf6f9', 0.3, coat=0.4)
    box(-0.3, 0, 0.36, 0.72, 0.62, 0.78, adapter, 0.1)
    heat(adapter, centre, 0.1, 0.9, 1.5)
    for x, mat, bend in ((-0.5, coral, -0.6), (-0.1, cream, 0.3)):
        box(x, 0, 1.12, 0.34, 0.42, 0.42, mat, 0.08)
        wire([(x, 0, 1.5), (x + bend * 0.3, 0.1, 2.0), (x + bend * 1.6, 0.6, 2.05), (x + bend * 2.2, 0.95, 1.0), (x + bend, 1.0, -0.1)], 0.055, mat)
    box(1.36, 0, 0.33, 0.44, 0.34, 0.09, glowing('rocker', '#c8321f', '#ff3b1f', 3), 0.03, (0, 0.12, 0))
    wire([(1.7, 0, 0.1), (2.15, 0, 0.1), (2.45, 0.35, -0.05), (2.1, 1.0, -0.12), (1.0, 1.3, -0.12)], 0.075, CREAM)
    light('POINT', (centre[0], -0.75, 0.5), 5, '#ff2000', 0.25, faulty=True)


def switch():
    plate_mat = material('switch plate', '#fbf6f9', 0.28, coat=0.5)
    plate = box(0, 0, -1.25, 2.0, 0.24, 2.5, plate_mat, 0.12)
    carve(plate, box(0, -0.12, -0.78, 1.12, 0.3, 1.56, WHITE, 0))
    box(0, 0.06, -0.78, 1.14, 0.08, 1.56, material('gap', '#1c1220', 0.6), 0)
    box(0, -0.11, -0.71, 1.0, 0.2, 1.42, material('rocker', '#fdf9fb', 0.22, coat=0.6), 0.07, (0.13, 0, 0))
    box(0, -0.235, 0.4, 0.24, 0.02, 0.05, CORAL, 0.008, (0.13, 0, 0))
    scorch(plate_mat, (0.56, -0.12, 0.5))
    hot, warm = glowing('spark', '#ffd3a1', '#ff6a00', 1.6), glowing('cooler spark', '#ff3a10', '#ff2000', 0.8)
    rolls = random.Random(7)
    for i in range(64):
        angle, reach = math.radians(rolls.uniform(-62, 118)), 0.16 + 1.0 * rolls.random() ** 1.2
        size = (0.042 - 0.018 * reach) * rolls.uniform(0.45, 1.2)
        shard = ball(0.56 + math.cos(angle) * reach, -0.22 - rolls.uniform(0, 0.5) * reach, 0.5 + math.sin(angle) * reach - 0.22 * reach ** 2, size, hot if reach < 0.55 else warm, (2.6, 0.7, 0.7))
        shard.rotation_euler = (0, -angle, 0)
        only_faulty.append(shard)
    light('POINT', (0.62, -0.5, 0.45), 5, '#ff6a20', 0.12, faulty=True)


CORAL = material('coral', '#ff6f59', 0.32, coat=0.5)
CREAM = material('cream', '#efe0d6', 0.5)
WHITE, STEEL = material('white', '#f7f2f5', 0.5), material('steel', '#b9b4bd', 0.3, 1)
BRASS, PLUM_DEEP = material('brass', '#d9a441', 0.22, 1), material('deep plum', '#3a1640', 0.5)

scene.world = scene.world or bpy.data.worlds.new('studio')
scene.world.use_nodes = True
sky = next(n for n in scene.world.node_tree.nodes if n.type == 'BACKGROUND')
sky.inputs['Color'].default_value = rgb('#d9c8e4')
sky.inputs['Strength'].default_value = 0.35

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
scene.render.resolution_x = scene.render.resolution_y = args.size
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'WEBP'
scene.render.image_settings.color_mode = 'RGBA'
scene.render.image_settings.quality = 88
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Punchy'
scene.view_settings.exposure = 0.6

# name: (build, lens, camera position, point it looks at)
signs = {
    'bulb': (bulb, 98, (1.6, -11.2, -1.2), (0, 0, 0.22)),
    'socket': (socket, 118, (-4.6, -9.2, 2.6), (0, 0, 0)),
    'leads': (leads, 95, (-3.6, -11.6, 6.2), (-0.05, 0.1, 0.78)),
    'switch': (switch, 108, (-4.8, -9.6, 2.2), (0.2, 0, 0.08)),
}
only_faulty = []
out = Path(args.out).resolve()
out.mkdir(parents=True, exist_ok=True)
for name in args.only.split(','):
    keep = {camera.name}
    for item in [o for o in bpy.data.objects if o.name not in keep]:
        bpy.data.objects.remove(item, do_unlink=True)
    faults.clear()
    only_faulty.clear()
    build, view.lens, place, aim = signs[name]
    build()
    light('AREA', (-4, -5, 6), 620, '#fff1e2', 3)
    light('AREA', (5, -4, 1), 150, '#ffb7a6', 4)
    light('AREA', (3, 5, 5), 420, '#c9a4ff', 3)
    camera.location = place
    camera.rotation_euler = (Vector(aim) - Vector(place)).to_track_quat('-Z', 'Y').to_euler()
    for state in ('calm', 'fault'):
        for target, calm, bad in faults:
            value = bad if state == 'fault' else calm
            if hasattr(target, 'default_value'):
                target.default_value = value
            else:
                target.energy = value
        for item in only_faulty:
            item.hide_render = state == 'calm'
        scene.render.filepath = str(out / f'{name}-{state}.webp')
        bpy.ops.render.render(write_still=True)
        print('RENDERED', name, state, flush=True)
