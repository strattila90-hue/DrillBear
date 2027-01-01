"""DrillBear – v8.43: a telep eleje és a talaj részletei: aknaszáj, darusín, fák, bokrok, fű, kerítés, kapu portával, konténeres teherautó.
Futtatás: python tools/yard/gate.py mouth rail fence gate truck t1 t2 t3 b1 b2 gr pack   (SITE_OUT: munkamappa, SPP: mintaszám; Blender 5: pip install bpy)
Minden kép a játék szeméből készül (17 m magasan, 70 m + a tárgy mélysége távolságból). A pack az assets/scene/yard_gate.webp lapot és a data/yardgate.js SPR sorát adja."""
import sys,os,math,random
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
import importlib.util
_s=importlib.util.spec_from_file_location('dbsite',os.path.join(HERE,'site.py'));S=importlib.util.module_from_spec(_s);_s.loader.exec_module(S)
H,D,OUT=S.H,S.D,S.OUT;SS=1.5
# kép: bal szél, szélesség, alsó, felső szél (m), ennyivel hátrébb áll (m), képpont/m a lapon
Q={'mb':(-4.8,9.6,-1.3,1.6,0,32),'mf':(-4.8,9.6,-1.3,1.6,0,32),'rail':(0,24,-.12,.5,0,32),'fence':(0,24,-.3,3.1,48,22),'gate':(-9.5,24,-.4,8.4,48,26),'truck':(-.6,14.6,-.35,4.9,8,30),
 't1':(-5,10,-.4,10.2,40,18),'t2':(-3.2,6.4,-.4,14.2,40,18),'t3':(-3.6,7.2,-.4,12.2,40,18),'b1':(-3.4,6.8,-.25,2.5,10,26),'b2':(-6.5,13,-.2,1.5,10,26),'gr':(-7,14,-.12,.7,0,30),'gen':(-.8,8.6,-.3,5.6,2,32)}
def catcher():
    from kit import quad,mat
    o=quad([(-60,-30,0),(60,-30,0),(60,60,0),(-60,60,0)],mat('cat',(.5,.4,.3),0,1));o.is_shadow_catcher=True;return o
def leaves(blobs,n,size,cols,seed=3,up=.35):
    """levélhalmaz: véletlen állású, kétháromszöges lapok gömbök héján"""
    from kit import bpy
    R=random.Random(seed);tot=sum(b[3]**2 for b in blobs)
    for ci,c in enumerate(cols):
        V=[];F=[]
        for b in blobs:
            for _ in range(int(n*b[3]**2/tot/len(cols))):
                a=R.uniform(0,6.283);z=R.uniform(-.75,1);q=math.sqrt(max(0,1-z*z));r=b[3]*(R.uniform(.7,1.02) if R.random()<.8 else R.uniform(1,1.28));p=(b[0]+math.cos(a)*q*r,b[1]+math.sin(a)*q*r,b[2]+z*r*(b[4] if len(b)>4 else .85))
                if p[2]<.02:continue
                u=[R.gauss(0,1) for _ in range(3)];w=[R.gauss(0,1) for _ in range(3)];u[2]*=up
                lu=math.sqrt(sum(t*t for t in u)) or 1;lw=math.sqrt(sum(t*t for t in w)) or 1;s=size*R.uniform(.6,1.25);u=[t/lu*s for t in u];w=[t/lw*s*.55 for t in w];k=len(V)
                V+=[tuple(p[i]+e*u[i]+f*w[i] for i in range(3)) for e,f in((-1,0),(0,-1),(1,0),(0,1))];F.append((k,k+1,k+2,k+3))
        me=bpy.data.meshes.new('lv');me.from_pydata(V,[],F);m=bpy.data.materials.new('lf%d'%ci);m.use_nodes=True;N=m.node_tree.nodes;L=m.node_tree.links;p=N['Principled BSDF'];p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=.7
        t=N.new('ShaderNodeBsdfTranslucent');t.inputs[0].default_value=(c[0]*1.5,c[1]*1.4,c[2],1);x=N.new('ShaderNodeMixShader');x.inputs[0].default_value=.35;o=N['Material Output'];L.new(p.outputs[0],x.inputs[1]);L.new(t.outputs[0],x.inputs[2]);L.new(x.outputs[0],o.inputs[0]);me.materials.append(m)
        bpy.context.scene.collection.objects.link(bpy.data.objects.new('lv',me))
