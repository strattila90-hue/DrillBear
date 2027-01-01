# A gépindítás hosszú, folyamatos beállításai: python3 feszes.py <kép> [próbakocka …] → out/mech/<kép>/. A belső kép: kab.py, az ajtó: telepfilm.py k6. Vágókönyv és események: telepvag.py
from telepfilm import *
import telepfilm as TF,telepvag as TV
import numpy as np
from scipy.interpolate import PchipInterpolator as PC,CubicSpline as CS
TF.FULL.update(h1=((40,100),),h2=((20,130),(200,300)),g8=((1,216),),g10=((120,240),),g12=((150,185),),zz=((60,170),),g13=((146,162),),g14=((90,432),))
LEN=dict(TV.L)
def ut(n,K,am=.02,shake=None,fst=8,foc=None):# kamera kulcspontokkal: (kocka, hely, cél, gyújtótávolság); foc: [(kocka, távolság)]
  F=[k[0] for k in K];Y=np.array([[*k[1],*k[2],k[3]] for k in K],float);I=PC(F,Y) if len(K)>2 else (lambda f:Y[0]+(Y[1]-Y[0])*ss((f-F[0])/(F[1]-F[0])))
  X=np.array([I(min(max(f,F[0]),F[-1])) for f in range(-14,n+16)]);w=np.hanning(25);w/=w.sum();X=np.stack([np.convolve(np.pad(X[:,j],12,'edge'),w,'valid') for j in range(7)],1)[15:15+n]# simított indulás, érkezés
  c=cam((0,0,0),(1,0,0),30,fst,8);c.rotation_mode='QUATERNION';pq=None
  for f in range(1,n+1):
    x=X[f-1];p=V(x[:3])+V((nz(f,11,.05),nz(f,12,.05),nz(f,13,.05)))*am;t=V(x[3:6])+V((nz(f,14,.06),nz(f,15,.06),nz(f,16,.06)))*am*1.5
    if shake:t+=V((nz(f,17),nz(f,18),nz(f,19)))*shake(f)
    q=(t-p).to_track_quat('-Z','Y')
    if pq and q.dot(pq)<0:q.negate()
    pq=q;c.location=p;c.rotation_quaternion=q;c.data.lens=x[6];c.data.dof.focus_distance=float(np.interp(f,*zip(*foc))) if foc else (t-p).length
    for k_ in('location','rotation_quaternion'):c.keyframe_insert(k_,frame=f)
    c.data.keyframe_insert('lens',frame=f);c.data.dof.keyframe_insert('focus_distance',frame=f)
  return c
def szal(P,z=.5):m,_=mat('szal',(.12,.17,.035),.5);return tube(P,m)
def h1(t):# hajnal: szöcske a fűszálon, mögötte messze a gép; a szöcske elugrik, a kamera fölemelkedik és közeledik
  n=LEN['h1'];bas(n,hv=(1,1),spp=14,exp=.42);sky(103,5,4.5,1.15,glow=(-.22,1));korong(101.5,6.4,9);o=bpy.context.object;lamps(0,0);haze(.0008);light('AREA',(-26,-40,16),(0,0,3),16000,(1,.66,.42),14);grass(-26,30,-37,-28,5200,(.3,.95),seed=2);grass(-6,16,-64,-54,3600,(.12,.5),.5,seed=5);p=o.location.copy()
  for f in(1,n):o.location=p+V((0,0,-22+24*(f-1)/n));o.keyframe_insert('location',frame=f)
  X,Y=4.2,-65.2;A=grp(lambda:szal([(X-.20,Y+.05,0,.006),(X-.17,Y+.02,.3,.005),(X-.02,Y,.50,.0035),(X+.22,Y,.58,.0012)]));e1=under(A,(X-.2,Y+.05,0));J=jumper((X,Y,.527),.25,1.5,TV.UGR,(1.15,1.45),4.2,idle=lambda f:V((.006*math.sin(f*.1),0,.003*math.sin(f*.1))));light('AREA',(X-1.2,Y-1.0,1.3),(X,Y,.5),14,(1,.72,.46),.5)
  def u(f):e1.rotation_euler=(0,.02*math.sin(f*.1)+(-.13*math.exp(-(f-TV.UGR)/15)*math.sin((f-TV.UGR)*.6) if f>TV.UGR else 0),0)
  ut(n,[(1,(X+.16,Y-1.20,.58),(X+.10,Y+4,.72),40),(TV.UGR+8,(X+.10,Y-1.12,.60),(X+.0,Y+4,.78),40),(130,(3.4,-62.5,2.4),(2.2,-20,4.6),40),(n,(-.4,-43,3.0),(.5,0,5.1),40)],am=.02,fst=4,foc=[(1,1.2),(TV.UGR+4,1.2),(TV.UGR+44,40),(n,43)]);film('h1',n,[wind(),J,u],t)
