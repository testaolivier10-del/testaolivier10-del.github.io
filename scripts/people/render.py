import bpy, numpy as np, math, sys, os, json
import human as h
def tex(p,cs='sRGB'):
    im=bpy.data.images.load(p,check_existing=True)
    im.colorspace_settings.name=cs; return im
def mat(name,img=None,color=(1,1,1,1),alpha=False,rough=.5,sss=0,spec=.4,normal=None,tint=None,nstr=1,hair=False):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED')
    b.inputs['Roughness'].default_value=rough; b.inputs['Specular IOR Level'].default_value=spec; b.inputs['Base Color'].default_value=color
    if sss: b.inputs['Subsurface Weight'].default_value=sss; b.inputs['Subsurface Radius'].default_value=(1,.35,.2); b.inputs['Subsurface Scale'].default_value=.09
    if img:
        t=nt.nodes.new('ShaderNodeTexImage'); t.image=tex(img); out=t.outputs['Color']
        if tint:
            mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type=tint[0]; mx.inputs[0].default_value=tint[2] if len(tint)>2 else 1; mx.inputs[6].default_value=(1,1,1,1); nt.links.new(out,mx.inputs[6]); mx.inputs[7].default_value=(*tint[1],1); out=mx.outputs[2]
        nt.links.new(out,b.inputs['Base Color'])
        if alpha: nt.links.new(t.outputs['Alpha'],b.inputs['Alpha'])
    if normal:
        t=nt.nodes.new('ShaderNodeTexImage'); t.image=tex(normal,'Non-Color'); n=nt.nodes.new('ShaderNodeNormalMap'); n.inputs[0].default_value=nstr; nt.links.new(t.outputs['Color'],n.inputs['Color']); nt.links.new(n.outputs[0],b.inputs['Normal'])
    return m
def mesh(name,V,T,F,m,sub=1):
    # y up, facing +z  ->  Blender z up, facing -y
    used=sorted({i for f in F for i,_ in f}); mp={i:k for k,i in enumerate(used)}
    P=[(V[i][0],-V[i][2],V[i][1]) for i in used]
    me=bpy.data.meshes.new(name); me.from_pydata(P,[],[[mp[i] for i,_ in f] for f in F]); 
    uv=me.uv_layers.new(name='uv'); k=0
    co=np.zeros(len(uv.data)*2)
    for f in F:
        for _,t in f: co[2*k:2*k+2]=T[t] if t>=0 else (0,0); k+=1
    uv.data.foreach_set('uv',co)
    me.shade_smooth(); o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o); me.materials.append(m)
    if sub: s=o.modifiers.new('s','SUBSURF'); s.levels=sub; s.render_levels=sub
    return o
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.render.engine='CYCLES'; c=sc.cycles; c.device='CPU'; c.samples=int(os.environ.get('SPP','48')); c.use_denoising=True; c.max_bounces=5; c.transparent_max_bounces=24
    sc.render.film_transparent=True; sc.view_settings.view_transform='Standard'; sc.view_settings.look='None'
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.80,.88,1,1); w.node_tree.nodes['Background'].inputs[1].default_value=.42
    return sc
def area(loc,to,size,power,color=(1,1,1)):
    from mathutils import Vector
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.size=size; l.color=color; o=bpy.data.objects.new('a',l); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); bpy.context.collection.objects.link(o)
def lights():
    area((-9,-15,14),(0,0,1),9,2600,(1,.95,.88)); area((12,-12,4),(0,0,0),12,700,(.86,.92,1)); area((8,9,12),(0,0,2),7,1300,(1,1,1)); area((0,-16,-12),(0,0,-5),9,800,(1,.97,.94)); area((-10,8,4),(0,0,0),6,700,(.9,.95,1))
def shoot(sc,out,cx,cy,hgt,W,H,scale=1):
    """an orthographic picture: cx, cy the middle in model units, hgt the units that H px show"""
    cd=bpy.data.cameras.new('c'); cd.type='ORTHO'; cd.ortho_scale=hgt*max(W,H)/H; o=bpy.data.objects.new('c',cd); o.location=(cx,-60,cy); o.rotation_euler=(math.pi/2,0,0); cd.clip_end=200
    bpy.context.collection.objects.link(o); sc.camera=o; sc.render.resolution_x=round(W*scale); sc.render.resolution_y=round(H*scale); sc.render.resolution_percentage=100; sc.render.filepath=out; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; bpy.ops.render.render(write_still=True)
