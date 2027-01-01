# A gépindítás mozgó képei a telephelyen: python3 telepfilm.py <kép> [próbakocka …] → out/mech/<kép>/0001.png …; a belső képek: belso.py <kép> film
from telep import *
import telep,time,huvely
ss=lambda u:(u:=min(1,max(0,u)))*u*(3-2*u)
FPS=24;s=None;UPD=[]
FULL=dict(n1=((1,92),),n2=((1,108),),z1=((1,72),),z2=((1,44),),z3=((1,46),),k2=((36,72),(104,140)),k7=((12,42),),k8=((1,104),),k9=((20,96),),k10=((1,168),),k12=((80,112),),k13=((150,162),),k14=((1,192),),k6=((1,54),(82,190)),trafo=((1,96),),pult=((34,82),),start=((26,72),))# itt minden kocka kell: gyors mozgás
def film(name,n,ups,test=()):
  global s
  s.frame_start=1;s.frame_end=n;s.render.fps=24;s.render.use_persistent_data=True;s.render.image_settings.file_format='PNG';D=OUT+'mech/'+name+'/';os.makedirs(D,exist_ok=True)
  s.cycles.use_adaptive_sampling=True;s.cycles.adaptive_threshold=.05
  if name not in('trafo','pult','start'):s.render.use_motion_blur=True;s.render.motion_blur_shutter=.45
  if os.environ.get('NB'):s.render.use_motion_blur=False
  if name not in('trafo','pult','start'):s.cycles.samples=int(os.environ.get('SP',10 if name=='k7' else 8))
  PA,PB=map(int,os.environ.get('RESZ','0/1').split('/'))
  for f in test or [f for f in range(1,n+1) if f==n or f%2 or any(a<=f<=b for a,b in FULL.get(name,()))][PA::PB]:
    p=(OUT+'tt_%s_%d.png'%(name,f)) if test else D+'%04d.png'%f
    if not test and os.path.exists(p):continue
    t=time.time();s.frame_set(f)
    for u in ups:u(f)
    s.render.filepath=p if test else p+'.tmp.png';bpy.ops.render.render(write_still=True)
    if not test:os.replace(p+'.tmp.png',p)
    print('KOCKA',name,f,round(time.time()-t,1),flush=True)
def nz(f,k,w=.55):return noise.noise(V((f*w,k*9.1,3.3)))
def bas(n,pose='all',pos=None,roll=None,shake=None,spp=12,exp=.1,step=1,hv=(0,0)):
  """pos(f) → (előre m, billenés, süllyedés); roll: gurul-e a lánctalp; shake(f): rázkódás (m)"""
  global s,M0;s=init(w=960,h=408,spp=spp,exp=exp);telep.s=s;s.frame_start=1;s.frame_end=n if roll else 1;s.cycles.use_light_tree=True;s.cycles.max_bounces=4;M0=root();telep.M0=M0;J=json.load(open(OUT+'mech.json'))[pose]
  for k,e in J['first'].items():
    o=bpy.data.objects.get(k)
    if not o:continue
    o.rotation_mode='QUATERNION';o.matrix_basis=m4(e)
    if k in J['mv']:
      pq=None
      for i,e in enumerate(J['mv'][k][:n]):
        o.matrix_basis=m4(e);q=o.rotation_quaternion.copy()
        if pq and q.dot(pq)<0:q.negate();o.rotation_quaternion=q
        pq=q
        for p in('location','rotation_quaternion','scale'):o.keyframe_insert(p,frame=i+1)
  for o in bpy.data.objects:
    if o.name.startswith('stand'):o.hide_render=True
  h_=[q if callable(q) else (lambda f,q=q:q) for q in hv];huvely.rakd(n,*h_)# páncél: (tartozékok behúzva, szeletek zárva)
  bpy.context.view_layer.update();lanc.rig((lambda f:pos(f)[0]) if roll else (lambda f:0));s.frame_end=n
  P=V((3.7,0,3.75));M0.rotation_mode='QUATERNION'
  for f in range(1,n+1):
    x,tl,sk=pos(f) if pos else (0,0,0);a=shake(f) if shake else 0
    T=Mx.Translation(V((x+a*.4*nz(f,1),a*.5*nz(f,2),a*nz(f,3))))@Mx.Translation(P)@Mx.Rotation(tl+a*.12*nz(f,4),4,'Y')@Mx.Rotation(a*.2*nz(f,5),4,'X')@Mx.Translation(V((sk,0,0))-P)
    M0.location,M0.rotation_quaternion,_=T.decompose();M0.keyframe_insert('location',frame=f);M0.keyframe_insert('rotation_quaternion',frame=f)
    if not pos and not shake:break
  with bpy.data.libraries.load(OUT+'telep.blend') as(a,b):b.objects=a.objects
  for o in b.objects:
    if o and o.type=='MESH':
      s.collection.objects.link(o)
      if o.name.startswith('daru'):o.location.y+=5.6
  import sivatag;sivatag.epit(s)
  return s
