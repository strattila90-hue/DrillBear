from lib import *
import json,random
def mm():
    m=std();m.update(ir=mat('ir',(.075,.07,.068),.75,.45,.3,(.17,.07,.03)),rst=mat('rst',(.2,.09,.05),.45,.6,.55,(.09,.04,.02)),bk=mat('bk',(.03,.032,.036),.7,.32,.08),gr=mat('gr',(.17,.18,.18),.55,.5,.3,(.2,.09,.04)),bz=mat('bz',(.2,.115,.065),.9,.34,.15,(.06,.04,.03)),gls=mat('gls',(.05,.08,.1),.3,.08),wrm=mat('wrm',(1,.42,.08),emit=.5),hl=mat('hl',(1,.9,.6),emit=7),wd=tex('wd','bld_wood.png',1.5,(.8,.65,.5)));return m
def loft(S,mt,n=28):
    """S: (x, félszélesség, alja, teteje, kerekség 2..9)"""
    import bmesh
    bm=bmesh.new();R=[]
    for x,w,z0,z1,e in S:
        r=[]
        for i in range(n):
            a=math.tau*(i+.5)/n;c,s=math.cos(a),math.sin(a);r.append(bm.verts.new((x,w*math.copysign(abs(c)**(2/e),c),(z0+z1)/2+(z1-z0)/2*math.copysign(abs(s)**(2/e),s))))
        R.append(r)
    for a,b in zip(R,R[1:]):
        for i in range(n):bm.faces.new((a[i],b[i],b[(i+1)%n],a[(i+1)%n]))
    bm.faces.new(R[0]);bm.faces.new(R[-1]);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);me=bpy.data.meshes.new('l');bm.to_mesh(me);o=bpy.data.objects.new('l',me);bpy.context.scene.collection.objects.link(o);o.data.materials.append(mt)
    for p in me.polygons:p.use_smooth=True
    q=o.modifiers.new('e','EDGE_SPLIT');q.split_angle=math.radians(38);return o
GY=.6   # a sínszál féltávolsága
def under(m,W,L,H=.72,x0=.15):   # alváz, túloldali kerekek, tengelyek
    box(L/2,H,L-x0*2,.2,m['ir'],0,.8,.02)
    for x,r,k in W:
        cyl((x,GY-.05,r),(x,GY+.06,r),r,m['dk'],.02,48);cyl((x,GY-.1,r),(x,GY-.05,r),r*.8,m['rs'],.02,40);cyl((x,-GY,r),(x,GY,r),.07,m['ir'])
def ends(m,L,z=.82):    # ütközőgerenda, ütköző, kapocs
    for x,d in((.06,-1),(L-.06,1)):
        box(x,z,.14,.34,m['rst'],0,1.9,.03)
        for y in(-.62,.62):cyl((x,y,z),(x+d*.24,y,z),.06,m['ir']);cyl((x+d*.22,y,z),(x+d*.27,y,z),.15,m['ir'],.02)
        cyl((x,0,z-.03),(x+d*.27,0,z-.05),.05,m['ir'])
def boil(m,x0,x1,z,r,c,band,n=5):
    cyl((x0,0,z),(x1,0,z),r,c,.04,64)
    for i in range(n+1):x=x0+.06+(x1-x0-.12)*i/n;cyl((x-.028,0,z),(x+.028,0,z),r+.018,band,.005,64)
def rv(m,x0,x1,n,z,y,k='br',r=.022):
    for i in range(n):ball(x0+(x1-x0)*i/max(1,n-1),y,z,r,m[k],(1,.6,1))
