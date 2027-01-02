"""A Műhely neonkijelölése: a hét alkatrész derengő körvonala, a belső részeknél (raktér, tartály, áramfejlesztő) a tartalmuk is, egyetlen lapon.
A motornak öt képe van (d0 … d4), a játékbeli öt motorképhez (data/paintbody.js ENG).
A körvonal a játék saját képeiből jön (assets/skin: parts, z5, head_spin; a futómű: tools/paint/neon.js), ezért pontosan a festett gépre illik; a belső részek: tools/paint/render.py hold | tank | gen.
Futtatás: IN=/tmp/p OUT=assets/skin python3 tools/paint/neon.py  -> neon.webp; a kiírt SPR sor a data/neon.js-be való: [lap x, y, szélesség, magasság (képpont), a gépen x, y (m)]"""
import os,re,sys,numpy as np,cv2
from PIL import Image
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..');IN=os.environ.get('IN','/tmp/p');OUT=os.environ.get('OUT',R+'/assets/skin')
P,PX,X0,Y0=96,64,-14.6,-4.8;XW=-15.2;W,H=round(18.6*P),round(10.2*P);PAD=.42   # X0, Y0 a részképek, XW a munkakép bal széle (m); a munkakép és a kész lap képpontja méterenként; a fénynek hagyott szél (m)
COL=dict(re.findall(r"(\w):'(#\w{6})'",re.search(r'COL:\{([^}]*)\}',open(R+'/data/neon.js').read())[1]))
rd=lambda f:np.asarray(Image.open(f).convert('RGBA'),np.float32)/255
G=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
def put(a,x,y):
    """kép a munkaképre, a bal felső sarka (x, y) méterben"""
    o=np.zeros((H,W,4),np.float32);M=np.float32([[1,0,(x-XW)*P],[0,1,(y-Y0)*P]]);b=a.copy();b[...,:3]*=b[...,3:];return cv2.warpAffine(b,M,(W,H),o,cv2.INTER_LINEAR)
over=lambda a,b:b+a*(1-b[...,3:])
def spr(n):
    q=[float(v) for v in re.search(n+r':\[([^\]]*)\]',open(R+'/data/paintbody.js').read())[1].split(',')];x,y,w,h=map(int,q[:4]);return put(rd(R+'/assets/skin/parts.webp')[y:y+h,x:x+w],q[4],q[5])
def jak():
    """az álló páncélrészek: a far- és az orrgyűrű, a nyak- és az orrtok, a gallér (data/machskin.js JKT; render/jacket.js parts)"""
    z=rd(R+'/assets/skin/z5.webp');x0,r,E=-14.45,2.16,-1.47;a=np.zeros((z.shape[0],round(12.83*P),4),np.float32)
    for s,e,y in((-14.45,-13.5,r),(-6.68,-5.75,E),(-5.75,-4.35,r),(-4.35,-3.6,E),(-1.86,-1.62,r)):i,j,k=round((s-x0)*P),round((e-x0)*P),round((y+r)*P);a[:k,i:j]=z[:k,i:j]
    return put(a,x0,-r)
def head():
    """a fej mind a 20 állásának közös körvonala: a kijelölés a fej bármelyik állására ráillik"""
    z=rd(R+'/assets/gfx/head_spin.webp');w,h=250,430;a=np.max([z[(i//5)*h:(i//5+1)*h,(i%5)*w:(i%5+1)*w] for i in range(20)],0);a[...,:3]=.3;return put(a,-1.84,-2.24)
part=dict({'d%d'%i:(lambda i=i:over(spr('chim'),spr('e%d'%i))) for i in range(5)},h=jak,f=head,t=lambda:put(rd(IN+'/tank.png'),X0,Y0),c=lambda:put(rd(IN+'/hold.png'),X0,Y0),g=lambda:put(rd(IN+'/gen.png'),X0,Y0),l=lambda:put(rd(IN+'/track.png'),X0,Y0))
def neon(k):
    im=part[k]();A=im[...,3];c=np.array([int(COL[k[0]][i:i+2],16) for i in(1,3,5)],np.float32)/255;n=33 if k=='l' else 13
    a=cv2.morphologyEx((A>.55).astype(np.float32),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n)));a=(G(a,2)>.5).astype(np.float32);m=a.astype(np.uint8)
    ct=[q for q in cv2.findContours(m,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)[0] if cv2.contourArea(q)>420];ln=np.zeros_like(a);cv2.drawContours(ln,ct,-1,1,4,cv2.LINE_AA);ln=G(ln,.8)
    lum=im[...,:3]@np.array([.299,.587,.114],np.float32);e=np.zeros_like(a)
    if k[0] in'dhl':e=cv2.Canny((G(lum,1.9)*255*2.1).clip(0,255).astype(np.uint8),34,84).astype(np.float32)/255*(cv2.erode(m,np.ones((11,11)))>0);e=np.clip(G(e,1.2)*2,0,1)
    fill=a*(.2 if k=='f' else .14)+np.clip(a-G(a,20),0,1)*.6;al=np.clip(ln+np.clip(G(ln,5)*1.15+G(ln,13)*1.2+G(ln,26)*.7,0,1)*.72+e*.42+fill,0,1);w=np.clip(ln*.72+e*.1,0,1)[...,None];o=np.dstack([(c*(1-w)+w)*al[...,None],al])
    if k in'ctg':   # röntgen: a belső rész a saját színével átszínezve, alatta sötét háttér
        L=np.clip(lum*2+.03,0,1)[...,None];M=a[...,None]*.88;o=over(np.dstack([L*(c*.78+.22)*M,M]),o*np.where(ln[...,None]>.3,1,.6))
    ys,xs=np.nonzero(a>0);q=PAD*P;i=[int(max(0,xs.min()-q)),int(max(0,ys.min()-q)),int(min(W,xs.max()+q)),int(min(H,ys.max()+q))];o=o[i[1]:i[3],i[0]:i[2]]
    # a szélén a fény pontosan nulláig fut ki
    h,w=o.shape[:2];f=lambda n:np.clip(np.minimum(np.arange(n)+.5,n-np.arange(n)-.5)/(.14*P),0,1);o=o*(f(h)[:,None]*f(w)[None])[...,None]
    s=PX/P;o=np.asarray(cv2.resize(o,(round(w*s),round(h*s)),interpolation=cv2.INTER_AREA));o[...,:3]/=np.maximum(o[...,3:],1e-3);return k,o.clip(0,1),XW+i[0]/P,Y0+i[1]/P
S=sorted((neon(k) for k in part),key=lambda r:-r[1].shape[0]);BW=max(r[1].shape[1] for r in S);put2=[];sh=[]   # polcos elrendezés: minden rész az első polcra kerül, ahol elfér
for k,o,x,y in S:
    h,w=o.shape[:2]
    for q in sh:
        if q[1]+w<=BW:break
    else:q=[sum(v[2] for v in sh),0,h+2];sh.append(q)
    put2.append((k,q[1],q[0],w,h,x,y,o));q[1]+=w+2
B=np.zeros((sum(v[2] for v in sh),BW,4),np.float32)
for k,x,y,w,h,_,_,o in put2:B[y:y+h,x:x+w]=o
Image.fromarray((B*255).round().astype('uint8')).save(OUT+'/neon.webp',quality=82,method=6,alpha_quality=85)
print(B.shape[1],B.shape[0],os.path.getsize(OUT+'/neon.webp'));print('SPR:{'+','.join(f"{k}:[{x},{y},{w},{h},{gx:.3f},{gy:.3f}]" for k,x,y,w,h,gx,gy,_ in sorted(put2))+'}')