def ck(n,A,B,lens,fst=None,dist=None,am=.02,ez=1,shake=None,L2=None):# kamera A(hely,cél) → B, finom kézi mozgással
  c=cam((0,0,0),(1,0,0),lens,fst,8);c.rotation_mode='QUATERNION';pq=None
  for f in range(1,n+1):
    u=(f-1)/(n-1);e=ss(u)*ez+u*(1-ez);p=V(A[0]).lerp(V(B[0]),e);t=V(A[1]).lerp(V(B[1]),e);k=am+(shake(f) if shake else 0)*.6
    p+=V((nz(f,11,.05),nz(f,12,.05),nz(f,13,.05)))*am;t+=V((nz(f,14,.06),nz(f,15,.06),nz(f,16,.06)))*am*1.5
    if shake:t+=V((nz(f,17),nz(f,18),nz(f,19)))*shake(f)
    q=(t-p).to_track_quat('-Z','Y')
    if pq and q.dot(pq)<0:q.negate()
    pq=q;c.location=p;c.rotation_quaternion=q;c.data.lens=lens+((L2 or lens)-lens)*e;c.data.dof.focus_distance=(dist if not isinstance(dist,tuple) else dist[0]+(dist[1]-dist[0])*e) if dist else (t-p).length
    for k_ in('location','rotation_quaternion'):c.keyframe_insert(k_,frame=f)
    c.data.keyframe_insert('lens',frame=f);c.data.dof.keyframe_insert('focus_distance',frame=f)
  return c
def wind(w=.07):# a fű hajladozása: két alakkulcs
  O=[o for o in s.objects if o.name.startswith('fu') and o.type=='MESH']
  for o in O:
    o.shape_key_add(name='a');import numpy as np;co=np.empty(len(o.data.vertices)*3,np.float32);o.data.vertices.foreach_get('co',co);co=co.reshape(-1,3)
    for j in(1,2):k=o.shape_key_add(name='s%d'%j);d=co.copy();h=np.clip(co[:,2],0,2);z=h**1.5*np.sin(co[:,0]*.7*j+co[:,1]*.4+j*2);d[:,0]+=z*w*4;d[:,1]+=z*w*1.5;k.data.foreach_set('co',d.ravel())
  def u(f):
    for o in O:K=o.data.shape_keys.key_blocks;K['s1'].value=.5+.5*math.sin(f*.09);K['s2'].value=.5+.5*math.sin(f*.17+1)
  return u
def grp(f):
  a=set(s.objects);f();return [o for o in s.objects if o not in a]
def under(O,p):
  e=bpy.data.objects.new('gr',None);s.collection.objects.link(e);e.location=p;bpy.context.view_layer.update()
  for o in O:
    if o.parent is None:m=o.matrix_world.copy();o.parent=e;o.matrix_world=m
  return e
def jumper(p0,yaw,k,t0,v,g=5.5,hue=0,idle=None):# szöcske: guggol, majd t0-kor ugrik v (m/s) kezdősebességgel
  A=hopper(p0,yaw,k,0,.08,hue);B=hopper(p0,yaw,k,1,.4,hue);dv=V((math.cos(yaw),math.sin(yaw),0));ca,cb=list(A.children),list(B.children)
  def u(f):
    t=(f-t0)/24;j=t>0
    for o in ca:o.hide_render=j
    for o in cb:o.hide_render=not j
    if j:B.location=V(p0)+dv*v[0]*t+V((0,0,v[1]*t-.5*g*t*t));B.rotation_euler[1]=-math.atan2(v[1]-g*t,v[0])*.8
    else:q=idle(f) if idle else V((0,0,0));c=ss((t+.35)/.3);A.location=V(p0)+q-V((0,0,.004*k*c));A.rotation_euler[1]=-.08-.16*c+.02*math.sin(f*.23)
  u.A=A;return u
