"""Festett géptest, 1. lépés: a térbeli modell (medve/) oldalképe részekre bontva. A 2. lépés: tools/paint/levels.py.
Futtatás (Blender Python-modullal, bpy): node tools/paint/glb.mjs /tmp/m.glb;  GLB=/tmp/m.glb OUT=/tmp/p python3 tools/paint/render.py body mask …
Részek: body a test a mozgó részek nélkül, mask ugyanez anyag szerint (vörös: a szint féme, zöld: réz), eng motor és kémény, mast árboc,
 hold, tank, gen a Műhely kijelöléséhez a belső részek: raktér kőzettel, üzemanyagtartály, áramfejlesztő (tools/paint/neon.py),
 screw szállítócsiga, gear egy daráló fogaskerék, jak a zárt páncél a tokokkal, jakm a maszkja, lam / lamm egy szelet, hyd a kormányhenger darabjai.
A kép a játék géprendszerében áll: x −14,6 … 3,65 m, y −4,8 … 2,4 m, PPM képpont/m. A modell: x_gép = 1,032·x − 5,33; y_gép = (3,753 − z)·1,032."""
import bpy,math,sys,os
from mathutils import Vector
GLB=os.environ['GLB'];OUT=os.environ['OUT'];PPM=int(os.environ.get('PPM',96));SPP=int(os.environ.get('SPP',40));KM,AZ=1.032,3.753
X0,X1,Y0,Y1=-14.6,3.65,-4.8,2.4
G=lambda x:(x+5.33)/KM
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=GLB);s=bpy.context.scene;M=bpy.data.materials;I=lambda m:m.node_tree.nodes.get('Principled BSDF')
def tint(m,k):
    nt=m.node_tree;p=I(m);l=p.inputs['Base Color'].links
    if l:o=l[0].from_socket;q=nt.nodes.new('ShaderNodeMix');q.data_type='RGBA';q.blend_type='MULTIPLY';q.inputs[0].default_value=1;nt.links.new(o,q.inputs[6]);q.inputs[7].default_value=(*k,1);nt.links.new(q.outputs[2],p.inputs['Base Color'])
for n,k in(('copper',(.8,.72,.66)),('copper_dk',(.82,.74,.68)),('hazard',(.82,.78,.7))):tint(M[n],k)
def tb(name,col,met,ro,sc=3.2):
    """kopott, foltos lemez: a szín szemcsés, az élek világosabbra koptak, a zugokban kosz"""
    m=M.new(name);m.use_nodes=True;nt=m.node_tree;N=nt.nodes;L=nt.links;p=I(m);p.inputs['Metallic'].default_value=met
    ge=N.new('ShaderNodeNewGeometry');n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=sc;n.inputs['Detail'].default_value=10;n.inputs['Roughness'].default_value=.7;L.new(ge.outputs['Position'],n.inputs['Vector'])
    r=N.new('ShaderNodeValToRGB');L.new(n.outputs[0],r.inputs[0]);e=r.color_ramp.elements;e[0].position=.34;e[0].color=(*[c*.45 for c in col],1);e[1].position=.66;e[1].color=(*[min(1,c*1.35) for c in col],1);e.new(.5).color=(*col,1)
    bv=N.new('ShaderNodeBevel');bv.inputs['Radius'].default_value=.05;dp=N.new('ShaderNodeVectorMath');dp.operation='DOT_PRODUCT';L.new(bv.outputs[0],dp.inputs[0]);L.new(ge.outputs['Normal'],dp.inputs[1])
    ed=N.new('ShaderNodeMapRange');ed.inputs[1].default_value=.999;ed.inputs[2].default_value=.93;L.new(dp.outputs['Value'],ed.inputs[0]);mu=N.new('ShaderNodeMath');mu.operation='MULTIPLY';L.new(ed.outputs[0],mu.inputs[0]);L.new(n.outputs[0],mu.inputs[1])
    mx=N.new('ShaderNodeMix');mx.data_type='RGBA';L.new(mu.outputs[0],mx.inputs[0]);L.new(r.outputs[0],mx.inputs[6]);mx.inputs[7].default_value=(*[min(1,c*3.2+.05) for c in col],1)
    ao=N.new('ShaderNodeAmbientOcclusion');ao.inputs['Distance'].default_value=.3;ao.samples=6;m2=N.new('ShaderNodeMix');m2.data_type='RGBA';m2.blend_type='MULTIPLY';m2.inputs[0].default_value=.8;L.new(mx.outputs[2],m2.inputs[6]);L.new(ao.outputs['AO'],m2.inputs[7]);L.new(m2.outputs[2],p.inputs['Base Color'])
    rr=N.new('ShaderNodeMapRange');rr.inputs[3].default_value=ro-.14;rr.inputs[4].default_value=ro+.18;L.new(n.outputs[0],rr.inputs[0]);L.new(rr.outputs[0],p.inputs['Roughness'])
    bu=N.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.22;bu.inputs['Distance'].default_value=.03;L.new(n.outputs[0],bu.inputs['Height']);L.new(bu.outputs[0],p.inputs['Normal']);return m
