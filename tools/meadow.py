"""DrillBear – v8.22: a felszín festett rétje és kopott betonja (js/hd2dslab.js) a játék saját gyepképéből.
Használat: python3 tools/meadow.py  ->  assets/scene/meadow.webp (1024×720)
A kép 24 m széles, vízszintesen ismétlődik. Felül 10 sor (60 képpont magas), hátulról előre: a sor alsó része zárt fű, a felső szálai a mögötte lévőre lógnak.
A 6–7. sor a földút. Alul 120 képpont: a beton, felül a hátsó, alul az elülső széle. A méretek a data/theme.js HSLAB.MEADOW számaival egyeznek."""
import os
import numpy as np
from PIL import Image
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));W,CH,N,CN=1024,60,10,120;R=np.random.default_rng(822)
turf=np.asarray(Image.open(ROOT+'/assets/gfx/ground_turf.png').convert('RGBA'),float)/255
def noise(w,h,cx,cy):
    """sima zaj 0…1, mindkét irányban körbeérő"""
    g=R.random((cy,cx));x=np.arange(w)*cx/w;y=np.arange(h)*cy/h;i=x.astype(int);j=y.astype(int);u=x-i;v=(y-j)[:,None];u=u*u*(3-2*u);v=v*v*(3-2*v)
    a=lambda q,p:g[(j+q)%cy][:,(i+p)%cx];return (a(0,0)*(1-u)+a(0,1)*u)*(1-v)+(a(1,0)*(1-u)+a(1,1)*u)*v
def fbm(w,h,cx,cy,o=4):return sum(noise(w,h,cx<<k,max(1,cy<<k))*.5**k for k in range(o))/sum(.5**k for k in range(o))
def over(D,S,x0,y0):
    """S (h,w,4) a D-re, vízszintesen körbeérve"""
    h,w=S.shape[:2];ys=np.arange(h)+y0;ok=(ys>=0)&(ys<D.shape[0]);S=S[ok];ys=ys[ok];xs=(np.arange(w)+x0)%D.shape[1];d=D[np.ix_(ys,xs)];a=S[...,3:];o=a+d[...,3:]*(1-a)
    c=(S[...,:3]*a+d[...,:3]*d[...,3:]*(1-a))/np.maximum(o,1e-6);D[np.ix_(ys,xs)]=np.concatenate([c,o],-1)
def size(a,w,h):
    p=a.copy();p[...,:3]*=p[...,3:];p=np.stack([np.asarray(Image.fromarray(p[...,k].astype(np.float32)).resize((w,h),Image.LANCZOS)) for k in range(4)],-1).astype(float);p[...,:3]/=np.maximum(p[...,3:],1e-4);return p.clip(0,1)
GR=turf[86:146].copy();fade=np.clip((60-np.arange(60))/16,0,1);GR[...,3]*=fade[:,None]          # a fűszálak, alul a földbe olvadva
SO=turf[176:250]                                                                                  # a föld, köves
def tone(c,sat,mul):
    l=(c*[.3,.59,.11]).sum(-1,keepdims=True);return np.clip((l+(c-l)*sat)*mul,0,1)
rows=[]
for i in range(N):
    u=(i+.5)/N;D=np.zeros((CH,W,4));road=i in(6,7);k=.25+.17*u
    if road:
        s=size(SO,round(512*.5),40)
        D[24:,:,3]=1;D[24:,:,:3]=.3
        for q in range(4):over(D,s[:36],q*256+(97 if i==7 else 0),24)
        m=fbm(W,CH-24,12,2)[...,None];D[24:,:,:3]=tone(D[24:,:,:3],.75,1.28)*(.8+.4*m)
        yy=np.arange(CH-24)[:,None];rut=np.exp(-((yy-(14 if i==6 else 12))/3.2)**2)*(.7+.6*fbm(W,CH-24,20,1));D[24:,:,:3]*=(1-.34*np.clip(rut,0,1))[...,None]
        gw,y1=round(512*k*.7),34 if i==6 else 0
        if i==6:                                                                                  # a túlsó szegélyen ritkás fű
            g=size(GR,gw,round(60*k*.7))
            for q in range(60):over(D,g[:,(a:=int(R.integers(0,gw-26))):a+26],int(R.integers(0,W)),24-g.shape[0]+int(R.integers(2,7)))
    else:
        g=size(GR,round(512*k),round(60*k));gh,gw=g.shape[:2];D[26:,:,3]=1;D[26:,:,:3]=[.13,.21,.07]
        for y in range(26-gh+5,CH-gh+12,max(3,round(5*k/.4))):
            x=int(R.integers(0,W))
            while True:                                                                           # rövid, eltolt darabokból, hogy ne ismétlődjön
                w=int(R.integers(40,min(110,gw-2)));a=int(R.integers(0,gw-w));p=g[:,a:a+w].copy();e=np.minimum(1,np.minimum(np.arange(w)+1,w-np.arange(w))/7);p[...,3]*=e;p[...,:3]*=.8+.4*R.random();over(D,p,x,y+int(R.integers(-2,3)));x+=round(w*.72)
                if x>W*2:break
        m=fbm(W,CH,8,1)[...,None];D[...,:3]*=.62+.76*m                                            # foltos fény és árnyék
        dry=np.clip((fbm(W,CH,6,1)-.5)*4,0,1)[...,None]*.45;D[...,:3]=D[...,:3]*(1-dry)+(D[...,:3].mean(-1,keepdims=True)*[1.28,1.12,.62])*dry
    c=tone(D[...,:3],.74,1.02);hz=.42*(1-u)**1.6;D[...,:3]=c*(1-hz)+np.array([.44,.5,.44])*hz;rows.append(D)
# beton: foltok, kopás, olaj, hajszálrepedések; hátrafelé sötétebb
v=np.linspace(0,1,CN)[:,None];b=.80+.30*(fbm(W,CN,7,3)-.5)+.16*(fbm(W,CN,40,12,3)-.5)+.07*(R.random((CN,W))-.5);oil=np.clip((fbm(W,CN,9,3)-.63)*5,0,1)*.4;b*=(1-oil)*(.74+.3*v)
C=np.clip(b[...,None]*np.array([.5,.475,.435])*1.12,0,1)
for q in range(16):                                                                               # repedések
    x,y=R.random()*W,R.random()*CN;a=R.random()*6.28
    for s in range(int(R.integers(20,90))):
        a+=(R.random()-.5)*.9;x+=np.cos(a)*1.4;y+=np.sin(a)*.6
        if 0<=y<CN:C[int(y),int(x)%W]*=.62
out=np.concatenate([np.concatenate(rows),np.dstack([C,np.ones((CN,W))])]);im=Image.fromarray((out*255+.5).astype(np.uint8));f=ROOT+'/assets/scene/meadow.webp';im.save(f,quality=80,alpha_quality=80,method=6);print(im.size,os.path.getsize(f)//1024,'KB')
