"""Course home, round 4 (owner 2026-12-08: start over, keep the current home layout, clean it up, and follow the plan
he approved: setup questions, a research based plan, completion per stop, pace with an on pace marker, a score on
each stop). Built on the real page: the rendered home markup with the same classes (path.css, hub.css), a small
copy of path.js's drawing code with the new stop data, and CSS for what is new.
Sample: AP Biology, on my own for the exam (May 3), 3 to 4 hours a week, path made Nov 24, from the beginning.
Done: 1.1 to 1.5 with practice, 4 skills, 2 mixed reviews. Up next: 1.6 lesson. Pace: 61 topics evenly from Nov 24
to Apr 5 gives 6 done by Dec 8 (mk37.py asserts it), 5 are done, so 1 topic behind and "on pace" is the end of 1.6.
This week: 4 topics (3.3 a week rounded up), 1.6, 1.7, 2.1, 2.2."""
import json, re
ROOT = '/home/claude/testaolivier10-del.github.io/'
BIO = json.load(open(ROOT + 'assets/path/apbio.json'))
T = {t['n']: t['t'] for t in BIO['topics']}

L = lambda n, s=None: ['topic', f'{n} {T[n]}', 15, s]
P = lambda n, s=None: ['mix', f'Practice: {n}', 10, s]
S = lambda name, s=None: ['skill', name, 12, s]
U1 = [L('1.1', 88), P('1.1', 75), S('Mean, median, mode and range'), S('Independent and dependent variables', 92),
      L('1.2', 80), P('1.2', 63), ['review', 'Mixed review', 15, 75], L('1.3', 84), P('1.3', 50), S('Graph construction', 100),
      L('1.4', 70), P('1.4', 88), L('1.5', 75), P('1.5', 88), ['review', 'Mixed review', 15, 75], S('Controls and what they rule out'),
      L('1.6'), P('1.6'), L('1.7'), P('1.7'), ['review', 'Mixed review: Unit 1', 15, None], ['test', 'Unit 1 test', 25, None],
      ['frq', 'Free response: Unit 1', 20, None]]
U2 = [L('2.1'), P('2.1'), L('2.2'), P('2.2'), L('2.3'), P('2.3'), L('2.4'), P('2.4'), ['review', 'Mixed review', 15, None],
      L('2.5'), P('2.5'), L('2.6'), P('2.6'), L('2.7'), P('2.7'), L('2.8'), P('2.8'), ['review', 'Mixed review', 15, None],
      L('2.9'), P('2.9'), L('2.10'), P('2.10'), ['review', 'Mixed review: Unit 2', 15, None], ['test', 'Unit 2 test', 25, None],
      ['frq', 'Free response: Unit 2', 20, None]]
DONE = 16                      # stops done (all of U1 up to the Controls skill)
assert sum(1 for s in U1[:DONE] if s[3] is not None or s[0] == 'skill') == DONE
NOW = DONE                     # 1.6 lesson
PACE_AT = 17                   # "on pace" = 1.6 practice finished (6 topics)
WEEK_END = len(U1) + 4         # after Practice: 2.2  (topics 1.6, 1.7, 2.1, 2.2)
assert sum(1 for s in (U1 + U2)[NOW:WEEK_END] if s[0] == 'topic') == 4
WEEK_MIN = sum(s[2] for s in (U1 + U2)[NOW:WEEK_END])
assert WEEK_MIN == 160, WEEK_MIN          # 2 h 40 min

KIND = {'topic': 'Lesson', 'mix': 'Practice', 'skill': 'Skill', 'review': 'Mixed review', 'test': 'Unit test', 'frq': 'Free response'}
LEN = {'topic': 'lesson or notes', 'mix': '8 questions', 'skill': 'skill lesson', 'review': '12 questions', 'test': 'about 20 questions', 'frq': '1 question'}

STOPS_JS = json.dumps({'u': [U1, U2], 'done': DONE, 'now': NOW, 'pace': PACE_AT, 'wend': WEEK_END})

