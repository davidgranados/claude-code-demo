// ABOUTME: Test wrapper component that provides ThemeProvider context for testing theme-related components
// ABOUTME: Supports custom theme provider props and optional QueryClientProvider for components that need React Query

import * as React from 'react';
import { ThemeProvider } from '../theme-provider';
import { type ThemeProviderProps } from 'next-themes/dist/types';

interface ThemeTestWrapperProps {
  children: React.ReactNode;
  themeProviderProps?: Partial<ThemeProviderProps>;
}

export function ThemeTestWrapper({
  children,
  themeProviderProps = {},
}: ThemeTestWrapperProps) {
  const defaultProps: ThemeProviderProps = {
    attribute: 'class',
    defaultTheme: 'system',
    enableSystem: true,
    disableTransitionOnChange: true,
    ...themeProviderProps,
  };

  return <ThemeProvider {...defaultProps}>{children}</ThemeProvider>;
}
