"""A bázis homokos udvarának modelljei (tools/yard/yard.py): gyors, közös hálók a tools/depot2/lib.py anyagaival."""
import os,sys,math,random,bpy,bmesh
from mathutils import Vector
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(HERE,'..','depot2'))
import lib
from lib import mat,tex,std,reset
G={}
def mesh(key,mk,m,smooth):
    k=(key,m.name)
    if k in G:return G[k]
    me=bpy.data.meshes.new('g');b=bmesh.new();mk(b);b.to_mesh(me);b.free()
    if smooth:
        for p in me.polygons:p.use_smooth=smooth==1 or abs(p.normal.z)<.95
    me.materials.append(m);G[k]=me;return me
def obj(me,loc,rot=(0,0,0),sc=(1,1,1)):
    o=bpy.data.objects.new('o',me);o.location=loc;o.rotation_euler=rot;o.scale=sc;bpy.context.scene.collection.objects.link(o);return o
def box(x,z,w,h,m,y=0,d=1,rot=(0,0,0)):return obj(mesh('cube',lambda b:bmesh.ops.create_cube(b,size=1),m,0),(x,y,z),rot,(w,d,h))
def cyl(p,q,r,m,v=20,t=1):
    p,q=Vector(p),Vector(q);d=q-p
    return obj(mesh(('c',v,t),lambda b:bmesh.ops.create_cone(b,cap_ends=True,segments=v,radius1=1,radius2=t,depth=1),m,2),(p+q)/2,d.to_track_quat('Z','Y').to_euler(),(r,r,d.length))
def ball(x,y,z,r,m,s=(1,1,1)):return obj(mesh('ball',lambda b:bmesh.ops.create_icosphere(b,subdivisions=2,radius=1),m,1),(x,y,z),(0,0,0),(r*s[0],r*s[1],r*s[2]))
def roof(x,w,z,d0,d1,rise,m):return box(x,z+rise/2,w,.18,m,(d0+d1)/2,math.hypot(d1-d0,rise),(math.atan2(rise,d1-d0),0,0))
def wedge(x0,x1,y0,y1,z,a,b,m):
    """függőleges fal ferde tetővel: z-től elöl a, hátul b magas"""
    me=bpy.data.meshes.new('w');v=[(x,y,z+k) for x in(x0,x1) for y,k in((y0,0),(y1,0),(y1,max(b,.001)),(y0,max(a,.001)))]
    me.from_pydata(v,[],[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]);me.materials.append(m);return obj(me,(0,0,0))
def quad(p,m):
    """tetszőleges síklap négy sarokponttal"""
    me=bpy.data.meshes.new('q');me.from_pydata([tuple(q) for q in p],[],[(0,1,2,3)]);me.materials.append(m);return obj(me,(0,0,0))
def scene(sun=5,amb=.85,spp=24):
    """a látványterv napja: jobbról, elölről süt, az árnyék balra hátra esik"""
    G.clear();s=reset(0,1);s.cycles.samples=spp;s.cycles.max_bounces=3;s.view_settings.look='AgX - Medium High Contrast';s.view_settings.exposure=-.1
    N=s.world.node_tree.nodes;L=s.world.node_tree.links;[N.remove(n) for n in list(N)];b=N.new('ShaderNodeBackground');o=N.new('ShaderNodeOutputWorld');L.new(b.outputs[0],o.inputs[0]);b.inputs[0].default_value=(.5,.6,.7,1);b.inputs[1].default_value=amb
    l=bpy.data.lights.new('sun','SUN');l.energy=sun;l.angle=.02;l.color=(1,.9,.74);q=bpy.data.objects.new('sun',l);q.rotation_euler=Vector((-.85,.75,-1)).to_track_quat('-Z','Y').to_euler();s.collection.objects.link(q);return s
