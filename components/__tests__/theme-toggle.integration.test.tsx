// ABOUTME: Integration tests for ThemeToggle component with actual ThemeProvider context and real next-themes behavior
// ABOUTME: Tests full theme switching flow, persistence, multi-component sync, and SSR hydration without mocking the theme provider

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeToggle } from '../theme-toggle';
import { ThemeTestWrapper } from '../__test-helpers__/ThemeTestWrapper';

describe('ThemeToggle Integration Tests', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    window.localStorage.clear();

    // Reset DOM class list
    document.documentElement.classList.remove('dark', 'light');
  });

  afterEach(() => {
    window.localStorage.clear();
  });

  describe('Full Toggle Flow', () => {
    it('should toggle theme and persist to localStorage', async () => {
      const user = userEvent.setup();

      render(
        <ThemeTestWrapper themeProviderProps={{ defaultTheme: 'light' }}>
          <ThemeToggle />
        </ThemeTestWrapper>
      );

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme/i });
        expect(button).not.toBeDisabled();
      });

      // Initial state: light theme
      expect(window.localStorage.getItem('theme')).toBe('light');

      // Click to toggle to dark
      const button = screen.getByRole('button', { name: /toggle theme/i });
      await user.click(button);

      // Wait for theme to update in localStorage
      await waitFor(() => {
        expect(window.localStorage.getItem('theme')).toBe('dark');
      });

      // Click to toggle back to light
      await user.click(button);

      await waitFor(() => {
        expect(window.localStorage.getItem('theme')).toBe('light');
      });
    });

    it('should apply theme class to document element', async () => {
      const user = userEvent.setup();

      render(
        <ThemeTestWrapper themeProviderProps={{ defaultTheme: 'light' }}>
          <ThemeToggle />
        </ThemeTestWrapper>
      );

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme/i });
        expect(button).not.toBeDisabled();
      });

      const button = screen.getByRole('button', { name: /toggle theme/i });

      // Toggle to dark
      await user.click(button);

      await waitFor(() => {
        expect(document.documentElement.classList.contains('dark')).toBe(true);
      });

      // Toggle to light
      await user.click(button);

      await waitFor(() => {
        expect(document.documentElement.classList.contains('light')).toBe(true);
      });
    });

    it('should update tooltip text after theme toggle', async () => {
      const user = userEvent.setup();

      render(
        <ThemeTestWrapper themeProviderProps={{ defaultTheme: 'light' }}>
          <ThemeToggle />
        </ThemeTestWrapper>
      );

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme/i });
        expect(button).not.toBeDisabled();
      });

      const button = screen.getByRole('button', { name: /toggle theme/i });

      // Check initial tooltip
      await user.hover(button);
      await waitFor(() => {
        expect(screen.getByText(/switch to dark mode/i)).toBeInTheDocument();
      });
      await user.unhover(button);

      // Toggle theme
      await user.click(button);

      // Check updated tooltip
      await user.hover(button);
      await waitFor(() => {
        expect(screen.getByText(/switch to light mode/i)).toBeInTheDocument();
      });
    });
  });

  describe('Multi-Component Synchronization', () => {
    it('should keep multiple ThemeToggle components in sync', async () => {
      const user = userEvent.setup();

      render(
        <ThemeTestWrapper themeProviderProps={{ defaultTheme: 'light' }}>
          <div>
            <ThemeToggle />
            <ThemeToggle />
          </div>
        </ThemeTestWrapper>
      );

      await waitFor(() => {
        const buttons = screen.getAllByRole('button', { name: /toggle theme/i });
        buttons.forEach(button => {
          expect(button).not.toBeDisabled();
        });
      });

      const buttons = screen.getAllByRole('button', { name: /toggle theme/i });
      expect(buttons).toHaveLength(2);

      // Click first toggle
      await user.click(buttons[0]);

      // Both should reflect dark theme
      await waitFor(() => {
        expect(window.localStorage.getItem('theme')).toBe('dark');
        expect(document.documentElement.classList.contains('dark')).toBe(true);
      });

      // Click second toggle
      await user.click(buttons[1]);

      // Both should reflect light theme
      await waitFor(() => {
        expect(window.localStorage.getItem('theme')).toBe('light');
        expect(document.documentElement.classList.contains('light')).toBe(true);
      });
    });
  });

  describe('ThemeProvider Integration', () => {
    it('should respect ThemeProvider defaultTheme prop', async () => {
      render(
        <ThemeTestWrapper themeProviderProps={{ defaultTheme: 'dark' }}>
          <ThemeToggle />
        </ThemeTestWrapper>
      );

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme/i });
        expect(button).not.toBeDisabled();
      });

      // Should start with dark theme
      await waitFor(() => {
        expect(window.localStorage.getItem('theme')).toBe('dark');
      });
    });

    it('should work with system theme enabled', async () => {
      const user = userEvent.setup();

      render(
        <ThemeTestWrapper themeProviderProps={{ defaultTheme: 'system', enableSystem: true }}>
          <ThemeToggle />
        </ThemeTestWrapper>
      );

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme/i });
        expect(button).not.toBeDisabled();
      });

      // Should start with system theme
      await waitFor(() => {
        expect(window.localStorage.getItem('theme')).toBe('system');
      });

      // Toggle should switch to explicit theme
      const button = screen.getByRole('button', { name: /toggle theme/i });
      await user.click(button);

      await waitFor(() => {
        const theme = window.localStorage.getItem('theme');
        expect(theme === 'light' || theme === 'dark').toBe(true);
      });
    });

    it('should respect attribute prop from ThemeProvider', async () => {
      render(
        <ThemeTestWrapper themeProviderProps={{ defaultTheme: 'dark', attribute: 'class' }}>
          <ThemeToggle />
        </ThemeTestWrapper>
      );

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme/i });
        expect(button).not.toBeDisabled();
      });

      await waitFor(() => {
        expect(document.documentElement.classList.contains('dark')).toBe(true);
      });
    });
  });

  describe('Persistence Across Renders', () => {
    it('should restore theme from localStorage on mount', async () => {
      // Pre-populate localStorage
      window.localStorage.setItem('theme', 'dark');

      render(
        <ThemeTestWrapper themeProviderProps={{ defaultTheme: 'light' }}>
          <ThemeToggle />
        </ThemeTestWrapper>
      );

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme/i });
        expect(button).not.toBeDisabled();
      });

      // Should use localStorage value instead of default
      await waitFor(() => {
        expect(document.documentElement.classList.contains('dark')).toBe(true);
      });
    });

    it('should maintain theme after component remount', async () => {
      const user = userEvent.setup();

      const { unmount, rerender } = render(
        <ThemeTestWrapper themeProviderProps={{ defaultTheme: 'light' }}>
          <ThemeToggle />
        </ThemeTestWrapper>
      );

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme/i });
        expect(button).not.toBeDisabled();
      });

      // Toggle to dark
      const button = screen.getByRole('button', { name: /toggle theme/i });
      await user.click(button);

      await waitFor(() => {
        expect(window.localStorage.getItem('theme')).toBe('dark');
      });

      // Unmount and remount
      unmount();

      rerender(
        <ThemeTestWrapper themeProviderProps={{ defaultTheme: 'light' }}>
          <ThemeToggle />
        </ThemeTestWrapper>
      );

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme/i });
        expect(button).not.toBeDisabled();
      });

      // Should still be dark
      await waitFor(() => {
        expect(document.documentElement.classList.contains('dark')).toBe(true);
      });
    });
  });

  describe('SSR Hydration', () => {
    it('should not cause hydration warnings', async () => {
      const consoleWarnSpy = vi.spyOn(console, 'warn');
      const consoleErrorSpy = vi.spyOn(console, 'error');

      render(
        <ThemeTestWrapper themeProviderProps={{ defaultTheme: 'light' }}>
          <ThemeToggle />
        </ThemeTestWrapper>
      );

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme/i });
        expect(button).not.toBeDisabled();
      });

      // Check for hydration warnings
      const warnings = consoleWarnSpy.mock.calls.filter(call =>
        call.some(arg => typeof arg === 'string' && arg.includes('hydrat'))
      );
      const errors = consoleErrorSpy.mock.calls.filter(call =>
        call.some(arg => typeof arg === 'string' && arg.includes('hydrat'))
      );

      expect(warnings.length).toBe(0);
      expect(errors.length).toBe(0);

      consoleWarnSpy.mockRestore();
      consoleErrorSpy.mockRestore();
    });

    it('should render loading state before client-side hydration', () => {
      render(
        <ThemeTestWrapper themeProviderProps={{ defaultTheme: 'light' }}>
          <ThemeToggle />
        </ThemeTestWrapper>
      );

      // Immediately after render (before mounting), button should be disabled
      const button = screen.getByRole('button', { name: /toggle theme/i });
      expect(button).toBeDisabled();
    });
  });

  describe('Edge Cases', () => {
    it('should handle localStorage being disabled gracefully', async () => {
      // Mock localStorage to throw errors
      const originalLocalStorage = window.localStorage;
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new Error('localStorage is not available');
        },
        configurable: true,
      });

      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      render(
        <ThemeTestWrapper themeProviderProps={{ defaultTheme: 'light' }}>
          <ThemeToggle />
        </ThemeTestWrapper>
      );

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme/i });
        expect(button).not.toBeDisabled();
      });

      // Component should still render
      const button = screen.getByRole('button', { name: /toggle theme/i });
      expect(button).toBeInTheDocument();

      // Restore localStorage
      Object.defineProperty(window, 'localStorage', {
        value: originalLocalStorage,
        configurable: true,
        writable: true,
      });

      consoleErrorSpy.mockRestore();
    });

    it('should handle rapid theme changes without errors', async () => {
      const user = userEvent.setup();

      render(
        <ThemeTestWrapper themeProviderProps={{ defaultTheme: 'light' }}>
          <ThemeToggle />
        </ThemeTestWrapper>
      );

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme/i });
        expect(button).not.toBeDisabled();
      });

      const button = screen.getByRole('button', { name: /toggle theme/i });

      // Rapid clicks
      await user.click(button);
      await user.click(button);
      await user.click(button);
      await user.click(button);
      await user.click(button);

      // Should still have a valid theme
      await waitFor(() => {
        const theme = window.localStorage.getItem('theme');
        expect(theme === 'light' || theme === 'dark').toBe(true);
      });
    });
  });
});
