#!/usr/bin/env python3
"""Az átvezetők festett képei: assets/story/ep/ pg, cv, mg, cb, sn (hátterek) és kt (gyerekek, kellékek).
Futtatás: python3 tools/ep_paint.py <mappa>   (kert, barlang, magma, fulke, szonar, gyerek, kellek .png)
A mappa nyers festményei a tulajdonos Canva-fiókjában vannak (1664 képpont szélesek). A program kivágja őket az egyszínű háttérből,
a jelenetek léptékére kicsinyíti, megfesti a lehunyt szemet és a csukott / nyitott szájat, majd a kivágások helyét a data/scenes.js PT táblájába írja."""
import json,os,re,sys
import cv2
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
HERE=os.path.dirname(os.path.abspath(__file__))
AS=os.path.join(HERE,'..','assets/');OUT=AS+'story/ep/'
K=.5      # hátterek: 1664 -> 832
KID=.47   # gyerekek: 517 -> 243 képpont magas
def key(im,k,cut=None):
    """egyszínű háttér (m: bíbor, g: zöld) -> átlátszó; a szélen a háttér színe is kikerül a képből"""
    a=np.asarray(im.convert('RGB')).astype(np.float32);r,g,b=a[...,0],a[...,1],a[...,2]
    d=np.minimum(r,b)-g if k=='m' else g-np.maximum(r,b)
    al=1-np.clip((d-28)/90,0,1)
    if cut is not None:al=np.where(cut,al,1)
    e=np.clip(d,0,None)*(al<1 if cut is not None else 1)
    if cut is not None:# a perem lilás visszfénye
        z=cv2.dilate(cut.astype('uint8'),np.ones((25,25)))>0;e=np.where(z,np.clip(d,0,None),e)
    if k=='m':r,b=r-e,b-e
    else:g=g-e
    o=np.dstack([r,g,b,al*255]);n,l,s,_=cv2.connectedComponentsWithStats((o[...,3]>90).astype('uint8'))
    if cut is None:# apró, leszakadt foltok
        for i in range(1,n):
            if s[i][4]<260:o[...,3][l==i]=0
    return Image.fromarray(np.clip(o,0,255).astype('uint8'),'RGBA')
def small(im,w,h=None):
    """kicsinyítés előszorzott átlátszósággal, enyhe élesítéssel"""
    h=h or round(im.height*w/im.width);a=np.asarray(im.convert('RGBA')).astype(np.float32)/255;a[...,:3]*=a[...,3:];a=cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA)
    a[...,:3]/=np.maximum(a[...,3:],1e-3);o=Image.fromarray((np.clip(a,0,1)*255).astype('uint8'),'RGBA');s=o.filter(ImageFilter.UnsharpMask(.8,60,0));s.putalpha(o.getchannel('A'));return s
