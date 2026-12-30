from lib import *
s=init(spp=36,exp=.2);M=root();M.location=(-34,-6,-9);M.rotation_euler=(0,0,math.radians(38))
# pikkelyfal: hajlított test, átfedő lemezekkel
m,b=mat('scale',(.018,.016,.017),.34,.25);t=m.node_tree;N=t.nodes.new;L=t.links.new;g=N('ShaderNodeTexCoord');n=N('ShaderNodeTexNoise');n.inputs['Scale'].default_value=1.6;n.inputs['Detail'].default_value=12;n.inputs['Roughness'].default_value=.7;u=N('ShaderNodeBump');u.inputs['Strength'].default_value=.55;u.inputs['Distance'].default_value=.4;L(g.outputs['Object'],n.inputs['Vector']);L(n.outputs[0],u.inputs['Height']);L(u.outputs[0],b.inputs['Normal']);r=N('ShaderNodeMapRange');r.inputs[3].default_value=.2;r.inputs[4].default_value=.65;L(n.outputs[0],r.inputs[0]);L(r.outputs[0],b.inputs['Roughness'])
def plate():
  n=18;vs=[];fs=[]
  for i in range(n+1):
    for j in range(n+1):
      a=i/n*2-1;c=j/n;w=(1-c**2.6)**.5*(.75+.25*min(1,c*3));x=a*w;vs.append((x,c*2.1-.5,.42*(1-abs(a)**1.6)*(1-.5*c)+.32*c+.12*max(0,1-abs(a)*7)*(1-c)))
  for i in range(n):
    for j in range(n):a=i*(n+1)+j;fs.append((a,a+n+1,a+n+2,a+1))
  me=bpy.data.meshes.new('p');me.from_pydata(vs,[],fs);me.shade_smooth();me.materials.append(m);return me
P=plate();random.seed(2);R=46;S=5.4
glow,_=mat('gl',(.1,.01,0),.8,0,(1,.2,.03),5)
bpy.ops.mesh.primitive_cylinder_add(radius=R-.8,depth=420,vertices=160,rotation=(0,math.pi/2,0),location=(0,52,8));bpy.context.object.data.materials.append(glow)
rows=0
for k in range(int(math.pi*1.25*R/(S*.62))):
  an=math.pi*.95+k*(S*.62)/R*1.0-.6
  for i in range(-26,27):
    x=(i+(k%2)*.5)*S*1.03;
    q=bpy.data.objects.new('s',P);bpy.context.collection.objects.link(q);rad=V((0,math.cos(an),math.sin(an)));q.location=V((x,52,8))+rad*R;tan=V((1,0,0));z=rad;y=z.cross(tan);import mathutils
    mm=mathutils.Matrix((tan,y,z)).transposed().to_4x4();q.rotation_euler=mm.to_euler();q.rotation_euler.rotate_axis('X',.16+random.uniform(-.07,.07));k2=S*.56*random.uniform(.9,1.22);q.scale=(k2,k2,k2)
rk=rocky((.05,.042,.036),.25,.9);terrain(260,120,260,lambda x,y:-9.1+2.2*noise.fractal(V((x*.05,y*.05,1)),1,2,6)*min(1,max(0,(math.hypot(x+34,y+6)-10)/8))+max(0,-y-22)*.0,rk,(0,-14,0))
f=V((math.cos(math.radians(38)),math.sin(math.radians(38)),0));p=V((-34,-6,-9))+f*6.6+V((0,0,3.4))
for sgn in(-1,1):light('SPOT',p+V((-f.y,f.x,0))*1.6*sgn,(14+sgn*9,8,6+4*sgn),260000,(1,.84,.62),.12,30,.55)
light('AREA',(60,-10,60),(20,20,10),26000,(.3,.45,.75),40)
for d in(-4,0,3):light('POINT',V((-34,-6,-9))+f*d+V((f.y,-f.x,0))*3.6+V((0,0,3)),None,90,(1,.55,.25),.3)
fog((260,70,80),(0,-20,20),.0042,(1,.92,.84),.55)
d,_=mat('cloth',(.05,.045,.04),.9);man((-37,-17,-8.9),1.8,1.1,d);man((-38.1,-17.4,-8.9),1.68,1.0,d,True,True)
s.world.use_nodes=True;next(x for x in s.world.node_tree.nodes if x.type=='BACKGROUND').inputs[0].default_value=(.002,.002,.003,1)
cam((-58,-46,-6.4),(-10,10,6),28);go('gro.png',25)
