"""Depó 2.0, az udvar élete (v8.14): kalapács, hűtőkapu, aljárat, emelő, állvány, jelző, koksz, szerszámok, apróságok – 3D-modellek a lib.py anyagaival.
Futtatás: python3.13 tools/depot2/life.py hammer pit spray signal stage hoist heap funnel chute hatch cart plates props small tools ; utána python3 tools/depot2/life_pack.py
A Blenderhez (bpy) külön Python 3.13 kell: pip install bpy. Kimenet: tools/depot2/out/*.png (nem kerül a repóba)."""
from lib import *
import random
def bolt(P,m,r=.05):
    for x,y,z in P:ball(x,y,z,r,m)
def go():reset(3,.9);return std()
def hammer():   # gőzkalapács: két oszlop, henger, üllő; külön a kos
    m=go()
    box(0,.2,3.4,.4,m['dk'],0,1.9,.04);box(0,.62,1.3,.5,m['st'],0,1.1,.06);box(0,.92,1.05,.14,m['ch'],0,.9,.03)
    for s in(-1,1):
        box(s*1.25,2.0,.42,3.3,m['st'],0,.8,.08,rot=s*.07);box(s*1.4,.55,.7,.4,m['cu'],0,1.1,.05);cyl((s*.98,-.3,1.6),(s*.98,-.3,3.7),.07,m['ch'])
        bolt([(s*1.25-s*.07*(z-2)*1.0,-.43,z) for z in(1,1.6,2.2,2.8,3.4)],m['br'])
    box(0,3.8,3.0,.6,m['cu'],0,1.1,.08);bolt([(-1.3+i*.37,-.57,z) for i in range(8) for z in(3.62,3.98)],m['br'],.045)
    cyl((0,0,4.1),(0,0,5.5),.5,m['st']);[cyl((0,0,z-.06),(0,0,z+.06),.56,m['cu'],.02) for z in(4.2,4.8,5.45)];cyl((0,0,5.5),(0,0,5.75),.3,m['cu'],.03)
    cyl((.5,0,4.6),(1.15,0,4.6),.09,m['cu']);cyl((1.15,0,4.6),(1.15,0,3.9),.09,m['cu']);cyl((1.42,-.5,.5),(1.42,-.5,1.35),.04,m['br'])
    cyl((-.62,-.5,4.55),(-.62,-.42,4.55),.2,m['br'],.02);cyl((-.62,-.52,4.55),(-.62,-.5,4.55),.16,mat('dial',(.85,.8,.65),0,.4));lamp(0,-1.6,1.6,30,(1,.5,.15),.3)
    view('hammer',-1.9,-.4,1.9,6.1,90)
    m=go();cyl((0,0,.4),(0,0,2.4),.13,m['ch']);box(0,.35,1.0,1.0,m['dk'],0,.8,.06);box(0,-.2,.9,.14,m['ch'],0,.8,.03);box(0,.55,1.06,.16,m['cu'],0,.86,.03);bolt([(x,-.42,z) for x in(-.35,.35) for z in(.1,.7)],m['br'],.04);lamp(0,-1.4,-.3,20,(1,.45,.12),.3);view('ram',-.7,-.5,.7,2.5,90)
def pit():      # az aljárat kijárata: vasalt akna, a mélyből feljövő görgősor
    reset(2.4,.8);m=std();g=mat('hot',(1,.32,.05),emit=2.2)
    box(0,.09,3.6,.18,m['cu'],0,2.0,.04);box(0,.2,3.1,.05,m['ru'],0,1.6,0);box(1.05,.235,.9,.02,g,0,1.3,0)
    for y in(-.95,.95):box(0,.42,3.7,.34,m['st'],y,.16,.04);[ball(-1.7+i*.34,y-.09,.42,.04,m['br']) for i in range(11)]
    box(1.85,.62,.2,.95,m['st'],0,2.05,.05);box(1.72,1.02,.1,.12,m['ye'],0,2.0,.02)
    for i in range(8):cyl((1.4-i*.4,-.8,.2+i*.035),(1.4-i*.4,.8,.2+i*.035),.09,m['ch'],.01)
    lamp(1.1,-.1,.7,50,(1,.4,.1),.3);view('pit',-2.1,-.5,2.1,1.7,90)
