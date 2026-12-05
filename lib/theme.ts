// lib/theme.ts
// Light and dark mode. The choice lives in localStorage ("mizan-theme": "light" or "dark";
// nothing stored means follow the device). THEME_SCRIPT runs inline in the root layout's
// <head>, so data-theme is on <html> before the first paint: pages stay statically
// rendered and nothing flashes. globals.css applies the dark palette to
// html[data-theme='dark'] everywhere except the marketing pages (.landing), which keep
// their own designed look. The switch itself is lib/use-theme.ts + component/ThemeMenu.tsx.
// No 'use client' here: the server layout imports THEME_SCRIPT as a plain string.

export type ThemeChoice = 'light' | 'dark' | 'system';

export const THEME_STORAGE_KEY = 'mizan-theme';
export const DARK_QUERY = '(prefers-color-scheme: dark)';

/**
 * Resolves the stored choice (or the device setting) and sets data-theme on <html>.
 * Storage can throw (private mode, blocked cookies): the device setting still applies then.
 */
export const THEME_SCRIPT = `(function(){var c=null;try{c=localStorage.getItem('${THEME_STORAGE_KEY}')}catch(e){}var d=c==='dark'||(c!=='light'&&!!window.matchMedia&&window.matchMedia('${DARK_QUERY}').matches);document.documentElement.setAttribute('data-theme',d?'dark':'light')})()`;
