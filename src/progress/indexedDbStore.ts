/** Guest progress in the browser's IndexedDB (ADR 0002). */
import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { CardId } from "@/content/types";
import type { SrsState } from "@/srs/scheduler";
import type { StudyDay } from "@/srs/studyDay";
import { defaultSettings, type CardProgress, type ProgressStore, type ReviewRecord, type Settings } from "./types";

interface ToriiDB extends DBSchema {
  cards: { key: CardId; value: CardProgress };
  reviews: { key: string; value: ReviewRecord; indexes: { studyDay: StudyDay; cardId: CardId } };
  settings: { key: "settings"; value: Settings };
}

export const DB_NAME = "torii-progress";

export class IndexedDbProgressStore implements ProgressStore {
  private constructor(private db: IDBPDatabase<ToriiDB>) {}

  static async open(name = DB_NAME): Promise<IndexedDbProgressStore> {
    const db = await openDB<ToriiDB>(name, 1, {
      upgrade(db) {
        db.createObjectStore("cards", { keyPath: "cardId" });
        const reviews = db.createObjectStore("reviews", { keyPath: "id" });
        reviews.createIndex("studyDay", "studyDay");
        reviews.createIndex("cardId", "cardId");
        db.createObjectStore("settings");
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
    const tx = this.db.transaction(["cards", "reviews"], "readwrite");
    await Promise.all([
      tx.objectStore("reviews").put(review),
      tx.objectStore("cards").put({ cardId: review.cardId, srs: state, reviewedAt: review.reviewedAt }),
      tx.done,
    ]);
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

  async updateSettings(patch: Partial<Settings>): Promise<Settings> {
    const next = { ...(await this.getSettings()), ...patch };
    await this.db.put("settings", next, "settings");
    return next;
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
