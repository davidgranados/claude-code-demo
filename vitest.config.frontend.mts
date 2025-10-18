// ABOUTME: Vitest configuration for frontend components and hooks testing with React Testing Library
// ABOUTME: Uses jsdom environment for DOM testing and enforces 85%+ coverage thresholds for frontend code

import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],

  test: {
    // Use jsdom environment for React component testing
    environment: 'jsdom',

    // Enable global test APIs (describe, it, expect) without imports
    globals: true,

    // Setup file for test environment configuration
    setupFiles: ['./vitest.setup.frontend.mts'],

    // Run tests in parallel for better performance
    pool: 'threads',
    poolOptions: {
      threads: {
        singleThread: false,
      },
    },

    // Test file patterns
    include: [
      'components/**/*.test.tsx',
      'hooks/**/*.test.ts',
      'app/**/*.test.tsx',
    ],
    exclude: ['node_modules', 'dist', '.next', 'coverage', 'src/**'],

    // Clear mocks automatically between tests
    clearMocks: true,
    resetMocks: true,
    restoreMocks: true,

    // Test timeout
    testTimeout: 10000,

    // Coverage configuration
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html', 'lcov'],

      // Include frontend files
      include: [
        'components/**/*.{ts,tsx}',
        'hooks/**/*.ts',
        'app/**/*.{ts,tsx}',
      ],

      // Exclude test files, helpers, and configuration
      exclude: [
        '**/__tests__/**',
        '**/__test-helpers__/**',
        '**/*.test.ts',
        '**/*.test.tsx',
        '**/*.spec.ts',
        '**/*.spec.tsx',
        '**/index.ts',
        'components/ui/**', // shadcn/ui components
        'app/layout.tsx', // Root layout (tested via integration)
        'app/**/layout.tsx',
        'app/**/page.tsx',
      ],

      // Enforce coverage thresholds for frontend components
      thresholds: {
        statements: 85,
        branches: 80,
        functions: 85,
        lines: 85,
      },

      // Report uncovered lines
      all: true,
      reportOnFailure: true,
    },
  },

  // Path resolution matching tsconfig.json
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './'),
      '@/components': path.resolve(__dirname, './components'),
      '@/hooks': path.resolve(__dirname, './hooks'),
      '@/lib': path.resolve(__dirname, './lib'),
      '@/domain': path.resolve(__dirname, './src/domain'),
      '@/application': path.resolve(__dirname, './src/application'),
      '@/infrastructure': path.resolve(__dirname, './src/infrastructure'),
      '@/presentation': path.resolve(__dirname, './src/presentation'),
    },
  },
});
