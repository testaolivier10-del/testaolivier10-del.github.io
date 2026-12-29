import json,urllib.request
K=open('/root/.lpkey/k').read().strip()
s=lambda n,p,ms,neg=[]:{"section_name":n,"positive_local_styles":p,"negative_local_styles":neg,"duration_ms":ms,"lines":[]}
NEG=["vocals","lyrics","drums","EDM","trap beat","lo-fi"]
P={'gecko':{"positive_global_styles":["felt piano","light plucked strings","curious nature documentary score","playful but calm","instrumental","high quality mix"],"negative_global_styles":NEG,"sections":[
 s("question",["curious plucked strings","light piano figure","starts right away"],13600),
 s("close up",["quiet wonder","soft sustained strings under the piano"],13000),
 s("test",["gently building","playful plucked strings"],10400),
 s("held breath",["one held soft string note","suspense","very sparse piano"],5000),
 s("slide",["small falling piano figure","warm, amused resolution"],4000),
 s("tail",["soft sustained final chord"],6000)]},
'frog':{"positive_global_styles":["sparse felt piano","soft strings","cold winter atmosphere","nature documentary score","instrumental","high quality mix"],"negative_global_styles":NEG,"sections":[
 s("freezing",["cold minor key","sparse piano notes","starts right away"],11000),
 s("heart stops",["almost silent","one very quiet held string note"],4000),
 s("how it survives",["minor key","slow thoughtful piano","quiet strings"],14000),
 s("thaw",["slowly warmer","strings rising softly","hopeful"],14000),
 s("heart restarts",["opens to a gentle major key","warm full strings and piano"],5000),
 s("tail",["soft sustained major chord"],6000)]}}
for v,p in P.items():
    r=urllib.request.Request('https://api.elevenlabs.io/v1/music?output_format=mp3_44100_192',data=json.dumps({'composition_plan':p,'model_id':'music_v1'}).encode(),headers={'xi-api-key':K,'Content-Type':'application/json'})
    try: d=urllib.request.urlopen(r,timeout=280).read(); open(f'{v}/out/music_c.mp3','wb').write(d); print(v,len(d),flush=True)
    except urllib.error.HTTPError as e: print(v,e.code,e.read()[:400],flush=True)
