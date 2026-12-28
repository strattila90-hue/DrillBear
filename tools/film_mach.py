"""A kisfilm képeiben a gép cseréje a játék pontos gépére (v8.02: behúzható futómű, aknaajtó, domború fej).
Bemenet: a tools/film_mach.js két képe és a v7.79-es filmképek (git show a8fc461:assets/story/…). Kimenet: assets/story/{yd,p5c,bp,fb,fa}.webp
Futtatás: python3 tools/film_mach.py <mappa> [yard|reveal|plan|parts|hat] – helyek és méretek: data/film.js AT, PPM."""
import sys,io,subprocess,os
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
D=sys.argv[1];R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');BASE='a8fc461'
old=lambda n:Image.open(io.BytesIO(subprocess.check_output(['git','-C',R,'show',f'{BASE}:assets/story/{n}.webp']))).convert('RGBA')
def save(im,n,q):im.save(f'{R}/assets/story/{n}.webp',quality=q,method=6,alpha_quality=90);print(n,im.size,os.path.getsize(f'{R}/assets/story/{n}.webp'))
def load(n,up=0):# up: fúrás közben – a hátsó szellőző nélkül; a kivágás közepe a gép tengelye
    a=np.array(Image.open(f'{D}/{n}.png').convert('RGBA'));a[...,3]=np.where(a[...,3]>238,255,0)
    if up:a[:416,:300,3]=0
    return Image.fromarray(a).crop((133,380,1652,840) if up else (133,50,1652,840))
# egységes színvilág (tulajdonosi döntés): meleg, sötét acél és réz, mint a csarnok képén; a kék csak nyomokban marad, a króm nem ég ki
def tone(im):
    a=np.array(im).astype(float);c=a[...,:3];l=(c@[.3,.5,.2])[...,None];cool=np.clip((c[...,2:]-c[...,:1])/28+.75,0,1)
    v=l/255;st=255*np.where(v<.62,v*.74+.02*v,.471+(v-.62)*.62);steel=st*[1.03,.99,.95]*.82+c*(st/np.maximum(l,1))*.18
    warm=np.clip((c-l)*1.12+l*.9,0,255);a[...,:3]=np.clip(steel*cool+warm*(1-cool),0,255);return Image.fromarray(a.astype('uint8'))
S=tone(load('side'));W,H=S.size;
def scale(im,k):
    a=np.array(im).astype(float);a[...,:3]*=a[...,3:]/255;w,h=max(1,round(im.width*k)),max(1,round(im.height*k))
    ch=[np.array(Image.fromarray(a[...,i].astype('float32')).resize((w,h),Image.BOX)) for i in range(4)];al=np.maximum(ch[3],1e-3)/255
    o=np.dstack([np.clip(ch[i]/al,0,255) for i in range(3)]+[np.where(ch[3]>110,255,0)]).astype('uint8')
    # sötét körvonal, mint a film többi rajzán
    m=o[...,3]>0;p=np.pad(m,1);inn=p[:-2,1:-1]&p[2:,1:-1]&p[1:-1,:-2]&p[1:-1,2:];e=m&~inn;o[e,:3]=(o[e,:3]*.3).astype('uint8');return Image.fromarray(o)