BR=tb('sr',(.38,.24,.07),.85,.36,6);DK=tb('sot',(.02,.02,.022),.3,.6);CU=tb('rez',(.34,.13,.05),.85,.4,5);RD=tb('piros',(.3,.02,.015),.1,.45);PL=tb('lemez',(.1,.1,.1),.5,.5,2.2);PD=tb('lemezs',(.06,.06,.06),.6,.5);ST=tb('tart',(.25,.255,.26),.75,.4,5);EL=tb('ful',(.13,.122,.118),.7,.45,5)   # az emelőfül minden szinten ugyanaz a kovácsolt acél
HULL={'steel','lemez','lemezs'};WARM={'copper','copper_dk','brass','sr','rez'}   # a névtábla (plate), a gumi, a tartály, a jelzőszínek minden szinten ugyanolyanok
def add(o,m,bev=.03,sm=True):
    o.data.materials.clear();o.data.materials.append(m)
    if bev:q=o.modifiers.new('b','BEVEL');q.width=bev;q.segments=3;q.limit_method='ANGLE'
    if sm:bpy.ops.object.shade_smooth_by_angle()
    return o
def tube(x0,x1,R,m,a0=0,a1=360,th=.14,bev=.03,R1=None):
    """cső vagy tetőív; a hossztengely x, a szög a tetőtől mérve (fok)"""
    import bmesh;me=bpy.data.meshes.new('t');bm=bmesh.new();n=max(8,int(abs(a1-a0)/4));full=abs(a1-a0)>=360;S=[];R1=R1 or R
    for i in range(n+(0 if full else 1)):t=math.radians(a0+(a1-a0)*i/n);c,si=math.cos(t),math.sin(t);S.append([bm.verts.new((x,r*si,AZ+r*c)) for x,r in((x0,R),(x1,R1),(x1,R1-th),(x0,R-th))])
    for i in range(len(S) if full else len(S)-1):
        p,q=S[i],S[(i+1)%len(S)]
        for k in range(4):bm.faces.new((p[k],p[(k+1)%4],q[(k+1)%4],q[k]))
    if not full:bm.faces.new(S[0][::-1]);bm.faces.new(S[-1])
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);o=bpy.data.objects.new('t',me);s.collection.objects.link(o);bpy.context.view_layer.objects.active=o;o.select_set(True);return add(o,m,bev)
def cylx(x0,x1,y,z,r,m,bev=.02):bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=x1-x0,vertices=48,location=((x0+x1)/2,y,z),rotation=(0,math.pi/2,0));return add(bpy.context.object,m,bev)
def sph(x,y,z,r,m,sc=(1,1,1)):bpy.ops.mesh.primitive_uv_sphere_add(radius=r,segments=20,ring_count=12,location=(x,y,z));o=bpy.context.object;o.scale=sc;o.data.materials.append(m);bpy.ops.object.shade_smooth();return o
def box(x,y,z,w,d,h,m,bev=.02,rot=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z),rotation=(rot,0,0));o=bpy.context.object;o.scale=(w,d,h);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return add(o,m,bev,False)
def rivr(x,R,m,n=56,r=.035):
    for i in range(n):
        t=2*math.pi*(i+.5)/n
        if math.sin(t)<.2:sph(x,R*math.sin(t),AZ+R*math.cos(t),r,m)
