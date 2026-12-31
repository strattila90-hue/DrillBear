# Valódi, CC0-s felvételek (hang/, forrás: hang/FORRAS.md) betöltése és elhelyezése: S(név) a felvétel, smp() egy leütés a csúcsához igazítva, tex() végtelen szövet szemcsékből, változó tempóval.
import os,subprocess,numpy as np
from scipy.signal import butter,sosfilt
R=44100;H=os.path.join(os.path.dirname(os.path.abspath(__file__)),'hang');_C={}
def S(n):
  if n not in _C:x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{H}/{n}.mp3','-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float);_C[n]=x/np.abs(x).max()
  return _C[n]
def pitch(x,r):return np.interp(np.arange(int((len(x)-1)/r))*r,np.arange(len(x)),x)
def flt(x,lo=0,hi=0):
  if lo:x=sosfilt(butter(2,lo,'highpass',fs=R,output='sos'),x)
  if hi:x=sosfilt(butter(2,hi,fs=R,output='sos'),x)
  return x
def cut(n,a=0,b=None,r=1,lo=0,hi=0,out=.03):# a..b mp a felvételből, r: lejátszási sebesség (kisebb: mélyebb, nagyobb test)
  x=S(n);x=x[int(a*R):int(b*R) if b else None].copy();x=flt(pitch(x,r),lo,hi);k=min(len(x),int(.002*R));x[:k]*=np.arange(k)/k;k=min(len(x),int(out*R));x[-k:]*=np.arange(k)[::-1]/k;return x/max(1e-6,abs(x).max())
def onset(x,th=.45):return int(np.argmax(abs(x)>th*abs(x).max()))# a leütés pillanata
def tex(n,T,rate,rng,a=0,b=None,L=.34,lo=0,hi=0):# T mp hosszú, sosem ismétlődő szövet; rate(t): sebesség
  x=S(n);x=flt(x[int(a*R):int(b*R) if b else None],lo,hi);x=x/x.std();N=int(T*R)+1;o=np.zeros(N+int(L*R)+9);g=int(L*R);h=g//2;w=np.sin(np.pi*(np.arange(g)+.5)/g);i=0
  while i<N:
    r=float(rate(i/R));m=int(g*r)+2;s=rng.integers(0,max(1,len(x)-m));o[i:i+g]+=np.interp(np.arange(g)*r,np.arange(min(m,len(x)-s)),x[s:s+m])*w;i+=h
  o=o[:N];return o/o.std()
