"""Builds the cutaway house and renders one image per light.

Run from the project root:
  blender --background --factory-startup --python design/house/house.py -- --out <folder> [--width 1400] [--samples 32] [--only dark,living]

It writes dark.webp (moonlight only), <room>.webp (moonlight and that room's lights) and rooms.json
(each room's outline in image coordinates, used for the clickable areas in roomShapes.ts).
The site uses the images from public/house.
"""
import argparse, json, math, random, sys
from pathlib import Path
import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

parser = argparse.ArgumentParser()
parser.add_argument('--out', required=True)
parser.add_argument('--width', type=int, default=1400)
parser.add_argument('--samples', type=int, default=32)
parser.add_argument('--only', default='')
args = parser.parse_args(sys.argv[sys.argv.index('--') + 1:])
random.seed(4)

for item in list(bpy.data.objects):
    bpy.data.objects.remove(item, do_unlink=True)
scene = bpy.context.scene


# ---------- materials
def rgb(code):
    values = [int(code[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in values) + (1,)


def material(name, colour, rough=0.6, metal=0.0, coat=0.0, bump=None):
    made = bpy.data.materials.new(name)
    made.use_nodes = True
    nodes, links = made.node_tree.nodes, made.node_tree.links
    shader = next(n for n in nodes if n.type == 'BSDF_PRINCIPLED')
    shader.inputs['Base Color'].default_value = rgb(colour)
    shader.inputs['Roughness'].default_value = rough
    shader.inputs['Metallic'].default_value = metal
    if coat:
        shader.inputs['Coat Weight'].default_value = coat
    if bump:
        scale, strength = bump
        place, noise, bumper = nodes.new('ShaderNodeTexCoord'), nodes.new('ShaderNodeTexNoise'), nodes.new('ShaderNodeBump')
        noise.inputs['Scale'].default_value = scale
        bumper.inputs['Strength'].default_value = strength
        bumper.inputs['Distance'].default_value = 0.02
        links.new(place.outputs['Object'], noise.inputs['Vector'])
        links.new(noise.outputs[0], bumper.inputs['Height'])
        links.new(bumper.outputs[0], shader.inputs['Normal'])
    return made


def bricks(name, first, second, gap, width, height, joint=0.012, rough=0.5, upright=False, offset=0.5):
    """Planks and tiles, laid out in metres."""
    made = material(name, first, rough)
    nodes, links = made.node_tree.nodes, made.node_tree.links
    shader = next(n for n in nodes if n.type == 'BSDF_PRINCIPLED')
    where, brick = nodes.new('ShaderNodeNewGeometry'), nodes.new('ShaderNodeTexBrick')
    source = where.outputs['Position']
    if upright:
        split, join = nodes.new('ShaderNodeSeparateXYZ'), nodes.new('ShaderNodeCombineXYZ')
        links.new(source, split.inputs[0])
        links.new(split.outputs['X'], join.inputs['X'])
        links.new(split.outputs['Z'], join.inputs['Y'])
        source = join.outputs[0]
    links.new(source, brick.inputs['Vector'])
    brick.offset = offset
    for key, value in {'Color1': rgb(first), 'Color2': rgb(second), 'Mortar': rgb(gap), 'Scale': 1, 'Mortar Size': joint, 'Brick Width': width, 'Row Height': height}.items():
        brick.inputs[key].default_value = value
    links.new(brick.outputs['Color'], shader.inputs['Base Color'])
    return made


glow_nodes = {}


def glow(room, colour='#ffd3a1', strength=14):
    """A lamp surface that only shines while its room is on."""
    made = material(f'glow-{room}-{strength}', '#efe4da', 0.4)
    shader = next(n for n in made.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    shader.inputs['Emission Color'].default_value = rgb(colour)
    shader.inputs['Emission Strength'].default_value = 0
    glow_nodes.setdefault(room, []).append((shader, strength))
    return made


WALL = material('plaster', '#f3e8ee', 0.9, bump=(60, 0.08))
SHELL = material('render', '#efe3ea', 0.85, bump=(40, 0.2))
CUT = material('cut edge', '#fbf6fa', 0.8)
PLUM, PLUM_DEEP = material('plum', '#5b2560', 0.45, coat=0.2), material('deep plum', '#3a1640', 0.5)
MAUVE = material('mauve', '#b79ab6', 0.85)
CORAL, CORAL_CLOTH = material('coral', '#ff6f59', 0.35, coat=0.4), material('coral cloth', '#f0644f', 0.95, bump=(180, 0.35))
CREAM_CLOTH, PLUM_CLOTH = material('cream cloth', '#f4e6da', 0.95, bump=(150, 0.3)), material('plum cloth', '#6d3272', 0.95, bump=(150, 0.3))
WHITE, WHITE_GLOSS = material('white', '#f7f2f5', 0.5), material('ceramic', '#fbf8fa', 0.12, coat=0.6)
OAK, WALNUT = material('oak', '#c08a58', 0.5, bump=(14, 0.15)), material('walnut', '#6e452e', 0.45, bump=(14, 0.15))
BRASS, BLACK, STEEL = material('brass', '#d9a441', 0.25, 1), material('black', '#1c1220', 0.4), material('steel', '#b9b4bd', 0.3, 1)
SCREEN = material('screen', '#120a16', 0.08, coat=1)
LEAF, LEAF_DARK = material('leaf', '#7d5a7f', 0.7), material('leaf dark', '#54305a', 0.75)
LAWN = material('lawn', '#4a2350', 1, bump=(45, 0.9))
STONE = material('stone', '#cdbcca', 0.9, bump=(30, 0.4))
ROOF = bricks('roof', '#7a3a4c', '#8a4456', '#42202f', 0.34, 0.2, 0.014, 0.75)
FLOOR = bricks('floorboards', '#b98253', '#a9744a', '#5d3b26', 1.5, 0.17, 0.006, 0.4)
TILE_FLOOR = bricks('floor tiles', '#e9dde5', '#dccbd8', '#a78ea6', 0.42, 0.42, 0.012, 0.25, offset=0)
TILE_WALL = bricks('wall tiles', '#e6b8ae', '#e0ab9f', '#f7ebe6', 0.3, 0.15, 0.01, 0.18, upright=True)
TILE_KITCHEN = bricks('kitchen tiles', '#fbf3ef', '#f1e4df', '#d5bfc8', 0.24, 0.12, 0.01, 0.2, upright=True)
NIGHT = material('night glass', '#33254a', 0.08, coat=1)


# ---------- shapes
def finish(thing, mat, bevel=0.0, smooth=True, soft=0):
    thing.data.materials.append(mat)
    if bevel:
        mod = thing.modifiers.new('bevel', 'BEVEL')
        mod.width, mod.segments = bevel, 3
    if soft:
        mod = thing.modifiers.new('soft', 'SUBSURF')
        mod.levels = mod.render_levels = soft
    if smooth:
        for face in thing.data.polygons:
            face.use_smooth = True
        if bevel and not soft:
            thing.modifiers['bevel'].harden_normals = True
    return thing


def box(x, y, z, w, d, h, mat, bevel=0.015, turn=(0, 0, 0), soft=0):
    """x and y are the centre, z is the underside."""
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z + h / 2), rotation=turn)
    thing = bpy.context.object
    thing.scale = (w, d, h)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(thing, mat, min(bevel, min(w, d, h) * 0.45), soft=soft)


def pillow(x, y, z, w, d, h, mat, turn=(0, 0, 0)):
    return box(x, y, z, w, d, h, mat, min(w, d, h) * 0.42, turn, soft=2)


def tube(x, y, z, radius, height, mat, top=None, turn=(0, 0, 0), bevel=0.006, sides=48):
    bpy.ops.mesh.primitive_cone_add(vertices=sides, radius1=radius, radius2=radius if top is None else top, depth=height, location=(x, y, z + height / 2), rotation=turn)
    return finish(bpy.context.object, mat, bevel)


def ball(x, y, z, radius, mat, squash=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=24, radius=radius, location=(x, y, z))
    bpy.context.object.scale = squash
    return finish(bpy.context.object, mat)


def wire(points, radius, mat):
    curve = bpy.data.curves.new('wire', 'CURVE')
    curve.dimensions, curve.bevel_depth, curve.bevel_resolution = '3D', radius, 4
    line = curve.splines.new('BEZIER')
    line.bezier_points.add(len(points) - 1)
    for spot, place in zip(line.bezier_points, points):
        spot.co = place
        spot.handle_left_type = spot.handle_right_type = 'AUTO'
    thing = bpy.data.objects.new('wire', curve)
    scene.collection.objects.link(thing)
    curve.materials.append(mat)
    return thing


def slab(points, y, depth, mat, bevel=0.0):
    """A flat outline in x and z, given thickness from y backwards."""
    count = len(points)
    verts = [(x, y, z) for x, z in points] + [(x, y + depth, z) for x, z in points]
    faces = [tuple(range(count)), tuple(range(2 * count - 1, count - 1, -1))]
    faces += [(i, i + count, (i + 1) % count + count, (i + 1) % count) for i in range(count)]
    mesh = bpy.data.meshes.new('slab')
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    thing = bpy.data.objects.new('slab', mesh)
    scene.collection.objects.link(thing)
    return finish(thing, mat, bevel, smooth=False)


def dome(x, y, z, radius, mat, inside):
    """The pendant shade from the top of the homepage."""
    profile = [(0.16, 0.62), (0.3, 0.6), (0.62, 0.47), (0.86, 0.25), (1, 0)]
    steps, verts, faces = 48, [], []
    for r, h in profile:
        verts += [(x + math.cos(a) * r * radius, y + math.sin(a) * r * radius, z + h * radius) for a in (2 * math.pi * i / steps for i in range(steps))]
    for ring in range(len(profile) - 1):
        for i in range(steps):
            j = (i + 1) % steps
            faces.append((ring * steps + i, (ring + 1) * steps + i, (ring + 1) * steps + j, ring * steps + j))
    mesh = bpy.data.meshes.new('dome')
    mesh.from_pydata(verts, [], faces)
    thing = bpy.data.objects.new('dome', mesh)
    scene.collection.objects.link(thing)
    finish(thing, mat)
    shell = thing.modifiers.new('shell', 'SOLIDIFY')
    shell.thickness = 0.012
    mod = thing.modifiers.new('soft', 'SUBSURF')
    mod.levels = mod.render_levels = 1


lights = {}


def lamp(room, x, y, z, power, size=0.12, colour='#ffc48a', area=None, aim=None):
    data = bpy.data.lights.new(f'light-{room}', 'AREA' if area else 'POINT')
    data.color = rgb(colour)[:3]
    if area:
        data.shape, data.size, data.size_y = 'RECTANGLE', *area
    else:
        data.shadow_soft_size = size
    thing = bpy.data.objects.new(data.name, data)
    thing.location = (x, y, z)
    if aim:
        thing.rotation_euler = aim
    thing.visible_camera = False
    scene.collection.objects.link(thing)
    lights.setdefault(room, []).append((data, power))


def pendant(room, x, y, ceiling, drop, radius, power, shade=CORAL):
    low = ceiling - drop
    wire([(x, y, ceiling), (x, y, low + radius * 0.6)], 0.012, BLACK)
    tube(x, y, low + radius * 0.58, radius * 0.17, radius * 0.24, BRASS)
    dome(x, y, low, radius, shade, WHITE)
    ball(x, y, low + radius * 0.12, radius * 0.3, glow(room, strength=22))
    lamp(room, x, y, low - 0.06, power, radius * 0.3)


def picture(x, y, z, w, h, art, frame=BRASS):
    box(x, y, z, w, 0.04, h, frame, 0.006)
    box(x, y - 0.022, z + 0.04, w - 0.08, 0.02, h - 0.08, art, 0.002)


def window(x, y, z, w, h):
    box(x, y - 0.02, z, w, 0.08, h, WHITE, 0.01)
    for side in (-1, 1):
        box(x + side * w / 4, y - 0.06, z + 0.06, w / 2 - 0.09, 0.02, h - 0.12, NIGHT, 0.002)
    box(x, y - 0.09, z - 0.05, w + 0.16, 0.16, 0.05, WHITE, 0.01)


def curtains(x, y, z, w, h, mat):
    wire([(x - w / 2 - 0.3, y - 0.14, z + h), (x + w / 2 + 0.3, y - 0.14, z + h)], 0.014, BRASS)
    for side in (-1, 1):
        for fold in range(5):
            tube(x + side * (w / 2 + 0.2 - fold * 0.075), y - 0.14, z, 0.05, h, mat, sides=20)


def plant(x, y, z, size, pot=CORAL):
    tube(x, y, z, size * 0.24, size * 0.4, pot, top=size * 0.3)
    for i in range(13):
        turn, lean = i * 2.4, 0.25 + 0.55 * random.random()
        reach = size * (0.55 + 0.5 * random.random())
        bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=0.5, location=(x + math.cos(turn) * math.sin(lean) * reach * 0.5, y + math.sin(turn) * math.sin(lean) * reach * 0.5, z + size * 0.4 + math.cos(lean) * reach * 0.5), rotation=(0, lean, turn))
        leaf = bpy.context.object
        leaf.scale = (size * 0.03, size * 0.2, reach)
        finish(leaf, LEAF if i % 3 else LEAF_DARK)


