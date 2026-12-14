/** Site-wide settings that come from the environment (see .env.example). */

/** Where Learners can write about privacy or their data. Shown on /privacy once set. */
export const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL || null;

/** Cloudflare Web Analytics site token. No cookies, so no cookie banner. Off when unset. */
export const analyticsToken = process.env.NEXT_PUBLIC_CF_ANALYTICS_TOKEN || null;
