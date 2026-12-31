# A telephelyi gépindítás hangja → out/ind.wav, hangfájl nélkül; minden zörej a kép kockájához kötve (telepfilm.py, belso.py időzítése)
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
S_=open(os.path.dirname(os.path.abspath(__file__))+'/insnd.py').read();exec(S_[:S_.index('# ---- sötétség')].replace('from invag import *','from telepvag import *'))# az eszközök: motor, fém, ütés
T=lambda k,f=0:A[k]+f/24
cl=lambda n,a,r:(lambda q:np.minimum(1,q/a)*np.minimum(1,(n/R-q)/r))(np.arange(n)/R)
def noi(a,b,lo,hi,g,fa=.4,fr=.4,pan=0,mod=None):
  n=int((b-a)*R);x=bp(nz(n),lo,hi);x=x/x.std()*cl(n,fa,fr)
  if mod is not None:x=x*mod(np.arange(n)/R)
  put(x,a,g,pan)
def hiss(s,L_,g,pan=0):n=int(L_*R);q=np.arange(n)/R;x=bp(nz(n),1500,9000);put(x/x.std()*np.exp(-q/(L_*.35))*np.minimum(1,q/.03),s,g,pan)
def step(s,g=1,pan=0):# bakancs fém fokon
  boom(s,.32*g,85,.05,pan);put(metal(330+rng.uniform(-40,40),.05,.4,int(s*24)),s+.004,.17*g,pan);n=int(.13*R);x=bp(nz(n),700,3200);put(x/x.std()*np.sin(np.pi*np.arange(n)/n)**2,s-.05,.022*g,pan)
def creak(a,b,g,f0=210,f1=330):# zsanér: akadozó súrlódás gerjeszti a fémet
  n=int((b-a)*R);u=np.arange(n)/n;ph=np.cumsum(np.interp(u,[0,.3,.6,1],[34,58,46,22])*(1+.3*lp(nz(n),7)/.02*.2))/R;im=np.zeros(n);im[np.flatnonzero(np.diff(np.floor(ph))>0)]=1
  y=np.zeros(n)
  for k,q in((1,28),(2.32,24),(3.9,18),(5.7,14)):f=f0+(f1-f0)*.5;y+=bp(im,f*k*(1-1/q),f*k*(1+1/q),1)/k**.4
  put(y/abs(y).max()*np.sin(np.pi*u)**.5,a,g,-.1)
# ---- hajnal: szellő, tücskök, madárszó ----
E1=T('trafo')
noi(0,E1+2,160,620,.012,3,2,0,lambda q:.65+.35*np.sin(2*np.pi*.11*q+1));noi(0,E1+2,600,2400,.0035,3,2,.2,lambda q:.6+.4*np.sin(2*np.pi*.17*q))
def cricket(f,rate,g,pan,a,b):# egy tücsök: 3–4 pulzusból álló ciripelés
  s=a+rng.uniform(0,.6)
  while s<b:
    for k in range(4):
      n=int(.021*R);q=np.arange(n)/R;x=np.sin(2*np.pi*f*(1-.012*q/.02)*q)*np.sin(np.pi*np.arange(n)/n);put(x,s+k*.034,g*(.6,1,1,.8)[k],pan)
    s+=rate*rng.uniform(.93,1.12)
Z=T('k8',18)# a motor indulásakor elhallgatnak
for f,r_,g,p in((4350,.62,.010,-.7),(4720,.55,.008,.6),(3980,.8,.007,.1),(5100,.7,.005,-.3)):cricket(f,r_,g,p,.5,T('k3'));cricket(f,r_,g*.45,p,T('k3'),E1);cricket(f,r_,g*.12,p,E1,Z)
cricket(4500,.5,.022,-.2,T('k2',4),T('k2',100));cricket(4900,.46,.016,.3,T('k2',2),T('k2',38))
def chirp(s,g,pan,f=3000,d=((0,1.0),(.11,1.22),(.2,.92))):
  for o,k in d:n=int(.075*R);q=np.arange(n)/n;ph=2*np.pi*np.cumsum(f*k*(1+.22*np.sin(q*np.pi*1.5)))/R;put(np.sin(ph)*np.sin(np.pi*q)**1.4,s+o,g,pan)
