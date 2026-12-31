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
def frame(f):
  k=0
  for s,n in L:
    if f<k+n:break
    k+=n
  a=src(s,f-k+1,n);a=np.clip(cv2.resize(a,(W,H),interpolation=cv2.INTER_LANCZOS4),0,1);b=cv2.GaussianBlur(a,(0,0),1.3);a=np.clip(a+(a-b)*.35,0,1);a=P.post(a.astype(float),f)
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
