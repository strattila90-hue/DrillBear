"""A front.py munkaképeiből: assets/scene/front_day.webp (síkok, homlokfalak, daru, árnyékok) és front_light.webp (a daru éjjeli fénye, fél felbontás).
Kiírja a data/frontbld.js SPR sorát. Az árnyékokat a nap irányából számolja (1 m magasság 0,85 m-t balra, 0,75 m-t hátra), a talajsíkra, a játék távlatában."""
import os,sys,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter,map_coordinates
import importlib.util
HERE=os.path.dirname(os.path.abspath(__file__))
def mod(n,f):
    q=importlib.util.spec_from_file_location(n,os.path.join(HERE,f));m=importlib.util.module_from_spec(q);q.loader.exec_module(m);return m
A=mod('dbfront','front.py');S=A.S;PP=S.PPM;SP=16;SX,SY=.85,.75;W=2048
def warm(a):
    w=np.clip((a[...,:1]-a[...,2:3])*7+.55,.12,1);g=np.clip(a*np.array([1.17,1.03,.80]),0,1);g=g*g*(3-2*g)*.35+g*.65;return a*(1-w)+g*w
def load(k,box,n=0):
    im=Image.open(S.OUT+'f_%s%d.png'%(k,n)).convert('RGBA');a=np.asarray(im,float)/255
    if not n:a[...,:3]=warm(a[...,:3])
    a=a.copy();a[...,:3]*=a[...,3:];q=np.asarray(Image.fromarray((a*255+.5).astype('uint8'),'RGBA').resize((round((box[1]-box[0])*PP),round((box[3]-box[2])*PP)),Image.LANCZOS),float)/255;q=q.copy()
    q[...,:3]=np.where(q[...,3:]>0,q[...,:3]/np.maximum(q[...,3:],1/255),0).clip(0,1);return q
def ground(x0,x1,z1,xb,fn):
    """árnyékmaszk: a kép (x, z) pontjához tartozó talajpont, onnan fn(gx, gy)"""
    w,h=2*round((x1-x0)*SP),2*round(z1*SP);X,Z=np.meshgrid(x0+(np.arange(w)+.5)/SP/2,z1-(np.arange(h)+.5)/SP/2);f=1-Z/S.H;m=fn(xb+(X-xb)/f,S.D*(1/f-1)).astype(float);m=gaussian_filter(m,(.7,1.6));m=m.reshape(h//2,2,w//2,2).mean((1,3));o=np.zeros((h//2,w//2,4));o[...,:3]=(.165,.10,.047);o[...,3]=m;return o
def solid(B):
    def f(gx,gy):
        m=np.zeros(gx.shape,bool)
        for x0,x1,d,h in B:
            for t in np.linspace(0,h,36):m|=(gx+SX*t>=x0)&(gx+SX*t<=x1)&(gy-SY*t>=0)&(gy-SY*t<=d)
        return m
    return f
# a gépek síkjában álló tömbök: bal, jobb, mélység, magasság – műhely, kémény, tartály, talapzat, trafó, csarnok, olajtartály, fúróállomás
SOLID=((-45,-24.2,10,7.4),(-46.6,-45,1.6,11),(-21.2,-15.7,2.6,2.9),(-12.7,12.7,7,.8),(14.4,17.4,2,3),(22,33,9,6.2),(47.3,50.7,3.4,5.6),(53,59,3,2.7),(59.2,62.2,3,1.9))
def sheet(a,x0,z0):
    """függőleges lap (a gép vagy a daru képe) árnyéka"""
    al=a[...,3];h=al.shape[0]
    def f(gx,gy):z=gy/SY;x=gx+SX*z;return map_coordinates(al,[h-(z-z0)*PP,(x-x0)*PP],order=1,mode='constant')
    return f
def machine():
    """a gép oldalképének tömege, az orr x = 0-nál, balra a farka"""
    a=np.zeros((round(9*PP),round(16*PP),4));Z,X=np.mgrid[0:a.shape[0],0:a.shape[1]];z=9-Z/PP;x=X/PP-15.4;b=lambda x0,x1,z0,z1:(x>x0)&(x<x1)&(z>z0)&(z<z1)
    m=b(-14.4,-2.6,2.1,5.6)|((x>=-2.7)&(x<0)&(abs(z-3.9)<2.05*np.clip(-x/2.7,0,1)**.55))|b(-12,-9,5.5,7)|b(-11.6,-10.9,6.5,8)|b(-7.3,-6.9,5.5,7.7)|b(-12.3,-6.8,0,1.1)|b(-5.2,-2,0,1.1)
    for q in(-11,-8.6,-4.6,-3.2):m|=b(q-.2,q+.2,1,2.2)
    a[...,3]=m;return a
def run():
    L=[(k,load(k,A.F[k][1:]),A.F[k][:5]) for k in('cr','sf','lf')]+[(k,load(k,v[1:5]),v[:5]) for k,v in A.P.items()]
    cr=L[0][1];xs=(-14-16,14,3.1);L+=[('hs',ground(-52,64,3.6,6,solid(SOLID)),(6,-52,64,0,3.6)),('hc',ground(*xs,0,sheet(cr,-14,0)),(0,xs[0],xs[1],0,xs[2])),('hm',ground(-22,1,1.5,-7,sheet(machine(),-15.4,0)),(-7,-22,1,0,1.5))]
    for k,a,b in L:
        if k=='lf':z=b[4]-(np.arange(a.shape[0])+.5)/PP;a[...,:3]*=(1-.62*np.clip((-z)/.55+.25,0,1)*(z<.05))[:,None,None]
    L[2:]=sorted(L[2:],key=lambda q:-q[1].shape[0]);X=Y=rh=0;P=np.zeros((2600,W,4));N=np.zeros((2600,W,3));out=[]
    for k,a,b in L:
        h,w=a.shape[:2]
        if X+w>W or k==L[2][0]:X=0;Y+=rh+4;rh=0
        P[Y:Y+h,X:X+w]=a
        if k=='cr':n=load(k,A.F[k][1:],1);N[Y:Y+h,X:X+w]=n[...,:3]*n[...,3:]*np.array([1.,.84,.6]);cb=(X,Y,w,h)
        out.append('%s:F([%d,%d,%d,%d,%s])'%(k,X,Y,w,h,','.join('%g'%v for v in b)));X+=w+4;rh=max(rh,h)
    hh=Y+rh;hh+=hh%2;im=Image.fromarray((P[:hh]*255+.5).astype('uint8'),'RGBA');im.save(S.DST+'front_day.webp',quality=82,method=6)
    x,y,w,h=cb;Image.fromarray((N[y:y+h,x:x+w].clip(0,1)*255+.5).astype('uint8'),'RGB').resize((w//2,h//2),Image.LANCZOS).save(S.DST+'front_light.webp',quality=78,method=6)
    print(im.size,(w//2,h//2),os.path.getsize(S.DST+'front_day.webp')//1024,os.path.getsize(S.DST+'front_light.webp')//1024,'KB');print(' SPR:F({'+',\n  '.join(out)+'}),')
