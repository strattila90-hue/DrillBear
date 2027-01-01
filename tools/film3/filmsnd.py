# A nyitófilm hangja és zenéje → out/film.wav. A zene a játék fúrási témája (data/score.js dock: akkordmenet, dallam, óra), a képhez hangolt tempóval; a zörejek a mechsnd.py eszközei.
import os,subprocess,sys
os.environ['PART']='1'
from mechsnd import *
sys.path.insert(0,'..');from cut import AT,DUR,HEG,szel
N=int(R*DUR);t=np.arange(N)/R;import mechsnd as K
fx=np.zeros((N,2));K.N=N;K.dry=fx;w=wave.open('ind.wav');m=np.frombuffer(w.readframes(-1),np.int16).reshape(-1,2)/32768
INDW=m*1.0# a kész indításhang a végén kerül bele, hogy a csendje csend maradjon
K.R=R
from hangtar import S,cut,onset,tex,flt
def smp(n,s,g=1,pan=0,r=1,a=0,b=None,lo=0,hi=0,al=True,out=.03):x=cut(n,a,b,r,lo,hi,out);put(x,s-(onset(x)/R if al else 0),g,pan)
def wind(s,e,g,lo=180,hi=900,p=.13):# valódi szél, szemcsékből összefűzve
  x=tex('wind-open',e-s,lambda q:.85 if lo<400 else 1.15,rng,L=1.4,lo=lo*.6,hi=hi*2.2);q=np.arange(len(x))/R;put(x*g*env(len(x),1.2,1.2)*(.6+.4*np.sin(2*np.pi*p*q+1)),s)
def call(at,g,L=3.4,pan=0):# a föld hívása: mély, hosszan dagadó búgás, mintha maga a kőzet szólna; nem ütés
  n=int(L*R);q=np.arange(n)/R;f=np.interp(q,[0,.5,1.1,L],[41,58,54,34])*(1+.012*np.sin(2*np.pi*4.3*q+1)+.02*lp(rng.normal(0,1,n),6)/.018*.3);p=2*np.pi*np.cumsum(f)/R
  x=sum(np.sin(k*p+k*k*.7)/k**.85 for k in range(1,17));rg=bp(rng.normal(0,1,n),60,900,1);x=x/x.std()*(1+.45*lp(rng.normal(0,1,n),28)/.04*.35)+.5*rg/rg.std()
  y=lp(x,95)+.9*bp(x,130,260)+.7*bp(x,330,560)*np.interp(q,[0,.9,1.8,L],[.1,1,.5,.1])+.35*bp(x,800,1500)*np.interp(q,[0,1,1.6,L],[0,1,.25,0]);y=np.tanh(y/y.std()*.8);put(y*np.minimum(1,(q/.75))**1.8*np.exp(-np.maximum(0,q-1.1)*1.25)*np.minimum(1,(L-q)/.3),at,.17*g,pan)
for s in(.9,3.9):
  call(AT['ful']+s,1.0);n=int(2.4*R);x=np.zeros(n);k=rng.integers(0,n,900);x[k]=rng.normal(0,1,900)*np.sin(np.pi*k/n);x=bp(fftconvolve(x,np.exp(-np.arange(60)/9))[:n],2200,8500);put(x/x.std()*np.sin(np.pi*np.arange(n)/n)**1.2,AT['ful']+s+.35,.012,.1)# a szemcsék pergése