# ---- háttér pótlása: a lyuk szélétől befelé, a legjobban illő környezetet másolva a kép saját sorai közül ----
def fill(im,hole,dy,src=None,P=4):
    a=np.array(im).astype('float32');a[a[...,3]<128]=(255,0,255,0);a[...,3]=np.where(a[...,3]>=128,255,0);h,w=hole.shape;known=~hole;ok=known.copy() if src is None else known&src;n=2*P+1
    I=np.pad((~ok).astype('int32').cumsum(0).cumsum(1),((1,0),(1,0)));good=np.ones((h,w),bool);good[:P]=good[-P:]=False;good[:,:P]=good[:,-P:]=False
    s=I[n:,n:]-I[:-n,n:]-I[n:,:-n]+I[:-n,:-n];good[P:h-P,P:w-P]&=s==0
    A0=a.copy();V=np.lib.stride_tricks.sliding_window_view(A0,(n,n),axis=(0,1));steps=0;rng=np.random.RandomState(4)
    while not known.all():
        p=np.pad(known,1);edge=~known&(p[:-2,1:-1]|p[2:,1:-1]|p[1:-1,:-2]|p[1:-1,2:]);ys,xs=np.where(edge);c=np.pad(known.astype('int32').cumsum(0).cumsum(1),((1,0),(1,0)))
        y0,y1,x0,x1=np.maximum(ys-P,0),np.minimum(ys+P+1,h),np.maximum(xs-P,0),np.minimum(xs+P+1,w);cnt=c[y1,x1]-c[y0,x1]-c[y1,x0]+c[y0,x0];i=cnt.argmax();y,x=ys[i],xs[i]
        cy,cx=min(max(y,P),h-P-1),min(max(x,P),w-P-1);pk=known[cy-P:cy+P+1,cx-P:cx+P+1];pt=a[cy-P:cy+P+1,cx-P:cx+P+1]
        ya,yb=max(P,cy-dy),min(h-P,cy+dy+1);gy,gx=np.where(good[ya:yb]);gy=gy+ya
        if len(gy)>3500:q=rng.choice(len(gy),3500,False);gy,gx=gy[q],gx[q]
        c4=V[gy-P,gx-P][:, :,pk];d=((c4-pt[pk].T[None])**2).sum((1,2))+((gy-cy)**2)*60.;j=d.argmin()
        b=A0[gy[j]-P:gy[j]+P+1,gx[j]-P:gx[j]+P+1];a[cy-P:cy+P+1,cx-P:cx+P+1][~pk]=b[~pk];known[cy-P:cy+P+1,cx-P:cx+P+1]=True;steps+=1
    a[a[...,3]<128]=0;print('pótlás:',steps);return Image.fromarray(a.astype('uint8'))
def mask(size,shapes):
    m=Image.new('L',size,0);d=ImageDraw.Draw(m)
    for s in shapes:(d.rectangle if len(s)==4 else d.polygon)(s,fill=255)
    return np.array(m.filter(ImageFilter.MaxFilter(9)))>0
def solid(size,im,x,y):# amit az új gép biztosan eltakar
    c=Image.new('L',size,0);c.paste(im.getchannel('A'),(x,y));m=np.array(c)>0;p=np.pad(m,1);return m&p[:-2,1:-1]&p[2:,1:-1]&p[1:-1,:-2]&p[1:-1,2:]