def blades(x0,x1,n,h,cols,seed=1,y0=-.5,y1=.6):
    """fűszálak"""
    from kit import bpy
    R=random.Random(seed);cl=[(R.uniform(x0+.6,x1-.6),R.uniform(.25,.9)) for _ in range(int((x1-x0)*1.5))]
    for ci,c in enumerate(cols):
        V=[];F=[]
        for _ in range(n//len(cols)):
            q=R.choice(cl);x=R.gauss(q[0],.32);y=R.uniform(y0,y1);l=h*q[1]*R.uniform(.45,1.1);a=R.uniform(-.5,.5);w=.022+.018*R.random();k=len(V);V+=[(x-w,y,-.02),(x+w,y,-.02),(x+a*l*.35+w*.7,y,l*.6),(x+a*l,y,l),(x+a*l*.35-w*.7,y,l*.6)];F.append((k,k+1,k+2,k+3,k+4))
        me=bpy.data.meshes.new('gr');me.from_pydata(V,[],F);from kit import mat
        me.materials.append(mat('gr%d'%ci,c,0,.8));bpy.context.scene.collection.objects.link(bpy.data.objects.new('gr',me))
G1=[(.10,.18,.035),(.17,.26,.05),(.065,.125,.03)];G2=[(.115,.18,.045),(.20,.26,.07),(.075,.12,.03)];G3=[(.19,.24,.05),(.29,.29,.09),(.11,.16,.035)]
def trunk(h,r,seed=2,br=6):
    from kit import cyl,mat
    R=random.Random(seed);b=mat('bark',(.10,.07,.045),0,.95,.2,(.04,.03,.02));cyl((0,0,-.1),(0,0,h),r,b,12,.45)
    for i in range(br):a=i*2.4;z=h*R.uniform(.45,.9);l=h*R.uniform(.25,.42);cyl((0,0,z),(math.cos(a)*l*.8,math.sin(a)*l*.8,z+l*.75),r*.35,b,8,.4)
def t1():
    R=random.Random(4);trunk(5.2,.3);catcher();B=[(0,0,6.5,2.2)]+[(math.cos(i*2.4)*R.uniform(1.2,2.9),math.sin(i*2.4)*2.0,R.uniform(4.2,8.6),R.uniform(.7,1.35)) for i in range(20)];leaves(B,26000,.17,G1)
def t2():
    trunk(9,.24,3,4);catcher();R=random.Random(12);leaves([(R.uniform(-.55,.55),R.uniform(-.5,.5),1.9+i*.46,(.85*math.sin(.5+i*.093)+.25)*R.uniform(.75,1.1),1.35) for i in range(26)],26000,.14,G2,7)
def t3():
    from kit import cyl,mat
    trunk(11.4,.2,3,0);catcher();R=random.Random(9);V=[]
    for i in range(17):
        z=1.4+i*.6;r=3.1*(1-i/17.6)
        for k in range(max(5,int(15*(1-i/20)))):a=k*6.283/max(5,int(15*(1-i/20)))+i*.7;q=r*R.uniform(.8,1.05);[V.append((math.cos(a)*q*u,math.sin(a)*q*u,z-.35*u*q/3+R.uniform(-.05,.05),.16+.2*(1-u)*r/3+.05,.6)) for u in(.3,.55,.8,1)]
    leaves(V,42000,.13,[(.05,.105,.055),(.08,.15,.07),(.035,.075,.04)],5,.15)
def b1():catcher();leaves([(-2,0,.6,.85),(-.9,.3,1.0,1.15),(.5,0,.8,1.0),(1.7,.2,.6,.8),(2.5,0,.35,.5)],15000,.10,G1,5);blades(-3.2,3.2,900,.6,G3,4)
def b2():catcher();R=random.Random(6);leaves([(-5.6+i*.95,R.uniform(-.2,.3),R.uniform(.22,.5),R.uniform(.38,.68)) for i in range(12)],14000,.08,G2,8);blades(-6.2,6.2,2600,.65,G3,5)
def gr():blades(-6.9,6.9,5200,.62,G3,9,-.25,.25)
def mouth():
    """az akna szája: sötét kút laza földgyűrűvel; a hátsó fele a gép mögé, az elülső elé kerül"""
    from kit import bpy,cyl,mat,ball,box
    R=random.Random(3);so=mat('soil',(.23,.15,.085),0,.95,.6,(.12,.075,.042),ns=2.2);wl=mat('well',(.045,.032,.022),0,1)
    from mathutils import noise,Vector
    def ring(a0,a1,t):
        V=[];F=[];n,m=90,26
        for i in range(n+1):
            a=a0+(a1-a0)*i/n
            for j in range(m+1):
                u=j/m;r=2.42+u*(1.75+.35*noise.noise(Vector((math.cos(a)*1.7,math.sin(a)*1.7,3))));x,y=math.cos(a)*r,math.sin(a)*r;h=(math.sin(min(1,u*1.7)*math.pi/2)*(1-u)**1.25)*.95;h=h*(.7+.75*noise.noise(Vector((x*.9,y*.9,1))))+.10*noise.noise(Vector((x*3.3,y*3.3,5)))*(1-u)+.05*noise.noise(Vector((x*8,y*8,2)))*(1-u);V.append((x,y,h-.05*u-(.25 if j==0 else 0)))
        for i in range(n):
            for j in range(m):k=i*(m+1)+j;F.append((k,k+m+1,k+m+2,k+1))
        me=bpy.data.meshes.new('rg');me.from_pydata(V,[],F);me.materials.append(so);[setattr(p,'use_smooth',True) for p in me.polygons];o=bpy.data.objects.new('rg',me);bpy.context.scene.collection.objects.link(o)
        for i in range(46):
            a=R.uniform(a0,a1);r=R.uniform(2.6,4.5);s=R.uniform(.05,.2)*(1.2-(r-2.6)/3);o=box(math.cos(a)*r,s*.25+max(0,.5*(1-(r-2.42)/1.8)),s*2,s*1.3,so,math.sin(a)*r,s*1.7,(R.uniform(-.5,.5),R.uniform(-.5,.5),R.uniform(0,3)));b=o.modifiers.new('b','BEVEL');b.width=.3;b.segments=2
    def back():
        me=bpy.data.meshes.new('w');n=48;V=[(math.cos(a)*2.44,math.sin(a)*2.44,z) for i in range(n+1) for a in[math.pi*i/n] for z in(.12,-9)];me.from_pydata(V,[],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(n)]);me.materials.append(wl);bpy.context.scene.collection.objects.link(bpy.data.objects.new('w',me));ring(0,math.pi,1)
    S.tag('mb',back);S.tag('mf',lambda:ring(-math.pi,0,0));return('mb','mf')
