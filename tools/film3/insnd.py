# Az új gépindítás hangja → out/ind.wav, hangfájl nélkül. A motor: hengerenkénti robbanások (rendszertelen gyújtássorrend) a kipufogó rezonanciáin átszűrve és telítve; a fordulat a vágást követi.
import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np,wave
from scipy.signal import fftconvolve,butter,sosfilt,lfilter
from invag import *
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'out'))
R=44100;D=NF/24;N=int(R*D)+1;t=np.arange(N)/R;rng=np.random.default_rng(11);bus=np.zeros((N,2));mus=np.zeros((N,2))
def bp(x,a,b,o=2):return sosfilt(butter(o,[a,b],'bandpass',fs=R,output='sos'),x)
def lp(x,f,o=2):return sosfilt(butter(o,f,fs=R,output='sos'),x)
def hp(x,f,o=2):return sosfilt(butter(o,f,'highpass',fs=R,output='sos'),x)
nz=lambda n:rng.normal(0,1,n)
def put(x,s,g=1,pan=0,b=None):
  b=bus if b is None else b;i=int(s*R)
  if i<0:x=x[-i:];pan=pan[-i:] if np.ndim(pan) else pan;i=0
  n=min(len(x),N-i)
  if n>0:p=pan[:n] if np.ndim(pan) else pan;b[i:i+n,0]+=x[:n]*g*(1-np.maximum(0,p));b[i:i+n,1]+=x[:n]*g*(1+np.minimum(0,p))
def metal(f,dec,L_=1.4,seed=0):
  r=np.random.default_rng(seed);n=int(L_*R);e=r.normal(0,1,n)*np.exp(-np.arange(n)/R*260);o=np.zeros(n)
  for k,m in enumerate((1,1.47,2.09,2.56,3.39,4.08,5.2,6.7)):w=2*np.pi*f*m*r.uniform(.985,1.015)/R;q=np.exp(-1/(R*dec/(1+k*.55)));o+=lfilter([1-q],[1,-2*q*np.cos(w),q*q],e)*.85**k
  return o/abs(o).max()
def boom(s,g=1,f=46,dec=.3,pan=0):# mély ütés: zuhanó hangmagasságú test + zajos csattanás
  n=int(1.6*R);q=np.arange(n)/R;ph=2*np.pi*np.cumsum(f*(1+2.2*np.exp(-q*32)))/R;x=np.tanh(2.2*np.sin(ph)*np.exp(-q/dec))*.75+lp(nz(n)*np.exp(-q/.05),260)*1.6;put(x*np.minimum(1,q/.0015),s,.62*g,pan);y=hp(nz(int(.12*R)),900);put(y*np.exp(-np.arange(len(y))/R*48),s,.11*g,pan)
def slam(s,g=1,f=170,pan=0,k=0):put(metal(f,.26,1.6,k),s,.55*g,pan);boom(s,.75*g,52,.16,pan)
def click(s,g=1,f=1900,k=1,pan=0):put(metal(f,.018,.12,k),s,.34*g,pan)
def rise(a,b,g,lo=300,hi=7000):# egyre feszülő zaj, a vágásnál elnyelődik
  n=int((b-a)*R);u=np.arange(n)/n;x=nz(n);o=np.zeros(n)
  for k in range(7):c=lo*(hi/lo)**(k/6);y=bp(x,c*.75,c*1.3);o+=y/y.std()*np.exp(-((u*6.5-k)/1.5)**2)
  put(o*u**2.4*np.minimum(1,(1-u)*n/R/.012),a,g)
def whoosh(c,g,pan0=-.9,pan1=.9,L_=1.1,sh=.13):# elsuhanás: a csúcsnál a legerősebb, magassága közben esik
  n=int(L_*R);q=np.arange(n)/R-L_*.5;x=nz(n);hi=bp(x,900,5200);md=bp(x,160,900);e=1/(1+(q/sh)**2);d=np.clip(.5-q/sh*.5,0,1);put((hi/hi.std()*d*.6+md/md.std())*e*np.minimum(1,(q+L_*.5)/.1)*np.minimum(1,(L_*.5-q)/.1),c-L_*.5,g,np.interp(q,[-.2,.2],[pan0,pan1]))
# ---- motor ----
IR=[]
for c in(0,1):
  n=int(.13*R);q=np.arange(n)/R;r=np.random.default_rng(50+c);x=np.zeros(n)
  for f,d,g in((58,.05,1.2),(97,.045,1),(168,.035,.8),(271,.028,.62),(430,.02,.5),(690,.014,.36),(1150,.009,.25),(2050,.006,.17)):x+=g*np.sin(2*np.pi*f*r.uniform(.98,1.02)*q)*np.exp(-q/d)
  IR.append(x+lp(r.normal(0,1,n),3500)*np.exp(-q/.007)*.8)
