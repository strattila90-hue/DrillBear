"""Depó 4 képei: ugyanaz a jelenet enyhén ferde nézetben. A néző felé álló lap a helyén marad, a mélység jobbra és felfelé látszik: X = x + y·KX, Y = z + y·KD.
Futtatás (Python 3.13, venv: bpy, pillow): python oblique.py wall|side|roof|back|tank|port|lift|ring|stand|belt|hop|head [0..4]; utána oblique_pack.py. KX, KD a data/depot3.js OB.D és a data/depot2.js RIG.OB.C értékeivel azonos."""
import sys
MY=sys.argv[1:];sys.argv=sys.argv[:1]
import random
import bpy  # a mathutils csak utána érhető el
from mathutils import Matrix,Vector
import tippler
from tippler import *
from tippler import _view
from lib import view as lview
KX=.3
def ob(n,x0,z0,x1,z1,ppm,y0=0,vis=None):
    """a jelenet minden teste y0-tól hátrafelé jobbra dől; az y0 síkban álló lap a képen a helyén marad"""
    bpy.context.view_layer.update();S=Matrix.Identity(4);S[0][1]=KX;S[0][3]=-KX*y0;S[1][3]=-y0
    for o in list(bpy.context.scene.objects):
        if o.get('sh'):continue
        if o.type=='MESH':o.data.transform(S@o.matrix_world);o.matrix_world=Matrix.Identity(4)   # a nyírást csak a pontok tudják megtartani
        elif o.type=='LIGHT':o.matrix_world=Matrix.Translation((0,-y0,0))@o.matrix_world
        o['sh']=1
    if vis is not None:only(vis)
    lview(n,x0,z0,x1,z1,ppm)
def set_k(q):tippler.k=q
def con(n,col,sc=.35,ns=5):
    """beton: foltos tónus, függőleges vízlefolyás, apró pórusok"""
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;N=t.nodes;L=t.links;p=N.get('Principled BSDF');p.inputs['Roughness'].default_value=.88;g=N.new('ShaderNodeNewGeometry');out=None
    def noise(s,det,lo,hi,c0,c1):
        mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=s;L.new(g.outputs['Position'],mp.inputs[0]);z=N.new('ShaderNodeTexNoise');z.inputs['Scale'].default_value=1;z.inputs['Detail'].default_value=det;z.inputs['Roughness'].default_value=.62;L.new(mp.outputs[0],z.inputs['Vector'])
        r=N.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=lo;r.color_ramp.elements[1].position=hi;r.color_ramp.elements[0].color=(*c0,1);r.color_ramp.elements[1].color=(*c1,1);L.new(z.outputs[0],r.inputs[0]);return r.outputs[0],z.outputs[0]
    a,h=noise((sc,sc,sc),7,.32,.7,(.74,.71,.66),(1.08,1.07,1.04));b,_=noise((1.9,1.9,.11),6,.38,.6,(.72,.67,.6),(1,1,1));c,h2=noise((ns,ns,ns),4,.3,.42,(.8,.78,.75),(1,1,1));q=None
    for s in(a,b,c):
        mx=N.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1
        if q is None:mx.inputs[6].default_value=(*col,1)
        else:L.new(q,mx.inputs[6])
        L.new(s,mx.inputs[7]);q=mx.outputs[2]
    L.new(q,p.inputs['Base Color']);u=N.new('ShaderNodeBump');u.inputs['Strength'].default_value=.3;u.inputs['Distance'].default_value=.03;L.new(h2,u.inputs['Height']);L.new(u.outputs[0],p.inputs['Normal']);return m
def soft():
    s=bpy.context.scene;s.view_settings.look='AgX - Medium High Contrast';s.view_settings.exposure=.25
