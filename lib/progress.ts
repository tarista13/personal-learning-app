// The one place progress is read and written: a localStorage store ("learn-app:v1")
// that React components subscribe to. The rules themselves live in lib/progress-core.ts.
"use client";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { addMinutes, emptyProgress, parseProgress, STORAGE_KEY, type Progress } from "./progress-core";

let state: Progress | null = null;
const listeners = new Set<() => void>();

function load(): Progress {
  const raw = localStorage.getItem(STORAGE_KEY);
  const parsed = parseProgress(raw);
  if (parsed) return parsed;
  // Never silently throw away saved data: if it can't be read, keep a copy next to it.
  if (raw) localStorage.setItem(`${STORAGE_KEY}:unreadable-${Date.now()}`, raw);
  return emptyProgress();
}

/** Current progress (client only). */
export function getProgress(): Progress {
  state ??= load();
  return state;
}

/** Apply a change from lib/progress-core.ts, save it and re-render subscribers. */
export function updateProgress(change: (p: Progress) => Progress) {
  const next = change(getProgress());
  if (next === state) return;
  state = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage full or blocked: keep going in memory rather than breaking the lesson.
  }
  listeners.forEach((l) => l());
}

/**
 * Replace all progress (importing a backup). The current data is kept in a separate
 * localStorage entry first, so an import can't silently destroy anything.
 */
export function replaceProgress(next: Progress) {
  const current = localStorage.getItem(STORAGE_KEY);
  if (current) localStorage.setItem(`${STORAGE_KEY}:before-import-${Date.now()}`, current);
  updateProgress(() => next);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Another tab changed it (mostly useful when testing in a desktop browser).
  const onStorage = (e: StorageEvent) => {
    if (e.key !== STORAGE_KEY) return;
    state = load();
    listeners.forEach((l) => l());
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/**
 * Progress for rendering. It's `null` during server rendering and hydration (localStorage
 * only exists on the phone), so callers show a neutral placeholder until it's there.
 */
export function useProgress(): Progress | null {
  return useSyncExternalStore(subscribe, getProgress, () => null);
}

const IDLE_MS = 90_000; // stop counting if nothing's been touched for 90 seconds
const MAX_TICK_MS = 5_000;
const FLUSH_MS = 15_000;

/**
 * Counts time spent in the player while `running`. Time only counts while the app is on
 * screen (it pauses when the app goes to the background) and you've interacted recently.
 * Minutes are saved every 15 seconds and when you leave. Returns a ref holding this session's ms.
 */
export function usePlayerTime(running: boolean) {
  const sessionMs = useRef(0);

  useEffect(() => {
    if (!running) return;
    let last = Date.now();
    let lastInput = Date.now();
    let pendingMs = 0;

    const tick = () => {
      const now = Date.now();
      if (document.visibilityState === "visible" && now - lastInput < IDLE_MS) {
        const ms = Math.min(now - last, MAX_TICK_MS);
        pendingMs += ms;
        sessionMs.current += ms;
      }
      last = now;
    };
    const flush = () => {
      tick();
      if (pendingMs <= 0) return;
      const minutes = pendingMs / 60_000;
      pendingMs = 0;
      updateProgress((p) => addMinutes(p, minutes, new Date()));
    };
    const onInput = () => {
      tick();
      lastInput = Date.now();
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") flush();
      else last = lastInput = Date.now(); // don't count the time spent away
    };

    const tickTimer = setInterval(tick, 1_000);
    const flushTimer = setInterval(flush, FLUSH_MS);
    window.addEventListener("pointerdown", onInput);
    window.addEventListener("keydown", onInput);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", flush);
    return () => {
      clearInterval(tickTimer);
      clearInterval(flushTimer);
      window.removeEventListener("pointerdown", onInput);
      window.removeEventListener("keydown", onInput);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [running]);

  return sessionMs;
}
