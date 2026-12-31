# A föld hívása papíron: python3 paper.py konyv|muszer|fulke [próba]  –  konyv: régi metszet a hullámról; muszer: a rengésmérő ugyanazt rajzolja; fulke: a szalag a műszerfalon
from lib import *
import numpy as np
sh=sys.argv[1];test='t' in sys.argv[2:]
s=init(w=640 if test else 1280,h=272 if test else 544,spp=12 if test else 48,exp=.1);[bpy.data.objects.remove(o) for o in list(bpy.data.objects)]
from PIL import Image,ImageDraw,ImageFilter
def call(u):# a hívás egyetlen, dagadó hullámcsomag (u: mp a kezdettől): halk előfutam, majd hosszan elhaló morajlás
  if u<=0:return 0
  A=.16*math.exp(-((u-.28)/.16)**2)+(1-math.exp(-max(0,u-.45)*4.5))*math.exp(-max(0,u-.95)*1.5);return A*(.8*math.sin(2*math.pi*(4.6*u-.32*u*u))+.28*math.sin(2*math.pi*7.3*u+1))
def page():
  W,H=2048,1024;r=np.random.default_rng(4);n=Image.fromarray(np.uint8(r.normal(128,40,(64,128)).clip(0,255))).resize((W,H),Image.BICUBIC);n=np.asarray(n,float)/255-.5;f=r.normal(0,1,(H,W))
  a=np.stack([(.80+.10*n+.012*f)*k for k in(1,.90,.70)],2);im=Image.fromarray(np.uint8(np.clip(a,0,1)*255));d=ImageDraw.Draw(im,'RGBA')
  for y in range(70,H,74):d.line([(0,y),(W,y+3)],fill=(70,90,120,46),width=3)
  for k in range(5):# grafit: több, kissé remegő vonal
    P=[]
    for x in range(120,W-110,2):P.append((x,H*.52-call((x-300)/420)*290+5*noise.noise(V((x*.012,k*7,0)))+k*1.3-2+1.6*r.normal()))
    d.line(P,fill=(28,26,30,150),width=5)
  im=im.filter(ImageFilter.GaussianBlur(.8));im.save(OUT+'page.png')
page()
WHOLE=1
def edge(y):return 0 if WHOLE else .035*noise.noise(V((y*5,1,0)))+.016*noise.noise(V((y*21,2,0)))+.006*noise.noise(V((y*70,3,0)))
def half(side,curl=.02,seed=0):# a lap bal vagy jobb fele, valódi tépett széllel (egység: 0,2 m széles lap)
  nx,ny=70,220;W,H=.21,.105;vs=[];uv=[];fs=[]
  for j in range(ny+1):
    y=j/ny;e=1 if side<0 else 0
    for i in range(nx+1):
      u=(i/nx)*e if side<0 else e+(i/nx)*(1-e);z=curl*(.35*noise.noise(V((u*3+seed,y*2,0)))+(abs(u-.5)*2)**3*.35+.5*(y-.5)**2);vs.append(((u-.5)*W,(y-.5)*H,z+.0006+curl*.55));uv.append((u,y))
  for j in range(ny):
    for i in range(nx):a=j*(nx+1)+i;fs.append((a,a+1,a+nx+2,a+nx+1))
  me=bpy.data.meshes.new('lap');me.from_pydata(vs,[],fs);l=me.uv_layers.new()
  for q in me.loops:l.data[q.index].uv=uv[q.vertex_index]
  me.shade_smooth();o=bpy.data.objects.new('lap',me);bpy.context.collection.objects.link(o)
  m=bpy.data.materials.get('papir')
  if not m:
    m,b=mat('papir',(1,1,1),.85);t=m.node_tree;i=t.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(OUT+'page.png');t.links.new(i.outputs[0],b.inputs['Base Color']);n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=420;n.inputs['Detail'].default_value=6;u=t.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=.18;u.inputs['Distance'].default_value=.001;t.links.new(n.outputs[0],u.inputs['Height']);t.links.new(u.outputs[0],b.inputs['Normal'])
    tr=t.nodes.new('ShaderNodeBsdfTranslucent');tr.inputs[0].default_value=(.8,.62,.4,1);mi=t.nodes.new('ShaderNodeMixShader');mi.inputs[0].default_value=.25;ou=next(x for x in t.nodes if x.type=='OUTPUT_MATERIAL');t.links.new(b.outputs[0],mi.inputs[1]);t.links.new(tr.outputs[0],mi.inputs[2]);t.links.new(mi.outputs[0],ou.inputs[0])
  me.materials.append(m);so=o.modifiers.new('v','SOLIDIFY');so.thickness=.0003;return o
