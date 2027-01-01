# A gépindítás képe: python3 telepkep.py → out/seg/indit.mp4 és hanggal out/telepindit.mp4; p 100 500 … → próbakockák out/pt.jpg
# A kihagyott (lassú mozgású) kockákat a két szomszéd mozgásbecsléséből rakja össze.
import sys,os,subprocess,numpy as np;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import post as P,cv2
from telepvag import *
from PIL import Image
from multiprocessing import Pool
cv2.setNumThreads(1);O=os.path.dirname(os.path.abspath(__file__))+'/out/';W,H=1280,544;fp=lambda s,i:O+f'mech/{s}/{i:04d}.png'
ld=lambda s,i:np.asarray(Image.open(fp(s,i)).convert('RGB'),np.float32)/255
def mid(a,b,u):
  g=[cv2.cvtColor(np.uint8(np.clip(q,0,1)*255),cv2.COLOR_RGB2GRAY) for q in(a,b)];d=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);f=d.calc(g[0],g[1],None);r=d.calc(g[1],g[0],None);h,w=g[0].shape;y,x=np.mgrid[0:h,0:w].astype(np.float32)
  A_=cv2.remap(a,x-f[...,0]*u,y-f[...,1]*u,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);B_=cv2.remap(b,x-r[...,0]*(1-u),y-r[...,1]*(1-u),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);return A_*(1-u)+B_*u
def src(s,i,n):
  if os.path.exists(fp(s,i)):return ld(s,i)
  a=i
  while a>1 and not os.path.exists(fp(s,a)):a-=1
  b=i
  while b<n and not os.path.exists(fp(s,b)):b+=1
  if not os.path.exists(fp(s,a)):a=b
  if not os.path.exists(fp(s,b)):b=a
  if not os.path.exists(fp(s,a)):return np.zeros((408,960,3),np.float32)
  return ld(s,a) if a==b else mid(ld(s,a),ld(s,b),(i-a)/(b-a))
_NO=None
def goz(a,f):# az ajtó tömítése elenged: a rés mentén kicsapó, táguló pára (f: a k6 kockája)
  global _NO
  import ajto as J
  t=(f-J.RES)/24
  if not 0<t<2.2:return a
  if _NO is None:
    g=np.random.default_rng(5);_NO=sum(cv2.resize(g.normal(0,1,(12*2**k,16*2**k)).astype(np.float32),(1200,720),interpolation=cv2.INTER_CUBIC)*.6**k for k in range(5));_NO=np.clip(.5+_NO/_NO.std()*.28,0,1)
  g=np.random.default_rng(8);h,w=204,480;y,x=np.mgrid[0:h,0:w].astype(np.float32);D=np.zeros((h,w),np.float32)
  for c in g.random((70,7)):
    q=t-c[0]**1.6*.5
    if q<=0:continue
    s_=c[1];py=(-.1+1.15*s_)*h;px=(.835-.10*max(0,s_-.72)/.28-.06*max(0,.12-s_)/.12)*w;v=(30+75*c[2])*(1-np.exp(-q*3.2))/1.6;an=(-.5+c[3])*1.5+(0 if c[6]<.72 else np.pi);px+=v*np.cos(an);py+=v*np.sin(an)*.6-9*q*q-5*q;r=5+26*(1-np.exp(-q*1.5))*(.6+.6*c[4]);D+=.46*np.exp(-q*2.1)*min(1,q/.06)*np.exp(-((x-px)**2+(y-py)**2)/(2*r*r))
  o=int(t*30);D=D*np.clip(_NO[60+o:60+o+h*2:2,200-o*2:200-o*2+w*2:2]*1.9-.35,0,1.3);D=cv2.resize(1-np.exp(-D*1.25),(W,H),interpolation=cv2.INTER_CUBIC)[...,None];return a*(1-.62*D)+D*.62*np.array((.98,.80,.62),np.float32)
def para(a,f,x0,y0,g=.4,sd=3,dx=.25):# egy illesztésnél szivárgó, fölszálló gőzfonal a fülkében (x0,y0: a kép arányában)
  goz(a,-1) if _NO is not None else goz(a,39);h,w=136,320;y,x=np.mgrid[0:h,0:w].astype(np.float32);D=np.zeros((h,w),np.float32);r_=np.random.default_rng(sd).random((400,3));t=f/24+4
  for i in range(int((t-2.6)*11),int(t*11)):
    q=t-i/11;c=r_[i%400];e=q/2.6
    if not 0<e<1:continue
    px=x0*w+q*w*.05*dx*4+np.sin(q*2.1+c[0]*3+f*.02)*5*e;py=y0*h-q*26+c[1]*4;r=2.2+17*e;D+=.30*np.sin(np.pi*e)**.7*(1-e)*np.exp(-((x-px)**2+(y-py)**2)/(2*r*r))
  o=(f*2)%300;D=D*np.clip(_NO[o:o+h*2:2,300:300+w*2:2]*2-.4,0,1.4);D=cv2.resize(D,(W,H),interpolation=cv2.INTER_CUBIC)[...,None].clip(0,1);return a*(1-g*D)+g*D*np.array((.80,.58,.38),np.float32)
def frame(f):
  k=0
  for s,n in L:
    if f<k+n:break
    k+=n
  a=src(s,f-k+1,n);a=np.clip(cv2.resize(a,(W,H),interpolation=cv2.INTER_LANCZOS4),0,1);b=cv2.GaussianBlur(a,(0,0),1.3);a=np.clip(a+(a-b)*.35,0,1);a=goz(a,f-k+1) if s=='k6' else para(a,f-k,.13,.78,.36*min(1,max(0,(120-f+k)/30))) if s=='kab' and f-k<120 else para(a,f-k,.90,.60,.34*min(1,(f-k-150)/40),7,-.15) if s=='kab' and f-k>150 else a
  if f<36:a=a*(f/36)**1.5
  if f>=NF-20:a=a*((NF-f)/20)**1.2
  return np.uint8(np.clip(a,0,1)*255)
if __name__=='__main__':
  if sys.argv[1:2]==['p']:
    F=[int(q) for q in sys.argv[2:]];S=Image.new('RGB',(1920,272*((len(F)+2)//3)))
    for k,f in enumerate(F):S.paste(Image.fromarray(frame(f)).resize((640,272)),(k%3*640,k//3*272))
    S.save(O+'pt.jpg');sys.exit()
  os.makedirs(O+'seg',exist_ok=True);pr=subprocess.Popen(f'ffmpeg -y -loglevel error -f rawvideo -pix_fmt rgb24 -s 1280x720 -r 24 -i - -c:v libx264 -crf 13 -preset fast -pix_fmt yuv420p -video_track_timescale 24000 {O}seg/indit.mp4'.split(),stdin=subprocess.PIPE);B=np.zeros((720,1280,3),np.uint8)
  with Pool(4) as p:
    for a in p.imap(frame,range(NF),4):B[88:632]=a;pr.stdin.write(B.tobytes())
  pr.stdin.close();pr.wait()
  if os.path.exists(O+'ind.wav'):subprocess.run(f'ffmpeg -y -loglevel error -i {O}seg/indit.mp4 -i {O}ind.wav -c:v libx264 -crf 20 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart {O}telepindit.mp4'.split())
