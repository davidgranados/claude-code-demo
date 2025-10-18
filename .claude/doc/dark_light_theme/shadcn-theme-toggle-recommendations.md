# Theme Toggle Button - shadcn/ui Implementation Recommendations

**Project**: Next.js AI Chat Application
**Feature**: Dark/Light Theme Toggle
**Date**: 2025-10-18
**Author**: shadcn-ui-architect sub-agent

---

## Executive Summary

This document provides comprehensive recommendations for implementing a theme toggle button component using shadcn/ui (new-york style) patterns, next-themes library, and lucide-react icons.

**Key Recommendation**: Use the **Button component with `ghost` variant and `icon` size** rather than the Toggle component for this use case.

---

## 1. Component Architecture Recommendation

### Primary Component: Button (Not Toggle)

**Rationale**:
- The Toggle component is designed for **stateful on/off toggles** (like bold/italic in text editors)
- The theme toggle is actually a **cyclical action** (light → dark → system) or (light ↔ dark)
- Button with ghost variant provides better visual consistency with the navbar
- Allows for click handlers without managing pressed state manually

### Recommended Component Structure

```tsx
// File: components/theme-toggle.tsx
"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          aria-label="Toggle theme"
        >
          <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          <span className="sr-only">Toggle theme</span>
        </Button>
      </TooltipTrigger>
      <TooltipContent>
        <p>Toggle theme</p>
      </TooltipContent>
    </Tooltip>
  );
}
```

---

## 2. shadcn/ui Components to Use

### 2.1 Button Component (Primary)

**Import Path**: `@/components/ui/button`

**Recommended Configuration**:
- **Variant**: `ghost`
  - Provides subtle hover effect without background
  - Matches navbar aesthetic (clean, minimal)
  - Uses `hover:bg-accent hover:text-accent-foreground`
  - No border or shadow in default state

- **Size**: `icon`
  - Fixed dimensions: `h-9 w-9` (36x36px)
  - Perfect for single icon buttons
  - Consistent with shadcn/ui icon button patterns

**Why ghost variant?**
- Lightweight visual presence
- Doesn't compete with primary navbar content
- Responds to hover with subtle background (`bg-accent`)
- Already theme-aware via CSS variables

**Button Variants Available** (for reference):
```typescript
variant: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link"
size: "default" | "sm" | "lg" | "icon"
```

### 2.2 Tooltip Component (Accessibility Enhancement)

**Import Path**: `@/components/ui/tooltip`

**Components Needed**:
- `Tooltip` - Root wrapper
- `TooltipTrigger` - Wraps the button
- `TooltipContent` - Displays the tooltip text

**Configuration**:
```tsx
<Tooltip>
  <TooltipTrigger asChild>
    {/* Button goes here */}
  </TooltipTrigger>
  <TooltipContent>
    <p>Toggle theme</p>
  </TooltipContent>
</Tooltip>
```

**Key Features**:
- Auto delay: Default `delayDuration={0}` from project's tooltip component
- Built-in animations: `animate-in fade-in-0 zoom-in-95`
- Radix UI arrow with proper styling
- Portal-based rendering for proper z-index layering
- Fully accessible with ARIA attributes

---

## 3. Icon Recommendations (lucide-react)

### 3.1 Recommended Icon Pair

**Primary Icons**:
1. **Sun** - Represents light mode (shown in dark mode)
2. **Moon** - Represents dark mode (shown in light mode)

**Import Statement**:
```tsx
import { Moon, Sun } from "lucide-react";
```

### 3.2 Icon Sizing

**Recommended Size**: `h-4 w-4` (16x16px)

**Rationale**:
- Matches shadcn/ui button component defaults (`[&_svg]:size-4`)
- Provides visual balance within 36x36px button
- Consistent with existing Button component styling
- lucide-react icons scale perfectly at this size

### 3.3 Alternative: System Icon (Optional)

If implementing 3-state toggle (light/dark/system):

```tsx
import { Monitor, Moon, Sun } from "lucide-react";
```

**Usage Pattern**:
```tsx
{theme === "system" && <Monitor className="h-4 w-4" />}
{theme === "light" && <Sun className="h-4 w-4" />}
{theme === "dark" && <Moon className="h-4 w-4" />}
```

---

## 4. Animation & Transition Patterns

### 4.1 Recommended: CSS-Based Icon Swap Animation

