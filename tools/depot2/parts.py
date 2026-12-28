from lib import *
import random
def forklift():
    reset(3,.9);m=std()
    box(-.05,.74,2.5,.55,m['ye'],0,1.25,.1);box(-.05,.47,2.5,.14,m['dk'],0,1.3,.02);cyl((-1.38,0,1.05),(-.55,0,1.05),.4,m['cu'],.08);tor(-1.38,0,1.05,.0001,.0001,m['cu'])
    for x in(-1.25,-.95,-.65):cyl((x-.03,0,1.05),(x+.03,0,1.05),.43,m['br'],.01)
    for x in(-1.25,-.95,-.65):
        for a in range(8):ball(x,-.43*math.cos(a*.4-1.2),1.05+.43*math.sin(a*.4-1.2),.028,m['cu'])
    cyl((-1.12,.2,1.3),(-1.12,.2,2.0),.09,m['dk']);cyl((-1.12,.2,1.95),(-1.12,.2,2.08),.13,m['cu'])
    box(-.36,1.12,.3,.62,m['ru'],0,.7,.07,rot=.12);box(-.05,1.03,.6,.12,m['ru'],0,.7,.05)
    for y in(-.55,.55):
        for x,z in((-.5,1.0),(1.02,.95)):cyl((x,y,z),(x+.03,y,2.4),.05,m['dk'])
    box(.27,2.44,1.75,.1,m['dk'],0,1.25,.03);[box(-.4+i*.27,2.52,.06,.06,m['ye'],0,1.25,.01) for i in range(6)]
    cyl((.62,-.1,1.15),(.45,-.1,1.4),.03,m['ch']);tor(.45,-.1,1.4,.16,.025,m['ru'],'z')
    for i in range(5):ball(-.9+i*.45,-.64,.74,.035,m['br'])
    box(.6,.78,.6,.26,m['dk'],-.63,.02,.01);cyl((1.16,-.4,1.18),(1.27,-.4,1.18),.12,m['cu'],.02);cyl((1.26,-.4,1.18),(1.29,-.4,1.18),.09,mat('hl',(1,.9,.6),emit=9))
    for y in(-.42,.42):box(1.4,1.36,.16,2.5,m['st'],y,.13,.02)
    box(1.4,2.56,.18,.12,m['cu'],0,1,.02);box(1.4,.14,.18,.12,m['dk'],0,1,.02);cyl((1.3,0,.2),(1.3,0,1.5),.07,m['cu']);cyl((1.3,0,1.5),(1.3,0,2.4),.04,m['ch'])
    shot('fork',-1.9,0,1.75,2.75,110)
def forks():
    reset(3,.9);m=std();box(.12,.42,.12,.8,m['dk'],0,1,.02);[box(.2,.2+i*.42,.08,.13,m['st'],0,1.05,.02) for i in range(2)];box(.95,.07,1.5,.09,m['ch'],-.3,.14,.02);box(.95,.07,1.5,.09,m['st'],.3,.14,.02);shot('forks',0,0,1.8,.9,110)
def wheel():
    reset(3,.9);m=std();cyl((0,-.2,0),(0,.2,0),.4,m['ru'],.06,64);cyl((0,-.24,0),(0,.1,0),.24,m['cu'],.03,48);cyl((0,-.3,0),(0,0,0),.08,m['br'],.02)
    for i in range(6):a=i*math.pi/3;ball(math.cos(a)*.16,-.25,math.sin(a)*.16,.03,m['dk'])
    for i in range(26):a=i*math.tau/26;box(math.cos(a)*.395,math.sin(a)*.395,.03,.05,m['ru'],0,.42,.01,rot=a)
    shot('wheel',-.43,-.43,.43,.43,130)
