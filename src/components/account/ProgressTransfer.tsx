"use client";

import { useEffect, useRef, useState } from "react";
import { guestStore } from "@/progress/indexedDbStore";
import { exportFileName, ImportError, MAX_IMPORT_BYTES, parseProgressExport } from "@/progress/portable";

type Status = { kind: "idle" } | { kind: "busy" } | { kind: "done"; text: string } | { kind: "error"; text: string };

/**
 * Export and Import progress (privacy, v1). Import merges: nothing on this
 * device is lost, and for each Card the most recently reviewed copy wins.
 */
export function ProgressTransfer() {
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const input = useRef<HTMLInputElement>(null);
  const section = useRef<HTMLElement>(null);

  // Linked as /account#progress; the Account panel above loads after the page, so scroll once it's here.
  useEffect(() => {
    if (window.location.hash === "#progress") section.current?.scrollIntoView({ block: "start" });
  }, []);

  async function exportNow() {
    setStatus({ kind: "busy" });
    try {
      const data = await (await guestStore()).exportProgress();
      const url = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: "application/json" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = exportFileName(new Date());
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      setStatus({ kind: "done", text: `Exported ${data.reviews.length.toLocaleString()} Reviews.` });
    } catch {
      setStatus({ kind: "error", text: "Your progress couldn't be exported. Try again." });
    }
  }

  async function importFile(file: File) {
    setStatus({ kind: "busy" });
    try {
      if (file.size > MAX_IMPORT_BYTES) throw new ImportError("That file is too big to be a Torii progress file.");
      const result = await (await guestStore()).importProgress(parseProgressExport(await file.text()));
      const parts = [`${result.reviewsAdded.toLocaleString()} new Reviews`, `${result.cardsUpdated.toLocaleString()} Cards updated`];
      if (result.settingsApplied) parts.push("settings updated");
      setStatus({
        kind: "done",
        text:
          result.reviewsAdded || result.cardsUpdated || result.settingsApplied
            ? `Imported: ${parts.join(", ")}.`
            : "Everything in that file is already here.",
      });
    } catch (e) {
      setStatus({ kind: "error", text: e instanceof ImportError ? e.message : "That file couldn't be imported." });
    } finally {
      if (input.current) input.current.value = "";
    }
  }

  const button = "rounded-xl border border-line px-5 py-3 font-medium hover:bg-accent/10 disabled:opacity-50";

  return (
    <section ref={section} id="progress" aria-labelledby="progress-title" className="scroll-mt-20 rounded-2xl border border-line bg-paper-raised p-6">
      <h2 id="progress-title" className="text-lg font-semibold">
        Your progress
      </h2>
      <p className="mt-2 text-sm text-ink-soft">
        Save your progress as a file, or bring it into this browser, say from another device or Torii&apos;s old address. Importing adds to
        what&apos;s here: nothing is lost, and for each Card the most recently reviewed copy is kept.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" onClick={exportNow} disabled={status.kind === "busy"} className={button}>
          Export my progress
        </button>
        <button type="button" onClick={() => input.current?.click()} disabled={status.kind === "busy"} className={button}>
          Import progress…
        </button>
        <input
          ref={input}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          tabIndex={-1}
          aria-label="Progress file to import"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) importFile(file);
          }}
        />
      </div>
      {(status.kind === "done" || status.kind === "error") && (
        <p role={status.kind === "error" ? "alert" : "status"} className={`mt-3 text-sm ${status.kind === "error" ? "text-bad" : ""}`}>
          {status.text}
        </p>
      )}
    </section>
  );
}
