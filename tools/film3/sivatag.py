# A telephely sivatagi völgyben: az udvar sík homokja észrevétlenül dűnékbe, majd sziklás dombokba megy át minden irányban, így sehol nem látszik a talajlap széle. epit(s) a telep.blend betöltése után
import bpy,math,numpy as np
from mathutils import Vector as V,noise
X0,X1,Y0,Y1=-96,118,-84,172# az udvar sík része (m)
def _n(x,y,o=0):return noise.noise(V((x,y,o)))
def mag(x,y):# a terep magassága az udvaron kívül (m)
  dx=max(X0-x,0,x-X1);dy=max(Y0-y,0,y-Y1);d=math.hypot(dx,dy)
  if d<=0:return 0
  a=math.degrees(math.atan2(y+40,x));nap=1-.72*math.exp(-((a-101)/15)**2)# a felkelő nap előtt alacsonyabb a láncolat
  k=min(1,d/70);k=k*k*(3-2*k);wx=x+22*_n(x*.011,y*.011,3);wy=y+22*_n(x*.011,y*.011,8)
  r=1-abs(_n(wx*.016+wy*.006,wy*.021,1))*2;du=(3.2*max(0,r)**1.6+2.2*_n(x*.03,y*.03,5)+1.2)*k# éles gerincű dűnék
  h=min(1,max(0,(d-85)/210));h=h*h*(3-2*h);b=.55+.75*_n(wx*.0052,wy*.0052,11)+.34*_n(wx*.013,wy*.013,12)+.16*_n(wx*.03,wy*.03,13);b=max(0,b);rg=(1-abs(_n(wx*.012,wy*.012,21)))**2
  hb=h*nap*(10+44*b*(.55+.55*rg));t=hb/7.5;f=t-math.floor(t);hb=hb*.72+.28*7.5*(math.floor(t)+min(1,f*2.6)) if hb>14 else hb# lépcsős, réteges sziklaoldal
  return du+hb+h*nap*2.0*_n(x*.09,y*.09,31)
_C=None
def halo():
  global _C
  if _C is None:
    R=[];r=70.
    while r<1500:R.append(r);r+=1.9+(r-70)*.018
    A=720;vs=[];cx,cy=10,40
    for r in R:
      for i in range(A):a=i/A*math.tau;x=cx+r*math.cos(a);y=cy+r*math.sin(a);z=mag(x,y);vs.append((x,y,z if z>0 else -.9))
    n=len(R);fs=[(j*A+i,j*A+(i+1)%A,(j+1)*A+(i+1)%A,(j+1)*A+i) for j in range(n-1) for i in range(A)];_C=(vs,fs)
  return _C
