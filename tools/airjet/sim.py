#!/usr/bin/env python3
"""A Légtámasz légsugarának képe (v8.74): egy rövid, hideg levegőlökés térbeli áramlástani számítása, 30 kocka -> assets/scene/airjet.webp (5 oszlop, 6 sor, 300x120-as kockák).
Ugyanaz a számítás, mint a tools/boom/jet.py, égés nélkül; a léptető a tools/boom/adv.c. Kell: numpy, scipy, Pillow, gcc. Futtatás: python3 tools/airjet/sim.py [munkamappa]
A kép bal széle a fúvóka; a helye és mérete a játékban: data/airbrace.js JET."""
import os,subprocess,sys,tempfile
H=os.path.dirname(os.path.abspath(__file__));WD=sys.argv[1] if len(sys.argv)>1 else tempfile.mkdtemp();os.makedirs(WD,exist_ok=True)
if not os.path.exists(WD+'/adv.so'):subprocess.run(['gcc','-O3','-march=native','-ffast-math','-shared','-fPIC','-o',WD+'/adv.so',H+'/../boom/adv.c','-lm'],check=True)
import numpy as np, ctypes as ct, scipy.fft as F, scipy.ndimage as N, time
nx,ny,nz=200,80,56;f32=np.float32;NF=30;ON=13
L=ct.CDLL(WD+'/adv.so');fp=ct.POINTER(ct.c_float);P=lambda a:a.ctypes.data_as(fp)
X,Y,Z=np.meshgrid(np.arange(nx),np.arange(ny),np.arange(nz),indexing='ij');X=X.astype(f32);Y=(Y-ny/2).astype(f32);Z=(Z-nz/2).astype(f32);R=np.sqrt(Y*Y+Z*Z)
U,RN=13.5,3.1;inl=(np.exp(-(R/RN)**4)*np.exp(-((X-4)/3.5)**2)).astype(f32)
v=[np.zeros((nx,ny,nz),f32) for _ in range(3)];T=np.zeros_like(X);so=np.zeros_like(X);fu=np.zeros_like(X)
kx=F.fftfreq(nx)[:,None,None]*2*np.pi;ky=F.fftfreq(ny)[None,:,None]*2*np.pi;kz=F.rfftfreq(nz)[None,None,:]*2*np.pi
sx,sy,sz=np.sin(kx),np.sin(ky),np.sin(kz);k2=(sx*sx+sy*sy+sz*sz).astype(f32);k2[k2<1e-6]=1
def proj(v,div):
    h=[F.rfftn(a,workers=4) for a in v];d=1j*(sx*h[0]+sy*h[1]+sz*h[2])-F.rfftn(div,workers=4);p=d/k2
    return [F.irfftn(h[i]+1j*s*p,s=(nx,ny,nz),workers=4).astype(f32) for i,s in enumerate((sx,sy,sz))]
def grad(a):return [(np.roll(a,-1,i)-np.roll(a,1,i))*.5 for i in range(3)]
ED=np.clip(np.minimum(np.minimum((nx-1-X)/22,(ny/2-np.abs(Y))/9),(nz/2-np.abs(Z))/9),0,1)**.5;ED=ED.astype(f32);rng=np.random.default_rng(9);ph=rng.uniform(0,6.28,(2,6));t0=time.time();fr=0
for st in range(NF*3):
    on=1. if st<ON*3 else 0.
    if on:
        w=[sum(np.sin(st*(.55+.37*i)+ph[q,i])/(1+i*.4) for i in range(6))*.09 for q in(0,1)]
        for k,q in((0,U),(1,U*w[0]),(2,U*w[1])):v[k]=v[k]*(1-inl)+q*inl
        T=np.maximum(T,inl)
    div=(T*np.clip(1-X/40,0,1)*.018).astype(f32)  # a kifúvásnál táguló levegő
    v[1]+=T*.006                                    # a hideg levegő nehezebb
    g=[grad(a) for a in v];w=[g[2][1]-g[1][2],g[0][2]-g[2][0],g[1][0]-g[0][1]];wm=np.sqrt(w[0]**2+w[1]**2+w[2]**2)+1e-6;e=grad(wm);em=np.sqrt(e[0]**2+e[1]**2+e[2]**2)+1e-5;e=[a/em for a in e];c=.6*np.clip((X-8)/30,0,1)
    v[0]+=c*(e[1]*w[2]-e[2]*w[1]);v[1]+=c*(e[2]*w[0]-e[0]*w[2]);v[2]+=c*(e[0]*w[1]-e[1]*w[0])
    v=proj(v,div);v=[np.clip(a,-15,15)*(.4+.6*ED)*.994 for a in v]
    I=[np.ascontiguousarray(a,f32) for a in(*v,T,so,fu)];O=[np.empty_like(T) for _ in I]
    L.adv(P(I[0]),P(I[1]),P(I[2]),ct.c_float(1.0),nx,ny,nz,6,(fp*6)(*[P(a) for a in I]),(fp*6)(*[P(a) for a in O]));v=O[:3];T,so,fu=[a*ED for a in O[3:]]
    T*=.99 if on else .965                        # a pára elpárolog
    if st%3==2:
        d=np.clip(T,0,1);ab=d*.34;tr=np.exp(-np.cumsum(ab,-1));al=1-tr[...,-1]
        # fény felülről-balról: ami fölötte van, árnyékol
        sh=np.exp(-np.cumsum(d,1)*.05);li=(tr*ab*(.62+.38*sh)).sum(-1)/np.maximum(al,1e-4)
        np.save(WD+f'/c_{fr:02d}.npy',np.stack([li,al],-1).transpose(1,0,2).astype(f32));fr+=1

# a kockák egy lapon: átlátszó, hűvös fehér pára
from PIL import Image
o=Image.new('RGBA',(1500,720),(0,0,0,0))
for i in range(NF):
    a=np.load(WD+f'/c_{i:02d}.npy');al=np.clip(a[...,1]*1.15,0,1);l=np.clip(a[...,0],0,1)
    o.paste(Image.fromarray(np.dstack([l*238,l*244,np.clip(l*252+4,0,255),al*255]).clip(0,255).astype(np.uint8),'RGBA').resize((300,120),Image.LANCZOS),((i%5)*300,(i//5)*120))
o.save(os.path.normpath(H+'/../../assets/scene/airjet.webp'),quality=62,alpha_quality=72,method=6);print('kész',round(time.time()-t0,1))
