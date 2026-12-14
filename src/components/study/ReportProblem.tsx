"use client";

import { useId, useState } from "react";
import { MAX_MESSAGE, problemKinds, problemReportOutbox, type ProblemKind } from "@/reports/outbox";

/**
 * "Report a problem": a short form whose Problem Report waits in this
 * browser's outbox. Nothing personal is asked for or sent.
 */
export function ReportProblem({
  cardId,
  sentenceId,
  defaultKind = "explanation",
  compact = false,
}: {
  cardId: string;
  sentenceId?: number;
  defaultKind?: ProblemKind;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<ProblemKind>(sentenceId ? "example" : defaultKind);
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "failed">("idle");
  const id = useId();

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!message.trim()) return;
    setStatus("saving");
    try {
      const outbox = await problemReportOutbox();
      await outbox.add({ cardId, sentenceId, kind, message, page: window.location.pathname });
      setStatus("saved");
      setMessage("");
      setOpen(false);
    } catch {
      setStatus("failed");
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          setStatus("idle");
        }}
        className={`font-medium text-ink-soft underline-offset-2 hover:text-ink hover:underline ${compact ? "text-xs" : "text-sm"}`}
      >
        {status === "saved" ? "Thanks: report saved. Report something else?" : "Report a problem"}
      </button>
    );
  }

  return (
    <form onSubmit={send} className="mt-2 space-y-3 rounded-2xl border border-line bg-paper p-4 text-left text-sm">
      <p className="font-medium">Report a problem</p>
      <div>
        <label htmlFor={`${id}-kind`} className="block text-ink-soft">
          What&apos;s wrong?
        </label>
        <select
          id={`${id}-kind`}
          value={kind}
          onChange={(e) => setKind(e.target.value as ProblemKind)}
          className="mt-1 w-full rounded-lg border border-line bg-paper-raised px-3 py-2"
        >
          {problemKinds.map((k) => (
            <option key={k.value} value={k.value}>
              {k.label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor={`${id}-message`} className="block text-ink-soft">
          Tell us more
        </label>
        <textarea
          id={`${id}-message`}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={MAX_MESSAGE}
          rows={3}
          required
          className="mt-1 w-full rounded-lg border border-line bg-paper-raised px-3 py-2"
        />
      </div>
      <p className="text-xs text-ink-soft">
        Please don&apos;t include personal details. Reports are kept in this browser for now and sent once Torii can receive them.
      </p>
      {status === "failed" && (
        <p role="alert" className="text-bad">
          Couldn&apos;t save the report in this browser. Please try again.
        </p>
      )}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={status === "saving" || !message.trim()}
          className="rounded-lg bg-accent px-4 py-2 font-semibold text-on-accent hover:brightness-110 disabled:opacity-50"
        >
          Save report
        </button>
        <button type="button" onClick={() => setOpen(false)} className="rounded-lg border border-line px-4 py-2 hover:bg-accent/10">
          Cancel
        </button>
      </div>
    </form>
  );
}