def books(x, y, z, length, height=0.26):
    at = x
    while at < x + length:
        thick = random.uniform(0.025, 0.055)
        box(at + thick / 2, y, z, thick * 0.92, 0.17, height * random.uniform(0.75, 1), random.choice([PLUM, CORAL, CREAM_CLOTH, MAUVE, WALNUT, WHITE]), 0.004)
        at += thick


# ---------- the building
W, D, H, T = 5.0, 3.8, 2.7, 0.16
UP = H + 0.2
TOP = UP + H
APEX = TOP + 0.2 + 3.0

box(0, D / 2, -0.12, 2 * W + 2 * T, D, 0.12, STONE, 0.02)
for left, right, mat in [(-W, -1.1, FLOOR), (-1.1, 1.1, TILE_FLOOR), (1.1, W, FLOOR)]:
    box((left + right) / 2, D / 2, 0, right - left, D, 0.03, mat, 0)
box(-W / 2, D / 2, UP, W, D, 0.03, FLOOR, 0)
box(W / 2, D / 2, UP, W, D, 0.03, TILE_FLOOR, 0)
box(0, D / 2, TOP + 0.2, 2 * W, D, 0.03, FLOOR, 0)
for z in (H, TOP):
    box(0, D / 2, z, 2 * W, D, 0.2, CUT, 0)
