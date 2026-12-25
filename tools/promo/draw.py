"""A promóvideó rajzolt kezdete és vége: élethű kéz és ceruza rajzol egy könyvlapra (tools/promovideo.js hívja).
   python3 draw.py be|ki <munkamappa> <képkockák száma> [minden n-edik kép]
   be: üres lap -> a kéz megrajzolja a film első képét -> a rajz kiszínesedik.  ki: a főmenü szeme ceruzarajzzá halványul, a kéz befejezi.
   A kéz 25 előre elkészített állás (HAND=mappa; tools/promo/hand/), köztük a modell pontjai szerint számolt mozgás. Kell: numpy, opencv-python, scikit-image, ffmpeg"""
import sys,os,subprocess,numpy as np,cv2
from skimage.morphology import skeletonize
MODE,DIR,N=sys.argv[1],sys.argv[2],int(sys.argv[3]);SKIP=int(sys.argv[4]) if len(sys.argv)>4 else 1
HAND=os.environ.get('HAND') or os.path.join(DIR,'hand');FPS=30;W,H=720,1280;rng=np.random.default_rng(5);DUR=N/FPS
cl=np.clip;sm=lambda u:(lambda v:v*v*(3-2*v))(cl(u,0,1))
def grab(f,last):
    p=os.path.join(DIR,'_%s.png'%os.path.basename(f));subprocess.run(['ffmpeg','-v','error','-y']+(['-sseof','-0.1'] if last else [])+['-i',f]+(['-update','1'] if last else ['-frames:v','1'])+[p],check=True);return cv2.imread(p).astype(np.float32)/255
def noise(s,o=4):
    r=np.zeros((H,W),np.float32);a=1;t=0
    for i in range(o):
        n=rng.random((max(2,int(H/s)+2),max(2,int(W/s)+2))).astype(np.float32);r+=a*cv2.resize(n,(W,H),interpolation=cv2.INTER_CUBIC);t+=a;a*=.5;s=max(1.01,s/2)
    return r/t
def paper():
    g=noise(1.4,1)-.5;f=noise(60,5)-.5;fib=cv2.GaussianBlur(rng.random((H,W)).astype(np.float32),(0,0),2.2,sigmaY=.5)-.5;yy,xx=np.mgrid[0:H,0:W].astype(np.float32);k=1+.05*g+.07*f+.28*fib
    e=np.minimum(np.minimum(xx,W-xx)/W,np.minimum(yy,H-yy)/H);k*=.80+.20*sm(e/.16);k*=1-.32*np.exp(-xx/26) # a könyv gerince balról
    k*=1.03-.12*np.hypot((xx-W*.35)/W,(yy-H*.3)/H);return np.dstack([.665*k,.815*k,.905*k])*cl(1+np.dstack([-.07*f,-.02*f,0*f]),0,2)
PAPER=paper();GR=cl(.55+1.5*(noise(1.7,2)-.32),0,1)
def sketch(im,keep=None):
    """ceruzarajz: vonal (0..1) és satírozás (0..1)"""
    s=im
    for _ in range(3):s=cv2.bilateralFilter(s,9,.16,7)
    s=cv2.GaussianBlur(cv2.medianBlur((s*255).astype(np.uint8),7).astype(np.float32)/255,(0,0),1.7)
    g=cv2.cvtColor(s,cv2.COLOR_BGR2GRAY);a,b=cv2.GaussianBlur(g,(0,0),1.6),cv2.GaussianBlur(g,(0,0),2.7);d=(b-a);ln=sm((d-.005)/.018)
    L=np.zeros_like(g)
    for c in range(3):q=s[...,c];L=np.maximum(L,sm((cv2.GaussianBlur(q,(0,0),2.7)-cv2.GaussianBlur(q,(0,0),1.6)-.008)/.022))
    ln=np.maximum(ln,L*.8);yy,xx=np.mgrid[0:H,0:W].astype(np.float32);wob=(noise(40,3)-.5)*9
    dk=1-cv2.GaussianBlur(g,(0,0),3)**.8;h=np.zeros_like(g)
    for ang,th,pw in((-52,.42,.8),(-38,.66,.75),(38,.82,.8)):
        t=np.radians(ang);u=xx*np.sin(t)+yy*np.cos(t)+wob;st=.5+.5*np.cos(u*2*np.pi/5.6);h=np.maximum(h,sm((dk-th)/.2)*pw*sm((st-.30)/.5))
    h=np.maximum(h,.42*sm((dk-.80)/.14)) # a feketéket a ceruza oldalával is besatírozza
    return ln*(.62+.38*GR),h*(.35+.65*GR)*.72
