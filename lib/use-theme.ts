// lib/use-theme.ts
// The client side of light/dark mode (lib/theme.ts has the storage key and the inline
// script that applies it on load). One small store: the switch reads the choice with
// useThemeChoice, changes it with setThemeChoice, and ThemeWatcher keeps <html> in step
// with the device setting and with other open tabs.
'use client';

import { useSyncExternalStore } from 'react';
import { DARK_QUERY, THEME_STORAGE_KEY, type ThemeChoice } from './theme';

const listeners = new Set<() => void>();

function readChoice(): ThemeChoice {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    // Storage blocked: follow the device.
  }
  return 'system';
}

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Puts the resolved theme on <html>, as the inline script does on load. */
export function applyTheme(choice: ThemeChoice = readChoice()) {
  const dark = choice === 'dark' || (choice === 'system' && window.matchMedia(DARK_QUERY).matches);
  const next = dark ? 'dark' : 'light';
  const root = document.documentElement;
  if (root.dataset.theme === next) return;

  // Swap the palette in one frame: without this every button, border and field with a
  // colour transition would fade over on its own schedule.
  const freeze = document.createElement('style');
  freeze.textContent = '*,*::before,*::after{transition:none!important}';
  document.head.appendChild(freeze);
  root.dataset.theme = next;
  // Force the new styles to apply while transitions are still off, then let them back on.
  void window.getComputedStyle(document.body).color;
  window.setTimeout(() => freeze.remove(), 1);
}

/** Saves the choice ("system" clears it, so the device decides again) and applies it. */
export function setThemeChoice(choice: ThemeChoice) {
  try {
    if (choice === 'system') localStorage.removeItem(THEME_STORAGE_KEY);
    else localStorage.setItem(THEME_STORAGE_KEY, choice);
  } catch {
    // Not saved, but this page still switches.
  }
  applyTheme(choice);
  emit();
}

/** Follows the device setting (when the choice is "system") and changes made in other tabs. */
export function watchTheme() {
  const media = window.matchMedia(DARK_QUERY);
  const onDeviceChange = () => applyTheme();
  const onStorage = (event: StorageEvent) => {
    if (event.key !== null && event.key !== THEME_STORAGE_KEY) return;
    applyTheme();
    emit();
  };
  media.addEventListener('change', onDeviceChange);
  window.addEventListener('storage', onStorage);
  return () => {
    media.removeEventListener('change', onDeviceChange);
    window.removeEventListener('storage', onStorage);
  };
}

/** The saved choice: "light", "dark" or "system". "system" while rendering on the server. */
export function useThemeChoice(): ThemeChoice {
  return useSyncExternalStore(subscribe, readChoice, () => 'system');
}
