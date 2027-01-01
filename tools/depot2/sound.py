#!/usr/bin/env python3
"""A Depó ürítésének hangjai valódi felvételekből (v8.67): tools/depot2/hang/*.mp3 -> assets/snd/dep_*.mp3.
Futtatás: python3 tools/depot2/sound.py   (kell: numpy, scipy, ffmpeg)
A körbejátszott hangok elején és végén PAD mp ráhagyás van, hogy a tömörítés ne hagyjon rést: data/depotrec.js LOOP = [kezdet, vég].
A kő szemei a játék kiömlési görbéjét követik (core/game/depotpour.js, depotswap.js: 1,5 mp alatt ürül)."""
import os,subprocess,tempfile,numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
H=os.path.dirname(os.path.abspath(__file__));SRC=os.path.join(H,'hang');OUT=os.path.normpath(os.path.join(H,'../../assets/snd'))
R=44100;PAD=.12;TMP=tempfile.mkdtemp();C={};rng=np.random.default_rng(7)
def src(n):
    if n not in C:
        w=os.path.join(TMP,n+'.wav');subprocess.run(['ffmpeg','-v','error','-y','-i',os.path.join(SRC,n+'.mp3'),'-ac','1','-ar',str(R),w],check=True);C[n]=wavfile.read(w)[1].astype(float)/32768
    return C[n]
def pit(a,q):i=np.arange(0,len(a)-1,q);return np.interp(i,np.arange(len(a)),a)   # q<1: mélyebb, hosszabb
def bp(a,lo=None,hi=None):
    if lo:a=sosfilt(butter(2,lo,'high',fs=R,output='sos'),a)
    if hi:a=sosfilt(butter(2,hi,'low',fs=R,output='sos'),a)
    return a
def cut(a,s,e):return a[int(s*R):int(e*R)]
def fade(a,i=.004,o=.1):
    a=a.copy();n=max(1,int(i*R));a[:n]*=np.linspace(0,1,n);n=min(len(a),max(1,int(o*R)));a[-n:]*=np.linspace(1,0,n)**1.5;return a
def mix(d,*P):
    o=np.zeros(int(d*R))
    for t,v,a in P:
        i=int(t*R);a=a[:max(0,len(o)-i)];o[i:i+len(a)]+=a*v
    return o
def ring(a,d,x=.4):          # körbe érő, varrat nélküli minta: a vége átúszik az elejébe
    n=int(d*R);f=int(x*R);w=a[:n+f].copy()
    if len(w)<n+f:raise SystemExit('rövid minta')
    u=np.sin(np.linspace(0,np.pi/2,f));o=w[:n].copy();o[:f]=w[:f]*u+w[n:n+f]*u[::-1];return o
def rep(a,d,x=.3):           # rövid minta ismétlése átúszással, d hosszra
    f=int(x*R);o=np.zeros(int(d*R)+2*len(a));w=a.copy();u=np.sin(np.linspace(0,np.pi/2,f));w[:f]*=u;w[-f:]*=u[::-1];p=0
    while p<d*R+f:o[p:p+len(w)]+=w;p+=len(w)-f
    return o[f:f+int(d*R)]
def yard(a,d=.35):           # rövid, szabadtéri visszaverődés
    o=np.concatenate([a,np.zeros(int(d*R))]);y=o.copy()
    for t,g in((.047,.15),(.083,.1),(.131,.06)):k=int(t*R);y[k:]+=bp(o,None,2400)[:-k]*g
    return y
def save(n,a,pk=.9,loop=False,rms=None):
    a=a-a.mean()
    if rms:a=np.tanh(a*rms/np.sqrt((a*a).mean()))
    a=a/max(1e-9,np.abs(a).max())*pk
    if loop:k=int(PAD*R);a=np.concatenate([a[-k:],a,a[:k]])
    w=os.path.join(TMP,'o.wav');wavfile.write(w,R,(a*32767).astype(np.int16));f=os.path.join(OUT,'dep_'+n+'.mp3')
    subprocess.run(['ffmpeg','-v','error','-y','-i',w,'-ac','1','-ar','32000','-b:a','64k','-map_metadata','-1',f],check=True);print(n,'%.2f mp'%(len(a)/R),os.path.getsize(f)//1024,'KB')
ROCK=[('break-rock',1),('impactMining_000',.8),('impactMining_001',.8),('impactMining_002',.8),('impactMining_003',.8),('land-dirt',.7),('dig-1',.3)]
PR=[.3,.13,.13,.13,.13,.1,.08]
def grain(sz):n,g=ROCK[rng.choice(7,p=PR)];a=fade(pit(src(n),1.7-1.15*sz)[:int(.6*R)],.001,.25);return g*(.05+.3*sz),bp(a,45,2200+5200*rng.random())
def thud(hi=2600):return mix(1,(0,1,bp(pit(src('car_trunk-slam'),.62),None,hi)),(0,.9,bp(pit(src('impactMining_002'),.8),40)),(.07,.35,bp(src('lock-latch'),300,6000)))
def main():
    os.makedirs(OUT,exist_ok=True)
    roll=lambda s,d:fade(bp(pit(cut(src('garage_door-open'),s,s+d*.72+.1),.72),90,2600)[:int(d*R)],.06,.12)
    save('door',yard(mix(1.3,(0,.8,bp(pit(src('gate-metal'),.8),80,4000)),(.12,1,roll(1,1.15)))),.7)
    save('lock',yard(thud()),.9)
    save('top',yard(mix(1.2,(0,.8,thud(1900)),(.05,.3,bp(src('hiss-2'),900,6500)))),.8)
    save('free',yard(mix(1.4,(0,1,thud()),(0,.8,bp(pit(src('impactMining_003'),.55),35)),(.12,.25,bp(src('hiss-3'),900,6000)))),.95)
    save('home',yard(mix(1.2,(0,.8,thud(1700)),(.1,.25,bp(src('hiss-4'),900,6000)))),.75)
    # a kiömlés: előbb néhány nagy tömb az acélgaratba, utána az aprajával együtt zúdul; a kiömlött rész 1,5 mp alatt ér 1-re
    P=[]
    for i in range(520):
        u=rng.beta(1.5,1.6);P.append((.34+1.5*u+rng.exponential(.1),)+grain(rng.random()**3))
    for d,q,v in((.34,.5,.9),(.47,.62,.7),(.66,.46,.95),(.92,.58,.6),(1.27,.5,.6)):
        P+=[(d,.55*v,bp(pit(src('hit-metal'),q),45,1500)),(d,v,pit(src('impactMining_003'),q+.1))]
    low=fade(bp(pit(cut(src('rumble-quake'),0,3),1.1),35,260)[:int(2.5*R)],.35,.8);P.append((.25,1.1,low))
    save('pour',yard(np.tanh(mix(3,*P)*1.3)),.95)
    # körbejátszottak
    save('hydr',ring(bp(pit(src('generator-1')[int(.3*R):],.82),70,750),3.2),.6,True)
    g=mix(5,*[(rng.random()*4.4,)+grain(rng.random()**2.4) for _ in range(900)]);save('rock',ring(g,4),.85,True,.35)
    b=rep(bp(pit(cut(src('tractor-idle'),1,8),.8),60,700),4.6);j=rep(bp(pit(cut(src('jackhammer-burst'),0,1.3),.5),40,900),4.6,.2);c=mix(4.6,*[(rng.random()*4.2,.12+.12*rng.random(),grain(.3+.5*rng.random())[1]) for _ in range(70)])
    save('belt',ring(b*.5+j*.8+c*1.6,4),.7,True,.25)
main()
