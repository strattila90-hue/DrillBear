# A gépindítás belső képei: python3 belso.py trafo|pult|start [próba] → out/tk_<kép>.png. A gép saját anyagaival; a kéz bőrkesztyűs.
from telep import *
import telep
sh=sys.argv[1]
s=telep.s=init(w=960,h=408,spp=40,exp=.75);B={m.name:m for m in bpy.data.materials};[setattr(m,'use_fake_user',True) for m in bpy.data.materials]
for o in list(bpy.data.objects):bpy.data.objects.remove(o)
rg=random.Random(4);st,dk,br,cu,rd,ir,pl=[B[k] for k in('steel','dark','brass','copper','red','iron','plate')]
def simple(n,c,r,m=0,bump=0,sc=30):
  a,b=mat(n,c,r,m)
  if bump:t=a.node_tree;g=t.nodes.new('ShaderNodeTexCoord');q=t.nodes.new('ShaderNodeTexNoise');q.inputs['Scale'].default_value=sc;q.inputs['Detail'].default_value=9;u=t.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=bump;u.inputs['Distance'].default_value=.004;t.links.new(g.outputs['Object'],q.inputs['Vector']);t.links.new(q.outputs[0],u.inputs['Height']);t.links.new(u.outputs[0],b.inputs['Normal']);ra=t.nodes.new('ShaderNodeValToRGB');ra.color_ramp.elements[0].position=.35;ra.color_ramp.elements[0].color=(*[x*.62 for x in c],1);ra.color_ramp.elements[1].position=.66;ra.color_ramp.elements[1].color=(*[min(1,x*1.18) for x in c],1);t.links.new(q.outputs[0],ra.inputs[0]);t.links.new(ra.outputs[0],b.inputs['Base Color'])
  return a
face=simple('lap',(.12,.13,.125),.45,.6,.35,9);ivory=simple('ivory',(.62,.55,.40),.5);ink=simple('ink',(.02,.018,.015),.6);bras=simple('sr',(.52,.33,.12),.32,.95,.3,22);cop=simple('rez',(.48,.19,.08),.35,.95,.4,14);redp=simple('piros',(.50,.022,.012),.28,0,.1,40);rub=simple('gumi',(.018,.018,.02),.7);lea=simple('bor',(.20,.095,.04),.55,0,.75,55);cuf=simple('kabat',(.07,.068,.04),.9,0,.5,90);wood=simple('fa',(.17,.065,.028),.3,0,.3,16);cer=simple('porc',(.6,.57,.5),.25);pap=simple('papir',(.55,.45,.29),.9,0,.2,20);chr_=simple('krom',(.7,.7,.7),.16,1)
grn=simple('zoldl',(.085,.115,.10),.42,.3,.35,11);ham=simple('szurke',(.17,.165,.15),.4,.5,.35,13);cra=simple('krem',(.27,.225,.15),.5,.1,.35,10)
L0=lambda n,c,e:mat(n,(0,0,0),1,0,c,e)[0]
G_={'g':L0('zold',(.25,1,.35),5),'a':L0('sarga',(1,.5,.08),9),'r':L0('voros',(1,.06,.02),7)};OF={'g':simple('zo',(.02,.08,.03),.15),'a':simple('so',(.13,.06,.01),.15),'r':simple('vo',(.12,.008,.005),.15)}
def add(o,p,r,m,par):o.location=p;o.rotation_euler=r;o.data.materials.append(m);o.parent=par;return o
import bmesh
def prim(f,sm=0):# háló bpy.ops nélkül (több száz apró darabnál gyors)
  me=bpy.data.meshes.new('p');b=bmesh.new();f(b);b.to_mesh(me);b.free()
  if sm:
    for q in me.polygons:q.use_smooth=sm==1 or abs(q.normal.z)<.9
  o=bpy.data.objects.new('p',me);s.collection.objects.link(o);return o