def anyag(m):# az udvar homokja: melegebb, világosabb; a dombokon meredek helyen rétegzett szikla; a távolság párába vész
  t=m.node_tree;N=t.nodes.new;L=t.links.new;b=next(x for x in t.nodes if x.type=='BSDF_PRINCIPLED');o=next(x for x in t.nodes if x.type=='OUTPUT_MATERIAL');i=b.inputs['Base Color'];src=i.links[0].from_socket
  def mix(f,a,c,k='MIX'):
    x=N('ShaderNodeMix');x.data_type='RGBA';x.blend_type=k
    for s_,v in((0,f),(6,a),(7,c)):
      if isinstance(v,(int,float)):x.inputs[s_].default_value=v
      elif isinstance(v,tuple):x.inputs[s_].default_value=(*v,1)
      else:L(v,x.inputs[s_])
    return x.outputs[2]
  def mp(v,a,b_,c=0,d=1):x=N('ShaderNodeMapRange');L(v,x.inputs[0]);x.inputs[1].default_value=a;x.inputs[2].default_value=b_;x.inputs[3].default_value=c;x.inputs[4].default_value=d;return x.outputs[0]
  g=N('ShaderNodeNewGeometry');P=N('ShaderNodeSeparateXYZ');L(g.outputs['Position'],P.inputs[0]);NZ=N('ShaderNodeSeparateXYZ');L(g.outputs['Normal'],NZ.inputs[0])
  h=mix(.55,src,(.60,.385,.20));h=mix(1,h,(1.12,1.02,.92),'MULTIPLY')
  w=N('ShaderNodeTexNoise');w.inputs['Scale'].default_value=.05;w.inputs['Detail'].default_value=6;L(g.outputs['Position'],w.inputs['Vector']);z=N('ShaderNodeMath');z.operation='MULTIPLY_ADD';L(w.outputs[0],z.inputs[0]);z.inputs[1].default_value=7;L(P.outputs[2],z.inputs[2]);c=N('ShaderNodeCombineXYZ');L(z.outputs[0],c.inputs[2]);q=N('ShaderNodeTexNoise');q.inputs['Scale'].default_value=.55;q.inputs['Detail'].default_value=5;L(c.outputs[0],q.inputs['Vector'])
  r=N('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.36;e[0].color=(.17,.075,.038,1);e[1].position=.66;e[1].color=(.50,.285,.145,1);e.new(.5).color=(.31,.145,.07,1);L(q.outputs[0],r.inputs[0])
  me=mp(NZ.outputs[2],.93,.80);ma=mp(P.outputs[2],7,13);k=N('ShaderNodeMath');k.operation='MULTIPLY';L(me,k.inputs[0]);L(ma,k.inputs[1]);L(mix(k.outputs[0],h,r.outputs[0]),i)
  # szélfútta hullámok a homokon, csak közelről
  wv=N('ShaderNodeTexWave');wv.inputs['Scale'].default_value=1.9;wv.inputs['Distortion'].default_value=5;wv.inputs['Detail'].default_value=3;wv.inputs['Detail Scale'].default_value=.8;wv.bands_direction='DIAGONAL';L(g.outputs['Position'],wv.inputs['Vector']);bu=N('ShaderNodeBump');bu.inputs['Distance'].default_value=.018;bu.inputs['Strength'].default_value=.45;L(wv.outputs[1],bu.inputs['Height'])
  if b.inputs['Normal'].links:L(b.inputs['Normal'].links[0].from_socket,bu.inputs['Normal'])
  L(bu.outputs[0],b.inputs['Normal'])
  # levegőtávlat: az ég aljának színe felé halványul
  cd=N('ShaderNodeCameraData');f=mp(cd.outputs['View Distance'],90,900,0,.80);d=N('ShaderNodeVectorMath');d.operation='DOT_PRODUCT';L(g.outputs['Incoming'],d.inputs[0]);d.inputs[1].default_value=(.77,-.64,0);col=mix(mp(d.outputs['Value'],-.1,1),(.42,.31,.27),(.95,.50,.24));em=N('ShaderNodeEmission');L(col,em.inputs[0]);em.inputs[1].default_value=.85;x=N('ShaderNodeMixShader');L(f,x.inputs[0]);L(b.outputs[0],x.inputs[1]);L(em.outputs[0],x.inputs[2]);L(x.outputs[0],o.inputs[0])
def epit(s):
  m=bpy.data.materials['sand'];anyag(m);vs,fs=halo();me=bpy.data.meshes.new('sivatag');me.from_pydata(vs,[],fs);me.shade_smooth();me.materials.append(m);o=bpy.data.objects.new('sivatag',me);s.collection.objects.link(o);o.visible_shadow=False# az alacsony nap fényét a dombok nem fogják el
  h=next(q for q in s.objects if q.name.startswith('homok'))
  for v in h.data.vertices:# az udvar lapjának széle a dűnék alá bukik
    x,y=v.co.x,v.co.y;e=min(150-abs(x),y+71,192-y);k=min(1,max(0,e/26));g=mag(x,y);v.co.z=v.co.z*k+g-(1-k)**2*1.4-(.25 if g>.05 else 0)
  for q in [q for q in s.objects if q.name.startswith('sin_')]:
    for dx in(-144.5,144.5):c=q.copy();c.location.x+=dx;s.collection.objects.link(c)
  for n,c in(('fu0',(.30,.235,.10)),('fu2',(.34,.25,.11))):pass
