"""DrillBear – v8.26: a bázis homokos udvarának képei (data/yard.js, render/yard.js).
Futtatás (Python 3.13, külön venv): pip install bpy numpy pillow ; python tools/yard/yard.py ground far props pack
ground: a talaj felülről, soronként a játék távlatába (H, D) átszámolva; far: a távoli gyársor, körbeérő; props: az udvar tárgyai árnyékkal.
A munkaképek a YARD_OUT mappába (alap: a rendszer átmeneti mappája) kerülnek. A méretek a data/yard.js számaival egyeznek (tests/v825.js ellenőrzi)."""
import sys,os,math,random,tempfile
HERE=os.path.dirname(os.path.abspath(__file__));OUT=os.environ.get('YARD_OUT',os.path.join(tempfile.gettempdir(),'yard_out'))+'/';os.makedirs(OUT,exist_ok=True);DST=os.path.join(HERE,'..','..','assets','scene','')
import numpy as np
from PIL import Image
H,D=17.,70.                 # a szem magassága és távolsága a sín síkjától (m)
TILE,GW,GH,ZT=48.,1536,352,11.2 # a homok csempéje (m), a kép mérete (képpont), a homok felső széle a képen (m)
TW,TM=128,4.                # a hátrafutó vágány csíkja (képpont, m)
FW,FH,FM,FZ=2048,288,300.,9.    # a gyársor: képméret, valódi szélesség (m), a kép alsó széle (valódi m a talaj alatt)
FPM=FW/FM
# tárgyak: név, bal szél, szélesség, magasság (m), képpont/m
PR=(('cont',-12,26,11,20),('crate',-8,17,5,20),('hall',-16,33,14.5,15),('tower',-7,14,38,13),('pipe',-6,13,3.4,20),('trail',-8,17,5,22))
def ground():
    from kit import scene,sand,obj,mesh,box,mat,ball,shoot,bpy
    ov=8.;ymax=D*ZT/(H-ZT)+2;ppm=24;s=scene(spp=6);random.seed(4);M=sand();bpy.ops.mesh.primitive_plane_add(size=1,location=(0,60,0));o=bpy.context.object;o.scale=(400,400,1);o.data.materials.append(M)
    st=[mat('s1',(.3,.25,.19),0,.9),mat('s2',(.17,.14,.11),0,.9)]
    for i in range(420):y=random.uniform(-1,ymax);q=.05+random.random()**3*.22;ball(random.uniform(-26,34),y,q*.2,q,random.choice(st),(1.4,1,.6))
    shoot(OUT+'top.png',ov/2,ymax/2-1,TILE+ov,ymax+2,ppm,top=1,alpha=False)
    # a vágány felülről, átlátszó háttérrel
    s=scene(spp=8);sl=mat('slp',(.12,.075,.045),0,.9,.2);rl=mat('rail',(.42,.36,.31),.85,.35,.5)
    for i in range(int(ymax/.85)+2):box(0,.05,2.9,.13,sl,-1+i*.85,.27,(0,0,random.uniform(-.015,.015)))
    for u in(-.75,.75):box(u,.19,.13,.16,rl,ymax/2,ymax+4)
    shoot(OUT+'trk.png',0,ymax/2-1,TM,ymax+2,32,top=1)
