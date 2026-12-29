# A robbanás képkockáinak számítása: térbeli, táguló, égő gáz (félig-Lagrange szállítás, nyomás FFT-vel, örvényerősítés, hűlés, korom).
# Fordítás: gcc -O3 -march=native -fopenmp -shared -fPIC adv.c -o adv.so -lm   (a tools/boom mappában)
# A tervhez használt futás: python3 sim.py 128 k 3 22 3.2 2.4 1.2   (rács, kimenet neve, mag, lépéspárok, tágulás, korom, örvénylés)
# Kimenet: k_00.npy … k_31.npy (fény r, g, b és takarás); a szúróláng: jet.py; a játék képe: atlas.py.
import numpy as np, ctypes as ct, scipy.fft as F, scipy.ndimage as N, sys, time
from PIL import Image
n=int(sys.argv[1]);nx,ny,nz=n,n,int(n*.75);out=sys.argv[2];seed=int(sys.argv[3]);NF=int(sys.argv[4]);SUB=2;EX=float(sys.argv[5]) if len(sys.argv)>5 else 3.2;TB=float(sys.argv[7]) if len(sys.argv)>7 else 1;SO=float(sys.argv[6]) if len(sys.argv)>6 else 2.6
L=ct.CDLL('./adv.so');fp=ct.POINTER(ct.c_float);P=lambda a:a.ctypes.data_as(fp)
rng=np.random.default_rng(seed);f32=np.float32
X,Y,Z=np.meshgrid(np.arange(nx),np.arange(ny),np.arange(nz),indexing='ij');X=(X-nx/2).astype(f32);Y=(Y-ny*.5).astype(f32);Z=(Z-nz/2).astype(f32)
def noise(s):
    a=N.gaussian_filter(rng.standard_normal((nx,ny,nz)).astype(f32),s,mode='wrap');return a/a.std()
R=n*.085;r=np.sqrt(X*X+(Y)**2+Z*Z);nz1=noise(n*.03);nz2=noise(n*.012)
core=np.clip(1.25-(r+nz1*R*.28+nz2*R*.12)/R,0,1)
fuel=np.minimum(core*3,1).astype(f32);T=(fuel*1.0).astype(f32);so=np.zeros_like(T)
# kidobott csóvák: gyors, forró csomók több irányba
v=[np.zeros_like(T) for _ in range(3)]
for i in range(26):
    a=rng.uniform(0,2*np.pi);b=rng.uniform(-.55,.55);d=np.array([np.cos(a)*np.cos(b),np.sin(a)*np.cos(b),np.sin(b)]);c=d*R*.9
    g=np.exp(-((X-c[0])**2+(Y-c[1])**2+(Z-c[2])**2)/(R*rng.uniform(.18,.34))**2).astype(f32);s=n*rng.uniform(.03,.11)
    for k in range(3):v[k]+=g*d[k]*s
    fuel=np.maximum(fuel,np.minimum(g*1.6,1));T=np.maximum(T,np.minimum(g*1.6,1))
pn=noise(n*.02)*.6+noise(n*.045)*.7
fuel=(fuel*np.clip(.75+.55*pn,.05,1.6)).astype(f32);T=(T*np.clip(.9+.25*pn,.3,1.2)).astype(f32)
CN=[[noise(q) for _ in range(3)] for q in (n*.05,n*.022,n*.011)]
def curl(p):
    g=[[ (np.roll(a,-1,i)-np.roll(a,1,i))*.5 for i in range(3)] for a in p];c=[g[2][1]-g[1][2],g[0][2]-g[2][0],g[1][0]-g[0][1]];m=np.sqrt(sum((q*q).mean() for q in c));return [q/m for q in c]
CC=[curl(p) for p in CN]
kx=F.fftfreq(nx)[:,None,None]*2*np.pi;ky=F.fftfreq(ny)[None,:,None]*2*np.pi;kz=F.rfftfreq(nz)[None,None,:]*2*np.pi
sx,sy,sz=np.sin(kx),np.sin(ky),np.sin(kz);k2=(sx*sx+sy*sy+sz*sz).astype(f32);k2[k2<1e-6]=1
def proj(v,div):
    h=[F.rfftn(a,workers=4) for a in v];d=1j*(sx*h[0]+sy*h[1]+sz*h[2])-F.rfftn(div,workers=4);p=d/k2
    return [F.irfftn(h[i]+1j*s*p,s=(nx,ny,nz),workers=4).astype(f32) for i,s in enumerate((sx,sy,sz))]