DRAW = r'''
(function(){
var D = %s;
var K = %s, LEN = %s;
var ICON = {check:'<svg viewBox="0 0 24 24" width="26" height="26"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
play:'<svg viewBox="0 0 24 24" width="30" height="30"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>',
review:'<svg viewBox="0 0 24 24" width="26" height="26"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 4v4.5h-4.5" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
bolt:'<svg viewBox="0 0 24 24" width="24" height="24"><path d="M13 2.5L4.5 14H11l-1 7.5L19.5 10H13z" fill="currentColor"/></svg>',
flag:'<svg viewBox="0 0 24 24" width="28" height="28"><path d="M6 21V4M6 4h11l-2.5 4L17 12H6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
pen:'<svg viewBox="0 0 24 24" width="26" height="26"><path d="M4 20l4-1 11-11-3-3L5 16zM14 6l3 3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'};
function tier(s){ return s >= 80 ? ['#2E8B57','Strong'] : s >= 55 ? ['#D99A0B','Okay'] : ['#D9534F','Needs work']; }
function face(s, st, gi){ if(st==='done') return ICON.check; if(st==='now') return ICON.play;
  if(s[0]==='topic') return '<span class="num">'+s[1].split(' ')[0]+'</span>'; if(s[0]==='skill') return '<span class="num">S</span>';
  return s[0]==='mix'?ICON.bolt:s[0]==='review'?ICON.review:s[0]==='frq'?ICON.pen:ICON.flag; }
function track(stops, base, W, more){
  var wide = W >= 560, gap = wide ? 104 : 96, top = 64, n = stops.length, H = top + (n - 1) * gap + 70, amp = Math.min(170, W * 0.26);
  var pts = stops.map(function(s, i){ var j = base + i; return wide ? [Math.round(W / 2 + amp * Math.sin(j * 0.78)), top + i * gap] : [Math.round(52 + 22 * Math.sin(j * 0.9)), top + i * gap]; });
  var d = function(a, b, tail){ var s = ''; for(var i = a; i <= b; i++){ var p = pts[i]; if(i === a) s += 'M' + p[0] + ' ' + p[1]; else { var q = pts[i - 1], m = (q[1] + p[1]) / 2; s += ' C' + q[0] + ' ' + m + ' ' + p[0] + ' ' + m + ' ' + p[0] + ' ' + p[1]; } } if(tail) s += ' L' + pts[b][0] + ' ' + H; return s; };
  var reach = D.now - base; if(reach > n - 1) reach = n - 1;
  var svg = '<svg width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'" aria-hidden="true"><path class="ln todo" d="'+d(0,n-1,more)+'"/>' + (reach >= 0 ? '<path class="ln done" d="'+d(0,reach,false)+'"/>' : '') + '</svg>';
  var h = stops.map(function(s, i){
    var gi = base + i, p = pts[i], st = gi < D.done ? 'done' : gi === D.now ? 'now' : 'todo', wk = gi > D.now && gi < D.wend;
    var right = wide && p[0] >= W / 2, off = st === 'now' ? 58 : 44;
    var lab = wide ? (right ? 'right:' + (W - p[0] + off) + 'px;text-align:right' : 'left:' + (p[0] + off) + 'px') : 'left:' + (p[0] + off) + 'px;right:0';
    var col = '', small;
    if(st === 'done'){ if(s[3] == null) { col = 'background:#7C8796'; small = K[s[0]] + ' &middot; done'; } else { var t = tier(s[3]); col = 'background:' + t[0]; small = K[s[0]] + ' &middot; <i class="sc" style="background:'+t[0]+'"></i>' + s[3] + '%%' + (s[3] < 80 ? ' &middot; <u>Improve</u>' : ''); } }
    else if(st === 'now') small = 'You are here &middot; ' + s[2] + ' min';
    else small = K[s[0]] + ' &middot; ' + s[2] + ' min';
    var pace = gi === D.pace ? '<span class="pk">On pace is here</span>' : '';
    var out = '<button type="button" data-gi="'+gi+'" class="lp-s ' + (s[0]==='frq'?'test':s[0]) + ' ' + st + (wk ? ' wk' : '') + '" style="left:'+p[0]+'px;top:'+p[1]+'px"><span class="dot"'+(col?' style="'+col+'"':'')+'>' + face(s, st, gi) + '</span></button>' +
      '<p class="lp-sl ' + st + '" style="top:'+p[1]+'px;'+lab+'"><small>' + small + '</small>' + s[1] + pace + '</p>';
    if(gi === POP && st === 'done' && s[3] != null && s[3] < 80){ var t2 = tier(s[3]); var pl = wide ? (right ? p[0] + 44 : p[0] - 44 - 240) : Math.min(W - 248, p[0] + 36); out += '<div class="mk-pop" style="top:'+(p[1] - 56)+'px;left:'+Math.max(4, pl)+'px"><p class="lp-k"><i class="sc" style="background:'+t2[0]+'"></i>'+t2[1]+' &middot; '+s[3]+'%%</p><b>'+s[1]+'</b><p class="m">8 questions on this topic</p><a class="lp-btn gold" href="#">Improve it</a></div>'; }
    if(gi === D.wend - 1) out += '<div class="wkline" style="top:' + (p[1] + gap / 2) + 'px"><span>This week&rsquo;s goal ends here &middot; 4 topics and the Unit 1 test</span></div>';
    return out;
  }).join('');
  return '<div class="lp-tr" style="height:'+H+'px">' + svg + h + '</div>';
}
function draw(){
  var bs = document.querySelectorAll('.mk-trw'); var base = 0;
  D.u.forEach(function(stops, k){ var b = bs[k]; var W = Math.round(b.clientWidth); b.innerHTML = track(stops, base, W, k < D.u.length - 1); base += stops.length; });
}
var POP = 8;
document.addEventListener('click', function(e){ var b = e.target.closest('.lp-s'); if(!b) { if(!e.target.closest('.mk-pop')){ POP = -1; draw(); } return; }
  var gi = +b.getAttribute('data-gi'); var all = [].concat.apply([], D.u); var s = all[gi];
  if(gi < D.done && s[3] != null && s[3] < 80){ POP = gi; draw(); return; }
  b.classList.add('go'); });
draw(); var t; addEventListener('resize', function(){ clearTimeout(t); t = setTimeout(draw, 100); });
})();
''' % (STOPS_JS, json.dumps(KIND), json.dumps(LEN))

