# Theme Integration Architecture - Dark/Light Mode

**Feature**: Dark/Light Theme Toggle
**Date**: 2025-10-18
**Status**: Architectural Recommendations

---

## Executive Summary

This document provides comprehensive architectural recommendations for integrating `next-themes` into the Next.js AI chat application. The integration follows the project's established patterns (hexagonal architecture for backend, feature-based organization for frontend) while adhering to shadcn/ui and next-themes best practices.

**Key Decision**: Use a custom `useThemeToggle` hook (not a context) since theme state is already managed by next-themes' `useTheme` hook. Our custom hook will provide a simplified API focused on toggle operations.

---

## 1. ThemeProvider Integration Strategy

### 1.1 Component Tree Placement

**Recommended Placement**: Root Layout (`app/layout.tsx`)

**Rationale**:
- next-themes requires a single ThemeProvider at the root level
- Must wrap ALL content to ensure theme consistency across the app
- Current architecture has `app/layout.tsx` (root) → `app/(chat)/layout.tsx` (chat routes)
- ThemeProvider should be in root layout to cover all routes (current and future)

**Current Structure**:
```
app/layout.tsx (Root)
  ├── body.dark (hardcoded)
  └── children
      └── app/(chat)/layout.tsx
          └── QueryClientProvider
              └── ChatLayoutContent
                  └── ConversationHandlersContext
                      └── SidebarProvider
```

**Recommended Structure**:
```
app/layout.tsx (Root)
  ├── html[suppressHydrationWarning]
  └── body (no hardcoded dark)
      └── ThemeProvider
          ├── Toaster
          └── children
              └── app/(chat)/layout.tsx
                  └── QueryClientProvider
```

### 1.2 Why NOT in Chat Layout

**Do NOT place ThemeProvider in `app/(chat)/layout.tsx`** because:

1. **Scope Limitation**: Would only apply to chat routes, not future routes outside `(chat)` group
2. **Double Wrapping**: If we later add another route group, we'd need duplicate ThemeProviders
3. **SSR Complexity**: next-themes needs to run at the highest level for proper SSR script injection
4. **Best Practice Violation**: Official next-themes docs recommend root layout placement

### 1.3 ThemeProvider Wrapper Component

**Create**: `components/theme-provider.tsx`

Following shadcn/ui's recommended pattern, create a wrapper component:

**Why a Wrapper?**
- Separates next-themes dependency from layout
- Makes it easier to add theme-related logic later
- Follows shadcn/ui official pattern
- Cleaner type safety with TypeScript

**Structure**:
```typescript
"use client"

import * as React from "react"
import { ThemeProvider as NextThemesProvider } from "next-themes"
import type { ThemeProviderProps } from "next-themes/dist/types"

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>
}
```

**Key Points**:
- MUST be a Client Component (`"use client"`)
- Re-exports NextThemesProvider with same API
- Provides type safety via ThemeProviderProps
- Allows future customization without touching layout

---

## 2. ThemeProvider Configuration

### 2.1 Recommended Configuration

```typescript
<ThemeProvider
  attribute="class"
  defaultTheme="system"
  enableSystem
  disableTransitionOnChange
>
  {children}
</ThemeProvider>
```

### 2.2 Configuration Breakdown

| Option | Value | Rationale |
|--------|-------|-----------|
| `attribute` | `"class"` | **CRITICAL**: Must be "class" because Tailwind uses `darkMode: ['class']`. This tells next-themes to add/remove a `class="dark"` on the html element (not a data attribute). |
| `defaultTheme` | `"system"` | Respects user's OS preference on first visit (per Fran's requirement). Falls back gracefully if system preference unavailable. |
| `enableSystem` | `true` | Enables "system" theme option, allowing users to sync with OS settings. Required for defaultTheme="system" to work. |
| `disableTransitionOnChange` | `true` | Prevents CSS transitions during theme change, avoiding jarring color animations. Recommended by shadcn/ui. |

### 2.3 Why These Settings?

**`attribute="class"` is NON-NEGOTIABLE**:
- Current `tailwind.config.js` has `darkMode: ['class']` (line 3)
- Tailwind looks for `.dark` class on html element
- Using `data-theme` attribute would break ALL dark mode styles
- Current CSS variables in `globals.css` use `.dark` selector (line 47)

**`defaultTheme="system"` vs `"dark"`**:
- Currently `app/layout.tsx` hardcodes `className="dark"`
- Changing to `system` respects user preference
- Users on light OS theme will see light mode by default
- Users on dark OS theme will see dark mode by default
- Meets Fran's requirement for system preference detection

**`enableSystem={true}`**:
- Enables third theme option: "light", "dark", "system"
- "system" theme dynamically updates if user changes OS theme
- Without this, only "light" and "dark" available