def h2(t):# egyetlen mozdulat: elölről, alulról a fejtől föl a tetőre; ott kinyílik a páncél, és kiemelkedik a kazán
  n=LEN['h2'];k=lambda f:1-min(1,max(0,(f-114)/68));k.zar=lambda f:1-ss((f-103)/8)
  bas(n,hv=(lambda f:emel((f-186)/94) if f>186 else 1,k),spp=14,exp=.44,shake=lambda f:.012*(math.exp(-abs(f-115)/3)+math.exp(-abs(f-182)/3))+.0025*(114<f<182)+.010*math.exp(-abs(f-214)/2)+.014*math.exp(-abs(f-280)/3));sky(-75,4.8,11,1.0);lamps(0,0);light('AREA',(-7,-7,9.5),(-5,0,5.6),420,(1,.70,.45),2.5);grass(5,16,-12,-6.4,1500,(.12,.4),seed=6);w=wind()
  ut(n,[(1,(16.5,-9.6,.9),(3.0,0,2.9),30),(50,(13.2,-6.4,3.0),(2.6,0,3.7),30),(88,(6.5,-6.6,6.6),(-.8,-.2,4.9),29),(118,(-.9,-5.2,8.1),(-5.0,-.2,5.6),30),(184,(-2.2,-5.6,8.5),(-5.3,-.1,5.5),31),(226,(-7.2,-5.0,8.6),(-5.6,-.1,5.5),31),(n,(-10.0,-5.1,7.2),(-5.3,0,6.3),31)],am=.014,shake=lambda f:.002);film('h2',n,[w],t)
def g8(t):# az indítás: a tetőn kirobban a füst, a lámpák a tekeréstől elhalványulnak, majd teljes fénnyel kigyulladnak; a kamera leereszkedik elé, a fűből szöcskék és madarak menekülnek
  n=LEN['g8'];ig=TV.IG;sh=lambda f:.05*TF.ig(f);bas(n,spp=18,exp=.38,shake=sh);s=TF.s;s.cycles.volume_bounces=0;s.cycles.volume_step_rate=1.4;sky(-120,4.6,9,1.0);lamps(0,1,2500);grass(7.5,17,-15.2,-9.5,2600,(.12,.46),.5,seed=5);w=wind(.1)
  L=[l for l in bpy.data.lights if l.type=='SPOT' and l.energy==2500];E1=next(x for x in bpy.data.materials['bulb'].node_tree.nodes if x.type=='BSDF_PRINCIPLED').inputs['Emission Strength']
  for f in range(1,n+1):
    v=(.30+.10*math.sin(f*1.1)) if f<ig else min(1,.35+(f-ig)*.05);E1.default_value=30*v;E1.keyframe_insert('default_value',frame=f)
    for l in L:l.energy=2500*v;l.keyframe_insert('energy',frame=f)
  Q=[(plume(((-6.25,0,7.8),(-10.5,.8,17)),.32,2.3,1.5,(.11,.10,.095),1,2.2,.7),lambda f:0 if f<22 else min(1,(f-22)/40)*(1.2+.5*math.sin(f*.5)*math.exp(-(f-22)/40)),.13)]
  for i,(x,yy,zz) in enumerate(((-6.6,-1.9,3.0),(-1.0,-1.9,2.6))):Q.append((plume(((x,yy,zz),(x-1.4,yy-3.4,zz-.7)),.1,.9,2.0,(.95,.95,.96),i+3,3.2,1.1),(lambda f,a=26+i*18:0 if f<a else 1.5*math.exp(-(f-a)/34)*(1+.3*math.sin(f))),.16))
  Q.append((plume(((-5.7,-.3,7.2),(-6.6,-1.2,10.6)),.1,.75,1.8,(.95,.95,.96),6,3.4,1.1),lambda f:0 if f<8 else min(1.3,(f-8)/16)*(1 if f<70 else math.exp(-(f-70)/40)),.16))
  O=[bpy.data.objects[k] for k in('chim','mast','engine','pod') if k in bpy.data.objects];L0=[o.location.copy() for o in O]
  def u(f):
    for i,(o,l) in enumerate(zip(O,L0)):a=.035*TF.ig(f);o.location=l+V((nz(f,30+i,.9)*a*2,nz(f,40+i,.9)*a*.6,nz(f,50+i,.9)*a*2))
  U=[];cx,cy=12.3,-13.6
  for i,(x,y,z,yw,k,t0,v) in enumerate(((-.26,0,.50,.3,1.6,152,(.9,1.35)),(.20,.14,.44,2.9,1.45,164,(.95,1.4)),(-.46,.25,.46,2.7,1.4,174,(.8,1.5)),(.08,.55,.50,.5,1.35,158,(1.0,1.4)))):
    x+=cx;y+=cy;szal([(x-.1,y,0,.006),(x-.08,y,z*.5,.005),(x-.01,y,z-.02,.003),(x+.12,y,z+.01,.001)]);U.append(jumper((x,y,z),yw,k,t0,v,4.2,i%2))
  U+=[flap((cx-1.7,cy+3.0,.15),.35,162,(1.5,.5,.55),.75,17,0),flap((cx-.9,cy+3.6,.12),.2,169,(1.7,.3,.6),.75,18,2),flap((cx+.2,cy+3.3,.12),2.6,176,(-1.4,.4,.6),.75,16,4)]
  ut(n,[(1,(-9.8,-8.4,8.6),(-5.7,0,6.9),29),(26,(-9.2,-9.2,8.5),(-5.6,0,7.1),29),(84,(1.5,-16.5,5.0),(-2.4,0,5.6),29),(136,(11.6,-15.5,1.25),(.6,0,4.3),30),(n,(12.5,-14.75,.62),(1.6,0,3.3),31)],shake=lambda f:.02*TF.ig(f),am=.03,fst=5.6,foc=[(1,9),(84,16),(130,15.5),(152,1.6),(178,1.6),(n,15)]);film('g8',n,[w,smoke_u(Q),u]+U,t)
