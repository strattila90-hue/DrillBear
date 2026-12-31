# A fúrás útja és a többi új helyszín: python3 fold.py ful|varos|hangar|akna|szikla [próba]
from lib import *
import json
sh=sys.argv[1];test='t' in sys.argv[2:];CL=(.9,3.9)# a föld hívásának kezdete;PK=dict(ful=int(6.6*24),varos=0,hangar=8*24,akna=16*24,szikla=10*24)[sh]
s=init(w=640 if test else 1280,h=272 if test else 544,spp=(10 if test else 36))
def clear():[bpy.data.objects.remove(o) for o in list(bpy.data.objects)]
def bg(c):s.world.use_nodes=True;next(x for x in s.world.node_tree.nodes if x.type=='BACKGROUND').inputs[0].default_value=(*c,1)
def key(o,p,A):
  for f,v in A:setattr(o,p,v);o.keyframe_insert(p,frame=f)
if sh=='varos':# alvó város; ablaksorok L csoportban, a kialvás a vágásnál készül (maszk: soronként külön kép)
  clear();bg((.004,.007,.016));s.view_settings.exposure=.4;random.seed(6)
  wall=rocky((.022,.026,.036),2,.3);roof=rocky((.012,.014,.02),6,.4)
  G=[mat('win%d'%k,(0,0,0),1,0,(1,.5,.16),7)[0] for k in range(4)];VS=[([],[]) for _ in range(6)]
  def quad(k,P):v,f=VS[k];a=len(v);v+=P;f.append(tuple(range(a,a+len(P))))
  H=lambda x,y:4*noise.noise(V((x*.012,y*.012,0)))
  for ix in range(-19,20):
    for iy in range(0,46):
      if ix%5==0 or iy%6==0 or random.random()<.1:continue
      x=ix*13+random.uniform(-1.5,1.5)+4*math.sin(iy*.2);y=iy*13+random.uniform(-1.5,1.5);w=random.uniform(4,5.4);d=random.uniform(4,5.4);h=random.choice([6,8,9,11,14])*random.uniform(.9,1.1);z=H(x,y)-1
      A=[(x-w,y-d),(x+w,y-d),(x+w,y+d),(x-w,y+d)]
      for i in range(4):a,b=A[i],A[(i+1)%4];quad(0,[(*a,z),(*b,z),(*b,z+h),(*a,z+h)])
      r=random.uniform(3,4.6);o=.5;q0,q1=(x-w-o,y),(x+w+o,y)
      quad(1,[(x-w-o,y-d-o,z+h-.2),(x+w+o,y-d-o,z+h-.2),(*q1,z+h+r),(*q0,z+h+r)]);quad(1,[(x-w-o,y+d+o,z+h-.2),(x+w+o,y+d+o,z+h-.2),(*q1,z+h+r),(*q0,z+h+r)])
      for sx in(-w,w):quad(0,[(x+sx,y-d,z+h),(x+sx,y+d,z+h),(x+sx,y,z+h+r)])
      cx=x+random.uniform(-w,w)*.6
      for i,(u,v) in enumerate(((-.5,-.5),(.5,-.5),(.5,.5),(-.5,.5))):u2,v2=((.5,-.5),(.5,.5),(-.5,.5),(-.5,-.5))[i];quad(1,[(cx+u,y+v,z+h),(cx+u2,y+v2,z+h),(cx+u2,y+v2,z+h+r+1.6),(cx+u,y+v,z+h+r+1.6)])
      g=min(3,int(iy/46*4))
      for fl in range(int(h/2.8)):
        for k in range(4):
          if random.random()<.3:wx=x-w+w*2*(k+.5)/4;wz=z+1.6+fl*2.8;quad(2+g,[(wx-.45,y-d-.03,wz),(wx+.45,y-d-.03,wz),(wx+.45,y-d-.03,wz+1.3),(wx-.45,y-d-.03,wz+1.3)])
  for k,(v,f) in enumerate(VS):
    me=bpy.data.meshes.new('v%d'%k);me.from_pydata(v,[],f);me.materials.append((wall,roof,*G)[k]);bpy.context.collection.objects.link(bpy.data.objects.new('v%d'%k,me))
  gr=rocky((.025,.028,.035),.3,.4);terrain(1400,1400,140,lambda x,y:H(x,y)-1+max(0,y-640)*.28*(1+noise.noise(V((x*.008,3,0)))),gr,(0,560,0))
  # torony
  bpy.ops.mesh.primitive_cylinder_add(vertices=4,radius=5,depth=44,location=(26,190,20),rotation=(0,0,math.pi/4));bpy.context.object.data.materials.append(wall);bpy.ops.mesh.primitive_cone_add(vertices=4,radius1=6,depth=20,location=(26,190,52),rotation=(0,0,math.pi/4));bpy.context.object.data.materials.append(roof)
  mo=light('SUN',(0,0,0),None,1.7,(.45,.62,1),.02);mo.rotation_euler=V((-.55,-.35,-.5)).to_track_quat('-Z','Y').to_euler()
  fog((900,900,46),(0,420,18),.0016,(.75,.85,1),.3);cam((-14,-92,62),(8,150,6),30)
