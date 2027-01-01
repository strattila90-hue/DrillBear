# A nyolc átvezető képes terve: python3 atvezlap.py → docs/film3/atvezetok_1.jpg, _2.jpg. Képek: atvez.py, atvezkab.py és a nyitófilm kész jelenetei (out/mech)
import os,glob
import numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
H=os.path.dirname(os.path.abspath(__file__));O=H+'/out/';W=1080;KH=459;TH=150
def F(n,z):
  for p in('/usr/share/fonts/truetype/liberation/Liberation'+n+'.ttf','/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'):
    if os.path.exists(p):return ImageFont.truetype(p,z)
eb=sorted(glob.glob(O+'mech/ebred/????.png'))
J=[(O+'mech/akna/0160.png','1. Indulás','felszín','Az ég fényköre lassan pont lesz','Lina: Szólj, ha már nem látszik az ég.   Max: Még látszik… Most már nem.'),
(O+'atvez/2.png','2. Az első sötét','400 m','Fekete tó a cseppkövek közt: ide még nem ért fény','Lina: Mióta lehet itt sötét?   Max: Mindig. Mi vagyunk az első reggel.'),
(O+'atvez/3.png','3. Az árnyék','35 km','A szalag rajzolja, ahogy a kopogás átjárja a kőzetet','Lina: Öt másodperc, mire ez felér hozzájuk.   Max: Akkor még közel vagyunk.'),
(O+'atvez/4.png','4. Az izzó tó','1200 km','A gép a tó peremén, a csuklóval kerüli ki','Lina: A páncél ezt nem bírja.   Max: Akkor nem átmegyünk. Megkerüljük.'),
(O+'atvez/5.png','5. A jel','4850 km','A szonáron a „fal” lassan elfordítja a fejét','Max: Ez egy fal.   Lina: A falak nem fordulnak meg.'),
(eb[129],'6. A találkozás','5150 km','A fekete hegy belülről kigyullad','Max: Ez nem hegy.   Lina: Oltsd le a lámpát. Hadd aludjon.'),
(O+'atvez/7.png','7. Az ajándék','5150 km','Egy lehullott kristálylap; mögötte elvonul a test','Lina: Tudta, hogy itt vagyunk.   Max: Ezt nekünk hagyta.'),
(O+'atvez/8.png','8. A Föld szíve','6371 km','Nincs súly: minden lebeg a mag fényében','Max: Itt két és fél évvel kevesebb telt el, mint odafent.   Lina: Akkor még el sem indultunk.')]
rg=np.random.default_rng(3);vx=np.linspace(-1,1,W)[None,:];vy=np.linspace(-1,1,KH)[:,None];vg=(1-.34*np.clip(vx**2*.8+vy**2*.55,0,1)**1.4)[...,None]
def por(p):# a film poros szűrőjének állóképes párja: meleg tónus, képszél, szemcse
  a=Image.open(p).convert('RGB').resize((W,KH),Image.LANCZOS);g=np.asarray(a.filter(ImageFilter.GaussianBlur(9)),float)/255;a=np.asarray(a,float)/255;a=1-(1-a)*(1-.16*g);l=a.mean(2,keepdims=True);a=l+(a-l)*.84;a=(a*.955+.022*np.array([1.25,1,.72]))*vg;return Image.fromarray((np.clip(a+rg.normal(0,.016,(KH,W,1)),0,1)*255).astype('uint8'))
for n in(0,1):
  im=Image.new('RGB',(W,4*(KH+TH)),(17,14,12));d=ImageDraw.Draw(im)
  for i,(p,c,m,l,f) in enumerate(J[n*4:n*4+4]):
    y=i*(KH+TH);im.paste(por(p),(0,y));y+=KH+14;d.text((28,y),c,(232,196,140),F('Serif-Bold',34));d.text((W-28,y+6),m,(170,150,125),F('Serif-Regular',28),anchor='ra');d.text((28,y+46),l,(190,178,162),F('Serif-Italic',25));z=25
    while d.textlength(f,F('Sans-Regular',z))>W-56:z-=1
    d.text((28,y+84),f,(238,232,222),F('Sans-Regular',z))
  im.save(H+'/../../docs/film3/atvezetok_%d.jpg'%(n+1),quality=88)
