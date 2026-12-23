/**
 * Progress in the browser's IndexedDB (ADR 0002). Guests keep it only here;
 * for Account holders it's the local copy that the sync engine
 * (src/account/sync.ts) keeps in step with Supabase.
 */
import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { CardId } from "@/content/types";
import type { SrsState } from "@/srs/scheduler";
import type { StudyDay } from "@/srs/studyDay";
import { announce, PROGRESS_SAVED } from "./events";
import { EXPORT_FORMAT, EXPORT_VERSION, type ProgressExport } from "./portable";
import { defaultSettings, type CardProgress, type ProgressStore, type ReviewRecord, type Settings } from "./types";

export interface SyncMeta {
  /** The Account this device's progress belongs to; null for a Guest. */
  accountId: string | null;
  /** Server time of the last pull. */
  lastPulledAt: string | null;
}

interface SettingsMeta {
  /** When the Learner last changed a setting on this device. */
  changedAt: string | null;
  /** The change last sent to (or taken from) the Account. */
  pushedAt: string | null;
}

export interface SettingsChange {
  settings: Partial<Settings>;
  changedAt: string;
}

/** What this device has that the Account may not. */
export interface PendingChanges {
  reviews: ReviewRecord[];
  /** The current state of every Card those Reviews touched. */
  cards: CardProgress[];
  settings: SettingsChange | null;
  /** Internal: which version of each pending Review was read, so a newer one stays pending. */
  stamps: Map<string, number>;
}

export interface RemoteChanges {
  cards: CardProgress[];
  reviews: ReviewRecord[];
  settings: SettingsChange | null;
}

interface ToriiDB extends DBSchema {
  cards: { key: CardId; value: CardProgress };
  reviews: { key: string; value: ReviewRecord; indexes: { studyDay: StudyDay; cardId: CardId } };
  settings: { key: "settings"; value: Settings };
  /** Review ids not yet sent to the Account, each with a change stamp. */
  pending: { key: string; value: number };
  meta: { key: "sync"; value: SyncMeta } | { key: "settings"; value: SettingsMeta };
}

type MetaStore = IDBPDatabase<ToriiDB>;

export const DB_NAME = "torii-progress";

let stampCounter = 0;
/** Increases on every change, even within one millisecond. */
const nextStamp = () => Date.now() * 1000 + (stampCounter = (stampCounter + 1) % 1000);

const reviewKey = (cardId: CardId, reviewedAt: string) => `${cardId}|${Date.parse(reviewedAt)}`;

/**
 * Whether an incoming copy of a Card replaces the one here: when it was
 * reviewed later, or when it's the same Review, since corrected by an Override.
 */
function replacesCard(incoming: CardProgress, local: CardProgress | undefined, corrected: ReadonlySet<string>): boolean {
  if (!local) return true;
  const [a, b] = [Date.parse(incoming.reviewedAt), Date.parse(local.reviewedAt)];
  return a > b || (a === b && corrected.has(reviewKey(incoming.cardId, incoming.reviewedAt)));
}

const emptySync: SyncMeta = { accountId: null, lastPulledAt: null };
const emptySettingsMeta: SettingsMeta = { changedAt: null, pushedAt: null };

export class IndexedDbProgressStore implements ProgressStore {
  private constructor(private db: IDBPDatabase<ToriiDB>) {}

  static async open(name = DB_NAME): Promise<IndexedDbProgressStore> {
    const db = await openDB<ToriiDB>(name, 2, {
      async upgrade(db, oldVersion, _newVersion, tx) {
        if (oldVersion < 1) {
          db.createObjectStore("cards", { keyPath: "cardId" });
          const reviews = db.createObjectStore("reviews", { keyPath: "id" });
          reviews.createIndex("studyDay", "studyDay");
          reviews.createIndex("cardId", "cardId");
          db.createObjectStore("settings");
        }
        if (oldVersion < 2) {
          // Version 2 adds syncing with an Account. A Guest's earlier progress
          // is all waiting to sync, so it joins their Account when they sign in.
          db.createObjectStore("pending");
          db.createObjectStore("meta");
          const stamp = nextStamp();
          let cursor = await tx.objectStore("reviews").openKeyCursor();
          while (cursor) {
            await tx.objectStore("pending").put(stamp, cursor.key);
            cursor = await cursor.continue();
          }
          if (await tx.objectStore("settings").get("settings")) {
            await tx.objectStore("meta").put({ changedAt: new Date().toISOString(), pushedAt: null }, "settings");
          }
        }
      },
    });
    return new IndexedDbProgressStore(db);
  }