for x in (-W - T / 2, W + T / 2):
    box(x, D / 2, 0, T, D + 0.02, TOP + 0.2, SHELL, 0.01)
for x in (-1.1, 1.1):
    box(x, D / 2, 0, 0.12, D, H, WALL, 0)
box(0, D / 2, UP, 0.12, D, H, WALL, 0)
# back walls, one colour for each room
box(-3.05, D + 0.06, 0, 3.9, 0.12, H, material('living wall', '#8d5c8f', 0.9, bump=(60, 0.08)), 0)
box(0, D + 0.06, 0, 2.2, 0.12, H, WALL, 0)
box(3.05, D + 0.06, 0, 3.9, 0.12, H, TILE_KITCHEN, 0)
box(-W / 2, D + 0.06, UP, W, 0.12, H, material('bedroom wall', '#d99a8d', 0.9, bump=(60, 0.08)), 0)
box(W / 2, D + 0.06, UP, W, 0.12, H, TILE_WALL, 0)
slab([(-W, TOP + 0.2), (W, TOP + 0.2), (0, APEX)], D, 0.12, material('loft wall', '#c9a27c', 0.8, bump=(12, 0.2)))
# roof, open at the front
slope = math.atan2(APEX - TOP - 0.2, W)
length = math.hypot(APEX - TOP - 0.2, W) + 0.55
for side in (-1, 1):
    middle = Vector((side * (length / 2) * math.cos(slope), D / 2 - 0.05, APEX - (length / 2) * math.sin(slope)))
    for lift, thick, mat in ((0.0, 0.14, CUT), (0.14, 0.08, ROOF)):
        out = Vector((side * math.sin(slope), 0, math.cos(slope))) * (lift + thick / 2)
        bpy.ops.mesh.primitive_cube_add(size=1, location=middle + out, rotation=(0, side * slope, 0))
        plate = bpy.context.object
        plate.scale = (length, D + 0.3, thick)
        finish(plate, mat, smooth=False)