def engine(a,b,rpm,load,g=1,pan=0,drive=2.4,cyl=8):# rpm, load: (idő, érték) töréspontok a jelenet elejétől
  n=int((b-a)*R);q=np.arange(n)/R;w=np.interp(q,*zip(*rpm))*(1+.012*lp(nz(n),9)/.02*.25);ld=np.interp(q,*zip(*load));ph=np.cumsum(w/60*cyl/2)/R
  k=np.flatnonzero(np.diff(np.floor(ph))>0);im=np.zeros(n);G=np.array([1,.62,.95,.7,1.1,.55,.9,.78]);O=(np.array([0,.09,-.05,.04,0,.12,-.07,.03])*1.0)
  per=R/np.maximum(1,w[k]/60*cyl/2);j=np.clip(k+(O[np.arange(len(k))%8]*per).astype(int),0,n-1);im[j]+=G[np.arange(len(k))%8]*rng.uniform(.85,1.12,len(k))
  bz=fftconvolve(im,np.exp(-np.arange(int(.012*R))/R*420))[:n]*nz(n)*.35# minden robbanás zajos kifúvás is
  tn=bp(nz(n),1400,5200);tn/=tn.std();o=[]
  for c in(0,1):
    x=fftconvolve(im+bz*(.4+.8*ld),IR[c])[:n];x=np.tanh(x*drive*(.55+ld)*.62);x=x+.45*lp(x,120);x=lp(x,900,1)*(1-ld*.75)+x*ld*.95
    o.append(x+tn*.045*ld**2*np.clip(w/6000,0,1.3))
  o=np.stack(o,1)*(.35+.65*ld)[:,None]*np.minimum(1,np.minimum(q/.03,(n/R-q)/.012))[:,None];i=int(a*R);m=min(n,N-i);p=pan if np.ndim(pan) else np.full(n,pan);o[:,0]*=1-np.maximum(0,p);o[:,1]*=1+np.minimum(0,p);bus[i:i+m]+=o[:m]*g*.34
# ---- sötétség: távoli lélegzet, három elsuhanás ----
x=lp(nz(N),95);e=np.interp(t,[0,.8,at('szem'),at('ki',4),at('ki',4)+.02,N/R],[0,1,1,.6,0,0]);put(x/x.std()*e*(.75+.25*np.sin(2*np.pi*.45*t)),0,.035)
s1,s2,s3=at('suhan')+.25,at('suhan2')+.2,at('head')
def passby(c,g,p0,p1,top,bot,L_=1.6):# Doppler: közeledve magas, távolodva mély
  engine(c-L_*.55,c+L_*.45,[(0,top),(L_*.5,top*.97),(L_*.62,bot),(L_,bot*.9)],[(0,.25),(L_*.4,.7),(L_*.55,1),(L_*.7,.75),(L_,.1)],g,np.interp(np.arange(int((c+L_*.45)*R)-int((c-L_*.55)*R)+2)/R,[0,L_*.45,L_*.65,L_],[p0*.5,p0,p1,p1*.5])[:int(L_*R)],3)
for c,g,p0,p1 in((s1,.95,-.8,.8),(s2,1.1,.8,-.8)):passby(c,g,p0,p1,5600,4100);whoosh(c,.17*g,p0,p1);boom(c-.03,1.1*g,40,.4)
rise(s1-.9,s1-.12,.02);rise(s2-.7,s2-.1,.03)
engine(s3-.02,s3+10/24,[(0,3000),(.42,6800)],[(0,.8),(.4,1)],1.2);boom(s3,1.2,42,.4);put(metal(118,.5,1.8,31),s3+.02,.3)
# ---- csend, kapcsoló, lámpák ----
q0=at('ki',3);click(q0+.75,2,1500,2);click(q0+.84,1.2,2400,3)
z=at('szem')
for s,f,p in((z+7/24,190,-.3),(z+17/24,142,.15)):slam(s,1.15,f,p,int(f));n=int(.8*R);x=bp(nz(n),1800,8000);put(x/x.std()*np.exp(-np.arange(n)/R*9),s,.045,p)
n=int(2.2*R);x=bp(nz(n),96,104,1)+.6*bp(nz(n),196,204,1);put(x/x.std()*np.interp(np.arange(n)/R,[0,.03,1.6,2.2],[0,1,.7,0]),z+7/24,.03)
# önindító: hörgő tekerés, aztán beindul
g=at('gear')
for k in range(7):
  s=g-.32+k*.135;n=int(.15*R);x=bp(nz(n),140,620);put(x/x.std()*np.sin(np.pi*np.arange(n)/n)**.6,s,.075+.006*k);x=bp(nz(n),900,2600);put(x/x.std()*np.sin(np.pi*np.arange(n)/n),s,.018);boom(s,.22,60,.05)
