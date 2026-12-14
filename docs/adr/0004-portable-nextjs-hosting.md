# Next.js on Vercel, kept portable to Cloudflare Pages

Torii is built with Next.js and hosted on Vercel's free tier for now. Before Torii starts charging, it is likely to move to Cloudflare Pages, because Vercel's free tier forbids commercial use. So we use only standard Next.js features, no Vercel-only services (Vercel Analytics, KV, Blob, Edge Config, Vercel image optimisation), and images are optimised at build time. Torii launches on its free `vercel.app` address. A custom domain is added before the move to Cloudflare Pages and before Torii charges anything, so the public address changes only once, while there are still few Learners.

## Consequences

- A feature that only works on Vercel counts as a bug, even if it works today.
- When the custom domain is added: redirect the `vercel.app` address to it, and add it to the Supabase and Google sign-in settings. Guests' progress is stored per address in the browser, so Guests need a way to carry their progress over (export and import, or creating an Account first).
