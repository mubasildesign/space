# Mubasil’s Space

A desktop, an app list and a small CMS for your tools. Runs on Cloudflare Pages with a D1 database.

- Site: `/`
- CMS: `/admin`
- Public app list: `/api/tools`

## Put it live

You need Node.js 20 or newer. Run these in this folder.

1. `npm install`
2. `npx wrangler login`
3. `npx wrangler d1 create toolbox`, then paste the `database_id` it prints into `wrangler.toml`
4. `npm run db:live` creates the tables and adds your first 11 apps. Run it once only.
5. `npm run deploy`, and create a new project named `toolbox` when it asks
6. `npx wrangler pages secret put ADMIN_PASSWORD`, and type a long password
7. `npm run deploy` again, so the site picks up the password

Open the `pages.dev` address it prints and add `/admin` to log in.

## Use space.mubasil.me

1. Cloudflare: Workers & Pages > toolbox > Custom domains > add `space.mubasil.me`
2. Hostinger DNS: add a CNAME record named `space`, pointing to your `pages.dev` address

Do them in that order. Your other subdomains are not touched.

## Add an app

Open `/admin`, paste the app's link and press Continue. Check what it filled in, then press Publish.

- The wallpaper is `public/silk.js`. Its colours are the list at the top; add, remove or reorder them there.
- Visitors can drag folders anywhere. Their browser remembers the spots, and "Tidy up" lines them up again.
- Nothing is featured by default. To feature an app, turn on "Feature it as the big card on top" in its edit screen. If several have it on, the first one in your list is used.
- An app can sit in several folders. Type a new folder name in the CMS to make one.
- The dock shows up to nine apps.
- "New" shows on an app for 21 days after you add it.

## Tools that run inside a window

"Run it inside a window" opens the real tool on the desktop. The CMS checks this for you when you paste a link. A site that sends `X-Frame-Options` or a `frame-ancestors` rule will refuse.

Tadaa refuses today because `public/_headers` in its repo has `X-Frame-Options: DENY`. To allow only this site, replace that line with:

`Content-Security-Policy: frame-ancestors 'self' https://space.mubasil.me`

Then turn on "Run it inside a window" for Tadaa.

## Live previews

The first 11 apps have a small moving preview in `public/art.js` and `public/art.css`, matched by page link. If you change an app's page link, change its key there too. New apps get a moving stack of their icon, so they need no code.

## Show the list on mubasil.me

Paste `framer/ToolboxList.tsx` into a new Framer code component. It updates when you publish.

## Run it on your computer

1. Create a file named `.dev.vars` containing `ADMIN_PASSWORD=anything`
2. `npm run db:local`
3. `npm run dev`

Changing the CMS password logs everyone out.
