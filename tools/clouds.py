#!/usr/bin/env python3
"""Felhők egyenes vágás nélkül (v8.75) -> assets/scene/sky_clouds.webp.
Futtatás: python3 tools/clouds.py [célfájl]   (kell: numpy, scipy, pillow).
A tools/sky_clouds_src.webp négy cellája egy széles festményből van kivágva, a két oldalán 90 képpontos, egyenes elhalványítással: ez az égen levágott szélnek látszott.
Itt minden cella mindkét oldalán a legkisebb költségű út keresi meg, hol ér véget a felhő: átlátszó égen vagy a festett gomolyok körvonalán halad, ami kívül esik, elmarad, a többi visszakapja az eredeti fedettségét."""
import os,sys,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as gf,gaussian_gradient_magnitude as ggm,label,distance_transform_edt as edt
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
H=os.path.dirname(os.path.abspath(__file__));SRC=os.environ.get('SRC') or os.path.join(H,'sky_clouds_src.webp');OUT=sys.argv[1] if len(sys.argv)>1 else os.path.join(H,'../assets/scene/sky_clouds.webp')
CW,CH,FADE=512,256,90                       # egy cella mérete, az eredeti elhalványítás szélessége
BAND=(26,200)                               # a cella szélétől ilyen távol keresi a felhő végét
def cut(a,l):
    """a: a fedettség (0–1), l: a fényesség, mindkettő úgy tükrözve, hogy a vágott szél a jobb oldalon legyen; vissza: a megmaradó rész maszkja"""
    x0,x1=CW-BAND[1],CW-BAND[0];A=a[:,x0:x1];n,m=A.shape
    L=gf(l,1.6);gx=np.gradient(L,axis=1)[:,x0:x1];g=ggm(l,1.6)[:,x0:x1]
    k=np.clip((g*.55+np.clip(-gx,0,None)*1.1)/7,0,1)         # körvonal: belül világos, kívül sötétebb gomoly
    u=np.linspace(0,1,m)[None,:];yy=np.linspace(0,1,n)[:,None]
    c=A*(1.02-k)**2*3+.012+A*.35*np.abs(u-(.35+.5*yy))        # fent beljebb, lent kijjebb: a felhő alja szélesebb
    I=np.arange(n*m).reshape(n,m);R,C,V=[],[],[]
    for dy,dx in((1,0),(1,1),(1,-1),(0,1),(0,-1)):
        s=(slice(0,n-dy),slice(max(0,-dx),m-max(0,dx)));t=(slice(dy,n),slice(max(0,dx),m-max(0,-dx)))
        R.append(I[s].ravel());C.append(I[t].ravel());V.append(((c[s]+c[t])/2*np.hypot(dx,dy)).ravel())
    S=n*m;R.append(np.full(m,S));C.append(I[0]);V.append(np.full(m,1e-6))
    G=coo_matrix((np.concatenate(V),(np.concatenate(R),np.concatenate(C))),shape=(S+1,S+1)).tocsr()
    d,p=dijkstra(G,indices=S,return_predecessors=True);j=int(np.argmin(d[I[-1]]));q=I[-1,j];W=np.zeros((n,m),bool)
    while q!=S and q>=0:W[q//m,q%m]=True;q=p[q]
    f,_=label(~W);M=np.ones((n,CW));B=(f==f[n//2,0])|(f==f[0,0])|(f==f[-1,0]);M[:,x0:x1]=B;M[:,x1:]=0
    return M
def base(a,M):
    """a felhő alja a jobb oldalon nem függőlegesen ér véget: a legkiállóbb gomolya alatt ívben, puha, foszlós széllel húzódik beljebb"""
    f,_=label(a*(M>.5)>.45);big=f==1+int(np.argmax(np.bincount(f.ravel())[1:]));near=gf(big.astype(float),3)>.04   # csak a fő felhőtömb
    X=np.where(big,np.arange(CW),0).max(1).astype(float);lo=CH//2-10;y0=lo+int(np.argmax(gf(X[lo:],2)));o=a.copy();rn=np.random.default_rng(7)
    N=gf(rn.random((CH,CW)),(3,7));N=(N-N.min())/(N.max()-N.min())-.5;N2=gf(rn.random((CH,CW)),(1.2,4));N2=(N2-N2.min())/(N2.max()-N2.min())-.5;lb=max([y for y in range(y0,CH) if X[y]>CW*.6] or [y0]);K=max(12,lb-y0)
    for y in range(y0,CH):
        u=min(1,(y-y0)/K);xb=X[y0]+3-66*u**1.5;r=4+14*u;q=np.clip((xb-np.arange(CW)+N[y]*34*u+N2[y]*12*u)/r+.5,0,1);q=q*q*(3-2*q);o[y]=np.where(near[y],o[y]*q,o[y])
    return o
def cell(c):
    a=c[...,3]/255.;d=np.minimum(np.arange(CW),CW-1-np.arange(CW))[None,:]/FADE;a=np.clip(a/np.clip(d,.2,1),0,1);l=c[...,:3].mean(2)*a+120*(1-a)
    M=cut(a,l)*cut(a[:,::-1],l[:,::-1])[:,::-1]
    e=edt(M>.5);s=np.clip((gf(M,1.3)-.28)/.5,0,1)            # a vágott szél 2–3 képponton lágyul
    a=base(a,M);a=base(a[:,::-1],M[:,::-1])[:,::-1]
    v=np.clip((.62-gf(a,2))/.3,0,1)*np.clip(1-e/34,0,1);a=a*(1-v)   # a vékony fátyol lassan, távolabb hal el
    o=c.copy().astype(float);w=(np.clip(1-e/7,0,1)*(M>.5)*np.clip(gf(a,2)*2-1,0,1))[...,None]*.45
    o[...,:3]=o[...,:3]*(1-w)+np.array((226,229,228))*w       # halvány perem, mint a festett gomolyokon
    a=a*s;h=np.clip((gf(a,3)-.03)/.2,0,1);a=a*h*h*(3-2*h);o[...,3]=a*255
    # a magányos, apró foszlányok a vágás mellett elmaradnak
    f,n=label(o[...,3]>40);z=np.bincount(f.ravel());t=edt(M>.5)
    for i in range(1,n+1):
        q=f==i
        if z[i]<700 and t[q].min()<3:o[...,3][q]=0
    return o
def main():
    s=np.array(Image.open(SRC).convert('RGBA'));o=np.zeros(s.shape)
    for i in range(4):y,x=i//2*CH,i%2*CW;o[y:y+CH,x:x+CW]=cell(s[y:y+CH,x:x+CW])
    for i in range(4):                       # ellenőrzés: egyik cella széléhez sem ér felhő
        y,x=i//2*CH,i%2*CW;q=o[y:y+CH,x:x+CW,3];assert max(q[:,:20].max(),q[:,-20:].max())<24,'a felhő a cella széléig ér: '+str(i)
    Image.fromarray(np.clip(o+.5,0,255).astype(np.uint8)).save(OUT,quality=90,alpha_quality=92,method=6);print(OUT,os.path.getsize(OUT)//1024,'KB')
main()
