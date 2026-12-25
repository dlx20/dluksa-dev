"use client";

import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { useTheme } from "next-themes";
import { type Accent, accentName, isAccent } from "./themes";

// Current/selected accent stored in cache/local storage
const STORAGE_KEY = "accent-color";

const listeners = new Set<() => void>();

// listen for storage
export const subscribe = (listener: () => void) => {
  listeners.add(listener);
  window.addEventListener("storage", listener);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
};

// Get stored accent
export const getAccent = () => {
  const stored = localStorage.getItem(STORAGE_KEY);
  return isAccent(stored) ? stored : null;
};

// Reset accent
export const resetAccent = () => {
  localStorage.removeItem(STORAGE_KEY);
  document.documentElement.style.removeProperty("--color-accent");
  listeners.forEach((l) => l());
};

// Apply accent
export const applyAccent = (accent: Accent): void => {
  document.documentElement.style.setProperty(
    "--color-accent",
    `var(${accent})`,
  );
};

// Store accent in local storage
export const setAccent = (accent: Accent): void => {
  localStorage.setItem(STORAGE_KEY, accent);

  // apply stored accent
  applyAccent(accent);
  listeners.forEach((listener) => listener());
};

// Reveal row by row the theme- theme switch animation
const wipe = (update: () => void) => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || reduced) return update();

  const root = document.documentElement;
  root.classList.add("theme-wipe");
  document
    .startViewTransition(() => flushSync(update))
    .finished.finally(() => root.classList.remove("theme-wipe"));
};

// use accent from storage
export const useAccent = () =>
  useSyncExternalStore(subscribe, getAccent, () => null);

const subscribeNoop = () => () => {};

export const useActiveTheme = () => {
  const { theme, setTheme } = useTheme();
  const hydrated = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
  return {
    theme: hydrated ? theme : undefined,
    setTheme: (next: string) => {
      if (next != theme) wipe(() => setTheme(next));
    },
  };
};
