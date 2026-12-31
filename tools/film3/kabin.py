# A gép szűk, sötét fülkéje: python3 kabin.py pult|start [próbakocka …] → out/mech/<kép>/ (pult: áram a főkarral; start: ENGINE START hüvelykujjal). Az eszközök és a kéz modellje a belso.py-ból.
import os,sys,math
sh=sys.argv[1];ts=[int(q) for q in sys.argv[2:]];_S=open(os.path.dirname(os.path.abspath(__file__))+'/belso.py').read()
_a=_S[:_S.index("if sh in('pult','start'):")]
for u,v in(("(.12,.13,.125),.45","(.045,.048,.046),.5"),("(.62,.55,.40),.5","(.50,.43,.29),.55"),("(.085,.115,.10),.42","(.034,.050,.042),.45"),("(.17,.165,.15),.4","(.062,.060,.054),.42"),("(.27,.225,.15),.5","(.105,.085,.055),.5"),("(.20,.095,.04),.55","(.12,.055,.024),.55"),("(.55,.45,.29),.9","(.36,.28,.17),.9")):
  assert u in _a,u;_a=_a.replace(u,v)
exec(_a);exec(_S[_S.index("import telepfilm as TF"):_S.index("def camf(")].replace("sys.argv[3:]","sys.argv[2:]"))
NF=dict(pult=168,start=96)[sh];CON=70;NYOM=40# a kar beugrik; a gomb lenyomva (kocka)
bg((.001,.001,.0015));P=panel();G=random.Random(11)
def grip(rb,cx,cz):# ujjak hajlása úgy, hogy minden perc érintse az rb sugarú rudat (a rúd a kéz y irányában, közepe cx,cz)
  F=[]
  for y,l,r in((.032,.044,.0098),(.011,.048,.0102),(-.011,.045,.0098),(-.031,.036,.0088)):
    p=(.088,.002);an=0;A=[]
    for le,q in((l,1),(l*.62,.95),(l*.55,.88)):
      R=rb+r*q+.0005;best=an
      for k in range(0,260):
        t=an+k*.01;d=min(math.hypot(p[0]+math.cos(t)*le*j/12-cx,p[1]-math.sin(t)*le*j/12-cz) for j in range(1,13))
        if d<R:break
        best=t
      A.append(best-an);an=best;p=(p[0]+math.cos(an)*le,p[1]-math.sin(an)*le)
    F.append((0,*A))
  T=lambda d,y,r:(cx+(rb+r)*math.cos(math.radians(d)),y,cz+(rb+r)*math.sin(math.radians(d)),r)
  return F,[(.014,.034,-.008,.0155),T(158,.044,.0145),T(205,.042,.0128),T(250,.030,.0115)]
def keret(x,y):# a kéz állása a P rendszerében: x az ujjak, y a hüvelykujj felőli oldal
  x=V(x).normalized();y=V(y);y=(y-x*y.dot(x)).normalized();return Mx((x,y,x.cross(y))).transposed()
