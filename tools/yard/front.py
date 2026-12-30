"""DrillBear – v8.26, 3. lépés: a gépek síkjában álló építmények távlati részei és a rácsos bakdaru (data/frontbld.js, render/frontbld.js, render/gantry.js).
Futtatás: python tools/yard/front.py lift ws shed crane pack   (SITE_OUT: munkamappa, SPP, NIGHT mint a site.py-ban)
Minden kép egyetlen sík lap a játék szeméből (17 m magasan, 70 m-re), ezért a kamera mozgását egyetlen egyenes vonalú átalakítás pontosan követi (SBLC.plane).
Feliratot a kép nem tartalmaz."""
import sys,os,math
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
import importlib.util
_s=importlib.util.spec_from_file_location('dbsite',os.path.join(HERE,'site.py'));S=importlib.util.module_from_spec(_s);_s.loader.exec_module(S)
H,D,OUT=S.H,S.D,S.OUT
# kép: [a szem helye, bal, jobb, alsó, felső szél a gépek síkjában (m), a sík három pontja (x,y,z)]; a data/frontbld.js P sorai ezekkel azonosak
P={
 'lt':(0,-12.75,12.75,.78,2.3,((-12.7,0,.8),(12.7,0,.8),(0,7,.8))),
 'lr':(0,11.4,15.75,-.05,2.3,((12.7,0,.8),(15.7,0,0),(12.7,7,.8))),
 'll':(0,-15.75,-11.4,-.05,2.3,((-12.7,0,.8),(-15.7,0,0),(-12.7,7,.8))),
 'wr':(1.8,-24.3,-20.9,-.1,8.05,((-24.2,0,0),(-24.2,0,6),(-24.2,10,0))),
 'wd':(-28.5,-28.6,-23.6,6.4,10.6,((-28.5,0,9.4),(-23.75,0,6.6),(-28.5,10,9.4))),
 'we':(-28.5,-33.4,-28.4,6.4,10.6,((-28.5,0,9.4),(-33.25,0,6.6),(-28.5,10,9.4))),
 'wl':(-71,-47.2,-44.9,-.1,9.2,((-45,0,0),(-45,0,6),(-45,6,0))),
 'sr':(59,33-.1,36.1,-.1,7.2,((33,0,0),(33,0,5),(33,9,0))),
 'sl':(-4,18.9,22.1,-.1,7.2,((22,0,0),(22,0,5),(22,9,0))),
 'sd':(27.5,27.4,33.8,5.3,8.7,((27.5,0,7.4),(33.6,0,5.5),(27.5,9,7.4))),
 'se':(27.5,21.2,27.6,5.3,8.7,((27.5,0,7.4),(21.4,0,5.5),(27.5,9,7.4)))}
