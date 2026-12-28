from lib import *
import random
from mathutils import Matrix,Vector
def group(M4):
    for o in objs():
        bpy.context.view_layer.update();o.matrix_world=M4@o.matrix_world
def ground():
    reset(1.7,.7);m=std();g=mat('g0',(.075,.066,.056),0,.8,.45,(.035,.027,.02),ns=1.3);road=mat('g1',(.052,.05,.05),0,.42,.35,(.025,.022,.02),ns=2.2);sl=mat('g2',(.135,.12,.1),0,.6,.35,(.06,.05,.04),ns=2.6);kb=mat('g3',(.3,.265,.22),0,.85,.35,(.11,.09,.07));Z=-11.2
    def pl(y0,y1,mt,z=0):bpy.ops.mesh.primitive_plane_add(size=1,location=(16,(y0+y1)/2,Z+z));o=bpy.context.object;o.scale=(60,y1-y0,1);o.data.materials.append(mt)
    pl(-24,24,g);pl(-10.2,-2.75,road,.004);pl(-24,-10.4,sl,.06);pl(2.3,24,sl,.03)
    for y in(-2.65,-10.3):[box(-7.2+i*1.6,Z+.07,1.57,.16,kb,y,.24,.03) for i in range(29)]
    for i in range(16):
        x=-6.4+i*3.2;box(x,Z+.063,.045,.01,m['ru'],-17,13,0);box(x,Z+.034,.045,.01,m['ru'],13,21,0)
    for y in(-13.4,-16.6):box(16,Z+.063,60,.01,m['ru'],y,.08,0)
    for y in(5.4,8.6,11.8,15):box(16,Z+.034,60,.01,m['ru'],y,.08,0)
    for i in range(24):box(-6+i*2,Z+.008,1.1,.008,m['ye'],-6.55,.15,0)
    for y in(-2.98,-9.95):box(16,Z+.008,60,.008,m['ye'],y,.09,0)
    for x in(-8,8,24,40):lamp(x,-6.5,Z+5,420,(1,.6,.28),.5);lamp(x+8,7,Z+5,300,(1,.62,.3),.5)
    cyl((5,-8.2,Z),(5,-8.2,Z+.015),.38,m['ir'] if 'ir' in m else m['dk'],0);cyl((21,-4.9,Z),(21,-4.9,Z+.015),.38,m['dk'],0)
    view('ground',-1,-16.4,33,-6.9,56)
def track():
    reset(2.6,.85);m=std();random.seed(2);Z=-11
    st=[mat('s%d'%i,c,0,.9,.2) for i,c in enumerate([(.2,.17,.15),(.12,.105,.09),(.27,.23,.2)])];wd=mat('sl',(.085,.05,.03),0,.8,.4,(.035,.022,.014));ms=[]
    for i in range(3):bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=1);o=bpy.context.object;o.data.materials.append(st[i]);ms.append(o.data);bpy.data.objects.remove(o)
    C=bpy.context.scene.collection
    def rock(x,y,z,s,k,r):o=bpy.data.objects.new('r',ms[k]);o.location=(x,y,z);o.scale=(s*1.2,s,s*.8);o.rotation_euler=r;C.objects.link(o)
    for i in range(20):
        x=.3+i*.6;box(x,Z-.15,.26,.16,wd,0,2.15,.02,rot=random.random()*.02)
        for y in(-.6,.6):box(x,Z-.065,.2,.03,m['rs'],y,.36,.005);[ball(x,y+d,Z-.04,.03,m['dk']) for d in(-.13,.13)]
    for y in(-.6,.6):box(6,Z-.015,14,.035,m['ch'],y,.075,.008);box(6,Z-.05,14,.05,m['rs'],y,.03,0);box(6,Z-.075,14,.02,m['rs'],y,.15,.004)
    for i in range(2600):
        x=random.random()*12;y=(random.random()*2-1)*1.75;e=max(0,abs(y)-1.25)/.5;s=.05+random.random()*.05;k=random.randrange(3);r=[random.random()*6 for _ in'abc'];z=Z-.17-.12*e+random.random()*.035
        for q in((0,12) if x<.4 else (0,-12) if x>11.6 else (0,)):rock(x+q,y,z,s,k,r)
    view('track',0,-11.85,12,-10.4,64)
