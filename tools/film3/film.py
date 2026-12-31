# A nyitófilm egy jelenete → out/seg/<név>.mp4: python3 film.py <név>
import sys,os,subprocess,numpy as np;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import post as P
sys.path.insert(0,'..');from cut import *
from PIL import Image
from scipy.ndimage import map_coordinates as mc,maximum_filter as mf,gaussian_filter as gf
n=sys.argv[1];kind,d=[(k,d) for a,k,d in SEG if a==n][0];N=round(d*24);os.makedirs('seg',exist_ok=True);w,h=1280,544
pr=subprocess.Popen(f'ffmpeg -y -loglevel error -f rawvideo -pix_fmt rgb24 -s 1280x720 -r 24 -i - -c:v libx264 -crf 13 -preset fast -pix_fmt yuv420p -video_track_timescale 24000 seg/{n}.mp4'.split(),stdin=subprocess.PIPE)
im=lambda f:np.asarray(Image.open(f).convert('RGB').resize((w,h),Image.LANCZOS),float)/255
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
  if n=='field':z[:308]=np.median(z[:200])# az ég és a nap egyben mozog, ne torzuljon a gyerekek mellett
  z=gf(mf(z,9),3)
  if n in('konyv','fulke'):z=np.clip((z-z.min())/(z.max()-z.min()+1e-6),0,1)
if kind=='varos':
  V=[im('varos%d.png'%k) for k in range(5)];OFF=[1.2,1.5,2.8,3.1]
F0=np.zeros((720,1280,3),np.uint8);fi,fo=FADE.get(n,(0,0));M=rng.random((46,5));LB=(0,)*3
for i in range(N):
  t=i/24;u=i/max(1,N-1)
  if kind=='off':pr.stdin.write(F0.tobytes());continue
  if kind=='seq':
    a=im(f'mech/{n}/{i+1:04d}.png')
    if n in('gear','joint','roof','legs','head'):import mechfx;a=mechfx.fx(n,i,a)
  elif kind=='varos':
    a=V[0].copy()
    for k,o in enumerate(OFF):a-=(V[k]-V[k+1])*(1-np.exp(-max(0,t-o)*9) if t>o else 0)
    a=warp(a,zoom(1.02+.09*u,0,-10*u))
  else:
    k=1.015+pu*u*z+.015*u;e=(u-.5)*z;a=warp(b,[np.clip((y-h*.52)/k+h*.52+sy*e,0,h-1),np.clip((x-w/2)/k+w/2+sx*e,0,w-1)])
    if fg:C=zoom(1.015+fg[0]*u,fg[1]*(u-.5),fg[2]*(u-.5));m=mc(mk,C,order=1,mode='nearest')[...,None];a=a*(1-m)+warp(full,C)*m
  if kind=='plate' or n in('hangar',):
    for m in M:
      px=(m[0]*w+t*(m[2]-.4)*26)%w;py=(m[1]*h+t*(m[3]-.6)*18)%h;xi,yi=int(px),int(py)
      if 6<xi<w-7 and 6<yi<h-7:g=np.mgrid[-5:6,-5:6];a[yi-5:yi+6,xi-5:xi+6]+=(.1*np.exp(-(g[0]**2+g[1]**2)/(1+int(m[4]*2.2))**2)*(.5+.5*np.sin(t*1.3+m[4]*9)))[...,None]*(1,.78,.5)
  # a dobbanás a kamerát is megrázza
  for tb,g in {'szikla':((8.75,7),(9.04,5)),'legs':((3.33,3),),'roof':((1.92,2.5),),'varos':((1.2,2.2),(1.5,1.5),(2.8,2.2),(3.1,1.5),(4.4,2.2),(4.7,1.5))}.get(n,()):
    q=t-tb
    if 0<=q<.5:s=g*np.exp(-q*9);a=np.roll(a,(int(round(s*np.sin(q*70))),int(round(s*.6*np.cos(q*53)))),(0,1))
  a=P.post(np.clip(a,0,1),int(rng.integers(1e9)));f=1
  if fi:f*=sm(min(1,t/fi))
  if fo:f*=sm(min(1,max(0,(d-t)/fo)))
  F=F0.copy();F[88:632]=np.uint8(np.clip(a*f,0,1)*255);pr.stdin.write(F.tobytes())
pr.stdin.close();pr.wait()
