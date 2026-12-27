"""Max és Lina képei az átvezetőkhöz (v7.85). Max a nyitófilm szerelője (assets/story/fa.webp); Lina ugyanabból a rajzkészletből készül, saját fejjel, hajjal és ruhával.
Futtatás: python3 tools/ep_crew.py [ellenőrző kép mappája]"""
import os,sys
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets/story/')
SS=4# rajz ennyiszeres méretben, aztán 2 képpontos rácsra kicsinyítve (a film rajzstílusa)
INK=(36,14,10)
def cr(P,closed=True,n=10):# sima görbe a pontokon át (Catmull–Rom)
    P=[tuple(p) for p in P];m=len(P);o=[]
    for i in range(m if closed else m-1):
        g=lambda j:P[j%m] if closed else P[min(max(j,0),m-1)]
        a,b,c,d=g(i-1),g(i),g(i+1),g(i+2)
        for k in range(n):
            t=k/n;o.append(tuple(.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t*t+(3*b[q]-a[q]-3*c[q]+d[q])*t**3) for q in(0,1)))
    return o if closed else o+[P[-1]]
class Pic:
    def __init__(s,w,h):s.w,s.h=w,h;s.im=Image.new('RGBA',(w*SS//2*1,h*SS//2*1),(0,0,0,0));s.k=SS/2
    def mask(s,P,smooth=True):
        m=Image.new('L',s.im.size,0);ImageDraw.Draw(m).polygon([(x*s.k,y*s.k) for x,y in(cr(P) if smooth else P)],fill=255);return m
    def fill(s,P,c,clip=None,out=0,smooth=True,a=255):
        m=P if isinstance(P,Image.Image) else s.mask(P,smooth)
        if out:s.im.paste(INK+(255,),(0,0),m.filter(ImageFilter.MaxFilter(int(out*s.k)*2+1)))
        if clip is not None:m=Image.fromarray(np.minimum(np.array(m),np.array(clip)))
        if a<255:m=m.point(lambda v:v*a//255)
        s.im.paste(c+(255,),(0,0),m);return m
    def line(s,P,c,w=2,clip=None,smooth=True,taper=0):
        m=Image.new('L',s.im.size,0);d=ImageDraw.Draw(m);q=cr(P,False) if smooth else P;n=len(q)
        for i,(x,y) in enumerate(q):
            r=w/2*s.k*(1-taper*abs(2*i/max(1,n-1)-1));d.ellipse([x*s.k-r,y*s.k-r,x*s.k+r,y*s.k+r],fill=255)
            if i:X,Y=q[i-1];d.line([X*s.k,Y*s.k,x*s.k,y*s.k],fill=255,width=max(1,round(2*r)))
        return s.fill(m,c,clip)
    def out(s,g=2):
        w,h=s.w//g,s.h//g;a=np.array(s.im).astype('float32');a[...,:3]*=a[...,3:]/255
        b=np.dstack([np.array(Image.fromarray(a[...,i]).resize((w,h),Image.BOX)) for i in range(4)]);al=np.maximum(b[...,3:],1e-3)/255
        r=np.dstack([np.clip(b[...,:3]/al,0,255),np.where(b[...,3]>118,255,0)]).astype('uint8');return Image.fromarray(r).resize((w*g,h*g),0)
SK=dict(b=(240,176,132),l=(250,200,158),s=(212,138,98),d=(176,98,66))
HR=dict(d=(58,26,18),m=(104,50,28),l=(148,80,40),h=(196,120,62))
def lina_head(mood=0,shut=0,say=0):
    """Lina feje a m3 kép helyén (226 x 336). mood: 0 figyel, 1 mosoly, 2 rémület/ámulat"""
    p=Pic(226,336)
    # lófarok
    tail=[(82,34),(68,30),(56,40),(50,58),(53,78),(62,94),(72,106),(77,98),(72,84),(70,68),(74,54),(84,48)]
    m=p.fill(tail,HR['m'],out=2);p.line([(60,42),(55,58),(58,76),(68,96)],HR['l'],5,m,taper=.6);p.line([(66,42),(62,58),(65,78),(73,100)],HR['d'],3.4,m,taper=.6);p.line([(57,46),(53,60),(55,72)],HR['h'],2,m,taper=.7)
    # nyak
    n=p.fill([(99,70),(127,82),(127,98),(120,116),(108,106),(98,92)],SK['s'],out=2);p.fill([(98,78),(127,86),(127,97),(112,95),(100,90)],SK['d'],n)
    # arc
    F=[(100,34),(120,22),(140,26),(145,42),(144.6,51),(147,60),(145,71),(140,81),(134,88.6),(127,88.6),(115,82),(105,72),(98,56)]
    f=p.fill(F,SK['b'],out=2)
    p.fill([(98,58),(104,70),(114,79),(127,84),(136,84),(133,92),(112,90),(96,74)],SK['s'],f);p.fill([(120,58),(131,56),(133,66),(124,70),(116,66)],SK['l'],f);p.fill([(112,66),(122,64),(125,70),(117,73)],(236,150,114),f,a=90);p.line([(112,70),(118,78),(126,82)],SK['s'],2,f,taper=.6)
    p.fill([(143,58),(148,60),(147,70),(142,72)],SK['s'],f,a=150)
    # szemek
    H=1.5 if mood==2 else 0
    for x,w,s in((116,7.2,1),(138.5,5.2,0)):
        if shut:
            y=54-(0 if s else 1.6);p.line([(x-w-.6,y-.6),(x-w*.4,y+1.8),(x+w*.4,y+1.6),(x+w+.4,y-1)],INK,2.4,f,taper=.3);p.line([(x-w*.7,y-4.4),(x,y-5.6),(x+w*.8,y-4.4)],SK['s'],1.8,f,taper=.4);b=42-(0 if s else 1.6);p.line([(x-w-1,b+2.6),(x-1,b-1.6),(x+w,b-.2)] if s else [(x-w,b+.4),(x,b-1.4),(x+w,b+1.6)],HR['d'],2.7,taper=.45);continue
        y=52-(0 if s else 1.6);e=p.fill([(x-w,y+1),(x-w*.5,y-4.6-H),(x+w*.45,y-4.8-H),(x+w,y-.4),(x+w*.6,y+4.2),(x-w*.5,y+4.4)],(250,244,232))
        ix=x+w*(.24 if s else .12);p.fill([(ix-3.6,y),(ix-1.6,y-5.6-H),(ix+1.8,y-5.6-H),(ix+3.7,y),(ix+1.7,y+4.4),(ix-1.7,y+4.4)],(70,92,62),e);p.fill([(ix-1.9,y),(ix,y-3.2),(ix+1.9,y),(ix,y+2.8)],(20,16,16),e);p.fill([(ix+.3,y-4.4),(ix+2.7,y-4.4),(ix+2.7,y-1.8),(ix+.3,y-1.8)],(255,255,255),None,smooth=False)
        p.line([(x-w-2.6,y-1.4),(x-w*.6,y-4.9-H),(x+w*.3,y-5.8-H),(x+w+.4,y-1.6)] if s else [(x-w,y-1),(x-w*.4,y-5-H),(x+w*.5,y-5.6-H),(x+w+1,y-2.4)],INK,2.5,taper=.35)
        if s:p.line([(x-w-3.6,y-3.2),(x-w-.4,y-1.4)],INK,2)
        p.line([(x-w*.6,y+5),(x+w*.5,y+5)],SK['d'],1.4)
        b=41-H*2-(0 if s else 1.6);p.line([(x-w-1,b+2.6),(x-1,b-1.6),(x+w,b-.2)] if s else [(x-w,b+.4),(x,b-1.4),(x+w,b+1.6)],HR['d'],2.7,taper=.45)
    # orr, száj
    p.line([(134,56),(138,62),(139.5,65)],SK['s'],1.8);p.line([(139.5,64.5),(137,67.4),(133,66.8)],SK['d'],2)
    if say:p.fill([(126,75.6),(132,74),(139,74.6),(136,79),(130,80)],(120,40,34),f,out=.8);p.line([(128.6,75.8),(136.6,75.4)],(250,240,228),1.6,f)
    elif mood==2:
        p.fill([(127,75),(133,72.4),(139,74),(138,79),(132,81.4),(127.6,79)],(110,34,30),f,out=1);p.fill([(129,75.4),(133,73.8),(137.6,74.8),(133,76)],(250,240,228),f)
    else:
        u=3 if mood else .6;p.line([(123.6,75.4-u),(129,76),(135,75.6),(141,73.4-u*.5)],(134,52,42),2.2,f,taper=.3);p.line([(128.6,78.8),(133,79.6),(137,78.4)],(208,104,84),2.4,f,taper=.4)
        if mood:p.line([(121.8,71.4),(122.4,74)],SK['d'],1.6,f)
    # haj: korona, oldalra fésült frufru, szabad tincs
    top=[(76,48),(76,30),(85,15),(101,6),(120,4),(136,9),(146,20),(148,34),(146,42),(142,33),(133,25),(124,33),(112,38),(105,46),(102,58),(102,70),(97,78),(90,72),(82,62)]
    h=p.fill(top,HR['m'],out=2)
    for a,c,w in(([(80,50),(82,30),(96,14),(118,9)],HR['l'],6),([(86,58),(90,36),(104,20),(128,14)],HR['d'],3),([(92,66),(96,44),(108,28),(133,20)],HR['l'],5),([(98,72),(100,50),(110,34),(130,25)],HR['d'],2.6),([(84,40),(92,22),(108,12)],HR['h'],2.6),([(96,54),(102,36),(116,25),(132,20)],HR['h'],2.2),([(130,12),(141,20),(145,34)],HR['d'],2.6),([(136,13),(144,22)],HR['l'],2.4)):p.line(a,c,w,h,taper=.55)
    p.fill([(98,62),(103,66),(105,76),(103,88),(100,92),(100,80),(97,72)],HR['m'],out=1.6);p.line([(100,68),(102.4,78),(101.6,88)],HR['l'],1.8,taper=.5)
    e=p.fill([(88,62),(94,61),(98,67),(97,75),(93,79),(88,73)],SK['b'],out=1.6);p.line([(91,66),(94.6,69),(92.6,74)],SK['d'],1.8);
    p.line([(75,36),(79,43),(80,51)],(46,112,112),5.4);p.line([(75.6,37),(78.4,43)],(98,168,160),1.8)
    return p.out()
def ramp(a,sel,C):# egy anyag átszínezése a világossága szerint
    L=a[...,:3].astype('float32')@np.array([.3,.59,.11],'float32');xs=[c[0] for c in C]
    for i in range(3):a[...,i]=np.where(sel,np.interp(L,xs,[c[1][i] for c in C]),a[...,i])
SHIRT=[(20,(44,32,26)),(60,(116,96,78)),(100,(186,166,136)),(130,(216,198,164)),(170,(240,228,198))]
OVER=[(16,(20,22,28)),(40,(56,64,74)),(70,(108,120,128)),(100,(150,160,160)),(140,(196,200,190))]
def dress(im,over=True):# Lina: nyers vászoning, világos kékesszürke overall
    a=np.array(im);r,g,b=[a[...,i].astype(int) for i in range(3)];on=a[...,3]>0
    ov=on&(b>=r+3)&(b>=g-6);yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]];sh=on&~ov&~((yy>205)|((yy>175)&(xx>172)&(yy>188-0*xx)))&(g>=b+10)&(r-g<34)&(r-g>=0)&(r>58)&(r<185)&(g-b<75)
    ramp(a,ov,OVER);ramp(a,sh,SHIRT);return Image.fromarray(a)
def paste(d,s,x=0,y=0):t=Image.new('RGBA',d.size,(0,0,0,0));t.paste(s,(x,y));return Image.alpha_composite(d,t)
def small(im,w,h):# kicsinyítés éles széllel, sötét körvonallal
    a=np.array(im).astype('float32');a[...,:3]*=a[...,3:]/255;b=np.dstack([np.array(Image.fromarray(a[...,i]).resize((w,h),Image.BOX)) for i in range(4)]);al=np.maximum(b[...,3:],1e-3)/255
    return Image.fromarray(np.dstack([np.clip(b[...,:3]/al,0,255),np.where(b[...,3]>118,255,0)]).astype('uint8'))
def rim(im):# ahol a rajz széléről hiányzik a sötét körvonal, pótolja
    a=np.array(im);on=a[...,3]>0;q=np.pad(on,2);e=on&~(q[4:,2:-2]&q[:-4,2:-2]&q[2:-2,4:]&q[2:-2,:-4]);e[-2:]=False;l=a[...,:3].astype(int).sum(2)>230;a[e&l,:3]=INK;return Image.fromarray(a)
def clean(im):# az alapkép háttérmaradványai: a kar mögött, a térd mellett, a láda
    a=np.array(im);r,g,b=[a[...,i].astype(int) for i in range(3)];yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]];tan=(r>b+14)&(r>70)
    a[tan&(((xx>=139)&(xx<=151)&(yy>=163)&(yy<=186))|((xx>=181)&(yy>=174)&(yy<=204))),3]=0;k=Image.new('L',im.size,0);d=ImageDraw.Draw(k)
    for P in([(0,202),(39,204),(45,219),(66,231),(86,236),(91,250),(91,336),(0,336)],[(133,238),(147,238),(150,233),(161,233),(162,336),(133,336)]):d.polygon(P,fill=255)
    a[np.array(k)>0,3]=0;return rim(Image.fromarray(a))
