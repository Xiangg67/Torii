/**
 * Problem Reports (GLOSSARY.md) wait in the browser until they're sent to
 * Supabase (src/reports/send.ts): straight away when online, or later. A separate database from progress, so it can be cleared
 * without touching a Learner's Reviews.
 */
import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import { announce, REPORT_SAVED } from "@/progress/events";

export type ProblemKind = "explanation" | "example" | "translation" | "answer" | "other";

export const problemKinds: { value: ProblemKind; label: string }[] = [
  { value: "explanation", label: "The explanation is wrong or unclear" },
  { value: "example", label: "An Example Sentence is wrong or unnatural" },
  { value: "translation", label: "A translation is wrong" },
  { value: "answer", label: "My answer should have been accepted" },
  { value: "other", label: "Something else" },
];

export interface ProblemReport {
  /** Random UUID, so a report is never sent twice. */
  id: string;
  createdAt: string;
  /** What it's about: a Card ID, e.g. grammar:te-imasu. */
  cardId: string;
  /** Tatoeba sentence ID, when it's about one Example Sentence. */
  sentenceId?: number;
  kind: ProblemKind;
  message: string;
  /** Path of the page it was sent from, without the query. */
  page: string;
}

/** Long enough for a real explanation, short enough to read. */
export const MAX_MESSAGE = 2000;

interface OutboxDB extends DBSchema {
  reports: { key: string; value: ProblemReport };
}

export const OUTBOX_DB = "torii-outbox";

export class ProblemReportOutbox {
  private constructor(private db: IDBPDatabase<OutboxDB>) {}

  static async open(name = OUTBOX_DB): Promise<ProblemReportOutbox> {
    const db = await openDB<OutboxDB>(name, 1, {
      upgrade(db) {
        db.createObjectStore("reports", { keyPath: "id" });
      },
    });
    return new ProblemReportOutbox(db);
  }

  async add(report: Omit<ProblemReport, "id" | "createdAt">, now = new Date()): Promise<ProblemReport> {
    const message = report.message.trim().slice(0, MAX_MESSAGE);
    if (!message) throw new Error("A Problem Report needs a message");
    const full: ProblemReport = { ...report, message, id: crypto.randomUUID(), createdAt: now.toISOString() };
    await this.db.put("reports", full);
    announce(REPORT_SAVED);
    return full;
  }

  /** Oldest first, for sending. */
  async pending(): Promise<ProblemReport[]> {
    return (await this.db.getAll("reports")).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  /** After a successful send. */
  async remove(ids: string[]): Promise<void> {
    const tx = this.db.transaction("reports", "readwrite");
    await Promise.all([...ids.map((id) => tx.store.delete(id)), tx.done]);
  }
}

let shared: Promise<ProblemReportOutbox> | null = null;
export function problemReportOutbox(): Promise<ProblemReportOutbox> {
  shared ??= ProblemReportOutbox.open();
  shared.catch(() => (shared = null));
  return shared;
}
