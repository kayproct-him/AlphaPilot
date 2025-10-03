import { useMobileTheme, createMobileStyles } from './MobileTheme';

// Wrapper that provides fallback if theme fails
export const useSafeTheme = () => {
  try {
    return useMobileTheme();
  } catch (error) {
    console.error('Theme hook failed:', error);
    // Return minimal fallback theme
    return {
      colors: {
        primary: '#bb00ff',
        secondary: '#0EA5E9',
        background: { primary: '#000000' },
        text: { primary: '#FFFFFF', secondary: '#AAAAAA' },
      },
      mobile: {
        spacing: { lg: 18, xl: 24, xxl: 36 },
        typography: { h1: 28, h3: 22, h4: 20 },
        scale: (n) => n,
        platformStyles: { shadow: () => ({}) },
      },
      device: { isLargePhone: false },
    };
  }
};

export { createMobileStyles };