X10=lambda f:-1.2+(.42*((f-14)/24)**1.7/(1+.12*((f-14)/24)**.9) if f>14 else 0)
def g10(t):# a lánctalp megindul, elgördül a kamera mellett; a kamera utána fordul, és a gép előtt meglátjuk a dokkolót
  n=LEN['g10'];bas(n,pos=lambda f:(X10(f),0,0),roll=1,spp=14,exp=.42,shake=lambda f:.03+.03*math.exp(-abs(f-16)/8));sky(-95,4.6,12,1.0);lamps(0,1,2000);follow();armk()(0)
  ut(n,[(1,(6.9,-5.3,.50),(-.6,-1.3,1.15),27),(70,(7.2,-5.5,.52),(1.0,-1.3,1.2),27),(130,(7.6,-5.9,.60),(4.9,-1.4,1.5),25),(180,(7.9,-6.6,.80),(11.0,-1.0,2.6),23),(n,(8.1,-7.0,1.05),(19.0,-.2,3.6),24)],am=.014,shake=lambda f:.010,fst=5.6);film('g10',n,[],t)
def X12(f):u=min(1,(f-1)/(TV.DOKK-1));return xe-8.2*(1-u)**1.5
def g12(t):# a dokkoló karjának szemszögéből: a gép közeledik, belép a gyűrűbe, rögzül
  n=LEN['g12'];d=TV.DOKK;bas(n,pos=lambda f:(X12(f),0,0),roll=1,spp=16,exp=.15,shake=lambda f:.03+(.12*math.exp(-(f-d)/5) if f>=d else 0));sky(-150,4,9,.9);lamps(0,1,2500);follow();armk()(0);haze(.003);ut(n,[(1,(HX+8.0,3.9,7.9),(HX-8,-.5,3.2),27),(d-30,(HX+6.3,2.7,6.8),(HX-6.5,-.35,3.3),26),(n,(HX+5.8,2.1,6.3),(HX-5.6,-.3,3.3),26)],am=.03,shake=lambda f:.01+(.10*math.exp(-(f-d)/5) if f>=d else 0));film('g12',n,[],t)
def zz(t):# a páncél zárul: kémény és kazán le, tetőajtó, szeletek végig a gép mentén, zárógyűrű
  n=LEN['zz'];zk=lambda f:min(1,max(0,(f-75)/70));zk.zar=lambda f:ss((f-148)/4)
  def sh(f):return .010+.02*math.exp(-abs(f-48)/2)+.02*math.exp(-abs(f-69)/2)+.02*math.exp(-abs(f-76)/2)+(.05*math.exp(-(f-145)/3) if f>=145 else 0)+(.03*math.exp(-(f-152)/3) if f>=152 else 0)
  dokk(n,(lambda f:emel(1-min(1,max(0,(f-3)/66))),zk),.48,sh);light('AREA',(xe-7,-7,10),(xe-5.2,0,5.5),460,(1,.70,.45),2.5);ut(n,[(1,(xe-9.9,-4.6,7.7),(xe-5.3,0,6.0),31),(66,(xe-8.9,-4.4,8.2),(xe-5.5,-.1,5.6),31),(108,(xe-6.6,-4.6,7.8),(xe-5.3,-.3,5.6),31),(140,(xe-3.9,-3.9,7.0),(xe-5.05,-.7,5.62),35),(n,(xe-3.5,-3.3,6.75),(xe-5.05,-.75,5.62),37)],am=.013,shake=lambda f:.003+(.03*math.exp(-(f-145)/3) if f>=145 else 0),fst=5.6);film('zz',n,[],t)