F={'lf':(0,-16,16,-1.05,.95),'sf':(27.5,21.3,33.7,-.1,7.65),'cr':(0,-14,14,0,22.8)}   # szemből nézett képek
LIT=('cr',)
def lift():
    from kit import box,quad,mat,tex
    m=S.m;con=mat('cnl',(.23,.205,.175),0,.92,.3,(.12,.10,.08));jn=mat('jnt',(.10,.09,.08));edge=mat('cedge',(.36,.32,.27),0,.9)
    def front():
        box(0,-.1,25.4,1.8,con,.05,.1);box(0,.36,25.2,.66,S.dk,-.02,.06)
        for i in range(12):box(-12.1+i*2.2,.36,.3,.66,S.steel,-.06,.06)
        S.hazard(-12.7,25.4,.67,-.1,.26);box(0,.79,25.4,.05,edge,-.08,.1)
        for f in(-1,1):
            q=quad([(f*12.7,0,-1),(f*15.7,0,-1),(f*15.7,0,0),(f*12.7,0,.8)],con);n=math.hypot(3,.8);a=math.atan2(.8,3)
            box(f*14.2,.38,n,.07,edge,-.03,.1,(0,f*a,0));[box(f*(12.7+i),-.5+.4*(1-i/3),.05,1+.8*(1-i/3),jn,-.01,.02) for i in(1,2)]
    def top():
        quad([(-12.7,0,.8),(12.7,0,.8),(12.7,7,.8),(-12.7,7,.8)],con);[box(-12.7+i*3.175,.8,.07,.012,jn,3.5,7) for i in range(9)];box(0,.8,25.4,.012,jn,6.2,.07)
        # az akna kétszárnyú acélfedele, sárga-fekete kerettel
        box(0,.8,20.6,.03,m['ye'],3.2,5.1);[box(-10.05+i*.9,.805,.4,.035,S.black,3.2,5.1,(0,0,0)) for i in range(23)];box(0,.81,19.6,.04,S.steel,3.2,4.3);box(0,.815,.12,.05,S.black,3.2,4.3)
        for i in range(10):box(-9+i*2,.82,.1,.05,S.dk,3.2,4.2)
        [box(x,.83,.9,.05,m['ye'],2,.3) for x in(-1.2,1.2)]
    def ramp(f):
        quad([(f*12.7,0,.8),(f*15.7,0,0),(f*15.7,7,0),(f*12.7,7,.8)],con);a=math.atan2(.8,3)
        for i in range(1,9):t=i/9;box(f*(12.7+3*t),.8*(1-t),.09,.012,jn,3.5,6.6,(0,f*a,0))
        for y in(.18,6.82):box(f*14.2,.4,3.1,.03,m['ye'],y,.22,(0,f*a,0))
    S.tag('lf',front);S.tag('lt',top);S.tag('lr',lambda:ramp(1));S.tag('ll',lambda:ramp(-1));return('lf','lt','lr','ll')
def slope(x0,z0,x1,z1,y0,y1,mm,ribs=9):
    """tetősík a gerinctől (x0,z0) az ereszig (x1,z1), bordákkal és szegéllyel"""
    from kit import quad,box
    quad([(x0,y0,z0),(x1,y0,z1),(x1,y1,z1),(x0,y1,z0)],mm);n=math.hypot(x1-x0,z1-z0);a=math.atan2(z0-z1,x1-x0);cx,cz=(x0+x1)/2,(z0+z1)/2;r=(0,a,0)
    for i in range(ribs+1):box(cx,cz+.03,n,.07,S.dk if i in(0,ribs) else S.m['rs'] if 'rs' in S.m else S.steel,y0+(y1-y0)*i/ribs,.09,r)
def ws():
    from kit import box,wedge,cyl,tex
    ru=tex('rfw','bld_roof.png',3.4,(.62,.36,.26))
    def right():
        box(-24.4,3.1,.3,6.2,S.brick,5,10);box(-24.28,.3,.3,.6,S.conc,5,10.1);box(-24.3,6.3,.4,.45,S.dk,5,10.1)
        for y in(.2,3.4,6.6,9.8):box(-24.24,3.2,.22,6.2,S.dk,y,.35)
        for y in(1.8,5,8.2):box(-24.24,3.1,.1,2.4,S.glass,y,1.5);[box(-24.18,3.1,.06,2.4,S.dk,y+k,.07) for k in(-.75,-.25,.25,.75)];[box(-24.18,1.9+k*.8,.06,.07,S.dk,y,1.5) for k in range(4)];box(-24.15,1.8,.3,.16,S.conc,y,1.8)
    def left():
        wedge(-45,-44.7,0,3,6,0.01,2.7,S.brick);wedge(-45,-44.7,3,6,6,2.7,.01,S.brick);box(-44.85,3,.3,6,S.brick,3,6);box(-45.1,.3,.3,.6,S.conc,3,6.1)
    S.tag('wr',right);S.tag('wd',lambda:slope(-28.5,9.4,-23.75,6.6,0,10,ru));S.tag('we',lambda:slope(-28.5,9.4,-33.25,6.6,0,10,ru));S.tag('wl',left);return('wr','wd','we','wl')
