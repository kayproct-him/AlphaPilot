// ResponsiveUtils.js
// ResponsiveUtils.js
import { Dimensions, PixelRatio } from 'react-native';




// Get device dimensions
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');




// Design guidelines - Based on iPhone 13 (390x844) as reference
const GUIDELINE_BASE_WIDTH = 390;
const GUIDELINE_BASE_HEIGHT = 844;




// Device categories for better control
const DEVICE_SIZES = {
  SMALL: { width: 375, height: 667 }, // iPhone SE, small Android
  MEDIUM: { width: 390, height: 844 }, // iPhone 13/14, standard Android
  LARGE: { width: 428, height: 926 },  // iPhone Pro Max, large Android
};




// Determine device category
const getDeviceCategory = () => {
  if (SCREEN_WIDTH <= 375) return 'SMALL';
  if (SCREEN_WIDTH <= 390) return 'MEDIUM';
  return 'LARGE';
};




// Core scaling functions
export const scale = (size) => (SCREEN_WIDTH / GUIDELINE_BASE_WIDTH) * size;
export const verticalScale = (size) => (SCREEN_HEIGHT / GUIDELINE_BASE_HEIGHT) * size;




// Moderate scale - prevents extreme scaling
export const moderateScale = (size, factor = 0.5) => {
  return size + (scale(size) - size) * factor;
};




// Font scaling with accessibility support
export const scaledFont = (size, factor = 0.3) => {
  const scaledSize = moderateScale(size, factor);
  const fontScale = PixelRatio.getFontScale();
 
  // Clamp font sizes to prevent too small/large text
  const minSize = 12;
  const maxSize = 32;
 
  return Math.max(minSize, Math.min(maxSize, scaledSize * fontScale));
};




// Spacing scale - based on 8px grid system
export const spacing = {
  xs: scale(4),
  sm: scale(8),
  md: scale(16),
  lg: scale(24),
  xl: scale(32),
  xxl: scale(48),
};




// Component-specific scaling utilities
export const responsiveSize = {
  // Button dimensions
  button: {
    height: {
      small: verticalScale(36),
      medium: verticalScale(44),
      large: verticalScale(52),
    },
    padding: {
      horizontal: scale(16),
      vertical: verticalScale(12),
    },
  },
 
  // Input field dimensions
  input: {
    height: verticalScale(48),
    borderRadius: scale(8),
    padding: {
      horizontal: scale(16),
      vertical: verticalScale(12),
    },
  },
 
  // Card dimensions
  card: {
    borderRadius: scale(12),
    padding: {
      horizontal: scale(16),
      vertical: verticalScale(16),
    },
    margin: {
      horizontal: scale(16),
      vertical: verticalScale(8),
    },
  },
 
  // Icon sizes
  icon: {
    xs: scale(16),
    sm: scale(20),
    md: scale(24),
    lg: scale(32),
    xl: scale(40),
  },
 
  // Header/navigation
  header: {
    height: verticalScale(56),
    padding: {
      horizontal: scale(24),
    },
  },
 
  // Bottom navigation
  bottomNav: {
    height: verticalScale(64),
    padding: {
      horizontal: scale(20),
      vertical: verticalScale(8),
    },
  },
};




// Breakpoint utilities for device-specific adjustments
export const isSmallDevice = () => getDeviceCategory() === 'SMALL';
export const isMediumDevice = () => getDeviceCategory() === 'MEDIUM';
export const isLargeDevice = () => getDeviceCategory() === 'LARGE';




// REMOVED: Typography scale (moved to ResponsiveTheme.js to avoid circular dependency)
// This was causing the circular dependency issue




// Device-specific adjustments
export const deviceSpecific = (config) => {
  const category = getDeviceCategory();
 
  if (config[category]) {
    return config[category];
  }
 
  // Fallback to medium if specific size not defined
  return config.MEDIUM || config.medium || config.default;
};




// Utility for responsive widths (commonly used for cards, buttons)
export const responsiveWidth = {
  full: '100%',
  half: '50%',
  third: '33.333%',
  quarter: '25%',
  // Dynamic widths based on screen size
  card: SCREEN_WIDTH * 0.65, // 65% of screen width
  button: SCREEN_WIDTH * 0.85, // 85% of screen width
  input: SCREEN_WIDTH - (scale(48)), // Full width minus margins
};




// Safe area utilities (for devices with notches, etc.)
export const safeArea = {
  top: verticalScale(20), // Adjust based on device
  bottom: verticalScale(20),
  horizontal: scale(24),
};




// Debug utility - remove in production
export const debugInfo = {
  screenWidth: SCREEN_WIDTH,
  screenHeight: SCREEN_HEIGHT,
  deviceCategory: getDeviceCategory(),
  pixelRatio: PixelRatio.get(),
  fontScale: PixelRatio.getFontScale(),
  scaleExample: scale(16),
  verticalScaleExample: verticalScale(16),
};




// Export commonly used values
export {
  SCREEN_WIDTH,
  SCREEN_HEIGHT,
  GUIDELINE_BASE_WIDTH,
  GUIDELINE_BASE_HEIGHT,
};


