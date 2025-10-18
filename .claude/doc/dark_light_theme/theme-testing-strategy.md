# Dark/Light Theme Testing Strategy

**Feature**: Dark/Light Theme Toggle
**Date**: 2025-10-18
**Status**: Test Planning Phase
**Testing Framework**: Vitest + React Testing Library (unit/integration), Playwright (e2e - if needed)

---

## Table of Contents

1. [Testing Overview](#testing-overview)
2. [Test Architecture](#test-architecture)
3. [Unit Tests](#unit-tests)
4. [Integration Tests](#integration-tests)
5. [E2E Tests](#e2e-tests)
6. [Mocking Strategies](#mocking-strategies)
7. [Edge Cases & Failure Scenarios](#edge-cases--failure-scenarios)
8. [Coverage Goals](#coverage-goals)
9. [Test Data & Fixtures](#test-data--fixtures)
10. [Appendix: Test Structure Examples](#appendix-test-structure-examples)

---

## Testing Overview

### Testing Philosophy
Following the project's testing pyramid approach:
- **Unit Tests (60%)**: Component behavior, hook logic, isolated functions
- **Integration Tests (30%)**: Component + hook + localStorage + ThemeProvider interactions
- **E2E Tests (10%)**: Full user flows across page loads (minimal, targeted)

### Components Under Test
1. **ThemeToggle Component** (`components/theme-toggle.tsx`)
2. **useThemeToggle Hook** (`hooks/useThemeToggle.ts`)
3. **ThemeProvider Integration** (next-themes in `app/layout.tsx`)
4. **Theme Persistence** (localStorage)
5. **SSR Hydration** (no flash of unstyled content)
6. **System Preference Detection** (media query integration)

### Testing Stack Configuration

#### Vitest Configuration for React Components
Since the current `vitest.config.ts` is configured for Node environment (domain layer), we'll need a separate configuration for React component tests:

**Proposed**: Create `vitest.config.frontend.ts` with:
- Environment: `jsdom` (for React component testing)
- Setup file: `vitest.setup.ts` (for React Testing Library matchers)
- Include: `app/**/*.test.{ts,tsx}`, `components/**/*.test.{ts,tsx}`, `hooks/**/*.test.{ts,tsx}`
- Coverage: Focus on frontend layers

---

## Test Architecture

### File Organization
```
app/features/theme/
├── components/
│   ├── ThemeToggle.tsx
│   └── __tests__/
│       ├── ThemeToggle.test.tsx
│       └── ThemeToggle.integration.test.tsx
├── hooks/
│   ├── useThemeToggle.ts
│   └── __tests__/
│       ├── useThemeToggle.test.ts
│       └── useThemeToggle.integration.test.ts
└── __test-helpers__/
    ├── ThemeTestWrapper.tsx
    └── theme-test-utils.ts

components/
└── theme-toggle.tsx (if placed here instead)

e2e/ (root level - if needed)
└── theme.spec.ts
```

### Test File Naming Conventions
- **Unit tests**: `*.test.{ts,tsx}`
- **Integration tests**: `*.integration.test.{ts,tsx}`
- **E2E tests**: `*.spec.ts`

---

## Unit Tests

### 1. ThemeToggle Component Unit Tests

**File**: `components/__tests__/ThemeToggle.test.tsx` or `app/features/theme/components/__tests__/ThemeToggle.test.tsx`

**Test Categories**:

#### 1.1 Rendering & UI
- [ ] Should render toggle button with correct initial icon (sun/moon)
- [ ] Should render with accessible attributes (aria-label, role)
- [ ] Should render tooltip with current theme description
- [ ] Should match snapshot for light theme state
- [ ] Should match snapshot for dark theme state
- [ ] Should render with custom className if provided
- [ ] Should not render if theme is not loaded (loading state)

#### 1.2 User Interactions
- [ ] Should call theme toggle handler on button click
- [ ] Should toggle icon from sun to moon on click
- [ ] Should toggle icon from moon to sun on click
- [ ] Should support keyboard interaction (Enter/Space)
- [ ] Should show tooltip on hover (if using Tooltip component)
- [ ] Should be disabled during theme transition (if applicable)
- [ ] Should handle rapid clicks without errors

#### 1.3 Props & Customization
- [ ] Should accept and apply custom size prop
- [ ] Should accept and apply custom variant prop
- [ ] Should accept custom icons for light/dark modes
- [ ] Should forward ref to button element
- [ ] Should merge custom className with base classes
- [ ] Should spread additional button props

#### 1.4 Accessibility
- [ ] Should have proper ARIA label describing current theme
- [ ] Should have role="button" if not using button element
- [ ] Should be keyboard navigable (tab focus)
- [ ] Should announce theme change to screen readers
- [ ] Should have proper focus indicators
- [ ] Should meet WCAG 2.1 AA color contrast requirements

**Pseudo-code Example**:
```typescript
describe('ThemeToggle Component', () => {
  describe('Rendering', () => {
    it('should render with sun icon when theme is dark', () => {
      // Mock useTheme to return 'dark'
      const mockUseTheme = vi.fn(() => ({ theme: 'dark', setTheme: vi.fn() }));

      render(<ThemeToggle />);

      // Verify sun icon is rendered (to switch to light)
      expect(screen.getByLabelText(/light mode/i)).toBeInTheDocument();
      expect(screen.getByRole('button')).toHaveAccessibleName(/light mode/i);
    });
  });

  describe('Interactions', () => {
    it('should toggle theme from dark to light on click', async () => {
      const mockSetTheme = vi.fn();
      const mockUseTheme = vi.fn(() => ({ theme: 'dark', setTheme: mockSetTheme }));

      const user = userEvent.setup();
      render(<ThemeToggle />);

      await user.click(screen.getByRole('button'));

      expect(mockSetTheme).toHaveBeenCalledWith('light');
    });
  });
});
```

---

### 2. useThemeToggle Hook Unit Tests

**File**: `hooks/__tests__/useThemeToggle.test.ts`

**Test Categories**:

#### 2.1 Hook Initialization
- [ ] Should return current theme from next-themes
- [ ] Should return setTheme function
- [ ] Should return theme loading state
- [ ] Should handle undefined theme during SSR
- [ ] Should default to system preference if no stored theme
- [ ] Should return resolvedTheme (actual applied theme)

#### 2.2 Theme Toggle Logic
- [ ] Should toggle from light to dark
- [ ] Should toggle from dark to light
- [ ] Should toggle from system to light
- [ ] Should toggle from system to dark
- [ ] Should cycle through light -> dark -> light
- [ ] Should handle theme change side effects

#### 2.3 System Preference Integration
- [ ] Should detect system preference on mount
- [ ] Should respect system preference when theme is 'system'
- [ ] Should update when system preference changes
- [ ] Should override system preference when user selects theme
- [ ] Should return correct resolvedTheme based on system

#### 2.4 Persistence
- [ ] Should persist theme selection to localStorage
- [ ] Should read persisted theme on mount
- [ ] Should handle localStorage read errors gracefully
- [ ] Should handle localStorage write errors gracefully
- [ ] Should use correct localStorage key (next-themes default)

#### 2.5 Edge Cases
- [ ] Should handle rapid theme changes
- [ ] Should handle concurrent calls to setTheme
- [ ] Should cleanup event listeners on unmount
- [ ] Should handle browser back/forward navigation
- [ ] Should handle missing next-themes provider (error boundary)

**Pseudo-code Example**:
```typescript
describe('useThemeToggle Hook', () => {
  describe('Theme Toggling', () => {
    it('should toggle from dark to light', () => {
      // Mock useTheme from next-themes
      const mockSetTheme = vi.fn();
      vi.mock('next-themes', () => ({
        useTheme: () => ({
          theme: 'dark',
          setTheme: mockSetTheme,
          resolvedTheme: 'dark'
        })
      }));

      const { result } = renderHook(() => useThemeToggle());

      act(() => {
        result.current.toggleTheme();
      });

      expect(mockSetTheme).toHaveBeenCalledWith('light');
    });
  });

  describe('System Preference', () => {
    it('should respect system preference when theme is system', () => {
      // Mock matchMedia to return dark preference
      Object.defineProperty(window, 'matchMedia', {
        value: vi.fn(() => ({
          matches: true, // dark mode
          media: '(prefers-color-scheme: dark)',
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
        })),
      });

      const { result } = renderHook(() => useThemeToggle(), {
        wrapper: ThemeTestWrapper,
      });

      expect(result.current.resolvedTheme).toBe('dark');
    });
  });
});
```

---

### 3. Theme Utility Functions Unit Tests

**File**: `app/features/theme/__tests__/theme-utils.test.ts` (if utility functions exist)

**Test Categories**:
- [ ] Should get theme preference from localStorage
- [ ] Should set theme preference to localStorage
- [ ] Should clear theme preference from localStorage
- [ ] Should validate theme value (light/dark/system)
- [ ] Should handle invalid theme values
- [ ] Should serialize/deserialize theme metadata

---

## Integration Tests

### 1. ThemeToggle + useThemeToggle Integration

**File**: `components/__tests__/ThemeToggle.integration.test.tsx`

**Test Categories**:

#### 1.1 Full Theme Toggle Flow
- [ ] Should toggle theme and persist to localStorage
- [ ] Should update UI immediately on theme change
- [ ] Should sync across multiple ThemeToggle instances
- [ ] Should trigger CSS variable updates
- [ ] Should update document class ('dark' on html/body)
- [ ] Should trigger repaint/reflow without flicker

#### 1.2 ThemeProvider Integration
- [ ] Should work within ThemeProvider context
- [ ] Should throw error without ThemeProvider
- [ ] Should respect ThemeProvider's defaultTheme
- [ ] Should respect ThemeProvider's storageKey
- [ ] Should respect ThemeProvider's enableSystem
- [ ] Should respect ThemeProvider's disableTransitionOnChange

#### 1.3 Multi-Component Synchronization
- [ ] Should sync state between multiple toggle buttons
- [ ] Should sync between toggle and theme-dependent components
- [ ] Should update all themed components on change
- [ ] Should handle theme change in nested component trees

**Pseudo-code Example**:
```typescript
describe('ThemeToggle Integration', () => {
  describe('Full Toggle Flow', () => {
    it('should toggle theme, persist to localStorage, and update document class', async () => {
      const user = userEvent.setup();

      render(
        <ThemeProvider attribute="class" defaultTheme="light">
          <ThemeToggle />
          <div data-testid="themed-element" className="bg-background">
            Content
          </div>
        </ThemeProvider>
      );

      // Initial state: light theme
      expect(localStorage.getItem('theme')).toBe('light');
      expect(document.documentElement.classList.contains('dark')).toBe(false);

      // Click toggle
      await user.click(screen.getByRole('button', { name: /dark mode/i }));

      // Verify theme changed
      await waitFor(() => {
        expect(localStorage.getItem('theme')).toBe('dark');
        expect(document.documentElement.classList.contains('dark')).toBe(true);
      });

      // Verify icon changed
      expect(screen.getByRole('button', { name: /light mode/i })).toBeInTheDocument();
    });
  });

  describe('Multi-Component Sync', () => {
    it('should sync theme across multiple toggle instances', async () => {
      const user = userEvent.setup();

      render(
        <ThemeProvider>
          <ThemeToggle data-testid="toggle-1" />
          <ThemeToggle data-testid="toggle-2" />
        </ThemeProvider>
      );

      // Click first toggle
      await user.click(screen.getAllByRole('button')[0]);

      // Both toggles should reflect the change
      await waitFor(() => {
        const buttons = screen.getAllByRole('button');
        expect(buttons[0]).toHaveAccessibleName(/light mode/i);
        expect(buttons[1]).toHaveAccessibleName(/light mode/i);
      });
    });
  });
});
```

---

### 2. Theme Persistence Integration

**File**: `hooks/__tests__/useThemeToggle.integration.test.ts`

**Test Categories**:

#### 2.1 localStorage Integration
- [ ] Should read theme from localStorage on mount
- [ ] Should write theme to localStorage on change
- [ ] Should use correct localStorage key ('theme' by default)
- [ ] Should handle localStorage quota exceeded
- [ ] Should handle localStorage disabled (private browsing)
- [ ] Should handle corrupted localStorage data

#### 2.2 Cross-Tab Synchronization
- [ ] Should sync theme changes across browser tabs
- [ ] Should listen to 'storage' event
- [ ] Should update theme when another tab changes it
- [ ] Should not create infinite loop of updates

#### 2.3 Session Persistence
- [ ] Should persist theme across page refreshes
- [ ] Should persist theme across browser restarts
- [ ] Should clear theme when localStorage is cleared
- [ ] Should fallback to default when storage is unavailable

**Pseudo-code Example**:
```typescript
describe('Theme Persistence Integration', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('localStorage Integration', () => {
    it('should restore theme from localStorage on mount', () => {
      // Pre-populate localStorage
      localStorage.setItem('theme', 'dark');

      const { result } = renderHook(() => useThemeToggle(), {
        wrapper: ThemeTestWrapper,
      });

      expect(result.current.theme).toBe('dark');
      expect(result.current.resolvedTheme).toBe('dark');
    });

    it('should handle corrupted localStorage data', () => {
      localStorage.setItem('theme', 'invalid-theme-value');

      const { result } = renderHook(() => useThemeToggle(), {
        wrapper: ThemeTestWrapper,
      });

      // Should fallback to default theme
      expect(result.current.theme).toBe('system');
    });
  });

  describe('Cross-Tab Sync', () => {
    it('should sync theme when changed in another tab', async () => {
      const { result } = renderHook(() => useThemeToggle(), {
        wrapper: ThemeTestWrapper,
      });

      // Simulate another tab changing theme
      act(() => {
        localStorage.setItem('theme', 'dark');
        window.dispatchEvent(
          new StorageEvent('storage', {
            key: 'theme',
            newValue: 'dark',
            oldValue: 'light',
            storageArea: localStorage,
          })
        );
      });

      await waitFor(() => {
        expect(result.current.theme).toBe('dark');
      });
    });
  });
});
```

---

### 3. SSR Hydration Integration

**File**: `app/layout.test.tsx` or separate hydration test file

**Test Categories**:

#### 3.1 No Flash of Unstyled Content (FOUC)
- [ ] Should render with correct theme before hydration
- [ ] Should not show light flash when dark theme stored
- [ ] Should not show dark flash when light theme stored
- [ ] Should handle system preference during SSR
- [ ] Should inject theme script in <head> before body

#### 3.2 Hydration Mismatch Handling
- [ ] Should not throw hydration mismatch errors
- [ ] Should suppress hydration warnings (if expected)
- [ ] Should handle client-server theme mismatch gracefully
- [ ] Should update to client theme after hydration

#### 3.3 Script Injection
- [ ] Should inject theme initialization script
- [ ] Should execute script before React hydration
- [ ] Should handle script execution errors
- [ ] Should work with CSP (Content Security Policy)

**Pseudo-code Example**:
```typescript
describe('SSR Hydration', () => {
  describe('FOUC Prevention', () => {
    it('should prevent flash when dark theme is stored', async () => {
      // Mock localStorage before render
      Object.defineProperty(window, 'localStorage', {
        value: {
          getItem: vi.fn(() => 'dark'),
          setItem: vi.fn(),
        },
      });

      const { container } = render(
        <ThemeProvider attribute="class">
          <ThemeToggle />
        </ThemeProvider>
      );

      // Theme should be applied immediately
      expect(document.documentElement.classList.contains('dark')).toBe(true);

      // No flash should occur during hydration
      // This would require actual SSR testing or visual regression testing
    });
  });

  describe('Hydration Mismatch', () => {
    it('should not throw hydration errors', () => {
      const consoleSpy = vi.spyOn(console, 'error');

      render(
        <ThemeProvider attribute="class">
          <div suppressHydrationWarning>
            <ThemeToggle />
          </div>
        </ThemeProvider>
      );

      expect(consoleSpy).not.toHaveBeenCalledWith(
        expect.stringContaining('Hydration')
      );

      consoleSpy.mockRestore();
    });
  });
});
```

---

## E2E Tests

### Recommendation: Minimal E2E Coverage
Given the project's comprehensive unit and integration test strategy, E2E tests should be **minimal and targeted**. Most theme functionality can be thoroughly tested at the integration level.

**When E2E is Necessary**:
- Visual regression testing (theme colors, transitions)
- Cross-browser theme rendering
- Performance testing (theme switch speed)
- Real localStorage behavior across page loads

### E2E Test Scenarios (Playwright - If Needed)

**File**: `e2e/theme.spec.ts` (root level or `tests/e2e/`)

#### Scenario 1: Complete Theme Toggle User Journey
```typescript
test('user can toggle theme and preference persists across page reload', async ({ page }) => {
  // Navigate to app
  await page.goto('http://localhost:3000');

  // Verify initial theme (light/system)
  const htmlClass = await page.getAttribute('html', 'class');

  // Click theme toggle
  await page.click('[data-testid="theme-toggle"]');

  // Verify theme changed
  await expect(page.locator('html')).toHaveClass(/dark/);

  // Verify icon changed
  await expect(page.getByRole('button', { name: /light mode/i })).toBeVisible();

  // Reload page
  await page.reload();

  // Verify theme persisted
  await expect(page.locator('html')).toHaveClass(/dark/);
});
```

#### Scenario 2: System Preference Override
```typescript
test('user can override system preference', async ({ page, context }) => {
  // Emulate dark color scheme
  await context.emulateMedia({ colorScheme: 'dark' });

  await page.goto('http://localhost:3000');

  // Should respect system preference initially
  await expect(page.locator('html')).toHaveClass(/dark/);

  // User toggles to light
  await page.click('[data-testid="theme-toggle"]');
  await expect(page.locator('html')).toHaveClass(/light/);

  // System preference change should not affect user choice
  await context.emulateMedia({ colorScheme: 'light' });
  await page.waitForTimeout(100); // Give time for system change to propagate

  // Theme should stay light (user override)
  await expect(page.locator('html')).toHaveClass(/light/);
});
```

#### Scenario 3: No Visual Flash on Load
```typescript
test('no theme flash when loading with stored preference', async ({ page }) => {
  // Set dark theme in localStorage
  await page.addInitScript(() => {
    localStorage.setItem('theme', 'dark');
  });

  // Navigate and verify no flash
  await page.goto('http://localhost:3000');

  // Verify dark theme applied immediately (no light flash)
  const htmlClass = await page.getAttribute('html', 'class');
  expect(htmlClass).toContain('dark');

  // Optional: Use visual regression to verify no flash
  // await expect(page).toHaveScreenshot('dark-theme-load.png');
});
```

#### Scenario 4: Cross-Tab Synchronization
```typescript
test('theme syncs across browser tabs', async ({ browser }) => {
  const context = await browser.newContext();

  // Open two tabs
  const page1 = await context.newPage();
  const page2 = await context.newPage();

  await page1.goto('http://localhost:3000');
  await page2.goto('http://localhost:3000');

  // Change theme in page 1
  await page1.click('[data-testid="theme-toggle"]');
  await expect(page1.locator('html')).toHaveClass(/dark/);

  // Verify page 2 syncs
  await expect(page2.locator('html')).toHaveClass(/dark/);

  await context.close();
});
```

---

## Mocking Strategies

### 1. Mocking `next-themes`

**Strategy**: Mock the entire `next-themes` module to control theme state in tests.

```typescript
// __mocks__/next-themes.ts
export const useTheme = vi.fn(() => ({
  theme: 'light',
  setTheme: vi.fn(),
  resolvedTheme: 'light',
  themes: ['light', 'dark', 'system'],
  systemTheme: 'light',
}));

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => (
  <>{children}</>
);
```

**Usage in Tests**:
```typescript
import { useTheme } from 'next-themes';

vi.mock('next-themes');

describe('ThemeToggle', () => {
  it('should use mocked theme', () => {
    (useTheme as any).mockReturnValue({
      theme: 'dark',
      setTheme: mockSetTheme,
    });

    // Test with controlled theme state
  });
});
```

### 2. Mocking `localStorage`

**Strategy**: Mock localStorage globally or per-test to control persistence behavior.

```typescript
// test-utils/mockLocalStorage.ts
export const createMockLocalStorage = () => {
  let store: Record<string, string> = {};

  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString();
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
};

// In test setup
beforeEach(() => {
  const mockStorage = createMockLocalStorage();
  Object.defineProperty(window, 'localStorage', {
    value: mockStorage,
    writable: true,
  });
});
```

**Testing Storage Errors**:
```typescript
it('should handle localStorage quota exceeded', () => {
  const mockStorage = {
    ...localStorage,
    setItem: vi.fn(() => {
      throw new DOMException('QuotaExceededError');
    }),
  };

  Object.defineProperty(window, 'localStorage', { value: mockStorage });

  // Test should handle error gracefully
});
```

### 3. Mocking `window.matchMedia` (System Preference)

**Strategy**: Mock matchMedia to simulate system theme preferences.

```typescript
// test-utils/mockMatchMedia.ts
export const mockMatchMedia = (matches: boolean) => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches,
      media: query,
      onchange: null,
      addListener: vi.fn(), // Deprecated
      removeListener: vi.fn(), // Deprecated
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
};

// Usage
describe('System Preference', () => {
  it('should detect dark system preference', () => {
    mockMatchMedia(true); // prefers-color-scheme: dark

    // Test that hook detects dark preference
  });
});
```

### 4. Mocking CSS Variables

**Strategy**: Verify that CSS variables are updated (if custom implementation).

```typescript
it('should update CSS variables on theme change', () => {
  const { result } = renderHook(() => useThemeToggle(), {
    wrapper: ThemeTestWrapper,
  });

  act(() => {
    result.current.toggleTheme();
  });

  // Verify CSS custom properties
  const styles = getComputedStyle(document.documentElement);
  expect(styles.getPropertyValue('--background')).toBe('0 0% 98%'); // light theme value
});
```

### 5. Mocking Transitions (Disable for Tests)

**Strategy**: Disable CSS transitions to make tests deterministic.

```typescript
// vitest.setup.ts
beforeAll(() => {
  const style = document.createElement('style');
  style.innerHTML = `
    *, *::before, *::after {
      transition: none !important;
      animation: none !important;
    }
  `;
  document.head.appendChild(style);
});
```

---

## Edge Cases & Failure Scenarios

### 1. Storage-Related Edge Cases

#### 1.1 localStorage Unavailable
- **Scenario**: User has localStorage disabled (private browsing, browser settings)
- **Expected**: Theme should work but not persist; fallback to in-memory state
- **Test**: Mock localStorage to throw on getItem/setItem

#### 1.2 localStorage Quota Exceeded
- **Scenario**: localStorage is full (rare but possible)
- **Expected**: Graceful degradation; warn user or fail silently
- **Test**: Mock setItem to throw QuotaExceededError

#### 1.3 Corrupted localStorage Data
- **Scenario**: Invalid JSON or unexpected value in theme key
- **Expected**: Fallback to default theme; log error
- **Test**: Pre-populate localStorage with invalid data

#### 1.4 localStorage Key Conflict
- **Scenario**: Another library uses the same 'theme' key
- **Expected**: Use namespaced key or handle conflict
- **Test**: Pre-populate with unexpected data type

### 2. System Preference Edge Cases

#### 2.1 System Preference Changes During Session
- **Scenario**: User changes OS theme while app is open
- **Expected**: Update theme if user hasn't overridden
- **Test**: Dispatch matchMedia change event

#### 2.2 System Preference Unsupported
- **Scenario**: Browser doesn't support prefers-color-scheme
- **Expected**: Fallback to default theme
- **Test**: Mock matchMedia to return no matches

#### 2.3 System Preference Detection Fails
- **Scenario**: matchMedia throws error (edge case)
- **Expected**: Graceful fallback
- **Test**: Mock matchMedia to throw

### 3. Hydration Edge Cases

#### 3.1 Client-Server Theme Mismatch
- **Scenario**: Server renders light theme, client has dark stored
- **Expected**: Update to client theme without hydration error
- **Test**: Mock different server/client initial states

#### 3.2 Delayed Hydration
- **Scenario**: React hydration is delayed (slow network)
- **Expected**: Theme should be correct before hydration via script
- **Test**: Delay hydration and verify theme

#### 3.3 Script Injection Blocked
- **Scenario**: CSP blocks inline scripts
- **Expected**: Fallback to post-hydration theme application
- **Test**: Mock script execution failure

### 4. Performance Edge Cases

#### 4.1 Rapid Theme Toggling
- **Scenario**: User clicks toggle button rapidly
- **Expected**: All clicks should be processed; no race conditions
- **Test**: Simulate rapid clicks and verify state consistency

#### 4.2 Concurrent Theme Changes
- **Scenario**: Multiple components try to change theme simultaneously
- **Expected**: Last change wins; no state corruption
- **Test**: Call setTheme from multiple sources

#### 4.3 Large DOM Repaints
- **Scenario**: Theme change triggers expensive repaints
- **Expected**: Smooth transition; no jank
- **Test**: Performance testing (e2e or manual)

### 5. Browser Compatibility Edge Cases

#### 5.1 IE11 / Legacy Browsers
- **Scenario**: Unsupported CSS variables or JS features
- **Expected**: Graceful degradation; fixed theme or polyfill
- **Test**: Manual testing or BrowserStack

#### 5.2 Browser Back/Forward
- **Scenario**: User navigates back/forward
- **Expected**: Theme persists correctly
- **Test**: Navigate history and verify theme

#### 5.3 Incognito/Private Mode
- **Scenario**: localStorage may behave differently
- **Expected**: Theme works but may not persist
- **Test**: Run in private mode

### 6. React Strictmode Edge Cases

#### 6.1 Double Rendering in Development
- **Scenario**: React 18 StrictMode double-invokes effects
- **Expected**: Theme initialization happens once; no duplicate calls
- **Test**: Enable StrictMode and verify single initialization

#### 6.2 Effect Cleanup
- **Scenario**: Component unmounts before effect completes
- **Expected**: No memory leaks; cleanup properly
- **Test**: Unmount during async operations

### 7. Error Boundary Edge Cases

#### 7.1 ThemeProvider Missing
- **Scenario**: useTheme called outside ThemeProvider
- **Expected**: Clear error message; don't crash app
- **Test**: Render ThemeToggle without provider

#### 7.2 Invalid Theme Value Passed
- **Scenario**: setTheme called with invalid value
- **Expected**: Validate and reject; don't break app
- **Test**: Call setTheme with 'invalid-theme'

---

## Coverage Goals

### Overall Coverage Targets
Following project standards (95%+ for domain, adjust for UI):

- **Unit Tests**: 85%+ coverage
  - Statements: 85%
  - Branches: 80%
  - Functions: 85%
  - Lines: 85%

- **Integration Tests**: Should cover critical paths not covered by unit tests
  - Focus on component + hook + provider interactions
  - Coverage measured as part of overall frontend coverage

- **E2E Tests**: Not measured by coverage tools
  - Focus on user-critical flows
  - 3-5 key scenarios maximum

### Coverage by Component

#### ThemeToggle Component
- **Target**: 90%+ coverage
- **Priority Areas**:
  - User interaction handlers (100%)
  - Accessibility features (100%)
  - Rendering states (90%)
  - Edge cases (80%)

#### useThemeToggle Hook
- **Target**: 95%+ coverage
- **Priority Areas**:
  - Theme toggle logic (100%)
  - Persistence logic (100%)
  - System preference detection (90%)
  - Error handling (100%)

#### Integration Scenarios
- **Target**: Cover 100% of critical paths
- **Priority Paths**:
  - Toggle → Persist → Reload → Verify
  - System Change → Detect → Update
  - Cross-tab → Sync
  - Hydration → No Flash

### Measuring Coverage

**Run Coverage**:
```bash
yarn test:coverage --config vitest.config.frontend.ts
```

**Generate HTML Report**:
```bash
yarn test:coverage --reporter=html
# Open coverage/index.html
```

**Focus on Uncovered Lines**:
- Prioritize critical paths over edge cases
- Acceptable to have <100% on error handling branches
- Document intentionally untested code (e.g., browser-specific polyfills)

---

## Test Data & Fixtures

### Test Utilities

#### Custom Render Function
```typescript
// test-utils/render.tsx
import { render as rtlRender } from '@testing-library/react';
import { ThemeProvider } from 'next-themes';

export const render = (
  ui: React.ReactElement,
  {
    theme = 'light',
    ...renderOptions
  } = {}
) => {
  const Wrapper = ({ children }: { children: React.ReactNode }) => (
    <ThemeProvider attribute="class" defaultTheme={theme}>
      {children}
    </ThemeProvider>
  );

  return rtlRender(ui, { wrapper: Wrapper, ...renderOptions });
};
```

#### Theme Test Wrapper
```typescript
// __test-helpers__/ThemeTestWrapper.tsx
import { ThemeProvider } from 'next-themes';

export const ThemeTestWrapper = ({
  children,
  defaultTheme = 'light',
  storageKey = 'theme'
}: {
  children: React.ReactNode;
  defaultTheme?: string;
  storageKey?: string;
}) => (
  <ThemeProvider
    attribute="class"
    defaultTheme={defaultTheme}
    storageKey={storageKey}
    enableSystem
  >
    {children}
  </ThemeProvider>
);
```

### Test Fixtures

#### Mock Theme States
```typescript
// __test-helpers__/theme-fixtures.ts
export const mockThemeStates = {
  light: {
    theme: 'light',
    resolvedTheme: 'light',
    systemTheme: 'light',
  },
  dark: {
    theme: 'dark',
    resolvedTheme: 'dark',
    systemTheme: 'light',
  },
  systemLight: {
    theme: 'system',
    resolvedTheme: 'light',
    systemTheme: 'light',
  },
  systemDark: {
    theme: 'system',
    resolvedTheme: 'dark',
    systemTheme: 'dark',
  },
  loading: {
    theme: undefined,
    resolvedTheme: undefined,
    systemTheme: undefined,
  },
};
```

### Setup Files

#### Vitest Setup (Frontend)
```typescript
// vitest.setup.ts
import '@testing-library/jest-dom';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

// Cleanup after each test
afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.clearAllMocks();
});

// Mock matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// Suppress console errors in tests (optional)
global.console = {
  ...console,
  error: vi.fn(),
  warn: vi.fn(),
};
```

---

## Appendix: Test Structure Examples

### Example 1: Complete ThemeToggle Unit Test

```typescript
// components/__tests__/ThemeToggle.test.tsx
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeToggle } from '../ThemeToggle';
import { useTheme } from 'next-themes';

// Mock next-themes
vi.mock('next-themes');

describe('ThemeToggle', () => {
  const mockSetTheme = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render with sun icon when theme is dark', () => {
      (useTheme as any).mockReturnValue({
        theme: 'dark',
        setTheme: mockSetTheme,
        resolvedTheme: 'dark',
      });

      render(<ThemeToggle />);

      const button = screen.getByRole('button');
      expect(button).toBeInTheDocument();
      expect(button).toHaveAccessibleName(/light mode/i);
    });

    it('should render with moon icon when theme is light', () => {
      (useTheme as any).mockReturnValue({
        theme: 'light',
        setTheme: mockSetTheme,
        resolvedTheme: 'light',
      });

      render(<ThemeToggle />);

      const button = screen.getByRole('button');
      expect(button).toHaveAccessibleName(/dark mode/i);
    });

    it('should not render during loading state', () => {
      (useTheme as any).mockReturnValue({
        theme: undefined,
        setTheme: mockSetTheme,
        resolvedTheme: undefined,
      });

      const { container } = render(<ThemeToggle />);

      expect(container.firstChild).toBeNull();
    });
  });

  describe('Interactions', () => {
    it('should toggle from dark to light on click', async () => {
      const user = userEvent.setup();

      (useTheme as any).mockReturnValue({
        theme: 'dark',
        setTheme: mockSetTheme,
        resolvedTheme: 'dark',
      });

      render(<ThemeToggle />);

      await user.click(screen.getByRole('button'));

      expect(mockSetTheme).toHaveBeenCalledWith('light');
      expect(mockSetTheme).toHaveBeenCalledTimes(1);
    });

    it('should toggle from light to dark on click', async () => {
      const user = userEvent.setup();

      (useTheme as any).mockReturnValue({
        theme: 'light',
        setTheme: mockSetTheme,
        resolvedTheme: 'light',
      });

      render(<ThemeToggle />);

      await user.click(screen.getByRole('button'));

      expect(mockSetTheme).toHaveBeenCalledWith('dark');
    });

    it('should support keyboard interaction', async () => {
      const user = userEvent.setup();

      (useTheme as any).mockReturnValue({
        theme: 'light',
        setTheme: mockSetTheme,
      });

      render(<ThemeToggle />);

      const button = screen.getByRole('button');
      button.focus();

      await user.keyboard('{Enter}');

      expect(mockSetTheme).toHaveBeenCalledWith('dark');
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA label', () => {
      (useTheme as any).mockReturnValue({
        theme: 'light',
        setTheme: mockSetTheme,
      });

      render(<ThemeToggle />);

      const button = screen.getByRole('button');
      expect(button).toHaveAccessibleName(/dark mode/i);
    });

    it('should be keyboard navigable', () => {
      (useTheme as any).mockReturnValue({
        theme: 'light',
        setTheme: mockSetTheme,
      });

      render(<ThemeToggle />);

      const button = screen.getByRole('button');
      button.focus();

      expect(button).toHaveFocus();
    });
  });
});
```

### Example 2: Complete useThemeToggle Hook Test

```typescript
// hooks/__tests__/useThemeToggle.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useThemeToggle } from '../useThemeToggle';
import { useTheme } from 'next-themes';

vi.mock('next-themes');

describe('useThemeToggle', () => {
  const mockSetTheme = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Theme Toggling', () => {
    it('should toggle from light to dark', () => {
      (useTheme as any).mockReturnValue({
        theme: 'light',
        setTheme: mockSetTheme,
        resolvedTheme: 'light',
      });

      const { result } = renderHook(() => useThemeToggle());

      act(() => {
        result.current.toggleTheme();
      });

      expect(mockSetTheme).toHaveBeenCalledWith('dark');
    });

    it('should toggle from dark to light', () => {
      (useTheme as any).mockReturnValue({
        theme: 'dark',
        setTheme: mockSetTheme,
        resolvedTheme: 'dark',
      });

      const { result } = renderHook(() => useThemeToggle());

      act(() => {
        result.current.toggleTheme();
      });

      expect(mockSetTheme).toHaveBeenCalledWith('light');
    });

    it('should toggle system theme based on resolved theme', () => {
      (useTheme as any).mockReturnValue({
        theme: 'system',
        setTheme: mockSetTheme,
        resolvedTheme: 'dark',
      });

      const { result } = renderHook(() => useThemeToggle());

      act(() => {
        result.current.toggleTheme();
      });

      expect(mockSetTheme).toHaveBeenCalledWith('light');
    });
  });

  describe('Hook State', () => {
    it('should return current theme', () => {
      (useTheme as any).mockReturnValue({
        theme: 'dark',
        setTheme: mockSetTheme,
        resolvedTheme: 'dark',
      });

      const { result } = renderHook(() => useThemeToggle());

      expect(result.current.theme).toBe('dark');
      expect(result.current.resolvedTheme).toBe('dark');
    });

    it('should handle undefined theme during loading', () => {
      (useTheme as any).mockReturnValue({
        theme: undefined,
        setTheme: mockSetTheme,
        resolvedTheme: undefined,
      });

      const { result } = renderHook(() => useThemeToggle());

      expect(result.current.theme).toBeUndefined();
      expect(result.current.isLoading).toBe(true);
    });
  });
});
```

### Example 3: Integration Test Structure

```typescript
// components/__tests__/ThemeToggle.integration.test.tsx
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from 'next-themes';
import { ThemeToggle } from '../ThemeToggle';

describe('ThemeToggle Integration', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = '';
  });

  describe('Full Toggle Flow', () => {
    it('should toggle theme and persist to localStorage', async () => {
      const user = userEvent.setup();

      render(
        <ThemeProvider attribute="class" defaultTheme="light" storageKey="theme">
          <ThemeToggle />
        </ThemeProvider>
      );

      // Wait for theme to load
      await waitFor(() => {
        expect(screen.getByRole('button')).toBeInTheDocument();
      });

      // Initial state
      expect(localStorage.getItem('theme')).toBe('light');

      // Click toggle
      await user.click(screen.getByRole('button'));

      // Verify persistence
      await waitFor(() => {
        expect(localStorage.getItem('theme')).toBe('dark');
        expect(document.documentElement.classList.contains('dark')).toBe(true);
      });
    });
  });

  describe('Multi-Component Sync', () => {
    it('should sync theme across multiple toggle instances', async () => {
      const user = userEvent.setup();

      render(
        <ThemeProvider attribute="class" defaultTheme="light">
          <div>
            <ThemeToggle data-testid="toggle-1" />
            <ThemeToggle data-testid="toggle-2" />
          </div>
        </ThemeProvider>
      );

      await waitFor(() => {
        expect(screen.getAllByRole('button')).toHaveLength(2);
      });

      // Click first toggle
      const [toggle1] = screen.getAllByRole('button');
      await user.click(toggle1);

      // Both should reflect dark theme
      await waitFor(() => {
        const buttons = screen.getAllByRole('button');
        buttons.forEach(button => {
          expect(button).toHaveAccessibleName(/light mode/i);
        });
      });
    });
  });
});
```

---

## Summary & Next Steps

### What This Strategy Covers
✅ Comprehensive unit test plan for ThemeToggle component
✅ Comprehensive unit test plan for useThemeToggle hook
✅ Integration test scenarios for theme persistence
✅ E2E test recommendations (minimal, targeted)
✅ Detailed mocking strategies for next-themes, localStorage, matchMedia
✅ Edge cases and failure scenarios (20+ scenarios)
✅ Coverage targets (85-95% for frontend components)
✅ Test utilities, fixtures, and setup files
✅ Complete pseudo-code examples for all test types

### Implementation Checklist

#### Phase 1: Setup (Before Writing Tests)
- [ ] Create `vitest.config.frontend.ts` for React component tests
- [ ] Create `vitest.setup.ts` with Testing Library matchers
- [ ] Create test utility files (`ThemeTestWrapper`, mock helpers)
- [ ] Create `__test-helpers__` directory structure
- [ ] Update `package.json` scripts for frontend testing

#### Phase 2: Unit Tests
- [ ] Write ThemeToggle component unit tests (15-20 tests)
- [ ] Write useThemeToggle hook unit tests (10-15 tests)
- [ ] Write theme utility function tests (if applicable)
- [ ] Verify 85%+ coverage for unit tests

#### Phase 3: Integration Tests
- [ ] Write ThemeToggle + useThemeToggle integration tests
- [ ] Write theme persistence integration tests
- [ ] Write SSR hydration tests
- [ ] Verify critical paths covered

#### Phase 4: E2E Tests (Optional/Minimal)
- [ ] Set up Playwright (if not already configured)
- [ ] Write 3-5 key user journey tests
- [ ] Configure for cross-browser testing (optional)

#### Phase 5: CI/CD Integration
- [ ] Add frontend test job to CI pipeline
- [ ] Configure coverage reporting
- [ ] Set up coverage thresholds
- [ ] Add test status badges (optional)

### Testing Timeline Estimate
- **Setup**: 2-4 hours
- **Unit Tests**: 6-8 hours
- **Integration Tests**: 4-6 hours
- **E2E Tests**: 2-4 hours (if needed)
- **Total**: 14-22 hours

### Questions for Fran
1. Should we create a separate Vitest config for frontend, or extend the existing one?
2. Do you want E2E tests with Playwright, or is integration testing sufficient?
3. What coverage threshold should we enforce for frontend components? (Recommended: 85%)
4. Should we test visual aspects (theme colors) or focus on functional behavior?
5. Do you want us to implement test utilities first, or write tests directly?

---

**Document Version**: 1.0
**Last Updated**: 2025-10-18
**Author**: Frontend Test Engineer (Claude Code)
**Status**: Ready for Review & Implementation