def shed():
    from kit import box,cyl,wedge,quad
    def front():
        x0,x1,e,r=22,33,5.7,7.4
        quad([(x0,0,0),(x1,0,0),(x1,0,e),(x0,0,e)],S.panel);quad([(x0,0,e),(x1,0,e),(27.5,0,r),(27.5,0,r)],S.panel)
        box(27.5,.25,11.3,.5,S.conc,-.05,.3);[box(x,2.9,.24,5.7,S.dk,-.08,.2) for x in(22.1,25.7,32.9)]
        # nyitott rakodónyílás a készletnek, mellette kapu és ablakok
        box(23.9,2.75,3.3,4.6,S.black,-.03,.1);box(23.9,5.15,3.6,.3,m_('ye'),-.12,.16);box(29.3,2.2,4.6,3.5,S.dk,-.06,.1);[box(29.3,.7+i*.42,4.3,.38,S.steel,-.13,.08) for i in range(8)];S.hazard(27.1,4.4,.62,-.2,.18);box(29.3,4.15,5,.36,S.dk,-.2,.3)
        S.win(26.9,4.6,4.8,.8,5,S.glow('shw',(1,.66,.32),1),-.04)
        n=math.hypot(6.1,1.9);a=math.atan2(1.9,6.1)
        for f in(-1,1):box(27.5+f*3.05,6.47,n,.26,S.dk,-.12,.3,(0,f*a,0));box(27.5+f*3.05,6.6,n,.06,S.steel,-.16,.36,(0,f*a,0))
        cyl((29.3,-.5,4.55),(29.3,-.1,4.7),.12,S.black,12);S.lamp(29.3,-.8,4.3,30)
    def wall(f):
        x=33.05 if f>0 else 21.95;box(x-f*.12,2.8,.24,5.6,S.panel,4.5,9);box(x,.25,.3,.5,S.conc,4.5,9.1)
        for y in(.15,3,6,8.85):box(x,2.8,.14,5.6,S.dk,y,.24)
        for y in(1.6,4.5,7.4):box(x,3.9,.1,1,S.glass,y,1.8)
    S.tag('sf',front);S.tag('sr',lambda:wall(1));S.tag('sl',lambda:wall(-1));S.tag('sd',lambda:slope(27.5,7.4,33.6,5.5,0,9,S.rf));S.tag('se',lambda:slope(27.5,7.4,21.4,5.5,0,9,S.rf));return('sf','sr','sl','sd','se')
