# A telephelyi gépindítás hangja → out/ind.wav, valódi, CC0-s felvételekből (hang/, hangtar.py) és számolt mély hangokból; minden zörej a kép kockájához kötve (telepfilm.py, belso.py időzítése)
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
S_=open(os.path.dirname(os.path.abspath(__file__))+'/insnd.py').read();exec(S_[:S_.index('# ---- sötétség')].replace('from invag import *','from telepvag import *'))# az eszközök: motor, fém, ütés
import lepcso as _L
T=lambda k,f=0:A[k]+f/24
cl=lambda n,a,r:(lambda q:np.minimum(1,q/a)*np.minimum(1,(n/R-q)/r))(np.arange(n)/R)
def noi(a,b,lo,hi,g,fa=.4,fr=.4,pan=0,mod=None):
  n=int((b-a)*R);x=bp(nz(n),lo,hi);x=x/x.std()*cl(n,fa,fr)
  if mod is not None:x=x*mod(np.arange(n)/R)
  put(x,a,g,pan)
def hiss(s,L_,g,pan=0):n=int(L_*R);q=np.arange(n)/R;x=bp(nz(n),1500,9000);put(x/x.std()*np.exp(-q/(L_*.35))*np.minimum(1,q/.03),s,g,pan)
from hangtar import S,cut,onset,tex,flt
def smp(n,s,g=1,pan=0,r=1,a=0,b=None,lo=0,hi=0,al=True,out=.03):# egy felvétel, a leütése az s időpontban
  x=cut(n,a,b,r*rng.uniform(.985,1.015),lo,hi,out);put(x,s-(onset(x)/R if al else 0),g,pan)
def bed(n,s,e,g,rate=lambda q:1,vol=lambda q:1,pan=0,fa=.2,fr=.3,L_=.34,**k):# folyamatos zörej felvételből
  x=tex(n,e-s,rate,rng,L=L_,**k);q=np.arange(len(x))/R;put(x*np.vectorize(vol)(q[::441]).repeat(441)[:len(x)]*cl(len(x),fa,fr),s,g,pan)
_BB={}
def boom(s,g=1,f=46,dec=.3,pan=0):# mély ütés: lelassított, valódi fém- és földütés, alatta csak halk, alig csúszó test
  k=(round(f/8),round(dec,2))
  if k not in _BB:
    r=np.clip(f/130,.26,.62);a=cut('impact-metal',0,2.2,r,28,230,.5);b=cut('land-dirt',0,None,r*1.1,30,420,.2);n=max(len(a),len(b),int(.9*R));q=np.arange(n)/R;x=np.zeros(n);x[:len(a)]+=a*np.exp(-q[:len(a)]/(dec*1.6+.08));i=max(0,onset(b)-onset(a));y=b[i:];x[:len(y)]+=.8*y
    x+=.45*np.sin(2*np.pi*np.cumsum(f*(1+.35*np.exp(-q*45)))/R)*np.exp(-q/(dec*.8+.02))*np.minimum(1,q/.004);_BB[k]=x/abs(x).max()
  put(_BB[k],s,.95*g*rng.uniform(.9,1.1),pan)
IN=[]# belső terek: (kezdet, vég)
STP=((0,.12),(.085,.44))
def step(s,g=1,pan=0,k=0):# bakancs a vaslépcsőn: valódi léptek, a lépcső testének kongásával
  smp('step-metal',s,.34*g,pan,(.80,.86,.77,.9)[k%4]);smp('clang-2',s,.035*g,pan,(.62,.70,.58,.66)[k%4],hi=1500);boom(s,.10*g,78,.05,pan);smp('cloth-rustle',s-.16,.035*g,pan,1.1,al=False,b=.45)
# ---- hajnal: szellő, tücskök, madárszó ----
E1=T('pult');Z=T('k8',18)
bed('wind-open',0,E1+2,.014,lambda q:.85,lambda q:.7+.3*np.sin(2*np.pi*.09*q+1),0,3,2,1.4);bed('wind-open',0,E1+2,.008,lambda q:1.15,lambda q:1,.5,3,2,1.1,lo=500)
bed('night-crickets',.3,E1,.012,lambda q:1,lambda q:1 if q<T('k3') else .5,-.4,2,1,2.2,lo=1800);bed('night-crickets',.8,Z,.007,lambda q:.93,lambda q:1 if q<T('k3') else(.45 if q<E1 else .12),.6,2,.3,2.0,lo=1800)
for s,g,p,r in((2.4,.045,-.6,.95),(6.9,.030,.6,1.06),(16.4,.030,.5,.9),(22.6,.024,-.6,1.02),(29.4,.026,.4,.95)):smp('chirp-robin',s,g,p,r,al=False,lo=900)
def hop(s,g=1,pan=0):# szöcske: pattanás a szálon, szárnyzizzenés
  smp('tick-metal',s,.05*g,pan,1.5,lo=1500);n=int(.42*R);q=np.arange(n)/R;x=bp(nz(n),2200,7800);put(x/x.std()*(.5+.5*np.sign(np.sin(2*np.pi*46*q)))*np.exp(-q*7)*np.minimum(1,q/.01),s,.022*g,pan)
