export async function onRequestGet({ params, env }) {
  const r = await env.DB.prepare('SELECT type, body FROM images WHERE id=?').bind(params.id).first();
  if (!r) return new Response('Not found', { status: 404 });
  return new Response(new Uint8Array(r.body), { headers: { 'content-type': r.type, 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff', 'access-control-allow-origin': '*' } });
}
