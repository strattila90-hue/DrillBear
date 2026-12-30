# A Műhely alkatrész-rajzai szintenként (v7.83): a tulajdonos rajzaiból (tools/ws/*.webp) minden szint más anyagból.
#   python3 tools/ws_parts.py             a szintképek: assets/ws/<modul><szint>.webp
#   python3 tools/ws_parts.py hf          csak a megadott részek (a 2–9. szint a tools/ladder.py egymásra épülő sora, a lánctalp kivételével)
#   python3 tools/ws_parts.py cut <kép>   az alkatrészek kivágása a tulajdonos tablójából (1500 × 2000 arányú kép)
# Az anyagok sora a data/lvcol.js MAT-tal egyezik (1 rozsdatemető … 10 olvadt idegen acél); a lánctalp 5 anyaga a TRK soré.
import os,sys,numpy as np
from PIL import Image,ImageDraw,ImageFilter
from multiprocessing import Pool
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));SRC=ROOT+'/tools/ws';OUT=ROOT+'/assets/ws';W_PX=460
def cut(path):
  im=Image.open(path).convert('RGB');K=im.width/1500
  C={'d':(100,258,716,664),'h':(850,262,1385,658),'f':(140,785,662,1068),'t':(870,790,1342,1072),'c':(238,1158,682,1478),'g':(118,1602,484,1916),'l':(588,1592,1416,1926)}
  for k,b in C.items():
      c=im.crop([int(v*K) for v in b]);w,h=c.size
      a=np.asarray(c.filter(ImageFilter.GaussianBlur(1.2))).astype(int)
      bg=np.median(np.concatenate([a[:6].reshape(-1,3),a[-6:].reshape(-1,3),a[:,:6].reshape(-1,3),a[:,-6:].reshape(-1,3)]),0)
      d=np.abs(a-bg).max(2); m=Image.fromarray(np.where(d<=13,255,0).astype('uint8'))
      p=Image.new('L',(w+2,h+2),255);p.paste(m,(1,1));ImageDraw.floodfill(p,(0,0),128)
      fg=np.asarray(p)[1:-1,1:-1]!=128
      f=Image.fromarray((fg*255).astype('uint8'))
      P=24;q=Image.new('L',(w+2*P,h+2*P),0);q.paste(f,(P,P))
      q=q.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))
      for _ in range(3):q=q.filter(ImageFilter.MaxFilter(9))
      for _ in range(3):q=q.filter(ImageFilter.MinFilter(9))
      # a legnagyobb összefüggő darab
      n=q.point(lambda v:255 if v>127 else 0);best=None;bn=0
      for yy in range(P+8,h+P,h//7):
        for xx in range(P+8,w+P,w//7):
          if n.getpixel((xx,yy))==255:
            t=n.copy();ImageDraw.floodfill(t,(xx,yy),100);z=np.asarray(t)==100
            if z.sum()>bn:bn=z.sum();best=z
      # a belső lyukak betöltése
      r=Image.fromarray((best*255).astype('uint8'));t=r.copy();ImageDraw.floodfill(t,(0,0),77);r=np.where(np.asarray(t)==77,0,255).astype('uint8')[P:-P,P:-P]
      al=Image.fromarray(r).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8))
      c=c.convert('RGBA');c.putalpha(al);bb=al.point(lambda v:255 if v>40 else 0).getbbox();c=c.crop(bb);c.save(f'{SRC}/{k}.webp',quality=90,method=6)