hop(T('k2',40),1,.4);hop(T('k2',108),1.1,-.3)
for s,r in((T('k4',30),.8),(T('k4',88),.65),(T('k5',40),.72)):smp('lever-2',s,.05,.2,r)# a naptól melegedő lemez pattanása
# ---- ajtó: retesz, nyikorgás, léptek, csapódás ----
import ajto as _J
K6=lambda f:T('k6',f)
_ze=lambda a,b,g,pan,r:bed('ratchet-wrench',K6(a),K6(b),g,lambda q:r+.12*np.sin(np.pi*min(1,q/((b-a)/24))),lambda q:1,pan,.06,.06,.12,a=.35,b=1.35)# kilincsmű a kerék alatt
def retesz(f,g,pan=0,r=1):# vastag acélrúd a fészekben: száraz fém kattanás, mély test, a szekrény kongása
  smp('lock-latch',K6(f),.46*g,pan,.58*r);smp('gate-metal',K6(f),.17*g,pan,.72*r,b=.7,lo=250);smp('lever-1',K6(f)+.035,.16*g,pan,.60*r);smp('clang-3',K6(f)+.004,.05*g,pan,.55*r,hi=2600);boom(K6(f),.24*g,64,.07,pan)
def szivas(f,L_,g,pan=0,be=False):# vákuum: a résen besüvítő levegő; be: a szivattyú leszívja a zsilipet
  e=(lambda q:min(1,q/.05)*np.exp(-q/(L_*.32))) if not be else (lambda q:np.sin(np.pi*min(1,q/L_)**.7)**1.2)
  for p_,k in((-.35,1),(.35,.93)):
    bed('hiss-1',K6(f),K6(f)+L_,g*.60,lambda q:(k*(1.15-.45*q/L_) if not be else k*(.75+.55*q/L_)),e,pan+p_,.02,.15,.25,lo=700)
    bed('vacuum-cleaner',K6(f),K6(f)+L_,g*.42,lambda q:(k*(1.05-.55*q/L_) if not be else k*(.55+.5*q/L_)),e,pan+p_,.03,.2,.4,lo=160,hi=5200)
def nyik(a,b,g,pan,r,n=1.4):# zsanér: ritkuló, egyenetlen nyikorgás a két csapon
  for k,(p_,x) in enumerate(((0,1),(.12,.84))):bed('door-creak',K6(a)+.05*k,K6(b),g*(1-.3*k),lambda q:r*x*(1+.18*np.sin(q*2.3+k)),lambda q:(.35+.65*abs(np.sin(q*2.9+k*1.7)))*np.sin(np.pi*min(1,q/((b-a)/24)))**.5,pan+p_,.1,.25,.5,hi=4800)
# nyílik: kerék, három rúd ki a fészekből, a tömítés elenged, a nehéz lap elindul
_a,_b=_J.KEREK;_ze(_a,_b,.055,-.1,.72);smp('chain-rattle',K6(_a),.03,-.1,.6,al=False,b=.9);smp('toggle-latch',K6(_a-3),.16,-.1,.7)
for q,g in((.42,.55),(.60,.7),(.86,1)):retesz(_a+(_b-_a)*q,g,-.15+.2*q,1+.05*q)
smp('car_trunk-slam',K6(_J.RES),.10,0,.62,hi=900);boom(K6(_J.RES),.36,48,.12);szivas(_J.RES,1.7,.115)
nyik(_J.NYIL[0]+2,_J.NYIL[1],.075,-.35,.62);smp('gate-metal',K6(_J.NYIL[1]-2),.10,-.45,.62,.5);boom(K6(_J.NYIL[1]-2),.16,58,.12,-.4)
for i,f in enumerate(sorted(q[0]+_L.D_-1 for K in _L.STEP for q in K)):step(K6(f+_J.LAB),1-.05*i,(-.15,.15)[i%2],i)# a bakancs a lepcso.py érkezéseire koppan
# ---- a páncél: hidromotor, végtelen lánc, egymásba akadó szeletek, zárógyűrű; k(q): a zárás 0…1 a kezdettől q mp-re (telepfilm.py n1, z2, z3)
def pancel(a,b,k,g,be):
  L_=b-a;q_=np.arange(int(L_*240))/240;S_=np.array([k(q) for q in q_]);S_=S_*S_*(3-2*S_);sp=abs(np.gradient(S_)*240);sp/=sp.max()+1e-9;v=lambda q:np.interp(q,q_,sp)
  bed('garage_door-open',a,b,.050*g,lambda q:.42+.34*v(q),lambda q:.15+.85*v(q),-.1,.12,.25,.5,a=.5,b=6.8);bed('generator-1',a-.15,b+.1,.020*g,lambda q:.55+.35*v(max(0,q-.15)),lambda q:.4+.6*v(max(0,q-.15)),.25,.2,.3,.4,a=.2,b=4.4)
  bed('subway-arrive',a,b,.045*g,lambda q:.5+.3*v(q),lambda q:v(q)**.8,.1,.1,.2,.5,a=1,b=7,hi=3800);bed('chain-rattle',a,b,.040*g,lambda q:.55+.25*v(q),lambda q:v(q),-.35,.1,.2,.4,hi=5200)
  bed('door-creak',a+.3,b-.2,.016*g,lambda q:.34+.06*np.sin(q*2),lambda q:v(q)*abs(np.sin(q*1.7)),.3,.2,.3,.5)
  for N_,p,h in((4,-.35,1),(4,.35,.85),(3,.6,.5)):# a peremek egymásba akadnak
    for j in range(1,N_):
      s=a+q_[np.argmin(abs(S_-j/N_))]+rng.uniform(-.012,.012);smp('gate-metal',s,.17*g*h,p,(.62,.70,.56)[j-1],.5,1.3,out=.4);smp('impact-metal',s,.13*g*h,p,(.8,.9,.72)[j-1],b=1.2,out=.5,hi=3000);boom(s,.20*g*h,62,.07,p)
