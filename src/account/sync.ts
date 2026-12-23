/**
 * Keeps this device's progress and the Account's in step. The same rule does
 * the Guest → Account merge on first sign-in: every Review is kept, and for
 * each Card the most recently reviewed copy wins (GLOSSARY: Guest, Account).
 */
import type { IndexedDbProgressStore, PendingChanges, RemoteChanges, SettingsChange } from "@/progress/indexedDbStore";

/** The Account's side, as the sync needs it (Supabase in the app, a fake in tests). */
export interface ProgressRemote {
  /** Sends changes; returns the server's time. */
  push(changes: Pick<PendingChanges, "cards" | "reviews" | "settings">): Promise<string>;
  /** Everything changed on the server since a time (all of it if null). */
  pull(since: string | null): Promise<RemoteChanges>;
  /** The Account's settings, or null if it has none yet. */
  accountSettings(): Promise<SettingsChange | null>;
}

export type SyncResult =
  | {
      status: "synced";
      pushedReviews: number;
      /** Something from the Account changed this device's progress. */
      pulled: boolean;
      /** Reviews this device made as a Guest that just joined the Account. */
      guestReviewsMerged: number;
    }
  /** This device holds unsent progress of a different Account: nothing was touched. */
  | { status: "other-account"; accountId: string };

const PUSH_BATCH = 1000;
/** Pulls look back a little, in case a slow write committed with an earlier timestamp. */
const PULL_OVERLAP_MS = 5 * 60 * 1000;

export async function syncProgress(store: IndexedDbProgressStore, remote: ProgressRemote, accountId: string): Promise<SyncResult> {
  const meta = await store.getMeta();
  if (meta.accountId && meta.accountId !== accountId) {
    if ((await store.pendingChanges(1)).reviews.length) return { status: "other-account", accountId: meta.accountId };
    // Everything here is already in the other Account: start this device afresh.
    await store.clearAll();
  }
  const firstSync = !meta.accountId || meta.accountId !== accountId;

  // An Account's own settings beat a newly joined device's, however recent those are.
  if (firstSync) {
    const settings = await remote.accountSettings();
    if (settings) await store.adoptAccountSettings(settings);
  }

  // Push, in batches, until nothing is waiting. The first push's time is the next pull's starting point.
  let serverTime: string | null = null;
  let pushedReviews = 0;
  for (;;) {
    const pending = await store.pendingChanges(PUSH_BATCH);
    if (serverTime && !pending.reviews.length && !pending.settings) break;
    const time = await remote.push(pending);
    serverTime ??= time;
    await store.markPushed(pending);
    pushedReviews += pending.reviews.length;
    if (pending.reviews.length < PUSH_BATCH && !(await store.pendingChanges(1)).reviews.length) break;
  }

  const since = firstSync || !meta.lastPulledAt ? null : new Date(Date.parse(meta.lastPulledAt) - PULL_OVERLAP_MS).toISOString();
  const pulled = await store.applyRemote(await remote.pull(since));
  await store.setMeta({ accountId, lastPulledAt: serverTime });

  return { status: "synced", pushedReviews, pulled, guestReviewsMerged: firstSync && !meta.accountId ? pushedReviews : 0 };
}
