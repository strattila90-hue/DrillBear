# A nyitófilm egy jelenete → out/seg/<név>.mp4: python3 film.py <név>
import sys,os,subprocess,numpy as np;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import post as P,cv2;cv2.setNumThreads(1)
sys.path.insert(0,'..');from cut import *
from PIL import Image
from scipy.ndimage import map_coordinates as mc,maximum_filter as mf,gaussian_filter as gf
n=sys.argv[1]
if n=='indit':os.execvp('python3',['python3','../telepkep.py'])
kind,d=[(k,d) for a,k,d in SEG if a==n][0];N=round(d*24);os.makedirs('seg',exist_ok=True);w,h=1280,544
pr=subprocess.Popen(f'ffmpeg -y -loglevel error -f rawvideo -pix_fmt rgb24 -s 1280x720 -r 24 -i - -c:v libx264 -crf 13 -preset fast -pix_fmt yuv420p -video_track_timescale 24000 seg/{n}.mp4'.split(),stdin=subprocess.PIPE)
im=lambda f:np.asarray(Image.open(f).convert('RGB').resize((w,h),Image.LANCZOS),float)/255
from telepkep import mid
def seq(s,i):# kocka; a kihagyottat a két szomszédból becsli
  q=lambda j:np.asarray(Image.open(f'mech/{s}/{j:04d}.png').convert('RGB'),np.float32)/255
  if os.path.exists(f'mech/{s}/{i:04d}.png'):return q(i)
  E_=[int(e[:4]) for e in os.listdir('mech/'+s) if len(e)==8];a=max((e for e in E_ if e<i),default=min(E_));b=min((e for e in E_ if e>i),default=a)
  return q(a) if a==b else np.clip(mid(q(a),q(b),(i-a)/(b-a)),0,1)
y,x=np.mgrid[0:h,0:w].astype(float);rng=np.random.default_rng(9);sm=lambda u:u*u*(3-2*u)
def warp(a,C):return np.stack([mc(a[...,c],C,order=1,mode='nearest') for c in range(a.shape[2])],2)
def zoom(k,dx=0,dy=0):return [(y-h*.52)/k+h*.52+dy,(x-w/2)/k+w/2+dx]
if kind=='plate':
  (pu,sx,sy),fg=MOVE[n];full=im(n+'.png');z=np.asarray(Image.open('z_'+n+'.png'),float);z=(z[...,0] if z.ndim>2 else z);z=z/(65535 if z.max()>255 else 255)
  if fg:
    mk=gf(np.asarray(Image.open('m_'+n+'.png'),float)[...,3]/255,.5);near=mk>.02;b=im('b_'+n+'.png')
    for r in range(h):
      if near[r].any():z[r][mf(near[r],15)]=np.median(z[r][~near[r]])
  else:b=full
  if n=='field':z[:308]=np.median(z[:200]);z[308:]=np.median(z[308:],axis=1)[:,None]# az ég és a nap egyben mozog, a búza soronként egyenletesen
  z=gf(mf(z,9),3)
  if n in('konyv','fulke'):z=np.clip((z-z.min())/(z.max()-z.min()+1e-6),0,1)
if kind=='varos':
  V=[im('varos%d.png'%k) for k in range(5)];OFF=[1.35,1.95,2.55,3.15]