# ---- udvar: 38,3 képpont/m, a fúró hegye x=752, a talaj y=505 ----
def yard():
    im=old('yd');M=scale(S,.36);x,y=752-M.width,506-M.height
    hole=mask(im.size,[(206,281,628,433),(272,212,428,290),(361,266,403,514),(510,274,592,292),(600,284,642,286,762,340,762,374,640,428,600,432),(278,436,634,509),(196,383,262,428)])
    # a darutorony folytatása a saját rácsmintájából; az ég és a hegygerinc fölött nincs mit pótolni
    o=np.array(im);src=~hole;Y,X=np.mgrid[0:im.height,0:im.width]
    for v in range(208,296):o[v,256:305]=o[v-31*((v-208)//31+1),256:305]
    tw=(X>=256)&(X<305)&(Y>=208)&(Y<296);sky=(X>=305)&(X<436)&(Y<266)&hole;o[sky]=0;im=Image.fromarray(o);hole&=~tw&~sky;src&=(X>436)|(Y>436)
    im=fill(im,hole&~solid(im.size,M,x,y),14,src)
    # a has alatt átlátni: a jobb oldali, tiszta háttér (kerítés, beton) tükrözve ismételve, puha árnyékkal
    o=np.array(im).astype(float);a0,a1,v0,v1=300,684,430,507;s0,w=712,58;ix=(a1-1-np.arange(a0,a1))%(2*w);ix=np.where(ix<w,ix,2*w-1-ix)+s0;k=np.clip((np.arange(a1-a0)+1)/14,0,1)[None,:,None]
    sh=1-.5*np.clip((np.arange(v0,v1)-v0)/30,0,1)[:,None,None]*np.minimum(1,np.clip((a1-np.arange(a0,a1))/60,0,1))[None,:,None];o[v0:v1,a0:a1,:3]=o[v0:v1,a0:a1,:3]*(1-k)+o[v0:v1][:,ix,:3]*sh*k;o[v0:v1,a0:a1,3]=255;im=Image.fromarray(o.astype('uint8'))
    im.alpha_composite(M,(x,y));d=ImageDraw.Draw(im)
    lx=352# létra: 0,3 m-es fokok
    for q in np.arange(500,274,-11.5):d.rectangle((lx-15,q-1,lx+15,q+2),fill='#0f1216');d.line((lx-14,q,lx+14,q),fill='#8b979e')
    for s in(-17,13):d.rectangle((lx+s-1,270,lx+s+5,511),fill='#0f1216');d.rectangle((lx+s,271,lx+s+4,510),fill='#55626a');d.line((lx+s+1,271,lx+s+1,510),fill='#95a3aa')
    save(im,'yd',88)
# ---- a kész gép a csarnokban: 67,9 képpont/m, hegy x=745, talaj y=489; az ember ugyanebben a léptékben ----
KB=.638
def reveal():
    im=old('p5c').copy();M=scale(S,KB);x,y=745-M.width,490-M.height;size=im.size
    # az eredeti ember kivágása (a lyukba kerül, majd kicsinyítve vissza)
    fb=old('fb');man=fb.crop((302,676,380,852));t=.684;m2=scale(man,t)
    hole=mask(size,[(0,78,466,494),(440,88,478,88,752,226,752,246,640,318,470,362,440,362),(634,312,720,486),(0,480,24,508)]);cov=solid(size,M,x,y)
    im=fill(im,hole&~cov,9,~hole)
    # a gép alatt mély árnyék: a fal és a padló csak sejlik
    o=np.array(im).astype(float);v0,v1=345,489;x1=604;v=np.arange(v0,v1);k=(.9-.5*np.clip((v-v0-70)/70,0,1))[:,None]*np.clip((x1+26-np.arange(0,x1+26))/52,0,1)[None,:]
    fl=np.where((v>430)[:,None,None],[[[46,40,36]]],[[[24,18,16]]]).astype(float);o[v0:v1,:x1+26,:3]=o[v0:v1,:x1+26,:3]*(1-k[...,None])+fl*k[...,None];im=Image.fromarray(o.astype('uint8'))
    c=Image.new('RGBA',size);c.paste(M,(x,y));im.alpha_composite(c)
    sh=Image.new('RGBA',size);ImageDraw.Draw(sh).ellipse((650,476,716,486),fill=(10,8,8,90));im.alpha_composite(sh);im.alpha_composite(m2,(round(677+(638-677)*t),round(482+(311-482)*t)));save(im.convert('RGB'),'p5c',86)
# ---- tervrajz: a vonalak értéke a rajzolás sorrendje (a hegynél a legkisebb) ----
def plan():
    k=.348;M=scale(S,k);a=np.array(M).astype(float);al=a[...,3]>0;g=(a[...,0]*.3+a[...,1]*.5+a[...,2]*.2)*al
    f=np.pad(g,1,mode='edge');gx=f[1:-1,2:]-f[1:-1,:-2];gy=f[2:,1:-1]-f[:-2,1:-1];e=np.hypot(gx,gy);p=np.pad(e,1);thin=((e>=p[1:-1,:-2])&(e>p[1:-1,2:]))|((e>=p[:-2,1:-1])&(e>p[2:,1:-1]))
    q=np.pad(al,1);sil=al&~(q[:-2,1:-1]&q[2:,1:-1]&q[1:-1,:-2]&q[1:-1,2:]);L=(thin&(e>62)&al)|sil
    v=np.zeros((316,560),'uint8');x0,y0=537-M.width,303-M.height;X=np.arange(M.width);o=np.clip(1+(M.width-1-X)/M.width*254,1,255);v[y0:y0+M.height,x0:x0+M.width]=np.where(L,o[None],0)
    im=Image.fromarray(v);im=Image.merge('RGB',(im,)*3);im.save(f'{R}/assets/story/bp.webp',lossless=True,method=6);print('bp',os.path.getsize(f'{R}/assets/story/bp.webp'))
# a gép kezelőinek sisakja: barna bányászsisak lámpával (mint az oklevélátadáson); a csarnok szerelőié fehér
def helmet(im,b,lamp=None):
    a=np.array(im);q=a[b[1]:b[3],b[0]:b[2]].astype(float);c=q[...,:3];l=c@[.3,.5,.2];m=(q[...,3]>0)&(c.max(-1)-c.min(-1)<42)&(l>52)
    ramp=np.array([[38,26,20],[66,48,36],[98,74,54],[136,106,76],[178,146,104]],float);t=np.clip((l-60)/190*4,0,4);i=np.minimum(t.astype(int),3);f=(t-i)[...,None];q[m,:3]=(ramp[i]*(1-f)+ramp[i+1]*f)[m];a[b[1]:b[3],b[0]:b[2]]=q.astype('uint8');im=Image.fromarray(a)
    if lamp:
        x,y,R=lamp;d=ImageDraw.Draw(im)
        for k,f in((R+2,(26,17,13,255)),(R+1,(122,92,58,255)),(R-1,(255,196,92,255)),(R-3,(255,244,206,255))):
            if k>0:d.ellipse((x-k,y-k,x+k,y+k),fill=f)
    return im
def hat():
    f=old('fa');save(helmet(f,(344,819,443,892),(425,854,8)),'fa',92)
# ---- az építés darabjai és a fúró gép (orral lefelé) ----
def parts():
    f=old('fb');fb=Image.new('RGBA',(1024,1280));fb.paste(f,(0,0));fb=helmet(helmet(fb,(876,676,952,706),(912,688,4)),(954,676,1005,706));fb.paste((0,0,0,0),(0,0,157,368));fb.paste((0,0,0,0),(0,369,1024,675));fb.paste((0,0,0,0),(0,676,301,945));fb.paste((0,0,0,0),(381,676,875,824))
    A=np.array(S);Y,X=np.mgrid[0:H,0:W];cone=(Y<612)&(X>=1278)&~((Y<186)&(X<1296));trk=(Y>=598)&~cone&~((X>1250)&(X<1290)&(Y<609));body=~cone&~trk&(X>=347)
    # a vágásnál maradt, 1–2 képpontos kontúrcsíkok le a törzsről
    al=Image.fromarray(((A[...,3]>40)&body).astype('uint8')*255);op=np.array(al.filter(ImageFilter.MinFilter(7)).filter(ImageFilter.MaxFilter(7)))>0;body&=op|(Y<=585)
    for n,m,b,at in(('mt',trk,(347,596,1310,790),(0,369)),('mb',body,(347,0,1284,622),(400,884)),('mc',cone,(1278,150,1519,614),(640,0))):
        c=A.copy();c[~m,3]=0;p=scale(Image.fromarray(c).crop(b),KB);fb.paste(p,at);print(n,at,p.size,'helye:',round(748-(W-b[0])*KB),round(494-(H-b[1])*KB))
    # a fúró gép orral lefelé (d7) fej nélkül, és a fej nyolc kockája (dh0–dh7); a 446. sortól a fej
    for i in range(8):
        p=scale(tone(load('u%d'%i,1)),.348).rotate(-90,expand=True)
        if i==0:fb.paste(p.crop((0,0,p.width,446)),(860,0));print('d7',p.size)
        fb.paste(p.crop((0,446,p.width,p.height)),(i%4*162,500+i//4*85))
    save(fb,'fb',86)
for f in sys.argv[2:] or['yard','reveal','plan','parts','hat']:globals()[f]()