**Pattern**: Layered absolute positioning with scale/rotate transitions

```tsx
<Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
<Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
```

**Breakdown**:
1. **Light Mode State**:
   - Sun: `rotate-0 scale-100` (visible)
   - Moon: `rotate-90 scale-0` (hidden)

2. **Dark Mode State** (`.dark` class applied):
   - Sun: `dark:-rotate-90 dark:scale-0` (hidden, rotates out)
   - Moon: `dark:rotate-0 dark:scale-100` (visible, rotates in)

3. **Transition**: `transition-all`
   - Animates both scale and rotation
   - Uses Tailwind's default timing function
   - Smooth 150ms duration (Tailwind default)

### 4.2 Why This Pattern?

✅ **Advantages**:
- Pure CSS, no JavaScript state management
- Leverages Tailwind's dark mode classes
- Smooth, performant transitions
- Follows shadcn/ui animation conventions
- Works automatically with theme changes

❌ **Alternative Rejected** - Conditional Rendering:
```tsx
// DON'T DO THIS - causes abrupt icon swap
{theme === "dark" ? <Moon /> : <Sun />}
```

### 4.3 Accessibility Note

Always include screen reader text:
```tsx
<span className="sr-only">Toggle theme</span>
```

This is separate from the visual icons and always present.

---

## 5. Accessibility Best Practices

### 5.1 ARIA Labels

**Required Attributes**:

```tsx
<Button
  variant="ghost"
  size="icon"
  onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
  aria-label="Toggle theme"
>
```

**Purpose**: Provides context for screen readers since button contains only icons

### 5.2 Screen Reader Text

```tsx
<span className="sr-only">Toggle theme</span>
```

**Tailwind `sr-only` class**:
```css
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border-width: 0;
}
```

### 5.3 Keyboard Navigation

The Button component from shadcn/ui includes:
- `focus-visible:outline-none`
- `focus-visible:ring-1`
- `focus-visible:ring-ring`

**Keyboard Support**:
- **Tab**: Focus the button
- **Enter/Space**: Activate theme toggle
- **Focus visible ring**: Uses CSS variable `--ring` (theme-aware)

### 5.4 Tooltip for Discoverability

```tsx
<TooltipContent>
  <p>Toggle theme</p>
</TooltipContent>
```

**Benefits**:
- Helps users understand button purpose
- Appears on hover (mouse users)
- Auto-dismisses on click
- Portal-based rendering prevents z-index issues

### 5.5 WCAG 2.1 AA Compliance Checklist

✅ **1.4.3 Contrast (Minimum)**:
- CSS variables ensure sufficient contrast in both themes
- Light mode: `--foreground: 240 10% 3.9%` on `--background: 0 0% 100%`
- Dark mode: `--foreground: 0 0% 98%` on `--background: 240 10% 3.9%`

✅ **2.1.1 Keyboard**:
- Fully keyboard accessible via Button component
- Tab navigation supported
- Enter/Space activation

✅ **2.4.7 Focus Visible**:
- Ring indicator on focus (`focus-visible:ring-1`)

✅ **4.1.2 Name, Role, Value**:
- `aria-label` provides accessible name
- Native `<button>` provides role
- Screen reader text provides additional context

---

## 6. CSS & Styling Recommendations

### 6.1 Leveraging Existing CSS Variables

The project already has comprehensive CSS variables defined in `app/globals.css`:

**Light Mode** (`:root`):
```css
--background: 0 0% 100%;
--foreground: 240 10% 3.9%;
--accent: 240 4.8% 95.9%;
--accent-foreground: 240 5.9% 10%;
```

**Dark Mode** (`.dark`):
```css
--background: 240 10% 3.9%;
--foreground: 0 0% 98%;
--accent: 240 3.7% 15.9%;
--accent-foreground: 0 0% 98%;
```

**No Custom CSS Needed**: The Button component automatically uses these variables.

### 6.2 Hover States

**Button Ghost Variant** provides built-in hover:
```css
ghost: "hover:bg-accent hover:text-accent-foreground"
```

**Visual Effect**:
- Light mode: Subtle gray background on hover
- Dark mode: Lighter gray background on hover
- Text color adjusts automatically

### 6.3 Transition Properties

**From Button Component**:
```tsx
transition-colors focus-visible:outline-none focus-visible:ring-1
```

**For Icon Animations**:
```tsx
transition-all
```

