"""Materials and shapes shared by the Blender scripts in this folder. Importing it empties the scene."""
import math
import bpy
from mathutils import Vector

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


# ---------- studio
def studio(width, height, samples):
    """A see-through background, soft light from the sky, and a camera, which it returns."""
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
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.cycles.sample_clamp_indirect = 4
    scene.render.threads_mode, scene.render.threads = 'FIXED', 6
    scene.render.film_transparent = True
    scene.render.resolution_x, scene.render.resolution_y = width, height
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = 'WEBP'
    scene.render.image_settings.color_mode = 'RGBA'
    scene.render.image_settings.quality = 88
    scene.view_settings.view_transform = 'AgX'
    scene.view_settings.look = 'AgX - Punchy'
    scene.view_settings.exposure = 0.6
    return camera


def three_lights():
    light((-4, -5, 6), 640, '#fff1e2', 3)
    light((5, -4, 1), 160, '#ffb7a6', 4)
    light((3, 5, 5), 420, '#c9a4ff', 3)


def clear(camera):
    for item in [o for o in bpy.data.objects if o.name != camera.name]:
        bpy.data.objects.remove(item, do_unlink=True)


def point(camera, lens, place, aim):
    camera.data.lens, camera.location = lens, place
    camera.rotation_euler = (Vector(aim) - Vector(place)).to_track_quat('-Z', 'Y').to_euler()
