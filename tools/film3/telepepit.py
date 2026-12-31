# Az ipari telephely a játék saját udvarának modelljeiből (tools/yard): épületek, bakdaru, sín, homok, hidraulikus felállító → out/telep.blend; python3 telepepit.py
import os,sys,math,random,bpy
os.environ.setdefault('SITE_OUT','/tmp/site_out');H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+'/../yard');sys.path.insert(0,H+'/../depot2')
import importlib.util as iu
def imp(n,f):
  s=iu.spec_from_file_location(n,f);m=iu.module_from_spec(s);s.loader.exec_module(m);return m
FR=imp("frontk",H+"/../yard/front.py");S=FR.S
from kit import box,cyl,ball,cont,lattice,sand,mat,tex,roof,quad,scene,obj
from mathutils import Matrix as M,Vector as V
random.seed(8);S.setup(0);FR.S=S;m=S.m;C=bpy.context.scene
def grp(name,f,T):
  a=set(C.objects);f();b=[o for o in C.objects if o not in a]
  for o in b:
    if o.type=='LIGHT':bpy.data.objects.remove(o)
  b=[o for o in C.objects if o not in a];bpy.context.view_layer.update()
  D={}# hálónként összevonva, anyagonként
  for o in b:
    if o.type!='MESH':continue
    W=T@o.matrix_world;v,f_=D.setdefault(o.data.materials[0].name,([],[]));n=len(v);v+=[tuple(W@q.co) for q in o.data.vertices];f_+=[tuple(i+n for i in p.vertices) for p in o.data.polygons]
    sm=any(p.use_smooth for p in o.data.polygons)
  for o in b:bpy.data.objects.remove(o)
  R=[]
  for k,(v,f_) in D.items():
    me=bpy.data.meshes.new(name+k);me.from_pydata(v,[],f_);me.materials.append(bpy.data.materials[k]);o=bpy.data.objects.new(name+'_'+k,me);C.collection.objects.link(o);R.append(o)
    if any(q in k for q in('ch','whi','blst','crn','br','dkst','ye','ru','pip')):
      me.shade_smooth();md=o.modifiers.new('e','EDGE_SPLIT');md.split_angle=.6
  return R
def bld(b,x,y,k):
  w=S.B[b][0]
  def f():
    q=S.box;getattr(S,'b'+b)()
  grp('ep_'+b,f,M.Translation((x,y,0))@M.Scale(k,4)@M.Translation((-w/2,0,0)))
S.box=box
bld('st',9,37,1.45);bld('wh',-56,48,1.45);bld('en',52,44,1.55);bld('cc',-72,44,1.4)
grp('daru',lambda:FR.crane() and S.tag('q',lambda:0),M.Translation((25,0,0))@M.Scale(.86,4))
grp('muhely',lambda:FR.shed(),M.Translation((-60,16,0))@M.Scale(1.0,4))
random.seed(5)
def cnt(x,y,rows):
  def f():
    for a in rows:cont(*a,m,1,random.uniform(-.05,.05))
  grp('kont',f,M.Translation((x,y,0)))
cnt(-27,27,[(-5,2,0,1),(-4.8,2,2.6,4),(1.6,4,0,3),(2,4,2.6,0),(1.8,4,5.2,4),(8.6,3,0,2)]);cnt(36,24,[(0,0,0,0),(.2,0,2.6,3),(7,1,0,1)])
wd=tex('wd','bld_wood.png',2,(.9,.75,.6))
def crates():
  for i in range(4):box(-6+i*1.95,.75,1.7,1.5,wd,1+.2*(i%3),1.6)
  for i in range(2):box(-5+i*1.95,2.2,1.7,1.4,wd,1.1,1.6)
  for i in range(8):cyl((2.4+i*.72,(i%3)*.9,0),(2.4+i*.72,(i%3)*.9,1.25),.42,mat('br%d'%(i%2),((.09,.14,.08),(.35,.12,.04))[i%2],.4,.5,.4))
grp('lada',crates,M.Translation((-9,13,0)));grp('lada2',crates,M.Translation((32,15,0))@M.Rotation(.3,4,'Z'))
tw=mat('tw',(.10,.12,.14),.5,.5,.3)
for i,(x,y) in enumerate(((-52,75),(-4,82),(46,88),(100,95))):grp('oszlop',lambda:(lattice(0,0,31,7,2.2,tw,.13,10),[box(0,z,w_,.35,tw,0,.35) for z,w_ in((31,11),(26,15))]),M.Translation((x,y,0)))
for z,o in((31,-5),(31,5),(26,-7),(26,7)):
  P=[(-52,75),(-4,82),(46,88),(100,95)]
  def f():
    for (x,y),(X,Y) in zip(P,P[1:]):
      q=[(x+(X-x)*t/12+o,y+(Y-y)*t/12,z-3.2*4*(t/12)*(1-t/12)) for t in range(13)]
      for a,b in zip(q,q[1:]):cyl(a,b,.05,S.black,5)
  grp('drot',f,M())
