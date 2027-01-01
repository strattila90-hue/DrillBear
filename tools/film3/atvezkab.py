# Az átvezetők fülkés kulcsképei: python3 atvezkab.py <3|5|8> [minta] → out/atvez/<n>.png. A díszlet a kab.py-é, kéz nélkül
import sys,os,math
K_N=sys.argv[1];SP_=int(sys.argv[2]) if len(sys.argv)>2 else 40;D_=os.path.dirname(os.path.abspath(__file__));sys.argv=['kab']
T_=open(D_+'/kab.py').read();exec(T_[:T_.index("s.cycles.samples=14")])
from mathutils import Euler
u(216);H.hide_render=True
for o in (H,*H.children_recursive,AK,*AK.children_recursive):o.hide_render=True
def kep(cp,ct,le,fs=3.5):
  c=s.camera;p,t=W@V(cp),W@V(ct);c.location=p;c.rotation_mode='QUATERNION';c.rotation_quaternion=(t-p).to_track_quat('-Z','Y');c.data.lens=le;c.data.dof.use_dof=True;c.data.dof.focus_object=None;c.data.dof.focus_distance=(t-p).length;c.data.dof.aperture_fstop=fs
if K_N=='3':# a regisztráló szalag közelről: a kopogás visszhangja
  Lh.data.energy=0;Lg.data.energy=.25;Lk.data.energy=1.2;Lb.data.energy=.9;Lr.data.energy=.3;q=lt((-.10,-.95,.34),(-.20,-.42,.03),1.6,(1,.70,.38),.05);kep((-.13,-.56,.33),(-.165,-.325,.03),36,2.4)
if K_N=='5':# a szonár: Gro'Mor körvonala
  im=bpy.data.images.load(D_+'/../../assets/story/ep/gk.webp');m=bpy.data.materials.new('gm');m.use_nodes=True;t=m.node_tree;t.nodes.clear();N=t.nodes.new;L=t.links.new;i=N('ShaderNodeTexImage');i.image=im;bw=N('ShaderNodeRGBToBW');L(i.outputs[0],bw.inputs[0]);e=N('ShaderNodeEmission');e.inputs[0].default_value=(.12,1,.42,1);k=N('ShaderNodeMath');k.operation='MULTIPLY';L(bw.outputs[0],k.inputs[0]);k.inputs[1].default_value=5;L(k.outputs[0],e.inputs[1]);tr=N('ShaderNodeBsdfTransparent');x=N('ShaderNodeMixShader');L(i.outputs[1],x.inputs[0]);L(tr.outputs[0],x.inputs[1]);L(e.outputs[0],x.inputs[2]);o_=N('ShaderNodeOutputMaterial');L(x.outputs[0],o_.inputs[0])
  me=bpy.data.meshes.new('gm');h=.055;me.from_pydata([(-h,-h,0),(h,-h,0),(h,h,0),(-h,h,0)],[],[(0,1,2,3)]);v=me.uv_layers.new();[setattr(v.data[j],'uv',c) for j,c in enumerate(((0,0),(1,0),(1,1),(0,1)))];me.materials.append(m);o=bpy.data.objects.new('gm',me);s.collection.objects.link(o);o.parent=SO;o.location=(0,.002,.0300)
  SW.rotation_euler[2]=2.3;Lh.data.energy=0;Lg.data.energy=.2;Lk.data.energy=.7;Lb.data.energy=.5;Lr.data.energy=.8;ib.inputs['Emission Strength'].default_value=.25;gz=light('POINT',(0,0,0),None,.55,(.15,1,.45),.05);gz.parent=SO;gz.location=(0,-.03,.16);kep((.10,-.70,.30),(.075,-.415,.045),38,2.4)
if K_N=='8':# a Föld közepe: arany fény, minden lebeg
  for k,e in enumerate(FU):e.rotation_euler=(2.3+.3*k,.5-k,.4)
  lt((-.9,.25,.85),(.1,-.25,.1),46,(1,.48,.10),.25);lt((.9,-.5,.9),(0,-.2,.1),2.5,(1,.45,.12),.3);Lk.data.energy=.5;Lg.data.energy=.2;Lh.data.energy=.6;Lb.data.energy=.5;import random as rn;r=rn.Random(4)
  def leb(p,f,ro):e=E((0,0,0));e.parent=P;e.location=p;e.rotation_euler=ro;f(e);return e
  cer6=mat('ceruza',(.75,.42,.05),.4)[0];fa=mat('fa',(.62,.42,.22),.6)[0]
  leb((-.16,-.24,.42),lambda e:(cy((0,0,0),.0052,.13,cer6,e,(0,math.pi/2,0),v=6),cy((.072,0,0),.0036,.014,fa,e,(0,math.pi/2,0))),(.5,.5,.6))
  for i in range(26):
    z=r.uniform(.14,.62);q=(r.uniform(-.46,.50),r.uniform(-.55,.12),z);a=r.uniform(.006,.012);leb(q,(lambda e:(cy((0,0,0),a,a*.7,bras,e,v=6),cy((0,0,-a*1.3),a*.5,a*2,chr_,e))) if i%3 else (lambda e:tor((0,0,0),a*1.1,a*.35,chr_,e)),(r.uniform(0,6),r.uniform(0,6),0))
  leb((.20,-.30,.40),lambda e:(bx((0,0,0),(.17,.018,.006),chr_,e,bev=.002),tor((.095,0,0),.016,.006,chr_,e),tor((-.095,0,0),.013,.005,chr_,e)),(.7,-.3,.9))
  # a kristály egy szilánkja
  import bmesh;bm=bmesh.new();[bm.verts.new((.022*math.cos(a)*q,.022*math.sin(a)*q,z)) for z,q in((-.035,.7),(.03,1)) for a in[j*math.pi/3 for j in range(6)]];bm.verts.new((0,0,.075));bm.verts.new((0,0,-.06));bmesh.ops.convex_hull(bm,input=bm.verts);me=bpy.data.meshes.new('kr');bm.to_mesh(me);bm.free();km,kb=mat('krist',(.50,.07,.01),.06)[:2];kb.inputs['Transmission Weight'].default_value=.15;kb.inputs['Emission Color'].default_value=(1,.20,.02,1);kb.inputs['Emission Strength'].default_value=.10;me.materials.append(km);o=bpy.data.objects.new('kr',me);s.collection.objects.link(o);o.parent=P;o.location=(.0,-.27,.43);o.rotation_euler=(.5,.7,.2)
  kep((.10,-.86,.92),(.02,-.22,.30),25,4)
os.makedirs(OUT+'atvez',exist_ok=True);s.cycles.samples=SP_;s.cycles.max_bounces=5;s.render.use_motion_blur=False;s.render.image_settings.file_format='PNG';s.render.filepath=OUT+'atvez/'+K_N+'.png';bpy.ops.render.render(write_still=True)
