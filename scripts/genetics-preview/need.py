from playwright.sync_api import sync_playwright
import re,os,json
R=os.environ.get('PREVIEW_DIR','/tmp/genetics-preview'); B='http://localhost:%s/'%os.environ.get('PORT','8123')
from glob import glob
pages=[p[len(R)+1:] for p in glob(R+'/genetics/**/*.html',recursive=True) if '/genetics/data/' not in p]
need=set(pages); bad=set()
seen={}
crawl=[u for u in sorted(pages) if '/tools/' in u or seen.setdefault(os.path.dirname(u),[]).append(u) or os.path.dirname(u)=='genetics' or len(seen[os.path.dirname(u)])<4]
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page()
    def on(r):
        u=r.url
        if u.startswith(B):
            f=u[len(B):].split('?')[0].split('#')[0]
            if f=='' or f.endswith('/'): f+='index.html'
            (need if r.status<400 else bad).add(f)
    pg.on('response',on)
    for u in crawl+['genetics/practice.html?go=1&n=5','genetics/exams.html?go=1&kind=chapter&chapter=mendel-probability&len=20']:
        try: pg.goto(B+u,wait_until='load'); pg.wait_for_timeout(700)
        except Exception as e: print(u,str(e)[:80])
    b.close()
need|={f[len(R)+1:] for f in glob(R+'/genetics/assets/**/*',recursive=True) if os.path.isfile(f)}
need|={'assets/path-run.js','assets/drag-order.js','assets/invite.js','assets/icon.svg'}  # loaded late, on a click
need={f for f in need if os.path.isfile(R+'/'+f) and not f.startswith('genetics/data/')}
print(len(need),sum(os.path.getsize(R+'/'+f) for f in need)/1e6,'MB; missing',bad)
from collections import Counter
print(Counter('/'.join(f.split('/')[:2]) for f in need).most_common(20)); json.dump(sorted(need),open('/tmp/look/need.json','w'))
