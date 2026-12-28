"""Zárófilm (v8.01): a rét széthúzása – a tömeg és a sátrak balra, a színpad jobbra kerül, hogy a gép üres mezőn törjön fel; és a forgó fúrófej képkockái (fh).
Futtatás: python3 -m http.server 8000 & node tools/filmfin/head.js <mappa> && python3 tools/filmfin/field.py <mappa> <az eredeti fm.webp> <az eredeti fg.webp>"""
import sys,os,numpy as np
from PIL import Image,ImageDraw,ImageFilter
S=sys.argv[1].rstrip('/')+'/';OUT='assets/story/fin/'
A=Image.open(sys.argv[2]).convert('RGB');W,H=A.size;DL,DR=240,220
f=np.array(A).astype(float);o=f.copy()
# a mező: a középső, üres rész tükrözve ismételve; soronként a saját fényessége
def grass(x0,x1,y0,y1,s0,s1):
    # a fényesség a mező széléhez igazodik
    w=s1-s0;ix=(np.arange(x0,x1)-x0)%(2*w);ix=np.where(ix<w,ix,2*w-1-ix)+s0;g=f[y0:y1][:,ix];e=f[y0:y1,s0:s0+40] if x0<W/2 else f[y0:y1,s1-40:s1];q=lambda z:np.convolve(np.pad(z,20,'edge'),np.ones(41)/41,'valid');return g*(q(e.mean((1,2)))/np.maximum(q(g.mean((1,2))),1))[:,None,None]
def blend(x0,x1,y0,y1,src,l,r,t=0):
    n=x1-x0;x=np.arange(n);k=np.minimum(np.clip((x+1)/max(l,1),0,1),np.clip((n-x)/max(r,1),0,1))[None,:,None];y=np.arange(y1-y0);k=k*np.clip((y+1)/max(t,1),0,1)[:,None,None];o[y0:y1,x0:x1]=o[y0:y1,x0:x1]*(1-k)+src*k
blend(0,520,352,H,grass(0,520,352,H,500,950),1,60);blend(930,W,352,H,grass(930,W,352,H,500,950),60,1)
# a sátrak mögött sövény, a színpad mögött hegyoldal
blend(90,462,296,356,np.concatenate([f[296:356,660:1032][:, ::-1]],1),30,4,10);n=W-1030;blend(1030,W,236,356,f[236:356,690:690+n],24,1,18)
# a kivágott, arrébb tett tömbök: sátrak + bal tömeg; színpad + jobb tömeg
m=Image.new('L',(W,H),0);d=ImageDraw.Draw(m)
d.polygon([(0,392),(0,H),(0,H),(376,H),(376,408),(452,404),(452,364),(400,314),(396,314),(340,360),(306,360),(216,290),(208,290),(130,358),(130,392)],fill=255)
r=Image.new('L',(W,H),0);d=ImageDraw.Draw(r);d.polygon([(1044,240),(1382,240),(1382,380),(W,380),(W,H),(1060,H),(1010,500),(974,470),(974,388),(1044,388)],fill=255)
def move(mk,dx):
    k=np.array(mk.filter(ImageFilter.GaussianBlur(1.2))).astype(float)/255;g=np.zeros((H,W));g[620:]=np.clip((np.arange(620,H)-620)/60,0,1)[:,None];k=k*(1-g)
    s=np.zeros_like(k);p=np.zeros_like(f)
    if dx<0:s[:,:W+dx]=k[:,-dx:];p[:,:W+dx]=f[:,-dx:]
    else:s[:,dx:]=k[:,:W-dx];p[:,dx:]=f[:,:W-dx]
    o[:]=o*(1-s[...,None])+p*s[...,None]
move(m,-DL);move(r,DR)
# a széthúzott tömegek lába körül halvány árnyék a talajon
Image.fromarray(np.clip(o,0,255).astype(np.uint8)).save(OUT+'fm.webp',quality=66,method=6);print('fm',os.path.getsize(OUT+'fm.webp'))
# ---- a forgó fej: nyolc kocka egy negyed fordulatról, ugyanazzal a tónussal és fénnyel, mint a gép (tools/film_fin.py mach) ----
KM=.7;X0,Y0=133,50;BX=(1393,230,1653,650)
def tone(a):
    c=a[...,:3].astype(float);l=(c@[.3,.5,.2])[...,None];cool=np.clip((c[...,2:]-c[...,:1])/28+.75,0,1);v=l/255
    st=255*np.where(v<.62,v*.76,.471+(v-.62)*.62);steel=st*[1.03,.99,.95]*.82+c*(st/np.maximum(l,1))*.18;warm=np.clip((c-l)*1.12+l*.9,0,255);return np.clip((steel*cool+warm*(1-cool))*[1.0,.84,.72],0,255)
w,v=round((BX[2]-BX[0])*KM),round((BX[3]-BX[1])*KM);sh=Image.new('RGBA',(w*4+170,v*2+2))
# a képszéleken túli sávok: a sátor, a színpad és a tömeg folytatása
k=np.ones((340,80));k[-40:]*=np.linspace(1,0,40)[:,None];k[:8]*=np.linspace(0,1,8)[:,None];sh.paste(Image.fromarray(np.dstack([f[290:630,DL-80:DL],k*255]).astype(np.uint8)),(w*4+8,0));j=np.ones((400,80));j[-40:]*=np.linspace(1,0,40)[:,None];sh.paste(Image.fromarray(np.dstack([f[238:638,W-DR:W-DR+80],j*255]).astype(np.uint8)),(w*4+90,0));print(f"ff:['fh',{w*4+90},0,80,400,{W},238]");print(f"fe:['fh',{w*4+8},0,80,340,-80,290]")
for i in range(8):
    a=np.array(Image.open(f'{S}r{i}.png').convert('RGBA'));al=np.where(a[...,3]>238,255,0).astype(np.uint8);c=tone(a);q=al>0;e=q&~np.roll(q,5,0);c=np.where(e[...,None],c*.45+np.array([255,150,70])*.55,c);yy=np.arange(a.shape[0])[:,None,None];c=c*np.clip(1.12-(yy-300)/1500.,.7,1.12)
    x0,y0,x1,y1=BX;c=np.clip(c,0,255)[y0:y1,x0:x1];al=al[y0:y1,x0:x1].astype(float)/255;rs=lambda z:np.array(Image.fromarray(z.astype(np.float32)).resize((w,v),Image.BOX));A2=rs(al);P2=np.dstack([rs(c[...,k]*al)/np.maximum(A2,1/255) for k in range(3)])
    t=Image.fromarray(np.dstack([np.clip(P2,0,255),A2*255]).astype(np.uint8));x,y=i%4*(w+2),i//4*(v+2);sh.paste(t,(x,y));print(f"mh{i}:['fh',{x},{y},{w},{v},{round((x0-X0)*KM)},{round((y0-Y0)*KM)}]",end=', ')
sh.save(OUT+'fh.webp',quality=74,method=6);print('fh',sh.size,os.path.getsize(OUT+'fh.webp'))
# a gép képéről a fej lekerül: mindig a forgó kockák rajzolják
g=np.array(Image.open(sys.argv[3]).convert('RGBA'));g[round((BX[1]-Y0)*KM):round((BX[3]-Y0)*KM),round((BX[0]-X0)*KM):1064]=0;Image.fromarray(g).save(OUT+'fg.webp',quality=75,method=6);print('fg',os.path.getsize(OUT+'fg.webp'))