def g13(t):# felállítás alulnézetből, szemből-oldalról: a gép a dokkoló karján billen függőlegesre
  n=LEN['g13'];bas(n,'kar',hv=(1,1),pos=lambda f:(xe,til(f),0),spp=14,exp=.42,shake=lambda f:.015+(.09*math.exp(-(f-154)/5) if f>=154 else 0));sky(-155,4,9,1.3);lamps(0,1,2500);follow();a=armk();haze(.001);grass(26,46,-20,-9,2400,(.2,.7),seed=9);w=wind();ut(n,[(1,(HX+13.5,-15.0,1.15),(HX-3.5,0,4.0),25),(n,(HX+11.5,-13.0,1.0),(HX-1.2,0,7.2),23)],am=.04,shake=lambda f:.06*math.exp(-(f-154)/5) if f>=154 else 0);film('g13',n,[w,lambda f:a(til(f))],t)
def porog(n,w):# a fej, a zúzók és a csigák forgása tetszőleges hosszan: w(f) a fej szögsebessége (rad/s)
  J=json.load(open(OUT+'mech.json'))['furo'];an=np.cumsum([w(f)/24 for f in range(n+2)]);D={'drill':1,'shred0':1.6,'shred1':1.6,'shred2':1.6,'shred3':1.6,'augL':2.2,'augR':2.2}
  for k,r in D.items():
    o=bpy.data.objects.get(k)
    if not o or k not in J['mv']:continue
    e=J['mv'][k];A_,B_=m4(e[100]),m4(e[101]);d=(A_.inverted()@B_).to_quaternion();ax=d.axis;M_=m4(e[0]);o.animation_data_clear();o.rotation_mode='QUATERNION';pq=None
    for f in range(1,n+1):
      m=M_@Mx.Rotation(an[f]*r,4,ax);l,q,sc=m.decompose()
      if pq and q.dot(pq)<0:q.negate()
      pq=q;o.location,o.rotation_quaternion,o.scale=l,q,sc;o.keyframe_insert('location',frame=f);o.keyframe_insert('rotation_quaternion',frame=f)
from furat import HAR,MELY,omega,C_
def g14(t):# 18 mp: a fej a talaj fölött felpörög, lassan leereszkedik, belemar; a kéreg táblákra törik, a rögök halommá gyűlnek
  n=LEN['g14'];C=C_;sk=lambda f:1.62*ss((f-60)/(C-60)) if f<C else 1.62+float(MELY[f]);sh=lambda f:.006+.016*min(1,f/90) if f<C else .05*(.5+.6*HAR[f])+.11*math.exp(-(f-C)/9)
  bas(n,'furo',hv=(1,1),pos=lambda f:(xe,math.radians(90),sk(f)),spp=14,exp=.28,shake=sh);s=TF.s;porog(n,omega);[setattr(o,'hide_render',True) for o in s.objects if o.name.startswith('perem')];sky(-150,4.6,10,.85);armk()(math.radians(90));light('AREA',(HX+6.5,5.2,3.4),(HX+1,0,.4),900,(1,.66,.40),1.2);light('AREA',(HX+7,-5,4),(HX+1.5,0,.3),380,(.75,.85,1),2.5)
  import talaj;T=talaj.epit(s,HX,C,n,lambda f:sk(f)-1.62,tabla=bpy.data.materials.get('sand'))
  D=[(plume(((HX,0,-.2),(HX+.6,.4,3.4)),1.9,3.6,.30,(.42,.31,.22),5,1.3,.9),lambda f:0 if f<C else min(1,(f-C)/60)*(.55+.45*HAR[f]),.03)];s.cycles.volume_step_rate=1.6
  ut(n,[(1,(HX+8.6,3.6,1.15),(HX,0,3.1),33),(95,(HX+7.9,2.9,.95),(HX,0,2.2),33),(C+30,(HX+7.3,2.0,1.05),(HX,0,1.35),33),(n,(HX+6.2,-.9,1.55),(HX,0,.80),33)],am=.018,shake=lambda f:sh(f)*.33,fst=5.6);film('g14',n,[smoke_u(D),T],t)
if __name__=='__main__':globals()[sys.argv[1]]([int(a) for a in sys.argv[2:]])