def trace(mask,minl):
    """egy képpont vastag vonalak sorozata"""
    sk=skeletonize(mask);P=set(zip(*np.nonzero(sk)));O=[(-1,0),(1,0),(0,-1),(0,1),(-1,-1),(-1,1),(1,-1),(1,1)];nb=lambda p:[(p[0]+a,p[1]+b) for a,b in O if (p[0]+a,p[1]+b) in P];R=[]
    while P:
        e=next((p for p in sorted(P) if len(nb(p))==1),None) or min(P);
        def walk(p):
            l=[p];P.discard(p);v=None
            while 1:
                q=nb(l[-1])
                if not q:return l
                if len(l)>6:v=np.subtract(l[-1],l[-6]);q.sort(key=lambda z:-np.dot(np.subtract(z,l[-1]),v)/np.hypot(*np.subtract(z,l[-1])))
                for z in q[1:]:P.discard(z)
                P.discard(q[0]);l.append(q[0])
        l=walk(e)
        if len(l)>=minl:R.append(np.array(l,np.float32)[:,::-1])
    return R
def smooth(p,s=4):
    k=np.exp(-.5*(np.arange(-12,13)/s)**2);k/=k.sum();q=np.pad(p,((12,12),(0,0)),mode='edge');return np.stack([np.convolve(q[:,i],k,'valid') for i in(0,1)],1)
def order(R,start):
    R=list(R);o=[];c=np.array(start,float)
    while R:
        b=min(((np.hypot(*(r[z]-c))+.35*r[:,1].min(),i,z) for i,r in enumerate(R) for z in(0,-1)));r=R.pop(b[1]);r=r if b[2]==0 else r[::-1];o.append(r);c=r[-1]
    return o
def schedule(S,t0,t1,off):
    """a ceruzahegy útja képkockánként: [x,y,emelés], és minden vonalpont ideje. A gyors húzások lassan indulnak és érkeznek, a hegy két vonal közt felemelkedik."""
    seg=[];c=np.array(off,float)
    for r in S:
        g=np.hypot(*(r[0]-c));seg.append(('u',np.array([c,r[0]]),.05+g/2600));l=np.hypot(*np.diff(r,axis=0).T).sum();seg.append(('d',r,.05+l/900));c=r[-1]
    k=(t1-t0)/sum(s[2] for s in seg);T=t0;tm=[];pos=[]
    for q,r,d in seg:
        d*=k;n=max(2,int(d*240));u=np.linspace(0,1,n);e=.35*u+.65*u*u*(3-2*u);L=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(r,axis=0).T))]);L=L/max(L[-1],1e-6);p=np.stack([np.interp(e,L,r[:,i]) for i in(0,1)],1);z=np.sin(np.pi*u)*min(1,.25+np.hypot(*(r[-1]-r[0]))/300) if q=='u' else 0*u
        tm.append(T+u*d);pos.append(np.column_stack([p,z,np.full(n,q=='d')]));T+=d
    return np.concatenate(tm),np.concatenate(pos)