def bev_(o,w):q=o.modifiers.new('b','BEVEL');q.width=w;q.segments=2;q.limit_method='ANGLE'
def cy(p,r,d,m,par=None,rot=(0,0,0),bev=.0012,v=40):
  o=prim(lambda b:bmesh.ops.create_cone(b,cap_ends=True,segments=v,radius1=r,radius2=r,depth=d),2 if v>8 else 0);r>.008 and bev_(o,min(bev,d*.3,r*.3));return add(o,p,rot,m,par)
def bx(p,d,m,par=None,rot=(0,0,0),bev=.002):
  o=prim(lambda b:bmesh.ops.create_cube(b,size=1,matrix=Mx.Diagonal((*d,1))));min(d)>.004 and bev_(o,min(bev,min(d)*.4));return add(o,p,rot,m,par)
def ell(p,r,m,par=None,rot=(0,0,0)):return add(prim(lambda b:bmesh.ops.create_uvsphere(b,u_segments=20,v_segments=12,radius=1,matrix=Mx.Diagonal((*r,1))),1),p,rot,m,par)
def tor(p,R,r,m,par=None,rot=(0,0,0)):
  def f(b):
    N,K=44,10;V_=[[b.verts.new(((R+r*math.cos(k/K*math.tau))*math.cos(i/N*math.tau),(R+r*math.cos(k/K*math.tau))*math.sin(i/N*math.tau),r*math.sin(k/K*math.tau))) for k in range(K)] for i in range(N)]
    for i in range(N):
      for k in range(K):b.faces.new((V_[i][k],V_[(i+1)%N][k],V_[(i+1)%N][(k+1)%K],V_[i][(k+1)%K]))
  return add(prim(f,1),p,rot,m,par)
def txt(p,t,z,m,par=None,rot=(0,0,0),ex=.0006):
  c=bpy.data.curves.new('t','FONT');c.body=t;c.size=z;c.align_x='CENTER';c.align_y='CENTER';c.extrude=ex;o=bpy.data.objects.new('t',c);s.collection.objects.link(o);return add(o,p,rot,m,par)
