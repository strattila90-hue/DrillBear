"""Élethű jobb kéz a MakeHuman (CC0) alapmodelljéből: alak, csontok, bőrözés, ceruzafogás. Egység: cm. """
import numpy as np,json,gzip,sys
from scipy.optimize import least_squares
import os
D=os.environ['MPFB2'].rstrip('/')+'/'
V=[];VT=[];F=[];FT=[];G={};g=''
for l in open(D+'3dobjs/base.obj'):
    p=l.split()
    if not p: continue
    if p[0]=='v': V.append([float(a) for a in p[1:4]])
    elif p[0]=='vt': VT.append([float(a) for a in p[1:3]])
    elif p[0]=='g': g=p[1]
    elif p[0]=='f':
        q=[a.split('/') for a in p[1:]];F.append([int(a[0])-1 for a in q]);FT.append([int(a[1])-1 for a in q]);G.setdefault(g,[]).append(len(F)-1)
V=np.array(V);VT=np.array(VT)
def tgt(f,k):
    for l in gzip.open(D+'targets/'+f+'.target.gz','rt'):
        p=l.split()
        if len(p)==4 and p[0][0]!='#': V[int(p[0])]+=k*np.array([float(a) for a in p[1:]])
tgt('macrodetails/caucasian-male-young',1);tgt('macrodetails/universal-male-young-averagemuscle-averageweight',.6);tgt('macrodetails/universal-male-young-maxmuscle-averageweight',.4);
V*=10 # cm
def cube(n):
    i=sorted({v for f in G[n] for v in F[f]});return V[i].mean(0)
B=json.load(open(D+'rigs/standard/rig.default.json'));B=B.get('bones',B)
W0=json.load(open(D+'rigs/standard/weights.default.json'))['weights']
N=['lowerarm01.R','lowerarm02.R','wrist.R']+['metacarpal%d.R'%i for i in(1,2,3,4)]+['finger%d-%d.R'%(i,j) for i in range(1,6) for j in(1,2,3)]
ID={n:i for i,n in enumerate(N)}
def jo(e):
    if e.get('strategy')=='CUBE':return cube(e['cube_name'])
    if 'vertex_indices' in e:return V[e['vertex_indices']].mean(0)
    return V[e['vertex_index']]
H=np.array([jo(B[n]['head']) for n in N]);T=np.array([jo(B[n]['tail']) for n in N])
PA=[ID.get(B[n]['parent'],-1) for n in N]
w=np.zeros((len(V),len(N)));tot=np.zeros(len(V))
for n,l in W0.items():
    for i,x in l:
        tot[i]+=x
        if n in ID: w[i,ID[n]]+=x
body=set(G['body']);keep=np.where(w.sum(1)>.5*np.maximum(tot,1e-6))[0];ks=set(keep[tot[keep]>0])
fi=[f for f in body if all(v in ks for v in F[f])]
vi=sorted({v for f in fi for v in F[f]});mp={v:i for i,v in enumerate(vi)}
X=V[vi];w=w[vi];w/=w.sum(1,keepdims=True);FF=[[mp[v] for v in F[f]] for f in fi];UV=[[VT[t] for t in FT[f]] for f in fi]
def norms(X):
    n=np.zeros_like(X)
    for f in FF:
        a=np.cross(X[f[2]]-X[f[0]],X[f[-1]]-X[f[1]]);n[f]+=a
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
nz=lambda a:a/np.linalg.norm(a)
# a tenyér síkja: csukló, mutató- és kisujj töve
wr=H[ID['wrist.R']];pn=nz(np.cross(H[ID['finger2-1.R']]-wr,H[ID['finger5-1.R']]-wr)) 
NR=norms(X)
# a tenyér normálisa az ujjbegyek (köröm ellen) irányába mutasson: a hüvelykujj a tenyér felé hajlik
if np.dot(T[ID['finger1-3.R']]-wr,pn)<0: pn=-pn
def Rm(ax,a):
    K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