def silo():
    r=3.1
    def legs(m,y,f):
        for sx in(-1,1):
            box(sx*2.92,-7.85,.32,6.7,m['st'],y,.32,.03);box(sx*2.92,-11.12,.85,.18,m['dk'],y,.8);box(sx*2.75,-4.75,.7,.5,m['st'],y*.86,.8,.05);[ball(sx*2.92,y-.17,-10.6+i*.8,.035,m['br']) for i in range(8)]
        if f<0:[cyl((sx*2.9,y,-8.4),(sx*2.0,y,-5.9),.07,m['st']) for sx in(-1,1)]
        else:cyl((-2.9,y,-10.3),(2.9,y,-7),.06,m['st']);cyl((2.9,y,-10.3),(-2.9,y,-7),.06,m['st'])
    reset(3,.8);m=std();legs(m,2.3,1);view('siloR',-3.5,-12.2,3.5,6.9,56)
    reset(3,.8);m=std();b=mat('sb',(.2,.235,.27),.6,.45,.2,(.2,.075,.03),ns=.8);legs(m,-2.3,-1)
    cyl((0,0,-4.6),(0,0,4.6),r,b,.05,96);cyl((0,0,4.6),(0,0,5.7),r+.12,m['st'],.02,96,1.0);cyl((0,0,5.6),(0,0,6),.95,m['cu'],.03);cyl((0,0,-7.2),(0,0,-4.6),.78,b,.02,96,r);cyl((0,0,-7.4),(0,0,-7.0),.85,m['cu'],.03)
    for z in(4.55,2.1,-.3,-2.5,-4.55):
        cyl((0,0,z-.12),(0,0,z+.12),r+.09,m['cu'],.02,96);[ball(math.cos(a)*(r+.1),math.sin(a)*(r+.1),z,.06,m['br']) for a in[math.pi*(1+(i+.5)/24) for i in range(24)]]
    for i in range(7):a=math.pi*(1+(i+.5)/7);cyl((math.cos(a)*r,math.sin(a)*r,-4.5),(math.cos(a)*r,math.sin(a)*r,4.5),.03,m['dk'],0)
    box(0,.1,2.1,8.1,m['cu'],-3.05,.3,.2);box(0,.1,1.62,7.6,mat('hole',(1,0,1),emit=1),-3.22,.05,.02)
    for i in range(9):[ball(sx*.93,-3.24,-3.7+i*.95,.055,m['dk']) for sx in(-1,1)]
    for x in(2.0,2.5):cyl((x,-2.75,-7),(x,-2.75,5.3),.04,m['ye'])
    for i in range(30):cyl((2,-2.75,-6.8+i*.4),(2.5,-2.75,-6.8+i*.4),.028,m['ye'],0,12)
    for i in range(12):tor(2.25,-2.9,-2.6+i*.65,.42,.025,m['ye'],'z')
    for i in range(40):a=math.tau*i/40;cyl((math.cos(a)*2.95,math.sin(a)*2.95,4.75),(math.cos(a)*2.95,math.sin(a)*2.95,5.4),.022,m['ye'],0,8)
    tor(0,0,5.4,2.95,.03,m['ye'],'z');lamp(-2.6,-4.2,3.2,60,(1,.65,.3),.2);view('silo',-3.5,-12.2,3.5,6.9,56)
    reset(3,.9);m=std();cyl((0,0,0),(0,0,.75),.62,m['st'],.02,48);cyl((0,0,-.03),(0,0,.08),.67,m['cu'],.02,48);view('spout',-.7,-.25,.7,.85,80)