def screw(x,y,z,par,r=.006):cy((x,y,z),r,.005,bras,par,v=6 if rg.random()<.5 else 20);bx((x,y,z+.0026),(r*1.6,.0012,.0008),ink,par,(0,0,rg.random()*3))
NE=[];LA=[]
def gauge(x,y,r,par,a=.3,red=1,lab=''):# óra a lap síkjában (+z kifelé)
  h=r*.32;cy((x,y,h/2),r*1.13,h,rg.choice((bras,bras,cop,st)),par,bev=r*.06);cy((x,y,h*.98),r*.97,.003,ivory,par);tor((x,y,h),r*1.03,r*.085,bras,par)
  n=rg.choice((20,24,30))
  for i in range(n+1):
    t=-2.2+4.4*i/n;b=i%(n//5 or 1)==0;bx((x+math.sin(t)*r*.8,y+math.cos(t)*r*.8,h*.98+.002),(r*.022*(1.6 if b else 1),r*(.17 if b else .09),.0006),ink,par,(0,0,-t),.0001)
  if red:
    for i in range(7):t=1.5+i*.1;bx((x+math.sin(t)*r*.88,y+math.cos(t)*r*.88,h*.98+.002),(r*.09,r*.05,.0006),redp,par,(0,0,-t),.0001)
  if lab:txt((x,y-r*.42,h*.98+.002),lab,r*.26,ink,par)
  ne=E((x,y,h*.98+.006),(0,0,-(-2.2+4.4*a)));ne.parent=par;NE.append((ne,a));bx((0,r*.3,0),(r*.035,r*.95,.0015),ink,ne,bev=.0003);cy((x,y,h*.98+.006),r*.09,.006,bras,par)
  m,b=mat('uveg%d'%rg.randrange(9**9),(1,1,1),.03);b.inputs['Transmission Weight'].default_value=0;b.inputs['Alpha'].default_value=.07;cy((x,y,h*1.12),r,.0015,m,par)
def lampj(x,y,c,on,par,r=.011):cy((x,y,.004),r*1.45,.01,bras,par);LA.append((ell((x,y,.010),(r,r,r*.8),(G_ if on else OF)[c],par),c,on))
def toggle(x,y,up,par,k=1):cy((x,y,.004),.012*k,.009,bras,par,v=6);q=cy((x,y+(.012 if up else -.012)*k,.022*k),.0042*k,.034*k,chr_,par,(-.6 if up else .6,0,0));ell((x,y+(.022 if up else -.022)*k,.037*k),(.0062*k,)*3,chr_,par)
def valve(x,y,r,par,m=None):
  m=m or redp;tor((x,y,.05),r,r*.12,m,par);cy((x,y,.027),r*.16,.055,bras,par);[bx((x,y,.05),(r*1.9,r*.14,r*.1),m,par,(0,0,i*math.pi/3+.3)) for i in range(3)]
def hand(par,F,th,cuff=.17,k=1):
  """kesztyűs kéz: a tenyér a helyi x irányba néz, a hátlap +z; F: ujjanként (terpesz, tő-, közép-, végperc hajlása), th: a hüvelykujj pontjai"""
  mb=bpy.data.metaballs.new('kez');mb.resolution=.0035;mb.render_resolution=.0028;mb.threshold=.55;o=bpy.data.objects.new('kez',mb);s.collection.objects.link(o)
  def cap(a,b,ra,rb):
    a,b=V(a),V(b);n=max(2,int((b-a).length/(.35*min(ra,rb))))
    for i in range(n+1):e=mb.elements.new(type='BALL');t=i/n;e.co=a.lerp(b,t);e.radius=(ra*(1-t)+rb*t)*1.42
  for y,r in((.030,.0135),(.011,.0145),(-.010,.0145),(-.030,.013)):cap((.012,y*.75,0),(.088,y,.003-abs(y)*.12),r*1.15,r)
  cap((.0,.012,-.004),(.045,.030,-.012),.017,.015);cap((-.05,.006,0),(.012,.010,0),.021,.020);cap((-.05,-.010,0),(.012,-.012,0),.021,.020)
  for (sp,a,b,c),(y,l,r) in zip(F,((.032,.044,.0098),(.011,.048,.0102),(-.011,.045,.0098),(-.031,.036,.0088))):
    p=V((.088,y,.002));an=0;d0=V((math.cos(sp),math.sin(sp),0))
    for ang,le,r1 in((a,l,r),(b,l*.62,r*.95),(c,l*.55,r*.88)):
      an+=ang;q=p+(d0*math.cos(an)+V((0,0,-1))*math.sin(an))*le;cap(p,q,r1*1.04,r1*.96);p=q
  for a,b in zip(th,th[1:]):cap(a[:3],b[:3],a[3],b[3])
  mb.materials.append(lea);bpy.context.view_layer.update();me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));bpy.data.objects.remove(o);me.shade_smooth();me.materials.clear();me.materials.append(lea);h=bpy.data.objects.new('kez',me);s.collection.objects.link(h);h.parent=par
  # varrás a kézháton, mandzsetta, kabátujj
  for y in(.021,.0,-.021):
    for i in range(9):ell((.022+i*.0065,y,.0185-abs(y)*.10),(.0022,.0007,.0007),pap,par)
  import bmesh
  tube([(-.045,0,0,.036),(-.075,0,0,.041),(-.10,0,-.001,.043)],lea,par);tor((-.10,0,-.001),.042,.0035,lea,par,(0,math.pi/2,0));tube([(-.085,0,-.002,.050),(-.17,0,-.012,.060),(-.45,0,-.06,.078)],cuf,par);tor((-.088,0,-.002),.049,.005,cuf,par,(0,math.pi/2,0));return h