def kapocs(s,g):# a négy rézkapocs sorban becsapódik (vagy kiugrik)
  for i,(d_,p) in enumerate(((0,-.4),(.045,.3),(.10,-.15),(.16,.45))):smp('lock-latch',s+d_,.40*g,p,(.60,.66,.56,.63)[i]);smp('switch-industrial',s+d_,.26*g,p,(.70,.78,.66,.74)[i],b=1.0,out=.4)
  boom(s,.30*g,60,.08)
smp('hiss-1',T('n1',3),.10,-.2,.75,al=False);kapocs(T('n1',9),.9);pancel(T('n1',18),T('n1',87),lambda q:1-min(1,q*24/68),1,0)
s=T('n1',86);smp('car_trunk-slam',s,.30,-.3,.5);smp('impact-metal',s,.26,.3,.55,b=1.8,out=.7);boom(s,.6,46,.2);smp('hiss-4',s+.08,.12,.2,.7,al=False)
# tetőajtók, utána az ollós emelő (telepfilm.py emel()): n2 5–33 ajtó, 33–99 emelés; z1 3–49 süllyedés, 49–69 ajtó
def emelo(a,b,r,g,p=-.1):bed('garage_door-open',a,b,.046*g,lambda q:r*(1+.10*q/(b-a)),lambda q:1,p,.18,.2,.5,a=.5,b=6.8);bed('generator-1',a-.1,b+.05,.021*g,lambda q:r*1.1,lambda q:1,.2,.2,.25,.4,a=.2,b=4.4);bed('hiss-1',a+.1,b,.010*g,lambda q:.7,lambda q:1,.4,.3,.3,.3,lo=900)
def ajtok(a,b,be):
  smp('lever-1',a,.26,-.2,.5);smp('lock-latch',a,.26,.1,.62);bed('door-creak',a+.05,b,.060,lambda q:.46+.10*np.sin(q*2.1),lambda q:.3+.7*abs(np.sin(q*2.6)),-.2,.08,.15,.5,hi=4500);bed('generator-1',a,b,.016,lambda q:.7,lambda q:1,.2,.1,.15,.4,a=.2,b=4.4)
  for d_,p,g in((0,-.3,1),(.07,.3,.8)):smp('car_trunk-slam',b+d_,(.44 if be else .26)*g,p,.52);smp('gate-metal',b+d_,(.26 if be else .18)*g,p,.60,.5,1.8,out=.6);boom(b+d_,(.55 if be else .3)*g,54,.13,p)
