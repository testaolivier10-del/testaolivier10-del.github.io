/* The email half of study reminders.

   Push covers most people. It does not cover iOS Safari unless the site has
   been added to the home screen, which is a large share of the people this
   site is for — so there is a second channel, for signed-in students who ask
   for it, and only for them.

   Everything else is the same as the push path: the browser writes the time
   and the sentence, this delivers. See src/reminders.js.

   PROVIDER
   --------
   Resend, because it has a free tier well past this traffic and an API that is
   one POST. Set:

     wrangler secret put RESEND_API_KEY
     REMINDER_FROM      e.g. "LevlPrep <reminders@levlprep.com>" — a verified
                        domain on the provider, not a gmail address, or every
                        message lands in spam
     SITE_URL           https://levlprep.com (the default; links in the
                        email go here, the unsubscribe link goes to API_URL
                        in src/config.js)

   Unset RESEND_API_KEY and this whole path is skipped, silently and by design:
   the site works without it, and a cron that throws every fifteen minutes
   because a key is missing is noise rather than a signal.
*/

/* The template lives in scripts/email/reminder.html so it can be read and
   edited as a file rather than as a string in a Worker. Inlined here at deploy
   time by whoever pastes this in — kept minimal and in one place so the two
   cannot drift far. */
import { sb, timedFetch, MAX_UNANSWERED, EMAIL_BATCH, MAX_FAILURES, RETRY_AFTER_MS, ONE_DAY_MS } from './store.js';
import { apiUrl, siteUrl, sitePath } from './config.js';

const TEMPLATE = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{{TITLE}}</title></head><body style="margin:0;padding:0;background:#F3F6F4;"><div style="display:none;max-height:0;overflow:hidden;opacity:0;">{{BODY}}</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F3F6F4;padding:32px 16px;"><tr><td align="center"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:460px;background:#FFFFFF;border-radius:16px;padding:32px 28px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;"><tr><td style="font-size:13px;font-weight:700;color:#127264;letter-spacing:.04em;text-transform:uppercase;padding-bottom:14px;">LevlPrep</td></tr><tr><td style="font-size:21px;font-weight:800;color:#17241F;line-height:1.3;padding-bottom:8px;">{{TITLE}}</td></tr><tr><td style="font-size:15px;font-weight:400;color:#526C66;line-height:1.55;padding-bottom:24px;">{{BODY}}</td></tr><tr><td style="padding-bottom:26px;"><a href="{{URL}}" style="display:inline-block;background:#127264;color:#FFFFFF;font-size:15px;font-weight:700;text-decoration:none;padding:13px 24px;border-radius:12px;">{{CTA}}</a></td></tr><tr><td style="font-size:12px;font-weight:400;color:#8A9A95;line-height:1.6;border-top:1px solid #E4ECE8;padding-top:18px;">{{FOOTER}}</td></tr></table></td></tr></table></body></html>`;

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

/* `footer` is HTML and is inserted as is, so it is only ever one of the
   fixed strings in this file; everything else is escaped. */
function fill({ title, body, url, cta, footer }) {
  return TEMPLATE
    .replace(/\{\{TITLE\}\}/g, esc(title))
    .replace(/\{\{BODY\}\}/g, esc(body))
    .replace(/\{\{URL\}\}/g, esc(url))
    .replace(/\{\{CTA\}\}/g, esc(cta))
    .replace(/\{\{FOOTER\}\}/g, footer);
}

/* ?ref=email on the button, so assets/analytics.js can tell a visit the email
   brought from any other: most mail apps send no referrer at all. */
export function withRef(url, ref) {
  try {
    const u = new URL(url);
    u.searchParams.set('ref', ref);
    return u.href;
  } catch (e) {
    return url;
  }
}

/* CAN-SPAM wants a valid physical postal address in every commercial email,
   and Gmail's bulk-sender rules look for one. The owner fills this in (a PO
   box or a virtual mailbox is fine) and redeploys; until then it is empty and
   the footer simply leaves the line out. */
export const POSTAL_ADDRESS = '';

function postalLine() {
  return POSTAL_ADDRESS ? `<br><br>LevlPrep &middot; ${esc(POSTAL_ADDRESS)}` : '';
}

/* The unsubscribe address for one row: on the Worker (API_URL), never on
   the site, which is static hosting and cannot act on it. */
export function unsubscribeUrl(row, env) {
  return `${apiUrl(env)}/api/unsubscribe?t=${encodeURIComponent(row.unsub_token)}`;
}

/* The look of the emails a student gets from Olivier (owner 2026-12-19, docs/trial.md): the site's navy and gold, the
   plus logo, a greeting by first name when the account has one, a preview line of its own, and a plain-text copy.
   The pass-ending and class emails keep the older plain card above (fill). */
const F = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const NAVY = '#0B1A33', GOLD = '#FFD23F', TEAL = '#2DE0C8', INK = '#17241F', MUTED = '#5B6B7A';

export function firstName(name) {
  const w = String(name || '').trim().split(/\s+/)[0] || '';
  return /^[\p{L}][\p{L}'-]{0,29}$/u.test(w) ? w : '';
}

export function shell({ preheader, name, title, inner, footer }) {
  const hi = firstName(name);
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title></head>` +
    `<body style="margin:0;padding:0;background:#EEF1F5;"><div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(preheader)}</div>` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#EEF1F5;padding:28px 14px;"><tr><td align="center">` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:460px;background:#FFFFFF;border-radius:18px;overflow:hidden;font-family:${F};">` +
    `<tr><td style="background:${NAVY};padding:16px 24px;"><table role="presentation" cellpadding="0" cellspacing="0"><tr>` +
    `<td style="width:28px;height:28px;background:#13284D;border-radius:8px;text-align:center;vertical-align:middle;font:900 20px/28px ${F};color:${TEAL};">+</td>` +
    `<td style="padding-left:10px;font:800 16px ${F};color:#FFFFFF;">LevlPrep</td></tr></table></td></tr>` +
    `<tr><td style="padding:28px 26px 8px;">` +
    (hi ? `<div style="font-size:15px;color:${MUTED};padding-bottom:6px;">Hi ${esc(hi)},</div>` : '') +
    `<div style="font-size:23px;font-weight:800;color:${INK};line-height:1.25;padding-bottom:12px;">${esc(title)}</div>` +
    inner +
    `</td></tr><tr><td style="padding:0 26px 24px;"><div style="border-top:1px solid #E6EAF0;padding-top:16px;font-size:12px;color:#8A96A3;line-height:1.6;">${footer}</div></td></tr>` +
    `</table></td></tr></table></body></html>`;
}