random.seed(3)
def far():# távoli gyársor, kémények
  for x in range(-150,190,17):
    h=random.uniform(8,17);w=random.uniform(12,20);y=random.uniform(125,160);box(x,h/2,w,h,S.panel,y,14);roof(x,w+1,h,y-8,y+8,3,S.rf)
    if random.random()<.55:cyl((x+4,y+4,0),(x+4,y+4,random.uniform(26,44)),1.5,S.brick,18,.7)
grp('gyar',far,M())
def fence():
  for i in range(60):x=-90+i*3.2;box(x,.75,.16,1.5,wd,22,.16);box(x+1.6,1.1,3.2,.16,wd,21.9,.05);box(x+1.6,.55,3.2,.16,wd,21.9,.05)
grp('kerites',fence,M())
# talaj, vágány a gép mögött, betonlap a fúrás helyén (nyitott aknával)
g=sand();me=bpy.data.meshes.new('homok');n=170;vs=[];fs=[]
from mathutils import noise
def hh(x,y):
  far_=min(1,max(0,(abs(y+2)-5)/6));return .11*noise.noise(V((x*.35,y*.35,0)))*far_+.03*noise.noise(V((x*1.3,y*1.3,4)))+(.35*noise.noise(V((x*.05,y*.05,7)))*min(1,max(0,-(y+9)/8)))
for i in range(n+1):
  for j in range(n+1):x=(i/n-.5)*320;x=x*abs(x/160)**.9;y=(j/n)**1.7*270-72;vs.append((x,y,hh(x,y)))
for i in range(n):
  for j in range(n):a=i*(n+1)+j;fs.append((a,a+n+1,a+n+2,a+1))
me.from_pydata(vs,[],fs);me.shade_smooth();me.materials.append(g);o=bpy.data.objects.new('homok',me);C.collection.objects.link(o)
sl=mat('slp',(.12,.075,.045),0,.9,.2);rl=mat('rail',(.42,.36,.31),.85,.35,.5)
def trk():
  for i in range(170):box(-70+i*.85,.06,.27,.14,sl,10,2.9,(0,0,random.uniform(-.015,.015)))
  for y in(9.25,10.75):box(0,.2,150,.16,rl,y,.13)
grp('sin',trk,M())
con=mat('cnl',(.27,.245,.21),0,.92,.3,(.12,.10,.08))
# hidraulikus felállító a tengely két oldalán: talpkeret, bak a bölcső csapágyával, szivattyútelep; a forgó részek (kar_) külön
HX=25.0;ye=m['ye'];dk=S.dk;st=S.steel;ch=m['ch']
def er():
  for s in(-1,1):
    y=s*3.05;box(HX-4,.32,13,.42,st,y,.5);box(HX-4,.56,13,.07,dk,y,.56)
    for i in range(12):box(HX-10+i*1.1,.32,.08,.34,dk,y,.56)
    for x in(HX-10,HX+2):box(x,.75,.7,1.1,ye,y+s*.55,.6);box(x,.62,.72,.16,S.black,y+s*.55,.62);cyl((x,y+s*.55,.1),(x,y+s*.55,.6),.16,ch,20);cyl((x,y+s*.55,0),(x,y+s*.55,.1),.55,dk,24)
    # bak
    for q in(-1,1):cyl((HX+q*1.25,y,.5),(HX+q*.2,y,3.75),.17,st,14);cyl((HX+q*.95,y,1.4),(HX-q*.55,y,2.6),.08,dk,10)
    box(HX,3.75,.95,.95,ye,y,.42);cyl((HX,y-.3,3.75),(HX,y+.3,3.75),.33,m['br'],28)
    box(HX,.66,3.2,.22,ye,y-.27*0-.0,.6)
  S.hazard(HX-1.6,3.2,.66,-3.4,.2)
  for x,w in((HX+5.2,2.6),):box(x,1.0,w,1.7,st,-3.0,1.5);box(x,1.88,w+.1,.1,dk,-3.0,1.6);[box(x-.75+i*.17,1.1,.09,1.0,S.black,-3.77,.04) for i in range(6)];cyl((x+.75,-3.74,1.25),(x+.75,-3.84,1.25),.3,m['br'],28);cyl((x+.75,-3.83,1.25),(x+.75,-3.86,1.25),.25,S.white,28);[cyl((x-1+k*.5,-3.0,1.9),(x-1+k*.5,-3.0,2.15),.1,m['br'],12) for k in range(3)]
grp('felallito',er,M())
def pit():# akna szegélye
  for a in range(28):t=a/28*math.tau;box(HX+math.cos(t)*2.9,.1,.62,.24,con,math.sin(t)*2.9,.5,(0,0,t+math.pi/2))
grp('perem',pit,M())
print(len(C.objects),sum(len(o.data.polygons) for o in C.objects if o.type=='MESH'));bpy.ops.wm.save_as_mainfile(filepath=H+'/out/telep.blend')
