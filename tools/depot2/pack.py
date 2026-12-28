from PIL import Image,ImageFilter,ImageEnhance,ImageChops
import os
H=os.path.dirname(os.path.abspath(__file__));os.chdir(os.path.join(H,'out'));R=os.path.join(H,'..','..','assets','');OL=(20,12,8)
def tone(im,sat=.8,con=1.06,br=1.06):
    a=im.getchannel('A');c=im.convert('RGB')
    # a túl narancs rezet a festett képek barnás rezéhez igazítja
    r,g,b=c.split();c=Image.merge('RGB',(r.point(lambda v:int(v*.95)),g,b.point(lambda v:min(255,int(v*1.12+4)))))
    c=ImageEnhance.Brightness(ImageEnhance.Contrast(ImageEnhance.Color(c).enhance(sat)).enhance(con)).enhance(br);c.putalpha(a);return c
def line(im,w=3):   # sötét kontúr, mint a festett képeken (a méret nem változik)
    p=Image.new('RGBA',im.size,(0,0,0,0));a=im.getchannel('A').filter(ImageFilter.MaxFilter(w)).filter(ImageFilter.GaussianBlur(.5));o=Image.new('RGBA',im.size,OL+(0,));o.putalpha(a);o.alpha_composite(im);return o
def sprites():
    o={}
    for n in['fork','forks','wheel','liftb','barrel','cradle','cont','belt','pulley','post','ladle','trol','bay','gate','ingot','silo','town']:
        im=Image.open(n+'.png').convert('RGBA')
        if n=='silo':
            q=im.load()
            for y in range(im.height):
                for x in range(im.width):
                    r,g,b,a=q[x,y]
                    if r>150 and b>150 and g<r*.86 and g<b*.86 and abs(r-b)<70:q[x,y]=(0,0,0,0)
            hole=Image.new('L',im.size,255);hx=[x for x in range(im.width) if q[x,im.height//3][3]==0 and im.width*.3<x<im.width*.7];hy=[y for y in range(im.height) if q[(hx[0]+hx[-1])//2,y][3]==0 and y<im.height*.7 and y>40];print('ablak',hx[0],hx[-1],hy[0],hy[-1],im.size)
            for y in range(hy[0],hy[-1]+1):
                for x in range(hx[0],hx[-1]+1):q[x,y]=(0,0,0,0)
        im=tone(im,.72 if n=='town' else .8);o[n]=im if n in('town','silo') else line(im)
        if n=='silo':
            s=line(im);q=s.load()
            for y in range(hy[0]+2,hy[-1]-1):
                for x in range(hx[0]+2,hx[-1]-1):q[x,y]=(0,0,0,0)
            o[n]=s
    o['rod']=line(tone(Image.open('rod.png').convert('RGBA'),.6))
    for n in['wall','ground','track']:o[n]=tone(Image.open(n+'.png').convert('RGBA'),.86,1.0,1.12)
    P=Image.open(R+'gfx/base_parts.png').convert('RGBA');g=lambda x,y,w,h:P.crop((x,y,x+w,y+h))
    o['crate']=g(681,869,72,73);o['barl']=g(757,869,46,72);o['cab']=g(271,699,120,162);o['trafo']=g(2,428,283,267);o['boil']=g(426,2,397,287);o['flood']=g(320,869,72,86);o['hook']=g(2,869,44,108);o['rock1']=g(865,699,145,110);o['rock2']=g(196,869,120,93);o['chim']=g(268,2,154,361)
    I=Image.open(R+'gfx/iso_plant.png').convert('RGBA').crop((40,20,300,500));b=I.getbbox();o['hop']=I.crop(b);print('garat',o['hop'].size)
    return o
if __name__=='__main__':
    for k,v in sprites().items():v.save('o_'+k+'.png')
