# Két asztal: python3 asztal.py konyv|muszer [t]  –  konyv: nyitott tervkönyv a gép rajzával, szerszámok között (konyv.png, és külön a hegesztés fénye: heg_konyv.png); muszer: a rengésmérő, mellette Gro'Mor legendája, a kamera a tolltól a könyvre úszik (mech/muszer). RESZ=i/n: a kockák elosztása
import sys;A_=(sys.argv[1],'t' in sys.argv[2:]);sys.argv=[sys.argv[0],'fulke']+['t']*A_[1]
src=open(__file__.replace('asztal.py','paper.py')).read().split("s.world.use_nodes=True;next(")[0].replace("page()\nWHOLE","WHOLE");exec(src);sh,test=A_# közös eszközök: call, wood, box
s.world.use_nodes=True;next(x for x in s.world.node_tree.nodes if x.type=='BACKGROUND').inputs[0].default_value=(.01,.009,.012,1)
def bump(m,b,sc,st,ds,tex='ShaderNodeTexNoise',det=8):
  t=m.node_tree;n=t.nodes.new(tex);n.inputs['Scale'].default_value=sc
  if 'Detail' in n.inputs:n.inputs['Detail'].default_value=det
  u=t.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=st;u.inputs['Distance'].default_value=ds;t.links.new(n.outputs[0],u.inputs['Height']);t.links.new(u.outputs[0],b.inputs['Normal']);return n
def metal(n,col,ro,sc=90,wear=.35):# használt fém: foltos fényesség és szín
  m,b=mat(n,col,ro,1);t=m.node_tree;N=bump(m,b,sc,.12,.0006);r=t.nodes.new('ShaderNodeMapRange');r.inputs[1].default_value=.3;r.inputs[2].default_value=.7;r.inputs[3].default_value=max(.12,ro-.14);r.inputs[4].default_value=min(.95,ro+wear);t.links.new(N.outputs[0],r.inputs[0]);t.links.new(r.outputs[0],b.inputs['Roughness'])
  n2=t.nodes.new('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=38;n2.inputs['Detail'].default_value=10;c=t.nodes.new('ShaderNodeValToRGB');c.color_ramp.elements[0].position=.36;c.color_ramp.elements[0].color=(*[k*.30 for k in col],1);c.color_ramp.elements[1].position=.6;c.color_ramp.elements[1].color=(*col,1);t.links.new(n2.outputs[0],c.inputs[0]);t.links.new(c.outputs[0],b.inputs['Base Color']);return m
st=metal('acel',(.55,.53,.50),.30);dk=metal('sotet',(.13,.12,.115),.42);br=metal('rez',(.78,.42,.15),.28);rd,b=mat('nyel',(.30,.035,.02),.42);hw=wood((.20,.095,.04),(1,1,14));hw.name='hany'
lea,b=mat('bor',(.07,.022,.012),.5);bump(lea,b,260,.35,.0015,'ShaderNodeTexVoronoi')
def ob(me,m,p=(0,0,0),r=(0,0,0),bev=0,sm=True):
  o=bpy.data.objects.new('o',me);bpy.context.collection.objects.link(o);o.location=p;o.rotation_euler=r;me.materials.append(m)
  if sm:me.shade_auto_smooth(angle=.6) if hasattr(me,'shade_auto_smooth') else me.shade_smooth()
  if bev:q=o.modifiers.new('b','BEVEL');q.width=bev;q.segments=3;q.limit_method='ANGLE'
  return o
def lemez(P,h,m,holes=(),p=(0,0,0),r=0,bev=.0008):# síkidomból kihúzott alkatrész
  c=bpy.data.curves.new('c','CURVE');c.dimensions='2D';c.fill_mode='BOTH';c.extrude=h/2;c.bevel_depth=bev;c.bevel_resolution=2
  for L in (P,)+tuple(holes):q=c.splines.new('POLY');q.points.add(len(L)-1);q.use_cyclic_u=True;[setattr(a,'co',(*b,0,1)) for a,b in zip(q.points,L)]
  o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o);c.materials.append(m);o.location=(p[0],p[1],p[2]+h/2+bev);o.rotation_euler=(0,0,r);return o