for z in (0.55, 1.35, 2.1):
    half = W * (1 - z / 3.0)
    box(0, D - 0.03, TOP + 0.2 + z, 2 * half, 0.06, 0.06, WALNUT, 0.01)
box(2.7, D * 0.65, TOP + 1.3, 0.62, 0.62, 1.7, STONE, 0.02)
box(2.7, D * 0.65, TOP + 3.0, 0.76, 0.76, 0.12, CUT, 0.02)
for dx in (-0.14, 0.16):
    tube(2.7 + dx, D * 0.65, TOP + 3.1, 0.1, 0.3, ROOF, top=0.08)

# ---------- living room
box(-3.05, 1.55, 0.03, 3.0, 2.0, 0.03, CREAM_CLOTH, 0.012)
box(-3.05, 1.55, 0.05, 2.7, 1.7, 0.016, PLUM_CLOTH, 0.006)
box(-3.2, 2.75, 0.16, 2.3, 0.95, 0.26, CORAL_CLOTH, 0.07)
for x in (-3.72, -2.68):
    pillow(x, 2.62, 0.4, 1.02, 0.86, 0.24, CORAL_CLOTH)
    pillow(x, 3.06, 0.55, 1.0, 0.3, 0.62, CORAL_CLOTH, (-0.16, 0, 0))
for x in (-4.42, -1.98):
    box(x, 2.72, 0.14, 0.24, 1.0, 0.56, CORAL_CLOTH, 0.09)
pillow(-4.05, 2.6, 0.62, 0.46, 0.17, 0.44, CREAM_CLOTH, (-0.35, 0.1, 0.25))
pillow(-2.35, 2.6, 0.62, 0.46, 0.17, 0.44, PLUM_CLOTH, (-0.35, -0.1, -0.25))
for x in (-4.3, -2.1):
    for y in (2.35, 3.1):
        tube(x, y, 0.03, 0.03, 0.14, WALNUT)
tube(-3.15, 1.35, 0.36, 0.52, 0.05, WALNUT, bevel=0.015)
for a in range(3):
    tube(-3.15 + 0.3 * math.cos(a * 2.1), 1.35 + 0.3 * math.sin(a * 2.1), 0.06, 0.022, 0.31, BRASS)
box(-3.28, 1.35, 0.41, 0.34, 0.24, 0.035, PLUM, 0.005, (0, 0, 0.3))
tube(-2.92, 1.28, 0.41, 0.05, 0.09, WHITE_GLOSS)
window(-3.2, D, 1.15, 1.5, 1.15)
curtains(-3.2, D, 0.95, 1.5, 1.5, CREAM_CLOTH)
plant(-4.55, 1.1, 0.03, 1.15)
box(-1.38, 1.95, 0.03, 0.38, 1.5, 0.5, OAK, 0.02)
box(-1.24, 1.95, 0.72, 0.05, 1.35, 0.78, SCREEN, 0.012)
picture(-1.72, D, 1.35, 0.5, 0.7, CORAL)
pendant('living', -3.15, 1.5, H, 0.95, 0.42, 95)

# ---------- hall
for i in range(9):
    box(0.52, 1.35 + i * 0.27, 0.03, 0.98, 0.29, 0.2 * (i + 1), WHITE, 0.008)
    box(0.52, 1.335 + i * 0.27, 0.2 * (i + 1) + 0.03, 1.0, 0.31, 0.035, WALNUT, 0.01)
    tube(0.06, 1.35 + i * 0.27, 0.2 * (i + 1) + 0.06, 0.014, 0.72, WHITE, sides=16)