def max_face(m,shut=0,say=0):
    p=Pic(226,336);sk=(242,178,134)
    if shut:
        for x,y,w in((117,54,8.6),(140,48.6,5.4)):p.fill([(x-w,y-5),(x+w,y-6),(x+w,y+4.6),(x-w,y+5)],sk,smooth=False);p.line([(x-w,y),(x-w*.3,y+2.4),(x+w*.5,y+2),(x+w,y-.6)],INK,2.6);p.line([(x-w*.6,y-4),(x+w*.6,y-4.4)],SK['s'],1.6)
    if say:p.fill([(124,72),(144,70),(144,81),(126,82)],sk,smooth=False);p.fill([(126,75),(134,73.6),(143,73),(140,79),(132,80.4)],(112,38,32),out=.9);p.line([(129,75.4),(140,74.4)],(250,240,228),1.7)
    return paste(m,p.out())
def diff(a,b,g=2):# csak a megváltozott rész, a helyével
    x,y=np.array(a).astype(int),np.array(b).astype(int);d=np.abs(x-y).sum(2)>0;Y,X=np.where(d);x0,y0,x1,y1=max(0,X.min()-g),max(0,Y.min()-g),X.max()+1+g,Y.max()+1+g;return b.crop((x0,y0,x1,y1)),x0,y0
