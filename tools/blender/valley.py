# 홈·여행 놀이·하늘 여행의 배경을 블렌더로 렌더링해요 (찰흙 디오라마).
#   pip install bpy pillow
#   python tools/blender/valley.py <출력 폴더> [너비=1920] [샘플=96] [dino|truck|all] [far|near|clouds|all]
# 층마다 투명 PNG로 나와요. webp 변환은 tools/blender/to_webp.py.
import math, random, sys
import bpy, addon_utils
from mathutils import Vector, noise

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
OUT = args[0]
WIDTH = int(args[1]) if len(args) > 1 else 1920
SAMPLES = int(args[2]) if len(args) > 2 else 96
THEMES = ['dino', 'truck'] if len(args) < 4 or args[3] == 'all' else [args[3]]
LAYERS = ['far', 'near', 'clouds'] if len(args) < 5 or args[4] == 'all' else [args[4]]
addon_utils.enable('cycles')


def rgb(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (1,)


def mix(a, b, t):
    t = max(0, min(1, t))
    return tuple(x + (y - x) * t for x, y in zip(a, b))


def smooth(a, b, x):
    t = max(0, min(1, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


MATS = {}


def clay(name, color=None, rough=.78, bump=.12, scale=7):
    """손으로 빚은 듯한 재질. color가 없으면 꼭짓점 색을 써요."""
    if name in MATS:
        return MATS[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n['Principled BSDF']
    b.inputs['Roughness'].default_value = rough
    b.inputs['Specular IOR Level'].default_value = .25
    b.inputs['Subsurface Weight'].default_value = .08
    b.inputs['Subsurface Radius'].default_value = (.3, .2, .1)
    if color:
        b.inputs['Base Color'].default_value = rgb(color)
    else:
        a = n.new('ShaderNodeVertexColor'); a.layer_name = 'Col'
        l.new(a.outputs['Color'], b.inputs['Base Color'])
    if bump:
        t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = scale; t.inputs['Detail'].default_value = 4
        c = n.new('ShaderNodeTexCoord'); l.new(c.outputs['Object'], t.inputs['Vector'])
        u = n.new('ShaderNodeBump'); u.inputs['Strength'].default_value = bump; u.inputs['Distance'].default_value = .25
        l.new(t.outputs['Fac'], u.inputs['Height']); l.new(u.outputs['Normal'], b.inputs['Normal'])
    MATS[name] = m
    return m


def water():
    m = clay('water', '#5fc9d8', rough=.12, bump=.18, scale=2.2)
    m.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = .7
    return m


def add(mesh_or_none, name, mat, loc=(0, 0, 0), scale=(1, 1, 1), rot=(0, 0, 0)):
    o = bpy.context.object if mesh_or_none is None else bpy.data.objects.new(name, mesh_or_none)
    if mesh_or_none is not None:
        bpy.context.collection.objects.link(o)
        o.location, o.scale, o.rotation_euler = loc, scale, rot
    o.name = name
    if mat:
        o.data.materials.clear(); o.data.materials.append(mat)
    return o


CACHE = {}


def shape(kind, **k):
    """같은 모양은 메시를 한 번만 만들어 나눠 써요."""
    key = (kind, tuple(sorted(k.items())))
    if key in CACHE:
        return CACHE[key]
    if kind == 'blob':
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=1)
        me = bpy.context.object.data
        for v in me.vertices:
            v.co *= 1 + noise.noise(v.co * 1.7 + Vector((k.get('seed', 0) * 9.1, 0, 0))) * k.get('amp', .16)
    elif kind == 'cone':
        bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=1, radius2=k.get('top', 0), depth=1)
        me = bpy.context.object.data
        bv = bpy.context.object.modifiers.new('b', 'BEVEL'); bv.width = k.get('bevel', .06); bv.segments = 4
        bpy.ops.object.modifier_apply(modifier='b')
    elif kind == 'cyl':
        bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=1, depth=1)
        me = bpy.context.object.data
    elif kind == 'box':
        bpy.ops.mesh.primitive_cube_add(size=1)
        bv = bpy.context.object.modifiers.new('b', 'BEVEL'); bv.width = k.get('bevel', .06); bv.segments = 4
        bpy.ops.object.modifier_apply(modifier='b')
        me = bpy.context.object.data
    ob = bpy.context.object
    for p in me.polygons:
        p.use_smooth = True
    me.use_fake_user = True
    bpy.data.objects.remove(ob)
    CACHE[key] = me
    return me


def put(kind, mat, loc, scale=(1, 1, 1), rot=(0, 0, 0), **k):
    me = shape(kind, **k)
    if me.materials and me.materials[0] is not mat:
        key = (kind, tuple(sorted(k.items())), mat.name)
        if key not in CACHE:
            c = me.copy(); c.materials.clear(); c.materials.append(mat); c.use_fake_user = True; CACHE[key] = c
        me = CACHE[key]
    elif not me.materials:
        me.materials.append(mat)
    o = bpy.data.objects.new(kind, me)
    bpy.context.collection.objects.link(o)
    o.location, o.scale, o.rotation_euler = loc, scale, rot
    return o


def grid(name, x0, x1, y0, y1, nx, ny, height, color, mat):
    vs, fs, cs = [], [], []
    for j in range(ny + 1):
        y = y0 + (y1 - y0) * (j / ny) ** 1.35
        for i in range(nx + 1):
            x = x0 + (x1 - x0) * i / nx
            z = height(x, y)
            vs.append((x, y, z)); cs.append(color(x, y, z))
    for j in range(ny):
        for i in range(nx):
            a = j * (nx + 1) + i
            fs.append((a, a + 1, a + nx + 2, a + nx + 1))
    me = bpy.data.meshes.new(name); me.from_pydata(vs, [], fs); me.update()
    col = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    for i, c in enumerate(cs):
        col.data[i].color = c
    for p in me.polygons:
        p.use_smooth = True
    return add(me, name, mat)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    addon_utils.enable('cycles')
    MATS.clear(); CACHE.clear()
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.samples = SAMPLES; s.cycles.use_denoising = True
    s.cycles.max_bounces = 5
    s.render.film_transparent = True
    s.render.resolution_x = WIDTH; s.render.resolution_y = round(WIDTH / 1.6)
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    s.view_settings.view_transform = 'Standard'
    s.view_settings.look = 'None'
    s.view_settings.exposure = 0
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = rgb('#cfe9ff'); w.node_tree.nodes['Background'].inputs[1].default_value = .72
    sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 2.9; sun.angle = math.radians(5); sun.color = (1, .93, .79)
    so = bpy.data.objects.new('sun', sun); bpy.context.collection.objects.link(so)
    so.rotation_euler = (math.radians(47), math.radians(16), math.radians(38))
    cam = bpy.data.cameras.new('cam'); cam.sensor_fit = 'VERTICAL'; cam.angle_y = math.radians(30); cam.clip_end = 400
    co = bpy.data.objects.new('cam', cam); bpy.context.collection.objects.link(co); s.camera = co
    co.location = (0, -16, 4.4)
    co.rotation_euler = (Vector((0, 20, 3.2)) - co.location).to_track_quat('-Z', 'Y').to_euler()
    return s


# ---------- 나무·풀·집 ----------
def tree(x, y, z, s, seed=0, kind='round'):
    trunk = clay('trunk', '#9a5f3f')
    r = random.Random(seed * 31 + 7)
    if kind == 'pine':
        put('cyl', trunk, (x, y, z + .3 * s), (.13 * s, .13 * s, .8 * s))
        for i, (w, h) in enumerate([(.95, .75), (.75, 1.25), (.52, 1.75)]):
            put('cone', clay('pine%d' % i, ['#2f8a68', '#3a9a70', '#4bab7a'][i]), (x, y, z + h * s), (w * s, w * s, 1.0 * s), bevel=.12)
        return
    if kind == 'palm':
        for i in range(7):
            t = i / 6
            put('cyl', trunk, (x + .5 * s * t * t, y, z + 2.3 * s * t), ((.17 - .05 * t) * s, (.17 - .05 * t) * s, .46 * s), (0, .3 * t, 0))
        for i in range(9):
            a = i / 9 * math.tau + seed
            put('blob', clay('palm%d' % (i % 2), ['#36a06a', '#58b865'][i % 2]), (x + .5 * s + math.cos(a) * .62 * s, y + math.sin(a) * .62 * s, z + (2.42 - .1) * s),
                (.78 * s, .2 * s, .09 * s), (0, .45, a), seed=1, amp=.1)
        for i in range(3):
            put('blob', clay('coco', '#8a5236'), (x + (.42 + .1 * i) * s, y - .16 * s, z + 2.24 * s), (.12 * s,) * 3, seed=2, amp=.02)
        return
    put('cyl', trunk, (x, y, z + .5 * s), (.14 * s, .14 * s, 1.1 * s))
    greens = ['#3f9d63', '#53ae62', '#2f8c63']
    base = greens[seed % 3]
    put('blob', clay('leaf' + base, base), (x, y, z + 1.65 * s), (.82 * s, .78 * s, 1.0 * s), (0, 0, seed), seed=seed % 4)
    for i in range(3):
        a = r.random() * math.tau
        c = greens[(seed + i + 1) % 3]
        put('blob', clay('leaf' + c, c), (x + math.cos(a) * .5 * s, y - .25 * s, z + (1.15 + r.random() * .6) * s), (.46 * s,) * 3, seed=(seed + i) % 4)


def bush(x, y, z, s, seed=0):
    for i in range(4):
        a = i * 1.9 + seed
        c = ['#4aa85f', '#6abf5f', '#3b9460'][(i + seed) % 3]
        put('blob', clay('leaf' + c, c), (x + math.cos(a) * .5 * s, y + math.sin(a) * .25 * s, z + .28 * s), (.52 * s, .46 * s, .44 * s), seed=(i + seed) % 4)


def flower(x, y, z, s, seed=0):
    c = ['#fff7e4', '#ff8a6b', '#fff7e4', '#ffc94a', '#c9a2f2'][seed % 5]
    put('cyl', clay('stem', '#3e9a56', bump=0), (x, y, z + .2 * s), (.03 * s, .03 * s, .42 * s))
    for i in range(5):
        a = i / 5 * math.tau
        put('blob', clay('petal' + c, c, bump=0), (x + math.cos(a) * .13 * s, y - .02, z + .44 * s + math.sin(a) * .13 * s), (.1 * s, .05 * s, .1 * s), amp=0)
    put('blob', clay('heart', '#ffb52e', bump=0), (x, y - .05 * s, z + .44 * s), (.075 * s,) * 3, amp=0)


def rock(x, y, z, s, seed=0, c='#b9a894'):
    put('blob', clay('rock' + c, c, bump=.3), (x, y, z + .2 * s), (.6 * s, .5 * s, .42 * s), (0, 0, seed), seed=seed % 4, amp=.4)


def house(x, y, z, s, wall, roof, rot=0):
    put('box', clay('wall' + wall, wall), (x, y, z + .55 * s), (1.5 * s, 1.2 * s, 1.1 * s), (0, 0, rot))
    put('cone', clay('roof' + roof, roof), (x, y, z + 1.5 * s), (1.28 * s, 1.1 * s, .95 * s), (0, 0, rot), bevel=.08)
    f = Vector((math.sin(rot), -math.cos(rot), 0)) * .6 * s
    side = Vector((math.cos(rot), math.sin(rot), 0))
    put('box', clay('door', '#8a5236'), Vector((x, y, z + .32 * s)) + f - side * .32 * s, (.32 * s, .08 * s, .62 * s), (0, 0, rot))
    put('box', clay('glass', '#ffe08a', rough=.3, bump=0), Vector((x, y, z + .66 * s)) + f + side * .35 * s, (.36 * s, .08 * s, .36 * s), (0, 0, rot))


def windmill(x, y, z, s):
    put('cone', clay('mill', '#fff1d2'), (x, y, z + 1.5 * s), (.85 * s, .85 * s, 3 * s), top=.62)
    put('cone', clay('roof#dd5a45', '#dd5a45'), (x, y, z + 3.35 * s), (.72 * s, .72 * s, .8 * s), bevel=.08)
    put('box', clay('door', '#8a5236'), (x, y - .8 * s, z + .45 * s), (.45 * s, .12 * s, .85 * s))
    for i in range(4):
        a = .45 + i * math.pi / 2
        d = Vector((math.cos(a), 0, math.sin(a)))
        put('box', clay('blade', '#a8694a'), Vector((x, y - .82 * s, z + 2.75 * s)) + d * .95 * s, (1.9 * s, .07 * s, .1 * s), (0, -a, 0), bevel=.02)
        n = Vector((-math.sin(a), 0, math.cos(a)))
        put('box', clay('sail', '#ffe6bd'), Vector((x, y - .8 * s, z + 2.75 * s)) + d * 1.15 * s + n * .22 * s, (1.35 * s, .05 * s, .42 * s), (0, -a, 0), bevel=.03)
    put('blob', clay('hub', '#dd5a45'), (x, y - .9 * s, z + 2.75 * s), (.17 * s,) * 3, amp=0)


def crane(x, y, z, s):
    yel, red = clay('crane', '#ffbf3a'), clay('craneweight', '#7a8aa3')
    put('box', yel, (x, y, z + 3 * s), (.32 * s, .32 * s, 6 * s), bevel=.03)
    for i in range(9):
        put('box', clay('cranedark', '#e39a1d'), (x, y - .17 * s, z + (.5 + i * .62) * s), (.42 * s, .06 * s, .07 * s), (0, .7 if i % 2 else -.7, 0), bevel=.02)
    put('box', yel, (x - 1.3 * s, y, z + 6 * s), (6 * s, .28 * s, .28 * s), bevel=.03)
    put('box', red, (x + 1.3 * s, y, z + 5.8 * s), (.7 * s, .5 * s, .7 * s))
    put('box', clay('cab', '#ff7a59'), (x, y - .1 * s, z + 5.55 * s), (.62 * s, .6 * s, .62 * s))
    put('cyl', clay('rope', '#5b5470', bump=0), (x - 3.4 * s, y, z + 5 * s), (.03 * s, .03 * s, 2 * s))
    put('box', clay('load', '#d0774f'), (x - 3.4 * s, y, z + 3.85 * s), (1.0 * s, .5 * s, .35 * s))


# ---------- 땅 ----------
def river_x(y):
    return 1.2 + 5.2 * math.sin(y * .14 + .5) + (y - 12) * .10


def far_h(x, y):
    n = noise.noise(Vector((x * .075, y * .085, 1.3))) * 2.3 + noise.noise(Vector((x * .2, y * .2, 5))) * .45
    h = .55 + n * smooth(10, 32, y) + smooth(26, 58, y) * 1.4 + smooth(7, 26, abs(x) / max(1, (y + 16) / 40)) * 1.1
    d = abs(x - river_x(y))
    w = 1.1 + (y - 8) * .035
    return h * smooth(w * .55, w * 3.2, d) - .32 * (1 - smooth(w * .5, w * 1.15, d))


def far_color(truck):
    g1, g2, g3 = rgb('#9ed46a'), rgb('#72bd62'), rgb('#c9e07c')
    haze, bank = rgb('#8ccbb0'), rgb('#f0dba0')
    def f(x, y, z):
        n = noise.noise(Vector((x * .13, y * .13, 9)))
        c = mix(g1, g2, .5 + n * 1.5)
        c = mix(c, g3, smooth(.1, .5, noise.noise(Vector((x * .06, y * .07, 3)))))
        w = 1.1 + (y - 8) * .035
        c = mix(bank, c, smooth(w * .9, w * 1.55, abs(x - river_x(y))))
        return mix(c, haze, smooth(28, 70, y) * .62)
    return f


def mountain(x, y, r, h, seed, body, light, snow):
    n = 90
    def hh(px, py):
        d = math.hypot(px, py)
        ridge = abs(noise.noise(Vector((px * 1.9 + seed, py * 1.9, seed * 3.3)))) * .42 + noise.noise(Vector((px * 5, py * 5, seed))) * .06
        return max(0, (1 - d) ** 1.12 if d < 1 else 0) * (1.12 - ridge)
    vs, fs, cs = [], [], []
    for j in range(n + 1):
        for i in range(n + 1):
            px, py = i / n * 2 - 1, j / n * 2 - 1
            z = hh(px, py)
            vs.append((x + px * r, y + py * r * .6, z * h - .6))
            c = mix(rgb(body), rgb(light), smooth(.1, .6, z))
            jag = noise.noise(Vector((px * 7, py * 7, seed))) * .09
            cs.append(mix(c, rgb(snow), smooth(.60, .645, z + jag)) if snow else c)
    for j in range(n):
        for i in range(n):
            a = j * (n + 1) + i
            fs.append((a, a + 1, a + n + 2, a + n + 1))
    me = bpy.data.meshes.new('mt'); me.from_pydata(vs, [], fs); me.update()
    col = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    for i, c in enumerate(cs):
        col.data[i].color = c
    for p in me.polygons:
        p.use_smooth = True
    add(me, 'mountain', clay('mount', None, bump=.25, scale=1.2))


def volcano(x, y, r, h):
    put('cone', clay('volcano', '#9b8fa6', bump=.45, scale=1.6), (x, y, h / 2 - .6), (r, r * .8, h), top=.2, bevel=.05)
    lava = clay('lava', '#ff8a4a', bump=.1)
    put('blob', lava, (x, y, h - .75), (r * .2, r * .16, h * .045), seed=1, amp=.1)
    for a, ln in ((-.5, .42), (.05, .3), (.55, .5)):
        for i in range(30):
            t = i / 29 * ln
            rr = r * (.2 + .8 * t) * 1.0
            put('blob', lava, (x + math.sin(a) * rr, y - math.cos(a) * rr * .8, (h - .75) * (1 - t) - .1), (r * (.05 + .012 * math.sin(i * .7)) * (1.25 - t), r * .035, h * .05), amp=.02)
    for i, (dx, dz, s) in enumerate([(0, .6, 1.2), (1.2, 1.7, 1.6), (2.9, 2.7, 1.9)]):
        put('blob', clay('smoke', '#f3e8ee', bump=.1), (x + dx, y, h + dz), (s * 1.2, s * .8, s * .8), seed=i)


LANDMARKS = [(-11.5, 21, .07), (-8, 24.5, .06), (13.5, 34, .05), (12.8, 22, .075), (-4.5, 44, .03)]


def far(truck):
    r = random.Random(4)
    grid('ground', -52, 52, 8, 74, 300, 230, far_h, far_color(truck), clay('ground', None, bump=.1, scale=2.5))
    me = shape('box', bevel=.001)
    put('box', water(), (0, 40, -.13), (110, 70, .02), bevel=.001)
    mountain(3, 80, 23, 19, 2.2, '#5f9fa8', '#8fc3c4', '#fffaf0')
    mountain(-23, 84, 20, 12.5, 5.1, '#6faeb0', '#9bcdc6', '#fffaf0')
    mountain(28, 86, 24, 14, 8.4, '#6aa9b1', '#98cac8', '#fffaf0')
    mountain(-45, 88, 20, 11, 3.7, '#79b5b3', '#a5d2c8', None)
    if not truck:
        volcano(-15, 70, 9.5, 12)
    spots = 0
    while spots < 120:
        y = 13 + r.random() * 48; x = (r.random() - .5) * (y + 16) * 1.0
        if abs(x - river_x(y)) < 2.6 + y * .05 or (abs(x) < (y + 16) * .16 and y < 30) or noise.noise(Vector((x * .1, y * .1, 7))) < -.08:
            continue
        # 집·풍차·크레인 앞은 비워 둬요 (카메라에서 보이는 방향 기준)
        if truck and any(abs(x / (y + 16) - bx / (by + 16)) < w and y < by + 2 for bx, by, w in LANDMARKS):
            continue
        s = .95 + r.random() * .75
        kind = 'pine' if y > 33 or r.random() < .3 else 'round'
        if not truck and y < 34 and r.random() < .3:
            kind = 'palm'
        tree(x, y, far_h(x, y) - .1, s, spots, kind); spots += 1
    for i in range(26):
        y = 11 + r.random() * 14; x = (r.random() - .5) * (y + 16) * .95
        if abs(x - river_x(y)) > 2.4:
            (bush if i % 3 else rock)(x, y, far_h(x, y) - .05, .7 + r.random() * .5, i)
    if truck:
        H = lambda x, y, s, w, c, a: house(x, y, far_h(x, y) - .1, s, w, c, a)
        H(-11.5, 21, 1.25, '#fff0d0', '#dc5d4c', .3); H(-8, 24.5, 1.15, '#ffe4c4', '#4f7fb5', -.15); H(-14.5, 27, 1.25, '#fff4e0', '#5a9f8c', .2); H(13.5, 34, 1.3, '#ffe9cb', '#e58a3c', -.35)
        windmill(12.8, 22, far_h(12.8, 22) - .15, 1.35)
        crane(-4.5, 44, far_h(-4.5, 44), 1.5)


def near_h(x, y):
    edge = 11.2 + math.sin(x * .33 + 1) * .5
    berm = smooth(4.6, 8.4, y + math.sin(x * .4) * .35) * .85
    side = smooth(5.2, 9.5, abs(x) + math.sin(y * .8) * .35 - max(0, y) * .12) * .75 * (1 - smooth(1.5, 5, y))
    return berm - smooth(edge - 1.6, edge, y) * 1.7 + side + noise.noise(Vector((x * .5, y * .5, 2))) * .07


def near(truck):
    r = random.Random(11)
    sand, sand2, grass, grass2, lip = rgb('#eebc74' if truck else '#f3d58e'), rgb('#ffdf9f'), rgb('#8fcb5c'), rgb('#5bae58'), rgb('#d79a58')
    def color(x, y, z):
        c = mix(sand2, sand, smooth(-.2, .3, noise.noise(Vector((x * .4, y * 1.1, 4)))))
        c = mix(c, lip, smooth(3.9, 4.7, y + math.sin(x * .4) * .35) * .55)
        g = mix(grass, grass2, .5 + noise.noise(Vector((x * .5, y * .5, 8))) * 1.4)
        c = mix(c, g, smooth(4.7, 5.1, y + math.sin(x * .4) * .35 + noise.noise(Vector((x * 2.2, y * 2, 1))) * .25))
        return mix(c, g, smooth(.16, .26, (near_h(x, y) if y < 3.5 else 0)))
    grid('front', -26, 26, -6, 11.4, 420, 200, near_h, color, clay('front', None, bump=.16, scale=5))
    for i in range(46):
        x, y = (r.random() - .5) * 24, -2 + r.random() * 5.6
        if near_h(x, y) < .16:
            s = .05 + r.random() * .1
            put('blob', clay('pebble%d' % (i % 2), ['#d9a062', '#fff0cd'][i % 2]), (x, y, near_h(x, y)), (s * 1.5, s, s * .6), seed=i % 4)
    for sx in (-1, 1):
        for i in range(20):
            x = sx * (4.9 + r.random() * 6.5); y = -2.4 + r.random() * 4.2
            if near_h(x, y) > .2:
                flower(x, y, near_h(x, y), .85 + r.random() * .5, i)
        for i in range(7):
            x = sx * (6.6 + r.random() * 6); y = -2.2 + r.random() * 5
            if near_h(x, y) > .3:
                bush(x, y, near_h(x, y) - .05, .55 + r.random() * .4, i)
    for i in range(30):
        x, y = (r.random() - .5) * 30, 5.8 + r.random() * 3.2
        z = near_h(x, y)
        [lambda: bush(x, y, z - .1, .45 + r.random() * .35, i), lambda: flower(x, y, z, .8, i), lambda: flower(x, y, z, 1, i + 1)][i % 3]()
    kind = 'round' if truck else 'palm'
    tree(-12.0, 8, near_h(-12, 8) - .1, 2.3, 1, 'round'); tree(-9.6, 9.2, near_h(-9.6, 9.2) - .1, 1.35, 5, kind)
    tree(12.2, 8, near_h(12.2, 8) - .1, 2.1, 3, kind); tree(10.2, 9.4, near_h(10.2, 9.4) - .1, 1.3, 6, 'round')
    if truck:
        for x in (-7.2, 7.6, 8.5):
            z = near_h(x, 4.5)
            put('cone', clay('cone', '#ff7a3c'), (x, 4.5, z + .33), (.26, .26, .7), bevel=.06)
            put('box', clay('cone', '#ff7a3c'), (x, 4.5, z + .03), (.62, .62, .08), bevel=.03)
            put('cyl', clay('band', '#fff7ea'), (x, 4.5, z + .33), (.16, .16, .13))
    else:
        for x, s in ((-7.4, .9), (7.9, 1.05)):
            rock(x, 4.6, near_h(x, 4.6) - .1, s, 2, '#c7b6a3')


def clouds():
    s = bpy.context.scene
    w = s.world.node_tree.nodes['Background']; w.inputs[0].default_value = rgb('#e8f4ff'); w.inputs[1].default_value = .95
    m = clay('cloud', '#ffffff', rough=1, bump=0)
    m.node_tree.nodes['Principled BSDF'].inputs['Subsurface Weight'].default_value = .35
    r = random.Random(3)
    for cx, cz, sc in [(-24, 18.5, 1.25), (-12, 14.6, .8), (-3.5, 19.6, 1.0), (9.5, 17.0, .72), (17, 20.3, 1.3), (26, 14.8, .9)]:
        for i in range(9):
            t = i / 8 * 2 - 1
            rad = (1.45 - abs(t) * .8) * (0.85 + r.random() * .3)
            put('blob', m, (cx + t * 3.5 * sc, 44 + r.random() * .8, cz + max(0, rad - .7) * .75 * sc), (rad * 1.15 * sc, rad * .9 * sc, rad * .8 * sc), seed=i % 4, amp=.07)


for theme in THEMES:
    for layer in LAYERS:
        if layer == 'clouds' and theme != THEMES[0]:
            continue
        scene = reset()
        {'far': lambda: far(theme == 'truck'), 'near': lambda: near(theme == 'truck'), 'clouds': clouds}[layer]()
        scene.render.filepath = f"{OUT}/{'clouds' if layer == 'clouds' else f'{layer}-{theme}'}.png"
        bpy.ops.render.render(write_still=True)
        print('rendered', scene.render.filepath)