j=at('joint');rf=at('roof');lg=at('legs');sh=at('gear',1);end=at('ki',4)
engine(g+.62,j,[(0,500),(.12,2600),(.3,1100)],[(0,.6),(.1,1),(.3,.35)],1.1);boom(g+.62,1,50,.25)
blip=lambda T_,pk,b0=1050:[(0,b0),(T_*.32,pk),(T_*.5,pk*.93),(T_*.98,b0*1.05)]
bl2=lambda T_:[(0,.5),(T_*.08,1),(T_*.4,1),(T_*.55,.25),(T_,.3)]
engine(j,rf,blip(rf-j,3900),bl2(rf-j),1);engine(rf,lg,blip(lg-rf,4800,1200),bl2(lg-rf),1.05);engine(lg,sh,blip(sh-lg,5600,1400),bl2(sh-lg),1.1)
slam(j+5/24,.8,240,-.3,2);slam(j+20/24,.9,210,.3,3);slam(rf+21/24,1.3,150,-.15,5);slam(rf+22/24,.7,205,.25,6);slam(lg+14/24,1,120,.1,8);slam(lg+26/24,1.4,105,0,9)
for s,p in((j+6/24,-.5),(j+21/24,.5),(rf+22/24,0)):n=int(.6*R);x=bp(nz(n),1800,9000);put(x/x.std()*np.exp(-np.arange(n)/R*7),s,.075,p)
for k in range(12):click(rf+.02+k*.066,.5,1250,k%3,.2)
# ütések a vágásokon; a sorozatban a motor folyamatosan pörög felfelé
for s in(g,j,rf,lg):boom(s,1.05,48,.24)
T_=end-sh;engine(sh,end,[(0,2200),(T_*.35,4600),(T_*.42,3600),(T_*.8,7600),(T_,8300)],[(0,.7),(T_*.3,1),(T_,1)],1.05)
for i in range(12,22):
  k=(i-12)/9;boom(T0[i],.85+.4*k,50+8*k,.14);put(metal((210,150,250,118,180)[i%5],.12,.6,i),T0[i],.3,(-.4,.4)[i%2])
  if L[i][2]>=6:boom(T0[i]+L[i][2]/48,.5,58,.08)
rise(sh-.3,end,.12,200,9000)
# ---- fél másodperc néma csend, egyetlen pendülés ----
i=int(end*R);click(end+.4,.5,3300,5)
# ---- kilövés ----
r=at('roham');dk=at('ki',5);boom(r,2,36,.75);boom(r+.015,1.2,58,.3);n=int(2.4*R);x=lp(nz(n),1400);put(x/x.std()*np.exp(-np.arange(n)/R*2.4),r,.2)
P=[(0,3600)];Q=dk-r;S_=[T0[k]-r for k in range(24,30)]# minden vágásnál váltás: a fordulat visszaesik, majd magasabbra megy
lo,hi=3400,6900
for k,s in enumerate(S_+[Q]):P+=[(s-.015,hi+k*210)]+([(s+.06,lo+k*430)] if s<Q else [])
engine(r,dk,P,[(0,1),(Q,1)],1.3,0,3)
engine(r,dk,[(a,b*.502) for a,b in P],[(0,.6),(Q,.8)],.75,0,3.4,6)
x=nz(int(Q*R));y=bp(x,250,2600);put(y/y.std()*np.interp(np.arange(len(y))/R,[0,.4,Q],[.4,.8,1.25]),r,.05)
for a,b,v in((r,at('oldal'),21),(at('oldal'),at('talp'),19),(at('talp'),at('far'),19),(at('far'),at('suhan',1),22),(at('spiral'),at('vege'),22),(at('vege'),dk,30)):# fénykapuk suhogása: 9 m-enként
  s=a+.12
  while s<b-.05:whoosh(s,.055,-.6,.6,.36,.045);s+=9/v
