import bpy,sys,math,os
from mathutils import Vector
src,out,act,frame,H=sys.argv[1],sys.argv[2],sys.argv[3],float(sys.argv[4]),int(sys.argv[5])
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=src)
names=[a.name for a in bpy.data.actions]
if act=='?': print(src,names); sys.exit()
if act!='-':
    a=[x for x in bpy.data.actions if x.name.split('|')[-1].lower().startswith(act.lower())][0]
    for o in bpy.data.objects:
        if o.type=='ARMATURE':
            o.animation_data_create()
            for t in list(o.animation_data.nla_tracks): o.animation_data.nla_tracks.remove(t)
            o.animation_data.action=a
            try: o.animation_data.action_slot=a.slots[0]
            except Exception as e: pass
    r=a.frame_range; N=int(os.environ.get('N',0)); FR=[int(round(r[0]+(r[1]-r[0])*k/N)) for k in range(N)] if N else [int(r[0]+(r[1]-r[0])*frame)]
else: FR=[1]
sc=bpy.context.scene; P=[]
for q in FR:
  sc.frame_set(q); dg=bpy.context.evaluated_depsgraph_get()
  for o in bpy.data.objects:
    if o.type=='MESH' and not o.hide_render:
        e=o.evaluated_get(dg); m=e.to_mesh(); P+=[e.matrix_world@v.co for v in m.vertices]
for m in bpy.data.materials:
    if m.node_tree:
        for n in m.node_tree.nodes:
            if n.type=='BSDF_PRINCIPLED': n.inputs['Roughness'].default_value=.75; n.inputs['Metallic'].default_value=0
lo=Vector([min(p[i] for p in P) for i in range(3)]); hi=Vector([max(p[i] for p in P) for i in range(3)]); s=hi-lo
c=bpy.data.cameras.new('c'); c.type='ORTHO'; C=bpy.data.objects.new('c',c); sc.collection.objects.link(C); sc.camera=C
yaw=math.radians(float(os.environ.get('YAW',12))); el=math.radians(9); side=float(os.environ.get('SIDE',1)); ax='y' if s.y>=s.x else 'x'
mid=(lo+hi)/2; d=Vector((math.cos(yaw),math.sin(yaw),0)) if ax=='y' else Vector((math.sin(yaw),-math.cos(yaw),0)); d*=side; d=Vector((d.x*math.cos(el),d.y*math.cos(el),math.sin(el)))
C.location=mid+d*20*max(s); C.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler(); c.clip_end=1e5
R=C.rotation_euler.to_matrix(); u,v=R@Vector((1,0,0)),R@Vector((0,1,0)); U=[(p-mid).dot(u) for p in P]; V=[(p-mid).dot(v) for p in P]
w,h=(max(U)-min(U))*1.03,(max(V)-min(V))*1.03; C.location+=u*((max(U)+min(U))/2)+v*((max(V)+min(V))/2); c.ortho_scale=max(w,h)
sc.render.resolution_y=H; sc.render.resolution_x=max(4,int(H*w/h)); sc.render.film_transparent=True
for (rx,ry,e,an,col) in ((50,0,3.2,20,(1,.95,.86)),(60,0,1.1,60,(.8,.9,1))):
    l=bpy.data.lights.new('s','SUN'); l.energy=e; l.angle=math.radians(an); l.color=col; L=bpy.data.objects.new('s',l); sc.collection.objects.link(L); q=(d+Vector((0,0,1.4))+(u*(-.8 if e>2 else 1.2))).normalized(); L.rotation_euler=(q).to_track_quat('Z','Y').to_euler()
W=bpy.data.worlds.new('w'); sc.world=W; W.use_nodes=True; W.node_tree.nodes['Background'].inputs[0].default_value=(.75,.82,.9,1); W.node_tree.nodes['Background'].inputs[1].default_value=.75
sc.render.engine='CYCLES'; sc.cycles.samples=24; sc.cycles.use_denoising=False; sc.view_settings.view_transform='Standard'
try: sc.cycles.use_denoising=True; sc.cycles.denoiser='OPENIMAGEDENOISE'
except Exception: pass
sc.render.image_settings.file_format='PNG'; 
from PIL import Image
ims=[]
for k,q in enumerate(FR): sc.frame_set(q); sc.render.filepath=os.path.abspath('/tmp/an_%s_%d.png'%(os.path.basename(out),k)); bpy.ops.render.render(write_still=True); ims.append(Image.open(sc.render.filepath))
S=Image.new('RGBA',(sum(i.width for i in ims),H)); x=0
for i in ims: S.paste(i,(x,0)); x+=i.width
S.save(out,quality=84,method=6); print('SIZE',out,ims[0].size)