J0=set(s.objects)
def nm(*p):return[o for o in J0 if o.type=='MESH' and o.name.startswith(p)]
def extras():
    """ami a térbeli oldalon külön fájlból jön: sötét betétek a nyílások mögött, a gáztartály a ketrecben"""
    box(-5.77,-.55,AZ+.55,2.7,.05,1.75,DK)
    for a,b in((1.2,2.65),(-5.6,-2.2)):
        box((a+b)/2,-.62,.9,b-a,.04,1.24,DK,0)
    x0,x1,y,z,r=-7.0,-4.75,-1.36,AZ+.46,.40;cylx(x0+.18,x1-.18,y,z,r,ST,.01)
    for x in(x0+.19,x1-.19):sph(x,y,z,r,ST,(.55,1,1))
    for x in(x0+.38,x1-.48):cylx(x,x+.11,y,z,r+.03,BR)
    c=(x0+x1)/2-.05;box(c,y-r+.01,z,1.1,.08,.44,BR,.04);box(c,y-r-.02,z,.94,.08,.28,DK,.02)
    bpy.ops.mesh.primitive_cylinder_add(radius=.05,depth=.9,location=(x1-.22,y,z+r+.4));add(bpy.context.object,CU,0);bpy.ops.mesh.primitive_torus_add(major_radius=.13,minor_radius=.03,location=(x1-.22,y-.14,z+r+.2),rotation=(math.pi/2,0,0));add(bpy.context.object,RD,0)
def jacket():
    """a páncél zárva: tokok, tetőszeletek, zárógyűrű, gallér, orrgyűrű. A méretek a data/machskin.js JKT-jéból"""
    k=1/KM;R=2.08*k
    def ring(a,b,rib=0,rr=R):
        a,b=G(a),G(b);tube(a,b,rr,PL);tube(a,a+.1,rr+.06,PD);tube(b-.1,b,rr+.06,PD);rivr(a+.05,rr+.06,BR);rivr(b-.05,rr+.06,BR)
        for i in range(rib):x=a+(b-a)*(i+1)/(rib+1);tube(x-.05,x+.05,rr+.045,PD,bev=.02)
        for t in(58,92,124):
            r=rr+.01;y=-r*math.sin(math.radians(t));z=AZ+r*math.cos(math.radians(t));box((a+b)/2,y,z,b-a,.05,.13,PD,.015,math.radians(90-t))
            for i in range(int((b-a)/.16)):sph(a+.08+i*.16,y*1.018,AZ+(z-AZ)*1.018,.028,BR)
    ring(-14.45,-13.5);ring(-5.75,-4.35,3,1.98*k);ring(-10.46,-10.1,0,2.05*k);tube(G(-1.86),G(-1.62),2.1*k,PL);rivr(G(-1.74),2.1*k,BR)
    for a,b in((-6.68,-5.75),(-4.35,-3.6)):tube(G(a),G(b),R,PL,-47,47)
    for fx,d,n,st in((-13.5,1,4,.825),(-6.64,-1,4,.89),(-3.63,1,3,.67)):
        for i in range(n):
            a,b=sorted((fx+d*i*st,fx+d*(i+1)*st));r=(1.985+.02*(n-1-i))*k;tube(G(a),G(b),r,PL,-47,47,.1);e=fx+d*(i+1)*st-d*.04;tube(G(e-.03),G(e+.03),r+.025,PD,-47,47,.1,.01)
    for a,b in((-13.5,-5.75),(-4.35,-1.86)):box((G(a)+G(b))/2,-1.47,AZ+1.47*k-.05,G(b)-G(a),.12,.12,PD,.02)
def lugs():
    """emelőfülek a far- és az orrgyűrűn (data/shopbay.js LUG): talplemez a gyűrű vállán, rajta a hossztengelyre merőleges fül, benne a kengyel csapja"""
    k=1/KM;t=math.radians(LUG_A);u=Vector((0,-math.sin(t),math.cos(t)))
    def at(o,x,r):o.rotation_euler=(t,0,0);o.location=(x,u.y*r,AZ+u.z*r);return o
    for gx,R,w,c in((-13.975,2.08*k,.46,.15),(-1.74,2.1*k,.23,.105)):
        x=G(gx);bx=lambda r,a,b,c,m,v=.02:at(box(0,0,0,a,b,c,m,v),x,r)
        bx(R+.03,w,.62,.1,EL,.025);bx(R+.2,.13,.44,.3,EL,.03)
        for s1 in(-1,1):
            for s2 in(-1,1):o=sph(0,0,0,.032,BR);o.location=Vector((x+s1*(w/2-.05),0,AZ))+u*(R+.085)+Vector((0,math.cos(t),math.sin(t)))*s2*.25
        o=cylx(-c,c,0,0,.1,CU,.015);o.location=Vector((x,0,AZ))+u*(2.32*k)