class Hand:
    def __init__(s):
        g=np.load(os.path.join(HAND,'proj.npz'));J=range(25) if all(os.path.exists(os.path.join(HAND,'g%02d.png'%i)) for i in range(25)) else (0,2,4,10,12,14,20,22,24);s.n=5 if len(J)>9 else 3;s.V=g['V'].astype(np.float32)[list(J)];s.F=g['F'];s.ds=g['ds'][::6//s.n];s.o=g['o'][:2];s.A=np.linalg.inv(np.stack([g['hx'][:2]-s.o,g['hy'][:2]-s.o],1));s.B=np.stack([g['hx'][:2]-s.o,g['hy'][:2]-s.o],1)
        s.I=[]
        for i in J:
            m=cv2.imread(os.path.join(HAND,'g%02d.png'%i),-1).astype(np.float32)/255;m[...,:3]*=m[...,3:];s.I.append(m)
        s.h,s.w=s.I[0].shape[:2]
    def flow(s,Vt,Vg):
        """elmozdulás képpontonként a célállásból a rácsálláshoz: a modell lapjai hátulról előre, a körvonalon kívül lágyan elhal"""
        k=4;f=np.zeros((s.h//k,s.w//k,2),np.float32);m=np.zeros((s.h//k,s.w//k),np.float32);D=(Vg-Vt)[:,:2];z=Vt[:,2];n=len(Vt)-14
        def poly(q,d):cv2.fillConvexPoly(f,q,(float(d[0]),float(d[1])));cv2.fillConvexPoly(m,q,1.)
        it=[(z[q].mean(),q) for q in s.F]
        for i in range(n,n+13):it.append((z[i:i+2].mean()-.3,(i,i+1)))
        for _,q in sorted(it,key=lambda a:-a[0]):
            q=np.asarray(q);p=Vt[q,:2]/k
            if len(q)==2:cv2.line(f,tuple(map(int,p[0])),tuple(map(int,p[1])),tuple(map(float,D[q].mean(0))),6);cv2.line(m,tuple(map(int,p[0])),tuple(map(int,p[1])),1.,6)
            else:poly(p.astype(np.int32),D[q].mean(0))
        # a körvonalon kívül a legközelebbi bőrpont mozgása érvényes, távolabb (az árnyékban) lágy átlag
        dt,lb=cv2.distanceTransformWithLabels((m<.5).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);y,x=np.nonzero(m>=.5);tb=np.zeros((lb.max()+1,2),np.float32);tb[lb[y,x]]=f[y,x];nf=cv2.GaussianBlur(tb[lb],(0,0),.8)
        a2=cv2.GaussianBlur(tb[lb],(0,0),12);u=(1-sm((dt-6)/14))[...,None];return cv2.resize(u*nf+(1-u)*a2,(s.w,s.h),interpolation=cv2.INTER_LINEAR)
    def at(s,r):
        """r: a hegy eltérése a kéz nyugalmi helyétől, képpont -> a kéz képe és a hegy helye benne"""
        d=cl(s.A@r,s.ds[0],s.ds[-1]);u=(d-s.ds[0])/(s.ds[1]-s.ds[0]);i=np.minimum(s.n-2,u.astype(int));f=u-i;C=[(i[0]+a,i[1]+b,(f[0] if a else 1-f[0])*(f[1] if b else 1-f[1])) for a in(0,1) for b in(0,1)];Vt=sum(w*s.V[a*s.n+b] for a,b,w in C)
        if not hasattr(s,'g'):s.g=np.dstack(np.meshgrid(np.arange(s.w),np.arange(s.h))).astype(np.float32)
        o=0;cs=[(a,b,w**3) for a,b,w in C if w>.02];t=sum(c[2] for c in cs) # a legközelebbi állás a meghatározó
        for a,b,w in cs:
            j=a*s.n+b;o=o+w/t*cv2.remap(s.I[j],(s.g+s.flow(Vt,s.V[j])).astype(np.float32),None,cv2.INTER_LINEAR)
        return o,s.o+s.B@d
def put(img,h,tip,at,lift):
    """a kéz a lapra; felemeléskor kicsit nagyobb és feljebb van"""
    k=1+.02*lift;M=np.float32([[k,0,at[0]-k*tip[0]+5*lift],[0,k,at[1]-k*tip[1]-13*lift]]);q=cv2.warpAffine(h,M,(W,H),flags=cv2.INTER_LINEAR);a=q[...,3:];return img*(1-a)+q[...,:3]
def main():
    be=MODE=='be';src=grab(os.path.join(DIR,'regeny.mp4' if be else 'zaro.mp4'),not be);line,hat=sketch(src);yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
    if be:edge=sm(np.minimum(np.minimum(xx,W-xx)/70,np.minimum(yy,H-yy)/90));line*=.25+.75*edge;hat*=edge;ts,te=1.35,5.05
    else:edge=sm((1120-yy+30*noise(50))/90)*sm(np.minimum(xx,W-xx)/50);top=sm((yy-300)/16);line*=edge*top;hat*=edge*top;ts,te=1.6,4.8
    R=[smooth(r) for r in trace(line>.55,46)];R.sort(key=lambda r:-len(r))
    if os.environ.get('DBG'):print(len(R),[len(r) for r in R[:30]])
    pick=[];tot=0
    for r in R:
        m=r.mean(0);far=(np.hypot(*(m-[W*.45,H*.55]))/900);
        if far<.62 and tot<(3000 if be else 3000) and len(pick)<16 and (be or m[1]>330) and not ((r[:,0]<190)&(r[:,1]<510)).any():pick.append(r);tot+=len(r)
    S=order(pick,(W*.5,H*.2));off=(W*1.02,H*1.0);tm,ps=schedule(S,ts,te,S[0][0]+[30,20])
    # mikor jelenik meg egy képpont: a hozzá legközelebbi húzás ideje, a távolabbi vonalak és a satírozás kissé később
    dn=ps[:,3]>0;TI=np.full((H,W),1e9,np.float32);im=np.ones((H,W),np.uint8);pi=np.round(ps[dn,:2]).astype(int);pi[:,0]=cl(pi[:,0],0,W-1);pi[:,1]=cl(pi[:,1],0,H-1)
    for (x,y),t in zip(pi[::-1],tm[dn][::-1]):TI[y,x]=t;im[y,x]=0
    D,lab=cv2.distanceTransformWithLabels(im,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);lt=np.zeros(lab.max()+1,np.float32);zy,zx=np.nonzero(im==0);lt[lab[zy,zx]]=TI[zy,zx];near=lt[lab];nz=noise(26,3)
    TL=np.where(D<7,near,near+.12+D/520+.5*nz);TH=cv2.GaussianBlur(near,(0,0),38)+.45+D/600+.8*nz;lim=te+.15;TL=np.where(TL>lim,lim-.5*nz,TL);TH=np.where(TH>lim+.2,lim+.2-.6*nz,TH)
    if not be: # a végén a halvány vázlat már ott van, amikor a szín kifut; a kéz ezt erősíti meg
        base=.30
    else:base=0
    hand=Hand();ink=np.float32([.17,.16,.18]);dur=DUR;cap=None
    if not be:
        cap=cv2.imread(os.path.join(DIR,'cap_vege.png'),-1).astype(np.float32)/255;logo=cv2.imread(os.path.join(DIR,'logo.png'),-1).astype(np.float32)/255;la=logo[...,3:];ls=cv2.GaussianBlur(la,(0,0),7)[...,None]
    # a kéz teste lassan követi a hegyet, a gyors részletet az ujjak rajzolják
    fr=np.arange(N)/FPS;tin,tout=ts-.85,te+.95;px=[]
    for t in fr:
        if t<ts:u=sm((t-tin)/(ts-tin));p=np.array(off)*(1-u)+ps[0,:2]*u;z=1-u*u
        elif t>te:u=sm((t-te-.08)/(tout-te));p=ps[-1,:2]*(1-u)+np.array([W*1.1,H*1.05])*u;z=min(1,u*3)
        else:p=np.array([np.interp(t,tm,ps[:,i]) for i in(0,1)]);z=np.interp(t,tm,ps[:,2])
        px.append([*p,z])
    px=np.array(px);k=np.exp(-.5*(np.arange(-24,25)/7.5)**2);k/=k.sum();slow=np.stack([np.convolve(np.pad(px[:,i],24,mode='edge'),k,'valid') for i in(0,1)],1);res=px[:,:2]-slow;mx=30;n=np.hypot(*res.T);res*=(mx*np.tanh(n/mx)/np.maximum(n,1e-6))[:,None];act=((fr>ts-.3)&(fr<te+.3));res*=np.convolve(np.pad(act.astype(float),4,mode='edge'),np.ones(9)/9,'valid')[:,None]
    out=os.path.join(DIR,('nyito' if be else 'vege')+('_p' if SKIP>1 else '')+'.mp4');ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','%dx%d'%(W,H),'-r',str(FPS/SKIP),'-i','-','-c:v','libx264','-crf','12','-preset','veryfast','-pix_fmt','yuv420p',out],stdin=subprocess.PIPE)
    nm=noise(120,5);nm=(nm-nm.min())/(nm.max()-nm.min());cx,cy=(W*.46,H*.62) if be else (W*.5,H*.45);rad=np.hypot(xx-cx,yy-cy)/900
    order_=.62*rad/rad.max()+.38*nm;order_=(order_-order_.min())/(order_.max()-order_.min())
    for i in range(0,N,SKIP):
        t=i/FPS;a=line*np.maximum(base,sm((t-TL)/.05));b=hat*np.maximum(base*.6,sm((t-TH)/.35));A=(1-(1-a*.92)*(1-b*.92))[...,None];page=PAPER*(1-A)+ink*PAPER*A
        if be:u=(t-(te+.2))/(dur-te-.45);m=sm((u*1.25-order_)/.22) if u>0 else None
        else:u=(t-.25)/1.9;m=1-sm((u*1.25-(1-order_))/.22) if u<1.2 else None
        if m is not None and np.max(m)>0:
            # vízfesték: a szín a lap rostjain fut szét, a pereme sötétebb
            m=m[...,None];wet=src*(PAPER/PAPER.mean((0,1)))*.35+src*.65;page=page*(1-m)+(wet*(1-m)+src*m)*m;page*=1-.22*(m*(1-m)*4)*.5
        if not be:page=page*(1-.35*ls*(1-la)*sm((t-.2)/1.4));page=page*(1-la)+logo[...,:3]*la;q=sm((t-2.9)/.9);page=page*(1-cap[...,3:]*q)+cap[...,:3]*q # a kéz a felirat fölött jár
        if tin<t<tout:
            hd,tp=hand.at(res[i]);page=put(page,hd,tp,px[i,:2],px[i,2])
        if be:
            z=1+.07*(1-sm(t/(dur-.35)));page=cv2.warpAffine(page.astype(np.float32),np.float32([[z,0,(1-z)*W*.5],[0,z,(1-z)*H*.55]]),(W,H),flags=cv2.INTER_LINEAR);page*=sm(t/.9)
        ff.stdin.write((cl(page,0,1)*255+.5).astype(np.uint8).tobytes())
    ff.stdin.close();ff.wait();print(out)
main()
