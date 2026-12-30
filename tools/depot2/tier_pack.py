"""Depó 3: a fokozatok lapjai (assets/depot2/t0..t4.webp: siló, hátsó siló, szalag, gyűrű, állvány) és az emelő lapja (swap.webp) az out/o_*.png képekből (tippler_pack.py után).
A lapok beosztása: data/depot3.js SHEET. Futtatás: python3 tools/depot2/tier_pack.py"""
import os
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__));O=os.path.join(H,'out');A=os.path.join(H,'..','..','assets','depot2')
P=lambda n:Image.open(os.path.join(O,'o_'+n+'.png')).convert('RGBA')
for k in range(5):
    s=Image.new('RGBA',(1732,1070))
    for n,x,y in(('silo',0,0),('siloR',392,0),('belt',784,0),('ring',784,534),('stand',1268,534)):s.paste(P(n+str(k)),(x,y))
    s.save(os.path.join(A,'t%d.webp'%k),'WEBP',quality=74,method=6)
s=Image.new('RGBA',(686,552))
for n,x,y in(('mast1',0,0),('deck1',336,0),('crush1',336,255)):s.paste(P(n),(x,y))
s.save(os.path.join(A,'swap.webp'),'WEBP',quality=78,method=6)