LUG_A=39.5
def nozzles():
    """a Légtámasz nyolc sűrített levegős fúvókája a fargyűrűbe süllyesztve (data/airbrace.js NOZ): oldalanként kettő, peremes csészében a kiszélesedő harang"""
    R=2.08/KM;r=.135;BK=tb('korom',(.003,.003,.003),0,.95);HA=tb('harang',(.3,.125,.045),.9,.3,7)   # BK: a kormos torok, HA: a hőtől színes harang
    for t in(0,78,180,258):
        t=math.radians(t);d=Vector((0,-math.sin(t),math.cos(t)));rot=Vector((0,0,1)).rotation_difference(d).to_euler();q=d.cross(Vector((1,0,0)))
        for gx in(-14.2,-13.76):
            c=Vector((G(gx),0,AZ))
            bpy.ops.mesh.primitive_torus_add(major_radius=r+.05,minor_radius=.035,major_segments=48,location=c+d*(R+.02),rotation=rot);add(bpy.context.object,BR,0)
            bpy.ops.mesh.primitive_cylinder_add(radius=r+.04,depth=.02,vertices=48,location=c+d*(R+.004),rotation=rot);add(bpy.context.object,BK,0)
            bpy.ops.mesh.primitive_cone_add(radius1=.085,radius2=r,depth=.05,vertices=48,end_fill_type='NOTHING',location=c+d*(R+.03),rotation=rot);o=bpy.context.object;m=o.modifiers.new('s','SOLIDIFY');m.thickness=.02;add(o,HA,0)
            for a in(1.05,2.09,4.19,5.24):sph(*(c+d*(R+.03)+(Vector((1,0,0))*math.cos(a)+q*math.sin(a))*(r+.12)),.022,BR)
def lam():
    """egy páncélszelet körbefutó lemeze (a csukló gallérja alatt mozog): közepe x = −8 m"""
    k=1/KM;r=1.94*k;a,b=G(-8.4),G(-7.6);tube(a,b,r,PL);tube(b-.09,b,r+.02,PD);rivr(b-.17,r,BR,44,.028)
def hyd():
    """kormányhenger darabjai egymás alatt: réz köpeny, vastag rúd, vékony rúd, bak, csapfej (a helyük: tools/paint/parts.py)"""
    k=1/KM;g=lambda y:AZ-y*k;CR=tb('krom',(.5,.51,.52),.95,.22,5)
    x0,x1=G(-12),G(-10.5);z=g(-4);cylx(x0,x1,-1,z,.15,CU,.02);[cylx(a,a+.09,-1,z,.18,BR,.02) for a in(x0+.02,x0+.5,x1-.1)];cylx(x0+.2,x1-.2,-1.1,z+.2,.028,BR,.005);[box(a,-1.05,z+.16,.07,.1,.12,BR,.01) for a in(x0+.25,x1-.25)]
    cylx(x0,x1,-1,g(-3),.12,ST,.01);cylx(x0,x1,-1,g(-2.3),.085,CR,.01)
    z=g(-4);x=G(-9);box(x,-1,z,.72,.12,.4,PL,.04);box(x,-1.05,z+.05,.3,.14,.44,PD,.05);[sph(x+a,-1.07,z+b,.035,BR) for a in(-.27,.27) for b in(-.11,.11)]
    bpy.ops.mesh.primitive_cylinder_add(radius=.17,depth=.2,vertices=48,location=(G(-9),-1,g(-3)),rotation=(math.pi/2,0,0));add(bpy.context.object,PD,.03);bpy.ops.mesh.primitive_cylinder_add(radius=.09,depth=.3,vertices=32,location=(G(-9),-1,g(-3)),rotation=(math.pi/2,0,0));add(bpy.context.object,BR,.02)
def inner(k):
    """a gép belső részei, a térbeli oldal helyén (medve/js/inside.js): raktér kőzetdarabokkal, üzemanyagtartály, áramfejlesztő"""
    import random;random.seed(3);a,b,z0,z1=-4.2,-1.0,AZ-.35,AZ+1.6;cx,cz=(a+b)/2,(z0+z1)/2
    if k=='tank':
        x0,z=-8.1,AZ+.42;cylx(x0,x0+1,-1,z,.52,ST,.14);[cylx(x,x+.08,-1,z,.56,BR) for x in(x0+.2,x0+.72)];cylx(x0+.3,x0+.7,-1.35,z,.2,CU)
    elif k=='gen':
        x0,z=-8.45,AZ-.76;cylx(x0,x0+.95,-1,z,.42,CU,.03);[cylx(x0+.09+i*.15,x0+.15+i*.15,-1,z,.46,BR) for i in range(6)];box(x0+.47,-1,z-.47,1.15,.5,.12,DK)
    else:
        for z in(z0,z1):box(cx,-1.1,z,b-a,.1,.09,PL)
        for i in range(4):box(a+(b-a)*i/3,-1.1,cz,.09,.1,z1-z0,PL)
        box(cx,0,cz,b-a,.1,z1-z0,DK)
        for i in range(120):
            x=random.uniform(a+.2,b-.2);top=1.25*(1-.5*abs((x-cx)/1.6)**2);r=.1+random.random()*.13;o=sph(x,-.45-random.random()*.45,z0+.12+random.random()*top,r,CU,(1,1,random.uniform(.7,1)));o.rotation_euler=(0,random.random()*3,0)
