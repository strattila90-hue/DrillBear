"""A gate.py munkaképeiből: assets/scene/yard_gate.webp; kiírja a data/yardgate.js SPR sorát. Az aknaszáj elülső feléhez a homok az udvar elülső csíkjából jön (yard_ground.webp)."""
import os,sys,importlib.util,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
HERE=os.path.dirname(os.path.abspath(__file__))
_s=importlib.util.spec_from_file_location('dbgate',os.path.join(HERE,'gate.py'));A=importlib.util.module_from_spec(_s);_s.loader.exec_module(A);S=A.S
def load(k):
    x0,w,z0,z1,y,p=A.Q[k];im=Image.open(S.OUT+'g_%s.png'%k).convert('RGBA');a=np.asarray(im,float)/255;a=a.copy();a[...,:3]=np.clip(a[...,:3]*np.array([1.10,1.0,.86]),0,1);a[...,:3]*=a[...,3:]
    n=(round(w*p),round((z1-z0)*p));a=np.stack([np.asarray(Image.fromarray(a[...,i].astype(np.float32)).resize(n,Image.LANCZOS)) for i in range(4)],-1).clip(0,1)
    a[...,:3]=np.where(a[...,3:]>1/255,a[...,:3]/np.maximum(a[...,3:],1/255),0).clip(0,1)
    if k not in('rail','fence'):   # a talajárnyék halvány maradéka és a kép széle lágyan elfogy
        q=a[...,3];q=np.where(q<.9,np.clip((q-.05)/.95,0,1),q);X=np.arange(n[0]);Y=np.arange(n[1])[::-1];e=np.clip(np.minimum(X,X[::-1])/14.,0,1)[None]*np.clip(Y/6.,0,1)[:,None];a[...,3]=q*np.where(q<.97,e,1)
    return a
def front(a):
    """az aknaszáj elülső fele: a gödör előtti homok a kép aljáig (a csík széle), rajta a kitúrt föld"""
    x0,w,z0,z1,y,p=A.Q['mf'];h,n=a.shape[:2];g=np.asarray(Image.open(os.path.join(S.DST,'yard_ground.webp')).convert('RGB'),float)/255;g=g[352:440,320:320+round(w*32)];z=z1-(np.arange(h)+.5)/p;x=x0+(np.arange(n)+.5)/p;b=np.zeros((h,n,4))
    r=np.clip(((1.45-z)*32-.5).round().astype(int),0,87);c=g[r][:,np.clip((np.arange(n)*32/p).astype(int),0,g.shape[1]-1)];dirt=gaussian_filter(np.random.default_rng(3).standard_normal((h,n)),2.2);dirt/=dirt.std();flat=c[z<-.35].mean((0,1));k=(z>-.42)[:,None,None];c=np.where(k,flat*(1+.05*dirt[...,None]),c);b[...,:3]=c*(1+.02*dirt[...,None])
    X,Z=np.meshgrid(x,z);yy=S.D*Z/(S.H-Z);hole=(X**2+yy**2)<2.42**2;m=(Z<0)&~hole&(np.abs(X)<3.9);s=np.clip((3.6+.25*np.sin(Z*9)-np.abs(X))/1.0,0,1);b[...,3]=gaussian_filter(m.astype(float),.5)*s*s*(3-2*s)*np.clip((Z+1.12)/.2,0,1)
    al=a[...,3:]*np.clip((Z+1.2)/.12,0,1)[...,None];o=b.copy();q=al+b[...,3:]*(1-al);o[...,:3]=np.where(q>0,(a[...,:3]*al+b[...,:3]*b[...,3:]*(1-al))/np.maximum(q,1e-6),0);o[...,3:]=q;return o
def foot():
    """épületek töve: talajárnyék és a falnak fújt homok; 16 m-enként ismétlődik"""
    p=22;w,h=16*p,round(1.3*p);x=(np.arange(w)+.5)/w*2*np.pi;z=.5-(np.arange(h)+.5)[:,None]/p;R=np.random.default_rng(8)
    d=.10+sum(a*np.sin(k*x+f) for k,a,f in((3,.05,1),(7,.04,2.2),(13,.03,.4),(29,.018,3),(61,.012,5)));g=np.asarray(Image.open(os.path.join(S.DST,'yard_ground.webp')).convert('RGB'),float)/255;c=g[70:100].mean((0,1));n=gaussian_filter(R.standard_normal((h,w)),(.7,1.4),mode='wrap');n/=n.std()
    s=np.clip((d-z)*p*.8,0,1)*np.clip((z+.30)/.22,0,1);k=np.where(z>0,.42*np.exp(-np.maximum(z,0)/.22),.46*np.exp(np.minimum(z,0)/.34)*np.clip((z+.8)/.3,0,1));al=s+k*(1-s);o=np.zeros((h,w,4));o[...,:3]=np.clip(c*(1-.30*np.exp(-np.abs(z-d)/.12))[...,None]*(1+.07*n[...,None]),0,1)*(s/np.maximum(al,1e-6))[...,None];o[...,3]=al;return o
def run():
    A.Q['ft']=(0,16,-.8,.5,0,22)
    T={k:foot() if k=='ft' else load(k) for k in A.Q};T['mf']=front(T['mf']);W=1024;X=Y=rh=0;P=np.zeros((2400,W,4));out=[]
    for k in sorted(T,key=lambda k:-T[k].shape[0]):
        a=T[k];h,w=a.shape[:2]
        if X+w>W:X=0;Y+=rh+4;rh=0
        P[Y:Y+h,X:X+w]=a;q=A.Q[k];out.append('%s:F([%d,%d,%d,%d,%g,%g,%g,%g])'%(k,X,Y,w,h,q[0],q[1],round(q[3]-q[2],3),-q[2]));X+=w+4;rh=max(rh,h)
    hh=Y+rh;hh+=hh%2;f=S.DST+'yard_gate.webp';Image.fromarray((P[:hh]*255+.5).astype('uint8'),'RGBA').save(f,quality=86,method=6);print((W,hh),os.path.getsize(f)//1024,'KB');print(' SPR:F({'+',\n  '.join(out)+'}),')
