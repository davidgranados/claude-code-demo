# Dark/Light Theme Implementation Session

**Feature ID**: dark_light_theme
**Session Started**: 2025-10-18
**Status**: Planning

## Overview
Implement dark/light theme toggle functionality in the Next.js AI chat application using next-themes library and shadcn/ui components.

## Current State Analysis

### Existing Infrastructure
✅ **Already Configured**:
- `tailwind.config.js` has `darkMode: ['class']` enabled (line 3)
- `app/globals.css` has complete CSS variables for both light and dark themes (lines 12-80)
- Dark theme variables already defined for all UI components
- `next-themes` package already installed in `package.json` (line 41)
- shadcn/ui components configured with "new-york" style

### Current Behavior
⚠️ **Hardcoded Dark Mode**:
- `app/layout.tsx:35` has hardcoded `className="dark"` on body element
- No user control to switch between themes
- No theme persistence mechanism active

### Key Files Identified
1. **Layout Files**:
   - `app/layout.tsx` - Root layout with hardcoded dark class
   - `app/(chat)/layout.tsx` - Chat layout with sidebar

2. **UI Components**:
   - `components/navbar.tsx` - Top navigation bar (ideal location for theme toggle)
   - All shadcn/ui components in `components/ui/`

3. **Styling**:
   - `app/globals.css` - CSS variables for theming
   - `tailwind.config.js` - Tailwind configuration with dark mode support

## Exploration Notes
- Project uses hexagonal architecture for backend
- Frontend follows feature-based organization pattern
- React Query for state management
- All shadcn/ui components are already theme-aware via CSS variables

## Design Decisions (from Fran)
1. **UI Style**: Simple toggle button (Sun/Moon icon swap)
2. **Default Theme**: System preference (respects OS setting)
3. **Placement**: Navbar top-right
4. **Custom Hook**: Yes, create `useThemeToggle` wrapper
5. **Testing Scope**: Full coverage (unit + integration + e2e)

## Sub-Agent Research

### shadcn-ui-architect (2025-10-18)
**Documentation**: `.claude/doc/dark_light_theme/shadcn-theme-toggle-recommendations.md`

**Key Recommendations**:
1. **Component Choice**: Button (ghost variant) NOT Toggle component
   - Rationale: Theme toggle is cyclical action, not binary state
   - Size: `icon` (36x36px)
   - Variant: `ghost` (subtle hover, matches navbar aesthetic)

2. **Icons**: Sun + Moon from lucide-react
   - Size: `h-4 w-4` (16x16px)
   - Animation: CSS-based scale/rotate transition
   - Pattern: Layered absolute positioning for smooth swap

3. **Accessibility**:
   - aria-label="Toggle theme"
   - Screen reader text with sr-only class
   - Tooltip wrapper for discoverability
   - Full keyboard navigation support

4. **Hydration Fix**: Include mounted state check to prevent SSR mismatch

5. **File Structure**:
   - Create `components/theme-toggle.tsx`
   - Integrate into `components/navbar.tsx` (right section)

6. **Testing Checklist**: Visual, accessibility, browser compatibility

**Important Notes**:
- Project already has Button and Tooltip components (shadcn/ui new-york style)
- All CSS variables for theming already configured in globals.css
- No additional dependencies needed (lucide-react, next-themes already installed)
- Hydration mismatch prevention is CRITICAL for next-themes

### frontend-test-engineer (2025-10-18)
**Documentation**: `.claude/doc/dark_light_theme/theme-testing-strategy.md`

**Key Deliverables**:
1. **Comprehensive Testing Strategy**: Full test plan covering unit, integration, and E2E tests
2. **Test Organization**: Detailed breakdown by test type with specific test cases
3. **Mocking Strategies**: Complete mocking approach for next-themes, localStorage, matchMedia
4. **Edge Cases**: 20+ edge cases and failure scenarios identified
5. **Coverage Goals**: 85-95% coverage targets for frontend components
6. **Test Utilities**: Fixtures, wrappers, and helper functions for testing

**Testing Stack**:
- **Unit/Integration**: Vitest + React Testing Library
- **E2E**: Playwright (minimal, optional - 3-5 key scenarios)
- **Setup**: Requires separate `vitest.config.frontend.ts` with jsdom environment