def hopb():
    reset(3,.85);m=std();b=mat('hb',(.19,.2,.21),.6,.45,.35,(.17,.07,.03),ns=1.6)
    def shell(R):
        import bmesh
        bm=bmesh.new();n=64;V=[[bm.verts.new((math.cos(math.tau*i/n)*r,math.sin(math.tau*i/n)*r,z)) for i in range(n)] for r,z in R]
        for a,c in zip(V,V[1:]):[bm.faces.new((a[i],a[(i+1)%n],c[(i+1)%n],c[i])) for i in range(n)]
        me=bpy.data.meshes.new('s');bm.to_mesh(me);o=bpy.data.objects.new('s',me);bpy.context.scene.collection.objects.link(o);o.data.materials.append(b);[setattr(p,'use_smooth',True) for p in me.polygons];q=o.modifiers.new('e','EDGE_SPLIT');q=o.modifiers.new('t','SOLIDIFY');q.thickness=.07
    shell([(1.75,3.4),(1.72,2.45),(.42,1.2),(.42,.98)])
    for z,r in((3.4,1.8),(2.45,1.76)):tor(0,0,z,r,.07,m['cu'] if z>3 else m['st'],'z')
    [ball(math.cos(a)*1.78,math.sin(a)*1.78,z,.045,m['br']) for z in(3.2,2.65) for a in[math.pi*(1+(i+.5)/16) for i in range(16)]]
    for a in(.6,2.54,3.74,5.68):x,y=math.cos(a)*1.85,math.sin(a)*1.85;box(x,1.35,.2,2.7,m['st'],y,.2,.03);box(x,.05,.5,.1,m['dk'],y,.5,.02)
    for a,c in((3.74,5.68),):cyl((math.cos(a)*1.85,math.sin(a)*1.85,.3),(math.cos(c)*1.85,math.sin(c)*1.85,1.5),.05,m['st']);cyl((math.cos(c)*1.85,math.sin(c)*1.85,.3),(math.cos(a)*1.85,math.sin(a)*1.85,1.5),.05,m['st'])
    view('hop',-2.2,-.7,2.2,4.1,80)
def beltb():
    P=Vector((6.8,4.7,-.51));Q=Vector((16.2,0,6.45));d=Q-P;L=d.length;reset(3,.85);m=std()
    for y in(-.6,.6):
        box(L/2,-.62,L+.9,.13,m['st'],y,.13,.02);box(L/2,.02,L+.9,.16,m['cu'],y,.1,.02);n=13
        for i in range(n):a=i*L/n;box(a+L/n/4,-.3,.09,.72,m['st'],y,.08,.01,rot=-.6);box(a+L/n*.75,-.3,.09,.72,m['st'],y,.08,.01,rot=.6)
    box(L/2,.1,L+.3,.06,m['ru'],0,1.05,.02)
    for x in(-.2,L+.2):cyl((x,-.6,0),(x,.6,0),.22,m['dk'],.03)
    for i in range(16):x=.35+i*.74;ball(x,-.67,.02,.045,m['br'])
    X=d.normalized();Yv=Vector((0,0,1)).cross(X).normalized();Zv=X.cross(Yv);R=Matrix((X,Yv,Zv)).transposed().to_4x4();R.translation=P;group(R);view('belt',5.8,-1.6,17.2,7.3,60)
    reset(3,.85);m=std();[box(x,-5.8,.14,10.8,m['st'],y,.14,.02) for x in(-.35,.35) for y in(-.35,.35)];[box(0,-10.7+i*.95,1.0,.08,m['st'],y,.08,.01,rot=.95*(-1)**i) for i in range(10) for y in(-.35,.35)];box(0,-11.1,1.2,.2,m['dk'],0,1.2);box(0,-.4,1.0,.16,m['cu'],0,1.1);view('post',-.7,-11.5,.7,0,60)