def far():
    from kit import scene,sand,box,roof,cyl,ball,lattice,mat,std,shoot,bpy
    random.seed(11);s=scene(spp=20);m=std();bpy.ops.mesh.primitive_plane_add(size=1,location=(0,350,0));o=bpy.context.object;o.scale=(1500,900,1);o.data.materials.append(sand())
    f=[mat('f%d'%i,c,.1,.8) for i,c in enumerate([(.16,.17,.18),(.24,.17,.12),(.12,.15,.17),(.25,.24,.22),(.30,.13,.07)])];tr=mat('tree',(.035,.055,.028),0,1)
    J=[]
    for i in range(24):J.append((-150+i*12.5+random.uniform(-3,3),random.uniform(130,215),random.uniform(12,25),random.uniform(6,13),i,random.uniform(1.5,3.5),random.uniform(7,15)))
    T=[(random.uniform(-150,150),random.uniform(235,290),random.uniform(3,6)) for i in range(260)]
    for k in(-1,0,1):
        X=k*FM
        for x,y,w,h,i,r,c in J:
            x+=X;box(x,h/2,w,h,f[i%5],y,16);roof(x,w+1,h,y-8.5,y+1,r,f[(i+1)%4])
            for q in range(int(w/4)):box(x-w/2+2+q*4,h*.6,2,1.4,m['dk'],y-8.05,.1)
            if i%3==0:cyl((x+3,y,h),(x+3,y,h+c),1,f[i%2],16,.7)
        for x,y,h in((-92,125,36),(70,140,31)):lattice(x+X,y,h,8,2.4,m['dk'],.2,10);cyl((x+X,y,h),(x+X,y,h+2),1.6,f[0])
        x=5+X;[cyl((x+a*3,150+b*3,0),(x+a*2.4,150+b*2.4,19),.35,f[0],8) for a in(-1,1) for b in(-1,1)];cyl((x,150,19),(x,150,26),4.6,f[1]);cyl((x,150,26),(x,150,29),4.9,f[0],30,.4)
        for x,y,q in T:ball(x+X,y,q*.8,q,tr,(1,1,1.2))
    P=6;h=FH/FPM;y0=150*math.tan(math.radians(P));shoot(OUT+'far.png',0,h/2-FZ+y0,FM,h,FPM,pitch=P)
    # mélység a párához
    mt=bpy.data.materials.new('dep');mt.use_nodes=True;N=mt.node_tree.nodes;L=mt.node_tree.links;[N.remove(n) for n in list(N)];g=N.new('ShaderNodeNewGeometry');q=N.new('ShaderNodeSeparateXYZ');L.new(g.outputs['Position'],q.inputs[0]);d=N.new('ShaderNodeMath');d.operation='DIVIDE';d.inputs[1].default_value=400;L.new(q.outputs[1],d.inputs[0]);e=N.new('ShaderNodeEmission');L.new(d.outputs[0],e.inputs[0]);u=N.new('ShaderNodeOutputMaterial');L.new(e.outputs[0],u.inputs[0])
    s.view_layers[0].material_override=mt;s.cycles.samples=4;s.cycles.use_denoising=False;s.view_settings.view_transform='Raw';s.view_settings.look='None';s.view_settings.exposure=0;shoot(OUT+'far_z.png',0,h/2-FZ+y0,FM,h,FPM,pitch=P)
