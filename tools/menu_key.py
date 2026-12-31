"""DrillBear – a főmenü gombjának besüllyesztett kerete és nyomólapja (Blender, Cycles): <mappa>/key_fr.png, key_pl.png. v8.46
Futtatás: python3 tools/menu_key.py <mappa>   (bpy szükséges); utána tools/menu_mach.py. 1 egység = 97,6 képpont a 780 képpontos felülnézeten."""
import math
import os
import sys

import bpy
from mathutils import Vector

OUT = os.path.abspath(sys.argv[1])
R = math.radians
W, H, T = 2.06, 1.42, .24                                  # a keret fél szélessége, fél magassága, vastagsága
CW, CH, K = 4.3, 3.0, 195                                   # a kép mérete (egység), képpont / egység


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine, s.cycles.samples, s.cycles.use_denoising, s.render.film_transparent = 'CYCLES', 24, True, True
    s.view_settings.view_transform = 'Standard'
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True
    t = w.node_tree; b = t.nodes.get('Background'); L = t.links.new
    tc, sp, r = (t.nodes.new('ShaderNode' + k) for k in ('TexCoord', 'SeparateXYZ', 'ValToRGB'))
    L(tc.outputs['Generated'], sp.inputs[0]); L(sp.outputs['Z'], r.inputs[0]); L(r.outputs[0], b.inputs[0])
    e = r.color_ramp.elements
    e[0].color, e[1].color = (.3, .18, .1, 1), (.95, .93, .88, 1)
    e.new(.45).color = (.03, .025, .02, 1); e.new(.6).color = (.35, .33, .3, 1)
    b.inputs[1].default_value = .9


def mat(c, m, r, noise=0, emit=0, ec=None, scale=2.2):
    """fém: foltos érdesség és szín"""
    k = bpy.data.materials.new('m'); k.use_nodes = True
    t = k.node_tree; p = t.nodes['Principled BSDF']; I = p.inputs; L = t.links.new
    I['Metallic'].default_value, I['Roughness'].default_value, I['Base Color'].default_value = m, r, (*c, 1)
    if emit:
        I['Emission Color'].default_value, I['Emission Strength'].default_value = (*(ec or c), 1), emit
    if noise:
        g, z, rr, q, bu = (t.nodes.new('ShaderNode' + n) for n in ('NewGeometry', 'TexNoise', 'MapRange', 'ValToRGB', 'Bump'))
        z.inputs['Scale'].default_value, z.inputs['Detail'].default_value, z.inputs['Roughness'].default_value = scale, 8, .68
        for i, v in enumerate((.3, .7, r - .12, min(1, r + .3))):
            rr.inputs[i + 1].default_value = v
        e = q.color_ramp.elements
        e[0].position, e[1].position, e[0].color, e[1].color = .36, .58, (*[v * (1 - noise) for v in c], 1), (*c, 1)
        bu.inputs['Strength'].default_value, bu.inputs['Distance'].default_value = .12, .05
        L(g.outputs['Position'], z.inputs['Vector']); L(z.outputs[0], rr.inputs[0]); L(rr.outputs[0], I['Roughness'])
        L(z.outputs[0], q.inputs[0]); L(q.outputs[0], I['Base Color'])
        L(z.outputs[0], bu.inputs['Height']); L(bu.outputs[0], I['Normal'])
    return k


def streak(k):
    """hosszanti karcok: függőlegesen megnyújtott zaj"""
    t = k.node_tree; L = t.links.new; p = t.nodes['Principled BSDF']
    g, mp, n, r, x, f = (t.nodes.new('ShaderNode' + s) for s in ('NewGeometry', 'Mapping', 'TexNoise', 'ValToRGB', 'Mix', 'Math'))
    mp.inputs['Scale'].default_value = (26, 26, 1.1)
    n.inputs['Scale'].default_value, n.inputs['Detail'].default_value = 1, 5
    e = r.color_ramp.elements
    e[0].position, e[1].position, e[0].color = .66, .71, (0, 0, 0, 1)
    old = p.inputs['Base Color'].links[0].from_socket
    x.data_type = 'RGBA'; x.inputs[7].default_value = (.4, .37, .32, 1)
    f.operation = 'MULTIPLY'; f.inputs[1].default_value = .75
    L(g.outputs['Position'], mp.inputs[0]); L(mp.outputs[0], n.inputs['Vector']); L(n.outputs[0], r.inputs[0])
    L(r.outputs[0], f.inputs[0]); L(f.outputs[0], x.inputs[0]); L(old, x.inputs[6]); L(x.outputs[2], p.inputs['Base Color'])
    return k