CHEV = '<svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true"><path d="M7 3l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'

SIDE = f'''
<aside class="lp-hside mk-side" aria-label="Your next step">
<div class="lp-card lp-selc mk-up"><p class="lp-k">Up next &middot; 15 min</p><h3>1.6 Nucleic Acids</h3>
<div class="act"><a class="lp-btn gold" href="#">Continue</a><div class="lnk"><button type="button" class="lp-link">Already know it?</button></div></div></div>
<div class="lp-card mk-pace">
 <div class="mk-row"><b>Your path</b><a class="lp-link" href="#">Edit {CHEV}</a></div>
 <div class="mk-row" style="margin-top:10px"><span class="mk-pill">1 topic behind</span><span class="mk-sub">Exam May 3</span></div>
 <div class="mk-wk"><div class="mk-row"><span>This week</span><span><b>0 of 4</b> topics</span></div><div class="mk-bar"><i style="width:0%"></i></div></div>
</div>
<nav class="mk-ways" aria-label="Other ways to study"><a href="#">Practice</a><a href="#">Review</a><a href="#">Exams</a></nav>
</aside>'''


def heads():
    out = ''
    for i, u in enumerate([u for u in BIO['units'] if u['label'] != 'Skills']):
        n = sum(1 for t in BIO['topics'] if t['u'] == BIO['units'].index(u))
        d = 5 if i == 0 else 0
        c = (f'{d} of {n} topics' if i < 2 else f'{n} topics') + (f'<span class="mk-mb"><i style="width:{d / n * 100:.0f}%"></i></span>' if i < 2 else '')
        op = ' open' if i < 2 else ''
        w = u.get('w', '')
        out += (f'<details class="lp-u"{op}><summary class="lp-uh{" cur" if i == 0 else ""}"><span class="n">{i + 1:02d}</span>'
                f'<span class="t"><small>{u["label"]} &middot; {w} of exam</small><b>{u["title"]}</b></span><span class="c mk-c">{c}</span></summary>'
                + ('<div class="lp-trw mk-trw"></div>' if i < 2 else '<div class="lp-trw"></div>') + '</details>')
    return out