**Combined Effect**:
- Button background/text color transitions on hover
- Icons scale/rotate on theme change
- All transitions use Tailwind default easing

### 6.4 Dark Mode Class Strategy

**Project Configuration** (from `tailwind.config.js`):
```javascript
darkMode: ['class']
```

**How It Works**:
1. `next-themes` adds/removes `dark` class on `<html>` element
2. Tailwind `dark:` variants activate when class present
3. CSS variables update automatically via `.dark` selector in globals.css

**Component Usage**:
```tsx
// Icon visibility controlled by dark: variants
className="dark:scale-0"  // Hidden in dark mode
className="dark:scale-100" // Visible in dark mode
```

---

## 7. Integration with next-themes

### 7.1 Required Hook

```tsx
import { useTheme } from "next-themes";

const { theme, setTheme } = useTheme();
```

**Available Properties**:
- `theme`: Current theme ("light" | "dark" | "system" | undefined)
- `setTheme(newTheme)`: Function to change theme
- `systemTheme`: OS-level preference
- `resolvedTheme`: Actual applied theme (resolves "system")

### 7.2 Simple Toggle Implementation

```tsx
onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
```

**Logic**:
- If currently dark → switch to light
- If currently light → switch to dark
- Ignores "system" state (simplest UX)

### 7.3 Advanced: 3-State Toggle (Optional)

```tsx
const cycleTheme = () => {
  if (theme === "light") setTheme("dark");
  else if (theme === "dark") setTheme("system");
  else setTheme("light");
};
```

**UX Flow**: Light → Dark → System → Light

### 7.4 Theme Provider Setup

**Required in Layout** (`app/layout.tsx`):
```tsx
import { ThemeProvider } from "next-themes";

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
```

**Key Props**:
- `attribute="class"`: Adds `dark` class to `<html>`
- `defaultTheme="system"`: Respects OS preference initially
- `enableSystem`: Allows "system" as theme option
- `disableTransitionOnChange`: Prevents flash of wrong theme

---

## 8. Navbar Integration

### 8.1 Current Navbar Structure

**File**: `components/navbar.tsx`

**Current Code**:
```tsx
export const Navbar = () => {
  return (
    <div className="p-2 flex flex-row gap-2 justify-between items-center">
      <div className="flex items-center gap-2">
        <SidebarTrigger />
        <h1 className="text-lg font-semibold">AI Chat</h1>
      </div>
      <div className="flex gap-2">
        {/* Add other nav items here if needed */}
      </div>
    </div>
  );
};
```

### 8.2 Recommended Integration Point

**Add ThemeToggle to right section**:

```tsx
"use client";

import { Button } from "./ui/button";
import { SidebarTrigger } from "./ui/sidebar";
import { ThemeToggle } from "./theme-toggle"; // NEW
import Link from "next/link";

export const Navbar = () => {
  return (
    <div className="p-2 flex flex-row gap-2 justify-between items-center">
      <div className="flex items-center gap-2">
        <SidebarTrigger />
        <h1 className="text-lg font-semibold">AI Chat</h1>
      </div>
      <div className="flex gap-2">
        <ThemeToggle /> {/* NEW - Place in right section */}
      </div>
    </div>
  );
};
```

### 8.3 Visual Alignment

**Advantages of This Placement**:
- Right-aligned with flex justify-between
- Same gap-2 spacing as sidebar section
- Vertically centered with items-center
- Consistent padding (p-2) around entire navbar

**Result**: ThemeToggle will appear in top-right corner, aligned with navbar height

---

## 9. Component File Structure

### 9.1 Recommended File Location

```
components/
├── navbar.tsx                 # Existing navbar (update to include ThemeToggle)
├── theme-toggle.tsx          # NEW - Theme toggle component
└── ui/
    ├── button.tsx            # Existing shadcn component
    └── tooltip.tsx           # Existing shadcn component
```

### 9.2 Full Component Implementation Example

**File**: `components/theme-toggle.tsx`

```tsx
// ABOUTME: Theme toggle button component that switches between light and dark modes
// ABOUTME: Uses next-themes for theme management and lucide-react icons for visual representation

"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Prevent hydration mismatch by only rendering after mount
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <Button variant="ghost" size="icon" aria-label="Toggle theme">
        <Sun className="h-4 w-4" />
        <span className="sr-only">Toggle theme</span>
      </Button>
    );
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          aria-label="Toggle theme"
        >
          <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          <span className="sr-only">Toggle theme</span>
        </Button>
      </TooltipTrigger>
      <TooltipContent>
        <p>Toggle theme</p>
      </TooltipContent>
    </Tooltip>
  );
}
```