def liftb():
    reset(3,.9);m=std();box(0,.17,4,.34,m['st'],0,2.4,.05);box(0,.36,4.05,.06,m['cu'],0,2.45,.01);riv([-1.8+i*.3 for i in range(13)],.17,-1.22,m['br'])
    for x in(-1.25,1.25):
        cyl((x,-.7,.3),(x,-.7,2.1),.24,m['cu'],.03);cyl((x,-.7,2.0),(x,-.7,2.18),.29,m['st'],.02);cyl((x,-.7,.38),(x,-.7,.55),.31,m['st'],.02);cyl((x,-.7,1.2),(x,-.7,1.28),.26,m['br'],.01);cyl((x,.7,.3),(x,.7,2.1),.24,m['dk'],.03)
    cyl((-1.25,-.98,.62),(1.25,-.98,.62),.045,m['br']);cyl((0,-1,.62),(0,-1.1,.62),.2,m['cu'],.02);cyl((0,-1.1,.62),(0,-1.12,.62),.16,mat('dial',(.85,.8,.65),0,.4))
    shot('liftb',-2.1,0,2.1,2.25,90)
    reset(3,.9);m=std();cyl((0,0,0),(0,0,3),.15,m['ch'],.01);shot('rod',-.18,0,.18,3,90)
    reset(3,.9);m=std();cyl((0,0,0),(0,0,1.2),.2,m['cu'],.03);cyl((0,0,1.1),(0,0,1.25),.24,m['st'],.02);cyl((0,-.2,.05),(0,.2,.05),.2,m['st'],.03);shot('barrel',-.27,-.18,.27,1.27,90)
    reset(3,.9);m=std();box(0,-.13,3.5,.26,m['ye'],0,2.3,.04);box(0,-.02,3.5,.05,m['ch'],0,2.3,.01);riv([-1.6+i*.32 for i in range(11)],-.14,-1.17,m['dk']);[box(-1.55+i*.6,-.13,.22,.24,m['ru'],-1.155,.01,0,rot=.6) for i in range(0)];box(-1.7,.1,.1,.35,m['st'],0,2.2,.02);shot('cradle',-1.8,-.3,1.8,.3,90)
def cont():
    reset(3,.9);m=std();w,h=2.75,1.75
    box(w/2,h/2,w-.12,h-.1,m['cu'],0,1.9,.06)
    for z in(.09,h-.1):box(w/2,z,w,.19,m['st'],0,2.02,.03);riv([.14+i*.206 for i in range(13)],z,-1.02,m['br'],.04)
    for x in(.09,.78,1.97,w-.09):box(x,h/2,.17,h,m['st'],0,2.02,.03);[ball(x,-1.02,.35+i*.27,.035,m['br']) for i in range(5)]
    box(w/2,h/2,1.02,.9,m['dk'],-.95,.12,.03);tor(w/2,-1.03,h/2,.27,.05,m['br']);[cyl((w/2-.27*math.cos(a),-1.03,h/2-.27*math.sin(a)),(w/2+.27*math.cos(a),-1.03,h/2+.27*math.sin(a)),.025,m['br']) for a in(0,1.05,2.1)]
    for x in(.4,2.35):tor(x,0,h+.02,.13,.04,m['dk'])
    shot('cont',-.05,-.05,w+.05,h+.2,100)
def belt():
    L=10.7;reset(3,.9);m=std()
    for y in(-.6,.6):
        box(L/2,-.62,L+.9,.13,m['st'],y,.13,.02);box(L/2,.02,L+.9,.16,m['cu'],y,.1,.02);n=12
        for i in range(n):
            a=i*L/n;box(a+L/n/4,-.3,.09,.72,m['st'],y,.08,.01,rot=-.6);box(a+L/n*.75,-.3,.09,.72,m['st'],y,.08,.01,rot=.6)
    box(L/2,.17,L+.3,.08,m['ru'],0,1.05,.02);box(L/2,-.42,L+.3,.05,m['ru'],0,1,.01)
    for i in range(14):x=.35+i*.7;cyl((x,-.66,.04),(x,.5,.04),.085,m['dk']);ball(x,-.68,.04,.045,m['br'])
    shot('belt',-.55,-.75,L+.55,.3,64)
    reset(3,.9);m=std();cyl((0,-.6,0),(0,.6,0),.5,m['dk'],.04,64);cyl((0,-.66,0),(0,0,0),.4,m['cu'],.03,64);cyl((0,-.75,0),(0,0,0),.12,m['br'],.03)
    for i in range(5):a=i*math.tau/5;cyl((math.cos(a)*.25,-.68,math.sin(a)*.25),(math.cos(a)*.25,-.5,math.sin(a)*.25),.085,m['ru'],.01)
    shot('pulley',-.53,-.53,.53,.53,90)
    reset(3,.9);m=std();[box(x,5.2,.14,10.4,m['st'],0,.3,.02) for x in(-.3,.3)];[box(0,.6+i*.95,.95,.09,m['st'],0,.1,.01,rot=.95*(-1)**i) for i in range(11)];box(0,.12,1.1,.24,m['dk'],0,.8);box(0,10.35,.9,.16,m['cu'],0,.6);shot('post',-.6,0,.6,10.5,60)
