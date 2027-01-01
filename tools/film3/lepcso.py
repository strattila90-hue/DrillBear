# A fellépő lábak és a hágcsó tiszta számítása (m): fokok helye, lépések, csípő, térd; és az ütközésvizsgáló: python3 lepcso.py
import numpy as np
WZ=3.46;DX=-3.36;RISE,GO=.27,.20;TD,TH=.20,.035;Y0=-2.24;Z0=WZ-.16;N=12# lépésköz, bejárati mélység, fok mélysége, vastagsága, a felső fok közepe, járófelülete, darab
RX=.40;SX=.115;LEN=(.43,.45);INY=-1.30;INZ=WZ+.026# szárak helye, lábfejek oldalt, lábszár és comb, a padló belül
R_SH=(.052,.056,.092);R_TH=(.092,.125)
ss=lambda x:(lambda x:x*x*(3-2*x))(min(1,max(0,x)))
ty=lambda i:Y0-GO*i
tz=lambda i:Z0-RISE*i
FY=-.075# a lábfej eredője a fok közepétől: a talp eleje a fokon, a sarok kint
D_=15# egy lépés hossza kockában
STEP=[[(48,6,4),(76,4,2),(104,2,0),(136,0,-1),(163,-1,-2)],[(62,5,3),(90,3,1),(120,1,-1),(150,-1,-2),(176,-2,-3)]]# kocka, honnan, hova (-1: bent)
START=(6,5)
def rest(i,j):return np.array([DX+(-SX,SX)[j],ty(i)+FY,tz(i)]) if i>=0 else np.array([DX+(-SX,SX)[j],INY+(.0,.16)[j]+(-1-i)*(.62,.56)[j],INZ])
def foot(j,f):# → hely, sarokemelés
  p=rest(START[j],j)
  for t,a,b in STEP[j]:
    if f>=t+D_:p=rest(b,j);continue
    if f>t:
      e=(f-t)/D_;A,B=rest(a,j),rest(b,j);w=np.sin(np.pi*e)
      if b>=0:z=A[2]+(B[2]-A[2])*ss(e/.72)+.075*np.sin(np.pi*min(1,e/.95))**1;y=A[1]+(B[1]-A[1])*ss((e-.42)/.55)-.15*ss(e/.22)*(1-ss((e-.5)/.42))
      else:z=max(A[2]+(B[2]+.10-A[2])*ss(e/.36),0)-(.10*ss((e-.72)/.28));y=A[1]+(B[1]-A[1])*ss((e-.24)/.66)-.09*np.sin(np.pi*min(1,e/.42))
      return np.array([A[0]+(B[0]-A[0])*e,y,z]),.8*w*(1-e)**.5
    return p,0.
  return p,0.
def hip(f):# a csípő: simított, a két láb közötti és a fokoktól kifelé hajló
  k=np.arange(-9,10);w=np.hanning(21)[1:-1];w/=w.sum();S=np.zeros(3)
  for a,b in zip(k,w):
    P=[foot(j,f+a)[0] for j in(0,1)];lo=min(P[0][2],P[1][2]);m=(P[0]+P[1])/2;inn=ss((m[1]+2.25)/.75);S+=b*np.array([m[0],m[1]-.06-.09*(1-inn),min(lo+.80,m[2]+.70)])
  return S
def pose(f):# → lábanként: lábfej, emelés, boka, térd, csípő
  h=hip(f);O=[]
  for j in(0,1):
    p,l=foot(j,f);r=-.55*l;c,s=np.cos(r),np.sin(r);an=p+np.array([0,-.035*c-.13*s,-.035*s+.13*c]);H=h+np.array([(-.09,.09)[j],0,.10]);d=H-an;L=np.linalg.norm(d);u=d/L;a,b=LEN;L2=min(L,a+b-.004);x=(a*a-b*b+L2*L2)/(2*L2);n=np.cross(u,(1,0,0));n/=np.linalg.norm(n);n=n if n[1]>0 else -n;n=n+np.array([(-.38,.38)[j],0,0]);n-=u*n.dot(u);n/=np.linalg.norm(n);k=an+u*x+n*np.sqrt(max(0,a*a-x*x));O.append((p,l,r,an,k,an+u*L if L<=a+b else k+(H-k)/np.linalg.norm(H-k)*b))
  return O
def dbox(P,c,h):q=np.abs(P-c)-h;return np.linalg.norm(np.maximum(q,0),axis=1)+np.minimum(q.max(1),0)
def leg(o):# mintagömbök a lábon: hely, sugár, név
  p,l,r,an,k,h=o;t=np.linspace(0,1,24)[:,None];A=an+(k-an)*t;B=k+(h-k)*t;c,s=np.cos(r),np.sin(r);F=[]
  for y in np.linspace(-.075,.18,9):
    for x in(-.03,0,.03):F.append((x,y,.04))
  F=np.array(F);F=p+np.c_[F[:,0],F[:,1]*c-F[:,2]*s,F[:,1]*s+F[:,2]*c]
  return [(F,np.full(len(F),.036),'bakancs'),(A,np.interp(t[:,0],(0,.45,1),R_SH),'lábszár'),(B,np.interp(t[:,0],(0,1),R_TH),'comb')]
def check(f):# → a legnagyobb belelógás (m) és mi mivel
  W=[];O=[leg(o) for o in pose(f)]
  for j,L in enumerate(O):
    for P,R,n in L:
      for i in range(N):W.append(((R-dbox(P,np.array([DX,ty(i),tz(i)-TH/2]),np.array([RX,TD/2,TH/2]))).max(),n,'fok%d'%i))
      for x in(-RX,RX):# szár: a fokok végén, a lejtéssel párhuzamos
        a=np.array([DX+x,ty(0),tz(0)]);b=np.array([DX+x,ty(N),tz(N)]);u=(b-a)/np.linalg.norm(b-a);q=np.clip((P-a)@u,0,9)[:,None];W.append(((R+.03-np.linalg.norm(P-a-q*u,axis=1)).max(),n,'szár'))
      # hajótest: tömör fal a -1,96 és -1,75 közt, rajta az ajtónyílás
      m=(P[:,1]+R>-2.0)&(P[:,1]-R<-1.70)
      if m.any():
        d=np.hypot(P[m,0]-DX,np.maximum(0,np.abs(P[m,2]-(WZ+.70))-(.70-.475)));W.append(((d+R[m]-.445).max(),n,'ajtókeret'))
      W.append(((WZ+.025-(P[:,2]-R))[P[:,1]>-1.75].max(initial=-1),n,'padló'))
  for A in O[0]:
    for B in O[1]:
      if A[2]!='comb' or B[2]!='comb':W.append(((A[1][:,None]+B[1][None]-np.linalg.norm(A[0][:,None]-B[0][None],axis=2)).max(),'bal '+A[2],'jobb '+B[2]))
  return sorted(W)[::-1]
if __name__=='__main__':
  T=[]
  for f in np.arange(40,186,.5):
    for w in check(f):
      if w[0]>.004:T.append((round(float(w[0])*1000),float(f),w[1],w[2]))
  D={}
  for m,f,a,b in T:k=(a,b);D.setdefault(k,[]).append((m,f))
  for k,v in sorted(D.items(),key=lambda x:-max(x[1])[0]):print(k,'max %d mm, kocka %g; %g–%g'%(max(v)+(min(q[1] for q in v),max(q[1] for q in v))))
  print('belelógás:',len(D))
