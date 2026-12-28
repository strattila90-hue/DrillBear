"""A sisakot igazító és a háttal álló bányász pontosítása a kisfilm képein (v7.82). A fej a film saját, közeli arca (m3), kicsinyítve; így mindenhol ugyanaz az ember áll.
Futtatás a tools/film_mach.py után: python3 tools/film_crew.py [kép az ellenőrzéshez.png]. A helyek: data/film.js AT (k6, k6b, m3, hl)."""
import sys,os,io,subprocess
import numpy as np
from PIL import Image,ImageDraw
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets/story/')
BASE='bf3fead'# a két alak a v7.80 képéről indul: ismételt futtatásnál se rakódjon egymásra a javítás
fb=Image.open(R+'fb.webp').convert('RGBA');b0=Image.open(io.BytesIO(subprocess.check_output(['git','-C',R,'show',BASE+':assets/story/fb.webp']))).convert('RGBA');[fb.paste(b0.crop(b),b[:2]) for b in((876,676,952,818),(954,676,1005,818))];fa=Image.open(R+'fa.webp').convert('RGBA')
def cut(im,x,y,w,h):return im.crop((x,y,x+w,y+h))
def small(im,w,h):# előszorzott kicsinyítés, éles szél, sötét körvonal
    a=np.array(im).astype('float32');a[...,:3]*=a[...,3:]/255;c=[np.array(Image.fromarray(a[...,i]).resize((w,h),Image.BOX)) for i in range(4)];al=np.maximum(c[3],1e-3)/255
    return Image.fromarray(np.dstack([np.clip(c[i]/al,0,255) for i in range(3)]+[np.where(c[3]>120,255,0)]).astype('uint8'))
def poly(size,*P):
    m=Image.new('L',size)
    for p in P:ImageDraw.Draw(m).polygon(p,fill=255)
    return m
# ---- k6: a sisakot a fejére húzza ----
K=(876,676,76,142);k=cut(fb,*K);o=k.copy();a=np.array(k);a[:45,16:58]=0;a[:27,14:60]=0
b=Image.fromarray(a);arms=poly(k.size,[(0,60),(0,40),(17,23),(26,21),(28,25),(22,33),(14,50),(12,60)],[(75,62),(75,42),(59,23),(51,21),(49,25),(54,33),(61,50),(63,60)])
arm=o.copy();arm.putalpha(Image.fromarray(np.minimum(np.array(arms),np.array(o)[...,3])))
m3=cut(fa,284,422,226,336);hd=m3.crop((66,0,156,112));q=np.array(hd)
# a fej az állig és a nyakig: az ing alól nem kell semmi
q[np.array(poly(hd.size,[(0,0),(90,0),(90,74),(80,90),(62,96),(34,96),(22,76),(0,64)]))==0]=0
H=small(Image.fromarray(q),40,50)
b.alpha_composite(H,(15,7))
hl=small(cut(fa,344,819,99,73),45,29);b.alpha_composite(hl,(11,0));b.alpha_composite(arm)
# kézfejek a karima szélén
d=ImageDraw.Draw(b)
for x in(12,50):
    d.rounded_rectangle((x,19,x+8,27),2,fill=(222,150,112,255),outline=(58,26,18,255))
    for i in(2,4,6):d.line((x+i,20,x+i,23),fill=(168,98,70,255))
fb.paste(b,K[:2])
# ---- k6b: a sisak pántja és a lámpa teleptartója hátul ----
K2=(954,676,51,142);k=cut(fb,*K2);A=np.array(k)
for y,c in((17,(74,48,30)),(18,(92,60,38)),(19,(52,33,22))):
    on=np.where(A[y,:,3]>0)[0]
    A[y,on[0]+1:on[-1],:3]=c
k=Image.fromarray(A);d=ImageDraw.Draw(k);d.rectangle((17,13,26,20),fill=(60,58,56,255),outline=(20,16,14,255));d.point([(19,15),(24,15)],fill=(196,160,92,255));fb.paste(k,K2[:2])
fb.save(R+'fb.webp',quality=88,method=6,alpha_quality=90);print(os.path.getsize(R+'fb.webp'))
if len(sys.argv)>1:
    z=Image.new('RGB',(1200,860),(80,84,96));
    for i,c in enumerate((cut(fb,*K),cut(fb,*K2))):c=c.resize((c.width*6,c.height*6),0);z.paste(c,(i*600,0),c)
    z.save(sys.argv[1])
