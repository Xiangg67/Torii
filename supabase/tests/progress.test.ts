/**
 * The database's rules, tested against the local Supabase:
 * Row Level Security, the sync merge rule, Problem Report limits and
 * deleting an Account. Run `npx supabase start`, then `npm run test:db`.
 */
import "fake-indexeddb/auto";
import { execSync } from "node:child_process";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { beforeAll, describe, expect, it } from "vitest";
import { supabaseRemote } from "@/account/remote";
import { syncProgress } from "@/account/sync";
import { IndexedDbProgressStore } from "@/progress/indexedDbStore";
import type { ReviewRecord } from "@/progress/types";
import { getScheduler, Rating, review, type Grade } from "@/srs/scheduler";

interface Local {
  API_URL: string;
  ANON_KEY: string;
  SERVICE_ROLE_KEY: string;
}
let local: Local;
let admin: SupabaseClient;

beforeAll(() => {
  local = JSON.parse(execSync("npx supabase status -o json", { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }));
  admin = createClient(local.API_URL, local.SERVICE_ROLE_KEY, { auth: { persistSession: false } });
});

const anon = () => createClient(local.API_URL, local.ANON_KEY, { auth: { persistSession: false } });

/** A new Learner with an Account, signed in. */
async function learner(): Promise<{ db: SupabaseClient; id: string }> {
  const email = `learner-${crypto.randomUUID()}@example.test`;
  const password = crypto.randomUUID();
  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (error) throw error;
  const db = anon();
  const signIn = await db.auth.signInWithPassword({ email, password });
  if (signIn.error) throw signIn.error;
  return { db, id: data.user.id };
}

let n = 0;
const device = () => IndexedDbProgressStore.open(`db-device-${Date.now()}-${n++}`);

async function study(store: IndexedDbProgressStore, cardId: string, at: string, grade: Grade = Rating.Good) {
  const r = review(await getScheduler(), null, grade, new Date(at));
  const record: ReviewRecord = { id: crypto.randomUUID(), cardId, reviewedAt: at, studyDay: at.slice(0, 10), grade, mode: "typed", wasNew: true, srs: r.log };
  await store.saveReview(record, r.state);
  return record;
}

describe("sync with Supabase", () => {
  it("merges a Guest's progress into an Account and brings it to another device", async () => {
    const { db, id } = await learner();
    const phone = await device();
    await study(phone, "vocab:1:meaning", "2026-12-01T10:00:00.000Z");
    expect(await syncProgress(phone, supabaseRemote(db), id)).toMatchObject({ status: "synced", pushedReviews: 1, guestReviewsMerged: 1 });

    const laptop = await device();
    const newer = await study(laptop, "vocab:1:meaning", "2026-12-02T10:00:00.000Z", Rating.Again);
    await study(laptop, "vocab:2:meaning", "2026-12-02T10:01:00.000Z");
    await laptop.updateSettings({ dailyNewLimit: 30 });
    expect(await syncProgress(laptop, supabaseRemote(db), id)).toMatchObject({ status: "synced", pushedReviews: 2, pulled: true });

    const { data: cards } = await db.from("card_progress").select("card_id, reviewed_at").order("card_id");
    expect(cards?.map((c) => [c.card_id, new Date(c.reviewed_at).toISOString()])).toEqual([
      ["vocab:1:meaning", newer.reviewedAt],
      ["vocab:2:meaning", "2026-12-02T10:01:00.000Z"],
    ]);
    expect((await db.from("reviews").select("id")).data).toHaveLength(3);

    await syncProgress(phone, supabaseRemote(db), id);
    expect(await phone.getReviews()).toHaveLength(3);
    expect(await phone.getCardStates()).toEqual(await laptop.getCardStates());
    expect((await phone.getSettings()).dailyNewLimit).toBe(30);
  });

  it("keeps the newer copy of a Card when an older one arrives late", async () => {
    const { db } = await learner();
    const card = (at: string) => ({ cardId: "kana:あ", srs: { stability: 1 }, reviewedAt: at });
    await db.rpc("push_progress", { cards: [card("2026-12-05T00:00:00Z")], reviews: [] });
    await db.rpc("push_progress", { cards: [card("2026-12-01T00:00:00Z")], reviews: [] });
    const { data } = await db.from("card_progress").select("reviewed_at").single();
    expect(new Date(data!.reviewed_at).toISOString()).toBe("2026-12-05T00:00:00.000Z");
  });

  it("replaces a wrong mark's schedule when the Override arrives later, and only then", async () => {
    const { db } = await learner();
    const at = "2026-12-05T00:00:00Z";
    const id = crypto.randomUUID();
    const rec = (extra: object = {}) => ({ id, cardId: "kana:あ", reviewedAt: at, studyDay: "2026-12-05", ...extra });
    const push = (stability: number, reviews: object[]) =>
      db.rpc("push_progress", { cards: [{ cardId: "kana:あ", srs: { stability }, reviewedAt: at }], reviews });
    const saved = async () => (await db.from("card_progress").select("srs").single()).data!.srs.stability;
    await push(1, [rec()]);
    await push(2, [rec()]);
    expect(await saved()).toBe(1);
    await push(3, [rec({ override: true })]);
    expect(await saved()).toBe(3);
  });
});

