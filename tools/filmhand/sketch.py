"""A kisfilm nyitóképének ceruzarajza (render/film/act_draw.js): python3 sketch.py <világ.png> <assets/story> [próbakép]
   Bemenet: a műhely 2×-es képe (782×1050 világ-képpont, bal felső sarka 0,−372). Kimenet: sk.webp (a ceruza sötétje az átlátszóságban) és a húzások listája (világ-képpont, data/filmdraw.js)."""
import sys,os,json,numpy as np,cv2
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__));K=1.6;Y0=-372;W,H=round(782*K),round(1050*K)
a=sys.argv;sys.argv=['draw','be','.','30'];g={'__name__':'draw'};s=open(os.path.join(HERE,'..','promo','draw.py'),encoding='utf8').read().replace('\nmain()\n','\n').replace('W,H=720,1280','W,H=%d,%d'%(W,H));exec(s,g);sys.argv=a;sm=g['sm'];noise=g['noise']
im=cv2.resize(cv2.imread(a[1]).astype(np.float32)/255,(W,H),interpolation=cv2.INTER_AREA);f=1.3
q=cv2.medianBlur((im*255).astype(np.uint8),7)
for _ in range(4):q=cv2.bilateralFilter(q,11,34,9)
q=cv2.GaussianBlur(q.astype(np.float32)/255,(0,0),1.5*f);gr=cv2.cvtColor(q,cv2.COLOR_BGR2GRAY)
G=lambda z,k:cv2.GaussianBlur(z,(0,0),k*f)
ln=sm((G(gr,2.7)-G(gr,1.6)-.004)/.015)
for c in range(3):z=q[...,c];ln=np.maximum(ln,.8*sm((G(z,2.7)-G(z,1.6)-.007)/.02))
# a lámpa vonalai kézzel (világ-képpont): zsinór, ernyő, karima, égő
LAMP=[[398,-262,398,-220,398,-179],[361,-149,371,-160,384,-170,392,-177,404,-177,412,-170,425,-160,435,-149],[357,-147,378,-145,398,-145,418,-145,439,-147],[384,-143,388,-138,398,-136,408,-138,412,-143]]
for l in LAMP:cv2.polylines(ln,[((np.array(l,float).reshape(-1,2)-[0,Y0])*K*16).astype(np.int32)],False,1.,3,cv2.LINE_AA,4)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);wx,wy=xx/K,yy/K+Y0
# a háttér halványabb, az ember, a láda, a hordó és a lámpa erős vonalat kap
fg=cv2.imread(a[1].replace('.png','_fg.png'),0).astype(np.float32)/255;fg=cv2.resize(fg,(W,H));fg=sm(cv2.GaussianBlur(fg,(0,0),3)*2.2);fg[(wy>-300)&(wy<-125)&(wx>340)&(wx<456)]=1;ln*=.34+.66*fg
GR=np.clip(.55+1.5*(noise(1.9,2)-.32),0,1);dk=1-G(gr,3)**.75;dk=np.clip(dk*(.80+.20*fg),0,1)
line=ln*(.62+.38*GR)*.93;A=line
def save(m,n,q):
    m8=(np.clip(m,0,1)*255+.5).astype(np.uint8);z=np.zeros_like(m8);Image.fromarray(np.dstack([z+44,z+41,z+46,m8]),'RGBA').save(os.path.join(a[2],n),quality=30,method=6,alpha_quality=q);print(n,os.path.getsize(os.path.join(a[2],n)))
save(line,'skl.webp',62);Image.fromarray((cv2.resize(dk,(196,263),interpolation=cv2.INTER_AREA)*255).astype(np.uint8)).save(os.path.join(a[2],'skt.webp'),quality=70,method=6);print('skt',os.path.getsize(os.path.join(a[2],'skt.webp')))
R=[g['smooth'](r,5) for r in g['trace']((ln*(fg>.6))>.42,42)];P=[]
for r in sorted(R,key=lambda r:-len(r)):
    p=np.column_stack([r[:,0]/K,r[:,1]/K+Y0]);m=p.mean(0)
    if m[1]<0 or not(150<m[0]<560) or len(P)>=24:continue
    P.append(p)
O=[];c=np.array([300.,110.]) # sorrend: a fejtől lefelé, mindig a közeli vonallal folytatva; a lámpa a végén
while P:
    _,i,z=min((np.hypot(*(p[z]-c))+.45*p[:,1].min(),i,z) for i,p in enumerate(P) for z in(0,-1));p=P.pop(i);p=p if z==0 else p[::-1];O.append(p);c=p[-1]
L=[cv2.approxPolyDP(p.astype(np.float32)[:,None],.9,False)[:,0].round().astype(int).ravel().tolist() for p in O]+LAMP;print(len(R),len(L),sum(map(len,L)));json.dump(L,open(a[1]+'.json','w'),separators=(',',':'))
if len(a)>3:
    o=np.full((H,W,3),(196,220,232),np.uint8).astype(np.float32);o=o*(1-A[...,None]*.85)
    for i,l in enumerate(L):
        c=np.array(l).reshape(-1,2);c=((c-[0,Y0])*K).astype(np.int32);o=np.ascontiguousarray(o.astype(np.uint8));cv2.polylines(o,[c],False,(int(40+i*97%200),60,int(255-i*53%200)),3);cv2.putText(o,str(i),tuple(map(int,c[len(c)//2])),0,.9,(0,0,255),2)
    cv2.imwrite(a[3],np.hstack([np.full((H,W,3),(196,220,232),np.float32)*(1-A[...,None]*.85),o]))
