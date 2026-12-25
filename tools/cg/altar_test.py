"""地下の祭壇の CG 見本（Blender の Cycles で描く）。pip の bpy が必要。\n使い方: python3 tools/cg/altar_test.py サンプル数 横 縦 出力.png （例：48 1280 720 out.png）"""
import bpy,math,random,time,sys
from mathutils import Vector as V
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
bpy.ops.import_scene.gltf(filepath=__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/../../assets/models/monsters/R5-memory.glb')
root=[o for o in S.objects if o.parent is None][0];root.location.z=.62
for m in bpy.data.materials:
  if not m.node_tree:continue
  nt=m.node_tree;b=next((n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'),None)
  if not b:continue
  a=nt.nodes.new('ShaderNodeVertexColor');nm=[o.data.color_attributes[0].name for o in S.objects if o.type=='MESH' and m.name in o.data.materials and o.data.color_attributes];a.layer_name=nm[0] if nm else '';nt.links.new(a.outputs[0],b.inputs['Base Color'])
  n=m.name
  if n in('Ice',):b.inputs['Transmission Weight'].default_value=.45;b.inputs['Roughness'].default_value=.08;b.inputs['Emission Strength'].default_value=.6
  if n=='Shell':
    for l in list(b.inputs['Alpha'].links):nt.links.remove(l)
    b.inputs['Alpha'].default_value=.28
  if n in('Skin','Silk','Hair'):b.inputs['Subsurface Weight'].default_value=.18;b.inputs['Subsurface Radius'].default_value=(.05,.06,.09);b.inputs['Subsurface Scale'].default_value=.5
  if n.startswith('Ember'):b.inputs['Emission Strength'].default_value={'Ember':2.2,'EmberMid':4,'EmberCore':7}[n]
  if n=='Glow':b.inputs['Emission Strength'].default_value=3
  if n=='Eye':
    b.inputs['Emission Strength'].default_value=.55;nt.links.new(a.outputs[0],b.inputs['Emission Color'])
def mat(n,c,r,tr=0,em=None,es=0,bump=0,sc=4,ior=1.31):
  m=bpy.data.materials.new(n);m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Transmission Weight'].default_value=tr;b.inputs['IOR'].default_value=ior
  if em:b.inputs['Emission Color'].default_value=(*em,1);b.inputs['Emission Strength'].default_value=es
  if bump:
    t=nt.nodes.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=sc;t.inputs['Detail'].default_value=6;u=nt.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=bump;nt.links.new(t.outputs[0],u.inputs['Height']);nt.links.new(u.outputs[0],b.inputs['Normal'])
  return m
rock=mat('rock',(.035,.05,.09),.55,bump=.8,sc=3);ice=mat('ice',(.35,.62,.95),.10,.65,bump=.25,sc=3);water=mat('water',(.006,.018,.04),.05,bump=.06,sc=5);stone=mat('stone',(.10,.14,.22),.42,bump=.35,sc=9);rune=mat('rune',(.1,.6,1),.4,em=(.12,.55,1),es=9)
def add(op,m,smooth=False,**k):op(**k);o=bpy.context.object;o.data.materials.append(m);[setattr(p,'use_smooth',smooth) for p in o.data.polygons];return o
C=bpy.ops.mesh
add(C.primitive_plane_add,water,size=60,location=(0,0,-.02))
for r,h,z in((2.5,.18,.09),(1.95,.18,.27),(1.45,.18,.45)):
  o=add(C.primitive_cylinder_add,stone,vertices=72,radius=r,depth=h,location=(0,0,z));q=o.modifiers.new('b','BEVEL');q.width=.025;q.segments=3
  add(C.primitive_torus_add,rune,major_radius=r-.12,minor_radius=.008,major_segments=96,minor_segments=6,location=(0,0,z+.09))
random.seed(4)
def shard(x,y,z,L,w,t,az,up=1):
  o=add(C.primitive_cone_add,ice,vertices=6,radius1=w,radius2=w*.12,depth=L);o.rotation_euler=(t*math.cos(az)+(0 if up>0 else math.pi),t*math.sin(az),random.random()*3);o.location=(x,y,z+up*L*.42);return o
for i in range(46):
  a=random.uniform(.12,math.pi-.12);r=random.uniform(3.6,8.5);x,y=math.cos(a)*r,math.sin(a)*r
  for k in range(3):shard(x+random.uniform(-.4,.4),y+random.uniform(-.4,.4),-.1,random.uniform(.8,3.6)*(1 if k==0 else .5),random.uniform(.16,.42),random.uniform(.05,.35),random.uniform(0,6.3))
for i in range(60):shard(random.uniform(-7,7),random.uniform(1.0,9),6.4,random.uniform(.8,3.0),random.uniform(.10,.34),.05,0,-1)
o=add(C.primitive_ico_sphere_add,rock,True,subdivisions=5,radius=11,location=(0,2,2));
for v in o.data.vertices:v.co*=1+.10*math.sin(v.co.x*1.3+v.co.z)*math.cos(v.co.y*1.1)
o.scale.z=.55
sn=mat('sn',(1,1,1),.5,em=(.6,.85,1),es=5)
for i in range(110):add(C.primitive_ico_sphere_add,sn,subdivisions=1,radius=random.uniform(.004,.013),location=(random.uniform(-2.8,2.8),random.uniform(-3,3),random.uniform(.2,3.6)))
def light(t,loc,e,c,sz,to=None):
  l=bpy.data.lights.new('l',t);l.energy=e;l.color=c
  if t=='AREA':l.size=sz
  elif t!='SUN':l.shadow_soft_size=sz
  if t=='SPOT':l.spot_size=.62;l.spot_blend=.8
  o=bpy.data.objects.new('l',l);S.collection.objects.link(o);o.location=loc
  if to:o.rotation_euler=(V(to)-V(loc)).to_track_quat('-Z','Y').to_euler()
light('SPOT',(-.6,.6,6.0),1500,(.55,.78,1),.3,(0,0,1));light('AREA',(-3.5,-3.2,2.8),75,(.55,.7,1),2.0,(0,0,1.5));light('AREA',(2.6,3.6,2.8),240,(.35,.6,1),1.5,(0,0,1.6));light('POINT',(0,-.52,1.52),11,(1,.46,.13),.06);light('POINT',(-4,5,1),180,(.1,.4,1),.5);light('POINT',(4.5,6,1.5),160,(.35,.3,1),.5)
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.01,.025,.06,1);w.node_tree.nodes['Background'].inputs[1].default_value=.8
cd=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cd);S.collection.objects.link(co);S.camera=co;co.location=(1.75,-5.6,1.15);t=V((.05,0,1.52));co.rotation_euler=(t-co.location).to_track_quat('-Z','Y').to_euler();cd.lens=52;cd.dof.use_dof=True;cd.dof.focus_distance=(t-co.location).length-.2;cd.dof.aperture_fstop=1.6
S.render.engine='CYCLES';c=S.cycles;c.device='CPU';c.samples=int(sys.argv[1]);c.use_adaptive_sampling=True;c.adaptive_threshold=.04;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.max_bounces=6;c.transmission_bounces=5;c.caustics_reflective=c.caustics_refractive=False;c.sample_clamp_indirect=4
S.render.resolution_x,S.render.resolution_y=int(sys.argv[2]),int(sys.argv[3]);S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=.35;S.render.filepath=sys.argv[4];S.render.image_settings.file_format='PNG'
t=time.time();bpy.ops.render.render(write_still=True);print('秒',round(time.time()-t,1))
