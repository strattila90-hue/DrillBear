"""Zárófilm (v8.02): a gép cseréje a kész képlapokon – a gép fej nélkül és az ajtó nyolc kockája (fg), a forgó fej nyolc kockája (fh). A festett háttér, a nézők és a figurák változatlanok.
Futtatás: python3 -m http.server 8000 & node tools/film_mach.js <mappa> && python3 tools/filmfin/mach.py <mappa>. A lapok többi része a BASE változatból jön, ezért ismételhető. Helyek: data/filmfin.js AT."""
import sys,io,os,subprocess,numpy as np
from PIL import Image
S=sys.argv[1].rstrip('/')+'/';OUT='assets/story/fin/';BASE='408e772'
old=lambda n:Image.open(io.BytesIO(subprocess.check_output(['git','show',f'{BASE}:{OUT}{n}.webp']))).convert('RGBA')
KM=.7;X0,Y0=133,50 # léptéke a film_mach.js képéhez; a gép bal felső sarka
def tone(a):# a film színei, esti fényben (mint a tools/film_fin.py mach)
    c=a[...,:3].astype(float);l=(c@[.3,.5,.2])[...,None];cool=np.clip((c[...,2:]-c[...,:1])/28+.75,0,1);v=l/255
    st=255*np.where(v<.62,v*.76,.471+(v-.62)*.62);steel=st*[1.03,.99,.95]*.82+c*(st/np.maximum(l,1))*.18;warm=np.clip((c-l)*1.12+l*.9,0,255);return np.clip((steel*cool+warm*(1-cool))*[1.0,.84,.72],0,255)
def cut(n,b,drop=None):
    a=np.array(Image.open(f'{S}{n}.png').convert('RGBA'));al=np.where(a[...,3]>238,255,0).astype(np.uint8);c=tone(a);q=al>0;e=q&~np.roll(q,5,0);c=np.where(e[...,None],c*.45+np.array([255,150,70])*.55,c) # a lemenő nap a felső éleken
    c=np.clip(c*np.clip(1.12-(np.arange(a.shape[0])[:,None,None]-300)/1500.,.7,1.12),0,255)
    if drop:al[drop[1]:drop[3],drop[0]:drop[2]][:]=0
    x0,y0,x1,y1=b;w,h=round((x1-x0)*KM),round((y1-y0)*KM);c=c[y0:y1,x0:x1];al=al[y0:y1,x0:x1]/255.;rs=lambda z:np.array(Image.fromarray(z.astype(np.float32)).resize((w,h),Image.BOX));A=rs(al)
    return Image.fromarray(np.dstack([np.clip(rs(c[...,k]*al)/np.maximum(A,1/255),0,255) for k in range(3)]+[A*255]).astype(np.uint8))
HB=(1411,205,1653,665) # fogaskoszorú és fej
g=old('fg');g.paste((0,0,0,0),(0,0,1064,553));m=cut('side',(X0,Y0,X0+1520,Y0+790));a=np.array(m);Y,X=np.mgrid[0:m.height,0:m.width];a[(X>=(HB[0]-X0)*KM)&(Y>=(HB[1]-Y0)*KM)&(Y<(HB[3]-Y0-2)*KM)&~((X<(1427-X0)*KM)&(Y<(256-Y0)*KM))]=0 # a fej helye üres, a lámpa ernyője marad
g.paste(Image.fromarray(a),(0,0))
DB=(570,270,772,506)
for i in range(8):g.paste(cut('d%d'%(i+1),DB),(143*i,555))
g.save(OUT+'fg.webp',quality=75,method=6)
o=old('fh');w,h=round((HB[2]-HB[0])*KM),round((HB[3]-HB[1])*KM);t=Image.new('RGBA',(4*(w+2)+164,2*h+2));t.paste(o.crop((736,0,816,340)),(4*(w+2),0));t.paste(o.crop((818,0,898,400)),(4*(w+2)+82,0))
at=[f"ff:['fh',{4*(w+2)+82},0,80,400,1417,238]",f"fe:['fh',{4*(w+2)},0,80,340,-80,290]"]
for i in range(8):
    p=cut('r%d'%i,HB,(1390,160,1427,238));x,y=i%4*(w+2),i//4*(h+2);t.paste(p,(x,y));at.append(f"mh{i}:['fh',{x},{y},{w},{h},{round((HB[0]-X0)*KM)},{round((HB[1]-Y0)*KM)}]")
t.save(OUT+'fh.webp',quality=74,method=6);print(', '.join(at));print({n:os.path.getsize(OUT+n+'.webp') for n in('fg','fh')},t.size)