PATH = f'''<section class="lp-hpath" aria-labelledby="mkTitle">
<div class="lp-card lp-phead"><div><h2 class="lp-h2" id="mkTitle">Your <span>path</span> through AP&reg; Biology</h2></div><button type="button" class="lp-all">Show every unit</button><div class="mk-key"><span><i style="background:#2E8B57"></i>Strong 80%+</span><span><i style="background:#D99A0B"></i>Okay 55 to 79%</span><span><i style="background:#D9534F"></i>Needs work</span><span><i style="background:#7C8796"></i>Done, no questions</span><span><i class="r"></i>This week</span></div></div>
<div>{heads()}</div>
<p class="lp-hand lp-tnote">jump anywhere, everything you finish stays done</p>
</section>'''

CSS = '''
.mk-home .lp-hside{position:sticky!important;max-height:none!important;overflow:visible!important}
.mk-up .lp-k{color:#A16207}.mk-up h3{margin:4px 0 12px}.mk-what{font:700 14px/1.4 var(--font-ui);color:var(--muted);margin:0 0 12px}
.mk-pace{padding:16px 18px!important}.mk-row{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.mk-pace b{font:900 17px var(--display,var(--font-ui))}.mk-pace .lp-link{display:inline-flex;align-items:center;gap:4px;font-weight:800}
.mk-sub{font:700 13.5px/1.4 var(--font-ui);color:var(--muted);margin:2px 0 0}
.mk-pill{font:800 13px var(--font-ui);border-radius:99px;padding:5px 11px;background:#FFF3CF;color:#7A5300}
.mk-wk{margin-top:14px;border-top:1px solid #EEF1F5;padding-top:12px;font:800 14px var(--font-ui)}
.mk-bar{height:9px;border-radius:99px;background:#EEF1F5;margin:8px 0 2px;overflow:hidden}.mk-bar i{display:block;height:100%;background:var(--gold)}
.mk-ways{display:flex;gap:8px;margin-top:2px}.mk-ways a{flex:1;text-align:center;font:800 14px var(--font-ui);color:var(--ink);background:#fff;border:1.5px solid #E3E8EF;border-radius:12px;padding:10px 4px;text-decoration:none}
.mk-c{display:grid!important;gap:6px;min-width:150px;text-align:right}.mk-mb{display:block;height:8px;border-radius:99px;background:#EEF1F5;overflow:hidden}.mk-mb i{display:block;height:100%;background:#2E8B57;border-radius:99px}
.lp-s .dot{transition:transform .12s ease,box-shadow .12s ease}.lp-s.todo .dot{box-shadow:0 5px 0 #D5DBE3}.lp-s:hover .dot{transform:translateY(-2px)}.lp-s:active .dot,.lp-s.go .dot{transform:translateY(4px) scale(.96);box-shadow:0 1px 0 rgba(0,0,0,.2)!important}
.lp-sl u{text-decoration:underline;text-underline-offset:2px;color:var(--ink)}
.mk-pop{position:absolute;z-index:5;width:240px;background:#fff;border:1.5px solid #E3E8EF;border-radius:16px;padding:14px 16px;box-shadow:0 14px 34px rgba(11,26,51,.18);font-family:var(--font-ui)}.mk-pop .lp-k{color:var(--ink)}.mk-pop .sc{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:5px}.mk-pop b{display:block;font:900 16px var(--font-ui);margin:2px 0 4px}.mk-pop .m{font:700 13px/1.4 var(--font-ui);color:var(--muted);margin:0 0 12px}.mk-pop .lp-k{margin:0 0 4px;display:flex;align-items:center}.mk-pop .lp-btn{display:flex;align-items:center;justify-content:center;width:100%;box-sizing:border-box;line-height:1;min-height:44px;padding:0 16px}.mk-pop .lp-link{display:block;text-align:center;margin-top:8px;font-weight:800}
.mk-home .lp-hside{width:100%}
.lp-phead{flex-wrap:wrap}.mk-key{flex-basis:100%;display:flex;gap:12px;flex-wrap:wrap;font:700 12.5px var(--font-ui);color:var(--muted);margin:2px 4px 12px}
.mk-key i{display:inline-block;width:11px;height:11px;border-radius:50%;margin-right:5px;vertical-align:-1px}.mk-key i.r{background:#fff;box-shadow:0 0 0 3px #F5C842}
.lp-s.wk .dot{box-shadow:0 5px 0 #E8C866,0 0 0 6px #FFE38A!important}.lp-s.wk:active .dot,.lp-s.wk.go .dot{box-shadow:0 1px 0 #E8C866,0 0 0 6px #FFE38A!important}
.lp-s.frq .dot{width:64px;height:64px;border-radius:18px;border:0;background:#0B1A33;color:var(--gold)}
.lp-sl .sc{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:4px;vertical-align:-1px}.lp-sl small{white-space:nowrap}
.lp-sl .pk{display:inline-block;margin-left:8px;font:800 11.5px var(--font-ui);letter-spacing:0;text-transform:none;background:#9A6400;color:#fff;border-radius:99px;padding:3px 9px;vertical-align:2px}
.wkline{position:absolute;left:0;right:0;height:0;border-top:2px dashed #E0A526;z-index:0}
.wkline span{position:absolute;left:50%;top:-12px;transform:translateX(-50%);background:#FFFBEA;border:1.5px solid #F1D27A;border-radius:99px;padding:3px 12px;font:800 12.5px var(--font-ui);color:#7A5300;white-space:nowrap}
@media(max-width:899px){.mk-home>.lp-hpath,.mk-home>.lp-hside{width:100%!important;min-width:0;max-width:100%;box-sizing:border-box}.mk-c{min-width:90px!important}.mk-home .lp-phead>div{min-width:0;flex:1 1 100%}.mk-home .lp-h2{white-space:normal}.mk-home{display:flex!important;flex-direction:column}.mk-home .lp-hside{position:static!important;order:-1}
 .lp-uh small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.wkline span{left:auto;right:8px;transform:none}}
.sticky-cta{display:none!important}.course-nav,#site-header{position:static!important}#levlBottomNav{position:static!important}
'''


