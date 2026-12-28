"""Depó 2.0 – a hiányzó tárgyak és a csarnok képei: 3D-modell, a játék tégla- és lemezmintáival, valódi fényekkel (Blender, Cycles).
Futtatás (Python 3.13, külön venv): pip install bpy ; python wall.py ; python parts.py wheel liftb cont belt ladle more town ; python yard.py ground track silo hopb beltb lift misc flst flturn 0 13 ; python rail.py 0 1 2 3 4 5 6 7 wheels wagon ; python pack2.py
rail.py: 8 mozdony, 2 vagon, kerekek, hajtórúd; yard.py: udvar, vágány, siló, garat, szalag, targonca 13 irányból; view(): közös, 15°-os kamera.
A képek a mappa out/ almappájába kerülnek; pack.py: tónus, sötét kontúr, a siló ablaka átlátszó."""
import bpy,math,sys,os
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));A=ROOT+'/assets/gfx/';OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'out','');os.makedirs(OUT,exist_ok=True)
EXP=float(os.environ.get('EXP',-.15))
def reset(sun=3.2,amb=.55,ambc=(.75,.85,1)):
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene
    s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=int(os.environ.get('SPP',40));s.cycles.use_denoising=True;s.cycles.max_bounces=5
    s.render.film_transparent=True;s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Very High Contrast';s.view_settings.exposure=EXP
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;b=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground');b.inputs[0].default_value=(*ambc,1);b.inputs[1].default_value=amb*1.25
    N=w.node_tree.nodes;L=w.node_tree.links;tc=N.new('ShaderNodeTexCoord');sp=N.new('ShaderNodeSeparateXYZ');L.new(tc.outputs['Generated'],sp.inputs[0]);mr=N.new('ShaderNodeMapRange');mr.inputs[1].default_value=-1;L.new(sp.outputs[2],mr.inputs[0]);cr=N.new('ShaderNodeValToRGB');L.new(mr.outputs[0],cr.inputs[0]);e=cr.color_ramp.elements;e[0].color=(.03,.02,.015,1);e[1].color=(.1,.16,.3,1);q=e.new(.44);q.color=(.07,.045,.03,1);q=e.new(.53);q.color=(1.5,1.0,.62,1);q=e.new(.64);q.color=(.35,.36,.42,1);L.new(cr.outputs[0],b.inputs[0]) if ambc else None
    if sun:
        l=bpy.data.lights.new('sun','SUN');l.energy=sun;l.angle=.08;l.color=(1,.86,.68);o=bpy.data.objects.new('sun',l);o.rotation_euler=(math.radians(48),math.radians(-42),math.radians(-18));s.collection.objects.link(o)
    M.clear();return s
M={}
def mat(n,col,met=.0,rough=.5,rust=.0,rc=(.16,.055,.02),wear=.0,emit=0,ns=3.0):
    if n in M:return M[n]
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;N=t.nodes;L=t.links;p=N.get('Principled BSDF');p.inputs['Metallic'].default_value=met;p.inputs['Roughness'].default_value=rough
    if emit:
        p.inputs['Emission Color'].default_value=(*col,1);p.inputs['Emission Strength'].default_value=emit;p.inputs['Base Color'].default_value=(*col,1);M[n]=m;return m
    g=N.new('ShaderNodeTexCoord');z=N.new('ShaderNodeTexNoise');z.inputs['Scale'].default_value=ns;z.inputs['Detail'].default_value=9;z.inputs['Roughness'].default_value=.68;geo=N.new('ShaderNodeNewGeometry');L.new(geo.outputs['Position'],z.inputs['Vector'])
    r=N.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.62-rust*.35;r.color_ramp.elements[1].position=.72-rust*.2;L.new(z.outputs[0],r.inputs[0])
    mx=N.new('ShaderNodeMix');mx.data_type='RGBA';mx.inputs[6].default_value=(*col,1);mx.inputs[7].default_value=(*rc,1);
    ml=N.new('ShaderNodeMath');ml.operation='MULTIPLY';ml.inputs[1].default_value=.85 if rust else .12;L.new(r.outputs[0],ml.inputs[0]);L.new(ml.outputs[0],mx.inputs[0])
    # sarokmélyedések kosza
    ao=N.new('ShaderNodeAmbientOcclusion');ao.inputs['Distance'].default_value=.35;ao.samples=6;L.new(mx.outputs[2],ao.inputs['Color']);rr=N.new('ShaderNodeValToRGB');rr.color_ramp.elements[0].color=(.12,.09,.07,1);rr.color_ramp.elements[1].position=.75;L.new(ao.outputs['AO'],rr.inputs[0]);mu=N.new('ShaderNodeMix');mu.data_type='RGBA';mu.blend_type='MULTIPLY';mu.inputs[0].default_value=1;L.new(mx.outputs[2],mu.inputs[6]);L.new(rr.outputs[0],mu.inputs[7]);L.new(mu.outputs[2],p.inputs['Base Color'])
    b=N.new('ShaderNodeBump');b.inputs['Strength'].default_value=.25;b.inputs['Distance'].default_value=.03;L.new(z.outputs[0],b.inputs['Height']);L.new(b.outputs[0],p.inputs['Normal'])
    M[n]=m;return m
