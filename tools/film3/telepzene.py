# A gépindítás zenéje (telepsnd.py futtatja): saját, eredeti darab. Óraketyegés a páncél nyílásától, lüktető orgona a motortól,
# a dokkolásnál felépülő tétel; minden ütem a képhez igazodik: dokkolás, zárógyűrű, felállítás, egy pillanat csend, talajfogás.
BE=.79# egy ütés hossza kb. (mp), 3/4
def racs(a,b,n=None):n=n or max(1,round((b-a)/BE));return [a+(b-a)*i/n for i in range(n+1)]
M1=T('n1');MI=T('k8',20);MD=T('k11');DO=T('k12',93);ZA=T('z3',29);AL=T('k13',154);TA=T('k14',66)
G0=racs(M1,MI);G1=racs(MI,MD,24);G2=racs(MD,DO,15);G3=racs(DO,ZA,9);G4=racs(ZA,AL,9);G5=racs(AL,TA,4);G6=racs(TA,end,7)
hg=lambda m:((1,1),(2,.55),(3,.28),(4,.34),(6,.12),(8,.10)) if m else FL
def ket(s,g,pan,r,lo=1400):smp('tick-metal',s,g,pan,r,lo=lo);smp('toggle-latch',s,g*.38,pan,r*1.5,0,.09,lo=900)# óramű: száraz kattanás
def orak(G,g0,g1,fel=True):
  n=len(G)-1
  for i in range(n):
    g=g0+(g1-g0)*i/max(1,n-1);ket(G[i],g,-.25,1.02)
    if fel:ket((G[i]+G[i+1])/2,g*.62,.25,.84)
def vonos(s,L_,m,g,pan=0):# rövid, feszes vonóshang
  n=int((L_+.10)*R);q=np.arange(n)/R;x=sum(np.sin(2*np.pi*hz(m)*k*(1+d)*q+k*m)*k**-1.15 for k in range(1,11) if hz(m)*k<7000 for d in(-.0016,.0019));put(x*np.minimum(1,q/.012)*np.exp(-q*(2.2/L_))*np.clip((L_+.10-q)/.08,0,1),s,g,pan,mus)
def kurt(s,L_,m,g,pan=0,a=.22):# mélyrezes: a hangszín a hangerővel nyílik
  n=int((L_+.35)*R);q=np.arange(n)/R;e=np.minimum(1,q/a)**1.3*np.clip((L_+.35-q)/.35,0,1);o=np.minimum(1,.35+q/max(.5,L_)*.8);x=sum(np.sin(2*np.pi*hz(m)*k*(1+.0012*np.sin(2*np.pi*4.7*q+m)*np.minimum(1,q))*q*0+2*np.pi*hz(m)*k*q*(1+d)+k)*k**-.9*np.minimum(1,o*(9-k)/6).clip(0) for k in range(1,9) for d in(-.0011,.0013));put(np.tanh(x*.5)*e,s,g,pan,mus)
def dob(s,g,f=46):boom(s,g,f,.22);smp('land-dirt',s,g*.16,0,.42,hi=900)
# 1. az óra: a páncél kinyílik, a kezelő beszáll; az áram pillanatában elhallgat, aztán sűrűbben jár
c=T('pult',70)
for i,s in enumerate(G0[:-1]):
  if c-.7<s<c+1.1:continue
  g=np.interp(s,[M1,T('k6'),c,T('start'),MI],[.05,.085,.11,.12,.17]);ket(s,g,-.25,1.02)
  if s>T('k6',60):ket((s+G0[i+1])/2,g*.6,.25,.84)
  if s>c and i%3==0:org(s,BE*2.9,36,.010+.010*(s-c)/(MI-c),FL,.5,.5)