def props():
    from kit import scene,box,roof,cyl,cont,lattice,mat,tex,std,shoot,bpy
    def go():
        random.seed(6);scene(spp=28);bpy.ops.mesh.primitive_plane_add(size=300,location=(0,0,0));bpy.context.object.is_shadow_catcher=True;return std()
    def p_cont(m):
        for a in[(-5,2,0,1),(-4.8,2,2.6,4),(1.6,4,0,3),(2,4,2.6,0),(1.8,4,5.2,4),(8.6,3,0,2),(-2,9,0,0),(4.6,10,0,2)]:cont(*a,m,1,random.uniform(-.05,.05))
    def p_crate(m):
        w=tex('wd','bld_wood.png',2,(.9,.75,.6));[box(-6+i*1.95,.75,1.7,1.5,w,1+.2*(i%3),1.6) for i in range(4)];[box(-5+i*1.95,2.2,1.7,1.4,w,1.1,1.6) for i in range(2)]
        for i in range(8):cyl((2.4+i*.72,(i%3)*.9,0),(2.4+i*.72,(i%3)*.9,1.25),.42,mat('br%d'%(i%2),((.09,.14,.08),(.35,.12,.04))[i%2],.4,.5,.4))
    def p_hall(m):
        pn=tex('pn','bld_panel.png',4,(.42,.46,.5),.6,.6,.3);rf=tex('rf','bld_roof.png',3.4,(.52,.46,.4));gt=mat('gate',(.33,.12,.05),.3,.6,.5);gl=mat('gl',(.035,.07,.1),.3,.12)
        box(0,3.9,24,7.8,pn,6,12);roof(0,24.8,7.8,-.4,6,2.4,rf);roof(0,24.8,7.8,12.4,6,2.4,rf);[box(-12+i*4.8,3.9,.45,7.8,m['dk'],-.1,.3) for i in range(6)]
        for i in(0,2,4):box(-9.6+i*4.8,2.4,3.7,4.6,gt,-.1,.15);[box(-9.6+i*4.8,.9+k*.75,3.6,.07,m['dk'],-.2,.05) for k in range(5)]
        for i in range(5):box(-9.6+i*4.8,6.2,3,1.1,gl,-.08,.1)
        for x in(-7,0,7):cyl((x,4,9),(x,4,11.4),.5,m['ch'])
    def p_tower(m):lattice(0,3,31,7,2.2,mat('tw',(.10,.12,.14),.5,.5,.3),.13,10);cyl((-1.7,1.6,31.6),(-1.7,4.4,31.6),1.5,m['dk']);cyl((1.7,1.6,31.6),(1.7,4.4,31.6),1.5,m['dk']);box(0,31,5,.4,m['dk'],3,3)
    def p_pipe(m):
        q=mat('pip',(.25,.16,.1),.6,.6,.6)
        for j,n in enumerate((4,3,2)):
            for i in range(n):cyl((-5,j*.6+i*1.2,.58+j*1.0),(4,j*.6+i*1.2,.58+j*1.0),.55,q);cyl((-5.02,j*.6+i*1.2,.58+j*1.0),(-5,j*.6+i*1.2,.58+j*1.0),.45,m['ru'])
        cyl((5.4,1,1.1),(5.4,2.4,1.1),1.1,tex('wd','bld_wood.png',2,(.9,.75,.6)))
    def p_trail(m):
        box(0,.9,14.5,.3,m['dk'],1,2.5);box(0,.62,14.5,.13,m['ye'],-.28,.08);[cyl((x,-.2,.42),(x,.2,.42),.42,m['ru']) for x in(-6,-4.8,4.6,5.8)];cont(-3.4,1,1.05,0,m);cont(3.2,1.1,1.05,2,m)
    P_={'cont':p_cont,'crate':p_crate,'hall':p_hall,'tower':p_tower,'pipe':p_pipe,'trail':p_trail}
    only=os.environ.get('ONLY','').split(',')   # csak ezek a tárgyak (részletekben futtatáshoz)
    for n,x0,w,h,ppm in PR:
        if only!=[''] and n not in only:continue
        m=go();P_[n](m);shoot(OUT+n+'.png',x0+w/2,h/2-1,w,h,ppm*2,pitch=14)
def warm(a,s=1.):
    """a látványterv melegebb, kontrasztosabb színei; a kékek maradnak"""
    w=np.clip((a[...,:1]-a[...,2:3])*7+.55,.12,1)*s;g=np.clip(a*np.array([1.17,1.03,.80]),0,1);g=g*g*(3-2*g)*.35+g*.65;return a*(1-w)+g*w