def lina(mood,m3,shut=0,say=0):# ülő Lina, derékig használjuk; a válla keskenyebb Maxénál
    b=np.array(m3);yy,xx=np.mgrid[0:336,0:226];keep=(yy>=93)|((xx<104)&(yy>=84));skin=(b[...,0].astype(int)-b[...,2]>60)&(b[...,0]>150)&(yy<125);b[...,3]=np.where(keep&~skin,b[...,3],0)
    t=small(dress(Image.fromarray(b)),204,336);o=paste(Image.new('RGBA',m3.size,(0,0,0,0)),lina_head(mood,shut,say));return paste(o,t,12,0)
JEAN=dict(b=(62,92,120),l=(92,126,152),d=(38,58,84));TAN=dict(b=(150,136,92),l=(182,168,120),d=(104,92,60));CRM=dict(b=(210,192,158),l=(236,222,192),d=(154,134,104));GRY=dict(b=(120,134,142),l=(160,174,178),d=(78,90,100));BOOT=dict(b=(92,56,34),l=(132,86,52),d=(54,30,20))
def kid_head(p,who,mood=0,shut=0,say=0):
    """gyerekfej közvetlenül a gyerek képére: kerek arc, nagy szem, pisze orr; who 0 Max, 1 Lina; mood 0 vidám, 1 ámul"""
    if who:
        m=p.fill([(20,24),(11,23),(5,31),(4,42),(8,52),(15,59),(17,51),(16,42),(18,35),(25,32)],HR['m'],out=1.6);p.line([(12,28),(8,38),(11,50)],HR['l'],3,m,taper=.5);p.line([(16,29),(13,40),(15,52)],HR['d'],1.8,m,taper=.5)
    e=p.fill([(24,38),(20,39),(19,45),(22,50),(27,49)],SK['b'],out=1.4);p.line([(23.6,42),(22,45),(24,47)],SK['d'],1.2,e)
    f=p.fill([(26,27),(37,14),(54,12),(67,22),(70.4,35),(71,44),(66.6,53.6),(57,59.6),(46,60.6),(34,57),(26.4,47)],SK['b'],out=1.6)
    p.fill([(26,44),(33,53),(46,57.6),(58,57),(66,52),(60,61),(44,63),(30,58)],SK['s'],f,a=170);p.fill([(46,20),(62,22),(66,34),(54,30)],SK['l'],f,a=120)
    for x,y in((38,49.4),(67,48.4)):p.fill([(x-5,y),(x,y-3),(x+5,y),(x,y+3)],(240,128,104),f,a=110)
    for x,y,w in((45,40.6,4.6),(62.6,39.8,3.9)):
        if shut:p.line([(x-w,y+.6),(x,y+3.2),(x+w,y+.4)],INK,1.9,f,taper=.3)
        else:
            H=6.6 if mood else 5.9;e=p.fill([(x-w,y),(x-w*.6,y-H*.86),(x+w*.5,y-H*.9),(x+w,y-.6),(x+w*.6,y+H*.82),(x-w*.6,y+H*.82)],(252,248,240),out=.7);ix=x+.9;c=(70,112,74) if who else (104,66,38);p.fill([(ix-3,y+.4),(ix-1.8,y-4.4),(ix+1.8,y-4.4),(ix+3,y+.4),(ix+1.8,y+4.8),(ix-1.8,y+4.8)],c,e);p.fill([(ix-1.7,y+.4),(ix,y-3),(ix+1.7,y+.4),(ix,y+3.4)],(22,16,16),e);p.fill([(ix+.2,y-3.8),(ix+2.4,y-3.8),(ix+2.4,y-1.4),(ix+.2,y-1.4)],(255,255,255),e,smooth=False)
            p.line([(x-w-.5,y-H*.42),(x-w*.4,y-H*.98),(x+w*.5,y-H),(x+w+.4,y-H*.4)],INK,1.7,taper=.3)
        b=y-9.4-mood*1.6;p.line([(x-w*.9,b+1),(x,b-.8),(x+w*.9,b+.4)],HR['d'] if who else (44,34,30),1.9,f,taper=.4)
    p.line([(55.6,46),(57.6,47.6),(55.4,48.8)],SK['d'],1.4,f)
    if who:
        for x,y in((49,47.6),(51.6,49.4),(61,48.8),(63.6,47)):p.line([(x,y),(x,y)],SK['d'],1.1,f)
    if mood:p.fill([(52,51.6),(56,50.6),(60,51.4),(59.4,56),(55.4,57.4),(52.4,55.6)],(122,40,36),f,out=.7);p.line([(53.6,55.6),(58,55.4)],(226,112,100),1.6,f)
    elif say:p.fill([(49,51.8),(56,52.6),(63,51),(60,56.4),(54,57.4)],(122,40,36),f,out=.7);p.line([(51,52.6),(61,52)],(252,246,236),1.5,f)
    else:p.line([(48,51.4),(52,54.2),(57.4,54.6),(63.4,51)],(140,56,44),1.6,f,taper=.3);p.line([(47.4,50.4),(48.2,52)],SK['d'],1.1,f)
    if who:# frufru, copf gumival
        h=p.fill([(21,40),(19,26),(26,13),(40,5.6),(56,6),(68,14),(72,27),(70.6,33),(66,25),(60,29.4),(55,23.6),(47,30),(42,25.6),(34,32),(31,42),(27,48),(23,46)],HR['m'],out=1.6)
        for P,c,w in(([(24,34),(26,20),(40,10),(56,9)],HR['l'],3.4),([(29,40),(30,28),(42,17),(58,14)],HR['d'],1.6),([(28,24),(38,13),(50,10)],HR['h'],1.6),([(44,26),(50,17),(60,14)],HR['l'],2),([(58,27),(61,20),(66,20)],HR['d'],1.4)):p.line(P,c,w,h,taper=.5)
        p.line([(19,24),(20.6,29),(20,34)],(46,112,112),4);p.line([(19.4,25),(20.4,29)],(98,168,160),1.4)
    else:# kócos, sötét haj
        C=dict(b=(58,50,48),l=(92,82,78),d=(34,28,28));h=p.fill([(23,42),(18,30),(22,18),(20,11),(29,12),(35,4),(41,8),(50,2),(54,7),(63,5),(64,11),(71,16),(72,28),(69,31),(65,24),(59,27),(54,21),(46,27),(41,22),(34,29),(30,38),(28,43)],C['b'],out=1.6)
        for P,c,w in(([(23,30),(27,18),(38,11),(52,9)],C['l'],3),([(29,34),(32,24),(42,17),(56,16)],C['d'],1.6),([(56,12),(64,15),(68,24)],C['l'],2),([(40,22),(46,17)],C['d'],1.4)):p.line(P,c,w,h,taper=.5)
