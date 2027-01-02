#!/usr/bin/env python3
"""A Légtámasz fúvókáinak hangja valódi felvételekből (v8.74, tulajdonosi döntés: hangos és valódi legyen) -> assets/snd/air_1..3.mp3.
Futtatás: python3 tools/airjet/sound.py [célmappa]   (kell: numpy, scipy, ffmpeg). Források: tools/airjet/hang/FORRAS.md.
Egy kilövés: a szelep koppanása, mély légütés, a kifúvás teste (lassított felvétel) és az éles sziszegés; a végén elhal, mint a légféké."""
import os,subprocess,sys,tempfile,numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
H=os.path.dirname(os.path.abspath(__file__));DIR=[os.path.join(H,'hang'),os.path.join(H,'../depot2/hang')];OUT=sys.argv[1] if len(sys.argv)>1 else os.path.normpath(os.path.join(H,'../../assets/snd'))
R=44100;TMP=tempfile.mkdtemp();C={}
def src(n):
    if n not in C:
        f=next(p for p in(os.path.join(d,n+'.mp3') for d in DIR) if os.path.exists(p));w=os.path.join(TMP,n+'.wav')
        subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-ac','1','-ar',str(R),w],check=True);a=wavfile.read(w)[1].astype(float)/32768;i=np.argmax(np.abs(a)>.02*np.abs(a).max());C[n]=a[max(0,i-60):]   # a fájl eleji csend nélkül
    return C[n]
def pit(a,q):i=np.arange(0,len(a)-1,q);return np.interp(i,np.arange(len(a)),a)   # q<1: mélyebb, hosszabb
def bp(a,lo=None,hi=None):
    if lo:a=sosfilt(butter(2,lo,'high',fs=R,output='sos'),a)
    if hi:a=sosfilt(butter(2,hi,'low',fs=R,output='sos'),a)
    return a
def nrm(a):return a/max(1e-9,np.abs(a).max())
def env(a,d,x):               # d másodpercig tart, utána x idő alatt elhal
    t=np.arange(len(a))/R;return a*np.where(t<d,1,np.exp(-(t-d)/x))
def mix(d,*P):
    o=np.zeros(int(d*R))
    for t,v,a in P:
        i=int(t*R);a=a[:max(0,len(o)-i)];o[i:i+len(a)]+=a*v
    return o
def yard(a):                  # rövid, szabadtéri visszaverődés
    y=a.copy()
    for t,g in((.061,.16),(.103,.1),(.157,.06)):k=int(t*R);y[k:]+=bp(a,None,2600)[:-k]*g
    return y
# változat: a két sziszegés, a test lassítása, a légütés hangolása
V=[('hiss-1','hiss-3',.5,.62),('hiss-2','hiss-1',.45,.55),('hiss-3','hiss-4',.55,.68)]
def shot(a,b,q,p):
    return yard(mix(.95,
        (0,.55,nrm(bp(pit(src('lock-latch'),1.1),250,7000))),                 # a szelep nyit
        (.004,.95,nrm(bp(pit(src('impactMining_002'),p),38,420))),              # a légütés: ezt inkább érezni
        (.01,1.0,nrm(env(bp(pit(src(a),q*.6),160,3200),.2,.11))),             # a kifúvás mély teste
        (.01,.7,nrm(env(bp(pit(src('whoosh-1'),.7),90,2600),.2,.12))),          # áramlási zúgás
        (.008,.85,nrm(env(bp(pit(src(b),q*1.5),700,9500),.19,.11))),            # a sziszegés
        (.008,.5,nrm(env(bp(src(a),2500,14000),.15,.09)))))            # a kitörés éle
def main():
    os.makedirs(OUT,exist_ok=True)
    for i,v in enumerate(V):
        a=shot(*v);a=a-a.mean();a=np.tanh(a*.34/np.sqrt((a[:int(.3*R)]**2).mean()));a=nrm(a)*.97;a[-int(.12*R):]*=np.linspace(1,0,int(.12*R))
        w=os.path.join(TMP,'o.wav');wavfile.write(w,R,(a*32767).astype(np.int16));f=os.path.join(OUT,f'air_{i+1}.mp3')
        subprocess.run(['ffmpeg','-v','error','-y','-i',w,'-ac','1','-ar','32000','-b:a','64k','-map_metadata','-1',f],check=True);print(f'air_{i+1}','%.2f mp'%(len(a)/R),os.path.getsize(f)//1024,'KB','rms %.2f'%np.sqrt((a[:int(.3*R)]**2).mean()))
main()