def E(p,r=(0,0,0)):e=bpy.data.objects.new('E',None);s.collection.objects.link(e);e.location=p;e.rotation_euler=r;return e
def panel():# zsúfolt műszerfal: a lap síkja x–y, kifelé +z; kb. 1,5 × 0,75 m
  P=E((0,0,0),(math.radians(62),0,0))
  bx((0,-.12,-.02),(2.3,1.3,.04),face,P,bev=.006)
  for (x,y,w,h,m) in((-.5,.18,.56,.42,grn),(.18,.20,.62,.36,ham),(.68,.12,.30,.60,grn),(-.02,-.17,.80,.22,ham),(-.62,-.2,.3,.24,cra)):
    bx((x,y,.003),(w,h,.012),m,P,bev=.004)
    for a in(-1,1):
      for b in(-1,1):screw(x+a*(w/2-.016),y+b*(h/2-.016),.011,P)

  for i in range(9):# biztosítékok, csatlakozók, adattáblák a hézagokban
    x=-.075+i*.057;cy((x,.045,.022),.010,.03,cer if i%3 else redp,P);cy((x,.045,.04),.0085,.008,bras,P)
  for i in range(6):x=-.72+i*.045;cy((x,-.02,.018),.014,.022,bras,P,v=6);cy((x,-.02,.032),.009,.012,rub,P)
  for x,y,t in((-.5,.372,'MOTOR'),(.18,.362,'FÚRÁS'),(.68,.40,'NYOMÁS'),(-.02,-.075,'HÁLÓZAT')):bx((x,y,.012),(.13,.022,.004),bras,P);txt((x,y,.0145),t,.013,ink,P)
  for i in range(26):screw(rg.uniform(-.9,.9),rg.choice((-.33,-.30,.44,-.055)),.002,P,.005)
  for i in range(5):bx((.42+i*.017,-.33+.005*(i%2),.02),(.011,.05,.035),rub if i%2 else redp,P)
  for x,y in((.50,-.17),(.58,-.16),(.66,-.18)):q=E((x,y,.006));q.parent=P;gauge(0,0,.032,q,rg.random(),0)
  bx((.62,-.40,.003),(.34,.26,.012),grn,P,bev=.004);[screw(.62+a*.155,-.40+b*.115,.011,P) for a in(-1,1) for b in(-1,1)]
  for x,y,r in((.53,-.34,.046),(.64,-.33,.034),(.73,-.35,.04)):q=E((x,y,.009));q.parent=P;gauge(0,0,r,q,rg.random(),1,'bar')
  for i in range(6):lampj(.49+i*.052,-.425,rg.choice('gar'),rg.random()<.5,P,.009);toggle(.49+i*.052,-.48,rg.random()<.5,P,1.1)
  bx((-.17,-.475,.003),(.44,.17,.012),cra,P,bev=.004)
  for i in range(6):# kis karok színes gombbal
    x=-.34+i*.066;a=rg.choice((-.5,-.2,.35,.6));bx((x,-.475,.011),(.014,.12,.006),ink,P);y=-.475+math.sin(a)*.10;z=.01+math.cos(a)*.10;tube([(x,-.475,.005,.0045),(x,y,z,.004)],chr_,P);ell((x,y,z),(.0125,)*3,(redp,rub,bras,cer)[i%4],P)
  Q=.009
  for x,y,r,a,l in((-.62,.25,.088,.62,'bar'),(-.40,.27,.066,.4,'°C'),(-.40,.10,.05,.8,'V'),(-.545,.075,.042,.2,'A'),(-.68,.09,.05,.5,'kPa'),(-.0,.27,.074,.33,'RPM'),(.19,.27,.074,.7,'bar'),(.36,.29,.048,.45,'°C'),(.40,.17,.04,.6,'V'),(-.01,.115,.045,.15,'t'),(.12,.12,.05,.55,'m³'),(.27,.13,.036,.9,'A'),(.63,.32,.06,.35,'MPa'),(.76,.30,.045,.65,'W'),(.62,.17,.045,.1,'l'),(.76,.17,.058,.5,'km')):
    q=E((x,y,Q));q.parent=P;gauge(0,0,r,q,a,rg.random()<.7,l)
  for i in range(13):toggle(-.37+i*.053,-.225,rg.random()<.55,P,1.15);lampj(-.37+i*.053,-.17,rg.choice('ggar'),rg.random()<.45,P,.0085);bx((-.37+i*.053,-.262,.011),(.04,.011,.003),bras,P)
  for i in range(8):cy((-.35+i*.075,-.118,.02),.017,.024,rub,P);bx((-.35+i*.075,-.112,.033),(.003,.02,.002),ivory,P,(0,0,rg.uniform(-2,2)))
  valve(-.70,-.17,.05,P);valve(-.56,-.24,.036,P,bras);valve(.60,.0,.045,P);valve(.75,.03,.034,P,bras)
  # csövek, kábelek a lapon keresztül
  for pts,r,m in(([(-.95,.47,.03),(-.45,.45,.045),(.2,.46,.04),(.95,.45,.03)],.014,cop),([(-.95,.42,.03),(-.75,.41,.04),(-.72,.36,.04),(-.8,.0,.035),(-.8,-.45,.03)],.011,cop),([(.50,.47,.03),(.50,.2,.04),(.50,-.05,.04),(.48,-.3,.04),(.55,-.47,.03)],.012,cop),([(-.28,.40,.03),(-.26,.2,.05),(-.22,.02,.04),(-.1,-.03,.035),(.3,.0,.04),(.5,.06,.04)],.007,rub),([(-.24,.42,.03),(-.22,.2,.045),(-.17,.04,.04),(.0,.0,.035),(.4,.02,.05),(.88,-.1,.03)],.006,redp),([(.9,.4,.03),(.86,.1,.05),(.84,-.2,.04),(.9,-.45,.03)],.016,rub),([(-.93,-.1,.04),(-.78,-.34,.06),(-.40,-.33,.05),(-.1,-.31,.05),(.12,-.45,.04),(.15,-.7,.03)],.009,rub),([(-.93,-.15,.04),(-.80,-.40,.05),(-.35,-.36,.05),(-.12,-.345,.05),(.09,-.48,.04),(.11,-.7,.03)],.006,cop)):
    tube([(*p,r) for p in pts],m,P)
    for p in pts[1:-1]:rg.random()<.7 and tor(p,r*1.15,r*.3,bras,P,(math.pi/2,rg.random()*3,0))
  for x,y,w,h,a in((.33,.02,.085,.06,.12),(-.50,-.055,.10,.05,-.07),(.72,-.10,.07,.09,.05)):# ragasztott cédulák
    q=bx((x,y,.034),(w,h,.0012),pap,P,(.05,.04,a));[bx((x-.004,y+h*.28-i*h*.19,.0352),(w*rg.uniform(.45,.75),.0022,.0004),ink,P,(.05,.04,a),.0001) for i in range(4)]
  q=bx((-.20,-.335,.074),(.29,.082,.0012),pap,P,(.04,.02,.05));w=E((-.20,-.335,.0752),(.04,.02,.05));w.parent=P;tube([(-.13+.26*i/90,.026*math.exp(-((i-40)/15)**2)*math.sin(i*.95)*(1+.3*math.sin(i*.4)),.0008,.0007) for i in range(91)],ink,w);[bx((-.20+q_*.125,-.335+q_*.006,.0755),(.03,.05,.0008),ivory,P,(0,0,.05+q_*.1)) for q_ in(-1,1)]
  return P
