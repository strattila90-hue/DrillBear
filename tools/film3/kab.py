# A fülke egyetlen, vágás nélküli beállítása: python3 kab.py [próbakocka …] → out/mech/kab/. Ugyanaz a jobb kéz rámarkol a főkapcsolóra, megfeszül, átrántja; fölébrednek a műszerek;
# elengedi, átnyúl az indítógombhoz, egy pillanatig habozik, aztán a hüvelykujjával lenyomja. A díszlet a kabin.py-ból, a kéz modellje a belso.py-ból; az események: telepvag.py
import os,sys,math
TS_=[int(q) for q in sys.argv[1:]];_K=open(os.path.dirname(os.path.abspath(__file__))+'/kabin.py').read();sys.argv=['kabin','pult']
exec(_K[:_K.index('# ---- kéz\n')].replace("ts=[int(q) for q in sys.argv[2:]];",''))
from telepvag import CON,NYOM,L as _L
from mathutils import Quaternion as Qn
N_=dict(_L)['kab'];mj=lambda u:(u:=min(1,max(0,u)))**3*(10-15*u+6*u*u)# emberi mozdulat: sima gyorsulás és lassulás
FESZ,RANT=60,71# megfeszül rajta; kirántja
# ---- a kéz: ujjanként hajló kesztyű, külön mozgó alkar
CX,CZ=.079,-.0365;FG,TG=grip(.0215,CX,CZ)
FO=[(.07,.30,.38,.25),(.02,.28,.40,.25),(-.04,.32,.44,.28),(-.11,.38,.50,.32)];TO=[(.014,.034,-.008,.0155),(.046,.062,-.012,.0140),(.076,.074,-.020,.0125),(.100,.078,-.026,.0115)]# nyitott
FP=[(.02,1.45,1.70,1.05),(.0,1.5,1.72,1.05),(-.02,1.5,1.72,1.05),(-.04,1.5,1.70,1.05)];TP=[(.014,.034,-.008,.0160),(.052,.058,-.014,.0148),(.092,.067,-.016,.0130),(.121,.0635,-.017,.0118)]# ököl, kinyújtott hüvelykujj
CA_={}
def halo(k):# k: ujjanként (0 nyitott … 1 fog), hüvelyk, ököl 0…1
  k=tuple(round(x*20)/20 for x in k)
  if k not in CA_:
    F=[];mx=lambda a,b,u:tuple(x+(y-x)*u for x,y in zip(a,b))
    for i in range(4):F.append(mx(mx(FO[i],FG[i],k[i]),FP[i],k[5]))
    T=[mx(mx(a,b,k[4]),c,k[5]) for a,b,c in zip(TO,TG,TP)];tmp=E((0,0,0));o=hand(tmp,F,T);CA_[k]=o.data
    for q in list(tmp.children):bpy.data.objects.remove(q)
    bpy.data.objects.remove(tmp)
  return CA_[k]
H=E((0,0,0));H.parent=P;KZ=hand(H,FG,TG);AK=E((0,0,0));AK.parent=P
for o in list(H.children):
  if o!=KZ and o.data.materials and o.data.materials[0]==cuf:o.parent=AK# a kabátujj az alkarral mozog
tube([(-.40,0,-.053,.075),(-.70,0,-.10,.090),(-1.15,0,-.17,.11)],cuf,AK)
H.rotation_mode=AK.rotation_mode='QUATERNION';CSUK=V((-.055,0,-.002))# a csukló helye a kézben
# ---- fény
Lp=light('POINT',(0,0,0),None,3,(1,.60,.28),.02);Lp.parent=P;Lp.location=(LX,LY-.03,.36)
def lt(p,t,e,c,z):l=light('AREA',(0,0,0),None,e,c,z);l.parent=P;l.location=p;l.rotation_mode='QUATERNION';l.rotation_quaternion=(V(t)-V(p)).to_track_quat('-Z','Y');return l
BT=V((.36,-.36,.05));Lh=lt((-.05,-.75,.75),(KX,KY+.05,.25),1.7,(1,.74,.48),.12);Lg=lt((.80,-.55,.55),BT,0,(1,.7,.42),.12);Lk=lt((-.15,.18,.95),(KX,KY,.2),4,(1,.68,.38),.25);Lb=lt((.7,-.2,.8),(-.2,-.2,.1),2.2,(.35,.55,1),.4);Lr=lt((-.75,-.75,.5),(KX,KY+.1,.3),1.6,(1,.25,.10),.2)
ib=next(x for x in ivory.node_tree.nodes if x.type=='BSDF_PRINCIPLED');ib.inputs['Emission Color'].default_value=(1,.62,.26,1)
W=Mx.Rotation(math.radians(62),4,'X');cam(W@V((.13,-.66,.88)),W@V((-.42,-.21,.20)),23,3.5,.6);c=s.camera;nd=needles(CON);la=lamps_(CON+4,1.1);K_=piv(KAR,PV)
# ---- a kar útja: előfeszül, beszorul, kiszakad, végigszalad a fogakon, ütközik és visszarugózik
def kar_(f):
  if f<RANT:return .80-.030*mj((f-FESZ)/7)-.006*math.sin(f*1.9)*(f>FESZ+4)
  u=min(1,(f-RANT)/(CON-RANT));b=.770-.970*(u**1.7*(1-.35*u)/.65)-.010*math.sin(u*9*2*math.pi)*(1-u)**.5*(0<u<1)
  return b if f<=CON else -.20+.045*math.exp(-(f-CON)*.34)*math.sin((f-CON)*1.25)+.018*mj((f-CON-6)/16)
