# Füst, gőz: térbeli áramlástani számítás (a tools/boom/sim.py módszere: félig-Lagrange szállítás, FFT-nyomás, örvényerősítés, felhajtóerő) → out/fs/<név>.npy
# python3 smoke.py <név>;  kimenet: képkocka × magasság × szélesség × 4 (szín, takarás), előre szorzott. Fordítás: gcc -O3 -march=native -fopenmp -shared -fPIC ../boom/adv.c -o out/adv.so -lm
import numpy as np,ctypes as ct,scipy.fft as F,scipy.ndimage as N,sys,os,time
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'out'));os.makedirs('fs',exist_ok=True)
L=ct.CDLL('./adv.so');fp=ct.POINTER(ct.c_float);P=lambda a:a.ctypes.data_as(fp);f32=np.float32
bl=lambda t,a,b,q=.08:np.clip((t-a)/q,0,1)*np.clip((b-t)/q,0,1)
# rács (szélesség, magasság, mélység); kibocsátók: x, y (0…1), sugár (rács), irány x,y,z (rács/lépés), felhajtóerő, idő→erősség; fény: alulról jövő tűzfény, felső fény; elhalás

K=dict(
 chim=dict(n=(96,176,72),d=58,pre=40,E=[(.4,.06,6.5,(.3,3.2,0),.075,lambda t:1-np.clip((t-.7)/.7,0,1))],fire=.75,key=.8,fade=.994),
 jetL=dict(n=(144,104,64),d=60,E=[(0.93,.3+.012*k,1.7,(-1*(9-2*k),1.2+1.6*k,(k-1)*1.2),.02,lambda t,k=k:bl(t,1.06+.02*k,1.06+.3,.04)) for k in range(3)],fire=.35,key=1.0,fade=.972,ex=.16,rho=.26,cu=2.2),
 jetR=dict(n=(144,104,64),d=60,E=[(0.07,.3+.012*k,1.7,(1*(9-2*k),1.2+1.6*k,(k-1)*1.2),.02,lambda t,k=k:bl(t,2.31+.02*k,2.31+.3,.04)) for k in range(3)],fire=.35,key=1.0,fade=.972,ex=.16,rho=.26,cu=2.2),
 roof=dict(n=(144,104,64),d=58,E=[(.2+.6*u,.08+.36*.6*u,1.7+1.2*q,((q-.5)*3,4.5+3.5*w,2*(w-.5)),.03,lambda t,b=.10*abs((u*7)%1-.5),c=.12*q:bl(t,1.89+b,2.02+b+c,.05)) for u,q,w in[((i+.5)/16,(i*.618)%1,(i*.382+.3)%1) for i in range(16)]],fire=.7,key=.75,fade=.972,ex=.12,rho=.2,cu=2.6),
 gear=dict(n=(144,104,56),d=58,pre=50,E=[(x,.03,7,(0,1.6,.1),.06,lambda t:.55) for x in(.22,.5,.78)],fire=.9,key=.12,fade=.986,rho=.13),
 legs=dict(n=(256,64,56),d=86,pre=60,E=[(.06+.86*u,.05+.05*w,2.6+2.6*q,((q-.5)*11,.5+1.5*w,3*(w-.5)),.012,lambda t,b=.1*w,c=.3*q,p=w*6.28:.22+.2*np.sin(t*5+p)+.75*bl(t,2.06+b,2.4+c,.12)+.75*bl(t,3.3+b,3.9,.12)) for u,q,w in [((i+.5)/40+.012*np.sin(i*2.4),(i*.618)%1,(i*.382+.3)%1) for i in range(40)]],fire=.16,key=.62,fade=.987,ex=.05,rho=.075,floor=1,cu=2.6),
 head=dict(n=(128,144,64),d=101,E=[(.5,.42,6,(2.6,1.2,0),.07,lambda t:np.clip((t-1.7)/1.6,0,1)*.8),(.5,.5,5,(-2.8,1.4,0),.07,lambda t:np.clip((t-1.7)/1.6,0,1)*.6)],fire=1.0,key=.3,fade=.988,rho=.17))
nm=sys.argv[1];k=K[nm];nx,ny,nz=k['n'];rng=np.random.default_rng(len(nm)*7+nx);t0=time.time()
Y0,X0,Z0=[a.astype(f32) for a in np.meshgrid(np.arange(ny),np.arange(nx),np.arange(nz),indexing='ij')];X,Y,Z=[a.transpose(1,0,2) for a in(X0,Y0,Z0)]
sx,sy,sz=[np.sin(q) for q in(F.fftfreq(nx)[:,None,None]*2*np.pi,F.fftfreq(ny)[None,:,None]*2*np.pi,F.rfftfreq(nz)[None,None,:]*2*np.pi)];k2=(sx*sx+sy*sy+sz*sz).astype(f32);k2[k2<1e-6]=1
def proj(v,d):# d: a gőz tágulása
  h=[F.rfftn(a,workers=4) for a in v];p=(1j*(sx*h[0]+sy*h[1]+sz*h[2])-F.rfftn(d,workers=4))/k2;return [F.irfftn(h[i]+1j*s*p,s=(nx,ny,nz),workers=4).astype(f32) for i,s in enumerate((sx,sy,sz))]