kor=lambda x,y,r,n=40,a0=0:[(x+r*math.cos(a0+k*2*math.pi/n),y+r*math.sin(a0+k*2*math.pi/n)) for k in range(n)]
def henger(a,b,r0,r1,m,seg=40,bev=.0006):
  a=V(a);b=V(b);bpy.ops.mesh.primitive_cone_add(radius1=r0,radius2=r1,depth=(b-a).length,location=(a+b)/2,vertices=seg);o=bpy.context.object;o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler();o.data.materials.append(m);o.data.shade_smooth()
  q=o.modifiers.new('b','BEVEL');q.width=bev;q.segments=3;q.limit_method='ANGLE';w=o.modifiers.new('n','WEIGHTED_NORMAL');return o
def kulcs(x,y,L,r,m=st):# villás-csillagkulcs
  R1,R2=L*.115,L*.095;P=[];a=math.radians(15)
  for k in range(33):t=math.radians(52)+k*(2*math.pi-math.radians(104))/32;P.append((-L/2+R1*math.cos(math.pi+a+math.pi+t-math.pi),R1*math.sin(math.pi+a+t)))
  # nyitott száj: két párhuzamos lap befelé
  P=[(-L/2+R1*math.cos(math.pi+a+q),R1*math.sin(math.pi+a+q)) for q in[math.radians(36)+k*math.radians(288)/36 for k in range(37)]];e=lambda d,s_:(-L/2+math.cos(math.pi+a)*d-math.sin(math.pi+a)*s_,math.sin(math.pi+a)*d+math.cos(math.pi+a)*s_)
  P+=[e(R1*.80,-R1*.56),e(-R1*.12,-R1*.56),e(-R1*.36,0),e(-R1*.12,R1*.56),e(R1*.80,R1*.56)]
  lemez(P,L*.036,m,p=(x,y,.0004),r=r);lemez(kor(L/2,0,R2),L*.05,m,(kor(L/2,0,R2*.62,12),),(x,y,.0004),r);w=L*.034;lemez([(-L/2+R1*.8,-w*1.25),(L/2-R2*.8,-w),(L/2-R2*.8,w),(-L/2+R1*.8,w*1.25)],L*.026,m,(kor(0,0,0.0001,4),),(x,y,.0012),r,.0012)
def anya(x,y,R,h,m=br,r=0,z=.0003):lemez(kor(0,0,R,6),h,m,(kor(0,0,R*.55,32),),(x,y,z),r,.0009)
def csavar(x,y,R,L,a,m=st):# fekvő csavar
  d=V((math.cos(a),math.sin(a),0));p=V((x,y,R*.9));henger(p-d*R*.75,p,R,R,m,6,.0008);henger(p,p+d*L*.45,R*.52,R*.52,m)
  for k in range(int(L*.55/.0016)):henger(p+d*(L*.45+k*.0016),p+d*(L*.45+k*.0016+.0009),R*.52,R*.44,m,24,.0001)
  henger(p+d*L*.45,p+d*L,R*.43,R*.42,m)
def kalapacs(x,y,a,L=.30):
  d=V((math.cos(a),math.sin(a),0));n=V((-d.y,d.x,0));p=V((x,y,.016));henger(p,p+d*L*.55,.0095,.0085,hw);henger(p+d*L*.55,p+d*L,.0085,.0125,hw);henger(p-n*.046,p+n*.012,.0135,.0135,dk,48,.002);henger(p+n*.012,p+n*.022,.010,.010,dk);bpy.ops.mesh.primitive_uv_sphere_add(radius=.0145,location=p+n*.033,segments=40,ring_count=24);o=bpy.context.object;o.data.materials.append(dk);o.data.shade_smooth();henger(p-n*.054,p-n*.046,.0152,.0135,st,48,.002)
def csavarhuzo(x,y,a):
  d=V((math.cos(a),math.sin(a),0));p=V((x,y,.0125));q=p+d*.10;henger(p,p+d*.018,.009,.0125,rd);henger(p+d*.018,p+d*.075,.0125,.0118,rd,8,.002);henger(p+d*.075,q,.0118,.007,rd);henger(q,q+d*.012,.0065,.0055,br);e=q+d*.012;f=V((e.x,e.y,0))+d*.12+V((0,0,.004));henger(e,f,.0034,.0034,st);bpy.ops.mesh.primitive_cube_add(size=1,location=f+d*.006);o=bpy.context.object;o.scale=(.016,.0075,.0016);o.rotation_euler=(0,.05,a);o.data.materials.append(st)
