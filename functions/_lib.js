// Shared helpers. Files starting with _ are not routes.
export const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...headers } });

const enc = new TextEncoder();
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
export async function sign(secret, text) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', key, enc.encode(text)));
}
export function same(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
export async function isAdmin(request, env) {
  if (!env.ADMIN_PASSWORD) return false;
  const c = /(?:^|;\s*)toolbox=(\d+)\.([0-9a-f]{64})/.exec(request.headers.get('cookie') || '');
  return !!c && Number(c[1]) > Date.now() && same(c[2], await sign(env.ADMIN_PASSWORD, 'session:' + c[1]));
}

const row = r => ({ ...JSON.parse(r.data), slug: r.slug, status: r.status });
export async function listTools(env, all = false) {
  const q = `SELECT slug,status,data FROM tools ${all ? '' : "WHERE status='live'"} ORDER BY pos, rowid`;
  return (await env.DB.prepare(q).all()).results.map(row);
}

const str = (v, n) => String(v ?? '').trim().slice(0, n);
const lines = (v, n, len) => (Array.isArray(v) ? v : []).map(x => str(x, len)).filter(Boolean).slice(0, n);
const file = v => /^(\/api\/img\/|covers\/|icons\/)[\w.-]+$/.test(v) ? v : '';
export async function getSite(env) {
  const r = await env.DB.prepare("SELECT value FROM settings WHERE key='site'").first();
  return r ? JSON.parse(r.value) : {};
}
export function clean(t) {
  const slug = str(t.slug || t.name, 60).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const stage = ['live', 'experiment', 'in-progress'].includes(t.stage) ? t.stage : '';
  const out = {
    name: str(t.name, 60), type: str(t.type, 40), folders: lines(t.folders, 12, 40), cat: lines(t.folders, 1, 40)[0] || str(t.cat, 40) || 'Tools', line: str(t.line, 160), about: str(t.about, 800),
    color: /^#[0-9a-f]{6}$/i.test(t.color) ? t.color : '#dfe5fb',
    points: lines(t.points, 8, 140), tags: lines(t.tags, 8, 30),
    cover: file(t.cover), icon: file(t.icon), dock: !!t.dock, run: !!t.run, feat: !!t.feat, stage, showStage: t.showStage !== false, hideNew: !!t.hideNew, newUntil: /^\d{4}-\d\d-\d\d$/.test(t.newUntil) ? t.newUntil : '', added: /^\d{4}-\d\d-\d\d$/.test(t.added) ? t.added : '', links: (Array.isArray(t.links) ? t.links : []).map(l => ({ label: str(l.label, 40), url: str(l.url, 500) })).filter(l => l.label && /^https?:\/\//i.test(l.url)).slice(0, 8),
  };
  const error = !out.name ? 'Add a name.' : !slug ? 'Use some English letters or numbers in the page link.' : !out.line ? 'Add the one line that says what it does.' : '';
  return { slug, data: out, status: t.status === 'live' ? 'live' : 'draft', error };
}