def ladle():
    reset(1.2,.45);m=std();import bmesh
    # félbevágott üst: a hátsó fele látszik belülről, elöl a vastag fal metszete
    def half(r0,r1,z0,z1,mt,a0,a1,t):
        bm=bmesh.new();n=48;R=[]
        for i in range(n+1):
            a=a0+(a1-a0)*i/n;c,s=math.cos(a),math.sin(a);R.append([bm.verts.new((c*r,s*r,z)) for r,z in((r0,z0),(r1,z1),(r1+t,z1),(r0+t,z0-t))])
        for i in range(n):
            for j in range(4):bm.faces.new((R[i][j],R[i+1][j],R[i+1][(j+1)%4],R[i][(j+1)%4]))
        for q in(R[0],R[-1]):bm.faces.new(q)
        me=bpy.data.meshes.new('h');bm.normal_update();bm.to_mesh(me);o=bpy.data.objects.new('h',me);bpy.context.scene.collection.objects.link(o);o.data.materials.append(mt);sd=o.modifiers.new('e','EDGE_SPLIT');return o
    ref=mat('ref',(.2,.09,.05),0,.9,.4);half(.79,.95,-1.7,0,ref,0,math.pi,.09);half(.88,1.04,-1.72,.02,m['st'],0,math.pi,.1)
    box(0,-1.77,1.85,.16,m['st'],.0,.4,.04)
    for z,r in((-.42,1.12),(-1.32,1.03)):[box(sg*r,z,.16,.2,m['cu'],0,.35,.03) for sg in(-1,1)]
    box(0,.07,2.3,.1,m['cu'],.45,.06,.02)
    for sg in(-1,1):cyl((sg*1.08,-.25,-.35),(sg*1.08,.2,-.35),.17,m['br'],.03)
    lamp(0,-.6,-.6,45,(1,.5,.15),.3);shot('ladle',-1.35,-1.95,1.35,.2,110)
    reset(1.5,.6);m=std();box(0,0,1.9,.42,m['ye'],0,1.1,.06);[box(-.6+i*.4,0,.17,.4,m['ru'],-.56,.01,0,rot=.6) for i in range(4)];[cyl((x,-.62,.22),(x,-.4,.22),.19,m['dk'],.03) for x in(-.65,.65)];[ball(x,-.63,.22,.06,m['br']) for x in(-.65,.65)];cyl((-.4,-.6,-.3),(.4,-.6,-.3),.13,m['dk']);cyl((-.55,-.5,-.3),(-.4,-.5,-.3),.2,m['cu']);cyl((.4,-.5,-.3),(.55,-.5,-.3),.2,m['cu']);shot('trol',-1.05,-.55,1.05,.45,100)
