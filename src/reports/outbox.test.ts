import "fake-indexeddb/auto";
import { describe, expect, it } from "vitest";
import { MAX_MESSAGE, ProblemReportOutbox } from "./outbox";

let n = 0;
const open = () => ProblemReportOutbox.open(`outbox-test-${n++}`);

describe("Problem Report outbox", () => {
  it("keeps reports until they're sent, oldest first", async () => {
    const outbox = await open();
    const a = await outbox.add(
      { cardId: "grammar:wa-topic", kind: "example", sentenceId: 4702, message: "  Sounds odd  ", page: "/grammar/wa-topic" },
      new Date("2026-12-14T10:00:00Z"),
    );
    await outbox.add({ cardId: "grammar:desu", kind: "other", message: "Typo", page: "/review" }, new Date("2026-12-14T09:00:00Z"));
    expect(a.message).toBe("Sounds odd");
    expect((await outbox.pending()).map((r) => r.cardId)).toEqual(["grammar:desu", "grammar:wa-topic"]);
    await outbox.remove([a.id]);
    expect((await outbox.pending()).map((r) => r.cardId)).toEqual(["grammar:desu"]);
  });

  it("refuses empty reports and trims long ones", async () => {
    const outbox = await open();
    await expect(outbox.add({ cardId: "grammar:desu", kind: "other", message: "   ", page: "/" })).rejects.toThrow();
    const long = await outbox.add({ cardId: "grammar:desu", kind: "other", message: "x".repeat(5000), page: "/" });
    expect(long.message).toHaveLength(MAX_MESSAGE);
  });
});
