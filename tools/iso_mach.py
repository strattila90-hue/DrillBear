"""A gép izometrikus képei a többi képhez igazítva (v8.02): a Depó tartalék gépképe, a Műhely futómű-, fej- és testrajza.
Futtatás a gyökérből: node tools/iso_mach.js <mappa> && python3 tools/iso_mach.py <mappa> && python3 tools/ws_parts.py
Kimenet: assets/gfx/iso_mach.png, assets/scene/hangar.webp, tools/ws/l.webp, f.webp, h.webp. A fej a tools/head3d.py térbeli alakjából, 2:1 izometriában."""
import sys,os,io,subprocess,numpy as np
from PIL import Image,ImageDraw,ImageFilter
sys.path.insert(0,os.path.dirname(__file__))
import head3d as H
BASE='408e772'# a kiindulási képek a tárolóban
def old(p):return Image.open(io.BytesIO(subprocess.check_output(['git','show',BASE+':'+p]))).convert('RGBA')
def clean(im):# puha szélek és szigetek nélkül
    a=np.array(im);a[...,3]=np.where(a[...,3]<40,0,a[...,3]);return Image.fromarray(a)
def outline(im,w,c=(14,12,14)):
    A=im.getchannel('A').point(lambda v:255 if v>90 else 0);P=w+2;q=Image.new('RGBA',(im.width+2*P,im.height+2*P));m=Image.new('L',q.size);m.paste(A,(P,P));e=m.filter(ImageFilter.MaxFilter(2*w+1)).filter(ImageFilter.GaussianBlur(.6));q.paste(c+(255,),(0,0),e);q.alpha_composite(im,(P,P));return q