FAX={}
for i in range(2,6):
    for j in(1,2,3):
        k=ID['finger%d-%d.R'%(i,j)];d=nz(T[k]-H[k]);FAX[k]=nz(np.cross(d,pn))
td=nz(T[ID['finger1-2.R']]-H[ID['finger1-2.R']])
# hüvelykujj: saját hajlítási tengely a saját csontjaiból
a=nz(T[ID['finger1-3.R']]-H[ID['finger1-3.R']]);b=nz(T[ID['finger1-1.R']]-H[ID['finger1-1.R']])
tip=T[ID['finger1-3.R']]
"""p: 2..5 ujj: [flex1,abd,flex2,flex3]*4 ; hüvelyk: rx,ry,rz (CMC), flex2, flex3"""
sel=np.where(w[:,ID['finger1-3.R']]>.9)[0]
def nail(k):
    """a köröm normálisa: az ujjperc legkisebb lapjai a köröm szélén vannak"""
    c=[f for f in FF if all(w[v,k]>.8 for v in f)];n=np.array([np.cross(X[f[2]]-X[f[0]],X[f[-1]]-X[f[1]]) for f in c]);A=np.linalg.norm(n,axis=1);m=np.array([X[f].mean(0) for f in c]);ax=nz(T[k]-H[k])
    o=np.argsort(A)[:max(6,len(A)//5)];v=(m[o]-H[k]);v=(v-np.outer(v@ax,ax)).mean(0);return nz(v)
nT=nail(ID['finger1-3.R']);tv=nz(-nT-a*(-nT@a));TAX=nz(np.cross(a,tv)) # tv: a hüvelykujj begye felé
WA=nz(np.cross(nz(H[ID['finger3-1.R']]-wr),pn))
def fk(p):
    R=[None]*len(N);O=[None]*len(N)
    L=[np.eye(3)]*len(N);L=list(L)
    for i in range(2,6):
        q=p[(i-2)*4:(i-2)*4+4];k1,k2,k3=[ID['finger%d-%d.R'%(i,j)] for j in(1,2,3)]
        L[k1]=Rm(pn,q[1])@Rm(FAX[k1],q[0]);L[k2]=Rm(FAX[k2],q[2]);L[k3]=Rm(FAX[k3],q[3])
    k1,k2,k3=[ID['finger1-%d.R'%j] for j in(1,2,3)];q=p[16:21]
    rv=np.array(q[:3]);an=np.linalg.norm(rv)+1e-9;L[k1]=Rm(rv/an,an);L[k2]=Rm(TAX,q[3]);L[k3]=Rm(TAX,q[4])
    if len(p)>21:L[ID['wrist.R']]=Rm(WA,p[21])@Rm(pn,p[22])
    for i in range(len(N)):
        j=PA[i]
        if j<0:R[i]=L[i];O[i]=H[i]
        else:R[i]=R[j]@L[i];O[i]=R[j]@(H[i]-H[j])+O[j]
    return np.array(R),np.array(O)
def skin(p,idx=None):
    R,O=fk(p);x=X if idx is None else X[idx];ww=w if idx is None else w[idx]
    r=np.zeros_like(x)
    for i in range(len(N)):
        m=ww[:,i]
        if m.max()>0:r+=m[:,None]*((x-H[i])@R[i].T+O[i])
    return r,R,O
def region(k,dirv,s0,s1,cosmin):
    """a csont s0..s1 szakaszán, a dirv felé néző bőrpontok"""
    d=T[k]-H[k];s=(X-H[k])@d/(d@d);return np.where((w[:,k]>.6)&(s>s0)&(s<s1)&(NR@dirv>cosmin))[0]
if __name__=="__main__":
    print(len(X),'pont',len(FF),'lap','tenyér',pn,'hossz',np.linalg.norm(T[ID['finger3-3.R']]-wr));
    for k,n in enumerate(N):print(n,H[k].round(1),np.linalg.norm(T[k]-H[k]).round(2),end=' | ')
