/**
 * Global Theme Configuration
 * 
 * All colors, fonts, spacing, and design tokens are defined here.
 * Change values here to update the entire application theme.
 */

export const theme = {
  // Color Palette - Black & White Professional Theme
  colors: {
    // Primary colors
    background: '#000000',        // Pure black background
    surface: '#FAFAFA',          // Off-white surface (cards, panels)
    surfaceHover: '#F5F5F5',     // Hover state for surfaces
    
    // Text colors
    textPrimary: '#000000',      // Primary text (on light backgrounds)
    textSecondary: '#666666',    // Secondary text
    textTertiary: '#999999',     // Tertiary text
    textInverse: '#FFFFFF',      // Text on dark backgrounds
    
    // Accent colors
    accent: '#000000',           // Black accent
    accentHover: '#1A1A1A',      // Slightly lighter black for hover
    
    // Borders
    border: '#E5E5E5',           // Light border
    borderHover: '#D4D4D4',      // Border on hover
    borderFocus: '#000000',      // Border on focus
    
    // Status colors (grayscale)
    success: '#2D2D2D',          // Dark gray for success
    successLight: '#F5F5F5',     // Light gray background
    error: '#1A1A1A',            // Very dark gray for errors
    errorLight: '#F0F0F0',       // Light background for errors
    warning: '#404040',          // Medium dark gray
    warningLight: '#F8F8F8',     // Very light gray
    
    // Overlays
    overlay: 'rgba(0, 0, 0, 0.6)',
    overlayLight: 'rgba(0, 0, 0, 0.3)',
  },
  
  // Typography
  fonts: {
    // Font families
    heading: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    body: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    mono: '"JetBrains Mono", "Fira Code", "Courier New", monospace',
    
    // Font sizes
    sizes: {
      xs: '0.75rem',     // 12px
      sm: '0.875rem',    // 14px
      base: '1rem',      // 16px
      lg: '1.125rem',    // 18px
      xl: '1.25rem',     // 20px
      '2xl': '1.5rem',   // 24px
      '3xl': '1.875rem', // 30px
      '4xl': '2.25rem',  // 36px
      '5xl': '3rem',     // 48px
    },
    
    // Font weights
    weights: {
      normal: '400',
      medium: '500',
      semibold: '600',
      bold: '700',
    },
    
    // Line heights
    lineHeights: {
      tight: '1.25',
      normal: '1.5',
      relaxed: '1.75',
    },
  },
  
  // Spacing
  spacing: {
    xs: '0.25rem',   // 4px
    sm: '0.5rem',    // 8px
    md: '1rem',      // 16px
    lg: '1.5rem',    // 24px
    xl: '2rem',      // 32px
    '2xl': '3rem',   // 48px
    '3xl': '4rem',   // 64px
  },
  
  // Border radius
  borderRadius: {
    none: '0',
    sm: '0.375rem',   // 6px
    md: '0.5rem',     // 8px
    lg: '0.75rem',    // 12px
    xl: '1rem',       // 16px
    '2xl': '1.5rem',  // 24px
    full: '9999px',
  },
  
  // Shadows
  shadows: {
    sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    md: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
    lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
    xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
    inner: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.06)',
  },
  
  // Transitions
  transitions: {
    fast: '150ms cubic-bezier(0.4, 0, 0.2, 1)',
    normal: '300ms cubic-bezier(0.4, 0, 0.2, 1)',
    slow: '500ms cubic-bezier(0.4, 0, 0.2, 1)',
  },
} as const;

export type Theme = typeof theme;
