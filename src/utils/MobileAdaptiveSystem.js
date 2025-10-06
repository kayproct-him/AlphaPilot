// MobileAdaptiveSystem.js - Optimized system for mobile devices only
import { Dimensions, PixelRatio, Platform } from 'react-native';
import { useMemo, useEffect, useState } from 'react';




// Get initial device dimensions
let screenData = Dimensions.get('window');




// Mobile design reference - iPhone 13 (390x844)
const REFERENCE_WIDTH = 390;
const REFERENCE_HEIGHT = 844;




// Mobile breakpoints (phones only)
const MOBILE_BREAKPOINTS = {
  SMALL: 375,    // iPhone SE, small Android
  MEDIUM: 390,   // iPhone 13/14, standard Android  
  LARGE: 428,    // iPhone Pro Max, large Android
};




// Detect mobile device size category
const getMobileCategory = (width = screenData.width) => {
  if (width <= MOBILE_BREAKPOINTS.SMALL) return 'SMALL';
  if (width <= MOBILE_BREAKPOINTS.MEDIUM) return 'MEDIUM';
  return 'LARGE';
};




// Core scaling functions for mobile (now optimized)
export const mobileScale = (size, options = {}) => {
  const { factor = 1, maxScale = 1.2, minScale = 0.9 } = options;
  const { width } = screenData;
 
  let scaledSize = (width / REFERENCE_WIDTH) * size * factor;
 
  // Apply constraints to prevent extreme scaling
  const referenceScaled = (width / REFERENCE_WIDTH) * size;
  const minSize = referenceScaled * minScale;
  const maxSize = referenceScaled * maxScale;
 
  return Math.max(minSize, Math.min(maxSize, scaledSize));
};




export const mobileVerticalScale = (size, options = {}) => {
  const { factor = 1, maxScale = 1.15, minScale = 0.9 } = options;
  const { height } = screenData;
 
  let scaledSize = (height / REFERENCE_HEIGHT) * size * factor;
 
  // Apply constraints
  const referenceScaled = (height / REFERENCE_HEIGHT) * size;
  const minSize = referenceScaled * minScale;
  const maxSize = referenceScaled * maxScale;
 
  return Math.max(minSize, Math.min(maxSize, scaledSize));
};




// Moderate scaling for mobile (prevents over-scaling on large phones)
export const mobileModerateScale = (size, customFactor) => {
  const { width } = screenData;
  const category = getMobileCategory(width);
 
  // Adjust factor based on phone size
  let factor = customFactor || 0.5;
  if (category === 'SMALL') factor = 0.3;  // More conservative on small phones
  if (category === 'LARGE') factor = 0.6;  // Slightly more aggressive on large phones
 
  const scaled = mobileScale(size);
  return size + (scaled - size) * factor;
};




// Font scaling with accessibility
export const mobileFontScale = (size, options = {}) => {
  const { respectAccessibility = true } = options;
 
  let scaledSize = mobileModerateScale(size, 0.25);
 
  // Respect system font scale
  if (respectAccessibility) {
    const fontScale = PixelRatio.getFontScale();
    scaledSize *= fontScale;
  }
 
  // Platform adjustment
  if (Platform.OS === 'ios') {
    scaledSize *= 0.95; // iOS fonts appear slightly larger
  }
 
  // Ensure readable sizes
  return Math.max(12, Math.min(28, scaledSize));
};




// Create spacing system as static object to prevent re-creation
const createMobileSpacing = () => ({
  xs: mobileScale(2),
  sm: mobileScale(6),
  md: mobileScale(12),
  lg: mobileScale(18),
  xl: mobileScale(24),
  xxl: mobileScale(36),
});




// Create typography system as static object
const createMobileTypography = () => ({
  display1: mobileFontScale(32),
  h1: mobileFontScale(28),
  h2: mobileFontScale(24),
  h3: mobileFontScale(22),
  h4: mobileFontScale(20),
  h5: mobileFontScale(18),
  h6: mobileFontScale(16),
  body1: mobileFontScale(16),
  body2: mobileFontScale(14),
  caption: mobileFontScale(12),
  button: mobileFontScale(16),
  lineHeight: (fontSize) => fontSize * 1.4,
});




