"""Festett géptest, 2. lépés: a tools/paint/render.py képeiből szintenkénti festett képek.
Futtatás: IN=/tmp/p OUT=assets/paint python3 tools/paint/levels.py [body|jak] [szint …]   (a szintek anyaga: tools/ladder.py, tools/machskin.py)"""
import os,sys,numpy as np
sys.dont_write_bytecode=True
from multiprocessing import Pool
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[D,D+'/..']
import brush,machskin as ms
IN=os.environ.get('IN','/tmp/p');OUT=os.environ.get('OUT','assets/paint');X0,Y0=-14.6,-4.8
rd=lambda n:np.asarray(Image.open(f'{IN}/{n}.png').convert('RGBA'),float)/255
HX=ms.HX;lum=ms.lum
def level(a,m,l,seed,hull=(.03,.62)):
    """a: számolt kép, m: anyagtérkép (vörös = a szint féme, zöld = meleg színű rész)"""
    al=a[...,3];V=lum(a[...,:3]);h,w=V.shape;px=w/18.25;R=(m[...,0]*m[...,3])[...,None];G=(m[...,1]*m[...,3]*(1-m[...,0]))[...,None];sel=(R[...,0]>.5)&(al>.9)
    q=np.quantile(V[sel],[.03,.985]);t=np.clip((V-q[0])/(q[1]-q[0]),0,1)**.82
    P=ms.pats(h,w,px/64,seed);k=max(1,px/64);e=ms.w.blur(np.abs(V-ms.w.blur(V,2*k)),3*k);dm=1-np.clip((e-.014)/.02,0,1)   # a minták csak a sima lapokra kerülnek
    if l==9:   # az izzó erek mindenhol egyforma vékonyak: a cellahatár valódi távolsága (a mező meredeksége két közeli cella között lapos, ott az ér szétterülne)
        g=np.hypot(*np.gradient(P['vn']))*k;P['vn']=P['vn']*2/np.clip(g,.25,2)
    o=ms.mat(l,a[...,:3],t,P,np.full((h,w,1),.96),np.ones((h,w)),None,dm)
    c=a[...,:3]
    if l<2:   # a két első szinten a réz is fakó és rozsdás
        r=np.clip((P['M']-(.42,.55)[l])*4,0,1)[...,None];c=c*(1-r*.55)+HX('#8a4a22')*(.25+t[...,None])*r*.55;c=c*(.86,.93)[l]
    elif l in(5,6):c=c*np.array([.86,.84,.86])
    elif l in(7,8):c=c*np.array([.66,.72,.8])
    elif l==9:c=ms.mat(9,c,t,P,np.full((h,w,1),.5),np.ones((h,w)),None,dm*.5)
    f=lambda o:ms.dusk(ms.matt(np.clip(np.dstack([o,al]),0,1),l==9),l)[...,:3];o=f(o)*(1.25 if l<2 else 1.12)
    if l==9:u=np.exp(-P['vn']/(9*k))[...,None]*HX('#ff5a12')*.42;o=o+u;c=f(c)+u   # ugyanaz a sötét, matt szín, mint a fejé (tools/machskin.py)
    i=a[...,:3]*{0:.8,1:.9}.get(l,1.);o=i*(1-np.clip(R+G,0,1))+o*R+c*G;return np.dstack([np.clip(o,0,1),al])
def small(a,k):
    """kicsinyítés k arányban, az átlátszó szélek színe nélkül"""
    if k==1:return a
    h,w=a.shape[:2];H,W=round(h*k),round(w*k);p=np.dstack([a[...,:3]*a[...,3:],a[...,3]]);q=np.dstack([np.asarray(Image.fromarray(np.float32(p[...,i])).resize((W,H),Image.LANCZOS)) for i in range(4)]);return np.clip(np.dstack([q[...,:3]/np.maximum(q[...,3:],1e-3),q[...,3]]),0,1)
def save(a,n,q=86):Image.fromarray((np.clip(a,0,1)*255).round().astype('uint8')).save(f'{OUT}/{n}.webp',quality=q,method=6,alpha_quality=92)
BOX=(-14.6,-2.95,13.1,5.2)   # a testkép kivágása (x, y, szélesség, magasság, m): data/paintbody.js IMG
ZX0,ZX1,ZR,ZGAP,ZLW=-14.45,-1.62,2.16,.1,.8   # a páncélkép beosztása: data/machskin.js JKT; a jobb szélen külön egy lamella
def cut(a,x0,y0,w,h,px):
    """kivágás törtképpontos eltolással is pontosan"""
    import cv2
    p=np.dstack([a[...,:3]*a[...,3:],a[...,3]]).astype(np.float32);M=np.float32([[1,0,-(x0-X0)*px],[0,1,-(y0-Y0)*px]]);q=cv2.warpAffine(p,M,(w,h),flags=cv2.INTER_CUBIC);q=np.clip(q,0,1).astype(float);return np.dstack([np.clip(q[...,:3]/np.maximum(q[...,3:],1e-3),0,1),q[...,3]])
def one(j):
    k,l=j;a=rd(k);px=a.shape[1]/18.25
    if k=='body':
        o=brush.paint(level(cut(a,BOX[0],BOX[1],round(BOX[2]*px),round(BOX[3]*px),px),cut(rd('mask'),BOX[0],BOX[1],round(BOX[2]*px),round(BOX[3]*px),px),l,8),px,BOX[1]);return save(o,f'b{l+1}')
    W,H,g,L=round((ZX1-ZX0)*px),round(2*ZR*px),round(ZGAP*px),round(ZLW*px);y=(np.arange(H)+.5)/px-ZR;x=np.arange(W)/px+ZX0
    o=brush.paint(level(cut(a,ZX0,-ZR,W,H,px),cut(rd('jakm'),ZX0,-ZR,W,H,px),l,31),px,-ZR);n=8*L   # a szelet széles vásznon készül, mert a minták rajzolója keskeny képen nem talál elég helyet
    m=brush.paint(level(cut(rd('lam'),-8-n/px/2,-ZR,n,H,px),cut(rd('lamm'),-8-n/px/2,-ZR,n,H,px),l,12),px,-ZR,outline=False)[:,(n-L)//2:(n-L)//2+L]
    # a fedélzeti szelep nyílása (itt fúj ki a gáz), és a tető árnyéka a gép oldalán
    Y,X=np.meshgrid(y,x,indexing='ij');d=np.maximum(np.abs(X+9.77)-.16,0)**2+(Y+1.685)**2;r=np.sqrt(d);o[...,:3]=np.where((r<.1)[...,None],np.where((r<.065)[...,None],.03,.34),o[...,:3])
    sh=.55*np.clip(1-(Y+1.37)/.36,0,1)*(Y>-1.42)*(X>-13.5)*(X<-1.86)*~((X>-5.75)&(X<-4.35));al=o[...,3];o[...,:3]=o[...,:3]*al[...,None]/np.maximum(al+sh*(1-al),1e-3)[...,None];o[...,3]=al+sh*(1-al)
    save(np.concatenate([o,np.zeros((H,g,4)),m],1),f'z{l+1}',74)
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True);A=sys.argv[1:];K=[k for k in('body','jak') if k in A] or ['body','jak'];L=[int(v)-1 for v in A if v.isdigit()] or list(range(10))
    with Pool(4) as p:p.map(one,[(k,l) for l in L for k in K],1)