for s,g,p,f in((2.6,.017,-.6,2900),(5.4,.012,.5,3500),(7.1,.015,-.2,2700),(16.8,.012,.6,3200),(22.5,.010,-.5,2850),(29.6,.013,.4,3300)):chirp(s,g,p,f)
def hop(s,g=1,pan=0):# szöcske: pattanás és szárnyzizzenés
  click(s,.32*g,2600,2,pan);n=int(.42*R);q=np.arange(n)/R;x=bp(nz(n),2200,7800);put(x/x.std()*(.5+.5*np.sign(np.sin(2*np.pi*46*q)))*np.exp(-q*7)*np.minimum(1,q/.01),s,.028*g,pan)
hop(T('k2',40),1,.4);hop(T('k2',108),1.1,-.3)
for s in(T('k4',30),T('k4',88),T('k5',40)):click(s,.35,1500,int(s)%5,.2)# a naptól melegedő lemez pattanása
# ---- ajtó, lépések ----
put(metal(260,.1,.8,3),T('k6',3),.28);click(T('k6',7),1,900,2);creak(T('k6',8),T('k6',46),.13);put(metal(190,.14,.9,4),T('k6',47),.16)
import lepcso as _L
for i,f in enumerate(sorted(q[0]+_L.D_-1 for K in _L.STEP for q in K)):step(T('k6',f),1-.05*i,(-.15,.15)[i%2])# a bakancs a lepcso.py érkezéseire koppan
creak(T('k6',154),T('k6',180),.10,250,190);slam(T('k6',181),.75,128,0,12)
for k in range(5):click(T('k6',183)+k*.055,.5,760,k)
# ---- áram: késes kapcsoló, ív, mágneskapcsolók, trafózúgás ----
c=T('trafo',28);creak(T('trafo',6),T('trafo',22),.05,420,380)
n=int(.32*R);x=bp(nz(n),900,9000);put(x/x.std()*(rng.random(n)>.35)*np.interp(np.arange(n)/n,[0,.5,.9,1],[.1,.7,1,0])*(1+np.sign(np.sin(2*np.pi*100*np.arange(n)/R))),c-.30,.045)
slam(c,1.05,210,0,21);click(c,2.4,1300,3);boom(c+.01,.9,55,.16)
def hum(a,b,g,sp):# 50 Hz-es hálózati zúgás felharmonikusokkal
  n=int((b-a)*R);q=np.arange(n)/R;x=sum(np.sin(2*np.pi*50*k*q*(1+.00005*k)+k*k)*w for k,w in((1,.35),(2,1),(4,.55),(6,.38),(8,.16),(12,.1)));u=np.interp(q,*zip(*sp));put(x*u*(1+.05*lp(nz(n),5)/.01*.2),a,g)
hum(c,T('k9'),.05,[(0,0),(.05,.9),(.7,.5),(3,.42),(T('k7')-c,.35),(T('k8')-c,.38),(T('k8',20)-c,.3),(T('k9')-c-.1,0)])
for k,(o,g) in enumerate(((14,.8),(23,.65),(32,.6))):slam(c+o/24,.42*g,(300,340,280)[k],.5,30+k);click(c+o/24,1.2*g,1700,k,.5)
click(T('k7',13),1.1,1500,2,-.2);slam(T('k7',33),.8,170,.1,33);boom(T('k7',33),.5,60,.2)
n=int(2.4*R);x=bp(nz(n),2400,3100,1);put(x/x.std()*np.interp(np.arange(n)/R,[0,.02,.3,2.4],[0,1,.3,0]),T('k7',34),.010)# izzó ívlámpa
# ---- pult: fogasíves kar, gomb ----
for k in range(9):click(T('pult',30)+34/24*(.12+.76*k/8),.95,820+30*k,k,-.3);put(metal(240,.03,.2,k),T('pult',30)+34/24*(.12+.76*k/8),.07,-.3)
slam(T('pult',64),.85,185,-.3,41);n=int(1.6*R);x=bp(nz(n),180,700);put(x/x.std()*np.interp(np.arange(n)/R,[0,.1,1.6],[0,1,.2]),T('pult',66),.02)
for k in range(8):click(T('pult',66)+k*4/24,.28,2700,k,.2)
b0=T('start',28);click(b0,1.8,1100,1,.2);boom(b0,.6,75,.06);put(metal(420,.05,.3,8),b0,.2,.2)
# önindító: a gomb nyomásától a begyújtásig, egyre gyorsabban
ig=T('k8',20);s=b0+.22;k=0
while s<ig-.05:
  u=(s-b0)/(ig-b0);d=.30-.15*u;n=int(d*1.05*R);x=bp(nz(n),110,520+280*u);put(x/x.std()*np.sin(np.pi*np.arange(n)/n)**.6,s,.05+.055*u);x=bp(nz(n),800,2400);put(x/x.std()*np.sin(np.pi*np.arange(n)/n),s,.012+.012*u);boom(s+d*.5,.25+.25*u,56,.06);s+=d;k+=1
