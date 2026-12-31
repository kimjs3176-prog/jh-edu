# 공룡 도감의 입체 공룡을 블렌더로 빚어요: 공을 이어 붙여 덩어리를 만들고(복셀 리메시), 색과 그늘(AO)을 꼭짓점에 구워요.
#   python tools/blender/dinos3d.py css/dino3d/dinos.glb [미리보기.png]
# 방향: +X가 머리, +Z가 위. 발바닥이 z=0.
import math, sys
import bpy, bmesh, addon_utils
from mathutils import Vector, Matrix, noise

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
bpy.ops.wm.read_factory_settings(use_empty=True)
addon_utils.enable('cycles'); addon_utils.enable('io_scene_gltf2')
scene = bpy.context.scene
CREAM, INK = '#FFF3D6', '#283039'


def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c]


def mixc(a, b, t):
    t = max(0, min(1, t)); return [p + (q - p) * t for p, q in zip(a, b)]


def smooth(a, b, x):
    t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t)


def tube(*pts):
    """(x, y, z, r) 점들을 따라 공을 촘촘히 놓아요."""
    out = []
    for a, b in zip(pts, pts[1:]):
        n = max(2, int(math.dist(a[:3], b[:3]) / (min(a[3], b[3]) * .3 + .01)))
        for k in range(n + 1):
            t = k / n; out.append(tuple(p + (q - p) * t for p, q in zip(a, b)))
    return [((x, y, z), r) for x, y, z, r in out]


def both(parts):
    """왼쪽·오른쪽에 하나씩"""
    return parts + [((c[0], -c[1], c[2]), r) for c, r in parts]


def mesh_of(parts, sub=3):
    bm = bmesh.new()
    for item in parts:
        c, r = item[0], item[1]
        rot = Matrix.Rotation(item[2], 4, 'Y') if len(item) > 2 else Matrix()
        s = Matrix.Diagonal((*((r,) * 3 if isinstance(r, (int, float)) else r), 1))
        bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1, matrix=Matrix.Translation(c) @ rot @ s)
    me = bpy.data.meshes.new('m'); bm.to_mesh(me); bm.free()
    return me


def obj_of(me, name='o'):
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    return o


def paint(o, color):
    """color: 색(문자열) 또는 (자리, 방향) → 선형 RGB 함수"""
    me = o.data
    a = me.color_attributes.get('Base') or me.color_attributes.new('Base', 'FLOAT_COLOR', 'POINT')
    for v in me.vertices:
        c = lin(color) if isinstance(color, str) else color(v.co, v.normal)
        a.data[v.index].color = (*c, 1)
    for p in me.polygons:
        p.use_smooth = True
    return o


def skin(parts, color, voxel=.04, tris=4400, relax=10):
    """공들을 한 덩어리 찰흙으로"""
    o = obj_of(mesh_of(parts))
    m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = voxel; bpy.ops.object.modifier_apply(modifier='r')
    m = o.modifiers.new('s', 'SMOOTH'); m.factor = .7; m.iterations = relax; bpy.ops.object.modifier_apply(modifier='s')
    m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, tris / max(1, len(o.data.polygons) * 2)); bpy.ops.object.modifier_apply(modifier='d')
    return paint(o, color)


def solid(parts, color, sub=2):
    return paint(obj_of(mesh_of(parts, sub)), color)


def cone(color, base, tip, r, n=10):
    base, tip = Vector(base), Vector(tip); d = tip - base
    bpy.ops.mesh.primitive_cone_add(vertices=n, radius1=r, radius2=r * .12, depth=d.length, location=(base + tip) / 2, rotation=d.to_track_quat('Z', 'Y').to_euler())
    o = bpy.context.object; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    return paint(o, color)


def plate(color, at, w, h, lean=0, yaw=0, thick=.05):
    """등판: 잎 모양 판"""
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1, matrix=Matrix.Diagonal((w, thick, h, 1)))
    for v in bm.verts:  # 위는 뾰족하게, 아래는 좁게
        t = v.co.z / h; v.co.x *= (1 - .55 * max(0, t) ** 1.5) * (1 - .35 * max(0, -t))
    me = bpy.data.meshes.new('p'); bm.to_mesh(me); bm.free()
    o = obj_of(me); o.location = at; o.rotation_euler = (lean, 0, yaw); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    dark = mixc(lin(color), [0, 0, 0], .25)
    return paint(o, lambda co, n, z0=at[2], c=lin(color): mixc(dark, c, smooth(z0 - h * .7, z0 + h * .5, co.z)))


