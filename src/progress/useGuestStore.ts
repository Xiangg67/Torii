"use client";

import { useEffect, useState } from "react";
import { waitForFirstSync } from "@/account/gate";
import { guestStore, type IndexedDbProgressStore } from "./indexedDbStore";

/**
 * The browser's progress store, once it has opened and (for Account holders)
 * the page's first sync has run. Null before that, and during server rendering.
 */
export function useGuestStore(): IndexedDbProgressStore | null {
  const [store, setStore] = useState<IndexedDbProgressStore | null>(null);
  useEffect(() => {
    let live = true;
    Promise.all([guestStore(), waitForFirstSync()]).then(([s]) => live && setStore(s));
    return () => {
      live = false;
    };
  }, []);
  return store;
}