H=lambda s:np.array([int(s[i:i+2],16) for i in(1,3,5)],float)/255
R=[('#1c0d07','#6d3216','#c4743c'),('#17130f','#6b5f50','#b5a68c'),('#2a1604','#b67a1e','#ffe596'),('#11151a','#7f8b97','#f6fbff'),('#06162e','#3a76b8','#c4e6ff'),
('#07080b','#31363f','#a3adbd'),('#0f4a5c','#7fd4e4','#ffffff'),('#030406','#171c24','#56657a'),('#1c0838','#8a4ee0','#f2ccff'),('#0b080d','#54444c','#d2b3a4'),('#22303f','#a9bfd4','#ffffff')]
def noise(h,w,n,seed,o=4):
    r=np.random.default_rng(seed);a=np.zeros((h,w));k=1.
    for i in range(o):
        g=Image.fromarray((r.random((max(2,h*n//w)+1,n+1))*255).astype('uint8'));a+=k*np.asarray(g.resize((w,h),3),float)/255;n*=2;k*=.55
    a-=a.min();return a/a.max()
def voro(h,w,n,seed):
    r=np.random.default_rng(seed);p=r.random((n,2))*[h,w];y,x=np.mgrid[0:h,0:w];d1=np.full((h,w),1e9);d2=d1.copy();ix=np.zeros((h,w),int)
    nx=(noise(h,w,14,seed+1)-.5)*14;x=x+nx;y=y+nx[::-1]
    for i,(py,px) in enumerate(p):
        d=np.hypot(y-py,x-px);m=d<d1;d2=np.where(m,d1,np.minimum(d2,d));ix=np.where(m,i,ix);d1=np.where(m,d,d1)
    return d2-d1,ix
def blur(a,r):return np.asarray(Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(r)),float)/255
def widman(h,w,seed):
    # meteoritvas (Widmanstätten-) szövet: három irányban egymásba szőtt, éles szélű kristálysávok; 0 sötét alap, 1 világos sáv, külön a sávok éle
    r=np.random.default_rng(seed);y,x=np.mgrid[0:h,0:w].astype(float);B=np.zeros((h,w));E=np.zeros((h,w))
    for i,g in enumerate((.32,1.36,2.41)):
        s=x*np.sin(g)+y*np.cos(g);u=x*np.cos(g)-y*np.sin(g);z=np.floor(s/22).astype(int);f=s-z*22;z=z-z.min();n=z.max()+1
        le=r.uniform(90,240,n)[z];ph=r.uniform(0,400,n)[z];wd=r.uniform(9,17,n)[z];on=(((u+ph)%(le*1.7))<le)&(f<wd)
        br=r.uniform(.55,1,n)[z];new=on&(B==0);B=np.where(new,br,B);E=np.maximum(E,np.where(new&((f<1.6)|(f>wd-1.6)),1.,0))
    return B,E
def tone(k,lv,o,al):
    """v8.29 (tulajdonosi kérés): a játékbeli gép színe (tools/machskin.py matt + dusk); a gyári lánctalp kékes acél, mint a data/lvcol.js TRK[0]"""
    import machskin as M
    if k=='l':
        if lv:return o
        L=(o@[.3,.59,.11])[...,None];return np.clip((L+(o-L)*.12)*np.array(H('#76829c'))*2.7,0,1)
    return np.clip(M.dusk(M.matt(np.dstack([o,al]),lv==9),lv)[...,:3]*((1.75,1.45,1.25)[lv] if lv<3 else 1.1),0,1)   # sötét kártyán, kicsiben is látszódjon
def ladder_part(k,lv,l,rgb,al,t,V,warm):
    # a gépen látható, egymásra épülő sor (tools/ladder.py) a lánctalp kivételével minden alkatrészen
    import machskin as M
    if k=='t':warm=(rgb.max(2)-rgb.min(2)>.38*rgb.max(2))&(rgb[...,1]<.64*rgb[...,0])   # a sárga tartálytest is anyagot vált, a rézcsövek nem
    h,w=al.shape;s=np.full((h,w,1),.93)*(1-.75*blur(warm.astype(float),1.2)[...,None]);dm=1-np.clip((blur(np.abs(V-blur(V,2)),4)-.03)/.03,0,1)
    # a táblák követik a rajz térbeli alakját: a fúrófej a csúcsa köré gyűrűző kúp, a többi ferde henger vagy doboz (lejtés, a gyűrűk íve)
    y,x=np.mgrid[0:h,0:w].astype(float);Y,X=np.nonzero(al>.5);x0,x1,y0,y1=X.min(),X.max(),Y.min(),Y.max()
    if k!='f':
        a,b={'h':(.17,.13),'d':(.2,.04),'t':(.17,.09),'c':(.26,0),'g':(.15,.1)}[k];u=y-a*(x-x.mean());q=u[al>.5];v=np.clip((u-q.min())/(q.max()-q.min())*2-1,-1,1);x=x+b*w*np.sqrt(1-v*v);y=(np.arcsin(v*.97) if b else v)*.5*(q.max()-q.min())+3*96
    else:
        cx,cy=x0+.93*(x1-x0),y0+.60*(y1-y0);y=np.hypot(x-cx,(y-cy)*.86);x=np.arctan2(np.mgrid[0:h,0:w][0]-cy,cx-np.mgrid[0:h,0:w][1])*150*6/(2*np.pi)*1.27
    P=M.ladder.maps(M.pats(h,w,1.25,8),y/1.25,x/1.25)
    o=M.mat(l,rgb,t,P,s,np.clip((V-.02)/.12,0,1),None,dm);o=tone(k,lv,np.clip(o,0,1),al);out=Image.fromarray((np.dstack([o,al])*255).astype('uint8'),'RGBA')
    if l>=7:g=blur(al,16)*(1-al)*(.5 if l==7 else .95);G=np.zeros((h,w,4));G[...,:3]=H('#28d6f0');G[...,3]=np.clip(g*1.3,0,1);G=Image.fromarray((G*255).astype('uint8'),'RGBA');G.alpha_composite(out);out=G
    out.thumbnail((W_PX,W_PX),1);out.save(f'{OUT}/{k}{lv+1}.webp',quality=82,method=6)
def make(a):
    k,lv,l=a;im=Image.open(f'{SRC}/{k}.webp').convert('RGBA');P=46;c=Image.new('RGBA',(im.width+2*P,im.height+2*P));c.paste(im,(P,P));A=np.asarray(c,float)/255;h,w=A.shape[:2]
    rgb,al=A[...,:3],A[...,3].copy();mx,mn=rgb.max(2),rgb.min(2);sat=(mx-mn)/np.maximum(mx,1e-3);V=rgb@[.35,.5,.15]
    q=np.quantile(V[al>.5],[.12,.97]);t=np.clip((V-q[0])/(q[1]-q[0]),0,1)**.85
    warm=(sat>.38)&(rgb[...,0]>rgb[...,2]);trim=blur((warm&(k not in('t','l'))) | ((~warm)&(k=='t')),1.5)   # a kontrasztos díszítés kevésbé vált színt
    if k!='l' and 0<l<9:return ladder_part(k,lv,l,rgb,al,t,V,warm)
    d,m,L=map(H,R[l]);tt=t[...,None];ramp=np.where(tt<.5,d+(m-d)*tt*2,m+(L-m)*(tt*2-1))
    s=(.92-.5*trim)[...,None] if l not in(0,9) else .92
    o=rgb*(1-s)+ramp*s;glow=np.zeros((h,w,3));N=noise(h,w,7,3+l);aura=None
    if l==0: # rozsda, lyukak
        e=np.clip((N-.42)*5,0,1)[...,None];o=o*(1-e*.75)+(H('#a8481a')*(.35+tt)*(.7+.6*noise(h,w,60,5,2)[...,None]))*e*.75
        ho=np.clip((noise(h,w,9,21,3)-.74)*22,0,1);rim=np.clip(blur(ho,3)*3,0,1)*(1-ho);o=o*(1-ho[...,None]*.93);o=o*(1-rim[...,None]*.6)+H('#d2752e')*rim[...,None]*.6
    if l==1: # hegesztett foltok
        J=Image.new('RGBA',(w,h));D=ImageDraw.Draw(J);r=np.random.default_rng(12+ord(k[0]))
        ys,xs=np.where(blur(al,10)>.97);cs=['#a34f2c','#5d7f86','#b98d3a','#8d8f88','#4f6b4a']
        for i in range(8):
            j=r.integers(len(ys));cx,cy=xs[j],ys[j];ww,hh=r.integers(26,52),r.integers(20,36);g=r.uniform(-.5,.5);R2=np.array([[np.cos(g),-np.sin(g)],[np.sin(g),np.cos(g)]])
            pt=[tuple(R2@[a*ww,b*hh]+[cx,cy]) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))];D.polygon(pt,fill=cs[i%5]+'ff');D.line(pt+[pt[0]],fill='#17100bff',width=4)
            for a,b in((-.8,-.75),(.8,-.75),(.8,.75),(-.8,.75),(0,-.75),(0,.75)):
                x,y=R2@[a*ww,b*hh]+[cx,cy];D.ellipse([x-3.4,y-3.4,x+3.4,y+3.4],fill='#e6d9bcff',outline='#17100bff')
        J=np.asarray(J,float)/255;b=J[...,3:]*.93;o=o*(1-b)+J[...,:3]*(.35+.95*tt)*b
    if l==2:o=o*(1+.12*np.clip(t-.6,0,1)[...,None])
    if l==4: # kék hőszín
        o=o*.8+.2*(H('#7d5cff')*N[...,None]+H('#37d0ff')*(1-N[...,None]))*(.3+tt)
    if l==5: # sötét, narancs élek
        ed=np.clip(np.abs(t-blur(t,6))*3-.35,0,1);o=o+H('#ff9a3c')*ed[...,None]*.55
    if l==6: # lapkák
        e,ix=voro(h,w,150,7);r=np.random.default_rng(3);f=r.uniform(.55,1.35,150)[ix][...,None];o=np.clip(o*f,0,1);ln=np.clip(1-e/2.4,0,1)[...,None];o=o*(1-ln*.8)+ln*.8;aura='#8fefff'
    if l==7: # szövet, cián fény
        y,x=np.mgrid[0:h,0:w];u=((x+y)//7+(x-y)//7)%2;o=o*np.where(u,1.5,.75)[...,None];e,_=voro(h,w,16,9);ln=np.clip(1-e/3,0,1);glow+=H('#25e0ff')*(ln+.8*blur(ln,5))[...,None];aura='#1a9fc0'
    if l==8: # színjátszó
        y,x=np.mgrid[0:h,0:w];ph=(x*1.1+y*1.7)/w*2.2+N*1.1+t*.5;u=(ph%1)*3;C3=[H('#8a4dff'),H('#2fc6d8'),H('#ff6fc4'),H('#8a4dff')];sm=lambda v:v*v*(3-2*v);hu=sum(np.where((u>=z)&(u<z+1),1,0)[...,None]*(C3[z]+(C3[z+1]-C3[z])*sm(np.clip(u-z,0,1))[...,None]) for z in range(3))*1.08;o=np.clip(hu*(.18+1.15*tt**1.1),0,1);aura='#b06bff'
    if l==9: # olvadt erek
        B,E=widman(h,w,17);o=np.clip(o*(.68+.62*B)[...,None]+H('#ffe9d2')*(E*(.07+.24*t))[...,None],0,1)   # a sávok anyaga és csillanó éle
        e,_=voro(h,w,30,11);ln=np.clip(1-e/4.8,0,1);b=blur(ln,8);glow+=H('#ffcf5a')*np.clip(ln*1.3-.3,0,1)[...,None]+H('#ff4a08')*(ln*.7+b*.8)[...,None];aura='#ff5a10'
    if l==10: # kerámia: fehér lapok, halvány kék hézagok
        e,_=voro(h,w,40,13);ln=np.clip(1-e/2.2,0,1);o=o*(1-ln[...,None]*.6);glow+=H('#3fa8e8')*(ln*.7+.5*blur(ln,4))[...,None];aura='#4f9fd8'
    ink=np.clip((V-.02)/.12,0,1)[...,None]
    o=np.clip(o*(.25+.75*ink)+glow*(.35+.65*ink),0,1)
    o=tone(k,lv,o,al)
    out=Image.fromarray((np.dstack([o,al])*255).astype('uint8'),'RGBA')
    if aura:
        g=blur(al,16)*(.95 if l==9 else .75)*(1-al);C=np.zeros((h,w,4));C[...,:3]=H(aura);C[...,3]=np.clip(g*1.5,0,1);G=Image.fromarray((C*255).astype('uint8'),'RGBA');G.alpha_composite(out);out=G
    if l in(6,8,9): # csillanás / szikra
        D=ImageDraw.Draw(out);r=np.random.default_rng(5);ys,xs=np.where((al>.9)&(t>.8))
        for i in range(9):
            j=r.integers(len(ys));x,y=xs[j],ys[j];z=r.integers(7,17);cc='#ffffffff' if l<9 else '#ffe08aff'
            D.polygon([(x-z,y),(x-2,y-2),(x,y-z),(x+2,y-2),(x+z,y),(x+2,y+2),(x,y+z),(x-2,y+2)],fill=cc)
    out.thumbnail((W_PX,W_PX),1);out.save(f'{OUT}/{k}{lv+1}.webp',quality=80,method=6)

if __name__=='__main__':
    if len(sys.argv)>2 and sys.argv[1]=='cut':cut(sys.argv[2]);sys.exit()
    os.makedirs(OUT,exist_ok=True)
    J=[(k,l,l) for k in 'dhftcg' for l in range(10)]+[('l',i,m) for i,m in enumerate((0,3,5,10,9))]
    if len(sys.argv)>1:J=[j for j in J if j[0] in sys.argv[1]]   # csak a megadott részek, pl. hf
    with Pool(4) as p:p.map(make,J)