def spray():    # hűtőkapu: víztartály, csövek, fúvókák, csap
    m=go()
    for s in(-1,1):box(s*.95,1.25,.16,2.5,m['st'],0,1.5,.03);box(s*.95,.1,.4,.2,m['dk'],0,1.7,.03)
    cyl((-1.2,0,3.1),(1.2,0,3.1),.62,m['cu'],.05);[cyl((x-.05,0,3.1),(x+.05,0,3.1),.66,m['dk'],.01) for x in(-.9,0,.9)];box(0,2.42,2.2,.16,m['dk'],0,1.4,.03)
    [ball(x,-.62-.04*(z==3.1),z,.035,m['br']) for x in(-.45,.45) for z in(2.85,3.1,3.35)]
    for i in range(5):cyl((-.72+i*.36,-.3,2.35),(-.72+i*.36,-.3,2.05),.05,m['br'],.01,20,.09)
    cyl((-.85,-.5,2.18),(.85,-.5,2.18),.06,m['cu']);cyl((1.25,-.2,2.9),(1.25,-.2,.2),.08,m['cu']);tor(1.25,-.34,1.4,.2,.03,mat('rd',(.55,.03,.02),0,.5,.15));view('spray',-1.5,-.5,1.6,4.0,90)
def signal():   # karos vasúti jelző két lámpával
    m=go();w=mat('wh',(.8,.76,.68),0,.6,.2);r=mat('rd',(.55,.03,.02),0,.5,.15)
    box(0,.15,.9,.3,m['dk'],0,.9,.03);cyl((0,0,.3),(0,0,6.6),.11,w,.01,30,.085);[cyl((0,0,z),(0,0,z+.5),.125,r,0) for z in(1.6,3.4)];ball(0,0,6.72,.14,m['cu']);cyl((0,0,6.8),(0,0,7.0),.03,m['cu'],0)
    for i in range(14):cyl((-.2,.14,.6+i*.4),(.2,.14,.6+i*.4),.02,m['dk'],0,8)
    [cyl((x,.14,.3),(x,.14,6),.025,m['dk'],0,8) for x in(-.2,.2)];box(.0,4.3,.42,1.0,m['ru'],-.16,.2,.06)
    for z in(4.55,4.08):cyl((0,-.3,z),(0,-.24,z),.15,mat('lo%d'%(z*100),(.03,.03,.03),0,.2),0);tor(0,-.3,z,.16,.02,m['br'])
    view('mast',-.7,-.3,.7,7.05,90)
    m=go();w=mat('wh',(.8,.76,.68),0,.6,.2);r=mat('rd',(.55,.03,.02),0,.5,.15);box(-.75,0,1.7,.34,r,0,.05,.02);box(-1.25,0,.16,.35,w,-.02,.05,0);cyl((0,-.08,0),(0,.05,0),.17,m['cu'],.02);ball(0,-.09,0,.05,m['br']);view('arm',-1.8,-.4,.4,.4,90)
def stage():    # gurulós szerelőállvány: váz, külön a járópadló korláttal
    m=go()
    for x in(-1.2,1.2):
        for y in(-.5,.5):cyl((x,y,.2),(x,y,3.7),.05,m['ye'],0);cyl((x,y-.05,.15),(x,y+.05,.15),.15,m['ru'],.02);cyl((x,y-.07,.15),(x,y+.07,.15),.07,m['br'],.01)
        for i in range(8):cyl((x,-.5,.5+i*.4),(x,.5,.5+i*.4),.025,m['ye'],0,10)
    [cyl((-1.2,y,.4),(1.2,y,.4),.04,m['ye'],0) for y in(-.5,.5)];cyl((-1.2,.5,.4),(1.2,.5,3.6),.03,m['ye'],0);cyl((1.2,.5,.4),(-1.2,.5,3.6),.03,m['ye'],0)
    view('stage',-1.45,-.3,1.45,4.0,90)
    m=go();box(0,0,2.6,.09,mat('pl',(.3,.17,.08),0,.8,.3),0,1.1,.02);[box(x,0,.03,.1,m['dk'],0,1.12,0) for x in(-.8,0,.8)];box(0,-.02,2.64,.12,m['ye'],-.56,.05,.01);view('plat',-1.45,-.35,1.45,.35,90)
