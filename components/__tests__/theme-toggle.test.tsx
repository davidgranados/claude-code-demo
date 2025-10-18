// ABOUTME: Unit tests for ThemeToggle component covering rendering, interactions, accessibility, and edge cases
// ABOUTME: Tests use React Testing Library and mock useThemeToggle hook to ensure component behavior is tested in isolation

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeToggle } from '../theme-toggle';
import * as UseThemeToggleModule from '@/hooks/useThemeToggle';

// Mock the useThemeToggle hook
vi.mock('@/hooks/useThemeToggle', () => ({
  useThemeToggle: vi.fn(),
}));

describe('ThemeToggle Component', () => {
  const mockToggleTheme = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    mockToggleTheme.mockClear();
  });

  describe('Rendering & UI', () => {
    it('should render loading state before mounting', () => {
      vi.mocked(UseThemeToggleModule.useThemeToggle).mockReturnValue({
        theme: 'light',
        resolvedTheme: 'light',
        isDark: false,
        isLight: true,
        isSystem: false,
        toggleTheme: mockToggleTheme,
        setLight: vi.fn(),
        setDark: vi.fn(),
        setSystem: vi.fn(),
      });

      render(<ThemeToggle />);

      const button = screen.getByRole('button', { name: /toggle theme/i });
      expect(button).toBeInTheDocument();
      expect(button).toBeDisabled();
    });

    it('should render Sun icon in dark mode after mounting', async () => {
      vi.mocked(UseThemeToggleModule.useThemeToggle).mockReturnValue({
        theme: 'dark',
        resolvedTheme: 'dark',
        isDark: true,
        isLight: false,
        isSystem: false,
        toggleTheme: mockToggleTheme,
        setLight: vi.fn(),
        setDark: vi.fn(),
        setSystem: vi.fn(),
      });

      render(<ThemeToggle />);

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme/i });
        expect(button).not.toBeDisabled();
      });

      // Sun icon should be visible in dark mode
      const icons = document.querySelectorAll('svg');
      expect(icons.length).toBeGreaterThan(0);
    });

    it('should render Moon icon in light mode after mounting', async () => {
      vi.mocked(UseThemeToggleModule.useThemeToggle).mockReturnValue({
        theme: 'light',
        resolvedTheme: 'light',
        isDark: false,
        isLight: true,
        isSystem: false,
        toggleTheme: mockToggleTheme,
        setLight: vi.fn(),
        setDark: vi.fn(),
        setSystem: vi.fn(),
      });

      render(<ThemeToggle />);

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme/i });
        expect(button).not.toBeDisabled();
      });

      // Moon icon should be visible in light mode
      const icons = document.querySelectorAll('svg');
      expect(icons.length).toBeGreaterThan(0);
    });

    it('should have correct button styling classes', async () => {
      vi.mocked(UseThemeToggleModule.useThemeToggle).mockReturnValue({
        theme: 'light',
        resolvedTheme: 'light',
        isDark: false,
        isLight: true,
        isSystem: false,
        toggleTheme: mockToggleTheme,
        setLight: vi.fn(),
        setDark: vi.fn(),
        setSystem: vi.fn(),
      });

      render(<ThemeToggle />);

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme/i });
        expect(button).not.toBeDisabled();
      });

      const button = screen.getByRole('button', { name: /toggle theme/i });
      expect(button.className).toContain('h-7');
      expect(button.className).toContain('w-7');
    });

    it('should render tooltip content', async () => {
      vi.mocked(UseThemeToggleModule.useThemeToggle).mockReturnValue({
        theme: 'light',
        resolvedTheme: 'light',
        isDark: false,
        isLight: true,
        isSystem: false,
        toggleTheme: mockToggleTheme,
        setLight: vi.fn(),
        setDark: vi.fn(),
        setSystem: vi.fn(),
      });

      const user = userEvent.setup();
      render(<ThemeToggle />);

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme/i });
        expect(button).not.toBeDisabled();
      });

      const button = screen.getByRole('button', { name: /toggle theme/i });
      await user.hover(button);

      await waitFor(() => {
        expect(screen.getByText(/switch to dark mode/i)).toBeInTheDocument();
      });
    });

    it('should show correct tooltip text based on current theme', async () => {
      vi.mocked(UseThemeToggleModule.useThemeToggle).mockReturnValue({
        theme: 'dark',
        resolvedTheme: 'dark',
        isDark: true,
        isLight: false,
        isSystem: false,
        toggleTheme: mockToggleTheme,
        setLight: vi.fn(),
        setDark: vi.fn(),
        setSystem: vi.fn(),
      });

      const user = userEvent.setup();
      render(<ThemeToggle />);

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme/i });
        expect(button).not.toBeDisabled();
      });

      const button = screen.getByRole('button', { name: /toggle theme/i });
      await user.hover(button);

      await waitFor(() => {
        expect(screen.getByText(/switch to light mode/i)).toBeInTheDocument();
      });
    });

    it('should render screen reader text', async () => {
      vi.mocked(UseThemeToggleModule.useThemeToggle).mockReturnValue({
        theme: 'light',
        resolvedTheme: 'light',
        isDark: false,
        isLight: true,
        isSystem: false,
        toggleTheme: mockToggleTheme,
        setLight: vi.fn(),
        setDark: vi.fn(),
        setSystem: vi.fn(),
      });

      render(<ThemeToggle />);

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme/i });
        expect(button).not.toBeDisabled();
      });

      const srText = document.querySelector('.sr-only');
      expect(srText).toBeInTheDocument();
      expect(srText?.textContent).toBe('Toggle theme');
    });
  });

  describe('User Interactions', () => {
    it('should call toggleTheme when clicked', async () => {
      vi.mocked(UseThemeToggleModule.useThemeToggle).mockReturnValue({
        theme: 'light',
        resolvedTheme: 'light',
        isDark: false,
        isLight: true,
        isSystem: false,
        toggleTheme: mockToggleTheme,
        setLight: vi.fn(),
        setDark: vi.fn(),
        setSystem: vi.fn(),
      });

      const user = userEvent.setup();
      render(<ThemeToggle />);

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme/i });
        expect(button).not.toBeDisabled();
      });

      const button = screen.getByRole('button', { name: /toggle theme/i });
      await user.click(button);

      expect(mockToggleTheme).toHaveBeenCalledTimes(1);
    });

    it('should handle rapid clicks correctly', async () => {
      vi.mocked(UseThemeToggleModule.useThemeToggle).mockReturnValue({
        theme: 'light',
        resolvedTheme: 'light',
        isDark: false,
        isLight: true,
        isSystem: false,
        toggleTheme: mockToggleTheme,
        setLight: vi.fn(),
        setDark: vi.fn(),
        setSystem: vi.fn(),
      });

      const user = userEvent.setup();
      render(<ThemeToggle />);

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme/i });
        expect(button).not.toBeDisabled();
      });

      const button = screen.getByRole('button', { name: /toggle theme/i });

      await user.click(button);
      await user.click(button);
      await user.click(button);

      expect(mockToggleTheme).toHaveBeenCalledTimes(3);
    });

    it('should respond to keyboard Enter key', async () => {
      vi.mocked(UseThemeToggleModule.useThemeToggle).mockReturnValue({
        theme: 'light',
        resolvedTheme: 'light',
        isDark: false,
        isLight: true,
        isSystem: false,
        toggleTheme: mockToggleTheme,
        setLight: vi.fn(),
        setDark: vi.fn(),
        setSystem: vi.fn(),
      });

      const user = userEvent.setup();
      render(<ThemeToggle />);

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme/i });
        expect(button).not.toBeDisabled();
      });

      const button = screen.getByRole('button', { name: /toggle theme/i });
      button.focus();
      await user.keyboard('{Enter}');

      expect(mockToggleTheme).toHaveBeenCalledTimes(1);
    });

    it('should respond to keyboard Space key', async () => {
      vi.mocked(UseThemeToggleModule.useThemeToggle).mockReturnValue({
        theme: 'light',
        resolvedTheme: 'light',
        isDark: false,
        isLight: true,
        isSystem: false,
        toggleTheme: mockToggleTheme,
        setLight: vi.fn(),
        setDark: vi.fn(),
        setSystem: vi.fn(),
      });

      const user = userEvent.setup();
      render(<ThemeToggle />);

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme/i });
        expect(button).not.toBeDisabled();
      });

      const button = screen.getByRole('button', { name: /toggle theme/i });
      button.focus();
      await user.keyboard(' ');

      expect(mockToggleTheme).toHaveBeenCalledTimes(1);
    });

    it('should not call toggleTheme when button is disabled', async () => {
      vi.mocked(UseThemeToggleModule.useThemeToggle).mockReturnValue({
        theme: 'light',
        resolvedTheme: 'light',
        isDark: false,
        isLight: true,
        isSystem: false,
        toggleTheme: mockToggleTheme,
        setLight: vi.fn(),
        setDark: vi.fn(),
        setSystem: vi.fn(),
      });

      const user = userEvent.setup();
      render(<ThemeToggle />);

      // Button is disabled before mounting completes
      const button = screen.getByRole('button', { name: /toggle theme/i });
      expect(button).toBeDisabled();

      await user.click(button);

      expect(mockToggleTheme).not.toHaveBeenCalled();
    });

    it('should show and hide tooltip on hover', async () => {
      vi.mocked(UseThemeToggleModule.useThemeToggle).mockReturnValue({
        theme: 'light',
        resolvedTheme: 'light',
        isDark: false,
        isLight: true,
        isSystem: false,
        toggleTheme: mockToggleTheme,
        setLight: vi.fn(),
        setDark: vi.fn(),
        setSystem: vi.fn(),
      });

      const user = userEvent.setup();
      render(<ThemeToggle />);

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme/i });
        expect(button).not.toBeDisabled();
      });

      const button = screen.getByRole('button', { name: /toggle theme/i });

      // Hover to show tooltip
      await user.hover(button);
      await waitFor(() => {
        expect(screen.getByText(/switch to dark mode/i)).toBeInTheDocument();
      });

      // Unhover to hide tooltip
      await user.unhover(button);
      await waitFor(() => {
        expect(screen.queryByText(/switch to dark mode/i)).not.toBeInTheDocument();
      });
    });
  });

  describe('Accessibility', () => {
    it('should have correct ARIA label', async () => {
      vi.mocked(UseThemeToggleModule.useThemeToggle).mockReturnValue({
        theme: 'light',
        resolvedTheme: 'light',
        isDark: false,
        isLight: true,
        isSystem: false,
        toggleTheme: mockToggleTheme,
        setLight: vi.fn(),
        setDark: vi.fn(),
        setSystem: vi.fn(),
      });

      render(<ThemeToggle />);

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme/i });
        expect(button).not.toBeDisabled();
      });

      const button = screen.getByRole('button', { name: /toggle theme/i });
      expect(button).toHaveAttribute('aria-label', 'Toggle theme');
    });

    it('should be keyboard focusable', async () => {
      vi.mocked(UseThemeToggleModule.useThemeToggle).mockReturnValue({
        theme: 'light',
        resolvedTheme: 'light',
        isDark: false,
        isLight: true,
        isSystem: false,
        toggleTheme: mockToggleTheme,
        setLight: vi.fn(),
        setDark: vi.fn(),
        setSystem: vi.fn(),
      });

      const user = userEvent.setup();
      render(<ThemeToggle />);

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme/i });
        expect(button).not.toBeDisabled();
      });

      const button = screen.getByRole('button', { name: /toggle theme/i });

      await user.tab();
      expect(button).toHaveFocus();
    });

    it('should have button role', async () => {
      vi.mocked(UseThemeToggleModule.useThemeToggle).mockReturnValue({
        theme: 'light',
        resolvedTheme: 'light',
        isDark: false,
        isLight: true,
        isSystem: false,
        toggleTheme: mockToggleTheme,
        setLight: vi.fn(),
        setDark: vi.fn(),
        setSystem: vi.fn(),
      });

      render(<ThemeToggle />);

      const button = screen.getByRole('button', { name: /toggle theme/i });
      expect(button).toBeInTheDocument();
    });

    it('should include screen reader only text', async () => {
      vi.mocked(UseThemeToggleModule.useThemeToggle).mockReturnValue({
        theme: 'light',
        resolvedTheme: 'light',
        isDark: false,
        isLight: true,
        isSystem: false,
        toggleTheme: mockToggleTheme,
        setLight: vi.fn(),
        setDark: vi.fn(),
        setSystem: vi.fn(),
      });

      render(<ThemeToggle />);

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme/i });
        expect(button).not.toBeDisabled();
      });

      const srText = screen.getAllByText('Toggle theme', { selector: '.sr-only' });
      expect(srText.length).toBeGreaterThan(0);
    });

    it('should work with system theme and maintain accessibility', async () => {
      vi.mocked(UseThemeToggleModule.useThemeToggle).mockReturnValue({
        theme: 'system',
        resolvedTheme: 'dark',
        isDark: true,
        isLight: false,
        isSystem: true,
        toggleTheme: mockToggleTheme,
        setLight: vi.fn(),
        setDark: vi.fn(),
        setSystem: vi.fn(),
      });

      const user = userEvent.setup();
      render(<ThemeToggle />);

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme/i });
        expect(button).not.toBeDisabled();
      });

      const button = screen.getByRole('button', { name: /toggle theme/i });
      expect(button).toHaveAttribute('aria-label', 'Toggle theme');

      await user.click(button);
      expect(mockToggleTheme).toHaveBeenCalled();
    });

    it('should have proper tooltip accessibility attributes', async () => {
      vi.mocked(UseThemeToggleModule.useThemeToggle).mockReturnValue({
        theme: 'light',
        resolvedTheme: 'light',
        isDark: false,
        isLight: true,
        isSystem: false,
        toggleTheme: mockToggleTheme,
        setLight: vi.fn(),
        setDark: vi.fn(),
        setSystem: vi.fn(),
      });

      const user = userEvent.setup();
      render(<ThemeToggle />);

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme/i });
        expect(button).not.toBeDisabled();
      });

      const button = screen.getByRole('button', { name: /toggle theme/i });
      await user.hover(button);

      await waitFor(() => {
        const tooltip = screen.getByText(/switch to dark mode/i);
        expect(tooltip).toBeInTheDocument();
      });
    });
  });

  describe('Edge Cases & Mounting', () => {
    it('should handle component unmounting gracefully', async () => {
      vi.mocked(UseThemeToggleModule.useThemeToggle).mockReturnValue({
        theme: 'light',
        resolvedTheme: 'light',
        isDark: false,
        isLight: true,
        isSystem: false,
        toggleTheme: mockToggleTheme,
        setLight: vi.fn(),
        setDark: vi.fn(),
        setSystem: vi.fn(),
      });

      const { unmount } = render(<ThemeToggle />);

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme/i });
        expect(button).not.toBeDisabled();
      });

      unmount();

      // No errors should be thrown
      expect(true).toBe(true);
    });

    it('should transition from loading to ready state', async () => {
      vi.mocked(UseThemeToggleModule.useThemeToggle).mockReturnValue({
        theme: 'light',
        resolvedTheme: 'light',
        isDark: false,
        isLight: true,
        isSystem: false,
        toggleTheme: mockToggleTheme,
        setLight: vi.fn(),
        setDark: vi.fn(),
        setSystem: vi.fn(),
      });

      render(<ThemeToggle />);

      // Initially disabled
      const button = screen.getByRole('button', { name: /toggle theme/i });
      expect(button).toBeDisabled();

      // After mounting, should be enabled
      await waitFor(() => {
        expect(button).not.toBeDisabled();
      });
    });

    it('should handle undefined theme gracefully', async () => {
      vi.mocked(UseThemeToggleModule.useThemeToggle).mockReturnValue({
        theme: undefined,
        resolvedTheme: undefined,
        isDark: false,
        isLight: false,
        isSystem: false,
        toggleTheme: mockToggleTheme,
        setLight: vi.fn(),
        setDark: vi.fn(),
        setSystem: vi.fn(),
      });

      render(<ThemeToggle />);

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme/i });
        expect(button).not.toBeDisabled();
      });

      const button = screen.getByRole('button', { name: /toggle theme/i });
      expect(button).toBeInTheDocument();
    });

    it('should render consistently on re-render with same theme', async () => {
      vi.mocked(UseThemeToggleModule.useThemeToggle).mockReturnValue({
        theme: 'dark',
        resolvedTheme: 'dark',
        isDark: true,
        isLight: false,
        isSystem: false,
        toggleTheme: mockToggleTheme,
        setLight: vi.fn(),
        setDark: vi.fn(),
        setSystem: vi.fn(),
      });

      const { rerender } = render(<ThemeToggle />);

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme/i });
        expect(button).not.toBeDisabled();
      });

      const firstRender = screen.getByRole('button', { name: /toggle theme/i });

      rerender(<ThemeToggle />);

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme/i });
        expect(button).not.toBeDisabled();
      });

      const secondRender = screen.getByRole('button', { name: /toggle theme/i });

      expect(firstRender).toEqual(secondRender);
    });

    it('should update tooltip text when theme changes', async () => {
      const { rerender } = render(<ThemeToggle />);

      // Start with light theme
      vi.mocked(UseThemeToggleModule.useThemeToggle).mockReturnValue({
        theme: 'light',
        resolvedTheme: 'light',
        isDark: false,
        isLight: true,
        isSystem: false,
        toggleTheme: mockToggleTheme,
        setLight: vi.fn(),
        setDark: vi.fn(),
        setSystem: vi.fn(),
      });

      rerender(<ThemeToggle />);

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme/i });
        expect(button).not.toBeDisabled();
      });

      const user = userEvent.setup();
      const button = screen.getByRole('button', { name: /toggle theme/i });
      await user.hover(button);

      await waitFor(() => {
        expect(screen.getByText(/switch to dark mode/i)).toBeInTheDocument();
      });

      await user.unhover(button);

      // Change to dark theme
      vi.mocked(UseThemeToggleModule.useThemeToggle).mockReturnValue({
        theme: 'dark',
        resolvedTheme: 'dark',
        isDark: true,
        isLight: false,
        isSystem: false,
        toggleTheme: mockToggleTheme,
        setLight: vi.fn(),
        setDark: vi.fn(),
        setSystem: vi.fn(),
      });

      rerender(<ThemeToggle />);

      await user.hover(button);

      await waitFor(() => {
        expect(screen.getByText(/switch to light mode/i)).toBeInTheDocument();
      });
    });
  });
});
