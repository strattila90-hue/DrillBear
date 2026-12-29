# A szúróláng (résből nagy nyomással kilövellő, égő gázsugár) képkockái: ugyanaz a térbeli áramlás, mint a sim.py-ban, folyamatos beáramlással.
# Futás a tools/boom mappában, a lefordított adv.so mellett: python3 jet.py j 24   (a kimenet neve, kockák) -> j_00.npy … (fény r, g, b és takarás)
# A kockák körbeérnek: az utolsók az elsőkbe úsznak át. A láng balról jobbra tart, a rés a kép bal szélén, középen van.
import numpy as np, ctypes as ct, scipy.fft as F, scipy.ndimage as N, sys, time
out=sys.argv[1];NF=int(sys.argv[2]);nx,ny,nz=200,72,56;MIX=6;WARM=44;f32=np.float32
L=ct.CDLL('./adv.so');fp=ct.POINTER(ct.c_float);P=lambda a:a.ctypes.data_as(fp);rng=np.random.default_rng(5)
X,Y,Z=np.meshgrid(np.arange(nx),np.arange(ny),np.arange(nz),indexing='ij');X=X.astype(f32);Y=(Y-ny/2).astype(f32);Z=(Z-nz/2).astype(f32);R=np.sqrt(Y*Y+Z*Z)
U=12.0;RN=3.6
inl=(np.exp(-(R/RN)**4)*np.exp(-((X-5)/4.0)**2)).astype(f32)
v=[np.zeros((nx,ny,nz),f32) for _ in range(3)];T=np.zeros_like(X);so=np.zeros_like(X);fuel=np.zeros_like(X)
kx=F.fftfreq(nx)[:,None,None]*2*np.pi;ky=F.fftfreq(ny)[None,:,None]*2*np.pi;kz=F.rfftfreq(nz)[None,None,:]*2*np.pi
sx,sy,sz=np.sin(kx),np.sin(ky),np.sin(kz);k2=(sx*sx+sy*sy+sz*sz).astype(f32);k2[k2<1e-6]=1
def proj(v,div):
    h=[F.rfftn(a,workers=4) for a in v];d=1j*(sx*h[0]+sy*h[1]+sz*h[2])-F.rfftn(div,workers=4);p=d/k2
    return [F.irfftn(h[i]+1j*s*p,s=(nx,ny,nz),workers=4).astype(f32) for i,s in enumerate((sx,sy,sz))]
def grad(a):return [(np.roll(a,-1,i)-np.roll(a,1,i))*.5 for i in range(3)]
def bb(t):
    k=np.array([0,.14,.3,.46,.62,.78,.92,1.1]);c=np.array([[0,0,0],[.05,.004,.001],[.26,.022,.003],[.85,.15,.012],[1.5,.48,.04],[2.0,1.05,.16],[2.4,1.7,.55],[2.8,2.5,1.7]]);return np.stack([np.interp(t,k,c[:,i]) for i in range(3)],-1).astype(f32)
ED=np.clip(np.minimum(np.minimum((nx-1-X)/22,(ny/2-np.abs(Y))/9),(nz/2-np.abs(Z))/9),0,1)**.5;ED=ED.astype(f32)
ph=rng.uniform(0,6.28,(3,6));FR=[];t0=time.time()
for st in range((WARM+(NF+MIX)*2)):
    w1=sum(np.sin(st*(.55+.37*i)+ph[0,i])/(1+i*.4) for i in range(6))*.10;w2=sum(np.sin(st*(.47+.41*i)+ph[1,i])/(1+i*.4) for i in range(6))*.10;pu=1+.16*np.sin(st*.9)+.10*np.sin(st*2.3+1)
    for k,q in ((0,U*pu),(1,U*w1),(2,U*w2)):v[k]=v[k]*(1-inl)+q*inl
    fuel=np.maximum(fuel,inl);T=np.maximum(T*(1-inl*.6),inl*.55)
    # az égés a sugár szélén, levegővel keveredve indul: ahol az üzemanyag már hígult
    mixf=np.clip(1.25-fuel,0,1);burn=fuel*(.030+.075*mixf)*np.clip(X/12,0,1);fuel=fuel-burn;T=np.minimum(T+burn*4.6,1.22);div=(burn*.9).astype(f32)
    v[1]-=T*.02
    g=[grad(a) for a in v];w=[g[2][1]-g[1][2],g[0][2]-g[2][0],g[1][0]-g[0][1]];wm=np.sqrt(w[0]**2+w[1]**2+w[2]**2)+1e-6;e=grad(wm);em=np.sqrt(e[0]**2+e[1]**2+e[2]**2)+1e-5;e=[a/em for a in e];c=.62*np.clip((X-10)/40,0,1)
    v[0]+=c*(e[1]*w[2]-e[2]*w[1]);v[1]+=c*(e[2]*w[0]-e[0]*w[2]);v[2]+=c*(e[0]*w[1]-e[1]*w[0])
    v=proj(v,div);v=[np.clip(a,-15,15)*(.4+.6*ED)*.998 for a in v]
    I=[np.ascontiguousarray(a,f32) for a in (*v,T,so,fuel)];O=[np.empty_like(T) for _ in I]
    L.adv(P(I[0]),P(I[1]),P(I[2]),ct.c_float(1.0),nx,ny,nz,6,(fp*6)(*[P(a) for a in I]),(fp*6)(*[P(a) for a in O]))
    v=O[:3];T,so,fuel=[a*ED for a in O[3:]]
    cool=.008+.030*T**3+.16*np.abs(T-N.uniform_filter(T,5,mode='nearest'));T2=np.maximum(T-cool*np.minimum(1,T*6),0);so=(so+np.maximum(T-T2,0)*.35)*.95;T=T2
    if st>=WARM and (st-WARM)%2==1:
        h=np.clip(T,0,1.1);em=bb(h)*(np.clip(h*3,0,1)**1.2)[...,None]
        # kékes, átlátszó gyök a résnél: jól kevert, korom nélküli láng
        root=np.exp(-(X/17)**2)*np.clip(fuel*1.6,0,1);em=em*(1-.6*root)[...,None]+root[...,None]*np.array([.7,1.15,2.5],f32)*1.2
        d=np.clip(h+root*.5,0,1)*.26;ab=d+so*.05;tr=np.exp(-np.concatenate([np.zeros_like(ab[...,:1]),np.cumsum(ab,-1)[...,:-1]],-1))
        col=(em*(tr*d)[...,None]).sum(2)*1.15;al=1-np.exp(-ab.sum(-1));FR.append(np.concatenate([col,al[...,None]],-1).transpose(1,0,2).astype(f32))
for i in range(NF):
    a=FR[i]
    if i<MIX:q=(i+1)/(MIX+1);a=a*q+FR[NF+i]*(1-q)
    np.save(f'{out}_{i:02d}.npy',a)
print('kész',round(time.time()-t0,1),'s')
