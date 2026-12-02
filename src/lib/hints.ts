import { useSyncExternalStore } from "react";
import { storage } from "./storage";

/**
 * Queue of the guide-cursor tips. Only one tip shows at a time, in priority order, with a pause
 * between two tips; each tip shows once per visitor (remembered in localStorage when possible).
 */
const KEY = "hints-seen";
const GAP_MS = 900;

const seen = new Set<string>(
  (() => {
    try {
      const v: unknown = JSON.parse(storage.get(KEY) ?? "[]");
      return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
    } catch {
      return [];
    }
  })()
);
const waiting = new Map<string, number>();
let current: string | null = null;
let timer = 0;
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((l) => l());

function pump(): void {
  if (current || timer || waiting.size === 0) return;
  timer = window.setTimeout(() => {
    timer = 0;
    if (current) return;
    const next = [...waiting.entries()].sort((a, b) => a[1] - b[1])[0];
    if (!next) return;
    waiting.delete(next[0]);
    current = next[0];
    emit();
  }, GAP_MS);
}

export const hints = {
  /** Ask for a tip to be shown (ignored if it was already seen). Lower priority shows first. */
  request(id: string, priority: number): void {
    if (seen.has(id) || current === id || waiting.has(id)) return;
    waiting.set(id, priority);
    pump();
  },
  /** The tip's place left the screen before its turn: take it out of the queue. */
  withdraw(id: string): void {
    waiting.delete(id);
  },
  /** The tip was shown and closed (by the visitor, its action, or its timer). */
  done(id: string): void {
    seen.add(id);
    storage.set(KEY, JSON.stringify([...seen]));
    if (current === id) current = null;
    emit();
    pump();
  }
};

export function useCurrentHint(): string | null {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => current,
    () => null
  );
}