def hoist():    # emelő a rakodó szélén: a gém felénk nyúlik ki a sín fölött
    m=go();cyl((0,0,0),(0,0,.35),.42,m['dk'],.04);cyl((0,0,.35),(0,0,3.9),.16,m['ye'],.02);cyl((0,0,3.0),(0,0,3.3),.24,m['cu'],.02);cyl((0,0,3.9),(0,0,4.1),.22,m['cu'],.03)
    p=(.9,-8.3,3.9);cyl((0,0,3.5),p,.12,m['ye'],.02);cyl((0,0,1.6),(.45,-4.1,3.62),.08,m['ye'],.02);cyl((0,0,4.05),p,.03,m['ch'],0);cyl((.75,-8.3,3.9),(1.05,-8.3,3.9),.2,m['cu'],.02);box(-.1,.95,.5,.6,m['cu'],-.35,.4,.04);cyl((-.4,-.45,.95),(.2,-.45,.95),.18,m['dk'],.02);tor(.25,-.5,.95,.2,.03,m['br'])
    view('hoist',-.7,-.3,1.4,4.4,90)
def heap():     # kokszrakás deszkafallal; rakott és üres kosár
    random.seed(5);m=go();k=mat('co',(.03,.03,.034),.2,.42,.05,(.08,.05,.03))
    for i in range(520):
        a=random.random()*6.28;r=random.random()**.6;z=(1-r)*2.0*random.random()**.35;ball(1.3+math.cos(a)*r*2.6,1+math.sin(a)*r*1.4,z,.11+random.random()*.13,k,(1.2,1,.85))
    w=tex('wd','bld_wood.png',1.5,(.8,.65,.5))
    for i in range(5):box(-1.5+i*1.4,1.0,1.36,.0+1.7,w,2.6,.1,.02)
    for i in range(5):box(-2.1+i*1.4,1.05,.14,2.1,m['dk'],2.5,.16,.02)
    view('heap',-2.3,-.3,4.3,2.9,70)
    for n in(0,1):m=go();basket(m,n);view('bask%d'%n,-.75,-.25,.75,1.05,90)
def basket(m,n,X=0,Z=0):   # kokszkosár; n: rakott
    random.seed(3);k=mat('co',(.03,.03,.034),.2,.42,.05);box(X,Z+.1,1.2,.1,m['dk'],0,1.0,.02)
    for y in(-.48,.48):box(X,Z+.38,1.25,.5,m['st'],y,.06,.02);[ball(X-.5+i*.25,y-.04,Z+.38,.03,m['br']) for i in range(5)]
    for x in(-.6,.6):box(X+x,Z+.38,.06,.5,m['st'],0,1.0,.02)
    for y in(-.5,.5):box(X,Z+.64,1.35,.07,m['cu'],y,.09,.02)
    for x in(-.64,.64):box(X+x,Z+.64,.09,.07,m['cu'],0,1.08,.02)
    if n:[ball(X-.48+random.random()*.96,-.38+random.random()*.76,Z+.56+random.random()*.2,.12,k) for i in range(60)]
def ft():       # forduló targonca üres és tele kokszkosárral, 13 irányból (assets/depot2/ft.webp)
    from yard import flbody,flforks,group,Matrix
    for n in map(int,os.environ.get('FT','01')):
        for k in range(13):m=go();flbody(m);flforks(m,.12);basket(m,n,2.35,.2);group(Matrix.Rotation(math.radians(-90+15*k),4,'Z'));view('ft%d_%02d'%(n,k),-3.2,-1.05,3.2,3.35,48)
def chute():    # szénledobó: innen csúszik a koksz a sín alatt a kohóhoz
    m=go();box(0,.12,2.0,.24,m['cu'],0,1.9,.04);box(0,.27,1.6,.06,m['ru'],0,1.5,0);[cyl((-.7+i*.28,-.75,.31),(-.7+i*.28,.75,.31),.035,m['ch'],0) for i in range(6)];box(-1.0,.6,.14,1.1,m['ye'],0,1.9,.03);[box(-1.08,.25+i*.28,.02,.12,m['ru'],0,1.9,0) for i in range(4)];view('chute',-1.25,-.4,1.25,1.5,90)
