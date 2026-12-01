"""Build the COLOR MIX SNAKE game as a polished 3D diorama in Blender 5.3."""
import bpy
import math
import random
from mathutils import Vector, Quaternion, Matrix

# ---------------------------------------------------------------- setup
for obj in list(bpy.data.objects):
    bpy.data.objects.remove(obj, do_unlink=True)
for block in (bpy.data.meshes, bpy.data.materials, bpy.data.curves, bpy.data.cameras, bpy.data.lights):
    for item in list(block):
        if item.users == 0:
            block.remove(item)

scene = bpy.context.scene
BOARD_Z = 0.36
OUT_DIR = r"C:\Users\Administrator\Documents\Corvexis\public\snake-game\Color Snake 3D"

random.seed(7)


# ---------------------------------------------------------------- helpers
def hex_to_rgb(h):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4)]
    # sRGB -> linear
    return tuple((v / 12.92) if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in c)


def mat(name, color, rough=0.4, metal=0.0, emis=None, emis_strength=0.0,
        coat=0.0, alpha=1.0):
    m = bpy.data.materials.get(name)
    if m:
        return m
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    c = hex_to_rgb(color) if isinstance(color, str) else color
    if len(c) == 3:
        c = (*c, 1.0)
    bsdf.inputs["Base Color"].default_value = c
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = coat
    if emis:
        ec = hex_to_rgb(emis) if isinstance(emis, str) else emis
        if len(ec) == 3:
            ec = (*ec, 1.0)
        if "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = ec
        if "Emission Strength" in bsdf.inputs:
            bsdf.inputs["Emission Strength"].default_value = emis_strength
    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
        try:
            m.surface_render_method = 'BLENDED'
        except Exception:
            pass
        try:
            m.blend_method = 'BLEND'
        except Exception:
            pass
        m.use_backface_culling = False
    return m


def smooth(obj):
    if obj.type == 'MESH':
        for p in obj.data.polygons:
            p.use_smooth = True


def sphere(name, loc, radius, material, scale=(1, 1, 1), segments=32, rings=20, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=rings, radius=radius,
                                         location=loc, rotation=rot)
    o = bpy.context.object
    o.name = name
    o.scale = scale
    o.data.materials.append(material)
    smooth(o)
    return o


def cube(name, loc, scale, material, rot=(0, 0, 0), bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object
    o.name = name
    o.scale = scale
    o.data.materials.append(material)
    if bevel > 0:
        md = o.modifiers.new("Bevel", 'BEVEL')
        md.width = bevel
        md.segments = 3
        md.limit_method = 'ANGLE'
    return o


def cylinder(name, loc, radius, depth, material, rot=(0, 0, 0), verts=24, bevel=0.0):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth,
                                        location=loc, rotation=rot)
    o = bpy.context.object
    o.name = name
    o.data.materials.append(material)
    smooth(o)
    if bevel:
        md = o.modifiers.new("Bevel", 'BEVEL')
        md.width = bevel
        md.segments = 2
    return o


def torus(name, loc, major, minor, material, rot=(0, 0, 0), maj_seg=64, min_seg=16):
    bpy.ops.mesh.primitive_torus_add(major_radius=major, minor_radius=minor,
                                     major_segments=maj_seg, minor_segments=min_seg,
                                     location=loc, rotation=rot)
    o = bpy.context.object
    o.name = name
    o.data.materials.append(material)
    smooth(o)
    return o


