import { useCallback, useSyncExternalStore } from "react";
import type { Scan } from "./analysis";

// Everything here stays on the visitor's device, as the app promises.
const listeners = new Set<() => void>();
const cache = new Map<string, { raw: string | null; value: unknown }>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function read<T>(key: string, fallback: T): T {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(key);
  } catch {
    return fallback;
  }
  const hit = cache.get(key);
  if (hit && hit.raw === raw) return hit.value as T;
  let value = fallback;
  if (raw !== null) {
    try {
      value = JSON.parse(raw) as T;
    } catch {
      value = fallback;
    }
  }
  cache.set(key, { raw, value });
  return value;
}

function write<T>(key: string, value: T) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or blocked: keep the value for this visit only.
    cache.set(key, { raw: null, value });
  }
  listeners.forEach((l) => l());
}

export function useLocalStore<T>(key: string, fallback: T) {
  const value = useSyncExternalStore(
    subscribe,
    () => read(key, fallback),
    () => fallback,
  );
  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      const prev = read(key, fallback);
      write(key, typeof next === "function" ? (next as (p: T) => T)(prev) : next);
    },
    [key, fallback],
  );
  return [value, set] as const;
}

export type Contact = { id: string; name: string; relation: string; phone: string };

const NO_SCANS: Scan[] = [];
const NO_CONTACTS: Contact[] = [];

export const useHistory = () => useLocalStore<Scan[]>("sada-aman:history", NO_SCANS);
export const useContacts = () => useLocalStore<Contact[]>("sada-aman:contacts", NO_CONTACTS);
export const useSafeWord = () => useLocalStore<string>("sada-aman:safe-word", "");
export const useSeniorMode = () => useLocalStore<boolean>("sada-aman:senior", false);