### 9.3 Hydration Fix Explanation

**Why the `mounted` check?**

next-themes uses browser storage to determine initial theme, which isn't available during SSR.

**Without mounted check**:
```
Server renders: <Sun /> (default light)
Client hydrates: <Moon /> (user's saved dark preference)
Result: Hydration mismatch warning
```

**With mounted check**:
```
Server renders: Placeholder button with Sun
Client mounts: setMounted(true) triggers re-render
Client re-renders: Correct icon based on actual theme
Result: No hydration mismatch
```

---

## 10. Testing Recommendations

### 10.1 Visual Testing Checklist

**Light Mode**:
- [ ] Sun icon visible (scale-100, rotate-0)
- [ ] Moon icon hidden (scale-0, rotate-90)
- [ ] Button has subtle gray background on hover
- [ ] Focus ring appears on keyboard focus

**Dark Mode**:
- [ ] Moon icon visible (scale-100, rotate-0)
- [ ] Sun icon hidden (scale-0, -rotate-90)
- [ ] Button has lighter background on hover
- [ ] Focus ring visible with proper contrast

**Transitions**:
- [ ] Icons rotate and scale smoothly when theme changes
- [ ] No abrupt jumps or flickering
- [ ] Transition duration feels natural (~150ms)

**Tooltip**:
- [ ] Appears on hover
- [ ] Positioned correctly (auto by Radix)
- [ ] Readable in both themes
- [ ] Dismisses on click or mouse leave

### 10.2 Accessibility Testing

**Keyboard Navigation**:
- [ ] Tab to focus button
- [ ] Enter/Space toggles theme
- [ ] Focus ring visible
- [ ] No keyboard traps

**Screen Reader Testing**:
- [ ] Button announced as "Toggle theme, button"
- [ ] Current state communicated
- [ ] Icon changes don't cause confusion

**Color Contrast**:
- [ ] Use WebAIM contrast checker
- [ ] Test both light and dark modes
- [ ] Verify hover states meet 3:1 ratio

### 10.3 Browser Testing

**Test Browsers**:
- Chrome/Edge (Blink)
- Firefox (Gecko)
- Safari (WebKit)

**Test Scenarios**:
- [ ] Theme persists across page reloads
- [ ] System preference detection works
- [ ] No console errors or warnings
- [ ] Smooth animations on all browsers

---

## 11. Common Pitfalls & Solutions

### 11.1 Hydration Mismatch

**Problem**: Server renders different content than client

**Solution**: Use mounted state (see section 9.3)

### 11.2 Icon Overlap Issues

**Problem**: Both icons visible simultaneously

**Solution**: Use `absolute` positioning on one icon:
```tsx
<Sun className="..." />
<Moon className="absolute ..." /> {/* absolute positioning */}
```

### 11.3 Missing Tooltip

**Problem**: Tooltip doesn't appear