SZ=n=='field'# a búza kockánként számolt, az ég áll; szálló pelyva a szélben
if SZ:sky=im('t_szel100.png');CH=rng.random((150,6));fe=np.clip((np.arange(h)-226)/26,0,1)[:,None,None];gd=np.cumsum([.15+2.2*szel(q/24)+.5*szel(q/24)*np.sin(q/9) for q in range(N)])/24
HG=im('heg_konyv.png') if n=='konyv' else None;b0=b if kind=='plate' else None
F0=np.zeros((720,1280,3),np.uint8);fi,fo=FADE.get(n,(0,0));M=rng.random((46,5));LB=(0,)*3
for i in range(N):
  t=i/24;u=i/max(1,N-1)
  if kind=='off':pr.stdin.write(F0.tobytes());continue
  if kind=='seq':
    a=np.clip(cv2.resize(seq(n,i+1),(w,h),interpolation=cv2.INTER_LANCZOS4).astype(float),0,1)
    if n in('gear','joint','roof','legs','head'):import mechfx;a=mechfx.fx(n,i,a)
  elif kind=='varos':
    a=V[0].copy()
    for k,o in enumerate(OFF):a-=(V[k]-V[k+1])*(1-np.exp(-max(0,t-o)*3.6) if t>o else 0)
    a=warp(a,zoom(1.02+.09*u,0,-10*u))
  else:
    if SZ:q=np.clip(cv2.resize(seq('field',i+1),(w,h-218),interpolation=cv2.INTER_LANCZOS4).astype(float),0,1);b=sky.copy();b[218:]=q;b=sky*(1-fe)+b*fe
    if HG is not None:
      e_=max((min(1,(t-p0)/.04,(p1-t)/.05) for p0,p1 in HEG if p0<t<p1),default=0);b=b0*(1+.018*np.sin(t*9)+.012*np.sin(t*23+1))+HG*e_*(.40+.09*np.sin(t*17)+.07*np.sin(t*29+2))# lágy vibrálás, nem villogás
    k=1.015+pu*u*z+.015*u;e=(u-.5)*z;a=warp(b,[np.clip((y-h*.52)/k+h*.52+sy*e,0,h-1),np.clip((x-w/2)/k+w/2+sx*e,0,w-1)])
    if fg:C=zoom(1.015+fg[0]*u,fg[1]*(u-.5),fg[2]*(u-.5));m=mc(mk,C,order=1,mode='nearest')[...,None];a=a*(1-m)+warp(full,C)*m
  if kind=='plate' or n in('hangar',):
    for m in M:
      px=(m[0]*w+t*(m[2]-.4)*26)%w;py=(m[1]*h+t*(m[3]-.6)*18)%h;xi,yi=int(px),int(py)
      if 6<xi<w-7 and 6<yi<h-7:g=np.mgrid[-5:6,-5:6];a[yi-5:yi+6,xi-5:xi+6]+=(.1*np.exp(-(g[0]**2+g[1]**2)/(1+int(m[4]*2.2))**2)*(.5+.5*np.sin(t*1.3+m[4]*9)))[...,None]*(1,.78,.5)
  if SZ:
    l=np.zeros((h,w),np.float32);wi_=.15+2.2*szel(t)
    for c in CH:
      d_=.35+c[2]**2*1.5;px=((c[0]*1.3+gd[i]*.42*d_)%1.3-.15)*w;py=h*(.36+.62*c[1])+14*np.sin(t*(2+c[3]*3)+c[4]*6)*d_-30*szel(t)*c[5];ln=(2+15*wi_*d_/2.3);on=min(1,max(0,(szel(t)*1.25-c[5])*5))
      if on:cv2.line(l,(int((px-ln)*8),int((py+ln*.13*np.sin(c[4]*9+t*3))*8)),(int(px*8),int(py*8)),float(on*(.35+.5*c[3])),1 if d_<1.2 else 2,cv2.LINE_AA,3)
    l=cv2.GaussianBlur(l,(0,0),.9);a=1-(1-a)*(1-np.clip(l,0,1)[...,None]*np.array((.95,.68,.38))*.75)
  # a föld hívása: lassú, dagadó remegés, nem ütés
  c0={'szikla':8.45,'varos':.9}.get(n)
  if c0 and t>c0:q=t-c0;s=5.5*(q/.7)*np.exp(1-q/.7)*(1 if q<4 else 0);dy,dx=[int(round(s*(np.sin(q*w1)+.6*np.sin(q*w2+1))/1.6)) for w1,w2 in((38,61),(31,53))];a=np.pad(a,((20,20),(20,20),(0,0)),'edge')[20+dy:20+dy+h,20+dx:20+dx+w]
  a=P.post(np.clip(a,0,1),int(rng.integers(1e9)),i);f=1
  if fi:f*=sm(min(1,t/fi))
  if fo:f*=sm(min(1,max(0,(d-t)/fo)))
  F=F0.copy();F[88:632]=np.uint8(np.clip(a*f,0,1)*255);pr.stdin.write(F.tobytes())
pr.stdin.close();pr.wait()
