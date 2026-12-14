"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { useAccount } from "@/account/AccountProvider";
import { SignInForm } from "./SignInForm";

const button = "rounded-xl px-5 py-3 font-semibold";
const primary = `${button} bg-accent text-on-accent hover:brightness-110 disabled:opacity-50`;
const secondary = `${button} border border-line font-medium hover:bg-accent/10 disabled:opacity-50`;
const card = "rounded-2xl border border-line bg-paper-raised p-6";

/**
 * /account: sign in, or see sync status, sign out and delete the Account.
 * `progress` (Export and Import) goes before Delete my Account.
 */
export function AccountPanel({ progress }: { progress?: ReactNode }) {
  const account = useAccount();

  if (!account.enabled) {
    return (
      <div className="space-y-6">
        <div className={card}>
          <p>Accounts aren&apos;t switched on for this copy of Torii. Your progress is saved in this browser.</p>
        </div>
        {progress}
      </div>
    );
  }
  if (account.loading) {
    return (
      <div className="space-y-6">
        <p className="py-10 text-center text-ink-soft">Checking whether you&apos;re signed in…</p>
        {progress}
      </div>
    );
  }
  if (!account.user) {
    return (
      <div className="space-y-6">
        <div className={card}>
          <h2 className="text-xl font-semibold">Sign in or create an Account</h2>
          <p className="mt-2 text-ink-soft">
            You don&apos;t need an Account to study. One keeps your progress safe and in step on every device you use. Your progress in
            this browser joins your Account when you sign in; nothing is lost.
          </p>
          <div className="mt-5">
            <SignInForm />
          </div>
        </div>
        {progress}
      </div>
    );
  }
  return <SignedIn progress={progress} />;
}

function SignedIn({ progress }: { progress?: ReactNode }) {
  const account = useAccount();
  const [signingOut, setSigningOut] = useState<"idle" | "busy" | { unsent: number }>("idle");
  const [deleting, setDeleting] = useState<"idle" | "confirm" | "busy" | "failed">("idle");
  const [confirmText, setConfirmText] = useState("");

  const statusText = {
    idle: "Not synced yet",
    syncing: "Syncing…",
    synced: account.lastSyncedAt ? `Synced at ${account.lastSyncedAt.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}` : "Synced",
    offline: "Couldn't reach Torii's server. Your progress is safe here and syncs when you're back online.",
    "other-account": "",
  }[account.status];

  async function signOut(force = false) {
    setSigningOut("busy");
    const done = await account.signOut(force);
    if (!done) setSigningOut({ unsent: await account.unsentReviews() });
  }

  async function deleteAccount() {
    setDeleting("busy");
    try {
      await account.deleteAccount();
    } catch {
      setDeleting("failed");
    }
  }

  if (account.status === "other-account") {
    return (
      <div className="space-y-6">
        <div className={card} role="alert">
          <h2 className="text-xl font-semibold">This device has progress from another Account</h2>
          <p className="mt-2 text-ink-soft">
            Some Reviews on this device belong to a different Account and haven&apos;t been sent to it yet. To keep them, sign out, sign
            in to that Account and let it sync. You can also export them first. Nothing has been changed.
          </p>
          <button type="button" className={`mt-4 ${secondary}`} onClick={() => signOut(true)}>
            Sign out of {account.user?.email}
          </button>
        </div>
        {progress}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className={card}>
        <p className="text-sm text-ink-soft">Signed in as</p>
        <p className="text-xl font-semibold break-all">{account.user?.email}</p>
        <p className="mt-3 text-sm" role="status">
          <span
            aria-hidden
            className={`mr-2 inline-block h-2 w-2 rounded-full ${account.status === "synced" ? "bg-good" : account.status === "offline" ? "bg-bad" : "bg-line"}`}
          />
          {statusText}
        </p>
        {account.merged > 0 && (
          <p className="mt-3 rounded-xl bg-good/10 px-4 py-3 text-sm">
            {account.merged.toLocaleString()} Reviews you made on this device as a Guest are now in your Account.
          </p>
        )}
        <div className="mt-5 flex flex-wrap gap-3">
          <button type="button" className={secondary} onClick={() => account.syncNow()} disabled={account.status === "syncing"}>
            Sync now
          </button>
          <button type="button" className={secondary} onClick={() => signOut()} disabled={signingOut === "busy"}>
            Sign out
          </button>
          <Link href="/review" className={primary}>
            Review Queue
          </Link>
        </div>
        {typeof signingOut === "object" && (
          <div className="mt-5 rounded-xl border border-bad/40 p-4" role="alert">
            <p>
              {signingOut.unsent.toLocaleString()} Reviews on this device haven&apos;t reached your Account yet, probably because
              you&apos;re offline. Signing out now would lose them.
            </p>
            <div className="mt-3 flex flex-wrap gap-3">
              <button type="button" className={secondary} onClick={() => setSigningOut("idle")}>
                Stay signed in
              </button>
              <button type="button" className={`${button} border border-bad/50 font-medium text-bad`} onClick={() => signOut(true)}>
                Sign out and lose them
              </button>
            </div>
          </div>
        )}
        <p className="mt-5 text-sm text-ink-soft">Signing out removes your progress from this device. It stays in your Account.</p>
      </div>

      {progress}

      <div className={card}>
        <h2 className="text-lg font-semibold">Delete my Account</h2>
        <p className="mt-2 text-sm text-ink-soft">
          Deletes your Account and all its progress from Torii&apos;s server, and from this device. This can&apos;t be undone. Problem
          Reports you sent are kept, without your Account.
        </p>
        {deleting === "idle" ? (
          <button type="button" className={`mt-4 ${button} border border-bad/50 font-medium text-bad hover:bg-bad/10`} onClick={() => setDeleting("confirm")}>
            Delete my Account…
          </button>
        ) : (
          <form
            className="mt-4 space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (confirmText === "DELETE") deleteAccount();
            }}
          >
            <label htmlFor="confirm-delete" className="block text-sm">
              Type <strong>DELETE</strong> to confirm
            </label>
            <input
              id="confirm-delete"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              autoComplete="off"
              className="w-full rounded-xl border border-line bg-paper px-4 py-2.5"
            />
            {deleting === "failed" && (
              <p role="alert" className="text-sm text-bad">
                Couldn&apos;t delete your Account. Check your connection and try again.
              </p>
            )}
            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={confirmText !== "DELETE" || deleting === "busy"}
                className={`${button} bg-bad font-semibold text-paper disabled:opacity-50`}
              >
                Delete my Account for good
              </button>
              <button type="button" className={secondary} onClick={() => setDeleting("idle")}>
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