grad=lambda a:[(np.roll(a,-1,i)-np.roll(a,1,i))*.5 for i in range(3)]
def curl(s):
  p=[N.gaussian_filter(rng.standard_normal((nx,ny,nz)).astype(f32),s,mode='wrap') for _ in range(3)];g=[grad(a) for a in p];c=[g[2][1]-g[1][2],g[0][2]-g[2][0],g[1][0]-g[0][1]];m=np.sqrt(sum((q*q).mean() for q in c));return [(q/m).astype(f32) for q in c]
CC=[curl(6),curl(2.6)];sh=lambda a,d:[np.roll(q,d,1) for q in a]
ed=lambda q,n,w=9:np.clip(np.minimum(q,n-1-q)/w,0,1);ED=(ed(X,nx)*np.clip((ny-1-Y)/16,0,1)*ed(Z,nz,6)).astype(f32);ED=ED**.5
EM=[(np.exp(-(((X-e[0]*nx)**2+(Y-e[1]*ny)**2+(Z-nz/2)**2)/e[2]**2)**1.5).astype(f32),e) for e in k['E']]
v=[np.zeros((nx,ny,nz),f32) for _ in range(3)];so=np.zeros_like(v[0]);T=np.zeros_like(so);out=[];pre=k.get('pre',0);SUB=2
for st in range((pre+k['d'])*SUB):
  t=(st/SUB-pre)/24;q0=float(np.exp(.55*np.sin(st*.31)+.35*np.sin(st*.83+1))*.75)
  Q=np.zeros_like(so)
  for m,e in EM:
    g=float(e[5](max(t,0) if pre else t))
    if g>0:
      a=m*float(g)
      for i in range(3):v[i]+=a*(e[3][i]*(.75+.35*q0)-v[i])*.55
      Q+=a;so=np.maximum(so,a*(.75+.3*q0));T=np.maximum(T,a)
  v[1]+=T*EM[0][1][4]*2.2
  for c,A,d in zip(CC,(.05,.07),(st//3,st//2)):
    for i in range(3):v[i]+=np.roll(c[i],d,1)*np.minimum(1,so*3)*A*k.get('cu',1)
  g=[grad(a) for a in v];w=[g[2][1]-g[1][2],g[0][2]-g[2][0],g[1][0]-g[0][1]];wm=np.sqrt(w[0]**2+w[1]**2+w[2]**2);e=grad(wm);em=np.sqrt(e[0]**2+e[1]**2+e[2]**2)+1e-4;e=[a/em for a in e];c=.32
  v[0]+=c*(e[1]*w[2]-e[2]*w[1]);v[1]+=c*(e[2]*w[0]-e[0]*w[2]);v[2]+=c*(e[0]*w[1]-e[1]*w[0])
  if k.get('floor'):v[1][:,:4]=np.maximum(v[1][:,:4],0)
  v=[np.clip(a,-12,12)*.99*ED for a in proj(v,Q*k.get('ex',.25))]
  S=[np.ascontiguousarray(a,f32) for a in(*v,T,so)];O=[np.empty((nx,ny,nz),f32) for _ in S];L.adv(P(S[0]),P(S[1]),P(S[2]),ct.c_float(1),nx,ny,nz,5,(fp*5)(*[P(a) for a in S]),(fp*5)(*[P(a) for a in O]))
  v=O[:3];T=O[3]*.965*ED;so=O[4]*k['fade']*ED
  if st%SUB==SUB-1 and st>=pre*SUB:
    D=so*k.get('rho',.22);fr=D[:,:,::-1];tr=np.exp(-np.concatenate([np.zeros_like(fr[...,:1]),np.cumsum(fr,-1)[...,:-1]],-1))
    up=np.exp(-.55*(np.cumsum(D[:,::-1],1)[:,::-1]-D))[:,:,::-1];dn=np.exp(-.45*(np.cumsum(D,1)-D))[:,:,::-1]*np.exp(-Y/ny*3.2)# felső hideg fény; alsó tűzfény, felfelé gyengül
    al=1-np.exp(-fr);c=al*tr;col=(c*(up*k['key']))[...,None]*np.array([.62,.74,.92],f32)*.5+(c*dn*k['fire'])[...,None]*np.array([1,.36,.09],f32)*.9+c[...,None]*np.array([.03,.03,.034],f32)
    out.append(np.concatenate([col.sum(2),c.sum(2)[...,None]],-1).transpose(1,0,2)[::-1].astype(np.float16))
np.save('fs/'+nm+'.npy',np.stack(out));print(nm,len(out),round(time.time()-t0),'s')