if sh=='ful':# a föld felszíne közelről, ellenfényben: a homokszemek a föld hívására táncolni kezdenek
  clear();s.view_settings.exposure=-.75;bg((.09,.035,.012));random.seed(5)
  gz=lambda x,y:.02*noise.noise(V((x*3,y*3,0)))+.006*noise.noise(V((x*14,y*14,0)))+.002*noise.noise(V((x*60,y*60,0)))
  gr=rocky((.075,.043,.022),40,.7);terrain(3,3,420,lambda x,y:gz(x,y+1),gr,(0,1,0));terrain(60,60,60,lambda x,y:-.04+.05*noise.noise(V((x*.3,y*.3,0))),gr,(0,31,0))
  gm,b=mat('fu',(.09,.07,.025),.6);t=gm.node_tree;tr=t.nodes.new('ShaderNodeBsdfTranslucent');tr.inputs[0].default_value=(.6,.36,.1,1);mi=t.nodes.new('ShaderNodeMixShader');mi.inputs[0].default_value=.6;ou=next(x for x in t.nodes if x.type=='OUTPUT_MATERIAL');t.links.new(b.outputs[0],mi.inputs[1]);t.links.new(tr.outputs[0],mi.inputs[2]);t.links.new(mi.outputs[0],ou.inputs[0]);vs=[];fs=[]
  for i in range(15000):
    y=.45+random.random()**1.7*14;x=random.uniform(-1,1)*(.5+y*.75);hh=random.uniform(.06,.22);an=random.uniform(0,6.3);l=random.uniform(.1,.6)*hh;ya=random.uniform(0,3);u=V((math.cos(ya),math.sin(ya),0))*.0021;p=V((x,y,-.02));pr=None
    for k in range(5):
      z=k/4;c=p+V((math.cos(an)*l*z*z,math.sin(an)*l*z*z,hh*z));q=u*(1-z*.9);a=len(vs);vs+=[c-q,c+q]
      if pr is not None:fs.append((pr,pr+1,a+1,a))
      pr=a
  me=bpy.data.meshes.new('f');me.from_pydata(vs,[],fs);me.materials.append(gm);bpy.context.collection.objects.link(bpy.data.objects.new('f',me))
  K=[]
  for i in range(8):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=1);o=bpy.context.object
    for v in o.data.vertices:v.co*=1+.45*noise.noise(v.co*1.3+V((i*9,0,0)))
    o.data.materials.append(gr);o.hide_render=True;K.append(o.data)
  for i in range(900):
    y=-.32+random.random()**1.3*1.1;x=random.uniform(-1,1)*(.14+(y+.4)*.62);rr=random.choice((.0009,.0014,.0014,.002,.003,.0045))*random.uniform(.8,1.3)
    if i%60==0:rr=random.uniform(.009,.017)
    o=bpy.data.objects.new('k',random.choice(K));bpy.context.collection.objects.link(o);o.scale=(rr,)*3;z=gz(x,y)+rr*.5;o.location=(x,y,z);R0=V([random.uniform(0,6) for _ in range(3)]);o.rotation_euler=R0
    if rr<.006:
      # ballisztikus ugrás: v = √(2gh), a gyenge második ütés kisebb
      o.keyframe_insert('location',frame=1);o.keyframe_insert('rotation_euler',frame=1);X=V((x,y,z))
      # a hívás hullámként fut át a talajon balról jobbra; a szemcsék remegni, táncolni kezdenek, aztán elcsitulnak
      for c0 in CL:
        tb=max(c0+.35+(x+.5)*.75+random.uniform(0,.12),(o.get('v') or 0));e_=c0+2.55+x*.3
        while tb<e_:
          u=(tb-c0-.35)/2.2;g=math.sin(math.pi*min(1,max(.02,u)))**.8;hh=random.uniform(.0015,.0085)*g*(.0016/max(rr,.0012))**.4+1e-5;T=2*math.sqrt(2*hh/9.81)*1.9;f0=tb*24+1;dr=V((random.uniform(-.6,1),random.uniform(-1,1),0))*hh*.4;R1=R0+V([random.uniform(-1,1) for _ in range(3)])
          for q in range(5):
            a=q/4;o.location=X+dr*a+V((0,0,4*hh*a*(1-a)));o.rotation_euler=R0.lerp(R1,a);o.keyframe_insert('location',frame=f0+a*T*24);o.keyframe_insert('rotation_euler',frame=f0+a*T*24)
          X=X+dr;R0=R1;tb+=T+random.uniform(.01,.10);o['v']=tb
      for fc in [c for lay in o.animation_data.action.layers for st in lay.strips for cb in st.channelbags for c in cb.fcurves]:
        for kp in fc.keyframe_points:kp.interpolation='LINEAR'
  sm,_=mat('sun',(0,0,0),1,0,(1,.55,.2),40);bpy.ops.mesh.primitive_uv_sphere_add(radius=2.6,location=(-9,150,13));o=bpy.context.object;o.data.materials.append(sm);o.visible_diffuse=o.visible_volume_scatter=False
  su=light('SUN',(0,0,0),None,8,(1,.48,.18),.03);su.rotation_euler=V((.08,-1,-.13)).to_track_quat('-Z','Y').to_euler();fog((60,60,8),(0,31,3.9),.02,(1,.8,.6),.75);s.render.use_motion_blur=True
  cm=cam((0,-.56,.085),(0,.2,.05),50,9,.5);key(cm,'location',((1,(-.03,-.6,.09)),(PK,(.03,-.5,.078))))