for f in(4,11):boom(T('k8',f),.8,60,.1);hiss(T('k8',f),.35,.03)# félrerobbanások
# ---- motor: lassú, nehéz járás ----
end=D;m=lambda k,f=0:T(k,f)-ig
RP=[(0,300),(.16,1500),(.5,1050),(1.6,540),(m('k9'),520),(m('k10'),520),(m('k10',12),700),(m('k10',40),860),(m('k11'),820),(m('k11',140),620),(m('k11',170),470),(m('k12',90),560),(m('k12',100),470),(m('k13',12),470),(m('k13',24),760),(m('k13',150),800),(m('k14'),560),(m('k14',30),900),(m('k14',64),1300),(m('k14',70),980),(m('k14',130),1240),(end-ig,1320)]
LD=[(0,.9),(.2,1),(.9,.5),(2,.38),(m('k9'),.36),(m('k10',12),.45),(m('k10',30),.85),(m('k11'),.7),(m('k11',165),.3),(m('k12',92),.45),(m('k13'),.3),(m('k13',24),.62),(m('k14'),.4),(m('k14',60),.75),(m('k14',68),1),(end-ig,1)]
VO=[(0,1),(m('k9')-.02,.9),(m('k9'),.5),(m('k10')-.02,.55),(m('k10'),1),(m('k11')-.02,1),(m('k11'),.62),(m('k12')-.02,.6),(m('k12'),.95),(m('k13')-.02,.9),(m('k13'),.6),(m('k14')-.02,.65),(m('k14'),1),(end-ig,1.1)]# közelség képenként
b1=bus.copy();bus[:]=0;engine(ig,end,RP,LD,1.0,0,2.7);engine(ig,end,[(a,b*.497) for a,b in RP],LD,.8,0,3,6);bus*=np.interp(t-ig,*zip(*VO))[:,None];bus+=b1
boom(ig,1.7,40,.5);boom(ig+.12,.9,52,.25)
for f,p in((8,-.5),(26,-.4),(44,.4)):hiss(T('k8',f),1.7,.055,p)
g_=(rng.random(int(5.6*R))>.9986)*1.0;x=fftconvolve(g_,metal(620,.03,.12,9))[:len(g_)];put(x*np.exp(-np.arange(len(x))/R*.55),ig+.05,.30,.15)# remegő lemezek, csavarok
for f,p in((24,-.2),(30,.2),(36,.4),(46,-.4),(55,0)):hop(T('k9',f),.8,p)
for f,p,q in((34,-.5,.7),(41,-.1,.6),(48,.5,-.6)):# szárnycsapások
  for k in range(12):n=int(.05*R);x=bp(nz(n),260,1700);put(x/x.std()*np.sin(np.pi*np.arange(n)/n),T('k9',f)+k*.074,.05*np.exp(-k*.13),p+(q-p)*k/12)
chirp(T('k9',38),.02,.2,3400,((0,1),(.07,1.1),(.14,1.2),(.21,1.05)))
# ---- lánctalp: a megtett útból, szemenként ----
def links(k0,n,x,g,pan=0):
  pt=.36;q=np.array([x(f) for f in range(1,n+1)]);j=int(q[0]/pt)+1
  for i in range(1,n):
    while q[i]>=j*pt:
      s=T(k0)+(i-1+(j*pt-q[i-1])/max(1e-6,q[i]-q[i-1]))/24;put(metal((205,238,190,222)[j%4]*rng.uniform(.97,1.03),.07,.5,j%7),s,.24*g*rng.uniform(.7,1.1),pan+(-.25,.25)[j%2]);boom(s,.20*g,70,.05,pan);n_=int(.12*R);z=bp(nz(n_),500,3800);put(z/z.std()*np.exp(-np.arange(n_)/R*30),s,.022*g,pan);j+=1