def silo():
    reset(3,.8);m=std();X=0;r=3.1;b=mat('sb',(.2,.235,.27),.6,.45,.2,(.2,.075,.03),ns=.8)
    cyl((0,0,-5.2),(0,0,4.6),r,b,.05,96);cyl((0,0,4.6),(0,0,5.7),r+.12,m['st'],.02,96,1.0);cyl((0,0,5.6),(0,0,6),.95,m['cu'],.03);cyl((0,0,-7.8),(0,0,-5.2),.78,b,.02,96,r);cyl((0,0,-8.0),(0,0,-7.6),.85,m['cu'],.03)
    for z in(4.55,2.1,-.3,-2.7,-5.15):
        cyl((0,0,z-.12),(0,0,z+.12),r+.09,m['cu'],.02,96)
        for i in range(24):a=math.pi*(1+(i+.5)/24);ball(math.cos(a)*(r+.1),math.sin(a)*(r+.1),z,.06,m['br'])
    for i in range(7):
        a=math.pi*(1+(i+.5)/7);cyl((math.cos(a)*(r+.0),math.sin(a)*r,-5.1),(math.cos(a)*r,math.sin(a)*r,4.5),.03,m['dk'],0)
    for sx in(-1,1):
        for y in(-1.6,1.6):box(sx*2.92,-8,.34,6.1,m['st'],y,.34,.03)
        box(sx*2.92,-10.9,.9,.2,m['dk'],0,4)
    for y in(-1.75,):
        cyl((-2.9,y,-10.4),(-1.0,y+.6,-7.4),.09,m['st']);cyl((2.9,y,-10.4),(1.0,y+.6,-7.4),.09,m['st'])
    # nézőablak kerete (a belseje átlátszó lesz)
    box(0,-.2,2.1,8.3,m['cu'],-3.05,.3,.2);box(0,-.2,1.62,7.8,mat('hole',(1,0,1),emit=1),-3.22,.05,.12)
    for i in range(9):[ball(sx*.93,-3.24,-4+i*.95,.055,m['dk']) for sx in(-1,1)]
    # hágcsó
    for x in(2.0,2.5):cyl((x,-2.6,-7),(x,-2.6,5.3),.04,m['ye'])
    for i in range(30):cyl((2,-2.6,-6.8+i*.4),(2.5,-2.6,-6.8+i*.4),.028,m['ye'],0,12)
    for i in range(12):tor(2.25,-2.75,-2.6+i*.65,.42,.025,m['ye'],'z')
    for sx in range(-9,10):cyl((sx*.31,-2.2,4.7),(sx*.31,-2.2,5.35),.022,m['ye'],0,8) if abs(sx)>2 else None
    cyl((-2.9,-2.2,5.35),(-.9,-2.2,5.35),.03,m['ye']);cyl((.9,-2.2,5.35),(2.9,-2.2,5.35),.03,m['ye']);lamp(-2.6,-4.2,3.2,60,(1,.65,.3),.2)
    shot('silo',-3.5,-11,3.5,6.1,56)