function button(href, label, colors) {
  return `<div style="padding:8px 0 16px;"><a href="${esc(href)}" style="display:block;text-align:center;background:${colors.bg};color:${colors.fg};font-size:16px;font-weight:800;text-decoration:none;padding:14px 20px;border-radius:12px;">${esc(label)}</a></div>`;
}

/* Olivier's name on the emails a student gets (owner 2026-12-19: personality, not a company robot), from the same
   verified address REMINDER_FROM uses, and replies go to the hello@ inbox (the sending address cannot receive). */
export function personalFrom(env) {
  const m = /<([^>]+)>/.exec(String(env.REMINDER_FROM || ''));
  return `Olivier at LevlPrep <${m ? m[1] : 'reminders@levlprep.com'}>`;
}
export const REPLY_TO = 'hello@levlprep.com';

/* A reminder's words come from the student's browser (assets/reminders.js compose): "12 questions are due in X",
   "Pick up X where you left off", a weekly goal or a streak. Due work gets "Review now"; the rest "Continue". */
export function reminderParts(row, env) {
  const due = /\bdue\b/i.test(row.title || '');
  return {
    title: row.title,
    body: row.body,
    preheader: due ? 'One short session keeps them fresh.' : row.body,
    cta: due ? 'Review now' : 'Continue',
    // Only ever a page on this site, whatever the row says.
    url: withRef(siteUrl(env) + sitePath(row.url), 'email'),
    why: row.source === 'default'
      ? 'You get these because you have a LevlPrep account.'
      : 'You turned these on in your LevlPrep settings.',
  };
}

export function render(row, env) {
  const unsub = unsubscribeUrl(row, env);
  const p = reminderParts(row, env);
  return shell({
    preheader: p.preheader, name: row.first_name, title: p.title,
    inner: `<div style="font-size:15px;color:${MUTED};line-height:1.55;padding-bottom:18px;">${esc(p.body)}</div>` +
      button(p.url, p.cta, { bg: NAVY, fg: '#FFFFFF' }),
    footer: `${esc(p.why)} Only after a few days away, at most once a week, and they stop after three.` +
      `<br><a href="${esc(unsub)}" style="color:${MUTED};">Stop these emails</a>. No sign-in needed.` + postalLine(),
  });
}

