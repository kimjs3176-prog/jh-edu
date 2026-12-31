# 공룡 지구에 세울 장소 모형을 블렌더로 만들고 그늘(AO)을 꼭짓점 색에 구워 한 파일(GLB)로 내보내요.
#   python tools/blender/landmarks.py css/globe/landmarks.glb [미리보기.png]
import math, random, sys
import bpy, addon_utils
from mathutils import Vector, noise

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
addon_utils.enable('cycles')
bpy.ops.wm.read_factory_settings(use_empty=True)
addon_utils.enable('cycles'); addon_utils.enable('io_scene_gltf2')
scene = bpy.context.scene


def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (1,)


PARTS = []


def done(color, loc=(0, 0, 0), scale=(1, 1, 1), rot=(0, 0, 0), bevel=0, smooth=True, color2=None):
    o = bpy.context.object
    o.location, o.scale, o.rotation_euler = loc, scale, rot
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 1; b.limit_method = 'ANGLE'
        bpy.ops.object.modifier_apply(modifier='b')
    me = o.data
    a = me.color_attributes.new('Base', 'FLOAT_COLOR', 'POINT')
    zs = [v.co.z for v in me.vertices]; z0, z1 = min(zs), max(zs)
    for i, v in enumerate(me.vertices):
        t = (v.co.z - z0) / max(1e-6, z1 - z0)
        c, d = lin(color), lin(color2 or color)
        a.data[i].color = tuple(p + (q - p) * t for p, q in zip(c, d))
    if smooth:
        bpy.ops.object.shade_smooth_by_angle(angle=math.radians(38))
    PARTS.append(o)
    return o


def box(c, loc, size, rot=0, bevel=.02, **k): bpy.ops.mesh.primitive_cube_add(size=1); return done(c, loc, size, (0, 0, rot), bevel, **k)
def cyl(c, loc, r, h, r2=None, n=14, rot=(0, 0, 0), bevel=0, **k): bpy.ops.mesh.primitive_cone_add(vertices=n, radius1=r, radius2=r if r2 is None else r2, depth=h); return done(c, loc, (1, 1, 1), rot, bevel, **k)
def ball(c, loc, size, sub=2, wob=0, **k):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=1)
    for v in bpy.context.object.data.vertices:
        v.co *= 1 + noise.noise(v.co * 1.8 + Vector(loc) * 5) * wob
    return done(c, loc, size if isinstance(size, tuple) else (size,) * 3, **k)


def pine(x, y, s, snow=False):
    cyl('#9a5f3f', (x, y, .1 * s), .06 * s, .24 * s, n=7)
    for i, (r, z) in enumerate([(.3, .32), (.24, .52), (.17, .7)]):
        cyl(['#2f8a62', '#3d9c6b', '#56b27a'][i], (x, y, z * s), r * s, .32 * s, 0, n=10, color2='#f4fbff' if snow else None)


def roundtree(x, y, s):
    cyl('#9a5f3f', (x, y, .14 * s), .06 * s, .3 * s, n=7); ball('#4aa85f', (x, y, .45 * s), (.24 * s, .24 * s, .27 * s), wob=.25, color2='#7ccc66')


def korea():  # 기와집
    box('#cfc6b8', (0, 0, .06), (1.15, .8, .12)); box('#fff3dc', (0, 0, .3), (.92, .56, .4))
    for x in (-.42, -.14, .14, .42):
        cyl('#a34b3b', (x, -.3, .3), .035, .4, n=8)
    box('#8a5236', (0, -.285, .27), (.2, .03, .3)); box('#ffd98a', (-.28, -.285, .32), (.18, .03, .18)); box('#ffd98a', (.28, -.285, .32), (.18, .03, .18))
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=14, y_subdivisions=8, size=1)
    me = bpy.context.object.data
    for v in me.vertices:
        x, y = v.co.x * 2, v.co.y * 2
        v.co = Vector((x * (.72 - .16 * (1 - abs(y))), y * .52, .34 * (1 - abs(y)) ** 1.5 + .1 * abs(x) ** 3 * (.4 + .6 * abs(y))))
    m = bpy.context.object.modifiers.new('s', 'SOLIDIFY'); m.thickness = .06; bpy.ops.object.modifier_apply(modifier='s')
    done('#3f5a73', (0, 0, .5), color2='#6d8ba3'); box('#e9eef2', (0, 0, .87), (1.0, .07, .07)); roundtree(.62, .3, .9)


def mongolia():  # 게르
    cyl('#fff6e6', (0, 0, .2), .5, .4, .5, n=24); cyl('#fffaf0', (0, 0, .52), .54, .26, .12, n=24); cyl('#d9634b', (0, 0, .39), .525, .07, n=24)
    cyl('#d9634b', (0, 0, .66), .13, .06, n=14); box('#e0813c', (0, -.49, .18), (.2, .06, .32)); box('#4f8fc0', (0, -.525, .18), (.1, .02, .22), bevel=.005)
    ball('#d3b083', (.62, -.2, .06), (.14, .11, .1), wob=.4); ball('#c69e70', (-.6, -.28, .05), (.1, .1, .08), wob=.4)


