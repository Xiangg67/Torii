/**
 * Pages read progress only after the first sync of a page load, so a Learner
 * who studied on another device sees it here. Never waits long: offline, the
 * local copy is used as it is.
 */
import { accountsEnabled } from "./supabase";

let open: () => void = () => {};
const gate = new Promise<void>((resolve) => (open = resolve));
if (!accountsEnabled) open();

export const openSyncGate = () => open();

export function waitForFirstSync(maxMs = 3000): Promise<void> {
  return Promise.race([gate, new Promise<void>((resolve) => setTimeout(resolve, maxMs))]);
}