export function renderText(row, env) {
  const p = reminderParts(row, env), hi = firstName(row.first_name);
  return (hi ? `Hi ${hi},\n\n` : '') + `${p.title}\n\n${p.body}\n\n${p.cta}: ${p.url}\n\n---\n${p.why} ` +
    `Only after a few days away, at most once a week, and they stop after three.\nStop these emails: ${unsubscribeUrl(row, env)}` +
    (POSTAL_ADDRESS ? `\nLevlPrep, ${POSTAL_ADDRESS}` : '');
}

/* What a Resend answer means for the row it was about.

   ok         sent
   gone       this recipient can never be sent to: delete the row
   config     the request itself is wrong (key, sender, domain): stop the
              whole run and touch nothing, because every row would fail the
              same way. A 400 or 422 used to delete the row, so one typo in
              REMINDER_FROM would have deleted every opt-in on the next tick.
   transient  try this row again later */
export async function resendOutcome(res) {
  if (res.ok) return 'ok';
  let body = null;
  try { body = await res.json(); } catch { /* not JSON */ }
  const name = String((body && body.name) || '');
  const message = String((body && body.message) || '');
  if (res.status === 401 || res.status === 403
      || /api_key|from_address|invalid_access|missing_required_field|invalid_region/.test(name)
      || /\bfrom\b|domain|api key/i.test(message)) {
    return 'config';
  }
  if ((res.status === 400 || res.status === 422)
      && /\bto\b|recipient|email address|invalid email/i.test(message)) {
    return 'gone';
  }
  return 'transient';
}

async function send(row, env) {
  const unsub = unsubscribeUrl(row, env);

  const res = await timedFetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: personalFrom(env),
      reply_to: REPLY_TO,
      to: [row.email],
      subject: row.title,
      html: render(row, env),
      text: renderText(row, env),
      // The header every serious mail client turns into a one-click
      // Unsubscribe button of its own (RFC 8058: the client POSTs to it).
      // Without it, somebody who wants out presses "spam" instead, and that
      // costs the domain's reputation for every message it sends including
      // the password resets.
      headers: {
        'List-Unsubscribe': `<${unsub}>`,
        'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
      },
    }),
  });

  return { outcome: await resendOutcome(res), status: res.status };
}

/* The one email about a purchase: a pass is about to end. Called by
   runPassEnding() in src/premium.js, which decides who and records that it
   went. It is transactional, sent once per pass, and not covered by the
   study-reminder opt-out (that is a separate list somebody joined), so there
   is no unsubscribe link; the footer says why in one line. */
export async function sendPassEndingEmail(env, { to, courseName, endsOn }) {
  const title = `Your ${courseName} pass ends on ${endsOn}`;
  const body = `Your LevlPrep pass for ${courseName} ends on ${endsOn}. ` +
    'Your progress is kept either way, and if you extend from your account page you pick up exactly where you left off.';
  const res = await timedFetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.REMINDER_FROM || 'LevlPrep <reminders@levlprep.com>',
      to: [to],
      subject: title,
      html: fill({
        title,
        body,
        url: `${siteUrl(env)}/settings.html#prem`,
        cta: 'Extend your pass',
        footer: 'You’re getting this one-time notice because a pass you bought is ending. It’s about your purchase, not marketing, and we send it once per pass.' +
          postalLine(),
      }),
    }),
  });
  const outcome = await resendOutcome(res);
  return { ok: outcome === 'ok', gone: outcome === 'gone', config: outcome === 'config', status: res.status };
}

/* Class Premium is ending (worker/src/class-premium.js runClassEnding): once a year, to the teacher who paid. */
export async function sendClassEndingEmail(env, { to, className, courseName, endsOn, classUrl }) {
  const title = `Class Premium for ${className} ends on ${endsOn}`;
  const body = `Class Premium for ${className} (${courseName}) ends on ${endsOn}, at the end of the school year. ` +
    'Before then, export your grades from the class page if you want a copy. Your class, your students and their results stay after it ends; ' +
    'only the Premium lessons and new assignments stop. Nothing renews by itself, and you can buy it again for next school year when it opens.';
  const res = await timedFetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.REMINDER_FROM || 'LevlPrep <reminders@levlprep.com>',
      to: [to],
      subject: title,
      html: fill({
        title, body, url: classUrl, cta: 'Open your class',
        footer: 'You’re getting this one-time notice because you bought Class Premium. It’s about your purchase, not marketing, and we send it once.' +
          postalLine(),
      }),
    }),
  });
  const outcome = await resendOutcome(res);
  return { ok: outcome === 'ok', gone: outcome === 'gone', config: outcome === 'config', status: res.status };
}