describe("Row Level Security", () => {
  it("shows each Learner only their own progress", async () => {
    const a = await learner();
    const b = await learner();
    const phone = await device();
    await study(phone, "kana:あ", "2026-12-01T10:00:00.000Z");
    await syncProgress(phone, supabaseRemote(a.db), a.id);

    for (const table of ["card_progress", "reviews", "learner_settings"]) {
      expect((await b.db.from(table).select("*")).data).toEqual([]);
    }
    // Writing into someone else's rows is refused.
    const forged = await b.db.from("card_progress").insert({ user_id: a.id, card_id: "kana:い", srs: {}, reviewed_at: new Date().toISOString() });
    expect(forged.error).not.toBeNull();
  });

  it("gives Guests no progress tables, and no direct access to Problem Reports", async () => {
    const guest = anon();
    expect((await guest.from("card_progress").select("*")).error).not.toBeNull();
    expect((await guest.rpc("push_progress", { cards: [], reviews: [] })).error).not.toBeNull();
    expect((await guest.from("problem_reports").select("*")).error).not.toBeNull();
    const { db } = await learner();
    expect((await db.from("problem_reports").select("*")).error).not.toBeNull();
  });
});

describe("Problem Reports", () => {
  const report = (extra: object = {}) => ({
    id: crypto.randomUUID(),
    cardId: "grammar:wa-topic",
    sentenceId: 4702,
    kind: "example",
    message: "Sounds unnatural",
    page: "/grammar/wa-topic",
    createdAt: new Date().toISOString(),
    ...extra,
  });

  it("accepts a few a day from each Learner, and saves a retried one once", async () => {
    const { db, id } = await learner();
    const first = report();
    expect((await db.rpc("submit_problem_report", { report: first })).data).toBe("saved");
    expect((await db.rpc("submit_problem_report", { report: first })).data).toBe("saved");
    for (let i = 0; i < 9; i++) expect((await db.rpc("submit_problem_report", { report: report() })).data).toBe("saved");
    expect((await db.rpc("submit_problem_report", { report: report() })).data).toBe("rate_limited");

    const { data } = await admin.from("problem_reports").select("user_id, kind").eq("user_id", id);
    expect(data).toHaveLength(10);
  });

  it("lets Guests send them too", async () => {
    const { data, error } = await anon().rpc("submit_problem_report", { report: report({ kind: "other" }) });
    expect(error).toBeNull();
    expect(["saved", "rate_limited"]).toContain(data);
  });

  it("refuses bad reports", async () => {
    const { db } = await learner();
    expect((await db.rpc("submit_problem_report", { report: report({ kind: "spam" }) })).error).not.toBeNull();
    expect((await db.rpc("submit_problem_report", { report: report({ message: "" }) })).error).not.toBeNull();
  });
});

describe("Delete my Account", () => {
  it("removes the Account and its progress, and keeps its Problem Reports unlinked", async () => {
    const { db, id } = await learner();
    const phone = await device();
    await study(phone, "kana:あ", "2026-12-01T10:00:00.000Z");
    await syncProgress(phone, supabaseRemote(db), id);
    const reportId = crypto.randomUUID();
    await db.rpc("submit_problem_report", {
      report: { id: reportId, cardId: "grammar:desu", kind: "other", message: "x", page: "/", createdAt: new Date().toISOString() },
    });

    expect((await db.rpc("delete_my_account")).error).toBeNull();

    expect((await admin.auth.admin.getUserById(id)).data.user).toBeNull();
    expect((await admin.from("reviews").select("id").eq("user_id", id)).data).toEqual([]);
    expect((await admin.from("card_progress").select("card_id").eq("user_id", id)).data).toEqual([]);
    expect((await admin.from("problem_reports").select("user_id").eq("id", reportId)).data).toEqual([{ user_id: null }]);
  });

  it("can't be called by a Guest", async () => {
    expect((await anon().rpc("delete_my_account")).error).not.toBeNull();
  });
});
