/** Sends waiting Problem Reports to Supabase (submit_problem_report in supabase/migrations). */
import type { SupabaseClient } from "@supabase/supabase-js";
import type { ProblemReportOutbox } from "./outbox";

export type SendResult = { sent: number; rateLimited: boolean };

export async function sendProblemReports(outbox: ProblemReportOutbox, db: SupabaseClient): Promise<SendResult> {
  let sent = 0;
  for (const report of await outbox.pending()) {
    const { data, error } = await db.rpc("submit_problem_report", { report });
    if (error) throw error;
    // Over today's limit: keep it, and try again another day.
    if (data === "rate_limited") return { sent, rateLimited: true };
    await outbox.remove([report.id]);
    sent++;
  }
  return { sent, rateLimited: false };
}