// Create component sizes as static object
const createMobileComponentSizes = () => ({
  button: {
    height: mobileVerticalScale(44),
    paddingHorizontal: mobileScale(16),
    paddingVertical: mobileVerticalScale(12),
    borderRadius: mobileScale(8),
  },
  input: {
    height: mobileVerticalScale(48),
    paddingHorizontal: mobileScale(16),
    paddingVertical: mobileVerticalScale(12),
    borderRadius: mobileScale(8),
    fontSize: mobileFontScale(16),
  },
  card: {
    borderRadius: mobileScale(12),
    padding: mobileScale(16),
    marginHorizontal: mobileScale(16),
    marginVertical: mobileVerticalScale(8),
  },
  touchTarget: {
    minimum: mobileScale(44), // iOS HIG minimum
    recommended: mobileScale(48),
  },
});




// Platform-specific shadows for mobile
export const mobilePlatformStyles = {
  shadow: (elevation) => {
    const shadowSize = mobileScale(elevation);
   
    if (Platform.OS === 'ios') {
      return {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: shadowSize / 2 },
        shadowOpacity: 0.15 + (elevation * 0.03),
        shadowRadius: shadowSize,
      };
    }
   
    return { elevation: shadowSize };
  },
};




// Mobile breakpoint utilities hook
export const useMobileBreakpoints = () => {
  const [dimensions, setDimensions] = useState(screenData);
 
  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      screenData = window;
      setDimensions(window);
    });
   
    return () => subscription?.remove();
  }, []);
 
  const category = getMobileCategory(dimensions.width);
 
  return useMemo(() => ({
    isSmall: category === 'SMALL',
    isMedium: category === 'MEDIUM',
    isLarge: category === 'LARGE',
    isLandscape: dimensions.width > dimensions.height,
    isPortrait: dimensions.width <= dimensions.height,
    width: dimensions.width,
    height: dimensions.height,
    category,
  }), [dimensions, category]);
};




// Create cached instances to prevent re-creation
let cachedSpacing;
let cachedTypography;
let cachedComponentSizes;




// Main mobile adaptive hook - optimized for performance
export const useMobileAdaptive = () => {
  const breakpoints = useMobileBreakpoints();
 
  // Create static instances only once
  if (!cachedSpacing) cachedSpacing = createMobileSpacing();
  if (!cachedTypography) cachedTypography = createMobileTypography();
  if (!cachedComponentSizes) cachedComponentSizes = createMobileComponentSizes();
 
  return useMemo(() => ({
    // Scaling functions
    scale: mobileScale,
    verticalScale: mobileVerticalScale,
    moderateScale: mobileModerateScale,
    fontScale: mobileFontScale,
   
    // Systems (cached)
    spacing: cachedSpacing,
    typography: cachedTypography,
    componentSizes: cachedComponentSizes,
    platformStyles: mobilePlatformStyles,
   
    // Device info
    breakpoints,
   
    // Quick checks
    isSmallPhone: breakpoints.isSmall,
    isLargePhone: breakpoints.isLarge,
    isLandscape: breakpoints.isLandscape,
  }), [breakpoints]);
};




// Utility function to recalculate static sizes when needed
export const recalculateMobileSizes = () => {
  cachedSpacing = createMobileSpacing();
  cachedTypography = createMobileTypography();
  cachedComponentSizes = createMobileComponentSizes();
};




// Export commonly used values
export {
  MOBILE_BREAKPOINTS,
  REFERENCE_WIDTH,
  REFERENCE_HEIGHT,
  getMobileCategory
};




// Export pre-calculated systems for external use
export const mobileSpacing = cachedSpacing || createMobileSpacing();
export const mobileTypography = cachedTypography || createMobileTypography();
export const mobileComponentSizes = cachedComponentSizes || createMobileComponentSizes();