if sh=='hangar':
  bg((.004,.006,.01));M=root();fl=rocky((.05,.048,.045),1.2,.12,.35);terrain(120,60,4,lambda x,y:0,fl)
  st,_=mat('acel',(.05,.046,.042),.6,.7);wl=rocky((.055,.032,.024),1.6,.5);terrain(120,.1,2,lambda x,y:0,wl)
  def b(p,d,m):bpy.ops.mesh.primitive_cube_add(size=1,location=p);o=bpy.context.object;o.scale=d;o.data.materials.append(m);return o
  b((0,12,8),(120,.4,16),wl)
  for x in range(-48,49,8):
    b((x,11.4,8),(.5,.5,16),st);b((x,0,15.2),(.35,24,.5),st);b((x,0,16.4),(.3,24,.25),st)
    for k in range(-6,6):o=b((x,k*2+1,15.8),(.12,2.3,.12),st);o.rotation_euler=(.5*(-1)**k,0,0)
  gm,_=mat('ab',(.02,.03,.05),.3,0,(.3,.5,1),1.1)
  for x in range(-44,45,8):
    for i in range(4):
      for j in range(3):b((x-1.95+i*1.3,11.75,9.2+j*1.3),(1.12,.05,1.12),gm)
  for x in(-9,-1,7,15):
    bpy.ops.mesh.primitive_cone_add(radius1=.55,radius2=.12,depth=.4,location=(x,-3.4,10.2));bpy.context.object.data.materials.append(st);b((x,-3.4,12.7),(.03,.03,4.8),st);light('SPOT',(x,-3.4,9.95),(x,-3,0),1500,(1,.62,.3),.12,75,.7)
  for x in(-20,0,20):light('AREA',(x,11,11),(x,0,1),900,(.35,.55,1),6)
  light('AREA',(-10,-14,9),(-3,-1,3.5),900,(1,.6,.3),2);light('AREA',(8,-13,8),(3,-1,3.5),600,(1,.62,.34),1.5)
  fog((110,24,15.5),(0,0,7.8),.004,(.9,.93,1),.5);cm=cam((-15,-11.5,1.5),(-4,0,4),26);cm.rotation_mode='XYZ'
  key(cm,'location',((1,(-15,-11.5,1.5)),(PK,(2.5,-12.4,1.9))));e1=cm.rotation_euler.copy();c2=cam((2.5,-12.4,1.9),(3.2,0,4),26);e2=c2.rotation_euler.copy();s.camera=cm;key(cm,'rotation_euler',((1,e1),(PK,e2)))
