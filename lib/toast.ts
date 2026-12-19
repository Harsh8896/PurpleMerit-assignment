"use client";

import { createStore } from "./store";

export type ToastData = {
  id: number;
  text: string;
  action?: { label: string; onClick: () => void };
} | null;

const store = createStore<{ toast: ToastData }>("creators.app/toast", { toast: null }, []);
let timer: ReturnType<typeof setTimeout> | undefined;
let seq = 0;

export function showToast(text: string, action?: { label: string; onClick: () => void }, ms = 6000) {
  clearTimeout(timer);
  store.set({ toast: { id: ++seq, text, action } });
  timer = setTimeout(() => store.set({ toast: null }), ms);
}

export function hideToast() {
  clearTimeout(timer);
  store.set({ toast: null });
}

export const useToast = () => store.use().toast;
