"""DrillBear – v8.28: a felszín képei a tulajdonos mintaképéből (tools/yard/ref_day.jpg: a nappali mintakép világ-része, 22,45 képpont/m).
Futtatás a venv-ből: python tools/yard/ref.py ground far props site   (az irányítóközpont és a raktár homlokzata a site.py munkaképeiből: SITE_OUT; az udvar régi tárgyai: old_yard_*.webp, a yard.py korábbi képei)
Kiírja a data/yard.js és a data/sitebld.js SPR sorait. A méretek a data/yard.js, data/sitebld.js számaival egyeznek (tests/night827.js ellenőrzi)."""
import sys,os,math
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter,gaussian_filter1d,uniform_filter1d
HERE=os.path.dirname(os.path.abspath(__file__));DST=os.path.join(HERE,'..','..','assets','scene','')
O=np.asarray(Image.open(os.path.join(HERE,'ref_day.jpg')).convert('RGB'),float)/255;OY=213;PM=22.45;GR=695.   # a mintakép y = 695 sora a gép talpa (z = 0)
H,D=17.,70.;TILE,GW,GH,ZT=48.,1536,352,11.2;TW,TM=128,4.;SH,SZ0,SZ1=88,-1.3,1.45   # SH: az elülső csík sorai, alja és teteje (m)
R=np.random.default_rng(8)
def C(x0,y0,x1,y1):return O[y0-OY:y1-OY,x0:x1].copy()
def rs(a,w,h):
    a=np.asarray(a,float);k=a.shape[2] if a.ndim==3 else 1;a=a.reshape(a.shape[0],a.shape[1],k);w=max(1,int(w));h=max(1,int(h))
    q=a.copy()
    if k==4:q[...,:3]*=q[...,3:]
    q=np.stack([np.asarray(Image.fromarray(q[...,i].astype(np.float32)).resize((w,h),Image.LANCZOS)) for i in range(k)],-1).clip(0,1)
    if k==4:q[...,:3]=np.where(q[...,3:]>1/255,q[...,:3]/np.maximum(q[...,3:],1/255),0).clip(0,1)
    return q
def sharp(a,s=.5,r=1.2):b=a.copy();b[...,:3]=np.clip(a[...,:3]+(a[...,:3]-gaussian_filter(a[...,:3],(r,r,0)))*s,0,1);return b
def rgba(a,al=1.):o=np.ones(a.shape[:2]+(4,));o[...,:3]=a[...,:3];o[...,3]=al;return o
def grade(a,s=.62,g=1.22,k=.86,t=(1.,.985,.97)):
    """a régi rajzok a mintakép tompább, sötétebb színeire"""
    b=a.copy();c=b[...,:3];l=(c*[.3,.59,.11]).sum(-1,keepdims=True);b[...,:3]=np.clip((np.clip(l+(c-l)*s,0,1)**g)*k*np.array(t),0,1);return b