def rail():
    """darusín: betongerenda, talpfák nélkül, acél sínnel; 24 m-enként ismétlődik"""
    from kit import box,mat
    c=S.conc;box(12,.02,24.2,.2,c,0,1.0);[box(i*3+1.5,.03,.06,.202,S.black,0,1.02) for i in range(8)];st=mat('rl',(.16,.16,.17),.8,.35,.35);box(12,.16,24.2,.08,S.dk,0,.34);box(12,.25,24.2,.14,st,0,.07);box(12,.33,24.2,.06,mat('rh',(.45,.46,.48),.9,.25),0,.15)
    for i in range(32):[box(i*.75+.375,.17,.2,.1,S.dk,y,.12) for y in(-.2,.2)]
def fence():
    from kit import box,cyl,mat
    catcher();pc=mat('pc',(.30,.28,.25),0,.9,.25,(.16,.13,.1));g=mat('fg',(.045,.06,.055),.5,.5,.35);box(12,.18,24.4,.44,pc,0,.26)
    for i in range(9):box(i*3,1.35,.24,2.8,pc,0,.24);box(i*3,2.8,.32,.12,pc,0,.32)
    for z in(.55,2.35):box(12,z,24.4,.09,g,0,.07)
    for i in range(80):cyl((i*.3+.15,0,.4),(i*.3+.15,0,2.62),.028,g,6)