X10=lambda f:.42*max(0,(f-14)/24)**1.7/(1+.12*max(0,(f-14)/24)**.9);X11=lambda f:9-9*(1-min(1,(f-1)/168))**1.55;X12=lambda f:3.6-3.6*(1-min(1,(f-1)/92))**1.5
slam(T('k10',14),.9,120,-.1,51);hiss(T('k10',10),.8,.05,.3);links('k10',168,X10,1.25);links('k11',192,X11,.6);links('k12',120,X12,.9)
noi(T('k10',14),T('k11',165),60,260,.05,.6,1.2)
hiss(T('k11',166),.9,.05,.2);creak(T('k11',140),T('k11',168),.05,300,240)
slam(T('k12',93),1.35,98,0,61);slam(T('k12',101),.6,240,.35,62);slam(T('k12',104),.6,225,-.35,63);boom(T('k12',93),1.3,42,.3);hiss(T('k12',106),.8,.05)
# ---- hidraulika ----
a,b=T('k13',12),T('k13',154);n=int((b-a)*R);q=np.arange(n)/R
x=bp(nz(n),240,1500);put(x/x.std()*(1+.35*np.sin(2*np.pi*23*q))*cl(n,.4,.3),a,.05);y=sum(np.sin(2*np.pi*k*np.cumsum(np.interp(q,[0,1,q[-1]-.4,q[-1]],[118,172,190,120]))/R)/k for k in(1,2,3,5));put(lp(y,900)*cl(n,.4,.3),a,.022,.2)
creak(a+1.2,a+3.2,.07,120,90);creak(a+3.8,a+5.2,.05,150,130);slam(b,1.3,92,0,71);boom(b,1.2,40,.35);hiss(b+.05,1.2,.07,-.2)
# ---- fúrófej: felpörgés, talaj ----
a,c=T('k14'),T('k14',66);w=lambda q:np.interp(q,[0,2.75,3.2,8],[.6,15,10,16])# rad/s
n=int((end-a)*R);q=np.arange(n)/R;ph=np.cumsum(w(q))/R
x=bp(nz(n),200,900);put(x/x.std()*(.55+.45*np.sin(ph*6))*np.interp(q,[0,2.7,3,8],[.05,.7,.4,.5]),a,.06)
y=np.sin(ph*28)+.5*np.sin(ph*56+1)+.3*np.sin(ph*84);put(lp(y,2200)*np.interp(q,[0,2.7,3.1,8],[0,1,.4,.5]),a,.016)# fogaskerekek hangja a fordulattal emelkedik
boom(c,2.1,34,.7);boom(c+.03,1.2,55,.3);n=int((end-c)*R);q=np.arange(n)/R
x=lp(nz(n),420);y=bp(nz(n),420,2600);k=np.convolve((rng.random(n)>.9990)*rng.uniform(.3,1,n),np.exp(-np.arange(900)/210))[:n]*nz(n);md=.7+.3*np.sin(np.cumsum(w(q+2.75))/R*6)
put((x/x.std()*.10+y/y.std()*.035*md+k/k.std()*.05)*np.interp(q,[0,.06,1,q[-1]],[0,1,.8,1]),c)
for _ in range(80):click(rng.uniform(c+.1,end),rng.uniform(.15,.6),rng.uniform(900,2600),int(rng.integers(6)),rng.uniform(-.7,.7))
# ---- zene: a játék fúrási témája orgonán; halkan a napkeltéig, a kapcsolásoknál csend, a motorral tér vissza ----
hz=lambda m:440*2**((m-69)/12);PROG=[[36,60,63,67],[36,60,63,68],[39,58,63,67],[35,59,62,67],[41,60,65,68],[36,60,63,67],[37,61,65,68],[31,59,62,67]];ARP=[0,1,2,1,3,1,2,1,0,1,2,1,3,2,1,2]
FL=((1,1),(2,.22),(3,.06));PR=((1,1),(2,.55),(3,.2),(4,.3),(6,.1));BG=((1,1),(2,.7),(3,.4),(4,.28),(6,.1))
TUNE=[[0,0,12,67],[0,12,4,65],[1,0,16,63],[2,0,8,70],[2,8,8,67],[3,0,12,62],[3,12,4,59],[4,0,8,68],[4,8,8,72],[5,0,12,67],[5,12,4,63],[6,0,8,65],[6,8,8,68],[7,0,16,67]]
def org(at,L_,m_,g,st=FL,a=.03,r=.18,pan=0):
  n=int((L_+r)*R);q=np.arange(n)/R;v=.0012*np.sin(2*np.pi*5.1*q+m_);x=sum(b_*np.sin(2*np.pi*hz(m_)*k*q+k*m_+v*k*20) for k,b_ in st if hz(m_)*k<9000);put(x*np.minimum(1,q/a)*np.clip((L_+r-q)/r,0,1),at,g,pan,mus)
