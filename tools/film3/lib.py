# A filmek kulcsképeinek közös eszközei (Blender: pip install bpy scipy; Cycles, processzoron). Minden munkafájl az out/ mappába kerül.
import bpy,math,random,sys,os
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'out','')
from mathutils import Vector as V,noise
def init(fp=OUT+'m.blend',w=1280,h=544,spp=48,exp=0):
  bpy.ops.wm.open_mainfile(filepath=fp)
  s=bpy.context.scene;s.render.engine='CYCLES';c=s.cycles;c.device='CPU';c.samples=spp;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE'
  c.max_bounces=6;c.volume_bounces=0;c.caustics_reflective=c.caustics_refractive=False;c.sample_clamp_indirect=4
  s.render.resolution_x=w;s.render.resolution_y=h;s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';s.view_settings.exposure=exp
  s.world=bpy.data.worlds.new('w');return s
def root():
  r=[o for o in bpy.data.objects if o.parent is None and o.type!='CAMERA'];e=bpy.data.objects.new('M',None);bpy.context.collection.objects.link(e)
  for o in r:
    m=o.matrix_world.copy();o.parent=e
  return e
def mat(n,col=(.1,.1,.1),rough=.8,metal=0,emit=None,es=1):
  m=bpy.data.materials.new(n);m.use_nodes=True;b=next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED')
  b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
  if emit:b.inputs['Emission Color'].default_value=(*emit,1);b.inputs['Emission Strength'].default_value=es
  return m,b
def cam(p,t,lens=35,f=None,dist=None,roll=0):
  d=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',d);bpy.context.collection.objects.link(o);o.location=p
  o.rotation_euler=((V(t)-V(p)).to_track_quat('-Z','Y')).to_euler();o.rotation_euler.rotate_axis('Z',roll);d.lens=lens;d.clip_end=5000
  if f:d.dof.use_dof=True;d.dof.aperture_fstop=f;d.dof.focus_distance=dist or (V(t)-V(p)).length
  bpy.context.scene.camera=o;return o
def light(k,p,t=None,e=1000,col=(1,.8,.6),size=1,angle=40,blend=.5):
  d=bpy.data.lights.new(k,k);d.energy=e;d.color=col;o=bpy.data.objects.new(k,d);bpy.context.collection.objects.link(o);o.location=p
  if k=='SPOT':d.spot_size=math.radians(angle);d.spot_blend=blend;d.shadow_soft_size=size
  elif k=='AREA':d.size=size
  elif k=='SUN':d.angle=size
  else:d.shadow_soft_size=size
  if t:o.rotation_euler=((V(t)-V(p)).to_track_quat('-Z','Y')).to_euler()
  return o
def fog(size,loc,den,col=(.8,.8,.8),aniso=.5,ns=None):
  bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.scale=size;m=bpy.data.materials.new('fog');m.use_nodes=True;t=m.node_tree;t.nodes.clear()
  a=t.nodes.new('ShaderNodeOutputMaterial');v=t.nodes.new('ShaderNodeVolumeScatter');v.inputs['Density'].default_value=den;v.inputs['Anisotropy'].default_value=aniso;v.inputs['Color'].default_value=(*col,1);t.links.new(v.outputs[0],a.inputs['Volume'])
  if ns:
    g=t.nodes.new('ShaderNodeTexCoord');n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=ns;n.inputs['Detail'].default_value=4;r=t.nodes.new('ShaderNodeMapRange');r.inputs[1].default_value=.4;r.inputs[2].default_value=.7;r.inputs[3].default_value=den*.15;r.inputs[4].default_value=den*2
    t.links.new(g.outputs['Object'],n.inputs['Vector']);t.links.new(n.outputs[0],r.inputs[0]);t.links.new(r.outputs[0],v.inputs['Density'])
  o.data.materials.append(m);return o
def terrain(sx,sy,n,fn,m,loc=(0,0,0)):
  vs=[];fs=[]
  for i in range(n+1):
    for j in range(n+1):
      x=(i/n-.5)*sx;y=(j/n-.5)*sy;vs.append((x,y,fn(x+loc[0],y+loc[1])))
  for i in range(n):
    for j in range(n):a=i*(n+1)+j;fs.append((a,a+n+1,a+n+2,a+1))
  me=bpy.data.meshes.new('t');me.from_pydata(vs,[],fs);me.shade_smooth();me.materials.append(m);o=bpy.data.objects.new('t',me);o.location=loc;bpy.context.collection.objects.link(o);return o
