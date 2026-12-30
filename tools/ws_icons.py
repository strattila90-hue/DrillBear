"""A Műhely kis alkatrész-ikonjai (v8.32): egyszerű, nagy formák térbeli modellből, kicsiben is olvashatóan; minden szint a saját anyagában.
Futtatás Blender-modullal (bpy): python tools/ws_icons.py <munkamappa> [részek, pl. df] – a kész képeket megtartja; majd: python tools/ws_icons.py <munkamappa> pack
Kimenet: assets/nav/parts.webp – oszlop: szint (0..9), sor: a data/wsparts.js ICON.ROW sorrendje."""
import sys,os,math
OUT=sys.argv[1];ARG=sys.argv[2] if len(sys.argv)>2 else 'dhftcgl';ROW='dhftcgl';PX=144
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');os.makedirs(OUT,exist_ok=True)
# szintenként: alapfém, díszítés (sRGB), a díszítés saját fénye – a data/lvcol.js MAT sorát követi
LV=[('#8a5236','#5a3626',0),('#82664c','#8297a0',0),('#756a60','#b0693f',0),('#a3a9ae','#b87446',0),('#5f8cc4','#c3ccd4',0),('#4a505e','#6b9bd8',0),('#c2d2da','#5f95d0',0),('#455460','#1a9db4',.45),('#3d4c58','#2ee6ff',.95),('#40322e','#ff6a14',1.25)]
TRK=[('#66728a','#8a94a6',0),('#a9b8ca','#6e7c90',0),('#4b545e','#c9a45c',0),('#d3deea','#6fb0e8',0),('#40322e','#ff6a14',1.25)]
if ARG=='pack':
    from PIL import Image,ImageEnhance
    A=Image.new('RGBA',(10*PX,len(ROW)*PX))
    for r,k in enumerate(ROW):
        ims=[Image.open(f'{OUT}/{k}{i}.png') for i in range(5 if k=='l' else 10)];b=[im.getchannel('A').point(lambda v:255*(v>40)).getbbox() for im in ims];b=(min(q[0] for q in b),min(q[1] for q in b),max(q[2] for q in b),max(q[3] for q in b))
        for i,im in enumerate(ims):
            im=im.crop(b);s=(PX-4)/max(im.size);im=ImageEnhance.Color(im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS)).enhance(.82);A.alpha_composite(im,(i*PX+(PX-im.width)//2,r*PX+(PX-im.height)//2))
    A.save(ROOT+'/assets/nav/parts.webp',quality=86,method=6);print(A.size,os.path.getsize(ROOT+'/assets/nav/parts.webp'));sys.exit()
import bpy,bmesh
from mathutils import Vector
lin=lambda h:tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in(1,3,5))
def mt(n,c,me=.55,ro=.4,em=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Metallic'].default_value=me;b.inputs['Roughness'].default_value=ro
    if em:b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=em
    return m
def add(bm,m,bev=.05,rot=None,loc=(0,0,0)):
    me=bpy.data.meshes.new('m');bm.to_mesh(me);bm.free();me.materials.append(m);o=bpy.data.objects.new('o',me);bpy.context.scene.collection.objects.link(o);o.location=loc
    if rot:o.rotation_euler=rot
    for p in me.polygons:p.use_smooth=True
    if bev:q=o.modifiers.new('b','BEVEL');q.width=bev;q.segments=3;q.limit_method='ANGLE';q.angle_limit=.6
    n=o.modifiers.new('n','WEIGHTED_NORMAL');return o
def box(c,s,m,bev=.06,rot=None):
    b=bmesh.new();bmesh.ops.create_cube(b,size=1);bmesh.ops.scale(b,vec=s,verts=b.verts);return add(b,m,bev,rot,c)
def cyl(p,q,r,m,r2=None,bev=.05,seg=48):
    p,q=Vector(p),Vector(q);d=q-p;b=bmesh.new();bmesh.ops.create_cone(b,cap_ends=True,segments=seg,radius1=r,radius2=r if r2 is None else r2,depth=d.length);return add(b,m,bev,d.to_track_quat('Z','Y').to_euler(),(p+q)/2)
def ball(c,r,m,s=(1,1,1)):b=bmesh.new();bmesh.ops.create_uvsphere(b,u_segments=32,v_segments=16,radius=r);bmesh.ops.scale(b,vec=s,verts=b.verts);return add(b,m,0,None,c)
def prism(pts,y0,y1,m,bev=.06):
    b=bmesh.new();v=[b.verts.new((x,y0,z)) for x,z in pts];f=b.faces.new(v);e=bmesh.ops.extrude_face_region(b,geom=[f]);bmesh.ops.translate(b,vec=(0,y1-y0,0),verts=[g for g in e['geom'] if isinstance(g,bmesh.types.BMVert)]);bmesh.ops.recalc_face_normals(b,faces=b.faces);return add(b,m,bev)
def ring(c,R,r,m,ax='y'):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=48,minor_segments=14,location=c,rotation={'y':(math.pi/2,0,0),'x':(0,math.pi/2,0),'z':(0,0,0)}[ax]);o=bpy.context.object;o.data.materials.append(m)
    for p in o.data.polygons:p.use_smooth=True
def engine(a,b,d):   # gőzgép: kazán, kémény, nagy lendkerék
    cyl((-1.25,.35,.1),(1.1,.35,.1),.72,a);[cyl((x,.35,.1),(x+.17,.35,.1),.79,b,bev=.03) for x in(-1.0,.72)];cyl((-.75,.35,.7),(-.75,.35,1.5),.2,a);cyl((-.75,.35,1.4),(-.75,.35,1.68),.3,b);ball((.05,.35,.8),.3,b);box((-.1,.35,-.95),(2.7,1.3,.3),d)
    ring((.35,-.75,-.12),.78,.13,b);cyl((.35,-.95,-.12),(.35,-.5,-.12),.2,a);[cyl((.35+math.cos(t)*.75,-.75,-.12+math.sin(t)*.75),(.35-math.cos(t)*.75,-.75,-.12-math.sin(t)*.75),.07,a,bev=0) for t in(.3,.3+math.pi/3,.3+2*math.pi/3)]
def armor(a,b,d):   # páncél: pajzs alakú, szegecselt lemez
    P=[(-1.15,1.05),(0,1.4),(1.15,1.05),(1.12,-.1),(.72,-.95),(0,-1.5),(-.72,-.95),(-1.12,-.1)];prism(P,-.05,.3,b,.1);prism([(x*.8,z*.8) for x,z in P],-.25,.1,a,.12);[prism([(-.72,z),(0,z-.3),(.72,z),(.72,z+.2),(0,z-.1),(-.72,z+.2)],-.36,-.2,b,.04) for z in(.5,.02)]
    [ball((x*.9,-.06,z*.9),.09,a,(1,.7,1)) for x,z in P]
def drill(a,b,d):   # fúrófej: kúp csavart pengével
    cyl((-1.35,0,0),(-.9,0,0),1.27,b);cyl((-.95,0,0),(1.75,0,0),1.05,a,.06,.03);N=150;w=bmesh.new();pr=None
    for s in range(3):
        pr=None
        for i in range(N+1):
            u=i/N;x=-.92+2.6*u;r=1.05+(.1-1.05)*u;t=u*4.6+s*2*math.pi/3;h=.2*(1-.6*u);q=[w.verts.new((x+dx,math.cos(t)*k,math.sin(t)*k)) for dx,k in((-.1,r-.05),(-.05,r+h),(.05,r+h),(.1,r-.05))]
            if pr:[w.faces.new((pr[j],pr[j+1],q[j+1],q[j])) for j in range(3)]
            pr=q
    bmesh.ops.recalc_face_normals(w,faces=w.faces);add(w,b,0)
def tank(a,b,d):   # tartály: kapszula, pántok, csap
    cyl((-.8,0,0),(.8,0,0),.95,a,bev=0);[ball((x,0,0),.95,a,(.62,1,1)) for x in(-.8,.8)];[cyl((x-.11,0,0),(x+.11,0,0),1.01,b,bev=.03) for x in(-.62,.62)];cyl((0,0,.85),(0,0,1.28),.2,a);ring((0,0,1.32),.32,.09,b,'z');[box((x,0,-1.0),(.3,1.3,.4),d) for x in(-.62,.62)]
def cargo(a,b,d):   # raktér: nyitott láda, kővel
    for y in(-.95,.95):box((0,y,-.1),(2.4,.16,1.6),a)
    for x in(-1.15,1.15):box((x,0,-.1),(.16,2,1.6),a)
    box((0,0,-.85),(2.4,2,.16),d)
    for x,y in((-1.17,-.97),(1.17,-.97),(-1.17,.97),(1.17,.97)):box((x,y,-.1),(.3,.3,1.8),b)
    box((0,-1.06,-.1),(2.1,.1,.22),b,.03);box((-1.26,0,-.1),(.1,1.7,.22),b,.03);box((1.26,0,-.1),(.1,1.7,.22),b,.03)
    for x,y,z,r in((-.5,-.35,.62,.52),(.5,-.3,.6,.5),(0,.4,.75,.58),(-.7,.5,.5,.42),(.7,.5,.5,.42)):
        w=bmesh.new();bmesh.ops.create_icosphere(w,subdivisions=1,radius=r);o=add(w,d2,.05,(x*3,y*5,z),(x,y,z))
        for p in o.data.polygons:p.use_smooth=False
def gener(a,b,d):   # áramfejlesztő: tekercs két fém váll közt
    cyl((-1.2,0,0),(-.72,0,0),1.0,a);cyl((.72,0,0),(1.2,0,0),1.0,a);cyl((-.75,0,0),(.75,0,0),.74,d);[ring((x,0,0),.8,.13,cu,'x') for x in(-.52,-.26,0,.26,.52)];cyl((1.2,0,0),(1.55,0,0),.3,b);ring((1.22,0,0),.68,.08,b,'x');box((0,0,-1.12),(2.5,1.5,.28),b)
def track(a,b,d):   # lánctalp: hevederszalag görgőkkel
    R=.72;X=.78;per=2*math.pi*R+4*X;n=18
    for i in range(n):
        s=i/n*per
        if s<2*X:x,z,t=-X+s,R,0
        elif s<2*X+math.pi*R:q=(s-2*X)/R;x,z,t=X+math.sin(q)*R,math.cos(q)*R,q
        elif s<4*X+math.pi*R:x,z,t=X-(s-2*X-math.pi*R),-R,math.pi
        else:q=(s-4*X-math.pi*R)/R;x,z,t=-X-math.sin(q)*R,-math.cos(q)*R,math.pi+q
        box((x,0,z),(per/n*.86,1.15,.24),a,.05,(0,t,0))
    for x in(-X,X):cyl((x,-.5,0),(x,.5,0),.52,b);cyl((x,-.62,0),(x,-.45,0),.2,a)
    cyl((0,-.45,-.28),(0,.45,-.28),.28,b);box((0,0,.12),(1.5,.7,.3),d)
FN=dict(d=engine,h=armor,f=drill,t=tank,c=cargo,g=gener,l=track);CAM=dict(d=(20,18),h=(-20,6),f=(-13,9),t=(26,16),c=(32,32),g=(30,14),l=(24,16))   # kamera: elfordulás, rálátás (fok)
for k in ARG:
    for i,(ca,cb,em) in enumerate(TRK if k=='l' else LV):
        P=f'{OUT}/{k}{i}.png'
        if os.path.exists(P):continue
        bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=40;s.cycles.use_denoising=True;s.cycles.max_bounces=4;s.render.threads_mode='FIXED';s.render.threads=1
        s.view_settings.view_transform='Standard';W=bpy.data.worlds.new('w');s.world=W;W.use_nodes=True;W.node_tree.nodes['Background'].inputs[0].default_value=(.75,.7,.66,1);W.node_tree.nodes['Background'].inputs[1].default_value=.55
        a=mt('a',lin(ca));b=mt('b',lin(cb),.5,.4,em);d=mt('d',lin('#3a3634'),.3,.6);d2=mt('r',lin('#8c7350'),0,.85);cu=mt('cu',lin('#c47a48'),.7,.35);FN[k](a,b,d)
        yaw,pit=(math.radians(v) for v in CAM[k]);D=Vector((-math.sin(yaw)*math.cos(pit) if k!='h' else math.sin(-yaw)*math.cos(pit)*-1,-math.cos(yaw)*math.cos(pit),math.sin(pit)))
        for v,e,z,c in(((-4,-5,6),620,3,(1,.93,.82)),((5,2,4),520,2.5,(1,.8,.6)),((3,-6,-1),120,4,(.7,.8,1))):
            l=bpy.data.lights.new('l','AREA');l.energy=e;l.size=z;l.color=c;o=bpy.data.objects.new('l',l);o.location=v;o.rotation_euler=(-Vector(v)).to_track_quat('-Z','Y').to_euler();s.collection.objects.link(o)
        c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=4.3;o=bpy.data.objects.new('c',c);o.location=D*20;o.rotation_euler=(-D).to_track_quat('-Z','Y').to_euler();s.collection.objects.link(o);s.camera=o
        s.render.resolution_x=s.render.resolution_y=300;s.render.film_transparent=True;s.render.image_settings.color_mode='RGBA';s.render.filepath=P;bpy.ops.render.render(write_still=True)