def bulb(x,y,z,m):cyl((x,y+.5,z+.35),(x,y,z+.35),.045,m['dk']);cyl((x,y,z),(x,y,z+.38),.34,m['cu'],.01,32,.07);ball(x,y,z-.02,.13,mat('blb',(1,.78,.45),emit=6))
YF=-3.5   # a tető elülső széle (v8.54): az állvány, a kocsik, a pihenő is a tetőn áll, nem a szegély előtt
def dirt(X0,X1,PER=24.6,d=.05):
    """homok és sár a tetőn: valódi domborzat. A fal tövében összehordott bucka, a láncok kinyomott sara bordanyommal, talicska két kereke, a garat körül kihullott anyag; ahol a magasság 0 alatt van, a beton látszik. A PER szerint ismétlődik (a játék 24,6 m-enként rakja egymás mellé)"""
    import numpy as np
    rng=np.random.default_rng(5);nx=int((X1-X0)/d)+1;ny=int((9.33-YF-.1)/d)+1;x=np.linspace(X0,X1,nx)[None,:];y=np.linspace(YF+.1,9.33,ny)[:,None];u=2*np.pi*x/PER
    def fbm(k0,oc,seed,sq=1.0):
        r=np.random.default_rng(seed);o=np.zeros((ny,nx));a=1.0;t=0
        for i in range(oc):
            f=k0*2**i
            for j in range(5):
                m=int(r.integers(max(1,f//2),f*2+1));w=r.uniform(-1,1)*f*2*np.pi/PER*1.6*sq;o+=a*np.sin(m*u+w*y+r.uniform(0,6.283)+1.1*np.sin(y*.7+r.uniform(0,6.283)))/5
            t+=a*.4;a*=.56
        return o/t
    n1=fbm(3,5,1);n2=fbm(9,5,2);n3=fbm(40,3,3);sm=lambda a,b,v:(lambda q:q*q*(3-2*q))(np.clip((v-a)/(b-a),0,1))
    h=.10*n1+.05*n2-.055                                                     # szórt homokfoltok
    h=np.maximum(h,(.62+.3*n1)*np.exp(-np.maximum(0,9.25-y)/(.62+.22*n2))-.06)   # a fal tövében
    h=np.maximum(h,.17*np.exp(-((y-YF-.47)/.34)**2)*(.5+.9*n1)-.03)                # a szegélynél
    lane=np.zeros((ny,nx))
    for c in(.62,4.1):
        q=np.abs(y-c);inn=1-sm(.5,.66,q);wet=sm(-.75,.1,n1+.35*n2);tread=.5+.5*np.sign(np.sin(2*np.pi*(x/PER*82+q*.9)))   # nyílhegy alakú bordanyom
        t=.062+.02*n2+.045*wet-.05*(1-tread)*wet;h=np.where(inn*wet>.25,np.maximum(np.minimum(h,.05),t*inn),np.where(inn>.4,np.minimum(h,.02),h));lane=np.maximum(lane,inn*wet)
        h=np.maximum(h,(.15+.09*n1+.05*n3)*np.exp(-((q-.8)/.17)**2)*sm(-.6,.4,n1+.3*n2)-.015)   # a lánc által kitolt perem
    for o in(0,.42):   # talicska: két hullámos keréknyom
        c=2.25+.42*np.sin(2*u+.6)+.2*np.sin(3*u)+o;q=np.abs(y-c);h+=np.where(q<.24,-.055*np.exp(-(q/.075)**2)+.028*np.exp(-((q-.15)/.05)**2),0);lane=np.maximum(lane,.8*np.exp(-(q/.1)**2))
    r=np.hypot((x-6.9)/1.9,(y-3.3)/2.0);h=np.maximum(h,(.42+.16*n2+.08*n3)*(1-sm(.1,1.05,r))-.05)   # a garat alatt
    r=np.hypot((x-1.9)/1.5,(y-6.6)/1.1);h=np.maximum(h,(.22+.12*n2)*(1-sm(.1,1,r))-.05)
    h+=.012*n3;h=np.where(x>X1-.3,-.05,h)
    V=np.stack([np.broadcast_to(x,h.shape),np.broadcast_to(y,h.shape),h],-1).reshape(-1,3);I=np.arange(nx*ny).reshape(ny,nx);Fc=np.stack([I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]],-1).reshape(-1,4)
    k=(h>-.03).reshape(-1);Fc=Fc[k[Fc].any(1)];me=bpy.data.meshes.new('dirt');me.from_pydata(V.tolist(),[],Fc.tolist());me.shade_smooth()
    a=me.color_attributes.new('c','FLOAT_COLOR','POINT');dry=np.array([.40,.295,.185]);mud=np.array([.12,.075,.045]);m=np.clip(lane*.95+.25*n2-.05,0,1)[...,None];c=(dry*(1-m)+mud*m)*(1+.16*n3+.12*n1)[...,None];a.data.foreach_set('color',np.concatenate([np.clip(c,0,1),np.ones((ny,nx,1))],-1).astype('f').reshape(-1))
    M=bpy.data.materials.new('dirt');M.use_nodes=True;t=M.node_tree;N=t.nodes;L=t.links;p=N.get('Principled BSDF');p.inputs['Roughness'].default_value=.95;q=N.new('ShaderNodeVertexColor');q.layer_name='c';z=N.new('ShaderNodeTexNoise');z.inputs['Scale'].default_value=16;z.inputs['Detail'].default_value=5
    g=N.new('ShaderNodeNewGeometry');L.new(g.outputs['Position'],z.inputs['Vector']);w=N.new('ShaderNodeValToRGB');w.color_ramp.elements[0].position=.3;w.color_ramp.elements[1].position=.7;w.color_ramp.elements[0].color=(.62,.6,.57,1);w.color_ramp.elements[1].color=(1.15,1.13,1.1,1);L.new(z.outputs[0],w.inputs[0])
    mx=N.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1;L.new(q.outputs[0],mx.inputs[6]);L.new(w.outputs[0],mx.inputs[7]);L.new(mx.outputs[2],p.inputs['Base Color']);bu=N.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.55;bu.inputs['Distance'].default_value=.03;L.new(z.outputs[0],bu.inputs['Height']);L.new(bu.outputs[0],p.inputs['Normal'])
    me.materials.append(M);o=bpy.data.objects.new('dirt',me);bpy.context.collection.objects.link(o)
    # kövek a homokban: csak ahol van anyag
    ro=[mat('rk%d'%i,c,0,.9) for i,c in enumerate(((.2,.15,.11),(.32,.24,.16),(.13,.11,.1)))];n=0
    while n<230:
        a=float(rng.uniform(X0+PER*.25,X1-.5));b=float(rng.uniform(YF+.4,9));hh=h[min(ny-1,int((b-YF-.1)/d)),min(nx-1,int((a-X0)/d))]
        if hh<.03:continue
        r=float(rng.uniform(.03,.085))*(1.7 if abs(a-6.9)<2 and abs(b-3.3)<2 else 1);n+=1
        for q in((a,a-PER) if a-PER>X0 else (a,)):
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=r,location=(q,b,hh+r*.2));e=bpy.context.object;e.scale=(1,.8,.7);e.rotation_euler=(n,n*2,n*3);e.data.materials.append(ro[n%3])
def wall():
    # a csarnok lapos teteje: betontáblák, vágányvas a gép két oldali láncának, vízelvezető; mögötte 7 m magas támfal
    reset(2.6,.95);soft();m=std();random.seed(7);f=con('fl',(.4,.375,.335));w=con('wl',(.66,.62,.55));e=con('ed',(.56,.525,.46));X0,X1,Y1=-34,9.4,9.3
    box((X0+X1)/2,-.2,X1-X0,.4,f,(Y1+YF)/2,Y1-YF,.0)
    for i in range(11):box(-32.8+i*4.1,.002,.06,.012,m['ru'],(Y1+YF)/2,Y1-YF,0)
    for y in(-1.15,3.55,6.6):box((X0+X1)/2,.002,X1-X0,.012,m['ru'],y,.06,0)
    box((X0+X1)/2,-.13,X1-X0,.4,e,YF,.42,.05);box((X0+X1)/2,.075,X1-X0,.02,m['ye'],YF-.03,.12,0)   # szegély
    for y in(.62,4.1):   # járólemezek a láncok alatt
        for i in range(18):
            x=-32.2+i*2.05
            if x<2:box(x,.03,1.98,.06,m['st'],y,1.25,.02);[ball(x+sx*.85,y+sy*.5,.06,.035,m['br'],(1,1,.5)) for sx in(-1,1) for sy in(-1,1)]
    box((X0+X1)/2,.004,X1-X0,.02,m['dk'],7.6,.42,0)   # vízelvezető rács
    for i in range(145):box(X0+i*.3,.02,.05,.03,m['st'],7.6,.42,0)
    for i in range(16):   # olajfolt
        bpy.ops.mesh.primitive_circle_add(vertices=24,radius=.25+random.random()*.55,fill_type='NGON',location=(X0+2+random.random()*31,random.random()*6+.8,.014+i*.0004));o=bpy.context.object;o.scale=(1,.55,1);o.data.materials.append(mat('oil',(.1,.085,.07),0,.35))
    # támfal: táblák, a zsaluzat lyukai, pillérek, fedkő
    H=6.9
    for i in range(11):
        a=-32.8+i*4.1;b=min(a+4.1,X1)
        if b-a<.4:continue
        box((a+b)/2,H/2,b-a-.05,H,w,Y1+.45,.9,.05)
        for z in(1.15,3.45,5.75):
            for x in(a+.75,b-.75):cyl((x,Y1-.012,z),(x,Y1+.1,z),.07,m['ru'],0,16)
        for z in(2.3,4.6):box((a+b)/2,z,b-a-.05,.028,m['ru'],Y1-.004,.02,0)
        if i%2==0 and i:box(a,H/2-.2,.62,H-.4,e,Y1-.18,.4,.06)
    box((X0+X1)/2+.06,H+.16,X1-X0+.2,.32,e,Y1+.42,1.25,.06);box((X0+X1)/2,H+.02,X1-X0,.05,m['dk'],Y1+.4,1.12,0)
    cyl((X0,Y1-.22,1.75),(X1-.4,Y1-.22,1.75),.12,m['cu']);cyl((X0,Y1-.18,2.08),(X1-.4,Y1-.18,2.08),.07,m['st']);[box(X0+1+i*2.05,1.9,.1,.6,m['dk'],Y1-.12,.26,.01) for i in range(21)]
    for x in(-28.7,-20.5,-12.3,-4.1,4.1):bulb(x,Y1-.75,4.9,m)
    for x in(-15.6,.9):box(x,3.3,1.5,.9,m['dk'],Y1-.02,.08,.02);[box(x,2.95+i*.17,1.4,.05,m['st'],Y1-.09,.1,.01,0) for i in range(5)]
    # a tető jobb széle: szegély és korlát, a szalagnak kihagyva
    box(X1-.12,.14,.24,.28,e,6.4,5.8,.04)
    for y in(3.7,5.5,7.3,9.1):cyl((X1-.12,y,.2),(X1-.12,y,1.35),.05,m['ye'])
    for z in(.8,1.33):cyl((X1-.12,3.7,z),(X1-.12,9.1,z),.045,m['ye'])
    dirt(X0,X1)
    ob('apron',-24,-1.4,12.8,10.35,72)
def side():
    # az épület jobb oldala: tégla, pillérek, ablakok, ereszcsatorna; csak az oldalfal látszik
    reset(1.7,.5);soft();m=std();s=bpy.context.scene;b=tex('brk','bld_brick.png',2.6,(1,.82,.72));c=con('ed',(.56,.525,.46));G=-9.94;X=9.4;q=[]
    box(X-1,G/2,2,-G,b,4,10.6,0);gl=mat('gl',(1,.62,.25),emit=.7)
    for y in(.9,4,7.1):
        box(X,-5.4,.12,3.3,m['dk'],y,1.7,.02);box(X+.03,-5.4,.1,3.1,gl,y,1.5,0);[box(X+.06,-6.9+i*.78,.08,.09,m['dk'],y,1.6,0) for i in range(5)];[box(X+.06,-5.4,.08,3.2,m['dk'],y+d,.09,0) for d in(-.5,0,.5)];box(X+.12,-7.15,.3,.2,c,y,2.0,.03);box(X+.1,-3.6,.24,.34,c,y,2.0,.03)
    for y in(-1.0,2.45,5.55,9.0):box(X+.13,G/2-.2,.3,-G-.4,b,y,.6,.03);box(X+.16,-1,.42,.34,c,y,.76,.03);box(X+.16,G+.4,.42,.8,c,y,.76,.03)
    box(X+.1,-.32,.34,.64,c,4,10.7,.04);cyl((X+.34,8.3,-.6),(X+.34,8.3,G),.1,m['cu'])
    lamp(X+4,-3,-2,500,(1,.8,.6),1.5);ob('side',9.0,-10.35,13.0,2.6,56)
def plate(m,x0,x1,y0,y1,z,nx,ny,mt,rv=.026):
    for i in range(nx):
        for j in range(ny):
            a=x0+(x1-x0)*i/nx;b=x0+(x1-x0)*(i+1)/nx;c=y0+(y1-y0)*j/ny;d=y0+(y1-y0)*(j+1)/ny;box((a+b)/2,z,b-a-.03,.05,mt,(c+d)/2,d-c-.03,.012)
            for u in range(5):
                for v in(c+.09,d-.09):ball(a+.1+(b-a-.2)*u/4,v,z+.03,rv,m['dk'],(1,1,.6))
def roof():
    # a gép tetejének lemezei felülről (x: a gép hossza, y: a szélessége), semleges acélszín: a játék a páncélszint színével szorozza
    reset(2.6,1.05);soft();m=std();p=mat('pl',(.34,.33,.31),.55,.5,.1,(.2,.12,.07),ns=1.4);box(5.5,-.03,11,.04,m['dk'],0,2.72,0);plate(m,0,11,-1.36,1.36,0,8,3,p)
    for y in(-.72,.72):box(5.5,.07,10.8,.1,m['st'],y,.1,.02)
    for i in range(37):box(.3+i*.29,.06,.05,.06,m['st'],0,1.1,.01)   # járórács
    for x in(1.9,6.4,9.6):cyl((x,0,0),(x,0,.13),.42,m['st'],.03);cyl((x,0,.1),(x,0,.16),.3,p,.03);[ball(x+math.cos(a)*.36,math.sin(a)*.36,.14,.03,m['br']) for a in[i*math.tau/8 for i in range(8)]]
    s=bpy.context.scene;c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=11;o=bpy.data.objects.new('c',c);o.location=(5.5,0,30);s.collection.objects.link(o);s.camera=o;r=s.render;r.resolution_x=704;r.resolution_y=174;r.filepath=OUT+'roof.png';r.image_settings.color_mode='RGBA';bpy.ops.render.render(write_still=True)
def back():
    # a gép hátfala szemből: nyolcszögű páncéllap, búvónyílás, vonóhorog, két zárlámpa
    reset(3,.95);soft();m=std();p=mat('pl',(.34,.33,.31),.55,.5,.1,(.2,.12,.07),ns=1.4);w,h=3.3,3.55
    bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.scale=(w,.3,h);bpy.ops.object.transform_apply(scale=True);fin(o,p,.42)
    o.modifiers['b'].segments=1;box(0,0,2.3,2.4,m['st'],-.17,.08,.05);box(0,0,2.1,2.2,p,-.2,.08,.05)
    for a in range(9):
        for sx in(-1,1):ball(sx*1.1,-.22,-1.1+a*.275,.04,m['br']);ball(-1.1+a*.275,-.22,sx*1.1,.04,m['br'])
    cyl((0,-.2,.25),(0,-.34,.25),.62,m['st'],.04,48);cyl((0,-.34,.25),(0,-.38,.25),.5,p,.03,48);tor(0,-.44,.25,.24,.04,m['br']);box(0,.25,.44,.05,m['br'],-.42,.04,.01);box(0,.25,.05,.44,m['br'],-.42,.04,.01)
    box(0,-.95,.5,.34,m['dk'],-.32,.24,.04);tor(0,-.5,-.95,.15,.045,m['ye'])
    for sx in(-1,1):cyl((sx*.86,-.2,-.78),(sx*.86,-.34,-.78),.15,m['cu'],.02);ball(sx*.86,-.34,-.78,.11,mat('rl',(1,.1,.03),emit=1.4),(1,.5,1))
    shot('back',-1.65,-1.775,1.65,1.775,64)
def tank():
    # a tartály oldala (a mélység mentén) és nyitott teteje; a játék ferdén rajzolja a festett homloklaphoz
    reset(3,.9);m=std();d,h=2.2,1.75
    box(d/2,h/2,d-.1,h-.1,m['cu'],0,1.6,.05)
    for z in(.09,h-.1):box(d/2,z,d,.19,m['st'],-.02,1.72,.03);riv([.14+i*.213 for i in range(10)],z,-.9,m['br'],.04)
    for x in(.09,.76,1.44,d-.09):box(x,h/2,.16,h,m['st'],-.02,1.72,.03);[ball(x,-.9,.35+i*.27,.035,m['br']) for i in range(5)]
    shot('contS',0,0,d,h,80)
    reset(2.4,.8);m=std();w=2.75;s=bpy.context.scene
    box(w/2,-.5,w,.1,m['ru'],0,d,0);[box(x,-.2,.13,.6,m['cu'],0,d,.03) for x in(.065,w-.065)];[box(w/2,-.2,w,.6,m['cu'],y,.13,.03) for y in(-d/2+.065,d/2-.065)]
    [ball(.2+i*.26,y,.1,.035,m['br']) for i in range(10) for y in(-d/2+.065,d/2-.065)]
    c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=w;o=bpy.data.objects.new('c',c);o.location=(w/2,0,30);s.collection.objects.link(o);s.camera=o;r=s.render;r.resolution_x=220;r.resolution_y=176;r.filepath=OUT+'contT.png';r.image_settings.color_mode='RGBA';bpy.ops.render.render(write_still=True)
def port():
    # a gép hátsó ajtaja (v8.54): a géptestből kiálló keret; a nyílás síkja x = .3, y a mélység a gép oldalától. portO: nyitva, görgősorral, portC: leengedett redőnnyel. Számok: data/depot3.js PORT
    X=.3;y0,y1=.42,3.02;z0,z1=3.18,5.78;a0,a1=.56,2.88;b0,b1=3.32,5.52
    for n in 'OC':
        reset(3,.95);soft();m=std();p=mat('pl',(.34,.33,.31),.55,.5,.1,(.2,.12,.07),ns=1.4);bl=mat('blk',(.012,.011,.01),0,.95);L=1.05;cx=X-L/2
        box(cx,(z0+z1)/2,L,z1-z0,p,(y0+a0)/2,a0-y0,.02);box(cx,(z0+z1)/2,L,z1-z0,p,(a1+y1)/2,y1-a1,.02);box(cx,(b1+z1)/2,L,z1-b1,p,(y0+y1)/2,y1-y0,.02);box(cx,(z0+b0)/2,L,b0-z0,p,(y0+y1)/2,y1-y0,.02)
        box(X-.95,(b0+b1)/2,.04,b1-b0,bl,(a0+a1)/2,a1-a0,0)
        for y in(y0+.02,y1-.02):box(X,(z0+z1)/2,.1,z1-z0+.06,m['st'],y,.13,.02)
        for z in(z0+.02,z1-.02):box(X,z,.1,.13,m['st'],(y0+y1)/2,y1-y0+.1,.02)
        [ball(X+.05,y,z,.032,m['br']) for y in(y0+.02,y1-.02) for z in[z0+.12+i*.262 for i in range(10)]];[ball(X+.05,y,z1-.02,.032,m['br']) for y in[y0+.2+i*.244 for i in range(10)]]
        box(X-L+.06,(z0+z1)/2,.12,z1-z0+.05,m['cu'],y0-.02,.06,.015);[ball(x,y0-.02,z,.03,m['br']) for x in(X-.86,X-.14) for z in[z0+.15+i*.33 for i in range(8)]];box(X-.5,(z0+z1)/2,.5,1.5,p,y0-.02,.05,.02)
        for i in range(7):box(X-.9+i*.14,z1+.01,.05,.05,m['st'],(y0+y1)/2,y1-y0-.2,.01)
        if n=='O':
            for i in range(5):cyl((X-.08-i*.19,a0,b0+.015),(X-.08-i*.19,a1,b0+.015),.055,m['ch'],.005,20)
            box(X-.08,b1-.05,.2,.12,m['ye'],(a0+a1)/2,a1-a0,.02)
        else:
            for i in range(12):box(X-.06,b0+.09+i*(b1-b0)/12,.07,(b1-b0)/12-.018,m['st'] if i else m['ye'],(a0+a1)/2,a1-a0,.02)
        lamp(X+2.2,1.2,5.2,46,(1,.82,.6),.6);ob('port'+n,-.9,3.0,2.35,6.75,80)
def hop():
    # a garat, alján a törőházzal (v8.54): a tölcsér szája z = 3.4; a ház homloklapján ablak, a két hengert a játék rajzolja bele (data/depot3.js CRUSH)
    import bmesh
    k=tippler.k;reset(3,.85);m=std();b=m['bd'];n=64;Z0=.3;bm=bmesh.new();V=[[bm.verts.new((math.cos(math.tau*i/n)*r,math.sin(math.tau*i/n)*r,z)) for i in range(n)] for r,z in((1.75,3.4),(1.72,2.75),(.84,2.16),(.84,1.9))]
    for a,c in zip(V,V[1:]):[bm.faces.new((a[i],a[(i+1)%n],c[(i+1)%n],c[i])) for i in range(n)]
    me=bpy.data.meshes.new('s');bm.to_mesh(me);o=bpy.data.objects.new('s',me);bpy.context.scene.collection.objects.link(o);o.data.materials.append(b);[setattr(q,'use_smooth',True) for q in me.polygons];o.modifiers.new('e','EDGE_SPLIT');o.modifiers.new('t','SOLIDIFY').thickness=.07
    for z,r in((3.4,1.8),(2.75,1.76)):tor(0,0,z,r,.07,m['cu'] if z>3 else m['st'],'z')
    [ball(math.cos(a)*1.78,math.sin(a)*1.78,z,.045,m['br']) for z in(3.22,2.93) for a in[math.pi*(1+(i+.5)/16) for i in range(16)]]
    if 'gl' in m:tor(0,0,3.07,1.79,.03,m['gl'],'z')
    if k>=2:
        for i in range(8):a=math.pi*(1+(i+.5)/8);cyl((math.cos(a)*1.66,math.sin(a)*1.66,2.66),(math.cos(a)*.92,math.sin(a)*.92,2.17),.05,m['cu'],.01,12)
    for a in(.6,2.54,3.74,5.68):x,y=math.cos(a)*1.85,math.sin(a)*1.85;box(x,(2.8+Z0)/2,.2,2.8-Z0,m['st'],y,.2,.03);box(x,Z0+.05,.5,.1,m['dk'],y,.5,.02)   # a garat közepe 1,12 m-rel beljebb áll: a talp síkja a képen ennyivel feljebb van
    # a ház: homloklapja y = -.8, a mélység itt is jobbra dől
    O0=objs();f=-.8;w,z0,z1=1.02,1.0,2.18;q=(-.75,.75,1.294,2.034)
    for x0,x1 in((-w,q[0]),(q[1],w)):box((x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0,b,f+.75,1.5,.02)
    box(0,(z0+q[2])/2,1.52,q[2]-z0,b,f+.75,1.5,.01);box(0,(q[3]+z1)/2,1.52,z1-q[3],b,f+.75,1.5,.01);box(0,1.66,1.52,.8,mat('blk',(.012,.011,.01),0,.95),f+.8,.05,0)
    for x in(q[0]-.05,q[1]+.05):box(x,1.664,.1,.94,m['cu'],f-.02,.07,.015)
    for z in(q[2]-.05,q[3]+.05):box(0,z,1.7,.1,m['cu'],f-.02,.07,.015)
    [ball(sx*(w-.09),f-.02,z0+.1+i*.196,.03,m['br']) for sx in(-1,1) for i in range(6)];box(0,z0+.02,2*w+.12,.09,m['st'],f+.75,1.6,.02);box(0,z1,2*w+.12,.09,m['st'],f+.75,1.6,.02)
    box(w+.16,1.5,.34,.5,m['st'],f+.6,.6,.04);cyl((w+.16,f+.3,1.5),(w+.16,f+.12,1.5),.17,m['cu'],.02);box(0,.92,1.1,.16,m['ru'],f+.75,1.1,.02)
    bpy.context.view_layer.update();S=Matrix.Identity(4);S[0][1]=KX;S[0][3]=-KX*f
    for o in objs()-O0:o.data.transform(S@o.matrix_world);o.matrix_world=Matrix.Identity(4);o['sh']=1
    ob('hopO%d'%k,-2.2,-.7,2.2,4.1,85)
def head():
    # zárt átadófej a szalag végén (v8.54): a dob és az átesés burkolata, karimája a siló tetejének gallérján ül. A homloklap síkja y = -.75; a siló közepe a képen x = 16.4
    k=tippler.k;reset(3,.9);m=std();b=m['bd'];c=16.4-.75*KX;f=-.75
    bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;me=o.data;P=((15.35,5.98),(16.98,5.98),(16.98,7.02),(16.5,7.42),(15.35,7.1));import bmesh
    bm=bmesh.new();A=[bm.verts.new((x,f,z)) for x,z in P];B=[bm.verts.new((x,-f,z)) for x,z in P];bm.faces.new(A);bm.faces.new(B[::-1]);[bm.faces.new((A[(i+1)%5],A[i],B[i],B[(i+1)%5])) for i in range(5)];bm.normal_update();bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);fin(o,b,.04)
    for i in range(5):
        p,q=P[i],P[(i+1)%5];cyl((p[0],f-.01,p[1]),(q[0],f-.01,q[1]),.05,m['cu'],.01,12)
        for j in range(1,6):u=j/6;ball(p[0]+(q[0]-p[0])*u,f-.05,p[1]+(q[1]-p[1])*u,.028,m['br'])
    for x in(15.72,16.7):box(x,6.55,.09,1.05,m['st'],f-.02,.07,.015)
    box(15.33,6.42,.05,.8,m['ru'],0,1.36,0);[box(15.29,6.4,.03,.74,m['dk'],-.6+i*.17,.14,.005) for i in range(8)]   # gumifüggöny a szalag belépésénél
    cyl((16.2,f-.16,6.55),(16.2,f+.02,6.55),.4,m['st'],.02,40);cyl((16.2,f-.2,6.55),(16.2,f-.14,6.55),.13,m['br'],.01)   # a dob csapágyháza, előtte forog a kerék
    if 'gl' in m:tor(16.2,f-.17,6.55,.4,.025,m['gl']);box(16.2,7.02,1.1,.05,m['gl'],f-.03,.04,.01)
    cyl((c,0,5.9),(c,0,6.06),.86,m['cu'],.02,64);cyl((c,0,5.62),(c,0,5.92),.84,b,.02,64);cyl((c,0,5.62),(c,0,5.74),1.02,m['st'],.02,64)
    [ball(c+math.cos(a)*.95,math.sin(a)*.95,5.76,.035,m['br']) for a in[math.pi*(1+(i+.5)/14) for i in range(14)]]
    cyl((15.9,.1,7.15),(15.9,.1,7.75),.09,m['st'],.01);cyl((15.9,.1,7.72),(15.9,.1,7.8),.17,m['cu'],.02)   # szellőző
    cyl((16.98,f+.3,6.5),(17.02,f+.3,6.5),.2,m['cu'],.01);ob('head%d'%k,14.9,5.3,17.9,8.2,85,f)
def lift():
    # az emelő oszlopai és kocsija, külön a hátsó (B) és az elülső (F) fele: köztük áll a tartály
    k=tippler.k;reset(3,.9);m=std();B=[];F=[]
    for x in(-1.72,1.72):
        for y,t in((-1.05,F),(1.05,B)):t.append(box(x,3.3,.2,6.6,m['st'],y,.2,.03));t+=[ball(x,y-.12,.35+i*.4,.03,m['br']) for i in range(16)];t.append(cyl((x,y,6.6),(x,y,6.75),.2,m['cu'],.02));t.append(cyl((x,y-.23,.2),(x,y-.23,2.2),.13,m['cu'],.02));t.append(box(x,.1,.6,.2,m['dk'],y,.7,.03))
        for i in range(6):B.append(cyl((x,-1.05,.7+i*1.1),(x,1.05,(.7+i*1.1)+(.55 if i%2 else -.35)),.05,m['st'],.01,8))
        B.append(box(x,.08,.3,.16,m['dk'],0,2.1,.03))
    B.append(cyl((-1.72,1.05,6.5),(1.72,1.05,6.5),.08,m['st'],.01));F0,B0=set(F),set(B)
    ob('mastB%d'%k,-2.1,0,2.8,7.5,80,-1.15,B0);only(objs());ob('mastF%d'%k,-2.1,0,2.8,7.5,80,-1.15,F0)
    reset(3,.9);m=std();B=[];F=[]
    for z in(0,2.1):
        F.append(box(0,z-.12,3.2,.24,m['ye'],-.96,.12,.03));B.append(box(0,z-.14,3.2,.2,m['st'],.06,1.9,.04));B.append(box(0,z-.12,3.2,.24,m['ye'],.96,.1,.03));B+=[cyl((-1.4+i*.35,-.86,z+.02),(-1.4+i*.35,.9,z+.02),.075,m['ch'],.005) for i in range(9)]
        F+=[ball(-1.45+i*.29,-1.03,z-.12,.04,m['dk']) for i in range(11)]
    for x in(-1.52,1.52):
        for y,t in((-.95,F),(.95,B)):t.append(box(x,.95,.14,2.1,m['st'],y,.14,.02))
    F0,B0=set(F),set(B);ob('deckB%d'%k,-1.75,-.3,2.45,2.85,90,-1.02,B0);only(objs());ob('deckF%d'%k,-1.75,-.3,2.45,2.85,90,-1.02,F0)
def ring():
    # elülső és hátsó gyűrű szemből (a játék forgatja), az őket összekötő rúd ferdén: nyolc példányban forog velük
    k=tippler.k
    for n,y in(('ringF',-1),('ringB',1)):
        reset(3 if y<0 else 1.9,.9 if y<0 else .6);m=std();R=1.95;tor(0,0,0,R,.13,m['st']);tor(0,-.07,0,R-.17,.055,m['cu'])
        for i in range(40):a=math.tau*i/40;box(math.cos(a)*(R+.13),math.sin(a)*(R+.13),.1,.13,m['dk'],0,.16,.01,rot=-a)
        [ball(math.cos(a)*R,-.12,math.sin(a)*R,.045,m['br']) for a in[math.tau*(i+.5)/20 for i in range(20)]]
        box(0,-.98,3.0,.2,m['cu'],0,.14,.03);box(0,1.0,2.9,.14,m['st'],0,.12,.02)
        for sx in(-1,1):box(sx*1.42,0,.13,1.9,m['st'],0,.12,.02);box(sx*1.05,.9,.5,.2,m['ye'],-.05,.12,.03)
        if k>=2 and y<0:
            for i in range(8):a=math.tau*i/8;box(math.cos(a)*(R-.02),math.sin(a)*(R-.02),.5,.3,m['bd'],-.08,.1,.05,rot=-a+math.pi/2)
        if 'gl' in m and y<0:tor(0,-.15,0,R-.06,.028,m['gl'])
        shot(n+str(k),-2.2,-2.2,2.2,2.2,110 if y<0 else 80)
    reset(3,.9);m=std();cyl((0,0,0),(0,2.24,0),.085,m['st']);[cyl((0,y,0),(0,y+.08,0),.13,m['cu'],.01) for y in(.12,2.0)];ob('bar%d'%k,-.2,-.2,.92,.85,90)
def stand():
    k=tippler.k;reset(3,.9);m=std();gx,gz,b=1.62,4.84,2.3;B=[];F=[]
    for sx in(-1,1):
        for y,t in((-1.12,F),(1.12,B)):
            t+=[cyl((sx*gx,y,gz),(sx*b,y,.1),.14,m['st'],.02,4),cyl((sx*(b-.12),y,3.2),(sx*(b+.28),y,.1),.1,m['st'],.02,4),box(sx*(b+.1),.08,.95,.16,m['dk'],y,.5,.03)]+[box(sx*(b+.02-.07*i),.75+i*.85,.42,.1,m['st'],y,.12,.02) for i in range(4)]
            t+=[cyl((sx*gx,y-.17,gz),(sx*gx,y+.17,gz),.31,m['cu'],.03),cyl((sx*gx,y-.21,gz),(sx*gx,y+.21,gz),.12,m['br'],.02)]
        B+=[cyl((sx*gx,-.95,gz),(sx*gx,.95,gz),.09,m['ch'],.01),cyl((sx*(b-.1),-1.12,3.1),(sx*(b-.1),1.12,3.1),.08,m['st'],.01),cyl((sx*(b+.05),-1.12,.6),(sx*(b-.08),1.12,3.0),.05,m['st'],.01,8),cyl((sx*(b-.08),-1.12,3.0),(sx*(b+.05),1.12,.6),.05,m['st'],.01,8)]
    x,z=b+.12,3.75;F+=[box(x-.15,z-.45,.9,.14,m['dk'],-1.3,.6,.02),cyl((x,-1.6,z),(x,-.4,z),.42,m['bd'],.04),cyl((x,-1.66,z),(x,-1.58,z),.29,m['cu'],.03)]+[ball(x+math.cos(a)*.36,-1.6,z+math.sin(a)*.36,.03,m['br']) for a in[i*math.tau/8 for i in range(8)]]
    if 'gl' in m:F.append(cyl((x,-1.7,z),(x,-1.65,z),.11,m['gl'],.01))
    F0,B0=set(F),set(B);ob('standB%d'%k,-2.9,-.1,3.7,6.6,76,-1.25,B0);only(objs());ob('standF%d'%k,-2.9,-.1,3.7,6.6,76,-1.25,F0)
def belt():
    # a ferde szalag: mélységgel, védőkorláttal; a szalag síkja és vége ugyanott, mint eddig (yard.beltb)
    k=tippler.k;import yard;P=Vector((6.8,0,.8));Q=Vector((16.2,0,6.5));d=Q-P;L=d.length;reset(3,.85);m=std()
    for y in(-.6,.6):
        box(L/2,-.62,L+.9,.13,m['st'],y,.13,.02);box(L/2,.02,L+.9,.16,m['cu'],y,.1,.02);n=13
        for i in range(n):a=i*L/n;box(a+L/n/4,-.3,.09,.72,m['st'],y,.08,.01,rot=-.6);box(a+L/n*.75,-.3,.09,.72,m['st'],y,.08,.01,rot=.6)
    for i in range(14):box(.2+i*L/13,-.62,.1,.1,m['st'],0,1.2,.01)
    box(L/2,.1,L+.3,.06,m['ru'],0,1.05,.02);box(L/2,-.4,L+.3,.05,m['ru'],0,1.0,.01)
    for i in range(12):x=.5+i*.95;cyl((x,.62,.05),(x,.62,.95),.03,m['ye'],0,10)
    for z in(.5,.95):cyl((.5,.62,z),(L-.05,.62,z),.03,m['ye'],0,10)
    for x in(-.2,L+.2):cyl((x,-.6,0),(x,.6,0),.22,m['dk'],.03)
    for i in range(16):x=.35+i*.74;ball(x,-.67,.02,.045,m['br'])
    if 'gl' in m:cyl((0,-.68,-.62),(L,-.68,-.62),.03,m['gl'],0,10)
    X=d.normalized();Yv=Vector((0,1,0));Zv=X.cross(Yv);R=Matrix((X,Yv,Zv)).transposed().to_4x4();R.translation=P;yard.group(R)
    for a in(.55,2.45):   # a szalag alsó végének lábai a tetőn
        x=6.8+a*d.x/L+.62*d.z/L;z=.8+a*d.z/L-.62*d.x/L
        for y in(-.6,.6):box(x,z/2+.05,.13,z,m['st'],y,.13,.02);box(x,.05,.42,.1,m['dk'],y,.4,.02);ball(x,y-.08,z,.05,m['br'])
        cyl((x,-.6,.35),(x,.6,z-.1),.035,m['st'],.0,8)
    ob('beltO%d'%k,5.8,-.6,17.2,8.3,80,-.6)
if __name__=='__main__':
    J=[]
    for a in MY:
        if a.isdigit():J[-1][1].append(int(a))
        else:J.append((a,[]))
    for f,l in J:
        for q in l or [1]:set_k(q);globals()[f]()