**`disableTransitionOnChange={true}`**:
- Prevents CSS transitions (e.g., `transition: background-color 0.3s`) during theme switch
- Without this, colors animate when toggling (looks unprofessional)
- User sees instant theme change instead of gradual fade

### 2.4 Optional Configuration (NOT Recommended)

**DO NOT USE**:
- `themes`: Not needed (defaults to ['light', 'dark'] which is perfect)
- `storageKey`: Not needed (defaults to 'theme', works fine)
- `forcedTheme`: Not needed (we want user control on all pages)
- `enableColorScheme`: Not needed (we're using class-based theming)

---

## 3. Custom Hook Design: `useThemeToggle`

### 3.1 Architecture Decision: Hook vs Context

**Decision**: Use a **custom hook**, NOT a context.

**Rationale**:

| Approach | Pros | Cons | Verdict |
|----------|------|------|---------|
| **Context** | Centralized state, matches `useConversation` pattern | Unnecessary layer, next-themes already provides global state via `useTheme` | ❌ **Over-engineering** |
| **Custom Hook** | Simple wrapper, follows composition pattern, lightweight | None (next-themes handles the complex parts) | ✅ **Recommended** |

**Why NOT a Context?**:

1. **No State to Manage**: next-themes' `useTheme` already provides global state via React context internally
2. **No Business Logic**: Theme toggling is simple: `setTheme(theme === 'dark' ? 'light' : 'dark')`
3. **Over-Engineering**: Adding a context would create unnecessary abstraction
4. **Project Pattern**: Custom hooks (`useConversation`) are used when wrapping external libraries with business logic
5. **Simplicity**: `useThemeToggle` is a thin wrapper, not a feature orchestrator like `useConversation`

**When to Use Context in This Project**:
- ✅ `useConversation`: Complex state (messages, loading, metadata), multiple operations
- ✅ `ConversationHandlersContext`: Cross-component communication (sidebar ↔ chat)
- ❌ `useThemeToggle`: Simple operation, no shared state needed

### 3.2 Hook API Design

**File**: `hooks/useThemeToggle.ts`

**Purpose**: Provide a simplified, project-specific API for theme toggling.

**API Surface**:

```typescript
interface UseThemeToggleReturn {
  // State
  theme: string | undefined;           // Current theme: 'light' | 'dark' | 'system'
  resolvedTheme: string | undefined;   // Actual applied theme: 'light' | 'dark'
  isDark: boolean;                     // Convenience flag for dark mode
  isLight: boolean;                    // Convenience flag for light mode
  isSystem: boolean;                   // Whether using system preference

  // Operations
  toggleTheme: () => void;             // Toggle between light/dark
  setTheme: (theme: string) => void;   // Set specific theme
  setLight: () => void;                // Shortcut to set light
  setDark: () => void;                 // Shortcut to set dark
  setSystem: () => void;               // Shortcut to set system
}
```

**Design Principles**:

1. **Composition over Inheritance**: Wraps `useTheme` without re-implementing
2. **Derived State**: Provides convenience booleans (`isDark`, `isLight`, `isSystem`)
3. **Memoization**: Uses `useCallback` for operation functions to prevent re-renders
4. **Type Safety**: Full TypeScript typing with explicit return interface
5. **Single Responsibility**: Only concerned with theme operations, not UI

### 3.3 Implementation Pattern

**Pattern Matching**: Similar to `useConversationStorage`

| `useConversationStorage` | `useThemeToggle` |
|--------------------------|------------------|
| Wraps `ConversationStorageService` | Wraps `useTheme` from next-themes |
| Provides reactive state + operations | Provides reactive state + operations |
| Uses `useState` + `useCallback` | Uses `useCallback` (state from useTheme) |
| Simple wrapper, no context needed | Simple wrapper, no context needed |
| Returns object with state + functions | Returns object with state + functions |

**Code Structure Template**:

```typescript
// ABOUTME: Custom hook for theme toggling with simplified API
// ABOUTME: Wraps next-themes' useTheme with project-specific convenience methods

import { useTheme } from 'next-themes';
import { useCallback, useMemo } from 'react';

export function useThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme();

  // Derived state (memoized)
  const isDark = useMemo(() => resolvedTheme === 'dark', [resolvedTheme]);
  const isLight = useMemo(() => resolvedTheme === 'light', [resolvedTheme]);
  const isSystem = useMemo(() => theme === 'system', [theme]);

  // Operations (memoized to prevent re-renders)
  const toggleTheme = useCallback(() => {
    // Toggle logic: light ↔ dark (ignores system)
  }, [theme, setTheme]);

  const setLight = useCallback(() => setTheme('light'), [setTheme]);
  const setDark = useCallback(() => setTheme('dark'), [setTheme]);
  const setSystemTheme = useCallback(() => setTheme('system'), [setTheme]);

  return {
    theme,
    resolvedTheme,
    isDark,
    isLight,
    isSystem,
    toggleTheme,
    setTheme,
    setLight,
    setDark,
    setSystem: setSystemTheme,
  };
}
```

### 3.4 Toggle Logic Design

**Decision Point**: How should `toggleTheme()` behave when theme is "system"?

**Option A: System → Light → Dark → System**
```typescript
const toggleTheme = () => {
  if (theme === 'system') setTheme('light');
  else if (theme === 'light') setTheme('dark');
  else setTheme('system');
};
```
- **Pros**: Includes system in rotation
- **Cons**: 3-state toggle is confusing UX

**Option B: Light ↔ Dark (Ignore System)** ✅ **RECOMMENDED**
```typescript
const toggleTheme = () => {
  const nextTheme = resolvedTheme === 'dark' ? 'light' : 'dark';
  setTheme(nextTheme);
};
```
- **Pros**: Simple binary toggle, matches user expectation (Sun ↔ Moon)
- **Cons**: Removes "system" mode when toggling
- **Rationale**:
  - If user is on system mode and toggles, they're explicitly choosing a theme
  - Binary toggle is more intuitive than 3-way rotation
  - User can still select "system" via settings if we add dropdown later

**Recommendation**: Use Option B for toggle button. If we later add a theme selector dropdown, it can offer all three options.

---

## 4. SSR & Hydration Best Practices

### 4.1 Critical SSR Configuration

**MUST HAVE**: `suppressHydrationWarning` on `<html>` tag

**Current `app/layout.tsx` line 33**:
```typescript
<html lang="en">
```

**MUST CHANGE TO**:
```typescript
<html lang="en" suppressHydrationWarning>
```

**Why This is CRITICAL**:

1. **The Problem**:
   - next-themes injects a blocking script in `<head>` to set theme before page renders
   - This script adds `class="dark"` to `<html>` element on client
   - Server renders `<html lang="en">` without the class
   - Client hydration sees mismatch: server HTML ≠ client HTML
   - React throws hydration warning: "Warning: Prop `className` did not match"

2. **The Solution**:
   - `suppressHydrationWarning` tells React to ignore this specific mismatch
   - Only affects the `<html>` tag, not children
   - Safe to use because next-themes controls this behavior

3. **Without This**:
   - Console warnings on every page load
   - No functional breakage, but unprofessional
   - Can cause subtle hydration bugs in development

### 4.2 Script Injection (Automatic)

**Good News**: next-themes handles this automatically.

**What Happens**:
1. next-themes injects a `<script>` in `<head>` during server render
2. Script executes BEFORE React hydration
3. Script reads `localStorage.getItem('theme')`
4. Script applies theme class to `<html>` element immediately
5. Page renders with correct theme (no flash)

**You DON'T need to**:
- Manually add any scripts
- Configure script placement
- Handle localStorage reading

**You DO need to**:
- Use `suppressHydrationWarning` on `<html>`
- Ensure ThemeProvider is client component
- Wait for mount before rendering theme-dependent UI

### 4.3 Client-Only Rendering Pattern

**Problem**: Theme toggle button needs to show current theme, but theme is unknown during SSR.

**Symptom Without Fix**:
```typescript
// ❌ BAD: Will show wrong icon on first render
<Button>
  {theme === 'dark' ? <Moon /> : <Sun />}
</Button>
```
- Server renders: `theme = undefined` → Shows Sun
- Client mounts: `theme = 'dark'` → Shows Moon
- User sees icon flip (flash of wrong icon)

**Solution**: Use `mounted` flag pattern

**Pattern**:
```typescript
const [mounted, setMounted] = useState(false);

useEffect(() => {
  setMounted(true);
}, []);

if (!mounted) {
  return <Button><Sun /></Button>; // Placeholder
}

return <Button>{isDark ? <Moon /> : <Sun />}</Button>;
```

**Why This Works**:
- Server renders: `mounted = false` → Shows placeholder (Sun)
- Client hydrates: `mounted = false` → Matches server, no warning
- Client mounts: `useEffect` runs → Sets `mounted = true`
- Client re-renders: Shows correct icon based on actual theme

**Alternative (Simpler)**:
```typescript
if (!resolvedTheme) {
  return <Button><Sun /></Button>; // Show until theme loaded
}
```
- `resolvedTheme` is `undefined` until client-side
- Simpler check, same effect
- **Recommended** for this project

### 4.4 FOUC Prevention Checklist

✅ **Already Handled by next-themes**:
- [ ] Script injection in `<head>`
- [ ] localStorage reading before paint
- [ ] Class application before React hydration

✅ **You MUST Do**:
- [ ] Add `suppressHydrationWarning` to `<html>`
- [ ] Wait for `resolvedTheme` before showing theme toggle
- [ ] Remove hardcoded `className="dark"` from `<body>`

❌ **You DON'T Need**:
- [ ] Custom script tags
- [ ] Manual localStorage reading
- [ ] CSS-based hiding techniques

---

## 5. Layout Structure Changes

### 5.1 Root Layout Changes

**File**: `app/layout.tsx`

**Current Code** (lines 32-40):
```typescript
return (
  <html lang="en">
    <head></head>
    <body className={cn(GeistSans.className, "antialiased dark")}>
      <Toaster position="top-center" richColors />
      {children}
    </body>
  </html>
);
```

**Recommended Code**:
```typescript
return (
  <html lang="en" suppressHydrationWarning>
    <head></head>
    <body className={cn(GeistSans.className, "antialiased")}>
      <ThemeProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        disableTransitionOnChange
      >
        <Toaster position="top-center" richColors />
        {children}
      </ThemeProvider>
    </body>
  </html>
);
```

**Changes**:
1. ✅ Add `suppressHydrationWarning` to `<html>`
2. ✅ Remove hardcoded `"dark"` from body className
3. ✅ Wrap content in `<ThemeProvider>`
4. ✅ Toaster stays inside ThemeProvider (inherits theme)

**Why This Order**:
- `<html>` gets `suppressHydrationWarning` (prevents warning)
- `<body>` gets font + antialiasing (no theme class)
- `<ThemeProvider>` wraps all content (applies theme)
- `<Toaster>` inside provider (theme-aware toasts)
- `{children}` renders nested layouts

### 5.2 Chat Layout (No Changes)

**File**: `app/(chat)/layout.tsx`

**Current Structure**: ✅ Perfect as-is

```
QueryClientProvider
  └── ChatLayoutContent
      └── ConversationHandlersContext
          └── SidebarProvider
              ├── ConversationSidebar
              └── SidebarInset
                  ├── Navbar
                  └── children
```

**Why No Changes?**:
- ThemeProvider in root layout already covers chat routes
- No need for theme-specific logic in chat layout
- Existing provider nesting is fine (React Query → Conversation → Sidebar)
- Theme toggle will go in Navbar component, which is already in the tree

**Provider Nesting Order** (Final):
```
<html suppressHydrationWarning>
  <body>
    <ThemeProvider>                    ← Root (theme)
      <QueryClientProvider>            ← Chat routes (data)
        <ConversationHandlersContext>  ← Chat routes (conversation ops)
          <SidebarProvider>            ← Chat routes (UI state)
```

**Best Practice Verified**: Theme at highest level, data layers below.

---

## 6. Theme Initialization Flow

### 6.1 First Visit (No Stored Theme)

**Timeline**:

1. **Server Render**:
   - next-themes injects script in `<head>`
   - Script checks `localStorage.getItem('theme')` → `null`
   - Script falls back to `defaultTheme="system"`
   - Script checks `window.matchMedia('(prefers-color-scheme: dark)')`
   - If user OS is dark: Apply `class="dark"` to `<html>`
   - If user OS is light: No class applied (defaults to light)
   - Server sends HTML with theme already applied

2. **Client Hydration**:
   - React hydrates with theme already set
   - `useTheme()` returns `{ theme: 'system', resolvedTheme: 'dark' }`
   - No theme flash because class was set before paint

3. **Component Mount**:
   - Theme toggle component mounts
   - `resolvedTheme` is available immediately (set by script)
   - Shows correct icon (Moon for dark, Sun for light)

**Key Point**: User sees correct theme from FIRST PAINT. No flash.

### 6.2 Returning Visit (Stored Theme)

**Timeline**:

1. **Server Render**:
   - Script checks `localStorage.getItem('theme')` → `'dark'` (or `'light'`)
   - Script applies stored theme immediately
   - Server sends HTML with correct theme

2. **Client Hydration**:
   - React hydrates with stored theme
   - `useTheme()` returns stored value
   - No mismatch, no flash

3. **Component Mount**:
   - Theme toggle shows correct icon based on stored theme

**Key Point**: Persistence works seamlessly via localStorage.

### 6.3 System Theme Change (Dynamic)

**Scenario**: User has `theme="system"` and changes OS theme while app is open.

**Timeline**:

1. **OS Change**: User switches macOS from Light to Dark
2. **Media Query Listener**: next-themes listens to `window.matchMedia`
3. **Automatic Update**:
   - `resolvedTheme` changes from `'light'` to `'dark'`
   - React re-renders components using `useTheme()`
   - Theme toggle icon updates automatically
   - CSS variables update (Tailwind applies `.dark` class)

**Key Point**: Dynamic updates work automatically. No polling needed.

### 6.4 Potential Edge Cases

| Scenario | Behavior | Mitigation |
|----------|----------|------------|
| **localStorage disabled** | Theme resets on reload | next-themes handles gracefully, falls back to system |
| **JavaScript disabled** | Shows default theme (light) | Acceptable degradation, can't be fixed |
| **Invalid theme in localStorage** | Falls back to defaultTheme | next-themes validates stored values |
| **Theme change mid-render** | Re-render triggered | React handles state updates correctly |

**No Action Needed**: next-themes handles all edge cases internally.

---

## 7. Integration Checklist

### 7.1 File Creation

- [ ] **Create** `components/theme-provider.tsx`
  - Wrapper for NextThemesProvider
  - Client component (`"use client"`)
  - Type-safe props (`ThemeProviderProps`)

- [ ] **Create** `hooks/useThemeToggle.ts`
  - Custom hook wrapping `useTheme`
  - Simplified API with convenience methods
  - Memoized operations (`useCallback`, `useMemo`)

### 7.2 File Modifications

- [ ] **Modify** `app/layout.tsx`
  - Add `suppressHydrationWarning` to `<html>` (line 33)
  - Remove `"dark"` from body className (line 35)
  - Import and wrap content in `<ThemeProvider>`
  - Configure provider props (attribute, defaultTheme, etc.)

- [ ] **Modify** `components/navbar.tsx` (Optional for toggle UI)
  - Add theme toggle button (future step)
  - Use `useThemeToggle` hook
  - Handle mounted state for SSR

### 7.3 Verification Steps

**After Implementation**:

1. **Visual Check**:
   - [ ] Page loads with system theme (matches OS)
   - [ ] No flash of wrong theme on load
   - [ ] No console warnings about hydration

2. **Functional Check**:
   - [ ] Toggle button switches theme
   - [ ] Theme persists after page reload
   - [ ] System theme updates when OS theme changes

3. **Technical Check**:
   - [ ] `localStorage.getItem('theme')` shows correct value
   - [ ] `<html>` element has `class="dark"` when in dark mode
   - [ ] No `class` attribute when in light mode
   - [ ] No JavaScript errors in console

4. **SSR Check**:
   - [ ] Disable JavaScript in browser
   - [ ] Page shows default theme (light or system)
   - [ ] Re-enable JavaScript
   - [ ] Theme persists correctly

---

## 8. Common Pitfalls & Solutions

### 8.1 Pitfall: Hydration Mismatch

**Symptom**:
```
Warning: Prop `className` did not match. Server: "" Client: "dark"
```

**Cause**: Forgot `suppressHydrationWarning` on `<html>`

**Solution**: Add `suppressHydrationWarning` attribute.

**Why It Happens**:
- Server renders: `<html lang="en">` (no class)
- next-themes script runs client-side: `<html lang="en" class="dark">`
- React sees mismatch

---

### 8.2 Pitfall: Wrong Attribute

**Symptom**: Dark mode doesn't work, Tailwind styles not applying

**Cause**: Used `attribute="data-theme"` instead of `attribute="class"`

**Solution**: MUST use `attribute="class"` to match Tailwind config.

**Why It Matters**:
```javascript
// tailwind.config.js
darkMode: ['class'] // Looks for .dark class, NOT data-theme
```

---

### 8.3 Pitfall: Theme Flash on Load

**Symptom**: Page flashes light theme, then switches to dark

**Cause**: ThemeProvider not in root layout OR script blocked

**Solution**:
1. Ensure ThemeProvider in `app/layout.tsx` (not child layout)
2. Check browser console for script errors
3. Verify `defaultTheme` is set

---

### 8.4 Pitfall: Toggle Icon Flicker

**Symptom**: Theme toggle shows wrong icon briefly on mount

**Cause**: Rendering theme-dependent UI before client mount

**Solution**: Check `resolvedTheme` before rendering:
```typescript
if (!resolvedTheme) return <Button><Sun /></Button>;
```

---

### 8.5 Pitfall: Theme Doesn't Persist

**Symptom**: Theme resets to system on page reload

**Cause**: localStorage not working OR wrong storageKey

**Solution**:
1. Check browser localStorage: `localStorage.getItem('theme')`
2. Ensure no localStorage blockers (incognito mode, browser settings)
3. Don't override `storageKey` prop (use default)

---

### 8.6 Pitfall: Theme Provider in Wrong Place

**Symptom**: Some parts of app don't respect theme

**Cause**: ThemeProvider placed in child layout, not root

**Solution**: ALWAYS place in `app/layout.tsx`, NEVER in route group layouts.

**Example of WRONG Placement**:
```typescript
// ❌ WRONG: app/(chat)/layout.tsx
<QueryClientProvider>
  <ThemeProvider>  {/* Too deep, won't affect other routes */}
    {children}
  </ThemeProvider>
</QueryClientProvider>
```

**Correct Placement**:
```typescript
// ✅ CORRECT: app/layout.tsx
<body>
  <ThemeProvider>  {/* At root, affects ALL routes */}
    {children}
  </ThemeProvider>
</body>
```

---

## 9. Testing Considerations

### 9.1 Manual Testing Scenarios

**Scenario 1: First Visit**
1. Clear browser localStorage: `localStorage.clear()`
2. Reload page
3. ✅ Should show system theme (light/dark based on OS)

**Scenario 2: Toggle Theme**
1. Click toggle button
2. ✅ Theme should change immediately
3. Check localStorage: `localStorage.getItem('theme')`
4. ✅ Should show 'light' or 'dark'

**Scenario 3: Persistence**
1. Set theme to dark
2. Reload page
3. ✅ Should stay dark

**Scenario 4: System Theme Sync**
1. Set theme to "system"
2. Change OS theme (System Preferences → Appearance)
3. ✅ App theme should update automatically

**Scenario 5: SSR/Hydration**
1. Hard reload (Cmd+Shift+R)
2. ✅ No flash of wrong theme
3. Open DevTools console
4. ✅ No hydration warnings

### 9.2 Automated Testing Strategy

**Unit Tests** (`hooks/useThemeToggle.test.ts`):
- Test `toggleTheme()` switches between light/dark
- Test `setLight()`, `setDark()`, `setSystem()` shortcuts
- Test derived state: `isDark`, `isLight`, `isSystem`
- Test memoization: Functions don't change on re-render

**Integration Tests** (`components/theme-toggle.test.tsx`):
- Test button click toggles theme
- Test icon changes based on theme
- Test mounted state prevents SSR issues
- Test localStorage persistence

**E2E Tests** (if adding later):
- Full page load with correct theme
- Theme toggle persistence across navigation
- System theme detection

### 9.3 Test Setup Notes

**Mock next-themes for Testing**:
```typescript
// vitest.setup.ts
vi.mock('next-themes', () => ({
  useTheme: () => ({
    theme: 'dark',
    setTheme: vi.fn(),
    resolvedTheme: 'dark',
  }),
  ThemeProvider: ({ children }: any) => children,
}));
```

**Test localStorage**:
```typescript
// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  clear: vi.fn(),
};
global.localStorage = localStorageMock as any;
```

---

## 10. Future Enhancements

### 10.1 Potential Additions (NOT in Current Scope)

**Theme Selector Dropdown**:
- Instead of binary toggle, show 3 options: Light / Dark / System
- Use shadcn/ui DropdownMenu component
- Show checkmark next to current theme

**Theme Persistence Per User**:
- Store theme preference in user profile (database)
- Sync across devices
- Requires backend changes

**Custom Themes**:
- Add more themes: "midnight", "solarized", etc.
- Requires new CSS variable sets in `globals.css`
- Update ThemeProvider `themes` prop

**Theme Transition Animations**:
- Remove `disableTransitionOnChange`
- Add custom CSS transitions for smooth color changes
- Requires careful testing to avoid janky animations

**Keyboard Shortcut**:
- Add `Cmd+Shift+T` to toggle theme
- Use `useHotkeys` or similar library
- Accessibility improvement

### 10.2 Scalability Notes

**Current Design Scales To**:
- ✅ Multiple themes (just add to `themes` array)
- ✅ Per-page themes (use `forcedTheme` prop)
- ✅ User preferences (store theme in profile)
- ✅ Custom theme variables (extend `globals.css`)

**Architectural Debt to Watch**:
- If we add 5+ themes, consider theme management system
- If we add user preferences, consider syncing with backend
- If we add custom themes, consider theme builder UI

---

## 11. Architecture Alignment

### 11.1 How This Fits Hexagonal Architecture

**Question**: "This is a frontend feature. How does it relate to hexagonal architecture?"

**Answer**: It doesn't, and that's fine.

**Backend (Hexagonal)**:
- Domain: Business logic (Conversation, Message entities)
- Application: Use cases (SendMessageUseCase)
- Infrastructure: Adapters (OpenAI, MongoDB)

**Frontend (Feature-Based)**:
- Features: Organized by domain (conversation, auth, theme)
- Hooks: Business logic (useConversation, useThemeToggle)
- Components: Presentation (Chat, Navbar, ThemeToggle)

**Separation of Concerns**:
- Backend: Hexagonal architecture for complex domain logic
- Frontend: Feature-based + hooks pattern for UI concerns
- Theme: Pure frontend concern, no backend involvement

**No Mixing Required**: Theme state doesn't touch the backend. It's purely a client-side presentation concern.

### 11.2 How This Fits Project Patterns

**Hook Patterns**:
| Hook | Pattern | Theme Hook |
|------|---------|------------|
| `useConversation` | Wraps Vercel AI SDK + business logic | ✅ `useThemeToggle` wraps next-themes |
| `useConversationStorage` | Wraps storage service + state | ✅ Similar: wraps theme library + state |
| Returns state + operations | ✅ Returns theme state + toggle operations |
| Uses memoization | ✅ Uses `useCallback`, `useMemo` |

**Provider Patterns**:
| Provider | Pattern | Theme Provider |
|----------|---------|----------------|
| `QueryClientProvider` | External library, root level | ✅ `ThemeProvider` from next-themes |
| `ConversationHandlersContext` | Custom context, feature level | ❌ No custom theme context (unnecessary) |

**Component Patterns**:
| Component | Pattern | Theme Toggle |
|-----------|---------|--------------|
| `Chat` | Container: business logic | ✅ `ThemeToggle`: uses hook, handles UI |
| `ChatMessages` | Presentation: pure UI | ✅ Icon swaps based on theme |

**Architecture Checklist**:
- ✅ Follows project's hook composition pattern
- ✅ Uses external library (next-themes) like project uses Vercel AI SDK
- ✅ Separates logic (hook) from presentation (component)
- ✅ Memoizes operations to prevent re-renders
- ✅ Places provider at correct level (root layout)

---

## 12. Key Takeaways for Implementation

### 12.1 MUST DO (Critical)

1. ✅ Add `suppressHydrationWarning` to `<html>` element
2. ✅ Remove `"dark"` from body className in root layout
3. ✅ Use `attribute="class"` in ThemeProvider config
4. ✅ Place ThemeProvider in `app/layout.tsx` (root), not `(chat)/layout.tsx`
5. ✅ Create wrapper component `components/theme-provider.tsx`
6. ✅ Check `resolvedTheme` before rendering theme-dependent UI

### 12.2 SHOULD DO (Recommended)

1. ✅ Use `defaultTheme="system"` to respect OS preference
2. ✅ Enable system theme detection with `enableSystem`
3. ✅ Disable transitions with `disableTransitionOnChange`
4. ✅ Create custom hook `hooks/useThemeToggle.ts` for simplified API
5. ✅ Use binary toggle (light ↔ dark) for toggle button

### 12.3 DON'T DO (Anti-Patterns)

1. ❌ Don't use `attribute="data-theme"` (breaks Tailwind)
2. ❌ Don't place ThemeProvider in child layouts
3. ❌ Don't create custom theme context (next-themes already provides it)
4. ❌ Don't render theme toggle without checking `resolvedTheme` first
5. ❌ Don't override `storageKey` or other defaults without reason

### 12.4 Implementation Order

**Phase 1: Core Setup** (Required for theme to work)
1. Create `components/theme-provider.tsx`
2. Modify `app/layout.tsx` (add provider, remove hardcoded dark)
3. Test: Page should now respect system theme

**Phase 2: Custom Hook** (Better DX)
4. Create `hooks/useThemeToggle.ts`
5. Test: Hook returns correct theme state

**Phase 3: UI Integration** (User-facing feature)
6. Modify `components/navbar.tsx` to add toggle button
7. Test: Toggle button switches theme

**Phase 4: Testing** (Quality assurance)
8. Write unit tests for `useThemeToggle`
9. Write integration tests for theme toggle component
10. Manual testing across scenarios

---

## 13. Reference Links

**Official Documentation**:
- [next-themes GitHub](https://github.com/pacocoursey/next-themes)
- [shadcn/ui Dark Mode Guide](https://ui.shadcn.com/docs/dark-mode/next)
- [Tailwind CSS Dark Mode](https://tailwindcss.com/docs/dark-mode)

**Project Files**:
- Root Layout: `app/layout.tsx:32`
- Chat Layout: `app/(chat)/layout.tsx:60`
- Global Styles: `app/globals.css:47` (.dark class)
- Tailwind Config: `tailwind.config.js:3` (darkMode: ['class'])
- Example Hook: `app/features/conversation/hooks/useConversation.tsx:37`
- Example Storage Hook: `app/features/conversation/hooks/useConversationStorage.ts:11`
- Navbar (toggle location): `components/navbar.tsx:8`

---

## Appendix A: Full Code Examples

### A.1 ThemeProvider Wrapper

**File**: `components/theme-provider.tsx`

```typescript
// ABOUTME: Wrapper component for next-themes ThemeProvider with project-specific configuration
// ABOUTME: Provides type-safe theme context to entire application via Next.js root layout

"use client"

import * as React from "react"
import { ThemeProvider as NextThemesProvider } from "next-themes"
import type { ThemeProviderProps } from "next-themes/dist/types"

/**
 * Theme provider wrapper component
 *
 * Wraps next-themes' ThemeProvider with the same API
 * Allows future customization without modifying layout
 *
 * @example
 * ```tsx
 * <ThemeProvider attribute="class" defaultTheme="system">
 *   {children}
 * </ThemeProvider>
 * ```
 */
export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>
}
```

### A.2 Custom Hook Implementation

**File**: `hooks/useThemeToggle.ts`

```typescript
// ABOUTME: Custom hook for theme toggling with simplified API
// ABOUTME: Wraps next-themes' useTheme with project-specific convenience methods

import { useTheme } from 'next-themes';
import { useCallback, useMemo } from 'react';

/**
 * Return type for useThemeToggle hook
 */
export interface UseThemeToggleReturn {
  /** Current theme setting: 'light' | 'dark' | 'system' */
  theme: string | undefined;
  /** Actual resolved theme (what's currently applied): 'light' | 'dark' */
  resolvedTheme: string | undefined;
  /** True if resolved theme is dark */
  isDark: boolean;
  /** True if resolved theme is light */
  isLight: boolean;
  /** True if theme is set to 'system' */
  isSystem: boolean;
  /** Toggle between light and dark themes */
  toggleTheme: () => void;
  /** Set specific theme */
  setTheme: (theme: string) => void;
  /** Shortcut to set light theme */
  setLight: () => void;
  /** Shortcut to set dark theme */
  setDark: () => void;
  /** Shortcut to set system theme */
  setSystem: () => void;
}

/**
 * Custom hook for theme toggling
 *
 * Wraps next-themes' useTheme with a simplified API and convenience methods.
 * Provides derived state (isDark, isLight, isSystem) and memoized operations.
 *
 * Pattern: Similar to useConversationStorage - wraps external library with custom API
 *
 * @example
 * ```tsx
 * const { isDark, toggleTheme } = useThemeToggle();
 *
 * return (
 *   <Button onClick={toggleTheme}>
 *     {isDark ? <Moon /> : <Sun />}
 *   </Button>
 * );
 * ```
 */
export function useThemeToggle(): UseThemeToggleReturn {
  const { theme, setTheme, resolvedTheme } = useTheme();

  // Derived state - memoized to prevent unnecessary re-renders
  const isDark = useMemo(
    () => resolvedTheme === 'dark',
    [resolvedTheme]
  );

  const isLight = useMemo(
    () => resolvedTheme === 'light',
    [resolvedTheme]
  );

  const isSystem = useMemo(
    () => theme === 'system',
    [theme]
  );

  // Toggle between light and dark (ignores system)
  // If user is on system theme and toggles, they're choosing an explicit theme
  const toggleTheme = useCallback(() => {
    const nextTheme = resolvedTheme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
  }, [resolvedTheme, setTheme]);

  // Shortcut operations - memoized to maintain referential equality
  const setLight = useCallback(() => {
    setTheme('light');
  }, [setTheme]);

  const setDark = useCallback(() => {
    setTheme('dark');
  }, [setTheme]);

  const setSystemTheme = useCallback(() => {
    setTheme('system');
  }, [setTheme]);

  return {
    // State from next-themes
    theme,
    resolvedTheme,

    // Derived state
    isDark,
    isLight,
    isSystem,

    // Operations
    toggleTheme,
    setTheme,
    setLight,
    setDark,
    setSystem: setSystemTheme,
  };
}
```

### A.3 Updated Root Layout

**File**: `app/layout.tsx`

```typescript
import "./globals.css";
import { GeistSans } from "geist/font/sans";
import { Toaster } from "sonner";
import { cn } from "@/lib/utils";
import { ThemeProvider } from "@/components/theme-provider";

export const metadata = {
  title: "AI SDK Streaming Preview",
  description:
    "Use the Data Stream Protocol to stream chat completions from a endpoint and display them using the useChat hook in your Next.js application.",
  openGraph: {
    images: [
      {
        url: "/og?title=AI SDK Streaming Preview",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: [
      {
        url: "/og?title=AI SDK Streaming Preview",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head></head>
      <body className={cn(GeistSans.className, "antialiased")}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <Toaster position="top-center" richColors />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
```

**Key Changes from Original**:
1. Line 5: Import `ThemeProvider`
2. Line 33: Add `suppressHydrationWarning` to `<html>`
3. Line 35: Remove `"dark"` from body className
4. Lines 36-41: Wrap content in `<ThemeProvider>` with config

---

## Appendix B: Decision Log

| Decision | Options Considered | Choice | Rationale |
|----------|-------------------|--------|-----------|
| **Provider Placement** | Root layout vs Chat layout | Root layout | Covers all routes, not just chat |
| **Hook Pattern** | Context vs Custom Hook | Custom Hook | next-themes already provides context, no need for another layer |
| **Toggle Logic** | 3-way toggle vs Binary | Binary (light ↔ dark) | Simpler UX, matches user expectation |
| **Default Theme** | 'dark' vs 'system' | 'system' | Respects user's OS preference (per requirements) |
| **Attribute Type** | 'class' vs 'data-theme' | 'class' | Required for Tailwind compatibility |
| **SSR Strategy** | Manual script vs next-themes auto | Auto (next-themes) | Less code, proven solution |
| **Wrapper Component** | Direct import vs Wrapper | Wrapper | Follows shadcn/ui pattern, easier to customize later |

---

**Document Version**: 1.0
**Last Updated**: 2025-10-18
**Status**: Ready for Implementation
