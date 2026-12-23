/** The Account's progress in Supabase (tables and push_progress in supabase/migrations). */
import type { SupabaseClient } from "@supabase/supabase-js";
import type { RemoteChanges } from "@/progress/indexedDbStore";
import type { CardProgress, ReviewRecord, Settings } from "@/progress/types";
import type { ProgressRemote } from "./sync";

const PAGE = 1000;
/** Postgres writes "2026-12-05 10:00:00+00"; the app compares ISO strings. */
const iso = (t: string) => new Date(t).toISOString();

type SettingsRow = { settings: Partial<Settings>; changed_at: string };
const toChange = (row: SettingsRow | null) => (row ? { settings: row.settings, changedAt: iso(row.changed_at) } : null);

async function allRows<T>(query: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: unknown }>): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await query(from, from + PAGE - 1);
    if (error) throw error;
    out.push(...(data ?? []));
    if (!data || data.length < PAGE) return out;
  }
}

export function supabaseRemote(db: SupabaseClient): ProgressRemote {
  return {
    async push({ cards, reviews, settings }) {
      const { data, error } = await db.rpc("push_progress", { cards, reviews, settings });
      if (error) throw error;
      return iso(data as string);
    },

    async pull(since): Promise<RemoteChanges> {
      const after = since ?? "1970-01-01T00:00:00Z";
      const [cardRows, reviewRows, settingsRow] = await Promise.all([
        allRows<{ card_id: string; srs: CardProgress["srs"]; reviewed_at: string }>((from, to) =>
          db.from("card_progress").select("card_id, srs, reviewed_at").gt("updated_at", after).order("card_id").range(from, to),
        ),
        allRows<{ record: ReviewRecord }>((from, to) =>
          db.from("reviews").select("record").gt("received_at", after).order("id").range(from, to),
        ),
        db.from("learner_settings").select("settings, changed_at").gt("updated_at", after).maybeSingle<SettingsRow>(),
      ]);
      if (settingsRow.error) throw settingsRow.error;
      return {
        cards: cardRows.map((r) => ({ cardId: r.card_id, srs: r.srs, reviewedAt: iso(r.reviewed_at) })),
        reviews: reviewRows.map((r) => r.record),
        settings: toChange(settingsRow.data),
      };
    },

    async accountSettings() {
      const { data, error } = await db.from("learner_settings").select("settings, changed_at").maybeSingle<SettingsRow>();
      if (error) throw error;
      return toChange(data);
    },
  };
}
