# Az új gépindítás képe: python3 inkep.py → out/inditas.mp4 (vágás: invag.py, hang: insnd.py); python3 inkep.py p 380 420 … → próbakockák out/pt.jpg
import sys,os,json,subprocess,numpy as np;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import post as P,mechfx as X
from invag import *
from PIL import Image,ImageDraw,ImageFilter
from multiprocessing import Pool
import scipy.ndimage as nd
O=X.O;W,H=1280,544;_p={}
ld=lambda s,i:np.asarray(Image.open(O+f'mech/{s}/{i+1:04d}.png').convert('RGB').resize((W,H),Image.LANCZOS),np.float32)/255
def pts(s):
  if s not in _p:_p[s]=json.load(open(O+'pt_'+s+'.json'))
  return _p[s]
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
def flare(a,x,y,r,g):# lencsefény: csak ha a lámpa tényleg látszik a képen
  xi,yi=int(x),int(y)
  if not(0<=xi<W and 0<=yi<H):return a
  v=a[max(0,yi-5):yi+6,max(0,xi-5):xi+6].max(2);g=g*float(np.clip(v.max()*1.4-.4,0,1))
  if g<=.01:return a
  d2=(xx-x)**2+(yy-y)**2;k=g*(.55*np.exp(-d2/(2*(r*2.2)**2))+.20*np.exp(-d2/(2*(r*8)**2)));s=g*.5*np.exp(-abs(yy-y)/(1.2+r*.10))*np.exp(-abs(xx-x)/(r*13))
  return 1-(1-a)*(1-np.clip(k[...,None]*np.array([1,.74,.45])+s[...,None]*np.array([1,.62,.3]),0,1))
def smoke(a,nm,i,x,y,wd,rot,op,an):# füstlap elforgatva a menetszélbe
  F=X.ld('s'+nm,lambda:np.load(O+'fs/'+nm+'.npy',mmap_mode='r'));f=F[(i*2)%len(F)].astype(np.float32);h,w=f.shape[:2];sc=wd/w;c,s=np.cos(rot)/sc,np.sin(rot)/sc;A=(c,s,an[0]*w-c*x-s*y,-s,c,(1-an[1])*h+s*x-c*y)
  L=np.stack([np.asarray(Image.fromarray(f[...,k]).transform((W,H),Image.AFFINE,A,Image.BICUBIC)) for k in range(4)],2).clip(0,1);return a*(1-np.clip(L[...,3:]*op,0,.9))+L[...,:3]*op*1.3