for m_,u in((60,0),(63,.25),(67,.5),(68,.75)):a=c+1.1+(MI-c-1.1)*u;org(a,MI-a-.05,m_,.0065,FL,1.6,.1)# lassan rétegződő hangok az önindítóig
# 2. a motor beindul: lüktető orgona, 8 ütem
AK=dict(cm=(36,60,63,67),ab=(44,60,63,68),eb=(39,58,63,67),bb=(46,58,62,65),fm=(41,60,65,68),g=(43,59,62,67),gs=(43,60,62,67),c5=(36,55,60,67))
def utem(G,i,ak,g,suru,magas=0,basszus=1,dal=None,dal8=False,rez=0):
  c_=AK[ak];s=G[i*3];e=G[i*3+3];B=e-s;st=hg(g>.8)
  for m_ in c_[1:]:org(s,B,m_,.0115*g,FL if g<.7 else PR,.25 if g<.8 else .07,.45)
  if basszus:org(s,B,c_[0],.030*g,FL if g<.7 else BG,.10,.35);org(s,B,c_[0]-12 if c_[0]>39 else c_[0],.016*g,((1,1),(2,.9),(3,.5),(4,.3)),.10,.35)
  N_=18 if suru==2 else 12 if suru else 6;M_=(0,1,2,3,2,1,0,2,1,3,1,2,0,1,3,2,3,1);F_=(c_[1]+12,c_[2]+12,c_[3]+12,c_[1]+24)
  for k in range(N_):
    a=s+B*k/N_;ac=1.3 if k%(N_//3)==0 else 1;org(a,B/N_*.9,F_[M_[k]]+(12 if magas and k%2 else 0),.0120*g*ac,st,.006,.08,.45*(-1)**k)
    if g>.9:vonos(a,B/N_,F_[M_[(k+3)%18]]-12,.0042*g*ac,-.4*(-1)**k)
  if dal:
    L_=B/len(dal)
    for j,m_ in enumerate(dal):
      org(s+j*L_,L_*.97,m_,.021*g,PR,.05,.25)
      if dal8:org(s+j*L_,L_*.97,m_+12,.013*g,PR,.05,.3)
  if rez:
    for m_,p in((c_[0],0),(c_[1]-12,-.3),(c_[3]-12,.3)):kurt(s,B*.94,m_,.0075*rez,p)
for i,(ak,d_) in enumerate((('cm',None),('ab',None),('eb',(67,)),('bb',(65,)),('fm',(68,)),('cm',(67,)),('ab',(72,)),('g',(71,)))):utem(G1,i,ak,np.interp(i,[0,4,7],[.50,.72,.88]),0 if i<4 else 1,dal=d_)
orak(G1,.20,.22)
for i in range(12,24,3):dob(G1[i],.22)
# 3. közeledés a dokkolóhoz: 5 ütem, sűrűsödő orgona, a basszus lent marad
for i,(ak,d_) in enumerate((('cm',(67,)),('ab',(68,)),('fm',(72,70)),('eb',(70,)),('g',(74,71)))):utem(G2,i,ak,.90+.09*i,1,i>2,dal=d_,rez=.5+.15*i if i>1 else 0)
orak(G2,.26,.34)
for i in range(15):dob(G2[i],.26+.014*i,50 if i%3 else 42)
# 4. dokkolva, zárul a páncél: 3 ütem teljes orgonával
for i,(ak,d_) in enumerate((('cm',(75,74)),('ab',(75,72)),('g',(77,74)))):utem(G3,i,ak,1.28+.06*i,1,1,dal=d_,dal8=True,rez=.9+.1*i)
orak(G3,.36,.38)
for i in range(9):dob(G3[i],.5 if i%3==0 else .34,42 if i%3==0 else 52)
# 5. felállítás: tizennyolcados futam, emelkedő dallam, a végén a tetőpont
for i,(ak,d_) in enumerate((('fm',(77,80)),('ab',(79,80,82)),('g',(83,86)))):utem(G4,i,ak,1.45+.10*i,2,1,dal=d_,dal8=True,rez=1.15+.15*i)
orak(G4,.40,.46)
for i in range(9):
  dob(G4[i],.6 if i%3==0 else .42,42 if i%3==0 else 52)
  for k in(1,2):dob(G4[i]+(G4[i+1]-G4[i])*k/3,.20+.02*i,64)
# 6. a függőleges pillanat: kitartott akkord két ütésig, elhal, csak az óra jár; utána csend a talajfogásig
for m_ in(36,48,55,60,67,72,75,79):org(AL,G5[2]-AL,m_,.020,PR,.02,.55)
for m_,p in((36,0),(48,-.3),(55,.3)):kurt(AL,G5[2]-AL,m_,.013,p,.05)
dob(AL,.8,40);[ket(a,1.1,p,r) for a,p,r in((G5[2],-.1,1.02),((G5[2]+G5[3])/2,.1,.84),(G5[3],0,1.02),((G5[3]+G5[4])/2,.1,.84))]# a csendben csak az óra jár
# 7. talajfogás: az egész zenekar
for j,(ak,L_) in enumerate((('cm',3),('ab',2),('g',2))):
  c_=AK[ak];s=G6[(0,3,5)[j]];B=G6[(3,5,7)[j]]-s
  for m_ in(c_[0],c_[0]-12 if c_[0]>39 else c_[0],*c_[1:],*[x+12 for x in c_[1:]]):org(s,B,m_,.024,PR,.015,.4)
  org(s,B,(79,80,83)[j],.040,PR,.02,.3);org(s,B,(91,92,95)[j],.018,PR,.02,.3)
  for m_,p in((c_[0],0),(c_[1]-12,-.35),(c_[3]-12,.35),(c_[1],.2)):kurt(s,B*.96,m_,.016,p,.06)
  for k in range(6*L_):org(s+B*k/(6*L_),B/(6*L_)*.9,c_[1+(0,1,2,1,2,0)[k%6]]+12*(1+k%2),.020,hg(1),.006,.08,.5*(-1)**k);vonos(s+B*k/(6*L_),B/(6*L_),c_[1+(2,0,1,2,1,0)[k%6]],.008,-.5*(-1)**k)
for i in range(7):dob(G6[i],.75 if i in(0,3,5) else .5,40);dob((G6[i]+G6[i+1])/2,.35,58)
mus*=np.interp(t,[0,M1,MI-.1,MI,T('k10'),MD,DO,AL,TA,end],[1.3,1.3,1.5,1.7,2.2,2.7,3.2,3.5,4.0,4.0])[:,None]
bus*=np.interp(t,[T('k10')-.1,T('k10')+1,MD,MD+1,AL,AL+.6,TA-.05,TA,end],[1,.72,.62,.55,.55,.38,.38,.62,.55])[:,None]# a dokkolásnál a zene vezet