def bars(s0,n,B,lv,arp,bass,tune):
  for b in range(n):
    c_=PROG[b%8];s=s0+b*B;g=lv(b)
    for m_ in c_[1:]:org(s,B,m_,.011*g,FL if g<.75 else PR,.35 if g<.75 else .1,.5)
    if b>=bass:org(s,B,c_[0],.028*g,FL if g<.75 else BG,.2,.4)
    if g>1.0:org(s,B,c_[0]-12 if c_[0]>40 else c_[0],.022*g,((1,1),(2,.8),(3,.5),(4,.3)),.05,.3)
    if b>=arp:
      for k in range(0,16,2 if g<.75 else 1):org(s+k*B/16,B/16*.9,c_[1+ARP[k]%3]+12*(ARP[k]==3)+(12 if g>.75 else 0),.0115*g*(1.25 if k%4==0 else 1),FL if g<.9 else PR,.008,.09,.5*(-1)**k)
    for o in range(tune,n,8):
      for b_,k,L_,m_ in TUNE:
        if b_+o==b:org(s+k*B/16,L_*B/16*.97,m_+(12 if o>tune else 0),.021*g,PR,.04,.2)
B1=(T('k6')-1.0)/14;bars(.6,14,B1,lambda b:np.interp(b,[0,4,10,13],[.28,.42,.62,.4]),4,3,99);org(.6+14*B1,3.2,60,.004,FL,.3,3)
Z0=T('k8',20);B2=(end-Z0)/20;bars(Z0,20,B2,lambda b:np.interp(b,[0,3,6,12,16,19],[.62,.72,.95,1.05,1.3,1.6]),1,0,4)
for b in range(6,20):
  for k in range(4 if b>=16 else 2):boom(Z0+(b+k/(4 if b>=16 else 2))*B2,.35+.03*(b-6),50,.12)
# ---- keverés ----
o=[]
for c_ in(0,1):
  q=np.arange(int(2.6*R))/R;rr=np.random.default_rng(20+c_);ir=lp(rr.normal(0,1,len(q))*np.exp(-q*3),4000);ir/=np.sqrt((ir**2).sum());o.append(bus[:,c_]+.12*fftconvolve(bus[:,c_],ir)[:N]+mus[:,c_]*1.15+.45*fftconvolve(mus[:,c_],ir)[:N])
o=np.stack(o,1);o=hp(o.T,26).T
hi=o-lp(o.T,120,4).T;o=o+.7*bp(hi.T,650,4800,1).T# telefonon is hallatszódjon
o=o/np.percentile(abs(o),99.7);lv=np.sqrt(np.convolve((o**2).mean(1),np.ones(int(.12*R))/int(.12*R),'same'))+1e-6;o=o*np.minimum(1,(.22/lv)**.5)[:,None]*np.minimum(2.6,(.10/np.maximum(lv,.012))**.35*1.0+.0)[:,None].clip(1)
o=np.tanh(o*1.35)*.86;o*=np.clip((D-t)/.8,0,1)[:,None]*np.minimum(1,t/1.2)[:,None]
w=wave.open('ind.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes(np.int16(o*32767).tobytes());w.close()
for n,k in L:print(n,round(A[n],1),round(20*np.log10(1e-6+np.sqrt((o[int(A[n]*R):int((A[n]+k/24)*R)]**2).mean())),1),end=' | ')