def lift():
    reset(3,.9);m=std();box(0,.17,4,.34,m['st'],0,2.4,.05);box(0,.36,4.05,.06,m['cu'],0,2.45,.01);riv([-1.8+i*.3 for i in range(13)],.17,-1.22,m['br'])
    for x in(-1.25,1.25):
        for y,k in((-.7,'cu'),(.7,'cu')):cyl((x,y,.3),(x,y,2.1),.24,m[k],.03);cyl((x,y,2.0),(x,y,2.18),.29,m['st'],.02);cyl((x,y,.38),(x,y,.55),.31,m['st'],.02);cyl((x,y,1.2),(x,y,1.28),.26,m['br'],.01)
    cyl((-1.25,-.98,.62),(1.25,-.98,.62),.045,m['br']);cyl((0,-1,.62),(0,-1.1,.62),.2,m['cu'],.02);cyl((0,-1.1,.62),(0,-1.12,.62),.16,mat('dial',(.85,.8,.65),0,.4));view('liftb',-2.1,-.4,2.1,2.5,90)
def ing(m,z=0,dx=0):
    w=tex('wd','bld_wood.png',1.5,(.8,.65,.5));box(dx,z+.05,1.2,.05,w,0,1.1,.01);[box(dx+k,z-.0,.12,.08,w,0,1.1,.01) for k in(-.5,0,.5)]
    for j in range(2):
        for i in range(3-j):box(dx-.38+i*.38+j*.19,z+.2+j*.25,.35,.24,m['st'],0,.95,.05)
    for x in(-.42,.42):box(dx+x*.9,z+.33,.04,.02,m['br'],0,.98,0)
def misc():
    reset(3,.9);m=std();ing(m);view('ing',-.65,-.25,.65,.8,80)
    reset(3,.9);m=std()
    for y in(-.55,.55):box(3,.3,6.4,.14,m['ye'],y,.07,.01)
    for i in range(20):cyl((.15+i*.3,-.52,.33),(.15+i*.3,.52,.33),.07,m['ch'],.01,20)
    for i in range(4):[box(.75+i*1.5,.14,.1,.28,m['dk'],y,.1,.01) for y in(-.55,.55)]
    view('roll',0,-.25,6,.65,64)
    reset(3,.9);m=std();w=tex('wd','bld_wood.png',1.5,(.8,.65,.5));random.seed(3)
    def cr(x,y,z,s,r=0):
        o0=objs();box(0,s/2,s,s,w,0,s,.02)
        for a in(-1,1):
            for b in(-1,1):box(a*s*.46,s/2,s*.1,s*1.01,m['dk'],b*s*.49,.05,.01);box(0,s/2+b*s*.45,s*1.01,s*.1,m['dk'],a*s*.49,.05,.01)
        bpy.context.view_layer.update()
        T4=Matrix.Translation((x,y,z))@Matrix.Rotation(r,4,'Z')
        for o in objs()-o0:o.matrix_world=T4@o.matrix_world
    cr(.8,0,0,1.15);cr(2.1,.15,0,1.15,.08);cr(1.35,.1,1.16,1.0,-.12);cr(.5,1.6,0,1.1)
    for x,y in((3.3,0),(4.0,.2),(3.6,.9)):
        cyl((x,y,0),(x,y,1.0),.33,m['rs'],.03);[tor(x,y,z,.335,.02,m['dk'],'z') for z in(.33,.67)];cyl((x,y,.98),(x,y,1.0),.29,m['dk'],.0)
    cyl((5.3,-.35,.62),(5.3,.35,.62),.42,m['cu'],.02);[cyl((5.3,y,.62),(5.3,y+.07,.62),.62,w,.02) for y in(-.42,.36)]
    view('stuff',-.2,-.4,6.1,2.7,64)
def drive(m):
    ov=mat('ov',(.17,.12,.07),0,.85,.1);sh=mat('shr',(.42,.35,.25),0,.9);sk=mat('sk',(.5,.27,.17),0,.6);wh=mat('wh',(.8,.78,.72),0,.35)
    loft=lambda *a:0
    ball(-.12,0,1.45,.25,ov,(.8,1.0,1.35));ball(-.12,0,1.72,.22,sh,(.8,1.12,.7))
    for y in(-.27,.27):cyl((-.1,y,1.72),(.12,y*1.05,1.47),.075,sh,.02);cyl((.12,y*1.05,1.47),(.38,y*.5,1.45),.06,sk,.02);cyl((0,y*.5,1.2),(.45,y*.55,1.18),.1,ov,.03);cyl((.45,y*.55,1.18),(.5,y*.55,.9),.085,ov,.03)
    ball(-.08,0,2.0,.135,sk,(1,.95,1.15));ball(-.09,0,2.08,.175,wh,(1.1,1,.8));cyl((-.06,0,2.06),(-.06,0,2.085),.2,wh,.01);ball(.09,0,2.14,.045,mat('hl',(1,.9,.6),emit=7))