def funnel():   # koksztölcsér: ebbe lapátol a rakodó, a kar egy kosárnyit enged ki
    m=go()
    for x in(-.72,.72):
        for y in(-.5,.5):box(x,.95,.09,1.9,m['st'],y,.09,.01)
    cyl((0,0,1.25),(0,0,2.05),.28,m['st'],.02,4,.98);bpy.context.object.rotation_euler=(0,0,math.radians(45));box(0,2.1,1.5,.1,m['cu'],-.68,.08,.02);box(0,2.1,1.5,.1,m['cu'],.68,.08,.02);[box(x,2.1,.08,.1,m['cu'],0,1.4,.02) for x in(-.72,.72)];box(0,1.2,.5,.16,m['cu'],0,.5,.02)
    k=mat('co',(.03,.03,.034),.2,.42,.05);random.seed(4);[ball(-.55+random.random()*1.1,-.5+random.random(),2.05+random.random()*.12,.12,k) for i in range(60)]
    cyl((.72,-.56,1.5),(1.02,-.6,1.2),.025,m['ye']);ball(1.03,-.6,1.18,.05,mat('rd',(.55,.03,.02),0,.5,.15));view('funnel',-1.0,-.2,1.2,2.6,80)
def hatch():    # beöntőnyílás a rakodón, a kohó torka fölött; külön a fedele
    m=go();g=mat('hot',(1,.32,.05),emit=2.6);box(0,.08,2.0,.16,m['cu'],0,1.2,.03);box(0,.17,1.5,.03,g,0,.85,0);[ball(-.9+i*.3,-.62,.1,.04,m['br']) for i in range(7)];view('hatch',-1.1,-.35,1.1,.55,90)
    m=go();box(0,.21,1.66,.07,m['st'],0,.98,.02);[ball(-.72+i*.29,-.5,.22,.035,m['br']) for i in range(6)];tor(0,-.12,.27,.12,.025,m['ch'],'z');view('lid',-1.1,-.35,1.1,.55,90)
def cart():     # ócskavas-kocsi; kézi molnárkocsi
    m=go()
    for y in(-.42,.42):box(0,.52,1.3,.56,m['st'],y,.06,.02);[ball(-.5+i*.25,y-.05,.6,.03,m['br']) for i in range(5)]
    for x in(-.62,.62):box(x,.52,.06,.56,m['st'],0,.88,.02)
    box(0,.28,1.28,.06,m['dk'],0,.84,.01);[box(0,.82,1.4,.08,m['cu'],y,.1,.02) for y in(-.46,.46)];[box(x,.82,.1,.08,m['cu'],0,.98,.02) for x in(-.66,.66)]
    [cyl((x,y-.05,.18),(x,y+.05,.18),.18,m['ru'],.02) for x in(-.42,.42) for y in(-.44,.44)];[cyl((x,-.51,.18),(x,-.49,.18),.09,m['br'],.01) for x in(-.42,.42)]
    [cyl((.65,y,.7),(1.15,y,1.12),.03,m['dk']) for y in(-.3,.3)];cyl((1.15,-.34,1.12),(1.15,.34,1.12),.035,m['ye']);view('scart',-.85,-.25,1.35,1.35,90)
    m=go();[cyl((0,y,.12),(-.42,y,1.45),.03,m['ye']) for y in(-.2,.2)];[cyl((-.1*i,-.2,.12+.32*i),(-.1*i,.2,.12+.32*i),.022,m['ye']) for i in range(1,5)];box(.22,.06,.5,.04,m['st'],0,.46,.01);[cyl((-.08,y-.04,.14),(-.08,y+.04,.14),.14,m['ru'],.02) for y in(-.28,.28)];cyl((-.08,-.34,.14),(-.08,-.3,.14),.06,m['br'],.01);view('sack',-.6,-.15,.6,1.6,90)