MOV=('engine','chim','mast','anemo','trk','scis','stage1','stand','drill','slits','rod','scbar','roofd','mcov','lcov','cyl','augR','augL','shred','doorR','doorF','gimbal','pod')
def setup(p):
    for o in s.objects:
        if o.type=='MESH':o.hide_render=True
    k=p[:-1] if p in('jakm','lamm') else p
    if k=='body':
        for o in J0:
            if o.type=='MESH' and not o.name.startswith(MOV):o.hide_render=False
        extras()
    elif k in('hold','tank','gen'):inner(k)
    elif k in('jak','lam','hyd'):{'jak':lambda:(jacket(),lugs(),nozzles()),'lam':lam,'hyd':hyd}[k]()
    else:
        for o in nm(*{'eng':('engine',),'mast':('mast',),'anemo':('anemo',),'screw':('augR',),'gear':('shred2',),'chim':('chim',),'pod':('pod',),'chut':('chuteA.001','chuteB.001')}[k]):o.hide_render=False
def emit():
    """anyagtérkép: vörös a szint féme, zöld a réz és a sárgaréz, fekete a többi (vas, króm, gumi, jelzőszínek)"""
    for m in M:
        if not m.use_nodes:continue
        nt=m.node_tree;e=nt.nodes.new('ShaderNodeEmission');n=m.name.split('.')[0];e.inputs[0].default_value=(1,0,0,1) if n in HULL else (0,1,0,1) if n in WARM else (0,0,0,1);nt.links.new(e.outputs[0],[q for q in nt.nodes if q.type=='OUTPUT_MATERIAL'][0].inputs[0])
p=sys.argv[-1];setup('body' if p=='mask' else p)
s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=SPP;s.cycles.use_denoising=True;s.cycles.max_bounces=4;s.render.film_transparent=True
w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;N=w.node_tree.nodes;L=w.node_tree.links;b=N.get('Background') or N.new('ShaderNodeBackground')
if p in('mask','jakm','lamm'):emit();s.view_settings.view_transform='Raw';s.cycles.samples=8;s.cycles.use_denoising=False;b.inputs[1].default_value=0
else:
    s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';s.view_settings.exposure=.55
    tc=N.new('ShaderNodeTexCoord');sp=N.new('ShaderNodeSeparateXYZ');L.new(tc.outputs['Generated'],sp.inputs[0]);mr=N.new('ShaderNodeMapRange');mr.inputs[1].default_value=-1;L.new(sp.outputs[2],mr.inputs[0]);cr=N.new('ShaderNodeValToRGB');L.new(mr.outputs[0],cr.inputs[0]);e=cr.color_ramp.elements
    e[0].color=(.16,.11,.07,1);e[1].color=(.55,.7,.95,1);e.new(.47).color=(.34,.25,.17,1);e.new(.56).color=(1.1,.98,.85,1);L.new(cr.outputs[0],b.inputs[0]);b.inputs[1].default_value=.85
    def sun(rx,ry,rz,E,c,a=.06):l=bpy.data.lights.new('sun','SUN');l.energy=E;l.angle=a;l.color=c;o=bpy.data.objects.new('sun',l);o.rotation_euler=[math.radians(v) for v in(rx,ry,rz)];s.collection.objects.link(o)
    sun(46,-34,-16,4.2,(1,.88,.7));sun(80,20,30,.5,(.7,.82,1),.5)
c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=(X1-X0)/KM;c.clip_end=200;o=bpy.data.objects.new('c',c);o.location=((G(X0)+G(X1))/2,-60,AZ-(Y0+Y1)/2/KM);o.rotation_euler=(math.pi/2,0,0);s.collection.objects.link(o);s.camera=o
s.render.resolution_x=round((X1-X0)*PPM);s.render.resolution_y=round((Y1-Y0)*PPM);s.render.image_settings.color_mode='RGBA';s.render.filepath=os.path.abspath(OUT+'/'+p+'.png');bpy.ops.render.render(write_still=True)
