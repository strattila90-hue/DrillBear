# A nyitófilm hangja és zenéje → out/film.wav. A zene a játék fúrási témája (data/score.js dock: akkordmenet, dallam, óra), a képhez hangolt tempóval; a zörejek a mechsnd.py eszközei.
import os,subprocess,sys
os.environ['PART']='1'
from mechsnd import *
sys.path.insert(0,'..');from cut import AT,DUR
N=int(R*DUR);t=np.arange(N)/R;import mechsnd as K
fx=np.zeros((N,2));K.N=N;K.dry=fx;w=wave.open('mech_resz.wav');m=np.frombuffer(w.readframes(-1),np.int16).reshape(-1,2)/32768
i0=int((AT['gear']-T['gear'])*R);a=int(1.1*R);b=min(len(m),N-i0);fx[i0+a:i0+b]+=m[a:b]*1.1
K.R=R
def wind(s,e,g,lo=180,hi=900,p=.13):
  n=int((e-s)*R);q=np.arange(n)/R;x=bp(rng.normal(0,1,n),lo,hi,1);put(x/x.std()*g*env(n,1.2,1.2)*(.6+.4*np.sin(2*np.pi*p*q+1)),s)
BT=[(1.0,1),(1.3,.7),(2.9,1),(3.2,.7),(4.8,1),(5.1,.7)]
def hb(at,g):put(thud(44,.13),at,.95*g);put(thud(95,.05,.3),at,.3*g)# a mélyebb ütéshez felhang is, hogy telefonon is hallatsszon
for s,g in BT:hb(AT['ful']+s,g*1.05);x=bp(rng.normal(0,1,int(.3*R)),2500,8000);x*=np.exp(-np.arange(len(x))/R*22);put(x/x.std(),AT['ful']+s+.02,.012*g)
wind(.3,AT['field']+10.5,.035);wind(AT['field'],AT['field']+11,.03,500,2600,.21)
# papír: lapozó zörej, tépés szemcsékből
A0=AT['lap'];nt=int(1.15*R);q=np.arange(nt)/R;gr=np.zeros(nt);ix=(rng.random(420)**.8*nt).astype(int);gr[ix]=rng.normal(0,1,420);x=bp(fftconvolve(gr,np.exp(-np.arange(400)/60))[:nt]+.03*rng.normal(0,1,nt),1400,9000);put(x/abs(x).max()*np.minimum(1,q/.03)*np.exp(-q*1.1),A0+4.2,.3)
x=bp(rng.normal(0,1,int(.5*R)),1500,7000);x*=np.sin(np.pi*np.arange(len(x))/len(x))**2;put(x/x.std(),AT['konyv']+.05,.014)
for k in range(3):# a mérő tolla
  for o,g in((.256,1),(.64,.7)):
    s=AT['muszer']+k*1.6+o
    if s<AT['hangar']:hb(s,.55*g);x=bp(rng.normal(0,1,int(.13*R)),1200,5200);put(x/x.std()*env(len(x),.01,.06),s-.04,.03*g)
n=int(3.6*R);x=bp(rng.normal(0,1,n),2200,6000);put(x/x.std()*env(n,.1,.1),AT['muszer'],.005)
wind(AT['hangar'],AT['varos'],.03,70,300)
for s in(1.2,2.8,4.4):hb(AT['varos']+s,1);hb(AT['varos']+s+.3,.7)
for s in(1.2,1.5,2.8,3.1):click(AT['varos']+s+.05,.8,700,3)
wind(AT['varos'],AT['dawn']+10,.022)
for k in range(12):click(AT['fulke']+k*.5,.55,2600,5,.2*(-1)**k)
slam(AT['fulke']+.1,.35,330,0,11)
# akna: a gép moraja távolodik a csendbe, légzés a sisakban, lehulló kavics
s0=AT['akna'];n=int(16*R);q=np.arange(n)/R;x=lp(rng.normal(0,1,n),150);y=bp(rng.normal(0,1,n),300,1100);f=np.exp(-q/5.5);put((x/x.std()*.09+y/y.std()*.022)*f*np.minimum(1,q/.5)*(.8+.2*np.sin(2*np.pi*4.6*q)),s0)
for k in range(5):
  for o,g,lo in((0,.7,700),(1.35,1,420)):
    m_=int(1.05*R);x=bp(rng.normal(0,1,m_),lo,lo*3.4);put(x/x.std()*np.sin(np.pi*np.arange(m_)/m_)**1.6*.02*g*min(1,.25+k*.25),s0+1.5+k*2.9+o)
