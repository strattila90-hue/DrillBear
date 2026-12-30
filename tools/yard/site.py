"""DrillBear – v8.25, 2. lépés: a bázis tetős épületeinek képei (data/sitebld.js, render/sitebld.js).
Futtatás (Python 3.13, külön venv): python tools/yard/site.py cc wh st en small pack   (SITE_OUT: munkamappa; részenként külön is futtatható)
Minden épület a játék szemszögéből készül (a szem 17 m magasan, a gépek síkjától 70 m-re), rétegenként: homlokzat, tető, bal és jobb oldalfal, tetőn álló tárgyak,
és ugyanez éjjel, csak a saját fényével. A homlokzat nyílásai a játék mozgó részeinek (monitorfal, futódaru, targonca, emberek) helyén vannak.
Feliratot a kép nem tartalmaz: azt a játék írja a táblákra, a választott nyelven. A B sorai a data/sitebld.js számaival egyeznek (tests/site825.js ellenőrzi)."""
import sys,os,math,random,tempfile
HERE=os.path.dirname(os.path.abspath(__file__));OUT=os.environ.get('SITE_OUT',os.path.join(tempfile.gettempdir(),'site_out'))+'/';os.makedirs(OUT,exist_ok=True);DST=os.path.join(HERE,'..','..','assets','scene','')
H,D=17.,70.
PPM=32;SS=1.5;SIDE=26.                      # képpont/m, túlmintázás, az oldalfalak szemszöge: ennyi méterrel oldalról
# épület: szélesség, magasság, hátrébb (m), nagyítás, mélység, tetőemelkedés, a homlokzat túlnyúlása bal/jobb/alul, a tetőtárgyak sávjának magassága
B={'cc':(16,13.6,33,1.22,11,1.5,.5,1.9,.5,3.4),'wh':(30,11,33,1.22,13,2.4,.6,.6,.5,4.4),'st':(15,8.6,31,1.22,12,2.1,.6,.6,.5,4.4),'en':(22,10.5,27,1.22,13,1.9,.6,.6,.5,6.6)}
SMALL={'yd':(-.6,21.4,5.6),'car':(-.4,7.2,3.3),'br':(-.2,3.4,8.6)} # önálló tárgyak: bal szél, szélesség, magasság
LIT=False
def eye(b):w,h,y,k=B[b][:4];return (D+y)/k,H/k # a szem távolsága a homlokzattól és magassága, az épület saját méterében
def setup(night):
    global m,TAG,wood,brick,panel,rf,conc,dk,steel,pip,glass,white,sign,orange,black,shelf,red
    from kit import scene,std,tex,mat,bpy
    global LIT;LIT=night;random.seed(5);s=scene(0 if night else 5,.012 if night else .85,int(os.environ.get('SPP',26)));m=std();TAG=[]
    brick=tex('brk','bld_brick.png',2.6,(.8,.72,.66));panel=tex('pnl','bld_panel.png',4,(.42,.46,.5),.6,.6,.3);rf=tex('rf','bld_roof.png',3.4,(.52,.46,.4));wood=tex('wd','bld_wood.png',2,(.9,.75,.6))
    conc=mat('con',(.34,.31,.27),0,.9,.35,(.16,.13,.1));dk=mat('dkst',(.055,.064,.075),.5,.5,.25);steel=mat('blst',(.10,.15,.20),.4,.5,.3);glass=mat('glass',(.035,.07,.10),.3,.12);white=mat('whi',(.55,.54,.5),.2,.6,.3)
    sign=mat('sgn',(.03,.12,.27),.1,.5,.12);orange=mat('osgn',(.42,.10,.035),.3,.5,.3);black=mat('blk',(.012,.013,.015),.1,.7);pip=mat('pip',(.33,.34,.34),.3,.5,.3);shelf=mat('shf',(.05,.14,.27),.4,.5,.25);red=mat('gate',(.33,.12,.05),.3,.6,.5);return s
def tag(t,f):
    from kit import bpy
    a=set(bpy.context.scene.objects);f()
    for o in bpy.context.scene.objects:
        if o not in a:o['t']=t
def glow(n,c=(1,.62,.26),e=.9):
    from kit import mat
    return mat('g_'+n,c,emit=e) if LIT else glass
def lamp(x,y,z,e,c=(1,.6,.28),r=.3):
    from kit import bpy
    l=bpy.data.lights.new('l','POINT');l.energy=e*(1 if LIT else .6);l.color=c;l.shadow_soft_size=r;o=bpy.data.objects.new('l',l);o.location=(x,y,z);bpy.context.scene.collection.objects.link(o)
