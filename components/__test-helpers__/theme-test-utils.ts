// ABOUTME: Utility functions for theme testing including DOM queries, event simulation, and assertion helpers
// ABOUTME: Provides helpers for testing theme changes, localStorage interactions, and media query matching

import { screen } from '@testing-library/react';

/**
 * Get the theme toggle button from the DOM
 */
export function getThemeToggleButton() {
  return screen.getByRole('button', { name: /toggle theme/i });
}

/**
 * Get the current theme from document.documentElement.classList
 */
export function getCurrentThemeFromDOM(): 'light' | 'dark' | null {
  const html = document.documentElement;
  if (html.classList.contains('dark')) {
    return 'dark';
  }
  if (html.classList.contains('light')) {
    return 'light';
  }
  return null;
}

/**
 * Set system preference for dark mode
 */
export function setSystemPreference(prefersDark: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: query === '(prefers-color-scheme: dark)' ? prefersDark : !prefersDark,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => true,
    }),
  });
}

/**
 * Simulate localStorage being disabled (e.g., in private browsing mode)
 */
export function disableLocalStorage() {
  Object.defineProperty(window, 'localStorage', {
    get() {
      throw new Error('localStorage is not available');
    },
  });
}

/**
 * Get theme value from localStorage
 */
export function getThemeFromLocalStorage(): string | null {
  try {
    return window.localStorage.getItem('theme');
  } catch {
    return null;
  }
}

/**
 * Wait for theme to be applied to DOM
 */
export async function waitForThemeToApply(expectedTheme: 'light' | 'dark', timeout = 1000) {
  const startTime = Date.now();
  while (Date.now() - startTime < timeout) {
    if (getCurrentThemeFromDOM() === expectedTheme) {
      return true;
    }
    await new Promise(resolve => setTimeout(resolve, 50));
  }
  throw new Error(`Theme did not change to ${expectedTheme} within ${timeout}ms`);
}
