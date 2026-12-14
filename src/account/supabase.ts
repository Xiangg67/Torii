/**
 * The Supabase client, in the browser only: pages stay static (ADR 0004), and
 * sign-in uses the PKCE flow. Without NEXT_PUBLIC_SUPABASE_URL and
 * NEXT_PUBLIC_SUPABASE_ANON_KEY the site runs Guest-only.
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const accountsEnabled = Boolean(url && anonKey);
/** Show "Continue with Google" only once the provider is set up (see README). */
export const googleSignInEnabled = accountsEnabled && process.env.NEXT_PUBLIC_GOOGLE_SIGN_IN === "1";

let client: SupabaseClient | null = null;

export function supabase(): SupabaseClient | null {
  if (!accountsEnabled || typeof window === "undefined") return null;
  client ??= createClient(url!, anonKey!, {
    auth: { flowType: "pkce", persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: "torii-auth" },
  });
  return client;
}

export const authCallbackUrl = () => `${window.location.origin}/auth/callback`;