def plates():   # páncéllemez fekve, állítva; kopott lemez; izzó tuskó
    m=go();box(0,.07,1.5,.11,m['st'],0,.92,.02);[ball(-.66+i*.22,y,.13,.028,m['br']) for i in range(7) for y in(-.4,.4)];view('plf',-.85,-.25,.85,.35,90)
    m=go();box(0,.42,1.1,.8,m['st'],0,.07,.02);[ball(x,-.05,z,.03,m['br']) for x in(-.47,0,.47) for z in(.1,.74)];view('plu',-.62,-.05,.62,.9,90)
    m=go();w=mat('old',(.2,.085,.035),.4,.8,.9,(.3,.1,.03),ns=6);box(0,.42,1.1,.8,w,0,.07,.02);[ball(x,-.05,z,.03,m['dk']) for x in(-.47,.47) for z in(.1,.74)];cyl((.18,-.06,.4),(.18,.06,.4),.09,m['ru'],0,9);cyl((-.22,-.06,.55),(-.22,.06,.55),.05,m['ru'],0,7);view('plo',-.62,-.05,.62,.9,90)
    m=go();g=mat('hb',(1,.42,.08),emit=1.6);box(0,.22,.9,.42,g,0,.62,.06);view('bil',-.6,-.2,.6,.6,90)
def props():    # pihenő: láda sakktáblával, ülőláda; kötél ruhákkal
    m=go();w=tex('wd','bld_wood.png',1.5,(.8,.65,.5))
    def cr(x,s,h,y=0):
        box(x,h/2,s,h,w,y,s,.02)
        for a in(-1,1):
            for b in(-1,1):box(x+a*s*.46,h/2,s*.1,h*1.01,m['dk'],y+b*s*.49,.05,.01)
        [box(x,h*z,s*1.01,.06,m['dk'],y-s*.5,.05,.01) for z in(.06,.94)]
    cr(0,.7,.72);wh=mat('cw',(.75,.68,.52),0,.6);bl=mat('cb',(.06,.04,.03),0,.5)
    for i in range(8):
        for j in range(8):box(-.245+i*.07,.735,.07,.02,wh if (i+j)%2 else bl,-.245+j*.07,.07,0)
    random.seed(9)
    for i,j,c in[(1,1,wh),(2,0,wh),(4,1,wh),(6,2,wh),(3,3,wh),(5,5,bl),(2,6,bl),(6,6,bl),(4,7,bl),(1,5,bl)]:cyl((-.245+i*.07,-.245+j*.07,.74),(-.245+i*.07,-.245+j*.07,.83),.022,c,0,12,.012);ball(-.245+i*.07,-.245+j*.07,.845,.02,c)
    view('chess',-.45,-.25,.45,1.0,110)
    m=go();w=tex('wd','bld_wood.png',1.5,(.8,.65,.5));cr(0,.52,.46);view('seat',-.35,-.2,.35,.65,110)
    # fémtermosz, szendvics egy láda szélére
    m=go();cyl((0,0,0),(0,0,.26),.05,m['cu'],.01);cyl((0,0,.26),(0,0,.32),.045,m['ch'],.01);box(.18,.03,.16,.06,mat('ke',(.55,.33,.13),0,.8),0,.1,.02);view('lunch',-.1,-.05,.32,.36,110)
    m=go()
    for i,(c,W1,H1) in enumerate([((.42,.36,.27),.62,.78),((.1,.16,.27),.55,1.0),((.36,.12,.08),.6,.72),((.42,.36,.27),.58,.76)]):
        k=mat('cl%d'%i,c,0,.95,.2,tuple(v*.6 for v in c),ns=5);x=.45+i*.86;box(x,-H1/2,W1,H1,k,0,.05,.05);
        if i!=1:[box(x+s*(W1/2+.06),-.2,.24,.3,k,0,.05,.05,rot=s*.5) for s in(-1,1)]
        else:box(x,-H1*.8,.06,H1*.5,m['ru'],-.03,.02,0)
        [box(x+s*W1*.36,.02,.03,.09,w0,-.04,.03,0) for s in(-1,1) for w0 in[mat('peg',(.6,.42,.2),0,.7)]]
    view('wash',0,-1.15,3.6,.15,80)
