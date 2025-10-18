// ABOUTME: Custom hook that wraps next-themes useTheme with a simplified API for theme toggling.
// ABOUTME: Provides convenience methods for theme switching and derived state (isDark, isLight, isSystem) following project's hook composition pattern.

"use client";

import { useTheme } from "next-themes";
import { useCallback, useMemo } from "react";

export interface UseThemeToggleReturn {
  /** Current theme value (light/dark/system) */
  theme: string | undefined;
  /** Resolved theme after system preference is applied (light/dark only) */
  resolvedTheme: string | undefined;
  /** Whether the current resolved theme is dark */
  isDark: boolean;
  /** Whether the current resolved theme is light */
  isLight: boolean;
  /** Whether the theme is set to follow system preference */
  isSystem: boolean;
  /** Toggle between light and dark themes (ignores system) */
  toggleTheme: () => void;
  /** Set theme to light */
  setLight: () => void;
  /** Set theme to dark */
  setDark: () => void;
  /** Set theme to system preference */
  setSystem: () => void;
}

export function useThemeToggle(): UseThemeToggleReturn {
  const { theme, setTheme, resolvedTheme } = useTheme();

  const isDark = useMemo(() => resolvedTheme === "dark", [resolvedTheme]);
  const isLight = useMemo(() => resolvedTheme === "light", [resolvedTheme]);
  const isSystem = useMemo(() => theme === "system", [theme]);

  const toggleTheme = useCallback(() => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  }, [resolvedTheme, setTheme]);

  const setLight = useCallback(() => {
    setTheme("light");
  }, [setTheme]);

  const setDark = useCallback(() => {
    setTheme("dark");
  }, [setTheme]);

  const setSystem = useCallback(() => {
    setTheme("system");
  }, [setTheme]);

  return {
    theme,
    resolvedTheme,
    isDark,
    isLight,
    isSystem,
    toggleTheme,
    setLight,
    setDark,
    setSystem,
  };
}