def win(x,z,w,h,n,m_=None,y=-.05,fr=None):
    """ablak: keret, üveg, osztás, párkány (x: bal szél)"""
    from kit import box
    f=fr or dk;box(x+w/2,z+h/2,w+.24,h+.24,f,y,.12);box(x+w/2,z+h/2,w,h,m_ or glass,y-.05,.08)
    for i in range(1,n):box(x+w*i/n,z+h/2,.08,h,f,y-.1,.06)
    box(x+w/2,z-.16,w+.5,.14,conc,y-.12,.34)
def rail(x0,x1,z,y,mm=None):
    from kit import cyl
    n=max(1,round((x1-x0)/1.1));mm=mm or white
    for i in range(n+1):x=x0+(x1-x0)*i/n;cyl((x,y,z),(x,y,z+.95),.035,mm,8)
    for k in(.5,.95):cyl((x0,y,z+k),(x1,y,z+k),.035,mm,8)
def hazard(x,w,z,y,h=.24):
    from kit import box
    box(x+w/2,z,w,h,m['ye'],y,.05)
    for i in range(int(w/.7)):box(x+.35+i*.7,z,.16,h,black,y-.02,.05,(0,.6,0))
def crate(x,z,w,h,c,y,d=1.1):
    from kit import box,mat
    C=[(.33,.13,.04),(.055,.12,.19),(.13,.15,.06),(.22,.055,.03),(.33,.23,.09),(.09,.11,.13)];q=mat('cr%d'%(c%6),C[c%6],.1,.7,.25);box(x+w/2,z+h/2,w,h,q,y,d);box(x+w/2,z+h/2,w+.03,.05,black,y,d+.02);box(x+w*.4,z+h*.62,w*.42,h*.24,white,y-d/2-.01,.02)
def man(x,z,y):
    from kit import cyl,ball
    cyl((x,y,z),(x,y,z+.95),.24,black,10,.17);ball(x,y,z+1.18,.17,black)
def rz(b,y,d0):h,dp,r=B[b][1],B[b][4],B[b][5];return h+r*(y-d0)/(dp-d0)+.1 # a tető magassága y méterrel hátrébb
def flank(b,d0,d1,mm):
    """a két oldalfal lezárása: a hátrafelé emelkedő tető alatti ék és a lábazat (d0..d1: a tető két széle)"""
    from kit import wedge,box
    w,h,_,_,dp,r=B[b][:6];q=lambda y:r*(y-d0)/(d1-d0)
    for x in(.16,w-.16):wedge(x-.15,x+.15,0,dp,h-.05,q(max(0,d0)),q(dp),mm);wedge(x-.2,x+.2,0,dp,h+q(max(0,d0))-.14,.12,q(dp)-q(max(0,d0))+.12,dk)
    for x in(-.17,w+.17):box(x,.28,.52,.6,conc,dp/2+.2,dp+.5)