def small():    # macska a ládán, galamb ülve és repülve
    m=go();k=mat('ct',(.42,.2,.06),0,.9,.35,(.16,.07,.03),ns=9);wt=mat('cw2',(.75,.68,.6),0,.9)
    ball(0,0,.13,.2,k,(1.35,1,.72));ball(.2,-.1,.15,.105,k,(1.05,1,.9));ball(.27,-.17,.12,.05,wt,(1,.8,.7))
    for y,x in((-.16,.17),(-.04,.24)):cyl((x,y,.21),(x+.01,y,.31),.04,k,0,14,.004)
    for i in range(16):a=2.6+i*.17;ball(math.cos(a)*.27,-.05+math.sin(a)*.2,.05,.04,k)
    view('cat',-.36,-.12,.4,.36,150)
    def bird(n,w):
        m=go();g=mat('bg',(.17,.19,.23),0,.6,.2,(.09,.1,.12),ns=9);h=mat('bh',(.045,.05,.075),.3,.4);ball(0,0,.14,.08,g,(1.6,.9,.95));ball(.12,0,.235,.045,h);cyl((.155,0,.23),(.195,0,.222),.011,mat('bk',(.6,.45,.2)),0,10,.002);ball(-.17,0,.135,.05,g,(1.7,.8,.35))
        if w:
            for y in(-1,1):ball(-.02,y*.13,.16+.13*w,.15,g,(.6,.95,.13));bpy.context.object.rotation_euler=(y*.8*w,0,0)
        else:ball(-.03,-.05,.15,.06,h,(1.7,.5,.7));[cyl((x,0,.0),(x,0,.08),.008,mat('bl2',(.6,.2,.1)),0,6) for x in(-.01,.03)]
        view(n,-.3,-.1,.3,.5,150)
    bird('bird0',0);bird('bird1',1);bird('bird2',-1)
def tools():    # szerszámok vízszintesen: a fogás balra (0;0), a hegye jobbra
    m=go();cyl((-.1,0,0),(.24,0,0),.05,mat('or',(.75,.25,.03),.1,.4,.1),.02);cyl((.24,0,0),(.33,0,0),.065,m['st'],.02);cyl((.3,0,.02),(.3,-.14,.1),.02,m['dk']);cyl((.36,-.0,-.02),(.38,0,-.02),.15,m['ch'],.0,36);cyl((-.1,0,0),(-.26,.02,-.06),.013,m['ru']);view('t_grind',-.3,-.22,.6,.22,110)
    m=go();cyl((-.1,0,0),(.12,0,0),.028,m['ru'],.01);cyl((.12,0,0),(.3,0,-.06),.014,m['ch']);cyl((.3,0,-.06),(.44,0,-.12),.008,m['br']);view('t_torch',-.15,-.2,.5,.1,110)
    m=go();cyl((-.5,0,0),(.75,0,0),.022,tex('wd','bld_wood.png',1.5,(.8,.65,.5)),.0);cyl((-.5,-.07,0),(-.5,.07,0),.02,m['dk']);box(.92,-.02,.36,.04,m['ch'],0,.26,.02);view('t_shovel',-.6,-.15,1.15,.15,110)
    m=go();cyl((-.4,0,0),(1.9,0,0),.018,m['ch'],0);cyl((1.9,0,0),(1.98,0,-.02),.05,m['dk'],.01);view('t_rod',-.45,-.12,2.05,.12,90)
    m=go();cyl((-.3,0,0),(1.35,0,0),.024,tex('wd','bld_wood.png',1.5,(.8,.65,.5)),0);cyl((1.35,0,0),(1.55,0,0),.018,m['dk'],0);cyl((1.5,0,0),(1.5,0,-.12),.018,m['dk'],0);view('t_pole',-.35,-.2,1.6,.1,90)
    m=go();cyl((0,0,0),(0,0,.8),.03,m['st'],.01);ball(0,0,.84,.055,mat('rd',(.55,.03,.02),0,.5,.15));view('t_lever',-.1,-.05,.1,.95,110)
    m=go();cyl((-.07,0,.09),(.07,0,.09),.07,m['cu'],.02);cyl((.05,0,.14),(.26,0,.24),.012,m['br'],0,10,.006);tor(-.1,0,.12,.06,.012,m['br']);view('t_oil',-.2,-.02,.32,.3,130)
if __name__=='__main__':
    for f in sys.argv[1:]:globals()[f]()