if sh=='akna':# a járat alján, felfelé nézve: az ég fénykörré zsugorodik
  clear();bg((0,0,0));rk=rocky((.085,.055,.035),.7,1);n=120;m=900;vs=[];fs=[]
  for j in range(m+1):
    z=-j*.5*(1+j/500)
    for i in range(n):
      a=i/n*math.tau;q=V((math.cos(a)*1.6,math.sin(a)*1.6,z*.35));r=2.55+.42*noise.fractal(q,1,2,4)+.07*math.sin(z*5.2+a);vs.append((math.cos(a)*r,math.sin(a)*r,z))
  for j in range(m):
    for i in range(n):a=j*n+i;b=j*n+(i+1)%n;fs.append((a,b,b+n,a+n))
  me=bpy.data.meshes.new('ak');me.from_pydata(vs,[],fs);me.shade_smooth();me.materials.append(rk);bpy.context.collection.objects.link(bpy.data.objects.new('ak',me))
  sk,_=mat('eg',(0,0,0),1,0,(.5,.68,1),3.5);bpy.ops.mesh.primitive_circle_add(radius=30,fill_type='NGON',location=(0,0,14));bpy.context.object.data.materials.append(sk)
  light('AREA',(0,0,10),(0,0,-50),7000,(.7,.8,1),6)
  tb,_=mat('fa',(.1,.055,.025),.8)
  for z in range(-3,-60,-6):
    for a in range(6):
      bpy.ops.mesh.primitive_cylinder_add(radius=.11,depth=2.75,location=(2.3*math.cos(a*1.047),2.3*math.sin(a*1.047),z),rotation=(math.pi/2,0,a*1.047));bpy.context.object.data.materials.append(tb)
  cm=cam((.5,-.3,-2),(.1,0,40),22);l1=light('POINT',(.9,.7,-3),None,90,(1,.52,.2),.2);l2=light('POINT',(-.8,-.7,-3),None,130,(1,.4,.14),.2);l1.parent=l2.parent=None
  Z=[(1,-2)]+[(int(1+(PK-1)*u),-2-300*u**2.3) for u in(.12,.25,.37,.5,.62,.75,.87,1)]
  for f,z in Z:
    cm.location=(.5+.12*math.sin(z*.05),-.3+.1*math.cos(z*.07),z);cm.keyframe_insert('location',frame=f)
    l1.location=(1.3,.9,z+4.5);l2.location=(-1.3,-1,z+8);l1.keyframe_insert('location',frame=f);l2.keyframe_insert('location',frame=f)
  s.render.use_motion_blur=True
