// ABOUTME: Test fixtures for theme-related tests providing mock theme states and configurations
// ABOUTME: Includes mock values for different theme states (light, dark, system) and localStorage scenarios

export const themeFixtures = {
  // Mock theme states
  lightTheme: {
    theme: 'light',
    resolvedTheme: 'light',
    setTheme: () => {},
  },

  darkTheme: {
    theme: 'dark',
    resolvedTheme: 'dark',
    setTheme: () => {},
  },

  systemTheme: {
    theme: 'system',
    resolvedTheme: 'dark', // Assumes dark system preference
    setTheme: () => {},
  },

  systemThemeLight: {
    theme: 'system',
    resolvedTheme: 'light', // Assumes light system preference
    setTheme: () => {},
  },

  // Mock localStorage values
  localStorage: {
    theme: {
      light: 'light',
      dark: 'dark',
      system: 'system',
    },
  },

  // Mock media query values
  mediaQueries: {
    darkMode: '(prefers-color-scheme: dark)',
    lightMode: '(prefers-color-scheme: light)',
  },
};
