"""háromujjas ceruzafogás: legkisebb négyzetek; kimenet: grip.npz"""
from hand import *
r=.36
rad=nz(np.cross(pn,H[ID['metacarpal3.R']]-T[ID['metacarpal3.R']]));
if rad@(H[ID['finger2-1.R']]-H[ID['finger5-1.R']])<0:rad=-rad # a mutatóujj felé
def pt(k,d,s,l=.15):
    """egy bőrpont-csoport: a csont s arányánál, d irányban legkijjebb"""
    ax=T[k]-H[k];u=(X-H[k])@ax/(ax@ax);c=np.where((w[:,k]>.5)&(abs(u-s)<l))[0];d=nz(d-ax*(d@ax)/(ax@ax));q=(X[c]-H[k])@d;return c[np.argsort(-q)[:4]]
k=lambda i,j:ID['finger%d-%d.R'%(i,j)]
Pi=pt(k(2,3),pn*.95+rad*-.25,.55);Pt=pt(k(1,3),tv,.5);Pm=pt(k(3,3),rad*.85+pn*.35,.5)
Pw=pt(k(2,1),rad*.8-pn*.35,.05,.12)
hyp=np.where(w[:,ID['metacarpal4.R']]+w[:,k(5,1)]+w[:,k(5,2)]+w[:,k(5,3)]>.6)[0]
S0=np.arange(0,len(X),5)
pri=np.array([.75,.0,.75,.25, .95,0,.95,.35, 1.05,0,1.1,.45, 1.05,.0,1.15,.45, 0,0,0,.35,.45, -.35,0])
sig=np.array([.3,.12,.3,.2]*4+[.4,.4,.4,.25,.25,.3,.25])
# kezdő ceruzatengely
c0=X[Pi].mean(0)
def unp(q):
    p=q[:23];o=q[23:26];d=nz(q[26:29]);n=nz(q[29:32]);return p,o,d,n
idx=np.unique(np.concatenate([Pi,Pt,Pm,Pw,hyp[::2],S0]));pos={v:i for i,v in enumerate(idx)}
gi=lambda P:[pos[v] for v in P]
gI,gT,gM,gW,gH=map(gi,(Pi,Pt,Pm,Pw,hyp[::2]))
def cost(q,full=False):
    p,o,d,n=unp(q);Y,R,O=skin(p,idx);e=[]
    def con(g,s,wt=6):
        c=Y[g].mean(0)-o;a=c@d;v=c-a*d;D=np.linalg.norm(v);e.append(wt*(D-r));e.append(1.5*(a-s));return v/D
    vi=con(gI,4.1);vt=con(gT,4.5);vm=con(gM,3.2)
    c=Y[gW].mean(0)-o;a=c@d;e.append(5*(np.linalg.norm(c-a*d)-r-.1))
    # a három érintés kb. 120 fokonként
    e+= [2.5*(vi@vt+.45),2.5*(vi@vm+.45),2.5*(vt@vm+.4)]
    # a bőr nem lóg a ceruzába
    C=Y-o;a=C@d;D=np.linalg.norm(C-a[:,None]*d,axis=1);e+=list(3*np.minimum(0,D-r+.03)*(a>.2))
    # papír: a hegy a síkon, a kézél a síkon fekszik, semmi nincs alatta
    z=C@n;e+=list(2.5*np.minimum(0,z+.05));zz=np.sort(z[gH]);e.append(3*zz[:8].mean())
    # a csukló alacsonyan, kissé hátrahajlítva; a ceruza dőlése 55 fok
    e.append(1.2*((O[ID['wrist.R']]-o)@n-2.9));e.append(4*(d@n-.82));e.append(1*((H[0]-0)@n*0))
    fa=nz(O[ID['lowerarm02.R']]-O[ID['wrist.R']]);e.append(6*(fa@n-.05))
    e+=list((p-pri)/sig*.55);e+=[.3*(np.linalg.norm(q[26:29])-1),.3*(np.linalg.norm(q[29:32])-1)]
    if full:return Y,z,D,a,(vi@vt,vi@vm,vt@vm)
    return np.array(e)
