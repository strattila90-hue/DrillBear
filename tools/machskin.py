"""A játékbeli gép szintenkénti anyaga (v8.03): test, zárt páncélburkolat és a forgó fúrófej minden képkockája.
Futtatás a gyökérből: python3 tools/machskin.py [szint …]  ->  assets/skin/{b,s,h,c,f}<1..10>.webp   (b test, s burkolat, h fej-képkockák, c a fej átlaga, f kiterített palást)
Az anyagok sora a data/lvcol.js MAT-é, a szövetek a tools/ws_parts.py-éi.
A fej alakja és fénye a tools/head3d.py-ból jön: a minta a penge saját (x, s) rendszerében áll, ezért a forgással együtt fordul, és pengénként varrat nélkül ismétlődik."""
import os,sys,numpy as np
sys.dont_write_bytecode=True
from multiprocessing import Pool
from PIL import Image,ImageDraw
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,ROOT+'/tools')
import ws_parts as w
OUT=ROOT+'/assets/skin';HX=w.H;LV=list(range(10))
RAMP=[('#1c0d07','#7c3d1c','#d08a52'),('#17130f','#6b5f50','#b5a68c'),('#2a1604','#a87222','#ffe08a'),('#1c2126','#7f8b96','#f2f7fb'),('#06162e','#3a76b8','#c4e6ff'),
('#07080b','#2b3038','#9aa4b4'),('#0f4a5c','#74cbdc','#ffffff'),('#030406','#1a2029','#66768c'),('#1c0838','#8a4ee0','#f2ccff'),('#0a080b','#3a3033','#8f7a6c')]
def pats(h,wd,k,seed,vein=True):
    """mintatérképek; k: képpont / (1/64 m) – a minták a gépen mindenhol azonos méretűek"""
    H,W=max(8,int(h/k)),max(8,int(wd/k));up=lambda a,m=1:np.asarray(Image.fromarray(np.float32(a)).resize((wd,h),m),float);n=max(2,round(W/130));P={}
    P['N']=up(w.noise(H,W,n,seed));P['F']=up(w.noise(H,W,n*9,seed+1,2));P['M']=up(w.noise(H,W,max(2,round(W/48)),seed+7,3))
    P['br']=up(np.repeat(np.random.default_rng(seed+11).random((H,max(2,W//40))),40,1)[:,:W] if W>=80 else np.full((H,W),.5))
    P['B'],P['E']=[up(v) for v in w.widman(H,W,17+seed)]
    A=H*W;r=np.random.default_rng(seed)
    e,ix=w.voro(H,W,max(5,A//1500),seed+3);P['cl']=up(e);P['cf']=np.asarray(Image.fromarray(np.float32(r.uniform(.6,1.3,A//1500+9)[ix])).resize((wd,h),0),float)
    e,_=w.voro(H,W,max(4,A//9000),seed+5);P['vn']=up(e) if vein else np.full((h,wd),99.)
    y,x=np.mgrid[0:H,0:W];P['wv']=up((((x+y)//8+(x-y)//8)%2).astype(float),0);P['hx']=up((x*1.1+y*1.7)/300)
    J=Image.new('RGBA',(W,H));D=ImageDraw.Draw(J);cs=['#a34f2c','#5d7f86','#b98d3a','#8d8f88','#4f6b4a']
    for i in range(max(3,A//13000)):
        cx,cy,a,b,g=r.uniform(0,W),r.uniform(0,H),r.uniform(20,40),r.uniform(15,26),r.uniform(-.4,.4);R=np.array([[np.cos(g),-np.sin(g)],[np.sin(g),np.cos(g)]]);q=lambda u,v:tuple(R@[u*a,v*b]+[cx,cy])
        pt=[q(-1,-1),q(1,-1),q(1,1),q(-1,1)];D.polygon(pt,fill=cs[(i+seed)%5]+'ff');D.line(pt+[pt[0]],fill='#17100bff',width=3)
        for u,v in((-.78,-.7),(.78,-.7),(.78,.7),(-.78,.7)):X,Y=q(u,v);D.ellipse([X-3,Y-3,X+3,Y+3],fill='#e6d9bcff',outline='#17100bff')
    P['J']=np.asarray(J.resize((wd,h),1),float)/255;return P
def mat(l,rgb,t,P,s,ink,vein=None):
    """rgb: az eredeti kép, t: megvilágítás 0..1, s: az anyag aránya, P: mintatérképek (azonos alakúak); vissza: a kész szín"""
    if l==9:t=t**1.35
    d,m,L=map(HX,RAMP[l]);T=t[...,None];o=rgb*(1-s)+np.where(T<.5,d+(m-d)*T*2,m+(L-m)*(T*2-1))*s;g=np.zeros_like(rgb);N=P['N']
    if l==0:
        e=np.clip((P['M']-.38)*4,0,1)[...,None]*s;o=o*(1-e*.7)+HX('#b5521c')*((.3+T)*(.65+.7*P['F'][...,None]))*e*.7
        ho=np.clip((P['M']-.8)*16,0,1)*s[...,0];rim=np.clip((P['M']-.72)*12,0,1)[...,None]*s;o=o*(1-rim*.45)+HX('#e08a44')*rim*.45*(.3+T);o=o*(1-ho[...,None]*.9)
    if l==1:b=P['J'][...,3:]*.92*s;o=o*(1-b)+P['J'][...,:3]*(.3+1.*T)*b
    if l==2:o=o*(1+.16*np.clip(t-.6,0,1)[...,None])*(.94+.12*P['F'][...,None])
    if l==3:o=o*(.86+.28*P['br'][...,None]*s+.14*(1-s))
    if l==4:o=o*.78+.22*(HX('#8f6dff')*N[...,None]+HX('#37d0ff')*(1-N[...,None]))*(.3+T)
    if l==5:ln=np.clip(1-P['cl']/3,0,1)[...,None]*s;o=o*(.8+.3*P['cf'][...,None])*(1-ln*.3)+HX('#ff9a3c')*ln*.95*(.45+T)
    if l==6:ln=np.clip(1-P['cl']/2.6,0,1)[...,None]*s;o=np.clip(o*P['cf'][...,None],0,1);o=o*(1-ln*.75)+ln*.85
    if l==7:o=o*(.72+.75*P['wv'][...,None]*s);ln=np.clip(1-P['vn']/3.6,0,1);g=HX('#25e0ff')*(ln+.55*np.clip(1-P['vn']/12,0,1)**2)[...,None]
    if l==8:
        u=((P['hx']+N*1.1+t*.4)%1)*3;C=[HX('#8a4dff'),HX('#2fc6d8'),HX('#ff6fc4'),HX('#8a4dff')];f=lambda v:v*v*(3-2*v)
        hu=sum(((u>=z)&(u<z+1))[...,None]*(C[z]+(C[z+1]-C[z])*f(np.clip(u-z,0,1))[...,None]) for z in range(3))*1.08;o=o*(1-s)+np.clip(hu*(.18+1.15*T**1.1),0,1)*s
    if l==9:
        o=np.clip(o*(1+(.42*P['B']-.2)[...,None]*s)+HX('#ffe9d2')*(P['E']*(.05+.13*t))[...,None]*s,0,1);v=P['vn'] if vein is None else vein
        ln=np.clip(1-v/6.2,0,1);g=HX('#ffd76a')*np.clip(ln*1.35-.3,0,1)[...,None]+HX('#ff4a08')*(ln*.75+.75*np.clip(1-v/22,0,1)**2)[...,None]
    i=ink[...,None];return np.clip(o*(.3+.7*i)+g*(.4+.6*i),0,1)
def norm(V,sel,g):q=np.quantile(V[sel],[.05,.97]);return np.clip((V-q[0])/(q[1]-q[0]),0,1)**g
lum=lambda a:a@[.35,.5,.15]
def save(a,n,q):Image.fromarray((np.clip(a,0,1)*255).round().astype('uint8')).save(f'{OUT}/{n}.webp',quality=q,method=6,alpha_quality=92)
def flat(l):   # test és burkolat
    A=np.asarray(Image.open(ROOT+'/assets/gfx/mach_body.png').convert('RGBA'),float)/255;rgb,al=A[...,:3],A[...,3];V=lum(rgb);h,W=V.shape;o1=np.full((h,W,1),.93)
    # a veszélyjelző csík és a sárgaréz megtartja a színét
    mx,mn=rgb.max(2),rgb.min(2);o1=o1*(1-.9*w.blur(((mx-mn)>.35*np.maximum(mx,.2)).astype(float),1)[...,None])
    save(np.dstack([mat(l,rgb,norm(V,al>.5,.9),pats(h,W,1,8),o1,np.clip((V-.02)/.12,0,1)),al]),f'b{l+1}',82)
    # burkolat (js/bitgfx.js BG.shell): −12,55…−5,35 × −2…1,28 m, a záródás vonala −0,15 m; hengeres árnyalás lemezenként
    k=96;W,h=round(7.2*k),round(3.28*k);y=(np.arange(h)+.5)/k-2;c=np.where(y<-.15,.97-.80*((y+2)/1.85)**.85,.74-.66*np.clip((y+.15)/1.43,0,1)**.9);c=c+.12*np.exp(-((y+1.72)/.09)**2)
    t=np.clip(np.repeat(c[:,None],W,1),0,1);im=Image.new('L',(W*2,h*2));D=ImageDraw.Draw(im);D.rounded_rectangle([0,0,W*2-1,h*2-1],int(.34*k*2),fill=255);al=np.asarray(im.resize((W,h),1),float)/255
    g=np.repeat(t[...,None],3,2);save(np.dstack([mat(l,g,t,pats(h,W,k/64,31 if l<2 else 12),np.full((h,W,1),1.),np.ones((h,W))),al]),f's{l+1}',80)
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
    if not SM:SM['s']=smap();SM['P']={l:pats(500,480,3,41+l,l!=7) for l in LV}
    s=SM['s'][X,I];y=np.clip((s*480).astype(int),0,479);V=lum(B);t=np.clip((V-.06)/.62,0,1)**.8;out={}
    tooth=np.isin(K,(2,3));st=np.where(tooth,.12,np.where(K==5,.55,.95))[...,None]
    for l in LV:
        P={k:v[X,y] for k,v in SM['P'][l].items()};v=None
        if l in(7,9):  # izzás a menetek árkában: a penge s = 0,72 vonalán, kis kanyarokkal
            x=(X/500-.32);c=.72+.05*np.sin(x*21)+.03*np.sin(x*47+1);v=np.where((K==1)&(x>0)&(X>158),np.abs(s-c)*(105 if l==9 else 95)*(1+.35*np.sin(x*63)),99.)
            if l==7:P['vn']=v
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
    os.makedirs(OUT,exist_ok=True);LV=[int(a)-1 for a in sys.argv[1:]] or LV
    with Pool(4) as p:
        p.map(flat,LV);F=p.map(fr,range(20),1);p.map(flute,LV)
    for l in LV:
        h,W=F[0][l].shape[:2];S=np.zeros((4*h,5*W,4),np.float32)
        for i,f in enumerate(F):r,c=divmod(i,5);S[r*h:r*h+h,c*W:c*W+W]=f[l]
        save(S,f'h{l+1}',74);q=np.stack([f[l] for f in F]);a=q[...,3:];save(np.concatenate([(q[...,:3]*a).sum(0)/np.maximum(a.sum(0),1e-3),a.min(0)],-1),f'c{l+1}',78)
