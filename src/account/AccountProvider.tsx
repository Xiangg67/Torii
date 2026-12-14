"use client";

import type { Session } from "@supabase/supabase-js";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { PROGRESS_SAVED, REPORT_SAVED } from "@/progress/events";
import { guestStore } from "@/progress/indexedDbStore";
import { problemReportOutbox } from "@/reports/outbox";
import { sendProblemReports } from "@/reports/send";
import { openSyncGate } from "./gate";
import { supabaseRemote } from "./remote";
import { accountsEnabled, supabase } from "./supabase";
import { syncProgress, type SyncResult } from "./sync";

export type SyncStatus = "idle" | "syncing" | "synced" | "offline" | "other-account";

export interface AccountState {
  /** Accounts are switched on for this copy of the site. */
  enabled: boolean;
  /** Still finding out whether someone is signed in. */
  loading: boolean;
  user: { id: string; email: string | null } | null;
  status: SyncStatus;
  lastSyncedAt: Date | null;
  /** The last sync that merged a Guest's progress into the Account, to tell the Learner. */
  merged: number;
  syncNow: () => Promise<SyncResult | null>;
  /** Signs out and forgets this device's progress. Refuses (returns false) while Reviews are unsent, unless forced. */
  signOut: (force?: boolean) => Promise<boolean>;
  deleteAccount: () => Promise<void>;
  unsentReviews: () => Promise<number>;
}

const AccountContext = createContext<AccountState | null>(null);

export function useAccount(): AccountState {
  const value = useContext(AccountContext);
  if (!value) throw new Error("useAccount needs <AccountProvider>");
  return value;
}

/** Waits this long after a Review before syncing, so a session sends a few at a time. */
const SYNC_DELAY_MS = 5000;

export function AccountProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(accountsEnabled);
  const [status, setStatus] = useState<SyncStatus>("idle");
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);
  const [merged, setMerged] = useState(0);
  const running = useRef<Promise<SyncResult | null> | null>(null);
  const userId = session?.user.id ?? null;

  const syncNow = useCallback(async (): Promise<SyncResult | null> => {
    const db = supabase();
    if (!db || !userId) return null;
    // One sync at a time; a request during one waits for it and runs again.
    if (running.current) await running.current.catch(() => null);
    const run = (async () => {
      setStatus("syncing");
      try {
        const result = await syncProgress(await guestStore(), supabaseRemote(db), userId);
        if (result.status === "other-account") {
          setStatus("other-account");
        } else {
          setStatus("synced");
          setLastSyncedAt(new Date());
          if (result.guestReviewsMerged) setMerged(result.guestReviewsMerged);
        }
        return result;
      } catch {
        setStatus("offline");
        return null;
      }
    })();
    running.current = run;
    try {
      return await run;
    } finally {
      if (running.current === run) running.current = null;
    }
  }, [userId]);

  const sendReports = useCallback(async () => {
    const db = supabase();
    if (!db) return;
    try {
      await sendProblemReports(await problemReportOutbox(), db);
    } catch {
      // Offline: they stay in the outbox for next time.
    }
  }, []);

  // Who's signed in.
  useEffect(() => {
    const db = supabase();
    if (!db) return;
    let live = true;
    db.auth.getSession().then(({ data }) => {
      if (!live) return;
      setSession(data.session);
      setLoading(false);
      if (!data.session) openSyncGate();
    });
    const { data } = db.auth.onAuthStateChange((_event, s) => {
      if (live) setSession(s);
    });
    return () => {
      live = false;
      data.subscription.unsubscribe();
    };
  }, []);

  // Sync when someone signs in or the page loads, then after Reviews, when the tab is hidden, and when back online.
  useEffect(() => {
    if (!userId) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    syncNow().finally(openSyncGate);
    const soon = () => {
      clearTimeout(timer);
      timer = setTimeout(syncNow, SYNC_DELAY_MS);
    };
    const now = () => {
      clearTimeout(timer);
      syncNow();
    };
    const onHide = () => document.visibilityState === "hidden" && now();
    window.addEventListener(PROGRESS_SAVED, soon);
    window.addEventListener("online", now);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      clearTimeout(timer);
      window.removeEventListener(PROGRESS_SAVED, soon);
      window.removeEventListener("online", now);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [userId, syncNow]);

  // Problem Reports go out for Guests and Account holders alike.
  useEffect(() => {
    if (!accountsEnabled || loading) return;
    sendReports();
    window.addEventListener(REPORT_SAVED, sendReports);
    window.addEventListener("online", sendReports);
    return () => {
      window.removeEventListener(REPORT_SAVED, sendReports);
      window.removeEventListener("online", sendReports);
    };
  }, [loading, userId, sendReports]);

  const unsentReviews = useCallback(async () => (await (await guestStore()).pendingChanges()).reviews.length, []);

  const signOut = useCallback(
    async (force = false) => {
      const db = supabase();
      if (!db) return true;
      const result = await syncNow();
      // This device's progress belongs to a different Account: it isn't ours to remove.
      const othersData = result?.status === "other-account";
      if (!force && !othersData && (await unsentReviews()) > 0) return false;
      await db.auth.signOut({ scope: "local" });
      if (!othersData) await (await guestStore()).clearAll();
      setStatus("idle");
      setLastSyncedAt(null);
      setMerged(0);
      return true;
    },
    [syncNow, unsentReviews],
  );

  const deleteAccount = useCallback(async () => {
    const db = supabase();
    if (!db) return;
    const { error } = await db.rpc("delete_my_account");
    if (error) throw error;
    await db.auth.signOut({ scope: "local" });
    const store = await guestStore();
    const { accountId } = await store.getMeta();
    // Progress here that belongs to a different Account stays.
    if (!accountId || accountId === userId) await store.clearAll();
    setStatus("idle");
    setLastSyncedAt(null);
  }, [userId]);

  const value = useMemo<AccountState>(
    () => ({
      enabled: accountsEnabled,
      loading,
      user: session ? { id: session.user.id, email: session.user.email ?? null } : null,
      status,
      lastSyncedAt,
      merged,
      syncNow,
      signOut,
      deleteAccount,
      unsentReviews,
    }),
    [loading, session, status, lastSyncedAt, merged, syncNow, signOut, deleteAccount, unsentReviews],
  );

  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
}
