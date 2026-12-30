"""DrillBear – v8.26: az épületek lapja (site_day.webp, site_light.webp) a mintakép anyagaiból; a ref.py hívja (site).
st, en: a mintakép homlokzata, a daru mögötti rész kiegészítve; cc, wh: a site.py homlokzata a mintakép színeivel. A tető és az oldalfal a játék távlatában (SBLC) számolt négyszög."""
import sys,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter,map_coordinates
import __main__ as M
import site_pack as SPK
C,rs,sharp,rgba,grade,noise,save=M.C,M.rs,M.sharp,M.rgba,M.grade,M.noise,M.save
S=SPK.S;P=S.PPM;SIDE=S.SIDE
def eye(b):w,h,y,k,*_=S.B[b];return (70+y)/k,17./k
def st():
    g=C(400,265,734,515);X=lambda x:round(x/4);Y=lambda y:round(y/4)
    f=g[Y(214):Y(992),X(55):].copy();r0=Y(214);L=lambda x:X(x)-X(55);U=lambda y:Y(y)-r0;W=X(1336)-X(55);f=f[:,:W]
    # a daruláb mögötti rész: fent az ablaksor tükrözve, lent az üvegfal folytatása, a szélén téglasáv
    a,b=L(1156),W;n=b-a
    f[U(296):U(690),a:b]=f[U(296):U(690),:n][:,::-1]
    f[:U(296),a:b]=f[:U(296),a-L(1156-310+55)-0:a-L(1156-310+55)+n] if 0 else f[:U(296),L(764):L(764)+n]
    q=L(1112)-L(950);t=np.concatenate([f[U(690):,L(950):L(1112)]]*3,1);f[U(690):,a:b]=t[:,:n];z=L(128)-0;f[U(690):,W-z:W]=f[U(690):,:z][:,::-1]
    f[U(945):,a:b]=f[U(945):,L(800):L(800)+n]
    # feliratok helye
    sg=f[U(322):U(378),L(290):L(480)].mean(1,keepdims=True);f[U(322):U(378),L(505):L(905)]=sg*(1+noise(L(905)-L(505),U(378)-U(322),8,1,0)[...,None]*.012)
    y0,y1=U(836),U(868);w=np.linspace(0,1,y1-y0)[:,None,None];xx=slice(L(796),W-z);f[y0:y1,xx]=f[y0-2:y0-1,xx]*(1-w)+f[y1+1:y1+2,xx]*w
    # a gép lámpája a járda előtt
    y0,y1=U(900),U(946);w=np.linspace(0,1,y1-y0)[:,None,None];xx=slice(L(585),L(715));f[y0:y1,xx]=f[y0-2:y0-1,xx]*(1-w)+f[y0-2:y0-1,xx]*.62*w
    f[U(946):,L(270):L(790)]=np.concatenate([f[U(946):,L(100):L(270)]]*4,1)[:,:L(790)-L(270)]
    al=np.ones(f.shape[:2]);k=U(290);h=f[:k];l=h.mean(-1);sa=h.max(-1)-h.min(-1);al[:k]=np.clip((l-.50)/.12,0,1)*np.clip((.22-sa)/.06,0,1)
    # a kémény mögötti korlát: a szomszéd mező
    c0,c1=L(188),L(276);f[:k,c0:c1]=f[:k,c0+L(431-275+55):c0+L(431-275+55)+c1-c0];al[:k,c0:c1]=al[:k,c0+L(431-275+55):c0+L(431-275+55)+c1-c0]
    F=sharp(rgba(f,al),.55,1.)
    ch=rgba(C(400,265,734,515)[Y(146):Y(290),X(192):X(272)]);sk=rgba(C(400,265,734,515)[Y(84):Y(180),X(556):X(756)])
    hv=rgba(C(400,265,734,515)[Y(66):Y(150),X(600):X(640)]*0+.35)
    return F,[(ch,1.9,1.),(sk,6.6,5.)]
