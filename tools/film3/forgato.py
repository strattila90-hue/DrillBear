# Képes forgatókönyv a kulcsképekből: python3 forgato.py → docs/film3/telep.jpg
import os;from PIL import Image,ImageDraw,ImageFont
import numpy as np;from post import post
F=[('k1','Távoli kép, napkelte',9),('k2','Szöcskék a fűszálakon',6),('k3','A gép szemből',6),('k4','Napfény fut végig az oldalán',7),('k5','A gép hátulról, felülről',5),('k6','Nyílik az ajtó, csak a lábak',8),('trafo','Kattanás: áram alá kerül',4),('k7','Felgyulladnak a lámpák',5),('pult','Műszerfal: egy kéz meghúzza a kart',5),('start','ENGINE START',3),('k8','Füst, gőz, remegés: beindul',8),('k9','A szöcskék és a madarak elugranak',4),('k10','A lánctalp lassan megindul',7),('k11','Halad a hidraulikus kar felé, megáll',8),('k12','Dokkolás a kar szemszögéből',5),('k13','A kar felállítja',7),('k14','A fej a talajba fúr',8)]
W=960;H=408;T=44;S=Image.new('RGB',(2*W+30,(len(F)+2)//2*(H+T)+10),(18,16,14));d=ImageDraw.Draw(S);f=ImageFont.truetype(next(p for p in('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf','/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf') if os.path.exists(p)),24)
for i in range(18):
  x=10+(i%2)*(W+10);y=6+i//2*(H+T)
  if i<17:k,t,n=F[i];im=Image.fromarray(np.uint8(post(np.asarray(Image.open('tk_%s.png'%k).convert('RGB'),float)/255,i)*255))
  else:k,t,n='','A járat bejárata távolodik (a mostani filmből)',6;im=Image.open('akna_kk.png').convert('RGB').resize((W,H))
  S.paste(im,(x,y+T-6));d.text((x+4,y+4),'%d. %s · %d mp'%(i+1,t,n),font=f,fill=(236,214,176))
S.save('../../../docs/film3/telep.jpg',quality=88);print(S.size,sum(a[2] for a in F)+6)