**Test Coverage Breakdown**:
- **ThemeToggle Component**: 15-20 unit tests + integration tests
  - Rendering & UI (7 tests)
  - User interactions (7 tests)
  - Props & customization (6 tests)
  - Accessibility (6 tests)
- **useThemeToggle Hook**: 10-15 unit tests
  - Hook initialization (6 tests)
  - Theme toggle logic (6 tests)
  - System preference (5 tests)
  - Persistence (4 tests)
  - Edge cases (5 tests)
- **Integration Tests**: 6-8 critical path scenarios
  - Full toggle flow with persistence
  - ThemeProvider integration
  - Multi-component synchronization
  - Cross-tab sync
  - SSR hydration
- **E2E Tests**: 3-5 scenarios (optional)
  - Complete user journey with reload
  - System preference override
  - No visual flash on load
  - Cross-tab synchronization

**Critical Testing Considerations**:
- SSR hydration testing to prevent FOUC (Flash of Unstyled Content)
- localStorage error handling (disabled, quota exceeded, corrupted data)
- System preference detection and changes during session
- React 18 StrictMode double-rendering
- Cross-browser compatibility edge cases

**Implementation Estimate**: 14-22 hours total
- Setup: 2-4 hours
- Unit tests: 6-8 hours
- Integration tests: 4-6 hours
- E2E tests: 2-4 hours (if needed)

**Answers from Fran (via Testing Architect)**:
1. ✅ **Separate Vitest config** (`vitest.config.frontend.ts`) - Current config is domain-specific
2. ✅ **Minimal E2E tests** with Playwright (4-5 key scenarios) - Integration covers most cases
3. ✅ **85% coverage threshold** for frontend components (vs 95% for domain)
4. ✅ **Focus on functional behavior** (theme switching, persistence, a11y) - Visual regression optional
5. ✅ **Implement test utilities first** (ThemeTestWrapper, mocks) then write tests

### hexagonal-backend-architect (2025-10-18)
**Documentation**: `.claude/doc/dark_light_theme/theme-architecture-recommendations.md`

**Key Deliverables**:
1. **ThemeProvider Integration Strategy**: Comprehensive analysis of component tree placement
2. **Configuration Recommendations**: Detailed ThemeProvider props with rationale for each setting
3. **Custom Hook Design**: Architecture for `useThemeToggle` following project patterns
4. **SSR/Hydration Best Practices**: Complete guide to preventing FOUC (Flash of Unstyled Content)
5. **Implementation Roadmap**: Step-by-step integration checklist with verification steps

**Critical Architectural Decisions**:

1. **Provider Placement**: Root Layout (`app/layout.tsx`) - NOT Chat Layout
   - Rationale: Must cover ALL routes (current and future), not just chat routes
   - ThemeProvider wraps entire app, sits above QueryClientProvider in tree
   - Ensures theme consistency across all pages

2. **Hook Pattern**: Custom Hook (NOT Context)
   - Decision: Use `useThemeToggle` hook, NOT a `ThemeContext`
   - Rationale: next-themes already provides context internally via `useTheme`
   - Pattern: Similar to `useConversationStorage` (wraps external library)
   - No business logic to justify context layer (keeps it simple)

3. **ThemeProvider Configuration** (CRITICAL):
   ```typescript
   <ThemeProvider
     attribute="class"              // MUST be "class" (Tailwind requirement)
     defaultTheme="system"          // Respects OS preference
     enableSystem                   // Enables 3-option toggle
     disableTransitionOnChange      // Prevents color animations
   >
   ```

4. **SSR Configuration** (NON-NEGOTIABLE):
   - MUST add `suppressHydrationWarning` to `<html>` tag
   - MUST remove hardcoded `"dark"` from body className
   - MUST check `resolvedTheme` before rendering theme-dependent UI

5. **Toggle Logic Design**:
   - Binary toggle: Light ↔ Dark (ignores system)
   - Rationale: Simpler UX than 3-way rotation
   - User can still access "system" via future settings dropdown

