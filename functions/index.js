import { listTools, getSite } from './_lib.js';
// Serves the shop with the latest tools already inside the page, so search engines see them too.
export async function onRequestGet({ env, next }) {
  const page = await next();
  let tools, site;
  try { [tools, site] = await Promise.all([listTools(env), getSite(env)]); } catch (err) { console.error('DB not ready, showing the starter list', err); return page; }
  const esc = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
  const fallback = '<noscript><ul>' + tools.map(t => `<li><a href="${esc(t.links[0]?.url || '#')}">${esc(t.name)}</a>: ${esc(t.line)}</li>`).join('') + '</ul></noscript>';
  const out = new HTMLRewriter()
    .on('script#data', { element(el) { el.setInnerContent(JSON.stringify(tools).replace(/</g, '\\u003c'), { html: true }); } })
    .on('script#site', { element(el) { el.setInnerContent(JSON.stringify(site).replace(/</g, '\\u003c'), { html: true }); } })
    .on('title', { element(el) { if (site.name) el.setInnerContent(site.name); } })
    .on('#grid', { element(el) { el.after(fallback, { html: true }); } })
    .transform(page);
  const res = new Response(out.body, out);
  res.headers.set('cache-control', 'no-cache');
  res.headers.delete('etag');
  return res;
}
