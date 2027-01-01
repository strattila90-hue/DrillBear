"""v8.65: a gép önálló felállásának hengerei és a műhelyállás emelőszerkezete – 3D-modellek a gép sötét, meleg acéljából, rézből, krómból (Blender, Cycles), a tools/depot2/lib.py anyagaival.
Futtatás (Python 3.13, külön venv, pip install bpy): python tools/bay/render.py [cyl rod1 rod2 brk bar strap trol hook rope mark post] ; utána python3 tools/bay/pack.py
Hossz: a hengereknél és a hevedernél gép-m, a futómacskánál, a horognál és a kijelölésnél m. A képek a mappa out/ almappájába kerülnek (nem a repóba)."""
import sys,os,math,random
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(H,'..','depot2'))
import lib
from lib import *
lib.OUT=os.path.join(H,'out','');os.makedirs(lib.OUT,exist_ok=True)
def go():
    reset(3.4,.62);return dict(st=mat('st',(.16,.105,.075),.8,.44,.3,(.1,.04,.018)),dk=mat('dk',(.05,.037,.03),.7,.5,.2),cu=mat('cu',(.5,.21,.085),.9,.38,.15,(.1,.05,.03)),br=mat('br',(.7,.45,.17),.95,.3),ch=mat('ch',(.62,.63,.64),1,.17,.0),ru=mat('ru',(.014,.012,.011),0,.7),ye=mat('ye',(.62,.34,.035),.15,.5,.34),be=mat('be',(.24,.12,.045),0,.82,.25,(.07,.035,.015),ns=7))
def ring(x0,x1,r,m,b=.025):return cyl((x0,0,0),(x1,0,0),r,m,b,64)
def bolts(x,r,n,m,s=.05):
    for i in range(n):
        a=2*math.pi*i/n+.2;ball(x,r*math.cos(a),r*math.sin(a),s,m)
def eye(x,R,w,m,p,z=0):
    cyl((x,-w,z),(x,w,z),R,m['st'],.04,56);cyl((x,-w-.06,z),(x,w+.06,z),R*.66,m['cu'],.03,48);cyl((x,-w-.13,z),(x,w+.13,z),R*.42,m['br'],.03,40)
    for i in range(6):
        a=i*math.pi/3;ball(x+R*.54*math.cos(a),-w-.07,z+R*.54*math.sin(a),.03,m['dk'])
    cyl((x,-w-.16,z),(x,-w-.12,z),R*.16,m['dk'],.01,6)
def c_cyl():   # a cső: talpszem, ház, rézpántok, tömszelence, olajcső
    m=go();eye(0,.43,.3,m,0);box(.3,0,.5,.56,m['st'],0,.52,.06);ring(.42,.62,.46,m['st']);ring(.55,3.5,.37,m['st'],.02)
    for x in(.72,2.05,3.16):ring(x-.1,x+.1,.415,m['cu']);bolts(x,.415,14,m['br'],.032)
    ring(3.4,3.62,.47,m['st']);ring(3.6,3.75,.38,m['cu'],.03);bolts(3.63,.43,12,m['br'],.045)
    cyl((.95,-.24,-.33),(3.25,-.24,-.33),.055,m['cu'],0);cyl((.95,-.24,-.33),(.95,-.1,-.1),.055,m['cu'],0);cyl((3.25,-.24,-.33),(3.25,-.1,-.1),.055,m['cu'],0);[ball(x,-.24,-.33,.085,m['br']) for x in(.95,3.25)];[box(x,-.33,.09,.17,m['dk'],-.24,.16,.02) for x in(1.5,2.6)]
    box(1.38,.02,.5,.26,m['br'],-.375,.05,.01);[ball(1.38+a*.2,-.41,.02+b*.08,.017,m['dk']) for a in(-1,1) for b in(-1,1)]
    shot('cyl',-.5,-.55,3.85,.55,110)
def c_rod1():  # első fokozat: krómrúd, kilépő végén szelence
    m=go();ring(0,3.5,.27,m['ch'],.01);ring(3.34,3.5,.35,m['st']);ring(3.48,3.6,.29,m['cu'],.02);bolts(3.42,.35,10,m['br'],.035);shot('rod1',0,-.45,3.65,.45,110)
def c_rod2():  # második fokozat: a végén szem a gép csapján
    m=go();ring(0,3.3,.19,m['ch'],.01);ring(3.05,3.28,.25,m['st']);bolts(3.16,.25,8,m['br'],.03);eye(3.6,.37,.25,m,0);shot('rod2',0,-.48,4.05,.48,110)