# ---- robusztus főkapcsoló: öntött ház, két laposacél kar, vastag bordás markolat, fogas ív, sasszeg, KI–BE tábla
KX,KY,KZ,KL=-.52,-.40,.05,.30
redk=simple('voroskar',(.23,.020,.012),.38,.3,.45,45);hz=simple('hazard',(.42,.24,.02),.5,0,.3,30)
def kar():
  bx((KX,KY,.030),(.30,.40,.06),ham,P,bev=.010);bx((KX,KY,.062),(.25,.35,.012),dk,P,bev=.004)
  for u in(-1,1):
    for v in(-1,0,1):cy((KX+u*.132,KY+v*.178,.064),.013,.016,st,P,v=6);cy((KX+u*.132,KY+v*.178,.060),.018,.006,bras,P)
    bx((KX+u*.082,KY,.10),(.022,.13,.11),ham,P,bev=.008);cy((KX+u*.099,KY,KZ+.075),.034,.016,st,P,(0,math.pi/2,0),.004);cy((KX+u*.110,KY,KZ+.075),.017,.012,bras,P,(0,math.pi/2,0),v=6)
    for i in range(17):# fogas ív
      a=-.62+i*.095;bx((KX+u*.030,KY+math.sin(a)*.185,KZ+.075+math.cos(a)*.185-.028),(.014,.012,.030),(st,bras)[i%2],P,(-a,0,0),.002)
    tube([(KX+u*.030,KY+math.sin(a)*.166,KZ+.075+math.cos(a)*.166-.028,.010) for a in(-.7,-.3,.1,.5,.95)],dk,P)
  for i in range(-6,7):bx((KX+i*.021,KY-.166,.0695),(.010,.020,.0015),hz if i%2 else ink,P,(0,0,-.5),.0002)
  bx((KX,KY+.215,.05),(.24,.040,.010),pap,P);txt((KX,KY+.215,.0558),'FŐKAPCSOLÓ',.024,ink,P)
  for y,t,c in((.135,'KI',redp),(-.125,'BE',grn)):bx((KX+.106,KY+y,.0705),(.040,.030,.004),c,P);txt((KX+.106,KY+y,.0735),t,.018,ivory,P)
  BE=set(s.objects);pv=V((KX,KY,KZ+.075));cy(pv,.026,.17,st,P,(0,math.pi/2,0),.004)
  for u in(-1,1):bx(pv+V((u*.056,0,KL*.5)),(.016,.044,KL+.02),redk,P,bev=.004);[cy(pv+V((u*.065,0,z)),.009,.006,bras,P,(0,math.pi/2,0),v=6) for z in(.06,.15,.24)]
  bx(pv+V((0,0,.17)),(.10,.024,.030),dk,P,bev=.005);tube([(KX-.018,KY,pv.z+.18,.004),(KX-.018,KY,pv.z+KL-.02,.004)],chr_,P)
  g=pv+V((0,0,KL));cy(g,.0205,.150,rub,P,(0,math.pi/2,0),.004)
  for i in range(-5,6):tor(g+V((i*.0125,0,0)),.0200,.0022,rub,P,(0,math.pi/2,0))
  for u in(-1,1):cy(g+V((u*.082,0,0)),.030,.022,bras,P,(0,math.pi/2,0),.006);cy(g+V((u*.097,0,0)),.016,.012,st,P,(0,math.pi/2,0),v=6)
  return [o for o in s.objects if o not in BE],pv,g
def tolt(n,seed):# a fő lap üres foltjai: apró kapcsolók, lámpák, dugaszok, feliratok
  g=random.Random(seed);bpy.context.view_layer.update();R=[]
  for o in P.children:
    d=o.dimensions;R.append((o.location.x,o.location.y,max(d.x,d.y)/2)) if o.type=='MESH' and max(d.x,d.y)<.12 else None
    for q in o.children:R.append((o.location.x,o.location.y,max(q.dimensions.x,q.dimensions.y)/2)) if q.type=='MESH' else None
  R+=[(KX,KY,.21),(KX,KY+.1,.17),(.36,-.36,.155),(-.20,-.335,.06),(-.29,-.335,.05),(-.10,-.335,.05)]
  k=0
  for _ in range(6000):
    r=g.choice((.030,.022,.017,.014,.012));x,y=g.uniform(-.92,.92),g.uniform(-.72,.42)
    if k>=n or any(math.hypot(x-a,y-b)<(r+c)*1.08 for a,b,c in R):continue
    R.append((x,y,r));k+=1;h=g.random()
    if r>.025:q=E((x,y,.010));q.parent=P;gauge(0,0,r*.85,q,g.random(),0)
    elif h<.35:toggle(x,y,g.random()<.5,P,1.05);bx((x,y-.024,.011),(.026,.007,.003),bras,P)
    elif h<.62:lampj(x,y,g.choice('gaar'),g.random()<.5,P,.0085)
    elif h<.8:cy((x,y,.018),r*.75,.026,g.choice((rub,bras,cer)),P,v=g.choice((6,30)))
    else:bx((x,y,.013),(r*1.7,r*1.0,.018),g.choice((rub,redp,cra,bras)),P);[cy((x+u*r*.5,y,.024),.004,.006,chr_,P) for u in(-1,1)]
