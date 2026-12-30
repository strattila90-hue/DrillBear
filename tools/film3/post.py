# közös utómunka: fényudvar, szemcse, peremsötétítés
import os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'out'))
import sys,numpy as np
from PIL import Image,ImageFilter
def post(a,seed=0):# finom fényudvar, filmszemcse, peremsötétítés – minden képen ugyanaz
  im=Image.fromarray(np.uint8(np.clip(a,0,1)*255));hi=np.clip((a-.55)/.45,0,1)*a;b=0
  H=Image.fromarray(np.uint8(hi*255))
  for r,k in((6,.35),(22,.3),(70,.35)):b=b+k*np.asarray(H.filter(ImageFilter.GaussianBlur(r)),float)/255
  o=1-(1-a)*(1-np.clip(b,0,1));h,w=o.shape[:2];y,x=np.mgrid[0:h,0:w];v=1-.28*(((x/w-.5)*1.7)**2+((y/h-.5)*1.5)**2);g=np.random.default_rng(seed).normal(0,.014,(h,w))
  o=o*v[...,None]+g[...,None]*(.4+.6*(1-o.mean(2,keepdims=True)));return np.clip(o,0,1)
if __name__=='__main__':
  for f in sys.argv[1:]:Image.fromarray(np.uint8(post(np.asarray(Image.open(f+'.png').convert('RGB'),float)/255)*255)).save(f+'_p.jpg',quality=93)