def head(k,ph=.35,stub=True,org=False):# k: képpont/m; a fej (fogaskoszorúval, védőlemezzel, tengelycsonkkal) kétszeres mintavétellel
    ss=2;K=k*ss;w,h=int(6.6*K),int(6.6*K);ox,oy=4.0*K,3.3*K;C=np.zeros((h*w,3));Z=np.full(h*w,-1e9);V=np.array([1,-1,1])/3**.5
    H.L=H.nrm([.18,-.8,.62]);H.Hv=H.nrm(H.L+V);n=max(700,int(4*K));x=np.linspace(-1.84,.70,n);aa=H.aa
    parts=[(x,)+H.surf(x,aa)+(ph,),(x,)+H.plate(x,aa)+(0,)]
    if stub:
        x2=np.linspace(-2.75,-1.75,n//2);a=aa[None,:];X=x2[:,None];sp=np.mod(a/(2*np.pi)*12,1);r=np.where(X>-2.2,1.05,np.where(X>-2.32,.82,.5+.09*((sp>.25)&(sp<.75))))
        parts.append((x2,r*np.ones_like(a),np.where(X>-2.2,4,np.where(X>-2.32,3,4))*np.ones((n//2,aa.size)),0))
        parts.append((x2[:1].repeat(200),np.linspace(.01,.55,200)[:,None]*np.ones_like(a),np.full((200,aa.size),4),0))
        parts.append((np.full(300,-2.2),np.linspace(.4,1.05,300)[:,None]*np.ones_like(a),np.full((300,aa.size),4),0));parts.append((np.full(500,-1.8),np.linspace(.9,1.93,500)[:,None]*np.ones_like(a),np.full((500,aa.size),4),0))
    for xs,r,m,p in parts:
        if np.ptp(xs)>0:mx=H.maps(r,m,xs)
        else:o=np.ones_like(r);mx=(o*0,o*0,o,o*0,o*0)
        A=aa+p;s,c=np.sin(A)[None,:],np.cos(A)[None,:];X=xs[:,None];b,z=r*s,r*c
        nx=-np.clip(mx[0],-6,6);nt=-np.clip(mx[1]/np.maximum(r,.02),-4,4);nn=(nx*V[0]+(s+nt*c)*V[1]+(c-nt*s)*V[2])
        ok=(r>.005)&(nn>-.02 if np.ptp(xs)>0 else False)
        if not ok.any():continue
        i,j=np.nonzero(ok);col=np.zeros((i.size,3))
        for q in range(0,i.size,400000):
            I,J=i[q:q+400000],j[q:q+400000];col[q:q+400000]=H.shade(r[I,J],mx[0][I,J],mx[1][I,J],mx[2][I,J],mx[3][I,J],mx[4][I,J],m[I,J],np.sin(A[J]),np.cos(A[J]))
        zz=z[i,j];bb=b[i,j];xx=xs[i];u=((xx-zz)*K+ox).astype(int);v=(((xx+zz)*.5+bb)*K+oy).astype(int);g=(u>=0)&(u<w)&(v>=0)&(v<h);D=(xx-bb+zz)[g];f=(v*w+u)[g];o=np.argsort(D);f,D,cc=f[o],D[o],col[g][o]
        t=D>Z[f];C[f[t]]=cc[t];Z[f[t]]=D[t]
    al=(Z>-1e8).reshape(h,w);C=C.reshape(h,w,3);Z=Z.reshape(h,w)
    # a meredek falak ritkás pontjai közt átlátszó mélyebb képpontok: a szomszéd fal színét kapják
    sh=[(i,j) for i in(-1,0,1) for j in(-1,0,1)]
    for _ in range(4):
        S=np.stack([np.roll(Z,q,(0,1)) for q in sh]);n=(S>Z+.09).sum(0);k=S.argmax(0);CC=np.stack([np.roll(C,q,(0,1)) for q in sh]);t=n>=3
        yy,xx=np.nonzero(t);C[yy,xx]=CC[k[yy,xx],yy,xx];Z=np.where(t,S.max(0),Z);al|=t
    for _ in range(2):# apró lyukak betöltése a szomszédokból
        m=Image.fromarray((al*255).astype('uint8')).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3));f=(np.asarray(m)>0)&~al;F=np.stack([np.asarray(Image.fromarray(np.clip(C[...,i],0,255).astype('uint8')).filter(ImageFilter.MaxFilter(3))) for i in range(3)],-1);C=np.where(f[...,None],F,C);al|=f
    im=Image.fromarray(np.dstack([np.clip(C,0,255),al*255.]).astype('uint8'));im=im.resize((w//ss,h//ss),Image.BOX);b=im.getbbox();return(im.crop(b),(ox/ss-b[0],oy/ss-b[1]))if org else im.crop(b)# org: a fej alapjának (0, 0, 0) helye a képen
def hangar():# a „Mi történt?” csarnok három készülő gépére az új fej kerül; a harmadiknál a régi, a testbe lógó kúpot a második gép ép oldala fedi
    p='assets/scene/hangar.webp';im=old(p).convert('RGB');src=im.copy();k=17.6
    def put(cx,cy,tone,ph):
        f,o=head(k*3,ph,False,True);f=f.resize((round(f.width/3),round(f.height/3)),Image.LANCZOS);a=np.array(f).astype(float);a[...,:3]=np.clip((a[...,:3]*np.array(tone)*np.array([1,.84,.66])),0,255)//10*10;a[...,3]=np.where(a[...,3]>120,255,0);f=outline(Image.fromarray(a.astype('uint8')),1,(13,8,6))
        im.paste(f,(round(cx-o[0]/3+1.2*k-3),round(cy-o[1]/3+.6*k-3)),f)
    put(890,454,.95,.35);put(1062,671,.62,.8)
    m=Image.new('L',(130,130),0);ImageDraw.Draw(m).polygon([(v[0]/6,v[1]/6) for v in[(130,430),(180,370),(250,400),(330,340),(420,400),(330,680),(260,640),(130,560)]],fill=255);im.paste(src.crop((990,590,1120,720)),(1145,520),m)
    put(1217,602,.55,.1)
    b=Image.new('L',im.size,0);ImageDraw.Draw(b).polygon([(1152,641),(1191,627),(1222,639),(1222,680),(1152,680)],fill=255);im.paste(src,(0,0),b)
    im.save(p,quality=80,method=6);print('hangar',os.path.getsize(p))
def main(S):
    hangar()
    # 1. a Depó tartalék képe: a régi kép helyére, ugyanakkora hosszal
    m=clean(Image.open(S+'/iso_all.png').convert('RGBA'));m=m.crop(m.getbbox());o=old('assets/gfx/iso_mach.png');b=o.getbbox();k=min((b[2]-b[0])/m.width,(b[3]-b[1])/m.height);m=m.resize((round(m.width*k),round(m.height*k)),Image.LANCZOS)
    q=Image.new('RGBA',o.size);q.alpha_composite(m,(b[0]+(b[2]-b[0]-m.width)//2,b[3]-m.height));q.save('assets/gfx/iso_mach.png',optimize=True);print('iso_mach',q.size,m.size,os.path.getsize('assets/gfx/iso_mach.png'))
    # 2. a Műhely futóműrajza
    t=clean(Image.open(S+'/iso_trk.png').convert('RGBA'));t=t.crop(t.getbbox());t=t.resize((920,round(t.height*920/t.width)),Image.LANCZOS);t=outline(t,2);t.save('tools/ws/l.webp',quality=90,method=6);print('l',t.size)
    # 3. a fej
    f=head(108);f=outline(f,2);f.save('tools/ws/f.webp',quality=90,method=6);print('f',f.size)
    # 4. a test elejéről a régi, álló lámpa lencséje eltűnik: ott csak a kinyíló lámpa fedele van
    h=old('tools/ws/h.webp');a=np.array(h).astype(float);y,x=np.mgrid[0:a.shape[0],0:a.shape[1]];g=((x-347)/29)**2+((y-189)/33)**2<1;l=a[...,:3].mean(-1);v=np.clip(l/200,.35,1)
    a[...,:3]=np.where(g[...,None],np.stack([128*v+18,78*v+12,50*v+10],-1)*.8,a[...,:3]);h=Image.fromarray(a.astype('uint8'));h.save('tools/ws/h.webp',quality=90,method=6)
if __name__=='__main__':main(sys.argv[1])