KAR,PV,GR=kar();tolt(230,21)
# ---- a fülke: két behajló oldalfal, mennyezeti pult, csövek, kábelkötegek, apró élet
def fal(e,w,h,n,seed):# telezsúfolt lap: véletlen, de nem egymásra érő műszerek
  g=random.Random(seed);bx((0,0,-.02),(w,h,.03),face,e,bev=.005);R=[]
  for _ in range(6):x,y=g.uniform(-w*.3,w*.3),g.uniform(-h*.38,h*.38);bx((x,y,-.002),(g.uniform(.16,.30),g.uniform(.12,.26),.012),g.choice((grn,ham,cra)),e,bev=.004)
  for _ in range(2600):
    r=g.choice((.056,.046,.040,.034,.028,.022,.018,.018,.015)) if len(R)<n*.4 else g.choice((.030,.022,.018,.015,.013));x,y=g.uniform(-w/2+r,w/2-r),g.uniform(-h/2+r,h/2-r)
    if any(math.hypot(x-a,y-b)<(r+c)*1.12 for a,b,c in R) or len(R)>=n:continue
    R.append((x,y,r))
    if r>.03:q=E((x,y,.006));q.parent=e;(gauge(0,0,r*.86,q,g.random(),g.random()<.6,g.choice(('bar','V','A','°C','kPa','')))) if g.random()<.72 else valve(x,y,r*.8,e,g.choice((redp,bras,dk)))
    else:
      k=g.random()
      if k<.4:toggle(x,y,g.random()<.5,e,1.2)
      elif k<.75:lampj(x,y,g.choice('gaar'),g.random()<.6,e,.010)
      elif k<.88:cy((x,y,.014),r*.8,.022,rub,e);bx((x,y+.005,.026),(.003,r*.9,.002),ivory,e,(0,0,g.uniform(-2,2)))
      else:cy((x,y,.012),r*.9,.024,g.choice((bras,cer,redp)),e,v=6);cy((x,y,.028),r*.5,.012,rub,e)
  for i in range(14):screw(g.uniform(-w/2+.02,w/2-.02),g.choice((-1,1))*(h/2-.015),.0,e,.006)
  for i in range(9):# csövek, kábelek a lap fölött
    x=g.uniform(-w*.45,w*.45);r=g.choice((.006,.008,.011,.014));m=g.choice((cop,rub,rub,redp,bras));tube([(x,-h*.6,.03,r),(x+g.uniform(-.05,.05),-h*.2,.05+r,r),(x+g.uniform(-.06,.06),h*.2,.045+r,r),(x+g.uniform(-.04,.04),h*.6,.03,r)],m,e)