def canada():  # 눈 쌓인 숲
    pine(0, .05, 1.25, True); pine(-.4, -.12, .85, True); pine(.4, -.18, .95, True); ball('#ffffff', (0, 0, 0), (.62, .5, .08))


def us_north():  # 들판의 헛간
    box('#d9543f', (0, 0, .24), (.62, .8, .48), smooth=False)
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=.62, radius2=.3, depth=.3, rotation=(0, 0, 0)); done('#6b4a45', (0, 0, .6), (.86, 1.02, 1), (0, 0, math.pi / 4), .02, smooth=False)
    box('#fff4df', (0, -.405, .2), (.26, .03, .36)); box('#d9543f', (0, -.42, .2), (.19, .02, .29)); cyl('#dfe6ea', (.5, .18, .36), .15, .72, n=16); ball('#b8c4cc', (.5, .18, .72), (.15, .15, .12))
    for i in range(6):
        cyl('#f0c84f', (-.62 + (i % 2) * .16, -.35 + i * .13, .1), .05, .2, .02, n=6)


def us_west():  # 붉은 바위산
    for x, y, r, h in ((-.28, .1, .3, .82), (.3, .12, .25, .6), (.05, -.28, .17, .38)):
        z = 0
        for i, (c, k, q) in enumerate([('#c9643f', 1.18, .3), ('#e38b55', 1, .28), ('#cf6f45', .92, .24), ('#efa468', .88, .18)]):
            cyl(c, (x, y, z + h * q / 2), r * k, h * q, r * k * .95, n=11, bevel=.015); z += h * q


def texas():  # 선인장
    g, g2 = '#3f9d5c', '#6bc26a'
    cyl(g, (0, 0, .42), .13, .84, .12, n=12, color2=g2); ball(g2, (0, 0, .84), .12)
    for s, z, h in ((-1, .4, .34), (1, .3, .42)):
        cyl(g, (s * .19, 0, z), .075, .26, n=10, rot=(0, math.pi / 2, 0)); cyl(g, (s * .3, 0, z + h / 2), .078, h, n=10, color2=g2); ball(g2, (s * .3, 0, z + h), .078); ball(g, (s * .3, 0, z), .08)
    ball('#ff7fa0', (.03, -.02, .97), .06); ball('#d9a066', (.42, -.24, .06), (.16, .12, .1), wob=.4); ball('#c98d58', (-.4, -.2, .05), (.12, .1, .08), wob=.4)


def argentina():  # 눈 덮인 산
    for x, y, r, h in ((0, .08, .52, 1.0), (-.38, -.08, .36, .62), (.38, -.1, .38, .7)):
        bpy.ops.mesh.primitive_cone_add(vertices=9, radius1=r, radius2=0, depth=h); done('#7f8fa8', (x, y, h / 2), smooth=False)
        bpy.ops.mesh.primitive_cone_add(vertices=9, radius1=r * .46, radius2=0, depth=h * .45); done('#ffffff', (x, y, h * .79), smooth=False)


def england():  # 시계탑
    box('#cfa878', (0, 0, .42), (.3, .3, .84)); box('#b98d5e', (0, 0, .04), (.42, .42, .1)); box('#e3c08d', (0, 0, .86), (.37, .37, .28))
    for a in range(4):
        d = (math.sin(a * math.pi / 2), -math.cos(a * math.pi / 2))
        cyl('#ffffff', (d[0] * .19, d[1] * .19, .86), .11, .02, n=18, rot=(math.pi / 2, 0, a * math.pi / 2)); box('#41506b', (d[0] * .205, d[1] * .205, .89), (.018 + abs(d[0]) * -.01, .018, .08), bevel=0)
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=.29, radius2=0, depth=.42); done('#4f7f78', (0, 0, 1.2), rot=(0, 0, math.pi / 4), smooth=False)
    ball('#ffd05a', (0, 0, 1.42), .035); roundtree(-.42, -.1, .7); roundtree(.42, .06, .85)


def egypt():  # 피라미드
    for x, y, r, h in ((-.12, .1, .62, .84), (.42, -.22, .36, .48)):
        n = 7
        for i in range(n):
            k = 1 - i / n
            box(['#f1cd7f', '#e4b965'][i % 2], (x, y, h * (i + .5) / n), (r * 1.4 * k, r * 1.4 * k, h / n), bevel=.012, smooth=False)
        box('#fff0b8', (x, y, h * 1.02), (r * .13, r * .13, h * .07), bevel=.01)
    cyl('#a8744a', (-.6, -.34, .16), .03, .34, n=7)
    for i in range(6):
        a = i / 6 * math.tau; ball('#4fae5c', (-.6 + math.cos(a) * .1, -.34 + math.sin(a) * .1, .34), (.13, .04, .025), rot=(0, .4, a), sub=1)