whoosh(at('oldal')-.1,.2,-.9,.9);whoosh(at('suhan',1)+.15,.24,-.9,.9,.8);passby(at('suhan',1)+.14,.8,-.8,.8,7600,5400,.9)
for k in range(24,30):boom(T0[k],1.15,46,.24);put(metal((150,118,190,133,105,90)[k-24],.3,1.2,k),T0[k],.3)
for a,b in((at('talp'),at('far')),(at('spiral'),dk)):# szikrák, köves csörgés
  for _ in range(90):s=rng.uniform(a,b);m=int(.012*R);x=bp(nz(m),1500,9500);put(x/x.std()*np.exp(-np.arange(m)/m*5),s,rng.uniform(.01,.06),rng.uniform(-.7,.7))
rise(at('spiral'),dk,.13,300,10000)
# ---- zene: saját, C-moll orgona-riff és dobok a kilövés alatt; előtte mély lüktetés ----
hz=lambda m:440*2**((m-69)/12)
def org(s,L_,m,g_,h=((1,1),(2,.7),(3,.45),(4,.3),(6,.12)),a=.006,rl=.06):
  n=int((L_+rl)*R);q=np.arange(n)/R;x=sum(b_*np.sin(2*np.pi*hz(m)*k*q+k*m) for k,b_ in h);x=np.tanh(x*1.3);put(x*np.minimum(1,q/a)*np.clip((L_+rl-q)/rl,0,1),s,g_,0,mus)
st=60/152/4;k=0
RF=[36,36,48,36,39,36,46,36,36,36,48,36,43,36,41,39]
while r+k*st<dk-.03:
  b_=k//16;s=r+k*st;tr=(0,0,-4,-1)[b_%4] if b_<4 else 0;org(s,st*.8,RF[k%16]+tr,.05+.012*min(b_,3))
  if k%8==0:boom(s,.95,50,.17)
  if k%8==4:n=int(.25*R);x=bp(nz(n),180,4200);put(x/x.std()*np.exp(-np.arange(n)/R*17),s,.13,0,mus);boom(s,.4,92,.06)
  if k%4==2 or b_>=2 and k%2:n=int(.05*R);x=hp(nz(n),6500);put(x*np.exp(-np.arange(n)/R*80),s,.035,.3*(-1)**k,mus)
  if k%16==0:
    for m in((60,63,67),(60,65,68),(59,62,67),(60,63,67,72))[b_%4]:org(s,min(16*st,dk-s)-.05,m+(12 if b_>=2 else 0),.022,a=.03)
  k+=1
s=z+.3;k=0
while s<end-.05:org(s,.09,24+12*(k%4==3),.03+.0012*k);u=(s-z)/(end-z);s+=.26-.15*u;k+=1
# ---- vége: a képpel együtt elvágva, csak a mélység zengése marad ----
bus[int(end*R):int((end+.38)*R)]*=0;mus[int(end*R):int(r*R)]*=0;mus[int(dk*R):]=0
i=int(dk*R);e=np.ones(N);bus[i:]*=0;boom(dk,2.4,32,1.0);put(metal(62,.9,1.9,77),dk+.01,.5);n=int(1.8*R);x=lp(nz(n),240);put(x/x.std()*np.exp(-np.arange(n)/R*2.2),dk,.16)
o=[]
for c in(0,1):
  q=np.arange(int(2.2*R))/R;rr=np.random.default_rng(20+c);ir=lp(rr.normal(0,1,len(q))*np.exp(-q*3.2),4200);ir/=np.sqrt((ir**2).sum());dry=bus[:,c]+mus[:,c];wet=fftconvolve(dry,ir)[:N];wet[int((end+.12)*R):int(r*R)]*=.12;o.append(dry+.2*wet)
o=np.stack(o,1);o=hp(o.T,24).T;o*=np.clip((D-t)/.7,0,1)[:,None]
# határoló: lassan elengedő szint, aztán lágy telítés
sm=lambda x,m:np.convolve(x,np.ones(m)/m,'same')
# két sávban, hogy a mély ne nyomja el a motor karcos hangját (telefonon az hallatszik)
lo=lp(o.T,115,4).T;hi=o-lo;hi=hi+1.5*bp(hi.T,650,4800,1).T+.8*hp(hi.T,5000,1).T
def lim(x,g,k=.6):x=x/np.percentile(abs(x),99.8);lv=np.sqrt(sm((x**2).mean(1),int(.09*R)))+1e-6;return x*g*np.minimum(1,(.24/lv)**k)[:,None]
o=np.tanh((lim(lo,.62)+lim(hi,1.0))*1.5)*.85
w=wave.open('ind.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes(np.int16(o*32767).tobytes());w.close()
for (x,_,n,_),s in zip(L,T0):print(x,round(s,2),round(20*np.log10(1e-6+np.sqrt((o[int(s*R):int((s+n/24)*R)]**2).mean())),1),end=' | ')
