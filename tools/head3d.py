"""A domború fúrófej képei (v8.02): valódi térbeli alak (kupola, 6 csavart penge, vídiafogak, fogaskoszorú, védőlemez) megvilágítva,
egy pengeosztásnyi forgás N képkockában. A játék csak képet másol, futás közben nincs térbeli számítás.
Futtatás a gyökérből: python3 tools/head3d.py  ->  assets/gfx/head_spin.webp (képkockák), head_cone.png (a kockák átlaga), head_flutes.png (kiterített palást, 3 penge)
A méretek egyeznek: data/gfxmach.js HEAD_*, SPIN_*; data/jturn.js CONE. Hossz: m, x a csúcs felé, y lefelé, z a néző felé."""
import numpy as np
from PIL import Image
PPM,SS=96,2; X0,X1,Y0=-1.84,.76,-2.24; N,COLS,NB,NG=20,5,6,30
P=2*np.pi/NB; TW=2.3; NA=2880; S_=PPM*SS
W=round((X1-X0)*PPM); H=round(-2*Y0*PPM)
xs=X0+(np.arange(W*SS)+.5)/S_; ys=Y0+(np.arange(H*SS)+.5)/S_
aa=(np.arange(NA)+.5)/NA*2*np.pi
D0,TIP=-1.02,.70                     # a kupola kezdete és a csúcs
sm=lambda e0,e1,v:(lambda t:t*t*(3-2*t))(np.clip((v-e0)/(e1-e0),0,1))
def prof(x):
    u=np.clip((x-D0)/(TIP-D0),0,1); return 2.03*np.power(np.clip(1-u**1.55,0,1),.78),u
def surf(x,a,wrap=False):
    """felszín sugara és anyaga: 0 acél penge, 1 sötét horony, 2 vídia, 3 sárgaréz, 4 test-acél, 5 fogaskoszorú"""
    x=x[:,None]; a=a[None,:]; R,u=prof(x); s=np.mod((a-TW*u)/P,1.)
    k=np.minimum(1,R/1.3)
    ridge=sm(0,.10,s)*(1-sm(.40,.47,s)); gul=np.where(s>.44,np.sin(np.pi*np.clip((s-.44)/.56,0,1))**.7,0)
    h=k*sm(-1.0,-.84,x)*(.075*ridge+.03*ridge*np.sin(np.pi*np.clip(s/.44,0,1))-.17*gul)
    r=np.maximum(R+h,0); m=np.where(ridge>.5,0,1)*np.ones_like(r)
    for i,ut in enumerate((.105,.215,.335,.47,.61,.745,.86)):   # vágófogak a penge élén
        Rt=float(prof(np.array(D0+ut*(TIP-D0)))[0]); q=(.105 if i<5 else .08)
        slope=np.hypot(1,(prof(np.array(D0+ut*(TIP-D0)+.01))[0]-Rt)/.01)
        da=(np.mod((a-TW*ut)/P-.33+.5,1.)-.5)*P*max(Rt,.15); dx=(x-(D0+ut*(TIP-D0)))*slope
        d=np.hypot(da,dx)/q; b=np.sqrt(np.clip(1-d*d,0,1))
        r=np.where(d<1.6,np.maximum(r,Rt+k*(.02+.10*sm(1.6,1.0,d))),r); m=np.where(d<1.45,3,m)
        r=np.where(d<1,np.maximum(r,Rt+k*.10+b*.115),r); m=np.where(d<1,2,m)
    # vágókoszorú a kupola alján, peremfogakkal
    g=np.mod(a/P*2,1.); ring=(x>-1.22)&(x<D0+.02)
    r=np.where(ring,2.05-.05*sm(-1.10,-1.22,x)+.035*((g>.30)&(g<.70)),r); m=np.where(ring,np.where((g>.30)&(g<.70),6,4),m)
    # nyak és fogaskoszorú (a fejjel forog)
    neck=x<=-1.22; r=np.where(neck,np.where(x>-1.80,1.70,0),r); m=np.where(neck,1,m)
    t=np.mod(a*NG/(2*np.pi),1.); gear=(x>-1.55)&(x<-1.28)
    ed=np.minimum(sm(-1.55,-1.51,x),1-sm(-1.32,-1.28,x)); tooth=sm(.10,.24,t)*(1-sm(.62,.76,t))
    r=np.where(gear,1.72+.05*ed+.17*tooth*ed,r); m=np.where(gear,5,m)
    return r,m