def steam(m,L,W,c,tr,cab,big):
    bz=1.86 if not big else 1.98;r=.56 if not big else .68;xc=1.75 if not big else 1.95;zb=1.2 if not big else 1.3
    box(L/2,zb,L-.2,.07,m['ir'],0,2.0,.01);box(L/2,zb-.07,L-.25,.09,tr,-.99,.03,.01);rv(m,.4,L-.4,int(L*4),zb-.07,-1.01,'dk')
    boil(m,xc,L-.75,bz,r,c,tr,5 if not big else 6);cyl((L-.8,0,bz),(L-.28,0,bz),r+.03,m['bk'],.03,64);cyl((L-.28,0,bz),(L-.22,0,bz),r*.82,m['ir'],.03,48);rv(m,L-.74,L-.36,4,bz+.15,-r-.03,'br');rv(m,L-.74,L-.36,4,bz-.25,-r+.05,'br')
    # kémény, gőzdóm, homokdóm, szelep
    q=L-.55;top=3.12;cyl((q,0,bz+r-.1),(q,0,top-.1),.15,m['bk'],.01,40,.18);cyl((q,0,top-.16),(q,0,top),.22,tr,.03,40,.25);cyl((q,0,bz+r-.08),(q,0,bz+r+.05),.24,m['bk'],.03,40,.17)
    for x,h,rr in((xc+(L-xc)*.34,.36,.24),(xc+(L-xc)*.58,.24,.19)):cyl((x,0,bz+r-.12),(x,0,bz+r+h*.55),rr,tr,.02,40);ball(x,0,bz+r+h*.55,rr*.98,tr,(1,1,.7))
    for d in(0,.13):cyl((xc+.22+d,0,bz+r-.05),(xc+.22+d,0,bz+r+.26),.035,m['br'])
    # vezetőfülke: elöl-hátul fal, ablak, ívelt tető
    x0,x1=.2,xc;h=2.72;w=1.86
    box((x0+x1)/2,(zb+1.95)/2+.02,x1-x0,1.95-zb,cab,0,w,.03);box(x1-.04,(h+zb)/2,.08,h-zb,cab,0,w,.02);box(x0+.05,(h+1.95)/2,.09,h-1.95,cab,0,w,.02);box((x0+x1)/2,(h+1.95)/2,.09,h-1.95,cab,-w/2+.03,.05,.01);box((x0+x1)/2,h-.06,x1-x0,.13,cab,-w/2+.03,.05,.01)
    box((x0+x1)/2,2.3,x1-x0-.1,.7,m['dk'],.75,.1,0);box((x0+x1)/2,2.02,x1-x0+.02,.05,tr,-w/2+.01,.06,.01);rv(m,x0+.08,x1-.08,9,1.3,-w/2-.005);rv(m,x0+.08,x1-.08,9,1.9,-w/2-.005);box((x0+x1)/2,1.6,.62,.34,tr,-w/2-.0,.03,.01);box((x0+x1)/2,1.6,.54,.26,m['bk'],-w/2-.01,.03,.01)
    loft([(x0-.16,1.06,h-.22,h+.24,2.4),(x1+.12,1.06,h-.22,h+.24,2.4)],m['bk'] if tr is not m['rst'] else m['ir']);box((x0+x1)/2-.02,h-.0,x1-x0+.3,.05,tr,-1.03,.04,.01);lamp((x0+x1)/2,.2,2.4,8,(1,.6,.25),.1)
    # vízszekrény / cső / kapaszkodó
    if not big:box(xc+(L-xc)*.36,1.55,(L-xc)*.52,.62,c,-.8,.36,.05);rv(m,xc+(L-xc)*.13,xc+(L-xc)*.59,9,1.8,-.99);rv(m,xc+(L-xc)*.13,xc+(L-xc)*.59,9,1.3,-.99)
    else:
        cyl((xc+.1,-.78,1.62),(L-1.5,-.78,1.62),.13,tr);cyl((L-1.95,-.86,1.35),(L-1.95,-.86,1.95),.17,m['ir'],.03);cyl((L-1.95,-.86,1.6),(L-1.95,-.86,1.68),.2,tr,.01)
    cyl((xc,-r*.86,bz+r*.62),(L-.4,-r*.86,bz+r*.62),.022,m['br']);[ball(xc+.3+i*(L-xc-.9)/4,-r*.84,bz+r*.62,.04,m['br']) for i in range(5)]
    cyl((L-1.05,-.45,bz-.35),(L-.9,-.8,.95),.07,tr)
    # henger, keresztfej, lámpa, lépcső
    x=L-1.0;cyl((x-.36,-.9,.62),(x+.36,-.9,.62),.24,c if big else m['ir'],.03,48);cyl((x+.32,-.9,.62),(x+.4,-.9,.62),.27,tr,.02,48);cyl((x-.4,-.9,.62),(x-.32,-.9,.62),.27,tr,.02,48);cyl((x-.3,-.9,.95),(x+.3,-.9,.95),.12,m['ir'],.02);box(x-.8,.75,.8,.05,m['ch'],-.92,.08,.01)
    cyl((L-.35,0,bz+r+.0),(L-.35,0,bz+r+.1),.05,m['dk']);cyl((L-.45,0,bz+r+.2),(L-.2,0,bz+r+.2),.13,tr,.02);cyl((L-.21,0,bz+r+.2),(L-.18,0,bz+r+.2),.11,m['hl'],0)
    for z in(.35,.7):box(.55,z,.42,.05,m['ir'],-1,.25,.01)
    for d in(-.2,.2):box(.55+d,.75,.04,.85,m['ir'],-1.05,.05,.01)
    if big:loft([(L-.02,.8,.12,.62,6),(L+.3,.35,.1,.3,6)],m['ir'])