def flap(loc,yaw,t0,v,k=.6,w=17,seed=0):
  bird(loc,yaw,0,k);O=[o for o in s.objects if o.name.startswith('mad')];e=[o for o in O if o.type=='EMPTY'][-1];me=next(o for o in e.children if len(o.data.vertices)==14).data;B0=[v_.co.copy() for v_ in me.vertices]
  def u(f):
    t=max(0,(f-t0)/24);a=math.sin(t*w+seed);on=t>0
    for i,v_ in enumerate(me.vertices):
      y=abs(B0[i].y)
      if i>3 and y>.1:v_.co=B0[i]+V((0,(-.04 if a>0 else -.02)*y,(y-.03)*(1.0*a if on else 0)))
    me.update();e.location=V(loc)+V((v[0]*t,v[1]*t,v[2]*t+.2*t*t))+V((0,0,-.03*a));e.rotation_euler=(.25*math.sin(t*3),-.25-.25*min(1,t),yaw)
    for o in e.children:o.hide_render=not on
  return u
def people():# a két fő alak a dawn.py-ból
  T=open(os.path.dirname(os.path.abspath(__file__))+'/dawn.py').read();i=T.index('def loft(');j=T.index("bo,_=mat('bor'");k=T.index('adult((9.9');g=dict(globals());exec(T[i:j]+T[j:k],g);return g
# ---------- képek
def k1(t):
  n=216;bas(n,hv=(1,1),spp=14,exp=.42);sky(103,5,4.5,1.15,glow=(-.22,1));korong(101.5,6.4,9);o=bpy.context.object;lamps(0,0);haze(.0008);light('AREA',(-26,-40,16),(0,0,3),16000,(1,.66,.42),14);grass(-26,30,-37,-28,5200,(.3,.95),seed=2);p=o.location.copy()
  for f in(1,n):o.location=p+V((0,0,-22+24*(f-1)/n));o.keyframe_insert('location',frame=f)
  ck(n,((6,-70,4.4),(9,0,7.6)),((-.5,-43,3.0),(.5,0,5.2)),40,am=.05);film('k1',n,[wind()],t)
def k2(t):
  n=144;bas(n,hv=(1,1),spp=20,exp=.5);sky(-140,4.6,9,1.1);lamps(0,0);grass(-3,5,-15.6,-13.6,900,(.12,.42),.4,seed=4);grass(-14,14,-13.2,-9.5,2600,(.15,.5),seed=5);w=wind(.05);m,_=mat('szal',(.12,.17,.035),.5)
  A=grp(lambda:tube([(.30,-15.9,0,.006),(.34,-15.95,.3,.005),(.50,-15.98,.52,.0035),(.74,-16,.60,.0012)],m));B=grp(lambda:tube([(1.12,-15.9,0,.006),(1.10,-15.9,.28,.005),(1.0,-15.9,.45,.003),(.88,-15.9,.50,.001)],m));e1=under(A,(.3,-15.9,0));e2=under(B,(1.12,-15.9,0))
  land=62;h0=(.52,-15.975,.549);sw=lambda f:.012*math.sin(f*.1)+(.10*math.exp(-(f-land)/16)*math.sin((f-land)*.55) if f>land else 0)
  a=jumper((.985,-15.9,.475),2.95,1.4,40,(.85,1.05),4.2);b=hopper(h0,.25,1.5,0,.4);
  bpy.context.view_layer.update();mw=b.matrix_world.copy();b.parent=e1;b.matrix_world=mw
  def u(f):e1.rotation_euler=(0,sw(f)*.5,0);e2.rotation_euler=(0,-.01*math.sin(f*.12+1)-(.12*math.exp(-(f-40)/12)*math.sin((f-40)*.7) if f>40 else 0),0)
  # az ugró a képen balra száll át és eltűnik; a szálon ülő a végén elrugaszkodik
  J=jumper(h0,.25,1.5,108,(1.1,1.35),4.2)
  def v(f):
    [setattr(o,'hide_render',f>108) for o in b.children]
    if f<=108:[setattr(o,'hide_render',True) for q in(J.A,) for o in q.children]
  ck(n,((.66,-17.05,.60),(.70,-15.9,.57)),((.80,-16.95,.66),(.80,-15.9,.63)),40,3.2,(1.10,1.0),am=.006);film('k2',n,[w,a,J,u,v],t)