def page(name, body_home, extra=''):
    s = open(ROOT + 'bio/index.html').read()
    a = s.index('<div class="lp-home" id="lpHome">')
    b = s.index('<section class="media"')
    s = s[:a] + f'<div class="lp-home lp-on mk-home">{body_home}</div>' + extra + s[b:]
    s = s.replace('</head>', f'<style>{CSS}</style></head>', 1)
    s = s.replace('</body>', f'<script>{DRAW}</script></body>', 1)
    open(ROOT + f'bio/_ph4-{name}.html', 'w').write(s)


page('home', SIDE + PATH)

# ---------- setup: the questions, one per step
def opt(t, d, on=False, extra=''):
    return (f'<label class="mq-o{" on" if on else ""}"><span class="mq-r"></span><span><b>{t}</b><small>{d}</small>{extra}</span></label>')

SET_CSS = '''
.mq-bg{position:fixed;inset:0;background:rgba(11,26,51,.55);z-index:50;display:grid;place-items:center;padding:16px}
.mq{background:#fff;border-radius:22px;max-width:520px;width:100%;padding:22px 22px 18px;box-shadow:0 20px 60px rgba(0,0,0,.3);font-family:var(--font-ui);color:var(--ink);max-height:calc(100vh - 32px);overflow:auto}
.mq .st{display:flex;gap:6px;margin-bottom:14px}.mq .st i{flex:1;height:6px;border-radius:99px;background:#EEF1F5}.mq .st i.on{background:var(--gold)}
.mq h2{font:900 22px/1.2 var(--display,var(--font-ui));margin:0 0 4px}.mq .why{font:700 14px/1.4 var(--font-ui);color:var(--muted);margin:0 0 14px}
.mq-o{display:flex;gap:12px;align-items:flex-start;border:1.5px solid #E3E8EF;border-radius:14px;padding:12px 14px;margin:8px 0;cursor:pointer}
.mq-o.on{border-color:#E0A526;background:#FFFBEA}.mq-r{flex:0 0 20px;width:20px;height:20px;border-radius:50%;border:2px solid #B9C1CC;margin-top:1px}
.mq-o.on .mq-r{border:6px solid #0B1A33}.mq-o b{display:block;font:800 15.5px var(--font-ui)}.mq-o small{display:block;font:700 13px/1.4 var(--font-ui);color:var(--muted);margin-top:2px}
.mq-f{display:flex;gap:8px;align-items:center;margin-top:10px;font:700 13.5px var(--font-ui)}.mq-f span.in{border:1.5px solid #CFD6E0;border-radius:10px;padding:7px 10px;background:#fff;font:800 14px var(--font-ui)}
.mq .ft{display:flex;justify-content:space-between;align-items:center;margin-top:16px}.mq .ft .lp-btn{min-width:130px}
'''
STEPS = {
 's1': ('1', 'How are you using LevlPrep?', 'Your path follows whatever sets your pace.',
        opt('With my class on LevlPrep', 'Your teacher&rsquo;s plan becomes your path.') +
        opt('Alongside my class at school', 'Your path follows the unit your class is on.') +
        opt('On my own for the AP exam', 'Every topic done 4 weeks before the exam, then exam prep.', True,
            '<div class="mq-f">Exam date <span class="in">May 3, 2027</span></div>') +
        opt('Just learning', 'Course order, no deadline.') +
        opt('Not sure', 'Start in course order. You can change it any time.')),
 's2': ('2', 'How much time a week?', 'This sets your weekly goal. Change it any time.',
        opt('1 to 2 hours', 'About 2 topics a week, with their reviews and tests.') + opt('3 to 4 hours', 'About 4 topics a week, with their reviews and tests.', True) +
        opt('5 or more hours', 'About 6 topics a week, with their reviews and tests.') + opt('Not sure', 'We start you at 3 to 4 hours.')),
 's3': ('3', 'Where do you start?', 'Anything you already know comes back in mixed reviews.',
        opt('From the beginning', 'Unit 1, topic 1.1.', True) +
        opt('I have covered some units', 'Tick them. An optional 5 question check per unit marks what you know.') +
        opt('Not sure', 'From the beginning. Use &ldquo;Already know it?&rdquo; on any stop.')),
 's4': ('4', 'How do you like to learn?', 'Only asked when you study on your own.',
        opt('Lesson first, then questions', 'Read or play the lesson, then 8 practice questions.', True) +
        opt('Questions first, then the lesson', 'Try a few questions cold, then the lesson explains them. Trying first helps it stick.') +
        opt('Not sure', 'Lesson first.')),
}
for k, (n, h, why, body) in STEPS.items():
    bars = ''.join(f'<i class="{"on" if i < int(n) else ""}"></i>' for i in range(4))
    nxt = 'Make my path' if k == 's4' else 'Next'
    modal = (f'<div class="mq-bg"><div class="mq" role="dialog" aria-label="Make your path"><div class="st">{bars}</div>'
             f'<p class="lp-k" style="margin:0 0 4px">Make your path &middot; step {n} of 4</p><h2>{h}</h2><p class="why">{why}</p>{body}'
             f'<div class="ft"><span>{"" if n == "1" else '<button type="button" class="lp-link">Back</button> &middot; '}<button type="button" class="lp-link">Skip setup</button></span><span class="lp-btn gold">{nxt}</span></div></div></div>'
             f'<style>{SET_CSS}</style>')
    page(k, SIDE + PATH, modal)
print('ok', WEEK_MIN)
