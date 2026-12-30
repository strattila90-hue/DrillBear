"""Rajzolt állapotkártya a fejlesztésről: python3 tools/progress.py ki.png 80 "kész1|kész2" "hátra1|hátra2". A gép annyira mélyre fúrt, ahány százaléknál a munka tart."""
import sys
from PIL import Image,ImageDraw,ImageFont
O,P=sys.argv[1],max(0,min(100,int(sys.argv[2])));A=[t for t in sys.argv[3].split('|') if t];B=[t for t in(sys.argv[4] if len(sys.argv)>4 else '').split('|') if t]
W,H,TOP,BOT=1080,1350,250,1290;im=Image.new('RGB',(W,H),(32,22,14));d=ImageDraw.Draw(im)
def F(s,b=1):
    for n in(('DejaVuSans-Bold.ttf' if b else 'DejaVuSans.ttf'),):return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/'+n,s)
for i,f in enumerate(('layer_01_uledek','layer_02_uledekes_kozet','layer_03_granit','layer_04_bazalt')):
    t=Image.open('assets/gfx/%s.png'%f).convert('RGB').resize((400,400));h=(BOT-TOP)//4+1
    im.paste(t.crop((0,0,400,h)),(0,TOP+i*h))
im.paste((190,160,120),(0,TOP-14,400,TOP))
y=TOP+(BOT-TOP)*P//100;d.rectangle((140,TOP-14,260,y),fill=(18,12,8));d.rectangle((146,TOP-14,254,y),fill=(40,28,18))
for k in range(TOP+30,y-150,60):d.line((146,k,254,k),fill=(92,66,38),width=5)
d.rounded_rectangle((150,max(TOP-120,y-250),250,y-60),18,fill=(74,70,64),outline=(190,140,70),width=5);d.ellipse((178,y-200,222,y-156),fill=(255,200,90))
d.polygon([(142,y-64),(258,y-64),(236,y-18),(200,y+6),(164,y-18)],fill=(120,112,100),outline=(30,24,18));[d.line((150+i*30,y-62,176+i*18,y-16),fill=(50,44,38),width=6) for i in range(4)]
for k in range(0,101,10):
    yy=TOP+(BOT-TOP)*k//100;d.line((300,yy,345 if k%50 else 370,yy),fill=(255,226,170),width=4)
    if k%50==0:d.text((378,yy-15),'%d%%'%k,font=F(26),fill=(255,226,170),stroke_width=3,stroke_fill=(20,12,6))
d.text((40,40),'DrillBear v8.43',font=F(46),fill=(255,214,140));d.text((40,104),'%d%% kész'%P,font=F(92),fill=(140,240,150))
yy=TOP+10
for t,ok in[(a,1) for a in A]+[(b,0) for b in B]:
    c=(70,194,87) if ok else (120,100,76);d.rounded_rectangle((500,yy,540,yy+40),9,outline=c,width=5,fill=(24,60,30) if ok else None)
    if ok:d.line((508,yy+20,517,yy+30,533,yy+10),fill=(180,255,180),width=6,joint='curve')
    d.text((558,yy+3),t,font=F(28,ok),fill=(255,240,210) if ok else (176,156,128));yy+=74
im.save(O)