def wood(col=(.09,.045,.02),sc=(1,9,1)):
  m,b=mat('fa',col,.6);t=m.node_tree;g=t.nodes.new('ShaderNodeTexCoord');mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=sc;n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=5;n.inputs['Detail'].default_value=12;n.inputs['Roughness'].default_value=.7;L=t.links.new;L(g.outputs['Object'],mp.inputs[0]);L(mp.outputs[0],n.inputs['Vector']);r=t.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.32;r.color_ramp.elements[0].color=(*[c*.2 for c in col],1);r.color_ramp.elements[1].position=.7;r.color_ramp.elements[1].color=(*[c*2.2 for c in col],1);L(n.outputs[0],r.inputs[0]);L(r.outputs[0],b.inputs['Base Color']);u=t.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=.4;u.inputs['Distance'].default_value=.002;L(n.outputs[0],u.inputs['Height']);L(u.outputs[0],b.inputs['Normal']);return m
def box(p,d,m,r=0,bev=.002):
  bpy.ops.mesh.primitive_cube_add(size=1,location=p,rotation=(0,0,r));o=bpy.context.object;o.scale=d;bpy.ops.object.transform_apply(location=False,rotation=False);b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=3;o.data.materials.append(m);return o
s.world.use_nodes=True;next(x for x in s.world.node_tree.nodes if x.type=='BACKGROUND').inputs[0].default_value=(.01,.009,.012,1)
FR=[1]
if sh in('konyv','fulke'):
  lea,b=mat('bor',(.07,.022,.012),.5);t=lea.node_tree;v=t.nodes.new('ShaderNodeTexVoronoi');v.inputs['Scale'].default_value=260;u=t.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=.35;u.inputs['Distance'].default_value=.0015;t.links.new(v.outputs[0],u.inputs['Height']);t.links.new(u.outputs[0],b.inputs['Normal'])