def startb(P,x,y,press=0):# sárga-fekete keretű indítógomb
  bx((x,y,.012),(.215,.215,.02),st,P);y_=simple('sargaf',(.62,.36,.03),.45,0,.3,30)
  bx((x,y,.024),(.195,.195,.006),y_,P)
  for i in range(-4,5):
    for q in(-1,1):bx((x+i*.022,y+q*.088,.0275),(.011,.019,.0012),ink,P,(0,0,-.6),.0001);bx((x+q*.088,y+i*.022,.0276),(.019,.011,.0012),ink,P,(0,0,.6),.0001)
  bx((x,y,.0285),(.156,.156,.002),dk,P);cy((x,y-.012,.036),.052,.022,bras,P,bev=.004);cy((x,y-.012,.055-press),.041,.034,redp,P,bev=.009);txt((x,y+.058,.031),'ENGINE START',.0175,ivory,P);tor((x,y-.012,.047),.046,.004,chr_,P)
  for a in(-1,1):
    for b in(-1,1):screw(x+a*.098,y+b*.098,.026,P,.007)
bg=lambda c:(setattr(s.world,'use_nodes',True),next(x for x in s.world.node_tree.nodes if x.type=='BACKGROUND').inputs.__getitem__(0).__setattr__('default_value',(*c,1)))
if sh in('pult','start'):
  bg((.02,.022,.028));P=panel()
  # kar: íves kulissza fogakkal, fagolyós kar
  K=E((-.03,-.40,.02));K.parent=P
  startb(P,.27,-.355 if sh=='pult' else -.36,.012 if sh=='start' else 0)
  lx=-.60
  bx((lx,-.42,.02),(.22,.30,.03),cra,P);[screw(lx+u*.095,-.42+v*.135,.036,P) for u in(-1,1) for v in(-1,1)];
  for q in(-1,1):
    for i in range(15):a=-.9+i*.12;bx((lx+q*.032,-.42+math.sin(a)*.155,.03+math.cos(a)*.155-.05),(.012,.021,.022),bras if i%2 else st,P,(-a,0,0),.001)
  BE=set(s.objects);a=.35;kn=(lx,-.42+math.sin(a)*.33,.0+math.cos(a)*.33);tube([(lx,-.42,.0,.011),(*kn,.009)],chr_,P);cy(tuple(V((lx,-.42,0)).lerp(V(kn),.93)),.0165,.115,wood,P,(-a,0,0),.012);cy(tuple(V((lx,-.42,0)).lerp(V(kn),.73)),.02,.012,bras,P,(-a,0,0));KAR=[o for o in s.objects if o not in BE]
  light('AREA',(-.9,-1.2,1.5),(0,0,.1),34,(1,.74,.46),.4);light('AREA',(1.3,-.6,1.2),(.2,0,.1),20,(.5,.68,1),.5);light('AREA',(.1,.55,1.0),(0,0,.2),5,(1,.6,.3),.3)
  if sh=='pult':
    q=V((lx,-.42,0)).lerp(V(kn),.93);h=E(tuple(q+V((.013,-.020,.045))),(0,0,0));h.parent=P;h.rotation_euler=(0,0,0)
    # markolás: a tenyér a fogantyú felől, ujjak ráhajolnak
    h.location=tuple(q+V((.018,-.092,.030)));h.rotation_euler=(math.radians(100),math.radians(12),math.radians(88))
    hand(h,[(.03,1.05,1.25,.85),(.0,1.1,1.3,.85),(-.02,1.15,1.3,.9),(-.05,1.2,1.3,.9)],[(.018,.036,-.010,.0155),(.055,.052,-.030,.013),(.082,.036,-.050,.0115),(.098,.016,-.056,.0105)])
    cam((-.42,-1.12,.36),(-.20,-.10,-.215),26,6,.95)
  else:
    h=E((.27,-.372,.075));h.parent=P;c=V((.27,-.372,.062));h.location=tuple(c+V((-.0-.012,-.165,.062)));h.rotation_euler=(0,math.radians(18),math.radians(84))
    hand(h,[(.02,.05,.18,.12),(-.02,.95,1.35,.9),(-.05,1.05,1.4,.9),(-.08,1.1,1.4,.9)],[(.018,.036,-.012,.0155),(.050,.044,-.036,.013),(.078,.022,-.050,.0115),(.092,.004,-.052,.0105)])
    cam((-.12,-.98,.40),(.20,-.20,-.225),42,4,.8)