def sand():
    M=bpy.data.materials.new('sand');M.use_nodes=True;N=M.node_tree.nodes;L=M.node_tree.links;b=N['Principled BSDF'];b.inputs['Roughness'].default_value=.95;g=N.new('ShaderNodeNewGeometry')
    def noise(sc,d,ys=1,r=.6):
        mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(sc,sc*ys,sc);L.new(g.outputs['Position'],mp.inputs[0]);z=N.new('ShaderNodeTexNoise');z.inputs['Scale'].default_value=1;z.inputs['Detail'].default_value=d;z.inputs['Roughness'].default_value=r;L.new(mp.outputs[0],z.inputs['Vector']);return z.outputs[0]
    def ramp(i,*st):
        r=N.new('ShaderNodeValToRGB');L.new(i,r.inputs[0]);q=r.color_ramp;q.elements[0].position,q.elements[0].color=st[0][0],(*st[0][1],1);q.elements[1].position,q.elements[1].color=st[-1][0],(*st[-1][1],1)
        for a,c in st[1:-1]:q.elements.new(a).color=(*c,1)
        return r.outputs[0]
    def mul(a,c,f=1):
        x=N.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=f;L.new(a,x.inputs[6]);L.new(c,x.inputs[7]);return x.outputs[2]
    c=mul(ramp(noise(.09,8,.55,.62),(.32,(.24,.15,.075)),(.5,(.42,.285,.155)),(.68,(.56,.41,.24))),ramp(noise(.55,9,.5,.7),(.32,(.55,.52,.49)),(.6,(1,1,1))));c=mul(c,ramp(noise(7,6,.5,.7),(.3,(.6,.57,.54)),(.55,(1,1,1))))
    w=N.new('ShaderNodeTexWave');w.bands_direction='Y'
    for k,v in(('Scale',.055),('Distortion',7),('Detail',2),('Detail Scale',.16)):w.inputs[k].default_value=v
    L.new(g.outputs['Position'],w.inputs['Vector']);tr=ramp(w.outputs[1],(.43,(1,1,1)),(.47,(.66,.62,.58)),(.5,(.95,.95,.95)),(.53,(.66,.62,.58)),(.57,(1,1,1)))
    L.new(mul(c,tr,.85),b.inputs['Base Color']);h=N.new('ShaderNodeMath');h.operation='ADD';L.new(noise(2.2,9,.5,.75),h.inputs[0]);L.new(tr,h.inputs[1]);u=N.new('ShaderNodeBump');u.inputs['Strength'].default_value=.55;u.inputs['Distance'].default_value=.16;L.new(h.outputs[0],u.inputs['Height']);L.new(u.outputs[0],b.inputs['Normal']);return M
def shoot(path,cx,cz,w,h,ppm,pitch=0,top=None,alpha=True):
    """párhuzamos kamera; pitch: ennyi fokkal lát felülről; top=(x,y): felülnézet. A függőleges nyújtás a magasságokat valódi méretben tartja."""
    s=bpy.context.scene;c=bpy.data.cameras.new('c');c.type='ORTHO';c.sensor_fit='HORIZONTAL';c.ortho_scale=w;c.clip_end=2000;o=bpy.data.objects.new('c',c);s.collection.objects.link(o);s.camera=o;r=s.render;p=math.radians(pitch);r.pixel_aspect_x=r.pixel_aspect_y=1
    if top:o.location=(cx,cz,300)
    else:o.location=(cx,-500*math.cos(p),cz+500*math.sin(p));o.rotation_euler=(math.pi/2-p,0,0);r.pixel_aspect_x=1/math.cos(p)
    r.resolution_x=round(w*ppm);r.resolution_y=round(h*ppm);r.film_transparent=alpha;r.image_settings.color_mode='RGBA' if alpha else 'RGB';r.image_settings.color_depth='8';r.filepath=path;bpy.ops.render.render(write_still=True)
CT=[(.36,.075,.03),(.07,.13,.17),(.30,.17,.07),(.10,.13,.07),(.2,.2,.19)]
def cont(x,y,z,c,m,k=1,rot=0):
    mm=mat('ct%d'%c,CT[c],.2,.6,.45);a=set(bpy.context.scene.objects);box(0,1.295,6.06,2.59,mm,0,2.44)
    for i in range(20):box(-2.73+i*.287,1.295,.13,2.24,mm,-1.24,.07)
    for u in(-1,1):box(u*2.95,1.295,.16,2.59,m['dk'],-1.22,.12);box(0,1.295+u*1.23,6.06,.13,m['dk'],-1.23,.1)
    e=bpy.data.objects.new('e',None);bpy.context.scene.collection.objects.link(e)
    for q in bpy.context.scene.objects:
        if q not in a and q is not e:q.parent=e
    e.location=(x,y,z);e.rotation_euler=(0,0,rot);e.scale=(k,k,k)
def lattice(x,y,h,w0,w1,m,r=.1,n=9):
    P=lambda i,a,b:(x+a*(w0+(w1-w0)*i/n)/2,y+b*(w0+(w1-w0)*i/n)/2,h*i/n);C=((-1,-1),(1,-1),(1,1),(-1,1))
    for a,b in C:cyl(P(0,a,b),P(n,a,b),r*1.4,m,8)
    for i in range(n):
        for k in range(4):A,B=C[k],C[(k+1)%4];cyl(P(i,*A),P(i+1,*B),r*.8,m,6);cyl(P(i,*B),P(i+1,*A),r*.8,m,6);cyl(P(i+1,*A),P(i+1,*B),r*.8,m,6)