W1=E((-.90,-.12,.26),(0,math.radians(66),0));W1.parent=P;fal(W1,.78,1.15,130,5)
W2=E((.92,-.12,.26),(0,math.radians(-66),0));W2.parent=P;fal(W2,.78,1.15,130,8)
W3=E((0,.50,.22),(math.radians(58),0,0));W3.parent=P;fal(W3,1.9,.52,150,13)
for i in range(9):# mennyezeti kábelköteg és csövek, bilincsekkel
  y=.33+.022*(i%4)+.03*(i//4);z=.34+.03*(i%3)+.05*(i//4);r=(.012,.008,.018,.007,.010,.022,.008,.012,.009)[i];tube([(-1.0,y+.03,z,r),(-.5,y-.035-.02*(i%3),z+.03,r),(0,y-.01,z,r),(.5,y-.045+.02*(i%2),z+.02,r),(1.0,y+.02,z,r)],(rub,redp,cop,rub,rub,cop,bras,rub,cop)[i],P)
for x in(-.62,.02,.60):bx((x,.345,.40),(.030,.16,.20),dk,P,bev=.004)
for k,(x,l) in enumerate(((-.30,.20),(-.24,.13),(.42,.24),(.47,.16),(-.78,.3))):tube([(x,.33,.36,.006),(x+.02,.33-l,.40,.006),(x+.07,.33-l*.9,.38,.006),(x+.10,.33,.34,.006)],(rub,redp,rub,cop,rub)[k],P)# lelógó hurkok
# közeli, életlen csövek a kép szélén
tube([(-.98,-.9,.55,.030),(-.93,-.2,.60,.030),(-.95,.5,.55,.030)],cop,P);tube([(.90,-.9,.50,.024),(.86,-.1,.56,.024),(.90,.5,.5,.024)],dk,P)
def inga(p,f):# lelógó tárgy: leng a gép rezgésére
  e=E(p);e.parent=P;f(e);return e
FU=[inga((-.33,.30,.36),lambda e:(cy((0,-.045,0),.0012,.09,chr_,e,(math.pi/2,0,0)),bx((0,-.115,0),(.055,.075,.002),bras,e),txt((0,-.115,.0015),'M.E.D.V.E.\n01',.010,ink,e))),inga((.44,.30,.38),lambda e:(cy((0,-.05,0),.0015,.10,chr_,e,(math.pi/2,0,0)),bx((0,-.155,0),(.018,.13,.006),st,e),tor((0,-.225,0),.016,.006,st,e)))]
LX,LY=.04,.21# ketreces lámpa
bx((LX,LY+.055,.30),(.05,.05,.05),dk,P);cy((LX,LY+.035,.30),.020,.05,bras,P,(math.pi/2,0,0));IZ,izb=mat('izzo',(0,0,0),1,0,(1,.55,.20),6);ell((LX,LY-.005,.30),(.017,.026,.017),IZ,P)
for i in range(6):a=i*math.pi/3;tube([(LX+.024*math.cos(a),LY+.02,.30+.024*math.sin(a),.0016),(LX+.032*math.cos(a),LY-.015,.30+.032*math.sin(a),.0016),(LX,LY-.055,.30,.0016)],bras,P)
for y in(0,-.028):tor((LX,LY+y,.30),.031,.0016,bras,P,(math.pi/2,0,0))
# szonárernyő forgó sugárral; szellőző
SO=E((.06,-.42,.03));SO.parent=P
if sh=='pult':
  cy((0,0,0),.092,.05,bras,SO,bev=.006);cy((0,0,.026),.078,.004,L0('ernyo',(.02,.20,.07),.5),SO);[tor((0,0,.0285),r,.0008,L0('ern2%d'%i,(.1,.8,.3),.8),SO) for i,r in enumerate((.025,.05,.074))];SW=E((0,0,.0295));SW.parent=SO
  for i in range(12):bx((.036*math.cos(-i*.05),.036*math.sin(-i*.05),0),(.074,.0035,.0004),L0('sug%d'%i,(.15,1,.4),2.2*.75**i),SW,(0,0,-i*.05),.0001)
VE=E((-.86,.18,.40),(0,math.radians(40),0));VE.parent=P;tor((0,0,0),.10,.008,bras,VE);cy((0,0,-.02),.03,.05,dk,VE);LK=E((0,0,0));LK.parent=VE
for i in range(4):bx((.05*math.cos(i*math.pi/2),.05*math.sin(i*math.pi/2),0),(.075,.042,.003),bras,LK,(.5,0,i*math.pi/2),.0005)
for i in range(8):a=i*math.pi/8;cy((0,0,.022),.0014,.20,bras,VE,(math.pi/2,0,a))
startb(P,.36,-.36);cap=[o for o in s.objects if o.type=='MESH' and o.data.materials and o.data.materials[0]==redp and abs(o.location.x-.36)<.001 and abs(o.location.y+.372)<.001][0];z0=cap.location.z
# ---- kéz
H=E((0,0,0));H.parent=P
if sh=='pult':
  CX,CZ=.079,-.0365;F,th=grip(.0215,CX,CZ);hand(H,F,th)
  def fogas(g,b,le=0):# a rúd közepéhez illesztett kéz; b: a kar szöge, le: a közelítés távolsága
    e=.95-.45*(b-.8);M=keret((.10,math.sin(e),-math.cos(e)),(-1,.10,0));H.rotation_mode='QUATERNION';H.rotation_quaternion=M.to_quaternion();H.location=V(g)-M@V((CX,0,CZ))+M@V((-.10*le,0,.075*le))
else:
  TH=[(.014,.034,-.008,.0160),(.052,.058,-.014,.0148),(.092,.067,-.016,.0130),(.121,.0635,-.017,.0118)];hand(H,[(.02,1.45,1.70,1.05),(.0,1.5,1.72,1.05),(-.02,1.5,1.72,1.05),(-.04,1.5,1.70,1.05)],TH);M=keret((-.30,.36,-.88),(-.05,.92,.36));H.rotation_mode='QUATERNION';H.rotation_quaternion=M.to_quaternion()
  tip=M@V((.121,.0635,-.017));dz=.0118
# ---- fény: sötét fülke, egy ketreces izzó; áram alatt a műszerek és jelzőlámpák is világítanak
Lp=light('POINT',(0,0,0),None,3,(1,.60,.28),.02);Lp.parent=P;Lp.location=(LX,LY-.03,.36)
def lt(p,t,e,c,z):l=light('AREA',(0,0,0),None,e,c,z);l.parent=P;l.location=p;l.rotation_mode='QUATERNION';l.rotation_quaternion=(V(t)-V(p)).to_track_quat('-Z','Y');return l
Lh=lt((-.05,-.75,.75),(KX,KY+.05,.25),1.7,(1,.74,.48),.12) if sh=='pult' else lt((.75,-.1,.45),(.36,-.36,.1),1.0,(1,.7,.4),.12)# súrlófény a karra, a gombra
Lk=lt((-.15,.18,.95) if sh=='pult' else (-.1,.10,.75),(KX,KY,.2) if sh=='pult' else(.36,-.36,.05),4,(1,.68,.38),.25);Lb=lt((.7,-.2,.8),(-.2,-.2,.1),2.2,(.35,.55,1),.4);Lr=lt((-.75,-.75,.5),(KX,KY+.1,.3),1.6,(1,.25,.10),.2)
ib=next(x for x in ivory.node_tree.nodes if x.type=='BSDF_PRINCIPLED');ib.inputs['Emission Color'].default_value=(1,.62,.26,1)
if sh=='pult':CA,CB=((.13,-.66,.88),(-.42,-.21,.20)),((.02,-.62,.80),(-.43,-.27,.21));LE=23
else:CA,CB=((-.10,-.21,.74),(.33,-.33,.05)),((.00,-.24,.62),(.345,-.345,.055));LE=27
W=P.matrix_world if False else Mx.Rotation(math.radians(62),4,'X');cam(W@V(CA[0]),W@V(CA[1]),LE,3.5,.6);c=s.camera
nd=needles(CON if sh=='pult' else -90);la=lamps_(CON+4,1.1) if sh=='pult' else lamps_(-900,1);K_=piv(KAR,PV) if sh=='pult' else None
def aram(f):# 0 sötét, 1 világít; a kapcsolás után rövid pislákolás
  if sh=='start':return 1+.03*math.sin(f*.9)
  t=f-CON;return 0 if t<0 else (.55,.15,.8,.35,.95,.7)[int(t)] if t<6 else 1+.02*math.sin(t*.8)
def u(f):
  nd(f);la(f);a=aram(f);ib.inputs['Emission Strength'].default_value=.03+.62*a;izb.inputs['Emission Strength'].default_value=5+16*a;Lp.data.energy=1.1+3.2*a;Lk.data.energy=2.6+3.0*a;Lb.data.energy=1.2+1.6*a;Lr.data.energy=.5+1.3*a
  LK.rotation_euler[2]=-(.0 if sh=='pult' and f<CON else ((f-CON)**2*.006 if sh=='pult' and f<CON+45 else f*.55))
  mz=.35 if sh=='start' and f<NYOM else 1
  for k,e in enumerate(FU):e.rotation_euler=(.05*math.sin(f*.11+k),0,(.05+.03*k)*math.sin(f*(.17+.03*k)+k*2)*mz)
  if sh=='pult':
    SW.rotation_euler[2]=-f*.10;SO.hide_render=False
    b=.80-1.00*ss((f-36)/(CON-36))**1.35;b+=.035*math.exp(-(f-CON)*.32)*math.sin((f-CON)*1.3) if f>CON else 0;K_.rotation_euler[0]=-b;g=PV+V((0,math.sin(b)*KL,math.cos(b)*KL));fogas(g,b,1-ss((f-10)/18)+1.0*0)
  else:
    q=ss((f-8)/20);n=ss((f-NYOM+5)/5);r=ss((f-NYOM-26)/14);cap.location.z=z0-.013*n+.013*ss((f-NYOM-24)/4);top=cap.location.z+.017
    H.location=V((.36,-.372,top+dz))-tip+V((.05*(1-q)+.03*r,-.05*(1-q)-.02*r,.10*(1-q)+.010*(1-n)*(f<NYOM)+.05*r))
  e=ss((f-1)/(NF-1));p=V(CA[0]).lerp(V(CB[0]),e);t=V(CA[1]).lerp(V(CB[1]),e);j=lambda k:noise.noise(V((f*.09,k*7.7,2)))
  v=0 if sh=='pult' else min(1,max(0,(f-NYOM-4)/14))*.0035
  if sh=='pult' and f>=CON:v=.005*math.exp(-(f-CON)*.3)
  p+=V((j(1),j(2),j(3)))*.006+V((math.sin(f*2.9),math.sin(f*2.3+1),0))*v;p,t=W@p,W@t;c.location=p;c.rotation_mode='QUATERNION';c.rotation_quaternion=(t-p).to_track_quat('-Z','Y')
  fo=(PV+V((0,.05,KL*.95))) if sh=='pult' else V((.36,-.36,.07));c.data.dof.focus_object=None;c.data.dof.focus_distance=(W@fo-p).length
s.cycles.samples=14;s.cycles.max_bounces=4;TF.s=s
# közel lógó, életlen kábel és cső az előtérben
if sh=='start':tube([(-.12,.10,.42,.012),(.02,-.06,.44,.012),(.20,-.04,.43,.012),(.36,.12,.40,.012)],rub,P);tube([(-.12,-.75,.36,.015),(-.05,-.60,.40,.015),(-.20,-.42,.42,.015)],cop,P)
film(sh,NF,[u],ts)
