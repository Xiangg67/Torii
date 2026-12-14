"use client";

import { useEffect, useState } from "react";
import { guestStore, type IndexedDbProgressStore } from "./indexedDbStore";

/** The browser's progress store, once it has opened (null before that, and during server rendering). */
export function useGuestStore(): IndexedDbProgressStore | null {
  const [store, setStore] = useState<IndexedDbProgressStore | null>(null);
  useEffect(() => {
    let live = true;
    guestStore().then((s) => live && setStore(s));
    return () => {
      live = false;
    };
  }, []);
  return store;
}