def bogie(m,xs,r):
    a,b=min(xs)-.4,max(xs)+.4;c=(a+b)/2;box(c,r+.12,b-a,.15,m['ir'],-.84,.1,.03)
    for x in xs:box(x,r,.3,.36,m['ir'],-.86,.14,.04);cyl((x,-.95,r),(x,-.86,r),.1,m['rs'],.02)
    for x in(c-.13,c+.13):[tor(x,-.84,r-.12+i*.07,.075,.018,m['rs'],'z') for i in range(5)]
def grille(m,x,z,w,h,y,n=7):
    box(x,z,w,h,m['bk'],y+.0,.03,.01);[box(x,z-h/2+h*(i+.5)/n,w*.94,h/n*.35,m['gr'],y-.02,.03,.005) for i in range(n)]
def rail(m,x0,x1,z0,z1,y,k,n=4):
    cyl((x0,y,z1),(x1,y,z1),.02,m[k]);cyl((x0,y,(z0+z1)/2),(x1,y,(z0+z1)/2),.014,m[k]);[cyl((x0+(x1-x0)*i/n,y,z0),(x0+(x1-x0)*i/n,y,z1),.018,m[k]) for i in range(n+1)]
def win(m,x,z,w,h,y):box(x,z,w+.1,h+.1,m['bk'],y,.04,.03);box(x,z,w,h,m['gls'],y-.02,.03,.02);box(x-w*.1,z+h*.12,w*.55,h*.5,m['wrm'],y-.03,.02,.01)
def hazard(m,x0,x1,z,h,y):
    box((x0+x1)/2,z,x1-x0,h,m['ye'],y,.02,.005);n=int((x1-x0)/h/1.6)
    for i in range(n):
        x=x0+(i+.5)*(x1-x0)/n;me=bpy.data.meshes.new('h');w=h*.42;me.from_pydata([(x-w,y-.015,z-h/2),(x,y-.015,z-h/2),(x+w,y-.015,z+h/2),(x,y-.015,z+h/2)],[],[(0,1,2,3)]);o=bpy.data.objects.new('h',me);bpy.context.scene.collection.objects.link(o);o.data.materials.append(m['ru'])
