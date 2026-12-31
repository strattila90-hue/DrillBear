from lib import *
s=init(spp=36,exp=.3);M=root()
W=s.world;W.use_nodes=True;t=W.node_tree;b=next(x for x in t.nodes if x.type=='BACKGROUND')
g=t.nodes.new('ShaderNodeTexCoord');sp=t.nodes.new('ShaderNodeSeparateXYZ');r=t.nodes.new('ShaderNodeValToRGB');t.links.new(g.outputs['Generated'],sp.inputs[0]);t.links.new(sp.outputs[2],r.inputs[0]);t.links.new(r.outputs[0],b.inputs[0])
R=r.color_ramp;R.elements[0].position=0;R.elements[0].color=(1,.36,.1,1);R.elements[1].position=.6;R.elements[1].color=(.012,.03,.075,1)
for p,c in((.05,(.75,.3,.13,1)),(.13,(.25,.17,.16,1)),(.28,(.05,.075,.13,1))):e=R.elements.new(p);e.color=c
b.inputs[1].default_value=.8
gr=rocky((.055,.045,.038),.25,.5);terrain(500,500,260,lambda x,y:.5*noise.noise(V((x*.08,y*.08,0)))*min(1,max(0,(math.hypot(x,y)-9)/12))+.05*noise.noise(V((x*.9,y*.9,2)))-.02+max(0,(y-60))**1.0*.0,gr)
mt=rocky((.03,.032,.04),.02,1)
terrain(1600,260,300,lambda x,y:-20+130*max(0,1-abs(y-620)/130)*(0.35+1.1*noise.fractal(V((x*.006,y*.006,3)),1,2,6)+.3),mt,(0,620,0))
sun=light('SUN',(0,0,0),None,4,(1,.55,.28),.02);sun.rotation_euler=(V((-.25,-1,-.075))).to_track_quat('-Z','Y').to_euler()
# Max és Lina: felöltöztetett alakok (kabát, csizma), Lina kezében lámpás, Max kezében sisak
def loft(R,m,seg=48,seed=0):# gyűrűk: z, x, y (közép), rx, ry, redő
  vs=[];fs=[]
  for z,cx,cy,rx,ry,fo in R:
    for k in range(seg):a=k/seg*math.tau;w=1+fo*(.6*math.sin(a*7+z*3+seed)+.5*noise.noise(V((math.cos(a)*2,math.sin(a)*2,z*3+seed))));vs.append((cx+math.cos(a)*rx*w,cy+math.sin(a)*ry*w,z))
  n=len(R)
  for i in range(n-1):
    for k in range(seg):fs.append((i*seg+k,i*seg+(k+1)%seg,(i+1)*seg+(k+1)%seg,(i+1)*seg+k))
  fs+=[tuple(range(seg))[::-1],tuple((n-1)*seg+k for k in range(seg))];me=bpy.data.meshes.new('man');me.from_pydata(vs,[],fs);me.shade_smooth();me.materials.append(m);o=bpy.data.objects.new('man',me);bpy.context.collection.objects.link(o);return o
def tube(P,m):# végtag: pontok (x,y,z,r)
  o=None;C=bpy.data.curves.new('man','CURVE');C.dimensions='3D';C.bevel_depth=1;C.bevel_resolution=8;C.use_fill_caps=True;sp=C.splines.new('BEZIER');sp.bezier_points.add(len(P)-1)
  for q,p in zip(sp.bezier_points,P):q.co=p[:3];q.radius=p[3];q.handle_left_type=q.handle_right_type='AUTO'
  C.materials.append(m);o=bpy.data.objects.new('man',C);bpy.context.collection.objects.link(o);return o