def bcc():
    from kit import box,cyl,roof,ball
    w,h=16,13.6
    def front():
        box(w/2,.35,w+.6,.7,conc,5.4,11.4);hazard(-.3,w+.6,.14,-.32)
        # földszint: beton, bejárat, recepció
        box(w/2,2.55,w,3.7,conc,.6,.9);[box(x,2.55,.1,3.6,dk,.13,.06) for x in(4.45,8.5,12.5)]
        box(2.5,2.2,2.9,3.0,dk,.12,.1);[box(1.85+i*1.32,2.2,1.22,2.8,glow('ent',(1,.68,.34),1.1),.06,.06) for i in(0,1)];[box(2.36+i*.28,2.1,.07,.7,m['br'],0,.06) for i in(0,1)]
        box(2.5,4.02,3.9,.34,steel,-.35,1.1);box(2.5,4.2,3.9,.06,m['br'],-.36,1.12);box(2.5,.76,3.6,.14,conc,-.3,.9)
        [win(5.25+i*2.35,1.45,2,1.65,2,glow('rec%d'%(i%2),(1,.66,.32),.75+.25*(i%2)),.08) for i in range(4)]
        box(9.8,3.94,10.4,.72,sign,-.02,.2);box(9.8,4.34,10.5,.07,m['br'],-.03,.24);box(9.8,3.55,10.5,.07,m['br'],-.03,.24)
        # emeletek acél burkolattal
        for z in(4.45,9.05):box(w/2,z,w+.5,.42,dk,.4,1.2);box(w/2,z+.2,w+.54,.07,m['br'],.38,1.24)
        box(.28,9.1,.56,9,panel,.6,1.2);box(w-.28,9.1,.56,9,panel,.6,1.2)
        # irányítóterem: belső tér
        [box(x,9,.12,9.2,mat_('rmw',(.09,.10,.11)),2.6,4) for x in(.5,w-.5)];box(w/2,6.75,w-1,4.2,mat_('rm',(.08,.12,.16)),4.4,.2);box(w/2,4.72,w-1,.1,dk,2.4,4);box(w/2,8.75,w-1,.12,dk,2.4,4)
        for i in range(6):box(2+i*2.4,8.62,1.4,.08,glow('ceil',(.8,.9,1),2.2) if LIT else white,2.2,.3)
        box(8,7.1,13.6,2.6,dk,1.2,.2);box(8,7.1,13.2,2.2,black,1.06,.1)
        for i in range(5):
            x=1.2+i*2.85;box(x+1.15,5.3,2.2,.5,steel,.5,.7,(-.5,0,0));box(x+1.15,4.95,2.0,.5,dk,.6,.5)
        [man(x,4.8,.95) for x in(2.4,5.3,8.1,11,13.8)]
        [box(.7+i*14.6/6,6.75,.17,3.9,steel,.06,.16) for i in range(7)];box(8,4.86,14.9,.14,conc,-.02,.3)
        # megfigyelő szint
        box(w/2,11.2,w-1,4.1,mat_('rm2',(.20,.16,.11)),4.2,.2);[box(x,10.2,4,1.1,steel,1.8,.8) for x in(4.2,11.5)];man(7.6,9.4,1.2);box(4.8,12,1.6,.9,glow('map',(.2,.8,.4),.6),3.9,.1)
        for i in range(8):box(1.4+(i+.5)*1.65,12.55,1.5,.66,glow('ob%d'%(i%3),(1,.64,.3),(.25,.5,.12)[i%3]),.12,.05)
        [box(1.4+i*1.65,11.1,.13,3.7,steel,.06,.16) for i in range(9)];box(w/2,12.15,w-2.8,.1,steel,.04,.14);rail(.7,w-.7,9.25,-.55)
        box(w/2,9.24,w-.6,.1,dk,-.2,.9)
        box(w/2,13.2,w+.5,.8,dk,.45,1.5);box(w/2,13.56,w+.56,.08,m['br'],.43,1.56)
        lamp(8,2.2,6.9,55,(.35,.8,1),.8);lamp(4,1.5,8.2,18,(1,.75,.5));lamp(12,1.5,8.2,18,(1,.75,.5));lamp(8,1.8,12.6,60);lamp(2.5,-1,3.6,30);lamp(10,-1.2,3.2,20)
        # külső lépcsőtorony
        for x in(w+.12,w+1.58):
            for y in(.1,1.5):cyl((x,y,.7),(x,y,9.9),.07,m['ye'],8)
        for i in range(6):
            z=.8+i*1.42;a=1 if i%2 else -1;y=.1 if i%2 else 1.5
            box(w+.85,z,1.5,.07,dk,.8,1.5);p=(w+.12 if a>0 else w+1.58);q=(w+1.58 if a>0 else w+.12)
            if i<6:cyl((p,y,z),(q,y,z+1.42),.07,dk,8);cyl((p,y,z+.8),(q,y,z+2.2),.045,m['ye'],8);[box(p+(q-p)*t/6,z+1.42*t/6,.26,.04,steel,y,.5) for t in range(1,6)]
        rail(w,w+1.6,9.3,.05,m['ye'])
    def side():flank('cc',.9,11,panel);box(.16,h/2,.3,h,panel,5.6,11);box(w-.16,h/2,.3,h,panel,5.6,11);[box(x,5.2,.12,1.7,glow('sd',e=.5),5.5+q*3.2,1.7) for x in(-.0,w) for q in(-1,0,1)]
    def tops():
        # klímagép, berendezésház, radar talpa, kémény (elöl a tetőn: a forgó részek itt mozognak)
        box(12.6,14.4,3.7,1.6,white,1.2,.6);[cyl((11.6+i*1.05,.86,14.65),(11.6+i*1.05,.95,14.65),.46,black,24) for i in range(3)]
        box(2.5,14.2,2,1.2,steel,1.2,.6);box(4.2,14.05,1.1,.9,dk,1.2,.6);box(4.2,14.5,.7,.3,steel,1,.7);cyl((7.9,1.2,13.7),(7.9,1.2,15.4),.26,pip,16);cyl((7.9,1.2,15.4),(7.9,1.2,15.55),.38,dk,16)
    front_(front,side,lambda:roof(w/2,w+.5,h,.9,11,1.5,rf),tops)
