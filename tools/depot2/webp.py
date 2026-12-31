"""A Depó 2.0 kész képei: a rail.py / wall.py / yard.py / parts.py kimenetéből (o_*.png, tömörítve pack.py, pack2.py) a játék WebP-képei.
Futtatás: python3 tools/depot2/webp.py <mappa az o_*.png képekkel> [<mappa a mach.png, silo.png képekkel>]
Az emberek, a lemezsor, a kis tárgyak és a targonca lapja (life.webp, ft.webp): man.py, life.py, life_pack.py.
A fokozatok lapjai (t0..t4, w0..w4, swap): tippler.py, oblique.py, majd oblique_pack.py.
Kimenet: assets/depot2/*.webp (a lista: data/depot2.js IMG, sw.js DEP2_PRE)."""
import os,sys
from PIL import Image
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..');O=os.path.join(R,'assets','depot2');os.makedirs(O,exist_ok=True)
Z=sys.argv[1];M=sys.argv[2] if len(sys.argv)>2 else None
N=[*['l%d%s'%(n,u) for n in range(8) for u in('','u')],'wa','wau','wb','wbu','ws','wd','crod','load','post','spout','roll','stuff','fork','forks','town','wall','ground','track','wheel','cont','pulley','ladle','trol','bay','barl','cab','trafo','rock2','chim']
def enc(im,n,q=80,w=None):
    if w and im.width>w:im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    im.save(os.path.join(O,n+'.webp'),'WEBP',quality=q,method=6)
for k in N:
    i=Image.open(os.path.join(Z,'o_'+k+'.png')).convert('RGBA')
    if k=='town':                       # a gyárablakok meleg fénye
        q=i.load()
        for y in range(i.height):
            for x in range(i.width):
                r,g,b,a=q[x,y]
                if r>190 and g>170 and b>140:q[x,y]=(255,int(g*.76),int(b*.42),a)
    enc(i,k)
if M:
    m=Image.open(os.path.join(M,'mach.png')).convert('RGBA').crop((0,0,1573,846));p=m.load()   # tartalék gépkép (WebGL nélkül)
    for y in range(250):
        for x in range(300,480):
            if y<118 and x>326 or p[x,y][3]<250:p[x,y]=(0,0,0,0)
    for y in range(640,846):
        for x in range(m.width):
            if p[x,y][3]<235:p[x,y]=(0,0,0,0)
    enc(m,'mach',78,1100)
    enc(Image.open(os.path.join(M,'silo.png')).convert('RGBA'),'icoS',82,90)
b=Image.open(os.path.join(Z,'o_belt.png')).convert('RGBA');enc(b.crop(b.getbbox()),'icoB',82,120)
print(len(os.listdir(O)),'kép',sum(os.path.getsize(os.path.join(O,f)) for f in os.listdir(O))//1024,'KB')
