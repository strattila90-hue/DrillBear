"""Ecsetkezelés: a számolt képből festett kép lesz (Kuwahara-szűrő, rétegzett ecsetvonások az élek mentén, tus, közös meleg tónus).
paint(rgba 0..1, px: képpont/m, y0: a kép tetejének helye a gép rendszerében, m) -> rgba. Kell hozzá: numpy, opencv-python-headless."""
import numpy as np,cv2
def kuwa(I,r,q=6,N=8):
    Y,X=np.mgrid[-r:r+1,-r:r+1].astype(np.float32);R=np.hypot(X,Y)/r;T=np.arctan2(Y,X);num=0;den=0
    for i in range(N):
        a=2*np.pi*i/N;d=np.abs(np.angle(np.exp(1j*(T-a))));w=(np.exp(-(d/(np.pi/N*.95))**2)*np.exp(-2*R*R)*(R<=1)).astype(np.float32);w[r,r]=w.max();w/=w.sum()
        m=cv2.filter2D(I,-1,w);v=np.maximum(cv2.filter2D(I*I,-1,w)-m*m,0).sum(2);g=1/(1+(255*np.sqrt(v))**q*1e-4+1e-6);num=num+m*g[...,None];den=den+g[...,None]
    return num/den
def paint(im,px,y0,ink=True,seed=7,outline=True):
    cv2.setNumThreads(1);rng=np.random.default_rng(seed);im=im.astype(np.float32);A=im[...,3].copy();H,W=A.shape;u=px/112;o_=lambda v:max(.5,v*u);n_=lambda v,m=1:max(m,round(v*u));B=np.where(A[...,None]>.02,im[...,:3],0)
    k=n_(10)*2+1;F=cv2.GaussianBlur(B*A[...,None],(k,k),o_(6))/np.maximum(cv2.GaussianBlur(A,(k,k),o_(6))[...,None],1e-3);F=np.where(A[...,None]>.9,B,F).astype(np.float32)   # a széleken a szín kifut, hogy ne legyen sötét perem
    K=kuwa(F,n_(5,3));g=F@np.array([.299,.587,.114],np.float32);g=cv2.GaussianBlur(g,(0,0),o_(2.2));gx=cv2.Sobel(g,cv2.CV_32F,1,0);gy=cv2.Sobel(g,cv2.CV_32F,0,1);J=[cv2.GaussianBlur(v,(0,0),o_(5)) for v in(gx*gx,gy*gy,gx*gy)];TH=.5*np.arctan2(2*J[2],J[0]-J[1])+np.pi/2
    def strokes(out,ref,L,w,grid,thr,al,jit):
        D=cv2.blur(np.abs(out-ref).sum(2),(grid,grid));ys,xs=np.mgrid[0:H:grid,0:W:grid];P=np.stack([ys.ravel(),xs.ravel()],1);P=P+rng.integers(0,grid,P.shape);P=P[(P[:,0]<H)&(P[:,1]<W)];rng.shuffle(P);lay=out.copy().astype(np.float32)
        for y,x in P:
            if A[y,x]<.4 or D[y,x]<thr:continue
            c=ref[y,x]*(1+rng.normal(0,jit));pt=[(x,y)];qx,qy=float(x),float(y);la=None
            for _ in range(L):
                t=TH[int(qy),int(qx)];dx,dy=np.cos(t),np.sin(t)
                if la is not None and dx*la[0]+dy*la[1]<0:dx,dy=-dx,-dy
                la=(dx,dy);qx+=dx*w*.9;qy+=dy*w*.9
                if not(0<=qx<W and 0<=qy<H) or np.abs(ref[int(qy),int(qx)]-ref[y,x]).sum()>.16:break
                pt.append((qx,qy))
            if len(pt)>1:cv2.polylines(lay,[np.round(np.array(pt)*8).astype(np.int32)],False,tuple(float(v) for v in np.clip(c,0,1)),w,cv2.LINE_AA,3)
        return out*(1-al)+lay*al
    o=kuwa(F,n_(9,4));o=strokes(o,cv2.GaussianBlur(F,(0,0),o_(2)),9,n_(7,3),n_(7,4),0,.8,.05);o=strokes(o,cv2.GaussianBlur(F,(0,0),o_(1.1)),7,n_(3,2),n_(4,3),.05,.85,.045);o=strokes(o,K,5,n_(2),n_(3,2),.07,.9,.03);o=o*.62+K*.38
    o=o+(F-cv2.GaussianBlur(F,(0,0),o_(1.6)))*.55   # a rajzi részletek visszahozása
    if ink:   # meleg, sötét tus a formák körül
        e=cv2.Canny((cv2.GaussianBlur(F,(0,0),o_(1.4))*255).astype(np.uint8),60,130).astype(np.float32)/255;e=np.clip(cv2.GaussianBlur(e,(0,0),o_(.9))*1.5,0,1)[...,None];dk=np.clip((.55-cv2.GaussianBlur(F,(0,0),o_(2)).max(2,keepdims=True))*2,.25,1);o=o*(1-e*.42*dk)+np.array([.1,.07,.05])*e*.42*dk
    L=(o@np.array([.299,.587,.114]))[...,None];o=L+(o-L)*.86;yy=((np.arange(H)+.5)/px+y0)[:,None,None]   # közös tónus: alulról a homok meleg fénye
    o=o*(1.06-.2*np.clip((yy+1.0)/2.3,0,1))+np.array([.07,.045,.02])*np.clip((yy+.4)/1.8,0,1)*.35
    gr=cv2.resize(cv2.GaussianBlur(rng.normal(0,1,(H//2+1,W//2+1)).astype(np.float32),(0,0),.8),(W,H))[...,None];o=o*(1+gr*.045)
    if not outline:return np.clip(np.dstack([o,A]),0,1)
    r=n_(2)*2+1;ae=cv2.dilate(A,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(r,r)));o=np.where(A[...,None]>.5,o,np.array([.09,.065,.05]));A2=np.maximum(A,cv2.GaussianBlur(ae,(0,0),o_(.7))*.92);return np.clip(np.dstack([o,A2]),0,1)
