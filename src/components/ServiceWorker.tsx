"use client";

import { useEffect } from "react";

/** Registers public/sw.js in production builds, so browsers offer to install Torii. */
export function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {
      // Not installable in this browser; the site works the same.
    });
  }, []);
  return null;
}