if sh=='trafo':# kapcsolószekrény: késes főkapcsoló, porcelán szigetelők, tekercses mágneskapcsoló, ívfény
  bg((.012,.016,.024));P=E((0,0,0),(math.pi/2,0,0));bx((0,0,-.05),(1.9,.95,.04),face,P);bx((0,0,-.02),(1.0,.72,.03),ham,P);[screw(a*.47,b*.33,-.003,P,.009) for a in(-1,1) for b in(-1,1)];bx((0,.40,-.02),(.30,.04,.01),bras,P);txt((0,.40,-.0145),'FŐKAPCSOLÓ · 6000 V',.018,ink,P)
  for x in(-.26,0,.26):
    for y in(.21,-.12):bx((x,y,.02),(.09,.10,.05),cer,P,bev=.012);[bx((x+q*.012,y,.075),(.007,.05,.07),cop,P) for q in(-1,1)]
    a=.62;BE=set(s.objects);bx((x,-.12+math.cos(a)*.165,.075+math.sin(a)*.165),(.014,.36,.032),cop,P,(a,0,0));KES=(KES if x>-.2 else [])+[o for o in s.objects if o not in BE];tube([(x,.26,.03,.013),(x,.36,.05,.013),(x+.02,.50,.02,.013)],rub,P);tube([(x,-.17,.03,.013),(x-.02,-.32,.06,.013),(x,-.5,.02,.013)],rub,P)
  BE=set(s.objects);a=.62;yy,zz=-.12+math.cos(a)*.35,.075+math.sin(a)*.35;bx((0,yy,zz),(.66,.03,.035),wood,P,(a,0,0));bx((0,yy+.05,zz+.03),(.03,.13,.03),chr_,P,(a,0,0));cy((0,yy+.12,zz+.06),.02,.12,rub,P,(math.pi/2+a,0,0));KES+=[o for o in s.objects if o not in BE]
  for y in(.17,-.02,-.21):# tekercsek jobbra
    bx((.70,y,.03),(.25,.15,.08),grn,P);cy((.70,y,.10),.048,.12,cop,P,(0,math.pi/2,0));[tor((.65+i*.011,y,.10),.048,.0055,cop,P,(0,math.pi/2,0)) for i in range(10)];lampj(.86,y,'r' if y<0 else 'g',y>.1,P)
  q=E((-.70,.17,-.03));q.parent=P;gauge(0,0,.10,q,.42,1,'V');q=E((-.70,-.10,-.03));q.parent=P;gauge(0,0,.075,q,.12,1,'A');[toggle(-.80+i*.07,-.26,i%2,P,1.2) for i in range(4)]
  # szikraív az érintkezőknél
  BE=set(s.objects);ar=L0('iv',(.45,.62,1),130)
  for x in(-.26,0,.26):
    p=V((x+.02,.17,.13));e=V((x+.02,-.12+math.cos(a)*.30,.075+math.sin(a)*.30+.02));pts=[(*(p.lerp(e,t/7)+V((rg.uniform(-.014,.014),rg.uniform(-.012,.012),.0))*(0<t<7)),.0026) for t in range(8)];tube(pts,ar,P);l=light('POINT',(0,0,0),None,5,(.5,.66,1),.02);l.parent=P;l.location=p.lerp(e,.5)+V((0,0,.03))
  IVEK=[o for o in s.objects if o not in BE]
  light('AREA',(-1.0,-1.6,1.0),(0,0,0),42,(1,.7,.42),.5);light('AREA',(1.2,-.9,.7),(0,0,0),14,(.5,.68,1),.5);cam((.62,-1.22,-.10),(.05,-.05,.05),31,5,1.2)
