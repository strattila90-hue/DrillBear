from lib import *
import random;random.seed(4)
s=reset(1.5,.33);bpy.context.scene.view_settings.look='AgX - Medium High Contrast';bpy.context.scene.view_settings.exposure=.12;m=std();br=tex('brk','bld_brick.png',2.6,(1,.82,.72));br2=tex('brk2','bld_brick.png',2.2,(.62,.5,.44));con=mat('con',(.42,.38,.33),0,.9,.35,(.12,.1,.085),ns=1.2);wd=tex('wd','bld_wood.png',2,(.9,.75,.6));pan=tex('pan','bld_panel.png',2.6,(.75,.72,.7),.5)
G=-9.94
def arch(cx,w,top,sp):  # vágószerszám: boltíves nyílás
    bpy.ops.mesh.primitive_cube_add(size=1,location=(cx,0,(G+sp)/2-.5));o=bpy.context.object;o.scale=(w,4,sp-G+1);bpy.ops.object.transform_apply(location=False,rotation=False)
    bpy.ops.mesh.primitive_cylinder_add(radius=w/2,depth=4,location=(cx,0,sp),rotation=(math.pi/2,0,0),vertices=64);c=bpy.context.object;c.scale=(1,(top-sp)/(w/2),1);return[o,c]
bpy.ops.mesh.primitive_cube_add(size=1,location=((-30+9.2)/2,1,G/2-.2));W=bpy.context.object;W.scale=(39.2,2,-G-.4);bpy.ops.object.transform_apply(location=False,rotation=False);W.data.materials.append(br)
AR=[(-26.1,3.6,-3,-4.8),(-20.6,3.6,-3,-4.8),(-15,3.6,-3,-4.8),(-11.05,1.9,-5.2,-6.15)];cut=[]
for a in AR:cut+=arch(*a)
bpy.ops.mesh.primitive_cube_add(size=1,location=(.1,0,(-1.35+G-1)/2));o=bpy.context.object;o.scale=(16.2,5,-1.35-G+1);bpy.ops.object.transform_apply(location=False,rotation=False);cut.append(o)
for c in cut:
    q=W.modifiers.new('x','BOOLEAN');q.operation='DIFFERENCE';q.object=c;q.solver='EXACT';c.hide_render=True;c.hide_viewport=True
# boltív kövei
for cx,w,top,sp in AR:
    n=13
    for i in range(n):
        a=math.pi*(i+.5)/n;rx=w/2+.2;rz=(top-sp)+.2;box(cx+math.cos(a)*rx,sp+math.sin(a)*rz,.46,math.pi*w/2/n*.94,con,-.06,.3,.04,rot=a)
    for z in range(6):
        for sg in(-1,1):
            if sp-.3-z*.62>G:box(cx+sg*(w/2+.18),sp-.3-z*.62,.44,.56,con,-.06,.3,.04)
    bpy.ops.mesh.primitive_plane_add(size=1,location=(cx,4.5,(G+top)/2),rotation=(math.pi/2,0,0));b=bpy.context.object;b.scale=(w+3,-G,1);b.data.materials.append(br2);lamp(cx,1.6,top-1.1,150,(1,.55,.22),.2);ball(cx,1.2,top-1,.13,mat('blb',(1,.72,.35),emit=14));cyl((cx,1.2,top),(cx,1.2,top-.9),.03,m['dk'])
    for i in range(3):box(cx-1+i*.9*w/3.6,G+.5+.1*i,.8,.8,wd,2.4+i*.2,.8,.04,rot=.05*i)
# pillérek, párkány
for x in(-28.5,-23.35,-17.8,-12.6,-9.0,8.75):
    box(x,-5.2,.85,9.6,br,-.2,.5,.03);box(x,-1.0,1.1,.35,con,-.25,.7);box(x,G+.35,1.1,.7,con,-.25,.7)
box(-10.35,-.21,39.9,.42,con,4,10.6,.05)
for i in range(21):box(-29.5+i*1.9,.004,.05,.01,m['ru'],4,10.6,0)
for y in(1.6,4.6):box(-10.35,.004,39.9,.01,m['ru'],y,.05,0)
box(-10.35,.006,39.9,.012,m['ye'],-.75,.16,0)
for i in range(14):cyl((-29.6+i*3,8.6,0),(-29.6+i*3,8.6,1.1),.05,m['ye'])
for z in(.55,1.08):cyl((-30,8.6,z),(9.4,8.6,z),.035,m['ye'])
for i in range(60):box(-29.8+i*.66,-.6,.3,.34,con,-.15,.35,.03)
# a csarnok belseje
bpy.ops.mesh.primitive_plane_add(size=1,location=(.1,9,(G)/2),rotation=(math.pi/2,0,0));b=bpy.context.object;b.scale=(22,-G+2,1);b.data.materials.append(br2)
bpy.ops.mesh.primitive_plane_add(size=1,location=(-10,4.3,G));b=bpy.context.object;b.scale=(39,9.6,1);b.data.materials.append(con)
box(.1,-1.0,16.6,.7,m['dk'],4.5,9)
glass=mat('gl',(.2,.33,.5),emit=.55)
for x in(-5.6,-1.3,3,7.1):
    box(x,-5.6,2.5,2.6,glass,8.9,.05,0)
    for i in range(5):box(x-1.25+i*.625,-5.6,.09,2.6,m['dk'],8.8,.1,0)
    for i in range(4):box(x,-6.9+i*.87,2.5,.09,m['dk'],8.8,.1,0)
    box(x,-4.2,2.9,.25,con,8.8,.3)
