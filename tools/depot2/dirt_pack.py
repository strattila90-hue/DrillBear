"""Bányapor és sár (v8.45) a Depó képeire: python3 tools/depot2/dirt_pack.py [ground|mud|wall] – az udvar (ground.webp) sáros keréknyomokkal és homokfoltokkal, a gép sárrétege (mud.webp), a támfal alsó, poros sávja (apron.webp; az oblique_pack.py után).
Az udvar tiszta képe az első futáskor az out/o_ground.png-be kerül, mindig abból készül az új. A minták a játék ismétlődéséhez igazodnak (udvar: 32 m)."""
import os
import numpy as np
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__));O=os.path.join(H,'out');A=os.path.join(H,'..','..','assets','depot2');K=56
sm=lambda a,b,v:(lambda q:q*q*(3-2*q))(np.clip((v-a)/(b-a),0,1))
def fbm(w,h,cx,cy,oc,seed,per):
    """vízszintesen per képpontonként ismétlődő zaj; cx, cy: a foltok mérete képpontban"""
    r=np.random.default_rng(seed);o=np.zeros((h,w));a=1.;t=0
    for i in range(oc):
        nx=max(2,round(per/cx*2**i));ny=int(h/cy*2**i)+3;g=r.uniform(-1,1,(ny,nx));x=np.arange(w)/per*nx;y=np.arange(h)/cy*2**i;xi=x.astype(int);yi=y.astype(int);fx=x-xi;fy=y-yi;fx=fx*fx*(3-2*fx);fy=(fy*fy*(3-2*fy))[:,None]
        p=lambda j,k:g[np.ix_(yi+j,(xi+k)%nx)];o+=a*((p(0,0)*(1-fx)+p(0,1)*fx)*(1-fy)+(p(1,0)*(1-fx)+p(1,1)*fx)*fy);t+=a;a*=.55
    return o/t*1.7
def arr(p):return np.asarray(Image.open(p).convert('RGBA')).astype(float)
def save(a,n,q):f=os.path.join(A,n+'.webp');Image.fromarray(np.clip(a,0,255).astype('uint8'),'RGBA').save(f,'WEBP',quality=q,alpha_quality=50,method=6);print(n,a.shape[1],a.shape[0],os.path.getsize(f)//1024,'KB')
def light(h,k):gy,gx=np.gradient(h);return np.clip(1+k*(gx*.7+gy*1.1),.45,1.5)   # a fény balról fentről jön: az emelkedő oldal világos
def ground():
    f=os.path.join(O,'o_ground.png')
    if not os.path.exists(f):Image.open(os.path.join(A,'ground.webp')).convert('RGBA').save(f)
    a=arr(f);h,w=a.shape[:2];P=32*K;x=np.arange(w)[None,:];y=np.arange(h)[:,None]
    n1=fbm(w,h,230,46,4,1,P);n2=fbm(w,h,60,13,4,2,P);n3=fbm(w,h,7,3,2,3,P)
    z=np.clip(.75*n1+.45*n2-.16,-.2,1)                               # szórt homok
    for c,s in((208,11),(268,9),(386,10)):z=np.maximum(z,(.55+.5*n1+.25*n2)*np.exp(-((y-c)/s)**2)-.12)   # a szegélyek tövében
    m=np.zeros((h,w));T=np.zeros((h,w))
    for c,s in((300,.0),(324,.0),(352,2.),(374,2.)):                 # két sáv, sávonként két abroncsnyom
        q=np.abs(y-(c+5*np.sin(2*np.pi*x/P*2+s)+2*np.sin(2*np.pi*x/P*5+s)));inn=1-sm(6,9,q);wet=inn*sm(-.65,.35,n1+.45*n2+.1);tr=.5+.5*np.sign(np.sin(2*np.pi*(x/P*P/8.+q*.09)));m=np.maximum(m,wet*(.45+.5*tr));T=np.maximum(T,wet*tr);z=np.maximum(z,(.36+.3*n2)*np.exp(-((q-11)/2.6)**2)*sm(-.5,.3,n1+.2)-.02)
    al=sm(-.05,.5,z)*.72;L=light(z*6+n3*.4,.2)[...,None];sand=np.array([98,82,64.])*(1+.1*n3+.12*n2)[...,None]*L
    a0=a[...,:3].mean(-1,keepdims=True);env=np.clip(.62+a0/160,.6,1.25)   # a lámpák fénye a homokon is látszik
    b=a[...,:3]*(1-al[...,None])+sand*env*al[...,None];M=np.array([46,33,24.])*(1+.2*n3)[...,None]*env*light(T*2.,.25)[...,None];m=(m*.82)[...,None];a[...,:3]=b*(1-m)+M*m;save(a,'ground',76)
def mud():
    # a gép alsó részére: alul összefüggő, feljebb fröccsenés; 16 x 3,6 m
    w,h=960,216;P=w;n1=fbm(w,h,90,40,4,11,P);n2=fbm(w,h,18,16,4,12,P);n3=fbm(w,h,4,4,2,13,P);y=(np.arange(h)/h)[:,None]
    z=n1*.4+n2*.55+(y-.62)*2.1;al=sm(-.05,.45,z)*.72;r=np.random.default_rng(3);yy,xx=np.mgrid[0:h,0:w]
    for i in range(420):   # cseppek
        q=r.random()**.6;cy=int(h*q);cx=int(r.integers(4,w-4));s=r.uniform(.9,3.1)*(.5+.7*q);a,b=max(0,cy-9),min(h,cy+9);c,d=max(0,cx-9),min(w,cx+9);e=np.hypot((xx[a:b,c:d]-cx)*1.15,(yy[a:b,c:d]-cy)*.8);al[a:b,c:d]=np.maximum(al[a:b,c:d],(1-sm(s*.7,s*1.3,e))*(.35+.45*q))
    c=np.array([112,86,60.])*(1+.18*n3+.2*n1)[...,None]*light(z*6+n3*.4,.2)[...,None];o=np.zeros((h,w,4));o[...,:3]=c;o[...,3]=al*sm(0,.12,y)*255;save(np.asarray(Image.fromarray(np.clip(o,0,255).astype('uint8'),'RGBA').resize((640,144),Image.LANCZOS)).astype(float),'mud',62)
def wall():
    # poros, sárral fröccsentett alsó sáv: a padló vonala y = 9,3 m-nél
    a=arr(os.path.join(A,'apron.webp'));h,w=a.shape[:2];K=72;P=round(24.6*K);fl=566;n1=fbm(w,h,150,60,4,21,P);n2=fbm(w,h,16,34,4,22,P);y=(fl-np.arange(h))[:,None]/K
    k=np.where(y>0,np.exp(-np.maximum(0,y)/(1.15+.5*n1.clip(-1,1)))*(.36+.26*n2),0).clip(0,.55);top=.14*sm(.1,.8,n1+.4*n2)*(y>0);k=np.maximum(k,top)[...,None];a[...,:3]*=1-k+k*np.array([.66,.545,.41]);save(a,'apron',64)
import sys
for f in sys.argv[1:] or('ground','mud','wall'):globals()[f]()   # csak a megadott rész: ground, mud, wall