def fogasz(f):# a kéz állása a karon: a csukló késik a kar mögött
  b=kar_(f);bl=kar_(f-4);g=PV+V((0,math.sin(b)*KL,math.cos(b)*KL));e=.95-.45*(bl-.8)-.16*mj((f-FESZ)/8)*(1-mj((f-CON)/12));return g,keret((.10,math.sin(e),-math.cos(e)),(-1,.10+.03*math.sin(f*.13),0))
MP=keret((-.30,.36,-.88),(-.05,.92,.36));TIP=V((.121,.0635,-.017));DZ=.0118
def gomb(f):return -.013*mj((f-NYOM+3)/4)+.013*mj((f-NYOM-30)/5)
def nyomas(f):# a kéz helye a gombnál: fölé ér, habozik, lenyomja, rajta marad, elengedi
  t=V((.36,-.372,z0+.017));hab=.030-.006*mj((f-176)/12)+.010*mj((f-188)/9);l=hab*(1-mj((f-NYOM+6)/6))+gomb(f)+.05*mj((f-NYOM-32)/14);return t+V((.004*math.sin(f*.21),.003*math.sin(f*.17+1),l+DZ))-MP@TIP
T0,T1=124,172# az átnyúlás
def kez(f):
  g,M=fogasz(f);loc=V(g)-M@V((CX,0,CZ));le=1-mj((f-8)/26)+.10*math.sin(math.pi*min(1,max(0,(f-8)/26)))**2;loc=loc+M@V((-.17*le,.02*le,.095*le))+V((0,-.10*le,0))
  # elengedés: az ujjak kinyílnak, a kéz fölemelkedik a markolatról, ívben megy át
  q=M.to_quaternion();w=mj((f-T0)/(T1-T0));wq=mj((f-T0-5)/(T1-T0-14))
  if w>0:
    a=loc+M@V((-.035*mj((f-T0)/12),0,.055*mj((f-T0)/12)));b=nyomas(f);loc=a.lerp(b,w)+V((0,-.03,.10))*math.sin(math.pi*w);qp=MP.to_quaternion()
    if q.dot(qp)<0:qp.negate()
    q=q.slerp(qp,wq)
  j=lambda k,v=.13:noise.noise(V((f*v,k*5.3,8)));te=1+1.8*max(0,mj((f-FESZ)/5)-mj((f-CON)/5))+.8*(178<f<NYOM);loc=loc+V((j(1),j(2),j(3)))*.0018*te;q=Qn((1,j(4)*.012*te,j(5)*.012*te,j(6)*.012*te)).normalized()@q;return loc,q
def ujjak(f):
  def zar(i):return mj((f-30-i*2.2)/10)-.16*math.sin(math.pi*min(1,max(0,(f-47-i)/9)))+0# rámarkol, egyet igazít a fogásán
  ny=lambda i:mj((f-T0+9-i*1.6)/10);ok=mj((f-T0-16)/24);return [max(0,zar(i)*(1-ny(i))) for i in(1,0,2,3)]+[max(0,zar(3)*(1-ny(0))),ok]