if __name__!='__main__':raise SystemExit
LO=np.array([0,-.25,.1,-.15]*4+[-.9,-.9,-.9,-.2,-.35,-.9,-.35]);HI=np.array([1.45,.25,1.75,1.0]*4+[.9,.9,.9,.95,1.2,.5,.35]);best=None;rng=np.random.default_rng(3)
Y0,R0,O0=skin(pri);ti=(Y0[Pi].mean(0)+Y0[Pt].mean(0)+Y0[Pm].mean(0))/3;we=Y0[Pw].mean(0)
for t in range(4):
    d=nz(we-ti+rng.normal(0,1,3)*(t>0));n=nz(-(nz(H[ID['finger5-1.R']]-H[ID['finger2-1.R']]))*.8-pn*.5+rng.normal(0,.3,3)*(t>0))
    q=np.concatenate([np.clip(pri+rng.normal(0,.12,23)*(t>0),LO+.01,HI-.01),ti-4*d,d,n]);s=least_squares(cost,q,bounds=(np.concatenate([LO,-np.inf*np.ones(9)]),np.concatenate([HI,np.inf*np.ones(9)])),x_scale='jac',max_nfev=70)
    if best is None or s.cost<best.cost:best=s
    print(t,round(s.cost,2),flush=True)
q=best.x;p,o,d,n=unp(q);Y,z,D,a,ang=cost(q,True)
print('szög',(np.degrees(p)).round().tolist(),'dőlés',np.degrees(np.arcsin(d@n)).round(),'min z',z.min().round(2),'min táv',(D[a>.2].min()-r).round(2),np.round(ang,2),'érintés',[(D[g].mean()-r).round(2) for g in(gI,gT,gM,gW)])
# világ: hegy az origóban, z a papír normálisa, x: a ceruza dőlésének vízszintes iránya
xh=nz(d-(d@n)*n);yh=np.cross(n,xh);M=np.array([xh,yh,n])
# ujjmozgás: a hegy (dx,dy) cm-rel arrébb, a csukló és a kézél helyben marad
GR=[];ds=(-1.1,-.55,0,.55,1.1);qb=q.copy()
def shift(dx,dy,q0):
    o1=o+M.T@np.array([dx,dy,0]);sg=np.concatenate([[.25,.08,.25,.2],[.25,.08,.25,.2],[.05]*8,[.3,.3,.3,.25,.25,1e-3,1e-3]])
    def c(v):
        Q=np.concatenate([v[:21],qb[21:23],o1,v[21:24],n]);e=cost(Q);e=e[:-(23+2)];return np.concatenate([e,(v[:21]-qb[:21])/sg[:21]*.5,[.3*(np.linalg.norm(v[21:24])-1)],2*(nz(v[21:24])-d)])
    s=least_squares(c,np.concatenate([q0[:21],q0[26:29]]),x_scale='jac',max_nfev=25);return np.concatenate([s.x[:21],qb[21:23],o1,s.x[21:24],n])
KN=np.zeros((len(X),2)) # [közelség, hosszanti távolság cm] az ujjízületek hátán
for i in range(1,6):
    for j,am in((2,1.),(3,.75)):
        kk=k(i,j);ax=nz(T[kk]-H[kk]+H[kk]-H[k(i,j-1)]);al=(X-H[kk])@ax;own=w[:,kk]+w[:,k(i,j-1)]>.7;dr=(NR@(-pn if i>1 else nT))
        g=np.exp(-(al/.62)**2)*np.clip(dr*1.6,0,1)*am*own;m=g>KN[:,0];KN[m,0]=g[m];KN[m,1]=al[m]
GP=[];GD=[]
for dx in ds:
    for dy in ds:
        Q=shift(dx,dy,qb) if dx or dy else qb;Zz=skin(Q[:23])[0];GP.append((Zz-o)@M.T);GD.append(M@nz(Q[26:29]))
np.savez(os.path.join(os.environ['OUT'],'grip.npz'),GP=np.array(GP),GD=np.array(GD),ds=ds,BK=np.stack([(X-wr)@nz(H[ID['finger3-1.R']]-wr),(X-wr)@rad,-(NR@pn)],1),KN=KN,F=np.array([f if len(f)==4 else f+[f[-1]] for f in FF]),UV=np.array([u if len(u)==4 else u+[u[-1]] for u in UV]),W=w,P=(skin(p)[0]-o)@M.T,d=M@d,p=p,o=o,M=M,q=q)