def tolomero(x,y,a):# tolómérő
  c,s_=math.cos(a),math.sin(a);T=lambda u,v:(x+u*c-v*s_,y+u*s_+v*c)
  lemez([(-.02,-.008),(.17,-.008),(.17,.008),(-.004,.008),(-.004,.026),(-.009,.02),(-.02,.008)][::-1],.0032,st,p=(x,y,.001),r=a,bev=.0004);lemez([(-.02,-.008),(-.004,-.008),(-.004,-.05),(-.007,-.05),(-.02,-.02)],.0032,st,p=(x,y,.001),r=a,bev=.0004)
  g=.028;lemez([(g,-.012),(g+.055,-.012),(g+.055,.012),(g+.005,.012),(g+.005,.022),(g,.026)],.0052,dk,p=(x,y,.001),r=a,bev=.0005);lemez([(g,-.012),(g+.018,-.012),(g+.018,-.02),(g+.004,-.05),(g,-.05)],.0034,st,p=(x,y,.001),r=a,bev=.0004)
  for k in range(48):u=.0+k*.0034;l=.0055 if k%5==0 else .003;u,v=T(u,-.0068+l/2);box((u,v,.0052),(.0004,l,.0002),dk,a,.00003)
  u,v=T(g+.03,.014);henger((u,v,.004),(u,v,.013),.004,.004,br)
def korzo(x,y,a):
  d=V((math.cos(a),math.sin(a),0));p=V((x,y,.004));henger(p-d*.014,p,.0028,.0034,dk);bpy.ops.mesh.primitive_uv_sphere_add(radius=.0062,location=p);o=bpy.context.object;o.data.materials.append(br);o.data.shade_smooth()
  for sg in(-.22,.22):e=V((math.cos(a+sg),math.sin(a+sg),0));henger(p,p+e*.085,.0033,.0022,br);henger(p+e*.085,V((p.x,p.y,.0012))+e*.128,.0014,.0002,st)
def ceruza(x,y,a,col=(.55,.22,.03)):
  m,_=mat('cer',col,.4);f,_=mat('fa2',(.55,.36,.18),.7);g,_=mat('graf',(.03,.03,.035),.35);d=V((math.cos(a),math.sin(a),0));p=V((x,y,.0036));henger(p,p+d*.13,.0036,.0036,m,6,.0002);henger(p+d*.13,p+d*.146,.0036,.0011,f,24,.0001);henger(p+d*.146,p+d*.151,.0011,.0002,g,12,.0001);henger(p-d*.009,p,.0037,.0037,br)
def fogaskerek(x,y,R,n,h,m,r=0,z=.0004):
  P=[]
  for k in range(n):
    for u,q in((0,.86),(.22,.88),(.32,1),(.56,1),(.66,.88)):a=(k+u)*2*math.pi/n;P.append((R*q*math.cos(a),R*q*math.sin(a)))
  lemez(P,h,m,(kor(0,0,R*.22,32),)+tuple(kor(R*.52*math.cos(k*1.2566),R*.52*math.sin(k*1.2566),R*.13,24) for k in range(5)),(x,y,z),r,.0008);lemez(kor(0,0,R*.32),h*1.5,m,(kor(0,0,R*.2,32),),(x,y,z),r,.0008)
def konyv(cx,cy,rot,W,Hh,n,tl,tr,th=.016,pc=(.62,.52,.36)):# nyitott könyv: táblák, lapok, két nyomtatott oldal
  E=bpy.data.objects.new('K',None);bpy.context.collection.objects.link(E);E.location=(cx,cy,.0085);E.rotation_euler=(0,0,rot);o=box((0,0,-.004),(2*W+.024,Hh+.02,.008),lea,0,.003);o.parent=E;pg,_=mat('lapok',pc,.9);T={}
  for sd,f in((-1,tl),(1,tr)):
    m,b=mat('ny',(1,1,1),.62);i=m.node_tree.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(OUT+f);m.node_tree.links.new(i.outputs[0],b.inputs['Base Color']);bump(m,b,900,.06,.0004);T[sd]=m
  for sd in(-1,1):
    for k in range(n):
      vs=[];fs=[];uv=[];N=48;h=th*(1-k/(n+1))
      for j in range(N+1):
        for i in range(N+1):x=i/N;z=h*(math.sin(min(1,x*3.4)*math.pi/2)**.8)*(1-.30*x*x)+.0011*noise.noise(V((x*3,j/N*2.5,sd*2)))*(x**.5)+.0002;vs.append((sd*x*W*(1-.004*(k%4)),(j/N-.5)*Hh*(1-.002*(k%3)),z));uv.append((x if sd>0 else 1-x,j/N))
      for j in range(N):
        for i in range(N):a=j*(N+1)+i;fs.append((a,a+1,a+N+2,a+N+1))
      me=bpy.data.meshes.new('l');me.from_pydata(vs,[],fs);l=me.uv_layers.new()
      for q in me.loops:l.data[q.index].uv=uv[q.vertex_index]
      me.shade_smooth();me.materials.append(T[sd] if k==0 else pg);o=bpy.data.objects.new('l',me);bpy.context.collection.objects.link(o);o.parent=E
  return E