def en():
    g=C(765,220,925,520);x0=804-765;f=g[298-220-6:,x0-6:].copy();f=np.stack([np.interp(np.arange(f.shape[1]-6)+6*(1-r/195.),np.arange(f.shape[1]),f[r,:,k]) for r in range(f.shape[0]) for k in range(3)],0).reshape(f.shape[0],3,-1).transpose(0,2,1);n=f.shape[1];col=f[:,:16].copy();b=f[:,16:].copy();j=298-220-6
    # tábla: a felirat nélküli rész
    s0,s1=0,336-292;b[s0:s1]=b[s0:s1,5:26].mean(1,keepdims=True)*(1+noise(b.shape[1],s1-s0,14,.8,0)[...,None]*.018)
    y=488-292;bay=[b,b[:,::-1],b,b[:,::-1]];cr=b.copy()
    # a 2. és 4. mező: láda nélkül, hogy ne ismétlődjön
    c2=b[:,::-1].copy();u=slice(415//1-292+22,None)
    h=c2.shape[0];w=c2.shape[1];floor=y
    w1=np.concatenate([col,b,col,b[:,::-1],col,b[:,:],col[:,::-1]],1)
    w1=w1[:y+8];fl=np.tile(C(815,489,850,494)[:, :],(1,12,1))[:,:w1.shape[1]];w1[y:y+5]=fl[:w1.shape[0]-y][:5];w1[y+5:]=.16
    F=sharp(rgba(w1),.55,1.)
    q=C(765,220,925,520);t=[]
    for a,b_ in((85,112),(130,157)):
        c=q[4:64,a:b_];lum=c.mean(-1);sky=np.clip((.60-lum)/.08,0,1);h=c.shape[0];w=c.shape[1];X,Y=np.meshgrid(np.arange(w),np.arange(h));cx=(w-1)/2;m=np.where(Y<11,np.abs(X-cx)<(Y-0)*1.15+.5,np.abs(X-cx+(Y-11)*.055-1.2)<10.2).astype(float);t.append(rgba(c,gaussian_filter(m,.45)))
    return F,[(t[0],2.45,4.),(t[1],6.95,4.),(t[0][:,::-1],15.4,4.)]
def keep(b):
    """cc, wh: a kész homlokzat és tetőtárgyak a mintakép színeivel"""
    Q=S.boxes(b);F=grade(SPK.load(b+'_F0',Q['F']),.60,1.30,.82);T=grade(SPK.load(b+'_T0',Q['T']),.35,1.25,.62);on=np.where((T[...,3]>.2).any(0))[0];cut=np.split(on,np.where(np.diff(on)>3)[0]+1);it=[]
    for c,y in zip(cut,SPK.DEEP[b]):
        i0,i1=max(0,c[0]-1),min(T.shape[1],c[-1]+2);r=np.where((T[:,i0:i1,3]>.05).any(1))[0];it.append((T[r[0]:r[-1]+1,i0:i1],Q['T'][0]+i0/P,Q['T'][3]-(r[-1]+1)/P,y))
    return F,it
def roof(b,rf):
    """a tető lapja szemből: soronként a játék távlata; a mintakép barna, varratos lemezteteje"""
    w,h,y,k,dp,rise,*_=S.B[b];d,hh=eye(b);s=lambda v:d/(d+v);za=hh-(hh-h)*s(rf);zb=hh-(hh-h-rise)*s(dp);x0,x1,z0,z1=S.boxes(b)['R'];W_,H_=round((x1-x0)*P),round((z1-z0)*P);X=x0+(np.arange(W_)+.5)/P;Z=z1-(np.arange(H_)+.5)/P;o=np.zeros((H_,W_,4))
    src=C(436,268,700,318);src=np.concatenate([src[:,:100],src[:,192:264]],1)
    base=np.array([.375,.325,.285]);n1=noise(1024,256,3,2);n2=noise(1024,256,40,16);n3=noise(1024,256,14,1.)
    for r in range(H_):
        q=(Z[r]-za)/max(1e-6,zb-za)
        if q<-.02 or q>1:continue
        q=max(q,0.);A=d/(d+rf)*1.;ss=s(rf)+(s(dp)-s(rf))*q;v=(1/ss-1/s(rf))/(1/s(dp)-1/s(rf));u=(X-w/2)/ss+w/2;m=(u>-.5)&(u<w+.5)
        i=(u*24).astype(int)%1024;j=int(v*255)%256;c=base*(1.06-.10*v)*(1+(n1[j,i]*.035+n2[j,i]*.045+n3[j,i]*.03))[:,None];sm=np.abs(((u+.4)%2.9)-1.45);c*=(1-.55*np.clip(1-sm/.055,0,1))[:,None];c*=1+.07*np.clip(1-np.abs(sm-.10)/.05,0,1)[:,None]
        if v>.965:c*=.6
        o[r,:,:3]=c;o[r,:,3]=np.clip(np.minimum(u+.5,w+.5-u)*P,0,1)*m
    # világos szegély elöl
    z=np.arange(H_);e=np.where(o[...,3].max(1)>0)[0].max();o[e-1:e+1,:,:3]=o[e-1:e+1,:,:3]*.4+np.array([.55,.52,.47])*.6
    return o
def side(b,left,tint):
    """oldalfal SIDE méterről nézve: sötét, bordás lemez, szegecses élpillér"""
    w,h,y,k,dp,rise,*_=S.B[b];d,hh=eye(b);x0,x1,z0,z1=S.boxes(b)['L' if left else 'Q'];W_,H_=round((x1-x0)*P),round((z1-z0)*P);o=np.zeros((H_,W_,4));Z=z1-(np.arange(H_)+.5)/P;n1=noise(512,512,2,30,0);n2=noise(512,512,40,60,0)
    for i in range(W_):
        q=(i+.5)/W_;q=1-q if left else q;s=1-q*(1-d/(d+dp+.2));v=(1/s-1)*d;top=h+rise*min(1,max(0,v)/dp);z=hh-(hh-Z)/s;m=np.clip((top-z)*P*s+.5,0,1)*np.clip((z+.12)*P*s+.5,0,1);rib=.86+.20*(abs((v/.62)%1-.5)<.22);c=np.array(tint)[None]*(rib*(1.05-.30*v/dp))*(1+n1[(np.clip(z,0,20)*22).astype(int)%512,int(v*30)%512]*.05+n2[(np.clip(z,0,20)*22).astype(int)%512,int(v*30)%512]*.10)[:,None]
        if v<.55:c=np.array([.30,.31,.33])[None]*np.ones((H_,1))*(1.12 if .08<v<.2 else 1);rv=(np.abs((z%1.35)-.6)<.07)&(abs(v-.3)<.12);c=np.where(rv[:,None],.72,c)
        c=np.where((z>top-.22)[:,None],.24,c);c=np.where((z<.35)[:,None],np.array([.34,.32,.29])[None],c);o[:,i,:3]=c;o[:,i,3]=m
    return o
TINT={'cc':(.15,.155,.17),'wh':(.155,.155,.16),'st':(.27,.17,.14),'en':(.115,.12,.13)}
LIT={}
def light(b,F):
    """éjjeli fény: melegen világító ablakok, a rajz mintázatával"""
    h,w=F.shape[:2];o=np.zeros((h,w,3));warm=np.array([1.,.72,.38])
    def win(x0,x1,y0,y1,k,c=warm):
        a=F[y0:y1,x0:x1,:3].mean(-1,keepdims=True);a=np.clip(.55+(a-a.mean())*2.2,.12,1);yy=np.linspace(1.12,.72,y1-y0)[:,None,None];o[y0:y1,x0:x1]+=a*k*yy*c
    if b=='st':
        f=w/320.25;X=lambda v:round((v/4-55/4)*f);Y=lambda v:round((v-214)/4*h/194.5)
        for x0,x1,k in((130,266,.75),(280,414,.8),(724,866,.62),(884,1006,.70),(1160,1240,.45)):
            win(X(x0),X(x1),Y(398),Y(480),k);win(X(x0),X(x1),Y(490),Y(622),k)
        win(X(800),X(946),Y(694),Y(938),.42);win(X(962),X(1112),Y(694),Y(938),.46);win(X(1120),X(1296),Y(694),Y(938),.40);win(X(550),X(640),Y(694),Y(936),.16)
        o=np.maximum(o,0);g=gaussian_filter(o,(16,20,0));o+=g*.55;y=np.arange(h);o[Y(640):Y(690)]+=.10*warm;o[Y(945):]+=.12*warm
    elif b=='en':
        k=np.zeros((h,w));Yy,Xx=np.mgrid[0:h,0:w]
        for c in(.17,.5,.83):k+=np.exp(-((Xx-c*w)/(w*.10))**2)*np.clip((Yy-h*.22)/(h*.05),0,1)*np.exp(-np.clip(Yy-h*.22,0,None)/(h*.42))
        o+=(F[...,:3]*1.5+.03)*k[...,None]*warm;o[:round(h*.2)]+=F[:round(h*.2),:,:3]*.3*warm
    else:
        n=SPK.load(b+'_F1',S.boxes(b)['F'],False);o=n[...,:3]*n[...,3:]*np.array([1.,.80,.52])*.72
    return np.clip(o,0,1)*F[...,3:]
RF={'cc':.9,'wh':-.5,'st':.3,'en':-.5};SM={'yd':(-.6,21.4,5.6),'car':(-.4,7.2,3.3)}
def run():
    W=2048;A=np.zeros((2600,W,4));N=np.zeros((2600,W,3));X=Y=rh=0;out=[]
    for b in('wh','cc','en','st'):
        Q=S.boxes(b);x0,x1,z0,z1=Q['F'];fw,fh=round((x1-x0)*P),round((z1-z0)*P)
        if b in('st','en'):
            F,t=(st if b=='st' else en)();F=rs(F,fw,fh);d,hh=eye(b);it=[]
            kp=(S.B[b][0]+1.2)/ (320.25 if b=='st' else M_W['en'])
            for a,x,y in t:
                q=rs(sharp(a,.5,1.),a.shape[1]*kp*P,a.shape[0]*kp*P);zt=S.B[b][1]+S.B[b][5]*max(0,min(1,(y-RF[b])/(S.B[b][4]-RF[b])));it.append((q,x-a.shape[1]*kp/2,hh-(hh-zt)*d/(d+y),y))
        else:F,it=keep(b)
        L=[F,roof(b,RF[b]),side(b,1,TINT[b]),side(b,0,TINT[b])];nl=light(b,F);br=None
        if b=='cc':v=S.SMALL['br'];br=grade(SPK.load('br',(v[0],v[0]+v[1],-.2,v[2])),.5,1.3,.8)
        row=[L[2],L[3]]+[i[0] for i in it]+([br] if br is not None else []);h3=max(q.shape[0] for q in row);bh=L[0].shape[0]+L[1].shape[0]+h3+8;bw=max(L[0].shape[1],L[1].shape[1],sum(q.shape[1]+4 for q in row))
        if X+bw>W:X=0;Y+=rh+4;rh=0
        def put(a,x,y):A[y:y+a.shape[0],x:x+a.shape[1]]=a;return [x-X,y-Y,a.shape[1],a.shape[0]]
        R={};y=Y;R['F']=put(L[0],X,y);N[y:y+nl.shape[0],X:X+nl.shape[1]]=nl;y+=L[0].shape[0]+4;R['R']=put(L[1],X,y);y+=L[1].shape[0]+4;x=X;R['L']=put(L[2],x,y);x+=L[2].shape[1]+4;R['Q']=put(L[3],x,y);x+=L[3].shape[1]+4;tp=[]
        for a,mx,mz,dd in it:q=put(a,x,y);x+=a.shape[1]+4;tp.append('F([%d,%d,%d,%d,%.3f,%.3f,%g])'%(*q,mx,mz,dd))
        if br is not None:R['B']=put(br,x,y)
        out.append("  %s:F({AT:F([%d,%d,%d,%d]),%s,T:F([%s])})"%(b,X,Y,bw,bh,','.join('%s:F([%s])'%(k,','.join(map(str,v))) for k,v in R.items()),','.join(tp)));X+=bw+4;rh=max(rh,bh)
    sm=[]
    for n,(x0,w,h) in SM.items():
        a=grade(SPK.load(n,(x0,x0+w,-.2,h)),.62,1.25,.86)
        if X+a.shape[1]>W:X=0;Y+=rh+4;rh=0
        A[Y:Y+a.shape[0],X:X+a.shape[1]]=a;sm.append('%s:F([%d,%d,%d,%d,%g,%g,%g])'%(n,X,Y,a.shape[1],a.shape[0],x0,w,h));X+=a.shape[1]+4;rh=max(rh,a.shape[0])
    hh=Y+rh;hh+=hh%2;save(A[:hh],'site_day.webp',84);save(rs(N[:hh],W//2,hh//2),'site_light.webp',78);print(' SPR:F({\n'+',\n'.join(out)+'}),');print(' SMALL:F({'+','.join(sm)+'}),')
M_W={'en':16*4+105*3}