def town():
    reset(2.6,.6);m=std();b=tex('b','bld_brick.png',2.4,(.75,.6,.52));rf=tex('r','bld_roof.png',2.4,(.7,.7,.75));p=tex('p','bld_panel.png',2.4,(.75,.7,.68));w=mat('w',(1,.5,.14),emit=1.1)
    def hall(x,wd,h,mt,y=0,n=0):
        box(x,h/2,wd,h,mt,y+2,4,.02);k=max(1,int(wd//1.5))
        for i in range(k):
            a=x-wd/2+(i+.5)*wd/k;box(a,h*.52,.8,1.3,w,y-.01,.05,0);[box(a+d,h*.52,.05,1.3,m['dk'],y-.05,.05,0) for d in(-.4,-.13,.13,.4)];[box(a,h*.52+d,.85,.05,m['dk'],y-.05,.05,0) for d in(-.65,-.2,.25,.65)]
        # fűrészfogas tető
        for i in range(n):
            a=x-wd/2+i*wd/n;u=wd/n;me=bpy.data.meshes.new('t');V=[(a,y,h),(a+u,y,h),(a+u,y,h+1.3)];V+=[(vx,vy+4,vz) for vx,vy,vz in V];me.from_pydata(V,[],[(0,1,2),(3,5,4),(0,2,5,3),(1,4,5,2),(0,3,4,1)]);o=bpy.data.objects.new('t',me);bpy.context.scene.collection.objects.link(o);o.data.materials.append(mt);box(a+u/2,h+.7,(u*u+1.69)**.5+.1,.13,m['dk'],y+2,4.3,.01,rot=math.atan2(1.3,u));box(a+u*.72,h+.42,u*.3,.4,w,y-.01,.05,0)
        box(x,h+.02,wd+.3,.2,m['cu'],y+2,4.3,.02)
    def st(x,h,r):
        cyl((x,1.5,0),(x,1.5,h),r*1.25,b,.02,40,r);cyl((x,1.5,h-.5),(x,1.5,h),r*1.15,m['cu'],.03);[cyl((x,1.5,h*k),(x,1.5,h*k+.15),r*(1.27-.25*k)+.03,m['st'],.01) for k in(.3,.55,.78)]
    st(5,15,.62);st(17,12.5,.5);hall(3,6,5,b,0,4);hall(10.6,8,6.6,p,3,5);hall(17.6,6.4,4.4,b,0,3);cyl((8.3,-1,0),(8.3,-1,3),1.2,m['cu'],.1);cyl((8.3,-1,3),(8.3,-1,3.6),1.2,m['cu'],.05,40,.3)
    cyl((-.2,-.4,5.6),(21,-.4,5.6),.16,m['cu']);view('town',-.6,-.6,21,15.6,48)
def ground():
    s=reset(1.6,.7);m=std();c=mat('cc',(.12,.11,.1),0,.5,.3,(.05,.045,.04),ns=3.5);bpy.ops.mesh.primitive_plane_add(size=1,location=(0,-20,0));o=bpy.context.object;o.scale=(90,40,1);o.data.materials.append(c)
    # beton: nedves foltok, táblák, sáv
    for x in range(-12,13):box(x*3.2,.004,.05,.01,m['ru'],-20,40,0)
    for y in(-6.5,-13):box(0,.004,90,.01,m['ru'],y,.09,0)
    for i in range(34):box(-30+i*1.85,.01,1.15,.012,m['ye'],-3.1,.24,0)
    box(0,.12,90,.3,mat('kb',(.4,.36,.31),0,.9,.35,(.12,.1,.085)),-.9,.4,.04)
    for x in(-13,-5,3,11,19):lamp(x,-6,4.5,300,(1,.62,.3),.4)
    cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.ortho_scale=34;q=bpy.data.objects.new('c',cam);t=math.radians(22);
    # 22°-os rálátás: a talaj mélysége a képen sin(22°)-szoros
    H=5.4;D=H/math.sin(t);q.location=(2,-D/2-.6-50*math.cos(t),50*math.sin(t));q.rotation_euler=(math.pi/2-t,0,0);s.collection.objects.link(q);s.camera=q;s.render.resolution_x=int(34*56);s.render.resolution_y=int(H*56);s.render.filepath=OUT+'ground.png';bpy.ops.render.render(write_still=True)
def more():
    reset(3,.9);m=std();random.seed(2)
    # vágány oldalról, 12 m, ismételhető
    st=[mat('s%d'%i,c,0,.9,.2) for i,c in enumerate([(.2,.17,.15),(.13,.115,.1),(.27,.23,.2)])];wd=mat('sl',(.1,.055,.03),0,.8,.4,(.04,.025,.015))
    for i in range(520):
        x=random.random()*12;z=random.random();[ball(x+k,-1.2+random.random()*.9,-.42-.35*z,.07+random.random()*.07,st[i%3],(1.2,1,.8)) for k in((0,12) if x<.3 else (0,-12) if x>11.7 else (0,))]
    for i in range(16):box(.375+i*.75,-.28,.34,.2,wd,-.6,2,.03);box(.375+i*.75,-.15,.3,.05,m['cu'],-1,.3,.01);ball(.3+i*.75,-1.18,-.12,.035,m['dk'])
    box(6,-.03,14,.06,m['ch'],-1,.12,.01);box(6,-.1,14,.1,m['rs'],-1,.05,0);box(6,-.17,14,.04,m['rs'],-1,.24,.01);shot('track',0,-.8,12,.03,56)
    reset(3,.9);m=std();box(1.3,.775,2.6,1.55,m['dk'],1.6,.1);box(1.3,.05,2.6,.1,m['st'],.8,1.6);box(1.3,1.5,2.6,.1,m['dk'],.8,1.6);[box(x,.775,.1,1.55,m['dk'],.8,1.6) for x in(.05,2.55)]
    for z,w,h,x in((0,2.8,.14,1.3),(1.55,2.8,.14,1.3)):box(x,z,w,h,m['cu'],-.05,.2,.03)
    for x in(-.03,2.63):box(x,.775,.14,1.69,m['cu'],-.05,.2,.03)
    for i in range(7):cyl((.3+i*.33,.1,.2),(.3+i*.33,1.5,.2),.09,m['ch'],.01)
    [ball(-.0+i*.26,-.17,z,.035,m['br']) for i in range(11) for z in(0,1.55)];lamp(1.3,.6,1.2,14,(1,.6,.25),.1);shot('bay',-.12,-.1,2.72,1.65,100)
    reset(3,.9);m=std();box(0,0,1.9,.22,m['cu'],0,1.4,.03);riv([-.8+i*.32 for i in range(6)],0,-.71,m['br']);shot('gate',-1,-.15,1,.15,90)
    reset(3,.9);m=std();
    for j in range(2):
        for i in range(3-j):box(.2+i*.42+j*.21,.15+j*.3,.39,.28,m['st'],0,.9,.05)
    shot('ingot',0,0,1.27,.6,110)
for f in sys.argv[1:]:globals()[f]()