if 'film' not in sys.argv:
  if 'p' in sys.argv[2:]:s.cycles.samples=12
  shoot(sh);sys.exit()
# ---- mozgó változat: python3 belso.py <kép> film [próbakocka …]
import telepfilm as TF
from telepfilm import ss,film
TF.s=s;ts=[int(q) for q in sys.argv[3:]];s.cycles.samples=16;c=s.camera
def piv(O,p):
  e=E(p);e.parent=P
  for o in O:o.location=V(o.location)-V(p);o.parent=e
  return e
def needles(f0,k=1,am=.03):# a mutatók f0-tól a helyükre lendülnek, utána finoman remegnek
  g=random.Random(3);I=[(g.uniform(0,10),g.uniform(.6,1.5),g.uniform(6,13)) for _ in NE]
  def u(f):
    for (e,a),(d,z,w) in zip(NE,I):t=max(0,(f-f0-d)/24);v=a*k*(1-math.exp(-t*4*z)*math.cos(t*w));e.rotation_euler[2]=-(-2.2+4.4*min(1,max(0,v+(am*(noise.noise(V((f*.31,d*9,0)))) if t else 0))))
  return u
def lamps_(f0,st=2.5):# a lámpák sorban kigyulladnak
  R=[(o,c_,f0+i*st) for i,(o,c_,on) in enumerate(q for q in LA if q[2])]
  def u(f):
    for o,c_,t in R:
      m=(G_ if f>=t else OF)[c_]
      if o.data.materials[0]!=m:o.data.materials[0]=m
  return u