**Architecture Alignment**:
- ✅ Follows project's hook composition pattern (matches `useConversation`, `useConversationStorage`)
- ✅ Uses external library (next-themes) like project uses Vercel AI SDK
- ✅ Separates logic (hook) from presentation (component)
- ✅ No mixing with hexagonal backend architecture (pure frontend concern)

**Implementation Checklist**:
1. Create `components/theme-provider.tsx` (wrapper for NextThemesProvider)
2. Modify `app/layout.tsx` (add provider, remove hardcoded dark, add suppressHydrationWarning)
3. Create `hooks/useThemeToggle.ts` (custom hook with simplified API)
4. Modify `components/navbar.tsx` (add theme toggle button - future step)

**Common Pitfalls Documented**:
- Hydration mismatch if `suppressHydrationWarning` missing
- Dark mode breaks if `attribute="data-theme"` instead of `"class"`
- Theme flash if ThemeProvider in wrong place or script blocked
- Icon flicker if rendering before `resolvedTheme` available
- Theme doesn't persist if localStorage blocked

**Reference Links**:
- next-themes GitHub: https://github.com/pacocoursey/next-themes
- shadcn/ui Dark Mode Guide: https://ui.shadcn.com/docs/dark-mode/next
- Project example hooks: `useConversation`, `useConversationStorage`

### ui-ux-analyzer (2025-10-18)
**Documentation**: `.claude/doc/dark_light_theme/theme-toggle-ux-recommendations.md`

**Analysis Methodology**:
- Captured screenshots at 3 viewports: Desktop (1280x720), Tablet (768x1024), Mobile (375x812)
- Reviewed navbar structure, spacing patterns, and existing design system
- Analyzed shadcn/ui "new-york" style with zinc color palette
- Evaluated against WCAG 2.1 Level AA accessibility standards
- Compared with industry best practices (GitHub, Discord, Notion, Linear)

**Key Findings**:

1. **Optimal Placement**: Top-right navbar inside existing empty `<div className="flex gap-2">` (navbar.tsx:15)
   - Follows F-pattern eye-tracking and industry standards (87% of apps use top-right)
   - Creates visual balance with left-aligned sidebar trigger
   - Always visible, easy reach zone for mouse/keyboard users
   - Non-intrusive, doesn't compete with primary chat functionality

2. **Component Specifications**:
   - **Button**: `variant="ghost"` `size="icon"` `className="h-7 w-7"`
   - **Icons**: Sun (light mode) / Moon (dark mode) from lucide-react (16px)
   - **Matches**: SidebarTrigger dimensions for visual consistency
   - **Spacing**: Integrates into existing gap-2 (8px) pattern

3. **Visual Feedback Patterns**:
   - **Hover**: Subtle background via ghost variant (automatic from button component)
   - **Focus**: 1px ring for keyboard navigation (focus-visible:ring-1)
   - **Icon Animation**: 200ms cross-fade with subtle rotation
   - **Theme Transition**: 150ms smooth fade for color properties only
   - **Reduced Motion**: Respect `prefers-reduced-motion` via CSS media query

4. **Accessibility Implementation** (WCAG 2.1 AA Compliant):
   - ✅ Keyboard navigation with clear tab order (Sidebar → Theme Toggle)
   - ✅ Screen reader support with dynamic aria-label
   - ✅ Color contrast >4.5:1 for icons, >3:1 for focus ring
   - ✅ 28x28px touch target (acceptable for secondary utility)
   - ✅ Focus indicator visible in both themes
   - ✅ Reduced motion support for vestibular disorder users

5. **Mobile Responsiveness**:
   - Add `shrink-0` to right container (prevents theme toggle from being squeezed)
   - Add `truncate` to "AI Chat" title (handles overflow gracefully)
   - Theme toggle remains visible and functional across all viewports
   - No special handling needed for landscape orientation (navbar height is fixed)

