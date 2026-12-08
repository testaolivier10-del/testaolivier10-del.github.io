"""Queue one finished w1207 Short as pending on the media branch: copy video and thumbnail, append the queue item,
commit, push, record the review fingerprint, push again. usage: python3 queue_one.py <slug> <related_video or none>"""
import json, sys, os, shutil, subprocess, datetime
slug, rel = sys.argv[1], sys.argv[2]
D = f'/home/claude/w1207/{slug}'; M = '/tmp/m'
cap = json.load(open(f'{D}/caption.json'))
cid = cap['id']
os.makedirs(f'{M}/videos', exist_ok=True); os.makedirs(f'{M}/thumbs', exist_ok=True)
shutil.copy(f'{D}/out/final.mp4', f'{M}/videos/{cid}.mp4'); shutil.copy(f'{D}/thumb.png', f'{M}/thumbs/{cid}.png')


def g(*a, check=True):
    r = subprocess.run(['git', '-C', M] + list(a), capture_output=True, text=True)
    if check and r.returncode: print(r.stdout, r.stderr); raise SystemExit(1)
    return r.stdout.strip()


g('pull', '-q', '--rebase', 'origin', 'media', check=False)
q = json.load(open(f'{M}/queue.json'))
if not any(i['id'] == cid for i in q['items']):
    q['items'].append({
        'id': cid, 'status': 'pending', 'added_on': datetime.date.today().isoformat() if False else '2026-12-07', 'approved_on': None, 'date': None,
        'tiktok_caption': cap['tiktok_caption'], 'yt_title': cap['yt_title'], 'yt_description': cap['yt_description'],
        'badge': cap['badge'], 'hook': cap['hook'], 'search_phrase': cap['search_phrase'], 'yt_no_hashtags': True,
        'buffer': None, 'yt_buffer': None, 'youtube_id': None, 'shorts_thumb': False, 'thumb_v2': True,
        'cta': cap.get('cta', 'none'), 'related_video': None if rel == 'none' else rel, 'related_set': False, 'batch': 'w1207',
        'story_type': cap.get('story_type'), 'hook_type': cap.get('hook_type')})
    json.dump(q, open(f'{M}/queue.json', 'w'), indent=1, ensure_ascii=False); open(f'{M}/queue.json', 'a').write('\n')
c = ['-c', 'user.name=LevlPrep automation', '-c', 'user.email=noreply@levlprep.com']
g('add', '--sparse', f'videos/{cid}.mp4', f'thumbs/{cid}.png', 'queue.json')
g(*c, 'commit', '-q', '-m', f'Add {cid} for review (batch w1207)\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_011LrYU7GonsV6pmGoahBRZK')


def push():
    r = subprocess.run(['git', '-C', M, 'push', '-q', 'origin', 'media'], capture_output=True, text=True)
    if r.returncode:
        g('pull', '-q', '--rebase', 'origin', 'media'); r = subprocess.run(['git', '-C', M, 'push', '-q', 'origin', 'media'], capture_output=True, text=True)
    if r.returncode: print('PUSH REFUSED', r.stderr[-400:]); raise SystemExit(3)


push()
r = subprocess.run(['python3', f'{M}/pipeline/approval.py', 'review', 'queue.json', cid], cwd=M, capture_output=True, text=True); print(r.stdout[-400:], r.stderr[-300:])
g('add', 'queue.json'); g(*c, 'commit', '-q', '-m', f'Review fingerprint {cid}\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>', check=False)
push()
remote = subprocess.run(['git', '-C', M, 'ls-remote', 'origin', 'media'], capture_output=True, text=True).stdout.split()[0]
print('remote', remote, 'head', g('rev-parse', 'HEAD'), 'size', g('ls-tree', '-l', 'HEAD', f'videos/{cid}.mp4'))