def mat_(n,c,*a):
    from kit import mat
    return mat(n,c,*(a or(0,.85)))
def front_(f,s,r,t):tag('F',f);tag('S',s);tag('R',r);tag('T',t)
def bwh():
    from kit import box,cyl,roof
    w,h,cut=30,11,12
    def front():
        box(w/2,.3,w+.8,.6,conc,6.4,13.4)
        # zárt rész: trapézlemez, félig nyitott gördülőkapu
        box(.72,h/2,1.45,h-.2,panel,.2,.5);box(10.9,h/2,2.2,h-.2,panel,.2,.5);box(5.7,9.2,8.6,3.4,panel,.2,.5);box(5.7,3.8,8.6,7.2,mat_('in',(.05,.045,.04)),5,.2);[box(x,3.8,.1,7.2,mat_('in',(.05,.045,.04)),2.6,5) for x in(1.45,9.9)];box(5.7,.62,8.4,.06,conc,2.6,5)
        for i in range(12):box(5.6,7.12-i*.3,8,.27,steel,.12,.12,(.12,0,0))
        hazard(1.6,8,3.62,.04,.2);box(5.6,7.55,8.8,.72,dk,-.05,.5);[box(x,3.9,.2,6.7,dk,-.02,.2) for x in(1.5,9.7)]
        [crate(2.3+k*1.9,.65,1.3,.8+.4*(k%2),k,2.2) for k in range(4)]
        for x in(.7,10.2):
            for k in range(5):box(x,.72+k*.23,.34,.23,m['ye'] if k%2 else black,-.25,.34)
        box(10.95,1.75,1.1,2.25,steel,-.08,.1);box(10.95,2.3,.55,.5,glow('dr'),-.14,.04);box(10.95,3.2,.5,.16,dk,-.2,.3)
        box(6,9.65,10.4,1.25,orange,-.16,.16);[box(6,z,10.5,.07,m['br'],-.17,.2) for z in(9.0,10.3)]
        # nyitott rész: hátfal, polcok, függőlámpák, darupálya
        box((cut+w)/2-.25,h/2,w-cut-.5,h,panel,8.2,.3);box(cut+.1,h/2,.3,h,panel,4,8);box(w-.45,h/2,.2,h,panel,4.2,8.4);box((cut+w)/2-.2,.62,w-cut-.4,.06,conc,4,8);box((cut+w)/2-.2,h-.1,w-cut-.4,.2,dk,4.2,8.4)
        for r in range(3):
            z=1+r*3.1
            for b in range(3):
                bx=cut+1+b*5.6;box(bx+2.5,z+.1,5,.18,m['ye'],3.1,.12);box(bx+2.5,z+.1,5,.1,wood,3.9,1.5)
                for k in range(4):
                    bh=1.2+((r+b+k)%3)*.35;kx=bx+.2+k*1.2
                    if (r+b*2+k)%5==0:
                        for d in(.25,.75):cyl((kx+d,3.9,z+.2),(kx+d,3.9,z+.2+bh*.85),.24,mat_('bar',(.08,.17,.06),.3,.5,.3),14)
                    else:crate(kx,z+.2,1,bh,r*7+b*3+k,3.9)
        for b in range(4):
            ux=cut+.9+b*5.6
            for y in(3.05,4.6):box(ux,5.4,.2,9.5,shelf,y,.16)
        box((cut+w)/2,10.05,w-cut,.42,m['ye'],1.2,.3);[cyl((x,2,9.9),(x,2,9.35),.03,dk,6) or cyl((x,2,9.1),(x,2,9.4),.42,dk,16,.16) or box(x,9.08,.5,.05,glow('hl',(1,.8,.5),5) if LIT else white,2,.5) for x in(15.5,21.2,26.8)]
        [box(cut+.6+i*1.2,.66,.6,.03,m['ye'],.5,.12) for i in range(15)]
        box(cut,h/2,.5,h-.2,dk,.05,.5);box(w-.2,h/2,.45,h-.2,dk,.05,.5);box(.15,h/2,.35,h-.2,dk,.05,.6);box(w/2,h-.12,w+.5,.26,dk,.1,.8)
        [lamp(x,1.6,8.7,130,(1,.72,.42),.4) for x in(15.5,21.2,26.8)];lamp(5.6,3,3,60);lamp(10.95,-.9,3,14)
    def side():flank('wh',-.5,13,panel);box(.16,h/2,.3,h,panel,6.5,13);box(w-.16,h/2,.3,h,panel,6.5,13);[box(x,h/2,.12,h,dk,.3+q*3.1,.3) for x in(-.05,w+.05) for q in range(5)];[box(x,7.4,.1,1.2,glow('sd',e=.35),1.9+q*3.1,2) for x in(-.03,w+.03) for q in range(4)]
    def tops():[(cyl((x,4,rz('wh',3.5,-.5)),(x,4,h+2.9),.5,white,20),cyl((x,4,h+2.9),(x,4,h+3.15),.72,dk,20)) for x in(4,8,20)]
    front_(front,side,lambda:[roof(w/2,w+.9,h,-.5,13,2.4,rf)]+[box(15+i*5,rz('wh',6.6,-.5)+.05,3.6,.12,glass,6.6,2.8,(.176,0,0)) for i in(0,2)],tops)