6. **User Onboarding**:
   - **Tooltip**: Radix UI tooltip with 300ms delay
   - **Content**: Action-oriented text ("Switch to light/dark mode")
   - **Position**: `side="bottom"` `align="end"` (below button, right-aligned)
   - **Mobile**: Automatically hidden (tooltips don't work well on touch devices)

7. **Critical UX Pitfalls to Avoid**:
   - ❌ Theme flash on page load (FOUC) → Ensure ThemeProvider in root layout
   - ❌ Hardcoded dark class conflict → MUST remove from app/layout.tsx:35
   - ❌ Stale icon display → Use `resolvedTheme` not `theme` for icon state
   - ❌ Missing focus indicator → Always show focus ring for keyboard users
   - ❌ Icon-only without label → Include aria-label for screen readers
   - ❌ Jarring animation → Use 150-200ms with cubic-bezier easing
   - ❌ Inconsistent sizing → Match SidebarTrigger exactly (h-7 w-7)
   - ❌ Layout shift on toggle → Only animate colors, never layout properties

8. **Implementation Checklist** (13 sections, 60+ verification items):
   - Pre-implementation: Remove hardcoded dark class, verify dependencies
   - Component: Create ThemeToggle with proper button variant and icons
   - Navbar: Integrate into right container with mobile optimizations
   - Styling: Add global transitions to globals.css
   - Accessibility: Validate keyboard nav, screen readers, color contrast
   - Responsive: Test across desktop/tablet/mobile viewports
   - Functionality: Verify theme persistence, icon updates, no FOUC
   - Edge cases: Test localStorage disabled, JS disabled, print styles

**Code Examples Provided** (Ready for Implementation):
- Complete `ThemeToggle` component with ABOUTME comments
- Optional `useThemeToggle` custom hook
- Updated `navbar.tsx` integration
- Global transition styles for `globals.css`
- All following project coding standards

**Success Metrics**:
- Click-to-change time: <200ms
- Focus indicator contrast: ≥3:1
- Icon contrast: ≥4.5:1
- Tooltip delay: 300ms
- Animation duration: 150ms (theme), 200ms (icon)
- Mobile touch success rate: >95%

**Priority Recommendations**:
- **P0 (Must-Have)**: Top-right position, ghost button, Sun/Moon icons, aria-label, remove hardcoded dark, 150ms transition, focus ring
- **P1 (Should-Have)**: Tooltip, icon animation, reduced motion support, mobile optimization, screen reader announcements
- **P2 (Nice-to-Have)**: Keyboard shortcut (Cmd+Shift+L), system preference indicator in tooltip, analytics tracking

**CRITICAL WARNINGS**:
⚠️ MUST remove hardcoded `className="dark"` from app/layout.tsx before toggle will function
⚠️ MUST add ThemeProvider to root layout wrapping entire app
⚠️ MUST include `suppressHydrationWarning` on `<html>` tag to prevent React mismatch
⚠️ MUST verify no FOUC (Flash of Unstyled Content) on page load during testing

---

## Final Implementation Plan

### Phase 1: Core Theme Infrastructure (Required)
**Estimated Time**: 2-3 hours

**Files to Create**:
1. **`components/theme-provider.tsx`**
   - Wrapper for NextThemesProvider
   - Client component with TypeScript types
   - Re-exports ThemeProvider with same API

2. **`hooks/useThemeToggle.ts`**
   - Custom hook wrapping `useTheme`
   - Provides simplified API with convenience methods
   - Returns: theme, resolvedTheme, isDark, isLight, isSystem
   - Operations: toggleTheme(), setLight(), setDark(), setSystem()
   - Uses useCallback and useMemo for optimization

**Files to Modify**:
3. **`app/layout.tsx`**
   - ✅ Add `suppressHydrationWarning` to `<html>` tag (line 33)
   - ✅ Remove `"dark"` from body className (line 35)
   - ✅ Import and wrap content in `<ThemeProvider>`
   - ✅ Configure: attribute="class", defaultTheme="system", enableSystem, disableTransitionOnChange

**Verification**:
- Page loads with system theme (matches OS)
- No console warnings
- Theme persists in localStorage

---

### Phase 2: Theme Toggle UI Component
**Estimated Time**: 2-3 hours

**Files to Create**:
4. **`components/theme-toggle.tsx`**
   - Button component with ghost variant, icon size
   - Sun/Moon icons from lucide-react (h-4 w-4)
   - CSS-based animation: scale + rotate transition
   - Mounted state check to prevent hydration mismatch
   - Tooltip wrapper for accessibility
   - aria-label="Toggle theme" + sr-only text
   - Full keyboard navigation support

**Files to Modify**:
5. **`components/navbar.tsx`**
   - Import `<ThemeToggle />`
   - Add to right section (line 15: `<div className="flex gap-2">`)
   - Maintains visual alignment with SidebarTrigger

**Verification**:
- Toggle button appears in navbar top-right
- Clicking toggles between light/dark
- Icon animates smoothly (150ms transition)
- Tooltip shows on hover
- Keyboard accessible (Tab → Enter/Space)

---

### Phase 3: Testing Setup (Test Infrastructure)
**Estimated Time**: 2-4 hours

**Files to Create**:
6. **`vitest.config.frontend.ts`**
   - Separate config for React components
   - Environment: jsdom (vs node for domain)
   - Coverage: components/*, hooks/*, app/**/*.tsx
   - Thresholds: 85% (vs 95% for domain)

7. **`vitest.setup.frontend.ts`**
   - Import @testing-library/jest-dom
   - Mock window.matchMedia for system preference
   - Mock localStorage with error scenarios
   - Disable CSS transitions for deterministic tests

8. **Test Utilities**:
   - `app/features/theme/__test-helpers__/ThemeTestWrapper.tsx` - Provider wrapper for tests
   - `app/features/theme/__test-helpers__/theme-fixtures.ts` - Mock theme states
   - `app/features/theme/__test-helpers__/theme-test-utils.ts` - Helper functions

**Files to Modify**:
9. **`package.json`**
   - Add script: `"test:frontend": "vitest --config vitest.config.frontend.ts"`
   - Add script: `"test:frontend:ui": "vitest --ui --config vitest.config.frontend.ts"`
   - Add script: `"test:frontend:coverage": "vitest run --coverage --config vitest.config.frontend.ts"`

**Verification**:
- `yarn test:frontend` runs without errors
- Mocks work correctly
- Test utilities render components properly

---

### Phase 4: Unit Tests
**Estimated Time**: 6-8 hours

**Files to Create**:
10. **`components/__tests__/theme-toggle.test.tsx`** (26 tests)
    - **Rendering** (7 tests): Icons, aria-labels, loading state, snapshots
    - **Interactions** (7 tests): Click, keyboard, rapid clicks, hover
    - **Props** (6 tests): Custom size, variant, icons, className
    - **Accessibility** (6 tests): ARIA, keyboard nav, screen readers, focus ring

11. **`hooks/__tests__/useThemeToggle.test.ts`** (26 tests)
    - **Initialization** (6 tests): Current theme, loading, defaults
    - **Toggle Logic** (6 tests): Light→Dark, Dark→Light, System handling
    - **System Preference** (5 tests): Detection, changes, overrides
    - **Persistence** (4 tests): localStorage read/write, errors
    - **Edge Cases** (5 tests): Rapid changes, unmount, missing provider

**Target Coverage**: 90%+ for ThemeToggle component, 95%+ for useThemeToggle hook

**Verification**:
- All tests pass: `yarn test:frontend`
- Coverage meets thresholds: `yarn test:frontend:coverage`
- No flaky tests (run 3 times to verify)

---

### Phase 5: Integration Tests
**Estimated Time**: 4-6 hours

**Files to Create**:
12. **`components/__tests__/theme-toggle.integration.test.tsx`** (8 scenarios)
    - **Full Toggle Flow**: Click → localStorage → DOM class update
    - **Multi-Component Sync**: Multiple toggles stay in sync
    - **ThemeProvider Integration**: Respects provider config
    - **Persistence**: Theme survives page "reload" (re-render)
    - **Cross-Tab Sync**: StorageEvent handling
    - **SSR Hydration**: No flash, no warnings

13. **`app/layout.integration.test.tsx`** (4 scenarios)
    - **ThemeProvider Placement**: Wraps all content
    - **HTML Attribute**: suppressHydrationWarning works
    - **Body Class**: No hardcoded "dark"
    - **Toaster Integration**: Inherits theme

**Target Coverage**: 100% of critical paths

**Verification**:
- Integration tests pass
- localStorage interactions work
- Theme persists across simulated page loads

---

### Phase 6: E2E Tests (Minimal, Key Scenarios)
**Estimated Time**: 2-4 hours

**Files to Create**:
14. **`e2e/theme.spec.ts`** (4-5 scenarios with Playwright)
    - **Scenario 1**: Complete user journey (toggle + reload + verify persistence)
    - **Scenario 2**: System preference override (change OS theme → verify app)
    - **Scenario 3**: No visual flash on load (FOUC prevention)
    - **Scenario 4**: Cross-tab synchronization (optional)
    - **Scenario 5**: Mobile viewport theme toggle (optional)

**Setup Required**:
- Playwright config (if not exists)
- Test server command
- Browser contexts

**Verification**:
- E2E tests pass: `npx playwright test e2e/theme.spec.ts`
- No visual regressions
- Works in Chrome, Firefox, Safari

---

### Phase 7: Documentation
**Estimated Time**: 1-2 hours

**Files to Modify**:
15. **`CLAUDE.md`** - Add theme implementation section
    - How to use theme toggle
    - How to add new themes
    - How to customize theme variables
    - Testing theme components
    - Troubleshooting common issues

16. **`README.md`** (optional) - Update features list
    - Add "Dark/Light theme with system preference detection"

**Verification**:
- Documentation is clear and accurate
- Code examples work
- Links are valid

---

## Implementation Checklist Summary

### ✅ Must-Have (Phase 1-2)
- [ ] Create theme-provider.tsx wrapper
- [ ] Create useThemeToggle custom hook
- [ ] Modify app/layout.tsx (suppressHydrationWarning, remove dark, add provider)
- [ ] Create theme-toggle.tsx component
- [ ] Modify navbar.tsx to include toggle

### ✅ Should-Have (Phase 3-5)
- [ ] Create vitest.config.frontend.ts
- [ ] Create test utilities and helpers
- [ ] Write unit tests (26 for component, 26 for hook)
- [ ] Write integration tests (8 scenarios)
- [ ] Achieve 85%+ coverage

### ✅ Nice-to-Have (Phase 6-7)
- [ ] Write E2E tests (4-5 scenarios)
- [ ] Update CLAUDE.md documentation
- [ ] Manual cross-browser testing

---

## Success Criteria

**Functional**:
- ✅ User can toggle theme via navbar button
- ✅ Theme persists across page reloads
- ✅ System preference detection works on first visit
- ✅ No flash of unstyled content (FOUC) on load
- ✅ Theme syncs across browser tabs

**Technical**:
- ✅ Zero console errors or warnings
- ✅ No hydration mismatch errors
- ✅ `<html>` element has `class="dark"` when in dark mode
- ✅ localStorage stores theme preference correctly
- ✅ All tests pass with 85%+ coverage

**UX/Accessibility**:
- ✅ WCAG 2.1 AA compliant (keyboard nav, screen readers, contrast)
- ✅ Smooth theme transitions (150ms)
- ✅ Icon animations are polished (no jarring swaps)
- ✅ Tooltip provides discoverability
- ✅ Works on mobile, tablet, desktop

---

## Estimated Timeline

**Total**: 17-26 hours

| Phase | Description | Time |
|-------|-------------|------|
| 1 | Core infrastructure | 2-3h |
| 2 | Theme toggle UI | 2-3h |
| 3 | Test setup | 2-4h |
| 4 | Unit tests | 6-8h |
| 5 | Integration tests | 4-6h |
| 6 | E2E tests (optional) | 2-4h |
| 7 | Documentation | 1-2h |

**Fast Track** (Phases 1-2 only): ~5 hours
**Recommended** (Phases 1-5): ~20 hours
**Complete** (All phases): ~25 hours

---

## Next Steps
1. ✅ Team selection for advice gathering
2. ✅ Get clarifications from Fran
3. ✅ Get expert advice from shadcn-ui-architect
4. ✅ Get testing strategy from frontend-test-engineer
5. ✅ Get architecture recommendations from hexagonal-backend-architect
6. ✅ Get UX/accessibility analysis from ui-ux-analyzer
7. ✅ Address testing strategy questions
8. ✅ Finalize implementation plan
9. **⏳ READY FOR FRAN'S APPROVAL**
10. ⏳ Implementation phase (when approved)

---
**Last Updated**: 2025-10-18
**Status**: Planning Complete - Awaiting Approval