def save(a,n,q,rgb=False):
    im=Image.fromarray((a.clip(0,1)*255+.5).astype('uint8'));im.save(DST+n,quality=q,method=6);print(n,im.size,os.path.getsize(DST+n)//1024,'KB')
def old(n):return np.asarray(Image.open(os.path.join(HERE,'old_'+n)).convert('RGBA'),float)/255
def noise(w,h,sx,sy,per=True):a=gaussian_filter(R.standard_normal((h,w)),(sy,sx),mode=('nearest','wrap'));return (a-a.mean())/a.std()
# ---------- homok ----------
POOL=[(0,486,88,572),(768,502,868,560),(664,697,800,711),(600,668,660,694),(268,322,408,346),(130,520,176,560)]
def detail(L,h,sq):
    """L széles, körbeérő, h magas részletcsík a mintakép homokjából: a foltok átlaga nélkül, sq: függőleges összenyomás"""
    o=np.zeros((h,L,3));w=np.zeros((h,L,1));n=int(L*h/170)+8
    for i in range(n):
        p=POOL[R.choice(4,p=[.4,.4,.1,.1])];pw=min(p[2]-p[0],56);ph=min(p[3]-p[1],34);x0=R.integers(p[0],p[2]-pw+1);y0=R.integers(p[1],p[3]-ph+1);a=C(x0,y0,x0+pw,y0+ph);a=a-gaussian_filter(a,(9,14,0))
        if R.random()<.5:a=a[:,::-1]
        q=max(6,round(ph*sq));a=np.stack([np.asarray(Image.fromarray(a[...,k].astype(np.float32)).resize((pw,q),Image.LANCZOS)) for k in range(3)],-1)
        f=np.minimum(1,np.minimum(np.arange(pw),np.arange(pw)[::-1])/10.)[None,:,None]*np.minimum(1,np.minimum(np.arange(q),np.arange(q)[::-1])/6.)[:,None,None]
        X=R.integers(0,L);Y=R.integers(-q//2,h-q//2+1);ix=(X+np.arange(pw))%L;ys=np.arange(q)+Y;m=(ys>=0)&(ys<h);o[np.ix_(ys[m],ix)]+=(a*f)[m];w[np.ix_(ys[m],ix)]+=(f*f)[m]
    return o/np.sqrt(np.maximum(w,.25))
# a homok átlagszíne a képmagasság (m) szerint, a mintaképről mérve
TONE=[(-1.2,(0.608,0.486,0.323)),(0,(0.680,0.537,0.375)),(2.5,(0.707,0.558,0.403)),(6,(0.728,0.585,0.438)),(9.5,(0.759,0.628,0.495)),(13,(0.775,0.660,0.545)),(16.5,(0.755,0.666,0.579))]
def tone(z):z=np.asarray(z,float);return np.stack([np.interp(z,[t[0] for t in TONE],[t[1][k] for t in TONE]) for k in range(3)],-1)
def ground():
    o=np.ones((GH+SH,GW+TW,4));z=ZT*(GH-np.arange(GH)-.5)/GH;base=np.zeros((GH,GW,3));nb=11;hb=GH//nb
    lo=noise(GW,GH,70,9)*.5+noise(GW,GH,26,4)*.35+noise(GW,GH,150,22)*.35;ruts=np.zeros((GH,GW))
    for b in range(nb):   # sávonként: a sáv távlati mérete szerint keskenyebb, összenyomott részlet
        r0=b*hb;m=6;f=1-z[min(GH-1,r0+hb//2)]/H;L=round(TILE*PM*f);h=round((hb+2*m)*PM*ZT/GH);d=detail(L,h,max(.35,f**.7));d=np.stack([np.asarray(Image.fromarray(np.concatenate([d[...,k]]*3,1).astype(np.float32)).resize((GW*3,hb+2*m),Image.BICUBIC))[:,GW:2*GW] for k in range(3)],-1)
        y=np.arange(r0-m,r0+hb+m);w=np.clip(np.minimum(np.arange(hb+2*m)+.5,np.arange(hb+2*m)[::-1]+.5)/(2*m),0,1);k=(y>=0)&(y<GH);
        if b==0:w[:hb]=np.maximum(w[:hb],(np.arange(hb)<hb//2))
        if b==nb-1:w[m:]=np.maximum(w[m:],(np.arange(hb+m)>hb//2))
        base[y[k]]+=(d*w[:,None,None])[k]
    c=tone(z)[:,None,:]*(1+lo[...,None]*.055*np.array([1,1.02,1.08]));c=c+base*1.05
    # keréknyomok: párhuzamos, lágyan kanyargó, sötétebb nyomok
    y=D*z/(H-z)
    for i in range(7):
        x0=R.uniform(0,TILE);am=R.uniform(2,6);ph=R.uniform(0,6.28);per=R.integers(1,3)
        for s in(-.9,.9):
            yc=R.uniform(3,3.1)+[4,9,15,24,38,60,95][i]+s;X=np.arange(GW)/GW*TILE;yy=yc+am*.35*np.sin(X/TILE*6.283*per+ph);dd=np.abs(y[:,None]-yy[None]);wd=.28+y[:,None]*.004;c*=(1-.10*np.exp(-(dd/wd)**2)*(.6+.4*np.clip(noise(GW,1,30,0),-1,1)))[...,None]
    o[:GH,:GW,:3]=c
    # a hátrafutó vágány: a régi rajz a mintakép színeivel
    g=old('yard_ground.webp')[:,GW:];q=grade(g,.75,1.15,.92,(1.,.93,.86));o[:GH,GW:]=q
    # az elülső csík: keresztben futó sín, homok kövekkel, perem, a föld sötét éle
    sp=(SZ1-SZ0)/SH;zz=SZ1-(np.arange(SH)+.5)*sp;d=detail(round(TILE*PM),round((SZ1-SZ0)*PM),1.);d=np.stack([np.asarray(Image.fromarray(np.concatenate([d[...,k]]*3,1).astype(np.float32)).resize((GW*3,SH),Image.BICUBIC))[:,GW:2*GW] for k in range(3)],-1)
    s=tone(zz)[:,None,:]*(1+(noise(GW,SH,40,6)*.05)[...,None])+d*1.05
    # sárgás-zöldes foltok és lapos kövek, mint a mintaképen
    pt=np.clip(noise(GW,SH,34,8)-.55,0,1.4)[...,None]*np.clip((.05-zz)/.25,0,1)[:,None,None];s=s*(1-pt*np.array([.02,.03,.30]))
    st=[C(100,689,120,697),C(194,692,215,700),C(441,691,462,700),C(765,683,789,692),C(808,700,838,711)]
    def dk(a):   # kő: a homoknál világosabb rész, lágy széllel
        l=a.mean(-1);b=np.median(np.concatenate([l[0],l[-1]]));m=gaussian_filter(np.clip((l-b-.05)/.1,0,1),.6);return rgba(a,m)
    al=np.ones((SH,GW));al*=np.clip((SZ1-zz)/.35,0,1)[:,None]
    v0=C(0,664,30,699);w1=min(range(225,262),key=lambda q:np.abs(C(q,664,min(q+12,263),699).mean(-1)-C(0,664,min(q+12,263)-q,699).mean(-1)).mean());r=C(0,664,w1,699);n=round(TILE*PM/w1);w0=GW/n   # a sín mintája: 252 képpont, 18 talpfa
    ov=14;e=np.linspace(0,1,ov)[None,:,None];t=np.concatenate([r]*n,1);h=round((699-664)/PM/sp);t=rs(t,GW,h);y0=round((SZ1-(GR-664)/PM)/sp);fe=np.clip(np.minimum(np.arange(h)/5.,np.arange(h)[::-1]/5.),0,1)[:,None,None];y1=min(SH,y0+h);yy0=max(0,y0)
    s[yy0:y1]=s[yy0:y1]*(1-fe[yy0-y0:y1-y0])+t[yy0-y0:y1-y0]*fe[yy0-y0:y1-y0]
    for i in range(15):
        q=dk(st[R.integers(5)]);k=R.uniform(.9,1.5);q=rs(q,q.shape[1]*k*32/PM,q.shape[0]*k*.9*32/PM);x=R.integers(0,GW-q.shape[1]);yy=round((SZ1-R.uniform(-.75,-.12))/sp)-q.shape[0]//2;yy=min(SH-q.shape[0]-14,max(0,yy));v=s[yy:yy+q.shape[0],x:x+q.shape[1]];a=q[...,3:]*.95;v[:]=v*(1-a)+q[...,:3]*a
    # perem: szürke, világos él, alatta a talaj árnyékos fala, csipkés aljjal
    e0=-.86;lip=np.clip(1-np.abs(zz-e0+.03)/.055,0,1)[:,None,None]*(.75+.25*np.clip(noise(GW,1,9,0),-1,1)[...,None]);s=s*(1-lip)+np.array([.50,.47,.41])*lip
    so=rs(np.concatenate([C(0,717,262,729),C(0,717,262,729)[:,::-1]]*2,1),GW,round(.55/sp));y0=round((SZ1-e0+.06)/sp);n=min(SH-y0,so.shape[0]);s[y0:y0+n]=so[:n]*.8;lo=np.clip((zz-SZ0)/(.26+.12*noise(GW,1,8,0).clip(-1,1).T)[None,:,0] if 0 else (zz[:,None]-SZ0-.05-.07*(1+noise(GW,1,7,0).clip(-1.4,1.4)))/.09,0,1);al*=lo
    o[GH:,:GW,:3]=s;o[GH:,:GW,3]=al;o[GH:,GW:]=0
    save(o,'yard_ground.webp',86)
def comp(a,b,x,y,k=1.):
    """b (rgba) az a-ra, vízszintesen körbeérve"""
    h,w=b.shape[:2];ix=(x+np.arange(w))%a.shape[1];ys=np.arange(h)+y;m=(ys>=0)&(ys<a.shape[0]);v=a[np.ix_(ys[m],ix)];q=b[m];l=q[...,3:]*k;ao=l+v[...,3:]*(1-l);v[...,:3]=np.where(ao>0,(q[...,:3]*l+v[...,:3]*v[...,3:]*(1-l))/np.maximum(ao,1e-6),0);v[...,3:]=ao;a[np.ix_(ys[m],ix)]=v
def far():
    """távoli csarnoksor (2048 x 288 képpont, 66 m x 9,28 m): hátul a régi sor párás, sötétebb képe, elöl a mintakép csarnokai; a talaja a kép aljától 5 m-re"""
    FW,FH=2048,288;pm=FW/66.;gy=FH-round(5*pm);a=np.zeros((FH,FW,4));f=old('yard_far.webp');f=grade(f,.35,1.35,.88,(.95,1.0,1.05));hz=np.array([.60,.665,.70]);f[...,:3]=f[...,:3]*.55+hz*.45
    r=np.zeros((FH,FW,4));r[...,:3]=(.67,.705,.73);u=np.clip(np.arange(FH)/float(gy),0,1);r[...,3]=(u*u*(3-2*u)*.85*(np.arange(FH)<gy+2))[:,None];comp(a,r,0,0)   # párás látóhatár
    f=f[:round(288*.90)];k=.74;f=rs(np.concatenate([f,f[:,::-1]],1),FW,f.shape[0]*k*.62);comp(a,f,0,gy-round(f.shape[0]*.80))
    # talaj
    z=15.6+(gy-np.arange(FH))/pm;g=tone(np.minimum(z,16.5));t=np.broadcast_to(g[:,None],(FH,FW,3))*(1+(noise(FW,FH,60,3)*.03+noise(FW,FH,16,1.4)*.018)[...,None]);m=np.clip((np.arange(FH)-gy+2)/5.,0,1)[:,None]*np.clip((FH-np.arange(FH))/26.,0,1)[:,None];q=rgba(t);q[...,3]=m;comp(a,q,0,0)
    # a mintakép darabjai: (kivágás, bal/jobb lágyítás)
    def cut(x0,y0,x1,y1,fl=0,sky=None):
        c=C(x0,y0,x1,y1);al=np.ones(c.shape[:2]);l=c.mean(-1)
        if sky:al=np.clip((sky-l)/.09,0,1);al=gaussian_filter(al,.5)
        e=np.minimum(1,np.minimum(np.arange(x1-x0)+1,np.arange(x1-x0)[::-1]+1)/2.);al=al*e[None];al*=np.minimum(1,(np.arange(y1-y0)[::-1]+1)/3.)[:,None];c=c*(1-.10)+hz*.10
        q=rgba(c,al);q=q[:,::-1] if fl else q;return q
    B=[(285,275,346,317),(369,275,414,317),(158,275,193,317),(35,255,70,303)];x=0;i=0;S=pm/PM
    seq=[0,2,1,3,0,1,2,0,3,1,2,1,0,3,2,1,0,2];gap=[8,60,20,90,14,34,70,10,52,30,96,12,44,20,64,36,80,24]
    while x<FW-60:
        b=B[seq[i%18]];q=cut(*b,fl=(i*7)%3==1,sky=.72);kx=S*(.9+.35*((i*37)%10)/10);ky=S*(.86+.36*((i*53)%10)/10);q=rs(q,q.shape[1]*kx,q.shape[0]*ky)
        if x+q.shape[1]>FW:break
        q[...,:3]=np.clip(q[...,:3]*(.92+.16*((i*29)%10)/10),0,1);tr=cut(40,234,70,256,fl=i%2,sky=.66)
        if i%3!=1:tq=rs(tr,tr.shape[1]*S*1.5,tr.shape[0]*S*1.3);comp(a,tq,x+q.shape[1]//3,gy+4-q.shape[0]-tq.shape[0]+16,.9)
        comp(a,q,x,gy+6-q.shape[0]);x+=q.shape[1]+gap[i%18];i+=1
    save(a,'yard_far.webp',84)
def poly(a,pts,soft=.7):
    """sokszögmaszk (a kivágás képpontjaiban)"""
    from PIL import ImageDraw
    m=Image.new('L',(a.shape[1]*4,a.shape[0]*4));ImageDraw.Draw(m).polygon([(x*4,y*4) for x,y in pts],fill=255);return rgba(a,gaussian_filter(np.asarray(m.resize((a.shape[1],a.shape[0]),Image.BOX),float)/255,soft*.5))
def props():
    """az udvar tárgyai: a konténerrakás, a raklapos kerítés és a pőrekocsi a mintaképből, a többi a régi lapról, tompább színekkel"""
    G=old('yard_props.webp');A=np.zeros((1400,1024,4));P=[];x=y=rh=0
    OLD={'tower':(0,0,182,494,-7,14,38),'hall':(0,498,495,218,-16,33,14.5),'cont':(186,0,520,220,-12,26,11),'trail':(499,498,374,110,-8,17,5),'crate':(0,720,340,100,-8,17,5),'pipe':(344,720,260,68,-6,13,3.4)}
    T={}
    for n,(u,v,w,h,*g) in OLD.items():T[n]=(grade(G[v:v+h,u:u+w],.42 if n=='tower' else .6,1.3 if n!='hall' else 1.45,.80),*g)
    # konténerek: 298..412 x 372..463; 1 m = 9 képpont (108 m-re hátul), kicsit nagyítva a laphoz
    c=C(296,368,413,466);c=poly(c,[(2,36),(8,8),(33,8),(38,3),(86,3),(88,20),(116,22),(116,64),(107,76),(107,86),(92,84),(62,95),(8,93),(8,56),(2,44)],1.6);ct=c.copy();ct[...,:3]=np.where(gaussian_filter((c[...,:3].mean(-1)>2).astype(float),1)[...,None]>.5,c[...,:3],c[...,:3])
    lx=np.arange(c.shape[1]);ly=np.arange(c.shape[0]);
    # a gép fejlámpája a jobb alsó sarokban: a bal oldali konténerfal folytatása
    ct[74:96,70:107,:3]=ct[74:96,22:59,:3][:, ::-1]*.8;ct[80:,60:,3]=np.clip(ct[80:,60:,3],0,1)*(ly[80:,None]<93);ct[92:,:,3]=0
    # gőz a bal szélen: enyhe sötétítés
    v=np.clip((26-lx)/26,0,1)[None,:,None]*np.clip((ly-52)/20,0,1)[:,None,None]*.20;ct[...,:3]=np.clip(ct[...,:3]-v,0,1);ct=sharp(rs(ct,117*2.4,98*2.4),.5);T['stack']=(ct,-6.5,13,13*98/117)
    # raklapos kerítés: egy mező 37 képpont (3–77 és ami utána jön), 10 mező
    a=C(2,410,76,454);w=74;t=np.concatenate([a,a[:,::-1]*.97,a,a*1.02,a[:,::-1]],1);al=np.ones(t.shape[:2]);al[:2]=0;t=rgba(t,al);l=t[...,:3].mean(-1);t[:6,:,3]*=np.clip((.52-l[:6])/.1,0,1);t=sharp(rs(t,t.shape[1]*1.7,t.shape[0]*1.7),.5);T['fence']=(t,-20.5,41,41*44/370)
    # pőrekocsi konténerrel: 775..925 x 562..660, a jobb széle tükrözve folytatódik
    c=C(774,562,925,662);e=c[8:44].mean(-1).mean(0);q=min(range(16,34),key=lambda q:np.abs(e[-8:]-e[-8-q:-q]).sum());c=np.concatenate([c]+[c[:,-q:]]*4+[c[:,92:96][:,::-1]*.45],1);w=c.shape[1];al=poly(c,[(1,51),(28,50),(34,50),(66,51),(92,46),(90,8),(92,3),(w-6,3),(w-1,8),(w-1,96),(66,96),(61,84),(44,92),(30,92),(28,84),(17,84),(2,62)],1.2);al=sharp(rs(al,w*2.1,100*2.1),.4);T['flat']=(al,0,w/PM/.9,100/PM/.9)
    for n in sorted(T,key=lambda n:-T[n][0].shape[0]):
        a,x0,wm,hm=T[n];h,w=a.shape[:2]
        if x+w>1024:x=0;y+=rh+4;rh=0
        A[y:y+h,x:x+w]=a;P.append('%s:F([%d,%d,%d,%d,%g,%g,%g])'%(n,x,y,w,h,round(x0,2),round(wm,2),round(wm*h/w,2)));x+=w+4;rh=max(rh,h)
    A=A[:y+rh+(y+rh)%2];save(A,'yard_props.webp',86);print(' SPR:F({'+','.join(P)+'}),')
if __name__=='__main__':
    if 'site' in sys.argv:sys.path.insert(0,HERE);import ref_site
    for n in sys.argv[1:]:
        if n=='site':ref_site.run()
        else:globals()[n]()