if sh=='konyv':
  w=wood((.075,.04,.022))
  for i in range(-5,6):box((0,i*.122,-.03),(2.4,.12,.03),w,0,.003)
  box((0,0,-.008),(.37,.262,.008),lea,0,.003)
  pg,_=mat('lapok',(.62,.52,.36),.9)
  def leaf(sd,k,top=False):
    vs=[];fs=[];uv=[];n=40;W,H=.17,.24;h=.016-k*.0005+(.0016 if top else 0)
    for j in range(n+1):
      for i in range(n+1):
        x=i/n;z=h*(math.sin(min(1,x*3.2)*math.pi/2)**.8)*(1-.35*x*x)+.0012*noise.noise(V((x*4,j/n*3,k)));vs.append((sd*(x*W*(1-.002*(k%3))),(j/n-.5)*H,z));uv.append((x if sd>0 else 1-x,j/n))
    for j in range(n):
      for i in range(n):a=j*(n+1)+i;fs.append((a,a+1,a+n+2,a+n+1))
    me=bpy.data.meshes.new('l');me.from_pydata(vs,[],fs);l=me.uv_layers.new()
    for q in me.loops:l.data[q.index].uv=uv[q.vertex_index]
    me.shade_smooth();me.materials.append(M2[sd] if top else pg);o=bpy.data.objects.new('l',me);bpy.context.collection.objects.link(o)
  # régi nyomtatott oldal: szövegsorok foltja és egy metszet; a jobb oldal hiányzik, csak a tépett csonk
  P=Image.new('RGB',(900,1270),(214,190,146));d=ImageDraw.Draw(P);r=random.Random(3);y=110
  while y<1150:
    if 330<y<800:
      cx,cy=450,565
      for k in range(230,20,-13):d.ellipse((cx-k,cy-k,cx+k,cy+k),outline=(70,48,32),width=2 if k%2 else 4)
      d.line((cx,cy-250,cx,cy-20),fill=(50,30,20),width=6);y=830;continue
    x=95
    while x<790:
      l=r.randint(22,92);d.rounded_rectangle((x,y,min(805,x+l),y+11),3,fill=(82+r.randint(0,25),62,44));x+=l+13
    y+=27
  P=P.filter(ImageFilter.GaussianBlur(1.3));P.save(OUT+'print.png');M2={}
  # jobb oldal: a hullám régi metszete, alatta sűrű, függőleges vonalkázás és szöveg
  Q=Image.new('RGB',(900,1270),(214,190,146));d=ImageDraw.Draw(Q);cy=470;ink=(58,38,26);d.rectangle((90,235,810,705),outline=ink,width=5);d.rectangle((101,246,799,694),outline=ink,width=2)
  pts=[(x,cy-call((x-170)/178)*200) for x in range(112,790)]
  for x,y_ in pts[::5]:d.line((x,y_,x,cy+(y_-cy)*.12),fill=(120,88,62),width=1)
  d.line((112,cy,788,cy),fill=(120,88,62),width=2);d.line(pts,fill=ink,width=6,joint='curve')
  y=760
  while y<1150:
    x=95
    while x<790:l=r.randint(22,92);d.rounded_rectangle((x,y,min(805,x+l),y+11),3,fill=(82+r.randint(0,25),62,44));x+=l+13
    y+=27
  y=120
  while y<215:
    x=95
    while x<790:l=r.randint(22,92);d.rounded_rectangle((x,y,min(805,x+l),y+11),3,fill=(82+r.randint(0,25),62,44));x+=l+13
    y+=27
  Q.filter(ImageFilter.GaussianBlur(1.1)).save(OUT+'print2.png')
  m,b=mat('ny',(1,1,1),.9);i=m.node_tree.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(OUT+'print.png');m.node_tree.links.new(i.outputs[0],b.inputs['Base Color']);M2[-1]=m
  m,b=mat('ny2',(1,1,1),.9);i=m.node_tree.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(OUT+'print2.png');m.node_tree.links.new(i.outputs[0],b.inputs['Base Color']);M2[1]=m
  for k in range(14):leaf(-1,k,k==0);leaf(1,k,k==0)
  br,_=mat('rez',(.8,.42,.14),.35,1);gl,b=mat('uv',(1,.9,.7),.02);b.inputs['Transmission Weight'].default_value=1
  bpy.ops.mesh.primitive_cylinder_add(radius=.045,depth=.05,location=(-.29,.17,.012));bpy.context.object.data.materials.append(br)
  bpy.ops.mesh.primitive_uv_sphere_add(radius=.006,location=(-.29,.17,.085));fl,_=mat('lang',(0,0,0),1,0,(1,.5,.14),260);o=bpy.context.object;o.scale=(1,1,2.6);o.data.materials.append(fl)
  bpy.ops.mesh.primitive_cylinder_add(radius=.034,depth=.12,location=(-.29,.17,.1),end_fill_type='NOTHING');o=bpy.context.object;o.data.materials.append(gl);bpy.ops.object.shade_smooth();o.visible_shadow=False
  light('POINT',(-.2,.12,.14),None,2.4,(1,.55,.22),.02);light('AREA',(.5,.4,.7),(0,0,0),.7,(.4,.55,1),.4)
  cam((.05,-.34,.27),(.035,.0,.01),40,4)
  s.frame_set(1)
