import { json, listTools } from '../_lib.js';
// Public list. mubasil.me (Framer) reads this too.
export const onRequestGet = async ({ env }) =>
  json(await listTools(env), 200, { 'access-control-allow-origin': '*', 'cache-control': 'public, max-age=60' });