def k3(t):
  n=144;bas(n,hv=(1,1),spp=14,exp=.3);sky(-55,4.6,11,.8);lamps(0,0);grass(5,16,-12,-6.4,1500,(.12,.4),seed=6);w=wind();ck(n,((15.5,-9.0,1.0),(2.5,0,3.0)),((13.2,-1.8,2.6),(2.4,.2,3.75)),30,am=.03);film('k3',n,[w],t)
def k4(t):
  n=168;bas(n,hv=(1,1),spp=14,exp=.5);light('AREA',(0,-16,7),(-1,0,3.5),700,(.75,.85,1),9);l=sky(-150,6.2,8,1.0);lamps(0,0);d=V((math.cos(math.radians(-150)),math.sin(math.radians(-150)),math.tan(math.radians(8))));bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.scale=(60,.2,40);o.visible_camera=False;o.visible_diffuse=o.visible_glossy=False;y=-24
  for f in(1,16,124,n):o.location=(d.x/abs(d.y)*(-y-2)+30-10+(0 if f<=16 else 22*(f-16)/108),y,8);o.keyframe_insert('location',frame=f)
  ck(n,((-6.4,-8.6,3.6),(-6.0,0,4.1)),((3.4,-8.6,3.4),(3.2,0,3.9)),32,ez=.7,am=.03);film('k4',n,[],t)
def k5(t):
  n=120;bas(n,hv=(1,1),spp=14,exp=.45);sky(-165,5,9,1.1,glow=(.3,1));lamps(0,0);haze(.0012);ck(n,((-17,-6.5,3.6),(0,1.5,4.0)),((-15,-9.8,8.8),(1.5,3.2,4.2)),28,am=.04);film('k5',n,[],t)
def k0(t):# a két ember háttal, a gép előtt; elindulnak felé
  n=132;bas(n,spp=16,exp=.45);sky(-165,5,9,1.1,glow=(.1,1));lamps(0,0);haze(.0012);g=people();A={}
  for i,a in enumerate(((3.3,-17.6,1.82,98,'k1','h1',False),(4.35,-17.9,1.68,80,'k2','h2',True))):
    x,y,h,yw,co,ha,her=a;O=grp(lambda:g['adult']((x,y,0),h,math.radians(yw),g[co],g['tr'],g['bo'],g['sk'],g[ha],her));A[i]=[o for o in O if o.type=='EMPTY' and o.parent is None][0]
  def u(f):
    for i,e in A.items():e.rotation_euler[2]=math.radians((98,80)[i])+.03*math.sin(f*.035+i*2);e.rotation_euler[0]=.006*math.sin(f*.09+i);e.location.z=.004*math.sin(f*.13+i)
  ck(n,((4.7,-23.6,1.55),(2.6,0,3.7)),((4.3,-21.6,1.7),(2.0,0,3.9)),30,5.6,(5.0,4.2),am=.025);film('k0',n,[u],t)
def armk():# bölcső, munkahenger mozgathatóan: u(tilt)
  y_,_=mat('bol',(.72,.38,.03),.42,.15);d_,_=mat('bold',(.06,.065,.075),.45,.7);c_,_=mat('kr',(.82,.86,.9),.12,1);P=V((HX,0,3.75));pv=bpy.data.objects.new('pv',None);s.collection.objects.link(pv);pv.location=P
  bpy.ops.mesh.primitive_cylinder_add(radius=1,depth=1,vertices=40);bpy.ops.object.shade_smooth_by_angle();base_=bpy.context.object.data;bpy.data.objects.remove(bpy.context.object)
  def cy(m,r):o=bpy.data.objects.new('hen',base_.copy());o.data.materials.append(m);s.collection.objects.link(o);o.rotation_mode='QUATERNION';return (o,r)
  def put(q,a,b):o,r=q;a,b=V(a),V(b);o.location=(a+b)/2;o.rotation_quaternion=(b-a).to_track_quat('Z','Y');o.scale=(r,r,max(.001,(b-a).length))
  for r,h,m in((2.42,.75,y_),(2.5,.18,d_)):bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=.16,major_segments=72,location=(0,0,0),rotation=(0,math.pi/2,0));o=bpy.context.object;bpy.ops.object.shade_smooth();o.scale=(1,1,h/.32);o.data.materials.append(m);o.parent=pv
  D=[]
  for q in(-1,1):
    put(cy(c_,.24),(HX,q*2.45,3.75),(HX,q*3.3,3.75))
    for a,b,r,m in(((-3.4,q*2.1,-.5),(-3.4,q*3.0,-.5),.2,d_),((0,q*2.55,0),(-3.4,q*2.6,-.35),.16,y_)):k=cy(m,r);put(k,a,b);k[0].parent=pv
    f=V((HX-7,q*3.05,.95));put(cy(d_,.22),f-V((0,.35,0)),f+V((0,.35,0)));D.append((q,f,cy(y_,.3),cy(d_,.35),cy(c_,.22),cy(c_,.15)))
  def u(tl):
    pv.rotation_euler=(0,tl,0);R=Mx.Translation(P)@Mx.Rotation(tl,4,'Y')
    for q,f,a,b,c,d in D:p=R@V((-3.4,q*2.75,-.5));L=(p-f).length;e=(p-f).normalized();put(a,f,f+e*3);put(b,f+e*2.9,f+e*3.12);put(c,f+e*2.9,f+e*max(3.0,min(L,3+(L-3)*.55)));put(d,f+e*2.9,p)
  return u