def ell(p,r,m):bpy.ops.mesh.primitive_uv_sphere_add(radius=1,location=p,segments=32,ring_count=18);o=bpy.context.object;o.name='man_e';o.scale=r;bpy.ops.object.shade_smooth();o.data.materials.append(m);return o
def adult(loc,h,yaw,coat,tr,boot,sk,hair,her=False):# előre: +x
  O=[];w=.9 if her else 1;hem=.62 if her else .74
  O.append(loft([(hem,-.02,0,.185*w,.218*w,.10),(hem+.03,-.02,0,.185*w,.218*w,.09),(.86,-.01,0,.165*w,.202*w,.05),(1.02,0,0,.135*w,.175*w,.02),(1.06,0,0,.13*w,.17*w,0),(1.2,.005,0,.14*w,.19*w,.015),(1.36,0,0,.142*w,.215*w,.01),(1.44,-.01,0,.115*w,.19*w,0),(1.5,-.015,0,.075,.11*w,0),(1.56,-.015,0,.068,.075,0)],coat,seed=3*her))
  O.append(loft([(1.03,0,0,.142*w,.183*w,0),(1.075,0,0,.140*w,.18*w,0)],boot));O.append(loft([(1.47,-.03,0,.10,.12*w,.03),(1.53,-.035,0,.115,.115,.04),(1.585,-.045,0,.092,.09,.02)],coat,seed=5))
  # súly az egyik lábon, a másik kissé előre
  for sd,fx_,kn in((-1,.10,.05),(1,-.05,-.02)):
    y=.10*sd*w;O.append(tube([(0,y,.95,.095*w),(kn+.02,y*1.12,.52,.072),(fx_-.03,y*1.25,.2,.066)],tr));O.append(tube([(fx_+kn*.3-.03,y*1.22,.42,.074),(fx_-.03,y*1.25,.22,.064),(fx_-.025,y*1.25,.08,.062)],boot));O.append(ell((fx_+.035,y*1.27,.048),(.125,.05,.05),boot))
  if her:# egyik kéz a lámpással lent, a másik a zsebben
    O.append(tube([(-.01,.13,1.425,.066),(-.01,.195,1.385,.066),(-.03,.265,1.2,.05),(.05,.285,.98,.043),(.09,.285,.9,.032)],coat));O.append(ell((.10,.285,.865),(.034,.026,.045),sk))
    O.append(tube([(-.01,-.13,1.425,.066),(-.01,-.195,1.385,.066),(-.07,-.265,1.2,.05),(.03,-.2,.98,.045)],coat));H=(.105,.29)
    for z,r,d in((.80,.042,.02),(.60,.056,.03)):bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=d,location=(*H,z));o=bpy.context.object;o.name='man_l';o.data.materials.append(boot);O.append(o)
    for k in range(4):O.append(tube([(H[0]+.043*math.cos(k*1.57+.78),H[1]+.043*math.sin(k*1.57+.78),.61,.004),(H[0]+.038*math.cos(k*1.57+.78),H[1]+.038*math.sin(k*1.57+.78),.8,.004)],boot))
    O.append(tube([(H[0]-.035,H[1],.81,.004),(H[0]-.02,H[1],.86,.004),(H[0]+.02,H[1],.86,.004),(H[0]+.035,H[1],.81,.004)],boot));fl,_=mat('lamplang',(0,0,0),1,0,(1,.55,.2),60);O.append(ell((*H,.69),(.018,.018,.04),fl));l=light('POINT',(H[0]+.09,H[1]+.05,.7),None,5,(1,.55,.22),.03);O.append(l)
  else:# egyik kéz a csípőn, a másikban sisak
    O.append(tube([(-.01,-.14,1.43,.072),(-.01,-.22,1.385,.073),(-.05,-.335,1.2,.056),(.05,-.215,1.03,.046)],coat));O.append(tube([(-.01,.14,1.43,.072),(-.01,.22,1.385,.073),(-.035,.285,1.19,.056),(.035,.30,.95,.047),(.05,.3,.88,.035)],coat));O.append(ell((.055,.3,.845),(.036,.028,.048),sk))
    o=ell((.06,.36,.76),(.125,.075,.115),boot);O.append(o);bpy.ops.mesh.primitive_cylinder_add(radius=.15,depth=.012,location=(.06,.34,.735),rotation=(1.2,0,0));o=bpy.context.object;o.name='man_s';o.data.materials.append(boot);O.append(o)
  O.append(tube([(-.012,0,1.5,.052),(.0,0,1.62,.05)],sk));O.append(ell((.012,0,1.70),(.092,.074,.115),sk));O.append(ell((.05,0,1.65),(.05,.05,.055),sk));O.append(ell((.105,0,1.69),(.016,.012,.02),sk))# fej, áll, orr
  O.append(ell((-.022,0,1.735),(.1,.086,.098),hair));rg=random.Random(4+her);vs=[];fs=[]
  for i in range(700):
    th=rg.uniform(0,math.tau);z=rg.uniform(-.45,1);q=math.sqrt(1-z*z);n=V((q*math.cos(th),q*math.sin(th),z))
    if n.x>.45 and n.z<.5:continue
    p=V((-.022+n.x*.098,n.y*.084,1.735+n.z*.096));t=(n*.12+V((-.5 if her else rg.uniform(-.9,-.2),rg.uniform(-.2,.2),rg.uniform(-.7,-.1)))).normalized();u=n.cross(t).normalized()*.007;a=len(vs);l=rg.uniform(.02,.045);vs+=[p-u,p+u,p+n*.006+t*l];fs.append((a,a+1,a+2))
  if her:
    O.append(tube([(-.09,0,1.79,.024),(-.17,0,1.80,.034),(-.225,.01,1.71,.040),(-.215,.02,1.59,.03),(-.17,.03,1.47,.007)],hair))
    for i in range(160):b0=V((-.13,rg.uniform(-.025,.025),1.77+rg.uniform(-.02,.02)));a=len(vs);y=rg.uniform(-.035,.05);l=rg.uniform(.2,.33);vs+=[b0,b0+V((0,.006,0)),b0+V((-.075+rg.uniform(-.02,.02),y*.6,-l*.4)),b0+V((-.045+rg.uniform(-.03,.03),y,-l))];fs+=[(a,a+1,a+2),(a+1,a+3,a+2)]
  me=bpy.data.meshes.new('man');me.from_pydata(vs,[],fs);me.materials.append(hair);o=bpy.data.objects.new('man',me);bpy.context.collection.objects.link(o);O.append(o)
  e=bpy.data.objects.new('man_e',None);bpy.context.collection.objects.link(e)
  for o in O:o.parent=e
  e.location=loc;e.rotation_euler=(0,0,yaw);e.scale=[h/1.82]*3
