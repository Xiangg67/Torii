"use client";

import { useState } from "react";
import { authCallbackUrl, googleSignInEnabled, supabase } from "@/account/supabase";

/**
 * Email sign-in: Torii emails a link and a 6-digit code. The link works in
 * this browser; the code works anywhere (say, email read on a phone).
 * New Learners get an Account the first time they sign in.
 */
const OFFLINE = "Couldn't reach Torii's server. Check your connection and try again.";

function describe(error: { message: string; status?: number }): string {
  if (error.status === 429) return "Too many sign-in emails just now. Please wait a minute and try again.";
  if (!error.status || /fetch|network/i.test(error.message)) return OFFLINE;
  return error.message;
}

export function SignInForm() {
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function sendEmail(e: React.FormEvent) {
    e.preventDefault();
    const db = supabase();
    if (!db) return;
    setBusy(true);
    setError(null);
    const address = email.trim();
    const { error } = await db.auth.signInWithOtp({ email: address, options: { emailRedirectTo: authCallbackUrl(), shouldCreateUser: true } });
    setBusy(false);
    if (error) setError(describe(error));
    else setSentTo(address);
  }

  async function checkCode(e: React.FormEvent) {
    e.preventDefault();
    const db = supabase();
    if (!db || !sentTo) return;
    setBusy(true);
    setError(null);
    const { error } = await db.auth.verifyOtp({ email: sentTo, token: code.trim(), type: "email" });
    setBusy(false);
    if (error) setError(!error.status || /fetch/i.test(error.message) ? OFFLINE : "That code didn't work. Check it, or send a new email.");
  }

  async function google() {
    const db = supabase();
    if (!db) return;
    const { error } = await db.auth.signInWithOAuth({ provider: "google", options: { redirectTo: authCallbackUrl() } });
    if (error) setError(describe(error));
  }

  const input = "w-full rounded-xl border border-line bg-paper px-4 py-3 text-lg focus:border-accent focus:outline-none";
  const primary = "rounded-xl bg-accent px-5 py-3 font-semibold text-on-accent hover:brightness-110 disabled:opacity-50";

  return (
    <div className="space-y-5">
      {!sentTo ? (
        <form onSubmit={sendEmail} className="space-y-3">
          <label htmlFor="email" className="block text-sm font-medium">
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={input}
          />
          <button type="submit" disabled={busy} className={primary}>
            Email me a sign-in link
          </button>
        </form>
      ) : (
        <form onSubmit={checkCode} className="space-y-3">
          <p role="status">
            We&apos;ve emailed <strong className="break-all">{sentTo}</strong>. Open the link in this browser, or type the 6-digit code from
            the email here.
          </p>
          <label htmlFor="code" className="block text-sm font-medium">
            Code
          </label>
          <input
            id="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            maxLength={6}
            required
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            className={`${input} tracking-[0.4em]`}
          />
          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={busy || code.length !== 6} className={primary}>
              Sign in
            </button>
            <button
              type="button"
              onClick={() => {
                setSentTo(null);
                setCode("");
              }}
              className="rounded-xl border border-line px-5 py-3 font-medium hover:bg-accent/10"
            >
              Use another email
            </button>
          </div>
        </form>
      )}

      {error && (
        <p role="alert" className="text-bad">
          {error}
        </p>
      )}

      {googleSignInEnabled && !sentTo && (
        <>
          <p className="text-center text-sm text-ink-soft">or</p>
          <button type="button" onClick={google} className="w-full rounded-xl border border-line px-5 py-3 font-medium hover:bg-accent/10">
            Continue with Google
          </button>
        </>
      )}
    </div>
  );
}