def kid(who,pose,d=0,mood=0,shut=0,say=0):
    """gyerek, talpa (50,134); who 0 Max, 1 Lina; pose 0 ásóval, 1 jegyzetfüzettel, 2 evezővel áll"""
    p=Pic(110,140);T,S=(JEAN,TAN) if not who else (GRY,CRM)
    for x in(40,56):
        l=p.fill([(x-6,92),(x+7,92),(x+6.4,112),(x-5.4,112)],T['b'],out=1.6);p.line([(x-2,94),(x-2.4,110)],T['l'],2.4,l);p.fill([(x-4,112),(x+5,112),(x+4.4,123),(x-3.4,123)],SK['b'],out=1.6);p.fill([(x-5,122),(x+5,122),(x+11,128),(x+11,133),(x-5,133)],BOOT['b'],out=1.6);p.line([(x+1,126),(x+8,129)],BOOT['l'],1.8)
    b=p.fill([(37,61),(60,61),(64,78),(64,96),(35,96),(34,78)],S['b'],out=1.8);p.fill([(37,72),(61,72),(64,97),(35,97)],T['b'],b);p.line([(38,60),(40,74)],T['b'],4,b);p.line([(60,60),(58,74)],T['b'],4,b);p.line([(39,74),(60,74)],T['l'],1.8,b);p.fill([(44,79),(55,79),(54,88),(45,88)],T['d'],b);p.fill([(45,80.4),(54,80.4),(53,86.6),(46,86.6)],T['b'],b)
    def arm(P,Q):p.line(P,INK,9.6);p.line(P,S['b'],6.4);p.line([(x-1,y-1) for x,y in P],S['l'],2);p.line(Q,INK,7);p.line(Q,SK['b'],4.2);p.line([(x+.4,y+1.6) for x,y in Q],SK['s'],1.4)
    def fist(x,y,a):# markoló kézfej: kézhát, négy ujj a nyélen, hüvelykujj; a: a nyél iránya
        c,q=np.cos(a),np.sin(a);R=lambda u,v:(x+u*c-v*q,y+u*q+v*c);H=[R(-5,-4),R(5,-4),R(5.4,2.6),R(0,4.4),R(-5.4,2.6)];p.fill(H,SK['b'],out=1.2)
        for k in(-2.6,0,2.6):p.line([R(k,-3.4),R(k,1.6)],SK['d'],.9)
        p.line([R(-4.4,2.4),R(1.6,3)],SK['l'],1.6)
    if pose==0:# ásó; d: ennyivel emeli
        dy=-d;L=lambda *P:[(x,y+dy) for x,y in P];p.line(L((84,50),(74,118)),INK,5.6);p.line(L((84,50),(74,118)),(146,98,54),3);p.line(L((78,48),(91,50)),INK,6.4);p.line(L((78,48),(91,50)),(146,98,54),3.4);p.fill(L((67,111),(81,113),(80,127),(72,137),(65,125)),(136,142,146),out=1.6);p.line(L((71,115),(70,127)),(204,208,206),2);p.line(L((77,115),(76,126)),(92,98,104),1.6)
        if d>8:p.fill(L((64,110),(70,103),(79,105),(83,113),(74,115)),(224,178,102),out=1.4);p.line(L((69,107),(76,107)),(250,226,164),2)
        A,Bb=(82,64+dy),(77,95+dy);arm([(62,64),(68,74+dy*.4)],[(68,74+dy*.4),A]);fist(*A,1.72);arm([(37,64),(40,80+dy*.3)],[(40,80+dy*.3),(56,91+dy*.6),Bb]);fist(*Bb,1.72)
    elif pose==1:# jegyzetfüzet: a bal kéz alulról tartja, a jobb ír
        arm([(37,64),(38,80)],[(38,80),(50,86)]);p.fill([(54,68),(78,72),(74,92),(51,88)],(116,58,40),out=1.6,smooth=False);p.fill([(56,66),(77,69.6),(73.6,88),(53,84.6)],(240,230,204),smooth=False)
        for k in range(4):p.line([(58-k*.6,70+k*3.6),((73 if k<2 or d else 66)-k*.6,72.4+k*3.6)],(150,136,116),1)
        for k in range(4):p.line([(50+k*3.4,90+k*.6),(52+k*3.4,84.6+k*.6)],INK,4);p.line([(50+k*3.4,90+k*.6),(52+k*3.4,84.6+k*.6)],SK['b'],2.6)
        hx,hy=66+d,80-d*.3;arm([(63,64),(75,74)],[(75,74),(hx+5,hy-1)]);p.fill([(hx-2,hy-4),(hx+5,hy-5),(hx+7,hy+1),(hx+2,hy+4),(hx-3,hy+1)],SK['b'],out=1.2);p.line([(hx-8,hy+7),(hx+8,hy-14)],INK,3.8);p.line([(hx-7,hy+5.6),(hx+8,hy-14)],(236,182,66),2.2);p.fill([(hx+1,hy-5),(hx+6,hy-3),(hx+5,hy),(hx,hy-1.4)],SK['b'],out=.8);p.line([(hx-1,hy-1),(hx+4,hy-2)],SK['d'],.9);p.line([(hx,hy+1.4),(hx+4,hy+.8)],SK['d'],.9)
    else:# csáklya; d: ennyit dől
        X=lambda y:78+d*(80-y)/50-(y-80)*.15;p.line([(X(26),26),(X(137),137)],INK,5.6);p.line([(X(26),26),(X(137),137)],(146,98,54),3);p.line([(X(28)-.8,28),(X(135)-.8,135)],(186,134,82),1);w=1.72-d*.02
        arm([(62,64),(70,71)],[(70,71),(X(60),60)]);fist(X(60),60,w);arm([(37,64),(43,80)],[(43,80),(58,88),(X(90),90)]);fist(X(90),90,w)
    p.line([(48,54),(48,63)],SK['s'],9);kid_head(p,who,mood,shut,say);return p.out(1)