ajtok(T('n2',5),T('n2',33),0);a,b=T('n2',35),T('n2',99);emelo(a,b,.62,.9)
for f,p,q in((48,-.3,.62),(64,.3,.7),(80,0,.58)):smp('ratchet-wrench',T('n2',f),.10,p,q,.35,.9);smp('lever-2',T('n2',f),.10,p,q)
smp('impact-metal',b,.36,-.1,.56,b=1.8,out=.7);smp('lock-latch',b+.02,.36,-.1,.6);boom(b,.5,50,.15);smp('hiss-2',b+.1,.15,-.2,.65,al=False)
smp('hiss-4',T('z1',2),.26,-.2,.62,al=False);emelo(T('z1',3),T('z1',49),.80,1.15);s=T('z1',49);smp('car_trunk-slam',s,.26,-.1,.55);boom(s,.35,52,.12);ajtok(T('z1',51),T('z1',69),1)
pancel(T('z2',3),T('z3',29),lambda q:min(1,q*24/70),1.7,1)
s=T('z3',29);smp('impact-metal',s,.62,0,.52,b=2.6,out=1.0);smp('car_trunk-slam',s,.55,-.1,.46);smp('gate-metal',s,.40,.2,.5,.5,2.2,out=.8);smp('clang-3',s,.12,.1,.5,hi=1800);boom(s,1.0,44,.3);kapocs(T('z3',34),1.5);smp('hiss-1',T('z3',38),.24,-.2,.55,al=False)
# ---- áram: késes kapcsoló, ív, mágneskapcsolók, trafózúgás ----
c=T('pult',70);IN+=[(T('pult'),T('k7')),(T('start'),T('k8'))]
# ---- a fülke élete: szellőző, csepegő gőz, reccsenő lemez, koccanó kulcs, ketyegő műszerek
for a_,b_,g_ in((T('pult'),T('k7'),1),(T('start'),T('k8'),1.25)):
  bed('grinder-angle',a_,b_,.007*g_,(lambda q:.10 if a_+q<c else min(.30,.10+.12*(a_+q-c))) if g_==1 else (lambda q:.30),lambda q:.7+.3*np.sin(q*13),-.6,.15,.1,.4,a=.3,b=1.9,hi=1600)
  bed('generator-1',a_,b_,.010*g_,lambda q:.42,lambda q:1,.2,.15,.1,.5,a=.3,b=4,hi=420);bed('hiss-1',a_,b_,.0055,lambda q:.8,lambda q:max(0,np.sin(q*1.4+.6))**3,.55,.1,.1,.3,lo=1800)
  for k in range(int((b_-a_)*3.1)):smp('tick-metal',a_+.2+k/3.1+rng.uniform(0,.12),rng.uniform(.010,.024),rng.uniform(-.8,.8),rng.uniform(.8,1.5),lo=900)