def sparks(a,s,i):
  P_=pts(s);t=i/24;r=np.random.default_rng(len(s)*31+5);im=Image.new('RGB',(W*2,H*2));d=ImageDraw.Draw(im)
  for q in range(dict(spiral=360,vege=260,talp=260,oldal=220,roham=200,far=160).get(s,0)):
    t0=r.uniform(-.5,1.7);life=r.uniform(.2,.6);u=t-t0;ang=r.uniform(0,6.283);v=r.uniform(4,15);rd=r.uniform(.4,2.0);sz=r.uniform(.7,1.8);rx,rz=r.uniform(-2.4,2.4),r.uniform(.5,5)
    if not 0<=u<life:continue
    if s in('spiral','vege','roham'):x0,y0,pm,_=P_['tip'][i];f=lambda e:(x0+pm*(np.cos(ang)*rd+(np.cos(ang)*.8-np.sin(ang))*v*e),y0-pm*(np.sin(ang)*rd+(np.sin(ang)*.8+np.cos(ang))*v*e-4.9*e*e))
    else:
      x0,y0,pm,_=P_['trk'][i];sg=-1 if s!='far' else r.choice((-1,1))
      if s=='far':x0,y0,pm,_=P_['chim'][i];f=lambda e:(x0+pm*(rx*.2+rx*2.2*e),y0-pm*(rz*1.6*e))
      else:f=lambda e:(x0+pm*(rx+sg*(v*1.1)*e),y0-pm*(.05+rz*.75*e-4.9*e*e))
    k=1-u/life;A,B=f(max(0,u-.03)),f(u);m=min(1,k*2)
    if max(abs(c) for c in A+B)<4000:d.line([(2*A[0],2*A[1]),(2*B[0],2*B[1])],fill=(int(255*m),int((80+150*k*k)*m),int((12+110*k**3)*m)),width=max(2,int(sz*min(pm,220)/60)))
  k=np.asarray(im.resize((W,H),Image.LANCZOS),np.float32)/255;b=np.asarray(im.resize((W//2,H//2)).filter(ImageFilter.GaussianBlur(4)).resize((W,H),Image.BICUBIC),np.float32)/255;return 1-(1-np.clip(a,0,1))*(1-np.clip(k*1.2+b*1.2,0,1))
def zoomb(a,g,cx,cy):# sugárirányú elmosás: sebesség
  o=a.copy();im=[Image.fromarray(np.uint8(np.clip(a[...,c],0,1)*255)) for c in range(3)];n=max(6,int(g*170))
  for k in range(1,n):z=1/(1+g*k/n);o+=np.stack([np.asarray(q.transform((W,H),Image.AFFINE,(z,0,cx*(1-z),0,z,cy*(1-z)),Image.BILINEAR),np.float32)/255 for q in im],2)
  return o/n
def frame(f):
  j=max(k for k in range(len(L)) if A[k]<=f);s,a0,n,sp=L[j];u=f-A[j];g=np.random.default_rng(f)
  if s=='ki':return np.zeros((H,W,3),np.uint8)
  if s in SUH:
    i=min(a0+u,len(os.listdir(O+'mech/'+s))-1);a=ld(s,i);Q=pts(s)
    if s in('far','oldal'):
      x,y,pm,_=Q['chim'][i];a=smoke(a,'chim',i,x,y+4,pm*5,(-1.15 if s=='oldal' else -.25),1.5,(.4,.04))
      if s=='far':a=1-(1-a)*(1-np.clip(np.exp(-((xx-x)**2+((yy-y+22)*.75)**2)/(2*(pm*.42*(1+.25*g.normal()))**2))[...,None]*np.array([1,.42,.08]),0,1))
    a=sparks(a,s,i)
    if s!='far':
      on=dict(tl=1,tr=1,pod=1)
      if s=='szem':on=dict(tl=u>=7,tr=u>=7,pod=0)
      for k,v in on.items():
        x,y,pm,z=Q[k][i]
        if v and z>0:a=flare(a,x,y,min(40,pm*.16),.95 if s!='szem' else 1.1*(1+1.2*np.exp(-(u-7)*.8)))
    if s=='szem':
      x,y,pm,_=Q['tip'][i]
    if s in('spiral','vege','roham') or s=='talp':x,y,_,_=Q['tip'][i];a=zoomb(a,{'spiral':.10,'vege':.05+.2*(u/n)**2,'roham':.03+.09*(u/n)**2,'talp':.05}[s],np.clip(x,0,W),np.clip(y,0,H))
  else:
    i=int(a0+u*sp);a=ld(s,i)
    if sp>1:a=(a+ld(s,i+1))/2
    a=X.fx(s,i,a)
    if n<12:z=1+.05*u/n+.02;a=np.stack([nd.zoom(a[...,c],z,order=1)[:, :] for c in range(3)],2);h,w=a.shape[:2];a=a[(h-H)//2:(h-H)//2+H,(w-W)//2:(w-W)//2+W]
  # vágásra villanás és rázkódás, az ütésekkel együtt
  hits=[0]+dict(szem=[7,17],joint=[5,20],roof=[21],legs=[14,26]).get(s,[]) if n>12 or s in SUH else [0]
  am=0
  for h_ in hits:
    if u>=h_:am+=(13 if s=='roham' and h_==0 else 7)*np.exp(-(u-h_)*.42)
  if s in('roham','oldal','talp','spiral','vege','far'):am+=1.6
  am*=0 if s=='szem' and u<7 else 1
  dy,dx=[int(round(am*g.uniform(-1,1))) for _ in(0,1)];a=np.pad(a,((40,40),(40,40),(0,0)),'edge')[40+dy:40+dy+H,40+dx:40+dx+W];e=1+(.9 if s=='roham' and u<2 else .35 if u==0 and s not in('szem','suhan','suhan2') else 0)
  a=P.post(np.clip(a*e,0,1),f)
  if s=='vege' and u>=n-3:k=(u-n+4)/3*.62;a=a*(1-k)+np.array([1,.62,.25])*k
  return np.uint8(np.clip(a,0,1)*255)
if __name__=='__main__':
  if len(sys.argv)>1 and sys.argv[1]=='p':
    F=[int(q) for q in sys.argv[2:]];S=Image.new('RGB',(1920,272*((len(F)+2)//3)))
    with Pool(3) as p:
      for k,a in enumerate(p.imap(frame,F)):S.paste(Image.fromarray(a).resize((640,272)),(k%3*640,k//3*272))
    S.save(O+'pt.jpg');sys.exit()
  SG=len(sys.argv)>1 and sys.argv[1]=='seg'
  pr=subprocess.Popen((f'ffmpeg -y -loglevel error -f rawvideo -pix_fmt rgb24 -s 1280x720 -r 24 -i - -c:v libx264 -crf 13 -preset fast -pix_fmt yuv420p -video_track_timescale 24000 {O}seg/indit.mp4' if SG else f'ffmpeg -y -loglevel error -f rawvideo -pix_fmt rgb24 -s 1280x720 -r 24 -i - -i {O}ind.wav -c:v libx264 -crf 20 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart {O}inditas.mp4').split(),stdin=subprocess.PIPE);B=np.zeros((720,1280,3),np.uint8)
  with Pool(4) as p:
    for a in p.imap(frame,range(NF),4):B[88:632]=a;pr.stdin.write(B.tobytes())
  pr.stdin.close();pr.wait()