def eyes(x, y, z, r, fierce=False, look=(.5, .82, .12)):
    out = []
    for s in (1, -1):
        c = Vector((x, y * s, z)); d = Vector((look[0], look[1] * s, look[2])).normalized()
        if fierce:  # 사냥꾼의 눈: 호박색에 가늘고 긴 눈동자, 반짝임 없이
            out.append(solid([(c, r)], '#E0A630'))
            out.append(solid([(c + d * r * .62, (r * .5, r * .5, r * .5))], '#B87420', 2))
            out.append(solid([(c + d * r * .84, (r * .16, r * .3, r * .46))], INK, 2))
        else:
            out.append(solid([(c, r)], '#FFFBF0'))
            out.append(solid([(c + d * r * .5, r * .66)], '#7A4632'))
            out.append(solid([(c + d * r * .78, r * .44)], INK))
            out.append(solid([(c + d * r * 1.02 + Vector((-.1 * r, 0, .34 * r)), r * .17)], '#FFFFFF', 1))
    return out


def toes(x, y, z, r, n=3, spread=.11):
    return [solid([((x, s * (y + (k - (n - 1) / 2) * spread), z), (r * 1.15, r, r * .9))], CREAM) for s in (1, -1) for k in range(n)]


def hide(base, belly, spot, top, back=lambda co: True, kind='spot'):
    """몸 색: 배는 밝게, 등에는 무늬. top은 등 높이(대략)."""
    b, l, s = lin(base), lin(belly), lin(spot)
    def f(co, n):
        c = mixc(b, l, smooth(.25, .8, -n.z) * smooth(top * .75, top * .3, co.z))
        c = mixc(c, l, smooth(top * .42, top * .2, co.z) * .5 * smooth(-.2, .5, -n.z))
        if back(co) and n.z > .1:
            if kind == 'stripe':
                m = smooth(.55, .8, math.sin(co.x * 8.5 + abs(co.y) * 3)) * smooth(.15, .6, n.z)
            else:
                m = smooth(.18, .3, noise.noise(Vector((co.x * 2.6, co.y * 2.6, co.z * 2.6)))) * smooth(.1, .5, n.z)
            c = mixc(c, s, m * .8)
        return c
    return f


def trex():
    C = '#E8664A'
    body = tube((-.75, 0, 1.6, .5), (-.1, 0, 1.75, .62), (.45, 0, 1.95, .55), (.85, 0, 2.3, .42), (1.05, 0, 2.55, .4))
    body += tube((-.75, 0, 1.6, .5), (-1.5, 0, 1.5, .34), (-2.2, 0, 1.52, .19), (-2.85, 0, 1.62, .06))
    body += [((1.38, 0, 2.66), (.56, .42, .42)), ((1.9, 0, 2.6), (.46, .33, .3)), ((2.2, 0, 2.55), (.22, .26, .22))]   # 머리와 주둥이
    body += [((1.72, 0, 2.2), (.5, .29, .13), -.08)]                                                                 # 아래턱
    body += both([((1.33, .24, 2.98), (.2, .13, .1))])                                                                # 눈 위 능선
    body += both([((-.2, .4, 1.3), (.46, .3, .6))] + tube((-.1, .42, .95, .21), (-.32, .42, .5, .15), (-.12, .42, .14, .14)) + [((.12, .42, .11), (.36, .2, .11))])
    body += both(tube((.8, .4, 1.75, .12), (1.02, .43, 1.5, .09), (1.2, .43, 1.55, .07)))
    o = [skin(body, hide(C, '#FFC9A8', '#B8402C', 2.6, lambda co: co.x < 1.0, 'stripe'))]
    o += eyes(1.5, .34, 2.78, .13, True)
    for s in (1, -1):
        for k in range(5):  # 이빨
            x = 1.5 + k * .15; o.append(cone('#FFFFFF', (x, s * (.27 - k * .012), 2.4), (x + .01, s * (.27 - k * .012), 2.25), .045, 6))
        o.append(solid([((2.22, s * .13, 2.68), .03)], INK, 1))
        for k in range(2):
            o.append(solid([((1.27 + k * .05, s * (.42 + k * .03), 1.56 - k * .05), .035)], CREAM, 1))
    return o + toes(.42, .42, .07, .075)


