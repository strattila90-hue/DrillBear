# Porosabb kép az egész filmre, utolsó lépésként: python3 poros.py → out/nyito_por.mp4 (hang nélkül); python3 poros.py p 30 55 … → próbaképek (mp) out/por.jpg, balra az eredeti
# Fakóbb, melegebb színek, a fényben úszó porfátyol, lassan szálló porszemek. A por csak ott látszik, ahol fény éri: a fekete fekete marad.
import sys,os,subprocess,numpy as np,cv2
from multiprocessing import Pool
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from cut import SEG,AT,DUR
cv2.setNumThreads(1);O=os.path.dirname(os.path.abspath(__file__))+'/out/';W,H=1280,544
ERO=dict(ful=.8,field=1,konyv=.75,muszer=.6,indit=1,akna=.7,szikla=.45)# jelenetenkénti erő
OKR=np.float32((.50,.70,.92))# a por színe (BGR)
_Z=None
def zaj():
  global _Z
  if _Z is None:
    r=np.random.default_rng(11);a=np.zeros((1024,2048),np.float32)
    for k in range(6):
      n=r.normal(0,1,(4*2**k,8*2**k)).astype(np.float32);n=np.pad(n,2,'wrap');b=cv2.resize(n,None,fx=256/2**k,fy=256/2**k,interpolation=cv2.INTER_CUBIC);p=int(512/2**k);a+=b[p:p+1024,p:p+2048]*.55**k
    a=np.clip(.5+a/a.std()*.22,0,1);_Z=(a,r.random((170,7)).astype(np.float32))
  return _Z
def mezo(t,vx,vy,k,o):# lassan úszó porfelhő
  Z,_=zaj();x=(np.arange(W//4,dtype=np.float32)*4*k+t*vx+o)%2047;y=(np.arange(H//4,dtype=np.float32)*4*k*1.5+t*vy+o*.7)%1023;X,Y=np.meshgrid(x,y);return cv2.resize(cv2.remap(Z,X,Y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP),(W,H),interpolation=cv2.INTER_LINEAR)
def ero(t):
  n=[q for q,_,_ in SEG if AT[q]<=t+1e-6][-1];return ERO.get(n,0)
def por(a,t):# a: 544×1280×3 BGR 0…1
  e=ero(t)
  if not e:return a
  L=a@np.float32((.11,.59,.30));B=cv2.resize(cv2.GaussianBlur(cv2.resize(L,(W//8,H//8),interpolation=cv2.INTER_AREA),(0,0),9),(W,H));B=B[...,None]# a környék fénye: ez világítja meg a port
  g=a*(1-.36*e)+L[...,None]*np.float32((.80,.97,1.12))*.36*e# fakulás, okkeres tónus
  d=.60*mezo(t,26,-5,1.0,0)+.40*mezo(t,58,7,2.1,700);y=np.linspace(0,1,H,dtype=np.float32)[:,None];d=np.clip(d*1.7-.45,0,1)*(.65+.5*y);h=(.17+.62*d[...,None])*e*np.clip(B*2.1+.03,0,.8)
  g=g*(1-h)+OKR*(.28+.72*np.clip(B*1.5,0,1))*h
  S=np.zeros((H,W),np.float32);_,M=zaj()
  for m in M:# porszemek: közeli nagy, életlen és távoli apró
    z=m[2]**3;v=(14+60*z);px=(m[0]*1.1*W+t*v*(.6+m[3])+18*np.sin(t*(.3+m[4])+m[5]*6))%(W+60)-30;py=(m[1]*1.1*H-t*v*.22*(m[5]-.25)+12*np.sin(t*(.4+m[3])+m[4]*6))%(H+60)-30;r=.8+4.2*z;al=(.55+.45*np.sin(t*(1+m[6]*2)+m[4]*9))*(.62 if z<.15 else .24)
    cv2.circle(S,(int(px*8),int(py*8)),int(r*8),float(al),-1,cv2.LINE_AA,3)
  S=cv2.GaussianBlur(S,(0,0),1.1)[...,None];g=g+S*OKR*np.clip(B*1.9+.04,0,1)*e
  return np.clip(g,0,1)
def egy(q):
  t,b=q;F=np.frombuffer(b,np.uint8).reshape(720,1280,3).copy();a=F[88:632].astype(np.float32)/255;F[88:632]=np.uint8(por(a,t)*255+.5);return F.tobytes()
def be(ss=None,n=None):return subprocess.Popen(['ffmpeg','-v','error']+(['-ss',str(ss)] if ss is not None else [])+['-f','concat','-i',O+'nyito.txt']+(['-frames:v',str(n)] if n else [])+['-f','rawvideo','-pix_fmt','bgr24','-'],stdout=subprocess.PIPE)
if __name__=='__main__':
  if 'p' in sys.argv:
    R=[]
    for t in map(float,sys.argv[2:]):
      b=be(t,1).stdout.read(1280*720*3);A=np.frombuffer(b,np.uint8).reshape(720,1280,3)[88:632];R.append(np.hstack([A,np.frombuffer(egy((t,b)),np.uint8).reshape(720,1280,3)[88:632]]))
    cv2.imwrite(O+'por.jpg',cv2.resize(np.vstack(R),None,fx=.6,fy=.6,interpolation=cv2.INTER_AREA));sys.exit()
  def kep():
    p=be();i=0
    while 1:
      b=p.stdout.read(1280*720*3)
      if len(b)<1280*720*3:return
      yield i/24,b;i+=1
  e=subprocess.Popen(f'ffmpeg -y -v error -f rawvideo -pix_fmt bgr24 -s 1280x720 -r 24 -i - -c:v libx264 -preset fast -tune grain -crf 20 -maxrate 2300k -bufsize 7M -pix_fmt yuv420p {O}nyito_por.mp4'.split(),stdin=subprocess.PIPE)
  with Pool(4) as P:
    for b in P.imap(egy,kep(),8):e.stdin.write(b)
  e.stdin.close();e.wait()