wire([(0.06, 1.3, 0.98), (0.06, 3.55, 2.62)], 0.03, WALNUT)
tube(0.06, 1.22, 0.03, 0.045, 1.02, WALNUT)
box(-0.58, D - 0.05, 0.03, 0.8, 0.08, 1.95, PLUM, 0.01)
box(-0.58, D - 0.1, 1.2, 0.5, 0.03, 0.55, NIGHT, 0.005)
ball(-0.28, D - 0.13, 1.0, 0.035, BRASS)
box(-0.55, 1.6, 0.03, 0.62, 2.2, 0.018, CORAL_CLOTH, 0.006)
# fuse board on the left wall
box(-0.98, 1.35, 1.35, 0.1, 0.72, 0.5, WHITE, 0.02)
box(-0.925, 1.35, 1.47, 0.02, 0.6, 0.24, MAUVE, 0.004)
for i in range(6):
    box(-0.905, 1.12 + i * 0.092, 1.53, 0.03, 0.055, 0.11, CORAL if i == 2 else BLACK, 0.004)
pendant('hall', -0.5, 1.5, H, 0.55, 0.22, 48, BRASS)

# ---------- kitchen
box(3.0, 3.42, 0.03, 3.5, 0.62, 0.84, PLUM, 0.012)
box(3.0, 3.4, 0.87, 3.56, 0.68, 0.05, WHITE_GLOSS, 0.012)
for i in range(5):
    box(1.62 + i * 0.7, 3.095, 0.12, 0.66, 0.025, 0.7, PLUM, 0.01)
    box(1.62 + i * 0.7, 3.07, 0.72, 0.22, 0.02, 0.02, BRASS, 0.006)
for x in (1.62, 2.32):
    box(x, 3.58, 1.62, 0.68, 0.4, 0.78, WHITE, 0.012)
    box(x, 3.365, 1.68, 0.18, 0.02, 0.02, BRASS, 0.006)
box(3.85, 3.62, 1.72, 0.9, 0.3, 0.035, OAK, 0.008)
for i, mat in enumerate([CORAL, WHITE_GLOSS, PLUM, WHITE_GLOSS, BRASS]):
    tube(3.52 + i * 0.17, 3.6, 1.755, 0.055, 0.12 + 0.05 * (i % 3), mat)
box(3.05, 3.55, 1.7, 0.6, 0.45, 0.18, STEEL, 0.02)
box(3.05, 3.65, 1.88, 0.28, 0.24, 0.82, STEEL, 0.01)
box(3.05, 3.35, 0.925, 0.62, 0.46, 0.012, SCREEN, 0.004)
tube(2.92, 3.3, 0.94, 0.12, 0.14, CORAL)
box(3.05, 3.07, 0.2, 0.6, 0.03, 0.52, SCREEN, 0.01)
wire([(1.95, 3.6, 0.92), (1.95, 3.6, 1.25), (1.95, 3.42, 1.3), (1.95, 3.35, 1.18)], 0.018, BRASS)
box(4.62, 3.36, 0.03, 0.66, 0.72, 1.95, CREAM_CLOTH, 0.05)
wire([(4.36, 2.98, 0.95), (4.36, 2.98, 1.6)], 0.016, BRASS)
box(3.0, 1.6, 0.03, 2.1, 0.75, 0.86, WHITE, 0.012)
box(3.0, 1.6, 0.89, 2.3, 0.95, 0.055, WALNUT, 0.015)
for i, x in enumerate((2.3, 3.0, 3.7)):
    tube(x, 0.85, 0.62, 0.18, 0.06, CORAL_CLOTH, bevel=0.02)
    for a in range(4):
        tube(x + 0.12 * math.cos(a * 1.571 + 0.78), 0.85 + 0.12 * math.sin(a * 1.571 + 0.78), 0.03, 0.014, 0.6, BRASS, sides=16)
tube(3.45, 1.6, 0.945, 0.17, 0.08, WHITE_GLOSS, top=0.22)
for i in range(5):
    ball(3.45 + 0.09 * math.cos(i * 1.3), 1.6 + 0.09 * math.sin(i * 1.3), 1.05, 0.055, CORAL if i % 2 else BRASS)
box(2.45, 1.6, 0.945, 0.42, 0.28, 0.03, OAK, 0.008)
pendant('kitchen', 2.5, 1.6, H, 0.95, 0.24, 46)
pendant('kitchen', 3.5, 1.6, H, 0.95, 0.24, 46)
box(1.97, 3.44, 1.6, 1.3, 0.04, 0.018, glow('kitchen', '#ffe2bd', 8), 0)
lamp('kitchen', 1.97, 3.42, 1.58, 14, area=(1.3, 0.08))

# ---------- bedroom
z = UP + 0.03
box(-2.9, 1.7, z, 3.4, 2.3, 0.025, CREAM_CLOTH, 0.01)
box(-2.75, 2.55, z + 0.12, 2.0, 2.2, 0.24, WALNUT, 0.03)
box(-2.75, 3.66, z + 0.1, 2.15, 0.12, 1.15, PLUM_CLOTH, 0.05)
pillow(-2.75, 2.5, z + 0.3, 1.98, 2.15, 0.34, CREAM_CLOTH)
pillow(-2.75, 2.12, z + 0.38, 2.12, 1.5, 0.32, PLUM_CLOTH)
pillow(-2.75, 1.75, z + 0.46, 2.16, 0.62, 0.28, CORAL_CLOTH)
for x in (-3.23, -2.27):
    pillow(x, 3.3, z + 0.58, 0.78, 0.26, 0.46, CREAM_CLOTH, (-0.45, 0, 0))