# név: hossz, kerekek [x, sugár, küllős], hajtókar sugara (0 = nincs rúd), dugattyú x, füst helye
T=[('l0',5.8,[(2.15,.46,1),(3.3,.46,1)],.17,4.8,[5.25,3.15]),('l1',7.4,[(2.2,.5,1),(3.35,.5,1),(4.5,.5,1),(6.9,.3,0)],.19,6.4,[6.85,3.15]),('l2',8.3,[(.75,.36,0),(2.35,.56,1),(3.6,.56,1),(4.85,.56,1),(6.55,.32,0),(7.75,.32,0)],.21,7.3,[7.75,3.15]),
 ('l3',6.2,[(1.3,.44,0),(3.1,.44,0),(4.9,.44,0)],.15,0,[2.6,2.75]),('l4',7.9,[(1,.42,0),(2.1,.42,0),(5.8,.42,0),(6.9,.42,0)],0,0,[2.4,3.0]),('l5',7.6,[(1,.45,0),(2.2,.45,0),(5.4,.45,0),(6.6,.45,0)],0,0,None),('l6',9.2,[(1.2,.4,0),(2.3,.4,0),(6.2,.4,0),(7.3,.4,0)],0,0,None),('l7',8.2,[(1,.4,0),(2.1,.4,0),(6,.4,0),(7.1,.4,0)],0,0,None)]