wind(.3,AT['field']+3,.03)
def bed(n,s0_,s1_,g,rate=1,vol=lambda q:1,pan=0,fa=.4,fr=.4,L_=.9,**k):x=tex(n,s1_-s0_,(rate if callable(rate) else lambda q:rate),rng,L=L_,**k);q=np.arange(len(x))/R;v=np.interp(q,np.arange(0,s1_-s0_+.1,.05),[vol(p) for p in np.arange(0,s1_-s0_+.1,.05)]);put(x*g*v*np.minimum(1,q/fa)*np.clip((s1_-s0_-q)/fr,0,1),s0_,1,pan)
F_=AT['field'];gu=lambda q,p:.75+.25*np.sin(q*1.9+p)+.12*np.sin(q*4.3+p*2)
for pan,p in((-.5,0),(.5,1.3)):bed('wind-trees',F_,F_+9.2,.085,lambda q:.8+.25*szel(q),lambda q:(.10+.9*szel(q))*gu(q,p),pan,.8,.5,1.3);bed('wind-gale',F_+.8,F_+9.3,.060,lambda q:.7+.3*szel(q),lambda q:szel(q)**1.4*gu(q,p+.6),-pan,.5,.5,1.5)# szél a gabonában, egyre erősebben
# a tervkönyv asztala: valódi üzemcsarnok a háttérben, kalapács, üllő, hegesztés, csavarhúzó
K_=AT['konyv'];M_=AT['muszer']
for pan in(-.6,.6):bed('factory-workshop',K_-.1,M_+2.4,.036,.93+.05*pan,lambda q:1 if q<M_-K_ else max(0,1-(q-(M_-K_))/2.4)**1.5,pan,.7,.3,1.6)
def tav(n,s,g,pan=0,r=1,hi=2600,**k):smp(n,s,g,pan,r,hi=hi,**k);smp(n,s+.043,g*.4,-pan*.7,r*.99,hi=hi*.6,**k);smp(n,s+.121,g*.22,pan*.4,r*.98,hi=hi*.45,**k)# távoli: tompább, a falakról visszaverődik
for k in range(4):tav('anvil-strike',K_+.75+k*.62,.085*(1-.06*k),-.5,.70+.01*(k%2),5200);tav('hammer-nail',K_+.75+k*.62,.11,-.5,.62,1800,b=.3)
for k in range(3):tav('hammer-nail',K_+3.0+k*.31,.10,.55,.8,3200,b=.3)
for k in range(5):tav('anvil-strike',K_+5.05+k*.62,.075,-.5,.70+.01*(k%2),4800);tav('hammer-nail',K_+5.05+k*.62,.10,-.5,.62,1800,b=.3)
for a_,b_ in HEG:# az ívhegesztés sercegése a kép villanásával együtt
  n=int((b_-a_)*R);x=tex('electric-1',b_-a_,lambda q:1.15,rng,.4,3.2,.12,lo=500)[:n];g_=np.repeat([np.random.default_rng(400+i).choice((.15,.5,.8,1.05),p=(.2,.25,.3,.25)) for i in range(int(round(a_*24)),int(round(b_*24))+2)],R//24+1)[:n];x=x*(.45+.6*g_)*env(n,.02,.03);put(flt(x,0,6500),K_+a_,.030,.65);tav('hiss-3',K_+b_,.03,.65,.8,4000,al=False)
bed('grinder-angle',K_+2.7,K_+4.0,.013,lambda q:.8-.08*q,lambda q:1,-.75,.12,.35,.3,a=.3,b=1.9,hi=5200)
tav('screwdriver-screw',K_+6.0,.05,.3,1,4000,a=.9,b=2.3,al=False);smp('chain-rattle',K_+3.9,.035,-.3,.7,al=False,hi=4500)
smp('pencil-write',M_+.6,.05,0,.8,.1,2.6,al=False,lo=300,out=.4);smp('page-turn',M_+4.3,.05,.2,.8,al=False)# a toll sercegése; a legenda lapja
smp('page-turn',AT['konyv']+.02,.16,.1,.9,al=False)
call(AT['muszer']+.45,.75);n=int(2.7*R);q=np.arange(n)/R;x=bp(rng.normal(0,1,n),1200,5200);put(x/x.std()*abs(np.sin(2*np.pi*4.6*q))*np.interp(q,[0,.5,1,2.7],[.15,.5,1,.05]),AT['muszer']+.55,.03)# a hívás és a mérő tolla
n=int(4*R);x=bp(rng.normal(0,1,n),2200,6000);put(x/x.std()*env(n,.1,.1),AT['muszer'],.005)
call(AT['muszer']+4.9,.55,3.2)# a legenda képére halkan felel a mély
call(AT['varos']+.9,1.25)
for k,s in enumerate((1.35,1.95,2.55,3.15)):smp('switch-industrial',AT['varos']+s+.05,.30-.03*k,(-.4,.3,-.1,.4)[k],(.72,.66,.7,.6)[k],b=1.8,out=.6);smp('switch-heater',AT['varos']+s+.05,.14,0,.55)# városrészenként lekapcsoló főkapcsolók
wind(AT['varos'],AT['indit'],.022)
# akna: a gép moraja távolodik a csendbe, légzés a sisakban, lehulló kavics
s0=AT['akna'];n=int(16*R);q=np.arange(n)/R;x=lp(rng.normal(0,1,n),150);y=bp(rng.normal(0,1,n),300,1100);f=np.exp(-q/5.5);put((x/x.std()*.09+y/y.std()*.022)*f*np.minimum(1,q/.5)*(.8+.2*np.sin(2*np.pi*4.6*q)),s0)
for k in range(5):
  for o,g,lo in((0,.7,700),(1.35,1,420)):
    m_=int(1.05*R);x=bp(rng.normal(0,1,m_),lo,lo*3.4);put(x/x.std()*np.sin(np.pi*np.arange(m_)/m_)**1.6*.02*g*min(1,.25+k*.25),s0+1.5+k*2.9+o)
for k in range(16):smp(('break-rock','dig-1','impactMining_000','land-dirt')[k%4],s0+rng.uniform(3,15.5),rng.uniform(.015,.06),rng.uniform(-.6,.6),rng.uniform(.8,1.5),0,.5,lo=250,out=.2)
# szikla: mély tér, súrlódó pikkelyek, két ütés
s1=AT['szikla'];n=int(10*R);q=np.arange(n)/R;x=lp(rng.normal(0,1,n),75);put(x/x.std()*.05*np.minimum(1,q/3),s1);n=int(2.6*R);x=bp(rng.normal(0,1,n),110,480);g_=(rng.random(n)>.9985)*rng.normal(0,1,n);y=bp(fftconvolve(g_,np.exp(-np.arange(1500)/260))[:n],180,1800);put((x/x.std()*.07+y/y.std()*.05)*env(n,.7,1),s1+6.2)
FT=os.environ.get('FELTAR')# a feltárulás (mely.py) hangja, a későbbi jelenethez
if not FT:call(s1+8.3,1.7,4.2)
if not FT:# az ébredés: a fellobbanó fény hosszú, forró lélegzete, feszülő kristály; a végén elhal
  n=int(3.2*R);q=np.arange(n)/R;v=np.interp(q,[0,.25,.9,1.9,2.9,3.2],[0,.25,1,.8,.1,0])
  for pan in(-.6,.6):x=lp(rng.normal(0,1,n),130);y=bp(rng.normal(0,1,n),220,900);z=bp(rng.normal(0,1,n),2600,7000);put((x/x.std()*.10+y/y.std()*.045*(1+.3*np.sin(q*3+pan))+z/z.std()*.009*(rng.random(n)>.9))*v,s1+8.1,1,pan)
  for k in range(6):smp(('break-rock','dig-1')[k%2],s1+8.2+k*.17,.07+.01*k,(-.8,-.45,-.1,.2,.5,.8)[k],.42+.05*k,0,1.1,lo=90,hi=4200,out=.6)
  for k in range(3):x=tex('electric-1',.6,lambda q:.8+.1*k,rng,.25,3.2,.12,lo=700);put(x*env(len(x),.02,.3)*.022,s1+8.5+k*.5,1,(-.3,.3,.7)[k])
else:
  for k,(b_,g_) in enumerate(((1.45,.45),(3.05,.65),(4.65,.9))):call(s1+b_,g_,2.6,(-.2,.2,0)[k])# a fény minden hívásra felizzik a testén
  call(s1+8.0,1.7,4.2)
  n=int(10.5*R);q=np.arange(n)/R;v=np.interp(q,[0,2.6,5.6,8.4,10.5],[.03,.12,.75,1,0])# az izzó vas morajlása és a villámok sercegése a feltárulással együtt erősödik
  for pan in(-.55,.55):x=lp(rng.normal(0,1,n),110);y=bp(rng.normal(0,1,n),160,520);put((x/x.std()*.075+y/y.std()*.022*(1+.5*np.sin(q*2.1+pan*5)))*v,s1,1,pan)
  for k in range(7):x=tex('electric-1',.5,lambda q:.9+.06*k,rng,.25,3.2,.12,lo=700);put(x*env(len(x),.02,.25)*.035,s1+3.4+k*.78,1,(-.6,.2,.6)[k%3])
  for k in range(5):smp(('break-rock','dig-1')[k%2],s1+4.4+k*.95,.05,(-.7,.5,0)[k%3],.55+.05*k,0,.9,lo=120,hi=3000,out=.5)# egymáson csúszó kristálylapok
# ---- zene: 12 ütem a mezőtől a város végéig; a gépindítás zenéje a telepsnd.py-ban ----
mu=np.zeros((N,2));M0=AT['field'];BAR=(AT['indit']-M0)/12;ST=BAR/16;hz=lambda m:440*2**((m-69)/12)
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
lev=lambda b_:np.interp(b_,[0,3,6,9,10,12],[.45,.5,.75,.9,.8,.5])
org(M0+.4,BAR*4.6,67,.012,FL,2.5,2)# egyetlen hang a mező fölött
for b_ in range(12):
  c=PROG[b_//4%2][b_%4];s=M0+b_*BAR;g=lev(b_)
  if b_>=2:
    for m_ in c[1:]:org(s,BAR,m_,.011*g,FL if b_<12 else ((1,1),(2,.5),(4,.2)),.35 if b_<12 else .08,.5)
  if b_>=3:org(s,BAR,c[0],.028*g,((1,1),(2,.6),(3,.25)) if b_>=12 else FL,.2,.4)
  if b_>=19:org(s,BAR,c[0]-12 if c[0]>40 else c[0],.02*g,((1,1),(2,.8),(3,.5),(4,.3)),.05,.3)
  if b_>=2:
    for k in range(0,16,2 if b_<8 else 1):
      n_=c[1+ARP[b_//4%2][k]%3]+12*(ARP[b_//4%2][k]==3)+(12 if b_>=8 else 0);org(s+k*ST,ST*(.95 if b_<12 else .8),n_,.0125*g*(1.25 if k%4==0 else 1),FL if b_<12 else ((1,1),(2,.4),(4,.12)),.008,.09,.6*(-1)**k)
  if 8<=b_:
    for k in range(4):click(s+k*BAR/4,.34 if b_<16 else .45,3100,5,.4*(-1)**k)
for f_,b0,tr,g in((TUNE,4,0,.015),(TUNE,8,0,.018)):
  for b_,k,L,m_ in f_[b0//4%2]:org(M0+(b0+b_)*BAR+k*ST,L*ST*.97,m_+tr,g*lev(b0+b_),((1,1),(2,.55),(3,.2),(4,.3),(6,.1)),.04,.2)
# a fülkében elhallgat: egyetlen kitartott hang; az indítás alatt mély lüktetés; a mélyben egy távoli akkord
for m_ in(48,55,63):org(AT['akna']+5,8.5,m_,.007,FL,3,3)
for m_ in(36,43,48):org(AT['szikla']+1,7.4,m_,.014,FL,3.5,.3)
if FT:
  for j,(m_,g_) in enumerate(((24,.030),(36,.024),(43,.018),(48,.016),(55,.013),(60,.012),(64,.011),(67,.010))):org(AT['szikla']+3.0+j*.33,6.9-j*.33,m_,g_,FL,2.2,1.2)# a lény feltárul: az orgona rétegenként telik meg
hall=[]
for c in(0,1):
  q=np.arange(int(3.4*R))/R;r=np.random.default_rng(30+c);ir=lp(r.normal(0,1,len(q))*np.exp(-q*1.9),3800);ir/=np.sqrt((ir**2).sum());hall.append(mu[:,c]*1.0+.5*fftconvolve(mu[:,c],ir)[:N]+fx[:,c]+.2*fftconvolve(fx[:,c],ir)[:N])
o=np.stack(hall,1);o*=np.clip((DUR-t)/1,0,1)[:,None];o=np.tanh(o/np.percentile(abs(o),99.93)*1.05)*.84
o*=.58# a gépindítás legyen a film leghangosabb része
i=int(AT['indit']*R);n=min(len(INDW),N-i);o[i:i+n]=o[i:i+n]*np.exp(-np.arange(n)/R*2.5)[:,None]+INDW[:n]
w=wave.open('film.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes(np.int16(o*32767).tobytes());w.close()
if __name__=='__main__':
  print(round(DUR,2))
  for n in AT:
    a=int(AT[n]*R);b=int(min([v for v in AT.values() if v>AT[n]]+[DUR])*R);print(n,round(AT[n],1),round(20*np.log10(1e-6+np.sqrt((o[a:b]**2).mean())),1),end=' | ')
