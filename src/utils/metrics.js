// src/utils/metrics.js
// Production-grade scaling system - NO HOOKS, pure calculations
import { Dimensions, PixelRatio, Platform } from 'react-native';

// Get screen dimensions
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Design reference - iPhone 13 (390x844)
const DESIGN_WIDTH = 390;
const DESIGN_HEIGHT = 844;

// Color system - MOVED HERE to avoid circular dependency
export const colors = {
  primary: '#bb00ff',
  secondary: '#0EA5E9',
  
  background: {
    primary: '#000000',
    secondary: '#1A1A1A',
    elevated: '#1E1E1E',
  },
  
  text: {
    primary: '#FFFFFF',
    secondary: '#AAAAAA',
    tertiary: '#888888',
  },
  
  border: {
    default: '#3A3A3A',
    focus: '#0EA5E9',
    error: '#FF4444',
  },
  
  status: {
    success: '#4ECDC4',
    warning: '#FF6B6B',
    error: '#FF4444',
  },
  
  surface: {
    default: '#1A1A1A',
    elevated: '#2A2A2A',
  }
};

// Device categories
export const DEVICE_SIZES = {
  SMALL: 375,
  MEDIUM: 390,
  LARGE: 428,
};

// Get device category
export const getDeviceCategory = () => {
  if (SCREEN_WIDTH <= DEVICE_SIZES.SMALL) return 'small';
  if (SCREEN_WIDTH >= DEVICE_SIZES.LARGE) return 'large';
  return 'medium';
};

// Core scaling functions
export const scale = (size) => {
  return (SCREEN_WIDTH / DESIGN_WIDTH) * size;
};

export const verticalScale = (size) => {
  return (SCREEN_HEIGHT / DESIGN_HEIGHT) * size;
};

export const moderateScale = (size, factor = 0.5) => {
  return size + (scale(size) - size) * factor;
};

// Font scaling with PixelRatio for crisp text
export const fontScale = (size) => {
  const scaled = (SCREEN_WIDTH / DESIGN_WIDTH) * size;
  const normalized = Math.round(PixelRatio.roundToNearestPixel(scaled));
  
  if (Platform.OS === 'ios') {
    return normalized * 0.97;
  }
  
  return normalized;
};

// Responsive sizing based on device category
export const responsiveSize = (small, medium, large) => {
  const category = getDeviceCategory();
  if (category === 'small') return small;
  if (category === 'large') return large;
  return medium;
};

// Static spacing system
export const spacing = {
  xs: scale(4),
  sm: scale(8),
  md: scale(16),
  lg: scale(24),
  xl: scale(32),
  xxl: scale(48),
};

// Static typography system
export const typography = {
  display1: fontScale(36),
  h1: fontScale(32),
  h2: fontScale(28),
  h3: fontScale(24),
  h4: fontScale(22),
  h5: fontScale(20),
  h6: fontScale(18),
  body1: fontScale(16),
  body2: fontScale(14),
  caption: fontScale(12),
  button: fontScale(16),
  
  lineHeight: (fontSize) => fontSize * 1.5,
};

// Component sizes
export const componentSizes = {
  touchTarget: {
    minimum: scale(44),
    recommended: scale(48),
  },
  
  button: {
    height: verticalScale(48),
    paddingHorizontal: scale(24),
    borderRadius: scale(8),
  },
  
  input: {
    height: verticalScale(56),
    paddingHorizontal: scale(16),
    borderRadius: scale(8),
  },
  
  card: {
    borderRadius: scale(12),
    padding: scale(16),
  },
  
  icon: {
    small: scale(16),
    medium: scale(24),
    large: scale(32),
  },
};

// Platform-specific shadows
export const shadow = (elevation) => {
  if (Platform.OS === 'ios') {
    const height = scale(elevation);
    return {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: height / 2 },
      shadowOpacity: 0.15 + (elevation * 0.02),
      shadowRadius: height,
    };
  }
  
  return {
    elevation: scale(elevation),
  };
};

// Responsive percentages
export const percentage = (percent) => {
  return (SCREEN_WIDTH * percent) / 100;
};

// Border widths
export const borderWidth = {
  thin: 1,
  medium: 2,
  thick: 3,
};

// Export screen info
export const screen = {
  width: SCREEN_WIDTH,
  height: SCREEN_HEIGHT,
  isSmall: SCREEN_WIDTH <= DEVICE_SIZES.SMALL,
  isMedium: SCREEN_WIDTH > DEVICE_SIZES.SMALL && SCREEN_WIDTH < DEVICE_SIZES.LARGE,
  isLarge: SCREEN_WIDTH >= DEVICE_SIZES.LARGE,
  category: getDeviceCategory(),
};