STL=dict(k=(20,17,17),d=(34,30,30),b=(54,49,47),l=(84,76,70),h=(128,116,102));COP=dict(d=(78,36,20),b=(150,78,40),l=(204,122,64),h=(246,186,112));BRS=dict(d=(92,64,26),b=(164,120,50),l=(220,178,86),h=(255,232,150))
def bolt(p,x,y,r,C):p.line([(x,y),(x,y)],STL['k'],r*2+3);p.line([(x,y),(x,y)],C['b'],r*2);p.line([(x-r*.3,y-r*.3),(x-r*.3,y-r*.3)],C['h'],r*.8)
def ring(p,x,y,R,w,C,n=0):
    d=ImageDraw.Draw(p.im);k=p.k;E=lambda r,c:d.ellipse([(x-r)*k,(y-r)*k,(x+r)*k,(y+r)*k],fill=c+(255,))
    E(R+3,STL['k']);E(R,C['d']);E(R-w*.12,C['b']);d.arc([(x-R+w*.35)*k,(y-R+w*.35)*k,(x+R-w*.35)*k,(y+R-w*.35)*k],185,330,fill=C['l']+(255,),width=int(w*.36*k));d.arc([(x-R+w*.42)*k,(y-R+w*.42)*k,(x+R-w*.42)*k,(y+R-w*.42)*k],205,265,fill=C['h']+(255,),width=int(w*.14*k));E(R-w,STL['k'])
    for i in range(n):a=(i+.5)/n*6.28318;bolt(p,x+np.cos(a)*(R-w*.5),y+np.sin(a)*(R-w*.5),w*.13,BRS)
def pipe(p,P,w,C):
    p.line(P,STL['k'],w+5,smooth=False);p.line(P,C['d'],w,smooth=False);dx,dy=P[-1][0]-P[0][0],P[-1][1]-P[0][1];v=abs(dy)>abs(dx);o=lambda q:[(x-(q if v else 0),y-(0 if v else q)) for x,y in P]
    p.line(o(w*.08),C['b'],w*.66,smooth=False);p.line(o(w*.2),C['l'],w*.26,smooth=False);p.line(o(w*.26),C['h'],w*.08,smooth=False)