if sh=='szikla':
  GR=open('gro.py').read().split("rk=rocky");exec(compile("M=root();M.location=(-34,-6,-9);M.rotation_euler=(0,0,math.radians(38))\n"+GR[0][GR[0].index('# pikkelyfal'):].replace("(1,.2,.03),5)","(1,.2,.03),0)").replace("glow,_","glow,gb"),'g','exec'))
  exec("rk=rocky"+GR[1].split("d,_=mat('cloth'")[0].split("f=V((")[0]);f=V((math.cos(math.radians(38)),math.sin(math.radians(38)),0));p=V((-34,-6,-9))+f*6.6+V((0,0,3.4));bg((.0015,.0015,.0025))
  # a két lámpa végigpásztáz a „sziklafalon”
  for sg in(-1,1):
    l=light('SPOT',p+V((-f.y,f.x,0))*1.6*sg,(0,0,0),230000,(1,.84,.62),.12,27,.6);l.rotation_mode='QUATERNION';pr=None
    for fr,tx in((1,(-24+sg*5,8,-3)),(70,(-2+sg*6,8,3)),(130,(20+sg*8,8,9)),(PK,(22+sg*8,8,10))):
      q=(V(tx)-l.location).to_track_quat('-Z','Y')
      if pr and q.dot(pr)<0:q.negate()
      pr=q;l.rotation_quaternion=q;l.keyframe_insert('rotation_quaternion',frame=fr)
  # a pikkelyek egy lélegzetre megemelkednek, alattuk fény; a végén a hívás: egyetlen, dagadó fény
  S=[o for o in bpy.data.objects if o.name.split('.')[0]=='s']
  for o in S:
    o.rotation_mode='XYZ';d=abs(o.location.x-18)*.35;r0=o.rotation_euler.copy();l0=o.location.copy();up=(l0-V((l0.x,52,8))).normalized()
    if o.location.x<-60 or o.location.x>95:continue
    for fr,k in((1,0),(150+d*.5,0),(186+d*.5,1),(PK+20,.55)):
      e=r0.copy();e.rotate_axis('X',.17*k);o.rotation_euler=e;o.location=l0+up*.9*k;o.keyframe_insert('rotation_euler',frame=fr);o.keyframe_insert('location',frame=fr)
  E=gb.inputs['Emission Strength']
  for fr,v in((1,0),(160,0),(184,2),(190,.8),(205,.7),(212,2.6),(221,6.5),(229,3.2),(PK,.6)):E.default_value=v;E.keyframe_insert('default_value',frame=fr)
  light('AREA',(60,-10,60),(20,20,10),7000,(.3,.45,.75),40)
  for d in(-4,0,3):light('POINT',V((-34,-6,-9))+f*d+V((f.y,-f.x,0))*3.6+V((0,0,3)),None,90,(1,.55,.25),.3)
  fog((260,70,80),(0,-20,20),.0042,(1,.92,.84),.55);cm=cam((-58,-46,-6.4),(-10,10,6),28);key(cm,'location',((1,(-60,-48,-6.6)),(PK,(-51,-39,-6))))
s.render.image_settings.file_format='PNG'
if test:
  for f in([1] if not PK else [PK//5,int(PK*.85)]):s.frame_set(f);s.render.filepath=OUT+'t_%s%d.png'%(sh,f);bpy.ops.render.render(write_still=True)
elif PK:
  s.render.resolution_x=960;s.render.resolution_y=408;s.cycles.samples=8;s.cycles.max_bounces=4;s.render.use_persistent_data=True;D=OUT+'mech/'+sh+'/';os.makedirs(D,exist_ok=True)
  for f in range(1,PK+1):
    if os.path.exists(D+'%04d.png'%f):continue
    s.frame_set(f);s.render.filepath=D+'%04d.png'%f;bpy.ops.render.render(write_still=True)
elif sh=='varos':# egy kép minden kialudt ablaksorral: a vágás soronként vált köztük
  for k in range(5):
    if k:bpy.data.objects['v%d'%(6-k)].hide_render=True
    s.render.filepath=OUT+'varos%d.png'%k;bpy.ops.render.render(write_still=True)
else:go(sh+'.png',1)
