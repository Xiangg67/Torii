/** Browser events the sync engine listens for. Nothing happens on the server side of rendering. */
export const PROGRESS_SAVED = "torii:progress-saved";
export const REPORT_SAVED = "torii:report-saved";

export function announce(event: typeof PROGRESS_SAVED | typeof REPORT_SAVED) {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(event));
}