def grad(a):return [(np.roll(a,-1,i)-np.roll(a,1,i))*.5 for i in range(3)]
def bb(t):# hőmérséklet -> festett tűzszínek
    k=np.array([0,.14,.3,.46,.62,.78,.92,1.1]);c=np.array([[0,0,0],[.05,.004,.001],[.26,.022,.003],[.85,.15,.012],[1.5,.48,.04],[2.0,1.05,.16],[2.4,1.7,.55],[2.8,2.5,1.7]]);return np.stack([np.interp(t,k,c[:,i]) for i in range(3)],-1).astype(f32)
KN=72/n;ED=np.clip((1-np.maximum(np.maximum(np.abs(X)/(nx/2),np.abs(Y)/(ny/2)),np.abs(Z)/(nz/2)))/.10,0,1)**.35;ED=ED.astype(f32);t0=time.time();fr=0
for st in range(NF*SUB):
    t=st/SUB
    burn=fuel*(.20 if t<5 else .10);fuel=fuel-burn;T=np.minimum(T+burn*.9,1.25)
    div=(burn*(EX if t<6 else .8)).astype(f32)
    # felhajtóerő (y lefelé nő a képen), örvénylés erősítése
    v[1]-= (T*.055-so*.006)*(n/128)*(1 if t>6 else .3)
    hot=np.minimum(1,(T+fuel)*2.5)
    if t<14:
        for q,A in zip(CC,(.0050,.0052,.0040)):
            sg=np.cos(t*.7+A*900);
            for k in range(3):v[k]+=q[k]*hot*n*A*TB*(1 if t<5 else .45)*(.6+.4*sg)
    g=[grad(a) for a in v];w=[g[2][1]-g[1][2],g[0][2]-g[2][0],g[1][0]-g[0][1]];wm=np.sqrt(w[0]**2+w[1]**2+w[2]**2)+1e-6
    e=grad(wm);em=np.sqrt(e[0]**2+e[1]**2+e[2]**2)+1e-5;e=[a/em for a in e];c=.42*n/72
    v[0]+=c*(e[1]*w[2]-e[2]*w[1]);v[1]+=c*(e[2]*w[0]-e[0]*w[2]);v[2]+=c*(e[0]*w[1]-e[1]*w[0])
    v=proj(v,div);v=[np.clip(a,-n*.13,n*.13)*.985 for a in v]
    S=[np.ascontiguousarray(a,f32) for a in (*v,T,so,fuel)];O=[np.empty_like(T) for _ in S]
    L.adv(P(S[0]),P(S[1]),P(S[2]),ct.c_float(1.0),nx,ny,nz,6,(fp*6)(*[P(a) for a in S]),(fp*6)(*[P(a) for a in O]))
    v=O[:3];T,so,fuel=[a*ED for a in O[3:]]
    cool=(.0055+.022*T**3)+.17*np.maximum(N.uniform_filter(T,3,mode='wrap')*0+np.abs(T-N.uniform_filter(T,5,mode='wrap')),0);T2=np.maximum(T-cool*np.minimum(1,T*6),0);so=so+np.maximum(T-T2,0)*SO;so*=(.997 if t<20 else .975);T=T2
    if st<28 or st%4==3:# az égő szakasz minden lépése kép, a füsté csak minden negyedik
        # kép: a mélység mentén elölről hátra; a füstöt a tűz fénye világítja
        em=bb(np.clip(T,0,1))*(np.clip(T*3,0,1)**1.2)[...,None];lum=em.mean(-1);gl=N.gaussian_filter(lum,n*.045)+.5*N.gaussian_filter(lum,n*.016)
        ab=so*.17*KN+np.clip(T,0,1)*.16*KN;tr=np.exp(-np.concatenate([np.zeros_like(ab[...,:1]),np.cumsum(ab,-1)[...,:-1]],-1))
        # felső fény a füstön
        sh=np.exp(-np.cumsum(so*.05*KN,1));sm=(.018+.07*sh)[...,None]*np.array([1,.93,.86],f32)+np.minimum(gl*2.6,.9)[...,None]*np.array([1.0,.30,.06],f32)
        col=((em*.85+0)*tr[...,None]*(np.clip(T,0,1)*.42*KN)[...,None]+sm*(so*.17*KN*tr)[...,None]).sum(2);al=1-np.exp(-ab.sum(-1))
        np.save(f'{out}_{fr:02d}.npy',np.concatenate([col,al[...,None]],-1).transpose(1,0,2).astype(f32));fr+=1
print('kész',round(time.time()-t0,1),'s')