def rect(p,x0,y0,x1,y1,c,out=0):return p.fill([(x0,y0),(x1,y0),(x1,y1),(x0,y1)],c,out=out,smooth=False)
def gauge(p,x,y,r,n=9,red=.7):
    ring(p,x,y,r,r*.2,BRS);d=ImageDraw.Draw(p.im);k=p.k;q=r*.8;d.ellipse([(x-q)*k,(y-q)*k,(x+q)*k,(y+q)*k],fill=(232,220,188,255))
    d.arc([(x-q*.8)*k,(y-q*.8)*k,(x+q*.8)*k,(y+q*.8)*k],150+240*red,390,fill=(186,48,32,255),width=int(q*.16*k))
    for i in range(n+1):a=np.radians(150+240*i/n);p.line([(x+np.cos(a)*q*.72,y+np.sin(a)*q*.72),(x+np.cos(a)*q*.88,y+np.sin(a)*q*.88)],(46,34,26),1.8,smooth=False)
def grime(im,s,a=.1):# foltos kopás, lefelé sötétedő fém
    A=np.array(im).astype('float32');h,w=A.shape[:2];r=np.random.RandomState(s);n=sum(np.array(Image.fromarray((r.rand(h//q+2,w//q+2)*255).astype('uint8')).resize((w,h),Image.BICUBIC)).astype('float32')*g for q,g in((90,.4),(24,.35),(6,.25)))/255
    n=np.round(n*9)/9;A[...,:3]*=(1-a+2*a*n)[...,None];return Image.fromarray(np.clip(A,0,255).astype('uint8'))
def cabin():
    """a fülke fala, közepén kerek ablak (500,300), a lyuk átlátszó; 1000 x 860"""
    W0,H0=1000,860;p=Pic(W0,H0);rect(p,-5,-5,W0+5,H0+5,STL['d'])
    for i,x in enumerate((0,172,336,664,828)):
        x1=(172,336,664,828,1000)[i];rect(p,x+6,20,x1-6,H0,STL['b']);rect(p,x+6,20,x1-6,28,STL['l']);rect(p,x+6,20,x+11,H0,(66,60,57));rect(p,x1-12,20,x1-6,H0,(42,38,37))
        for y in range(48,H0,56):bolt(p,x+20,y,3.2,STL);bolt(p,x1-20,y,3.2,STL)
    for y in(150,):# gerenda
        rect(p,0,y-16,W0,y+16,STL['b'],2);rect(p,0,y-16,W0,y-11,STL['h']);rect(p,0,y+9,W0,y+16,STL['d'])
        for x in range(26,W0,52):bolt(p,x,y,4.2,BRS)
    for x in(172,828):# borda
        rect(p,x-20,0,x+20,H0,STL['b'],2);rect(p,x-20,0,x-13,H0,STL['h']);rect(p,x+10,0,x+20,H0,STL['d'])
        for y in range(30,H0,48):bolt(p,x,y,4.6,BRS)
    pipe(p,[(0,58),(1000,58)],24,COP);pipe(p,[(0,96),(1000,96)],14,BRS)
    for x in(70,304,700,930):rect(p,x-12,40,x+12,76,COP['b'],2);rect(p,x-12,44,x+12,50,COP['h']);rect(p,x-8,86,x+8,106,BRS['b'],2)
    for x,w,C in((108,20,COP),(66,12,STL),(892,20,COP),(936,12,STL)):
        pipe(p,[(x,150),(x,H0)],w,C)
        for y in(300,520):rect(p,x-w*.8,y-10,x+w*.8,y+10,C['b'],2);rect(p,x-w*.8,y-8,x+w*.8,y-3,C['h'])
    for x in(262,738):gauge(p,x,228,38,red=.72 if x<500 else .6)
    for s in(-1,1):# reteszek az ablak mellett
        X=500+s*172;rect(p,X-14,278,X+14,322,COP['b'],2);rect(p,X-14,280,X+14,286,COP['h']);bolt(p,X,302,5,BRS)
    ring(p,500,300,152,36,COP,16)
    rect(p,470,166,530,176,STL['b'],2);im=grime(p.out(),3)
    a=np.array(im);yy,xx=np.mgrid[0:H0,0:W0];a[(xx-500)**2+(yy-300)**2<114**2]=0
    g=np.clip(1-((yy-330)/760)**2-((xx-500)/900)**2,.25,1);a[...,:3]=(a[...,:3]*g[...,None]).astype('uint8');return Image.fromarray(a)
def console():
    """műszerpult az előtérben, 1000 x 330; a képernyő (400..600, 62..182) üres"""
    p=Pic(1000,330);rect(p,-4,26,1004,340,STL['d']);rect(p,-4,26,1004,250,STL['b']);rect(p,-4,14,1004,30,COP['b'],2);rect(p,-4,15,1004,20,COP['h']);rect(p,-4,25,1004,30,COP['d']);rect(p,-4,244,1004,256,BRS['b'],2);rect(p,-4,245,1004,249,BRS['h'])
    for x in range(18,1000,54):bolt(p,x,38,2.8,BRS);bolt(p,x,236,2.8,BRS)
    rect(p,388,50,612,194,COP['b'],3);rect(p,388,50,612,55,COP['h']);rect(p,398,60,602,184,(10,14,12))
    for x,r in((316,44),(684,44),(226,34),(774,34),(120,44),(880,44)):gauge(p,x,106,r,red=.7)
    for i,x in enumerate((286,316,346,654,684,714)):# lámpák
        bolt(p,x,180,6,dict(b=((70,150,70),(206,150,50),(170,44,34))[i%3],h=((190,240,170),(255,230,150),(250,150,120))[i%3]))
    for x in(206,232,258,742,768,794,96,122,148,852,878,904):# kapcsolók
        rect(p,x-8,178,x+8,206,STL['d'],2);p.line([(x,194),(x+(3 if x%4 else -4),172)],STL['k'],7);p.line([(x,194),(x+(3 if x%4 else -4),172)],(190,184,170),3.6);bolt(p,x+(3 if x%4 else -4),172,4,STL if x%4 else COP)
    rect(p,440,206,560,226,STL['d'],2)
    for x in range(446,558,14):p.fill([(x,207),(x+7,207),(x+1,225),(x-6,225)],(222,170,40),smooth=False)
    rect(p,-4,256,1004,340,(30,27,27))
    for x in range(20,1000,80):rect(p,x,272,x+62,334,(44,40,39),2);rect(p,x,272,x+62,276,(72,66,60))
    return grime(p.out(),7)
def seat():
    p=Pic(190,300);m=p.fill([(26,24),(60,6),(130,6),(164,24),(172,80),(170,300),(20,300),(18,80)],(70,40,28),out=3);p.fill([(38,34),(66,20),(124,20),(152,34),(158,84),(156,300),(34,300),(32,84)],(98,58,38),m)
    for x in(64,95,126):p.line([(x,24),(x,300)],(58,32,22),3,m)
    p.line([(40,44),(66,28),(120,26)],(146,92,58),3,m)
    for x,y in((64,70),(95,70),(126,70),(64,130),(95,130),(126,130)):bolt(p,x,y,3.4,BRS)
    return grime(p.out(),5)
def crystal():
    """Gro'Mor hővezető kristálya: sötét fém, arany és kék élekkel, 120 x 150"""
    p=Pic(120,150);A=[(60,6),(84,34),(92,92),(66,144),(36,126),(26,64)];m=p.fill(A,(30,32,42),out=2.4,smooth=False)
    for P,c in(([(60,6),(84,34),(62,52)],(150,170,196)),([(60,6),(62,52),(26,64)],(78,86,108)),([(84,34),(92,92),(66,84),(62,52)],(54,60,80)),([(26,64),(62,52),(66,84),(40,96)],(108,122,150)),([(40,96),(66,84),(66,144),(36,126)],(44,46,62)),([(66,84),(92,92),(66,144)],(92,70,52)),([(26,64),(40,96),(36,126)],(168,112,50))):p.fill(P,c,m,smooth=False)
    for P,c,w in(([(60,6),(62,52),(66,84),(66,144)],(255,226,150),2),([(62,52),(26,64)],(150,206,255),1.8),([(62,52),(84,34)],(214,236,255),1.8),([(66,84),(40,96),(36,126)],(255,170,70),2),([(66,84),(92,92)],(255,190,96),1.8)):p.line(P,c,w,m,smooth=False)
    return p.out()
def claw():
    """gyűjtőkar vége, jobbra néz, 260 x 130"""
    p=Pic(260,130);pipe(p,[(0,64),(110,64)],34,STL);pipe(p,[(0,64),(70,64)],22,COP);rect(p,64,40,90,88,BRS['b'],2);rect(p,64,42,90,49,BRS['h'])
    for s in(-1,1):
        q=lambda x,y:(x,64+s*y);m=p.fill([q(118,6),q(146,34),q(196,46),q(236,26),q(244,10),q(228,14),q(194,30),q(158,20),q(134,2)],STL['l'],out=2.4);p.line([q(140,24),q(190,40),q(230,22)],STL['h'],3,m);p.fill([q(226,28),q(244,10),q(232,12),q(218,22)],COP['l'],m)
    ring(p,120,64,24,9,COP,6);bolt(p,120,64,7,BRS);return p.out()
def wrench():
    p=Pic(120,40);m=p.fill([(26,15),(94,15),(94,25),(26,25)],(150,150,146),out=2.2,smooth=False);p.fill([(4,8),(18,4),(30,12),(30,28),(18,36),(4,32),(14,26),(14,14)],(150,150,146),out=2.2,smooth=False);p.fill([(116,8),(102,4),(90,12),(90,28),(102,36),(116,32),(106,26),(106,14)],(150,150,146),out=2.2,smooth=False);rect(p,26,16,94,19,(220,218,206));rect(p,10,7,20,10,(220,218,206));return p.out()
def book():
    """a rongyos Verne-könyv csukva, 110 x 84"""
    p=Pic(110,84);p.fill([(8,20),(92,6),(104,62),(22,78)],(230,214,176),out=2.4,smooth=False);m=p.fill([(6,14),(90,2),(100,54),(18,68)],(112,54,34),out=2.4,smooth=False);p.fill([(6,14),(18,12),(29,66),(18,68)],(78,34,22),m,smooth=False);p.line([(26,16),(84,8),(92,50),(36,59),(26,16)],BRS['b'],1.8,m,smooth=False);p.line([(48,34),(60,20),(70,32),(74,42),(52,45),(48,34)],BRS['l'],2,m,smooth=False);p.line([(60,20),(62,43)],(214,96,40),2.6,m,smooth=False);return p.out()
def raft():
    p=Pic(230,90)
    for k in range(4):
        y=34+k*11;x=6+k*6;m=p.fill([(x,y),(x+196,y-2),(x+198,y+10),(x,y+13)],(112,74,42),out=2.2,smooth=False);p.line([(x+4,y+3.4),(x+192,y+1.4)],(164,116,70),2.6,m,smooth=False);p.line([(x+10,y+9.4),(x+190,y+7.4)],(76,46,26),2,m,smooth=False);bolt(p,x+197,y+4,4.6,dict(b=(176,130,82),h=(214,170,112)))
    for x in(44,112,176):p.line([(x,32),(x+20,80)],(60,40,24),6.4,smooth=False);p.line([(x,32),(x+20,80)],(206,180,124),3.6,smooth=False)
    return p.out()
def figure():
    """a befektető árnyalakja hátulról, derékig, 240 x 330"""
    p=Pic(240,330);m=p.fill([(20,330),(22,190),(40,142),(88,122),(98,104),(142,104),(152,122),(200,142),(218,190),(220,330)],(12,11,13),out=2);p.fill([(84,60),(88,26),(120,10),(152,26),(156,60),(148,96),(120,112),(92,96)],(15,13,14),out=2);p.line([(196,144),(212,192),(214,326)],(118,82,48),2.6,m,taper=.3);p.line([(152,28),(155,60),(147,92)],(118,82,48),2.4,taper=.5);p.fill([(96,108),(144,108),(150,126),(90,126)],(34,30,30),m);return p.out()
def stand(l0,fb):# álló Lina a k5 kép testéből, a feje a saját rajza
    k=fb.crop((302,676,380,852));a=np.array(k);yy,xx=np.mgrid[0:176,0:78];a[...,3]=np.where((yy<50)|((xx<22)&(yy<90)),0,a[...,3]);b=dress(Image.fromarray(a));o=Image.new('RGBA',(100,190),(0,0,0,0));h=small(l0.crop((40,0,160,122)),68,69);t=Image.new('RGBA',o.size,(0,0,0,0));t.paste(b,(10,14));o=paste(o,t);t=Image.new('RGBA',o.size,(0,0,0,0));t.paste(h.transpose(0),(14,13));p=Pic(100,190);p.line([(33,74),(27,92)],INK,16);p.line([(33,74),(27,92)],CRM['b'],12);p.line([(30,74),(25,90)],CRM['l'],3);p.line([(27,94),(44,104)],INK,11);p.line([(27,94),(44,104)],SK['b'],7.4);p.fill([(34,84),(62,90),(58,116),(30,110)],(38,36,38),out=2,smooth=False);p.fill([(37,87),(59,92),(56,112),(33,107)],(150,70,40),smooth=False);p.line([(40,100),(46,94),(53,102)],(255,190,110),1.8)
    for i in range(4):p.line([(29+i*.2,97+i*3.6),(37.4,98+i*3.6)],INK,5);p.line([(30,97+i*3.6),(37,98+i*3.6)],SK['b' if i<3 else 's'],3)# az ujjak a tábla szélén
    return paste(paste(o,p.out()),t)
def sheet():
    fa=Image.open(R+'fa.webp').convert('RGBA');fb=Image.open(R+'fb.webp').convert('RGBA');o={};m3=clean(fa.crop((284,422,510,758)));C=(0,0,226,250);o['max']=m3.crop(C)
    for i in range(3):o['l%d'%i]=rim(lina(i,m3)).crop(C)
    M=lambda shut=0,say=0:max_face(m3,shut,say).crop(C);L=lambda shut=0,say=0:rim(lina(0,m3,shut,say)).crop(C)
    o['maxb'],o['maxs'],o['lb'],o['ls']=diff(o['max'],M(1)),diff(o['max'],M(0,1)),diff(o['l0'],L(1)),diff(o['l0'],L(0,1))
    H=[lina_head(0)]
    for i,d in enumerate((0,7,14)):o['kx%d'%i]=kid(0,0,d)
    for i,d in enumerate((-9,0,9)):o['kp%d'%i]=kid(0,2,d)
    for i,d in enumerate((0,5)):o['kl%d'%i]=kid(1,1,d)
    o['kla'],o['kpa']=kid(1,1,0,1),kid(0,2,0,1)
    o['kxb'],o['kxs'],o['klb'],o['kls']=diff(o['kx0'],kid(0,0,0,0,1),1),diff(o['kx0'],kid(0,0,0,0,0,1),1),diff(o['kl0'],kid(1,1,0,0,1),1),diff(o['kl0'],kid(1,1,0,0,0,1),1)
    o['lst']=stand(H[0],fb);o['lstb']=diff(o['lst'],stand(lina_head(0,1),fb),1)
    o['cab'],o['con'],o['seat'],o['cry'],o['claw'],o['wr'],o['bkc'],o['raft'],o['fig']=cabin(),console(),seat(),crystal(),claw(),wrench(),book(),raft(),figure();return o
if __name__=='__main__':
    o=sheet()
    if len(sys.argv)>1:
        for k,v in o.items():(v[0] if isinstance(v,tuple) else v).save(os.path.join(sys.argv[1],'ep_'+k+'.png'))
    # egy lapra: név → [x, y, szél, mag]; a fülke, a pult és a szereplők külön képen, hogy a kicsinyítés ne keverje őket
    import json
    D=R+'ep/';os.makedirs(D,exist_ok=True);AT={}
    off={k:v[1:] for k,v in o.items() if isinstance(v,tuple)};o={k:(v[0] if isinstance(v,tuple) else v) for k,v in o.items()}
    big=[n for n in o if n not in('cab','con')];big.sort(key=lambda n:-o[n].size[1])
    for f,W0,names in(('ec',1000,('cab','con')),('ep',920,big)):
        x=y=h=0;pl=[]
        for n in names:
            w,k=o[n].size
            if x+w>W0:x=0;y+=h+2;h=0
            pl.append((n,x,y));AT[n]=[f,x,y,w,k]+[int(v) for v in off.get(n,())];x+=w+2;h=max(h,k)
        c=Image.new('RGBA',(W0,y+h),(0,0,0,0))
        for n,X,Y in pl:c.paste(o[n],(X,Y))
        c.save(D+f+'.webp',quality=82,method=6,alpha_quality=90);print(f,c.size,os.path.getsize(D+f+'.webp'))
    # a helyek a data/scenes.js AT táblájába
    import re
    P=R+'../../data/scenes.js';q=open(P).read();q=re.sub(r' AT:\{.*?\},(?=\n CAB)',lambda _:' AT:{'+','.join(k+':'+json.dumps(v,separators=(',',':')).replace('"',"'") for k,v in AT.items())+'},',q,flags=re.S);open(P,'w').write(q)