def plate(x,a):                      # álló védőlemez: a testhez tartozik, nem forog
    x=x[:,None]; a=a[None,:]; r=np.where((x<-1.60)&(x>-1.80),1.985-.06*sm(-1.655,-1.60,x)-.05*(1-sm(-1.80,-1.76,x)),0)*np.ones_like(a)
    da=(np.mod(a/(2*np.pi)*20+.5,1.)-.5)*2*np.pi/20*1.98; d=np.hypot(da,(x+1.705)*1)/.05
    return np.where((d<1)&(r>0),r+.035*np.sqrt(np.clip(1-d*d,0,1)),r),np.where(d<1,3,4)*np.ones_like(r)
def blur(T,nx,na):
    for ax,n,md in((0,nx,'edge'),(1,na,'wrap')):
        pad=[(0,0),(0,0)];pad[ax]=(n,n);c=np.cumsum(np.pad(T,pad,mode=md),axis=ax,dtype=np.float64)
        z=np.zeros_like(np.take(c,[0],axis=ax));c=np.concatenate([z,c],axis=ax);l=c.shape[ax]
        T=(np.take(c,range(2*n+1,l),axis=ax)-np.take(c,range(0,l-2*n-1),axis=ax))/(2*n+1)
    return T
COL=np.array([[150,155,164],[50,55,64],[205,200,188],[168,120,58],[78,84,96],[158,96,56],[128,130,134]],float)
SPEC=np.array([.55,.16,.85,.55,.25,.42,.35]); SH=np.array([26,9,36,20,16,18,20.])
nrm=lambda v:np.array(v)/np.linalg.norm(v)
L=nrm([-.30,-.72,.62]);L2=nrm([.55,.62,.38]);Hv=nrm(L+np.array([0,0,1.]))
rng=np.random.default_rng(5)
def maps(r,m,x):
    dx=np.gradient(r,x[1]-x[0],axis=0); da=(np.roll(r,-1,1)-np.roll(r,1,1))/(2*2*np.pi/NA)
    ao=np.clip(1+(r-blur(r,int(.11*S_),int(.055*NA/ (2*np.pi)*2)))*4.2,.22,1.18)
    # csiszolásnyomok a kerület mentén és a pengeélek kopott fénye
    br=blur(rng.normal(0,1,r.shape),0,26); br=br/br.std()
    edge=np.clip((r-blur(r,3,7))*26,0,.55)
    return dx,da,ao,br,edge
def shade(r,dx,da,ao,br,edge,m,sinp,cosp):
    rr=np.maximum(r,.02); nx=-np.clip(dx,-6,6); nt=-np.clip(da/rr,-4,4)
    n=np.stack([nx,sinp+nt*cosp,cosp-nt*sinp],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True)
    k=m.astype(int); dif=np.clip(n@L,0,1); bk=np.clip(n@L2,0,1); sp=np.clip(n@Hv,0,1)**SH[k]*SPEC[k]
    tex=1+np.where((k==0)|(k==4),.045,.02)*br
    lit=(.17+1.02*dif)*ao; c=COL[k]*lit[...,None]*tex[...,None]+np.array([70,46,30.])*(bk*ao*.5)[...,None]
    return c+255*(sp*np.clip(ao,0,1))[...,None]*np.array([1,.97,.9])+(edge*dif*150)[...,None]