def c_brk():   # szegecselt csapágylemez a gép oldalán és a lánctalp vázán (a csap a 0,0 pont)
    m=go();box(0,0,1.7,1.25,m['st'],0,.1,.05);box(0,0,1.5,1.05,m['dk'],-.03,.08,.03);cyl((0,-.16,0),(0,.05,0),.5,m['st'],.04,56);cyl((0,-.2,0),(0,.05,0),.42,m['cu'],.03,56)
    for a in(-1,1):
        for z in(-.5,-.17,.17,.5):ball(a*.76,-.06,z,.045,m['br'])
        box(a*.58,0,.3,.14,m['st'],-.12,.14,.03)
    for x in(-.4,0,.4):[ball(x,-.06,z*.55,.045,m['br']) for z in(-1,1)]
    shot('brk',-.95,-.72,.95,.72,110)
def link(x,z,x2,z2,m,n):
    dx,dz=(x2-x)/n,(z2-z)/n;L=math.hypot(dx,dz);an=math.atan2(dz,dx)
    for i in range(n):
        cx,cz=x+dx*(i+.5),z+dz*(i+.5);bpy.ops.mesh.primitive_torus_add(major_radius=L*.5,minor_radius=.075,major_segments=28,minor_segments=10,location=(cx,0,cz),rotation=(math.pi/2,-an,0) if i%2 else (.35,-an,0));o=bpy.context.object;o.scale=(1.28,.72,1);bpy.ops.object.shade_smooth();fin(o,m,0)
BX,BZ,RZ=3.65,4.7,6.3   # a hevederek fél távolsága, a himba és a függesztő karika magassága a gép tengelye fölött
def c_bar():
    m=go();box(0,BZ,8.3,.5,m['st'],0,.16,.03);[box(0,BZ+s*.25,8.3,.09,m['st'],0,.56,.02) for s in(-1,1)]
    for i in range(-8,9):box(i*.47,BZ,.05,.42,m['dk'],-.1,.12,.01);ball(i*.47+.23,-.12,BZ+.13,.035,m['br']);ball(i*.47+.23,-.12,BZ-.13,.035,m['br'])
    for s in(-1,1):
        box(s*BX,BZ,.62,.66,m['cu'],0,.66,.04);cyl((s*BX,-.42,BZ-.1),(s*BX,.42,BZ-.1),.13,m['br'],.02);[ball(s*BX+a*.22,-.35,BZ+b*.22,.035,m['dk']) for a in(-1,1) for b in(-1,1)];box(s*4.16,BZ,.1,.62,m['cu'],0,.62,.02)
        link(s*(BX-.15),BZ+.45,s*.18,RZ-.12,m['ch'] if 0 else m['dk'],9);tor(s*BX-s*.06,0,BZ+.42,.17,.07,m['br'])
    box(0,BZ,1.5,.34,m['br'],-.16,.06,.02);tor(0,0,RZ,.3,.09,m['st']);shot('bar',-4.4,BZ-.45,4.4,RZ+.45,90)
def c_strap(): # heveder a gép oldalán: fent csat, a test élein védőlemez; a test hengeres, ezért az árnyék ívelt
    m=go();R=2.2
    def band(x,w,yo,mt,a0,a1):
        import bmesh;me=bpy.data.meshes.new('b');bm=bmesh.new();P=[]
        for i in range(61):
            a=a0+(a1-a0)*i/60;P.append([bm.verts.new((x+s*w/2,-(R+yo)*math.cos(a)*.35,(R+yo)*math.sin(a))) for s in(-1,1)])
        for i in range(60):bm.faces.new((P[i][0],P[i][1],P[i+1][1],P[i+1][0]))
        bm.to_mesh(me);o=bpy.data.objects.new('b',me);bpy.context.scene.collection.objects.link(o);o.data.materials.append(mt);q=o.modifiers.new('s','SOLIDIFY');q.thickness=.07;return o
    band(0,.62,.02,m['be'],-1.45,1.5);[band(s*.25,.05,.06,m['dk'],-1.45,1.5) for s in(-1,1)]
    for a in(-.95,.95):band(0,.8,.07,m['st'],a-.11,a+.11);[ball(s*.33,-(R+.13)*math.cos(a)*.35-.03,(R+.13)*math.sin(a),.05,m['br']) for s in(-1,1)]
    for s in(-1,1):box(s*.17,3.3,.1,2.35,m['be'],0,.3,.02,rot=-s*.075)
    box(0,2.3,.84,.3,m['st'],0,.5,.05);cyl((-.5,0,2.3),(.5,0,2.3),.09,m['br'],.02);[tor(s*.24,0,4.42,.16,.055,m['br']) for s in(0,)];box(0,3.62,.5,.26,m['cu'],0,.42,.04);[ball(s*.16,-.23,3.62,.04,m['br']) for s in(-1,1)]
    shot('strap',-.6,-2.3,.6,4.62,90)
