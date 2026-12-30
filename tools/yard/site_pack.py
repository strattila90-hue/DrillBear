"""A tetős épületek munkaképeiből (tools/yard/site.py) a két lap: assets/scene/site_day.webp (nappali rajz) és site_light.webp (éjjeli saját fény, fél felbontás).
Kiírja a data/sitebld.js SPR, TOPS, SMALL sorait. Az épület rétegei egy tömbben állnak, mert a játék épületenként süti az árnyalatot."""
import os,sys,numpy as np
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import importlib.util
spec=importlib.util.spec_from_file_location('dbsite',os.path.join(os.path.dirname(os.path.abspath(__file__)),'site.py'));S=importlib.util.module_from_spec(spec);spec.loader.exec_module(S)
W=2048;P=S.PPM
def warm(a,s=1.):
    w=np.clip((a[...,:1]-a[...,2:3])*7+.55,.12,1)*s;g=np.clip(a*np.array([1.17,1.03,.80]),0,1);g=g*g*(3-2*g)*.35+g*.65;return a*(1-w)+g*w
def load(n,box,day=True):
    im=Image.open(S.OUT+n+'.png').convert('RGBA');w,h=round((box[1]-box[0])*P),round((box[3]-box[2])*P);a=np.asarray(im,float)/255
    a[...,:3]=warm(a[...,:3]) if day else a[...,:3]
    q=a.copy();q[...,:3]*=q[...,3:];q=Image.fromarray((q*255+.5).astype('uint8'),'RGBA').resize((w,h),Image.LANCZOS);q=np.asarray(q,float)/255;q=q.copy();q[...,:3]=np.where(q[...,3:]>0,q[...,:3]/np.maximum(q[...,3:],1/255),0).clip(0,1);return q
# a tetőtárgyak mélysége (m), balról jobbra
DEEP={'cc':(.9,.9,1,.9),'wh':(4,4,4),'st':(1.92,3,.6),'en':(4,4,2.85,4)}
def run():
    A=np.zeros((2400,W,4));N=np.zeros((2400,W,3));X=Y=rh=0;out=[];tops=[]
    for b in('wh','cc','en','st'):
        Q=S.boxes(b);T=load(b+'_T0',Q['T']);on=np.where((T[...,3]>.2).any(0))[0];cut=np.split(on,np.where(np.diff(on)>3)[0]+1);it=[]
        assert len(cut)==len(DEEP[b]),(b,len(cut))
        for c,y in zip(cut,DEEP[b]):
            i0,i1=max(0,c[0]-1),min(T.shape[1],c[-1]+2);r=np.where((T[:,i0:i1,3]>.05).any(1))[0];j0,j1=r[0],r[-1]+1;it.append((T[j0:j1,i0:i1],None,Q['T'][0]+i0/P,Q['T'][3]-j1/P,y))
        L=[(t,load(f'{b}_{t}0',Q[t]),load(f'{b}_{t}1',Q[t],False) if t in 'FLQ' else None) for t in 'FRLQ']
        # a tömb: homlokzat, alatta a tető, alatta az oldalak és a tetőtárgyak
        bw=max(L[0][1].shape[1],L[1][1].shape[1]);row=[(L[2][1],L[2][2]),(L[3][1],L[3][2])]+[(i[0],None) for i in it];row+=[(load('br',(S.SMALL['br'][0],S.SMALL['br'][0]+S.SMALL['br'][1],-.2,S.SMALL['br'][2])),None)] if b=='cc' else [];h3=max(q[0].shape[0] for q in row);bh=L[0][1].shape[0]+L[1][1].shape[0]+h3+8;bw=max(bw,sum(q[0].shape[1]+4 for q in row))
        if X+bw>W:X=0;Y+=rh+4;rh=0
        def put(a,n,x,y):
            A[y:y+a.shape[0],x:x+a.shape[1]]=a
            if n is not None:N[y:y+a.shape[0],x:x+a.shape[1]]=n[...,:3]*n[...,3:]*np.array([1.,.84,.60])   # melegebb lámpafény
            return [x-X,y-Y,a.shape[1],a.shape[0]]
        R={};y=Y;R['F']=put(L[0][1],L[0][2],X,y);y+=L[0][1].shape[0]+4;R['R']=put(L[1][1],None,X,y);y+=L[1][1].shape[0]+4;x=X;R['L']=put(L[2][1],L[2][2],x,y);x+=L[2][1].shape[1]+4;R['Q']=put(L[3][1],L[3][2],x,y);x+=L[3][1].shape[1]+4;tp=[]
        for a,_,mx,mz,d in it:q=put(a,None,x,y);x+=a.shape[1]+4;tp.append('F([%d,%d,%d,%d,%.3f,%.3f,%g])'%(*q,mx,mz,d))
        if b=='cc':R['B']=put(row[-1][0],None,x,y)
        out.append("  %s:F({AT:F([%d,%d,%d,%d]),%s,T:F([%s])})"%(b,X,Y,bw,bh,','.join('%s:F([%s])'%(k,','.join(map(str,v))) for k,v in R.items()),','.join(tp)));X+=bw+4;rh=max(rh,bh)
    sm=[]
    for n,(x0,w,h) in S.SMALL.items():
        if n=='br':continue
        a=load(n,(x0,x0+w,-.2,h))
        if X+a.shape[1]>W:X=0;Y+=rh+4;rh=0
        A[Y:Y+a.shape[0],X:X+a.shape[1]]=a;sm.append('%s:F([%d,%d,%d,%d,%g,%g,%g])'%(n,X,Y,a.shape[1],a.shape[0],x0,w,h));X+=a.shape[1]+4;rh=max(rh,a.shape[0])
    hh=Y+rh;hh+=hh%2
    im=Image.fromarray((A[:hh]*255+.5).astype('uint8'),'RGBA');im.save(S.DST+'site_day.webp',quality=82,method=6);n=Image.fromarray((N[:hh].clip(0,1)*255+.5).astype('uint8'),'RGB').resize((W//2,hh//2),Image.LANCZOS);n.save(S.DST+'site_light.webp',quality=78,method=6)
    print(im.size,os.path.getsize(S.DST+'site_day.webp')//1024,os.path.getsize(S.DST+'site_light.webp')//1024,'KB');print('\n'.join(',\n'.join(out).split('\n')));print(' SMALL:F({'+','.join(sm)+'})')
