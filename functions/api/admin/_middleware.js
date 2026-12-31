import { json, isAdmin } from '../../_lib.js';
// Everything under /api/admin needs the login cookie.
export async function onRequest({ request, env, next }) {
  if (!(await isAdmin(request, env))) return json({ error: 'Please log in.' }, 401);
  return next();
}