def m_(k):return S.m[k]
def crane():
    """rácsos, kékes acél bakdaru: két négyoszlopos láb, szekrényes rácstartó, futókocsik, hágcsók, vezetőfülke"""
    from kit import box,cyl,mat
    L,Z,BH,OV=11.7,19.6,1.2,1.6;bl=mat('crn',(.085,.135,.205),.45,.55,.3,(.13,.075,.05));bd=mat('crd',(.05,.08,.125),.45,.55,.3);ye=S.m['ye']
    def go():
        for s in(-1,1):
            c=s*L;w=lambda z:1.0-.38*(z-1.6)/(Z-1.6);n=9;h=(Z-1.6)/n
            for a in(-1,1):
                for y in(-.75,.75):cyl((c+a*w(1.6),y,1.5),(c+a*w(Z),y,Z+.1),.15,bl,10)
            for i in range(n):
                z0,z1=1.6+i*h,1.6+(i+1)*h
                for y in(-.75,.75):
                    q=1 if i%2 else -1;cyl((c-q*w(z0),y,z0),(c+q*w(z1),y,z1),.075,bl if y<0 else bd,8);cyl((c+q*w(z0),y,z0),(c-q*w(z1),y,z1),.075,bl if y<0 else bd,8);cyl((c-w(z1),y,z1),(c+w(z1),y,z1),.075,bl if y<0 else bd,8);box(c,(z0+z1)/2,.3,.3,bl,y-.05,.05)
            box(c,1.24,4.1,.62,bl,0,1.7);box(c,1.55,4.2,.1,bd,0,1.8);[S.hazard(c+u-.45,.9,1.2,-.88,.4) for u in(-1.55,1.55)]
            for u in(-1.25,1.25):
                for y in(-.55,.55):cyl((c+u,y-.14,.62),(c+u,y+.14,.62),.4,S.black,24);cyl((c+u,y-.17,.62),(c+u,y+.17,.62),.27,S.steel,20);
                box(c+u,.8,1.1,.4,bd,0,1)
            # hágcsó védőkosárral a külső oldalon
            x=c+s*1.5
            for u in(0,.44*s):cyl((x+u,-.3,1.6),(x+u,-.3,Z+1),.045,ye,8)
            for i in range(34):cyl((x,-.3,1.8+i*.47),(x+.44*s,-.3,1.8+i*.47),.028,ye,6)
            for i in range(4):cyl((c+s*w(4+i*3.6),-.3,4+i*3.6),(x,-.3,4+i*3.6),.035,ye,6)
            # sarokmerevítő
            for y in(-.7,.7):cyl((s*(L-.6),y,Z-3),(s*(L-3.3),y,Z+.1),.13,bl,10)
        # rácstartó
        a=L+OV;N=17
        for y in(-.75,.75):
            for z in(Z+.12,Z+BH-.12):box(0,z,2*a,.24,bl if y<0 else bd,y,.24)
            for i in range(N+1):x=-a+.15+(2*a-.3)*i/N;box(x,Z+BH/2,.13,BH,bl if y<0 else bd,y,.13)
            for i in range(N):
                x=-a+.15+(2*a-.3)*i/N;d=(2*a-.3)/N;q=i%2;cyl((x,y,Z+(.15 if q else BH-.15)),(x+d,y,Z+(BH-.15 if q else .15)),.075,bl if y<0 else bd,8)
        box(0,Z+.02,2*a,.12,bd,0,.7);[S.hazard(s*(a-.7)-.7,1.4,Z+BH/2,-.93,BH-.5) for s in(-1,1)]
        box(0,Z+BH/2,7.6,1.0,S.orange,-.93,.08);[box(0,Z+BH/2+u*.5,7.7,.07,S.m['br'],-.95,.1) for u in(-1,1)]
        S.rail(-a+.1,a-.1,Z+BH,-.7,ye)
        for s in(-1,1):box(s*(L-1.2),Z+BH+.62,2.3,1.2,bd,.1,1.3);box(s*(L-1.2),Z+BH+1.25,2.45,.1,S.steel,.1,1.45);[box(s*(L-1.2),Z+BH+.3+k*.22,1.5,.1,S.black,-.57,.05) for k in range(4)];cyl((s*(L-1.2),0,Z+BH+1.3),(s*(L-1.2),0,Z+BH+1.62),.05,S.dk,8)
        # vezetőfülke
        x=-L+2.7;box(x,Z-1.3,2.6,2.5,bl,0,1.7);box(x,Z-1.05,2.2,1.25,S.glow('cab',(1,.68,.34),1.3),-.87,.05);[box(x+k*1.1,Z-1.05,.1,1.3,bd,-.9,.06) for k in(-1,0,1)];box(x,Z-2.2,2.66,.2,ye,-.86,.08);box(x,Z-.02,2.8,.14,bd,0,1.9)
        for k in(-4,4):box(k,Z-.2,.7,.3,S.dk,-.4,.5);box(k,Z-.38,.55,.06,S.glow('fl%d'%k,(1,.85,.6),4),-.4,.4)
    S.tag('cr',go);return('cr',)
def build(n):
    ns=os.environ.get('NIGHT','01');v=os.environ.get('VIEWS','').split(',')
    for q in(0,1):
        if str(q) not in ns:continue
        S.setup(q);L=globals()[n]()
        for k in L:
            if q and k not in LIT or v!=[''] and k not in v:continue
            xb,x0,x1,z0,z1=(P[k] if k in P else F[k])[:5];S.cam(xb,z0,z1,x0,x1,D,H,S.PPM*S.SS);S.shot(OUT+'f_%s%d.png'%(k,q),k)
if __name__=='__main__':
    for n in sys.argv[1:]:
        if n=='pack':import front_pack;front_pack.run()
        else:build(n)
        print('KESZ',n,flush=True)