def bst():
    from kit import box,cyl,roof
    w,h=15,8.6
    def front():
        box(w/2,.3,w+.7,.6,conc,5.8,12.4)
        # téglafal a nyílások körül
        for a in[(.3,.6,.0,h),(5.35,.35,0,4.2),(8.4,.35,0,4.2),(14.7,.6,0,h),(7.5,.55,4.2,h)]:box(a[0],(a[2]+a[3])/2,a[1],a[3]-a[2],brick,.2,.5)
        box(w/2,.55,w,.5,brick,.2,.5);box(w/2,8.1,w,1.05,brick,.2,.5)
        box(w/2,4.35,w+.5,.42,conc,.05,.8);box(w/2,8.5,w+.5,.24,conc,.15,.7)
        def room(x0,x1,z0,z1,c,d=3.2):
            q=mat_('r%g%g'%(x0,z0),c);box((x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0,q,d,.1);box((x0+x1)/2,z0-.02,x1-x0,.05,wood,d/2,d);box((x0+x1)/2,z1+.02,x1-x0,.05,conc,d/2,d)
            [box(x,(z0+z1)/2,.05,z1-z0,q,d/2,d) for x in(x0,x1)]
        room(.6,5.2,.7,3.95,(.16,.13,.10));room(8.6,14.4,.7,3.95,(.27,.17,.09));room(.6,7.2,4.6,7.6,(.20,.14,.09));room(7.8,14.4,4.6,7.6,(.12,.15,.19))
        # öltözőszekrények, bejárat, étkező
        for i in range(6):box(1.06+i*.72,2.35,.64,2.7,mat_('lk%d'%(i%2),((.10,.19,.25),(.07,.14,.19))[i%2],.3,.5,.2),2.2,.6);box(1.25+i*.72,2.3,.05,.25,m['br'],1.88,.05)
        box(2.9,.95,4.2,.12,wood,1.2,.45)
        box(6.9,2.25,2.6,3.3,dk,.1,.12);[box(6.32+i*1.18,2.2,1.05,3.0,glow('en',(1,.68,.34),1.0),.03,.06) for i in(0,1)];[box(6.78+i*.26,2.2,.06,.6,m['br'],-.03,.06) for i in(0,1)];box(6.9,4.08,3.5,.2,steel,-.5,1.3)
        for i in range(3):
            tx=9+i*1.8;box(tx+.7,1.8,1.4,.12,wood,1.6,.9);[box(tx+q,1.25,.1,1,dk,1.6,.6) for q in(.15,1.25)];box(tx+.35,3.0,.8,.5,white,3.1,.05)
        box(11.5,3.4,4.6,.46,steel,.0,.1)
        # pihenő, irodák
        box(3,5.05,3.4,.6,mat_('sofa',(.24,.06,.035)),2.2,1);box(3,5.6,3.4,.8,mat_('sofa',(.24,.06,.035)),2.7,.3);cyl((5.5,2.2,4.6),(5.5,2.2,6.9),.04,dk,8);cyl((5.5,2.2,6.8),(5.5,2.2,7.3),.4,glow('sl',(1,.7,.35),3) if LIT else white,16,.2);box(2.8,6.7,1.6,.9,mat_('pic',(.09,.18,.08)),3.1,.06)
        for i in range(2):x=8.3+i*3.1;box(x+1.2,5.7,2.4,.12,wood,1.5,.9);[box(x+q,5.1,.1,1.1,dk,1.5,.7) for q in(.15,2.25)];box(x+1.05,6.45,1.2,.85,black,1.3,.1);box(x+1.05,6.45,1.05,.7,glow('mo',(.2,.5,.8),.5),1.23,.04);man(x+2.1,4.7,2.0)
        for x0,x1,z0,z1,n in((.6,5.2,.7,3.95,3),(8.6,14.4,.7,3.95,3),(.6,7.2,4.6,7.6,4),(7.8,14.4,4.6,7.6,4)):
            [box(x0+(x1-x0)*i/n,(z0+z1)/2,.1,z1-z0,dk,.02,.12) for i in range(n+1)];box((x0+x1)/2,z1,x1-x0,.1,dk,.02,.12);box((x0+x1)/2,z0-.05,x1-x0+.3,.14,conc,-.08,.3)
        [box((a+b)/2,7.3,b-a,.62,glow('up%g'%a,(1,.66,.32),.55),.05,.05) for a,b in((.6,2.25),(3.9,5.55),(9.45,11.1))]
        box(7.5,8.18,10.2,.6,sign,-.14,.12);[box(7.5,z,10.3,.06,m['br'],-.15,.16) for z in(7.88,8.49)]
        cyl((w-.2,-.2,.5),(w-.2,-.2,8.4),.1,dk,10)
        lamp(3,1.2,3.4,22);lamp(11.5,1.2,3.3,42);lamp(4,1.2,7.2,42);lamp(11,1.2,7.2,34,(.9,.8,.7));lamp(6.9,-1,3.5,22)
    def side():flank('st',.3,12.2,brick);box(.2,h/2,.4,h,brick,6,12);box(w-.2,h/2,.4,h,brick,6,12);[box(x,z,.1,1.7,glow('sd%g'%z,e=.4),2.4+q*3.4,1.6) for x in(-.02,w+.02) for q in range(3) for z in(2.4,6.2)];[box(x,4.35,.3,.35,conc,6,12.2) for x in(0,w)]
    def tops():
        z=rz('st',1.92,.3);box(2,(z+11.2)/2,.95,11.2-z,brick,2.4,.95);box(2,11.3,1.2,.2,conc,2.4,1.2)
        z=rz('st',3,.3);cyl((6,3.4,z+1.1),(8,3.4,z+1.1),.55,pip,24);[box(x,z+.35,.12,.7,dk,3.4,.8) for x in(6.3,7.7)]
        box(12.8,8.98,1.3,.44,white,.95,.7);cyl((12.8,.9,9.2),(12.8,.9,9.3),.5,dk,20)
    def rl():rail(.1,w-.1,8.62,.15)
    front_(front,side,lambda:roof(w/2,w+.5,h+.05,.3,12.2,2.1,rf),tops);tag('F',rl)
def ben():
    from kit import box,cyl,roof,ball,mat
    w,h=22,10.5
    def front():
        box(w/2,.35,w+.7,.7,conc,6.2,13.4);hazard(-.35,10.4,.14,-.55)
        for x in(.35,9.9,w-.35):box(x,h/2,.75,h,dk,.05,.8);[ball(x+q,-.36,z,.06,m['ch']) for q in(-.22,.22) for z in [1+.9*i for i in range(11)]]
        # generátorcsarnok: belátható géptér
        box(5.1,h/2,9.5,h,panel,8,.3);[box(x,h/2,.2,h,panel,4,8) for x in(.7,9.5)];box(5.1,.75,9.4,.1,conc,4,8);box(5.1,9.6,9.6,1.9,panel,.2,.5)
        for i in range(2):
            gx=2.9+i*4;gm=mat('gen',(.34,.10,.035),.4,.5,.3);box(gx,.95,3.5,.35,dk,1.9,2);box(gx-.2,2.3,2.7,2.2,gm,1.9,1.6);cyl((gx+1.1,1.9,2.2),(gx+1.75,1.9,2.2),.95,pip,24)
            [box(gx-1.35+j*.48,2.3,.16,1.9,dk,1.06,.1) for j in range(6)];box(gx-.7,3.65,1.2,.6,steel,1.9,1.1);box(gx+.8,3.55,.9,.45,dk,1.4,.7);[ball(gx+.55+j*.24,1.03,3.6,.06,mat('l%d'%j,((.1,.8,.2),(1,.6,.05),(.9,.08,.03))[j],emit=3 if LIT else .5)) for j in range(3)]
        for x in(2.45,6.95):cyl((x,1.9,3.9),(x,1.9,8.7),.3,pip,20);[cyl((x,1.9,z),(x,1.9,z+.14),.37,dk,20) for z in(5,6.6,8.2)]
        cyl((4.9,3.2,.8),(4.9,3.2,8.7),.34,white,20);box(5.1,8.45,9.2,.32,m['ye'],.05,.4)
        box(5.1,9.55,8.8,1.05,orange,-.12,.14);[box(5.1,z,8.9,.07,m['br'],-.13,.18) for z in(9.0,10.1)]
        cyl((9.6,-.34,8.9),(9.6,-.4,8.9),.34,m['br'],20)
        # kapcsolóház: nagy ablakok, gőzcső, trafó
        box(15.9,h/2,11.5,h,panel,.35,.5)
        for i in range(4):win(11.6+i*2.35,4.5,1.95,4.2,2,glow('sw%d'%(i%2),(1,.62,.28),(.12,.5)[i%2]),.06)
        box(15.9,9.55,11.2,.3,dk,.02,.2);box(15.9,3.9,11.2,.14,dk,.02,.2)
        cyl((9.9,-.45,6),(11.4,-.45,6),.2,pip,14);cyl((9.9,-.45,5.45),(11.4,-.45,5.45),.15,mat('stm',(.33,.12,.05),.3,.5,.3),14)
        tr=mat('trf',(.10,.17,.13),.3,.5,.3)
        for tx,sc in((11.6,1),(16.6,.85)):
            box(tx+2*sc,.95,4.6*sc,.4,conc,-1.1,1.9);box(tx+1.8*sc,1.1+1.3*sc,3.4*sc,2.4*sc,tr,-1.1,1.4*sc);[box(tx+3.65*sc+j*.2*sc,1.1+1.2*sc,.09,2.1*sc,tr,-1.1,1.3*sc) for j in range(6)];cyl((tx+.4*sc,-1.1,1.1+2.95*sc),(tx+1.7*sc,-1.1,1.1+2.95*sc),.34*sc,tr,16)
            [cyl((tx+(2.1+j*.65)*sc,-1.1,1.1+2.5*sc),(tx+(2.1+j*.65)*sc,-1.1,1.1+(2.8+q*.22)*sc+.15),(.16-.012*q)*sc,red,12) for j in range(3) for q in range(4)]
            box(tx+1.8*sc,1.1+1.4*sc,.7*sc,.7*sc,m['ye'],-1.1-.72*sc,.04,(0,.785,0))
        for i in range(5):cyl((11.2+i*2.6,-2.3,.7),(11.2+i*2.6,-2.3,2.5),.06,dk,8)
        [cyl((11.2,-2.3,z),(21.6,-2.3,z),.035,dk,8) for z in(1.2,1.8,2.4)]
        lamp(3,.6,7.6,260,(1,.55,.25),.4);lamp(7,.6,7.6,260,(1,.55,.25),.4);lamp(16,-1.6,9.2,30);lamp(5,-1.4,8.2,20)
    def side():flank('en',-.5,13,panel);box(.2,h/2,.4,h,panel,6.5,13);box(w-.2,h/2,.4,h,panel,6.5,13);[box(x,h/2,.14,h,dk,.4+q*3.05,.35) for x in(-.05,w+.05) for q in range(5)];[box(x,6,.1,2.6,glow('sd',e=.3),1.9+q*3.05,1.9) for x in(-.03,w+.03) for q in(1,2)]
    def tops():
        cu=mat('capr',(.36,.10,.04),.4,.6,.4)
        for x,z in((2.45,3.2),(6.95,4.2),(16.5,3.6)):cyl((x,4,rz('en',3.3,-.5)),(x,4,h+z),.7,dk,28);[cyl((x,4,h+q),(x,4,h+q+.16),.76,m['br'] if i else white,28) for i,q in enumerate((z-.9,1.6))];cyl((x,4,h+z),(x,4,h+z+.12),.8,cu,28)
        z=rz('en',2.85,-.5);box(12,z+.45,2,.9,white,3.6,1.5)
    front_(front,side,lambda:roof(w/2,w+.9,h,-.5,13,1.9,rf),tops)
def small(n):
    from kit import box,cyl,cont,mat,ball
    if n=='yd':
        box(2.95,.55,6.5,1.1,conc,1.4,2.8);hazard(-.3,6.5,1,-.02,.18)
        for i in range(3):x=.4+i*2;box(x+.8,1.22,1.6,.2,wood,1,1.5);box(x+.8,1.9,1.45,1.1,wood,1,1.4)
        cont(10.1,1.3,0,0,m);cont(16.4,1.3,0,1,m);cont(12.5,1.4,2.6,3,m);cont(17.6,1.4,2.6,4,m,.81);[cyl((x,.6,0),(x,.6,1.1),.32,mat('brl',(.35,.12,.04),.4,.5,.4),18) for x in(19.9,20.6)]
    if n=='car':
        box(3.4,.04,6.4,.08,dk,1.2,3)
        for ox,c in((.9,(.40,.10,.035)),(3.6,(.05,.13,.25))):
            q=mat('car%g'%ox,c,.3,.35,.15);box(ox+1.2,.62,2.42,.44,q,1,1.35);box(ox+1.15,1.02,1.35,.42,glass,1,1.2);box(ox+1.15,1.26,1.25,.06,q,1,1.22)
            for u in(.45,1.95):
                for y in(.3,1.7):cyl((ox+u,y-.06,.3),(ox+u,y+.06,.3),.28,m['ru'],18)
            box(ox+2.42,.66,.04,.12,white,.5,.3);box(ox-.02,.66,.04,.12,red,.5,.3)
        cyl((5.6,2.2,0),(5.6,2.2,2.7),.05,dk,8);box(5.6,2.75,.8,.6,sign,2.15,.06)
    if n=='br':
        box(1.5,8.1,3.4,.28,dk,1,1);[cyl((-.2,1,z),(3.2,1,z),.16,mat('p%g'%z,c,.4,.5,.3),14) for z,c in((7.65,(.36,.1,.04)),(7.25,(.06,.15,.27)),(6.9,(.3,.31,.32)))];[box(x,4,.28,8,dk,1,.3) for x in(.4,2.7)]
def cam(x,z0,z1,x0,x1,d,hh,ppm):
    """a játék szeme: d távolságra a homlokzattól, hh magasan, x-nél; a homlokzat síkjában x0..x1, z0..z1 látszik"""
    from kit import bpy
    s=bpy.context.scene;c=bpy.data.cameras.new('c');c.sensor_fit='HORIZONTAL';c.sensor_width=36;c.lens=36*d/(x1-x0);c.clip_end=2000;o=bpy.data.objects.new('c',c);o.location=(x,-d,hh);o.rotation_euler=(math.pi/2,0,0);c.shift_x=((x0+x1)/2-x)/(x1-x0);c.shift_y=((z0+z1)/2-hh)/(x1-x0);s.collection.objects.link(o);s.camera=o
    r=s.render;r.pixel_aspect_x=r.pixel_aspect_y=1;r.resolution_x=round((x1-x0)*ppm);r.resolution_y=round((z1-z0)*ppm);r.film_transparent=True;r.image_settings.color_mode='RGBA';r.image_settings.color_depth='8'
def shot(path,tags):
    from kit import bpy
    s=bpy.context.scene
    for o in s.objects:
        if o.type=='MESH':o.visible_camera=(o.get('t','F')==tags if len(tags)>1 and isinstance(tags,str) else o.get('t','F') in tags)
    s.render.filepath=path;bpy.ops.render.render(write_still=True)
def boxes(b):
    """a rétegek kivágása a homlokzat síkjában (x0,x1,z0,z1) és az oldalfalak képszélessége"""
    w,h,y,k,dp,rise,ol,or_,ob,th=B[b];d,hh=eye(b);s=d/(d+dp+.2);zb=hh-(hh-h-rise-.15)*s;sw=SIDE*(1-s)
    return dict(F=(-ol,w+or_,-ob,h+(1.08 if b=='st' else 0)),R=(-1.,w+1.,h-.12,zb+.1),T=(-1.,w+1.,h-.12,h+th),L=(-sw,0.,-.1,max(zb,h)+.1),Q=(w,w+sw,-.1,max(zb,h)+.1))
def build(b):
    ns=os.environ.get('NIGHT','01')
    for n in(0,1):
        if str(n) not in ns:continue
        setup(n);globals()['b'+b]();w=B[b][0];d,hh=eye(b);Q=boxes(b);p=PPM*SS
        for t,cx,tg in(('F',w/2,'F'),('R',w/2,'R'),('T',w/2,'T'),('L',-SIDE,'S'),('Q',w+SIDE,'S')):
            if n and t in 'RT' or t not in os.environ.get('VIEWS','FRTLQ'):continue
            x0,x1,z0,z1=Q[t];cam(cx,z0,z1,x0,x1,d,hh,p);shot(OUT+f'{b}_{t}{n}.png',tg)
def small_():
    from kit import bpy
    setup(0)
    for n,(x0,w,h) in SMALL.items():
        a=set(bpy.context.scene.objects);small(n)
        for o in bpy.context.scene.objects:
            if o not in a:o['t']=n
        cam(x0+w/2,-.2,h,x0,x0+w,D+12,H,PPM*SS);[setattr(o,'hide_render',o.type=='MESH' and o.get('t')!=n) for o in bpy.context.scene.objects];shot(OUT+n+'.png',(n,))
if __name__=='__main__':
    for n in sys.argv[1:]:
        if n in B:build(n)
        elif n=='small':small_()
        elif n=='pack':import site_pack;site_pack.run()
        print('KESZ',n,flush=True)
