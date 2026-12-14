import type { Metadata } from "next";
import { ThemeScope } from "@/themes/ThemeScope";

export const metadata: Metadata = { title: "Offline", robots: { index: false } };

/** Shown by the service worker (public/sw.js) when a page can't load without a connection. */
export default function OfflinePage() {
  return (
    <ThemeScope theme="home">
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <p lang="ja" className="font-jp text-4xl text-accent">
          鳥居
        </p>
        <h1 className="mt-4 text-2xl font-semibold">You&apos;re offline</h1>
        <p className="mt-3 text-ink-soft">
          This page needs a connection. Your progress is safe on this device, and anything not yet synced will sync when you&apos;re
          back online.
        </p>
      </div>
    </ThemeScope>
  );
}
