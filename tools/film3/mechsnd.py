# A gépindítás hangja (out/mech.wav): minden zörej a kép mozgásához kötve (a jelenetek kezdete: T, az események ideje: out/mech.json).
# Hangfájl nélkül: szűrt zaj és zajjal gerjesztett fémrezonancia, alatta a játék fúrási témájának orgonája (data/score.js dock).
import os,json,numpy as np,wave
from scipy.signal import fftconvolve,butter,sosfilt,lfilter
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'out'))
R=44100;D=18.4;N=int(R*D);t=np.arange(N)/R;rng=np.random.default_rng(3);dry=np.zeros((N,2));mus=np.zeros(N)
T=dict(gear=1.2,joint=3.6,roof=6.1,legs=8.5,head=12.1);CUT=16.3;J=json.load(open('mech.json'))
def bp(x,a,b,o=2):return sosfilt(butter(o,[a,b],'bandpass',fs=R,output='sos'),x)
def lp(x,f,o=2):return sosfilt(butter(o,f,fs=R,output='sos'),x)
def put(x,at,g=1,pan=0):
  i=int(at*R);n=min(len(x),N-i)
  if n>0:dry[i:i+n,0]+=x[:n]*g*(1-max(0,pan));dry[i:i+n,1]+=x[:n]*g*(1+min(0,pan))
def metal(f,dec,L=1.4,bright=1,seed=0):# fémtest: rövid zajütés sok, egymással nem harmonikus rezonátoron
  r=np.random.default_rng(seed);n=int(L*R);e=r.normal(0,1,n)*np.exp(-np.arange(n)/R*260);o=np.zeros(n)
  for k,m in enumerate((1,1.47,2.09,2.56,3.39,4.08,5.2,6.7)):
    w=2*np.pi*f*m*r.uniform(.985,1.015)/R;q=np.exp(-1/(R*dec/(1+k*.55)));o+=lfilter([1-q],[1,-2*q*np.cos(w),q*q],e)*bright**k
  return o/abs(o).max()
def thud(f=52,dec=.16,L=.9):
  n=int(L*R);q=np.arange(n)/R;x=lp(rng.normal(0,1,n)*np.exp(-q/dec),f*2.6,2);return x/abs(x).max()
def slam(at,g=1,f=170,pan=0,s=0):put(metal(f,.22,1.5,.8,s),at,.42*g,pan);put(thud(),at,.8*g);x=rng.normal(0,1,int(.09*R))*np.exp(-np.arange(int(.09*R))/R*55);put(bp(x,900,5200),at,.35*g,pan)
def click(at,g=1,f=1900,s=1,pan=0):put(metal(f,.018,.12,.7,s),at,.3*g,pan)
def env(n,a,r):q=np.arange(n)/R;return np.minimum(1,q/a)*np.minimum(1,(n/R-q)/r)
def hyd(a,b,g=1,lo=240,hi=1500,pan=0):# hidraulika: áramló olaj zaja, szivattyú lüktetése
  n=int((b-a)*R);q=np.arange(n)/R;x=bp(rng.normal(0,1,n),lo,hi);x=x/x.std()*(1+.35*np.sin(2*np.pi*23*q));put(x*env(n,.09,.12),a,.055*g,pan);y=bp(rng.normal(0,1,n),70,150);put(y/y.std()*env(n,.1,.1),a,.032*g)
def hiss(at,L=.7,g=1,pan=0):
  n=int(L*R);q=np.arange(n)/R;x=bp(rng.normal(0,1,n),1800,9000);put(x/x.std()*np.exp(-q/(L*.3))*np.minimum(1,q/.012),at,.1*g,pan)
def beat(at,g=1):
  for o,a in((0,1),(.3,.72)):put(thud(44,.13),at+o,.95*g*a)
PART=os.environ.get('PART')=='1'# a teljes filmhez: szívverés és zene nélkül
if not PART:beat(.25,.8)
# fogaskerekek: kapcsoló, motor, fogankénti kattanás a valódi szögsebességből
a=T['gear'];click(a+.06,1.5,1500);click(a+.13,1,2300);hyd(a+.3,a+2.4,.35,110,420)
F=J['gear']['mv']['drill'];an=np.unwrap([np.arctan2(m[6],m[5]) for m in F])*1.6;an=abs(an-an[0]);step=2*np.pi/12;k=1
for i in range(1,len(an)):
  while an[i]>=k*step:
    q=(k*step-an[i-1])/max(1e-9,an[i]-an[i-1]);at=a+(i-1+q)/24;click(at,.9,rng.uniform(850,1000),k%4,(-.3,.3)[k%2]);put(thud(90,.02,.1),at,.16);k+=1