def new_jersey():  # 등대
    ball('#a9a19b', (0, 0, .04), (.46, .4, .13), wob=.35)
    for i in range(5):
        r = .22 - i * .02; cyl(['#ffffff', '#e2574c'][i % 2], (0, 0, .2 + i * .15), r, .15, r - .02, n=18)
    cyl('#41506b', (0, 0, .89), .18, .04, n=18); cyl('#ffe27a', (0, 0, .98), .09, .16, n=12); cyl('#e2574c', (0, 0, 1.12), .14, .14, 0, n=16)


def tanzania():  # 바오바브나무
    cyl('#b07a57', (0, 0, .36), .23, .72, .15, n=12, color2='#c9966f')
    for i in range(6):
        a = i / 6 * math.tau + .3
        cyl('#b98460', (math.cos(a) * .17, math.sin(a) * .17, .76), .05, .34, .03, n=7, rot=(math.sin(a) * -.9, math.cos(a) * .9, 0))
        ball('#66b257', (math.cos(a) * .34, math.sin(a) * .34, .92), (.23, .23, .12), wob=.3, color2='#9ad062')
    ball('#66b257', (0, 0, .98), (.26, .26, .14), wob=.3, color2='#9ad062'); ball('#e3bd74', (0, 0, 0), (.55, .5, .05))


MODELS = {'korea': korea, 'mongolia': mongolia, 'canada': canada, 'us-north': us_north, 'us-west': us_west, 'texas': texas,
          'argentina': argentina, 'england': england, 'egypt': egypt, 'new-jersey': new_jersey, 'tanzania': tanzania}
scene.render.engine = 'CYCLES'; scene.cycles.samples = 48
w = bpy.data.worlds.new('w'); scene.world = w; w.light_settings.distance = .7
mat = bpy.data.materials.new('clay'); mat.use_nodes = True
vc = mat.node_tree.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'
mat.node_tree.links.new(vc.outputs['Color'], mat.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
objs = []
for i, (name, make) in enumerate(MODELS.items()):
    PARTS.clear(); make()
    # 받침: AO를 구울 때 바닥 그늘이 지도록 잠깐 깔아 둬요
    bpy.ops.mesh.primitive_circle_add(vertices=24, radius=1.6, fill_type='NGON', location=(0, 0, 0)); floor = bpy.context.object
    bpy.ops.object.select_all(action='DESELECT')
    for p in PARTS:
        p.select_set(True)
    bpy.context.view_layer.objects.active = PARTS[0]; bpy.ops.object.join()
    o = bpy.context.object; o.name = o.data.name = name; o.data.materials.clear(); o.data.materials.append(mat)
    ao = o.data.color_attributes.new('Col', 'BYTE_COLOR', 'CORNER'); o.data.color_attributes.active_color = ao
    scene.render.bake.target = 'VERTEX_COLORS'
    bpy.ops.object.bake(type='AO')
    base, col = o.data.color_attributes['Base'], o.data.color_attributes['Col']
    for lp in o.data.loops:
        k = .45 + .55 * min(1, col.data[lp.index].color[0] * 1.15); b = base.data[lp.vertex_index].color
        col.data[lp.index].color = (b[0] * k, b[1] * k, b[2] * k, 1)
    o.data.color_attributes.remove(o.data.color_attributes['Base'])
    o.data.color_attributes.active_color = o.data.color_attributes['Col']; o.data.color_attributes.render_color_index = 0
    bpy.data.objects.remove(floor); objs.append(o); o.hide_render = True
bpy.ops.object.select_all(action='DESELECT')
for o in objs:
    o.select_set(True)
bpy.ops.export_scene.gltf(filepath=args[0], export_format='GLB', use_selection=True, export_yup=True, export_texcoords=False, export_materials='NONE', export_vertex_color='ACTIVE', export_all_vertex_colors=False)
print('tris', {o.name: sum(len(p.vertices) - 2 for p in o.data.polygons) for o in objs})
if len(args) > 1:
    for i, o in enumerate(objs):
        o.hide_render = False; o.location = ((i % 6 - 2.5) * 1.75, -(i // 6) * 2.4, 0); o.rotation_euler = (0, 0, .35)
    sun = bpy.data.objects.new('s', bpy.data.lights.new('s', 'SUN')); sun.data.energy = 3; sun.rotation_euler = (.7, .3, .4); bpy.context.collection.objects.link(sun)
    cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); bpy.context.collection.objects.link(cam); scene.camera = cam
    cam.location = (0, -11, 6.5); cam.rotation_euler = (Vector((0, -1.2, .2)) - cam.location).to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = 38
    w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.7, .85, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .8
    scene.view_settings.view_transform = 'Standard'; scene.render.resolution_x, scene.render.resolution_y = 1300, 620
    scene.render.filepath = args[1]; scene.cycles.use_denoising = True; bpy.ops.render.render(write_still=True)
