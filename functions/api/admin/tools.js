import { json, listTools, clean } from '../../_lib.js';
export const onRequestGet = async ({ env }) => json(await listTools(env, true));

// Add (no "old") or edit (old = the slug being edited)
export async function onRequestPut({ request, env }) {
  const { old, tool } = await request.json();
  const t = clean(tool || {});
  if (t.error) return json({ error: t.error }, 400);
  if (t.slug !== old && await env.DB.prepare('SELECT 1 FROM tools WHERE slug=?').bind(t.slug).first())
    return json({ error: 'Another app already uses that page link.' }, 409);
  if (!old) t.data.added = new Date().toISOString().slice(0, 10);
  const data = JSON.stringify(t.data);
  if (old) {
    const r = await env.DB.prepare('UPDATE tools SET slug=?, status=?, data=? WHERE slug=?').bind(t.slug, t.status, data, old).run();
    if (!r.meta.changes) return json({ error: 'That app no longer exists.' }, 404);
  } else {
    await env.DB.prepare('INSERT INTO tools (slug, pos, status, data) VALUES (?, (SELECT COALESCE(MIN(pos),0)-1 FROM tools), ?, ?)').bind(t.slug, t.status, data).run();
  }
  return json({ ok: true, slug: t.slug });
}
// Save the order
export async function onRequestPost({ request, env }) {
  const { order } = await request.json();
  if (!Array.isArray(order) || !order.length) return json({ error: 'No order sent.' }, 400);
  await env.DB.batch(order.map((s, i) => env.DB.prepare('UPDATE tools SET pos=? WHERE slug=?').bind(i, String(s))));
  return json({ ok: true });
}
export async function onRequestDelete({ request, env }) {
  await env.DB.prepare('DELETE FROM tools WHERE slug=?').bind(new URL(request.url).searchParams.get('slug') || '').run();
  return json({ ok: true });
}