def c_trol():  # futómacska (m): a 0 a főtartó alja
    m=go();box(0,-.05,2.3,.6,m['st'],0,1.1,.05);box(0,-.3,2.36,.12,m['ye'],0,1.14,.02);[box(x,-.05,.08,.5,m['dk'],-.57,.06,.01) for x in(-.75,-.25,.25,.75)];[ball(x,-.58,z,.04,m['br']) for x in(-1,-.5,0,.5,1) for z in(.12,-.16)]
    for s in(-1,1):cyl((s*.78,-.62,.3),(s*.78,.62,.3),.24,m['dk'],.03);cyl((s*.78,-.68,.3),(s*.78,-.6,.3),.11,m['br'],.02)
    cyl((-.5,0,-.42),(.5,0,-.42),.2,m['cu'],.03);[cyl((x-.03,0,-.42),(x+.03,0,-.42),.25,m['st'],.01) for x in(-.5,0,.5)];shot('trol',-1.25,-.72,1.25,.6,110)
def c_hook():  # csigaház és horog (m): a 0 a horog öblének alja
    m=go()
    for y in(-.2,.2):box(0,1.25,1.0,.95,m['ye'],y,.07,.08)
    box(0,1.25,.8,.8,m['dk'],0,.3,.05);[cyl((x,-.16,1.35),(x,.16,1.35),.3,m['st'],.03) for x in(0,)];cyl((0,-.3,1.35),(0,.3,1.35),.14,m['br'],.03);[ball(a*.4,-.25,1.25+b*.37,.05,m['br']) for a in(-1,1) for b in(-1,1)];box(0,.98,.7,.1,m['dk'],-.25,.03,.01,rot=.5)
    cyl((0,0,.8),(0,0,.5),.11,m['st'],.02);cyl((0,0,.82),(0,0,.7),.2,m['cu'],.02)
    pts=[(.0,.5),(.06,.42),(.26,.34),(.36,.16),(.3,-.06),(.1,-.18),(-.12,-.15),(-.28,-.02),(-.33,.14)]
    from mathutils import Vector
    P=[]
    for i in range(len(pts)-1):
        for t in range(14):
            u=t/14;q=[Vector(pts[max(0,min(len(pts)-1,i+j))]) for j in(-1,0,1,2)];P.append(.5*((2*q[1])+(q[2]-q[0])*u+(2*q[0]-5*q[1]+4*q[2]-q[3])*u*u+(3*q[1]-3*q[2]+q[3]-q[0])*u**3))
    for i,p in enumerate(P):ball(p.x,0,p.y,.115-.05*(i/len(P))**3,m['st'])
    box(-.14,.3,.07,.5,m['br'],0,.06,.01,rot=-.75);shot('hook',-.65,-.35,.65,1.8,110)
def c_rope():
    m=go();r=mat('rp',(.1,.095,.09),.7,.5,.2)
    for k in range(3):
        for i in range(160):
            a=i*.33+k*2.094;ball(.026*math.cos(a),.026*math.sin(a),i*.0128-.02,.034,r)
    shot('rope',-.08,0,.08,2,110)
def c_mark():  # a kijelölt szakasz szegélye: festett betonszegély, 3 m-es darab, elejétől a végéig ismétlődik
    random.seed(4);m=go();c=mat('co',(.3,.27,.23),0,.9,.3,(.16,.1,.06),ns=5);y=mat('yl',(.6,.36,.05),0,.75,.55,(.2,.14,.08),ns=6);k=mat('bk',(.03,.028,.026),0,.75,.45,(.16,.12,.08),ns=6)
    box(0,.13,6,.26,c,0,.5,.03)
    for i in range(-8,9):
        o=box(i*.5,.14,.25,.5,y if i%2==0 else k,-.25,.012,0,rot=.7)
    shot('mark',-1.5,0,1.5,.3,110)
def c_post():  # korlátoszlop fényvisszaverővel
    m=go();cyl((0,0,0),(0,0,.1),.24,m['st'],.02);[ball(.18*math.cos(a),.18*math.sin(a),.11,.03,m['br']) for a in(-2.6,-1.6,-.6)];cyl((0,0,.1),(0,0,1.15),.12,m['ye'],.02)
    for z in(.32,.66,1.0):cyl((0,0,z-.07),(0,0,z+.07),.124,m['dk'],0)
    ball(0,0,1.18,.13,m['cu']);shot('post',-.3,0,.3,1.34,110)
for n in sys.argv[1:] or 'cyl rod1 rod2 brk bar strap trol hook rope mark post'.split():globals()['c_'+n]()