/* The way out of the reminder emails, with no sign-in.

   GET (the footer link) shows a page with one button; only the POST it
   sends deletes. Mail scanners and link previewers open every link in a
   message, and a GET that deleted meant people were unsubscribed by their
   own spam filter without ever knowing. The List-Unsubscribe-Post header
   makes Gmail and Apple Mail send that POST themselves (RFC 8058), so their
   one-click button still works in one click. */
const TOKEN_RE = /^[0-9a-f]{20,128}$/i;

function page(env, title, note, extra = '', status = 200) {
  return new Response(
    `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">` +
    `<meta name="robots" content="noindex">` +
    `<title>${esc(title)}</title>` +
    `<body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#F3F6F4;margin:0;padding:48px 20px;">` +
    `<main style="max-width:420px;margin:0 auto;background:#fff;border-radius:16px;padding:32px 28px;">` +
    `<h1 style="font-size:20px;color:#17241F;margin:0 0 10px;">${esc(title)}</h1>` +
    `<p style="font-size:15px;color:#526C66;line-height:1.55;margin:0 0 20px;">${esc(note)}</p>` +
    extra +
    `<a href="${esc(siteUrl(env))}/" style="color:#127264;font-weight:700;">Back to LevlPrep</a>` +
    `</main></body></html>`,
    {
      status,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
        'Referrer-Policy': 'no-referrer',
        'X-Frame-Options': 'DENY',
        'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
      },
    });
}

export async function unsubscribe(request, env) {
  const url = new URL(request.url);
  let token = url.searchParams.get('t') || '';
  if (request.method === 'POST' && !token) {
    try { token = String((await request.formData()).get('t') || ''); } catch { /* no form body */ }
  }
  if (!TOKEN_RE.test(token) || !env.SUPABASE_SERVICE_KEY) {
    return page(env, 'That link didn’t work',
      'It may have been cut in half by your mail client. You can also turn reminders off on the privacy page.');
  }

  if (request.method === 'GET' || request.method === 'HEAD') {
    return page(env, 'Stop the reminder emails?',
      'One click and we won’t email you about studying again. Your account and your progress stay as they are.',
      `<form method="post" action="/api/unsubscribe?t=${esc(encodeURIComponent(token))}" style="margin:0 0 20px;">` +
      `<button type="submit" style="font:inherit;font-weight:700;background:#127264;color:#fff;border:0;border-radius:12px;padding:12px 22px;cursor:pointer;">Unsubscribe</button>` +
      `</form>`);
  }
  if (request.method !== 'POST') return page(env, 'Not allowed', 'Use the link in the email.', '', 405);

  const res = await sb(env, 'rpc/unsubscribe_email_reminder', {
    method: 'POST',
    body: JSON.stringify({ p_token: token }),
  });
  if (!res.ok) {
    return page(env, 'That didn’t go through',
      'Something went wrong on our side. Try the link again in a minute, or turn reminders off on the privacy page.', '', 503);
  }
  const removed = await res.json();

  // Both answers are the same page. "That token was already used" is a fact
  // about our database, not about whether this person is going to get another
  // email — and they are not, either way.
  return page(env,
    removed ? 'Done — no more reminders' : 'You’re already unsubscribed',
    'We won’t email you about studying again. Your account and your progress are untouched, and you can turn reminders back on any time from the privacy page.');
}

/* The cron half. Same shape as the push sender, deliberately: same batch, same
   MAX_UNANSWERED, same failure rules (src/store.js). */
