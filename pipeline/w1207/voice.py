import sys,json,base64,requests,re,subprocess,time
slug=sys.argv[1]; D=f'/home/claude/w1207/{slug}'
text=open(D+'/vo.txt').read().strip()
K=open('/root/.lpkey/k').read().strip()
body={'text':text,'model_id':'eleven_v4','voice_settings':{'stability':0.5,'similarity_boost':0.75}}
for i in range(3):
    r=requests.post('https://api.elevenlabs.io/v1/text-to-speech/5gaEGrWSk4v20HMfIhgC/with-timestamps?output_format=mp3_44100_192',headers={'xi-api-key':K},json=body,timeout=300)
    if r.status_code==200: break
    print('http',r.status_code,r.text[:200]); time.sleep(30)
else: sys.exit(1)
j=r.json(); open(D+'/out/voice.mp3','wb').write(base64.b64decode(j['audio_base64']))
al=j.get('alignment') or j.get('normalized_alignment')
ch,st,en=al['characters'],al['character_start_times_seconds'],al['character_end_times_seconds']
words=[];cur='';t0=None;t1=None;inb=False
for c,a,b in zip(ch,st,en):
    if c=='[': inb=True
    if inb:
        if c==']': inb=False
        continue
    if c.isspace():
        if cur: words.append({'w':cur,'t0':round(t0,3),'t1':round(t1,3)})
        cur='';t0=None
    else:
        if t0 is None: t0=a
        cur+=c;t1=b
if cur: words.append({'w':cur,'t0':round(t0,3),'t1':round(t1,3)})
words=[w for w in words if re.search(r'\w',w['w'])]
json.dump(words,open(D+'/out/words.json','w'))
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',D+'/out/voice.mp3','-ar','44100','-ac','1',D+'/out/voice.wav'],check=True)
print(slug,len(words),'words, first',words[0],'last end',words[-1]['t1'])