  async getCardStates(ids?: CardId[]): Promise<Map<CardId, SrsState>> {
    const rows = ids
      ? (await Promise.all(ids.map((id) => this.db.get("cards", id)))).filter((r): r is CardProgress => !!r)
      : await this.db.getAll("cards");
    return new Map(rows.map((r) => [r.cardId, r.srs]));
  }

  async saveReview(review: ReviewRecord, state: SrsState): Promise<void> {
    const tx = this.db.transaction(["cards", "reviews", "pending"], "readwrite");
    await Promise.all([
      tx.objectStore("reviews").put(review),
      tx.objectStore("cards").put({ cardId: review.cardId, srs: state, reviewedAt: review.reviewedAt }),
      tx.objectStore("pending").put(nextStamp(), review.id),
      tx.done,
    ]);
    announce(PROGRESS_SAVED);
  }

  async getReviews(options?: { since?: StudyDay }): Promise<ReviewRecord[]> {
    if (options?.since) return this.db.getAllFromIndex("reviews", "studyDay", IDBKeyRange.lowerBound(options.since));
    return this.db.getAll("reviews");
  }

  async studiedDays(): Promise<StudyDay[]> {
    const days: StudyDay[] = [];
    let cursor = await this.db.transaction("reviews").store.index("studyDay").openKeyCursor(null, "nextunique");
    while (cursor) {
      days.push(cursor.key);
      cursor = await cursor.continue();
    }
    return days;
  }

  async getSettings(): Promise<Settings> {
    return { ...defaultSettings, ...(await this.db.get("settings", "settings")) };
  }

  async updateSettings(patch: Partial<Settings>, now = new Date()): Promise<Settings> {
    const next = { ...(await this.getSettings()), ...patch };
    const tx = this.db.transaction(["settings", "meta"], "readwrite");
    const meta = ((await tx.objectStore("meta").get("settings")) as SettingsMeta | undefined) ?? emptySettingsMeta;
    // Always later than the change before it, even if this device's clock runs behind the one that made it.
    const changedAt = new Date(Math.max(now.getTime(), meta.changedAt ? Date.parse(meta.changedAt) + 1 : 0)).toISOString();
    await Promise.all([
      tx.objectStore("settings").put(next, "settings"),
      tx.objectStore("meta").put({ ...meta, changedAt }, "settings"),
      tx.done,
    ]);
    announce(PROGRESS_SAVED);
    return next;
  }

  // ---------- Sync ----------

  async getMeta(): Promise<SyncMeta> {
    return ((await this.db.get("meta", "sync")) as SyncMeta | undefined) ?? emptySync;
  }

  async setMeta(patch: Partial<SyncMeta>): Promise<void> {
    await (this.db as MetaStore).put("meta", { ...(await this.getMeta()), ...patch }, "sync");
  }

  /** Reviews, Card states and settings this device hasn't sent to the Account yet. */
  async pendingChanges(limit = Infinity): Promise<PendingChanges> {
    const tx = this.db.transaction(["pending", "reviews", "cards", "settings", "meta"]);
    const stamps = new Map<string, number>();
    let cursor = await tx.objectStore("pending").openCursor();
    while (cursor && stamps.size < limit) {
      stamps.set(cursor.key, cursor.value);
      cursor = await cursor.continue();
    }
    const reviews = (await Promise.all([...stamps.keys()].map((id) => tx.objectStore("reviews").get(id)))).filter(
      (r): r is ReviewRecord => !!r,
    );
    const cardIds = [...new Set(reviews.map((r) => r.cardId))];
    const cards = (await Promise.all(cardIds.map((id) => tx.objectStore("cards").get(id)))).filter((c): c is CardProgress => !!c);
    const meta = ((await tx.objectStore("meta").get("settings")) as SettingsMeta | undefined) ?? emptySettingsMeta;
    const settings =
      meta.changedAt && meta.changedAt !== meta.pushedAt
        ? { settings: (await tx.objectStore("settings").get("settings")) ?? {}, changedAt: meta.changedAt }
        : null;
    await tx.done;
    return { reviews, cards, settings, stamps };
  }