export async function runEmailReminders(env, now = Date.now()) {
  if (!env.RESEND_API_KEY || !env.SUPABASE_SERVICE_KEY) {
    return { skipped: 'no email provider configured' };
  }

  const res = await sb(
    env,
    `email_reminders?next_send_at=lte.${new Date(now).toISOString()}&next_send_at=not.is.null` +
      `&select=*&order=next_send_at.asc&limit=${EMAIL_BATCH}`,
    { method: 'GET' }
  );
  if (!res.ok) return { error: `read failed: ${res.status}` };

  const due = await res.json();
  let sent = 0, dropped = 0, stopped = 0, failed = 0, config = null, skipped = 0;
  const { inClass, trialMailed } = await reminderSkips(env, due, now);

  for (const row of due) {
    const where = `email_reminders?user_id=eq.${encodeURIComponent(row.user_id)}`;
    const hold = holdFor(row, { inClass, trialMailed });
    if (hold) {
      // A class student's default reminder never sends (their teacher sets the work); a reminder due within a day
      // of the trial email waits a day, so the two never land together (owner 2026-12-19).
      await sb(env, where, {
        method: 'PATCH',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({ next_send_at: hold === 'class' ? null : new Date(now + ONE_DAY_MS).toISOString() }),
      });
      skipped++;
      continue;
    }
    let result;
    try {
      result = await send(row, env);
    } catch (e) {
      result = { outcome: 'transient', status: 0 };
    }

    if (result.outcome === 'config') {
      // Every row would fail the same way. Stop, change nothing, and say so.
      config = result.status;
      console.log('email reminders: provider refused the request itself', result.status);
      break;
    }
    if (result.outcome === 'gone') {
      await sb(env, where, { method: 'DELETE' });
      dropped++;
      continue;
    }
    if (result.outcome !== 'ok') {
      failed++;
      await recordFailure(env, where, row, now);
      continue;
    }

    const unanswered = (row.unanswered || 0) + 1;
    const patch = { unanswered, last_sent_at: new Date(now).toISOString() };
    if ('failures' in row) patch.failures = 0;
    if (unanswered >= MAX_UNANSWERED) {
      patch.next_send_at = null;
      stopped++;
    } else {
      patch.next_send_at = nextWeeklySend(row.next_send_at, now);
    }

    await sb(env, where, {
      method: 'PATCH',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify(patch),
    });
    sent++;
  }

  return { due: due.length, sent, dropped, stopped, failed, skipped, ...(config ? { config } : {}) };
}

/* Email reminders go weekly after the first (owner 2026-12-19): the scheduled time plus a week, skipping ahead whole
   weeks if the row fell behind. */
export const ONE_WEEK_MS = 7 * ONE_DAY_MS;
export function nextWeeklySend(scheduledIso, now) {
  const at = Date.parse(scheduledIso);
  if (!Number.isFinite(at)) return new Date(now + ONE_WEEK_MS).toISOString();
  let t = at + ONE_WEEK_MS;
  if (t <= now) t += Math.ceil((now - t + 1) / ONE_WEEK_MS) * ONE_WEEK_MS;
  return new Date(t).toISOString();
}

/* Why a due row should not send now: 'class' (a default row of a student in a teacher's class), 'trial' (the trial
   email went out in the last 20 hours), or null. */
export function holdFor(row, { inClass, trialMailed }) {
  if (row.source === 'default' && inClass.has(row.user_id)) return 'class';
  if (trialMailed.has(row.user_id)) return 'trial';
  return null;
}

async function reminderSkips(env, rows, now) {
  const inClass = new Set(), trialMailed = new Set();
  const ids = [...new Set(rows.map((r) => r.user_id))];
  if (!ids.length) return { inClass, trialMailed };
  const list = ids.map(encodeURIComponent).join(',');
  try {
    const c = await sb(env, `class_members?student_id=in.(${list})&select=student_id`, { method: 'GET' });
    if (c.ok) (await c.json()).forEach((r) => inClass.add(r.student_id));
    const since = new Date(now - 20 * 3600000).toISOString();
    const t = await sb(env, `premium_trials?user_id=in.(${list})&ending_emailed_at=gte.${since}&select=user_id`, { method: 'GET' });
    if (t.ok) (await t.json()).forEach((r) => trialMailed.add(r.user_id));
  } catch { /* a failed check sends as before */ }
  return { inClass, trialMailed };
}

/* The one email before the 3-day Premium trial ends (src/premium.js runTrialEnding decides who and when, and
   trialMessage the words). It sells something, so it carries the same one-click way out as the reminders (it also
   stops them). Round 3 design approved by the owner 2026-12-19. */