def tri():
    C, A = '#4FA3D9', '#2F6FA3'
    body = tube((-1.0, 0, 1.15, .55), (-.2, 0, 1.25, .7), (.6, 0, 1.2, .62), (1.1, 0, 1.15, .45))
    body += tube((-1.0, 0, 1.15, .55), (-1.7, 0, .95, .3), (-2.3, 0, .7, .12), (-2.6, 0, .6, .05))
    body += [((1.55, 0, 1.15), (.5, .42, .42)), ((2.0, 0, 1.02), (.34, .28, .3)), ((2.27, 0, .92), (.16, .17, .2))]    # 머리와 부리
    for x in (-.85, .75):
        body += both(tube((x, .45, .9, .27), (x + .03, .47, .4, .22), (x + .05, .47, .16, .22)))
    o = [skin(body, hide(C, '#CFEAFA', A, 1.9, lambda co: co.x < 1.0))]
    # 목둘레 주름 장식(프릴)
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1, matrix=Matrix.Diagonal((.13, .82, .78, 1)))
    me = bpy.data.meshes.new('f'); bm.to_mesh(me); bm.free(); f = obj_of(me); f.location = (1.18, 0, 1.55); f.rotation_euler = (0, -.5, 0)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    a, d = lin(A), lin('#8CC8EE')
    o.append(paint(f, lambda co, n: mixc(a, d, smooth(.55, .2, math.hypot(co.y, co.z - 1.55) / .8) * smooth(0, .4, n.x))))
    for k in range(7):  # 프릴 가장자리 돌기
        t = (k - 3) * .42; q = Matrix.Rotation(-.5, 4, 'Y') @ Vector((0, math.sin(t) * .8, math.cos(t) * .76)); o.append(solid([((1.18 + q.x, q.y, 1.55 + q.z), .075)], CREAM, 1))
    for s in (1, -1):
        o.append(cone(CREAM, (1.62, s * .2, 1.45), (2.3, s * .3, 2.0), .1))
    o.append(cone(CREAM, (2.1, 0, 1.2), (2.3, 0, 1.5), .08))
    o += eyes(1.78, .33, 1.22, .135)
    for s in (1, -1):
        o.append(solid([((2.3, s * .08, 1.0), .025)], INK, 1))
        o.append(solid([((1.72, s * .4, 1.0), (.09, .03, .06))], '#EF8D81', 1))
    return o + toes(-.62, .47, .07, .08) + toes(.98, .47, .07, .08)


def brachio():
    C = '#6DBB72'
    body = tube((-.8, 0, 1.45, .55), (-.1, 0, 1.7, .68), (.55, 0, 2.0, .58), (.95, 0, 2.6, .36), (1.2, 0, 3.3, .27), (1.4, 0, 4.0, .22), (1.6, 0, 4.45, .21))
    body += tube((-.8, 0, 1.45, .55), (-1.5, 0, 1.15, .33), (-2.2, 0, .8, .17), (-2.8, 0, .55, .05))
    body += [((1.78, 0, 4.58), (.4, .3, .28)), ((2.05, 0, 4.5), (.26, .24, .2)), ((1.62, 0, 4.78), (.2, .18, .16))]  # 머리, 이마 혹
    body += both(tube((.6, .42, 1.5, .27), (.65, .44, .6, .22), (.67, .44, .17, .23)))
    body += both(tube((-.75, .42, 1.2, .29), (-.75, .44, .5, .23), (-.73, .44, .17, .24)))
    o = [skin(body, hide(C, '#D9F2C9', '#3E8E4A', 2.6, lambda co: co.z > 1.3 and co.x < 1.3), tris=4800)]
    o += eyes(1.86, .21, 4.67, .115)
    for s in (1, -1):
        o.append(solid([((2.2, s * .08, 4.56), .022)], INK, 1))
        o.append(solid([((1.9, s * .26, 4.5), (.07, .025, .05))], '#EF8D81', 1))
    return o + toes(.9, .44, .07, .075) + toes(-.5, .44, .07, .075)


def stego():
    C, A = '#F2B134', '#E0663A'
    back = lambda x: 1.95 - .33 * (x + .15) ** 2   # 등선
    body = tube((-.95, 0, 1.15, .55), (-.15, 0, 1.35, .7), (.6, 0, 1.1, .5), (1.2, 0, .85, .3), (1.55, 0, .75, .24))
    body += tube((-.95, 0, 1.15, .55), (-1.7, 0, 1.0, .3), (-2.4, 0, .95, .13), (-2.8, 0, .95, .06))
    body += [((1.85, 0, .74), (.36, .25, .23)), ((2.12, 0, .68), (.2, .18, .16))]
    body += both(tube((.7, .4, .8, .22), (.75, .42, .4, .18), (.77, .42, .15, .19)))
    body += both(tube((-.8, .44, 1.0, .29), (-.85, .46, .45, .22), (-.82, .46, .16, .23)))
    o = [skin(body, hide(C, '#FFE9A8', '#C98516', 2.0, lambda co: co.x < 1.4))]
    for k, (x, h) in enumerate([(-1.45, .2), (-1.0, .34), (-.5, .46), (0, .52), (.5, .42), (.95, .28), (1.3, .17)]):
        z = min(back(x), 1.95) - .12 - max(0, x - .5) * .5 - max(0, -x - .9) * .25
        o.append(plate(A, (x, .1 if k % 2 else -.1, z + h * .75), h * .62, h, lean=(-.16 if k % 2 else .16), yaw=0))
    for s in (1, -1):
        for x in (-2.35, -2.65):
            o.append(cone(CREAM, (x, s * .05, .98), (x - .12, s * .5, 1.3), .06, 8))
        o.append(solid([((2.24, s * .07, .7), .02)], INK, 1))
        o.append(solid([((1.92, s * .22, .62), (.06, .02, .045))], '#EF8D81', 1))
    o += eyes(1.9, .18, .82, .1)
    return o + toes(1.02, .42, .07, .07) + toes(-.58, .46, .07, .08)


