"use client";

import Link from "next/link";
import { useAccount } from "@/account/AccountProvider";

/** In the top bar: "Sign in" for Guests, "Account" (with a sync dot) when signed in. */
export function AccountLink() {
  const account = useAccount();
  if (!account.enabled) return null;
  const signedIn = Boolean(account.user);
  return (
    <Link
      href="/account"
      className="flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-sm font-medium text-ink-soft transition-colors hover:text-ink"
    >
      {signedIn && (
        <span
          aria-hidden
          className={`h-1.5 w-1.5 rounded-full ${account.status === "offline" ? "bg-bad" : account.status === "synced" ? "bg-good" : "bg-line"}`}
        />
      )}
      {account.loading ? "Account" : signedIn ? "Account" : "Sign in"}
    </Link>
  );
}