for k in range(16):click(s0+rng.uniform(3,15.5),rng.uniform(.1,.35),rng.uniform(1300,2900),int(k%5),rng.uniform(-.6,.6))
# szikla: mély tér, súrlódó pikkelyek, két ütés
s1=AT['szikla'];n=int(10*R);q=np.arange(n)/R;x=lp(rng.normal(0,1,n),75);put(x/x.std()*.05*np.minimum(1,q/3),s1);n=int(2.6*R);x=bp(rng.normal(0,1,n),110,480);g_=(rng.random(n)>.9985)*rng.normal(0,1,n);y=bp(fftconvolve(g_,np.exp(-np.arange(1500)/260))[:n],180,1800);put((x/x.std()*.07+y/y.std()*.05)*env(n,.7,1),s1+6.2)
for s,g in((8.75,1.5),(9.04,1.1)):hb(s1+s,g);x=lp(rng.normal(0,1,int(1.6*R)),60);x*=np.exp(-np.arange(len(x))/R*3);put(x/x.std(),s1+s,.13*g)
hb(AT['ki3']+.95,.8);hb(AT['ki3']+1.25,.55)
# ---- zene: 24 ütem a mezőtől a hajnal végéig ----
mu=np.zeros((N,2));M0=AT['field'];BAR=(AT['fulke']-M0)/24;ST=BAR/16;hz=lambda m:440*2**((m-69)/12)
PROG=[[[36,60,63,67],[36,60,63,68],[39,58,63,67],[35,59,62,67]],[[41,60,65,68],[36,60,63,67],[37,61,65,68],[31,59,62,67]]]
ARP=[[0,1,2,1,3,1,2,1,0,1,2,1,3,2,1,2],[0,2,1,3,2,1,3,2,0,2,1,3,2,3,1,2]]
TUNE=[[[0,0,12,67],[0,12,4,65],[1,0,16,63],[2,0,8,70],[2,8,8,67],[3,0,12,62],[3,12,4,59]],[[0,0,8,68],[0,8,8,72],[1,0,12,67],[1,12,4,63],[2,0,8,65],[2,8,8,68],[3,0,16,67]]]
TOP=[[[0,0,16,79],[1,0,12,80],[1,12,4,79],[2,0,8,82],[2,8,8,79],[3,0,16,83]],[[0,0,8,80],[0,8,8,84],[1,0,16,79],[2,0,12,85],[2,12,4,84],[3,0,16,86]]]
def org(at,L,m,g,stop=((1,1),(2,.5),(3,.18),(4,.24),(6,.08),(8,.06)),a=.03,r=.18,pan=0):
  n=int((L+r)*R);i=int(at*R);n=min(n,N-i)
  if n<=0:return
  q=np.arange(n)/R;x=np.zeros(n);v=.0012*np.sin(2*np.pi*5.1*q+m)
  for k,b_ in stop:
    if hz(m)*k<9000:x+=b_*np.sin(2*np.pi*hz(m)*k*q+k*m+v*k*20)
  x*=np.minimum(1,q/a)*np.clip((L+r-q)/r,0,1)*g;mu[i:i+n,0]+=x*(1-.5*max(0,pan));mu[i:i+n,1]+=x*(1+.5*min(0,pan))
