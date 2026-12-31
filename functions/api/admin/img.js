import { json } from '../../_lib.js';
export async function onRequestPost({ request, env }) {
  const type = request.headers.get('content-type') || '';
  if (!['image/webp', 'image/jpeg', 'image/png'].includes(type)) return json({ error: 'Use a PNG, JPG or WebP image.' }, 400);
  const body = await request.arrayBuffer();
  if (!body.byteLength || body.byteLength > 1.5e6) return json({ error: 'That image is too large.' }, 400);
  const id = crypto.randomUUID();
  await env.DB.prepare('INSERT INTO images (id, type, body) VALUES (?, ?, ?)').bind(id, type, body).run();
  return json({ url: '/api/img/' + id });
}
