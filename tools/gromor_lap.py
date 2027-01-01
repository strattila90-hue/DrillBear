# Gro'Mor kristálylapja a Dicsőségfalra: assets/relics/pikkely.webp (a fájlnév a régi mentések és a gyorsítótár miatt maradt). Blender (bpy, Cycles): tíz csiszolt kristálydarab, köztük türkizen izzó forrasztás; a törésvonalak a szkenner darabjaié (render/scanner.js SV, PC)
# python3 tools/gromor_lap.py [képpont-minta]
import bpy,bmesh,math,random,sys,os,tempfile
from mathutils import Vector as V,noise
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));SP=int(sys.argv[1]) if len(sys.argv)>1 else 160
SV=[(0,0),(20,-7),(40,0),(3,18),(22,14),(37,19),(1,36),(17,33),(39,34),(5,52),(24,50),(35,51),(20,68)]
PC=[[0,1,4,3],[1,2,5,4],[3,4,7],[3,7,6],[4,5,8],[4,8,7],[6,7,10,9],[7,8,11,10],[9,10,12],[10,11,12]]
bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;rg=random.Random(11)
def P(i):x,y=SV[i];return V(((x-20)/10,-(y-30.5)/10,0))
def mat(n):m=bpy.data.materials.new(n);m.use_nodes=True;return m,m.node_tree.nodes['Principled BSDF'],m.node_tree
kr,b,t=mat('kristaly');N=t.nodes.new;L=t.links.new
b.inputs['Metallic'].default_value=.55;b.inputs['Roughness'].default_value=.13;b.inputs['Coat Weight'].default_value=.8;b.inputs['Coat Roughness'].default_value=.04
g=N('ShaderNodeNewGeometry');z=N('ShaderNodeTexNoise');z.inputs['Scale'].default_value=.55;z.inputs['Detail'].default_value=1;L(g.outputs['Position'],z.inputs['Vector']);r=N('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.36;e[0].color=(.045,.016,.010,1);e[1].position=.66;e[1].color=(.55,.235,.085,1);e.new(.5).color=(.20,.068,.026,1);L(z.outputs[0],r.inputs[0]);L(r.outputs[0],b.inputs['Base Color'])
# belső, parázsló fény a lap vastagabb részein
w=N('ShaderNodeTexNoise');w.inputs['Scale'].default_value=.9;w.inputs['Detail'].default_value=0;L(g.outputs['Position'],w.inputs['Vector']);q=N('ShaderNodeMapRange');L(w.outputs[0],q.inputs[0]);q.inputs[1].default_value=.52;q.inputs[2].default_value=.75;q.inputs[3].default_value=0;q.inputs[4].default_value=.45;b.inputs['Emission Color'].default_value=(1,.30,.06,1);L(q.outputs[0],b.inputs['Emission Strength'])
tk,c,_=mat('turkiz');c.inputs['Emission Color'].default_value=(.10,.95,.78,1);c.inputs['Emission Strength'].default_value=2.6;c.inputs['Base Color'].default_value=(.02,.2,.17,1)
E=bpy.data.objects.new('lap',None);s.collection.objects.link(E)
for n,p in enumerate(PC):
  q=[P(i) for i in p];m=sum(q,V())/len(q);pts=[]
  for a,d in zip(q,q[1:]+q[:1]):
    for u in(0,.28,.55,.8):h=a+(d-a)*u;k=h*3.1;pts.append(h+V((noise.noise(k),noise.noise(k+V((5,0,0))),0))*.05*(u>0))
  pts=[h+(m-h).normalized()*.028 for h in pts];bm=bmesh.new();Z=[]
  for o,zz in((1,-.22),(1,.10),(.86,.24)):Z.append([bm.verts.new((m.x+(h.x-m.x)*o,m.y+(h.y-m.y)*o,zz+.10*(1-abs(m.x)/2.4)+(rg.uniform(-.03,.03) if zz>.2 else 0))) for h in pts])
  for A,B in zip(Z,Z[1:]):
    for i in range(len(A)):bm.faces.new((A[i],A[(i+1)%len(A)],B[(i+1)%len(A)],B[i]))
  # csiszolt felső lap: szabálytalan háromszögű lapkák, középen magasabban
  from mathutils.geometry import delaunay_2d_cdt as DL,intersect_point_tri_2d
  top=Z[2];o2=[v.co.xy.copy() for v in top];n0=len(o2);inn=[]
  for _ in range(400):
    a=rg.choice(o2);f=rg.uniform(.05,.8);c=m.xy+(a-m.xy)*f+V((rg.uniform(-.15,.15),rg.uniform(-.15,.15)))
    if len(inn)<9 and all((c-k).length>.30 for k in inn+o2):inn.append(c)
  vc,_e,fc,ov,_x,_y=DL(o2+inn,[],[list(range(n0))],1,1e-5);M=[]
  for c,ori in zip(vc,ov):
    j=next((k for k in ori if k<n0),None);M.append(top[j] if j is not None else bm.verts.new((c.x,c.y,rg.uniform(.30,.44)+.16*(1-abs(c.x)/2.4))))
  for f in fc:
    try:bm.faces.new([M[k] for k in f])
    except ValueError:pass
  bm.faces.new(list(reversed(Z[0])));bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
  me=bpy.data.meshes.new('d');bm.to_mesh(me);bm.free();me.materials.append(kr);o=bpy.data.objects.new('d',me);s.collection.objects.link(o);o.parent=E;x=o.modifiers.new('b','BEVEL');x.width=.018;x.segments=2
# a forrasztás: a darabok közti résben izzó lap
OUT=[0,1,2,5,8,11,12,9,6,3];me=bpy.data.meshes.new('f');me.from_pydata([tuple(P(i)*.975+V((0,0,.04))) for i in OUT],[],[tuple(range(len(OUT)))]);me.materials.append(tk);o=bpy.data.objects.new('f',me);s.collection.objects.link(o);o.parent=E
E.rotation_euler=(-.20,.24,.10)
bg,c,_=mat('hatter');c.inputs['Base Color'].default_value=(.035,.019,.011,1);c.inputs['Roughness'].default_value=.75
bpy.ops.mesh.primitive_plane_add(size=60,location=(0,0,-1.1));bpy.context.object.data.materials.append(bg)
def fény(loc,e,col,sz):
  l=bpy.data.lights.new('l','AREA');l.energy=e;l.color=col;l.size=sz;o=bpy.data.objects.new('l',l);s.collection.objects.link(o);o.location=loc;o.rotation_euler=(-V(loc)).to_track_quat('-Z','Y').to_euler()
fény((-5,5,6),420,(1,.86,.70),3);fény((6,1,3.5),300,(1,.50,.20),1.6);fény((-3,-6,4),160,(.45,.80,1),3);fény((0,7,3),260,(1,.75,.5),.8)
W=bpy.data.worlds.new('w');s.world=W;W.use_nodes=True;W.node_tree.nodes['Background'].inputs[0].default_value=(.10,.055,.03,1);W.node_tree.nodes['Background'].inputs[1].default_value=.5
ca=bpy.data.cameras.new('c');ca.lens=70;o=bpy.data.objects.new('c',ca);s.collection.objects.link(o);o.location=(0,-.05,22.5);s.camera=o
s.render.engine='CYCLES';s.cycles.samples=SP;s.cycles.use_denoising=True;s.render.resolution_x=720;s.render.resolution_y=510;s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';s.view_settings.exposure=.5
s.render.image_settings.file_format='PNG';s.render.filepath=os.path.join(tempfile.gettempdir(),'lap.png');bpy.ops.render.render(write_still=True)
from PIL import Image;Image.open(s.render.filepath).convert('RGB').save(R+'/assets/relics/pikkely.webp',quality=88,method=6)