  /** After a successful push. A Review changed since it was read stays pending. */
  async markPushed(pushed: PendingChanges): Promise<void> {
    const tx = this.db.transaction(["pending", "meta"], "readwrite");
    for (const [id, stamp] of pushed.stamps) {
      if ((await tx.objectStore("pending").get(id)) === stamp) await tx.objectStore("pending").delete(id);
    }
    if (pushed.settings) {
      const meta = ((await tx.objectStore("meta").get("settings")) as SettingsMeta | undefined) ?? emptySettingsMeta;
      await tx.objectStore("meta").put({ ...meta, pushedAt: pushed.settings.changedAt }, "settings");
    }
    await tx.done;
  }

  /**
   * Another device's changes, from the Account. Every Review is kept; for each
   * Card the most recently reviewed copy wins (an Override corrects the same
   * Review, so it wins too); newer settings win.
   * Returns whether anything here changed.
   */
  async applyRemote(remote: RemoteChanges): Promise<boolean> {
    const tx = this.db.transaction(["cards", "reviews", "settings", "meta"], "readwrite");
    let changed = false;
    const corrected = new Set<string>();
    for (const r of remote.reviews) {
      const local = await tx.objectStore("reviews").get(r.id);
      // An Override on this device that hasn't been pushed yet stays.
      if (!local || (r.override && !local.override)) {
        await tx.objectStore("reviews").put(r);
        if (r.override) corrected.add(reviewKey(r.cardId, r.reviewedAt));
        changed = true;
      }
    }
    for (const card of remote.cards) {
      if (replacesCard(card, await tx.objectStore("cards").get(card.cardId), corrected)) {
        await tx.objectStore("cards").put(card);
        changed = true;
      }
    }
    if (remote.settings) {
      const meta = ((await tx.objectStore("meta").get("settings")) as SettingsMeta | undefined) ?? emptySettingsMeta;
      if (!meta.changedAt || remote.settings.changedAt > meta.changedAt) {
        const current = (await tx.objectStore("settings").get("settings")) ?? defaultSettings;
        await tx.objectStore("settings").put({ ...current, ...remote.settings.settings }, "settings");
        await tx.objectStore("meta").put({ changedAt: remote.settings.changedAt, pushedAt: remote.settings.changedAt }, "settings");
        changed = true;
      }
    }
    await tx.done;
    return changed;
  }

  /**
   * The first time this device joins an Account that already has settings, those
   * win: a new device's settings are mostly defaults, saved in full as soon as
   * the Learner picks a Starting Point. Only a Starting Point the Account lacks
   * is kept from here (and waits to sync).
   */
  async adoptAccountSettings(account: SettingsChange, now = new Date()): Promise<void> {
    const tx = this.db.transaction(["settings", "meta"], "readwrite");
    const local = { ...defaultSettings, ...(await tx.objectStore("settings").get("settings")) };
    const next: Settings = { ...defaultSettings, ...account.settings };
    const keepPoint = !next.startingPoint && local.startingPoint !== null;
    if (keepPoint) next.startingPoint = local.startingPoint;
    await tx.objectStore("settings").put(next, "settings");
    await tx
      .objectStore("meta")
      .put({ changedAt: keepPoint ? now.toISOString() : account.changedAt, pushedAt: account.changedAt }, "settings");
    await tx.done;
  }

  // ---------- Export and Import ----------

