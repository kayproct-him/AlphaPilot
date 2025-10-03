// MobileTheme.js - Simplified theme system for mobile devices only
// MobileTheme.js - Simplified theme system for mobile devices only
import {
  useMobileAdaptive,
  useMobileBreakpoints,  // Make sure this is included
  mobileScale,
  mobileVerticalScale,
  mobileSpacing,
  mobileTypography,
  mobileComponentSizes,
  mobilePlatformStyles
} from './MobileAdaptiveSystem';


// Color system (unchanged)
const colors = {
  // Brand colors
  primary: '#bb00ff',
  secondary: '#0EA5E9',
 
  // Background colors
  background: {
    primary: '#000000',
    secondary: '#1A1A1A',
    elevated: '#1E1E1E',
  },
 
  // Text colors
  text: {
    primary: '#FFFFFF',
    secondary: '#AAAAAA',
    tertiary: '#888888',
    inverse: '#000000',
  },
 
  // Border colors
  border: {
    default: '#3A3A3A',
    focus: '#0EA5E9',
    error: '#FF4444',
  },
 
  // Status colors
  status: {
    success: '#4ECDC4',
    warning: '#FF6B6B',
    error: '#FF4444',
  },
 
  // Surface colors
  surface: {
    default: '#1A1A1A',
    elevated: '#2A2A2A',
  }
};


// Mobile theme hook
export const useMobileTheme = () => {
  const mobile = useMobileAdaptive();
 
  return {
    colors,
    mobile,
   
    // Quick access
    spacing: mobile.spacing,
    typography: mobile.typography,
    componentSizes: mobile.componentSizes,
   
    // Border radius system
    borderRadius: {
      none: 0,
      xs: mobile.scale(2),
      sm: mobile.scale(4),
      md: mobile.scale(8),
      lg: mobile.scale(12),
      xl: mobile.scale(16),
      full: 9999,
     
      // Component-specific
      button: mobile.scale(8),
      card: mobile.scale(12),
      input: mobile.scale(6),
    },
   
    // Elevation system
    elevation: {
      none: mobile.platformStyles.shadow(0),
      xs: mobile.platformStyles.shadow(1),
      sm: mobile.platformStyles.shadow(2),
      md: mobile.platformStyles.shadow(4),
      lg: mobile.platformStyles.shadow(8),
      xl: mobile.platformStyles.shadow(12),
    },
   
    // Device information
    device: {
      isSmallPhone: mobile.isSmallPhone,
      isLargePhone: mobile.isLargePhone,
      isLandscape: mobile.isLandscape,
      breakpoints: mobile.breakpoints,
    },
  };
};


