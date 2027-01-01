"""Festett géptest, 3. lépés: a szintektől független, mozgó részek egyetlen lapon (motor öt színben, kémény, árboc, csiga, fogaskerék, kormányhenger).
Futtatás: IN=/tmp/p OUT=assets/paint python3 tools/paint/parts.py  -> parts.webp; a kiírt SPR sor a data/paintbody.js-be való: [lap x, y, szélesség, magasság (képpont), a gépen x, y (m)]"""
import os,sys,numpy as np
sys.dont_write_bytecode=True
from multiprocessing import Pool
D=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[D,D+'/..']
import brush,levels as v,machskin as ms
PX=96;K=float(os.environ.get('K','1'));X0,Y0=v.X0,v.Y0
# név: (kép, kivágás gépméterben x0, y0, x1, y1 vagy None, szint a réz átszínezéséhez vagy None)
P={'e0':('eng',None,None),'e1':('eng',None,2),'e2':('eng',None,4),'e3':('eng',None,7),'e4':('eng',None,9),'chim':('chim',None,None),'mast':('mast',None,None),'anemo':('anemo',None,None),'gear':('gear',None,None),'pod':('pod',None,None),
 'aug':('screw',(-13.56,.56,-6.1,1.09),None),'slv':('hyd',(-12.1,-4.35,-10.4,-3.7),None),'rod2':('hyd',(-11.9,-3.2,-10.6,-2.8),None),'rod1':('hyd',(-11.9,-2.45,-10.6,-2.15),None),'lug':('hyd',(-9.45,-4.3,-8.55,-3.7),None),'eye':('hyd',(-9.25,-3.25,-8.75,-2.75),None)}
def one(n):
    f,c,l=P[n];a=v.rd(f);h,w=a.shape[:2]
    if c:i=[round((c[0]-X0)*PX),round((c[1]-Y0)*PX),round((c[2]-X0)*PX),round((c[3]-Y0)*PX)]
    else:ys,xs=np.nonzero(a[...,3]>.02);i=[xs.min()-3,ys.min()-3,xs.max()+4,ys.max()+4]
    a=a[max(0,i[1]):i[3],max(0,i[0]):i[2]].copy();y0=Y0+i[1]/PX
    if l is not None:
        c=a[...,:3];V=ms.lum(c);mx=c.max(-1);warm=np.clip(((mx-c.min(-1))/np.maximum(mx,.05)-.3)/.25,0,1)*np.clip((c[...,0]-c[...,2])/.06,0,1);h,w=V.shape;t=np.clip(V/.62,0,1)**.8
        k=ms.pats(h,w,PX/64,5);a[...,:3]=ms.mat(l,c,t,k,(warm*.95)[...,None],np.ones((h,w)),None,np.full((h,w),.35))
    return n,v.small(brush.paint(a,PX,y0),K),X0+i[0]/PX,y0
if __name__=='__main__':
    with Pool(4) as p:R=p.map(one,list(P),1)
    R.sort(key=lambda r:-r[1].shape[0]);W=round(1100*K);x=y=hh=0;S=[]
    for n,a,gx,gy in R:
        h,w=a.shape[:2]
        if x+w>W:x=0;y+=hh+2;hh=0
        S.append((n,x,y,w,h,gx,gy,a));x+=w+2;hh=max(hh,h)
    L=np.zeros((y+hh,W,4))
    for n,x,y,w,h,gx,gy,a in S:L[y:y+h,x:x+w]=a
    v.save(L,'parts',88);print('SPR:{'+','.join(f"{n}:[{x},{y},{w},{h},{gx:.3f},{gy:.3f}]" for n,x,y,w,h,gx,gy,a in sorted(S))+'}')