**Solution**: Ensure TooltipProvider is present (built into project's Tooltip component)

### 11.4 Theme Not Persisting

**Problem**: Theme resets on page reload

**Solution**: Verify ThemeProvider props:
```tsx
<ThemeProvider
  attribute="class"
  defaultTheme="system"
  enableSystem
  // DO NOT set storageKey to null - it needs localStorage
>
```

### 11.5 Flash of Wrong Theme (FOUT)

**Problem**: Brief flash of light theme before dark loads

**Solution**: Add to `<html>` tag:
```tsx
<html lang="en" suppressHydrationWarning>
```

And use `disableTransitionOnChange` in ThemeProvider.

---

## 12. Alternative Approaches Considered

### 12.1 Dropdown Menu Approach

**Pattern**: Button opens dropdown with Light/Dark/System options

**Pros**:
- Explicit control over all 3 states
- More discoverable for new users

**Cons**:
- More clicks to toggle (2 instead of 1)
- Heavier UI for simple action
- Not requested by requirements

**Verdict**: ❌ Rejected - Over-engineered for this use case

### 12.2 Toggle Component Approach

**Pattern**: Using shadcn/ui Toggle instead of Button

**Pros**:
- Semantic "on/off" state
- data-state attribute for styling

**Cons**:
- Theme is not binary (light/dark/system)
- Pressed state doesn't map cleanly to theme concept
- Requires manual state management

**Verdict**: ❌ Rejected - Conceptual mismatch

### 12.3 Icon-Only Without Tooltip

**Pattern**: Just Button + Icons, no Tooltip

**Pros**:
- Simpler implementation
- Less dependencies

**Cons**:
- Poor discoverability for new users
- Accessibility concern (icon meaning not obvious)

**Verdict**: ❌ Rejected - Fails accessibility standards

---

## 13. Performance Considerations

### 13.1 Bundle Size Impact

**New Dependencies**: None (all already in project)
- lucide-react: Already imported elsewhere
- next-themes: Already installed
- Button & Tooltip: Already in project

**Component Size**: ~2KB (minified)

### 13.2 Runtime Performance

**Rendering**:
- Pure functional component
- Single state variable (mounted)
- No complex computations

**Animations**:
- CSS-based (GPU accelerated)
- No JavaScript animation loops
- Performant on all devices

**Theme Switching**:
- next-themes uses localStorage (sync, fast)
- CSS class toggle is instant
- CSS variables update automatically

**Result**: Zero noticeable performance impact

---

## 14. Future Enhancements (Optional)

### 14.1 System Theme Indicator

Show subtle indicator when using system preference:

```tsx
{theme === "system" && (
  <Monitor className="absolute top-0 right-0 h-2 w-2" />
)}
```

### 14.2 Animated Theme Transition

Add smooth page transition on theme change:

```tsx
// In globals.css
@media (prefers-reduced-motion: no-preference) {
  * {
    transition: background-color 0.3s ease, color 0.3s ease;
  }
}
```

**Trade-off**: Can feel sluggish if applied to everything

### 14.3 Keyboard Shortcut

Add `Ctrl+Shift+T` to toggle theme:

```tsx
useEffect(() => {
  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.ctrlKey && e.shiftKey && e.key === "T") {
      setTheme(theme === "dark" ? "light" : "dark");
    }
  };
  window.addEventListener("keydown", handleKeyDown);
  return () => window.removeEventListener("keydown", handleKeyDown);
}, [theme, setTheme]);
```

---

## 15. Implementation Checklist

**Before Implementation**:
- [ ] Review this document
- [ ] Verify next-themes is installed
- [ ] Confirm ThemeProvider is in layout
- [ ] Check that tailwind.config.js has `darkMode: ['class']`

**Component Creation**:
- [ ] Create `components/theme-toggle.tsx`
- [ ] Implement mounted state for hydration fix
- [ ] Add Sun/Moon icons with animations
- [ ] Wrap in Tooltip component
- [ ] Add aria-label and sr-only text

**Navbar Integration**:
- [ ] Import ThemeToggle in navbar.tsx
- [ ] Add to right section of navbar
- [ ] Verify alignment and spacing

**Testing**:
- [ ] Test light → dark transition
- [ ] Test dark → light transition
- [ ] Verify theme persists on reload
- [ ] Test keyboard navigation
- [ ] Run accessibility audit
- [ ] Test on mobile viewport

**Deployment**:
- [ ] Commit changes
- [ ] Test in production build
- [ ] Monitor for console errors

---

## 16. Summary & Final Recommendations

### Component Choice
✅ **Button with ghost variant** (not Toggle)

### Icon Pair
✅ **Sun + Moon from lucide-react** (h-4 w-4)

### Tooltip
✅ **Include for discoverability and accessibility**

### Animation
✅ **CSS-based scale/rotate transition**

### Placement
✅ **Navbar top-right section**

### Accessibility
✅ **aria-label + sr-only text + keyboard support + tooltip**

### Hydration
✅ **Include mounted state check**

---

## References

- **shadcn/ui Button Documentation**: https://ui.shadcn.com/docs/components/button
- **shadcn/ui Tooltip Documentation**: https://ui.shadcn.com/docs/components/tooltip
- **next-themes GitHub**: https://github.com/pacocoursey/next-themes
- **lucide-react Icons**: https://lucide.dev/icons
- **Radix UI Tooltip**: https://www.radix-ui.com/primitives/docs/components/tooltip
- **WCAG 2.1 Guidelines**: https://www.w3.org/WAI/WCAG21/quickref/

---

**Document Version**: 1.0
**Last Updated**: 2025-10-18