def loco(i):
    reset(3,.95);m=mm();n,L,W,*_=T[i];under(m,W,L);U=objs();ends(m,L)
    if i==0:steam(m,L,W,m['rst'],m['rst'],m['rst'],0)
    if i==1:steam(m,L,W,m['bk'],m['br'],m['cu'],0)
    if i==2:steam(m,L,W,m['bz'],m['cu'],m['bz'],1)
    if i==3:   # dízel tolató: fülke hátul, hosszú gépház
        box(L/2,1.05,L-.15,.12,m['ir'],0,1.95,.02);hazard(m,.1,L-.1,.93,.16,-.985);box(3.75,1.7,3.9,1.2,m['gr'],0,1.35,.08);box(3.75,2.32,3.7,.08,m['ir'],0,1.0,.03);box(1.15,1.95,1.5,1.75,m['gr'],0,1.8,.06);loft([(.3,.98,2.65,3.0,2.6),(2.0,.98,2.65,3.0,2.6)],m['rst'])
        win(m,.85,2.25,.45,.55,-.9);win(m,1.5,2.25,.45,.55,-.9);[grille(m,2.5+j*.62,1.75,.5,.8,-.68) for j in range(4)];grille(m,5.2,1.75,.7,.9,-.68,9);cyl((2.6,.0,2.3),(2.6,0,2.75),.1,m['ir']);cyl((2.6,0,2.68),(2.6,0,2.78),.13,m['cu'],.01);cyl((3.0,-.85,1.25),(4.2,-.85,1.25),.17,m['rst'],.04);rail(m,2.1,6.05,1.1,1.75,-.95,'ye',6);rv(m,2,5.6,18,2.2,-.68,'br');cyl((5.7,-.4,2.05),(5.78,-.4,2.05),.13,m['br'],.02);cyl((5.76,-.4,2.05),(5.8,-.4,2.05),.1,m['hl'],0)
        for x in(1.3,3.1,4.9):box(x,.44,.34,.36,m['ir'],-.86,.1,.03)
        box(3.1,.75,4.2,.14,m['ir'],-.84,.08,.02)
    if i==4:   # fővonali dízel
        box(L/2,1.02,L-.15,.16,m['ir'],0,2,.02);hazard(m,.1,L-.1,1.0,.2,-1.01);box(3.05,1.95,5.5,1.7,m['gr'],0,1.55,.1);box(3.05,2.82,5.3,.07,m['ir'],0,1.2,.03);loft([(5.7,.95,1.1,3.0,7),(6.9,.95,1.1,2.95,7),(7.35,.86,1.1,2.1,7),(7.75,.8,1.1,1.75,7)],m['gr']);win(m,6.2,2.45,.6,.5,-.95);grille(m,1.0,2.1,1.1,1.1,-.79,9);[grille(m,2.3+j*.75,1.75,.6,.6,-.79) for j in range(4)];box(3.4,2.4,2.9,.1,m['ye'],-.78,.03,.01);rv(m,.45,5.6,24,2.66,-.79);rail(m,.3,5.5,1.1,1.7,-.98,'ye',7);cyl((2.4,0,2.8),(2.4,0,3.02),.14,m['ir']);cyl((1,0,2.8),(1,0,2.93),.45,m['ir'],.02);cyl((7.72,-.45,1.5),(7.8,-.45,1.5),.11,m['hl'],.01);cyl((3.0,-.78,.62),(4.9,-.78,.62),.27,m['rst'],.05);bogie(m,(1,2.1),.42);bogie(m,(5.8,6.9),.42)
    if i==5:   # villany
        box(L/2,1.0,L-.2,.3,m['rst'],0,1.95,.04);loft([(.15,.85,1.1,2.6,7),(.4,.95,1.1,2.72,7),(L-.55,.95,1.1,2.72,7),(L-.12,.82,1.1,2.45,7)],m['gr']);[win(m,x,2.12,.5,.5,-.96) for x in(.85,L-.95)];[box(1.75+j*.85,1.95,.7,1.0,m['ir'],-.955,.03,.03) for j in range(5)];[grille(m,1.75+j*.85,2.1,.55,.45,-.98,5) for j in range(0,5,2)];box(L/2,1.35,L-1,.1,m['cu'],-.97,.03,.01);rv(m,.6,L-.7,30,1.24,-.97)
        [box(2+j*1.2,2.76,.8,.12,m['ir'],0,1.1,.03) for j in range(4)];[cyl((x,y,2.8),(x,y,2.95),.05,m['br']) for x in(1.6,2.8,4.8,6) for y in(-.4,.4)]
        for y in(-.45,.45):cyl((4.7,y,2.86),(5.5,y,3.0),.025,m['cu']);cyl((5.5,y,3.0),(4.6,y,3.14),.022,m['cu'])
        cyl((4.6,-.6,3.15),(4.6,.6,3.15),.03,m['dk']);cyl((4.5,-.6,3.15),(4.5,.6,3.15),.03,m['dk']);cyl((L-.17,-.4,1.55),(L-.06,-.4,1.55),.12,m['hl'],.01);bogie(m,(1,2.2),.45);bogie(m,(5.4,6.6),.45)
    if i==6:   # áramvonalas gyors
        loft([(.02,.8,.5,2.35,3),(.5,.96,.45,2.72,3.4),(5.6,.98,.42,2.8,3.4),(7,.97,.4,2.6,3),(8,.86,.38,2.0,2.7),(8.8,.62,.36,1.35,2.4),(9.17,.25,.42,.95,2.2)],m['bz'],44)
        for z,k in((1.5,'cu'),(1.42,'br'),(.98,'cu')):cyl((.3,-.985,z),(6.9,-.99,z),.022,m[k])
        [win(m,1.5+j*.78,1.95,.5,.34,-.955) for j in range(6)];box(6.55,1.97,.75,.4,m['gls'],-.9,.05,.05);cyl((8.15,-.72,1.25),(8.3,-.78,1.22),.11,m['hl'],.01);[grille(m,1.6+j*1.3,1.2,.8,.24,-.975,4) for j in range(4)];box(3.6,2.82,3.4,.1,m['ir'],0,.7,.03);[box(2.3+j*.5,2.88,.25,.07,m['cu'],0,.55,.02) for j in range(6)];rv(m,.6,6.7,30,2.42,-.86,'cu')
        for a in(1.75,6.75):box(a,.72,1.95,.55,m['bz'],-.95,.06,.1)
    if i==7:   # fúziós
        box(L/2,1.0,L-.15,.26,m['ir'],0,1.95,.04);loft([(5.4,.95,1.1,2.95,8),(6.7,.95,1.1,2.9,8),(7.6,.85,1.1,2.0,8),(7.95,.75,1.1,1.6,8)],m['cu']);win(m,6.15,2.35,.75,.5,-.95);box(1.35,1.95,2.3,1.7,m['gr'],0,1.8,.14);grille(m,1.3,2.05,1.5,.9,-.91,8);box(2.45,1.95,.14,1.75,m['cu'],0,1.84,.05)
        cyl((2.5,0,1.95),(5.4,0,1.95),.5,mat('pl',(1,.25,.03),emit=1.0),.02,48)
        for j in range(8):tor(0,0,0,.66,.09,m['cu' if j%2 else 'st'],'y');o=bpy.context.object;o.rotation_euler=(0,math.pi/2,0);o.location=(2.8+j*.33,0,1.95)
        for y,z in((-.62,2.55),(-.78,1.4),(.6,2.55)):cyl((2.45,y,z),(5.45,y,z),.055,m['st']);
        for x in(3.4,4.5):[cyl((x-.05,0,1.95),(x+.05,0,1.95),.8,m['ir'],.02,48)]
        cyl((7.9,-.45,1.35),(8,-.45,1.35),.11,m['hl'],.01);box(4,.72,1.8,.4,m['st'],-.75,.35,.05);[cyl((.5+j*.4,.1,2.75),(.5+j*.4,.1,3.05),.08,m['ir']) for j in range(3)];rail(m,.3,2.3,1.1,1.6,-.97,'cu',3);lamp(4,-1.6,1.9,30,(1,.45,.15),.4);bogie(m,(1,2.1),.4);bogie(m,(6,7.1),.4)
    A=objs();only(A-U);view(n,-.35,-.4,L+.4,3.5,72);only(U);view(n+'u',-.35,-.4,L+.4,3.5,72)
