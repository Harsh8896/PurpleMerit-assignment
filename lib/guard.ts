"use client";

import { createStore } from "./store";

/**
 * Unsaved-changes guard. A page with pending edits sets `dirty`; in-app links
 * (sidebar, back links) call `requestLeave(href)` instead of navigating, and the
 * page decides what to do (C41 modal).
 */
const store = createStore<{ dirty: boolean; pendingHref: string | null }>(
  "creators.app/guard",
  { dirty: false, pendingHref: null },
  [],
);

export const guard = store;

/** Returns true if navigation should be blocked (and the page notified). */
export function interceptNavigation(href: string): boolean {
  if (!store.get().dirty) return false;
  store.set({ pendingHref: href });
  return true;
}