bo,_=mat('bor',(.035,.022,.014),.5);tr,_=mat('nadrag',(.035,.045,.065),.9);k1,_=mat('kabat',(.06,.065,.035),.85);k2,_=mat('kabat2',(.16,.115,.07),.85);sk,_=mat('bor2',(.42,.24,.16),.6);h1,_=mat('haj',(.02,.014,.011),.6);h2,_=mat('haj2',(.16,.05,.02),.55)
adult((9.9,-6.6,0),1.82,math.radians(112),k1,tr,bo,sk,h1);adult((10.75,-6.75,0),1.68,math.radians(172),k2,tr,bo,sk,h2,True)
fog((400,300,14),(0,60,6.4),.011,(1,.9,.8),.72)
light('SPOT',(4.6,0,5.8),(30,-6,0),9000,(1,.75,.45),.1,34,.4);light('POINT',(1,-3.2,3),None,60,(1,.6,.3),.3);light('POINT',(-5,-3.2,2.2),None,60,(1,.6,.3),.3)
cam((15,-20,1.5),(1.5,2,4.6),30)
if 't' in sys.argv[1:]:# próba: csak a két alak
  cam((15,-20,1.5),(10.3,-6.7,1.0),95);s.render.resolution_x=900;s.render.resolution_y=700;s.cycles.samples=16;s.render.filepath=OUT+'t_dawn.png';bpy.ops.render.render(write_still=True)
else:go('dawn.png',14)
