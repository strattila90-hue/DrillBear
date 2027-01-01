"""v8.67: a gép önálló felállásának hengerei és a műhelyállás emelőszerkezete – 3D-modellek a gép sötét, meleg acéljából, rézből, krómból (Blender, Cycles), a tools/depot2/lib.py anyagaival.
Futtatás (Python 3.13, külön venv, pip install bpy): python tools/bay/render.py [cyl rod1 rod2 brk bar chain trol hook rope mark post lamb lamg akna] ; utána python3 tools/bay/pack.py
Hossz: a hengereknél, a himbánál, a láncnál, az aknánál és a lámpájánál gép-m, a futómacskánál, a horognál és a kijelölésnél m. A képek a mappa out/ almappájába kerülnek (nem a repóba)."""
import sys,os,math,random
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(H,'..','depot2'))
import lib
from lib import *
lib.OUT=os.path.join(H,'out','');os.makedirs(lib.OUT,exist_ok=True)
def go():
    reset(3.4,.62);return dict(st=mat('st',(.16,.105,.075),.8,.44,.3,(.1,.04,.018)),dk=mat('dk',(.05,.037,.03),.7,.5,.2),cu=mat('cu',(.5,.21,.085),.9,.38,.15,(.1,.05,.03)),br=mat('br',(.7,.45,.17),.95,.3),ch=mat('ch',(.62,.63,.64),1,.17,.0),ru=mat('ru',(.014,.012,.011),0,.7),ye=mat('ye',(.62,.34,.035),.15,.5,.34))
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
def stad(cx,cz,an,flat,L,Wd,r,m):
    """egy láncszem: lekerekített, hosszúkás karika; flat: lapjáról látszik, különben az élére fordítva"""
    cu=bpy.data.curves.new('k','CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=6;sp=cu.splines.new('POLY');h=(L-Wd)/2;R=Wd/2
    P=[(s*(h+R*math.cos(a)),s*R*math.sin(a)) for s in(1,-1) for a in [-math.pi/2+math.pi*i/12 for i in range(13)]];sp.points.add(len(P)-1);sp.use_cyclic_u=True;t=.12 if flat else 1.36;c,s=math.cos(an),math.sin(an)
    for q,(u,v) in zip(sp.points,P):y,z=-v*math.sin(t),v*math.cos(t);q.co=(cx+u*c-z*s,y,cz+u*s+z*c,1)
    o=bpy.data.objects.new('k',cu);bpy.context.scene.collection.objects.link(o);o.data.materials.append(m)
def chain(x,z,x2,z2,m,L=.46,Wd=.3,r=.062):
    d=math.hypot(x2-x,z2-z);n=max(2,round(d/(L-2*r-.01)));an=math.atan2(z2-z,x2-x)
    for i in range(n):u=(i+.5)/n;stad(x+(x2-x)*u,z+(z2-z)*u,an,i%2==0,d/n+2*r+.01,Wd,r,m)
def shackle(x,z,m,up=1,w=.17):
    """kengyel a csapjával; up: merre áll a karéja"""
    cu=bpy.data.curves.new('s','CURVE');cu.dimensions='3D';cu.bevel_depth=.065;cu.bevel_resolution=6;sp=cu.splines.new('POLY');P=[(-w,0)]+[(-w*1.05*math.cos(math.pi*i/14),up*(.2+w*1.1*math.sin(math.pi*i/14))) for i in range(15)]+[(w,0)];sp.points.add(len(P)-1)
    for q,(a,b) in zip(sp.points,P):q.co=(x+a,-.05,z+b,1)
    o=bpy.data.objects.new('s',cu);bpy.context.scene.collection.objects.link(o);o.data.materials.append(m['st']);cyl((x-w-.13,-.05,z),(x+w+.13,-.05,z),.075,m['br'],.02);[ball(x+s*w,-.05,z,.1,m['st']) for s in(-1,1)];cyl((x+w+.12,-.05,z),(x+w+.2,-.05,z),.12,m['cu'],.01,6)
ck=lambda:mat('ck',(.2,.185,.17),.92,.34,.16,(.1,.05,.025))
BX,BZ,RZ,LN=5.35,4.55,6.6,3.54   # a láncok fél távolsága, a himba és a függesztő karika magassága, egy lánc hossza csaptól csapig: data/shopbay.js SLING
def c_bar():   # rácsos himba két lánccal a karikán; alul, a két végén a láncok szeme
    m=go();W=BX+.45;n=13;[box(0,BZ+s*.3,2*W,.13,m['st'],0,.42,.03) for s in(-1,1)]
    for i in range(n):
        x0=-W+.55+i*(2*W-1.1)/n;x1=x0+(2*W-1.1)/n;box(x0,BZ,.07,.5,m['st'],-.05,.2,.01);[cyl((x0,-.1,BZ-s*.25),(x1,-.1,BZ+s*.25),.035,m['dk'],0) for s in(-1,1)]
    [ball(-W+.15+i*.3,-.22,BZ+s*.3,.032,m['br']) for i in range(int(2*W/.3)) for s in(-1,1)]
    for s in(-1,1):
        box(s*BX,BZ,.95,.78,m['st'],0,.5,.05);box(s*BX,BZ,.7,.52,m['cu'],-.06,.5,.03);[ball(s*BX+a*.38,-.27,BZ+b*.29,.045,m['br']) for a in(-1,1) for b in(-1,1)];cyl((s*BX,-.38,BZ),(s*BX,.3,BZ),.13,m['br'],.03);box(s*BX,BZ-.45,.2,.34,m['st'],0,.16,.03)
        box(s*2.35,BZ+.42,.55,.2,m['st'],0,.5,.03);shackle(s*2.35,BZ+.56,m,1);chain(s*2.25,BZ+.85,s*.24,RZ-.2,ck())
    box(0,BZ,1.9,.36,m['br'],-.16,.06,.02);tor(0,0,RZ,.34,.1,m['st']);shot('bar',-6,BZ-.65,6,RZ+.5,90)
def c_chain():   # egy függőleges ág, mindkét végén kengyel: fent a himba szemén, lent a gép emelőfülén; a 0 pont az alsó csap
    m=go();shackle(0,LN,m,-1);chain(0,LN-.34,0,.34,ck());shackle(0,0,m,1);shot('chain',-.5,-.25,.5,LN+.25,90)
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
def c_akna():  # a hátsó futómű aknája belülről, kivilágítva (gép-m): 4,98 széles, 0,53 magas nyílás; a 0 a bal alsó sarka
    m=go();w=4.98;li=mat('li',(1,.5,.16),emit=11);wa=mat('wa',(.34,.25,.18),.35,.6,.25,(.14,.07,.03));box(w/2,.35,w+.6,1.1,wa,.72,.06,0);box(w/2,.66,w+.6,.1,m['st'],.35,.8,.02)
    for i in range(9):
        x=.26+i*(w-.52)/8;box(x,.3,.1,.74,m['st'],.5,.34,.02);[ball(x,.32,z,.028,m['br']) for z in(.1,.42)]
        if i<8:x+=(w-.52)/16;cyl((x-.14,.3,.47),(x+.14,.3,.47),.018,li,0);[box(x+s*.19,.47,.05,.11,m['cu'],.3,.11,.01) for s in(-1,1)];box(x,.2,.34,.2,m['st'],.66,.06,.03)
    for z,r,k in((.33,.035,'cu'),(.25,.028,'cu'),(.07,.045,'ru')):cyl((-.2,.42,z),(w+.2,.42,z),r,m[k],0)
    shot('akna',0,0,w,.53,110)
def lamp(n,c):  # az akna jelzőlámpája a foglalatával; a fényudvart a pack.py adja hozzá
    m=go();cyl((0,.02,0),(0,-.06,0),.2,m['st'],.02);tor(0,-.06,0,.155,.035,m['br']);ball(0,-.05,0,.135,mat('le',c,emit=1.1),(1,.5,1));shot(n,-.5,-.5,.5,.5,110)
c_lamb=lambda:lamp('lamb',(1,.36,.03))
c_lamg=lambda:lamp('lamg',(.08,1,.2))
for n in sys.argv[1:] or 'cyl rod1 rod2 brk bar chain trol hook rope mark post lamb lamg akna'.split():globals()['c_'+n]()
