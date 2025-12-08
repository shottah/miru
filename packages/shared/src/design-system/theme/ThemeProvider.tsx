/**
 * Miru Design System - Theme Provider
 *
 * React component that provides theme context to its children.
 * Accepts colorMode prop for external control (e.g., from Zustand store).
 */

import React, { useMemo, type ReactNode } from "react";
import { ThemeContext, createThemeContextValue, type ColorMode } from "./ThemeContext";

// ============================================================================
// Props Interface
// ============================================================================

export interface ThemeProviderProps {
  /**
   * The current color mode
   * Can be controlled externally (e.g., from a Zustand store)
   * @default "light"
   */
  colorMode?: ColorMode;
  /**
   * Child components that will receive the theme context
   */
  children: ReactNode;
}

// ============================================================================
// Theme Provider Component
// ============================================================================

/**
 * Theme provider component that supplies theme values to children
 *
 * @example
 * ```tsx
 * // Basic usage with default light theme
 * <ThemeProvider>
 *   <App />
 * </ThemeProvider>
 *
 * // With external color mode control (e.g., from Zustand)
 * function App() {
 *   const colorMode = useThemeStore((s) => s.getColorScheme());
 *
 *   return (
 *     <ThemeProvider colorMode={colorMode}>
 *       <MainContent />
 *     </ThemeProvider>
 *   );
 * }
 * ```
 */
export function ThemeProvider({
  colorMode = "light",
  children,
}: ThemeProviderProps): React.ReactElement {
  // Memoize the theme context value to prevent unnecessary re-renders
  const themeContextValue = useMemo(
    () => createThemeContextValue(colorMode),
    [colorMode]
  );

  return (
    <ThemeContext.Provider value={themeContextValue}>
      {children}
    </ThemeContext.Provider>
  );
}

/**
 * Display name for React DevTools
 */
ThemeProvider.displayName = "MiruThemeProvider";

// ============================================================================
// Type Exports
// ============================================================================

export type { ColorMode };