def k7(t):
  n=120;bas(n,spp=18,exp=.45);sky(-35,2.0,5,.5,glow=(.2,1));haze(.006,9);lamps(0,1,3500);L=[l for l in bpy.data.lights if l.type=='SPOT' and l.energy==3500];E1=next(x for x in bpy.data.materials['bulb'].node_tree.nodes if x.type=='BSDF_PRINCIPLED').inputs['Emission Strength'];E2=next(x for x in bpy.data.materials['lampoff'].node_tree.nodes if x.type=='BSDF_PRINCIPLED').inputs['Emission Strength']
  on=lambda f,a:0 if f<a else (1.4 if f==a else .15 if f<a+3 else .7 if f<a+5 else .3 if f<a+6 else min(1,.6+(f-a-6)*.04))
  for f in range(1,n+1):
    v=on(f,34);w=on(f,14);E1.default_value=30*v;E1.keyframe_insert('default_value',frame=f);E2.default_value=6*w;E2.keyframe_insert('default_value',frame=f)
    for l in L:l.energy=3500*v;l.keyframe_insert('energy',frame=f)
  ck(n,((9.0,-5.6,4.2),(3.2,-.3,4.3)),((11.5,-3.4,6.4),(3.3,.0,4.9)),36,am=.03);film('k7',n,[],t)
def smoke_u(P):# P: (térfogat, sűrűség(f), görgés m/kocka)
  def u(f):
    for o,d,v in P:
      t=o.data.materials[0].node_tree
      ad=next(x for x in t.nodes if x.type=='VECT_MATH' and x.operation=='ADD');vo=next(x for x in t.nodes if x.type=='PRINCIPLED_VOLUME');mu=vo.inputs['Density'].links[0].from_node
      if 'b' not in o:o['b']=ad.inputs[1].default_value[2];o['d']=mu.inputs[1].default_value
      ad.inputs[1].default_value[2]=o['b']-v*f;k=d(f);mu.inputs[1].default_value=o['d']*k;o.hide_render=k<=.002
  return u