pillow(-2.75, 3.05, z + 0.6, 0.55, 0.2, 0.34, CORAL_CLOTH, (-0.5, 0, 0))
for x in (-4.2, -1.3):
    box(x, 3.4, z, 0.52, 0.45, 0.52, OAK, 0.02)
    ball(x + 0.1, 3.165, z + 0.3, 0.022, BRASS)
    tube(x, 3.42, z + 0.52, 0.09, 0.03, BRASS)
    tube(x, 3.42, z + 0.55, 0.014, 0.22, BRASS)
    tube(x, 3.42, z + 0.74, 0.17, 0.26, glow('bedroom', strength=5), top=0.11, bevel=0)
    lamp('bedroom', x, 3.1, z + 0.95, 30, 0.12)
picture(-3.3, D, UP + 1.55, 0.62, 0.8, PLUM)
picture(-2.5, D, UP + 1.65, 0.75, 0.6, CREAM_CLOTH)
box(-0.42, 2.6, z, 0.66, 1.6, 2.1, WHITE, 0.02)
for y in (2.2, 3.0):
    box(-0.765, y, z + 0.06, 0.025, 0.76, 1.98, CREAM_CLOTH, 0.01)
box(-4.55, 1.6, z, 0.55, 0.9, 0.42, CORAL_CLOTH, 0.08)
lamp('bedroom', -2.9, 1.3, TOP - 0.25, 34, 0.25)
tube(-2.9, 1.5, TOP - 0.09, 0.3, 0.09, glow('bedroom', strength=6), bevel=0.02)

# ---------- bathroom
bpy.ops.mesh.primitive_uv_sphere_add(segments=56, ring_count=28, radius=1, location=(1.75, 2.35, z + 0.62))
tub = bpy.context.object
tub.scale = (1.05, 0.52, 0.56)
bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
tub.data.vertices.foreach_set('co', [c for v in tub.data.vertices for c in (v.co.x, v.co.y, min(v.co.z, 0.0))])
top = [f.index for f in tub.data.polygons if all(abs(tub.data.vertices[i].co.z) < 1e-5 for i in f.vertices)]
import bmesh
work = bmesh.new()
work.from_mesh(tub.data)
work.faces.ensure_lookup_table()
bmesh.ops.delete(work, geom=[work.faces[i] for i in top], context='FACES')
work.to_mesh(tub.data)
work.free()
finish(tub, WHITE_GLOSS)
rim = tub.modifiers.new('rim', 'SOLIDIFY')
rim.thickness = 0.06
box(1.75, 2.35, z, 1.1, 0.5, 0.1, BRASS, 0.03)
tube(1.75, 2.35, z + 0.46, 0.8, 0.02, material('water', '#d9c3dd', 0.05, coat=1), bevel=0).scale = (1.12, 0.52, 1)
wire([(2.95, 2.6, z), (2.95, 2.6, z + 1.0), (2.8, 2.55, z + 1.08), (2.66, 2.5, z + 0.95)], 0.022, BRASS)
box(1.75, 1.35, z, 1.2, 0.7, 0.03, PLUM_CLOTH, 0.012)
box(3.75, 3.45, z + 0.45, 1.3, 0.55, 0.42, WALNUT, 0.02)
tube(3.75, 3.4, z + 0.87, 0.24, 0.13, WHITE_GLOSS, top=0.3)
wire([(3.75, 3.7, z + 0.87), (3.75, 3.7, z + 1.2), (3.75, 3.52, z + 1.2)], 0.018, BRASS)
tube(3.75, D - 0.03, z + 1.62, 0.5, 0.05, BRASS, turn=(math.pi / 2, 0, 0))
tube(3.75, D - 0.055, z + 1.62, 0.47, 0.05, material('mirror', '#efe8f0', 0.18, 1), turn=(math.pi / 2, 0, 0))
tube(4.2, 3.4, z + 0.87, 0.05, 0.2, CORAL)
box(4.72, 2.1, z + 0.4, 0.24, 0.5, 0.48, WHITE_GLOSS, 0.05)
tube(4.4, 2.1, z, 0.2, 0.4, WHITE_GLOSS, top=0.27, bevel=0.03)
tube(4.38, 2.1, z + 0.4, 0.28, 0.05, WHITE_GLOSS, bevel=0.02)
wire([(0.9, D - 0.12, z + 1.55), (1.6, D - 0.12, z + 1.55)], 0.016, BRASS)
box(1.25, D - 0.13, z + 0.95, 0.5, 0.05, 0.62, CORAL_CLOTH, 0.02)
plant(0.5, 3.35, z, 0.95, WHITE_GLOSS)
for x in (3.12, 4.38):
    tube(x, D - 0.12, z + 1.45, 0.055, 0.34, glow('bathroom', '#ffe6c9', 12))
lamp('bathroom', 3.75, 3.0, z + 1.75, 30, 0.3, '#ffd9ae')
tube(1.9, 1.7, TOP - 0.08, 0.34, 0.08, glow('bathroom', '#ffe6c9', 7), bevel=0.02)
lamp('bathroom', 1.9, 1.6, TOP - 0.3, 62, 0.3, '#ffd9ae')

