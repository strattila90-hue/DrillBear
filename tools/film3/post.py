# közös filmes utómunka, minden képen ugyanaz: optika (lágyság, élszóródás, fényudvar), nyersanyag (görbe, színeltolás, szemcse), vetítés (képállás, fényingás)
import os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'out'))
import sys,numpy as np,cv2
from PIL import Image
G={}
def post(a,seed=0,f=None):# f: képkocka (a képállás és a fényingás ebből számol); álló képnél None
  a=np.clip(a,0,1).astype(np.float32);h,w=a.shape[:2];B=lambda x,s:cv2.GaussianBlur(x,(0,0),s,borderType=cv2.BORDER_REPLICATE)
  if (h,w) not in G:
    y,x=np.mgrid[0:h,0:w].astype(np.float32);u,v=(x/w-.5)*2,(y/h-.5)*2*h/w;r=u*u+v*v;G[h,w]=(x,y,u,v,r,1-.25*np.clip(r-.05,0,2)*.85)
  x,y,u,v,r,vg=G[h,w];dx=dy=0.
  if f is not None:dx=.55*np.sin(f*.113)+.35*np.sin(f*.271+1);dy=.5*np.sin(f*.147+2)+.35*np.sin(f*.331)# a filmkapu apró játéka (képpont)
  # optika: a szélek felé szétváló színek, lágyuló rajz
  k=.0007*r*w;c=[cv2.remap(a[...,i],np.float32(x+dx+u*k*s),np.float32(y+dy+v*k*s),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE) for i,s in((0,1),(1,0),(2,-1))];a=np.clip(cv2.merge(c),0,1)
  e=np.clip(r*.75,0,.8)[...,None];a=B(a,.55)*(1-e)+B(a,1.25)*e
  # fényudvar: a csúcsfény a hordozóról visszaverődve vörösesen terül szét
  hi=np.clip((a-.55)/.45,0,1)*a;lu=hi.max(2)
  b=.30*B(hi,6)+.24*B(hi,22)+.26*cv2.resize(B(cv2.resize(hi,(w//4,h//4),interpolation=cv2.INTER_AREA),17),(w,h));hl=B(lu,3.2)[...,None]*np.float32((.13,.045,.012));o=1-(1-a)*(1-np.clip(b+hl,0,1))
  # nyersanyag: lágy talp és váll, hűvösebb árnyék, melegebb fény, kissé visszafogott telítettség
  o=o*vg[...,None]*(1+(0 if f is None else .008*np.sin(f*.9)+.006*np.sin(f*2.3+1)));L=(o@np.float32((.3,.59,.11)))[...,None];o=L+(o-L)*(.94-.03*np.clip((L-.6)/.4,0,1))
  o=np.where(o>.7,.7+(1-np.exp(-(o-.7)/.27))*.27,o)*.985+.012;q=(1-np.clip(L*2.6,0,1))**2;o=o+q*np.float32((-.002,.001,.006))+np.clip(L-.45,0,1)*np.float32((.020,.002,-.022))
  # szemcse: összetapadt, a középtónusban a legerősebb, rétegenként kissé eltérő
  g=np.random.default_rng(seed);n=g.standard_normal((h,w,1),np.float32)*.85+g.standard_normal((h,w,3),np.float32)*.38;n=.80*n+.45*B(n,.7);m=.006+.021*np.sqrt(np.clip(L,0,1))*(1-.55*np.clip(L,0,1))
  return np.clip(o+n*m,0,1).astype(np.float32)
if __name__=='__main__':
  for f in sys.argv[1:]:Image.fromarray(np.uint8(post(np.asarray(Image.open(f+'.png').convert('RGB'),float)/255)*255)).save(f+'_p.jpg',quality=93)