ig=lambda f:0 if f<20 else min(1,(f-20)/10)*(1.6*math.exp(-(f-20)/30)+.45)# begyújtás: nagy rázkódás, aztán egyenletes járás
def k8(t):
  n=192;sh=lambda f:.05*ig(f);bas(n,spp=20,exp=.35,shake=sh);s.cycles.volume_bounces=0;s.cycles.volume_step_rate=1.4;sky(-150,4.6,9,1.0);lamps(0,1,2500);grass(-13,13,-15,-10.5,2400,(.15,.5),seed=5);w=wind(.1)
  Q=[(plume(((-6.25,0,7.8),(-10.5,.8,17)),.32,2.3,1.5,(.11,.10,.095),1,2.2,.7),lambda f:0 if f<22 else min(1,(f-22)/40)*(1.2+.5*math.sin(f*.5)*math.exp(-(f-22)/40)),.13)]
  for i,(x,yy,zz) in enumerate(((-6.6,-1.9,3.0),(-1.0,-1.9,2.6))):Q.append((plume(((x,yy,zz),(x-1.4,yy-3.4,zz-.7)),.1,.9,2.0,(.95,.95,.96),i+3,3.2,1.1),(lambda f,a=26+i*18:0 if f<a else 1.5*math.exp(-(f-a)/34)*(1+.3*math.sin(f))),.16))
  Q.append((plume(((-5.7,-.3,7.2),(-6.6,-1.2,10.6)),.1,.75,1.8,(.95,.95,.96),6,3.4,1.1),lambda f:0 if f<8 else min(1.3,(f-8)/16)*(1 if f<70 else math.exp(-(f-70)/40)),.16))
  # külön remegő alkatrészek
  O=[bpy.data.objects[k] for k in('chim','mast','engine','pod') if k in bpy.data.objects];L0=[o.location.copy() for o in O]
  def u(f):
    for i,(o,l) in enumerate(zip(O,L0)):a=.035*ig(f);o.location=l+V((nz(f,30+i,.9)*a*2,nz(f,40+i,.9)*a*.6,nz(f,50+i,.9)*a*2))
  ck(n,((-9.8,-8.4,8.6),(-5.7,0,6.9)),((3.5,-20,1.9),(-1.4,0,5.4)),29,shake=lambda f:.02*ig(f),am=.03);film('k8',n,[w,smoke_u(Q),u],t)
def k9(t):
  n=96;bas(n,spp=18,exp=.5,shake=lambda f:.04);sky(-140,4.6,9,1.1);lamps(0,1,2500);grass(-3,5,-15.6,-13.6,900,(.12,.42),.4,seed=4);grass(-14,14,-13.2,-9.5,2600,(.15,.5),seed=5);w=wind(.12);m,_=mat('szal',(.12,.17,.035),.5);U=[]
  for i,(x,y,z,yw,k,t0,v) in enumerate(((.52,-15.95,.50,.3,1.6,24,(.9,1.35)),(.95,-15.8,.44,2.9,1.45,36,(.95,1.4)),(.33,-15.7,.46,2.7,1.4,46,(.8,1.5)),(.86,-15.35,.50,.5,1.35,30,(1.0,1.4)),(.70,-15.6,.42,1.2,1.4,55,(.7,1.5)))):
    tube([(x-.1,y,0,.006),(x-.08,y,z*.5,.005),(x-.01,y,z-.02,.003),(x+.12,y,z+.01,.001)],m);U.append(jumper((x,y,z),yw,k,t0,v,4.2,i%2))
  U+=[flap((-.1,-12.6,.15),.35,34,(1.5,.5,.55),.75,17,0),flap((.5,-12.0,.12),.2,41,(1.7,.3,.6),.75,18,2),flap((1.3,-12.3,.12),2.6,48,(-1.4,.4,.6),.75,16,4)]
  ck(n,((.72,-17.05,.60),(.72,-15.9,.60)),((.74,-17.15,.72),(.74,-15.9,.84)),36,5,(1.1,1.4),am=.006,shake=lambda f:.004);film('k9',n,[w]+U,t)
def k10(t):
  n=168;x=lambda f:.42*max(0,(f-14)/24)**1.7/(1+.12*max(0,(f-14)/24)**.9);bas(n,pos=lambda f:(x(f)-1.2+0,0,0),roll=1,spp=14,exp=.4,shake=lambda f:.03+.03*math.exp(-abs(f-16)/8));sky(-95,4.6,12,1.0);lamps(0,1,2000);ck(n,((5.2,-4.7,.45),(-1.6,-1.3,1.1)),((7.4,-4.2,.55),(1.6,-1.3,1.2)),27,5.6,am=.015,shake=lambda f:.012);film('k10',n,[],t)
xe=HX-3.7
def k11(t):
  n=192
  def x(f):u=min(1,(f-1)/168);return xe-3.6-9.0*(1-u)**1.55
  bas(n,pos=lambda f:(x(f),0,0),roll=1,spp=14,exp=.4,shake=lambda f:.03+.05*math.exp(-abs(f-168)/5));sky(-155,4,9,1.3);lamps(0,1,2500);armk()(0);haze(.001);grass(-6,40,-24,-17,3600,(.2,.7),seed=9);w=wind();follow();ck(n,((9,-34,2.6),(9,0,5.0)),((17.5,-31,3.2),(18.0,0,5.2)),37,am=.05);film('k11',n,[w],t)