def lampas(x,y,z=0,e=2.4):
  gl,b=mat('uv',(1,.9,.7),.02);b.inputs['Transmission Weight'].default_value=1;henger((x,y,z),(x,y,z+.05),.05,.042,br);henger((x,y,z+.05),(x,y,z+.058),.036,.036,dk);bpy.ops.mesh.primitive_uv_sphere_add(radius=.0065,location=(x,y,z+.092));f,_=mat('lang',(0,0,0),1,0,(1,.5,.14),240);o=bpy.context.object;o.scale=(1,1,2.6);o.data.materials.append(f)
  bpy.ops.mesh.primitive_cylinder_add(radius=.034,depth=.12,location=(x,y,z+.118),end_fill_type='NOTHING');o=bpy.context.object;o.data.materials.append(gl);bpy.ops.object.shade_smooth();o.visible_shadow=False
w=wood((.075,.04,.022))
s.render.image_settings.file_format='PNG'
if sh=='konyv':
  for i in range(-7,9):box((0,i*.122,-.015),(3,.1205,.03),w,0,.003)
  konyv(0,0,.0,.24,.1695,12,'terv1.png','terv2.png',.014,(.10,.20,.30))
  kulcs(-.33,.015,.20,1.32);kulcs(-.215,-.128,.17,.10);kulcs(-.375,-.005,.16,1.42,dk);kalapacs(.315,.115,-1.22,.29);tolomero(-.06,-.128,.05);csavarhuzo(.165,-.122,-.10);korzo(.04,.128,.30);ceruza(-.19,.118,-.10)
  fogaskerek(.285,.165,.040,18,.012,br,.2);fogaskerek(-.255,.150,.024,13,.009,st,.1);fogaskerek(.375,-.075,.032,16,.010,dk,.3)
  anya(-.275,-.098,.010,.008,br,.3);anya(-.252,-.118,.008,.007,st,.8);anya(.275,-.088,.011,.009,st,.1);anya(.16,.112,.008,.007,dk,.5);csavar(-.305,-.115,.009,.045,.5);csavar(.30,-.105,.0085,.042,2.5,br);csavar(-.04,.118,.007,.036,.2,st)
  for k,(x,y,r) in enumerate(((-.09,.235,.016),(-.02,.262,.018))):# feltekert tervlapok
    m,_=mat('tek',((.09,.22,.36),(.62,.52,.36))[k],.8);henger((x-.22,y,r),(x+.20,y+.012,r),r,r,m,48,.0004);henger((x-.02,y+.004,r),(x-.008,y+.005,r),r+.0012,r+.0012,lea)
  lampas(-.30,.235,0)
  light('POINT',(-.25,.17,.17),None,3.1,(1,.56,.24),.02);light('AREA',(-.1,-.25,.9),(0,0,0),2.2,(1,.68,.42),.35);light('AREA',(.7,.5,.6),(0,0,0),1.6,(.4,.55,1),.3)
  cam((.010,-.475,.415),(.003,-.006,.0),36,6);s.frame_set(1)
  if test:s.render.filepath=OUT+'t_konyv.png';bpy.ops.render.render(write_still=True)
  else:
    import lib;L0=[o for o in bpy.data.objects if o.type=='LIGHT']
    we=light('AREA',(.75,.62,.42),(0,0,0),26,(.42,.62,1),.05);E_=[m for m in bpy.data.materials if m.name.startswith('lang')]
    for o in L0:o.hide_render=True
    for m in E_:next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED').inputs['Emission Strength'].default_value=0
    s.render.filepath=OUT+'heg_konyv.png';bpy.ops.render.render(write_still=True)# csak a hegesztés fénye
    for o in L0:o.hide_render=False
    for m in E_:next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED').inputs['Emission Strength'].default_value=240
    we.hide_render=True;go('konyv.png',.2)
