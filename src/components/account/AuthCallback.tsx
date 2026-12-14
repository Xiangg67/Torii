"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "@/account/supabase";

/**
 * Where sign-in links and Google send the Learner back. The Supabase client
 * finishes signing in from the address (PKCE), then it's on to /account.
 */
export function AuthCallback() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const db = supabase();
    let live = true;
    (async () => {
      const params = new URLSearchParams(window.location.search);
      const problem = params.get("error_description");
      if (problem) throw new Error(problem);
      if (!db) throw new Error("Accounts aren't switched on.");
      const { data, error } = await db.auth.getSession();
      if (error) throw error;
      if (!data.session) throw new Error("This sign-in link has expired or was opened in a different browser.");
      if (live) router.replace("/account");
    })().catch((e: unknown) => live && setError(e instanceof Error ? e.message : String(e)));
    return () => {
      live = false;
    };
  }, [router]);

  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center">
      {error ? (
        <>
          <p role="alert" className="text-lg">
            Couldn&apos;t sign you in: {error}
          </p>
          <p className="mt-2 text-ink-soft">You can type the 6-digit code from the email instead, or send a new one.</p>
          <Link href="/account" className="mt-6 inline-block rounded-xl bg-accent px-5 py-3 font-semibold text-on-accent">
            Back to sign-in
          </Link>
        </>
      ) : (
        <p className="text-ink-soft">Signing you in…</p>
      )}
    </div>
  );
}
