import bpy,json,math
from pathlib import Path
bpy.ops.wm.read_factory_settings(use_empty=True)
paths=json.loads(__import__('subprocess').check_output(['node','-e', '''console.log(JSON.stringify(require('./scenario-model').simulate('toronto',require('./scenario-data'),2197).paths))''']))
verts=[];faces=[]
for i in range(68):
 for j in range(81):
  spread=j*1.5-70
  density=sum(math.exp(-.5*((p[i]-spread)/6)**2) for p in paths)/128
  verts.append(((j-40)/40,(33.5-i)/33.5,density))
  k=len(verts)-1
  if i*j: faces.append((k-82,k-1,k,k-81))
m=bpy.data.meshes.new('Toronto KDE')
m.from_pydata(verts,[],faces);m.update()
o=bpy.data.objects.new('AETHER',m);bpy.context.collection.objects.link(o)
s=o.modifiers.new('Smooth','SMOOTH');s.factor=.85;s.iterations=5;s.use_x=s.use_y=False
bpy.context.view_layer.update()
out=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
Path('mesh.js').write_text('const terrain='+json.dumps([[round(x,5) for x in v.co] for v in out.vertices])+';')
bpy.ops.wm.save_as_mainfile(filepath=str(Path('blender/aether.blend').resolve()),compress=True)
