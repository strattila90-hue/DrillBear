"""A kisfilm rajzoló keze (render/film/page.js) a megrajzolt állásokból (tools/promo/hand/tiles.py → OUT/tiles):
   grip.webp – 7×7 ujjállás egy képben, hand.webp – a mozdulatlan kar, hsh.webp – az árnyék kicsiben.
   python3 atlas.py <OUT/tiles> <assets/story>"""
import sys,os,numpy as np,cv2
from PIL import Image
T,out=sys.argv[1:3];N=7;X0,Y0=156,183;Q=.8 # a mozgó rész bal felső sarka a .8-szoros képen (tiles.py BOX·K)
def rd(f):a=np.asarray(Image.open(f).convert('RGBA')).astype(np.float32)/255;return np.dstack([a[...,:3]*a[...,3:],a[...,3]])
def save(a,f,q,aq):
    al=a[...,3:];rgb=np.clip(a[...,:3]/np.maximum(al,1e-4),0,1)
    # az átlátszó rész a szomszéd színét kapja: a tömörítés nem húz sötét szegélyt
    m=(al[...,0]<.5).astype(np.uint8);d=cv2.GaussianBlur(a,(0,0),6);rgb=np.where(m[...,None]>0,np.clip(d[...,:3]/np.maximum(d[...,3:],1e-3),0,1),rgb)
    Image.fromarray((np.dstack([rgb,al])*255+.5).astype(np.uint8),'RGBA').save(os.path.join(out,f),quality=q,method=6,alpha_quality=aq);print(f,a.shape,os.path.getsize(os.path.join(out,f)))
# a két képméret kerekítése miatt a kar képe 0,1%-kal nagyobb: a csempékhez igazítjuk
def fit(a):k=748/748.8;return cv2.warpAffine(a,np.float32([[k,0,373.5-373.9*k],[0,k,489-489.1*k]]),(a.shape[1],a.shape[0]),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
I=[rd(os.path.join(T,'t%02d.png'%k)) for k in range(N*N)];arm=fit(rd(os.path.join(T,'arm.png')));h,w=I[0].shape[:2];c=arm[Y0:Y0+h,X0:X0+w];print('illesztés',np.abs(c-I[24]).mean())
# csak alul ér túl a mozgás a dobozon (a tenyér éle): ott minden állás a nyugalmiba simul
m=np.clip((h-1-np.arange(h))/45.,0,1);m=(m*m*(3-2*m))[:,None,None];print('perem',[round(float(np.abs(a-c)[q].max()),3) for q in(np.s_[:,:3],np.s_[:,-3:],np.s_[:3]) for a in[I[0],I[6],I[42],I[48]]])
A=np.zeros((h*N,w*N,4),np.float32)
for k,a in enumerate(I):A[k//N*h:k//N*h+h,k%N*w:k%N*w+w]=a*m+c*(1-m)
save(A,'grip.webp',70,80);save(arm,'hand.webp',84,100)
# árnyék: ahol a kar takar, a szomszédból kitöltve
sh=fit(rd(os.path.join(T,'armsh.png')));v=sh[...,3]*(arm[...,3]<.02);k=(cv2.erode((arm[...,3]<.02).astype(np.uint8),np.ones((7,7)))).astype(np.float32)
o=np.zeros_like(v);ww=np.zeros_like(v)
for r in(4,10,24,50):a=cv2.GaussianBlur(v*k,(0,0),r);b=cv2.GaussianBlur(k,(0,0),r);g=np.exp(-r/6.);o+=a*g;ww+=b*g
f=np.where(k>0,v,o/np.maximum(ww,1e-6));f=cv2.GaussianBlur(f,(0,0),2.5);f=cv2.resize(f,(arm.shape[1]//2,arm.shape[0]//2),interpolation=cv2.INTER_AREA);z=np.zeros(f.shape+(4,),np.float32);z[...,3]=f;save(z,'hsh.webp',40,100);print('árnyék max',f.max())
print('BOX',[X0,Y0,w,h],'méret',arm.shape)
