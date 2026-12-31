import { json } from '../../_lib.js';
// Reads a public page's name, description, icon and share image, so the form starts filled in.
const get = (u, accept) => fetch(u, { headers: { accept, 'user-agent': 'Mozilla/5.0 (compatible; ToolboxImporter/1.0)' }, signal: AbortSignal.timeout(8000) });
async function save(env, u, max) {
  try {
    const r = await get(u, 'image/*'), type = (r.headers.get('content-type') || '').split(';')[0];
    if (!r.ok || !['image/webp', 'image/jpeg', 'image/png'].includes(type)) return '';
    const body = await r.arrayBuffer(); if (!body.byteLength || body.byteLength > max) return '';
    const id = crypto.randomUUID(); await env.DB.prepare('INSERT INTO images (id, type, body) VALUES (?, ?, ?)').bind(id, type, body).run();
    return '/api/img/' + id;
  } catch { return ''; }
}
export async function onRequestPost({ request, env }) {
  let url; try { url = new URL((await request.json()).url); } catch { return json({ error: 'That does not look like a link.' }, 400); }
  if (!/^https?:$/.test(url.protocol)) return json({ error: 'Use a link that starts with https://' }, 400);
  let page; try { page = await get(url.href, 'text/html'); } catch { return json({ error: 'That page did not answer. Fill in the form yourself.' }, 502); }
  if (!page.ok) return json({ error: `That page answered with an error (${page.status}). Fill in the form yourself.` }, 502);
  const m = {}; let title = '', icon = '';
  const meta = { element(el) { const k = (el.getAttribute('property') || el.getAttribute('name') || '').toLowerCase(), v = el.getAttribute('content'); if (k && v && !m[k]) m[k] = v; } };
  await new HTMLRewriter().on('meta', meta).on('head title', { text(t) { title += t.text; } })
    .on('link[rel="apple-touch-icon"]', { element(el) { icon ||= el.getAttribute('href') || ''; } })
    .on('link[rel="icon"][type="image/png"]', { element(el) { icon ||= el.getAttribute('href') || ''; } }).transform(page).arrayBuffer();
  const text = s => String(s || '').replace(/&amp;/g, '&').replace(/&#0?39;|&rsquo;/g, '’').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
  const abs = u => { try { return new URL(u, page.url || url).href; } catch { return ''; } };
  const ic = icon ? await save(env, abs(text(icon)), 4e5) : '';
  const csp = page.headers.get('content-security-policy') || '';
  const run = url.protocol === 'https:' && !page.headers.get('x-frame-options') && !/frame-ancestors/i.test(csp);
  return json({ run, name: text(m['og:title'] || title).split(/\s+[-|–—·:]\s+|:\s/)[0].slice(0, 60), line: text(m['og:description'] || m.description).slice(0, 160), icon: ic });
}