def follow():# a géppel együtt mozgó fényszórók
  for o in list(s.objects):
    if o.type=='LIGHT' and o.data.type=='SPOT':o.parent=M0
def k12(t):
  n=120
  def x(f):u=min(1,(f-1)/92);return xe-3.6*(1-u)**1.5
  bas(n,pos=lambda f:(x(f),0,0),roll=1,spp=16,exp=.15,shake=lambda f:.03+(.12*math.exp(-(f-93)/5) if f>=93 else 0));sky(-150,4,9,.9);lamps(0,1,2500);follow();armk()(0);haze(.003);ck(n,((HX+6.4,2.9,7.0),(HX-7,-.4,3.4)),((HX+5.9,2.2,6.4),(HX-6,-.3,3.3)),26,am=.03,shake=lambda f:.01+(.10*math.exp(-(f-93)/5) if f>=93 else 0));film('k12',n,[],t)
til=lambda f:math.radians(90)*ss((f-14)/140)
def k13(t):
  n=168;bas(n,'kar',hv=(1,1),pos=lambda f:(xe,til(f),0),spp=14,exp=.4,shake=lambda f:.015+(.09*math.exp(-(f-154)/5) if f>=154 else 0));sky(-155,4,9,1.3);lamps(0,1,2500);follow();a=armk();haze(.001);grass(-2,46,-22,-15,3200,(.2,.7),seed=9);w=wind();ck(n,((12,-27,1.7),(20,0,4.6)),((14.5,-31,3.2),(22.5,0,8.2)),30,am=.05,shake=lambda f:.06*math.exp(-(f-154)/5) if f>=154 else 0);film('k13',n,[w,lambda f:a(til(f))],t)
def k14(t):
  n=192;C=66;sk=lambda f:.0+1.62*ss((f-8)/(C-8))+(0 if f<C else 2.1*((f-C)/126)**1.15);sh=lambda f:.02 if f<C else .06+.12*math.exp(-(f-C)/8)
  bas(n,'furo',hv=(1,1),pos=lambda f:(xe,math.radians(90),sk(f)),spp=16,exp=.25,shake=sh);[setattr(o,'hide_render',True) for o in s.objects if o.name.startswith('perem')];sky(-150,4.6,10,.8);armk()(math.radians(90));light('AREA',(HX+6,5,3),(HX,0,1),500,(1,.62,.35),2)
  soil(0);R=bpy.data.objects['rog'];rg=random.Random(4);bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=1);b=bpy.context.object;r=R.data.materials[0];b.data.materials.append(r);b.hide_render=True
  for v in b.data.vertices:v.co*=1+.35*noise.noise(v.co*1.6)
  Q=[]
  for i in range(420):
    a=rg.uniform(0,math.tau);k=rg.uniform(.02,.10)*(.7+.6*rg.random());o=bpy.data.objects.new('r',b.data);o.scale=(k,k*rg.uniform(.6,1),k*rg.uniform(.6,1));s.collection.objects.link(o);Q.append((o,a,rg.uniform(C,C+36) if i<330 else rg.uniform(C,n),rg.uniform(.8,2.6),rg.uniform(1.4,4.6),rg.uniform(24,36),rg.uniform(-9,9)))
  def u(f):
    g=0 if f<C else ss((f-C)/70)**.7;R.scale=(1,1,max(.001,g));R.location=(0,0,0);R.hide_render=f<C
    for o,a,t0,vr,vz,L,w in Q:
      q=(f-t0)%L if f>=t0 else -1;o.hide_render=q<0;q/=24
      if q>=0:z=.25*g+vz*q-4.9*q*q;e=a+.35*q*2;rr=1.75+vr*q;o.location=(HX+math.cos(e)*rr,math.sin(e)*rr,max(.02,z));o.rotation_euler=(w*q,w*.7*q,a)
  D=[(plume(((HX,0,-.2),(HX+.6,.4,4.2)),1.9,3.4,.5,(.42,.29,.19),5,.7,.6),lambda f:0 if f<C else min(1,(f-C)/20),.03)];s.cycles.volume_step_rate=1.6
  ck(n,((HX+9.4,3.2,.9),(HX,.0,2.0)),((HX+7.6,1.2,.7),(HX+.1,.0,1.35)),33,4,am=.02,shake=lambda f:sh(f)*.35);film('k14',n,[smoke_u(D),u],t)