FL=((1,1),(2,.22),(3,.06))
lev=lambda b_:np.interp(b_,[0,5,8,12,16,19,22,24],[.45,.5,.62,.8,.9,1.25,1.5,1.35])
org(M0+.4,BAR*4.6,67,.012,FL,2.5,2)# egyetlen hang a mező fölött
for b_ in range(24):
  c=PROG[b_//4%2][b_%4];s=M0+b_*BAR;g=lev(b_)
  if b_>=2:
    for m_ in c[1:]:org(s,BAR,m_,.011*g,FL if b_<12 else ((1,1),(2,.5),(4,.2)),.35 if b_<12 else .08,.5)
  if b_>=5:org(s,BAR,c[0],.028*g,((1,1),(2,.6),(3,.25)) if b_>=12 else FL,.2,.4)
  if b_>=19:org(s,BAR,c[0]-12 if c[0]>40 else c[0],.02*g,((1,1),(2,.8),(3,.5),(4,.3)),.05,.3)
  if b_>=5:
    for k in range(0,16,2 if b_<8 else 1):
      n_=c[1+ARP[b_//4%2][k]%3]+12*(ARP[b_//4%2][k]==3)+(12 if b_>=8 else 0);org(s+k*ST,ST*(.95 if b_<12 else .8),n_,.0125*g*(1.25 if k%4==0 else 1),FL if b_<12 else ((1,1),(2,.4),(4,.12)),.008,.09,.6*(-1)**k)
  if 8<=b_:
    for k in range(4):click(s+k*BAR/4,.34 if b_<16 else .45,3100,5,.4*(-1)**k)
for f_,b0,tr,g in((TUNE,12,0,.018),(TUNE,16,0,.022),(TUNE,20,12,.024),(TOP,20,0,.013)):
  for b_,k,L,m_ in f_[b0//4%2]:org(M0+(b0+b_)*BAR+k*ST,L*ST*.97,m_+tr,g*lev(b0+b_),((1,1),(2,.55),(3,.2),(4,.3),(6,.1)),.04,.2)
# a fülkében elhallgat: egyetlen kitartott hang; az indítás alatt mély lüktetés; a mélyben egy távoli akkord
org(AT['fulke']-.02,5.4,72,.012,FL,.05,2)
g0=AT['gear'];
for k in range(int((AT['ki1']-g0)/(2*ST))):
  s=g0+k*2*ST;u=(s-g0)/15.1;org(s,ST*1.5,36+(3 if u>.45 else 0)+(-4 if u>.72 else 0),.02+.045*u,((1,1),(2,.8),(3,.4),(4,.25)),.006,.05)
for m_,o in((60,0),(63,.45),(67,.62),(71,.8)):org(g0+15.1*o,15.1*(1-o),m_,.012+.012*o,((1,1),(2,.5),(4,.25)),.8,.02)
for m_ in(48,55,63):org(AT['akna']+5,8.5,m_,.007,FL,3,3)
for m_ in(36,43,48):org(AT['szikla']+1,7.4,m_,.014,FL,3.5,.3)
i=int(AT['ki1']*R);mu[i:i+int(.9*R)]*=0
hall=[]
for c in(0,1):
  q=np.arange(int(3.4*R))/R;r=np.random.default_rng(30+c);ir=lp(r.normal(0,1,len(q))*np.exp(-q*1.9),3800);ir/=np.sqrt((ir**2).sum());hall.append(mu[:,c]*1.0+.5*fftconvolve(mu[:,c],ir)[:N]+fx[:,c]+.2*fftconvolve(fx[:,c],ir)[:N])
o=np.stack(hall,1);o*=np.clip((DUR-t)/1,0,1)[:,None];o=np.tanh(o/np.percentile(abs(o),99.93)*1.05)*.84
w=wave.open('film.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes(np.int16(o*32767).tobytes());w.close()
if __name__=='__main__':
  print(round(DUR,2))
  for n in AT:
    a=int(AT[n]*R);b=int(min([v for v in AT.values() if v>AT[n]]+[DUR])*R);print(n,round(AT[n],1),round(20*np.log10(1e-6+np.sqrt((o[a:b]**2).mean())),1),end=' | ')