def konyok(f):# a könyök megelőzi a kezet; húzáskor a váll felé jön
  def a(f):
    g,_=fogasz(f);b=kar_(min(f+3,CON+20));e=.95-.45*(b-.8);return V(g)+V((-.02,-.34*math.sin(e)-.07*mj((f-FESZ)/10)*(1-.5*mj((f-CON)/14)),.30*math.cos(e)+.10))
  return a(f).lerp(V((.36+.13,-.372-.20,.05+.36)),mj((f-T0+6)/(T1-T0)))
def aram(f):t=f-CON;return 0 if t<0 else (.55,.15,.8,.35,.95,.7)[int(t)] if t<6 else 1+.02*math.sin(t*.8)-(.42*(.6+.4*math.sin(f*1.3)) if NYOM+3<f else 0)# az indítómotor lehúzza a feszültséget
KP=[(1,(.15,-.68,.90),(-.42,-.20,.20),23),(60,(.08,-.65,.85),(-.44,-.24,.22),24),(CON,(.03,-.62,.80),(-.44,-.28,.22),24),(122,(.03,-.60,.80),(-.36,-.22,.17),23),(174,(.00,-.34,.72),(.31,-.33,.06),25),(NYOM,(.03,-.29,.64),(.345,-.348,.055),27),(N_,(.06,-.27,.60),(.35,-.348,.055),27)]
from scipy.interpolate import PchipInterpolator as PC
import numpy as np
I_=PC([k[0] for k in KP],[[*k[1],*k[2],k[3]] for k in KP]);XC=I_(np.clip(np.arange(-20,N_+21),1,N_));w_=np.hanning(21);w_/=w_.sum();XC=np.stack([np.convolve(np.pad(XC[:,i],10,'edge'),w_,'valid') for i in range(7)],1)
def u(f):
  nd(f);la(f);a=aram(f);ib.inputs['Emission Strength'].default_value=.03+.62*a;izb.inputs['Emission Strength'].default_value=5+16*a;Lp.data.energy=1.1+3.2*a;Lk.data.energy=(2.6+3.0*a)*(1-.5*mj((f-120)/50));Lb.data.energy=1.2+1.6*a;Lr.data.energy=.5+1.3*a;at=mj((f-118)/50);Lh.data.energy=1.7*(1-at);Lg.data.energy=1.5*at
  LK.rotation_euler[2]=-(0 if f<CON else ((f-CON)**2*.006 if f<CON+45 else 12.15+(f-CON-45)*.55));SW.rotation_euler[2]=-f*.10;SO.hide_render=False
  rz=max(0,min(1,(f-NYOM-5)/12))
  for k,e in enumerate(FU):e.rotation_euler=(.05*math.sin(f*.11+k),0,(.05+.03*k)*math.sin(f*(.17+.03*k)+k*2)*(.35+.9*rz))
  K_.rotation_euler[0]=-kar_(f);cap.location.z=z0+gomb(f)
  loc,q=kez(f);H.location=loc;H.rotation_quaternion=q;KZ.data=halo(ujjak(f));M=q.to_matrix();cs=loc+M@CSUK;el=konyok(f)+((loc-(lambda g,m:V(g)-m@V((CX,0,CZ)))(*fogasz(f)))*.92 if f<42 else V((0,0,0)));x=(cs-el).normalized();z=M@V((0,0,1));z=(z-x*z.dot(x)).normalized();R=Mx((x,z.cross(x),z)).transposed();AK.rotation_quaternion=R.to_quaternion();AK.location=cs-R@CSUK
  x=XC[f+19];p,t=V(x[:3]),V(x[3:6]);j=lambda k:noise.noise(V((f*.09,k*7.7,2)));v=.0035*rz+(.006*math.exp(-(f-CON)*.3) if f>=CON else 0)
  p+=V((j(1),j(2),j(3)))*.006+V((math.sin(f*2.9),math.sin(f*2.3+1),0))*v;p,t=W@p,W@t;c.location=p;c.rotation_mode='QUATERNION';c.rotation_quaternion=(t-p).to_track_quat('-Z','Y');c.data.lens=x[6]
  fo=(PV+V((0,.05,KL*.95))).lerp(BT+V((0,0,.02)),mj((f-122)/50));c.data.dof.focus_object=None;c.data.dof.focus_distance=(W@fo-p).length
s.cycles.samples=14;s.cycles.max_bounces=4;TF.s=s;TF.FULL['kab']=((64,104),(120,176),(200,N_))
film('kab',N_,[u],TS_)
