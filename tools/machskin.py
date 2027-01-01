"""A játékbeli gép szintenkénti anyaga (v8.03): test, zárt páncélburkolat és a forgó fúrófej minden képkockája.
v8.71 óta a test (b) és a páncél (z) festett kép: a tools/paint/ állítja elő. Ez az eszköz alapból csak a fejet készíti (h, c, f); a régi b és z: -regi (a festettet felülírja!).
Futtatás a gyökérből: python3 tools/machskin.py [-regi [-z]] [szint …]  (-z: csak a páncélhüvely)  ->  assets/skin/{b,z,h,c,f}<1..10>.webp   (b test, z páncélhüvely, h fej-képkockák, c a fej átlaga, f kiterített palást)
Az anyagok sora a data/lvcol.js MAT-é. A 2–9. szint egymásra épülő szövete a tools/ladder.py-ban, a rozsda és az idegen acél itt van.
A fej alakja és fénye a tools/head3d.py-ból jön: a minta a penge saját (x, s) rendszerében áll, ezért a forgással együtt fordul, és pengénként varrat nélkül ismétlődik."""
import os,sys,numpy as np
sys.dont_write_bytecode=True
from multiprocessing import Pool
from PIL import Image,ImageDraw
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,ROOT+'/tools')
import ws_parts as w,ladder
OUT=ROOT+'/assets/skin';HX=w.H;LV=list(range(10))
RAMP={0:('#1c0d07','#7c3d1c','#d08a52'),9:('#0a080b','#3a3033','#8f7a6c')}
def pats(h,wd,k,seed,vein=True):
    """mintatérképek; k: képpont / (1/64 m) – a minták a gépen mindenhol azonos méretűek"""
    H,W=max(8,int(h/k)),max(8,int(wd/k));up=lambda a,m=1:np.asarray(Image.fromarray(np.float32(a)).resize((wd,h),m),float);n=max(2,round(W/130));P={}
    P['N']=up(w.noise(H,W,n,seed));P['F']=up(w.noise(H,W,n*9,seed+1,2));P['M']=up(w.noise(H,W,max(2,round(W/48)),seed+7,3))
    P['B'],P['W']=[up(v) for v in w.widman(H,W,17+seed)]
    A=H*W;r=np.random.default_rng(seed)
    e,_=w.voro(H,W,max(4,A//9000),seed+5);P['vn']=up(e) if vein else np.full((h,wd),99.)
    J=Image.new('RGBA',(W,H));D=ImageDraw.Draw(J);cs=['#a34f2c','#5d7f86','#b98d3a','#8d8f88','#4f6b4a']
    for i in range(max(3,A//13000)):
        cx,cy,a,b,g=r.uniform(0,W),r.uniform(0,H),r.uniform(20,40),r.uniform(15,26),r.uniform(-.4,.4);R=np.array([[np.cos(g),-np.sin(g)],[np.sin(g),np.cos(g)]]);q=lambda u,v:tuple(R@[u*a,v*b]+[cx,cy])
        pt=[q(-1,-1),q(1,-1),q(1,1),q(-1,1)];D.polygon(pt,fill=cs[(i+seed)%5]+'ff');D.line(pt+[pt[0]],fill='#17100bff',width=3)
        for u,v in((-.78,-.7),(.78,-.7),(.78,.7),(-.78,.7)):X,Y=q(u,v);D.ellipse([X-3,Y-3,X+3,Y+3],fill='#e6d9bcff',outline='#17100bff')
    P['J']=np.asarray(J.resize((wd,h),1),float)/255;y,x=np.mgrid[0:h,0:wd]/float(k);return ladder.maps(P,y,x)
def mat(l,rgb,t,P,s,ink,vein=None,dm=None):
    """rgb: az eredeti kép, t: megvilágítás 0..1, s: az anyag aránya, P: mintatérképek (azonos alakúak); vissza: a kész szín"""
    if l not in RAMP:return ladder.mat(l,rgb,t,P,s,ink,dm,vein)
    if l==9:t=t**1.35
    d,m,L=map(HX,RAMP[l]);T=t[...,None];o=rgb*(1-s)+np.where(T<.5,d+(m-d)*T*2,m+(L-m)*(T*2-1))*s;g=np.zeros_like(rgb);N=P['N']
    if l==0:
        e=np.clip((P['M']-.38)*4,0,1)[...,None]*s;o=o*(1-e*.7)+HX('#b5521c')*((.3+T)*(.65+.7*P['F'][...,None]))*e*.7
        ho=np.clip((P['M']-.8)*16,0,1)*s[...,0];rim=np.clip((P['M']-.72)*12,0,1)[...,None]*s;o=o*(1-rim*.45)+HX('#e08a44')*rim*.45*(.3+T);o=o*(1-ho[...,None]*.9)
    if l==9:
        o=np.clip(o*(1+(.42*P['B']-.2)[...,None]*s)+HX('#ffe9d2')*(P['W']*(.05+.13*t))[...,None]*s,0,1);v=P['vn'] if vein is None else vein
        ln=np.clip(1-v/6.2,0,1);g=HX('#ffd76a')*np.clip(ln*1.35-.3,0,1)[...,None]+HX('#ff4a08')*(ln*.75+.75*np.clip(1-v/22,0,1)**2)[...,None]
    i=ink[...,None];return np.clip(o*(.3+.7*i)+g*(.4+.6*i),0,1)
def norm(V,sel,g):q=np.quantile(V[sel],[.05,.97]);return np.clip((V-q[0])/(q[1]-q[0]),0,1)**g
lum=lambda a:a@[.35,.5,.15]
def matt(a,ember=False):
    """v8.28 (tulajdonosi kérés): matt, poros fém – a csillanás tompább, a szín kicsit fakóbb; a saját fényű erek (telített és világos) érintetlenek"""
    c=a[...,:3];L=c@np.array([.3,.59,.11]);mx=c.max(-1);g=np.clip((mx-.62)/.2,0,1)*np.clip((mx-c.min(-1)-.5)/.2,0,1);g=np.clip((mx-.6)/.2,0,1) if ember else g;t=np.where(L>.42,.42+.3*np.tanh((L-.42)/.42),L);q=(L[...,None]+(c-L[...,None])*.8)*(t/np.maximum(L,1e-3))[...,None]*np.array([1.,.985,.96]);o=a.copy();o[...,:3]=q+(c-q)*g[...,None];return o
def dusk(a,l):
    """v8.28 (a tulajdonos mintaképe): sötétebb, szürkésbarna gép; az 1–3. szint a leginkább, az izzó és türkiz részek érintetlenek"""
    c=a[...,:3];L=c@np.array([.3,.59,.11]);ke=np.clip((c.max(-1)-.72)/.15,0,1)*np.clip((c.max(-1)-c.min(-1)-.4)/.2,0,1);ke=ke*(l>2);s,k=((.50,.70),(.60,.76),(.70,.80))[l] if l<3 else (.85,.86);d=(L[...,None]+(c-L[...,None])*s)*k;o=a.copy();o[...,:3]=np.clip(d*(1-ke[...,None])+c*ke[...,None],0,1);return o
def save(a,n,q):a=dusk(matt(np.clip(a,0,1),n[1:]=='10'),int(n[1:])-1);Image.fromarray((np.clip(a,0,1)*255).round().astype('uint8')).save(f'{OUT}/{n}.webp',quality=q,method=6,alpha_quality=92)
def flat(l):   # test
    A=np.asarray(Image.open(ROOT+'/assets/gfx/mach_body.png').convert('RGBA'),float)/255;rgb,al=A[...,:3],A[...,3];V=lum(rgb);h,W=V.shape;o1=np.full((h,W,1),.93)
    # a veszélyjelző csík és a sárgaréz megtartja a színét
    mx,mn=rgb.max(2),rgb.min(2);o1=o1*(1-.9*w.blur(((mx-mn)>.35*np.maximum(mx,.2)).astype(float),1)[...,None])
    save(np.dstack([mat(l,rgb,norm(V,al>.5,.9),pats(h,W,1,8),o1,np.clip((V-.02)/.12,0,1),None,1-np.clip((w.blur(np.abs(V-w.blur(V,2)),4)-.018)/.02,0,1)),al]),f'b{l+1}',84)   # a minták csak a sima lapokra kerülnek
# --- páncélhüvely (v8.55, render/jacket.js): zárt állapot. Tokok, tetőszeletek, zárógyűrű, gallér, orrgyűrű, vezetősín; a gép oldala nyitva marad (átlátszó). A méretek a data/machskin.js JKT-jéval egyeznek
ZX0,ZX1,ZR,ZGAP,ZLW,ZLH=-14.45,-1.62,2.16,.1,.8,1.94   # hossz, a kép fél magassága; a jobb szélen külön egy lamella (szélesség, fél magasság)
ZE,ZRAIL,ZTOK=1.47,.12,2.08   # a tető széle, a sín szélessége, a tokok sugara
ZSL=[(-13.5,1,4,.825),(-6.64,-1,4,.89),(-3.63,1,3,.67)]   # álló vég, irány, szeletek, lépés
def jacket(l):
    k=96;W,H,g0,LW=round((ZX1-ZX0)*k),round(2*ZR*k),round(ZGAP*k),round(ZLW*k);WT=W+g0+LW;x=np.arange(WT)/k+ZX0;y=(np.arange(H)+.5)/k-ZR;lam=np.arange(WT)>=W+g0;xl=(np.arange(WT)-W-g0)/k
    r=np.full(WT,1.99);edge=[]   # edge: a szeletek szegélye (hely, irány)
    for fx,dr,n,st in ZSL:
        for i in range(n):
            a,b=sorted((fx+dr*i*st,fx+dr*(i+1)*st));r=np.where((x>=a)&(x<b),1.985+.02*(n-1-i),r);edge.append((fx+dr*(i+1)*st,dr))
    lock=(x>-10.46)&(x<-10.1);r=np.where(lock,2.05,r);r=np.where((x<-13.5)|((x>-6.68)&(x<-5.75))|((x>-4.35)&(x<-3.6)),ZTOK,r);r=np.where((x>-5.75)&(x<-4.35),1.98,r);r=np.where(x>-1.86,2.1,r)
    r=np.where(lam,ZLH,np.where(np.arange(WT)<W,r,1e-3));n=y[:,None]/r[None];nn=np.clip(n,-1,1);nz=np.sqrt(1-nn**2);b=~lam
    full=lam|(x<-13.5)|((x>-5.75)&(x<-4.35))|(x>-1.86);bot=np.where(full,9,np.where(lock,ZE,-ZE));al=np.clip((1-np.abs(n))*r[None]*k,0,1)*np.clip((bot[None]-y[:,None])*k+.5,0,1)
    t=np.clip(.10+.62*np.clip(-nn*.62+nz*.78,0,1)**1.3+.42*np.exp(-((nn+.52)/.13)**2)+.10*np.exp(-((nn-.86)/.08)**2),0,1)
    def seam(t,X,c,wd,d,hi,hw,ho,on):return np.clip(np.where(on[None],t*(1-d*np.exp(-((X-c)/wd)**2)[None])*(1+hi*np.exp(-((X-c-ho)/hw)**2)[None]),t),0,1)
    for c,dr in edge:t=seam(t,x,c+dr*.035,.05,.8,.75,.035,-dr*.085,b&(np.abs(x-c)<.3))   # a szelet széle: fényes perem, előtte árnyék
    for c,dr in((-13.5,1),(-6.68,-1),(-3.6,1)):t=seam(t,x,c+dr*.05,.07,.9,.9,.05,-dr*.12,b&(np.abs(x-c)<.4))
    for c in(-5.75,-4.35,-1.86):t=seam(t,x,c-.05,.07,.85,.45,.05,.14,b)
    for c in(-10.46,-10.1):t=seam(t,x,c,.04,.85,.6,.05,.08 if c<-10.2 else -.08,b)
    for c in np.arange(-5.5,-4.36,.28):t=seam(t,x,c,.045,.75,.3,.045,.08,b)
    t=seam(t,xl,ZLW-.02,.05,.7,.5,.05,-.09,lam)   # a lamella elülső éle: fényes perem, alatta árnyék
    im=Image.new('RGBA',(WT,H));d=ImageDraw.Draw(im);q=lambda v:(v-ZX0)*k
    p=[q(-9.98),(-1.72+ZR)*k,q(-9.56),(-1.65+ZR)*k];d.rounded_rectangle([p[0]-7,p[1]-7,p[2]+7,p[3]+7],9,fill='#0c0d0fff',outline='#6d7277ff',width=3);d.rounded_rectangle(p,5,fill='#050506ff')   # a fedélzeti szelep nyílása: itt fúj ki a gáz és a kabin levegője
    for a in(-10.28,):   # a zárógyűrű szegecsei
        for yy in np.arange(-1.3,1.4,.3):cx,cy=q(a),(yy+ZR)*k;d.ellipse([cx-6,cy-6,cx+6,cy+6],fill='#0a0b0dff');d.ellipse([cx-4.5,cy-5.5,cx+3.5,cy+2.5],fill='#aeb4baff')
    o=np.asarray(im,float)/255;c=mat(l,np.repeat(t[...,None],3,2),t,pats(H,WT,k/64,31 if l<2 else 12),np.full((H,WT,1),1.),np.ones((H,WT)));a=o[...,3:];c=c*(1-a)+o[...,:3]*a
    # vezetősín a tető szélén, alatta a tető árnyéka a gépen
    side=(b&~full&(np.arange(WT)<W))[None];Y=y[:,None]*np.ones((1,WT));v=(Y+ZE)/ZRAIL;rail=side&(v>=0)&(v<1)&~lock[None];g=np.clip(.78-.55*np.abs(v-.3)*2,.08,1)*(1-.5*(np.mod(x,.31)<.03)[None]*(np.abs(v-.5)<.25));c=np.where(rail[...,None],g[...,None]*np.array([.80,.76,.70]),c)
    sh=side&(v>=1)&~lock[None];c=np.where(sh[...,None],0.,c);al=np.where(rail,1.,np.where(sh,.62*np.clip(1-(Y+ZE-ZRAIL)/.34,0,1),al));save(np.dstack([c,al]),f'z{l+1}',30)
# --- fej: a head3d.py alakja, fénye; a mintákat a felszín (x, s) pontján olvassa
G={}
def head():
    if G:return G
    src=open(ROOT+'/tools/head3d.py').read().split("if __name__=='__main__'")[0];exec(compile(src,'head3d','exec'),G);return G
def smap():
    g=head();u=np.clip((g['xs']-g['D0'])/(g['TIP']-g['D0']),0,1)[:,None];return np.mod((g['aa'][None]-g['TW']*u)/g['P'],1.)
def fr(i):
    """egy képkocka minden szinten; a sugárkövetés azonos a head3d.frame()-mel"""
    g=head();SS,W,H,NA=g['SS'],g['W'],g['H'],g['NA'];ph=i/g['N']*g['P'];XI,YY=g['XI'],g['YY'];hit=np.full((W*SS,H*SS),-1.);src=np.zeros(hit.shape,bool);R_,PR=g['R_'],g['PR']
    for z in np.arange(2.25,-.001,-.0125):
        a=np.arctan2(YY,z);a=R_[XI,np.mod(((a-ph)/(2*np.pi)*NA).astype(int),NA)],PR[XI,np.mod((a/(2*np.pi)*NA).astype(int),NA)];q=(hit<0)&(np.hypot(YY,z)<=np.maximum(*a));hit[q]=z;src|=q&(a[1]>=a[0])
    ok=hit>=0;an=np.arctan2(YY,np.maximum(np.where(ok,hit,0),1e-6));al=ok.astype(float);er=al.copy()
    for d in range(1,round(.028*g['S_'])+1):er[d:]=np.minimum(er[d:],al[:-d]);er[:-d]=np.minimum(er[:-d],al[d:]);er[:,d:]=np.minimum(er[:,d:],al[:,:-d]);er[:,:-d]=np.minimum(er[:,:-d],al[:,d:])
    B=np.zeros(hit.shape+(3,));I=np.zeros(hit.shape,int);K=np.zeros(hit.shape,int)
    for fl,(RR,MM,MX),p in((False,(R_,g['M_'],g['MR']),ph),(True,(PR,g['PM'],g['MP']),0)):
        q=ok&(src==fl);xi=np.broadcast_to(XI,q.shape)[q];A=an[q];j=np.mod(((A-p)/(2*np.pi)*NA).astype(int),NA);B[q]=g['shade'](RR[xi,j],*[v[xi,j] for v in MX],MM[xi,j],np.sin(A),np.cos(A));I[q]=j;K[q]=MM[xi,j]
    return shadeall(np.clip(B,0,255)/255,np.broadcast_to(XI,I.shape),I,K,ok,(er<.5)&ok,SS)
SM={}
def shadeall(B,X,I,K,ok,edge,SS):
    if not SM:SM['s']=smap();y,x=np.mgrid[0:500,0:480].astype(float);SM['P']={l:ladder.maps(pats(500,480,3,41+l),y/2,x*200/480,200,66,200/12) for l in LV}   # a palást egy pengeosztása ~200 × 250 képpont, varrat nélkül körbeér
    s=SM['s'][X,I];y=np.clip((s*480).astype(int),0,479);V=lum(B);t=np.clip((V-.06)/.62,0,1)**.8;out={}
    tooth=np.isin(K,(2,3));st=np.where(tooth,.12,np.where(K==5,.55,.95))[...,None]
    for l in LV:
        P={k:v[X,y] for k,v in SM['P'][l].items()};v=None
        if l in(7,8,9):  # izzás a menetek árkában: a penge s = 0,72 vonalán, kis kanyarokkal
            x=(X/500-.32);c=.72+.05*np.sin(x*21)+.03*np.sin(x*47+1);v=np.where((K==1)&(x>0)&(X>158),np.abs(s-c)*{7:62,8:58,9:105}[l]*(1+.35*np.sin(x*63)),99.)
        o=mat(l,B,t,P,st,np.clip(V/.08,0,1),v);
        if l==9:o=np.where((K==2)[...,None],HX('#6b4a38')+(HX('#fff3da')-HX('#6b4a38'))*np.clip((V-.25)/.45,0,1)[...,None],o)
        o=np.where(edge[...,None],.05,o);a=ok.astype(float);m=np.concatenate([o*a[...,None],a[...,None]],-1).transpose(1,0,2);h,W=m.shape[0]//SS,m.shape[1]//SS
        m=m.reshape(h,SS,W,SS,4).mean((1,3));m[...,:3]/=np.maximum(m[...,3:],1e-3);out[l]=np.clip(m,0,1).astype(np.float32)
    return out
def flute(l):  # kiterített palást (js/jturn.js): vízszintesen 3 penge, függőlegesen a kúp tövétől a csúcsáig
    g=head();x=np.linspace(-1.22,g['TIP']-.02,256);A=np.asarray(Image.open(ROOT+'/assets/gfx/head_flutes.png').convert('RGB'),float)/255
    xi=np.clip(((x-g['X0'])*g['S_']).astype(int),0,g['W']*g['SS']-1);j=((np.arange(256)+.5)/256*g['NA']/2).astype(int);X,I=np.meshgrid(xi,j,indexing='ij');K=g['M_'][X,I]
    r=shadeall(A,X,I,K,np.ones_like(X,bool),np.zeros_like(X,bool),1)[l].transpose(1,0,2);r[...,3]=1;save(r,f'f{l+1}',84)
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True);RG='-regi' in sys.argv;LV=[int(a)-1 for a in sys.argv[1:] if a[0]!='-'] or LV
    if '-z' in sys.argv:   # csak a páncélhüvely
        if not RG:sys.exit('A páncél képe festett: tools/paint/levels.py jak. A régi kép: -regi -z')
        with Pool(4) as p:p.map(jacket,LV)
        sys.exit()
    with Pool(4) as p:
        if RG:p.map(flat,LV);p.map(jacket,LV)
        F=p.map(fr,range(20),1);p.map(flute,LV)
    for l in LV:
        h,W=F[0][l].shape[:2];S=np.zeros((4*h,5*W,4),np.float32)
        for i,f in enumerate(F):r,c=divmod(i,5);S[r*h:r*h+h,c*W:c*W+W]=f[l]
        save(S,f'h{l+1}',74);q=np.stack([f[l] for f in F]);a=q[...,3:];save(np.concatenate([(q[...,:3]*a).sum(0)/np.maximum(a.sum(0),1e-3),a.min(0)],-1),f'c{l+1}',78)