for s_,g_,p_,r_ in((T('pult',14),.05,-.6,.62),(T('pult',112),.045,.6,.55),(T('start',14),.05,.5,.6)):smp('lever-2',s_,g_,p_,r_)
for s_ in(T('pult',20),T('pult',88),T('start',58)):smp('chain-rattle',s_,.022,.4,1.25,al=False,b=.7,lo=700)
x=cut('electric-1',.4,1.1,.95,250,out=.12);x*=np.repeat(rng.random(len(x)//700+1)>.38,700)[:len(x)]*np.interp(np.arange(len(x))/len(x),[0,.12,.45,1],[.3,1,.5,0]);put(x,c-.27,.26)
smp('switch-heater',c,.70,0,.52);smp('switch-industrial',c,.75,0,.70);smp('clang-1',c+.004,.12,0,.62,hi=2600);boom(c+.01,.6,52,.14)
bed('fridge-hum',c,T('k9'),.026,lambda q:1,lambda q:np.interp(q,[0,.05,.7,3,T('k7')-c,T('start')-c,T('k8',20)-c,T('k9')-c],[0,1,.6,.5,.28,.55,.3,0]),0,.02,.3,1.2,lo=75)
def hum(a,b,g,sp):# 50 Hz-es hálózati zúgás felharmonikusokkal
  n=int((b-a)*R);q=np.arange(n)/R;x=sum(np.sin(2*np.pi*50*k*q*(1+.00005*k)+k*k)*w for k,w in((1,.35),(2,1),(4,.55),(6,.38),(8,.16),(12,.1)));u=np.interp(q,*zip(*sp));put(x*u*(1+.05*lp(nz(n),5)/.01*.2),a,g)
hum(c,T('k9'),.018,[(0,0),(.05,.9),(.7,.5),(3,.42),(T('k7')-c,.3),(T('k8')-c,.35),(T('k8',20)-c,.3),(T('k9')-c-.1,0)])
for k,(o,g) in enumerate(((14,.8),(23,.65),(32,.6))):smp('switch-industrial',c+o/24,.55*g,.5,(.95,1.06,.88)[k],b=1.2,out=.5);smp('switch-heater',c+o/24,.30*g,.5,(.8,.9,.75)[k])# mágneskapcsolók egymás után behúznak
smp('switch-wall',T('k7',13),.42,-.2,.62,.18);smp('switch-industrial',T('k7',33),.62,.1,.66,b=2);smp('switch-heater',T('k7',33),.35,.1,.6);boom(T('k7',33),.3,58,.15)
x=cut('electric-1',1.0,2.6,1.2,1800,out=1.0);put(x*np.exp(-np.arange(len(x))/R*2.2),T('k7',34),.05,.1)# az izzó ívlámpák sercegése
# ---- pult: a kar fogról fogra, átkattan; billenőkapcsolók; ENGINE START ----
smp('hands-rub',T('pult',27),.07,-.3,.85,1.6,1.95,al=False);smp('cloth-rustle',T('pult',6),.08,-.3,.85,al=False);smp('cloth-rustle',T('pult',38),.09,-.3,.8,al=False)
x=S('ratchet-wrench');RT=[]# a racsni külön fogai
i=int(.38*R)
while i<len(x)-3000 and len(RT)<14:
  if abs(x[i])>.35:RT.append(i);i+=int(.016*R)
  i+=1
for k in range(9):
  e_=(k+.6)/9.4;u_=np.linspace(0,1,400);s=T('pult',36)+34/24*np.interp(e_,(u_*u_*(3-2*u_))**1.35,u_)# a kar szögéhez kötött fogak
  i=RT[k%len(RT)];y=flt(np.interp(np.arange(int(.075*R))*.5,np.arange(2000),x[max(0,i-60):max(0,i-60)+2000]),120);put(y/abs(y).max()*np.exp(-np.arange(len(y))/R*28),s,.20+.02*k,-.3);smp(('lever-1','lever-2')[k%2],s,.20+.015*k,-.3,(.5,.56,.47)[k%3])
s=c;smp('gate-metal',s,.36,-.3,.95,.5,2.2,out=.7);smp('switch-industrial',s,.60,-.3,.60,b=1.6,out=.6);smp('lever-1',s,.5,-.3,.42);boom(s,.35,60,.09,-.3)
for k in range(8):smp(('switch-panel','toggle-rocker_on','switch-lamp','toggle-latch')[k%4],c+.16+k*3/24,(.13,.13,.11,.11)[k%4],.2+.05*(k%3),(.82,.75,.86,.8)[k%4],*((0,None) if k%4!=2 else(0,.2)))# sorra felkapcsolt körök
bed('garage_door-open',c+.1,T('k7'),.012,lambda q:.6,lambda q:min(1,q/.4),0,.2,.4,.6,hi=1200)# szivattyú felfut a fal mögött
b0=T('start',40);smp('cloth-rustle',b0-.42,.06,.2,1,al=False);smp('hands-rub',b0-.13,.05,.2,1.2,.6,.72,al=False)
smp('switch-push',b0,.75,.2,.55,b=.13);smp('switch-industrial',b0,.55,.2,.82,b=1.0,out=.4);smp('lever-1',b0+.012,.42,.2,.62);boom(b0,.35,82,.05,.2);smp('switch-push',b0+1.0,.30,.2,.62,.14)# lenyomás: rugó, érintkező, burkolat; visszaengedés
smp('switch-industrial',b0+.10,.38,-.2,.9,b=.9,out=.4)# az önindító behúzó mágnese
# önindító: valódi dízel tekerése lelassítva, egyre gyorsabban
ig=T('k8',20);n=int((ig-b0-.1)*R);q=np.arange(n)/R;u=q/q[-1];pr=np.cumsum(2.9+3.4*u)/R;y=tex('car_engine-start',n/R,lambda s:.52+.26*s*R/n,rng,.18,.80,.22)[:n];pul=.22+1.0*np.abs(np.sin(np.pi*pr))**1.6;put(y*pul*np.minimum(1,q/.05)*(.55+.45*u)*np.clip((q[-1]-q)/.05,0,1),b0+.14,.085)
y=tex('generator-1',n/R,lambda s:.30+.30*s*R/n,rng,.3,4,.3,lo=200)[:n];put(y*(.3+.7*pul)*np.minimum(1,q/.1)*u,b0+.14,.022)
for k in np.flatnonzero(np.diff(np.floor(pr))>0):boom(b0+.14+k/R,.22+.22*k/n,54,.06)
for f in(4,11):boom(T('k8',f),.7,58,.1);smp('hiss-3',T('k8',f),.10,0,.6,out=.3,al=False);smp('break-rock',T('k8',f),.16,0,.6,b=.4,hi=900)# félrerobbanások
# ---- motor: lassú, nehéz járás ----
end=D;m=lambda k,f=0:T(k,f)-ig
RP=[(0,300),(.16,1500),(.5,1050),(1.6,540),(m('k9'),520),(m('k10'),520),(m('k10',12),700),(m('k10',40),860),(m('k11'),820),(m('k11',140),620),(m('k11',170),470),(m('k12',90),560),(m('k12',100),470),(m('z1'),470),(m('z1',10),620),(m('z3',28),640),(m('z3',36),490),(m('k13',12),470),(m('k13',24),760),(m('k13',150),800),(m('k14'),560),(m('k14',30),900),(m('k14',64),1300),(m('k14',70),980),(m('k14',130),1240),(end-ig,1320)]
LD=[(0,.9),(.2,1),(.9,.5),(2,.38),(m('k9'),.36),(m('k10',12),.45),(m('k10',30),.85),(m('k11'),.7),(m('k11',165),.3),(m('k12',92),.45),(m('k13'),.3),(m('k13',24),.62),(m('k14'),.4),(m('k14',60),.75),(m('k14',68),1),(end-ig,1)]
VO=[(0,1),(m('k9')-.02,.9),(m('k9'),.5),(m('k10')-.02,.55),(m('k10'),1),(m('k11')-.02,1),(m('k11'),.62),(m('k12')-.02,.6),(m('k12'),.95),(m('z1')-.02,.9),(m('z1'),.6),(m('z2')-.02,.6),(m('z2'),.42),(m('k13')-.02,.42),(m('k13'),.6),(m('k14')-.02,.65),(m('k14'),1),(end-ig,1.1)]# közelség képenként
# valódi felvételek (traktor, nagy dízel, generátor, gőzmozdony), a fordulat szerint változó sebességgel; a hengerek üteme lüktetteti őket
n=int((end-ig)*R);q=np.arange(n)/R;w_=np.interp(q,*zip(*RP));ld=np.interp(q,*zip(*LD));vo=np.interp(q,*zip(*VO));ra=lambda b_,p:(lambda s:b_*(np.interp(s,*zip(*RP))/540)**p)
ph=np.cumsum(w_*(1+.02*lp(nz(n),7)/.018*.25)/60*2.0)/R;fr=ph%1;kk=np.floor(ph).astype(int);G=np.random.default_rng(5).uniform(.65,1.15,kk[-1]+2);pul=G[kk]*np.minimum(1,fr/.05)*np.exp(-fr*2.6)
pul=np.convolve(pul,np.ones(160)/160,'same');sm2=1-np.clip((w_-700)/900,0,.75)# magas fordulaton összefolyik
am=lambda d:(1-d*sm2)+d*sm2*pul*1.9
MIX=[('tractor-idle',3.2,8.4,.62,.42,.060,.75,.5),('car_engine-start',1.25,3.1,.72,.45,.050,.6,.4),('generator-1',.2,4.4,.42,.55,.022,.5,.32)]
for pan_ in(-1,1):
  o=np.zeros(n)
  for nm,a_,b_,r_,p_,g_,d_,L_ in MIX:o+=tex(nm,n/R,ra(r_*(1+.012*pan_),p_),rng,a_,b_,L_)[:n]*am(d_)*g_
  hi_=o-lp(o,700);o=lp(o,700)*1.15+hi_*(.35+1.1*ld);o*=(.45+.65*ld)*vo*np.minimum(1,q/.05);put(np.tanh(o*3.2)/3.2,ig,1.05,.55*pan_)
st_=tex('steam_engine-chuff',n/R,ra(.80,.35),rng,.4,5.5,.9)[:n];put(st_*am(.6)*(.5+.5*ld)*vo,ig,.042)# gőz a kéményben
b1=bus.copy();bus[:]=0;engine(ig,end,RP,LD,.34,0,2.0);bus[:]=lp(bus.T,260).T*np.interp(t-ig,*zip(*VO))[:,None]*1.5;bus+=b1# a gyújtások mély teste
bus[int((ig-.11)*R):int((ig-.004)*R)]*=np.interp(np.arange(int((ig-.004)*R)-int((ig-.11)*R)),[0,900,4700],[1,.2,.12])[:,None]# egy pillanatnyi elakadás
smp('break-rock',ig,.75,0,.42,b=.5,hi=2600);smp('door-slam',ig,.55,0,.42,hi=3000);smp('hiss-3',ig+.01,.28,0,.45,al=False,out=.6)
boom(ig,1.6,40,.5);boom(ig+.12,.8,52,.25);smp('impact-metal',ig,.35,0,.5,b=2,out=.8,hi=1800)
for f,p,k in((8,-.5,1),(26,-.4,2),(44,.4,4)):smp('hiss-%d'%k,T('k8',f),.26,p,.55,al=False,out=.8);hiss(T('k8',f),1.9,.022,p)
s=ig+.03
while s<ig+4.6:# remegő lemezek, csavarok, láncok
  u=np.exp(-(s-ig)*.55);smp(('metal-drop','chain-rattle','lever-2','tick-metal')[int(rng.integers(4))],s,rng.uniform(.03,.10)*u,rng.uniform(-.5,.5),rng.uniform(.6,1.1),0,.4,lo=250,al=False);s+=rng.uniform(.04,.13)
for f,p in((24,-.2),(30,.2),(36,.4),(46,-.4),(55,0)):hop(T('k9',f),.8,p)
for f,p,r in((34,-.5,1.05),(41,.0,.95),(48,.5,1.12)):smp('wings-flap',T('k9',f),.30,p,r,al=False,lo=180)
smp('chirp-robin',T('k9',38),.05,.3,1.3,.4,1.1,al=False,lo=900)
# ---- lánctalp: a megtett útból, szemenként ----
def links(k0,n,x,g,pan=0):
  pt=.36;q=np.array([x(f) for f in range(1,n+1)]);j=int(q[0]/pt)+1
  for i in range(1,n):
    while q[i]>=j*pt:
      s=T(k0)+(i-1+(j*pt-q[i-1])/max(1e-6,q[i]-q[i-1]))/24+rng.uniform(-.012,.012);p=pan+(-.25,.25)[j%2]
      smp(('clang-4','metal-drop','hit-metal','clang-4','impactMining_002')[j%5],s,.13*g*rng.uniform(.6,1.1),p,(.55,.6,.42,.62,.8)[j%5],0,.5,hi=3200,out=.2);smp('chain-rattle',s+.02,.06*g,p,rng.uniform(.5,.7),.35+.3*(j%3),.62+.3*(j%3),al=False,hi=6000)
      if j%2:smp('land-dirt',s,.12*g,p,rng.uniform(.6,.8))
      boom(s,.13*g,66,.05,pan);j+=1
  sp=np.gradient(q)*24;v=lambda s:min(1,abs(np.interp(s*24,np.arange(n),sp))/2.2)
  bed('subway-arrive',T(k0),T(k0)+n/24,.060*g,lambda s:.45+.3*v(s),v,pan,.05,.05,.5,a=1,b=7);bed('grinder-angle',T(k0),T(k0)+n/24,.010*g,lambda s:.3+.25*v(s),v,pan,.05,.05,.4,a=2.6,b=5.5)
X10=lambda f:.42*max(0,(f-14)/24)**1.7/(1+.12*max(0,(f-14)/24)**.9);X11=lambda f:9-9*(1-min(1,(f-1)/168))**1.55;X12=lambda f:3.6-3.6*(1-min(1,(f-1)/92))**1.5
smp('car_trunk-slam',T('k10',14),.5,-.1,.5);smp('impact-metal',T('k10',14),.25,-.1,.6,b=1.6,out=.6);smp('hiss-1',T('k10',9),.20,.3,.7,al=False);links('k10',168,X10,1.25);links('k11',192,X11,.6);links('k12',120,X12,.9)
smp('hiss-2',T('k11',166),.26,.2,.6,al=False);smp('door-creak',T('k11',138),.07,0,.6,.1,1.3,al=False)# fék
s=T('k12',93);smp('impact-metal',s,.60,0,.62,b=2.6,out=.9);smp('car_trunk-slam',s,.55,0,.5);boom(s,1.0,42,.3)
for f,p,r in((101,.35,.8),(104,-.35,.74)):smp('switch-industrial',T('k12',f),.50,p,r,b=1.4,out=.5);smp('lock-latch',T('k12',f),.30,p,.5)# a karok reteszei
smp('hiss-4',T('k12',106),.26,0,.6,al=False)
# ---- hidraulika: szivattyú, feszülő acél ----
a,b=T('k13',12),T('k13',154);v=lambda q:np.interp(q,[0,1,b-a-.4,b-a],[.62,.86,.95,.6])
bed('garage_door-open',a,b,.060,lambda q:.72*v(q)/.8,lambda q:1,0,.35,.3,.5,a=.5,b=6.8);bed('generator-1',a,b,.022,lambda q:.9*v(q),lambda q:1,.25,.35,.3,.4,a=.2,b=4.4)
for s,r,g,p in((a+1.0,.42,.12,-.2),(a+2.9,.36,.13,.3),(a+4.3,.46,.10,-.1)):smp('door-creak',s,g,p,r,.1,1.4,al=False,out=.3)
smp('impact-metal',b,.62,0,.5,b=3,out=1.2);smp('door-slam',b,.50,0,.45);smp('clang-3',b,.10,.2,.5,hi=1600);boom(b,1.1,40,.35);smp('hiss-1',b+.05,.34,-.2,.5,al=False);smp('chain-rattle',b+.12,.12,.2,.6,al=False)
# ---- fúrófej: felpörgés, talaj ----
a,c=T('k14'),T('k14',66);w=lambda q:np.interp(q,[0,2.75,3.2,8],[.6,15,10,16])# rad/s
n=int((end-a)*R);q=np.arange(n)/R;ph=np.cumsum(w(q))/R;V=lambda s:w(s)/15
for nm,g,b_,p_,kw in(('drill-electric',.040,.42,.7,dict(a=.4,b=3.4)),('grinder-angle',.020,.42,.6,dict(a=.3,b=1.9)),('train-pass',.045,.55,.5,dict(a=1.2,b=4))):
  y=tex(nm,n/R,lambda s:b_*max(.18,V(s))**p_,rng,L=.3,**kw)[:n];put(y*(.6+.4*np.sin(ph*6))*np.interp(q,[0,.4,2.7,3.05,8],[.05,.3,1,.55,.6]),a,g)
smp('break-rock',c,.55,0,.5);smp('land-dirt',c,.75,0,.45);smp('dig-1',c,.45,0,.55);boom(c,1.9,34,.7);boom(c+.03,.9,55,.3)
bed('rumble-quake',c,end,.10,lambda s:.9,lambda s:1,0,.05,.1,.8,a=.2,b=5.8);bed('jackhammer-burst',c,end,.055,lambda s:.45,lambda s:.8,0,.05,.1,.5,hi=2600);bed('break-rock',c,end,.035,lambda s:.7,lambda s:1,.2,.05,.1,.25,a=0,b=.6,hi=3500)
s=c+.08
while s<end-.1:# kövek, rögök
  nm=('break-rock','land-dirt','dig-1','impactMining_000','impactMining_001','impactMining_003')[int(rng.integers(6))];smp(nm,s,rng.uniform(.05,.22),rng.uniform(-.8,.8),rng.uniform(.55,1.2),0,.6,out=.2);s+=rng.exponential(.075)+.015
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
B1=(T('k6')-1.0)/17;bars(.6,17,B1,lambda b:np.interp(b,[0,5,12,16],[.28,.42,.62,.4]),4,3,99);org(.6+17*B1,3.2,60,.004,FL,.3,3)
exec(open(os.path.dirname(os.path.abspath(__file__))+'/telepzene.py').read())
# ---- keverés ----
if os.environ.get('MERES'):# zene és zörej aránya képenként, a zene külön fájlban
  for n,k in L:i,j=int(A[n]*R),int((A[n]+k/24)*R);print('ARANY',n,*[round(20*np.log10(1e-6+np.sqrt((x[i:j]**2).mean())),1) for x in(mus*1.15,bus)])
  w=wave.open('zene.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes(np.int16(np.clip(mus/abs(mus).max()*.9,-1,1)*32767).tobytes());w.close()
o=[];wi=np.zeros(N)
for a,b in IN:wi[int(a*R):int(b*R)]=1
wi=np.convolve(wi,np.ones(900)/900,'same')
for c_ in(0,1):
  q=np.arange(int(.45*R))/R;rr=np.random.default_rng(60+c_);ii=rr.normal(0,1,len(q))*np.exp(-q*15)*(rr.random(len(q))>.6);ii=bp(ii,180,5200,1);ii/=np.sqrt((ii**2).sum());inn=fftconvolve(bus[:,c_]*wi,ii)[:N]
  oo=np.zeros(int(.6*R))
  for d_,g_ in((.071,.34),(.113,.26),(.187,.2),(.31,.13),(.47,.07)):oo[int((d_+.006*c_)*R)]=g_
  sl=lp(fftconvolve(bus[:,c_]*(1-wi),oo)[:N],2600)# a telep falairól visszaverődő hang
  q=np.arange(int(2.6*R))/R;rr=np.random.default_rng(20+c_);ir=lp(rr.normal(0,1,len(q))*np.exp(-q*3),4000);ir/=np.sqrt((ir**2).sum());o.append(bus[:,c_]+.30*inn+.55*sl+.09*fftconvolve(bus[:,c_],ir)[:N]+mus[:,c_]*1.15+.45*fftconvolve(mus[:,c_],ir)[:N])
o=np.stack(o,1);o=hp(o.T,26).T
hi=o-lp(o.T,120,4).T;o=o+.30*bp(hi.T,650,4200,1).T# telefonon is hallatszódjon
o=o/np.percentile(abs(o),99.7);lv=np.sqrt(np.convolve((o**2).mean(1),np.ones(int(.12*R))/int(.12*R),'same'))+1e-6;o=o*np.minimum(1,(.22/lv)**.5)[:,None]*np.minimum(2.6,(.10/np.maximum(lv,.012))**.35*1.0+.0)[:,None].clip(1)
o=np.tanh(o*1.35)*.86;o*=np.clip((D-t)/.8,0,1)[:,None]*np.minimum(1,t/1.2)[:,None]
o=lp(o.T,14500,1).T+rng.normal(0,.00045,o.shape)# szalagos lágyság, alig hallható alapzaj
w=wave.open('ind.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes(np.int16(o*32767).tobytes());w.close()
for n,k in L:print(n,round(A[n],1),round(20*np.log10(1e-6+np.sqrt((o[int(A[n]*R):int((A[n]+k/24)*R)]**2).mean())),1),end=' | ')
