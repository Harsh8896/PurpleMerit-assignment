"use client";

import { useSyncExternalStore } from "react";

export type SiteColor = "purple" | "charcoal" | "orange" | "red";
export type SiteFont = "Geist" | "Figtree" | "DM Sans" | "Urbanist";

export type Creator = {
  email: string;
  firstName: string;
  lastName: string;
  username: string;
  avatar: string | null;
  color: SiteColor;
  font: SiteFont;
};

export const DEFAULT_CREATOR: Creator = {
  email: "aanya@example.com",
  firstName: "Aanya",
  lastName: "Kapoor",
  username: "aanya",
  avatar: null,
  color: "purple",
  font: "Geist",
};

const KEY = "creators.app/session";
const listeners = new Set<() => void>();
let cache: { raw: string | null; value: Creator } = { raw: null, value: DEFAULT_CREATOR };

function read(): Creator {
  if (typeof window === "undefined") return DEFAULT_CREATOR;
  const raw = window.localStorage.getItem(KEY);
  if (raw === cache.raw) return cache.value;
  let value = DEFAULT_CREATOR;
  if (raw) {
    try {
      value = { ...DEFAULT_CREATOR, ...(JSON.parse(raw) as Partial<Creator>) };
    } catch {
      value = DEFAULT_CREATOR;
    }
  }
  cache = { raw, value };
  return value;
}

export function saveCreator(patch: Partial<Creator>) {
  const next = { ...read(), ...patch };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* quota exceeded (large avatar) — keep going without persisting the photo */
    window.localStorage.setItem(KEY, JSON.stringify({ ...next, avatar: null }));
  }
  listeners.forEach((l) => l());
}

export function clearCreator() {
  window.localStorage.removeItem(KEY);
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

export function useCreator(): Creator {
  return useSyncExternalStore(subscribe, read, () => DEFAULT_CREATOR);
}