def tex(n,f,sz,tint=(1,1,1),rough=.85,bump=.5,met=0):
    if n in M:return M[n]
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;N=t.nodes;L=t.links;p=N.get('Principled BSDF');p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=met
    geo=N.new('ShaderNodeNewGeometry');mp=N.new('ShaderNodeMapping');mp.inputs['Rotation'].default_value=(math.radians(-90),0,0);mp.inputs['Scale'].default_value=(1/sz,)*3
    # a képet x–z síkra vetíti
    sx=N.new('ShaderNodeSeparateXYZ');cx=N.new('ShaderNodeCombineXYZ');L.new(geo.outputs['Position'],sx.inputs[0]);ad=N.new('ShaderNodeMath');ad.operation='ADD';L.new(sx.outputs[0],ad.inputs[0]);L.new(sx.outputs[1],ad.inputs[1]);dv=[]
    for i,o in enumerate([ad.outputs[0],sx.outputs[2]]):
        q=N.new('ShaderNodeMath');q.operation='DIVIDE';q.inputs[1].default_value=sz;L.new(o,q.inputs[0]);L.new(q.outputs[0],cx.inputs[i])
    im=N.new('ShaderNodeTexImage');im.image=bpy.data.images.load(A+f);L.new(cx.outputs[0],im.inputs[0])
    nz=N.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=.45;nz.inputs['Detail'].default_value=8;L.new(geo.outputs['Position'],nz.inputs['Vector']);rp=N.new('ShaderNodeValToRGB');rp.color_ramp.elements[0].position=.3;rp.color_ramp.elements[0].color=(.35,.32,.3,1);rp.color_ramp.elements[1].position=.62;rp.color_ramp.elements[1].color=(*tint,1);L.new(nz.outputs[0],rp.inputs[0])
    mu=N.new('ShaderNodeMix');mu.data_type='RGBA';mu.blend_type='MULTIPLY';mu.inputs[0].default_value=1;L.new(im.outputs[0],mu.inputs[6]);L.new(rp.outputs[0],mu.inputs[7]);L.new(mu.outputs[2],p.inputs['Base Color'])
    b=N.new('ShaderNodeBump');b.inputs['Strength'].default_value=bump;b.inputs['Distance'].default_value=.05;L.new(im.outputs[0],b.inputs['Height']);L.new(b.outputs[0],p.inputs['Normal']);M[n]=m;return m
def fin(o,m,bev=.03):
    o.data.materials.append(m)
    if bev:
        b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=2;b.limit_method='ANGLE'
    return o
def box(x,z,w,h,m,y=0,d=1,bev=.03,rot=0):  # x,z közép
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z),rotation=(0,-rot,0));o=bpy.context.object;o.scale=(w,d,h);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return fin(o,m,bev)
def cyl(p,q,r,m,bev=.02,v=40,r2=None):
    from mathutils import Vector
    p,q=Vector(p),Vector(q);d=q-p
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=d.length,vertices=v)
    else: bpy.ops.mesh.primitive_cone_add(radius1=r,radius2=r2,depth=d.length,vertices=v)
    o=bpy.context.object;o.location=(p+q)/2;o.rotation_euler=d.to_track_quat('Z','Y').to_euler();bpy.ops.object.shade_smooth_by_angle();return fin(o,m,bev)
