#!/usr/bin/env python3
# Gro'Mor pikkelye a Dicsőségfalra (v7.87): assets/relics/pikkely.webp. Domborzatból megvilágított, tíz darabból összeforrt pikkely; a törésvonalak a szkenner darabjaié (render/scanner.js SV, PC).
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G, distance_transform_edt as DT
from PIL import ImageDraw
W,H,Q=720,510,2
SV=[(0,0),(20,-7),(40,0),(3,18),(22,14),(37,19),(1,36),(17,33),(39,34),(5,52),(24,50),(35,51),(20,68)]
PC=[[0,1,4,3],[1,2,5,4],[3,4,7],[3,7,6],[4,5,8],[4,8,7],[6,7,10,9],[7,8,11,10],[9,10,12],[10,11,12]]
w,h=W*Q,H*Q;k=5.9*Q;ox,oy=w/2-20*k,h/2-30.5*k
rng=np.random.default_rng(7)
def noise(s,seed):
    n=G(np.random.default_rng(seed).standard_normal((h,w)),s);return n/n.std()
yy,xx=np.mgrid[0:h,0:w].astype(float);wx,wy=noise(26,1)*7*Q/2,noise(26,2)*7*Q/2
def sample(m):  # kézzel tört, enyhén szabálytalan vonalak
    X=np.clip(xx+wx,0,w-1).astype(int);Y=np.clip(yy+wy,0,h-1).astype(int);return m[Y,X]
lab=Image.new('L',(w,h),0);d=ImageDraw.Draw(lab)
for n,p in enumerate(PC):d.polygon([(ox+SV[i][0]*k,oy+SV[i][1]*k) for i in p],fill=n+1)
L=sample(np.array(lab));L=np.where(G((L>0).astype(float),6*Q)>.5,L,0);body=L>0
# lekerekített külső perem, hátán gerinc, növekedési gyűrűk, finom szemcse
edge=DT(body)/Q;u=(xx-w/2)/(20*k);v=(yy-oy)/(68*k)
seam=np.zeros((h,w),bool)
for a in(0,1):
    r=np.roll(L,1,a);seam|=(r!=L)&(r>0)&(L>0)
sd=DT(~seam)/Q
z=26*(1-np.exp(-edge/15))+20*np.exp(-(u/.16)**2)*np.clip(1-v*.7,0,1)+14*(1-u*u)
ring=np.sqrt((u*1.25)**2+((v-.02)*1.5)**2)*30+noise(18*Q,3)*.5
z+=1.5*np.sin(ring*2*np.pi/2.1)*np.clip(edge/20,0,1)+.7*noise(3*Q,4)+.35*noise(1*Q,5)-5*np.exp(-(sd/3.2)**2)
z=G(z,1.1*Q)*Q
gy,gx=np.gradient(z);nz=1/np.sqrt(gx*gx+gy*gy+1);nx,ny=-gx*nz,-gy*nz
def light(a,b,c,p):
    l=np.array([a,b,c],float);l/=np.linalg.norm(l);t=np.clip(nx*l[0]+ny*l[1]+nz*l[2],0,1);hv=l+[0,0,1];hv/=np.linalg.norm(hv);return t,np.clip(nx*hv[0]+ny*hv[1]+nz*hv[2],0,1)**p
d1,s1=light(-.6,-.75,.62,34);d2,_=light(.9,.35,.35,10)
base=np.array([20,54,56.])[None,None]*(1+.16*noise(9*Q,6))[...,None]
irid=np.stack([30+26*np.sin(ring*.5),118+30*np.sin(ring*.5+1),112+26*np.sin(ring*.4+2)],-1)
c=base*(.25+1.0*d1[...,None])+irid*(d1**2)[...,None]*.42+np.array([255,150,70.])*(d2**2)[...,None]*.24+np.array([225,255,246.])*s1[...,None]*.55
g=np.exp(-(sd/1.5)**2)[...,None]*np.array([190,255,238.])*.95+np.exp(-sd/9)[...,None]*np.array([20,150,135.])*.55   # a forrasztás türkiz izzása
rim=np.exp(-((edge-2.2)/1.6)**2)[...,None]*np.array([255,196,120.])*.5
c=c+g+rim
# háttér: sötét, meleg derengés, mint a kristály képén
r=np.hypot((xx-w/2)/(w*.5),(yy-h/2)/(h*.62));bg=np.array([8,6,8.])+np.array([62,33,15.])*np.exp(-(r/.52)**2)[...,None]
a=G(body.astype(float),.8*Q)[...,None];sh=G(np.roll(body.astype(float),(10*Q,6*Q),(0,1)),12*Q)[...,None]
bg=bg*(1-.7*sh)+G(body.astype(float),30*Q)[...,None]*np.array([6,40,38.])*.5
o=np.clip(bg*(1-a)+c*a,0,255).astype(np.uint8)
Image.fromarray(o).resize((W,H),Image.LANCZOS).save('assets/relics/pikkely.webp',quality=86,method=6)