# ---------- loft
z = TOP + 0.23
box(-0.2, 2.6, z + 0.68, 1.9, 0.75, 0.05, OAK, 0.012)
for x in (-1.05, 0.65):
    for y in (2.3, 2.9):
        box(x, y, z, 0.05, 0.05, 0.68, BLACK, 0.006)
box(-0.2, 2.85, z + 0.86, 0.95, 0.04, 0.56, SCREEN, 0.012)
box(-0.2, 2.87, z + 0.73, 0.08, 0.06, 0.2, STEEL, 0.01)
box(-0.2, 2.42, z + 0.73, 0.55, 0.18, 0.02, WHITE, 0.006)
tube(0.45, 2.5, z + 0.73, 0.05, 0.1, CORAL)
books(-1.02, 2.75, z + 0.73, 0.3)
tube(-0.2, 1.75, z + 0.42, 0.26, 0.09, CORAL_CLOTH, bevel=0.03)
pillow(-0.2, 1.52, z + 0.56, 0.5, 0.12, 0.5, CORAL_CLOTH, (0.12, 0, 0))
tube(-0.2, 1.75, z + 0.06, 0.03, 0.38, STEEL)
for a in range(5):
    box(-0.2 + 0.15 * math.cos(a * 1.257), 1.75 + 0.15 * math.sin(a * 1.257), z + 0.03, 0.3, 0.04, 0.04, BLACK, 0.01, (0, 0, a * 1.257))
for x, y, s, mat in [(-2.5, 2.7, 0.62, OAK), (-2.45, 2.7, 0.44, CORAL), (-3.15, 2.5, 0.5, OAK), (1.75, 2.8, 0.7, PLUM), (2.5, 2.6, 0.52, OAK)]:
    box(x, y, z + (0.62 if s == 0.44 else 0), s * 1.25, s, s, mat, 0.02, (0, 0, random.uniform(-0.2, 0.2)))
box(-0.2, 1.8, z, 2.2, 1.3, 0.02, MAUVE, 0.008)
pendant('loft', 0.1, 1.5, APEX - 0.12, 1.0, 0.3, 80)

# ---------- outside
bpy.ops.mesh.primitive_cylinder_add(vertices=160, radius=1, depth=0.5, location=(1.4, 1.6, -0.37))
base = bpy.context.object
base.scale = (9.0, 5.0, 1)
bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
finish(base, LAWN, 0.12)
bpy.ops.mesh.primitive_cylinder_add(vertices=160, radius=1, depth=0.3, location=(1.4, 1.6, -0.7))
under = bpy.context.object
under.scale = (8.8, 4.8, 1)
bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
finish(under, WALNUT, 0.08)
box(7.45, 1.5, -0.13, 3.3, 4.6, 0.05, STONE, 0.02)
for i in range(6):
    box(-0.55 + 0.1 * math.sin(i * 1.7), -0.45 - i * 0.48, -0.13, 0.95, 0.38, 0.05, STONE, 0.02, (0, 0, random.uniform(-0.05, 0.05)))


def shrub(x, y, size, mat=LEAF_DARK):
    for i in range(7):
        a = i * 0.9
        ball(x + math.cos(a) * size * 0.42, y + math.sin(a) * size * 0.36, -0.12 + size * (0.42 + 0.22 * (i % 3)), size * 0.44, mat)


def tree(x, y, tall, size):
    tube(x, y, -0.15, 0.09, tall, WALNUT, top=0.06)
    for i in range(9):
        a = i * 2.4
        ball(x + math.cos(a) * size * 0.5, y + math.sin(a) * size * 0.45, tall + size * (0.25 * (i % 4) - 0.1), size * 0.52, LEAF_DARK if i % 2 else LEAF)


tree(-6.5, 2.6, 1.9, 1.1)
shrub(-5.7, 0.7, 0.6)
shrub(-6.5, 0.1, 0.45, LEAF)
shrub(-2.3, -0.5, 0.36, LEAF)
shrub(-3.3, -0.55, 0.46)
shrub(2.4, -0.55, 0.42)
shrub(3.2, -0.5, 0.33, LEAF)
tree(8.7, 4.4, 1.6, 0.9)

# car, side on, with a soft toy shape
cx, cy = 7.5, 1.15
box(cx, cy, 0.12, 2.75, 1.25, 0.52, CORAL, 0.2, soft=1)
box(cx + 0.1, cy, 0.5, 1.75, 1.1, 0.62, CORAL, 0.26, soft=1)
for x, w in ((cx - 0.28, 0.62), (cx + 0.45, 0.62)):
    box(x, cy - 0.545, 0.64, w, 0.06, 0.3, SCREEN, 0.04)
box(cx - 0.79, cy, 0.62, 0.1, 0.86, 0.34, SCREEN, 0.03, (0, 0.42, 0))
for x in (cx - 0.86, cx + 0.86):
    for y in (cy - 0.56, cy + 0.56):
        tube(x, y, 0.12 - 0.1, 0.28, 0.2, BLACK, turn=(math.pi / 2, 0, 0), bevel=0.05)
        tube(x, y - 0.03 if y < cy else y, 0.02, 0.15, 0.2, STEEL, turn=(math.pi / 2, 0, 0), bevel=0.02)