def tor(x,y,z,R,r,m,ax='y'):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=48,minor_segments=12,location=(x,y,z),rotation=(math.pi/2 if ax=='y' else 0,0,0));bpy.ops.object.shade_smooth();return fin(bpy.context.object,m,0)
def ball(x,y,z,r,m,s=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=(x,y,z),segments=20,ring_count=12);o=bpy.context.object;o.scale=s;bpy.ops.object.shade_smooth();return fin(o,m,0)
def riv(xs,z,y,m,r=.045):
    for x in xs: ball(x,y,z,r,m,(1,.6,1))
def lamp(x,y,z,e,c=(1,.55,.2),size=.5,spot=0):
    l=bpy.data.lights.new('l','SPOT' if spot else 'POINT');l.energy=e;l.color=c;l.shadow_soft_size=size
    if spot:l.spot_size=spot;l.spot_blend=.8
    o=bpy.data.objects.new('l',l);o.location=(x,y,z);bpy.context.scene.collection.objects.link(o);return o
def shot(n,x0,z0,x1,z1,ppm,only=None):
    s=bpy.context.scene;c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=max(x1-x0,z1-z0);c.clip_end=200;o=bpy.data.objects.new('c',c);o.location=((x0+x1)/2,-60,(z0+z1)/2);o.rotation_euler=(math.pi/2,0,0);s.collection.objects.link(o);s.camera=o
    s.render.resolution_x=round((x1-x0)*ppm);s.render.resolution_y=round((z1-z0)*ppm);s.render.filepath=OUT+n+'.png';s.render.image_settings.color_mode='RGBA';bpy.ops.render.render(write_still=True);print('KESZ',n,flush=True)
def std():
    return dict(st=mat('st',(.14,.165,.19),.75,.42,.12),dk=mat('dk',(.035,.04,.046),.6,.5,.15),cu=mat('cu',(.62,.25,.09),.9,.36,.1,(.12,.06,.04)),ye=mat('ye',(.72,.38,.03),.15,.42,.18),ch=mat('ch',(.82,.86,.9),1,.13),ru=mat('ru',(.012,.012,.013),0,.75),br=mat('br',(.75,.5,.2),.9,.3),rs=mat('rs',(.2,.13,.09),.5,.62,.5))
# ---- közös térbeli kamera: párhuzamos vetítés, 15°-kal föntről. A kép függőlegesen 1/cos(15°)-kal nyújtott, ezért minden
# x–z síkú méret valódi (a kerék kör marad), a mélység pedig y·tan(15°)-kal tolja a képet: Y = z + y·KD.
PIT=math.radians(15);KD=math.tan(PIT)
def view(n,x0,z0,x1,z1,ppm):
    s=bpy.context.scene;c=bpy.data.cameras.new('c');c.type='ORTHO';c.sensor_fit='HORIZONTAL';c.ortho_scale=x1-x0;c.clip_end=300;o=bpy.data.objects.new('c',c);D=120
    o.location=((x0+x1)/2,-D*math.cos(PIT),(z0+z1)/2+D*math.sin(PIT));o.rotation_euler=(math.pi/2-PIT,0,0);s.collection.objects.link(o);s.camera=o;r=s.render
    r.resolution_x=round((x1-x0)*ppm);r.resolution_y=round((z1-z0)*ppm);r.pixel_aspect_x=1/math.cos(PIT);r.pixel_aspect_y=1;c.ortho_scale=x1-x0
    r.filepath=OUT+n+'.png';r.image_settings.color_mode='RGBA';bpy.ops.render.render(write_still=True);print('KESZ',n,flush=True)
def objs():return set(o for o in bpy.context.scene.objects if o.type=='MESH')
def only(vis):
    for o in objs():o.visible_camera=o in vis
