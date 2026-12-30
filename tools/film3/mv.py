# egy kulcskép 6,5 mp-es, mozgó változata rétegekből és mélységképből
import os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'out'))
import sys,subprocess,numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates as mc,maximum_filter as mf,gaussian_filter as gf
from post import post
FPS=24;T=6.5;S=dict(field=(.07,14,2),dawn=(.10,-26,1),gro=(.13,16,-6),core=(.16,30,6))
n=sys.argv[1];push,sx,sy=S[n]
a=np.asarray(Image.open(n+'.png').convert('RGB'),float)/255;z=np.asarray(Image.open('z_'+n+'.png'),float);z=z/65535 if z.max()>255 else z/255
if z.ndim>2:z=z[...,0]
LY=n!='gro'
if LY:
  mk=np.asarray(Image.open('m_'+n+'.png'),float)[...,3]/255;mk=gf(mk,.5);near=mk>.02
  if n=='core':z=z*0
  else:
    for r in range(z.shape[0]):
      if near[r].any():z[r][mf(near[r],15)]=np.median(z[r][~near[r]])
z=gf(mf(z,9),3);h,w=z.shape;y,x=np.mgrid[0:h,0:w].astype(float)
b=post(np.asarray(Image.open('b_'+n+'.png').convert('RGB'),float)/255 if LY else a,0);fu=post(a,0);rng=np.random.default_rng(5);glow=np.clip((a[...,0]-a[...,2]-.12)*2.2,0,1)*(a[...,0]>.18)
if n in('dawn','field'):glow=glow*0
M=rng.random((70,5))
p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{w}x{h}','-r',str(FPS),'-i','-','-c:v','libx264','-crf','17','-pix_fmt','yuv420p',n+'.mp4'],stdin=subprocess.PIPE)
N=int(T*FPS)
for i in range(N):
  t=i/FPS;u=i/(N-1);k=1+push*u*z+.015*u;d=(u-.5)*z;X=np.clip((x-w/2)/k+w/2+sx*d,0,w-1);Y=np.clip((y-h*.52)/k+h*.52+sy*d,0,h-1)
  im=np.stack([mc(b[...,c],[Y,X],order=1) for c in range(3)],2)
  if LY:
    K,DX,DY=dict(field=(.075,-16,3),dawn=(.09,-34,2),core=(.10,46,-10))[n];kk=1+K*u;X2=(x-w/2)/kk+w/2+DX*(u-.5);Y2=(y-h*.52)/kk+h*.52+DY*(u-.5);C2=[np.clip(Y2,0,h-1),np.clip(X2,0,w-1)];m2=mc(mk,C2,order=1)[...,None]
    im=im*(1-m2)+np.stack([mc(fu[...,c],C2,order=1) for c in range(3)],2)*m2
  q=t%1.6;beat=np.exp(-((q-.12)/.09)**2)+.7*np.exp(-((q-.42)/.11)**2)
  if glow.any():im=im*(1+.55*beat*mc(glow,[Y,X],order=1)*(1-m2[...,0] if LY else 1))[...,None]
  # porszemek
  for m in M:
    px=(m[0]*w+t*(m[2]-.4)*26)%w;py=(m[1]*h+t*(m[3]-.6)*18)%h;r=1+int(m[4]*2.2);xi,yi=int(px),int(py)
    if 6<xi<w-7 and 6<yi<h-7:
      g=np.mgrid[-5:6,-5:6];im[yi-5:yi+6,xi-5:xi+6]+=(.16*np.exp(-(g[0]**2+g[1]**2)/(r*r))*(.5+.5*np.sin(t*1.3+m[4]*9)))[...,None]*(1,.78,.5)
  im=im+rng.normal(0,.011,(h,w,1));f=min(1,t/.9,(T-t)/.7)
  p.stdin.write(np.uint8(np.clip(im*max(0,f),0,1)*255).tobytes())
p.stdin.close();p.wait()