R_,M_=surf(xs,aa); PR,PM=plate(xs,aa); MR=maps(R_,M_,xs); MP=maps(PR,PM,xs)
XI=np.arange(W*SS)[:,None]; YY=ys[None,:]
def frame(ph):
    zmax=2.25; hit=np.full((W*SS,H*SS),-1.); src=np.zeros((W*SS,H*SS),bool)
    def rad(z):                      # a felszín sugara a sugár irányában: forgó fej, illetve álló lemez
        a=np.arctan2(YY,z); i=np.mod(((a-ph)/(2*np.pi)*NA).astype(int),NA); j=np.mod((a/(2*np.pi)*NA).astype(int),NA)
        return R_[XI,i],PR[XI,j]
    for z in np.arange(zmax,-.001,-.0125):
        rh=np.hypot(YY,z); a,b=rad(np.full((1,H*SS),z)); q=(hit<0)&(rh<=np.maximum(a,b))
        hit[q]=z; src|=q&(b>=a)
    ok=hit>=0; z=np.where(ok,hit,0); an=np.arctan2(YY,np.maximum(z,1e-6)); out=np.zeros((W*SS,H*SS,3))
    for fl,(RR,MM,MX),p in((False,(R_,M_,MR),ph),(True,(PR,PM,MP),0)):
        q=ok&(src==fl); xi=np.broadcast_to(XI,q.shape)[q]; A=an[q]; i=np.mod(((A-p)/(2*np.pi)*NA).astype(int),NA)
        out[q]=shade(RR[xi,i],MX[0][xi,i],MX[1][xi,i],MX[2][xi,i],MX[3][xi,i],MX[4][xi,i],MM[xi,i],np.sin(A),np.cos(A))
    # henger széle felé sötétedik; sötét körvonal
    al=ok.astype(float); er=al.copy(); w=round(.028*S_)
    for d in range(1,w+1):
        er[d:]=np.minimum(er[d:],al[:-d]);er[:-d]=np.minimum(er[:-d],al[d:]);er[:,d:]=np.minimum(er[:,d:],al[:,:-d]);er[:,:-d]=np.minimum(er[:,:-d],al[:,d:])
    out=np.where((er<.5)[...,None],np.array([13,13,16.]),out)
    im=np.concatenate([np.clip(out,0,255)*al[...,None],al[...,None]*255],-1).transpose(1,0,2)
    im=im.reshape(H,SS,W,SS,4).mean((1,3)); a=np.maximum(im[...,3:],1e-3)/255; im[...,:3]=np.clip(im[...,:3]/a,0,255)
    return im.round().astype(np.uint8)
if __name__=='__main__':
 rows=-(-N//COLS); A=np.zeros((rows*H,COLS*W,4),np.uint8)
 for i in range(N):
     f=frame(i/N*P); r,c=divmod(i,COLS); A[r*H:(r+1)*H,c*W:(c+1)*W]=f
 # a kockák átlaga: a gyors forgás valódi elmosódása és a szintfény alakja (fogak nélkül, a legszűkebb körvonallal)
 q=A.reshape(rows,H,COLS,W,4).transpose(0,2,1,3,4).reshape(-1,H,W,4)[:N].astype(float); al=q[...,3:]
 avg=np.concatenate([(q[...,:3]*al).sum(0)/np.maximum(al.sum(0),1),al.min(0)],-1)
 Image.fromarray(avg.round().astype(np.uint8)).save('assets/gfx/head_cone.png',optimize=True)
 Image.fromarray(A).save('assets/gfx/head_spin.webp',quality=86,method=6,alpha_quality=95)
 # kiterített palást a térbeli forduláshoz: vízszintesen fél fordulat (3 penge), függőlegesen a kúp tövétől a csúcsáig; csak a saját árnyalással
 tw,th=256,256; x=np.linspace(-1.22,TIP-.02,th); rr,mm=surf(x,aa); mx=maps(rr,mm,x); i=(np.arange(tw)+.5)/tw*NA/2; i=i.astype(int)
 c=shade(rr[:,i],mx[0][:,i]*.25,mx[1][:,i],mx[2][:,i],mx[3][:,i],mx[4][:,i],mm[:,i],-.45,.89)
 Image.fromarray(np.clip(c,0,255).astype(np.uint8)).convert('RGBA').save('assets/gfx/head_flutes.png',optimize=True)
 print('kocka',W,H,'lap',A.shape[1],A.shape[0])
 print('CONE',[[round(float(v),2),round(float(prof(np.array(v))[0])*1.03,2)] for v in np.linspace(D0,TIP,10)])
