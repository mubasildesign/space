import { json, getSite } from '../../_lib.js';
export const onRequestGet = async ({ env }) => json(await getSite(env));
export async function onRequestPut({ request, env }) {
  const b = await request.json(), s = { name: String(b.name || '').trim().slice(0, 60), headline: String(b.headline || '').trim().slice(0, 80), tagline: String(b.tagline || '').trim().slice(0, 160), showStatus: b.showStatus !== false };
  if (!s.name) return json({ error: 'Add a name for the site.' }, 400);
  await env.DB.prepare("INSERT INTO settings (key, value) VALUES ('site', ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(JSON.stringify(s)).run();
  return json(s);
}