def gate():
    from kit import box,cyl,mat,tex,quad
    catcher();pc=S.conc;br=S.brick;g=mat('gg',(.05,.07,.10),.6,.45,.3);ye=S.m['ye']
    for s in(-1,1):
        x=s*5.4;box(x,2.7,1.15,5.4,br,0,1.15);box(x,.25,1.4,.5,pc,0,1.4);box(x,5.45,1.4,.22,pc,0,1.4);S.hazard(x-.55,1.1,1.0,-.62,.34)
        cyl((x,-.62,4.3),(x,-.95,4.5),.05,S.black,8);box(x,4.42,.34,.2,S.black,-1.0,.3)
        # nyitott kapuszárny, hátrafelé
        for i in range(15):cyl((s*(4.75-i*.10),.1+i*.32,.2),(s*(4.75-i*.10),.1+i*.32,2.9),.035,g,6)
        for z in(.35,1.5,2.8):cyl((s*4.75,.1,z),(s*3.35,4.6,z),.05,g,8)
    # rácsos áthidaló, tábla
    for z in(5.75,7.35):
        for y in(-.35,.35):cyl((-5.6,y,z),(5.6,y,z),.08,g,8)
    for i in range(12):a=-5.6+i*11.2/12;[cyl((a,y,5.75 if i%2 else 7.35),(a+11.2/12,y,7.35 if i%2 else 5.75),.05,g,6) for y in(-.35,.35)]
    box(0,6.55,8.6,1.35,S.dk,-.5,.12);box(0,6.55,8.36,1.12,S.sign,-.56,.06);[cyl((k,-.5,7.3),(k,-1.1,7.6),.04,S.black,6) for k in(-3,0,3)];[box(k,7.58,.5,.12,S.black,-1.15,.25) for k in(-3,0,3)]
    # porta
    box(9.2,1.55,3.6,2.9,S.panel,.6,3);box(9.2,.15,3.9,.3,pc,.6,3.3);box(9.2,3.1,4.3,.2,S.dk,.4,3.8);S.win(7.85,1.25,2.7,1.1,3,S.glass,-.95);box(9.2,2.75,3.6,.3,S.sign,-.95,.08)
    # sorompó: félig felhúzva
    cyl((6.6,-1.4,0),(6.6,-1.4,1.1),.2,ye,12);n=9
    for i in range(n):a=math.radians(158);p=lambda t:(6.6+math.cos(a)*t,-1.4,1.0+math.sin(a)*t);cyl(p(i*.75),p(i*.75+.75),.075,S.white if i%2 else mat('rd',(.36,.03,.02),.1,.5),8)
    [cyl((x,-1.6,0),(x,-1.6,.9),.13,ye,10) for x in(-7.4,-6.6,12,13)]