load=lambda n:np.asarray(Image.open(OUT+n+'.png'),float)/255
def save(a,n,q):Image.fromarray((a.clip(0,1)*255+.5).astype('uint8')).save(DST+n,quality=q,method=6);print(n,a.shape,os.path.getsize(DST+n)//1024,'KB')
def persp(a,wpx,hpx,ppm):
    """felülnézet -> a távlat sorai: minden sor a hozzá tartozó mélységsáv átlaga; a teteje a messzi szél"""
    n=a.shape[0];o=np.zeros((hpx,a.shape[1],a.shape[2]));c=np.concatenate([np.zeros((1,)+a.shape[1:]),np.cumsum(a[::-1],0)]);Y=lambda z:D*z/(H-z)
    for r in range(hpx):
        z1=ZT*(hpx-r)/hpx;z0=ZT*(hpx-r-1)/hpx;i0=min(n-1,int((Y(z0)+2)*ppm));i1=min(n,max(i0+1,int((Y(z1)+2)*ppm)));o[r]=(c[i1]-c[i0])/(i1-i0)
    return np.stack([np.asarray(Image.fromarray(o[...,k].astype(np.float32)).resize((wpx,hpx),Image.LANCZOS)) for k in range(a.shape[2])],-1)
HAZE=np.array([.70,.745,.77])
def pack():
    a=warm(load('top')[...,:3]);n=round(TILE*24);v=round(8*24);u=np.linspace(0,1,v)[None,:,None];b=a[:,:n].copy();b[:,:v]=b[:,:v]*u+a[:,n:n+v]*(1-u)   # vízszintesen körbeér
    m=b.mean((0,1));lo=np.asarray(Image.fromarray((b*255).astype('uint8')).resize((12,34),Image.BOX).resize((b.shape[1],b.shape[0]),Image.BICUBIC),float)/255;b=np.clip(b-(lo-m)*.55,0,1)      # a nagy foltok gyengítése: ne lássék az ismétlődés
    g=persp(b,GW,GH,24);z=ZT*(GH-np.arange(GH)-.5)/GH;y=D*z/(H-z);f=(1-np.exp(-np.maximum(y-25,0)/190))[:,None,None]*.85;g=g*(1-f)+HAZE*f
    t=load('trk');t[...,:3]*=t[...,3:];t=persp(t,TW,GH,32);t[...,:3]=warm(t[...,:3]/np.maximum(t[...,3:],1e-3));t[...,:3]=t[...,:3]*(1-f)+HAZE*f
    o=np.ones((GH,GW+TW,4));o[:,:GW,:3]=g;o[:,GW:]=t;save(o,'yard_ground.webp',84)
    a=load('far');q=load('far_z')[...,0]*400;f=(1-np.exp(-np.maximum(q-25,0)/190))[...,None]*.85;c=warm(a[...,:3],.8)*(1-f)+HAZE*f;al=a[...,3]*np.clip((FH-np.arange(FH))/(FH*.12),0,1)[:,None]
    al=np.where(q>330,0,al);save(np.concatenate([c,al[...,None]],-1),'yard_far.webp',84)
    x=y=rh=0;P=[];A=Image.new('RGBA',(1024,1024))
    for n,x0,w,h,ppm in sorted(PR,key=lambda p:-p[3]*p[4]):
        im=Image.open(OUT+n+'.png').convert('RGBA');W_,H_=round(w*ppm),round(h*ppm);k=np.asarray(im,float)/255;k[...,:3]=warm(k[...,:3]);e=np.minimum(np.minimum(np.arange(k.shape[1]),np.arange(k.shape[1])[::-1])[None]/(ppm*1.6),np.arange(k.shape[0])[::-1][:,None]/(ppm*1.2)).clip(0,1);k[...,3]=np.where(k[...,3]>.92,k[...,3],np.clip((k[...,3]-.09)/.91,0,1)*e);im=Image.fromarray((k.clip(0,1)*255).astype('uint8'),'RGBA').resize((W_,H_),Image.LANCZOS)
        if x+W_>1024:x=0;y+=rh+4;rh=0
        A.paste(im,(x,y));P.append("%s:F([%d,%d,%d,%d,%g,%g,%g])"%(n,x,y,W_,H_,x0,w,h));x+=W_+4;rh=max(rh,H_)
    A=A.crop((0,0,1024,y+rh));A.save(DST+'yard_props.webp',quality=86,method=6);print('yard_props',A.size,os.path.getsize(DST+'yard_props.webp')//1024,'KB');print(' SPR:F({'+','.join(P)+'})')
for n in sys.argv[1:]:globals()[n]();print('KESZ',n,flush=True)