def person(o,pose,ex=None,warp=None):
    """adds the person to the scene; returns the posed body"""
    V0=h.shape(o['shape']); J=h.joints(V0); V=h.express(V0,ex) if ex else V0
    parts=[]
    def fit(folder,name): return h.proxy(folder,name,V)
    class EX(list):
        def append(self,t): list.append(self,(*t,h.REF))
    S=h.SIM; W=h.WEB+'proxies/'
    dele=set(); extra=EX()
    for c in o.get('clothes',[]):
        nm=c['name']; P,T,F,d=fit(S+'clothes/'+nm,nm); dele|=set() if c.get('uv') else d
        n=S+f'clothes/{nm}/{nm}_normal.png'
        extra.append((nm,P,T,[f for f in F if c['uv'](np.mean([T[t] for _,t in f],0))] if c.get('uv') else F,mat(nm,c.get('tex') or W+f'clothes/{nm}.webp',alpha=True,rough=.85,spec=.15,normal=n if os.path.exists(n) else None,tint=c.get('tint'))))
    if o.get('hair'):
        nm=o['hair']; P,T,F,_=fit(S+'hair/'+nm,nm); extra.append(('hair',P,T,F,mat('hair',W+f'hair/{nm}.webp',alpha=True,rough=.55,spec=.25,tint=o.get('hairtint'))))
    for k,nm in (('eyebrows',o.get('brow','eyebrow001')),('eyelashes','eyelashes01')):
        if k=='eyelashes' and o.get('lash') is False: continue
        P,T,F,_=fit(S+k+'/'+nm,nm); extra.append((k,P,T,F,mat(k,W+f'{k}/{nm}.webp',alpha=True,rough=.8,spec=.1,tint=o.get('browtint') if k=='eyebrows' else None)))
    P,T,F,_=fit(S+'eyes/high_poly_eye','high_poly_eyes'); extra.append(('eyes',P,T,F,mat('eyes',h.WEB+f'textures/eye_{o.get("eye","brown")}.png',alpha=True,rough=.08,spec=.6)))
    P,T,F,_=fit(S+'teeth/teeth_base','teeth_base'); extra.append(('teeth',P,T,F,mat('teeth',W+'teeth/teeth_base.webp',alpha=True,rough=.3,tint=('SCREEN',(.45,.42,.36),1))))
    # everything follows the skeleton: a fitted mesh takes the pose of the body point each of its points hangs on
    PV,_=h.skin(V,pose,J); A=h.LAST; T_=o.get('turn'); c=PV[:13380].mean(0)
    trn=(lambda v:(v-c)@T_.T+c) if T_ is not None else (lambda v:v)
    PV=trn(PV); out=[]
    for e in extra:
        ix,w=e[-1]; w=w/np.maximum(w.sum(1,keepdims=True),1e-6); M=np.einsum('nk,nkij->nij',w,A[ix]); p=np.einsum('nij,nj->ni',M,np.c_[e[1],np.ones(len(e[1]))])[:,:3]
        out.append((e[0],trn(p),*e[2:-1]))
    V=PV
    if warp: V=warp(V); out=[(a,warp(p),*r) for a,p,*r in out]
    keep=[f for f,g in zip(h.BF,h.BG) if g=='body' and not all(i in dele for i,_ in f)]
    mesh('body',V,h.BT,keep,mat('skin',o['skin'],rough=.52,sss=.18,spec=.3,tint=o.get('skintint')),1)
    for nm,p,T,F,m in out: mesh(nm,p,T,F,m,0 if nm in('eyebrows','eyelashes') else 1)
    return V,keep,out
def _w(pre):
    w=np.zeros(len(h.BV))
    for b,ws in h.WT.items():
        if b.startswith(pre):
            for i,x in ws: w[i]+=x
    return w
WARM=_w(('upperarm','lowerarm','wrist','finger','metacarpal','shoulder')); ARM=set(np.where(_w(('upperarm','lowerarm','wrist','finger','metacarpal'))>.4)[0])
def garment(V,keep,color,cuts,name,rough=.9,arms=None,skip=()):
    """cloth cut from the model's own tights: keep(face centre) says which faces, cuts are clean straight edges (point, normal) in model axes"""
    import bmesh
    F=[f for f,g in zip(h.BF,h.BG) if g=='helper-tights' and not all(i in skip for i,_ in f) and (not any(i in ARM for i,_ in f) or (arms is not None and V[[i for i,_ in f]].mean(0)[1]>arms)) and keep(V[[i for i,_ in f]].mean(0))]
    o=mesh(name,V,h.BT,F,mat(name,color=(*color,1),rough=rough,spec=.12),0)
    nt=o.data.materials[0].node_tree; b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'); b.inputs['Sheen Weight'].default_value=.25
    nz=nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=1.6; bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.35; bp.inputs['Distance'].default_value=.12; nt.links.new(nz.outputs['Fac'],bp.inputs['Height']); nt.links.new(bp.outputs[0],b.inputs['Normal'])
    bm=bmesh.new(); bm.from_mesh(o.data)
    for p,n in cuts:
        bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(p[0],-p[2],p[1]),plane_no=(n[0],-n[2],n[1]),clear_outer=True)
    for e in [e for e in bm.edges if e.is_boundary]: e.smooth=True
    bm.to_mesh(o.data); bm.free(); o.data.shade_smooth()
    s=o.modifiers.new('t','SOLIDIFY'); s.thickness=.05; s.offset=1
    s=o.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=2
    return o
