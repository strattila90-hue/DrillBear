from lib import *
s=init(spp=32,exp=0);[setattr(o,'hide_render',True) for o in bpy.data.objects if o.name.startswith('stand')];M=root();M.rotation_euler=(0,math.radians(-9),math.radians(28));M.location=(-19,14,-7.5)
# a mag: repedezett vasgömb, izzó varratokkal
bpy.ops.mesh.primitive_uv_sphere_add(radius=170,segments=256,ring_count=128,location=(30,560,30));o=bpy.context.object;bpy.ops.object.shade_smooth();m,b=mat('core',(.02,.012,.01),.6,.4);t=m.node_tree;N=t.nodes.new;L=t.links.new
g=N('ShaderNodeTexCoord');n=N('ShaderNodeTexNoise');n.inputs['Scale'].default_value=3;n.inputs['Detail'].default_value=8;mx=N('ShaderNodeVectorMath');mx.operation='SCALE';mx.inputs[3].default_value=.06;ad=N('ShaderNodeVectorMath');L(g.outputs['Generated'],n.inputs['Vector']);L(n.outputs[1],mx.inputs[0]);L(g.outputs['Generated'],ad.inputs[0]);L(mx.outputs[0],ad.inputs[1])
tot=None
for sc,w,k in((13,.010,.5),(34,.016,.16)):
  v=N('ShaderNodeTexVoronoi');v.feature='DISTANCE_TO_EDGE';v.inputs['Scale'].default_value=sc;L(ad.outputs[0],v.inputs['Vector']);r=N('ShaderNodeMapRange');r.inputs[1].default_value=0;r.inputs[2].default_value=w;r.inputs[3].default_value=k;r.inputs[4].default_value=0;r.interpolation_type='SMOOTHSTEP';L(v.outputs[0],r.inputs[0])
  if tot is None:tot=r.outputs[0]
  else:a=N('ShaderNodeMath');L(tot,a.inputs[0]);L(r.outputs[0],a.inputs[1]);tot=a.outputs[0]
n2=N('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=5;L(g.outputs['Generated'],n2.inputs['Vector']);rr=N('ShaderNodeMapRange');rr.inputs[1].default_value=.4;rr.inputs[2].default_value=.72;rr.inputs[3].default_value=.0;L(n2.outputs[0],rr.inputs[0]);a=N('ShaderNodeMath');a.operation='MULTIPLY';L(tot,a.inputs[0]);L(rr.outputs[0],a.inputs[1])
lw=N('ShaderNodeLayerWeight');lw.inputs[0].default_value=.3;q=N('ShaderNodeMath');q.operation='MULTIPLY_ADD';pw=N('ShaderNodeMath');pw.operation='POWER';pw.inputs[1].default_value=2.6;L(lw.outputs[1],pw.inputs[0]);L(pw.outputs[0],q.inputs[0]);q.inputs[1].default_value=2.4;L(a.outputs[0],q.inputs[2]);z=N('ShaderNodeMath');z.operation='MULTIPLY';z.inputs[1].default_value=2.6;L(q.outputs[0],z.inputs[0]);L(z.outputs[0],b.inputs['Emission Strength']);b.inputs['Emission Color'].default_value=(1,.2,.022,1);o.data.materials.append(m)
# olvadt vas örvénygyűrűje
def ring(R1,R2,tilt,es,seed):
  vs=[];fs=[];A=360;K=24
  for i in range(A):
    for k in range(K+1):
      r=R1+(R2-R1)*k/K;an=i/A*math.tau;vs.append((r*math.cos(an),r*math.sin(an),3*noise.noise(V((math.cos(an)*2,math.sin(an)*2,r*.02+seed)))))
  for i in range(A):
    for k in range(K):a=i*(K+1)+k;c=((i+1)%A)*(K+1)+k;fs.append((a,c,c+1,a+1))
  me=bpy.data.meshes.new('r');me.from_pydata(vs,[],fs);me.shade_smooth();ob=bpy.data.objects.new('r',me);bpy.context.collection.objects.link(ob);ob.location=o.location;ob.rotation_euler=tilt
  m=bpy.data.materials.new('r');m.use_nodes=True;t=m.node_tree;t.nodes.clear();N=t.nodes.new;L=t.links.new;out=N('ShaderNodeOutputMaterial');e=N('ShaderNodeEmission');tr=N('ShaderNodeBsdfTransparent');mix=N('ShaderNodeMixShader');g=N('ShaderNodeTexCoord');ln=N('ShaderNodeVectorMath');ln.operation='LENGTH';L(g.outputs['Object'],ln.inputs[0])
  n=N('ShaderNodeTexNoise');n.noise_dimensions='4D';n.inputs['Scale'].default_value=.006;n.inputs['Detail'].default_value=3;w=N('ShaderNodeMath');w.operation='MULTIPLY';w.inputs[1].default_value=.035;L(ln.outputs[1],w.inputs[0]);L(w.outputs[0],n.inputs['W']);L(g.outputs['Object'],n.inputs['Vector']);n.inputs['Detail'].default_value=9
  mr=N('ShaderNodeMapRange');mr.inputs[1].default_value=.42;mr.inputs[2].default_value=.72;L(n.outputs[0],mr.inputs[0])
  fa=N('ShaderNodeMapRange');fa.inputs[1].default_value=R1;fa.inputs[2].default_value=R2;fa.inputs[3].default_value=1;fa.inputs[4].default_value=0;L(ln.outputs[1],fa.inputs[0]);p=N('ShaderNodeMath');p.operation='MULTIPLY';L(mr.outputs[0],p.inputs[0]);L(fa.outputs[0],p.inputs[1]);L(p.outputs[0],mix.inputs[0]);L(tr.outputs[0],mix.inputs[1]);L(e.outputs[0],mix.inputs[2]);e.inputs[0].default_value=(1,.26,.04,1);e.inputs[1].default_value=es;L(mix.outputs[0],out.inputs[0]);me.materials.append(m)
ring(196,400,(math.radians(4.5),math.radians(-7),0),7,1)
ring(173,186,(math.radians(84),math.radians(-3),0),6,5)
s.world.use_nodes=True;next(x for x in s.world.node_tree.nodes if x.type=='BACKGROUND').inputs[0].default_value=(.004,.003,.004,1)
# lebegő kőzetdarabok
m2,_=mat('x');rk=rocky((.09,.075,.06),.8,.6);random.seed(4)
for i in range(60):
  bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3,radius=random.choice([.15,.3,.5,1.2,2.4]),location=(random.uniform(-60,70),random.uniform(-14,120),random.uniform(-28,30)));q=bpy.context.object;sd=random.random()*99
  for v in q.data.vertices:v.co*=1+.6*noise.noise(v.co*1.2/q.dimensions.x*2+V((sd,0,0)))
  q.data.materials.append(rk)
light('AREA',(0,120,10),(-19,14,-3),90000,(1,.45,.16),60);light('POINT',(-22,-6,2),None,900,(.5,.68,1),3)
F=V((math.cos(math.radians(28)),math.sin(math.radians(28)),.12));light('SPOT',V((-19,14,-2))+F*6.4,V((-19,14,-2))+F*60,60000,(1,.8,.5),.1,22,.6)
fog((160,80,90),(0,30,0),.0009,(1,.85,.7),.6)
cam((-6,-40,-3),(10,100,8),26);go('core.png',30)