// Pre-built mobile component styles
export const mobileComponents = {
  // Container styles
  container: (mobile) => ({
    base: {
      flex: 1,
      backgroundColor: colors.background.primary,
    },
   
    withPadding: {
      paddingHorizontal: mobile.spacing.lg,
      paddingVertical: mobile.spacing.md,
    },
   
    centered: {
      justifyContent: 'center',
      alignItems: 'center',
    },
  }),
 
  // Button styles for mobile
  button: (mobile) => ({
    base: {
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: mobile.componentSizes.button.borderRadius,
      ...mobile.platformStyles.shadow(2),
    },
   
    small: {
      height: mobile.verticalScale(36),
      paddingHorizontal: mobile.scale(12),
      paddingVertical: mobile.verticalScale(8),
    },
   
    medium: {
      height: mobile.componentSizes.button.height,
      paddingHorizontal: mobile.componentSizes.button.paddingHorizontal,
      paddingVertical: mobile.componentSizes.button.paddingVertical,
    },
   
    large: {
      height: mobile.verticalScale(52),
      paddingHorizontal: mobile.scale(24),
      paddingVertical: mobile.verticalScale(14),
    },
   
    // Style variants
    primary: { backgroundColor: colors.primary },
    secondary: { backgroundColor: colors.secondary },
    outline: {
      backgroundColor: 'transparent',
      borderWidth: mobile.scale(2),
      borderColor: colors.border.default,
    },
  }),
 
  // Text styles
  text: (mobile) => ({
    display: {
      fontSize: mobile.typography.display1,
      lineHeight: mobile.typography.lineHeight(mobile.typography.display1),
      fontWeight: 'bold',
      color: colors.text.primary,
    },
   
    headline: {
      fontSize: mobile.typography.h1,
      lineHeight: mobile.typography.lineHeight(mobile.typography.h1),
      fontWeight: 'bold',
      color: colors.text.primary,
    },
   
    title: {
      fontSize: mobile.typography.h3,
      lineHeight: mobile.typography.lineHeight(mobile.typography.h3),
      fontWeight: '600',
      color: colors.text.primary,
    },
   
    body: {
      fontSize: mobile.typography.body1,
      lineHeight: mobile.typography.lineHeight(mobile.typography.body1),
      fontWeight: 'normal',
      color: colors.text.primary,
    },
   
    bodySmall: {
      fontSize: mobile.typography.body2,
      lineHeight: mobile.typography.lineHeight(mobile.typography.body2),
      fontWeight: 'normal',
      color: colors.text.primary,
    },
   
    caption: {
      fontSize: mobile.typography.caption,
      lineHeight: mobile.typography.lineHeight(mobile.typography.caption),
      fontWeight: 'normal',
      color: colors.text.secondary,
    },
   
    button: {
      fontSize: mobile.typography.button,
      fontWeight: '700',
      color: colors.text.primary,
    },
  }),
 
  // Input styles
  input: (mobile) => ({
    base: {
      height: mobile.componentSizes.input.height,
      paddingHorizontal: mobile.componentSizes.input.paddingHorizontal,
      paddingVertical: mobile.componentSizes.input.paddingVertical,
      borderRadius: mobile.componentSizes.input.borderRadius,
      backgroundColor: colors.surface.default,
      borderWidth: mobile.scale(2),
      borderColor: colors.border.default,
      fontSize: mobile.componentSizes.input.fontSize,
      color: colors.text.primary,
    },
   
    focused: {
      borderColor: colors.border.focus,
      ...mobile.platformStyles.shadow(1),
    },
   
    error: {
      borderColor: colors.border.error,
    },
  }),
 
  // Card styles
  card: (mobile) => ({
    base: {
      backgroundColor: colors.surface.default,
      borderRadius: mobile.componentSizes.card.borderRadius,
      padding: mobile.componentSizes.card.padding,
      marginHorizontal: mobile.componentSizes.card.marginHorizontal,
      marginVertical: mobile.componentSizes.card.marginVertical,
      borderWidth: mobile.scale(1),
      borderColor: colors.border.default,
      ...mobile.platformStyles.shadow(2),
    },
   
    elevated: {
      backgroundColor: colors.surface.elevated,
      ...mobile.platformStyles.shadow(4),
    },
  }),
 
  // Bottom navigation for mobile
  navigation: (mobile) => ({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      height: mobile.verticalScale(64),
      paddingHorizontal: mobile.spacing.lg,
      paddingVertical: mobile.spacing.sm,
      backgroundColor: colors.surface.elevated,
      borderTopWidth: mobile.scale(1),
      borderTopColor: colors.border.default,
      ...mobile.platformStyles.shadow(4),
    },
   
    item: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: mobile.componentSizes.touchTarget.recommended,
      minWidth: mobile.componentSizes.touchTarget.recommended,
    },
   
    fab: {
      position: 'absolute',
      top: -mobile.componentSizes.touchTarget.recommended / 2,
      width: mobile.componentSizes.touchTarget.recommended,
      height: mobile.componentSizes.touchTarget.recommended,
      borderRadius: mobile.componentSizes.touchTarget.recommended / 2,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      ...mobile.platformStyles.shadow(6),
    }
  }),
};


// Main style creation function
export const createMobileStyles = (styleFactory) => {
  const mobile = {
    scale: mobileScale,
    verticalScale: mobileVerticalScale,
    spacing: mobileSpacing,
    typography: mobileTypography,
    componentSizes: mobileComponentSizes,
    platformStyles: mobilePlatformStyles,
    breakpoints: useMobileAdaptive().breakpoints,
  };
 
  const theme = {
    colors,
    mobile,
   
    // Pre-built component styles
    components: {
      container: mobileComponents.container(mobile),
      button: mobileComponents.button(mobile),
      text: mobileComponents.text(mobile),
      input: mobileComponents.input(mobile),
      card: mobileComponents.card(mobile),
      navigation: mobileComponents.navigation(mobile),
    },
   
    // Border radius
    borderRadius: {
      none: 0,
      xs: mobile.scale(2),
      sm: mobile.scale(4),
      md: mobile.scale(8),
      lg: mobile.scale(12),
      xl: mobile.scale(16),
      full: 9999,
      button: mobile.scale(8),
      card: mobile.scale(12),
      input: mobile.scale(6),
    },
   
    // Elevation
    elevation: {
      none: mobile.platformStyles.shadow(0),
      xs: mobile.platformStyles.shadow(1),
      sm: mobile.platformStyles.shadow(2),
      md: mobile.platformStyles.shadow(4),
      lg: mobile.platformStyles.shadow(8),
      xl: mobile.platformStyles.shadow(12),
    },
  };
 
  return styleFactory(theme);
};


// Legacy compatibility (for easier migration from your old system)
export const MobileTheme = {
  useTheme: useMobileTheme,
  createStyles: createMobileStyles,
  colors,
  spacing: mobileSpacing,
  typography: mobileTypography,
  componentSizes: mobileComponentSizes,
  scale: mobileScale,
  verticalScale: mobileVerticalScale,
};