# csukló: két munkaütem, a végén felütközés és gőz
a=T['joint'];hyd(a+.25,a+1.05,1.3,200,1300,-.2);slam(a+1.05,.5,240,-.2,2);hiss(a+1.08,.6,.8,-.3);hyd(a+1.35,a+2.3,1.3,260,1700,.2);slam(a+2.3,.55,215,.2,3);hiss(a+2.32,.5,.7,.3)
# kémény süllyed: kilincsmű; a tetőszárnyak becsapódnak
a=T['roof']
for i in range(17):click(a+.25+i*.07,.55,1250,i%3,.15)
hyd(a+.2,a+1.45,.8,120,600);n=int(.5*R);q=np.arange(n)/R;x=bp(rng.normal(0,1,n),250,1400);put(x/x.std()*np.sin(np.pi*q/.5)**2,a+1.42,.05);slam(a+1.66,.45,420,.3,4);slam(a+1.92,1.05,150,-.15,5);slam(a+1.95,.6,205,.25,6);hiss(a+1.98,.8,.9)
# lánctalpak behúzása, talp, aknaajtó, retesz
a=T['legs'];hyd(a+.35,a+2.42,1.8,130,900,-.1);n=int(2*R);q=np.arange(n)/R;x=bp(rng.normal(0,1,n),95,125,1)+.5*bp(rng.normal(0,1,n),232,262,1);x/=x.std();put(x*env(n,.5,.5)*(1+.5*np.sin(2*np.pi*3.1*q)),a+.45,.05,.2)
slam(a+1.62,.45,300,.35,7);slam(a+2.08,.8,120,0,8);hyd(a+2.46,a+3.3,1,300,1600,.1);slam(a+3.33,1.25,105,0,9)
for i in range(3):click(a+3.4+i*.055,1.1,1100,i)
# fúrófej: a spirálélek elhaladása adja a morajt, a fordulattal erősödik, a vágásnál megszakad
a=T['head'];click(a+.3,1.6,900,2);slam(a+.48,.5,260,0,10)
n=int((CUT-a-.5)*R);q=np.arange(n)/R;w=np.where(q<2.6,1.86*q*q/2.6,4.836);ph=np.cumsum(w)/R*6;u=np.clip(q/2.9,0,1)
r=lp(rng.normal(0,1,n),130);r/=r.std();g2=bp(rng.normal(0,1,n),300,1500);g2/=g2.std();e2=bp(rng.normal(0,1,n),2200,6500);e2/=e2.std();am=.55+.45*np.cos(ph)
fade=np.minimum(1,(n/R-q)/.012);put((r*(.05+.2*u**1.5)*(.7+.3*am)+g2*.085*u**2*am+e2*.03*u**3*am**2)*np.minimum(1,q/.2)*fade,a+.5)
if not PART:beat(CUT+.75,1)
# tűz: lobogó moraj a kazánból (a felnyíló tetőnél erősebb), pattogó parázs, szikrazápor az ütéseknél és a felizzó fejnél
n=int((CUT-1.3)*R);q=1.3+np.arange(n)/R;x=bp(rng.normal(0,1,n),60,420,1);fl=lp(rng.normal(0,1,n),7,1);fl/=fl.std();e=np.interp(q,[1.3,2.4,6.1,6.9,7.7,8.0,8.5,12.1,13.5,CUT],[0,.5,.35,1.3,1.5,.4,.3,.2,.6,1.2]);put(x/x.std()*np.clip(.8+.35*fl,.1,2)*e*np.minimum(1,(n/R+1.3-q)/.012)*.05,1.3)
def crack(at,g,L=.012):m=int(L*R);x=bp(rng.normal(0,1,m),1500,9500);put(x/x.std()*np.exp(-np.arange(m)/m*5),at,g,rng.uniform(-.5,.5))
for k in range(60):crack(rng.uniform(1.5,8),.05*rng.uniform(.2,1)**2+.008)
for s_ in(T['joint']+1.05,T['joint']+2.3,T['roof']+1.92,T['legs']+2.08,T['legs']+3.33):
  for k in range(34):crack(s_+rng.exponential(.16),.05*rng.random()+.01,.006)
for k in range(230):
  u=rng.random()**.6;crack(T['head']+1.6+u*(CUT-T['head']-1.62),.045*u*rng.random()+.006,.007)
# orgona és óra
hz=lambda m:440*2**((m-69)/12)
def chord(c,s,b,g,h):
  global mus
  e=np.clip((t-s+.2)/1,0,1)*np.clip((b+.25-t)/.5,0,1)
  for m in c:
    for k,v in((1,1),(2,.5),(3,.16),(4,.22),(6,.07))[:h]:mus+=e*g*v*np.sin(2*np.pi*hz(m)*k*t+m*k)*(.03 if m<50 else .02)
chord([36,48],1.2,6.1,.6,2);chord([36,48,60,63],6.1,8.5,.8,3);chord([39,51,58,63,67],8.5,12.1,1,4);chord([35,47,59,62,67,71],12.1,CUT-.25,1.5,5);mus*=0 if PART else np.clip((CUT-t)/.01,0,1)
bt=60/104
for i in range(int((CUT-1.2)/bt)):click(1.2+i*bt,.3,3100,5,.4*(-1)**i)
s=dry+mus[:,None]*(.6+.9*np.clip((t-6)/8,0,1))[:,None];o=[]
for c in(0,1):
  q=np.arange(int(2.4*R))/R;r=np.random.default_rng(20+c);ir=lp(r.normal(0,1,len(q))*np.exp(-q*2.6),3600);ir/=np.sqrt((ir**2).sum());o.append(s[:,c]+.3*fftconvolve(s[:,c],ir)[:N])
o=np.stack(o,1);o*=np.clip((D-t)/.6,0,1)[:,None];pk=np.percentile(abs(o),99.95);o=np.tanh(o/pk*1.15)*.86
w=wave.open('mech_resz.wav' if PART else 'mech.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes(np.int16(o*32767).tobytes());w.close()
for i in range(0,18,1):print(i,round(20*np.log10(1e-6+np.sqrt((o[i*R:(i+1)*R]**2).mean())),1),end=' | ')