def truck():
    from kit import box,cyl,mat,cont,ball
    catcher();bk=S.black;cb=mat('cab',(.30,.085,.03),.2,.45,.35);st=S.dk
    box(6.8,1.0,12.2,.28,st,0,.9);box(6.8,1.18,9.4,.14,st,1.1,2.4) if 0 else None;box(8.2,1.22,9.8,.16,st,0,2.5)
    for x in(1.35,4.2,5.4,9.6,10.8,12.0):
        for y in(-1.05,1.05):cyl((x,y-.2,.5),(x,y+.2,.5),.5,bk,24);cyl((x,y-.22,.5),(x,y+.22,.5),.24,S.steel,14)
    box(1.5,1.75,2.4,1.9,cb,0,2.4);box(1.75,2.85,1.9,.5,cb,0,2.3);box(.28,1.0,.24,.5,bk,0,2.4);box(1.35,2.35,1.2,.72,S.glass,-1.21,.04);box(1.35,1.35,.05,1.4,bk,-1.215,.02);box(2.05,1.35,.05,1.6,bk,-1.215,.02);box(.27,2.35,.05,.75,S.glass,0,2.1);cyl((2.9,-.9,1.2),(2.9,-.9,3.6),.09,S.steel,10);cyl((3.6,-1.1,.75),(5.0,-1.1,.75),.3,S.steel,16) if 0 else None;box(3.1,.75,.9,.5,S.steel,-1,.6)
    for i,(x,c) in enumerate(((6.4,0),(11.0,3))):
        o=set(bpy_objs());cont(x+.1,0,1.3,c,S.m,.0+1 if i==0 else .52)
def gen():
    """aggregátor: konténeres generátor talpon, hűtőrács ventilátorral, kipufogó, kapcsolószekrény"""
    from kit import box,cyl,mat
    from lib import tor
    catcher();g=mat('gn',(.075,.13,.085),.25,.55,.35);bk=S.black;st=S.dk
    box(3.5,.16,7.4,.32,S.conc,0,2.9);box(3.5,.42,7,.2,st,0,2.4);box(3.4,1.75,6.6,2.5,g,0,2.3);box(3.4,3.06,6.8,.14,st,0,2.5)
    for i in range(12):box(.45+i*.54,1.75,.07,2.3,g,-1.17,.05)
    box(1.35,1.6,1.5,1.9,g,-1.2,.07);[box(1.35,.95+i*.2,1.25,.07,bk,-1.25,.05) for i in range(7)]
    box(5.55,1.75,1.8,1.9,st,-1.2,.1);cyl((5.55,-1.24,1.75),(5.55,-1.3,1.75),.78,bk,32);tor(5.55,-1.3,1.75,.78,.05,S.steel);tor(5.55,-1.3,1.75,.42,.025,S.steel)
    for a in range(5):
        t=a*1.2566;box(5.55+math.cos(t)*.38,1.75+math.sin(t)*.38,.62,.2,S.steel,-1.28,.03,(0,-t,0))
    cyl((5.55,-1.33,1.75),(5.55,-1.24,1.75),.14,S.m['ye'],16);box(3.35,1.9,1.1,1.5,S.dk,-1.22,.1);box(3.35,2.25,.8,.4,S.glass,-1.29,.03);[cyl((3.05+i*.3,-1.27,1.62),(3.05+i*.3,-1.33,1.62),.07,c,12) for i,c in enumerate((S.m['ye'],mat('rk',(.4,.03,.02),.1,.5),S.white))]
    S.hazard(.15,6.5,.62,-1.18,.18);cyl((2.2,.2,3.1),(2.2,.2,4.9),.14,S.steel,16);cyl((2.2,.2,3.4),(2.2,.2,4.3),.27,S.steel,20);cyl((2.2,.2,4.85),(2.05,.2,5.2),.15,S.steel,16);[tor(x,0,3.2,.16,.04,S.steel) for x in(.6,6.2)]
def bpy_objs():
    from kit import bpy
    return bpy.context.scene.objects
def build(n):
    from kit import bpy
    S.setup(0);r=globals()[n]();L=r if isinstance(r,tuple) else(n,)
    for k in L:
        x0,w,z0,z1,y,p=Q[k];S.cam(0 if k[0] in'mtbg' and k!='gate' else x0+w/2,z0,z1,x0,x0+w,D+y,H,p*SS)
        if len(L)>1:S.shot(OUT+'g_%s.png'%k,k)
        else:bpy.context.scene.render.filepath=OUT+'g_%s.png'%k;bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    for n in sys.argv[1:]:
        if n=='pack':import gate_pack;gate_pack.run()
        else:build(n)
        print('KESZ',n,flush=True)