for y in (cy - 0.4, cy + 0.4):
    ball(cx - 1.35, y, 0.45, 0.1, glow('outside', '#fff0d8', 10), (0.5, 1, 1))
# charger and its cable
box(W + T + 0.07, 1.2, 0.95, 0.14, 0.4, 0.58, WHITE, 0.04)
box(W + T + 0.15, 1.2, 1.32, 0.02, 0.2, 0.05, glow('outside', '#ff7a66', 9), 0.004)
wire([(W + T + 0.12, 1.12, 1.0), (W + T + 0.3, 0.85, 0.2), (5.75, 0.5, -0.04), (6.05, 0.42, 0.12), (cx - 1.0, cy - 0.62, 0.42)], 0.026, BLACK)
# wall lantern
box(W + T + 0.05, 0.45, 2.05, 0.1, 0.2, 0.32, BLACK, 0.01)
tube(W + T + 0.28, 0.45, 2.0, 0.09, 0.26, glow('outside', strength=20), top=0.12)
tube(W + T + 0.28, 0.45, 2.26, 0.17, 0.1, BLACK, top=0.03)
lamp('outside', W + T + 0.42, 0.3, 2.05, 75, 0.12)
for x, y in ((-1.3, -1.0), (0.2, -2.0), (-1.3, -2.6), (-4.6, -0.9), (4.3, -0.9)):
    tube(x, y, -0.13, 0.045, 0.42, BLACK)
    tube(x, y, 0.27, 0.055, 0.09, glow('outside', strength=16))
    tube(x, y, 0.36, 0.09, 0.03, BLACK)
    lamp('outside', x, y - 0.02, 0.5, 9, 0.07)

# ---------- moonlight, camera, output
scene.world = scene.world or bpy.data.worlds.new('night')
scene.world.use_nodes = True
sky = next(n for n in scene.world.node_tree.nodes if n.type == 'BACKGROUND')
sky.inputs['Color'].default_value = rgb('#8a6fb8')
sky.inputs['Strength'].default_value = 0.13
moon = bpy.data.lights.new('moon', 'SUN')
moon.energy, moon.angle, moon.color = 0.5, 0.08, rgb('#b9a8ff')[:3]
moon_at = bpy.data.objects.new('moon', moon)
moon_at.rotation_euler = (math.radians(52), 0, math.radians(38))
scene.collection.objects.link(moon_at)

target = Vector((1.4, 1.2, 3.72))
view = bpy.data.cameras.new('camera')
view.lens, view.sensor_width = 65, 36
camera = bpy.data.objects.new('camera', view)
camera.location = (7.4, -31.5, 9.0)
camera.rotation_euler = (target - camera.location).to_track_quat('-Z', 'Y').to_euler()
scene.collection.objects.link(camera)
scene.camera = camera

scene.render.engine = 'CYCLES'
scene.cycles.device = 'CPU'
scene.cycles.samples = args.samples
scene.cycles.use_adaptive_sampling = True
scene.cycles.adaptive_threshold = 0.03
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 6
scene.cycles.sample_clamp_indirect = 4
scene.render.use_persistent_data = True
scene.render.threads_mode, scene.render.threads = 'FIXED', 6
scene.render.film_transparent = True
scene.render.resolution_x, scene.render.resolution_y = args.width, round(args.width * 0.66)
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'WEBP'
scene.render.image_settings.color_mode = 'RGBA'
scene.render.image_settings.quality = 86
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Base Contrast'
scene.view_settings.exposure = 0.6

out = Path(args.out).resolve()
out.mkdir(parents=True, exist_ok=True)
bpy.context.view_layer.update()


def outline(points):
    seen = [world_to_camera_view(scene, camera, Vector(p)) for p in points]
    return [[round(p.x * 1000, 1), round((1 - p.y) * 660, 1)] for p in seen]


def front(left, right, low, high):
    return outline([(left, 0, low), (right, 0, low), (right, 0, high), (left, 0, high)])


(out / 'rooms.json').write_text(json.dumps({
    'loft': outline([(-W, 0, TOP + 0.2), (W, 0, TOP + 0.2), (0, 0, APEX)]),
    'bedroom': front(-W, 0, UP, TOP),
    'bathroom': front(0, W, UP, TOP),
    'living': front(-W, -1.1, 0, H),
    'hall': front(-1.1, 1.1, 0, H),
    'kitchen': front(1.1, W, 0, H),
    'outside': outline([(W + T, 0, -0.1), (9.6, -1.2, -0.1), (9.6, 2.6, 2.4), (W + T, 0, 2.9)]),
}))

for name in args.only.split(',') if args.only else ['dark', *lights]:
    lit = lights if name == 'all' else [name]
    for room, group in lights.items():
        for data, power in group:
            data.energy = power if room in lit else 0
    for room, group in glow_nodes.items():
        for shader, strength in group:
            shader.inputs['Emission Strength'].default_value = strength if room in lit else 0
    scene.render.filepath = str(out / f'{name}.webp')
    bpy.ops.render.render(write_still=True)
    print('RENDERED', name, flush=True)
