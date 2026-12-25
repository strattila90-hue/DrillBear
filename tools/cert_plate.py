import numpy as np,sys
from PIL import Image
from scipy.ndimage import gaussian_filter as G,gaussian_filter1d as G1
L=lambda n:np.asarray(Image.open(n+'.png').convert('L')).astype(np.float32)/255
h,e,z=L('h'),L('e'),L('z');H,W=h.shape;rng=np.random.default_rng(5)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);cx,cy,R=750,872,312;sx,sy=1165,1832
r=np.hypot(xx-cx,yy-cy);rs=np.hypot(xx-sx,yy-sy);disc=G((r<R-14).astype(np.float32),1);seal=G((rs<116).astype(np.float32),1)
# szálcsiszolás: hosszú vízszintes szálak; a Földön és a pecséten körkörös
n=rng.normal(size=(H,W)).astype(np.float32);lin=G1(n,70,axis=1)*11+G1(rng.normal(size=(H,W)),14,axis=1)*2.2
def circ(rad,k):
    pr=G1(rng.normal(size=2200),.8);an=rng.normal(size=(2200,64));an=G1(G1(an,.8,axis=0),1.2,axis=1,mode='wrap')*2.2
    th=(np.arctan2(yy-(cy if k else sy),xx-(cx if k else sx))/(2*np.pi)%1*64).astype(int)%64;i=np.clip(rad*2,0,2199).astype(int);return pr[i]*.9+an[i,th]*.8
br=lin*(1-disc)*(1-seal)+circ(r,1)*disc+circ(rs,0)*seal
# domborzat
hh=G(h,1.3)*21+G(h,5)*15
hh+=np.sqrt(np.clip(1-(r/(R-12))**2,0,1))*46   # a Föld gömbölyded
hh-=G(e,.9)*4.2+G(z,1.5)*7
hh+=br*.10+G(rng.normal(size=(H,W)),30)*8      # apró hullámosság a lemezen
gy,gx=np.gradient(hh);nz=1/np.sqrt(1+gx*gx+gy*gy);nx,ny=-gx*nz,-gy*nz
def env(sweep):
    # fényes sávok a sima lemezen (kasírozott fényforrás), ferde
    u=(xx*.86+yy*.5)/W
    s=.42*np.exp(-((u-sweep)/.13)**2)+.20*np.exp(-((u-sweep-.42)/.22)**2)+.10*np.exp(-((u-sweep+.38)/.10)**2);return s
def render(sweep):
    lx,ly,lz=-.46,-.66,.60;dif=np.clip(nx*lx+ny*ly+nz*lz,0,1)
    hx,hy,hz=-.25,-.36,.90;sp=np.clip(nx*hx+ny*hy+nz*hz,0,1);spec=sp**26*.0+np.clip((sp-.90)/.10,0,1)**3*.75
    # körkörös csiszolás: propeller-csillanás
    def an(X,Y,a0):
        a=np.arctan2(yy-Y,xx-X)-a0;return np.abs(np.cos(a))**14
    aa=an(cx,cy,-2.2+sweep*1.2)*disc*.34*np.clip(r/70,0,1)+an(sx,sy,-2.0+sweep*1.2)*seal*.42*np.clip(rs/30,0,1)
    v=.20+.62*dif+env(sweep)*(1-.75*disc)*(1-.6*seal)+aa+br*.018
    ao=np.clip((G(h,16)-h)*.55,0,.5);v-=ao*.55
    v=np.clip(v,0,1.35)
    # arany-skála: mély barna, meleg arany, világos pezsgő
    ks=np.array([0,.22,.45,.68,.88,1.1,1.35]);C=np.array([[24,12,5],[84,48,16],[150,98,36],[204,150,66],[238,200,118],[255,236,184],[255,250,232]],float)
    o=np.stack([np.interp(v,ks,C[:,i]) for i in range(3)],-1)
    # rézvörös keret és Föld-héjak finom árnyalata (a játék kopott réz / acél világa)
    fr=((xx<74)|(yy<74)|(xx>W-74)|(yy>H-74)).astype(np.float32);
    for X,Y in[(104,104),(W-104,104),(104,H-104),(W-104,H-104)]:fr=np.where(np.hypot(xx-X,yy-Y)<76,0,fr)
    fr=G(fr.astype(np.float32),1.2)[...,None];cop=o*np.array([.80,.58,.46])+6;o=o*(1-fr)+cop*fr
    for a,b,t in[(0,.192,[1.10,.86,.60]),(.192,.546,[1.0,.76,.52]),(.546,.9,[.86,.60,.44]),(.9,1.0,[.70,.66,.62])]:
        m=G(((r>=292*a)&(r<292*b)).astype(np.float32),1)[...,None]*.85;o=o*(1-m)+o*np.array(t)*m
    # vésésben megült sötét patina; élek kopott világosodása
    ink=np.clip(G(e,.7)*1.15,0,1)[...,None]*.86;o=o*(1-ink)+np.array([38,20,9])*ink
    lip=np.clip(np.roll(G(e,1.0),-2,0)-0,0,1)*0
    lt=np.clip(G(e,1.1)-np.roll(np.roll(G(e,1.1),2,0),1,1),-1,0);o+=(-lt)[...,None]*np.array([120,96,54])
    # patina a sarkokban és a keret tövében
    pat=np.clip(G(rng2,26)*30*.5+.55,0,1)*np.clip((np.abs(xx-W/2)/(W/2))**5+(np.abs(yy-H/2)/(H/2))**7,0,1);o*=1-pat[...,None]*np.array([.34,.42,.52])
    # izzó út
    zz=G(z,1.0)[...,None];d=np.clip(1-np.abs(yy-cy)/300,0,1)[...,None];hot=np.array([255,150,48])*(1-d)+np.array([255,238,190])*d;o=o*(1-zz)+hot*zz
    gl=(G(z,9)*1.5+G(z,30)*2.2)[...,None]*disc[...,None];o+=gl*np.array([150,66,14])
    core=np.exp(-(r/64)**2)[...,None];o+=core*np.array([90,58,18])
    # finom árnyék a lemez szélén + bloom
    b=np.clip(o-215,0,None);o+=np.stack([G(b[...,i],10) for i in range(3)],-1)*.8
    return np.clip(o,0,255).astype(np.uint8)
rng2=np.random.default_rng(9).normal(size=(H,W)).astype(np.float32)

ENV=env
m=Image.new('L',(W,H),0)
from PIL import ImageDraw
ImageDraw.Draw(m).rounded_rectangle((26,26,W-26,H-26),46,fill=255)
def out(n,s,f):
    global env
    env=f;a=Image.fromarray(render(s)).convert('RGBA');a.putalpha(m);a=a.crop((20,20,W-20,H-20)).resize((1168,1648),Image.LANCZOS);a.save(n+'.webp',quality=86,method=6);a.save(n+'.png')
out('plate',.3,lambda s:np.full((H,W),.05,np.float32))      # alap: csak szórt fény
out('lit',.75,lambda s:np.full((H,W),.50,np.float32))       # ugyanaz erős fényben; a játék egy vándorló sávban mutatja