export function renderTrial(m, unsub) {
  const check = (t) => `<tr><td style="padding:4px 0;font-size:15px;color:${INK};"><span style="display:inline-block;width:20px;height:20px;border-radius:50%;background:${GOLD};color:${NAVY};text-align:center;font:900 13px/20px ${F};margin-right:10px;">&#10003;</span>${esc(t)}</td></tr>`;
  const stat = m.stat
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F5F7FA;border-radius:14px;"><tr><td style="padding:16px 18px;">` +
      `<div style="font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:${MUTED};">Your trial in ${esc(m.stat.course)}</div>` +
      `<div style="font-size:34px;font-weight:900;color:${NAVY};line-height:1.1;padding-top:4px;">${m.stat.n} <span style="font-size:17px;font-weight:700;color:${MUTED};">${m.stat.n === 1 ? 'question' : 'questions'} answered</span></div>` +
      `</td></tr></table>`
    : `<div style="font-size:15px;color:${MUTED};line-height:1.55;">${esc(m.body)}</div>`;
  return shell({
    preheader: m.preheader, name: m.name, title: m.title,
    inner: stat +
      `<div style="font-size:15px;color:${INK};padding:18px 0 6px;font-weight:700;">Keep going with Premium:</div>` +
      `<table role="presentation" cellpadding="0" cellspacing="0">${m.checks.map(check).join('')}</table>` +
      `<div style="padding-top:14px;"></div>` + button(withRef(m.url, 'trial-email'), m.cta, { bg: GOLD, fg: NAVY }) +
      `<div style="text-align:center;font-size:13px;color:${MUTED};margin-top:-6px;padding-bottom:16px;">${esc(m.terms)}</div>` +
      `<div style="text-align:center;font-size:14px;padding-bottom:12px;"><a href="${esc(withRef(m.freeUrl, 'trial-email'))}" style="color:${NAVY};font-weight:700;">Not ready? Keep studying free</a></div>`,
    footer: 'You’re getting this once, because your free trial is ending. Nothing is charged when it ends.' +
      `<br><a href="${esc(unsub)}" style="color:${MUTED};">Stop LevlPrep emails</a>. No sign-in needed.` + postalLine(),
  });
}

export function renderTrialText(m, unsub) {
  const hi = firstName(m.name);
  return (hi ? `Hi ${hi},\n\n` : '') + `${m.title}\n\n` +
    (m.stat ? `You answered ${m.stat.n} ${m.stat.n === 1 ? 'question' : 'questions'} in ${m.stat.course} during your trial.\n\n` : `${m.body}\n\n`) +
    `Keep going with Premium: ${m.checks.join(', ')}.\n\n${m.cta}: ${withRef(m.url, 'trial-email')}\n${m.terms}\n\n` +
    `Not ready? Keep studying free: ${withRef(m.freeUrl, 'trial-email')}\n\n---\n` +
    `You're getting this once, because your free trial is ending. Nothing is charged when it ends.\nStop LevlPrep emails: ${unsub}` +
    (POSTAL_ADDRESS ? `\nLevlPrep, ${POSTAL_ADDRESS}` : '');
}

export async function sendTrialEndingEmail(env, { to, unsubToken, ...m }) {
  const unsub = `${apiUrl(env)}/api/unsubscribe?t=${encodeURIComponent(unsubToken)}`;
  const res = await timedFetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: personalFrom(env),
      reply_to: REPLY_TO,
      to: [to],
      subject: m.title,
      html: renderTrial(m, unsub),
      text: renderTrialText(m, unsub),
      headers: {
        'List-Unsubscribe': `<${unsub}>`,
        'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
      },
    }),
  });
  const outcome = await resendOutcome(res);
  return { ok: outcome === 'ok', gone: outcome === 'gone', config: outcome === 'config', status: res.status };
}

/* Shared by both channels: back off an hour, and after MAX_FAILURES in a
   row give up on the row. Rows from before the failures column existed
   (the migration not yet applied) keep their slot, as they always did. */
export async function recordFailure(env, where, row, now) {
  if (!('failures' in row)) return;
  const failures = (row.failures || 0) + 1;
  if (failures >= MAX_FAILURES) {
    await sb(env, where, { method: 'DELETE' });
    return;
  }
  await sb(env, where, {
    method: 'PATCH',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({ failures, next_send_at: new Date(now + RETRY_AFTER_MS).toISOString() }),
  });
}
