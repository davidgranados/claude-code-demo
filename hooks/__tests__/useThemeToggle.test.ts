// ABOUTME: Unit tests for useThemeToggle hook covering initialization, toggle logic, system preferences, persistence, and edge cases
// ABOUTME: Tests use React Testing Library renderHook and mock next-themes useTheme hook for isolation

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useThemeToggle } from '../useThemeToggle';
import * as NextThemes from 'next-themes';
import React from 'react';
import { ThemeTestWrapper } from '@/components/__test-helpers__/ThemeTestWrapper';

// Mock next-themes
vi.mock('next-themes', async () => {
  const actual = await vi.importActual<typeof NextThemes>('next-themes');
  return {
    ...actual,
    useTheme: vi.fn(),
  };
});

describe('useThemeToggle Hook', () => {
  const mockSetTheme = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    mockSetTheme.mockClear();
  });

  describe('Initialization', () => {
    it('should return correct initial values when theme is light', () => {
      vi.mocked(NextThemes.useTheme).mockReturnValue({
        theme: 'light',
        setTheme: mockSetTheme,
        resolvedTheme: 'light',
        themes: ['light', 'dark', 'system'],
        systemTheme: 'light',
        forcedTheme: undefined,
      });

      const { result } = renderHook(() => useThemeToggle());

      expect(result.current.theme).toBe('light');
      expect(result.current.resolvedTheme).toBe('light');
      expect(result.current.isDark).toBe(false);
      expect(result.current.isLight).toBe(true);
      expect(result.current.isSystem).toBe(false);
    });

    it('should return correct initial values when theme is dark', () => {
      vi.mocked(NextThemes.useTheme).mockReturnValue({
        theme: 'dark',
        setTheme: mockSetTheme,
        resolvedTheme: 'dark',
        themes: ['light', 'dark', 'system'],
        systemTheme: 'dark',
        forcedTheme: undefined,
      });

      const { result } = renderHook(() => useThemeToggle());

      expect(result.current.theme).toBe('dark');
      expect(result.current.resolvedTheme).toBe('dark');
      expect(result.current.isDark).toBe(true);
      expect(result.current.isLight).toBe(false);
      expect(result.current.isSystem).toBe(false);
    });

    it('should return correct initial values when theme is system', () => {
      vi.mocked(NextThemes.useTheme).mockReturnValue({
        theme: 'system',
        setTheme: mockSetTheme,
        resolvedTheme: 'dark',
        themes: ['light', 'dark', 'system'],
        systemTheme: 'dark',
        forcedTheme: undefined,
      });

      const { result } = renderHook(() => useThemeToggle());

      expect(result.current.theme).toBe('system');
      expect(result.current.resolvedTheme).toBe('dark');
      expect(result.current.isDark).toBe(true);
      expect(result.current.isLight).toBe(false);
      expect(result.current.isSystem).toBe(true);
    });

    it('should provide all required methods', () => {
      vi.mocked(NextThemes.useTheme).mockReturnValue({
        theme: 'light',
        setTheme: mockSetTheme,
        resolvedTheme: 'light',
        themes: ['light', 'dark', 'system'],
        systemTheme: 'light',
        forcedTheme: undefined,
      });

      const { result } = renderHook(() => useThemeToggle());

      expect(typeof result.current.toggleTheme).toBe('function');
      expect(typeof result.current.setLight).toBe('function');
      expect(typeof result.current.setDark).toBe('function');
      expect(typeof result.current.setSystem).toBe('function');
    });

    it('should handle undefined theme gracefully', () => {
      vi.mocked(NextThemes.useTheme).mockReturnValue({
        theme: undefined,
        setTheme: mockSetTheme,
        resolvedTheme: undefined,
        themes: ['light', 'dark', 'system'],
        systemTheme: 'light',
        forcedTheme: undefined,
      });

      const { result } = renderHook(() => useThemeToggle());

      expect(result.current.theme).toBeUndefined();
      expect(result.current.resolvedTheme).toBeUndefined();
      expect(result.current.isDark).toBe(false);
      expect(result.current.isLight).toBe(false);
      expect(result.current.isSystem).toBe(false);
    });

    it('should handle undefined resolvedTheme gracefully', () => {
      vi.mocked(NextThemes.useTheme).mockReturnValue({
        theme: 'system',
        setTheme: mockSetTheme,
        resolvedTheme: undefined,
        themes: ['light', 'dark', 'system'],
        systemTheme: undefined,
        forcedTheme: undefined,
      });

      const { result } = renderHook(() => useThemeToggle());

      expect(result.current.isSystem).toBe(true);
      expect(result.current.isDark).toBe(false);
      expect(result.current.isLight).toBe(false);
    });
  });

  describe('Toggle Logic', () => {
    it('should toggle from light to dark', () => {
      vi.mocked(NextThemes.useTheme).mockReturnValue({
        theme: 'light',
        setTheme: mockSetTheme,
        resolvedTheme: 'light',
        themes: ['light', 'dark', 'system'],
        systemTheme: 'light',
        forcedTheme: undefined,
      });

      const { result } = renderHook(() => useThemeToggle());

      act(() => {
        result.current.toggleTheme();
      });

      expect(mockSetTheme).toHaveBeenCalledWith('dark');
      expect(mockSetTheme).toHaveBeenCalledTimes(1);
    });

    it('should toggle from dark to light', () => {
      vi.mocked(NextThemes.useTheme).mockReturnValue({
        theme: 'dark',
        setTheme: mockSetTheme,
        resolvedTheme: 'dark',
        themes: ['light', 'dark', 'system'],
        systemTheme: 'dark',
        forcedTheme: undefined,
      });

      const { result } = renderHook(() => useThemeToggle());

      act(() => {
        result.current.toggleTheme();
      });

      expect(mockSetTheme).toHaveBeenCalledWith('light');
      expect(mockSetTheme).toHaveBeenCalledTimes(1);
    });

    it('should toggle from system (resolved dark) to light', () => {
      vi.mocked(NextThemes.useTheme).mockReturnValue({
        theme: 'system',
        setTheme: mockSetTheme,
        resolvedTheme: 'dark',
        themes: ['light', 'dark', 'system'],
        systemTheme: 'dark',
        forcedTheme: undefined,
      });

      const { result } = renderHook(() => useThemeToggle());

      act(() => {
        result.current.toggleTheme();
      });

      expect(mockSetTheme).toHaveBeenCalledWith('light');
    });

    it('should toggle from system (resolved light) to dark', () => {
      vi.mocked(NextThemes.useTheme).mockReturnValue({
        theme: 'system',
        setTheme: mockSetTheme,
        resolvedTheme: 'light',
        themes: ['light', 'dark', 'system'],
        systemTheme: 'light',
        forcedTheme: undefined,
      });

      const { result } = renderHook(() => useThemeToggle());

      act(() => {
        result.current.toggleTheme();
      });

      expect(mockSetTheme).toHaveBeenCalledWith('dark');
    });

    it('should setLight method work correctly', () => {
      vi.mocked(NextThemes.useTheme).mockReturnValue({
        theme: 'dark',
        setTheme: mockSetTheme,
        resolvedTheme: 'dark',
        themes: ['light', 'dark', 'system'],
        systemTheme: 'dark',
        forcedTheme: undefined,
      });

      const { result } = renderHook(() => useThemeToggle());

      act(() => {
        result.current.setLight();
      });

      expect(mockSetTheme).toHaveBeenCalledWith('light');
    });

    it('should setDark method work correctly', () => {
      vi.mocked(NextThemes.useTheme).mockReturnValue({
        theme: 'light',
        setTheme: mockSetTheme,
        resolvedTheme: 'light',
        themes: ['light', 'dark', 'system'],
        systemTheme: 'light',
        forcedTheme: undefined,
      });

      const { result } = renderHook(() => useThemeToggle());

      act(() => {
        result.current.setDark();
      });

      expect(mockSetTheme).toHaveBeenCalledWith('dark');
    });
  });

  describe('System Preference', () => {
    it('should setSystem method work correctly', () => {
      vi.mocked(NextThemes.useTheme).mockReturnValue({
        theme: 'light',
        setTheme: mockSetTheme,
        resolvedTheme: 'light',
        themes: ['light', 'dark', 'system'],
        systemTheme: 'light',
        forcedTheme: undefined,
      });

      const { result } = renderHook(() => useThemeToggle());

      act(() => {
        result.current.setSystem();
      });

      expect(mockSetTheme).toHaveBeenCalledWith('system');
    });

    it('should detect system preference is dark', () => {
      vi.mocked(NextThemes.useTheme).mockReturnValue({
        theme: 'system',
        setTheme: mockSetTheme,
        resolvedTheme: 'dark',
        themes: ['light', 'dark', 'system'],
        systemTheme: 'dark',
        forcedTheme: undefined,
      });

      const { result } = renderHook(() => useThemeToggle());

      expect(result.current.isSystem).toBe(true);
      expect(result.current.resolvedTheme).toBe('dark');
      expect(result.current.isDark).toBe(true);
    });

    it('should detect system preference is light', () => {
      vi.mocked(NextThemes.useTheme).mockReturnValue({
        theme: 'system',
        setTheme: mockSetTheme,
        resolvedTheme: 'light',
        themes: ['light', 'dark', 'system'],
        systemTheme: 'light',
        forcedTheme: undefined,
      });

      const { result } = renderHook(() => useThemeToggle());

      expect(result.current.isSystem).toBe(true);
      expect(result.current.resolvedTheme).toBe('light');
      expect(result.current.isLight).toBe(true);
    });

    it('should not show isSystem when theme is explicitly set', () => {
      vi.mocked(NextThemes.useTheme).mockReturnValue({
        theme: 'dark',
        setTheme: mockSetTheme,
        resolvedTheme: 'dark',
        themes: ['light', 'dark', 'system'],
        systemTheme: 'light',
        forcedTheme: undefined,
      });

      const { result } = renderHook(() => useThemeToggle());

      expect(result.current.isSystem).toBe(false);
    });

    it('should toggle correctly when system preference changes', () => {
      const { result, rerender } = renderHook(() => useThemeToggle());

      // Initial system preference: dark
      vi.mocked(NextThemes.useTheme).mockReturnValue({
        theme: 'system',
        setTheme: mockSetTheme,
        resolvedTheme: 'dark',
        themes: ['light', 'dark', 'system'],
        systemTheme: 'dark',
        forcedTheme: undefined,
      });

      rerender();
      expect(result.current.isDark).toBe(true);

      // System preference changes to light
      vi.mocked(NextThemes.useTheme).mockReturnValue({
        theme: 'system',
        setTheme: mockSetTheme,
        resolvedTheme: 'light',
        themes: ['light', 'dark', 'system'],
        systemTheme: 'light',
        forcedTheme: undefined,
      });

      rerender();
      expect(result.current.isLight).toBe(true);
    });
  });

  describe('Memoization and Performance', () => {
    it('should memoize isDark correctly', () => {
      vi.mocked(NextThemes.useTheme).mockReturnValue({
        theme: 'dark',
        setTheme: mockSetTheme,
        resolvedTheme: 'dark',
        themes: ['light', 'dark', 'system'],
        systemTheme: 'dark',
        forcedTheme: undefined,
      });

      const { result, rerender } = renderHook(() => useThemeToggle());

      const firstIsDark = result.current.isDark;
      rerender();
      const secondIsDark = result.current.isDark;

      expect(firstIsDark).toBe(secondIsDark);
      expect(firstIsDark).toBe(true);
    });

    it('should memoize isLight correctly', () => {
      vi.mocked(NextThemes.useTheme).mockReturnValue({
        theme: 'light',
        setTheme: mockSetTheme,
        resolvedTheme: 'light',
        themes: ['light', 'dark', 'system'],
        systemTheme: 'light',
        forcedTheme: undefined,
      });

      const { result, rerender } = renderHook(() => useThemeToggle());

      const firstIsLight = result.current.isLight;
      rerender();
      const secondIsLight = result.current.isLight;

      expect(firstIsLight).toBe(secondIsLight);
      expect(firstIsLight).toBe(true);
    });

    it('should memoize isSystem correctly', () => {
      vi.mocked(NextThemes.useTheme).mockReturnValue({
        theme: 'system',
        setTheme: mockSetTheme,
        resolvedTheme: 'dark',
        themes: ['light', 'dark', 'system'],
        systemTheme: 'dark',
        forcedTheme: undefined,
      });

      const { result, rerender } = renderHook(() => useThemeToggle());

      const firstIsSystem = result.current.isSystem;
      rerender();
      const secondIsSystem = result.current.isSystem;

      expect(firstIsSystem).toBe(secondIsSystem);
      expect(firstIsSystem).toBe(true);
    });

    it('should maintain stable function references across rerenders', () => {
      vi.mocked(NextThemes.useTheme).mockReturnValue({
        theme: 'light',
        setTheme: mockSetTheme,
        resolvedTheme: 'light',
        themes: ['light', 'dark', 'system'],
        systemTheme: 'light',
        forcedTheme: undefined,
      });

      const { result, rerender } = renderHook(() => useThemeToggle());

      const firstToggleTheme = result.current.toggleTheme;
      const firstSetLight = result.current.setLight;
      const firstSetDark = result.current.setDark;
      const firstSetSystem = result.current.setSystem;

      rerender();

      expect(result.current.toggleTheme).toBe(firstToggleTheme);
      expect(result.current.setLight).toBe(firstSetLight);
      expect(result.current.setDark).toBe(firstSetDark);
      expect(result.current.setSystem).toBe(firstSetSystem);
    });
  });

  describe('Edge Cases', () => {
    it('should handle rapid toggle calls', () => {
      vi.mocked(NextThemes.useTheme).mockReturnValue({
        theme: 'light',
        setTheme: mockSetTheme,
        resolvedTheme: 'light',
        themes: ['light', 'dark', 'system'],
        systemTheme: 'light',
        forcedTheme: undefined,
      });

      const { result } = renderHook(() => useThemeToggle());

      act(() => {
        result.current.toggleTheme();
        result.current.toggleTheme();
        result.current.toggleTheme();
      });

      expect(mockSetTheme).toHaveBeenCalledTimes(3);
    });

    it('should handle setLight being called when already light', () => {
      vi.mocked(NextThemes.useTheme).mockReturnValue({
        theme: 'light',
        setTheme: mockSetTheme,
        resolvedTheme: 'light',
        themes: ['light', 'dark', 'system'],
        systemTheme: 'light',
        forcedTheme: undefined,
      });

      const { result } = renderHook(() => useThemeToggle());

      act(() => {
        result.current.setLight();
      });

      expect(mockSetTheme).toHaveBeenCalledWith('light');
    });

    it('should handle setDark being called when already dark', () => {
      vi.mocked(NextThemes.useTheme).mockReturnValue({
        theme: 'dark',
        setTheme: mockSetTheme,
        resolvedTheme: 'dark',
        themes: ['light', 'dark', 'system'],
        systemTheme: 'dark',
        forcedTheme: undefined,
      });

      const { result } = renderHook(() => useThemeToggle());

      act(() => {
        result.current.setDark();
      });

      expect(mockSetTheme).toHaveBeenCalledWith('dark');
    });

    it('should handle setSystem being called when already system', () => {
      vi.mocked(NextThemes.useTheme).mockReturnValue({
        theme: 'system',
        setTheme: mockSetTheme,
        resolvedTheme: 'dark',
        themes: ['light', 'dark', 'system'],
        systemTheme: 'dark',
        forcedTheme: undefined,
      });

      const { result } = renderHook(() => useThemeToggle());

      act(() => {
        result.current.setSystem();
      });

      expect(mockSetTheme).toHaveBeenCalledWith('system');
    });

    it('should handle hook unmounting gracefully', () => {
      vi.mocked(NextThemes.useTheme).mockReturnValue({
        theme: 'light',
        setTheme: mockSetTheme,
        resolvedTheme: 'light',
        themes: ['light', 'dark', 'system'],
        systemTheme: 'light',
        forcedTheme: undefined,
      });

      const { result, unmount } = renderHook(() => useThemeToggle());

      expect(result.current.theme).toBe('light');

      unmount();

      // No errors should be thrown
      expect(true).toBe(true);
    });
  });
});
