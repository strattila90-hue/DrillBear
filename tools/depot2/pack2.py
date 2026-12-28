"""tónus, kontúr, átlátszó siló-ablak, targonca- és munkás-ívek"""
from pack import *
import numpy as np,json
def op(n):return Image.open(n+'.png').convert('RGBA')
def key(im):
    a=np.array(im).astype(int);r,g,b=a[...,0],a[...,1],a[...,2];k=(r>150)&(b>150)&(g<r*.86)&(g<b*.86)&(abs(r-b)<70);ys,xs=np.where(k);y0,y1=np.percentile(ys,.5),np.percentile(ys,99.5);x0,x1=np.percentile(xs,.5),np.percentile(xs,99.5);return int(x0),int(y0),int(x1)+1,int(y1)+1
def run():
    o={}
    for k in range(8):
        for u in('','u'):o[f'l{k}{u}']=tone(op(f'l{k}{u}'),.9,1.02,1.32)
    for n in('wa','wau','wb','wbu'):o[n]=tone(op(n),.9,1.0,1.4)
    for n in('crod','load'):o[n]=tone(op(n),.9,1,1.2)
    for n in('ws','wd'):
        i=tone(op(n),.9,1,1.25);a=i.getchannel('A');i=Image.merge('RGB',[c.point(lambda v,m=m:int(v if v<95 else 95+(v-95)*m)) for c,m in zip(i.convert('RGB').split(),(.5,.46,.42))]);i.putalpha(a);o[n]=i
    for n in('siloR','silo','hop','belt','post','liftb','spout','ing','roll','stuff','fork','forks'):o[n]=tone(op(n),.82,1.04,1.12)
    for n in list(o):
        if not n.endswith('u'):o[n]=line(o[n])
    w=key(op('silo'));s=o['silo'];s.paste((0,0,0,0),(w[0]-1,w[1]-4,w[2]+1,w[3]+4));print('ablak',[round(v/56,2) for v in w])
    o['town']=tone(op('town'),.75,1.02,1.12);o['wall']=tone(op('wall'),.86,1.0,1.14);o['track']=tone(op('track'),.86,1,1.18)
    g=tone(op('ground'),.85,1.0,1.4);f=Image.new('L',g.size,255);e=112
    for x in range(e):f.paste(int(255*x/e),(x,0,x+1,g.height))
    g.putalpha(f);o['ground']=g
    # targonca: 13 irány × 2 (üres, rakott)
    F=Image.new('RGBA',(13*308,2*212))
    for l in(0,1):
        for k in range(13):F.paste(line(tone(op('ft%d_%02d'%(l,k)),.82,1.04,1.12)),(k*308,l*212))
    o['ft']=F;print('targonca',op('ft0_00').size)
    # sétáló munkás a játék saját képéből: fehér sisak, illetve barna sisak a gép kezelőinek
    W=Image.open(R+'gfx/iso_worker.png').convert('RGBA').crop((0,0,512,128)).resize((1024,256),Image.LANCZOS);o['walk']=W
    a=np.array(W).astype(int);y=np.arange(256)[:,None]*np.ones((1,1024));m=(y<152)&(a[...,:3].max(-1)-a[...,:3].min(-1)<46)&(a[...,:3].max(-1)>90);v=a[...,:3].mean(-1);
    for i,c in enumerate((.82,.47,.22)):a[...,i]=np.where(m,np.clip(v*c*1.12,0,255),a[...,i])
    o['walkb']=Image.fromarray(a.astype('uint8'))
    for k,v in o.items():v.save('o_'+k+'.png')
run()