def rocky(col=(.05,.045,.04),scale=.4,bump=.6,rough=.85):
  m,b=mat('rock',col,rough);t=m.node_tree;g=t.nodes.new('ShaderNodeTexCoord');n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=12;n.inputs['Roughness'].default_value=.65
  u=t.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=bump;u.inputs['Distance'].default_value=1;t.links.new(g.outputs['Object'],n.inputs['Vector']);t.links.new(n.outputs[0],u.inputs['Height']);t.links.new(u.outputs[0],b.inputs['Normal'])
  r=t.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.3;r.color_ramp.elements[0].color=(*[c*.35 for c in col],1);r.color_ramp.elements[1].position=.75;r.color_ramp.elements[1].color=(*[c*1.7 for c in col],1);t.links.new(n.outputs[0],r.inputs[0]);t.links.new(r.outputs[0],b.inputs['Base Color']);return m
def man(loc,h=1.8,yaw=0,m=None,helmet=True,pony=False,arm=.05,kid=False,bend=0):
  # bőr-módosítós alak: csontváz élekből, simítva
  hd=1.32 if kid else 1
  P=dict(pel=(0,0,.98,.135,.15),wai=(0,0,1.14,.115,.135),che=(.01,0,1.34,.13,.165),nec=(0,0,1.5,.055,.055),he0=(.02,0,1.585,.065*hd,.06*hd),he1=(.02,0,1.585+.09*hd,.1*hd,.085*hd),he2=(.01,0,1.585+.17*hd,.07*hd,.065*hd))
  E=[('pel','wai'),('wai','che'),('che','nec'),('nec','he0'),('he0','he1'),('he1','he2')]
  for s,g in((-1,.1),(1,-.04)):
    k=str(s);P.update({'hi'+k:(0,.085*s,.9,.095,.095),'kn'+k:(.03+g*.5,.11*s,.5,.065,.065),'an'+k:(-.03+g,.12*s,.09,.05,.05),'to'+k:(.15+g,.14*s,.045,.05,.04),'sh'+k:(0,.175*s,1.41,.062,.062),'el'+k:(-.05,.245*s,1.15,.048,.048),'ha'+k:(arm,.24*s,.9,.038,.04),'fi'+k:(arm+.02,.235*s,.82,.03,.036)})
    E+=[('pel','hi'+k),('hi'+k,'kn'+k),('kn'+k,'an'+k),('an'+k,'to'+k),('che','sh'+k),('sh'+k,'el'+k),('el'+k,'ha'+k),('ha'+k,'fi'+k)]
  if pony:pass
  K=list(P);me=bpy.data.meshes.new('man');me.from_pydata([P[k][:3] for k in K],[(K.index(a),K.index(b)) for a,b in E],[]);o=bpy.data.objects.new('man',me);bpy.context.collection.objects.link(o)
  mo=o.modifiers.new('s','SKIN');sk=me.skin_vertices[0].data
  for q,k in enumerate(K):sk[q].radius=P[k][3:5]
  sk[0].use_root=True;mo.use_smooth_shade=True;su=o.modifiers.new('u','SUBSURF');su.levels=su.render_levels=3
  if m:me.materials.append(m)
  bpy.ops.mesh.primitive_uv_sphere_add(radius=.112*hd,location=(.015,0,1.585+.095*hd),segments=32,ring_count=16);k=bpy.context.object;k.scale=(1.08,.88,1.12);k.parent=o;bpy.ops.object.shade_smooth();k.data.materials.append(m)
  if not helmet:# haj: rövid tincsek a fejtetőn és hátul
    vs=[];fs=[];rg=random.Random(7+int(pony));R=.112*hd
    for i in range(420):
      th=rg.uniform(0,math.tau);z=rg.uniform(-.55,1);q=math.sqrt(1-z*z);n=V((q*math.cos(th),q*math.sin(th),z))
      if n.x>.35 and n.z<.55:continue
      p=V((n.x*R*1.08,n.y*R*.88,n.z*R*1.12));t=(n*(.35 if pony else .75)+V((-.55 if pony else rg.uniform(-.5,.4),rg.uniform(-.35,.35),rg.uniform(-.5,.1)))).normalized();u=n.cross(t).normalized()*.016*hd;a=len(vs);l=rg.uniform(.03,.06 if pony else .085)*hd;vs+=[p-u,p+u,p+n*.018+t*l];fs.append((a,a+1,a+2))
    if pony:
      for i in range(160):
        a=len(vs);b0=V((-.125*hd,rg.uniform(-.02,.02),.05+rg.uniform(-.02,.02)));sw=rg.uniform(-.07,.07);l=rg.uniform(.14,.27);vs+=[b0,b0+V((0,.022,0)),b0+V((-.05,sw*.6,-l*.4)),b0+V((-.04+rg.uniform(-.03,.02),sw+.03,-l))];fs+=[(a,a+1,a+3,a+2)]
    hm=bpy.data.meshes.new('h');hm.from_pydata(vs,[],fs);ho=bpy.data.objects.new('h',hm);bpy.context.collection.objects.link(ho);ho.location=(.015,0,1.585+.095*hd);ho.parent=o;hm.materials.append(m)
  if helmet:
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.13,location=(.01,0,1.73),segments=32,ring_count=16);k=bpy.context.object;k.scale=(1.12,.95,.85);k.parent=o;bpy.ops.object.shade_smooth();k.data.materials.append(m)
    bpy.ops.mesh.primitive_cylinder_add(radius=.155,depth=.012,location=(.03,0,1.72));k=bpy.context.object;k.parent=o;k.data.materials.append(m)
  o.location=loc;o.rotation_euler=(0,0,yaw);o.scale=[h/1.8]*3;return o