if sh=='muszer':
  T=8*24;x0=.02;SP=.11;t0=2.6;L=2.0;NX=8192;PX=NX/L;RX=.30;ir=metal('vas',(.10,.095,.09),.42,70)
  r0=np.random.default_rng(2);h_=int(.2636*PX);a=np.clip(214+r0.normal(0,3,(h_,NX,1))-np.array([0,16,52]),0,255);im=Image.fromarray(np.uint8(a));d=ImageDraw.Draw(im,'RGBA');G=.01875*PX
  for k in range(int(NX/G)+1):d.line((k*G,0,k*G,h_),fill=(150,60,40,60),width=2)
  for k in range(int(h_/G)+1):d.line((0,k*G,NX,k*G),fill=(150,60,40,60),width=2)
  Y=lambda tt:call(tt-t0-.55)*.034;d.line([(i,h_/2-Y(i/PX/SP)*PX) for i in range(0,NX,2)],fill=(24,22,34,255),width=11);im.save(OUT+'szalag.png')
  H=h_/PX;K=500;vs=[];uv=[]
  for i in range(K+1):x=i/K*L;vs+=[(x,-H/2,0),(x,H/2,0)]
  me=bpy.data.meshes.new('sz');me.from_pydata(vs,[],[(2*i,2*i+2,2*i+3,2*i+1) for i in range(K)]);l=me.uv_layers.new()
  for q in me.loops:k=q.vertex_index;l.data[q.index].uv=(k//2/K,k%2)
  o=bpy.data.objects.new('sz',me);bpy.context.collection.objects.link(o);m,b=mat('sz',(1,1,1),.8);t=m.node_tree;N=t.nodes.new;lk=t.links.new;i=N('ShaderNodeTexImage');i.image=bpy.data.images.load(OUT+'szalag.png')
  gc=N('ShaderNodeNewGeometry');sp=N('ShaderNodeSeparateXYZ');gt=N('ShaderNodeMath');gt.operation='GREATER_THAN';gt.inputs[1].default_value=x0;mx=N('ShaderNodeMixRGB');mx.inputs[2].default_value=(.66,.55,.38,1);lk(gc.outputs['Position'],sp.inputs[0]);lk(sp.outputs[0],gt.inputs[0]);lk(gt.outputs[0],mx.inputs[0]);lk(i.outputs[0],mx.inputs[1]);lk(mx.outputs[0],b.inputs['Base Color'])
  ls=N('ShaderNodeMath');ls.operation='LESS_THAN';ls.inputs[1].default_value=RX;lk(sp.outputs[0],ls.inputs[0]);lk(ls.outputs[0],b.inputs['Alpha']);me.materials.append(m)# a szalag a görgőről indul
  for f in(1,T+1):o.location=(x0-SP*(t0+(f-1)/24),0,0);o.keyframe_insert('location',frame=f)
  def lin(o):
    A_=o.animation_data.action;F_=A_.fcurves if hasattr(A_,'fcurves') else A_.layers[0].strips[0].channelbags[0].fcurves
    for c in F_:
      for k in c.keyframe_points:k.interpolation='LINEAR'
  lin(o)
  for i in range(-7,9):box((0,i*.122,-.063),(3,.1205,.03),w,0,.003)
  TZ=-.048;box((-.62,0,-.027),(1.96,.5,.042),ir,0,.005)
  for y in(-H/2-.012,H/2+.012):box((-.62,y,.002),(1.92,.012,.018),br,0,.002)
  pp,_=mat('tekercs',(.66,.55,.38),.85);henger((RX,-H/2,-.012),(RX,H/2,-.012),.0118,.0118,pp);henger((RX,-H/2-.016,-.012),(RX,-H/2,-.012),.016,.016,br);henger((RX,H/2,-.012),(RX,H/2+.016,-.012),.016,.016,br);henger((-.17,-H/2,.012),(-.17,H/2,.012),.012,.012,br)
  for x in(-.12,.08,.24,.335):
    for y in(-.215,.215):henger((x,y,-.006),(x,y,-.001),.006,.0055,br)
  pv=bpy.data.objects.new('kar',None);bpy.context.collection.objects.link(pv);pv.location=(x0+.24,0,.016);R0=.24
  k=box((-R0/2,0,.004),(R0,.0035,.002),br,0,.0004);k.parent=pv;bpy.ops.mesh.primitive_cone_add(radius1=.0004,radius2=.003,depth=.016,location=(-R0,0,-.008+.0005));k=bpy.context.object;k.data.materials.append(dk);k.parent=pv
  henger((x0+.24,0,.0005),(x0+.24,0,.03),.016,.014,br);box((x0+.24,.0,-.002),(.05,.05,.006),dk,0,.001)
  for f in range(1,T+2):pv.rotation_euler=(0,0,-math.asin(max(-.5,min(.5,Y(t0+(f-1)/24)/R0))));pv.keyframe_insert('rotation_euler',frame=f)
  E=konyv(.62,.0,-.06,.15,.21,16,'leg1.png','leg2.png',.017,(.50,.38,.22));E.location.z=TZ+.0085
  for x,y,a_ in((.40,-.15,1.2),):ceruza(x,y,a_);bpy.context.object
  for q in [o for o in bpy.data.objects if o.data and getattr(o.data,'materials',None) and any(mm and mm.name.startswith(('cer','fa2','graf')) for mm in o.data.materials)]:q.location.z+=TZ
  lampas(.47,.205,TZ)
  light('AREA',(-.3,.4,.25),(0,0,0),6.5,(1,.58,.27),.06);light('AREA',(.5,-.3,.5),(0,0,0),2.0,(.4,.6,1),.3);light('POINT',(.50,.15,TZ+.16),None,2.6,(1,.56,.24),.02);light('AREA',(.75,-.25,.8),(.62,0,TZ),2.6,(1,.7,.45),.3)
  # kamera: 0–2,7 mp a toll; 2,7–4,7 átúszás; utána lassú ráközelítés a könyvre
  c=cam((-.055,-.2,.115),(-.025,.004,0),38,4.5);sm_=lambda u:(lambda v:v*v*v*(v*(v*6-15)+10))(min(1,max(0,u)));ec=lambda f:sm_(((f-1)/24-2.6)/2.2)
  A0,B0=V((-.055,-.2,.115)),V((-.025,.004,0));A1,B1=V((.612,-.262,.325)),V((.618,.006,TZ+.012));A2=V((.614,-.236,.292))
  for f in range(1,T+2):
    u=ec(f);v=max(0,(f-1)/24-4.2)/3.8;v=v*v*(3-2*v);p=A0.lerp(A1.lerp(A2,v),u)+V((0,0,.05))*math.sin(math.pi*u);q=B0.lerp(B1,u);c.location=p;c.rotation_euler=(q-p).to_track_quat('-Z','Y').to_euler();c.data.dof.focus_distance=(q-p).length;c.data.lens=38-3*u;c.keyframe_insert('location',frame=f);c.keyframe_insert('rotation_euler',frame=f);c.data.keyframe_insert('lens',frame=f);c.data.dof.keyframe_insert('focus_distance',frame=f)
  s.render.use_motion_blur=True;s.render.motion_blur_shutter=.45;s.render.use_persistent_data=True
  if test:
    s.cycles.samples=10
    for f in(1,36,88,190):s.frame_set(f);s.render.filepath=OUT+f't_muszer{f}.png';bpy.ops.render.render(write_still=True)
  else:
    s.render.resolution_x=1280;s.render.resolution_y=544;s.cycles.samples=14;D=OUT+"mech/muszer/";os.makedirs(D,exist_ok=True);i,n=map(int,os.environ.get('RESZ','0/1').split('/'))
    for f in range(1,T+1):
      if f>118 and f%2 and f!=T-1:continue# a lassú rész közbenső kockáit a film.py számolja mozgásbecslésből
      s.render.resolution_x,s.render.resolution_y,s.cycles.samples=(960,408,10) if f<112 else (1280,544,14)
      if (f-1)%n!=i or os.path.exists(D+'%04d.png'%f):continue
      s.frame_set(f);s.render.filepath=D+'%04d.png'%f;bpy.ops.render.render(write_still=True)
