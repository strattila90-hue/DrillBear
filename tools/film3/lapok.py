# A könyvek lapjai → out/terv1.png, terv2.png (a játék tervlapjai a data/sheets.js felirataival), leg1.png, leg2.png (Gro'Mor legendája, régi metszetekkel): python3 lapok.py
import os,json,subprocess,io,numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
from scipy.ndimage import gaussian_filter as gf
H=os.path.dirname(os.path.abspath(__file__));O=H+'/out/';A=H+'/../../';rng=np.random.default_rng(7)
def ft(n,s):return ImageFont.truetype(H+'/betu/'+n+'.ttf',s)
def hand():# a játék kézírásos betűi TTF-ként
  from fontTools.ttLib import TTFont
  o=[]
  for n in('latin','latin-ext'):
    f=TTFont(A+f'assets/fonts/patrick-hand-{n}-400-normal.woff2');f.flavor=None;b=io.BytesIO();f.save(b);o.append((b.getvalue(),f.getBestCmap()))
  return o
def noise(w,h,k):return np.asarray(Image.fromarray(np.float32(rng.normal(0,1,(h//k+2,w//k+2)))).resize((w,h),Image.BICUBIC))
def terv():
  L=json.loads(subprocess.run(['node','-e',f"global.window=global;require('{A}data/sheets.js');console.log(JSON.stringify(SHEETD.L))"],capture_output=True,text=True,check=True).stdout);HF=hand();F={}
  def f(s,e):
    if (s,e) not in F:F[s,e]=ImageFont.truetype(io.BytesIO(HF[e][0]),s)
    return F[s,e]
  for k in(0,1):
    im=Image.open(A+f'assets/sheets/s{k+1}.webp').convert('RGB');q=im.size[0]/1600;d=ImageDraw.Draw(im)
    def width(t,s):return sum(f(s,0 if ord(c) in HF[0][1] else 1).getlength(c) for c in t)
    def put(x,y,s,t,al,c):
      w=width(t,s);x-=w*(0,.5,1)[al]
      for ch in t:g=f(s,0 if ord(ch) in HF[0][1] else 1);d.text((x,y),ch,font=g,fill=c,anchor='ls');x+=g.getlength(ch)
    for x,y,s,t,al,ti,o,a,ro,w,n,lh in L[k]:
      if ro or 'DrillBear' in t or 'játék' in t:continue
      t={'Mi hol van?':'M.E.D.V.E. 01','Mi van belül?':'M.E.D.V.E. 01 – metszet'}.get(t,t)
      if t[:3]=='M.E':w=900
      c=(255,186,120) if o else tuple(int(255*a+30*(1-a)) for _ in 'abc');s2=int(s*q*(1.04 if s>17 else 1));l='';ln=[]
      for wd in t.split():
        if l and width(l+' '+wd,s2)>w*q*1.12 and n>1:ln.append(l);l=wd
        else:l=(l+' '+wd).strip()
      for i,l in enumerate(ln+[l]):put(x*q,(y+i*lh)*q,s2,l,al,c)
    a=np.asarray(im,float)/255;h,w=a.shape[:2];n=.5*noise(w,h,240)+.3*noise(w,h,40)+.25*rng.normal(0,1,(h,w));lu=a.mean(2,keepdims=True)
    a=a*np.array([.62,.78,.80])*(1+.05*n[...,None])+np.clip(lu-.36,0,1)*np.array([.85,.75,.55])# kifakult, sokat forgatott fénymásolat
    for fx in(.333,.667):x=np.arange(w)/w-fx;a+=(.05*np.exp(-(x/.0012)**2)-.03*np.exp(-((x-.003)/.003)**2))[None,:,None]
    Image.fromarray(np.uint8(np.clip(a,0,1)*255)).save(O+f'terv{k+1}.png')
def metszet(L,al,p=7.0,ang=.35):# rézmetszet: a formát követő, a tónus szerint vastagodó vonalak; L: fényesség 0…1, al: a kép foltja
  h,w=L.shape;y,x=np.mgrid[0:h,0:w].astype(float);B=gf(L,14);b2=gf(L,5);wv=noise(w,h,60)*1.2
  f1=(y*np.cos(ang)+x*np.sin(ang)+B*85+wv)/p;f2=(y*np.cos(ang+1.05)+x*np.sin(ang+1.05)-B*60+wv)/p
  t=np.clip(1-L,0,1);s=lambda f:np.abs((f%1)-.5)*2# 0 a vonal közepén
  ink=np.maximum(s(f1)<t*1.02-.05,s(f2)<(t-.52)*1.9).astype(float);e=gf(L,1.6)-gf(L,4.2);ink=np.maximum(ink,np.clip((-e-.018)*34,0,1));return gf(ink,.75)*al
def papir(w,h):
  a=np.array([.80,.70,.52])*(1+.035*noise(w,h,300)+.03*noise(w,h,50)+.018*rng.normal(0,1,(h,w)))[...,None];y,x=np.mgrid[0:h,0:w];e=np.minimum(np.minimum(x,w-x),np.minimum(y,h-y))/170;a=a*(1-.30*np.exp(-e*2.3)[...,None]*np.array([.7,1,1.3]))
  for _ in range(26):cx,cy,r=rng.uniform(0,w),rng.uniform(0,h),rng.uniform(3,16);a*=1-.16*np.exp(-((x-cx)**2+(y-cy)**2)/r**2)[...,None]*np.array([.6,1,1.3])
  return a
INK=np.array([.13,.075,.05])
def lap(n,ink):
  h,w=ink.shape;a=papir(w,h);i=np.clip(ink,0,1)*(.90+.10*noise(w,h,30)).clip(.6,1);a=a*(1-i[...,None])+INK*i[...,None];Image.fromarray(np.uint8(np.clip(a,0,1)*255)).save(O+n)
W,HH=1500,2100
def szoveg():im=Image.new('L',(W,HH),0);return im,ImageDraw.Draw(im)
def sorok(d,t,y,s,x0=150,x1=W-150,ini=True):# sorkizárt szöveg iniciáléval
  f=ft('fell',s);x=x0
  if ini:g=ft('fellsc',int(s*3.3));d.text((x0,y+s*1.92),t[0],font=g,fill=255,anchor='ls');ow=g.getlength(t[0])+18;t=t[1:]
  W_=t.split();k=0
  while W_:
    a=x0+(ow if ini and k<2 else 0);l=[W_.pop(0)]
    while W_ and f.getlength(' '.join(l+[W_[0]]))<=x1-a:l.append(W_.pop(0))
    g=(x1-a-sum(f.getlength(q) for q in l))/max(1,len(l)-1) if W_ else f.getlength(' ')
    for q in l:d.text((a,y+s*.8),q,font=f,fill=255,anchor='ls');a+=f.getlength(q)+g
    y+=int(s*1.22);k+=1
  return y
def dísz(d,y,w=300):c=W//2;d.line((c-w,y,c-26,y),fill=255,width=4);d.line((c+26,y,c+w,y),fill=255,width=4);d.polygon([(c,y-15),(c+15,y),(c,y+15),(c-15,y)],fill=255)
def leny(x0,y0,x1,y1,w,h,mag):# az új Gro'Mor a tulajdonos mintaképéből: a lény világos, tagolt; mögötte a mag nyugodt, egyszínű gömb (mag: világossága)
  import gromor_maszk as GM,cv2
  a=cv2.imread(H+'/gromor_minta.jpg')[...,::-1].astype(np.float32)/255;m=GM.maszk();l=a@np.float32([.25,.55,.2]);b=gf(l,45);v=np.sqrt(gf((l-b)**2*m,45)/(gf(m,45)+.02))+.03
  c=np.clip(.60+.25*(l-b)/v+.10*(l-.4),.05,1);Y,X=np.mgrid[0:a.shape[0],0:a.shape[1]].astype(np.float32);R=np.hypot(X-1240,Y-1310)/1058;g=np.where(R<1,mag*(.35+.65*np.sqrt(np.clip(1-R*R*.85,0,1)))+.35*(l-b),.10+.10*np.exp(-(R-1)*6));g=gf(g,1.2);ar=np.clip(gf(m,9)*1.5,0,1)*(1-m);g=g*(1-.75*ar)
  q=g*(1-m)+c*m;M=np.float32([[w/(x1-x0),0,-x0*w/(x1-x0)],[0,h/(y1-y0),-y0*h/(y1-y0)]]);q=q*np.clip((1449-Y)/170,0,1)**.8 if y1>1449 else q;return np.clip(cv2.warpAffine(q,M,(w,h),flags=cv2.INTER_AREA,borderValue=.03),0,1)
def legenda():
  # bal lap: cím, és a mag köré tekeredett test
  im,d=szoveg();c=W//2;d.text((c,275),'Gro’Mor',font=ft('fellsc',275),fill=255,anchor='ms');d.text((c,400),'legendája',font=ft('fellsc',150),fill=255,anchor='ms');dísz(d,470)
  L=leny(140,-560,2390,1690,1200,1200,.62);y,x=np.mgrid[0:1200,0:1200];r=np.hypot(x-600,y-600);ed=np.clip((575+6*noise(1200,1200,40)-r)/14,0,1);m=metszet(L,ed);a=np.asarray(im,float)/255;a[520:1720,150:1350]=np.maximum(a[520:1720,150:1350],m);im=Image.fromarray(np.uint8(a*255));d=ImageDraw.Draw(im)
  d.ellipse((c-592,1120-592,c+592,1120+592),outline=255,width=6);d.ellipse((c-606,1120-606,c+606,1120+606),outline=255,width=2)
  f=ft('fell',62)
  for i,t in enumerate(('A Föld szíve köré tekeredve alszik,','és álmában lélegzik a világ.')):d.text((c,1830+i*76),t,font=f,fill=255,anchor='ms')
  d.text((c,2030),'I',font=ft('fellsc',52),fill=255,anchor='ms');lap('leg1.png',np.asarray(im,float)/255)
  # jobb lap: a hajlott szarvú kristályfej közelről, a tulajdonos mintaképéből
  im,d=szoveg();bg=leny(1290,70,2490,1070,1200,1000,.34);m=metszet(np.clip(bg,0,1),1.0,6.5,-.3);a=np.asarray(im,float)/255;a[150:1150,150:1350]=m;im=Image.fromarray(np.uint8(a*255));d=ImageDraw.Draw(im)
  d.rectangle((138,138,1362,1162),outline=255,width=6);d.rectangle((124,124,1376,1176),outline=255,width=2)
  d.text((c,1262),'Gro’Mor, a mélység lakója',font=ft('fell',66),fill=255,anchor='ms')
  y=sorok(d,'Mondják a régi bányászok, hogy a föld nem néma. Aki fülét a sziklához tapasztja, hosszú, mély hívást hallhat, mely alulról jön, onnan, hová fény soha nem ér. Nem ártó szándék szól benne, hanem várakozás. Csak az jut el hozzá, aki maga is lefelé indul, és nem fordul vissza.',1330,66);dísz(d,min(1960,y+40),200);d.text((c,2050),'II',font=ft('fellsc',52),fill=255,anchor='ms');lap('leg2.png',np.asarray(im,float)/255)
if __name__=='__main__':terv();legenda()