def flbody(m,near=True):
    box(-.05,.74,2.5,.55,m['ye'],0,1.25,.1);box(-.05,.47,2.5,.14,m['dk'],0,1.3,.02);cyl((-1.38,0,1.05),(-.55,0,1.05),.4,m['cu'],.08)
    for x in(-1.25,-.95,-.65):cyl((x-.03,0,1.05),(x+.03,0,1.05),.43,m['br'],.01)
    cyl((-1.12,.2,1.3),(-1.12,.2,2.0),.09,m['dk']);cyl((-1.12,.2,1.95),(-1.12,.2,2.08),.13,m['cu']);box(-.36,1.12,.2,.62,m['ru'],0,.7,.07,rot=.12);box(-.05,1.03,.6,.12,m['ru'],0,.7,.05)
    for y in(-.55,.55):
        for x,z in((-.5,1.0),(1.02,.95)):cyl((x,y,z),(x+.03,y,2.4),.05,m['dk'])
    box(.27,2.44,1.75,.08,m['dk'],0,1.25,.03);[box(-.4+i*.27,2.5,.06,.05,m['ye'],0,1.25,.01) for i in range(6)];cyl((.62,-.1,1.15),(.45,-.1,1.4),.03,m['ch']);tor(.45,0,1.42,.16,.025,m['ru'],'z')
    for s in(-1,1):[ball(-.9+i*.45,s*.64,.74,.035,m['br']) for i in range(5)];box(.6,.78,.6,.26,m['dk'],s*.63,.02,.01);cyl((1.16,s*.4,1.18),(1.27,s*.4,1.18),.12,m['cu'],.02);cyl((1.26,s*.4,1.18),(1.29,s*.4,1.18),.09,mat('hl',(1,.9,.6),emit=7));box(1.4,1.36,.16,2.5,m['st'],s*.42,.13,.02)
    box(1.4,2.56,.18,.12,m['cu'],0,1,.02);box(1.4,.14,.18,.12,m['dk'],0,1,.02);cyl((1.3,0,.2),(1.3,0,1.5),.07,m['cu']);cyl((1.3,0,1.5),(1.3,0,2.4),.04,m['ch']);drive(m)
    for x,r in((-.86,.38),(.8,.44)):
        for y in((-.5,.5) if near else (.5,)):cyl((x,y-.18,r),(x,y+.18,r),r,m['ru'],.05,48);cyl((x,y-.21,r),(x,y+.21,r),r*.6,m['cu'],.02,32)
def flforks(m,z):box(1.5,z+.38,.1,.75,m['dk'],0,1,.02);box(1.56,z+.2,.06,.12,m['st'],0,1.05,.02);[box(2.3,z+.04,1.5,.07,m['ch'],y,.14,.02) for y in(-.3,.3)]
def flst():
    reset(3,.9);m=std();flbody(m,False);view('fork',-1.9,-.4,1.75,2.8,80);reset(3,.9);m=std();flforks(m,0);view('forks',1.3,-.25,3.1,1.0,80)
def flturn(a0,a1):
    for ld in(0,1):
        for k in range(int(a0),int(a1)):
            reset(3,.9);m=std();flbody(m);flforks(m,.12);ing(m,.24,2.35) if ld else None;group(Matrix.Rotation(math.radians(-90+15*k),4,'Z'));view('ft%d_%02d'%(ld,k),-3.2,-1.05,3.2,3.35,48)
if __name__=='__main__':
    i=1
    while i<len(sys.argv):
        f=sys.argv[i]
        if f=='flturn':flturn(sys.argv[i+1],sys.argv[i+2]);i+=3
        else:globals()[f]();i+=1