  async exportProgress(now = new Date()): Promise<ProgressExport> {
    const tx = this.db.transaction(["cards", "reviews", "settings", "meta"]);
    const [cards, reviews, stored, meta] = await Promise.all([
      tx.objectStore("cards").getAll(),
      tx.objectStore("reviews").getAll(),
      tx.objectStore("settings").get("settings"),
      tx.objectStore("meta").get("settings") as Promise<SettingsMeta | undefined>,
      tx.done,
    ]);
    const settings = stored ? { settings: stored, changedAt: meta?.changedAt ?? now.toISOString() } : null;
    return { format: EXPORT_FORMAT, version: EXPORT_VERSION, exportedAt: now.toISOString(), cards, reviews, settings };
  }

  /**
   * Merges an export file into this device: Reviews it doesn't have are added,
   * a Card is replaced only by a more recently reviewed copy, and settings only
   * by newer ones. What changed waits to sync, like a new Review.
   */
  async importProgress(data: ProgressExport): Promise<{ reviewsAdded: number; cardsUpdated: number; settingsApplied: boolean }> {
    const tx = this.db.transaction(["cards", "reviews", "settings", "pending", "meta"], "readwrite");
    const stamp = nextStamp();
    // Reviews here that the file has since corrected with an Override.
    const correctedIds = new Set<string>();
    const corrected = new Set<string>();
    for (const r of data.reviews) {
      if (!r.override) continue;
      const local = await tx.objectStore("reviews").get(r.id);
      if (local && !local.override) {
        correctedIds.add(r.id);
        corrected.add(reviewKey(r.cardId, r.reviewedAt));
      }
    }
    const updated = new Set<CardId>();
    for (const card of data.cards) {
      if (replacesCard(card, await tx.objectStore("cards").get(card.cardId), corrected)) {
        await tx.objectStore("cards").put({ cardId: card.cardId, srs: card.srs, reviewedAt: card.reviewedAt });
        updated.add(card.cardId);
      }
    }
    let reviewsAdded = 0;
    for (const r of data.reviews) {
      const local = correctedIds.has(r.id) ? undefined : await tx.objectStore("reviews").get(r.id);
      if (!local) {
        await tx.objectStore("reviews").put(r);
        if (!correctedIds.has(r.id)) reviewsAdded++;
      }
      // Sync sends a Card's state along with its pending Reviews.
      if (!local || updated.has(r.cardId)) await tx.objectStore("pending").put(stamp, r.id);
    }
    let settingsApplied = false;
    if (data.settings) {
      const meta = ((await tx.objectStore("meta").get("settings")) as SettingsMeta | undefined) ?? emptySettingsMeta;
      if (!meta.changedAt || data.settings.changedAt > meta.changedAt) {
        const current = (await tx.objectStore("settings").get("settings")) ?? defaultSettings;
        await tx.objectStore("settings").put({ ...current, ...data.settings.settings }, "settings");
        await tx.objectStore("meta").put({ ...meta, changedAt: data.settings.changedAt }, "settings");
        settingsApplied = true;
      }
    }
    await tx.done;
    if (reviewsAdded || correctedIds.size || updated.size || settingsApplied) announce(PROGRESS_SAVED);
    return { reviewsAdded, cardsUpdated: updated.size, settingsApplied };
  }

  /** Forgets this device's progress (signing out, or deleting the Account). */
  async clearAll(): Promise<void> {
    const tx = this.db.transaction(["cards", "reviews", "settings", "pending", "meta"], "readwrite");
    await Promise.all([
      tx.objectStore("cards").clear(),
      tx.objectStore("reviews").clear(),
      tx.objectStore("settings").clear(),
      tx.objectStore("pending").clear(),
      tx.objectStore("meta").clear(),
      tx.done,
    ]);
    announce(PROGRESS_SAVED);
  }

  close() {
    this.db.close();
  }
}

let shared: Promise<IndexedDbProgressStore> | null = null;

/** The browser's progress store, opened once per page. */
export function guestStore(): Promise<IndexedDbProgressStore> {
  shared ??= IndexedDbProgressStore.open();
  return shared;
}