# ---- a páncél mozgása: nyílik (n1 szeletek, n2 kémény és kazán), a dokkolóban zárul (z1 tartozékok, z2 szeletek, z3 zárógyűrű)
def n1(t):
  n=92;k=lambda f:1-min(1,max(0,(f-18)/68));k.zar=lambda f:1-ss((f-7)/8)
  bas(n,hv=(1,k),spp=14,exp=.5,shake=lambda f:.012*(math.exp(-abs(f-19)/3)+math.exp(-abs(f-86)/3))+.0025*(18<f<86));sky(-150,5,9,1.15);lamps(0,0);light('AREA',(-7,-7,9),(-5,0,5.6),420,(1,.70,.45),2.5);ck(n,((-1.7,-4.6,8.0),(-5.3,-.2,5.55)),((-1.0,-5.2,8.2),(-5.2,-.1,5.5)),31,4,am=.012);film('n1',n,[],t)
# a tető szerkezete: előbb a két ajtószárny nyílik ki, utána emeli ki az ollós emelő a kazánt; befelé fordított sorrendben (r: 1 bent … 0 kint)
def emel(u):return 1-.20*ss(u/.30) if u<.30 else .80*(1-ss((u-.30)/.70))
def n2(t):
  n=108;bas(n,hv=(lambda f:emel((f-5)/94),0),spp=14,exp=.48,shake=lambda f:.003+.010*math.exp(-abs(f-33)/2)+.014*math.exp(-abs(f-99)/3));sky(-150,5,9,1.15);lamps(0,0);light('AREA',(-8,-6,10),(-5.6,0,5.4),420,(1,.70,.45),2.5);ck(n,((-9.1,-2.7,8.9),(-5.6,-.1,5.35)),((-9.9,-4.9,7.3),(-5.3,0,6.2)),31,4.5,am=.014);film('n2',n,[],t)
def dokk(n,hv,ex,sh,**q):bas(n,pos=lambda f:(xe,0,0),hv=hv,spp=14,exp=ex,shake=sh);sky(-150,4.2,9,1.15);lamps(0,1,2500);follow();armk()(0)
ZK=lambda f:min(1,max(0,(f-3)/70))# a szeletek útja a z2 első kockájától; a z3 a 44. kockánál folytatja
def z1(t):
  n=72;dokk(n,(lambda f:emel(1-min(1,max(0,(f-3)/66))),0),.48,lambda f:.010+.02*math.exp(-abs(f-48)/2)+.02*math.exp(-abs(f-69)/2));light('AREA',(xe-8,-6,10),(xe-5.6,0,5.4),420,(1,.70,.45),2.5);ck(n,((xe-9.9,-4.6,7.7),(xe-5.3,0,6.0)),((xe-9.3,-3.1,8.3),(xe-5.6,-.1,5.5)),31,4.5,am=.014);film('z1',n,[],t)
def z2(t):
  n=44;k=lambda f:ZK(f);k.zar=lambda f:0;dokk(n,(1,k),.5,lambda f:.010+.02*math.exp(-abs(f-4)/2));light('AREA',(xe-6,-7,9),(xe-5,0,5.6),420,(1,.70,.45),2.5);ck(n,((xe-9.3,-2.9,7.05),(xe-5.6,-.35,5.75)),((xe-8.7,-3.1,7.1),(xe-4.7,-.35,5.7)),28,4,am=.014,shake=lambda f:.003);film('z2',n,[],t)
def z3(t):
  n=46;k=lambda f:ZK(f+44);k.zar=lambda f:ss((f-32)/4);dokk(n,(1,k),.5,lambda f:.009+(.05*math.exp(-(f-29)/3) if f>=29 else 0)+(.03*math.exp(-(f-36)/3) if f>=36 else 0));light('AREA',(xe-3,-6,8.6),(xe-5,0,5.6),380,(1,.70,.45),2);ck(n,((xe-3.3,-3.5,6.75),(xe-5.05,-.75,5.62)),((xe-3.5,-3.1,6.7),(xe-5.05,-.75,5.62)),38,3.6,am=.012,shake=lambda f:.03*math.exp(-(f-29)/3) if f>=29 else .002);film('z3',n,[],t)
def k6(t):import ajto;ajto.jelenet(t)# búvárajtó, zsanér, retesz, forduló ember: ajto.py
if __name__=='__main__':
  k=sys.argv[1];globals()[k]([int(a) for a in sys.argv[2:]])