def wheels():
    for n,sp in(('ws',1),('wd',0)):
        reset(3,.95);m=mm();r=1
        if sp:
            tor(0,0,0,.93,.075,m['ch']);tor(0,.02,0,.84,.09,m['ir']);cyl((0,-.14,0),(0,.1,0),.2,m['rst'],.03,40);cyl((0,-.2,0),(0,0,0),.1,m['br'],.02);[cyl((math.cos(a)*.15,0,math.sin(a)*.15),(math.cos(a)*.85,0,math.sin(a)*.85),.05,m['rst'],.01,16,.036) for a in[k*math.tau/12 for k in range(12)]];box(.36,0,.42,.26,m['ir'],-.06,.14,.06);loft([(-.86,.06,-.36,.36,2.2),(-.62,.06,-.5,.5,2.2)],m['ir'])
        else:
            cyl((0,-.1,0),(0,.1,0),.98,m['ch'],.04,64);cyl((0,-.13,0),(0,0,0),.84,m['ir'],.05,64);cyl((0,-.16,0),(0,0,0),.5,m['rst'],.05,48);cyl((0,-.24,0),(0,0,0),.2,m['ir'],.03);[cyl((math.cos(a)*.66,-.15,math.sin(a)*.66),(math.cos(a)*.66,-.05,math.sin(a)*.66),.1,m['dk'],.01) for a in[k*math.tau/6 for k in range(6)]]
        shot(n,-1.02,-1.02,1.02,1.02,54)
    reset(3,.95);m=mm();box(1,0,1.9,.1,m['ch'],0,.06,.02);box(1,0,1.7,.035,m['st'],-.03,.03,.005);[(cyl((x,-.06,0),(x,.04,0),.12,m['ch'],.02),cyl((x,-.1,0),(x,0,0),.06,m['br'],.01)) for x in(0,2)];shot('crod',-.14,-.14,2.14,.14,72)
