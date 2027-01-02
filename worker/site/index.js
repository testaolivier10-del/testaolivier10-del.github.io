/* Runs only when no static file matched the request exactly (assets come
   first, so ordinary page and file loads never reach this). Recreates the URL
   rules GitHub Pages had, so no existing link changes. */
const HAS_EXT = /\/[^/]*\.[a-z0-9]+$/i;
import { fromDatacenter } from '../src/umami.js';
import { MORE_FILE } from './more-files.js';

/* PostHog, first party (docs/tracking-plan.md). levlprep.com/ingest/* is forwarded to PostHog's US cloud, the way
   PostHog's own Cloudflare proxy guide does it: /ingest/static/* and /ingest/array/* (the script, its lazy parts and
   the project config) from us-assets.i.posthog.com, everything else (events, recordings, surveys) to
   us.i.posthog.com. Same origin, so every page's CSP ('self') already allows it and ad blockers do not drop
   students. Events from data-center networks and bot user agents are answered 204 and never forwarded, the same
   filter the Umami proxy uses (worker/src/umami.js). Cookies are never forwarded. */
const PH_API = 'us.i.posthog.com';
const PH_ASSETS = 'us-assets.i.posthog.com';
const BOT_UA = /HeadlessChrome|PhantomJS|Playwright|Puppeteer|Lighthouse|PageSpeed|GTmetrix|Prerender|Google-Safety|externalagent|Web Preview|bot\b|crawler|spider/i;

export async function posthogProxy(request, url, fetchImpl = fetch) {
  const rest = url.pathname.slice('/ingest'.length) || '/';
  const isAsset = rest.startsWith('/static/') || rest.startsWith('/array/');
  const sends = request.method !== 'GET' && request.method !== 'HEAD';
  if (request.method === 'OPTIONS') return new Response(null, { status: 204 });
  if (sends && (fromDatacenter(request) || BOT_UA.test(request.headers.get('User-Agent') || ''))) {
    return new Response(null, { status: 204 });
  }
  const host = isAsset ? PH_ASSETS : PH_API;
  const headers = new Headers(request.headers);
  headers.delete('cookie');
  headers.delete('host');
  const ip = request.headers.get('CF-Connecting-IP');
  if (ip) headers.set('X-Forwarded-For', ip);
  return fetchImpl('https://' + host + rest + url.search, {
    method: request.method,
    headers,
    body: sends ? request.body : undefined,
    redirect: 'follow',
  });
}

/* The free unit test pages (/<course>/unit-tests/<unit>.html) were removed in every AP® course (owner
   2026-12-20); a unit test is taken in Practice (pick the unit) or as the timed unit test in Exams. Their old
   addresses go to that unit's practice, permanently. The file name was the unit id. */
const UNIT_TEST = /^\/(bio|calculus|calculus-bc|chem|environmental-science|human-geography|macroeconomics|microeconomics|physics|precalculus|psychology|statistics)\/unit-tests\/([a-z0-9-]+)\.html$/;
export function unitTestRedirect(pathname) {
  const m = UNIT_TEST.exec(pathname);
  return m ? `/${m[1]}/practice.html?unit=${m[2]}` : null;
}

async function asset(env, request, pathname) {
  const url = new URL(request.url);
  url.pathname = pathname;
  const r = await env.ASSETS.fetch(new Request(url, request));
  return r.status === 200 ? r : null;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const p = url.pathname;
    if (p === '/ingest' || p.startsWith('/ingest/')) return posthogProxy(request, url);
    if (request.method === 'GET' || request.method === 'HEAD') {
      const ut = unitTestRedirect(p);
      if (ut) return Response.redirect(url.origin + ut, 301);
      // Files kept in the second static Worker (docs/premium-vault.md, "File limit").
      const file = HAS_EXT.test(p) ? p : p + '.html';
      if (env.MORE && MORE_FILE.test(file.slice(1))) {
        url.pathname = file;
        const r = await env.MORE.fetch(new Request(url, request));
        url.pathname = p;
        if (r.status < 400) return r;
      }
      if (p.endsWith('/')) {
        const r = await asset(env, request, p + 'index.html');
        if (r) return r;
      } else if (!HAS_EXT.test(p)) {
        const page = await asset(env, request, p + '.html');
        if (page) return page;
        if (await asset(env, request, p + '/index.html')) {
          url.pathname = p + '/';
          return Response.redirect(url.toString(), 301);
        }
      }
    }
    const nf = await asset(env, request, '/404.html');
    return new Response(nf ? nf.body : 'Not found', { status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  },
};