if sh=='fulke':
  ir,b=mat('vas',(.05,.047,.045),.5,.85);t=ir.node_tree;n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=60;n.inputs['Detail'].default_value=9;r=t.nodes.new('ShaderNodeMapRange');r.inputs[3].default_value=.25;r.inputs[4].default_value=.75;t.links.new(n.outputs[0],r.inputs[0]);t.links.new(r.outputs[0],b.inputs['Roughness'])
  br,_=mat('rez',(.75,.36,.12),.32,1);dk,_=mat('dk',(.012,.011,.011),.4,.2);wh,_=mat('szamlap',(.75,.68,.52),.6,0,(1,.62,.28),.35)
  box((0,0,-.02),(1.3,.6,.04),ir,0,.004)
  def cyl(x,y,r,d,m,z=0):bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=d,location=(x,y,z+d/2),vertices=64);o=bpy.context.object;o.data.materials.append(m);b=o.modifiers.new('b','BEVEL');b.width=.0015;b.segments=2;return o
  for x,y,r,a in((-.235,.05,.052,.7),(.235,.05,.052,-.5),(-.36,.03,.04,1.4),(.36,.03,.04,.2)):
    cyl(x,y,r,.016,br);cyl(x,y,r*.86,.0165,wh)
    for k in range(25):
      an=-2.2+k*4.4/24;l=r*(.13 if k%4 else .22);box((x+math.sin(an)*r*.72,y+math.cos(an)*r*.72,.0167),(.0011,l,.0006),dk,-an,.0001)
    box((x+math.sin(a)*r*.32,y+math.cos(a)*r*.32,.0185),(.0022,r*.95,.001),dk,-a,.0002);cyl(x,y,r*.1,.005,dk,.0165)
    for k in range(6):cyl(x+math.cos(k*1.047)*r*.93,y+math.sin(k*1.047)*r*.93,.0026,.003,ir,.016)
  for k in range(13):
    for y in(-.17,.17):cyl(-.6+k*.1,y,.006,.005,br)
  for k in range(7):x=-.18+k*.06;cyl(x,-.105,.009,.008,br);o=cyl(x,-.105,.0032,.036,ir);o.rotation_euler=(.45*(1 if k%3 else -1),0,0)
  a=half(-1,.012);a.location=(-.0005,.045,.0015);a.rotation_euler.z=.03
  for x in(-.075,.08):box((x,.094,.004),(.016,.02,.004),br,0,.001)
  light('AREA',(-.35,.35,.3),(0,.03,0),6,(1,.55,.24),.08);light('AREA',(.6,-.1,.5),(0,0,0),3.5,(.4,.6,1),.3)
  cam((.0,-.33,.27),(0,.012,.0),30,5)
