import { json, sign, same } from '../_lib.js';
const WAIT = 15 * 60e3, TRIES = 8, WEEK = 7 * 864e5;
export async function onRequestPost({ request, env }) {
  if (!env.ADMIN_PASSWORD) return json({ error: 'Set ADMIN_PASSWORD in Cloudflare first.' }, 500);
  const ip = request.headers.get('cf-connecting-ip') || 'local', now = Date.now();
  await env.DB.prepare('DELETE FROM attempts WHERE at < ?').bind(now - WAIT).run();
  const { n } = await env.DB.prepare('SELECT COUNT(*) n FROM attempts WHERE ip=?').bind(ip).first();
  if (n >= TRIES) return json({ error: 'Too many tries. Wait 15 minutes.' }, 429);
  const { password = '' } = await request.json().catch(() => ({}));
  if (!same(await sign('login', String(password)), await sign('login', env.ADMIN_PASSWORD))) {
    await env.DB.prepare('INSERT INTO attempts (ip, at) VALUES (?, ?)').bind(ip, now).run();
    return json({ error: 'That password is not right.' }, 401);
  }
  const exp = now + WEEK, secure = new URL(request.url).protocol === 'https:' ? ' Secure;' : '';
  return json({ ok: true }, 200, { 'set-cookie': `toolbox=${exp}.${await sign(env.ADMIN_PASSWORD, 'session:' + exp)}; Path=/; HttpOnly;${secure} SameSite=Strict; Max-Age=${WEEK / 1000}` });
}
export const onRequestDelete = () => json({ ok: true }, 200, { 'set-cookie': 'toolbox=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0' });
