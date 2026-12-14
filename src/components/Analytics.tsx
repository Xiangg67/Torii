import { analyticsToken } from "@/site";

/** Cloudflare Web Analytics: page views counted without cookies or tracking across sites. */
export function Analytics() {
  if (!analyticsToken) return null;
  return (
    <script
      defer
      src="https://static.cloudflareinsights.com/beacon.min.js"
      data-cf-beacon={JSON.stringify({ token: analyticsToken, spa: true })}
    />
  );
}
