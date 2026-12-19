"use client";

import { useSyncExternalStore } from "react";

/**
 * Tiny external store with optional localStorage persistence.
 * `persist` lists the keys that survive a reload; everything else is session-only.
 */
export function createStore<T extends object>(key: string, initial: T, persist: Array<keyof T>) {
  let state: T = initial;
  let hydrated = false;
  const listeners = new Set<() => void>();

  function hydrate() {
    if (hydrated || typeof window === "undefined") return;
    hydrated = true;
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) state = { ...state, ...(JSON.parse(raw) as Partial<T>) };
    } catch {
      /* ignore corrupt storage */
    }
  }

  function save() {
    if (typeof window === "undefined") return;
    const slice: Partial<T> = {};
    persist.forEach((k) => (slice[k] = state[k]));
    try {
      window.localStorage.setItem(key, JSON.stringify(slice));
    } catch {
      /* storage full */
    }
  }

  function get(): T {
    hydrate();
    return state;
  }

  function set(patch: Partial<T> | ((s: T) => Partial<T>)) {
    hydrate();
    const p = typeof patch === "function" ? patch(state) : patch;
    state = { ...state, ...p };
    save();
    listeners.forEach((l) => l());
  }

  function reset(next: Partial<T> = {}) {
    state = { ...initial, ...next };
    hydrated = true;
    save();
    listeners.forEach((l) => l());
  }

  function subscribe(cb: () => void) {
    listeners.add(cb);
    return () => listeners.delete(cb);
  }

  function use(): T {
    return useSyncExternalStore(subscribe, get, () => initial);
  }

  return { get, set, reset, use };
}