for x in(-7.75,-3.35,1,5.2,7.95):
    for d in(-.22,.22):box(x+d,-6,.14,10,m['st'],2.6 if abs(x)>7.5 else 6.5,.5,.02)
    for i in range(12):
        box(x,-1.8-i*.8,.5,.09,m['st'],2.6 if abs(x)>7.5 else 6.5,.12,.01,rot=.7*(-1)**i)
# kerettartó a nyílás körül, nyílásív helyett vastag acélgerenda
box(.1,-1.32,17,.62,m['st'],-.1,.55);box(.1,-1.05,17.1,.1,m['cu'],-.12,.7);box(.1,-1.6,17.1,.1,m['cu'],-.12,.7);riv([-8+i*.42 for i in range(39)],-1.32,-.4,m['br'],.055)
for x in(-8.05,8.25):box(x,-6.2,.42,9.4,m['st'],-.1,.55);[ball(x,-.4,-2+-.5*i,.05,m['br']) for i in range(18)]
# darupálya
box(.1,-2.4,16,.16,m['st'],1.2,.5,.01);box(.1,-2.24,16,.06,m['ch'],1.2,.12,.01)
# kohó
F=-5.45
cyl((F,3,-11),(F,3,-4.9),2.05,m['rs'],.05,64);cyl((F,3,-4.9),(F,3,-2.2),2.05,m['rs'],.03,64,1.2);cyl((F,3,-2.2),(F,3,-1),1.1,m['dk'],.02,48)
for z,r in((-9.7,2.15),(-8.9,2.13),(-6.7,2.13),(-4.95,2.13),(-3.6,1.72),(-2.3,1.28)):
    cyl((F,3,z-.13),(F,3,z+.13),r,m['st'],.03,64)
    for i in range(15):
        a=math.pi*(1+(i+.5)/15);ball(F+math.cos(a)*r,3+math.sin(a)*r,z,.06,m['br'])
cyl((F,.72,-7.85),(F,1.6,-7.85),.86,m['st'],.05,48);tor(F,.72,-7.85,.78,.1,m['cu']);cyl((F,.66,-7.85),(F,1,-7.85),.68,mat('fire',(1,.2,.02),emit=1.6),0,48)
for i in range(8):
    a=i*math.pi/4;ball(F+math.cos(a)*.78,.62,-7.85+math.sin(a)*.78,.06,m['br'])
# fúvóka-körvezeték, csövek
tor(F,3,-6.05,2.4,.17,m['cu'],'z');cyl((F-1.7,1.2,-6.05),(F-1.7,1.2,-1.5),.17,m['cu']);cyl((F+2.35,2.6,-6.05),(F+2.35,2.6,-10.8),.12,m['cu'])
for x in(F-1.2,F+1.2):cyl((x,.95,-6.05),(x*1+.0,1.25,-6.6),.12,m['cu'],.01,24,.07)
# csapolócsatorna
box(-2.38,-3.93,2.6,.12,m['st'],1.1,.62,.02,rot=-.153);box(-2.38,-3.78,2.6,.3,m['st'],1.38,.07,.02,rot=-.153);box(-2.38,-3.98,2.62,.1,m['cu'],.78,.06,.01,rot=-.153);cyl((-3.75,1.6,-3.7),(-3.55,1.1,-3.7),.36,m['cu'],.03)
for x in(-2.9,-1.6):cyl((x,1.3,-4.1),(x,1.3,-11),.09,m['dk'])
# öntőpad
box(5.05,-8.1,6.5,.28,m['st'],1.3,1.5);box(5.05,-8.24,6.5,.08,m['cu'],.55,.06,.01)
for x in(2,4,6,8):box(x,-9.6,.24,2.8,m['dk'],1.3,.3)
for x in(2.9,4.35,5.8,7.25):
    for d in(-.56,.56):box(x+d,-7.58,.13,.8,m['dk'],1.3,1.2,.03)
    box(x,-7.93,1.2,.12,m['dk'],1.3,1.2);box(x,-7.55,1.1,.75,m['dk'],1.9,.1)
# polcok, hordók, ládák hátul
for i in range(5):cyl((-1.6+i*.62,6,G),(-1.6+i*.62,6,G+1.1),.29,m['rs' if i%2 else 'cu'])
for i in range(4):box(3+i*1.1,G+.55,.95,1.1,wd,7,.9,.03,rot=.02*i)
# fények
lamp(F,-.3,-7.85,420,(1,.36,.08),.5);lamp(-1.5,.2,-4.6,190,(1,.42,.1),.6);lamp(4.8,-.6,-6.6,150,(1,.45,.14),.8)
for x in(-3.2,1.8,6.2):
    lamp(x,4,-3.3,260,(1,.72,.42),.3);cyl((x,3.4,-1.2),(x,3.4,-2.9),.03,m['dk']);cyl((x,3.4,-3.25),(x,3.4,-2.9),.42,m['dk'],.01,32,.1);ball(x,3.3,-3.28,.15,mat('blb',(1,.72,.35),emit=14))
# falilámpák, csövek a külső falon
for x in(-23.35,-17.8,-12.6,8.75):
    cyl((x,-.5,-2.2),(x,-1,-2.2),.05,m['dk']);cyl((x,-1,-2.45),(x,-1,-2.2),.3,m['cu'],.01,32,.08);ball(x,-1,-2.47,.12,mat('blb',(1,.72,.35),emit=14));lamp(x,-1.5,-2.9,70,(1,.6,.25),.15)
cyl((-29,-.35,-1.55),(-9.4,-.35,-1.55),.13,m['cu']);cyl((-29,-.35,-1.9),(-9.4,-.35,-1.9),.08,m['st'])
for i in range(11):box(-28+i*1.8,-1.7,.12,.75,m['dk'],-.35,.32,.01)
view('wall',-24,-10.0,9.8,2.75,float(os.environ.get('PPM',56)))