def wagon():
    for n in('wa','wb'):
        reset(3,.95);m=mm();L=3.75;W=[(.85,.36,0),(2.9,.36,0)];under(m,W,L,.66);U=objs();ends(m,L,.8);c=m['gr'] if n=='wa' else m['wd'];t=2.22;h=.98
        box(L/2,.86,L-.1,.16,m['ir'],0,1.8,.02)
        for x in(.85,2.9):box(x,.5,.36,.42,m['ir'],-.84,.1,.03);[box(x,.76-.03*j,.8-.14*j,.028,m['rs'],-.86,.07,.005) for j in range(4)];cyl((x,-.94,.38),(x,-.85,.38),.09,m['rs'],.02)
        # nyitott láda: négy fal, fenék
        if n=='wa':
            def wall(P):me=bpy.data.meshes.new('w');me.from_pydata(P,[],[(0,1,2,3)]);o=bpy.data.objects.new('w',me);bpy.context.scene.collection.objects.link(o);o.data.materials.append(c);s=o.modifiers.new('s','SOLIDIFY');s.thickness=.05;return o
            a,b,q=.12,L-.12,.75;wall([(a,-h,t),(b,-h,t),(b-q,-.72,1),(a+q,-.72,1)]);wall([(a,h,t),(a+q,.72,1),(b-q,.72,1),(b,h,t)]);wall([(a,-h,t),(a+q,-.72,1),(a+q,.72,1),(a,h,t)]);wall([(b,-h,t),(b,h,t),(b-q,.72,1),(b-q,-.72,1)]);wall([(a+q,-.72,1),(b-q,-.72,1),(b-q,.72,1),(a+q,.72,1)])
            for j in range(5):x=.5+j*.69;k=(x-L/2)*.62+L/2;cyl((x,-h-.03,t-.05),(k,-.76,1.0),.045,m['ir'],.01,8)
            for x,s in((.3,1),(L-.3,-1)):cyl((x,-.8,.95),(x-.08*s,-h+.05,t-.1),.045,m['ir'],.01,8);cyl((x+.55*s,-.8,.95),(x-.05*s,-h+.0,1.9),.035,m['ir'],.01,8)
            rv(m,.4,L-.4,14,t-.16,-h-.02,'rs')
        else:
            for y in(-h+.05,h-.05):[box(L/2,1.08+j*.24,L-.3,.225,c,y,.09,.015) for j in range(5)]
            for x in(.2,L-.2):[box(x,1.08+j*.24,.09,.225,c,0,2*h-.1,.015) for j in range(5)]
            box(L/2,.98,L-.3,.08,c,0,1.8,.01)
            for x in(.2,1.2,2.55,L-.2):box(x,1.55,.12,1.3,m['ir'],-h-.02,.06,.02);[ball(x,-h-.06,1.08+j*.235,.025,m['br']) for j in range(5)]
            cyl((1.25,-h-.02,1.0),(2.5,-h-.02,2.12),.035,m['ir'],0,8)
        for y in(-h,h):box(L/2,t+.02,L-.12,.09,m['ir'],y,.13,.02)
        for x in(.1,L-.1):box(x,t+.02,.13,.09,m['ir'],0,2*h+.1,.02)
        A=objs();only(A-U);view(n,-.3,-.4,L+.3,2.75,80);only(U);view(n+'u',-.3,-.4,L+.3,2.75,80)
    # rakomány: érchalom a láda méretére
    reset(3,.95);m=mm();random.seed(5);C=[mat('o%d'%j,c,mt,.7,.3) for j,(c,mt) in enumerate([((.22,.13,.07),0),((.4,.22,.08),.4),((.1,.085,.075),0),((.6,.34,.1),.7),((.28,.17,.1),0)])]
    for j in range(620):
        x=random.random()*3.2;y=(random.random()*2-1)*.88;h=.34*(1-abs(x/1.6-1)**2.4)*(1-abs(y/.95)**2);bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=.07+random.random()*.08,location=(x,y,h-.12+random.random()*.07),rotation=(random.random()*6,random.random()*6,0));o=bpy.context.object;o.scale=(1.2,1,.85);o.data.materials.append(C[int(random.random()**1.3*5)])
    view('load',-.1,-.45,3.3,.75,80)
if __name__=='__main__':
    json.dump([dict(n=a,L=L,w=W,c=c,p=p,s=s) for a,L,W,c,p,s in T],open(OUT+'loco.json','w'))
    for f in sys.argv[1:]:
        if f.isdigit():loco(int(f))
        else:globals()[f]()
