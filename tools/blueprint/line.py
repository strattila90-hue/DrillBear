"""Tervlapok 2/3: a gép képéből fehér vonalrajz (átlátszó háttér, kézi remegés, sraffozás). Futtatás: python3 tools/blueprint/line.py <mappa>"""
import sys,json# numpy, Pillow, scipy kell hozzá
from multiprocessing import Pool
import numpy as np
from PIL import Image
from scipy import ndimage as nd
D=sys.argv[1];K=2
G=json.load(open(f'{D}/geo.json'))
def run(n):
    rng=np.random.RandomState(7)
    def smooth(s,sig):# sima zaj: kicsiben, felnagyítva
        q=max(1,int(sig/3));z=nd.gaussian_filter(rng.randn(s[0]//q+2,s[1]//q+2),sig/q);z=np.array(Image.fromarray((z/z.std()).astype('float32')).resize((s[1],s[0]),Image.BICUBIC));return z
    a=np.array(Image.open(f'{D}/{n}.png').convert('RGBA'));a[...,3]=np.where(a[...,3]>238,255,0)
    lab,c=nd.label(a[...,3]>0);sz=nd.sum(np.ones(lab.shape),lab,range(c+1));a[(sz<150)[lab],3]=0# füst, árnyék, morzsák nélkül
    px=lambda q:int(G['ox']+q*G['s']);py=lambda h:int(G['oy']+h*G['s'])
    if n=='up':# fúrás közben az árboc, a kémény és a kazán a tető alá húzódik
        a[:py(-1.98),:px(-4.9)]=0;a[:py(-1.84),:px(-12.2)]=0
    else:# az árboc feje a kitolt képen le van vágva: a másik képről, 1,6 m-rel feljebb
        u=np.array(Image.open(f'{D}/up.png').convert('RGBA'));u[...,3]=np.where(u[...,3]>238,255,0);d=py(0)-py(-1.6);x0,x1=px(-8.7),px(-6.4);a[:py(-3.6),x0:x1]=u[d:py(-3.6)+d,x0:x1]
    im=Image.fromarray(a);im=im.resize((im.width*K,im.height*K),Image.LANCZOS);a=np.array(im).astype(float);m=a[...,3]/255
    l=(a[...,:3]@[.3,.59,.11])/255*m;h,w=l.shape
    g=nd.gaussian_filter(l**.62,1.3);e=np.hypot(nd.sobel(g,0),nd.sobel(g,1));e=np.clip((e-.2)/.6,0,1)**.8
    o=np.clip((nd.maximum_filter(m,7)-nd.minimum_filter(m,3)),0,1);o=nd.gaussian_filter(o,.8)
    y,x=np.mgrid[0:h,0:w];t=nd.gaussian_filter(l,5)
    ht=lambda s,p,k:np.clip(1-np.abs(((x+s*y+3*wob)%p)-p/2)/k,0,1)
    wob=smooth((h,w),30)
    H=ht(1,17,1.6)*(t<.2)*.34+ht(-1,17,1.6)*(t<.09)*.2
    A=np.maximum.reduce([e*.95,o,(H+.05+.3*np.clip(l-.25,0,1))*(m>.5)])*(.86+.1*smooth((h,w),14).clip(-1,1))
    dx,dy=smooth((h,w),26)*1.5,smooth((h,w),26)*1.5
    A=nd.map_coordinates(A,[y+dy,x+dx],order=1).clip(0,1);M=nd.map_coordinates(m,[y+dy,x+dx],order=1).clip(0,1)
    # a test alatt a papír rácsa ne látsszon át: sötétebb kék alap, fölötte a fehér vonal
    base=np.array([20,62,112.]);ink=np.array([236,244,250.]);al=np.maximum(A,M*.94);k=(A/np.maximum(al,1e-3))[...,None]
    Image.fromarray(np.dstack([base*(1-k)+ink*k,al*255]).astype('uint8')).save(f'{D}/{n}_l.png');print(n,w,h)
if __name__=='__main__':
    with Pool(2) as p:p.map(run,('side','up'))