def skin(im,x,y,w,h):
    """a környező bőr színe (középérték a szem / száj körüli világos, meleg képpontokból)"""
    a=np.asarray(im)[y-h:y+h+h//2,x-w:x+w].reshape(-1,4).astype(int);k=a[(a[:,3]>250)&(a[:,0]>225)&(a[:,1]>140)&(a[:,1]<200)&(a[:,2]<150)&(a[:,0]-a[:,2]>90)];return tuple(int(v) for v in np.median(k[:,:3],0))
def soft(t,skin):
    """lágy szél; az átlátszó képpontok színe is bőrszín (a kicsinyítés feketére írja őket, abból sötét kör lenne)"""
    a=np.array(t);a[a[...,3]<8,:3]=skin;t=Image.fromarray(a);t.putalpha(t.getchannel('A').filter(ImageFilter.GaussianBlur(1.3)));return t
def lid(im,x,y,w,h,rot,skin):
    """lehunyt szem: bőrszín a szem fölé, alul ívelt pilla"""
    o=im.copy();t=Image.new('RGBA',(w*8,h*8),skin+(0,));d=ImageDraw.Draw(t);W,H=t.size
    d.ellipse([W*.06,H*.04,W*.94,H*.94],fill=skin+(255,));d.ellipse([W*.12,H*.02,W*.88,H*.5],fill=tuple(int(c*v) for c,v in zip(skin,(.97,.88,.84)))+(255,))
    d.arc([W*.05,-H*.1,W*.95,H*.84],18,162,fill=(44,20,16,255),width=round(H*.15));t=t.rotate(rot,Image.BICUBIC,expand=True,fillcolor=skin+(0,));t=t.resize((t.width//8,t.height//8),Image.LANCZOS);o.alpha_composite(soft(t,skin),(x-t.width//2,y-t.height//2));return o
def mouth(im,x,y,w,h,rot,skin,op):
    """száj: op=0 csukott vonal, op=1 nyitott"""
    o=im.copy();t=Image.new('RGBA',(w*8,h*8),skin+(0,));d=ImageDraw.Draw(t);W,H=t.size;d.ellipse([0,0,W,H],fill=skin+(255,))
    if op:
        d.ellipse([W*.18,H*.16,W*.82,H*.9],fill=(52,14,14,255));d.ellipse([W*.3,H*.55,W*.72,H*.86],fill=(206,74,66,255));d.rectangle([W*.32,H*.2,W*.68,H*.34],fill=(250,240,226,255))
    else:
        d.arc([W*.14,H*.02,W*.86,H*.6],28,152,fill=(104,38,28,255),width=round(H*.11));d.ellipse([W*.34,H*.66,W*.68,H*.8],fill=tuple(int(c*.86) for c in skin)+(255,))
    t=t.rotate(rot,Image.BICUBIC,expand=True,fillcolor=skin+(0,));t=t.resize((t.width//8,t.height//8),Image.LANCZOS);o.alpha_composite(soft(t,skin),(x-t.width//2,y-t.height//2));return o
def diff(a,b):
    """a két kép eltérő képpontjai lágy széllel (a többi átlátszó): (kép, dx, dy)"""
    A,B=np.asarray(a).astype(int),np.array(b);d=np.abs(A-B.astype(int)).sum(2);m=cv2.dilate((d>24).astype('uint8')*255,np.ones((3,3)));m=cv2.GaussianBlur(m,(3,3),0);y,x=np.where(m>0);B[...,3]=(B[...,3]*(m/255.)).astype('uint8');q=(int(x.min())-1,int(y.min())-1,int(x.max())+2,int(y.max())+2);return Image.fromarray(B).crop(q),q[0],q[1]
def raft(k):
    """tutaj a homokozó festett gerendáiból: öt rönk, kötél"""
    w,h=360,112;o=Image.new('RGBA',(w,h),(0,0,0,0));top=k.crop((60,2075,1604,2160));fr=k.crop((60,2214,1604,2276))
    for i in range(5):
        H=20+i*3;y=[0,17,36,57,80][i];x=26-i*5;L=w-2*x-(i*7%5);s=(top if i<4 else fr).transpose(Image.FLIP_LEFT_RIGHT if i&1 else Image.FLIP_TOP_BOTTOM).resize((L,H),Image.LANCZOS)
        a=np.asarray(s).astype(np.float32);v=np.linspace(-1,1,H);a*=(.42+.72*np.sqrt(np.clip(1-(v+.25)**2/1.6,0,1)))[:,None,None]*(.8+.05*i)
        m=Image.new('L',(L*4,H*4),0);ImageDraw.Draw(m).rounded_rectangle([0,0,L*4-1,H*4-1],H*1.7,fill=255);m=m.resize((L,H),Image.LANCZOS);b=Image.new('RGBA',(L+4,H+4),(0,0,0,0));e=m.resize((L+4,H+4));b.paste((26,14,10,255),(0,0),e);s=Image.fromarray(np.clip(a,0,255).astype('uint8')).convert('RGBA');b.paste(s,(2,2),m);o.alpha_composite(b,(x-2,y))
        d=ImageDraw.Draw(o);d.ellipse([x+L-9,y+4,x+L+1,y+H],fill=(176,124,76,255),outline=(40,22,14,255));d.ellipse([x+L-7,y+H*.38,x+L-2,y+H*.72],outline=(112,70,40,255))
    d=ImageDraw.Draw(o)
    for X in(78,182,284):
        for c,W in(((38,22,14,255),9),((196,158,98,255),6)):d.line([(X+(180-X)*-.03,3),(X+(180-X)*-.13,108)],fill=c,width=W)
        for y in range(6,108,5):q=X-(180-X)*(.03+.1*y/108);d.line([(q-3,y+2),(q+2,y-1)],fill=(128,88,48,255),width=1)
    return o
def dawn():
    """hajnal a bánya fölött: a játék felhői és bányasziluettje, 340 x 340"""
    n=340;y,x=np.mgrid[0:n,0:n].astype(np.float32);st=[(0,(58,70,122)),(.34,(150,92,122)),(.56,(238,140,92)),(.74,(255,206,120)),(1,(255,232,168))];v=y/n+((x+y*2)%4-1.5)*.006
    a=np.dstack([np.interp(v,[s[0] for s in st],[s[1][i] for s in st]) for i in range(3)]);r=np.hypot(x-184,y-222);a+=np.clip(1-r/190,0,1)[...,None]**2*np.array([110,84,40]);a[r<25]=(255,246,206)
    o=Image.fromarray(np.clip(a,0,255).astype('uint8')).convert('RGBA');c=Image.open(AS+'scene/sky_clouds.webp').convert('RGBA')
    for b,X,Y,W,al in(((0,0,512,250),-40,16,300,.95),((512,0,1024,250),130,70,250,.9),((0,256,512,500),-70,120,240,.75)):
        q=np.asarray(c.crop(b).resize((W,W*(b[3]-b[1])//(b[2]-b[0])),Image.LANCZOS)).astype(np.float32);l=q[...,:3].mean(2,keepdims=True)/255;lo,hi=np.array([128,66,92]),np.array([255,206,150]);q=np.dstack([lo+(hi-lo)*np.clip(l*1.5-.45,0,1),q[...,3]*al]).astype('uint8');o.alpha_composite(Image.fromarray(q,'RGBA'),(max(X,0),Y)) if X>=0 else o.alpha_composite(Image.fromarray(q[:,-X:].copy(),'RGBA'),(0,Y))
    m=Image.open(AS+'scene/sky_mine.webp').convert('RGBA')
    for b,h,Y,col in(((1100,40,1500,512),240,140,(120,62,66)),((130,40,560,512),300,130,(42,24,32))):
        q=m.crop(b).resize((n,h),Image.LANCZOS);t=Image.new('RGBA',q.size,col+(255,));t.putalpha(q.getchannel('A').point(lambda v:min(255,v*3)));t=t.crop((0,0,n,min(h,n-Y)));o.alpha_composite(t,(0,Y))
    return o
def green():
    """Gro'Mor pikkelyei szonárképen: a nyak festménye zöld árnyalatban, kiemelt pikkelyszélekkel, 380 x 380"""
    g=Image.open(AS+'story/gm.webp').convert('RGBA');q=g.crop((760,90,960,290)).resize((380,380),Image.LANCZOS);a=np.asarray(q).astype(np.float32);al=a[...,3:]/255;l=(a[...,:3]*al).mean(2)
    l=cv2.createCLAHE(5,(5,5)).apply(np.clip(l*2,0,255).astype('uint8')).astype(np.float32);l=np.clip(l+1.6*(l-cv2.GaussianBlur(l,(0,0),5)),0,255)/255*al[...,0];l=np.floor(l*14)/14
    return Image.fromarray(np.clip(np.dstack([6+l*120,22+l*233,18+l*160]),0,255).astype('uint8')).convert('RGBA')
def eye():
    """a sárkányszem a főmenüből, a ráfestett fénypontok nélkül"""
    e=Image.open(AS+'menu/eye.webp').convert('RGBA');a=np.array(e);H=a.shape[0];c=136;a[30:c,130:222]=a[c+1:c+1+(c-30)][::-1][:,130:222];o=Image.fromarray(a);t=o.crop((222,60,262,130)).transpose(Image.FLIP_LEFT_RIGHT);o.paste(t,(90,60));return o
def arm(f):
    """a gyűjtőkar szára: két festett cső a fülke falából, 268 x 66"""
    q=f.crop((98,675,160,1210)).rotate(90,expand=True).convert('RGBA');a=np.array(q);Y,X=np.mgrid[0:a.shape[0],0:a.shape[1]];cl=((X<44)&(Y<62))|((X>234)&(X<284))|((X>476)&(X<533));a[...,3]=np.where((Y>10)&(Y<48)|cl&(Y>1)&(Y<60),255,0);p=small(Image.fromarray(a),268);o=Image.new('RGBA',(268,64),(0,0,0,0));o.alpha_composite(p,(0,33));o.alpha_composite(p,(0,0));return o
def kids(s):
    S=key(s,'m');B={'d0':(173,83,288,517),'d1':(621,83,401,509),'po':(1232,31,211,569),'n0':(196,650,230,564),'n1':(695,660,254,554),'n2':(1242,664,227,550)};o={}
    # szemek és száj a nyers kép képpontjaiban: [x, y, szél, mag, dőlés]
    L={'d0':[(360,206,25,17,-14),(394,219,20,14,-18)],'d1':[(817,207,25,17,-14),(855,212,19,14,-18)],'po':[(1322,142,24,20,12),(1359,130,20,17,14)],'n1':[(799,729,27,23,-10),(766,726,17,21,-6)],'n2':[(1318,732,27,23,-10),(1286,728,17,21,-6)],'n0':[(308,772,26,17,14),(275,780,17,14,12)]}
    M={'d0':(357,229,30,17,-24,1),'d1':(822,231,30,17,-24,1),'po':(1359,165,29,26,14,0),'n1':(768,759,25,27,10,0),'n2':(1286,761,25,27,10,0)}
    for n,(x,y,w,h) in B.items():
        f=lambda im:small(im.crop((x-6,y-6,x+w+6,y+h+6)),round((w+12)*KID));b=f(S);o[n]=b;e=S
        for q in L[n]:e=lid(e,*q[:2],q[2],q[3],-q[4],skin(S,*q[:4]))
        o[n+'b']=diff(b,f(e))
        if n in M:q=M[n];o[n+'s']=diff(b,f(mouth(S,q[0],q[1],q[2],q[3],q[4],skin(S,*q[:4]),q[5])))
    return o
def props(s):
    S=key(s,'g');o={}
    for n,(x,y,w,h),W in(('cr',(27,347,195,445),92),('ca',(265,445,394,262),236),('cc',(686,481,332,201),199),('wn',(1026,400,256,377),104),('bo',(1274,423,375,370),136)):q=np.array(S.crop((x-3,y-3,x+w+3,y+h+3)));c,l,st,_=cv2.connectedComponentsWithStats((q[...,3]>20).astype('uint8'));q[...,3][l!=1+int(np.argmax(st[1:,4]))]=0;o[n]=small(Image.fromarray(q),W)
    return o
def pack(o,W0,f):
    off={k:v[1:] for k,v in o.items() if isinstance(v,tuple)};o={k:(v[0] if isinstance(v,tuple) else v) for k,v in o.items()};x=y=h=0;pl=[];T={}
    for n in sorted(o,key=lambda n:-o[n].height):
        w,k=o[n].size
        if x+w>W0:x=0;y+=h+2;h=0
        pl.append((n,x,y));T[n]=[f,x,y,w,k]+[int(v) for v in off.get(n,())];x+=w+2;h=max(h,k)
    c=Image.new('RGBA',(W0,y+h),(0,0,0,0))
    for n,X,Y in pl:c.paste(o[n],(X,Y))
    return c,T
def save(im,n,q):im.save(OUT+n+'.webp',quality=q,method=6,alpha_quality=100);print(n,im.size,os.path.getsize(OUT+n+'.webp'))
if __name__=='__main__':
    P=sys.argv[1];I=lambda n:Image.open(os.path.join(P,n+'.png')).convert('RGB')
    kert,ful,szo=I('kert'),I('fulke'),I('szonar')
    half=lambda im:small(im,round(im.width*K))
    for n,im,q in(('pg',kert,74),('cv',I('barlang'),72),('mg',I('magma'),70)):save(half(im).convert('RGB'),n,q)
    # ablaknyílás és a szonár üvege: csak a kör belsejében átlátszó
    for n,im,c,q in(('cb',ful,(830,511,336),74),('sn',szo,(827,678,344),74)):
        y,x=np.mgrid[0:im.height,0:im.width];save(half(key(im,'m',np.hypot(x-c[0],y-c[1])<c[2])),n,q)
    o=kids(I('gyerek'));o.update(props(I('kellek')));o['ra'],o['ar'],o['da'],o['gs'],o['ey']=raft(kert),arm(ful),dawn(),green(),eye()
    fc={k:v for k,v in o.items() if isinstance(v,tuple)};c,T=pack({k:v for k,v in o.items() if k not in fc},1000,'kt');save(c,'kt',80)
    # a szem- és szájfoltok veszteségmentesen, a szélük alatti színnel együtt
    c,q=pack(fc,200,'fc');T.update(q);c.save(OUT+'fc.webp',lossless=True,exact=True,method=6);print('fc',c.size,os.path.getsize(OUT+'fc.webp'))
    p=os.path.join(HERE,'../data/scenes.js');s=open(p).read();s=re.sub(r' PT:\{.*?\},(?=\n CAB)',lambda _:' PT:{'+','.join(k+':'+json.dumps(v,separators=(',',':')).replace('"',"'") for k,v in T.items())+'},',s,flags=re.S);open(p,'w').write(s)
