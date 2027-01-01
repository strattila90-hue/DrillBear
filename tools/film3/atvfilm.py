# A nyolc átvezető összeállítása képpel, hanggal, felirattal: python3 atvfilm.py [szám …] → out/atvez/f<n>.mp4; python3 atvfilm.py mind → ezek egymás után: out/atvez/atvezetok.mp4
# A hang kizárólag felvett zörejekből (hangtar.py) és egy mély, lassú zenei szőnyegből áll; minden hang képi eseményhez tartozik.
import sys,os,subprocess,wave,math;from multiprocessing import Pool
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H);os.chdir(H+'/out')
import numpy as np,cv2;cv2.setNumThreads(1)
from PIL import Image,ImageDraw,ImageFont
from scipy.signal import butter,sosfilt,fftconvolve
import atvmoz as Z,poros as PO
from hangtar import cut,onset,tex
R=48000
import hangtar;R=getattr(hangtar,'R',48000)
W,HH=1280,544
M,L='Max','Lina'
# hossz (kocka), feliratok (mp-től, mp-ig, ki, mit)
J={1:(236,[(.9,3.5,L,'Szólj, ha már nem látszik az ég.'),(4.6,6.2,M,'Még látszik…'),(7.8,9.5,M,'Most már nem.')]),
2:(200,[(3.0,5.1,L,'Mióta lehet itt sötét?'),(5.4,8.0,M,'Mindig. Mi vagyunk az első reggel.')]),
3:(190,[(2.5,5.0,L,'Öt másodperc, mire ez felér hozzájuk.'),(5.3,7.6,M,'Akkor még közel vagyunk.')]),
4:(200,[(1.6,3.7,L,'A páncél ezt nem bírja.'),(4.1,7.5,M,'Akkor nem átmegyünk. Megkerüljük.')]),
5:(200,[(2.0,3.8,M,'Ez egy fal.'),(5.2,7.9,L,'A falak nem fordulnak meg.')]),
6:(252,[(5.2,6.8,M,'Ez nem hegy.'),(7.3,10.0,L,'Oltsd le a lámpát. Hadd aludjon.')]),
7:(220,[(3.9,6.0,L,'Tudta, hogy itt vagyunk.'),(6.4,8.8,M,'Ezt nekünk hagyta.')]),
8:(216,[(1.0,4.9,M,'Itt két és fél évvel kevesebb telt el, mint odafent.'),(5.5,8.5,L,'Akkor még el sem indultunk.')])}
def ut(k,i):# a kép sorszáma a kész kockák közt
  if k==1:return 'mech/akna',96+i*(384-96)/235
  if k==6:return 'mech/ebred',float(np.interp(i,[0,80,251],[30,178,264]))# a sötét eleje gyorsabb, a fellobbanás lassú
  return 'atvez/m%d'%k,i+1
_L={}
def kep(d,x):
  if d not in _L:_L[d]=sorted(int(e[:4]) for e in os.listdir(d) if len(e)==8)
  q=lambda j:np.asarray(Image.open(f'{d}/{j:04d}.png').convert('RGB'),np.float32)/255;E=_L[d];a=max((e for e in E if e<=x+1e-3),default=E[0]);b=min((e for e in E if e>=x-1e-3),default=E[-1])
  if a>=b:return q(a)
  from telepkep import mid
  return np.clip(mid(q(a),q(b),(x-a)/(b-a)),0,1)
def betu(z,s='Sans-Regular'):return ImageFont.truetype('/usr/share/fonts/truetype/liberation/Liberation'+s+'.ttf',z)
ERO={1:.7,2:.55,3:.55,4:.75,5:.4,6:.4,7:.55,8:.6}
def kocka(q):
  k,i=q;n,F=J[k];t=i/24;d,x=ut(k,i);a=kep(d,x)
  a=np.clip(cv2.resize(a,(W,HH),interpolation=cv2.INTER_LANCZOS4),0,1)
  PO.ero=lambda _:ERO[k];a=PO.por(a[...,::-1].astype(np.float32),t+k*40)[...,::-1]
  r=np.random.default_rng(k*10000+i);a=a+r.normal(0,.016,(HH,W,1));vx=np.linspace(-1,1,W)[None];vy=np.linspace(-1,1,HH)[:,None];a=a*(1-.30*np.clip(vx**2*.8+vy**2*.55,0,1)**1.4)[...,None]
  f=min(1,(i+1)/12)*min(1,(n-i)/14)
  if k==1:f*=1-Z.sima((t-7.1)/1.2)*.985# az ég pontja kialszik
  o=np.zeros((720,W,3),np.uint8);o[88:632]=np.uint8(np.clip(a*f,0,1)*255)
  for s0,s1,w_,s in F:
    if s0<=t<=s1:
      v=min(1,(t-s0)/.25,(s1-t)/.25);im=Image.fromarray(o);d=ImageDraw.Draw(im);g=betu(30);e=w_+': ';b=d.textlength(e,g);x=(W-b-d.textlength(s,g))/2;y=656;d.text((x,y),e,tuple(int(c*v) for c in(222,178,110)),g);d.text((x+b,y),s,tuple(int(c*v) for c in(236,230,220)),g);o=np.asarray(im)
  return o.tobytes()