MODELS = {'trex': trex, 'tri': tri, 'brachio': brachio, 'stego': stego}
scene.render.engine = 'CYCLES'; scene.cycles.samples = 64
w = bpy.data.worlds.new('w'); scene.world = w; w.light_settings.distance = 1.2
mat = bpy.data.materials.new('clay'); mat.use_nodes = True
vc = mat.node_tree.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'
mat.node_tree.links.new(vc.outputs['Color'], mat.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
mat.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .55
done = []
for name, make in MODELS.items():
    parts = make()
    bpy.ops.object.select_all(action='DESELECT')
    for p in parts:
        p.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.join()
    o = bpy.context.object; o.name = o.data.name = name
    # 크기를 맞춰요: 가장 긴 쪽이 2, 발바닥이 z=0, 가운데 정렬
    xs = [v.co.x for v in o.data.vertices]; zs = [v.co.z for v in o.data.vertices]
    k = 2 / max(max(xs) - min(xs), max(zs) - min(zs)); cx = (max(xs) + min(xs)) / 2
    for v in o.data.vertices:
        v.co = Vector(((v.co.x - cx) * k, v.co.y * k, (v.co.z - min(zs)) * k))
    o.data.materials.clear(); o.data.materials.append(mat)
    bpy.ops.mesh.primitive_circle_add(vertices=24, radius=3, fill_type='NGON', location=(0, 0, 0)); floor = bpy.context.object
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    ao = o.data.color_attributes.new('Col', 'BYTE_COLOR', 'CORNER'); o.data.color_attributes.active_color = ao
    scene.render.bake.target = 'VERTEX_COLORS'; bpy.ops.object.bake(type='AO')
    base, col = o.data.color_attributes['Base'], o.data.color_attributes['Col']
    # 꼭짓점마다 고르게: 모서리별 값이 달라 꼭짓점이 쪼개지면 파일이 커져요
    acc = [[0, 0] for _ in o.data.vertices]
    for lp in o.data.loops:
        acc[lp.vertex_index][0] += col.data[lp.index].color[0]; acc[lp.vertex_index][1] += 1
    for lp in o.data.loops:
        s, n = acc[lp.vertex_index]; g = .5 + .5 * min(1, s / n * 1.12); b = base.data[lp.vertex_index].color
        col.data[lp.index].color = (b[0] * g, b[1] * g, b[2] * g, 1)
    o.data.color_attributes.remove(o.data.color_attributes['Base'])
    o.data.color_attributes.active_color = o.data.color_attributes['Col']; o.data.color_attributes.render_color_index = 0
    bpy.data.objects.remove(floor); done.append(o); o.hide_render = True
bpy.ops.object.select_all(action='DESELECT')
for o in done:
    o.select_set(True)
bpy.ops.export_scene.gltf(filepath=args[0], export_format='GLB', use_selection=True, export_yup=True, export_texcoords=False, export_materials='NONE', export_vertex_color='ACTIVE', export_all_vertex_colors=False)
print('tris', {o.name: len(o.data.polygons) for o in done})
if len(args) > 1:
    for i, o in enumerate(done):
        o.hide_render = False; o.location = ((i % 2 - .5) * 2.6, 0, -(i // 2) * 2.5); o.rotation_euler = (0, 0, -.6)
    sun = bpy.data.objects.new('s', bpy.data.lights.new('s', 'SUN')); sun.data.energy = 3; sun.rotation_euler = (1.0, 0, -.5); bpy.context.collection.objects.link(sun)
    cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); bpy.context.collection.objects.link(cam); scene.camera = cam
    cam.data.type = 'ORTHO'; cam.data.ortho_scale = 5.6; cam.location = (0, -12, 0); cam.rotation_euler = (math.pi / 2, 0, 0)
    w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.75, .88, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .9
    scene.view_settings.view_transform = 'Standard'; scene.render.resolution_x, scene.render.resolution_y = 1200, 1100
    scene.render.filepath = args[1]; scene.cycles.use_denoising = True; bpy.ops.render.render(write_still=True)