def curve_tube(name, pts, radius, material, cyclic=False):
    cu = bpy.data.curves.new(name, 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth = radius
    cu.bevel_resolution = 4
    cu.resolution_u = 24
    sp = cu.splines.new('BEZIER')
    sp.bezier_points.add(len(pts) - 1)
    for i, p in enumerate(pts):
        bp = sp.bezier_points[i]
        bp.co = p
        bp.handle_left_type = 'AUTO'
        bp.handle_right_type = 'AUTO'
    sp.use_cyclic_u = cyclic
    obj = bpy.data.objects.new(name, cu)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(material)
    return obj


def aim(obj, target):
    d = Vector(target) - obj.location
    obj.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()


def look_at_camera(cam, target):
    d = Vector(target) - cam.location
    cam.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()


def catmull_rom(pts, samples=600):
    p = [Vector((x, y, 0)) for x, y in pts]
    ext = [p[0] * 2 - p[1]] + p + [p[-1] * 2 - p[-2]]
    out = []
    segs = len(p) - 1
    for i in range(segs):
        p0, p1, p2, p3 = ext[i], ext[i + 1], ext[i + 2], ext[i + 3]
        n = max(2, samples // segs)
        for j in range(n):
            t = j / n
            t2, t3 = t * t, t * t * t
            pt = 0.5 * ((2 * p1) + (-p0 + p2) * t +
                        (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
                        (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
            out.append(pt)
    out.append(p[-1])
    return out


# ---------------------------------------------------------------- materials
M_BG = mat("Backdrop", "#050814", 0.95)
M_FLOOR = mat("Floor", "#070b19", 0.28, metal=0.35)
M_PLINTH = mat("Plinth", "#0b1226", 0.30, metal=0.55, coat=0.4)
M_TILE_A = mat("Tile_A", "#0c1530", 0.38, metal=0.25, coat=0.25)
M_TILE_B = mat("Tile_B", "#14224a", 0.34, metal=0.30, coat=0.30)
M_NEON_CYAN = mat("NeonCyan", "#38bdf8", 0.2, emis="#38bdf8", emis_strength=4.0)
M_NEON_PINK = mat("NeonPink", "#f472b6", 0.2, emis="#ec4899", emis_strength=4.0)
M_NEON_PURPLE = mat("NeonPurple", "#a855f7", 0.2, emis="#a855f7", emis_strength=5.0)
M_WHITE_HOT = mat("HotWhite", "#ffffff", 0.1, emis="#ffffff", emis_strength=8.0)
M_SNAKE_SKIN = mat("SnakeSkin", "#84cc16", 0.34, coat=0.5)
M_SNAKE_BELLY = mat("SnakeBelly", "#d9f99d", 0.5)
M_EYE_WHITE = mat("EyeWhite", "#f8fafc", 0.12, coat=1.0)
M_IRIS = mat("Iris", "#f59e0b", 0.25, emis="#f59e0b", emis_strength=0.25)
M_PUPIL = mat("Pupil", "#0b0b12", 0.15)
M_EYE_SHINE = mat("EyeShine", "#ffffff", 0.05, emis="#ffffff", emis_strength=3.0)
M_MOUTH = mat("Mouth", "#4c0519", 0.55)
M_TONGUE = mat("Tongue", "#fb7185", 0.35, emis="#fb7185", emis_strength=0.35, coat=0.6)
M_CHEEK = mat("Cheek", "#fb7185", 0.6, emis="#fb7185", emis_strength=0.12)
M_SIGN = mat("Sign", "#e0f2fe", 0.3, emis="#7dd3fc", emis_strength=5.0)
M_SIGN_PINK = mat("SignPink", "#fbcfe8", 0.3, emis="#f472b6", emis_strength=2.2)


def pellet_mat(name, color):
    return mat(name, color, 0.13, emis=color, emis_strength=1.6, coat=1.0)


M_RED = pellet_mat("PelletRed", "#ef4444")
M_BLUE = pellet_mat("PelletBlue", "#3b82f6")
M_YELLOW = pellet_mat("PelletYellow", "#facc15")
M_RED_DIM = mat("RedRing", "#ef4444", 0.3, emis="#ef4444", emis_strength=3.0)
M_BLUE_DIM = mat("BlueRing", "#3b82f6", 0.3, emis="#3b82f6", emis_strength=3.0)
M_YELLOW_DIM = mat("YellowRing", "#facc15", 0.3, emis="#facc15", emis_strength=3.0)


# ---------------------------------------------------------------- environment
floor = bpy.ops.mesh.primitive_circle_add(vertices=96, radius=45, location=(0, 0, -0.42))
floor_obj = bpy.context.object
floor_obj.name = "Floor"
floor_obj.data.materials.append(M_FLOOR)

cube("Plinth", (0, 0, -0.03), (16.0, 16.0, 0.72), M_PLINTH, bevel=0.18)
cube("PlinthLip", (0, 0, -0.375), (16.4, 16.4, 0.10), M_FLOOR, bevel=0.04)

# board surface with procedural checker
bpy.ops.mesh.primitive_plane_add(size=15.6, location=(0, 0, BOARD_Z))
board = bpy.context.object
board.name = "Board"
bm = bpy.data.materials.new("BoardChecker")
bm.use_nodes = True
nt = bm.node_tree
bsdf = nt.nodes["Principled BSDF"]
tex = nt.nodes.new("ShaderNodeTexChecker")
tex.inputs["Scale"].default_value = 15.6 / 0.52
tex.inputs["Color1"].default_value = hex_to_rgb("#101c3c") + (1,)
tex.inputs["Color2"].default_value = hex_to_rgb("#20356a") + (1,)
mapping = nt.nodes.new("ShaderNodeMapping")
coord = nt.nodes.new("ShaderNodeTexCoord")
nt.links.new(coord.outputs["Object"], mapping.inputs["Vector"])
nt.links.new(mapping.outputs["Vector"], tex.inputs["Vector"])
nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
bsdf.inputs["Roughness"].default_value = 0.62
bsdf.inputs["Metallic"].default_value = 0.02
if "Coat Weight" in bsdf.inputs:
    bsdf.inputs["Coat Weight"].default_value = 0.05
board.data.materials.append(bm)

# neon border
for i, (x, y, sx, sy) in enumerate([(0, 7.86, 15.72, 0.07), (0, -7.86, 15.72, 0.07),
                                    (7.86, 0, 0.07, 15.72), (-7.86, 0, 0.07, 15.72)]):
    cube(f"BoardNeon_{i}", (x, y, BOARD_Z + 0.012), (sx, sy, 0.035), M_NEON_CYAN, bevel=0.012)

# backing sign board glow strip
cube("SignGlowStrip", (0, 7.75, BOARD_Z + 0.02), (15.6, 0.16, 0.02), M_NEON_PINK, bevel=0.01)

# ---------------------------------------------------------------- snake body
CP = [
    (3.85, -3.05),   # head end
    (3.30, -2.45),
    (2.62, -1.85),
    (1.66, -1.55),
    (0.60, -1.78),
    (-0.48, -2.12),
    (-1.56, -2.05),
    (-2.55, -1.42),
    (-3.16, -0.45),
    (-3.05, 0.62),
    (-2.28, 1.42),
    (-1.15, 1.66),
    (0.05, 1.52),
    (1.30, 1.24),
    (2.55, 1.32),
    (3.55, 1.92),
    (4.22, 2.82),
]
CP.reverse()  # path runs tail -> head so the head sits at samples[-1]

raw = catmull_rom(CP, samples=1200)
# resample evenly by arc length
lengths = [0.0]
for i in range(1, len(raw)):
    lengths.append(lengths[-1] + (raw[i] - raw[i - 1]).length)
total = lengths[-1]
N = 34
samples = []
for i in range(N):
    d = total * i / (N - 1)
    j = 0
    while j < len(lengths) - 1 and lengths[j + 1] < d:
        j += 1
    samples.append(raw[j])

# color ramp along the body: cool rainbow mix
RAMP = ["#a855f7", "#6366f1", "#3b82f6", "#06b6d4", "#14b8a6", "#22c55e", "#84cc16"]


def ramp_color(t):
    x = t * (len(RAMP) - 1)
    i = min(int(x), len(RAMP) - 2)
    f = x - i
    a = Vector(hex_to_rgb(RAMP[i]))
    b = Vector(hex_to_rgb(RAMP[i + 1]))
    return tuple(a.lerp(b, f)) + (1,)


body_mats = []
for i in range(len(RAMP)):
    body_mats.append(mat(f"SnakeBody_{i}", RAMP[i], 0.30, metal=0.12, coat=0.6))

segments = []
for i in range(N):
    t = i / (N - 1)
    p = samples[i].copy()
    r = 0.155 + 0.275 * (t ** 0.62)
    if i == N - 1:
        r = 0.44
    lift = 0.0
    if t > 0.82:
        u = (t - 0.82) / 0.18
        lift = 0.46 * (u * u * (3 - 2 * u))
    z = BOARD_Z + 0.02 + r * 0.86 + lift
    m = body_mats[min(len(body_mats) - 1, int(t * (len(body_mats) - 1) + (0.5 if i % 2 else 0)))]
    o = sphere(f"SnakeSegment_{i:02d}", (p.x, p.y, z), r, m,
               scale=(1.0, 1.0, 0.88), segments=28, rings=18)
    segments.append((o, p, r, z))

# neck + head placement
head_base = samples[-1]
prev = samples[-4]
f = Vector((head_base.x - prev.x, head_base.y - prev.y, 0)).normalized()
left = Vector((-f.y, f.x, 0))
head = Vector((head_base.x + f.x * 0.34, head_base.y + f.y * 0.34, BOARD_Z + 0.02 + 0.40 + 0.62))
yaw = math.atan2(f.y, f.x)

M_HEAD = mat("SnakeHead", "#7fce1f", 0.28, metal=0.1, coat=0.7)

# head group empty for DOF focus
head_empty = bpy.data.objects.new("Snake_Head", None)
bpy.context.collection.objects.link(head_empty)
head_empty.location = head

head_parts = []
# main skull
head_parts.append(sphere("HeadBase", head, 0.52, M_HEAD, scale=(1.06, 0.96, 0.90), rot=(0, 0, yaw)))
# snout
snout = sphere("HeadSnout", head + f * 0.42 + Vector((0, 0, -0.09)), 0.36, M_HEAD,
               scale=(1.10, 1.0, 0.80), rot=(0, 0, yaw))
head_parts.append(snout)

# jaw / chin lighter
head_parts.append(sphere("Chin", head + f * 0.30 + Vector((0, 0, -0.30)), 0.32, M_SNAKE_BELLY,
                         scale=(1.05, 0.92, 0.42), rot=(0, 0, yaw), segments=24, rings=16))

# eyes
for side, sname in ((1, "L"), (-1, "R")):
    eye_center = head + f * 0.26 + left * (0.285 * side) + Vector((0, 0, 0.37))
    eye = sphere(f"EyeWhite_{sname}", eye_center, 0.215, M_EYE_WHITE, scale=(1.0, 1.0, 1.04),
                 segments=28, rings=18)
    head_parts.append(eye)
    iris_pos = eye_center + f * 0.150 + Vector((0, 0, 0.004))
    iris = sphere(f"EyeIris_{sname}", iris_pos, 0.124, M_IRIS, scale=(1.0, 1.0, 1.0),
                  segments=24, rings=16)
    head_parts.append(iris)
    pupil = sphere(f"EyePupil_{sname}", iris_pos + f * 0.064, 0.072, M_PUPIL,
                   scale=(0.92, 0.92, 1.0), segments=20, rings=14)
    head_parts.append(pupil)
    shine = sphere(f"EyeShine_{sname}", iris_pos + f * 0.098 + Vector((0, 0, 0.050)) - left * 0.030,
                   0.033, M_EYE_SHINE, segments=16, rings=12)
    head_parts.append(shine)
    shine2 = sphere(f"EyeShine2_{sname}", iris_pos + f * 0.090 + Vector((0, 0, -0.045)) + left * 0.032,
                    0.016, M_EYE_SHINE, segments=12, rings=8)
    head_parts.append(shine2)

# nostrils
for side in (1, -1):
    npos = head + f * 0.82 + left * (0.13 * side) + Vector((0, 0, 0.085))
    head_parts.append(sphere(f"Nostril_{side}", npos, 0.029, M_MOUTH,
                             scale=(1.5, 1.0, 0.55), segments=12, rings=8))

# smile arc
smile_pts = []
for k in range(9):
    u = -0.30 + 0.60 * k / 8
    smile_pts.append(head + f * (0.84 - 0.05 * abs(u) * 3) + left * u +
                     Vector((0, 0, -0.185 + 0.075 * (abs(u) / 0.30) ** 1.7)))
head_parts.append(curve_tube("Smile", smile_pts, 0.020, M_MOUTH))

# tongue
tbase = head + f * 0.82 + Vector((0, 0, -0.215))
tip = tbase + f * 0.24 + Vector((0, 0, -0.02))
head_parts.append(curve_tube("TongueBase", [tbase, tbase + f * 0.10 + Vector((0, 0, -0.03)), tip],
                             0.032, M_TONGUE))
for side in (1, -1):
    fork_end = tip + f * 0.18 + left * (0.105 * side) + Vector((0, 0, 0.012))
    head_parts.append(curve_tube(f"TongueFork_{side}", [tip, tip + f * 0.085 + left * (0.05 * side), fork_end],
                                 0.024, M_TONGUE))

# cheeks
for side, sname in ((1, "L"), (-1, "R")):
    cpos = head + f * 0.33 + left * (0.365 * side) + Vector((0, 0, -0.03))
    head_parts.append(sphere(f"Cheek_{sname}", cpos, 0.080, M_CHEEK,
                             scale=(0.35, 0.9, 0.6), rot=(0, 0, yaw), segments=20, rings=12))

# little green scale bumps on top of head
for k in range(3):
    sp = head - f * 0.18 + Vector((0, 0, 0.36)) - f * (0.10 * k)
    head_parts.append(sphere(f"HeadScale_{k}", sp, 0.082 - k * 0.012, M_HEAD,
                             scale=(1.1, 1.1, 0.55), segments=16, rings=10))

for part in head_parts:
    part.parent = head_empty
    part.matrix_parent_inverse = Matrix.Translation(-head)
head_empty.scale = (1.12, 1.12, 1.12)

# dorsal ridge scales along the back
for i in range(3, N - 3, 3):
    o, p, r, z = segments[i]
    sc = sphere(f"BackScale_{i}", (p.x, p.y, z + r * 0.84), 0.085, M_SNAKE_BELLY,
                scale=(1.0, 1.0, 0.32), segments=16, rings=10)

# ---------------------------------------------------------------- game pieces
def pellet(name, xy, color_mat, ring_mat, color_hex):
    x, y = xy
    z = BOARD_Z + 0.43
    sphere(name, (x, y, z), 0.47, color_mat, scale=(1.0, 1.0, 0.96))
    torus(f"{name}_Ring", (x, y, BOARD_Z + 0.03), 0.63, 0.028, ring_mat)
    halo = mat(f"{name}_Halo", color_hex, 0.5, emis=color_hex, emis_strength=1.6, alpha=0.16)
    sphere(f"{name}_Halo", (x, y, z), 0.62, halo, segments=24, rings=16)
    # sparkle cross
    sm = M_WHITE_HOT
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x + 0.30, y - 0.18, z + 0.52),
                                    rotation=(0, math.radians(28), math.radians(18)))
    sp = bpy.context.object
    sp.name = f"{name}_SparkleA"
    sp.scale = (0.30, 0.03, 0.018)
    sp.data.materials.append(sm)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x + 0.30, y - 0.18, z + 0.52),
                                    rotation=(0, math.radians(-64), math.radians(18)))
    sp2 = bpy.context.object
    sp2.name = f"{name}_SparkleB"
    sp2.scale = (0.24, 0.03, 0.016)
    sp2.data.materials.append(sm)
    light = bpy.data.lights.new(f"{name}_Light", 'POINT')
    light.energy = 45
    light.color = hex_to_rgb(color_hex)
    light.shadow_soft_size = 0.4
    lo = bpy.data.objects.new(f"{name}_Light", light)
    bpy.context.collection.objects.link(lo)
    lo.location = (x, y, z + 0.6)


pellet("PelletRed", (-4.55, -1.05), M_RED, M_RED_DIM, "#ef4444")
pellet("PelletBlue", (4.80, -0.55), M_BLUE, M_BLUE_DIM, "#3b82f6")
pellet("PelletYellow", (-3.95, 3.65), M_YELLOW, M_YELLOW_DIM, "#facc15")

# target orb (purple = red + blue) floating at the back
target = Vector((0.15, 4.95, 2.25))
torus("TargetRing", target, 0.78, 0.045, M_NEON_PURPLE, rot=(math.radians(90), 0, math.radians(24)))
torus("TargetRing2", target, 0.92, 0.022, M_NEON_PINK, rot=(math.radians(90), 0, math.radians(24)))
sphere("TargetOrb", target, 0.52, M_NEON_PURPLE, scale=(1, 1, 1))
halo = mat("TargetHalo", "#d8b4fe", 0.4, emis="#a855f7", emis_strength=2.0, alpha=0.14)
sphere("TargetHalo", target, 0.70, halo, segments=28, rings=18)
for k in range(3):
    ang = math.radians(24) + (k * 2.094)
    p = target + Vector((math.sin(ang) * 0.92, -math.cos(ang) * 0.92, 0.0)) + Vector((0, 0, (k - 1) * 0.12))
    sphere(f"TargetDot_{k}", p, 0.065, M_WHITE_HOT, segments=12, rings=8)

# trap block
trap_pos = (2.35, 3.55, BOARD_Z + 0.33)
cube("TrapBlock", trap_pos, (0.72, 0.72, 0.66), mat("Trap", "#334155", 0.32, metal=0.55, coat=0.4), bevel=0.07)
cube("TrapX1", (trap_pos[0], trap_pos[1], trap_pos[2] + 0.35), (0.52, 0.08, 0.02), M_NEON_PINK,
     rot=(0, 0, math.radians(45)), bevel=0.01)
cube("TrapX2", (trap_pos[0], trap_pos[1], trap_pos[2] + 0.35), (0.52, 0.08, 0.02), M_NEON_PINK,
     rot=(0, 0, math.radians(-45)), bevel=0.01)

# portal
portal_pos = Vector((-5.55, 1.75, 1.30))
portal_rot = (math.radians(90), 0, math.radians(26))
torus("PortalRing", portal_pos, 0.80, 0.075, M_NEON_CYAN, rot=portal_rot)
bpy.ops.mesh.primitive_circle_add(vertices=48, radius=0.74, fill_type='NGON', location=portal_pos,
                                  rotation=portal_rot)
portal_disc = bpy.context.object
portal_disc.name = "PortalDisc"
portal_mat = mat("PortalGlass", "#38bdf8", 0.1, emis="#38bdf8", emis_strength=2.8, alpha=0.42)
portal_disc.data.materials.append(portal_mat)
# portal base foot
sphere("PortalBase", (portal_pos.x, portal_pos.y, BOARD_Z + 0.10), 0.20, M_NEON_CYAN,
       scale=(1.6, 0.8, 0.25))

# ---------------------------------------------------------------- title sign
def make_text(name, body, loc, size, material, extrude=0.06, bevel=0.015, align='CENTER'):
    cu = bpy.data.curves.new(name, 'FONT')
    cu.body = body
    cu.size = size
    cu.extrude = extrude
    cu.bevel_depth = bevel
    cu.bevel_resolution = 3
    cu.align_x = align
    cu.align_y = 'CENTER'
    obj = bpy.data.objects.new(name, cu)
    bpy.context.collection.objects.link(obj)
    obj.location = loc
    obj.rotation_euler = (math.radians(82), 0, math.radians(27))
    obj.data.materials.append(material)
    return obj


sign_pos = (0, 8.35, 4.15)
sign_back = make_text("SignShadow", "COLOR MIX SNAKE", (sign_pos[0], sign_pos[1] + 0.10, sign_pos[2] - 0.06),
                      1.02, M_SIGN_PINK, extrude=0.04, bevel=0.01)
sign_front = make_text("SignTitle", "COLOR MIX SNAKE", sign_pos, 1.02, M_SIGN)
for so in (sign_back, sign_front):
    try:
        so.visible_shadow = False
        so.visible_glossy = False
    except Exception:
        pass

# floating dust motes
dust_colors = ["#38bdf8", "#f472b6", "#a855f7", "#facc15", "#ffffff"]
for i in range(46):
    x = random.uniform(-8.5, 8.5)
    y = random.uniform(-7.5, 8.5)
    z = random.uniform(0.8, 6.2)
    d = random.choice(dust_colors)
    dm = mat(f"Dust_{d}", d, 0.3, emis=d, emis_strength=2.4, alpha=0.75)
    sphere(f"Dust_{i:02d}", (x, y, z), random.uniform(0.012, 0.035), dm,
           segments=8, rings=6)

# ---------------------------------------------------------------- lights
def area_light(name, loc, target, energy, color, size=8.0, shape='SQUARE'):
    light = bpy.data.lights.new(name, 'AREA')
    light.energy = energy
    light.color = hex_to_rgb(color)
    light.shape = shape
    light.size = size
    obj = bpy.data.objects.new(name, light)
    bpy.context.collection.objects.link(obj)
    obj.location = loc
    aim(obj, target)
    try:
        obj.visible_glossy = False
    except Exception:
        pass
    return obj


area_light("KeyLight", (9.5, -9.0, 12.5), (0, 0, 0.6), 2400, "#fff4e6", 8.5)
area_light("FillLight", (-11.0, -4.0, 7.0), (0, 0, 0.8), 1100, "#67e8f9", 8.0)
area_light("RimLight", (-1.5, 12.5, 10.5), (0, 2, 1.4), 1500, "#f472b6", 6.0)
area_light("TopLight", (0, 0, 14), (0, 0, 0), 900, "#dbeafe", 10.0)
area_light("SignLight", (0, 5.0, 6.5), (0, 8.3, 4.2), 220, "#38bdf8", 3.0)

# ---------------------------------------------------------------- world
world = bpy.data.worlds.new("NeonWorld")
scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes["Background"]
bg.inputs[0].default_value = (*hex_to_rgb("#050a18"), 1)
bg.inputs[1].default_value = 1.0

# subtle gradient world
tex_node = world.node_tree.nodes.new("ShaderNodeTexGradient")
tex_node.gradient_type = 'SPHERICAL'
ramp = world.node_tree.nodes.new("ShaderNodeValToRGB")
ramp.color_ramp.elements[0].color = (0.004, 0.008, 0.02, 1)
ramp.color_ramp.elements[1].color = (0.03, 0.05, 0.12, 1)
tc = world.node_tree.nodes.new("ShaderNodeTexCoord")
world.node_tree.links.new(tc.outputs["Generated"], tex_node.inputs["Vector"])
world.node_tree.links.new(tex_node.outputs["Color"], ramp.inputs["Fac"])
world.node_tree.links.new(ramp.outputs["Color"], bg.inputs["Color"])
bg.inputs[1].default_value = 1.0

# ---------------------------------------------------------------- camera
cam_data = bpy.data.cameras.new("HeroCamera")
cam = bpy.data.objects.new("HeroCamera", cam_data)
bpy.context.collection.objects.link(cam)
scene.camera = cam
cam.location = (13.4, -26.0, 12.6)
look_at_camera(cam, (0, 0.45, 1.85))
cam_data.lens = 45
cam_data.sensor_width = 36
cam_data.dof.use_dof = True
cam_data.dof.focus_object = head_empty
cam_data.dof.aperture_fstop = 4.0

# ---------------------------------------------------------------- render settings
scene.render.engine = 'BLENDER_EEVEE'
scene.eevee.taa_render_samples = 64
scene.eevee.taa_samples = 16
for attr, val in (("use_raytracing", True), ("use_shadows", True), ("use_gtao", True),
                  ("use_bloom", True), ("bloom_intensity", 0.05)):
    try:
        setattr(scene.eevee, attr, val)
    except Exception:
        pass
scene.render.resolution_x = 1600
scene.render.resolution_y = 1000
scene.render.resolution_percentage = 100
scene.render.film_transparent = False
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGB'
for vt in ('AgX', 'Filmic', 'Standard'):
    try:
        scene.view_settings.view_transform = vt
        print("VIEW TRANSFORM", vt)
        break
    except Exception as e:
        print("view transform failed", vt, e)
for look in ('AgX - Punchy', 'Punchy', 'AgX - Medium High Contrast', 'Medium High Contrast'):
    try:
        scene.view_settings.look = look
        print("LOOK", look)
        break
    except Exception:
        pass
scene.view_settings.exposure = 0.15

# ---------------------------------------------------------------- renders
import os
os.makedirs(OUT_DIR, exist_ok=True)


def render_to(path, res=(1600, 1000)):
    scene.render.resolution_x, scene.render.resolution_y = res
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
    print("RENDERED", path)


render_to(os.path.join(OUT_DIR, "colormixsnake_hero.png"))

# close-up of the character face
cam.location = head + Vector((5.6, -4.8, 2.4))
look_at_camera(cam, head + Vector((0, 0, -0.03)))
cam_data.lens = 75
cam_data.dof.aperture_fstop = 2.6
render_to(os.path.join(OUT_DIR, "colormixsnake_closeup.png"), (1400, 1400))

# top-down overview
cam.location = (0.01, -0.01, 30)
look_at_camera(cam, (0, 0, 0))
cam_data.lens = 55
cam_data.dof.use_dof = False
render_to(os.path.join(OUT_DIR, "colormixsnake_top.png"), (1400, 1400))

# restore hero and save
cam.location = (13.4, -26.0, 12.6)
look_at_camera(cam, (0, 0.45, 1.85))
cam_data.lens = 45
cam_data.dof.use_dof = True
cam_data.dof.aperture_fstop = 4.0
scene.render.resolution_x, scene.render.resolution_y = 1600, 1000
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT_DIR, "ColorMixSnake.blend"))
print("SAVED", os.path.join(OUT_DIR, "ColorMixSnake.blend"))
print("OBJECTS", len(bpy.data.objects))