if sh=='muszer':# a rengésmérő: a papírszalag fut, a toll ugyanazt a görbét rajzolja
  ir,_=mat('vas',(.05,.047,.045),.45,.85);br,_=mat('rez',(.75,.36,.12),.28,1);W=.5;im=Image.open(OUT+'page.png').resize((2048,1024)).crop((0,60,2048,80)).resize((4096,900));a=np.asarray(im,float);r0=np.random.default_rng(2);a=np.clip(214+r0.normal(0,3,(900,4096,1))-np.array([0,16,52]),0,255);im=Image.fromarray(np.uint8(a));d=ImageDraw.Draw(im,'RGBA')
  for x in range(0,4096,64):d.line((x,0,x,900),fill=(150,60,40,60),width=2)
  for y in range(0,900,64):d.line((0,y,4096,y),fill=(150,60,40,60),width=2)
  SP=.11;PX=4096/1.2;Y=lambda tt:call(tt-3.75)*.034# szalagsebesség m/s
  T=int(3.6*24);x0=.02;P=[]# a papír x=(tű) − SP·(most−t)
  for i in range(0,4096,2):P.append((i,450-Y((i/PX)/SP)*PX))
  d.line(P,fill=(24,22,34,255),width=9);im.save(OUT+'szalag.png')
  me=bpy.data.meshes.new('sz');L=1.2;H=900/PX;K=300;vs=[];fs=[];uv=[]
  for i in range(K+1):
    x=i/K*L;vs+=[(x,-H/2,0),(x,H/2,0)]
  fs=[(2*i,2*i+2,2*i+3,2*i+1) for i in range(K)];me.from_pydata(vs,[],fs);l=me.uv_layers.new()
  for q in me.loops:k=q.vertex_index;l.data[q.index].uv=(k//2/K,k%2)
  o=bpy.data.objects.new('sz',me);bpy.context.collection.objects.link(o);m,b=mat('sz',(1,1,1),.8);i=m.node_tree.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(OUT+'szalag.png')
  # a toll előtt még üres a papír: a friss oldalt üres anyag adja
  gc=m.node_tree.nodes.new('ShaderNodeNewGeometry');sp=m.node_tree.nodes.new('ShaderNodeSeparateXYZ');gt=m.node_tree.nodes.new('ShaderNodeMath');gt.operation='GREATER_THAN';gt.inputs[1].default_value=x0;mx=m.node_tree.nodes.new('ShaderNodeMixRGB');mx.inputs[2].default_value=(.66,.55,.38,1);lk=m.node_tree.links.new;lk(gc.outputs['Position'],sp.inputs[0]);lk(sp.outputs[0],gt.inputs[0]);lk(gt.outputs[0],mx.inputs[0]);lk(i.outputs[0],mx.inputs[1]);lk(mx.outputs[0],b.inputs['Base Color']);me.materials.append(m)
  t0=3.2
  for f in range(1,T+1):o.location=(x0-SP*(t0+(f-1)/24),0,0);o.keyframe_insert('location',frame=f)
  box((0,0,-.01),(1.4,.5,.016),ir,0,.003)
  for y in(-H/2-.012,H/2+.012):box((0,y,.004),(1.4,.012,.014),br,0,.002)
  for x in(-.17,.2):bpy.ops.mesh.primitive_cylinder_add(radius=.012,depth=H+.05,location=(x,0,.012),rotation=(math.pi/2,0,0),vertices=48);bpy.context.object.data.materials.append(br)
  pv=bpy.data.objects.new('kar',None);bpy.context.collection.objects.link(pv);pv.location=(x0+.24,0,.016);R0=.24
  k=box((-R0/2,0,.004),(R0,.0035,.002),br,0,.0004);k.parent=pv;bpy.ops.mesh.primitive_cone_add(radius1=.0004,radius2=.003,depth=.016,location=(-R0,0,-.008+.0005));k=bpy.context.object;k.data.materials.append(ir);k.parent=pv
  bpy.ops.mesh.primitive_cylinder_add(radius=.016,depth=.03,location=(x0+.24,0,.012),vertices=48);bpy.context.object.data.materials.append(br)
  for f in range(1,T+1):pv.rotation_euler=(0,0,-math.asin(max(-.5,min(.5,Y(t0+(f-1)/24)/R0))));pv.keyframe_insert('rotation_euler',frame=f)
  light('AREA',(-.3,.4,.25),(0,0,0),6.5,(1,.58,.27),.06);light('AREA',(.5,-.3,.5),(0,0,0),2.2,(.4,.6,1),.3)
  cam((-.055,-.2,.115),(-.025,.004,0),38,4.5);FR=range(1,T+1)
s.render.image_settings.file_format='PNG'
if test:
  s.frame_set(FR[len(FR)*4//5] if len(FR)>1 else 1);s.render.filepath=OUT+'t_'+sh+'.png';bpy.ops.render.render(write_still=True)
elif len(FR)>1:
  s.render.resolution_x=960;s.render.resolution_y=408;s.cycles.samples=12;s.render.use_persistent_data=True;D=OUT+'mech/'+sh+'/';os.makedirs(D,exist_ok=True)
  for f in FR:
    if os.path.exists(D+'%04d.png'%f):continue
    s.frame_set(f);s.render.filepath=D+'%04d.png'%f;bpy.ops.render.render(write_still=True)
else:go(sh+'.png',.2)