def rect(a, b, c):
    return [(c - a, -b), (a - c, -b), (a, c - b), (a, b - c), (a - c, b), (c - a, b), (-a, b - c), (-a, c - b)]


def plate(pts, m, y, ext, bev):
    c = bpy.data.curves.new('p', 'CURVE'); c.dimensions, c.fill_mode = '2D', 'BOTH'
    s = c.splines.new('POLY'); s.points.add(len(pts) - 1); s.use_cyclic_u = True
    for i, (a, b) in enumerate(pts):
        s.points[i].co = (a, b, 0, 1)
    c.extrude, c.bevel_depth, c.bevel_resolution = ext, bev, 2
    o = bpy.data.objects.new('p', c); bpy.context.collection.objects.link(o)
    o.rotation_euler, o.location = (R(90), 0, 0), (0, y, 0); c.materials.append(m)


def cyl(p, r, d, m, n, rz, bev):
    bpy.ops.mesh.primitive_cylinder_add(vertices=n, radius=r, depth=d, location=p, rotation=(R(90), R(rz), 0))
    o = bpy.context.object; o.data.materials.append(m); q = o.modifiers.new('b', 'BEVEL'); q.width = bev; q.segments = 2


def area(p, e, sz, c):
    d = bpy.data.lights.new('a', 'AREA'); d.energy, d.size, d.color = e, sz, c
    o = bpy.data.objects.new('a', d); bpy.context.collection.objects.link(o)
    o.location = p; o.rotation_euler = (-Vector(p)).to_track_quat('-Z', 'Y').to_euler()


def cam():
    s = bpy.context.scene; d = bpy.data.cameras.new('c'); d.type, d.ortho_scale = 'ORTHO', CW
    o = bpy.data.objects.new('c', d); bpy.context.collection.objects.link(o)
    o.location, o.rotation_euler, s.camera = (0, -20, 0), (R(90), 0, 0), o
    s.render.resolution_x, s.render.resolution_y = int(CW * K), int(CH * K)
    area((-4, -6, 5), 520, 3, (1, .95, .88)); area((-3, -7, -3), 240, 4, (1, .93, .85)); area((5, -6, 0), 80, 4, (1, .8, .6))


def go(n):
    bpy.context.scene.render.filepath = os.path.join(OUT, n + '.png')
    bpy.ops.render.render(write_still=True)


a, b = W - T, H - T
# a keret: vastag acél, csavarokkal; az akna alján borostyán fény
reset()
fr = streak(mat((.125, .14, .162), 1, .36, .5, scale=3.5))
dk, bo = mat((.012, .012, .014), .8, .5, .4), mat((.42, .43, .44), 1, .3, .3)
plate(rect(W, H, .2), dk, 1, .05, .01)
for sg in (1, -1):
    plate([(-W, sg * H), (W, sg * H), (a, sg * b), (-a, sg * b)][::sg], fr, .3, .3, .05)
    plate([(sg * W, -H), (sg * W, H), (sg * a, b), (sg * a, -b)][::sg], fr, .3, .3, .05)
    B = [(x, sg * (H - .11)) for x in (-1.8, -1.2, -.6, 0, .6, 1.2, 1.8)] + [(sg * (W - .11), z) for z in (-.65, 0, .65)]
    for x, z in B:
        cyl((x, -.05, z), .0675, .05, dk, 48, 0, .005); cyl((x, -.1, z), .05, .09, bo, 6, (x * 77 + z * 41) % 60, .012)
plate(rect(a, b, .02), mat((1, .45, .05), 0, .5, 0, 5, (1, .36, .03)), 1, .02, 0)
cam(); go('key_fr')
# a nyomólap külön kép: benyomódik
reset()
pl = streak(mat((.62, .27, .045), .7, .36, .4, scale=3))
plate(rect(a - .2, b - .2, .16), pl, .75, .16, .10)
plate(rect(a - .34, b - .34, .1), mat((.012, .012, .014), .8, .5, .4), .56, .02, 0)
plate(rect(a - .37, b - .37, .09), mat((.36, .13, .02), .7, .42, .4, scale=3), .54, .02, .02)
cam(); go('key_pl')