def camf(n,A,B,am=.0012):
  c.rotation_mode='QUATERNION';p0=c.location.copy();q0=c.rotation_quaternion.copy() if False else c.matrix_world.to_quaternion()
  def u(f):e=ss((f-1)/(n-1));j=lambda k:noise.noise(V((f*.09,k*7.7,2)));c.location=p0+V(A).lerp(V(B),e)+V((j(1),j(2),j(3)))*am*4
  return u
bpy.context.view_layer.update();c.rotation_euler=c.rotation_euler
if sh=='trafo':
  L_=piv(KES,(0,-.12,.075));con=28
  def u(f):
    b=1.35-1.35*ss((f-6)/(con-6))**1.6;b+=.05*math.exp(-(f-con)*.35)*math.sin((f-con)*1.4) if f>con else 0;L_.rotation_euler[0]=b-.62;sp=con-7<=f<con+3
    for i,o in enumerate(IVEK):o.hide_render=not sp or (o.type!='LIGHT' and (f>=con-1 or (f+i)%3==0))
  film('trafo',96,[u,needles(con,1,.02),lamps_(con+14,9),camf(96,(.06,.05,.02),(-.05,-.06,0))],ts)
if sh=='pult':
  K_=piv(KAR+[h],(lx,-.42,0))
  def u(f):b=-.55+1.0*ss((f-30)/34);K_.rotation_euler[0]=-(b-.35)+(.004*math.sin(f*2.1) if f>66 else 0)
  film('pult',120,[u,needles(64),lamps_(66,4),camf(120,(-.05,-.10,.05),(.03,.04,-.01))],ts)
if sh=='start':
  h0=h.location.copy();cap=min((o for o in s.objects if o.type=='MESH' and o.data.materials and o.data.materials[0]==redp and abs(o.location.x-.27)<.01 and abs(o.location.y+.372)<.01),key=lambda o:0);z0=cap.location.z+.012
  def u(f):
    a=ss((f-10)/12);b=ss((f-24)/5);r=ss((f-52)/12);h.location=h0+V((0,-.05*(1-a),.055*(1-a)+.012*(1-b)+.02*r));cap.location.z=z0-.013*b+.013*ss((f-50)/4)
    q=max(0,f-29);k=.0028*min(1,q/8)
    if q:c.location=c.location+V((math.sin(f*2.9),math.sin(f*2.3+1),math.sin(f*3.7)))*k
  film('start',72,[camf(72,(-.03,-.05,.03),(.02,.03,-.01)),u,needles(-90),lambda f:needles.__call__ and None],ts)