# ---- hang
def flt(x,a,b=None,ty='bandpass'):return sosfilt(butter(2,[a,b] if b else a,ty if b else ('lowpass' if ty=='bandpass' else ty),fs=R,output='sos'),x)
def hang(k):
  n,_=J[k];N=int(n/24*R);B=np.zeros((N,2));rng=np.random.default_rng(70+k);T=N/R
  def put(x,s,g=1,pan=0):
    i=int(s*R);x=x[max(0,-i):];i=max(0,i);x=x[:max(0,N-i)];a=(pan+1)*math.pi/4;B[i:i+len(x),0]+=x*g*math.cos(a)*1.3;B[i:i+len(x),1]+=x*g*math.sin(a)*1.3
  def smp(nm,s,g,pan=0,r=1,a=0,b=None,lo=0,hi=0,al=True,out=.05):x=cut(nm,a,b,r,lo,hi,out);put(x,s-(onset(x)/R if al else 0),g,pan)
  def bed(nm,s0,s1,g,rate=1,vol=None,pan=0,**q):
    x=tex(nm,s1-s0,(rate if callable(rate) else lambda u:rate),rng,L=.9,**q);u=np.arange(len(x))/R;v=np.minimum(1,np.minimum(u/.5,(s1-s0-u)/.5).clip(0));put(x*v*(1 if vol is None else np.vectorize(vol)(np.round(u*50)/50)),s0,g,pan)
  def mely(g,f=44,v=None,hi=130):# a mélység csendje
    for p in(-.6,.6):x=flt(rng.normal(0,1,N),hi);u=np.arange(N)/R;put(x/x.std()*(1 if v is None else v(u))*(.85+.15*np.sin(u*.9+p)),0,g,p)
  def zene(ak,g,be=1.2):# lágy, vonósszerű szőnyeg: (mp-től, hangok)
    u=np.arange(N)/R
    for j,(s0,hs) in enumerate(ak):
      s1=ak[j+1][0] if j+1<len(ak) else T+1;e=np.clip((u-s0)/be,0,1)*np.clip((s1+.8-u)/.9,0,1);e=e*e*(3-2*e)
      if s0==0:e=np.maximum(e,0)*1
      for h in hs:
        f=440*2**((h-69)/12)
        for p,de in((-.7,.997),(.7,1.003),(0,1.)):
          x=sum(np.sin(2*np.pi*f*de*m*u+m*p+h)/m**1.7 for m in range(1,7));put(x*e*(.8+.2*np.sin(u*.7+h)),0,g/len(hs)/2.2,p)
  def visszhang(g=.35,L=1.8,hi=3200):
    m=int(L*R);ir=rng.normal(0,1,(m,2))*np.exp(-np.arange(m)/R*3.6/L)[:,None];ir/=np.sqrt((ir**2).sum(0));w=np.stack([flt(fftconvolve(B[:,c],ir[:,c])[:N],hi) for c in(0,1)],1);B[:]+=w*g
  if k==1:# ereszkedés: a gép moraja egyre tompább, a szél elmarad
    bed('wind-open',0,T,.10,.8,lambda u:math.exp(-u/2.6));bed('tractor-idle',0,T,.15,.55,lambda u:.5+.5*math.exp(-u/5),hi=700);mely(.030,v=lambda u:np.minimum(1,u/7));bed('drill-electric',0,T,.018,.35,lambda u:.5+.2*math.sin(u*2),hi=900)
    for q in range(9):smp(('break-rock','dig-1','land-dirt')[q%3],.6+q*.95+rng.uniform(0,.3),.045,rng.uniform(-.7,.7),rng.uniform(.8,1.3),0,.5,lo=200)
    visszhang(.5,2.6);zene([(0,(38,45)),(4.3,(36,43,52)),(7.4,(33,40))],.030);smp('switch-lamp',8.1,.10,.1)
  if k==2:# barlang: a gép megáll, a motor visszafog, aztán csöpögés a csendben
    v=lambda u:.9-.65*Z.sima((u-3)/3);bed('tractor-idle',0,T,.13,lambda u:.78-.16*Z.sima(u/5),v,-.5,hi=1500);bed('chain-rattle',0,5.2,.05,.7,lambda u:max(0,1-u/5.2),-.5,hi=3000);mely(.016);smp('hiss-2',5.3,.07,-.5,.8,al=False,out=.4)
    for q,s in enumerate((.9,2.3,4.1,5.0,6.35,7.2,7.75)):# vízcsepp: rövid, emelkedő buborékhang
      m=int(.16*R);u=np.arange(m)/R;f=760+rng.uniform(-160,320);x=np.sin(2*np.pi*(f*u+f*1.1*u*u))*np.exp(-u*38)*np.minimum(1,u*900);put(x,s,.07,rng.uniform(-.1,.9))
    visszhang(.85,3.4,4200);zene([(0,(38,45,50)),(3.0,(41,48,53)),(5.4,(45,52,57,62))],.034)
  if k==3:# a kopogás, és ahogy a toll a papíron követi
    bed('generator-1',0,T,.030,.7,hi=700);mely(.014);bed('fridge-hum',0,T,.02)
    for s,g in((44/24,.60),(44/24+.62,.5)):smp('hammer-nail',s,g*.5,-.2,.42,0,.6,hi=1300);smp('clang-2',s,g*.18,-.2,.5,hi=1600);smp('rumble-quake',s,g*.22,0,1.2,0,1.2,hi=160,al=False,out=.5)
    sg=lambda t:math.exp(-((t-34)/13)**2)+.45*math.exp(-((t-78)/16)**2)
    bed('pencil-write',.1,T,.055,.9,lambda u:.10+min(1,1.1*sg(u*24+2-44)),.35,lo=500)
    for q in range(int(T/.5)):smp('tick-metal',.2+q*.5,.020,.5,1.1)
    visszhang(.16,.5,5000);zene([(0,(38,45)),(2.3,(41,48)),(5.2,(43,50,55))],.028)
  if k==4:# láva: mély morgás, pattogó kéreg, a gép lánctalpa közel
    bed('rumble-quake',0,T,.16,.7,lambda u:.8+.2*math.sin(u*1.3),hi=240);bed('wind-gale',0,T,.05,.5,lambda u:.7+.3*math.sin(u*.8+1),.5,hi=600);bed('tractor-idle',0,T,.11,.72,None,-.1,hi=1600);bed('chain-rattle',0,T,.045,.62,None,-.1,hi=2800)
    for q in range(11):s=.3+q*.72+rng.uniform(-.2,.2);smp(('break-rock','impactMining_002','dig-1')[q%3],s,rng.uniform(.05,.12),rng.uniform(-.9,.9),rng.uniform(.5,.85),0,.8,hi=2200)
    for q in range(4):smp('hiss-%d'%(q%4+1),.8+q*2.,.045,rng.uniform(-.9,.9),.6,al=False,hi=4000,out=.5)
    smp('tick-metal',3.9,.10,-.2,.6);smp('hit-metal',5.6,.05,-.1,.45,hi=1500);visszhang(.4,2.2,2600);zene([(0,(33,40)),(2.6,(32,39,44)),(5.4,(33,40,45,48))],.040)
  if k==5:# szonár: minden körben egy tompa jelzés; amikor a fej fordul, a mélyből felel valami
    bed('generator-1',0,T,.028,.62,hi=600);mely(.020);om=.072*24;fo=[t for t in((2.9-(-.3)+2*math.pi*q)/om for q in range(-1,4)) if 0<t<T]
    for q,s in enumerate(fo):m=int(1.3*R);u=np.arange(m)/R;x=(np.sin(2*np.pi*620*u)+.35*np.sin(2*np.pi*933*u))*np.exp(-u*5.5)*np.minimum(1,u*120);put(x,s,.060,.1);put(flt(x,900),s+.55,.05,-.3)
    m=int(3.6*R);u=np.arange(m)/R;f=np.interp(u,[0,.9,2,3.6],[36,52,47,31]);p=2*np.pi*np.cumsum(f)/R;x=sum(np.sin(j*p+j*j*.7)/j**1.1 for j in range(1,12));put(x/x.std()*np.sin(np.pi*np.arange(m)/m)**1.5,4.0,.085)
    visszhang(.35,1.8,2600);zene([(0,(38,)),(3.9,(38,44)),(5.4,(37,44,49))],.030)
  if k==6:# az ébredés: a fény végigfut, a kristály feszül, hosszú, forró lélegzet
    mely(.028);bed('tractor-idle',0,5,.05,.55,lambda u:1-Z.sima(u/5),-.7,hi=600)
    u=np.arange(N)/R;v=np.interp(u,[0,3.0,5.0,7.5,T],[.02,.12,.7,1,.45])
    for p in(-.6,.6):x=flt(rng.normal(0,1,N),110);y=flt(rng.normal(0,1,N),180,620);put((x/x.std()*.075+y/y.std()*.024*(1+.5*np.sin(u*2.1+p*5)))*v,0,1,p)
    for q in range(9):smp(('break-rock','dig-1')[q%2],3.3+q*.42,.05+.012*q,-.8+q*.19,.42+.05*q,0,1.1,lo=90,hi=4200,out=.5)
    visszhang(.5,3.2,2600);zene([(0,(31,38)),(3.2,(34,41,46)),(5.2,(36,43,48,55)),(8.2,(31,38,43))],.046)
  if k==7:# a lap zuhan, földet ér, cseng; mögötte a test súrlódva elvonul
    a,b=Z.ESES[0]/24,Z.ESES[1]/24;mely(.022);bed('tractor-idle',0,T,.05,.6,None,-.7,hi=900);bed('wind-gale',a,b+.1,.20,lambda q:.7+.6*q,lambda q:min(1,(q/(b-a))**2),.3,hi=1800)
    smp('impactMining_001',b,.55,.25,.5,hi=1800);smp('rumble-quake',b,.42,.2,1.1,0,1.6,hi=200,al=False,out=.8);smp('land-dirt',b+.03,.30,.3,.7)
    for q,(f,g) in enumerate(((1180,1),(1770,.55),(2630,.4),(3510,.22))):m=int(3.2*R);u=np.arange(m)/R;put(np.sin(2*np.pi*f*u+q)*np.exp(-u*(1.5+q*.6))*np.minimum(1,u*400),b+.01,.026*g,.3)
    for s,g in((b+.42,.16),(b+.80,.07)):smp('impactMining_003',s,g,.3,.7,hi=2600)
    bed('dig-1',0,T,.05,.28,lambda u:.6*(1-Z.sima((u-5)/4)),.5,hi=700);bed('break-rock',0,T,.035,.3,lambda u:.5*(1-Z.sima((u-5)/4)),.7,hi=900)
    visszhang(.45,2.8,3600);zene([(0,(38,45)),(b,(41,48,53)),(6.1,(43,50,55,59))],.038)
  if k==8:# súlytalanság: majdnem csend, halk koccanások, meleg zene
    bed('fridge-hum',0,T,.018,.8);mely(.016,v=lambda u:.6+.4*np.sin(u*.6)**2)
    for q,s in enumerate((.7,2.1,3.2,5.1,6.0,7.4)):smp(('tick-metal','toggle-latch','tick-metal')[q%3],s,.030,rng.uniform(-.8,.8),rng.uniform(.9,1.5))
    visszhang(.35,2.4,5200);zene([(0,(41,48,53,57)),(2.9,(38,45,53,57)),(5.3,(43,50,55,59)),(7.2,(36,43,55,60,64))],.046,1.6)
  e=np.minimum(1,np.minimum(np.arange(N)/R/.25,(N-np.arange(N))/R/.45))[:,None];B*=e;pk=np.abs(B).max();rm=np.sqrt((B**2).mean());g=min(.80/pk,.095/rm);B*=g
  w=wave.open('atvez/h%d.wav'%k,'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes(np.int16(np.clip(B,-1,1)*32767).tobytes());w.close();return 20*math.log10(rm*g),20*math.log10(pk*g)
def film(k):
  n,_=J[k];print(k,'hang: átlag %.1f dB, csúcs %.1f dB'%hang(k),flush=True)
  p=subprocess.Popen(f'ffmpeg -y -v error -f rawvideo -pix_fmt rgb24 -s 1280x720 -r 24 -i - -i atvez/h{k}.wav -c:v libx264 -preset fast -tune grain -crf 20 -maxrate 2600k -bufsize 7M -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -video_track_timescale 24000 atvez/f{k}.mp4'.split(),stdin=subprocess.PIPE)
  with Pool(3) as P:
    for b in P.imap(kocka,[(k,i) for i in range(n)],6):p.stdin.write(b)
  p.stdin.close();p.wait()
if __name__=='__main__':
  A=sys.argv[1:]
  if A and A[0]=='hang':
    for k in map(int,A[1:]):print(k,hang(k))
  elif A and A[0]=='mind':
    open('atvez/l.txt','w').write(''.join("file 'f%d.mp4'\n"%k for k in J));subprocess.run('ffmpeg -y -v error -f concat -i atvez/l.txt -c copy -movflags +faststart atvez/atvezetok.mp4'.split(),check=True)
  else:
    for k in map(int,A or J):film(k)