def go(f,near=5):# teljes kép, rétegek, mélységkép
  s=bpy.context.scene;D=OUT;s.render.filepath=D+f;s.render.image_settings.file_format='PNG';bpy.ops.render.render(write_still=True);st=[(o,o.hide_render) for o in bpy.data.objects];layers(f)
  for o,q in st:o.hide_render=q
  s.render.film_transparent=False
  # mélységkép a kameramozgáshoz: 1/távolság
  for o in bpy.data.objects:
    if o.type=='LIGHT' or o.active_material and o.active_material.name.startswith('fog'):o.hide_render=True
  m=bpy.data.materials.new('z');m.use_nodes=True;t=m.node_tree;t.nodes.clear();a=t.nodes.new('ShaderNodeOutputMaterial');e=t.nodes.new('ShaderNodeEmission');c=t.nodes.new('ShaderNodeCameraData');d=t.nodes.new('ShaderNodeMath');d.operation='DIVIDE';d.inputs[0].default_value=near;t.links.new(c.outputs['View Z Depth'],d.inputs[1]);t.links.new(d.outputs[0],e.inputs[0]);t.links.new(e.outputs[0],a.inputs[0])
  s.view_layers[0].material_override=m;s.world.use_nodes=False;s.world.color=(0,0,0);s.view_settings.view_transform='Raw';s.view_settings.look='None';s.view_settings.exposure=0;s.cycles.samples=4;s.cycles.use_denoising=False;s.render.image_settings.color_mode='BW';s.render.image_settings.color_depth='16';s.render.filepath=D+'z_'+f;bpy.ops.render.render(write_still=True)
def layers(f):# rétegek: háttér az előtér nélkül (b_) és az előtér maszkja (m_)
  s=bpy.context.scene;D=OUT;s.render.image_settings.file_format='PNG'
  def isf(o):
    while o:
      if o.name.startswith(('man','po.png','n1.png')) or f=='core.png' and (o.name=='M' or o.name.startswith('Icosphere')):return True
      o=o.parent
    return False
  bpy.context.view_layer.update();F=[o for o in bpy.data.objects if isf(o) and o.type!='LIGHT'];print('FG',len(F));H={o:o.hide_render for o in F}
  for o in F:o.hide_render=True
  s.render.filepath=D+'b_'+f;bpy.ops.render.render(write_still=True)
  for o in bpy.data.objects:
    if o.type!='CAMERA':o.hide_render=True
  for o in F:o.hide_render=H[o]
  s.render.film_transparent=True;s.cycles.samples=12;s.cycles.use_denoising=False;s.render.image_settings.color_mode='RGBA';s.render.filepath=D+'m_'+f;bpy.ops.render.render(write_still=True)
